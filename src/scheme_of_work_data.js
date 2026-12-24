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
 */

export const SCHEMES_OF_WORK_DATA = {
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
        "vocabulary": ["Ancien Régime", "Estates-General", "Third Estate", "Bastille", "Sans-culottes", "National Assembly"]
      },
      {
        "num": 2,
        "title": "Liberty, Equality — or Terror? (1791–1794)",
        "enquiryQuestion": "Why did the French Revolution turn radical and violent?",
        "disciplinaryFocus": "Centrepiece Art Halo (David’s Marat) & Contrasting Voices",
        "sources": "Olympe de Gouges (1791); Law of Suspects (1793); Robespierre Speech (Feb 1794); Toussaint Louverture & Abolition Decree (4 Feb 1794); Corday Letter",
        "keyFigure": "Olympe de Gouges, Maximilien Robespierre & Toussaint Louverture",
        "figureRole": "Feminist Playwright, Committee Leader & Haitian General",
        "vocabulary": ["Jacobin", "Sans-culottes", "Guillotine", "Reign of Terror", "Committee of Public Safety", "Abolition Decree"]
      },
      {
        "num": 3,
        "title": "Napoleon Bonaparte (1799–1815)",
        "enquiryQuestion": "Was Napoleon the heir to the French Revolution or a new European tyrant?",
        "disciplinaryFocus": "1812 GIS Map + Paradox Matrix + Goya Witness Tour",
        "sources": "Code Civil (1804); 1802 Slavery Law & Louverture Warning; Goya Third of May (1808); Sgt Bourgogne (1812); Turner Trafalgar & Waterloo",
        "keyFigure": "Napoleon Bonaparte & Francisco de Goya",
        "figureRole": "Emperor of the French & Spanish Eyewitness Painter",
        "vocabulary": ["Coup d’État", "Code Civil", "Emperor", "Guerrilla War", "Continental System", "Waterloo"]
      },
      {
        "num": 4,
        "title": "Revolution Abroad, Reform at Home? (1792–1848)",
        "enquiryQuestion": "Why did revolutions shake Europe (1830 & 1848) while Britain chose gradual reform?",
        "disciplinaryFocus": "Centrepiece Art Halo (Delacroix) & British Women’s Petitions",
        "sources": "Mary Wollstonecraft (1792); Bamford Peterloo Memoir (1819); Newcastle Female Political Union (1839); Kennington Daguerreotype (1848); Vienna Leaflet",
        "keyFigure": "Mary Wollstonecraft & Female Chartists",
        "figureRole": "Rights Pioneer & Northern Women’s Unions",
        "vocabulary": ["July Revolution", "Peterloo", "Great Reform Act", "Chartism", "Barricade", "Springtime of Peoples"]
      },
      {
        "num": 5,
        "title": "From Petitions to “Deeds, Not Words” (1866–1910)",
        "enquiryQuestion": "Why did the Votes for Women movement split into Suffragists and Suffragettes?",
        "disciplinaryFocus": "Dual-Track Living Graph & Women’s Sunday Programme",
        "sources": "Lydia Becker (1868); Women’s Sunday Programme (1908); Millicent Fawcett (1909); Annie Kenney Memoir (1905); Sophia Duleep Singh Tax Record",
        "keyFigure": "Millicent Fawcett, Emmeline Pankhurst, Annie Kenney & Sophia Duleep Singh",
        "figureRole": "NUWSS Leader, WSPU Founder, Mill Worker & Tax Resister",
        "vocabulary": ["Suffrage", "Suffragist", "Suffragette", "NUWSS", "WSPU", "Black Friday"]
      },
      {
        "num": 6,
        "title": "Militancy, Martyrdom & Backlash (1909–1914)",
        "enquiryQuestion": "Did Suffragette militancy help or harm the fight for the vote?",
        "disciplinaryFocus": "Cat & Mouse Poster Halo & 1913 Derby Forensic Clues",
        "sources": "Constance Lytton (“Jane Warton”); Epsom Pathé Film (1913); Punch Jiu-Jitsu (1910); Anti-Suffrage Poster; Cat & Mouse Debate (1913)",
        "keyFigure": "Emily Wilding Davison & Edith Garrud",
        "figureRole": "Martyr at Epsom Derby & Bodyguard Jiu-Jitsu Instructor",
        "vocabulary": ["Census Boycott", "Hunger Strike", "Force-Feeding", "Cat and Mouse Act", "Jiu-jitsu", "Backlash"]
      },
      {
        "num": 7,
        "title": "War, 1918 & the Ten-Year Wait (1914–1928)",
        "enquiryQuestion": "Why did women win partial votes in 1918 before gaining equal votes in 1928?",
        "disciplinaryFocus": "Three-Arena Synthesis & 1918 vs 1928 Statute Audit",
        "sources": "Caroline Webb Woolwich Testimony (1917); Fawcett (1917); Sylvia Pankhurst East End; Hansard Walter Long (1918); Equal Franchise Editorial (1928)",
        "keyFigure": "Sylvia Pankhurst & Lady Nancy Astor",
        "figureRole": "East London Campaigner & First Seated Woman MP",
        "vocabulary": ["Canary Girls", "Representation of the People Act (1918)", "Sylvia Pankhurst", "Equal Franchise Act (1928)", "Nancy Astor", "Revisionist View"]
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
        "vocabulary": ["Democracy", "Dictatorship", "Fascism", "Great Depression", "Totalitarianism", "Enabling Act"]
      },
      {
        "num": 2,
        "title": "Appeasement & The Road to War (1933–1939)",
        "enquiryQuestion": "Was appeasement a fatal mistake or a desperate gamble for time?",
        "disciplinaryFocus": "Historical Interpretations (Guilty Men vs Modern Archives)",
        "sources": "Low cartoons; Munich Agreement (Sept 1938); Chamberlain ‘Peace for Our Time’ dispatch; Nazi–Soviet Pact (Aug 1939)",
        "keyFigure": "Neville Chamberlain & Winston Churchill",
        "figureRole": "British Prime Minister (1937–40) & Critic of Appeasement",
        "vocabulary": ["Appeasement", "Anschluss", "Sudetenland", "Munich Agreement", "Nazi–Soviet Pact", "Rearmament"]
      },
      {
        "num": 3,
        "title": "1940 Survival, Battle of Britain & The Blitz (1940–1941)",
        "enquiryQuestion": "How did Britain survive 1940—and did the “Blitz Spirit” really unite the nation?",
        "disciplinaryFocus": "Evidential Enquiry (Official Press vs Mass Observation)",
        "sources": "Dunkirk evacuation photographs; Battle of Britain radar ops; Daily Express Oct 1940 vs Mass Observation diaries; LCC Bomb Damage Map",
        "keyFigure": "Hugh Dowding & Nella Last",
        "figureRole": "Fighter Command Chief & Mass Observation Diarist",
        "vocabulary": ["Blitzkrieg", "Dunkirk", "Dowding System", "The Blitz", "Mass Observation", "Evacuation"]
      },
      {
        "num": 4,
        "title": "Global Turning Points — Stalingrad, El Alamein & D-Day (1941–1944)",
        "enquiryQuestion": "Why was the war decided at Stalingrad, El Alamein, and Normandy?",
        "disciplinaryFocus": "Chronological Causal Web & Counterfactual Removal",
        "sources": "Battle of the Atlantic convoy charts; El Alamein photographs; Stalingrad Soviet combat dispatches; Normandy June 1944 landing logs",
        "keyFigure": "Georgy Zhukov, Bernard Montgomery & Dwight D. Eisenhower",
        "figureRole": "Soviet, British & Supreme Allied Commanders",
        "vocabulary": ["Operation Barbarossa", "Stalingrad", "El Alamein", "Enigma", "Operation Overlord", "Second Front"]
      },
      {
        "num": 5,
        "title": "Global Empire & Commonwealth Forces in WWII (1939–1945)",
        "enquiryQuestion": "Why could Britain not have won without the Empire and Commonwealth?",
        "disciplinaryFocus": "Global Significance & Colonial Voices",
        "sources": "Squadron Leader Ulric Cross accounts; West/East African 81st & 14th Army Burma dispatches; 1943 Bengal Famine inquiry",
        "keyFigure": "Ulric Cross DFC & Khudadad/14th Army",
        "figureRole": "Trinidadian RAF Navigator & South Asian/African Allied Forces",
        "vocabulary": ["Commonwealth", "14th Army", "Kohima & Imphal", "Bengal Famine", "Caribbean RAF", "Decolonisation"]
      },
      {
        "num": 6,
        "title": "The Pacific War, Hiroshima & 1945 Aftermath (1941–1945)",
        "enquiryQuestion": "Did the atomic bomb end the Second World War—or trigger the Cold War?",
        "disciplinaryFocus": "Consequence Shockwaves & Ethical Judgement",
        "sources": "USS Arizona Pearl Harbor archive; Potsdam Conference records; Oct 1945 Hiroshima ruins; Setsuko Thurlow Hibakusha testimony",
        "keyFigure": "Harry S. Truman & Setsuko Thurlow",
        "figureRole": "US President & Hiroshima Survivor (Hibakusha)",
        "vocabulary": ["Pearl Harbor", "Kamikaze", "Potsdam Conference", "Manhattan Project", "Hibakusha", "Cold War"]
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
        "vocabulary": ["Caliphate", "Dar al-Islam", "Al-Andalus", "Astrolabe", "Cairo Genizah", "Arabic Paper"]
      },
      {
        "num": 2,
        "title": "Highways of Silk, Silver and Ideas (c. 900–1350)",
        "enquiryQuestion": "Does the medieval Eurasian and Indian Ocean network deserve the name “The Silk Road”?",
        "disciplinaryFocus": "Consequence Shockwaves & Historians’ Contrast (Frankopan vs Hansen)",
        "sources": "Al-Idrisi World Map (1154); Zhao Rugua (1225); Mongol Paiza (Met CC0); Rabban Bar Sauma (1288); Arabic Dioscorides (1224)",
        "keyFigure": "Muhammad al-Idrisi, Zhao Rugua & Rabban Bar Sauma",
        "figureRole": "Sicilian Geographer, Song Customs Official & Mongol Envoy",
        "vocabulary": ["Monsoon Winds", "Caravanserai", "Pax Mongolica", "Paiza", "Relays", "Black Death"]
      },
      {
        "num": 3,
        "title": "The First Crusade (1095–1099)",
        "enquiryQuestion": "Why did the First Crusade mean salvation to some and catastrophe to others?",
        "disciplinaryFocus": "Causation Web & Multi-Perspective Check",
        "sources": "Urban II at Clermont (1095); Alexios I & Anna Komnene; Solomon bar Simson (1096 Mainz); Ascalon Genizah Letter (1100); al-Sulami",
        "keyFigure": "Anna Komnene, Kalonymos ben Meshullam & al-Sulami",
        "figureRole": "Byzantine Historian, Mainz Leader & Damascene Jurist",
        "vocabulary": ["Seljuk Turks", "Alexios I", "Remission of Sins", "Pogrom", "Mainz Resistance", "Ransom"]
      },
      {
        "num": 4,
        "title": "Coexistence, Diplomacy and Conflict in Outremer (1099–1291)",
        "enquiryQuestion": "Was Outremer defined more by eternal holy war or by pragmatic coexistence and exchange?",
        "disciplinaryFocus": "Historical Interpretations Audit (Runciman vs Cobb)",
        "sources": "Usama ibn Munqidh; Ibn Jubayr Rihla (1184); Baha al-Din letters; Luttrell Psalter myth (c. 1330); Shajar al-Durr Dinar (1250)",
        "keyFigure": "Queen Melisende, Usama ibn Munqidh & Shajar al-Durr",
        "figureRole": "Jerusalem Queen, Syrian Nobleman & Mamluk Sultan",
        "vocabulary": ["Outremer", "Melisende Psalter", "Hudna", "Hattin", "Jaffa Truce", "Mamluk"]
      },
      {
        "num": 5,
        "title": "Mansa Musa, Mali and Timbuktu (c. 1235–1450)",
        "enquiryQuestion": "What does Mansa Musa’s Mali reveal about power, faith and connection in West Africa?",
        "disciplinaryFocus": "Primary Extract Margin Audit & Myth-Busting",
        "sources": "Al-Umari (1337–38); Ibn Battuta Rihla (1352–53); Sunjata Oral Epic; Timbuktu Folio; Great Mosque of Djenné",
        "keyFigure": "Sundiata Keita, Mansa Musa & Ibn Battuta",
        "figureRole": "Founder of Mali, Emperor & Maghribi Judge",
        "vocabulary": ["Griot (Jeli)", "Bilad al-Sudan", "Banco Masonry", "Timbuktu", "Catalan Atlas", "Taghaza Salt"]
      },
      {
        "num": 6,
        "title": "Connected Worlds Before 1500: Songhai, Benin and Great Zimbabwe (c. 1350–1500)",
        "enquiryQuestion": "How connected was the world before 1500—and was Western Europe really at its centre?",
        "disciplinaryFocus": "Integrated GIS Afro-Eurasia Map & Significance Matrix",
        "sources": "Great Zimbabwe Enclosure; Kilwa Coins; Benin Embassy to Lisbon (c. 1485–86); Songhai Records; Fra Mauro Map (c. 1450)",
        "keyFigure": "Sultan al-Hasan ibn Sulaiman, Oba Ozolua & Askia Muhammad I",
        "figureRole": "Kilwa Ruler, Oba of Benin & Songhai Emperor",
        "vocabulary": ["Great Zimbabwe", "Kilwa", "Longquan Celadon", "Trade of Equals", "Eurocentrism", "Orientalism"]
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
        "vocabulary": ["Jim Crow Laws", "Segregation", "NAACP", "Brown v. Board", "Lynching", "White Citizens’ Councils"]
      },
      {
        "num": 2,
        "title": "Montgomery and the Little Rock Nine (1955–1957)",
        "enquiryQuestion": "How did a city bus boycott and nine teenagers force Washington to intervene?",
        "disciplinaryFocus": "Myth Refutation & Federal Intervention",
        "sources": "Federal Court Exhibit A Bus 2857 Seating Plan (1956); MIA Boycott Flyer; Eisenhower Little Rock Speech (1957)",
        "keyFigure": "Rosa Parks & Martin Luther King Jr.",
        "figureRole": "Montgomery NAACP Secretary & MIA Spokesman",
        "vocabulary": ["Bus Boycott", "Jo Ann Robinson", "Browder v. Gayle", "Little Rock Nine", "Orval Faubus", "101st Airborne"]
      },
      {
        "num": 3,
        "title": "Sit-Ins and Freedom Rides (1960–1961)",
        "enquiryQuestion": "Why did students and young activists transform the pace of civil rights protest?",
        "disciplinaryFocus": "Spatial Route Mapping & Direct Action",
        "sources": "Durham Woolworth Sit-In Photo (1960); SNCC Rules of Protest; Core Freedom Riders Anniston Ruins (1961)",
        "keyFigure": "Ella Baker & Diane Nash",
        "figureRole": "SNCC Mentor & Nashville Student Leader",
        "vocabulary": ["Sit-In", "SNCC", "Ella Baker", "CORE", "Freedom Rides", "Parchman Farm"]
      },
      {
        "num": 4,
        "title": "Birmingham and the March on Washington (1963)",
        "enquiryQuestion": "How did children, television, and 250,000 marchers force a federal Civil Rights Bill?",
        "disciplinaryFocus": "Causal Escalation & Moral Crisis",
        "sources": "Letter from Birmingham Jail (16 Apr 1963); Kelly Ingram Park Dogs Photo; March on Washington Crowd",
        "keyFigure": "Fred Shuttlesworth & Lyndon B. Johnson",
        "figureRole": "Birmingham Pastor & 36th US President",
        "vocabulary": ["Project C", "Bull Connor", "Children’s Crusade", "March on Washington", "Filibuster", "Civil Rights Act 1964"]
      },
      {
        "num": 5,
        "title": "Freedom Summer, Selma and the Vote (1964–1965)",
        "enquiryQuestion": "Why was winning the vote even harder than passing the 1964 Civil Rights Act?",
        "disciplinaryFocus": "Law vs Danger Tracking & Voting Rights",
        "sources": "DOJ Edmund Pettus Bridge Photo (7 Mar 1965); Fannie Lou Hamer Testimony; Alice Irby Poll Tax Receipt (1966)",
        "keyFigure": "Fannie Lou Hamer & John Lewis",
        "figureRole": "MFDP Vice-Chair & SNCC Chairman",
        "vocabulary": ["Literacy Tests", "Freedom Summer", "Fannie Lou Hamer", "Bloody Sunday", "Voting Rights Act 1965", "Poll Tax"]
      },
      {
        "num": 6,
        "title": "Malcolm X, Black Power and the North (1964–1968)",
        "enquiryQuestion": "Why did many Black Americans challenge non-violence after 1965?",
        "disciplinaryFocus": "Regional Paradox (South vs North) & Ideology",
        "sources": "MLK & Malcolm X at US Capitol (1964); Watts Uprising Photo; Kerner Commission Findings (1968)",
        "keyFigure": "Malcolm X & Stokely Carmichael",
        "figureRole": "Northern Spokesman & Black Power Leader",
        "vocabulary": ["Malcolm X", "De Facto Segregation", "Black Power", "Black Panther Party", "Kerner Commission", "Fair Housing Act 1968"]
      },
      {
        "num": 7,
        "title": "Global Protest — Bristol, Britain and Mexico City (1963–1968)",
        "enquiryQuestion": "How far did US Civil Rights inspire—and connect with—protest beyond America?",
        "disciplinaryFocus": "Historians’ Debate & Transatlantic Agency",
        "sources": "Bristol University Student March Photo (1963); Claudia Jones Gazette; Mexico City Olympic Salute Plaque",
        "keyFigure": "Claudia Jones & Paul Stephenson",
        "figureRole": "Carnival Founder & Bristol Boycott Leader",
        "vocabulary": ["Colour Bar", "Claudia Jones", "Bristol Bus Boycott", "Paul Stephenson", "Race Relations Act 1965", "Olympic Salute 1968"]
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
        "vocabulary": ["Tribe", "Hillfort", "Roundhouse", "Wattle and Daub", "Torc", "Druids"]
      },
      {
        "num": 2,
        "title": "Why Did Emperor Claudius Invade Britain in AD 43?",
        "enquiryQuestion": "Why did Emperor Claudius send 40,000 Roman soldiers and war elephants across the sea in AD 43?",
        "disciplinaryFocus": "Causation & Military Motivation",
        "sources": "Berlin Marble Bust of Claudius; Richborough Fort; Testudo Formation; Cassius Dio Book 60",
        "keyFigure": "Emperor Claudius & Caratacus",
        "figureRole": "Roman Emperor (AD 41–54) & Catuvellauni Resistance Leader",
        "vocabulary": ["Emperor", "Legionary", "Auxiliary", "Testudo", "Scutum", "Province"]
      },
      {
        "num": 3,
        "title": "Boudicca's Rebellion — Why Did the Iceni Rise Up? (AD 60–61)",
        "enquiryQuestion": "Why did Queen Boudicca lead a huge rebellion against Rome in AD 60, and why did it fail?",
        "disciplinaryFocus": "Cause, Consequence & Source Provenance",
        "sources": "Tacitus Annals 14.31; Colchester Roman Wall; Red Burnt Destruction Layer; London Wall",
        "keyFigure": "Queen Boudicca of the Iceni",
        "figureRole": "Leader of the AD 60–61 British Uprising Against Rome",
        "vocabulary": ["Rebellion", "Ally", "Iceni", "Governor", "Destruction Layer", "Bias"]
      },
      {
        "num": 4,
        "title": "Hadrian's Wall & Diverse Soldiers on the Frontier (AD 122–400)",
        "enquiryQuestion": "Why did Emperor Hadrian build a 73-mile stone wall across northern Britain, and who guarded it?",
        "disciplinaryFocus": "Similarity, Difference & Diverse Frontier Voices",
        "sources": "Claudia Severa Vindolanda Tablet 291; Milecastle 39 & Housesteads Fort; Tombstone of Regina (Arbeia)",
        "keyFigure": "Emperor Hadrian, Claudia Severa, Regina & Barates",
        "figureRole": "Officer's Wife at Vindolanda, Frontier Builders & Multicultural Couple at South Shields",
        "vocabulary": ["Frontier", "Milecastle", "Garrison", "Vindolanda Tablets", "Moorish", "Aramaic"]
      },
      {
        "num": 5,
        "title": "Life in Roman Towns — Roads, Baths & Villas",
        "enquiryQuestion": "How did Roman roads, bathhouses, and stone towns transform everyday life in Britain?",
        "disciplinaryFocus": "Change & Continuity (Town vs. Countryside)",
        "sources": "Blackstone Edge Roman Road; Great Bath & Lead Curse Tablet (Aquae Sulis); Fishbourne & Chedworth Hypocaust",
        "keyFigure": "Romano-British Citizens & Rural Farmers",
        "figureRole": "Townspeople of Aquae Sulis & Countryside Roundhouse Communities",
        "vocabulary": ["Camber", "Forum", "Basilica", "Aqueduct", "Hypocaust", "Mosaic"]
      },
      {
        "num": 6,
        "title": "Farewell to the Legions — What Was Rome's Lasting Legacy? (AD 410 & Beyond)",
        "enquiryQuestion": "Why did the Roman army leave Britain around AD 410, and what did the Romans leave behind for us today?",
        "disciplinaryFocus": "Historical Significance & Long-Term Legacy",
        "sources": "Gold Solidus of Honorius & Zosimus 6.10 (AD 410); Hoxne & Mildenhall Hoards; York Multangular Tower",
        "keyFigure": "Emperor Honorius",
        "figureRole": "Western Roman Emperor Who Told British Towns to Defend Themselves (AD 410)",
        "vocabulary": ["Hoard", "Legacy", "Castra", "Latin", "Roman Numerals", "Calendar"]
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
      { "num": 1, "title": "How Have I Changed?", "enquiryQuestion": "How have I changed since I was a baby?", "disciplinaryFocus": "Then & Now", "vocabulary": ["past", "present"] },
      { "num": 2, "title": "Toys From Long Ago", "enquiryQuestion": "What toys did children play with long ago?", "disciplinaryFocus": "Old Picture", "vocabulary": ["toy", "old"] },
      { "num": 3, "title": "Wood, Tin & Plastic", "enquiryQuestion": "How can we tell an old toy from a new toy?", "disciplinaryFocus": "Spot the Clue", "vocabulary": ["material", "plastic"] },
      { "num": 4, "title": "Inside Old Homes", "enquiryQuestion": "How were homes different long ago?", "disciplinaryFocus": "What Changed?", "vocabulary": ["kettle", "phone"] },
      { "num": 5, "title": "Seaside Holidays!", "enquiryQuestion": "How were seaside trips different long ago?", "disciplinaryFocus": "Then & Now", "vocabulary": ["seaside", "holiday"] },
      { "num": 6, "title": "Living-Memory Detective!", "enquiryQuestion": "How do we know about toys and homes long ago?", "disciplinaryFocus": "Why It Matters", "vocabulary": ["memory", "past"] }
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
      { "num": 1, "title": "Our Street Long Ago", "enquiryQuestion": "What clues show our street changed over time?", "disciplinaryFocus": "Then & Now", "vocabulary": ["local", "change"] },
      { "num": 2, "title": "Royal Red Postboxes", "enquiryQuestion": "How do red postboxes tell us their age?", "disciplinaryFocus": "Spot the Clue", "vocabulary": ["cypher", "local"] },
      { "num": 3, "title": "Schools Long Ago", "enquiryQuestion": "How was school different over 120 years ago?", "disciplinaryFocus": "What Changed?", "vocabulary": ["slate", "change"] },
      { "num": 4, "title": "Maps & Stone Dates", "enquiryQuestion": "How do old maps and stone dates tell stories?", "disciplinaryFocus": "Spot the Clue", "vocabulary": ["map", "plaque"] },
      { "num": 5, "title": "Buses, Boats & Trains", "enquiryQuestion": "How did travel around towns change over time?", "disciplinaryFocus": "Then & Now", "vocabulary": ["canal", "change"] },
      { "num": 6, "title": "Our Town’s Story!", "enquiryQuestion": "How can we share our town’s history story?", "disciplinaryFocus": "Why It Matters", "vocabulary": ["plaque", "local"] }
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
      { "num": 1, "title": "Why Build a Castle?", "enquiryQuestion": "Why did kings build castles long ago?", "disciplinaryFocus": "Why It Happened", "vocabulary": ["castle", "motte"] },
      { "num": 2, "title": "Moats & Tall Towers", "enquiryQuestion": "What parts made a stone castle strong?", "disciplinaryFocus": "Spot the Clue", "vocabulary": ["moat", "castle"] },
      { "num": 3, "title": "Inside a Castle Home", "enquiryQuestion": "What was life like inside a busy castle?", "disciplinaryFocus": "Then & Now", "vocabulary": ["feast", "castle"] },
      { "num": 4, "title": "Queens Long Ago", "enquiryQuestion": "Who were two famous Queens from long ago?", "disciplinaryFocus": "Special People", "vocabulary": ["monarch", "crown"] },
      { "num": 5, "title": "Monarchs Today!", "enquiryQuestion": "Who are our modern monarchs and how do we celebrate?", "disciplinaryFocus": "Why It Matters", "vocabulary": ["crown", "monarch"] },
      { "num": 6, "title": "Castles & Palaces", "enquiryQuestion": "How do castles and palaces compare today?", "disciplinaryFocus": "Then & Now", "vocabulary": ["palace", "castle"] }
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
      { "num": 1, "title": "London Long Ago (1666)", "enquiryQuestion": "What was London like before the fire?", "disciplinaryFocus": "Then & Now", "vocabulary": ["timber", "spread", "bakery"] },
      { "num": 2, "title": "A Spark in Pudding Lane", "enquiryQuestion": "Why did the fire spread so fast?", "disciplinaryFocus": "Why It Happened", "vocabulary": ["bakery", "spread", "timber"] },
      { "num": 3, "title": "Samuel Pepys’s Secret Diary", "enquiryQuestion": "How do we know what happened in 1666?", "disciplinaryFocus": "Diary Clue", "vocabulary": ["diary", "spread"] },
      { "num": 4, "title": "Buckets, Hooks & Firebreaks!", "enquiryQuestion": "How did people try to stop the Great Fire?", "disciplinaryFocus": "Then & Now", "vocabulary": ["firebreak", "spread"] },
      { "num": 5, "title": "Rebuilding a Brick City", "enquiryQuestion": "How did London change after the fire?", "disciplinaryFocus": "What Changed?", "vocabulary": ["brick", "timber"] },
      { "num": 6, "title": "Remembering 1666", "enquiryQuestion": "How do we remember the Great Fire today?", "disciplinaryFocus": "Why It Matters", "vocabulary": ["monument", "brick"] }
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
      { "num": 1, "title": "Old & New Hospitals", "enquiryQuestion": "How were old hospitals different from today?", "disciplinaryFocus": "Then & Now", "vocabulary": ["hospital", "clean"] },
      { "num": 2, "title": "Meet Florence Nightingale", "enquiryQuestion": "Who was Florence Nightingale and why did she travel?", "disciplinaryFocus": "Special People", "vocabulary": ["healer", "hospital"] },
      { "num": 3, "title": "The Lamp at Scutari", "enquiryQuestion": "How did Florence make Scutari hospital better?", "disciplinaryFocus": "Why It Happened", "vocabulary": ["lamp", "clean"] },
      { "num": 4, "title": "Meet Mary Seacole", "enquiryQuestion": "Who was Mary Seacole and where did she travel?", "disciplinaryFocus": "Special People", "vocabulary": ["doctress", "healer"] },
      { "num": 5, "title": "The British Hotel", "enquiryQuestion": "How did Mary Seacole help soldiers in her own way?", "disciplinaryFocus": "Same & Different", "vocabulary": ["healer", "doctress"] },
      { "num": 6, "title": "Two Ways to Remember", "enquiryQuestion": "How do we remember Florence and Mary today?", "disciplinaryFocus": "Why It Matters", "vocabulary": ["statue", "remember"] }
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
      { "num": 1, "title": "Dreaming of Wings (1783)", "enquiryQuestion": "How did humans first float into the sky?", "disciplinaryFocus": "Then & Now", "vocabulary": ["flight", "inventor"] },
      { "num": 2, "title": "The Wright Brothers", "enquiryQuestion": "How did the Wright brothers learn to build wings?", "disciplinaryFocus": "Why It Happened", "vocabulary": ["glider", "inventor"] },
      { "num": 3, "title": "Twelve Seconds in 1903!", "enquiryQuestion": "What happened at Kitty Hawk in December 1903?", "disciplinaryFocus": "Why It Matters", "vocabulary": ["aeroplane", "pilot"] },
      { "num": 4, "title": "Bessie Coleman (1921)", "enquiryQuestion": "How did Bessie Coleman break rules in the sky?", "disciplinaryFocus": "Special People", "vocabulary": ["pilot", "explore"] },
      { "num": 5, "title": "Amelia Earhart (1932)", "enquiryQuestion": "How did Amelia Earhart fly across the ocean?", "disciplinaryFocus": "Same & Different", "vocabulary": ["explore", "aeroplane"] },
      { "num": 6, "title": "Footprints on the Moon!", "enquiryQuestion": "How did humans reach the Moon in 1969?", "disciplinaryFocus": "Then & Now", "vocabulary": ["astronaut", "explore"] }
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
        "vocabulary": ["Prehistory", "Palaeolithic", "Flint Knapping", "Mesolithic", "Hunter-Gatherer", "Doggerland"]
      },
      {
        "num": 2,
        "title": "The First Farmers & Skara Brae (c. 4000–2500 BC)",
        "enquiryQuestion": "How did farming change everyday life in Britain, and what did the storm uncover at Skara Brae?",
        "disciplinaryFocus": "Change & Continuity (Settled Village Life)",
        "sources": "Polished Stone Axe; Flint Sickle; West Kennet Long Barrow; Skara Brae Stone Dresser, Beds & Village",
        "keyFigure": "Villagers of Skara Brae",
        "figureRole": "Neolithic West Kennet Builders & Orkney Stone House Villagers (c. 3650–2500 BC)",
        "vocabulary": ["Neolithic", "Agriculture", "Domesticate", "Polished Stone Axe", "Skara Brae", "Long Barrow"]
      },
      {
        "num": 3,
        "title": "Secrets of Stonehenge — Giant Stones & Winter Feasts (c. 3000–2200 BC)",
        "enquiryQuestion": "How and why did prehistoric communities build Stonehenge without wheels, cranes, or metal tools?",
        "disciplinaryFocus": "Historical Interpretation & Prehistoric Engineering",
        "sources": "Stonehenge Sarsen Trilithons & Heel Stone; RAF 1928 Aerial Henge Photo; Durrington Walls Houses",
        "keyFigure": "Stonehenge Engineers & Durrington Pilgrims",
        "figureRole": "Builders of the Sarsen Circle & Welsh Bluestone Ring (c. 3000–2500 BC)",
        "vocabulary": ["Henge", "Megalith", "Bluestone", "Sarsen", "Trilithon", "Solstice"]
      },
      {
        "num": 4,
        "title": "Enter the Bronze Age — Beakers, Metal & The Amesbury Archer (c. 2500–1200 BC)",
        "enquiryQuestion": "Who was the Amesbury Archer, and how did bronze metalwork transform prehistoric Britain?",
        "disciplinaryFocus": "Scientific Archaeology & Technological Change",
        "sources": "Amesbury Archer Grave; Bell Beaker Pots; Two-Piece Bronze Axe Mould; Great Orme Mine; Mold Gold Cape",
        "keyFigure": "The Amesbury Archer",
        "figureRole": "Alpine-Born Early Bronze Age Traveller & Metalworker Near Stonehenge (c. 2300 BC)",
        "vocabulary": ["Beaker People", "Smelting", "Alloy", "Bronze", "Mould", "Isotope"]
      },
      {
        "num": 5,
        "title": "\"Britain's Pompeii\" — Everyday Life at Must Farm (c. 1200–800 BC)",
        "enquiryQuestion": "What does the burnt stilt village at Must Farm reveal about everyday Bronze Age families?",
        "disciplinaryFocus": "Evidential Preservation & Challenging Stereotypes",
        "sources": "Must Farm Stilt Dig, Hafted Bronze Axes, Charred Pot & Eel Trap; Dover Boat; Rhyd-y-Gorse Shield",
        "keyFigure": "Bronze Age Fenland Families of Must Farm",
        "figureRole": "River-Stilt Carpenters, Weavers & Traders in Cambridgeshire (c. 850 BC)",
        "vocabulary": ["Stilt House", "Waterlogged", "Socketed Axe", "Loom", "Causeway", "Votive Offering"]
      },
      {
        "num": 6,
        "title": "Iron Age Celts & Giant Hillforts — On the Eve of Rome (c. 800 BC–AD 43)",
        "enquiryQuestion": "How did iron tools, roundhouses, and giant hillforts shape Celtic Britain before the Romans arrived?",
        "disciplinaryFocus": "Similarity, Difference & Synoptic Comparison",
        "sources": "Stone-Bronze-Iron Diagram; Maiden Castle Ramparts; Butser Roundhouses; Snettisham Torc; Battersea Shield",
        "keyFigure": "Iron Age Celtic Blacksmiths & Tribal Elders",
        "figureRole": "Builders of Maiden Castle & Makers of Snettisham Gold (c. 800 BC–AD 43)",
        "vocabulary": ["Iron Ore", "Blacksmith", "Roundhouse", "Rotary Quern", "Hillfort", "Torc"]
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
        "vocabulary": ["Angles, Saxons & Jutes", "Push & Pull", "Timber Hall", "Heptarchy", "Ceorl", "Pagan"]
      },
      {
        "num": 2,
        "title": "Ship Burials & Monasteries — Sutton Hoo & Christian Monks (c. AD 597–750)",
        "enquiryQuestion": "What does the Sutton Hoo ship burial reveal about Anglo-Saxon kings, and how did Christianity change Britain?",
        "disciplinaryFocus": "Evidential Understanding & Archaeological Inference",
        "sources": "Sutton Hoo Mound 1, Helmet & Garnet Clasps; St Martin's Canterbury; Lindisfarne Gospels; Jarrow",
        "keyFigure": "King Raedwald, Edith Pretty, Basil Brown & Venerable Bede",
        "figureRole": "East Anglian Ruler, 1939 Excavators & Northumbrian Historian",
        "vocabulary": ["Ship Burial", "Garnet", "Missionary", "Monastery", "Vellum", "Illuminated"]
      },
      {
        "num": 3,
        "title": "Fury of the Northmen — Lindisfarne & The Great Heathen Army (AD 793–878)",
        "enquiryQuestion": "Why did Viking raiders cross the sea from Scandinavia in AD 793, and how did the Great Heathen Army nearly conquer all England?",
        "disciplinaryFocus": "Cause, Consequence & Maritime Technology",
        "sources": "Anglo-Saxon Chronicle AD 793; Gokstad Longship; Lindisfarne Raider Stone; Cuerdale Silver Hoard",
        "keyFigure": "Monks of Lindisfarne, Ivar the Boneless & Halfdan",
        "figureRole": "Scholars of Holy Island & Commanders of the AD 865 Great Heathen Army",
        "vocabulary": ["Viking", "Clinker-Built", "Draught", "Monastery", "Great Heathen Army", "Hoard"]
      },
      {
        "num": 4,
        "title": "Alfred the Great, Burhs & the Danelaw — Saving Wessex (AD 871–899)",
        "enquiryQuestion": "How did King Alfred save Wessex in AD 878, and why do historians call him 'Alfred the Great'?",
        "disciplinaryFocus": "Historical Significance & Leadership",
        "sources": "Athelney Marshes; Wareham Burh Ramparts; The Alfred Jewel; Anglo-Saxon Chronicle Manuscript",
        "keyFigure": "King Alfred the Great & King Guthrum",
        "figureRole": "King of Wessex (AD 871–899) & Baptised Ruler of the Danelaw",
        "vocabulary": ["Fyrd", "Burh", "Treaty", "Danelaw", "Chronicle", "Aestel"]
      },
      {
        "num": 5,
        "title": "Life in Jorvik & the Danelaw — Were the Vikings Only Fierce Raiders? (c. AD 876–1000)",
        "enquiryQuestion": "What does archaeology from Jorvik (York) reveal about everyday Viking settlers, traders, and craftworkers?",
        "disciplinaryFocus": "Source Provenance & Challenging Stereotypes",
        "sources": "Coppergate Street & Helmet; Carved Antler Comb; Islamic Silver Dirhams; Tynwald / Gosforth Cross",
        "keyFigure": "Craftworkers, Merchants & Law-Speakers of Jorvik",
        "figureRole": "Anglo-Scandinavian Families of the Danelaw",
        "vocabulary": ["Jorvik", "Coppergate", "Dirham", "Thing", "Karl & Thrall", "Old Norse"]
      },
      {
        "num": 6,
        "title": "Aethelflaed, Athelstan, Cnut & 1066 — Struggle for England (AD 900–1066)",
        "enquiryQuestion": "How did Anglo-Saxon and Viking rulers forge one united Kingdom of England — and why did it all change in 1066?",
        "disciplinaryFocus": "Unification, Change & Turning Points",
        "sources": "Aethelflaed Statue; Portrait of King Athelstan (c. AD 934); Cnut Liber Vitae; Bayeux Tapestry & Hastings",
        "keyFigure": "Aethelflaed, King Athelstan, King Cnut & Harold Godwinson",
        "figureRole": "Makers of United England & Defenders of 1066",
        "vocabulary": ["Unification", "Danegeld", "North Sea Empire", "Witan", "Housecarl", "Shield Wall"]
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
              "vocabulary": ["Twelve Tables", "Magistrate", "Vigiles", "Aquae Sulis", "Curse Tablet"]
          },
          {
              "num": 2,
              "title": "Anglo-Saxon Tithings, Wergild and Trial by Ordeal (AD 410–1066)",
              "enquiryQuestion": "Were Anglo-Saxon laws fair community rules or painful superstitions?",
              "disciplinaryFocus": "Community Justice, Compensation & Belief",
              "sources": "Old English Royal Law Code in Textus Roffensis; Medieval Illumination of Sounding a Horn Alarm; Cold-Water Ordeal Woodcut (1584)",
              "keyFigure": "King Alfred the Great",
              "figureRole": "Compiler of the Written Old English Law Code (Domboc)",
              "vocabulary": ["Tithing", "Hue and Cry", "Wergild", "Hundred Court", "Trial by Ordeal"]
          },
          {
              "num": 3,
              "title": "Norman Forest Laws, Sanctuary and Royal Courts (1066–1485)",
              "enquiryQuestion": "How did Norman kings and medieval royal judges change English justice after 1066?",
              "disciplinaryFocus": "Continuity & Change Across 1066",
              "sources": "Bronze Lion-Head Sanctuary Knocker on Durham Cathedral; Original 1215 Sheepskin Exemplar of Magna Carta; Wooden Street Pillory Engraving",
              "keyFigure": "King Henry II",
              "figureRole": "Architect of English Common Law & Twelve-Person Juries",
              "vocabulary": ["Forest Laws", "Poaching", "Common Law", "Magna Carta", "Sanctuary"]
          },
          {
              "num": 4,
              "title": "Tudor Vagrants, High Treason and Witchcraft Trials (1485–1700)",
              "enquiryQuestion": "Why did Tudor and Stuart rulers fear vagrants, plotters, and accused witches so fiercely?",
              "disciplinaryFocus": "Causation, Fear & Changing Attitudes",
              "sources": "Elizabethan Woodcut of Vagabonds Whipped Behind a Cart (1567); Guy Fawkes’s Sheet-Iron Dark Lantern (1605); Matthew Hopkins Woodcut (1647)",
              "keyFigure": "Guy Fawkes & the 1605 Conspirators",
              "figureRole": "Gunpowder Plotters Caught Guarding 36 Barrels Beneath Parliament",
              "vocabulary": ["Vagrant", "Poor Law", "High Treason", "Ducking Stool", "Superstition"]
          },
          {
              "num": 5,
              "title": "Smugglers, Highwaymen and The Bloody Code (1700–1820)",
              "enquiryQuestion": "Why did Britain pass over 200 death-penalty laws—and why did juries stop using them?",
              "disciplinaryFocus": "Cause, Consequence & Unintended Outcomes",
              "sources": "Eighteenth-Century Flintlock Horse Pistol; Newgate Prison Gatehouse Engraving; Transported Tasmanian Convict Bill Thompson in Leg Irons",
              "keyFigure": "Elizabeth Fry",
              "figureRole": "Quaker Prison Reformer Who Pioneered Rehabilitation at Newgate",
              "vocabulary": ["Smuggling", "Highwayman", "Bloody Code", "Transportation", "Rehabilitation"]
          },
          {
              "num": 6,
              "title": "Peel’s 1829 Bobbies, Victorian Prisons and Forensics (1829–Present)",
              "enquiryQuestion": "How have uniformed police, prison reform, and forensic science transformed justice since 1829?",
              "disciplinaryFocus": "Synoptic Change, Prevention & Science",
              "sources": "Painted 19th-Century Wooden Police Truncheons & Rattle; Brixton Prison Tread-Mill Engraving (1822); Modern Forensic DNA Profiling Tank",
              "keyFigure": "Sir Robert Peel & Professor Sir Alec Jeffreys",
              "figureRole": "Founder of the 1829 Metropolitan Police & Discoverer of 1984 DNA Profiling",
              "vocabulary": ["Peelers", "Policing by Consent", "Separate System", "Forensics", "DNA Profiling"]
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
  },
  "ocr_persian_empire": {
    "unitId": "ocr_persian_empire",
    "yearGroup": "GCSE (9–1)",
    "keyStage": "GCSE",
    "title": "OCR Paper 1: The Persian Empire (559–465 BC)",
    "subtitle": "Cyrus the Great, Cambyses II, Darius I & Xerxes I — Expansion, Satrapies, Tolerance & Greece (J198/01 Sec A)",
    "overarchingEnquiry": "How did four Achaemenid kings build, govern, and defend the ancient world’s first multi-continental superpower between 559 and 465 BC?",
    "textbookPdf": "/pdfs/ocr_persian_empire_textbook.pdf",
    "workbookPdf": "/pdfs/ocr_persian_empire_pupil_workbook_master.pdf",
    "enquiries": [
      {
        "num": 1,
        "title": "KT 1.1: The Rise of Cyrus the Great & Conquest of Lydia (559–c.546 BC)",
        "enquiryQuestion": "How did a vassal king from Anshan topple the Median Empire and turn Croesus’ Delphic prophecy against Lydia?",
        "disciplinaryFocus": "Unseen Ancient Passage Analysis (Q3/Q4) & Period Causation",
        "sources": "Nabonidus Chronicle II.1–4; Herodotus 1.53, 1.79–80 & 1.127; Gold Croeseid Stater; Myson Louvre Amphora (G 197)",
        "keyFigure": "Cyrus II (\"Cyrus the Great\") & King Croesus",
        "figureRole": "Founder of the Achaemenid Empire & King of Lydia",
        "vocabulary": ["Anshan", "Vassal", "Astyages", "Harpagus", "Croesus", "Halys River", "Sardis"]
      },
      {
        "num": 2,
        "title": "KT 1.2: The Conquest of Babylon & Cyrus’ Imperial Toleration (539–538 BC)",
        "enquiryQuestion": "Was Cyrus the Great a genuine liberator at Babylon in 539 BC—or antiquity’s shrewdest master of royal propaganda?",
        "disciplinaryFocus": "Unseen Ancient Passage Accuracy (Q3) & Imperial Policy Analysis (Q4)",
        "sources": "Nabonidus Chronicle III.12–18; Herodotus 1.191; The Cyrus Cylinder (BM 90920); Book of Ezra 1:1–4 & Isaiah 45:1",
        "keyFigure": "Cyrus II & King Nabonidus",
        "figureRole": "Conqueror of Babylon & Last Neo-Babylonian Monarch",
        "vocabulary": ["Nabonidus", "Marduk", "Akitu Festival", "Battle of Opis", "Ugbaru", "Cyrus Cylinder", "Edict of Restoration"]
      },
      {
        "num": 3,
        "title": "KT 1.3: The Construction of Pasargadae & the Death of Cyrus (c. 546–530 BC)",
        "enquiryQuestion": "What do the gardens and reliefs of Pasargadae—and the rival stories of Cyrus’ death—reveal about the empire he built?",
        "disciplinaryFocus": "Archaeological Synthesis & Competing Ancient Accounts (Q3/Q5*)",
        "sources": "Gate R Four-Winged Guardian Relief; Tomb of Cyrus & Arrian 6.29; Herodotus 1.214 vs Xenophon Cyropaedia 8.7",
        "keyFigure": "Cyrus II & Queen Tomyris",
        "figureRole": "Builder of Pasargadae & Ruler of the Massagetae",
        "vocabulary": ["Pasargadae", "Pairidaeza", "Winged Genius (Gate R)", "Ashlar Masonry", "Massagetae", "Queen Tomyris", "Cambyses II"]
      },
      {
        "num": 4,
        "title": "KT 2.1: Cambyses’ Conquest of Egypt — Ships, Camels & Pelusium (530–525 BC)",
        "enquiryQuestion": "How did Cambyses II cross a waterless desert and turn a landlocked Persian army into a Mediterranean sea power to conquer Egypt?",
        "disciplinaryFocus": "Campaign Logistics, Naval Diplomacy & Unseen Passage Analysis (Q3/Q4)",
        "sources": "Herodotus 3.1–2, 3.4–9 & 3.11–15; Phoenician Warship Relief (BM 124772); Memphis Alabaster Sphinx",
        "keyFigure": "Cambyses II, Phanes of Halicarnassus & Psammetichus III",
        "figureRole": "Great King of Persia, Greek Defector & Last Saite Pharaoh",
        "vocabulary": ["Amasis II", "Psammetichus III", "Phanes of Halicarnassus", "Polycrates of Samos", "Pelusium", "Memphis", "Sinai Desert"]
      },
      {
        "num": 5,
        "title": "KT 2.2: Madman or Pharaoh? Cambyses & Egyptian Culture (525–522 BC)",
        "enquiryQuestion": "Did Cambyses II really stab Egypt’s sacred Apis bull in a fit of madness—or did Egyptian stones catch Herodotus’ informants lying?",
        "disciplinaryFocus": "Testing Hostile Greek Prose Against Contemporary Egyptian Epigraphy",
        "sources": "Herodotus 3.27–29; Serapeum Year 6 Apis Epitaph Stele (Louvre IM 4133); Green Basalt Statue of Udjahorresnet (Vatican Inv. 22690)",
        "keyFigure": "Cambyses II (\"Mesuti-Re\") & Admiral Udjahorresnet",
        "figureRole": "Persian Pharaoh & Chief Physician / Priest of Sais",
        "vocabulary": ["Apis Bull", "Serapeum of Saqqara", "Udjahorresnet", "Mesuti-Re", "Sais", "Siwa Oasis", "Kush (Ethiopia)"]
      },
      {
        "num": 6,
        "title": "KT 2.3: Cambyses’ Death & Darius’ Overthrow of Bardiya/Gaumata (522 BC)",
        "enquiryQuestion": "Did Darius the Great save Cyrus’ throne from an earless Magian impostor in 522 BC—or assassinate Cyrus’ real son and carve the cover-up into a mountain?",
        "disciplinaryFocus": "Forensic Evaluation of Royal Coup Propaganda (Bisitun vs Herodotus 3)",
        "sources": "Herodotus 3.64–78; Darius I’s Bisitun Rock Relief & Trilingual Inscription (§10–14); Seal of Darius (BM 89132)",
        "keyFigure": "Darius I, Cambyses II & Bardiya / Smerdis / Gaumata",
        "figureRole": "Rival Claimants in the Dynastic Crisis of 522 BC",
        "vocabulary": ["Bardiya (Smerdis)", "Gaumata the Magian", "Bisitun Inscription", "Seven Persian Conspirators", "Otanes", "Ahuramazda", "Achaemenes"]
      },
      {
        "num": 7,
        "title": "KT 3.1: Pacification, Royal Palaces & Imperial Administration (522–c.500 BC)",
        "enquiryQuestion": "How did Darius crush nine rebellions in one year and turn a fragile conquest empire into an organised tax-paying superpower?",
        "disciplinaryFocus": "Unseen Royal Charter Accuracy (Q3) & Administrative Evaluation (Q5*)",
        "sources": "Bisitun §18–20 & §52 vs Herodotus 3.153–158; Susa Charter (DSf) & Apadana Relief; Gold Daric & Herodotus 3.89, 5.52",
        "keyFigure": "Darius I (\"Darius the Great\")",
        "figureRole": "Third Great King & Administrative Architect of Achaemenid Persia",
        "vocabulary": [
          "Nidintu-Bel",
          "Susa",
          "Persepolis",
          "Egyptian Canal",
          "Satrapy",
          "Daric",
          "Royal Road"
        ]
      },
      {
        "num": 8,
        "title": "KT 3.2: Aegean, India, Scythia & the Ionian Revolt (c. 518–493 BC)",
        "enquiryQuestion": "Why did Darius’ frontiers reach from the Indus to the Danube—and why did Ionian Greeks set Sardis on fire in 498 BC?",
        "disciplinaryFocus": "Multi-Causal Rebellion Analysis & Imperial Settlement (Q3/Q4)",
        "sources": "Herodotus 4.44, 4.88 & 4.131–137; Herodotus 5.35–38, 5.97–105; Attic Hoplite-vs-Persian Kylix & Herodotus 6.18–21, 6.42",
        "keyFigure": "Darius I, Aristagoras of Miletus & Satrap Artaphernes",
        "figureRole": "Great King, Milesian Rebel Leader & Satrap of Sardis",
        "vocabulary": [
          "Samos",
          "Scythians",
          "Earth and Water",
          "Hippias",
          "Aristagoras",
          "Miletus",
          "Battle of Lade"
        ]
      },
      {
        "num": 9,
        "title": "KT 3.3: Mardonius’ Expedition, Marathon & Its Aftermath (493–486 BC)",
        "enquiryQuestion": "How did Darius turn Ionian tyrants into democracies in 492 BC—only for citizen hoplites to shock his fleet on the beach of Marathon?",
        "disciplinaryFocus": "Tactical Analysis & Dual Greek-Persian Perspective Evaluation (Q3/Q4/Q5*)",
        "sources": "Herodotus 6.43–48; Corinthian Bronze Helmet (BM 2838) & Herodotus 6.102–106; Soros Mound & Herodotus 6.111–117, 7.1",
        "keyFigure": "Mardonius, Datis & Miltiades the Younger",
        "figureRole": "Persian Commanders & Athenian Strategos at Marathon",
        "vocabulary": [
          "Mardonius",
          "Mount Athos",
          "Datis",
          "Eretria",
          "Marathon",
          "Miltiades",
          "Soros"
        ]
      },
      {
        "num": 10,
        "title": "KT 4.1: Accession of Xerxes, Crushing Revolts & the Persian Army (486–481 BC)",
        "enquiryQuestion": "How did Xerxes win the crown, crush Egypt and Babylon, and organise the largest multi-national army the ancient world had ever seen?",
        "disciplinaryFocus": "Corroborating Royal Inscriptions (XPf/XPh) & Comparative Military Tactics",
        "sources": "Xerxes’ Harem Inscription (XPf) vs Herodotus 7.2–3; Daiva Inscription (XPh) & Herodotus 7.7; Herodotus 7.41, 7.61 & 7.83",
        "keyFigure": "Xerxes I, Queen Atossa & Exiled King Demaratus",
        "figureRole": "Fourth Great King, Daughter of Cyrus & Royal Adviser",
        "vocabulary": [
          "Xerxes I",
          "Artobazanes",
          "Demaratus",
          "Daiva Inscription",
          "Immortals",
          "Spara",
          "Megabyzus"
        ]
      },
      {
        "num": 11,
        "title": "KT 4.2: Preparation, Journey, Battle of Thermopylae & Sack of Athens (481–480 BC)",
        "enquiryQuestion": "How did Xerxes march an empire across two pontoon bridges, break King Leonidas at Thermopylae, and burn the Athenian Acropolis?",
        "disciplinaryFocus": "Imperial Logistics, Battlefield Archaeology & Strategic Assessment (Q3/Q4)",
        "sources": "Herodotus 7.22–24, 7.35–36; Kolonos Hill Arrowheads & Herodotus 7.211–226; Herodotus 8.51–54 (Acropolis & Courier to Susa)",
        "keyFigure": "Xerxes I, King Leonidas of Sparta & Themistocles",
        "figureRole": "Great King, Spartan Commander at Thermopylae & Athenian Strategist",
        "vocabulary": [
          "Mount Athos Canal",
          "Hellespont",
          "Medising",
          "Thermopylae",
          "Leonidas",
          "Ephialtes",
          "Artemisium"
        ]
      },
      {
        "num": 12,
        "title": "KT 4.3: Battle of Salamis, Completing Persepolis & Eurymedon (480–465 BC)",
        "enquiryQuestion": "Did defeat in the narrow Straits of Salamis break Xerxes—or did Persepolis’ Gate of All Nations prove the Persian Empire still stood supreme?",
        "disciplinaryFocus": "Eyewitness Drama vs Near Eastern Architecture & Whole-Period Synthesis (Q5*)",
        "sources": "Lenormant Trireme Relief & Aeschylus Persians 402–426; Gate of All Nations (XPa) & Hall of 100 Columns; Plutarch Cimon 12–13",
        "keyFigure": "Xerxes I, Queen Artemisia, Themistocles & Cimon",
        "figureRole": "Rulers and Naval Commanders Across the Aegean and Persepolis",
        "vocabulary": [
          "Salamis",
          "Themistocles",
          "Artemisia",
          "Aeschylus",
          "Gate of All Nations",
          "Battle of Eurymedon",
          "Cimon"
        ]
      }
    ]
  },
  "ocr_alexander": {
    "unitId": "ocr_alexander",
    "yearGroup": "GCSE (9–1)",
    "keyStage": "GCSE",
    "title": "OCR Paper 1: Alexander the Great (356–323 BC)",
    "subtitle": "Pella, Olympias, Philip II, Persian Conquest, Divine Kingship & Prescribed Set Sources (J198/01 Sec D)",
    "overarchingEnquiry": "Visionary king, son of Zeus Ammon, or ruthless conqueror — how far do our prescribed ancient sources agree on Alexander?",
    "textbookPdf": "/pdfs/ocr_alexander_textbook.pdf",
    "workbookPdf": "/pdfs/ocr_alexander_pupil_workbook_master.pdf",
    "enquiries": [
      {
        "num": 1,
        "title": "KT 1.1: Alexander’s Youth, Olympias, Philip II & Accession (356–336 BC)",
        "enquiryQuestion": "How far did rival parents, divine myths, and Macedonian court ambition forge Alexander before he ever wore the crown?",
        "disciplinaryFocus": "AO3 Prescribed Set-Source Accuracy & 20-Mark Set-Source Evaluation",
        "sources": "Plutarch, Life of Alexander 2–3 & 6–9; Silver Tetradrachm of Lysimachus (BM 1919,0820.1)",
        "keyFigure": "Alexander III, Olympias & Philip II",
        "figureRole": "Macedonian Royal Dynasty at Pella",
        "vocabulary": ["Pella", "Olympias", "Zeus Ammon", "Bucephalas", "Mieza", "Attalus", "Lysimachus"]
      },
      {
        "num": 2,
        "title": "KT 1.2: Murder of Philip II & Reasons for the Persian Expedition (336–334 BC)",
        "enquiryQuestion": "Was Philip II’s assassination a lone bodyguard’s revenge or a palace conspiracy—and why did Alexander immediately march against Persia?",
        "disciplinaryFocus": "Comparing Competing Ancient Accounts (Diodorus 16.91–94 vs Plutarch 9–10)",
        "sources": "Diodorus Siculus, Library of History 16.91–94; Plutarch, Life of Alexander 9–10",
        "keyFigure": "Pausanias, Antipater & Parmenio",
        "figureRole": "Royal Bodyguard & Senior Macedonian Generals",
        "vocabulary": ["Aegae", "Pausanias", "Cleopatra Eurydice", "Antipater", "League of Corinth", "Thebes", "Panhellenic"]
      },
      {
        "num": 3,
        "title": "KT 1.3: Character, Religious Beliefs & Macedonian Warfare (336–334 BC)",
        "enquiryQuestion": "Was Alexander’s conquering success driven more by his Homeric religious devotion or by Philip II’s combined-arms army?",
        "disciplinaryFocus": "Second-Order Causation & Military Mechanism Analysis (Q19 & Q20*)",
        "sources": "Arrian, Campaigns of Alexander 1.11–12 & 7.28–30",
        "keyFigure": "Alexander III, Parmenio & Aristander",
        "figureRole": "Commander-in-Chief, Veteran General & Royal Seer",
        "vocabulary": ["Sarissa", "Phalanx", "Companion Cavalry", "Hypaspists", "Agrianian", "Pothos", "Troy"]
      },
      {
        "num": 4,
        "title": "KT 2.1: Battle of the Granicus & the Gordian Knot (334–333 BC)",
        "enquiryQuestion": "Did Alexander win at the River Granicus through brilliant tactical speed or reckless Homeric risk-taking?",
        "disciplinaryFocus": "Evaluating Arrian’s Eyewitness Military Sources (Ptolemy & Aristobulus)",
        "sources": "Arrian, Campaigns of Alexander 1.11–16 & 2.3",
        "keyFigure": "Alexander III, Cleitus the Black & Memnon of Rhodes",
        "figureRole": "Macedonian King, Royal Squadron Commander & Greek Mercenary Strategist",
        "vocabulary": ["Granicus", "Memnon", "Spithridates", "Cleitus", "Greek Mercenaries", "Gordium", "Gordian Knot"]
      },
      {
        "num": 5,
        "title": "KT 2.2: Siege of Tyre, Issus Artefacts & Foundation Cities (333–331 BC)",
        "enquiryQuestion": "What do the seven-month Siege of Tyre, the Issus artworks, and Alexandria reveal about Alexander as builder and destroyer?",
        "disciplinaryFocus": "Cross-Referencing Literary Siege Accounts with Prescribed Visual Artefacts",
        "sources": "Arrian 2.24; House of the Faun Pompeii Mosaic; Alexander Sarcophagus from Sidon",
        "keyFigure": "Alexander III, Darius III & Abdalonymus of Sidon",
        "figureRole": "Rival Monarchs & Phoenician Client King",
        "vocabulary": ["Issus", "Tyre", "Mole", "Torsion Catapult", "Heracles-Melqart", "Alexandria", "Siwah"]
      },
      {
        "num": 6,
        "title": "KT 2.3: Gaugamela, Persian Gates & the Burning of Persepolis (331–330 BC)",
        "enquiryQuestion": "Why did Darius III’s vast army collapse at Gaugamela—and why did Alexander burn Persepolis once Persia was already his?",
        "disciplinaryFocus": "Triangulating Greek Texts (Plutarch & Arrian) with Near Eastern Cuneiform",
        "sources": "Plutarch 31–33 & 38; Arrian 3.9–15 & 3.18; Babylonian Astronomical Diary (BM 36761)",
        "keyFigure": "Alexander III, Darius III, Ariobarzanes & Thais",
        "figureRole": "Commanders at Gaugamela & Persian Gates; Athenian Courtesan at Persepolis",
        "vocabulary": ["Gaugamela", "Scythed Chariots", "Astronomical Diary", "Babylon", "Persian Gates", "Persepolis", "Thais"]
      },
      {
        "num": 7,
        "title": "KT 3.1: Pursuits of Darius & Bessus, Parmenio & Murder of Cleitus (330–328 BC)",
        "enquiryQuestion": "How did hunting Bessus across Central Asia turn Alexander against his oldest Macedonian veterans, Parmenio and Cleitus?",
        "disciplinaryFocus": "Analysing Deteriorating Companion Relationships in Plutarch 50–51 & Arrian 4.8–9",
        "sources": "Plutarch, Life of Alexander 50–51; Arrian, Campaigns of Alexander 4.8–9",
        "keyFigure": "Bessus (Artaxerxes V), Philotas, Parmenio & Cleitus the Black",
        "figureRole": "Bactrian Regicide & Executed/Slain Macedonian Commanders",
        "vocabulary": ["Bessus", "Bactria", "Philotas", "Parmenio", "Maracanda", "Cleitus", "Dionysus"]
      },
      {
        "num": 8,
        "title": "KT 3.2: Persian Dress, Proskynesis & Callisthenes (330–327 BC)",
        "enquiryQuestion": "Was adopting Persian court dress and proskynesis shrewd imperial statesmanship or eastern autocracy?",
        "disciplinaryFocus": "Ideological Clash Between Macedonian Primus Inter Pares & Persian Kingship",
        "sources": "Arrian, Campaigns of Alexander 4.9–12",
        "keyFigure": "Alexander III, Roxane, Anaxarchus & Callisthenes",
        "figureRole": "King of Asia, Bactrian Noble Bride & Rival Court Philosophers",
        "vocabulary": ["Diadem", "Proskynesis", "Callisthenes", "Anaxarchus", "Royal Pages", "Hermolaus", "Roxane"]
      },
      {
        "num": 9,
        "title": "KT 3.3: Siege of Aornus Rock, Indus Campaign & Mutiny at the Hyphasis (327–326 BC)",
        "enquiryQuestion": "How did Alexander conquer Aornus Rock and King Porus, yet suffer defeat at the hands of his own exhausted soldiers at the Hyphasis?",
        "disciplinaryFocus": "Siege Warfare, Heroic Emulation & Prescribed Coin Iconography (Ptolemy I Tetradrachm)",
        "sources": "Arrian 4.28–30; Silver Tetradrachm of Ptolemy I (Elephant-Scalp Headdress, BM 1987,0649.508)",
        "keyFigure": "Alexander III, King Porus & Coenus",
        "figureRole": "Conqueror of Aornus, Indian Monarch at the Hydaspes & Spokesman at the Hyphasis",
        "vocabulary": ["Aornus Rock", "Heracles", "Hydaspes", "Porus", "War Elephants", "Hyphasis", "Coenus"]
      },
      {
        "num": 10,
        "title": "KT 4.1: Gedrosian Return, Mass Marriages at Susa & Army Relations (325–324 BC)",
        "enquiryQuestion": "Did the Gedrosian desert disaster, Susa mass weddings, and Opis mutiny heal or deepen the rift between Alexander and his army?",
        "disciplinaryFocus": "Evaluating Imperial Integration vs Macedonian Army Grievance (Arrian 7.4)",
        "sources": "Arrian, Campaigns of Alexander 7.4",
        "keyFigure": "Alexander III, Nearchus, Stateira & Craterus",
        "figureRole": "Fleet Admiral, Achaemenid Royal Bride & Veteran Commander",
        "vocabulary": ["Gedrosian Desert", "Nearchus", "Susa", "Stateira", "Epigoni", "Opis Mutiny", "Banquet of Reconciliation"]
      },
      {
        "num": 11,
        "title": "KT 4.2: Hephaestion’s Death at Ecbatana & Royal Grief (324–323 BC)",
        "enquiryQuestion": "What does Alexander’s extreme reaction to Hephaestion’s death reveal about his character, companions, and Homeric self-image?",
        "disciplinaryFocus": "Assessing Variant Traditions Inside Arrian 7.14",
        "sources": "Arrian, Campaigns of Alexander 7.14",
        "keyFigure": "Hephaestion & Alexander III",
        "figureRole": "Chiliarch (Grand Vizier), Closest Companion & Grieving Monarch",
        "vocabulary": ["Ecbatana", "Hephaestion", "Chiliarch", "Patroclus", "Sacred Fire", "Asclepius", "Hero Cult"]
      },
      {
        "num": 12,
        "title": "KT 4.3: Alexander’s Death in Babylon & Differing Explanations (323 BC)",
        "enquiryQuestion": "Fever, heavy wine, or Macedonian poison — why do ancient writers disagree over Alexander’s death and legacy in Babylon?",
        "disciplinaryFocus": "Whole-Course Synthesis & AO3 Comparison (Plutarch 73–77 vs Arrian 7.24–30)",
        "sources": "Plutarch, Life of Alexander 73–77; Arrian, Campaigns of Alexander 7.24–26 & 7.28–30",
        "keyFigure": "Alexander III, Medius, Antipater, Cassander & Perdiccas",
        "figureRole": "Dying King in Babylon & Rival Successor Factions",
        "vocabulary": ["Babylon", "Chaldeans", "Royal Journals", "Medius", "Iolaus", "Cassander", "Successors"]
      }
    ]
  },
  "ocr_foundations_of_rome": {
    "unitId": "ocr_foundations_of_rome",
    "yearGroup": "GCSE (9–1)",
    "keyStage": "GCSE",
    "title": "OCR Paper 2: The Foundations of Rome — From Kingship to Republic (753–440 BC)",
    "subtitle": "Legendary & Etruscan Kings, Palatine Archaeology, the 509 BC Republic & Struggle of the Orders (J198/02 Sec A)",
    "overarchingEnquiry": "How far does Roman archaeology confirm or contradict Livy and Dionysius’ stories of Rome’s seven kings, the 509 BC revolution, and the Struggle of the Orders?",
    "textbookPdf": "/pdfs/ocr_foundations_of_rome_textbook.pdf",
    "workbookPdf": "/pdfs/ocr_foundations_of_rome_pupil_workbook_master.pdf",
    "enquiries": [
      {
        "num": 1,
        "title": "KT 1.1: Aeneas, Romulus & Archaeological Origins of Rome (753 BC)",
        "enquiryQuestion": "How do Livy and Dionysius’ foundation myths of Aeneas and Romulus compare with Iron Age archaeology on the Palatine Hill?",
        "disciplinaryFocus": "Separating Myth from Reality: Augustan Literature vs 8th-Century BC Archaeology",
        "sources": "Livy Preface & 1.4–7; Dionysius 1.72–79; Palatine Hut Post-Holes, Villanovan Hut Urn & Capitoline Wolf",
        "keyFigure": "Aeneas, Romulus, Remus & Titus Livius (Livy)",
        "figureRole": "Legendary Founders & Augustan Historian",
        "vocabulary": ["Aeneas", "Alba Longa", "Romulus", "Palatine Hill", "Auspices", "Villanovan", "Pomerium"]
      },
      {
        "num": 2,
        "title": "KT 1.2: Romulus’ Institutions, the Sabines, Senate & Roman Army (753–716 BC)",
        "enquiryQuestion": "How did Romulus turn a hilltop refuge into an organised city-state through the Senate, Sabine union, and citizen army?",
        "disciplinaryFocus": "Political, Social & Military Foundation Institutions (Q2 & Q4)",
        "sources": "Livy 1.8–13 & 1.16; Dionysius 2.9–14; Silver Denarius of L. Titurius Sabinus (89 BC)",
        "keyFigure": "Romulus, Hersilia & King Titus Tatius",
        "figureRole": "First Roman King, Sabine Mediator & Sabine Co-Ruler",
        "vocabulary": ["Asylum", "Senate", "Patres", "Patronage", "Sabines", "Celeres", "Quirinus"]
      },
      {
        "num": 3,
        "title": "KT 1.3: Numa Pompilius, Tullus Hostilius & Ancus Marcius (715–616 BC)",
        "enquiryQuestion": "How did Numa’s priesthoods, Tullus’ destruction of Alba Longa, and Ancus’ Tiber expansion shape early royal Rome?",
        "disciplinaryFocus": "Change & Continuity Across Legendary Monarchs",
        "sources": "Livy 1.19–21, 1.24–29 & 1.32–33; Temple of Vesta & Lapis Niger",
        "keyFigure": "Numa Pompilius, Tullus Hostilius (Horatii) & Ancus Marcius",
        "figureRole": "Second, Third & Fourth Legendary Kings of Rome",
        "vocabulary": ["Numa Pompilius", "Vestal Virgins", "Pontifex Maximus", "Temple of Janus", "Horatii", "Provocatio", "Ostia"]
      },
      {
        "num": 4,
        "title": "KT 2.1: Tarquinius Priscus, Urban Rome & Etruscan Power (616–579 BC)",
        "enquiryQuestion": "How did Tarquinius Priscus gain the throne and use personal wealth, victories, and grand building projects to secure Etruscan power?",
        "disciplinaryFocus": "Political Legitimacy, Urbanisation & Economic Significance",
        "sources": "Livy 1.34–38; Dionysius 3.67–68; Cloaca Maxima & Sarcophagus of the Spouses",
        "keyFigure": "Lucius Tarquinius Priscus (Lucumo) & Queen Tanaquil",
        "figureRole": "Fifth King of Rome & Etruscan Kingmaker Queen",
        "vocabulary": ["Etruscans", "Tarquinius Priscus", "Tanaquil", "Cloaca Maxima", "Circus Maximus", "Fasces", "Equites"]
      },
      {
        "num": 5,
        "title": "KT 2.2: Servius Tullius — Omens, Census Reforms & Army Reorganisation (578–535 BC)",
        "enquiryQuestion": "Why do Roman writers and Etruscan tomb paintings remember Servius Tullius as archaic Rome’s greatest constitutional reformer?",
        "disciplinaryFocus": "Constitutional & Hoplite Military Reform + François Tomb Archaeology",
        "sources": "Livy 1.39 & 1.42–45; François Tomb Fresco at Vulci (Macstrna / Mastarna); Servian Wall",
        "keyFigure": "Servius Tullius (Mastarna) & Tanaquil",
        "figureRole": "Sixth Reformer King of Rome",
        "vocabulary": ["Servius Tullius", "Mastarna", "Census", "Centuriate Assembly", "Hoplite", "Servian Wall", "Temple of Diana"]
      },
      {
        "num": 6,
        "title": "KT 2.3: Tyranny of Tarquinius Superbus & Evidence for the Etruscan Era (534–509 BC)",
        "enquiryQuestion": "Was Tarquinius Superbus a bloodstained tyrant or a powerful state-builder—and what does Etruscan archaeology prove?",
        "disciplinaryFocus": "Evaluating Literary Tyranny Tropes vs Capitoline & Pyrgi Archaeology",
        "sources": "Livy 1.47–56; Temple of Jupiter Optimus Maximus Foundations; Pyrgi Gold Tablets",
        "keyFigure": "Lucius Tarquinius Superbus, Tullia & Sextus Tarquinius",
        "figureRole": "Seventh and Final King of Rome & Royal Family",
        "vocabulary": ["Tarquinius Superbus", "Tullia", "Turnus Herdonius", "Gabii", "Jupiter Optimus Maximus", "Sibylline Books", "Pyrgi Tablets"]
      },
      {
        "num": 7,
        "title": "KT 3.1: Expulsion of Superbus, Creation of the Consulship & Senate (509 BC)",
        "enquiryQuestion": "How did the outrage against Lucretia overthrow the monarchy in 509 BC, and how did the new consulship prevent one-man rule?",
        "disciplinaryFocus": "Political Revolution: Monarchy to Dual Annual Magistracy",
        "sources": "Livy 1.57–60 & 2.1–5; Capitoline Brutus Bronze",
        "keyFigure": "Lucretia, Lucius Junius Brutus & Publius Valerius Publicola",
        "figureRole": "Roman Matron & Founding Consuls of the Republic",
        "vocabulary": ["Lucretia", "Regnum", "Lucius Junius Brutus", "Consulship", "Collegiality", "Rex Sacrorum", "Publicola"]
      },
      {
        "num": 8,
        "title": "KT 3.2: Silva Arsia, Lars Porsena & the Battle of Lake Regillus (509–496 BC)",
        "enquiryQuestion": "How did the infant Roman Republic survive royalist counter-attacks at Silva Arsia, Lars Porsena’s siege, and Lake Regillus?",
        "disciplinaryFocus": "Military Survival & Patriotic Heroic Legends vs Contradictory Traditions",
        "sources": "Livy 2.6–7, 2.9–13 & 2.19–20; Temple of Castor and Pollux",
        "keyFigure": "Lars Porsena, Horatius Cocles, Cloelia & Dictator Aulus Postumius",
        "figureRole": "Etruscan King of Clusium, Roman Defenders & Republican Dictator",
        "vocabulary": ["Silva Arsia", "Lars Porsena", "Horatius Cocles", "Mucius Scaevola", "Dictator", "Lake Regillus", "Foedus Cassianum"]
      },
      {
        "num": 9,
        "title": "KT 3.3: Patrician-Plebeian Tensions & Early Republican Evidence (509–494 BC)",
        "enquiryQuestion": "Why did replacing kings with patrician consuls plunge ordinary plebeian citizen-soldiers into a bitter debt crisis?",
        "disciplinaryFocus": "Social & Economic Class Friction + Epigraphic Evidence (Lapis Satricanus)",
        "sources": "Livy 2.21–27; Lapis Satricanus Inscription (Satricum)",
        "keyFigure": "Publius Servilius, Appius Claudius Sabinus & Plebeian Veteran Centurion",
        "figureRole": "Rival Moderate and Hardline Consuls of 495 BC",
        "vocabulary": ["Patricians", "Plebeians", "Nexum", "Debt Bondage", "Ager Publicus", "Appius Claudius", "Lapis Satricanus"]
      },
      {
        "num": 10,
        "title": "KT 4.1: Sicinius, the First Secession & Plebeian Soldier Leverage (494 BC)",
        "enquiryQuestion": "How did Lucius Sicinius and Rome’s plebeian soldiers use a peaceful military strike at Mons Sacer to win political power?",
        "disciplinaryFocus": "Impact of Warfare on Domestic Roman Politics",
        "sources": "Livy 2.31–33; Dionysius of Halicarnassus 6.83–89",
        "keyFigure": "Lucius Sicinius Vellutus, Manius Valerius & Menenius Agrippa",
        "figureRole": "Plebeian Secession Leader, Dictator & Senatorial Envoy",
        "vocabulary": ["First Secession", "Mons Sacer", "Sicinius", "Menenius Agrippa", "Tribunes of the Plebs", "Sacrosanctity", "Intercessio"]
      },
      {
        "num": 11,
        "title": "KT 4.2: Volero Publilius’ Uprising (471 BC) & the Appius Claudius Family (486–470 BC)",
        "enquiryQuestion": "How did Volero Publilius free plebeian elections from patrician patrons in 471 BC despite fierce Claudian opposition?",
        "disciplinaryFocus": "Institutional Reform & Factional Aristocratic Obstruction",
        "sources": "Livy 2.41 & 2.55–58",
        "keyFigure": "Volero Publilius, Gaius Laetorius & Appius Claudius Sabinus",
        "figureRole": "Plebeian Reformers (472–471 BC) & Patrician Opponent",
        "vocabulary": ["Spurius Cassius", "Volero Publilius", "Lex Publilia", "Concilium Plebis", "Tribal Assembly", "Claudii", "Volsci"]
      },
      {
        "num": 12,
        "title": "KT 4.3: Decemvirates, Twelve Tables, Second Secession & Valerio-Horatian Laws (451–440 BC)",
        "enquiryQuestion": "Did the Twelve Tables, Second Secession, and Valerio-Horatian Laws secure plebeian liberty or preserve patrician dominance by 440 BC?",
        "disciplinaryFocus": "Two-Era Whole-Period Evaluation (Q5* 20m + 5 SPaG)",
        "sources": "Twelve Tables Clauses; Livy 3.33–55 & 4.1–6",
        "keyFigure": "Appius Claudius (Decemvir), Verginia, Lucius Valerius & Marcus Horatius",
        "figureRole": "Tyrannical Decemvir, Plebeian Victim & Reformer Consuls of 449 BC",
        "vocabulary": ["Decemvirate", "Twelve Tables", "Verginia", "Second Secession", "Valerio-Horatian Laws", "Plebiscita", "Lex Canuleia"]
      }
    ]
  },
  "ocr_cleopatra": {
    "unitId": "ocr_cleopatra",
    "yearGroup": "GCSE (9–1)",
    "keyStage": "GCSE",
    "title": "OCR Paper 2: Cleopatra — Rome and Egypt (69–30 BC)",
    "subtitle": "Ptolemaic Alexandria, Isis Kingship, Julius Caesar, Mark Antony, Actium & Prescribed Set Sources (J198/02 Sec C)",
    "overarchingEnquiry": "Astute multilingual pharaoh or Augustan propaganda monster — how accurately do our prescribed Roman texts and Egyptian coins portray Cleopatra VII?",
    "textbookPdf": "/pdfs/ocr_cleopatra_textbook.pdf",
    "workbookPdf": "/pdfs/ocr_cleopatra_pupil_workbook_master.pdf",
    "enquiries": [
      {
        "num": 1,
        "title": "KT 1.1: Family, Education, Character & Roman Clientage (69–51 BC)",
        "enquiryQuestion": "How did Macedonian dynastic rivalry, Alexandrian scholarship, and Roman client-debt shape young Cleopatra VII before 51 BC?",
        "disciplinaryFocus": "Ptolemaic Heritage, Roman Attitudes to Foreigners & Prescribed Portraits",
        "sources": "Coin of Ptolemy XII Auletes (BM); Marble Head of Young Cleopatra; Plutarch, Life of Antony 27",
        "keyFigure": "Cleopatra VII, Ptolemy XII Auletes & Aulus Gabinius",
        "figureRole": "Princess of Egypt, Debt-Ridden Father Pharaoh & Roman Proconsul",
        "vocabulary": ["Ptolemaic", "Alexandria", "Ptolemy XII Auletes", "Client State", "Gabiniani", "Berenice IV", "Philopator"]
      },
      {
        "num": 2,
        "title": "KT 1.2: Accession, Civil War with Ptolemy XIII & Sibling Rivalry (51–48 BC)",
        "enquiryQuestion": "Why did Cleopatra’s early joint reign collapse into civil war against Ptolemy XIII’s regents on the eve of Caesar’s arrival?",
        "disciplinaryFocus": "Dynastic Factional Politics & Roman Intervention (Plutarch, Caesar 48)",
        "sources": "Plutarch, Life of Caesar 48",
        "keyFigure": "Cleopatra VII, Ptolemy XIII, Pothinus, Achillas & Arsinoe IV",
        "figureRole": "Rival Royal Siblings & Alexandrian Court Regents",
        "vocabulary": ["Co-Regency", "Buchis Bull", "Ptolemy XIII", "Pothinus", "Pelusium", "Pompey the Great", "Arsinoe IV"]
      },
      {
        "num": 3,
        "title": "KT 1.3: Meeting Julius Caesar, the Alexandrian War & Birth of Caesarion (48–47 BC)",
        "enquiryQuestion": "Why did Julius Caesar risk his small Roman force to enthrone Cleopatra, and what did their alliance achieve for both Egypt and Rome?",
        "disciplinaryFocus": "Comparing Plutarch, Cassius Dio & Suetonius on Political vs Personal Motives",
        "sources": "Plutarch, Caesar 48–49; Cassius Dio 42.44–45; Suetonius, Julius Caesar 52",
        "keyFigure": "Cleopatra VII, Julius Caesar, Apollodorus & Ptolemy XV Caesarion",
        "figureRole": "Allied Rulers in the Alexandrian War & Infant Co-Ruler",
        "vocabulary": ["Apollodorus", "Alexandrian War", "Pharos", "Ptolemy XIV", "Nile Cruise", "Caesarion", "Grain Supply"]
      },
      {
        "num": 4,
        "title": "KT 2.1: Graeco-Egyptian Persona, Promotion of Isis & Archaeology (47–30 BC)",
        "enquiryQuestion": "How did Cleopatra fuse Hellenistic Greek queenship with Egyptian Isis-Hathor divinity across temples and coins?",
        "disciplinaryFocus": "AO3 Archaeological Set-Source Analysis (Dendera Relief & Cyprus/Ascalon Coins)",
        "sources": "Dendera Relief of Cleopatra & Caesarion; Cyprus Bronze Coin; Ascalon Portrait Coin",
        "keyFigure": "Cleopatra VII (Thea Philopator / New Isis) & Ptolemy XV Caesarion",
        "figureRole": "Graeco-Egyptian Co-Monarchs",
        "vocabulary": ["Graeco-Egyptian", "Isis", "Hathor", "Dendera", "Diadem", "Cornucopia", "Ascalon"]
      },
      {
        "num": 5,
        "title": "KT 2.2: Domestic Rule, Egyptian Subjects & Territorial Ambition (47–44 BC)",
        "enquiryQuestion": "How successfully did Cleopatra govern her Egyptian subjects, manage Nile famine, and rebuild Ptolemaic territory?",
        "disciplinaryFocus": "Domestic Statecraft Beyond Hostile Roman Propaganda",
        "sources": "Plutarch, Life of Antony 27; Cyprus & Eastern Mediterranean Context",
        "keyFigure": "Cleopatra VII & Priests of Memphis/Upper Egypt",
        "figureRole": "First Egyptian-Speaking Ptolemaic Monarch & Native Priesthood",
        "vocabulary": ["Koine Greek", "Demotic Egyptian", "Inundation", "Granaries", "Cyprus", "Monopolies", "Priesthood"]
      },
      {
        "num": 6,
        "title": "KT 2.3: Cleopatra’s Visit to Rome & Julius Caesar’s Assassination (46–44 BC)",
        "enquiryQuestion": "Why did Cleopatra’s stay at Caesar’s villa in Rome and her golden statue in Venus Genetrix’s temple scandalise Roman senators?",
        "disciplinaryFocus": "Evaluating Eyewitness Hostility in Cicero’s Letters vs Suetonius & Dio",
        "sources": "Cicero, Letter to Atticus 15.15; Suetonius, Julius Caesar 52; Cassius Dio 43.27",
        "keyFigure": "Cleopatra VII, Julius Caesar & Marcus Tullius Cicero",
        "figureRole": "Visiting Friend and Ally of Rome, Dictator & Senatorial Critic",
        "vocabulary": ["Horti Caesaris", "Friend and Ally", "Venus Genetrix", "Cicero", "Helvius Cinna", "Ides of March", "Regnum"]
      },
      {
        "num": 7,
        "title": "KT 3.1: Mark Antony’s Position & the Meeting at Tarsus (44–41 BC)",
        "enquiryQuestion": "How did Cleopatra turn Mark Antony’s stern summons to Tarsus in 41 BC into a dazzling diplomatic triumph for Egypt?",
        "disciplinaryFocus": "Analysing Theatrical Hellenistic Diplomacy in Plutarch, Antony 24–29",
        "sources": "Plutarch, Life of Antony 24–29",
        "keyFigure": "Mark Antony, Cleopatra VII & Quintus Dellius",
        "figureRole": "Eastern Triumvir, Queen of Egypt & Roman Envoy",
        "vocabulary": ["Second Triumvirate", "Philippi", "Ephesus", "Dionysus", "Tarsus", "River Cydnus", "Inimitable Livers"]
      },
      {
        "num": 8,
        "title": "KT 3.2: Alliance, Eastern Territories, Parthia & Octavia (40–35 BC)",
        "enquiryQuestion": "Was Mark Antony’s partnership with Cleopatra driven by blind passion or hard military need for ships, cash, and Eastern stability?",
        "disciplinaryFocus": "Strategic vs Moral Explanations (Plutarch, Antony 30–37, 51, 53 & Velleius 2.82)",
        "sources": "Plutarch, Life of Antony 30–33, 36–37, 51, 53; Velleius Paterculus 2.82",
        "keyFigure": "Mark Antony, Cleopatra VII & Octavia Minor",
        "figureRole": "Triumvir, Eastern Queen & Roman Wife/Mediator",
        "vocabulary": ["Pact of Brundisium", "Octavia", "Antioch", "Coele-Syria", "Jericho Balsam", "Parthia", "Leucocome"]
      },
      {
        "num": 9,
        "title": "KT 3.3: Donations of Alexandria & Breakdown with Octavian (34–32 BC)",
        "enquiryQuestion": "How far were Cleopatra and the 34 BC Donations of Alexandria responsible for the final rupture between Antony and Octavian?",
        "disciplinaryFocus": "Cross-Referencing Plutarch 55–59 with the Prescribed 32 BC Silver Denarius",
        "sources": "Plutarch, Life of Antony 55–59; Silver Denarius of Antony & Cleopatra (32 BC, RRC 543/1)",
        "keyFigure": "Cleopatra VII, Mark Antony & Octavian",
        "figureRole": "Queen of Kings, Eastern Triumvir & Master of Rome",
        "vocabulary": ["Artavasdes", "Donations of Alexandria", "Queen of Kings", "Alexander Helios", "Cleopatra Selene", "Vestal Virgins", "Armenia Devicta"]
      },
      {
        "num": 10,
        "title": "KT 4.1: Causes of War & Preparations for Actium (32–31 BC)",
        "enquiryQuestion": "Why did Octavian declare war formally on Cleopatra rather than Antony, and why did Cleopatra’s presence split Antony’s war council?",
        "disciplinaryFocus": "Propaganda Framing, Defections & Supply Logistics (Plutarch 56–62 & Velleius 2.82–84)",
        "sources": "Plutarch, Life of Antony 56–62; Velleius Paterculus 2.82–84",
        "keyFigure": "Octavian, Marcus Vipsanius Agrippa, Cleopatra VII & Canidius",
        "figureRole": "Rival Commanders & Strategists in the Ionian Campaign",
        "vocabulary": ["Fetial Rite", "Tota Italia", "Ephesus", "Samos", "Canidius", "Domitius Ahenobarbus", "Methone"]
      },
      {
        "num": 11,
        "title": "KT 4.2: The Battle of Actium — Roles, Outcome & Competing Views (2 Sept 31 BC)",
        "enquiryQuestion": "Panicked betrayal or pre-planned breakout — why did Antony and Cleopatra lose the Battle of Actium, and how do ancient writers disagree?",
        "disciplinaryFocus": "Comparing Military History vs Augustan Epic (Plutarch, Velleius & Virgil Aeneid 8)",
        "sources": "Plutarch, Antony 63–69; Velleius Paterculus 2.84–86; Virgil, Aeneid 8.675–731",
        "keyFigure": "Agrippa, Octavian, Mark Antony & Cleopatra VII",
        "figureRole": "Commanders in the Gulf of Actium (2 September 31 BC)",
        "vocabulary": ["Actium", "Agrippa", "Liburnians", "Quinqueremes", "Sistrum", "Anubis", "Breakout"]
      },
      {
        "num": 12,
        "title": "KT 4.3: Fall of Alexandria, the Suicides & Significance for Octavian (31–30 BC)",
        "enquiryQuestion": "Why did Cleopatra choose royal suicide in August 30 BC, and how did her death cement Octavian’s sole rule yet deny him his ultimate prize?",
        "disciplinaryFocus": "Whole-Course Synthesis & Poetic Ambivalence (Plutarch 72–86, Velleius 2.87 & Horace Odes 1.37)",
        "sources": "Plutarch, Antony 72–79 & 81–86; Velleius Paterculus 2.87; Horace, Odes 1.37",
        "keyFigure": "Cleopatra VII, Mark Antony, Octavian, Olympus & Charmion",
        "figureRole": "Final Ptolemaic Monarch, Roman Conqueror, Royal Physician & Attendant",
        "vocabulary": ["Mausoleum", "Proculeius", "Dolabella", "Roman Triumph", "Asp", "Fatale Monstrum", "Aegypto Capta"]
      }
    ]
  },
  "aqa_conflict_ww1": {
    "unitId": "aqa_conflict_ww1",
    "yearGroup": "GCSE (9–1)",
    "keyStage": "GCSE",
    "unitTitle": "Conflict and Tension: The First World War, 1894–1918",
    "specCode": "AQA Paper 1 Sec B (8145/1B/A)",
    "overarchingEnquiry": "Why did great-power rivalries erupt into the First World War in 1914, lock into four years of attrition, and end in Germany’s defeat in 1918?",
    "textbookPdf": "/pdfs/aqa_conflict_ww1_textbook.pdf",
    "workbookPdf": "/pdfs/aqa_conflict_ww1_pupil_workbook.pdf",
    "enquiries": [
      {
        "num": 1,
        "title": "KT 1.1: The Alliance System: Triple Alliance, Franco-Russian Alliance & Triple Entente (1894–1914)",
        "enquiryQuestion": "How did the Alliance System divide Europe into two armed camps between 1894 and 1914?",
        "keyTopic": "Part 1 (KT1): The Causes of the First World War, 1894–1914",
        "stages": [
          "The Triple Alliance & Franco-Russian Pact",
          "Ending Splendid Isolation & the Entente Cordiale",
          "The Anglo-Russian Agreement & Triple Entente",
          "Fear of Encirclement & Mutual Suspicion",
          "How Alliances Turned Local Crises Global"
        ],
        "examFocus": "AQA Paper 1B Q1: Source Analysis — Support / Oppose (4m) • AQA Paper 1B Q3: Write an Account — Analytical Narrative (8m) • AQA Paper 1B Q4: Statement Evaluation Essay (16m + 4 SPaG)"
      },
      {
        "num": 2,
        "title": "KT 1.2: Anglo-German Rivalry: Weltpolitik, Colonial Tensions & the Naval Race (1897–1912)",
        "enquiryQuestion": "Why did Kaiser Wilhelm II’s Weltpolitik and the naval race turn Britain into Germany’s rival?",
        "keyTopic": "Part 1 (KT1): The Causes of the First World War, 1894–1914",
        "stages": [
          "Kaiser Wilhelm II & Weltpolitik",
          "Colonial Tensions & Imperial Competition",
          "Admiral Tirpitz & the German Naval Laws",
          "HMS Dreadnought & the Anglo-German Naval Race",
          "European Rearmament on Land & Sea"
        ],
        "examFocus": "AQA Paper 1B Q1: Source Analysis — Support / Oppose (4m) • AQA Paper 1B Q2: Utility of Two Sources (12m) • AQA Paper 1B Q4: Statement Evaluation Essay (16m + 4 SPaG)"
      },
      {
        "num": 3,
        "title": "KT 1.3: International Crises: Morocco (1905 & 1911) & the Balkans (1908–1913)",
        "enquiryQuestion": "How did crises in Morocco and the Balkans push Europe closer to general war between 1905 and 1913?",
        "keyTopic": "Part 1 (KT1): The Causes of the First World War, 1894–1914",
        "stages": [
          "First Moroccan Crisis: Tangier & Algeciras",
          "Second Moroccan Crisis: The Agadir Gunboat",
          "The Bosnian Crisis: Austria Annexes Bosnia",
          "First & Second Balkan Wars",
          "Impact on International Relations by 1914"
        ],
        "examFocus": "AQA Paper 1B Q1: Source Analysis — Support / Oppose (4m) • AQA Paper 1B Q3: Write an Account — Analytical Narrative (8m) • AQA Paper 1B Q4: Statement Evaluation Essay (16m + 4 SPaG)"
      },
      {
        "num": 4,
        "title": "KT 1.4: Outbreak of War: Sarajevo, the July Crisis, Schlieffen Plan & Belgium (1914)",
        "enquiryQuestion": "How did the assassination in Sarajevo escalate through the July Crisis into a European war in August 1914?",
        "keyTopic": "Part 1 (KT1): The Causes of the First World War, 1894–1914",
        "stages": [
          "Sarajevo: Assassination of Franz Ferdinand",
          "The German Blank Cheque & Austrian Ultimatum",
          "Mobilisation & Germany’s Two-Front Gamble",
          "The Schlieffen Plan & Neutral Belgium",
          "Who Was Most to Blame for the Outbreak?"
        ],
        "examFocus": "AQA Paper 1B Q1: Source Analysis — Support / Oppose (4m) • AQA Paper 1B Q2: Utility of Two Sources (12m) • AQA Paper 1B Q4: Statement Evaluation Essay (16m + 4 SPaG)"
      },
      {
        "num": 5,
        "title": "KT 2.1: The Schlieffen Plan: Reasons for Failure, Marne & Race to the Sea (1914)",
        "enquiryQuestion": "Why did Germany’s Schlieffen Plan fail in 1914 and turn a war of movement into trench stalemate?",
        "keyTopic": "Part 2 (KT2): The First World War: Stalemate, 1914–1917",
        "stages": [
          "Why Germany Designed the Schlieffen Plan",
          "Moltke’s Changes & Belgian Resistance at Liège",
          "The BEF at Mons & Rapid Russian Mobilisation",
          "The Battle of the Marne Halts Germany",
          "The Race to the Sea & Birth of Trench Stalemate"
        ],
        "examFocus": "AQA Paper 1B Q1: Source Analysis — Support / Oppose (4m) • AQA Paper 1B Q3: Write an Account — Analytical Narrative (8m) • AQA Paper 1B Q4: Statement Evaluation Essay (16m + 4 SPaG)"
      },
      {
        "num": 6,
        "title": "KT 2.2: The Western Front: Trench Warfare, War of Attrition & New Technology (1914–1917)",
        "enquiryQuestion": "Why did trench warfare and new weapons turn the Western Front into a brutal war of attrition?",
        "keyTopic": "Part 2 (KT2): The First World War: Stalemate, 1914–1917",
        "stages": [
          "Anatomy of a Trench System",
          "Living Conditions in the Trenches",
          "Why Defence Beat Attack: Barbed Wire & Machine Guns",
          "Heavy Artillery, Creeping Barrages & Poison Gas",
          "Tanks & Aircraft Reconnaissance Transform Warfare"
        ],
        "examFocus": "AQA Paper 1B Q1: Source Analysis — Support / Oppose (4m) • AQA Paper 1B Q2: Utility of Two Sources (12m) • AQA Paper 1B Q4: Statement Evaluation Essay (16m + 4 SPaG)"
      },
      {
        "num": 7,
        "title": "KT 2.3: Key Battles on the Western Front: Verdun, the Somme & Passchendaele (1916–1917)",
        "enquiryQuestion": "Were the battles of Verdun, the Somme, and Passchendaele futile slaughter or vital attrition?",
        "keyTopic": "Part 2 (KT2): The First World War: Stalemate, 1914–1917",
        "stages": [
          "Battle of Verdun: \"Bleed France White\"",
          "Battle of the Somme: First Day Disaster",
          "Debates Over Haig & the Somme Campaign",
          "Passchendaele (Third Ypres): Drowning in Mud",
          "Imperial & Global Contributions on the Western Front"
        ],
        "examFocus": "AQA Paper 1B Q1: Source Analysis — Support / Oppose (4m) • AQA Paper 1B Q3: Write an Account — Analytical Narrative (8m) • AQA Paper 1B Q4: Statement Evaluation Essay (16m + 4 SPaG)"
      },
      {
        "num": 8,
        "title": "KT 2.4: The Wider War: Gallipoli (1915), Other Fronts & the War at Sea (1914–1917)",
        "enquiryQuestion": "Why did Britain fail at Gallipoli in 1915, and why did the War at Sea prove decisive?",
        "keyTopic": "Part 2 (KT2): The First World War: Stalemate, 1914–1917",
        "stages": [
          "The Gallipoli Campaign: Aims, ANZACs & Mustafa Kemal",
          "The Eastern Front, Middle East & Africa",
          "The British Naval Blockade & Battle of Jutland",
          "German U-Boats, the Lusitania & Unrestricted Warfare",
          "How the Convoy System Defeated U-Boats"
        ],
        "examFocus": "AQA Paper 1B Q1: Source Analysis — Support / Oppose (4m) • AQA Paper 1B Q2: Utility of Two Sources (12m) • AQA Paper 1B Q4: Statement Evaluation Essay (16m + 4 SPaG)"
      },
      {
        "num": 9,
        "title": "KT 3.1: Changes in the Allied Forces: Bolshevik Revolution, Brest-Litovsk & US Entry (1917–1918)",
        "enquiryQuestion": "How did Russia’s withdrawal and the entry of the USA transform the balance of the war in 1917–1918?",
        "keyTopic": "Part 3 (KT3): Ending the War, 1917–1918",
        "stages": [
          "Consequences of the Bolshevik Revolution",
          "The Harsh Treaty of Brest-Litovsk",
          "Why the USA Entered the War: U-Boats & Zimmermann",
          "Impact of US Entry: Finance, Supplies & Manpower",
          "The Strategic Race Between East and West"
        ],
        "examFocus": "AQA Paper 1B Q1: Source Analysis — Support / Oppose (4m) • AQA Paper 1B Q3: Write an Account — Analytical Narrative (8m) • AQA Paper 1B Q4: Statement Evaluation Essay (16m + 4 SPaG)"
      },
      {
        "num": 10,
        "title": "KT 3.2: Military Developments in 1918: Ludendorff’s Spring Offensive (March–July 1918)",
        "enquiryQuestion": "Why did Ludendorff’s 1918 Spring Offensive win dramatic early gains before collapsing in July?",
        "keyTopic": "Part 3 (KT3): Ending the War, 1917–1918",
        "stages": [
          "Ludendorff’s Gamble & Troops From the East",
          "Stormtrooper Tactics & Operation Michael’s Breakthrough",
          "Overstretched Supply Lines & Temptation of Allied Stores",
          "Heavy German Casualties & Allied Unity Under Foch",
          "Defeat at the Second Battle of the Marne"
        ],
        "examFocus": "AQA Paper 1B Q1: Source Analysis — Support / Oppose (4m) • AQA Paper 1B Q2: Utility of Two Sources (12m) • AQA Paper 1B Q4: Statement Evaluation Essay (16m + 4 SPaG)"
      },
      {
        "num": 11,
        "title": "KT 3.3: Military Developments in 1918: Battle of Amiens, Combined Arms & Hundred Days",
        "enquiryQuestion": "How did Foch, Haig, and combined-arms warfare break the Hindenburg Line in the Hundred Days Offensive?",
        "keyTopic": "Part 3 (KT3): Ending the War, 1917–1918",
        "stages": [
          "Battle of Amiens: \"The Black Day of the German Army\"",
          "Combined-Arms Technology & Tactics Win the Field",
          "The Hundred Days Offensive & Breaking the Hindenburg Line",
          "Logistics, Imperial Labour & Industrial Muscle",
          "The Collapse of Germany’s Allies"
        ],
        "examFocus": "AQA Paper 1B Q1: Source Analysis — Support / Oppose (4m) • AQA Paper 1B Q3: Write an Account — Analytical Narrative (8m) • AQA Paper 1B Q4: Statement Evaluation Essay (16m + 4 SPaG)"
      },
      {
        "num": 12,
        "title": "KT 3.4: Germany Surrenders: Naval Blockade, Kiel Mutiny, Abdication & Armistice (1918)",
        "enquiryQuestion": "Why did Germany surrender in November 1918, and which factor proved decisive?",
        "keyTopic": "Part 3 (KT3): Ending the War, 1917–1918",
        "stages": [
          "Impact of the British Naval Blockade on Germany",
          "The Kiel Mutiny & German Revolution",
          "Abdication of Kaiser Wilhelm II & Weimar Republic",
          "Signing of the Armistice in Compiègne Forest",
          "Weighing the Main Reasons Why Germany Lost the War"
        ],
        "examFocus": "AQA Paper 1B Q1: Source Analysis — Support / Oppose (4m) • AQA Paper 1B Q2: Utility of Two Sources (12m) • AQA Paper 1B Q4: Statement Evaluation Essay (16m + 4 SPaG)"
      }
    ]
  },
  "aqa_conflict_interwar": {
    "unitId": "aqa_conflict_interwar",
    "yearGroup": "GCSE (9–1)",
    "keyStage": "GCSE",
    "unitTitle": "Conflict and Tension: The Inter-War Years, 1918–1939",
    "specCode": "AQA Paper 1 Sec B (8145/1B/B)",
    "overarchingEnquiry": "Why did international peacemaking collapse from Versailles into global war between 1918 and 1939?",
    "textbookPdf": "/pdfs/aqa_conflict_interwar_textbook.pdf",
    "workbookPdf": "/pdfs/aqa_conflict_interwar_pupil_workbook.pdf",
    "enquiries": [
      {
        "num": 1,
        "title": "KT 1.1: The Armistice & Aims of the Big Three: Clemenceau, Lloyd George & Wilson (1918–1919)",
        "enquiryQuestion": "Why did the Big Three clash so sharply when peacemaking began in Paris in 1919?",
        "keyTopic": "Part 1 (KT1): Peacemaking, 1918–1919",
        "stages": [
          "The Armistice & Devastated Europe",
          "Woodrow Wilson & the Fourteen Points",
          "Georges Clemenceau & French Security",
          "David Lloyd George & British Realism",
          "Clashes & Compromises in Paris"
        ],
        "examFocus": "AQA Paper 1B Q1: Source Analysis — How Do You Know? (4m) • AQA Paper 1B Q3: Write an Account — Analytical Narrative (8m) • AQA Paper 1B Q4: Statement Evaluation Essay (16m + 4 SPaG)"
      },
      {
        "num": 2,
        "title": "KT 1.2: The Treaty of Versailles: Territorial Losses, War Guilt, Reparations & Disarmament (1919)",
        "enquiryQuestion": "Why did the terms of the Treaty of Versailles shock Germany so profoundly in June 1919?",
        "keyTopic": "Part 1 (KT1): Peacemaking, 1918–1919",
        "stages": [
          "The Diktat in the Hall of Mirrors",
          "Article 231 War Guilt & £6.6bn Reparations",
          "European Territorial Losses & Ban on Anschluss",
          "Severe Military Restrictions & Demilitarisation",
          "The League Covenant & Double Standards"
        ],
        "examFocus": "AQA Paper 1B Q1: Source Analysis — How Do You Know? (4m) • AQA Paper 1B Q2: How Useful Are Sources B and C? (12m) • AQA Paper 1B Q4: Statement Evaluation Essay (16m + 4 SPaG)"
      },
      {
        "num": 3,
        "title": "KT 1.3: Reactions to Versailles: German Outrage, Allied Disagreements & Wider Treaties (1919–1923)",
        "enquiryQuestion": "Why did the Treaty of Versailles and the wider peace settlements leave Europe bitterly divided?",
        "keyTopic": "Part 1 (KT1): Peacemaking, 1918–1919",
        "stages": [
          "German Outrage & Blow to the Weimar Republic",
          "Reparations Default, Ruhr Crisis & Hyperinflation",
          "Mixed Allied Reactions Among the Big Three",
          "The Other Peace Treaties: Saint-Germain, Trianon, Neuilly & Sèvres",
          "New European States & Unresolved Minority Flashpoints"
        ],
        "examFocus": "AQA Paper 1B Q1: Source Analysis — How Do You Know? (4m) • AQA Paper 1B Q3: Write an Account — Analytical Narrative (8m) • AQA Paper 1B Q4: Statement Evaluation Essay (16m + 4 SPaG)"
      },
      {
        "num": 4,
        "title": "KT 1.4: Evaluating the Peacemakers: Was the Treaty of Versailles Fair, Flawed, or Inevitable? (1919)",
        "enquiryQuestion": "Was the Treaty of Versailles a disastrous failure or the best workable peace possible in 1919?",
        "keyTopic": "Part 1 (KT1): Peacemaking, 1918–1919",
        "stages": [
          "The Case Against Versailles: Keynes & Economic Ruin",
          "The Brest-Litovsk Comparison (1918)",
          "The Context of 1919: Impossible Pressures on the Peacemakers",
          "Was Versailles Workable? The 1920s Recovery Test",
          "The Fatal Flaw: Too Harsh to Reconcile, Too Mild to Restrain"
        ],
        "examFocus": "AQA Paper 1B Q1: Source Analysis — How Do You Know? (4m) • AQA Paper 1B Q2: How Useful Are Sources B and C? (12m) • AQA Paper 1B Q4: Statement Evaluation Essay (16m + 4 SPaG)"
      },
      {
        "num": 5,
        "title": "KT 2.1: Formation, Covenant, Structure & Weaknesses of the League of Nations (1920)",
        "enquiryQuestion": "Was the League of Nations fatally flawed in its membership and structure from the day it opened?",
        "keyTopic": "Part 2 (KT2): The League of Nations and International Peace, 1920–1936",
        "stages": [
          "Birth of the League & the Covenant Aims",
          "Assembly, Council, Court & Secretariat",
          "Powers of Enforcement: Moral Pressure & Sanctions",
          "Missing Great Powers: USA, USSR & Germany",
          "The Unanimity Rule & Paralysing Structural Weaknesses"
        ],
        "examFocus": "AQA Paper 1B Q1: Source Analysis — How Do You Know? (4m) • AQA Paper 1B Q3: Write an Account — Analytical Narrative (8m) • AQA Paper 1B Q4: Statement Evaluation Essay (16m + 4 SPaG)"
      },
      {
        "num": 6,
        "title": "KT 2.2: Early 1920s Successes & Failures: Aaland Islands, Upper Silesia, Corfu, Bulgaria & Commissions (1920–1925)",
        "enquiryQuestion": "How successful was the League of Nations in keeping peace and improving lives during the early 1920s?",
        "keyTopic": "Part 2 (KT2): The League of Nations and International Peace, 1920–1936",
        "stages": [
          "Border Successes: Aaland Islands & Upper Silesia",
          "First Failure: The Polish Seizure of Vilna",
          "The Corfu Incident: Mussolini Bullies Geneva",
          "The Bulgarian Crisis: Swift Success—With Double Standards",
          "Unsung Triumphs: Humanitarian Commissions & the ILO"
        ],
        "examFocus": "AQA Paper 1B Q1: Source Analysis — How Do You Know? (4m) • AQA Paper 1B Q2: How Useful Are Sources B and C? (12m) • AQA Paper 1B Q4: Statement Evaluation Essay (16m + 4 SPaG)"
      },
      {
        "num": 7,
        "title": "KT 2.3: Diplomacy Outside the League: Locarno, Kellogg-Briand & the Great Depression (1925–1933)",
        "enquiryQuestion": "Why did the hopeful diplomacy of the late 1920s collapse so quickly after the 1929 Great Depression?",
        "keyTopic": "Part 2 (KT2): The League of Nations and International Peace, 1920–1936",
        "stages": [
          "The Locarno Treaties & the \"Spirit of Locarno\"",
          "The Kellogg-Briand Pact: Noble Promise, Zero Teeth",
          "The Wall Street Crash & Impact of the Great Depression",
          "Depression Drives Extremism & Military Aggression",
          "Failure of the World Disarmament Conference"
        ],
        "examFocus": "AQA Paper 1B Q1: Source Analysis — How Do You Know? (4m) • AQA Paper 1B Q3: Write an Account — Analytical Narrative (8m) • AQA Paper 1B Q4: Statement Evaluation Essay (16m + 4 SPaG)"
      },
      {
        "num": 8,
        "title": "KT 2.4: Collapse of Collective Security: Manchurian Crisis (1931–33) & Abyssinian Crisis (1935–36)",
        "enquiryQuestion": "Why did the Manchurian and Abyssinian Crises destroy the League of Nations as a peacekeeping body?",
        "keyTopic": "Part 2 (KT2): The League of Nations and International Peace, 1920–1936",
        "stages": [
          "The Mukden Incident & Japanese Invasion of Manchuria",
          "The Lytton Report & Japan Leaving the League",
          "Mussolini’s Invasion of Abyssinia & Haile Selassie’s Appeal",
          "The Hoare-Laval Pact & Birth of the Rome-Berlin Axis",
          "Why the League Failed as a Peacekeeping Body"
        ],
        "examFocus": "AQA Paper 1B Q1: Source Analysis — How Do You Know? (4m) • AQA Paper 1B Q2: How Useful Are Sources B and C? (12m) • AQA Paper 1B Q4: Statement Evaluation Essay (16m + 4 SPaG)"
      },
      {
        "num": 9,
        "title": "KT 3.1: Hitler’s Foreign Policy Aims, Rearmament, Saar Plebiscite & Rhineland (1933–1936)",
        "enquiryQuestion": "How did Adolf Hitler dismantle the military limits of Versailles between 1933 and March 1936 without triggering war?",
        "keyTopic": "Part 3 (KT3): The Origins and Outbreak of the Second World War, 1933–1939",
        "stages": [
          "Hitler’s Foreign Policy Aims in Mein Kampf",
          "Leaving Disarmament Talks & the Dollfuss Affair",
          "The Saar Plebiscite & Open German Rearmament",
          "The Anglo-German Naval Agreement: Splitting the Allies",
          "Remilitarisation of the Rhineland & Allied Inaction"
        ],
        "examFocus": "AQA Paper 1B Q1: Source Analysis — How Do You Know? (4m) • AQA Paper 1B Q3: Write an Account — Analytical Narrative (8m) • AQA Paper 1B Q4: Statement Evaluation Essay (16m + 4 SPaG)"
      },
      {
        "num": 10,
        "title": "KT 3.2: Alliances, the Spanish Civil War, Anschluss & the Sudetenland Crisis (1936–1938)",
        "enquiryQuestion": "How did fascist alliances, the Spanish Civil War, and the 1938 Anschluss bring Europe to the brink of war?",
        "keyTopic": "Part 3 (KT3): The Origins and Outbreak of the Second World War, 1933–1939",
        "stages": [
          "The Spanish Civil War & the Bombing of Guernica",
          "The Rome-Berlin Axis & Anti-Comintern Pact",
          "Pressure on Schuschnigg & the Rigged Plebiscite",
          "Anschluss with Austria & British/French Reactions",
          "Czechoslovakia Surrounded: Rise of the Sudetenland Crisis"
        ],
        "examFocus": "AQA Paper 1B Q1: Source Analysis — How Do You Know? (4m) • AQA Paper 1B Q2: How Useful Are Sources B and C? (12m) • AQA Paper 1B Q4: Statement Evaluation Essay (16m + 4 SPaG)"
      },
      {
        "num": 11,
        "title": "KT 3.3: Appeasement & the Munich Agreement (1938): Arguments, Critics & Prague (1938–1939)",
        "enquiryQuestion": "Was Neville Chamberlain’s policy of Appeasement at Munich a cowardly betrayal or a vital buy-time gamble?",
        "keyTopic": "Part 3 (KT3): The Origins and Outbreak of the Second World War, 1933–1939",
        "stages": [
          "Neville Chamberlain & Arguments For Appeasement",
          "Critics of Appeasement: Churchill, Rathbone & Moral Danger",
          "The Sudetenland Crisis & the Munich Conference",
          "Exclusion of Czechoslovakia & the USSR: Fateful Consequences",
          "Occupation of Prague & the End of Appeasement"
        ],
        "examFocus": "AQA Paper 1B Q1: Source Analysis — How Do You Know? (4m) • AQA Paper 1B Q3: Write an Account — Analytical Narrative (8m) • AQA Paper 1B Q4: Statement Evaluation Essay (16m + 4 SPaG)"
      },
      {
        "num": 12,
        "title": "KT 3.4: The Road to War: Nazi-Soviet Pact (Aug 1939), Invasion of Poland & Responsibility for WWII (1939)",
        "enquiryQuestion": "Why did the Nazi-Soviet Pact trigger the Second World War in September 1939, and who bore the main responsibility?",
        "keyTopic": "Part 3 (KT3): The Origins and Outbreak of the Second World War, 1933–1939",
        "stages": [
          "The Polish Guarantee & Breakdown of Anglo-French-Soviet Talks",
          "The Nazi-Soviet Pact: Motives & Secret Polish Partition",
          "The Invasion of Poland Begins",
          "British & French Declarations of War",
          "Historical Responsibility for the Outbreak of War"
        ],
        "examFocus": "AQA Paper 1B Q1: Source Analysis — How Do You Know? (4m) • AQA Paper 1B Q2: How Useful Are Sources B and C? (12m) • AQA Paper 1B Q4: Statement Evaluation Essay (16m + 4 SPaG)"
      }
    ]
  },
  "aqa_cold_war": {
    "unitId": "aqa_cold_war",
    "yearGroup": "GCSE (9–1)",
    "keyStage": "GCSE",
    "unitTitle": "Conflict and Tension between East and West, 1945–1972",
    "specCode": "AQA Paper 1 Sec B (8145/1B/C)",
    "overarchingEnquiry": "Why did wartime alliance fracture into global nuclear brinkmanship—and how did the Cold War shift toward Détente by 1972?",
    "textbookPdf": "/pdfs/aqa_cold_war_textbook.pdf",
    "workbookPdf": "/pdfs/aqa_cold_war_pupil_workbook.pdf",
    "enquiries": [
      {
        "num": 1,
        "title": "KT 1.1: Ideological Rivalry, Yalta & Potsdam (1945), Occupation Zones & Impact of the Atomic Bomb",
        "enquiryQuestion": "Why did the wartime Grand Alliance fracture across Yalta, Potsdam, and the dawn of the atomic age in 1945?",
        "keyTopic": "Part 1 (KT1): The origins of the Cold War, 1945–1949",
        "stages": ["Ideological Rivalry & Grand Alliance", "Yalta Conference Agreements", "From Yalta to Potsdam", "Potsdam Disputes Over Germany & Poland", "Hiroshima, Nagasaki & Atomic Mistrust"],
        "examFocus": "AQA Paper 1B Q1: Source Inference (4m) • AQA Paper 1B Q3: Write an Account (8m) • AQA Paper 1B Q4: Statement Evaluation Essay (16m + 4 SPaG)"
      },
      {
        "num": 2,
        "title": "KT 1.2: The Iron Curtain, Soviet Expansion in Eastern Europe & Tito’s Yugoslavia (1945–48)",
        "enquiryQuestion": "How did Stalin build an Iron Curtain across Eastern Europe—and why did Tito’s Yugoslavia break Moscow’s grip?",
        "keyTopic": "Part 1 (KT1): The origins of the Cold War, 1945–1949",
        "stages": ["Soviet Security Fears", "Salami Tactics Takeover", "Iron Curtain Speech", "1948 Czechoslovakia Coup", "Tito’s Yugoslavia Split (1948)"],
        "examFocus": "AQA Paper 1B Q2: How Useful Are Sources B and C? (12m) • AQA Paper 1B Q3: Write an Account (8m) • AQA Paper 1B Q4: Statement Evaluation Essay (16m + 4 SPaG)"
      },
      {
        "num": 3,
        "title": "KT 1.3: US Containment & Soviet Retaliation: Truman Doctrine, Marshall Plan, Cominform & Comecon (1947–49)",
        "enquiryQuestion": "Why did America launch the Truman Doctrine and Marshall Plan in 1947, and how did Stalin retaliate?",
        "keyTopic": "Part 1 (KT1): The origins of the Cold War, 1945–1949",
        "stages": ["Kennan’s Long Telegram", "The Truman Doctrine (1947)", "The Marshall Plan Billions", "Dollar Imperialism Row", "Cominform (1947) & Comecon (1949)"],
        "examFocus": "AQA Paper 1B Q1: Source Inference (4m) • AQA Paper 1B Q3: Write an Account (8m) • AQA Paper 1B Q4: Statement Evaluation Essay (16m + 4 SPaG)"
      },
      {
        "num": 4,
        "title": "KT 1.4: The Berlin Blockade & Airlift (1948–49): Division of Germany & Formation of NATO",
        "enquiryQuestion": "How did the 1948–49 Berlin Blockade turn occupied Germany into two rival Cold War states and birth NATO?",
        "keyTopic": "Part 1 (KT1): The origins of the Cold War, 1945–1949",
        "stages": ["Bizonia & Deutsche Mark", "Stalin’s Berlin Blockade", "Allied Berlin Airlift", "Two Germanies (FRG & GDR)", "Formation of NATO (1949)"],
        "examFocus": "AQA Paper 1B Q2: How Useful Are Sources B and C? (12m) • AQA Paper 1B Q3: Write an Account (8m) • AQA Paper 1B Q4: Statement Evaluation Essay (16m + 4 SPaG)"
      },
      {
        "num": 5,
        "title": "KT 2.1: Cold War in Asia (I): Mao’s 1949 Communist Victory in China, Sino-Soviet Relations & the Korean War (1950–53)",
        "enquiryQuestion": "How did Mao Zedong’s 1949 victory and the Korean War turn East Asia into a hot Cold War battlefield?",
        "keyTopic": "Part 2 (KT2): The development of the Cold War, 1949–1960",
        "stages": ["Mao’s 1949 China & Moscow Pact", "Divided Korea at 38th Parallel", "North Korean Invasion & Inchon", "Chinese Yalu Intervention", "1953 Panmunjom Armistice"],
        "examFocus": "AQA Paper 1B Q1: Source Inference (4m) • AQA Paper 1B Q2: How Useful Are Sources B and C? (12m) • AQA Paper 1B Q3: Write an Account (8m) • AQA Paper 1B Q4: Statement Evaluation Essay (16m + 4 SPaG)"
      },
      {
        "num": 6,
        "title": "KT 2.2: Cold War in Asia (II): French Defeat in Indochina, the Vietcong & Growing US Involvement in Vietnam",
        "enquiryQuestion": "How did French defeat at Dien Bien Phu in 1954 draw the United States steadily deeper into Vietnam?",
        "keyTopic": "Part 2 (KT2): The development of the Cold War, 1949–1960",
        "stages": ["US Aid & Domino Theory", "Dien Bien Phu & Geneva Accords", "Ngo Dinh Diem & Vietcong", "Eisenhower & Kennedy Advisers", "Vietcong Guerrilla Advantage"],
        "examFocus": "AQA Paper 1B Q3: Write an Account (8m) • AQA Paper 1B Q4: Statement Evaluation Essay (16m + 4 SPaG)"
      },
      {
        "num": 7,
        "title": "KT 2.3: Military & Technological Rivalry: Arms Race, Warsaw Pact (1955) & the Space Race (Sputnik to Apollo)",
        "enquiryQuestion": "How did rival military alliances, ICBMs, and the Space Race transform Cold War fear between 1949 and 1969?",
        "keyTopic": "Part 2 (KT2): The development of the Cold War, 1949–1960",
        "stages": ["Nuclear H-Bombs (1952–54)", "Warsaw Pact (May 1955)", "ICBMs & Polaris (MAD)", "Sputnik & Yuri Gagarin", "Apollo Moon Landing (1969)"],
        "examFocus": "AQA Paper 1B Q2: How Useful Are Sources B and C? (12m) • AQA Paper 1B Q3: Write an Account (8m) • AQA Paper 1B Q4: Statement Evaluation Essay (16m + 4 SPaG)"
      },
      {
        "num": 8,
        "title": "KT 2.4: Khrushchev’s ‘Thaw’, the Hungarian Uprising (1956) & the U-2 Crisis / Paris Summit Collapse (1960)",
        "enquiryQuestion": "Why did Khrushchev’s ‘Thaw’ turn into Soviet tanks in Hungary (1956) and collapse at Paris over the 1960 U-2 Crisis?",
        "keyTopic": "Part 2 (KT2): The development of the Cold War, 1949–1960",
        "stages": ["Khrushchev’s ‘Thaw’ & Secret Speech", "Hungarian Uprising (Oct 1956)", "Soviet Invasion & Western Silence", "U-2 Crisis & Gary Powers", "Paris Peace Summit Collapse"],
        "examFocus": "AQA Paper 1B Q1: Source Inference (4m) • AQA Paper 1B Q3: Write an Account (8m) • AQA Paper 1B Q4: Statement Evaluation Essay (16m + 4 SPaG)"
      },
      {
        "num": 9,
        "title": "KT 3.1: The Berlin Crisis & Construction of the Berlin Wall (1961): Causes, Kennedy’s Response & Impact",
        "enquiryQuestion": "Why did the Berlin Wall go up in August 1961, and how did it transform East–West relations?",
        "keyTopic": "Part 3 (KT3): Transformation of the Cold War, 1961–1972",
        "stages": ["Refugee Crisis & Brain Drain", "Khrushchev’s Vienna Ultimatum", "Building the Berlin Wall (Aug 1961)", "Kennedy & Checkpoint Charlie", "Impact on East–West Relations"],
        "examFocus": "AQA Paper 1B Q1: Source Inference (4m) • AQA Paper 1B Q3: Write an Account (8m) • AQA Paper 1B Q4: Statement Evaluation Essay (16m + 4 SPaG)"
      },
      {
        "num": 10,
        "title": "KT 3.2: Tensions Over Cuba: Castro’s Revolution, Bay of Pigs (1961) & the Cuban Missile Crisis (October 1962)",
        "enquiryQuestion": "How close did the October 1962 Cuban Missile Crisis push the world to nuclear war—and why did peace prevail?",
        "keyTopic": "Part 3 (KT3): Transformation of the Cold War, 1961–1972",
        "stages": ["Castro’s 1959 Cuban Revolution", "Failed Bay of Pigs (1961)", "U-2 Discovery (14 Oct 1962)", "Thirteen Days & Naval Blockade", "Deal, Hotline & Test Ban Treaty"],
        "examFocus": "AQA Paper 1B Q2: How Useful Are Sources B and C? (12m) • AQA Paper 1B Q3: Write an Account (8m) • AQA Paper 1B Q4: Statement Evaluation Essay (16m + 4 SPaG)"
      },
      {
        "num": 11,
        "title": "KT 3.3: The Prague Spring (1968): Dubček’s Reforms, Warsaw Pact Invasion & the Brezhnev Doctrine",
        "enquiryQuestion": "Why did Leonid Brezhnev crush Czechoslovakia’s Prague Spring in August 1968, and what was the Brezhnev Doctrine?",
        "keyTopic": "Part 3 (KT3): Transformation of the Cold War, 1961–1972",
        "stages": ["Czech Unrest & Rise of Dubček", "Socialism with a Human Face", "Warsaw Pact Invasion (Aug 1968)", "Brezhnev Doctrine & Normalisation", "Impact & Communist Split"],
        "examFocus": "AQA Paper 1B Q1: Source Inference (4m) • AQA Paper 1B Q3: Write an Account (8m) • AQA Paper 1B Q4: Statement Evaluation Essay (16m + 4 SPaG)"
      },
      {
        "num": 12,
        "title": "KT 3.4: Sources of Tension, Soviet Human Rights & the Road to Détente and SALT I (1968–1972)",
        "enquiryQuestion": "Why did Cold War superpowers shift from human-rights friction and crisis toward Détente and SALT I by May 1972?",
        "keyTopic": "Part 3 (KT3): Transformation of the Cold War, 1961–1972",
        "stages": ["Continuing Cold War Tension", "Soviet Human Rights & Dissidents", "Reasons for Détente", "Ostpolitik & Nuclear Parity", "SALT I Moscow Summit (May 1972)"],
        "examFocus": "AQA Paper 1B Q2: How Useful Are Sources B and C? (12m) • AQA Paper 1B Q3: Write an Account (8m) • AQA Paper 1B Q4: Statement Evaluation Essay (16m + 4 SPaG)"
      }
    ]
  },
  "aqa_conflict_asia": {
    "unitId": "aqa_conflict_asia",
    "yearGroup": "GCSE (9–1)",
    "keyStage": "GCSE",
    "unitTitle": "Conflict and Tension in Asia, 1950–1975",
    "specCode": "AQA Paper 1 Sec B (8145/1B/D)",
    "overarchingEnquiry": "Why did Cold War rivalry ignite conventional war in Korea (1950–53) and escalate into prolonged guerrilla conflict and US withdrawal in Vietnam (1954–75)?",
    "textbookPdf": "/pdfs/aqa_conflict_asia_textbook.pdf",
    "workbookPdf": "/pdfs/aqa_conflict_asia_pupil_workbook.pdf",
    "enquiries": [
      {
        "num": 1,
        "title": "KT 1.1: Origins of the Korean War: Division, Containment & the 1950 Invasion",
        "enquiryQuestion": "Why did the division of Korea at the 38th parallel erupt into war in June 1950?",
        "keyTopic": "Part 1 (KT1): Conflict in Korea, 1950–1953",
        "stages": ["Partition at the 38th Parallel", "Kim Il Sung Versus Syngman Rhee", "Chinese Revolution and Domino Theory", "Stalin and Mao Back Kim’s Plan", "June 1950 Invasion Across the Line"],
        "examFocus": "AQA Paper 1B Q1: Source Analysis (4m) • AQA Paper 1B Q3: Write an Account (8m) • AQA Paper 1B Q2: Source Utility (12m)"
      },
      {
        "num": 2,
        "title": "KT 1.2: UN Intervention, the Inchon Landings & the Push to the Yalu River (1950)",
        "enquiryQuestion": "How did the United Nations turn near-defeat at Pusan into an advance to the Yalu River?",
        "keyTopic": "Part 1 (KT1): Conflict in Korea, 1950–1953",
        "stages": ["Truman and the Soviet UN Boycott", "Holdout Behind the Pusan Perimeter", "MacArthur’s Gamble at Inchon", "Civilian Hardship and Crossing North", "Pushing North to the Yalu River"],
        "examFocus": "AQA Paper 1B Q2: How Useful Are Sources B and C? (12m) • AQA Paper 1B Q1: Source Analysis (4m) • AQA Paper 1B Q3: Write an Account (8m)"
      },
      {
        "num": 3,
        "title": "KT 1.3: China Enters the War & the Dismissal of General MacArthur (1950–1951)",
        "enquiryQuestion": "Why did Chinese entry reverse the war and lead Truman to dismiss MacArthur?",
        "keyTopic": "Part 1 (KT1): Conflict in Korea, 1950–1953",
        "stages": ["Why Mao Sent China Into Korea", "Bugles at Chosin and UN Retreat", "Limited War Versus Total Escalation", "MacArthur Goes Over Truman’s Head", "Truman Sacks MacArthur in April 1951"],
        "examFocus": "AQA Paper 1B Q1: Source Analysis (4m) • AQA Paper 1B Q3: Write an Account (8m) • AQA Paper 1B Q2: Source Utility (12m)"
      },
      {
        "num": 4,
        "title": "KT 1.4: Trench Stalemate, Peace Talks & the Impact of the Korean War (1951–1953)",
        "enquiryQuestion": "Why did the Korean War drag on until 1953 and what impact did it leave on the world?",
        "keyTopic": "Part 1 (KT1): Conflict in Korea, 1950–1953",
        "stages": ["Grinding Stalemate and Air Devastation", "Deadlock at Panmunjom Over POWs", "Eisenhower and the Death of Stalin", "The July 1953 Armistice at Panmunjom", "Human Cost and Cold War Impact"],
        "examFocus": "AQA Paper 1B Q4: Statement Evaluation Essay (16m + 4 SPaG) • AQA Paper 1B Q1: Source Analysis (4m) • AQA Paper 1B Q3: Write an Account (8m)"
      },
      {
        "num": 5,
        "title": "KT 2.1: Dien Bien Phu, the Geneva Accords & Diem’s South Vietnam (1954–1960)",
        "enquiryQuestion": "Why did the end of French rule in 1954 fail to bring lasting peace to Vietnam?",
        "keyTopic": "Part 2 (KT2): Escalation of Conflict in Vietnam, 1954–1968",
        "stages": ["French Defeat at Dien Bien Phu", "The 1954 Geneva Conference Split", "Domino Theory and Cancelled Elections", "Diem’s Unpopular Regime in the South", "Birth of the Vietcong in 1960"],
        "examFocus": "AQA Paper 1B Q1: Source Analysis (4m) • AQA Paper 1B Q3: Write an Account (8m) • AQA Paper 1B Q2: Source Utility (12m)"
      },
      {
        "num": 6,
        "title": "KT 2.2: Kennedy, Strategic Hamlets & the Gulf of Tonkin Escalation (1961–1965)",
        "enquiryQuestion": "How did Kennedy’s advisers and Johnson’s Tonkin Resolution turn South Vietnam into a US war?",
        "keyTopic": "Part 2 (KT2): Escalation of Conflict in Vietnam, 1954–1968",
        "stages": ["Kennedy’s Advisers and Strategic Hamlets", "The 1963 Buddhist Crisis and Diem’s Fall", "The August 1964 Gulf of Tonkin Incident", "The Gulf of Tonkin Resolution", "Rolling Thunder and Da Nang Marines"],
        "examFocus": "AQA Paper 1B Q2: How Useful Are Sources B and C? (12m) • AQA Paper 1B Q1: Source Analysis (4m) • AQA Paper 1B Q3: Write an Account (8m)"
      },
      {
        "num": 7,
        "title": "KT 2.3: Guerrilla Warfare Versus US High-Tech Tactics in Vietnam (1965–1968)",
        "enquiryQuestion": "Why did overwhelming US firepower fail to defeat Vietcong guerrilla warfare (1965–1968)?",
        "keyTopic": "Part 2 (KT2): Escalation of Conflict in Vietnam, 1954–1968",
        "stages": ["Vietcong Guerrilla Warfare and Tunnels", "Peasant Support and the Ho Chi Minh Trail", "Search and Destroy and Zippo Raids", "Rolling Thunder, Napalm and Agent Orange", "Dr Đặng Thùy Trâm and Lived Endurance"],
        "examFocus": "AQA Paper 1B Q4: Statement Evaluation Essay (16m + 4 SPaG) • AQA Paper 1B Q1: Source Analysis (4m) • AQA Paper 1B Q3: Write an Account (8m)"
      },
      {
        "num": 8,
        "title": "KT 2.4: The Tet Offensive & the My Lai Massacre: Turning Points of 1968",
        "enquiryQuestion": "Why did the 1968 Tet Offensive and My Lai Massacre shatter US belief in victory?",
        "keyTopic": "Part 2 (KT2): Escalation of Conflict in Vietnam, 1954–1968",
        "stages": ["Surprise Attacks Across South Vietnam", "Heavy Vietcong Losses Yet Media Shockwave", "Walter Cronkite and Johnson Steps Down", "Tragedy at My Lai on 16 March 1968", "Hugh Thompson’s Rescue and 1969 Exposure"],
        "examFocus": "AQA Paper 1B Q2: How Useful Are Sources B and C? (12m) • AQA Paper 1B Q1: Source Analysis (4m) • AQA Paper 1B Q3: Write an Account (8m)"
      },
      {
        "num": 9,
        "title": "KT 3.1: Nixon, Vietnamisation & Expansion Into Cambodia and Laos (1969–1972)",
        "enquiryQuestion": "Why did President Nixon widen the war into Cambodia and Laos while withdrawing US troops?",
        "keyTopic": "Part 3 (KT3): The Ending of Conflict in Vietnam, 1969–1975",
        "stages": ["Nixon, Kissinger and Peace With Honour", "Vietnamisation: Drawdown and ARVN Buildup", "Secret Bombing of Cambodia", "Invasions of Cambodia and Laos", "Madman Theory, China, USSR and Linebacker"],
        "examFocus": "AQA Paper 1B Q1: Source Analysis (4m) • AQA Paper 1B Q3: Write an Account (8m) • AQA Paper 1B Q2: Source Utility (12m)"
      },
      {
        "num": 10,
        "title": "KT 3.2: US Media Coverage, the Anti-War Movement & Kent State (1965–1971)",
        "enquiryQuestion": "How deeply did media coverage and anti-war protests weaken the US war effort?",
        "keyTopic": "Part 3 (KT3): The Ending of Conflict in Vietnam, 1969–1975",
        "stages": ["Television and the Fulbright Hearings", "Draft Inequality, Civil Rights and Muhammad Ali", "Kent State University Shootings (May 1970)", "The Pentagon Papers Expose Decades of Deceit", "The Silent Majority Divide"],
        "examFocus": "AQA Paper 1B Q4: Statement Evaluation Essay (16m + 4 SPaG) • AQA Paper 1B Q1: Source Analysis (4m) • AQA Paper 1B Q3: Write an Account (8m)"
      },
      {
        "num": 11,
        "title": "KT 3.3: The Paris Peace Accords & the Fall of Saigon (1973–1975)",
        "enquiryQuestion": "Why did South Vietnam collapse so rapidly after the 1973 Paris Peace Accords?",
        "keyTopic": "Part 3 (KT3): The Ending of Conflict in Vietnam, 1969–1975",
        "stages": ["Four-Party Peace Signing in Paris", "Withdrawal of US Forces and Homecoming", "Watergate and Congress Cuts the Purse", "The 1975 North Vietnamese Spring Offensive", "Operation Frequent Wind and Fall of Saigon"],
        "examFocus": "AQA Paper 1B Q1: Source Analysis (4m) • AQA Paper 1B Q3: Write an Account (8m) • AQA Paper 1B Q2: Source Utility (12m)"
      },
      {
        "num": 12,
        "title": "KT 3.4: Why the USA Failed in Vietnam: Factors & Legacy (1954–1975)",
        "enquiryQuestion": "Why was the world’s mightiest superpower unable to win in Vietnam between 1954 and 1975?",
        "keyTopic": "Part 3 (KT3): The Ending of Conflict in Vietnam, 1969–1975",
        "stages": ["Vietcong Willpower and Communist Backing", "Flawed US Tactics and Fragile Saigon Allies", "Media Opposition, Protests and Economic Strain", "Weighing the Main Factors for Failure", "Human Legacy and the Vietnam Syndrome"],
        "examFocus": "AQA Paper 1B Q4: Statement Evaluation Essay (16m + 4 SPaG) • AQA Paper 1B Q2: Source Utility (12m) • AQA Paper 1B Q1: Source Analysis (4m)"
      }
    ]
  },
  "aqa_germany": {
    "unitId": "aqa_germany",
    "yearGroup": "GCSE (9–1)",
    "keyStage": "GCSE",
    "title": "AQA Paper 1 Sec A (8145/1A/B): Germany, 1890–1945 — Democracy and Dictatorship",
    "subtitle": "Kaiser Wilhelm II, Weimar Republic, Great Depression, Nazi Dictatorship & WWII (1890–1945)",
    "overarchingEnquiry": "How and why did Germany move from an autocratic Empire to a fragile democracy and then into a totalitarian Nazi dictatorship between 1890 and 1945?",
    "textbookPdf": "/pdfs/aqa_germany_textbook.pdf",
    "workbookPdf": "/pdfs/aqa_germany_pupil_workbook.pdf",
    "enquiries": [
      {
        "num": 1,
        "title": "KT 1.1: Kaiser Wilhelm II, Industrialisation, Socialism & the Navy Laws (1890–1914)",
        "enquiryQuestion": "Why was Imperial Germany so difficult for Kaiser Wilhelm II to govern between 1890 and 1914?",
        "disciplinaryFocus": "AQA Paper 1 Sec A (Q1/Q2 4m Interpretations, Q3 8m Convincing, Q4 4m Describe, Q5 8m In What Ways, Q6 12m Two Bullets)",
        "sources": "Kaiser Wilhelm II on His \"Place in the Sun\" (1901); Krupp Cast-Steel Siege Gun & Heavy Industry; August Bebel Addresses the Reichstag for the SPD (1911)",
        "keyFigure": "Historical Actors & Communities",
        "figureRole": "Historical Actor",
        "thematicStrand": "Part 1: Germany and the Growth of Democracy (1890–1929)",
        "vocabulary": []
      },
      {
        "num": 2,
        "title": "KT 1.2: Impact of the First World War, Abdication & Birth of the Weimar Republic (1914–1919)",
        "enquiryQuestion": "How did the First World War destroy the Kaiser’s empire and give birth to the Weimar Republic?",
        "disciplinaryFocus": "AQA Paper 1 Sec A (Q1/Q2 4m Interpretations, Q3 8m Convincing, Q4 4m Describe, Q5 8m In What Ways, Q6 12m Two Bullets)",
        "sources": "Proclamation of Kaiser Wilhelm II’s Abdication (9 Nov 1918); A Berlin Mother’s Diary During the Turnip Winter (1917); Signing the Armistice at Compiègne (11 November 1918)",
        "keyFigure": "Historical Actors & Communities",
        "figureRole": "Historical Actor",
        "thematicStrand": "Part 1: Germany and the Growth of Democracy (1890–1929)",
        "vocabulary": []
      },
      {
        "num": 3,
        "title": "KT 1.3: Weimar Democracy, Treaty of Versailles, Uprisings & Hyperinflation (1919–1923)",
        "enquiryQuestion": "Why did the Weimar Republic almost collapse during the crisis years of 1919 to 1923?",
        "disciplinaryFocus": "AQA Paper 1 Sec A (Q1/Q2 4m Interpretations, Q3 8m Convincing, Q4 4m Describe, Q5 8m In What Ways, Q6 12m Two Bullets)",
        "sources": "Berlin Crowd Protesting the Treaty of Versailles (May 1919); Article 48 of the Weimar Constitution (11 August 1919); Freikorps Troops Entering Berlin During the Kapp Putsch (March 1920)",
        "keyFigure": "Historical Actors & Communities",
        "figureRole": "Historical Actor",
        "thematicStrand": "Part 1: Germany and the Growth of Democracy (1890–1929)",
        "vocabulary": []
      },
      {
        "num": 4,
        "title": "KT 1.4: Stresemann’s Recovery, Dawes & Young Plans, Diplomacy & Weimar Culture (1924–1929)",
        "enquiryQuestion": "How far were the years 1924 to 1929 a genuine \"Golden Age\" for the Weimar Republic?",
        "disciplinaryFocus": "AQA Paper 1 Sec A (Q1/Q2 4m Interpretations, Q3 8m Convincing, Q4 4m Describe, Q5 8m In What Ways, Q6 12m Two Bullets)",
        "sources": "Gustav Stresemann Warns of \"Dancing on a Volcano\" (1929); Stresemann Arriving in Paris for the Kellogg-Briand Pact (Aug 1928); A Conservative Critic Attacks Berlin Cabaret & Modernism (1927)",
        "keyFigure": "Historical Actors & Communities",
        "figureRole": "Historical Actor",
        "thematicStrand": "Part 1: Germany and the Growth of Democracy (1890–1929)",
        "vocabulary": []
      },
      {
        "num": 5,
        "title": "KT 2.1: Wall Street Crash, Mass Unemployment & Collapse of Weimar Governments (1929–1932)",
        "enquiryQuestion": "How did the Wall Street Crash and Great Depression destroy faith in Weimar democracy?",
        "disciplinaryFocus": "AQA Paper 1 Sec A (Q1/Q2 4m Interpretations, Q3 8m Convincing, Q4 4m Describe, Q5 8m In What Ways, Q6 12m Two Bullets)",
        "sources": "A British Journalist Describes Berlin’s Homeless in Winter 1931; Unemployed SA Men at a Berlin Nazi Soup Kitchen (1932); Reichstag Laws vs Article 48 Presidential Decrees (1930–1932)",
        "keyFigure": "Historical Actors & Communities",
        "figureRole": "Historical Actor",
        "thematicStrand": "Part 2: Germany and the Depression (1929–1934)",
        "vocabulary": []
      },
      {
        "num": 6,
        "title": "KT 2.2: Appeal of Hitler, Nazi Propaganda, SA Violence & Fear of Communism (1929–1932)",
        "enquiryQuestion": "Why did millions of Germans from different social groups vote for Adolf Hitler by 1932?",
        "disciplinaryFocus": "AQA Paper 1 Sec A (Q1/Q2 4m Interpretations, Q3 8m Convincing, Q4 4m Describe, Q5 8m In What Ways, Q6 12m Two Bullets)",
        "sources": "Nazi Election Poster: \"Our Last Hope: Hitler\" (1932); A North German Farmer Explains His Vote for Hitler (1932); Nazi Election Poster: \"Work, Freedom and Bread!\" (1932)",
        "keyFigure": "Historical Actors & Communities",
        "figureRole": "Historical Actor",
        "thematicStrand": "Part 2: Germany and the Depression (1929–1934)",
        "vocabulary": []
      },
      {
        "num": 7,
        "title": "KT 2.3: Backstairs Intrigue: Von Papen, Hindenburg & Hitler’s Appointment as Chancellor (Jan 1933)",
        "enquiryQuestion": "Why was Adolf Hitler appointed Chancellor in January 1933 when Nazi votes were actually falling?",
        "disciplinaryFocus": "AQA Paper 1 Sec A (Q1/Q2 4m Interpretations, Q3 8m Convincing, Q4 4m Describe, Q5 8m In What Ways, Q6 12m Two Bullets)",
        "sources": "Reichstag Election Results: The 1930–1932 Deadlock; British Cartoon: \"The Temporary Triangle\" (Punch, Feb 1933); Franz von Papen’s Infamous Boast About Controlling Hitler (Jan 1933)",
        "keyFigure": "Historical Actors & Communities",
        "figureRole": "Historical Actor",
        "thematicStrand": "Part 2: Germany and the Depression (1929–1934)",
        "vocabulary": []
      },
      {
        "num": 8,
        "title": "KT 2.4: Establishing Dictatorship: Reichstag Fire, Enabling Act, Night of the Long Knives & Führer (1933–1934)",
        "enquiryQuestion": "How did Adolf Hitler transform a fragile coalition into an absolute dictatorship in just eighteen months?",
        "disciplinaryFocus": "AQA Paper 1 Sec A (Q1/Q2 4m Interpretations, Q3 8m Convincing, Q4 4m Describe, Q5 8m In What Ways, Q6 12m Two Bullets)",
        "sources": "The Reichstag Fire Decree (Reichsgesetzblatt, 28 February 1933); SPD Leader Otto Wels Defies the Enabling Act (23 March 1933); Marinus van der Lubbe at the Leipzig Reichstag Fire Trial (1933)",
        "keyFigure": "Historical Actors & Communities",
        "figureRole": "Historical Actor",
        "thematicStrand": "Part 2: Germany and the Depression (1929–1934)",
        "vocabulary": []
      },
      {
        "num": 9,
        "title": "KT 3.1: Economic Changes & the Impact of the Second World War (1933–1945)",
        "enquiryQuestion": "Did Nazi economic policies genuinely improve German living standards between 1933 and 1945?",
        "disciplinaryFocus": "AQA Paper 1 Sec A (Q1/Q2 4m Interpretations, Q3 8m Convincing, Q4 4m Describe, Q5 8m In What Ways, Q6 12m Two Bullets)",
        "sources": "Hermann Göring’s \"Guns Before Butter\" Speech (1936); KdF-Wagen (\"People’s Car\") Weekly Savings Stamp Card (1939); Sopade Exiled SPD Report on Factory Workers’ Mood (1938)",
        "keyFigure": "Historical Actors & Communities",
        "figureRole": "Historical Actor",
        "thematicStrand": "Part 3: Experiences of Germans under the Nazis (1933–1945)",
        "vocabulary": []
      },
      {
        "num": 10,
        "title": "KT 3.2: Social Policy: Women, Youth, Education & Religion (1933–1945)",
        "enquiryQuestion": "How successfully did the Nazis reshape family life, young minds, and Christian churches?",
        "disciplinaryFocus": "AQA Paper 1 Sec A (Q1/Q2 4m Interpretations, Q3 8m Convincing, Q4 4m Describe, Q5 8m In What Ways, Q6 12m Two Bullets)",
        "sources": "Nazi Welfare Poster: \"Mother and Child\" (1934); A Nazi School Maths Problem (c. 1936); Hitler Youth Ideological Exhibition & Training Hall (1930s)",
        "keyFigure": "Historical Actors & Communities",
        "figureRole": "Historical Actor",
        "thematicStrand": "Part 3: Experiences of Germans under the Nazis (1933–1945)",
        "vocabulary": []
      },
      {
        "num": 11,
        "title": "KT 3.3: Racial Policy & Persecution: Eugenics, Nuremberg Laws, Kristallnacht & the Final Solution (1933–1945)",
        "enquiryQuestion": "How did Nazi racial persecution escalate from discrimination in 1933 to mass murder in the Final Solution?",
        "disciplinaryFocus": "AQA Paper 1 Sec A (Q1/Q2 4m Interpretations, Q3 8m Convincing, Q4 4m Describe, Q5 8m In What Ways, Q6 12m Two Bullets)",
        "sources": "Law for the Prevention of Hereditarily Diseased Offspring (1933); Official Racial Chart Explaining the Nuremberg Laws (1935); Shattered Jewish Storefront in Berlin After Kristallnacht (10 Nov 1938)",
        "keyFigure": "Historical Actors & Communities",
        "figureRole": "Historical Actor",
        "thematicStrand": "Part 3: Experiences of Germans under the Nazis (1933–1945)",
        "vocabulary": []
      },
      {
        "num": 12,
        "title": "KT 3.4: Control, Propaganda, Terror & Opposition (1933–1945)",
        "enquiryQuestion": "How did the Nazis keep control of Germany—and why was organised opposition so difficult?",
        "disciplinaryFocus": "AQA Paper 1 Sec A (Q1/Q2 4m Interpretations, Q3 8m Convincing, Q4 4m Describe, Q5 8m In What Ways, Q6 12m Two Bullets)",
        "sources": "Gestapo Headquarters on Prinz-Albrecht-Straße, Berlin (1933); The Volksempfänger VE301 \"People’s Receiver\" Radio (1933); Prisoners’ Graffiti Inside Cologne Gestapo Cells (EL-DE Haus)",
        "keyFigure": "Historical Actors & Communities",
        "figureRole": "Historical Actor",
        "thematicStrand": "Part 3: Experiences of Germans under the Nazis (1933–1945)",
        "vocabulary": []
      }
    ]
  },
  "aqa_america_opportunity": {
    "unitId": "aqa_america_opportunity",
    "yearGroup": "GCSE (9–1)",
    "keyStage": "GCSE",
    "title": "AQA Paper 1 Sec A (8145/1A/D): America, 1920–1973 — Opportunity and Inequality",
    "subtitle": "The 1920s ‘Boom’, Depression & New Deal, WWII Home Front, Civil Rights & Feminist Movements (1920–1973)",
    "overarchingEnquiry": "Who shared in the American Dream—and how did economic crisis, federal reform, and grassroots protest reshape opportunity and inequality between 1920 and 1973?",
    "textbookPdf": "/pdfs/aqa_america_opportunity_textbook.pdf",
    "workbookPdf": "/pdfs/aqa_america_opportunity_pupil_workbook.pdf",
    "enquiries": [
      {
        "num": 1,
        "title": "KT 1.1: The 1920s Economic ‘Boom’: Mass Production, Republican Policies & Inequality (1920–1929)",
        "enquiryQuestion": "Why did the 1920s economic ‘boom’ enrich millions of Americans while leaving farmers and old industries behind?",
        "disciplinaryFocus": "AQA Paper 1 Sec A (Q1/Q2 4m Interpretations, Q3 8m Convincing, Q4 4m Describe, Q5 8m In What Ways, Q6 12m Two Bullets)",
        "sources": "Sears, Roebuck & Co. Catalogue (1922); Henry Ford Explains the Moving Assembly Line (1922); Young Coal Mine Drivers in West Virginia",
        "keyFigure": "Historical Actors & Communities",
        "figureRole": "Historical Actor",
        "thematicStrand": "Part 1: American People and the ‘Boom’ (1920–1929)",
        "vocabulary": []
      },
      {
        "num": 2,
        "title": "KT 1.2: Roaring Twenties Popular Culture & the Changing Lives of Women (1920–1929)",
        "enquiryQuestion": "How far did 1920s jazz, cinema, and ‘flapper’ fashions genuinely liberate American women?",
        "disciplinaryFocus": "AQA Paper 1 Sec A (Q1/Q2 4m Interpretations, Q3 8m Convincing, Q4 4m Describe, Q5 8m In What Ways, Q6 12m Two Bullets)",
        "sources": "King Oliver & Louis Armstrong Broadcast Poster (1924); Earle Theatre Marquee; Female Telephone Switchboard Operators (1927)",
        "keyFigure": "Historical Actors & Communities",
        "figureRole": "Historical Actor",
        "thematicStrand": "Part 1: American People and the ‘Boom’ (1920–1929)",
        "vocabulary": []
      },
      {
        "num": 3,
        "title": "KT 1.3: Prohibition, Speakeasies & Organised Crime: Why the ‘Noble Experiment’ Failed (1920–1933)",
        "enquiryQuestion": "Why did Prohibition fail to stop drinking and instead unleash organised crime across America?",
        "disciplinaryFocus": "AQA Paper 1 Sec A (Q1/Q2 4m Interpretations, Q3 8m Convincing, Q4 4m Describe, Q5 8m In What Ways, Q6 12m Two Bullets)",
        "sources": "Anti-Saloon League Pledge Card; Chicago Speakeasy Patron Recollection; Former Prohibition Agent on Bribery (1928)",
        "keyFigure": "Historical Actors & Communities",
        "figureRole": "Historical Actor",
        "thematicStrand": "Part 1: American People and the ‘Boom’ (1920–1929)",
        "vocabulary": []
      },
      {
        "num": 4,
        "title": "KT 1.4: A Divided Society: Immigration Restrictions, the Red Scare, Jim Crow & the Ku Klux Klan (1920–1929)",
        "enquiryQuestion": "Why did racism, fear of immigrants, and intolerance surge inside 1920s \"Land of Opportunity\"?",
        "disciplinaryFocus": "AQA Paper 1 Sec A (Q1/Q2 4m Interpretations, Q3 8m Convincing, Q4 4m Describe, Q5 8m In What Ways, Q6 12m Two Bullets)",
        "sources": "\"The Only Way to Handle It\" Quota Cartoon (1921); Bartolomeo Vanzetti’s Court Speech (1927); Great Migration Letter to Chicago",
        "keyFigure": "Historical Actors & Communities",
        "figureRole": "Historical Actor",
        "thematicStrand": "Part 1: American People and the ‘Boom’ (1920–1929)",
        "vocabulary": []
      },
      {
        "num": 5,
        "title": "KT 2.1: The Wall Street Crash (1929) & the Great Depression (1929–1932)",
        "enquiryQuestion": "Why did the 1929 Wall Street Crash spiral into the Great Depression and sweep Herbert Hoover from office?",
        "disciplinaryFocus": "AQA Paper 1 Sec A (Q1/Q2 4m Interpretations, Q3 8m Convincing, Q4 4m Describe, Q5 8m In What Ways, Q6 12m Two Bullets)",
        "sources": "New York Times Report on Black Tuesday (1929); Chicago Breadline Photograph (1931); Black Blizzard Approaching Stratford, Texas (1935)",
        "keyFigure": "Historical Actors & Communities",
        "figureRole": "Historical Actor",
        "thematicStrand": "Part 2: Bust — Depression and New Deal (1929–1945)",
        "vocabulary": []
      },
      {
        "num": 6,
        "title": "KT 2.2: Franklin D. Roosevelt, the Hundred Days & the Alphabet Agencies (1933–1938)",
        "enquiryQuestion": "How did Franklin D. Roosevelt’s New Deal transform the role of the US government between 1933 and 1938?",
        "disciplinaryFocus": "AQA Paper 1 Sec A (Q1/Q2 4m Interpretations, Q3 8m Convincing, Q4 4m Describe, Q5 8m In What Ways, Q6 12m Two Bullets)",
        "sources": "Norris Dam Construction under TVA (1935); FDR’s First Fireside Chat (1933); WPA Poster: \"Work Pays America\" (1936)",
        "keyFigure": "Historical Actors & Communities",
        "figureRole": "Historical Actor",
        "thematicStrand": "Part 2: Bust — Depression and New Deal (1929–1945)",
        "vocabulary": []
      },
      {
        "num": 7,
        "title": "KT 2.3: Effectiveness & Opposition to the New Deal (1933–1939)",
        "enquiryQuestion": "Who benefited most from the New Deal—and why did it provoke fierce opposition from left, right, and the Supreme Court?",
        "disciplinaryFocus": "AQA Paper 1 Sec A (Q1/Q2 4m Interpretations, Q3 8m Convincing, Q4 4m Describe, Q5 8m In What Ways, Q6 12m Two Bullets)",
        "sources": "Flint Sit-Down Striker Account (1937); Arkansas Sharecropper Family (1936); American Liberty League Pamphlet (1935)",
        "keyFigure": "Historical Actors & Communities",
        "figureRole": "Historical Actor",
        "thematicStrand": "Part 2: Bust — Depression and New Deal (1929–1945)",
        "vocabulary": []
      },
      {
        "num": 8,
        "title": "KT 2.4: 1930s Popular Culture & the Impact of the Second World War (1930–1945)",
        "enquiryQuestion": "Why did the Second World War finally end the Great Depression—and how far did wartime work transform life for women and African Americans?",
        "disciplinaryFocus": "AQA Paper 1 Sec A (Q1/Q2 4m Interpretations, Q3 8m Convincing, Q4 4m Describe, Q5 8m In What Ways, Q6 12m Two Bullets)",
        "sources": "Lionel Hampton & Gene Krupa Swing Performance (1939); 1930s Cinema Escapism Testimony; Detroit Wartime Tank Assembly Line",
        "keyFigure": "Historical Actors & Communities",
        "figureRole": "Historical Actor",
        "thematicStrand": "Part 2: Bust — Depression and New Deal (1929–1945)",
        "vocabulary": []
      },
      {
        "num": 9,
        "title": "KT 3.1: Post-War Affluence, Teenage Culture & McCarthyism (1945–1960)",
        "enquiryQuestion": "Why did 1950s America combine booming consumer prosperity with anxious fears of youth rebellion and Communism?",
        "disciplinaryFocus": "AQA Paper 1 Sec A (Q1/Q2 4m Interpretations, Q3 8m Convincing, Q4 4m Describe, Q5 8m In What Ways, Q6 12m Two Bullets)",
        "sources": "Levittown Covenant Clauses (1948–1951); Ronald Reagan HUAC Testimony (1947); 1956 Rock ’n’ Roll Editorial",
        "keyFigure": "Historical Actors & Communities",
        "figureRole": "Historical Actor",
        "thematicStrand": "Part 3: Post-War America (1945–1973)",
        "vocabulary": []
      },
      {
        "num": 10,
        "title": "KT 3.2: The Civil Rights Movement: Boycotts, Direct Action & Federal Laws (1954–1965)",
        "enquiryQuestion": "How did non-violent grassroots campaigns force federal lawmakers to dismantle southern Jim Crow laws by 1965?",
        "disciplinaryFocus": "AQA Paper 1 Sec A (Q1/Q2 4m Interpretations, Q3 8m Convincing, Q4 4m Describe, Q5 8m In What Ways, Q6 12m Two Bullets)",
        "sources": "101st Airborne Escorting Little Rock Nine (1957); Jo Ann Robinson’s Bus Boycott Leaflet (1955); Selma-to-Montgomery March (1965)",
        "keyFigure": "Historical Actors & Communities",
        "figureRole": "Historical Actor",
        "thematicStrand": "Part 3: Post-War America (1945–1973)",
        "vocabulary": []
      },
      {
        "num": 11,
        "title": "KT 3.3: Malcolm X, Black Power & Urban Unrest (1965–1970)",
        "enquiryQuestion": "Why did many younger African Americans reject non-violence for Black Power—and why did northern cities erupt between 1965 and 1968?",
        "disciplinaryFocus": "AQA Paper 1 Sec A (Q1/Q2 4m Interpretations, Q3 8m Convincing, Q4 4m Describe, Q5 8m In What Ways, Q6 12m Two Bullets)",
        "sources": "Malcolm X \"The Ballot or the Bullet\" (1964); Black Panther Rally at Hunter College (1970); Detroit Urban Riot Aftermath (1967)",
        "keyFigure": "Historical Actors & Communities",
        "figureRole": "Historical Actor",
        "thematicStrand": "Part 3: Post-War America (1945–1973)",
        "vocabulary": []
      },
      {
        "num": 12,
        "title": "KT 3.4: New Frontier, Great Society & the Women’s Movement (1960–1973)",
        "enquiryQuestion": "How far did federal reforms under JFK and LBJ—and the rise of second-wave feminism—transform equality in America by 1973?",
        "disciplinaryFocus": "AQA Paper 1 Sec A (Q1/Q2 4m Interpretations, Q3 8m Convincing, Q4 4m Describe, Q5 8m In What Ways, Q6 12m Two Bullets)",
        "sources": "JFK Signing the Equal Pay Act (1963); Betty Friedan on \"The Problem That Has No Name\" (1963); Women’s Strike Poster (1971)",
        "keyFigure": "Historical Actors & Communities",
        "figureRole": "Historical Actor",
        "thematicStrand": "Part 3: Post-War America (1945–1973)",
        "vocabulary": []
      }
    ]
  },
  "migrants_britain": {
    "unitId": "migrants_britain",
    "yearGroup": "GCSE (9–1)",
    "keyStage": "GCSE",
    "title": "Edexcel Paper 1 (Option 13): Migrants in Britain, c800–present & Notting Hill, c1948–c1970",
    "subtitle": "Medieval Vikings & Jews, Early Modern Refugees, Industrial Ports, Commonwealth Britain & Notting Hill (1HI0/13)",
    "overarchingEnquiry": "Why have people migrated to Britain from c800 to the present day, how have their experiences varied, and how have migrants shaped British society?",
    "textbookPdf": "/pdfs/migrants_britain_textbook_medieval.pdf",
    "workbookPdf": "/pdfs/migrants_britain_pupil_workbook.pdf",
    "enquiries": [
      {
        "num": 1,
        "title": "KT 1.1: Vikings & Normans — Conquest, Landownership & Settlement, c800–c1100",
        "enquiryQuestion": "Why did Vikings and Normans migrate to medieval England, and how did their patterns of settlement differ?",
        "disciplinaryFocus": "Paper 1 Section B Thematic (Q3 4m Compare, Q4 12m Explain Why, Q5/Q6 16m+4 SPaG)",
        "sources": "Source A: Silver Penny Struck for Viking King Cnut of Jorvik (c895–903); Source B: The Anglo-Saxon Chronicle Records Viking Ploughing (876); Source C: Conquered English Voices in the Peterborough Chronicle (1087)",
        "keyFigure": "Migrant Communities & Reformers",
        "figureRole": "Historical Actor",
        "thematicStrand": "KT1: Medieval England (c800–c1500)",
        "vocabulary": [
          "Great Heathen Army",
          "Danelaw",
          "Five Boroughs",
          "Christendom",
          "Tenants-in-chief",
          "Landownership",
          "Domesday Book"
        ]
      },
      {
        "num": 2,
        "title": "KT 1.1: Royal Finance, Jewish Communities & European Wool Traders, c1070–c1500",
        "enquiryQuestion": "Why did medieval kings invite Jewish financiers, Flemish weavers, Lombard bankers, and Hanseatic merchants to England?",
        "disciplinaryFocus": "Paper 1 Section B Thematic (Q3 4m Compare, Q4 12m Explain Why, Q5/Q6 16m+4 SPaG)",
        "sources": "Source A: King Edward III’s Letter of Protection to John Kempe (1331); Source B: Clifford’s Tower on the Royal Castle Mound at York; Source C: Royal Grant Rewarding Licoricia of Winchester’s Finance (1250s)",
        "keyFigure": "Migrant Communities & Reformers",
        "figureRole": "Historical Actor",
        "thematicStrand": "KT1: Medieval England (c800–c1500)",
        "vocabulary": [
          "Usury",
          "Royal finance",
          "Tallage",
          "Wool industry",
          "Flemish weavers",
          "Lombard bankers",
          "Hanseatic League"
        ]
      },
      {
        "num": 3,
        "title": "KT 1.2: ‘Alien’ Status, the 1290 Expulsion, the Black Death & Medieval Impact, c1190–c1500",
        "enquiryQuestion": "How welcoming was medieval England to migrants, and how deeply did migrants reshape the kingdom?",
        "disciplinaryFocus": "Paper 1 Section B Thematic (Q3 4m Compare, Q4 12m Explain Why, Q5/Q6 16m+4 SPaG)",
        "sources": "Source A: Reference Map — Medieval Settlement Zones & Urban Centres; Source B: Chronicler Thomas Walsingham on the 1381 Massacre of Flemings; Source C: Painted Westminster Retable Panel (c1270s)",
        "keyFigure": "Migrant Communities & Reformers",
        "figureRole": "Historical Actor",
        "thematicStrand": "KT1: Medieval England (c800–c1500)",
        "vocabulary": [
          "Blood libel",
          "Statute of Jewry (1275)",
          "Edict of Expulsion (1290)",
          "Black Death",
          "Peasants’ Revolt (1381)",
          "Alien",
          "Letters of Denization"
        ]
      },
      {
        "num": 4,
        "title": "KT 1.3 Case Study: The City of York Under the Vikings (Jorvik), c866–1066",
        "enquiryQuestion": "How did Viking migration transform York from an Anglian church centre into cosmopolitan Jorvik?",
        "disciplinaryFocus": "Paper 1 Section B Thematic (Q3 4m Compare, Q4 12m Explain Why, Q5/Q6 16m+4 SPaG)",
        "sources": "Source A: Excavated Viking-Age Pottery & Domestic Finds in the Yorkshire Museum; Source B: Byrhtferth of Ramsey Describes Thriving Anglo-Danish York (c995–1005); Source C: Simeon of Durham on the 866 Viking Seizure of York",
        "keyFigure": "Migrant Communities & Reformers",
        "figureRole": "Historical Actor",
        "thematicStrand": "KT1: Medieval England (c800–c1500)",
        "vocabulary": [
          "Eoforwic",
          "Jorvik",
          "Coppergate",
          "King Guthfrith",
          "Eric Bloodaxe",
          "Samarkand dirham",
          "Hogback tombstones"
        ]
      },
      {
        "num": 5,
        "title": "KT 2.1: Protestant England, Global Trading Companies & Migrants from Europe and Africa, c1500–c1700",
        "enquiryQuestion": "Why did religious upheaval and global maritime expansion bring new migrants from Europe, Africa, and Asia to early modern England?",
        "disciplinaryFocus": "Paper 1 Section B Thematic (Q3 4m Compare, Q4 12m Explain Why, Q5/Q6 16m+4 SPaG)",
        "sources": "Source A: Westminster Tournament Roll Depicting Royal Trumpeter John Blanke (1511); Source B: Baptismal Entry for Mary Fillis of Morisco at St Botolph’s Aldgate (1597); Source C: Royal African Company ‘Elephant and Castle’ Gold Guinea of James II (1686)",
        "keyFigure": "Migrant Communities & Reformers",
        "figureRole": "Historical Actor",
        "thematicStrand": "KT2: Early Modern England (c1500–c1700)",
        "vocabulary": [
          "Protestant Reformation",
          "St Bartholomew’s Day Massacre (1572)",
          "Black Tudors",
          "East India Company (1600)",
          "Royal African Company (1672)",
          "Ayahs and lascars",
          "Egyptians Act (1530)"
        ]
      },
      {
        "num": 6,
        "title": "KT 2.2: Authorities, Hostility & Migrant Impact on Culture, Industry & Agriculture, c1500–c1700",
        "enquiryQuestion": "How did early modern migrants experience English authorities and neighbours, and how did they transform industry and agriculture?",
        "disciplinaryFocus": "Paper 1 Section B Thematic (Q3 4m Compare, Q4 12m Explain Why, Q5/Q6 16m+4 SPaG)",
        "sources": "Source A: The Dutch Church at Austin Friars in the City of London; Source B: Edward Hall’s Chronicle on London’s Evil May Day Riot (1517); Source C: Protest Ballad of the ‘Powte’s Complaint’ Against Fen Drainage (c1630s)",
        "keyFigure": "Migrant Communities & Reformers",
        "figureRole": "Historical Actor",
        "thematicStrand": "KT2: Early Modern England (c1500–c1700)",
        "vocabulary": [
          "Evil May Day (1517)",
          "Stranger Churches",
          "New draperies",
          "Cornelius Vermuyden",
          "Fen Tigers",
          "Wynkyn de Worde",
          "Keswick German miners"
        ]
      },
      {
        "num": 7,
        "title": "KT 2.3 Case Study: Flemish & Walloon Migrants in 16th-Century Sandwich & Canterbury",
        "enquiryQuestion": "How did Flemish and Walloon ‘Strangers’ revive Sandwich and Canterbury in the sixteenth century, and how did local attitudes shift?",
        "disciplinaryFocus": "Paper 1 Section B Thematic (Q3 4m Compare, Q4 12m Explain Why, Q5/Q6 16m+4 SPaG)",
        "sources": "Source A: Queen Elizabeth I’s Letters Patent for Sandwich Strangers (6 July 1561); Source B: Sixteenth-Century Flemish Brickwork Along King Street, Sandwich; Source C: Canterbury’s 1575 Articles Granting Privileges to Walloon Refugees",
        "keyFigure": "Migrant Communities & Reformers",
        "figureRole": "Historical Actor",
        "thematicStrand": "KT2: Early Modern England (c1500–c1700)",
        "vocabulary": [
          "Strangers",
          "Walloons",
          "Letters Patent (1561)",
          "Bays and says",
          "Teasels",
          "Canterbury Cathedral crypt",
          "Bombazine"
        ]
      },
      {
        "num": 8,
        "title": "KT 2.3 Case Study: The Experience of Huguenots in Seventeenth-Century England",
        "enquiryQuestion": "Why did 40,000–50,000 French Huguenots flee to seventeenth-century England, and why was their reception so positive?",
        "disciplinaryFocus": "Paper 1 Section B Thematic (Q3 4m Compare, Q4 12m Explain Why, Q5/Q6 16m+4 SPaG)",
        "sources": "Source A: Contemporary Dutch Print Depicting the Dragonnades in France (1686); Source B: Diarist John Evelyn Responds to the Revocation of the Edict of Nantes (3 November 1685); Source C: Memoir of Huguenot Refugee Jacques Fontaine Escaping to Barnstaple (1685)",
        "keyFigure": "Migrant Communities & Reformers",
        "figureRole": "Historical Actor",
        "thematicStrand": "KT2: Early Modern England (c1500–c1700)",
        "vocabulary": [
          "Huguenots",
          "Dragonnades",
          "Revocation of the Edict of Nantes (1685)",
          "Refugee",
          "Royal Bounty",
          "Spitalfields",
          "Royal Lustring Company (1692)"
        ]
      },
      {
        "num": 9,
        "title": "KT 3.1: Industrialisation, Empire, Transatlantic Slavery & Reasons for Migration, c1700–c1900",
        "enquiryQuestion": "Why did industrialisation, transatlantic slavery, Empire, and expanding civil liberties transform migration to Britain between c1700 and c1900?",
        "disciplinaryFocus": "Paper 1 Section B Thematic (Q3 4m Compare, Q4 12m Explain Why, Q5/Q6 16m+4 SPaG)",
        "sources": "Reference Map: Industrial Britain, Imperial Shipping Lanes & Migrant Settlement Hubs (c1700–c1900); Source B: Olaudah Equiano Recalls Reaching England and Campaigning Against Slavery (1789); Source C: South Asian Nannies Photographed at the Hackney Ayahs’ Home (c1900–20)",
        "keyFigure": "Migrant Communities & Reformers",
        "figureRole": "Historical Actor",
        "thematicStrand": "KT3: 18th & 19th C. Britain (c1700–c1900)",
        "vocabulary": [
          "Industrial Revolution",
          "urbanisation",
          "transatlantic slavery",
          "Somerset Case (1772)",
          "lascars",
          "ayahs",
          "civil liberties"
        ]
      },
      {
        "num": 10,
        "title": "KT 3.2: Migrant Experience & Impact — Hostility, Orientalism, Industry & Politics, c1700–c1900",
        "enquiryQuestion": "How did relations with the existing population, the press, and the state shape migrant life—and how did migrants reshape Victorian Britain?",
        "disciplinaryFocus": "Paper 1 Section B Thematic (Q3 4m Compare, Q4 12m Explain Why, Q5/Q6 16m+4 SPaG)",
        "sources": "Source A: Mary Seacole Recalls War Office Rejection & Opening the ‘British Hotel’ (1857); Source B: Daguerreotype of the Great Chartist Rally on Kennington Common (10 April 1848); Source C: William Cuffay’s Speech Before Sentencing at the Old Bailey (September 1848)",
        "keyFigure": "Migrant Communities & Reformers",
        "figureRole": "Historical Actor",
        "thematicStrand": "KT3: 18th & 19th C. Britain (c1700–c1900)",
        "vocabulary": [
          "Orientalism",
          "Irish navvies",
          "Chartists",
          "Stockport riots (1852)",
          "Little Italy (Clerkenwell)",
          "Little Germany (Bradford)",
          "Merchant Shipping Act (1823)"
        ]
      },
      {
        "num": 11,
        "title": "KT 3.3 Case Study: Liverpool in the Nineteenth Century — Port of Empire & Irish Migration",
        "enquiryQuestion": "How did Liverpool’s Atlantic dock system shape the experiences of Irish, West African, Chinese, and Welsh migrants in the nineteenth century?",
        "disciplinaryFocus": "Paper 1 Section B Thematic (Q3 4m Compare, Q4 12m Explain Why, Q5/Q6 16m+4 SPaG)",
        "sources": "Source A: Brick Maritime Warehouses & Enclosed Dock Basins at Canning and Albert Docks, Liverpool; Source B: Dr William Henry Duncan Reports on Vauxhall Cellar Dwellings (1847); Source C: Liverpool Stipendiary Magistrate Edward Rushton Writes to the Home Secretary (April 1847)",
        "keyFigure": "Migrant Communities & Reformers",
        "figureRole": "Historical Actor",
        "thematicStrand": "KT3: 18th & 19th C. Britain (c1700–c1900)",
        "vocabulary": [
          "An Gorta Mór",
          "transshipment port",
          "Dr William Henry Duncan",
          "Kitty Wilkinson",
          "T.P. O’Connor",
          "Kru sailors",
          "Pitt Street Chinatown"
        ]
      },
      {
        "num": 12,
        "title": "KT 3.3 Case Study: Jewish Migrants in the East End of London, c1881–1900",
        "enquiryQuestion": "What shaped the experience of Eastern European Jewish migrants in London’s East End between 1881 and 1900?",
        "disciplinaryFocus": "Paper 1 Section B Thematic (Q3 4m Compare, Q4 12m Explain Why, Q5/Q6 16m+4 SPaG)",
        "sources": "Source A: Social Investigator Beatrice Potter Works Undercover in an East End Coat Workshop (1888); Source B: Interior Wash Drawing of the Pavilion Theatre, 85 Whitechapel Road; Source C: Inspectors’ Report on the Jews’ Free School (JFS), Bell Lane, Spitalfields (1895)",
        "keyFigure": "Migrant Communities & Reformers",
        "figureRole": "Historical Actor",
        "thematicStrand": "KT3: 18th & 19th C. Britain (c1700–c1900)",
        "vocabulary": [
          "pogroms",
          "Pale of Settlement",
          "Jewish Board of Guardians",
          "Jews’ Free School (JFS)",
          "sweating system",
          "Israel Zangwill",
          "British Brothers’ League"
        ]
      },
      {
        "num": 13,
        "title": "KT 4.1: World Wars, Decolonisation, EU Membership & Immigration Laws, c1900–present",
        "enquiryQuestion": "Why did two World Wars, decolonisation, EU membership, and parliamentary laws transform migration to Britain after 1900?",
        "disciplinaryFocus": "Paper 1 Section B Thematic (Q3 4m Compare, Q4 12m Explain Why, Q5/Q6 16m+4 SPaG)",
        "sources": "Source A: Jewish Refugee Children Disembarking at Harwich on the Kindertransport (December 1938); Source B: Definition of an ‘Undesirable Immigrant’ in the Aliens Act (11 August 1905); Source C: Official Board of Trade Passenger List for M.V. Empire Windrush at Tilbury (22 June 1948)",
        "keyFigure": "Migrant Communities & Reformers",
        "figureRole": "Historical Actor",
        "thematicStrand": "KT4: Modern Britain (c1900–present)",
        "vocabulary": [
          "Aliens Act (1905)",
          "Kindertransport",
          "Polish Resettlement Act (1947)",
          "British Nationality Act (1948)",
          "Windrush generation",
          "Commonwealth Immigrants Acts (1962 & 1968)",
          "decolonisation"
        ]
      },
      {
        "num": 14,
        "title": "KT 4.2: Experience & Impact — Public Services, Anti-Racism & Race Relations Acts, c1900–present",
        "enquiryQuestion": "How did migrants confront twentieth-century racism to win equal rights laws while transforming Britain’s NHS, politics, and culture?",
        "disciplinaryFocus": "Paper 1 Section B Thematic (Q3 4m Compare, Q4 12m Explain Why, Q5/Q6 16m+4 SPaG)",
        "sources": "Source A: Convalescent Indian Soldiers in Wheelchairs at Brighton Royal Pavilion (1915); Source B: Barbadian Nurse Recalls Arriving to Train in an NHS Hospital (Late 1950s); Source C: Scope & Exemptions of the First Race Relations Act (8 November 1965)",
        "keyFigure": "Migrant Communities & Reformers",
        "figureRole": "Historical Actor",
        "thematicStrand": "KT4: Modern Britain (c1900–present)",
        "vocabulary": [
          "Race Relations Act (1965)",
          "Race Relations Acts (1968 & 1976)",
          "colour bar",
          "Grunwick Strike (1976–78)",
          "Rock Against Racism",
          "institutional racism",
          "Windrush Scandal (2018)"
        ]
      },
      {
        "num": 15,
        "title": "KT 4.3 Case Study: Bristol in the Mid-Twentieth Century — St Paul’s & the 1963 Bus Boycott",
        "enquiryQuestion": "How did Bristol’s Caribbean community overcome housing discrimination and defeat the 1963 Bristol Omnibus colour bar?",
        "disciplinaryFocus": "Paper 1 Section B Thematic (Q3 4m Compare, Q4 12m Explain Why, Q5/Q6 16m+4 SPaG)",
        "sources": "Source A: Bristol Omnibus General Manager Ian Patey Defends the Colour Bar (30 April 1963); Source B: 50th-Anniversary Historical Inscription Plaque at Bristol Bus & Coach Station; Source C: Bristol South East MP Tony Benn Pledges Solidarity With the Boycott (May 1963)",
        "keyFigure": "Migrant Communities & Reformers",
        "figureRole": "Historical Actor",
        "thematicStrand": "KT4: Modern Britain (c1900–present)",
        "vocabulary": [
          "St Paul’s (Bristol)",
          "Bristol Bus Boycott (1963)",
          "West Indian Development Council",
          "Paul Stephenson",
          "Guy Bailey",
          "Raghbir Singh",
          "St Paul’s Carnival"
        ]
      },
      {
        "num": 16,
        "title": "KT 4.3 Case Study: Experience of Asian Migrants in Leicester from 1945",
        "enquiryQuestion": "How did South Asian and Ugandan Asian migrants overcome council hostility and industrial exclusion to transform post-1945 Leicester?",
        "disciplinaryFocus": "Paper 1 Section B Thematic (Q3 4m Compare, Q4 12m Explain Why, Q5/Q6 16m+4 SPaG)",
        "sources": "Source A: Leicester City Council’s Warning Notice Published in the Uganda Argus (15 September 1972); Source B: Belgrave Neighbourhood Centre Illuminated for Diwali With Hindu Om & Sikh Khanda Symbols; Source C: Bulletin of the Imperial Typewriters Strike Committee, Leicester (June 1974)",
        "keyFigure": "Migrant Communities & Reformers",
        "figureRole": "Historical Actor",
        "thematicStrand": "KT4: Modern Britain (c1900–present)",
        "vocabulary": [
          "Highfields",
          "Ugandan Asians (1972)",
          "Uganda Argus advert (1972)",
          "Imperial Typewriters Strike (1974)",
          "Belgrave Road (‘Golden Mile’)",
          "National Front",
          "Diwali (Leicester)"
        ]
      },
      {
        "num": 17,
        "title": "KT 5.1: Post-War Notting Hill — Caribbean Arrival, HMOs, Peter Rachman, Bruce Kenrick & Portobello Road",
        "enquiryQuestion": "Why did Caribbean migrants settle in post-war Notting Hill, and how did slum HMOs, Peter Rachman, Bruce Kenrick, and Portobello Road shape W11?",
        "disciplinaryFocus": "Paper 1 Section A Notting Hill (Q1 4m, Q2a 8m Utility, Q2b 4m Follow-Up)",
        "sources": "Source A: Brick Entrance of Ladbroke Grove Underground Station at the Heart of Notting Hill (W11); Source B: Social Researcher Pearl Jephcott Surveys Multi-Occupied Houses in North Kensington (1964); Source C: Multi-Storey Victorian Terraces & Street Market Along Portobello Road, Notting Hill (W11)",
        "keyFigure": "Migrant Communities & Reformers",
        "figureRole": "Historical Actor",
        "thematicStrand": "KT5: Historic Environment — Notting Hill (c1948–c1970)",
        "vocabulary": [
          "Houses in Multiple Occupation (HMOs)",
          "Rent Act (1957)",
          "Peter Rachman",
          "Bruce Kenrick",
          "Notting Hill Housing Trust (NHHT)",
          "Portobello Road market",
          "Colville & Golborne"
        ]
      },
      {
        "num": 18,
        "title": "KT 5.1: Caribbean Culture in Notting Hill — All Saints Road, Shebeens, Music & ‘Pardner’ Schemes",
        "enquiryQuestion": "How did Caribbean food shops, cafes, basement shebeens, calypso and ska music, and ‘pardner’ savings transform Notting Hill?",
        "disciplinaryFocus": "Paper 1 Section A Notting Hill (Q1 4m, Q2a 8m Utility, Q2b 4m Follow-Up)",
        "sources": "Source A: Jamaican London Transport Conductor Explains Throwing a Weekly ‘Pardner’ Hand (c1962); Source B: All Saints Church Viewed From Portobello Road & All Saints Road Junction, W11; Source C: Notting Hill Police Officer’s Report on Basement ‘Blues Parties’ & Cafes (1961)",
        "keyFigure": "Migrant Communities & Reformers",
        "figureRole": "Historical Actor",
        "thematicStrand": "KT5: Historic Environment — Notting Hill (c1948–c1970)",
        "vocabulary": [
          "All Saints Road",
          "shebeens",
          "pardner schemes",
          "Lord Kitchener (Aldwyn Roberts)",
          "Russ Henderson",
          "Count Suckle (Wilbert Campbell)",
          "El Rio & Mangrove"
        ]
      },
      {
        "num": 19,
        "title": "KT 5.1: Racism, Policing, the 1958 Notting Hill Riots, Kelso Cochrane & Mosley’s 1959 Campaign",
        "enquiryQuestion": "Why did racist violence hit Notting Hill in 1958–59, and how did residents answer Kelso Cochrane’s murder and Mosley?",
        "disciplinaryFocus": "Paper 1 Section A Notting Hill (Q1 4m, Q2a 8m Utility, Q2b 4m Follow-Up)",
        "sources": "Source A: Mr Justice Cyril Salmon’s Sentencing Remarks at the Old Bailey (15 September 1958); Source B: Post-War Council Redevelopment at Trellick Tower & Kensal Town Replacing Southam Street Slums; Source C: Internal Police Report vs West Indian Gazette on Kelso Cochrane’s Murder (May–June 1959)",
        "keyFigure": "Migrant Communities & Reformers",
        "figureRole": "Historical Actor",
        "thematicStrand": "KT5: Historic Environment — Notting Hill (c1948–c1970)",
        "vocabulary": [
          "‘sus’ law (1824 Vagrancy Act)",
          "Teddy Boys",
          "Notting Hill Riots (1958)",
          "Mr Justice Cyril Salmon",
          "Kelso Cochrane",
          "White Defence League",
          "Oswald Mosley’s Union Movement"
        ]
      },
      {
        "num": 20,
        "title": "KT 5.1–5.2: Black Activism & Enquiries — Claudia Jones, Carnival, Panthers, Mangrove Nine & Sources",
        "enquiryQuestion": "How did Claudia Jones, Carnival, the British Black Panthers, and the Mangrove Nine transform Britain—and how do historians investigate Notting Hill using archival sources?",
        "disciplinaryFocus": "Paper 1 Section A Notting Hill (Q1 4m, Q2a 8m Utility, Q2b 4m Follow-Up)",
        "sources": "Source A: Evidentiary Photograph From the 9 August 1970 ‘Hands Off the Mangrove’ March (TNA CRIM 1/5261); Source B: Black Panther Movement Leaflet Mobilising Support Outside the Old Bailey (Autumn 1970); Source C: Claudia Jones Explains Why She Organised the 1959 Caribbean Carnival",
        "keyFigure": "Migrant Communities & Reformers",
        "figureRole": "Historical Actor",
        "thematicStrand": "KT5: Historic Environment — Notting Hill (c1948–c1970)",
        "vocabulary": [
          "Claudia Jones",
          "West Indian Gazette",
          "Notting Hill Carnival",
          "British Black Panthers",
          "Mangrove Nine",
          "Altheia Jones-LeCointe & Darcus Howe",
          "local and national source types"
        ]
      }
    ]
  },
  "henry_viii_ministers": {
    "unitId": "henry_viii_ministers",
    "yearGroup": "GCSE (9–1)",
    "keyStage": "GCSE",
    "title": "Edexcel Paper 2 (Option B3): Henry VIII and his Ministers, 1509–40",
    "subtitle": "Wolsey, Foreign Policy, the Great Matter, Break with Rome, Cromwell, Monasteries & Pilgrimage of Grace (1HI0/B3)",
    "overarchingEnquiry": "How did Cardinal Wolsey and Thomas Cromwell reshape Tudor kingship, government, and religion between 1509 and 1540?",
    "textbookPdf": "/pdfs/henry_viii_ministers_textbook.pdf",
    "workbookPdf": "/pdfs/henry_viii_ministers_pupil_workbook.pdf",
    "enquiries": [
      {
        "num": 1,
        "title": "KT 1.1: Tudor England in 1509 — Society, Government & the Young Henry VIII",
        "enquiryQuestion": "What kind of kingdom did the eighteen-year-old Henry VIII inherit in April 1509, and how did he choose to rule it?",
        "disciplinaryFocus": "Paper 2 Option B3 (Q4a 4m Two Features, Q4b 12m Explain Why, Q4c 16m Essay)",
        "sources": "Source A: Woodcut Celebrating the Joint Coronation of Henry VIII & Catherine (1509); Source B: Signed Wage Petition of Black Royal Trumpeter John Blanke (November 1509); Source C: Hans Holbein’s Portrait of Humanist Scholar Erasmus of Rotterdam (1523)",
        "keyFigure": "Henry VIII, Wolsey & Cromwell",
        "figureRole": "Historical Actor",
        "thematicStrand": "KT1: Henry VIII and Wolsey (1509–29)",
        "vocabulary": [
          "Great Chain of Being",
          "Accession",
          "Renaissance Prince",
          "Sovereignty",
          "Divine right",
          "Royal Council",
          "Privy Chamber"
        ]
      },
      {
        "num": 2,
        "title": "KT 1.2: Cardinal Wolsey’s Rise to Power, Domestic Reforms & the Amicable Grant, 1509–26",
        "enquiryQuestion": "How did an Ipswich butcher’s son become ‘alter rex’, and how successful were Wolsey’s domestic reforms?",
        "disciplinaryFocus": "Paper 2 Option B3 (Q4a 4m Two Features, Q4b 12m Explain Why, Q4c 16m Essay)",
        "sources": "Source A: Cardinal Wolsey’s Terracotta Coat of Arms at Hampton Court Palace; Source B: Poet John Skelton’s Satire Why Come Ye Nat to Courte? (1522); Source C: Voices of Lavenham Clothworkers Facing the Duke of Norfolk (May 1525)",
        "keyFigure": "Henry VIII, Wolsey & Cromwell",
        "figureRole": "Historical Actor",
        "thematicStrand": "KT1: Henry VIII and Wolsey (1509–29)",
        "vocabulary": [
          "Alter rex",
          "Lord Chancellor",
          "Papal Legate",
          "Tudor subsidy",
          "Court of Star Chamber",
          "Enclosures",
          "Eltham Ordinances"
        ]
      },
      {
        "num": 3,
        "title": "KT 1.3: Wolsey’s Foreign Policy — Treaty of London, Cloth of Gold & 1520s Difficulties",
        "enquiryQuestion": "Why did Wolsey’s dazzling diplomacy of 1518–20 unravel into costly failure during the 1520s?",
        "disciplinaryFocus": "Paper 2 Option B3 (Q4a 4m Two Features, Q4b 12m Explain Why, Q4c 16m Essay)",
        "sources": "Source A: Reference Map — England Between France & the Holy Roman Empire (1509–29); Source B: Sixteenth-Century Painting of the Battle of Pavia (24 February 1525); Source C: Venetian Ambassador Sebastian Giustinian on the Treaty of London (Oct 1518)",
        "keyFigure": "Henry VIII, Wolsey & Cromwell",
        "figureRole": "Historical Actor",
        "thematicStrand": "KT1: Henry VIII and Wolsey (1509–29)",
        "vocabulary": [
          "Battle of the Spurs",
          "Treaty of London",
          "Field of the Cloth of Gold",
          "Holy Roman Empire",
          "Battle of Pavia",
          "Treaty of the More",
          "Sack of Rome"
        ]
      },
      {
        "num": 4,
        "title": "KT 1.4: Catherine of Aragon, the Succession, the Annulment & Wolsey’s Fall, 1527–29",
        "enquiryQuestion": "Why did Henry VIII seek an annulment by 1527, why did it stall, and why did failure destroy Cardinal Wolsey?",
        "disciplinaryFocus": "Paper 2 Option B3 (Q4a 4m Two Features, Q4b 12m Explain Why, Q4c 16m Essay)",
        "sources": "Source A: Queen Catherine of Aragon’s Speech Kneeling Before Henry at Blackfriars (21 June 1529); Source B: Moated Tudor Residence of the Boleyns at Hever Castle, Kent; Source C: Ordinary London Women Cheer Queen Catherine & Jeer Anne Boleyn (1529–30)",
        "keyFigure": "Henry VIII, Wolsey & Cromwell",
        "figureRole": "Historical Actor",
        "thematicStrand": "KT1: Henry VIII and Wolsey (1509–29)",
        "vocabulary": [
          "Succession",
          "Annulment",
          "King’s Great Matter",
          "Leviticus 20:21",
          "Dispensation",
          "Legatine Court at Blackfriars",
          "Praemunire"
        ]
      },
      {
        "num": 5,
        "title": "KT 2.1: Thomas Cromwell’s Rise to Power, Handling the Annulment & Chief Minister, 1529–34",
        "enquiryQuestion": "How did a Putney blacksmith’s son solve Henry VIII’s annulment deadlock and become Chief Minister?",
        "disciplinaryFocus": "Paper 2 Option B3 (Q4a 4m Two Features, Q4b 12m Explain Why, Q4c 16m Essay)",
        "sources": "Source A: Preamble to Cromwell’s Act in Restraint of Appeals (March 1533); Source B: Reference Map — Westminster, Dunstable, Canterbury & the Break with Rome; Source C: Portrait of Charles Brandon, 1st Duke of Suffolk (c1530)",
        "keyFigure": "Henry VIII, Wolsey & Cromwell",
        "figureRole": "Historical Actor",
        "thematicStrand": "KT2: Henry VIII and Cromwell (1529–40)",
        "vocabulary": [
          "Reformation Parliament",
          "Supplication Against the Ordinaries",
          "Submission of the Clergy",
          "Act in Restraint of Appeals",
          "Empire (Imperial Kingship)",
          "Principal Secretary",
          "Master of the Rolls"
        ]
      },
      {
        "num": 6,
        "title": "KT 2.2: The Fall of Anne Boleyn, Marriage to Jane Seymour & Birth of Prince Edward, 1536–37",
        "enquiryQuestion": "Why did Queen Anne Boleyn fall so suddenly in May 1536, and why did Jane Seymour’s brief queenship matter so deeply?",
        "disciplinaryFocus": "Paper 2 Option B3 (Q4a 4m Two Features, Q4b 12m Explain Why, Q4c 16m Essay)",
        "sources": "Source A: Tower Constable Sir William Kingston Reports Imprisoned Anne Boleyn’s Words (May 1536); Source B: National Portrait Gallery Panel of Queen Anne Boleyn Wearing the ‘B’ Pearl; Source C: Queen Jane Seymour’s Official Letter Announcing Prince Edward’s Birth (12 Oct 1537)",
        "keyFigure": "Henry VIII, Wolsey & Cromwell",
        "figureRole": "Historical Actor",
        "thematicStrand": "KT2: Henry VIII and Cromwell (1529–40)",
        "vocabulary": [
          "Miscarriage of Jan 1536",
          "Mark Smeaton",
          "Privy Chamber purge (1536)",
          "Jane Seymour",
          "Second Act of Succession",
          "Prince Edward",
          "Edward Seymour"
        ]
      },
      {
        "num": 7,
        "title": "KT 2.3: Cromwell and Government — Royal Finance, the Privy Council & Parliament, 1534–40",
        "enquiryQuestion": "How far did Thomas Cromwell revolutionise Tudor royal finance, the Privy Council, and Parliament between 1534 and 1540?",
        "disciplinaryFocus": "Paper 2 Option B3 (Q4a 4m Two Features, Q4b 12m Explain Why, Q4c 16m Essay)",
        "sources": "Source A: Thomas Cromwell’s Private ‘Remembrances’ Notebook (Spring 1536); Source B: Hammered Tudor Silver Groat of King Henry VIII Minted at York; Source C: Opening Clauses of the Laws in Wales Act (1536)",
        "keyFigure": "Henry VIII, Wolsey & Cromwell",
        "figureRole": "Historical Actor",
        "thematicStrand": "KT2: Henry VIII and Cromwell (1529–40)",
        "vocabulary": [
          "First Fruits and Tenths",
          "Valor Ecclesiasticus",
          "Court of Augmentations",
          "Court of Wards",
          "Privy Council",
          "Act Resuming Liberties to the Crown",
          "Council of the North"
        ]
      },
      {
        "num": 8,
        "title": "KT 2.4: The Cleves Marriage, the Duke of Norfolk & the Fall of Thomas Cromwell, 1538–40",
        "enquiryQuestion": "Why did the Anne of Cleves marriage fail so disastrously, and how did the Duke of Norfolk destroy Thomas Cromwell in 1540?",
        "disciplinaryFocus": "Paper 2 Option B3 (Q4a 4m Two Features, Q4b 12m Explain Why, Q4c 16m Essay)",
        "sources": "Source A: Wenceslaus Hollar’s View of the Tower of London & Tower Hill; Source B: Imprisoned Thomas Cromwell’s Desperate Plea to Henry VIII (June 1540); Source C: Anne of Cleves’s Letter to Her Brother Duke William Accepting Annulment (July 1540)",
        "keyFigure": "Henry VIII, Wolsey & Cromwell",
        "figureRole": "Historical Actor",
        "thematicStrand": "KT2: Henry VIII and Cromwell (1529–40)",
        "vocabulary": [
          "Truce of Nice",
          "Act of Six Articles",
          "Transubstantiation",
          "Anne of Cleves",
          "Duke of Norfolk",
          "Stephen Gardiner",
          "Catherine Howard"
        ]
      },
      {
        "num": 9,
        "title": "KT 3.1: Defender of the Faith, the Break with Rome, Oaths & Treason Laws, 1521–34",
        "enquiryQuestion": "Why did Pope Leo X’s ‘Defender of the Faith’ break permanently with Rome by 1534, and how did Cromwell enforce obedience?",
        "disciplinaryFocus": "Paper 2 Option B3 (Q4a 4m Two Features, Q4b 12m Explain Why, Q4c 16m Essay)",
        "sources": "Source A: Raphael’s Portrait of Medici Pope Leo X with Two Cardinals (1518); Source B: Verbatim Text of the Act of Supremacy (November 1534); Source C: Lucas Cranach’s Portrait of German Reformer Martin Luther (1529)",
        "keyFigure": "Henry VIII, Wolsey & Cromwell",
        "figureRole": "Historical Actor",
        "thematicStrand": "KT3: The Reformation and its Impact (1529–40)",
        "vocabulary": [
          "Defender of the Faith",
          "Anticlericalism",
          "Collectanea Satis Copiosa",
          "Annates",
          "Act of Succession (1534)",
          "Act of Supremacy (1534)",
          "Oath of Succession"
        ]
      },
      {
        "num": 10,
        "title": "KT 3.2: Opposition & Doctrinal Impact — Barton, Fisher, More & Cranmer, 1533–39",
        "enquiryQuestion": "Why did high-profile Catholics die opposing Supremacy, and how far did Cranmer and Cromwell reform the English Church?",
        "disciplinaryFocus": "Paper 2 Option B3 (Q4a 4m Two Features, Q4b 12m Explain Why, Q4c 16m Essay)",
        "sources": "Source A: Prophecy of Elizabeth Barton, the Nun of Kent, Quoted in Her Attainder (1534); Source B: Hans Holbein’s Portrait Miniature of Humanist Scholar Margaret Roper (c1535–36); Source C: Sir Thomas More’s Final Charcoal Letter from the Tower to Margaret Roper (5 July 1535)",
        "keyFigure": "Henry VIII, Wolsey & Cromwell",
        "figureRole": "Historical Actor",
        "thematicStrand": "KT3: The Reformation and its Impact (1529–40)",
        "vocabulary": [
          "Elizabeth Barton (Nun of Kent)",
          "Bishop John Fisher",
          "Sir Thomas More",
          "Carthusian monks",
          "Thomas Cranmer",
          "Act of Ten Articles",
          "Royal Injunctions (1536 & 1538)"
        ]
      },
      {
        "num": 11,
        "title": "KT 3.3: The Dissolution of the Monasteries — Role, Commissions, Beneficiaries & Losers, 1535–40",
        "enquiryQuestion": "Why did Henry and Cromwell dissolve over 800 monasteries in five years, and who gained or lost when the abbeys fell?",
        "disciplinaryFocus": "Paper 2 Option B3 (Q4a 4m Two Features, Q4b 12m Explain Why, Q4c 16m Essay)",
        "sources": "Source A: Royal Visitor Dr Richard Layton’s Scandal-Hunting Letter to Cromwell (Jan 1536); Source B: County Gentry Commissioners Plead for Respectable Nunneries Like Lacock (Summer 1536); Source C: Ruined Cistercian Choir Walls of Roche Abbey, South Yorkshire",
        "keyFigure": "Henry VIII, Wolsey & Cromwell",
        "figureRole": "Historical Actor",
        "thematicStrand": "KT3: The Reformation and its Impact (1529–40)",
        "vocabulary": [
          "Purgatory",
          "Alms and hospitality",
          "Sanctuary",
          "Visitations of 1535",
          "Compendium Compertorum",
          "First Dissolution Act (1536)",
          "Second Dissolution Act (1539)"
        ]
      },
      {
        "num": 12,
        "title": "KT 3.4: The Pilgrimage of Grace, 1536–37 — Lincolnshire, Yorkshire, Robert Aske & Norfolk",
        "enquiryQuestion": "Why did 40,000 northerners rise in autumn 1536, how close did they come to victory, and how did Henry and Norfolk crush them?",
        "disciplinaryFocus": "Paper 2 Option B3 (Q4a 4m Two Features, Q4b 12m Explain Why, Q4c 16m Essay)",
        "sources": "Source A: Reference Map — Dissolved Monasteries & the 1536 Lincolnshire & Yorkshire Uprisings; Source B: The Pilgrims’ Oath Drafted by Robert Aske at York (October 1536); Source C: Extracts from the Twenty-Four Pontefract Articles (2–4 December 1536)",
        "keyFigure": "Henry VIII, Wolsey & Cromwell",
        "figureRole": "Historical Actor",
        "thematicStrand": "KT3: The Reformation and its Impact (1529–40)",
        "vocabulary": [
          "Lincolnshire Rising",
          "Pilgrimage of Grace",
          "Robert Aske",
          "Five Wounds of Christ",
          "Gressums (Entry fines)",
          "Pontefract Articles",
          "Doncaster Truce"
        ]
      }
    ]
  },
  "richard_and_john": {
    "unitId": "richard_and_john",
    "yearGroup": "GCSE (9–1)",
    "keyStage": "GCSE",
    "title": "Edexcel Paper 2 (Option B2): The reigns of King Richard I and King John, 1189–1216",
    "subtitle": "Feudal Society, Governance, Towns, Antisemitism, Third Crusade, Ransom, Loss of Normandy, Interdict, Bouvines, Magna Carta & First Barons’ War (1HI0/B2)",
    "overarchingEnquiry": "How did Richard I’s crusading absence and King John’s fiscal pressures, French defeats, and quarrel with Pope Innocent III reshape royal power between 1189 and 1216?",
    "textbookPdf": "/pdfs/richard_and_john_textbook.pdf",
    "workbookPdf": "/pdfs/richard_and_john_pupil_workbook.pdf",
    "enquiries": [
      {
        "num": 1,
        "title": "KT 1.1: The Feudal System & Role of the Church, 1189–1216",
        "enquiryQuestion": "How did the feudal hierarchy and the medieval Church hold England together between 1189 and 1216?",
        "disciplinaryFocus": "Paper 2 Option B2 (Q4a 4m Two Features, Q4b 12m Explain Why, Q4c 16m Essay)",
        "sources": "Source A: Silver Short Cross Penny Minted Under King Richard I (1189–99); Source B: Chronicler Jocelin of Brakelond on Peasant Labour Duties at Bury St Edmunds (c1198); Source C: Stone Steps Leading to Wells Cathedral Chapter House (Late Medieval Church Architecture)",
        "keyFigure": "Richard I & King John",
        "figureRole": "Historical Actor",
        "thematicStrand": "KT1: Life and Government in England (1189–1216)",
        "vocabulary": [
          "Feudal hierarchy",
          "Homage",
          "Tenants-in-chief",
          "Knight service",
          "Labour service",
          "Villein",
          "Forfeiture"
        ]
      },
      {
        "num": 2,
        "title": "KT 1.2: Kingship, Richard I & King John’s Succession, 1189–1203",
        "enquiryQuestion": "Why did Richard I command fierce loyalty despite his flaws, while King John’s disputed succession stained his rule?",
        "disciplinaryFocus": "Paper 2 Option B2 (Q4a 4m Two Features, Q4b 12m Explain Why, Q4c 16m Essay)",
        "sources": "Source A: Medieval Drawing of Crowned King Richard I with Drawn Sword & Shield; Source B: Roger of Howden on Richard I’s Second Crown-Wearing at Winchester (April 1194); Source C: Annals of Margam Abbey on the Disappearance of Prince Arthur (c1203–04)",
        "keyFigure": "Richard I & King John",
        "figureRole": "Historical Actor",
        "thematicStrand": "KT1: Life and Government in England (1189–1216)",
        "vocabulary": [
          "Anointing",
          "Coronation oath",
          "Primogeniture",
          "Aquitaine",
          "Prince Arthur",
          "Chivalry",
          "Mercenaries"
        ]
      },
      {
        "num": 3,
        "title": "KT 1.3: Royal Government, Sheriffs & Crown Finances, 1189–1216",
        "enquiryQuestion": "How did Richard’s absence and John’s presence shape royal government and Crown revenues?",
        "disciplinaryFocus": "Paper 2 Option B2 (Q4a 4m Two Features, Q4b 12m Explain Why, Q4c 16m Essay)",
        "sources": "Source A: Richard fitz Nigel’s Dialogue of the Exchequer on Counting Royal Money (c1179, In Use 1189–1216); Source B: Authentic Brown Wax Great Seal of King John Attached to Royal Parchment (1215); Source C: Contemporary Pipe Roll Audit Showing John’s Soaring Feudal Relief Demands (1200–1211)",
        "keyFigure": "Hubert Walter",
        "figureRole": "Historical Actor",
        "thematicStrand": "KT1: Life and Government in England (1189–1216)",
        "vocabulary": [
          "Chief Justiciar",
          "Hubert Walter",
          "Royal demesne",
          "Exchequer",
          "Sheriff",
          "Tally stick",
          "Feudal incidents"
        ]
      },
      {
        "num": 4,
        "title": "KT 1.4: Countryside, Towns & Jews in Medieval England, 1189–1216",
        "enquiryQuestion": "How did rural life contrast with towns, and why did Jews face pogroms and royal exploitation?",
        "disciplinaryFocus": "Paper 2 Option B2 (Q4a 4m Two Features, Q4b 12m Explain Why, Q4c 16m Essay)",
        "sources": "Source A: Chronicler Richard of Devizes on the London Coronation Riot (September 1189); Source B: Medieval Timber-Framed Merchants’ Street — The Shambles, York; Source C: Twelfth-Century Stone House Traditionally Known as “Aaron the Jew’s House”, Lincoln",
        "keyFigure": "Licoricia & Aaron of Lincoln",
        "figureRole": "Historical Actor",
        "thematicStrand": "KT1: Life and Government in England (1189–1216)",
        "vocabulary": [
          "Open-field system",
          "Fallow",
          "Charter",
          "Guild",
          "Usury",
          "Antisemitism",
          "Pogrom"
        ]
      },
      {
        "num": 5,
        "title": "KT 2.1: The Concept of Crusade & England’s Crusading Army, 1187–90",
        "enquiryQuestion": "What did crusading mean to medieval England, and who marched inside Richard I’s crusading army?",
        "disciplinaryFocus": "Paper 2 Option B2 (Q4a 4m Two Features, Q4b 12m Explain Why, Q4c 16m Essay)",
        "sources": "Source A: Pope Gregory VIII’s Crusade Bull Audita Tremendi (October 1187); Source B: Temple Church Purbeck Marble Knight Effigies in London (Built late 12th Century); Source C: Gerald of Wales Describing Archbishop Baldwin’s Preaching Tour (1188)",
        "keyFigure": "Richard I",
        "figureRole": "Historical Actor",
        "thematicStrand": "KT2: Involvements Overseas (1189–1204)",
        "vocabulary": [
          "Pilgrimage",
          "Indulgence",
          "Outremer",
          "Saladin Tithe",
          "Baldwin of Canterbury",
          "Knights Templar",
          "Knights Hospitaller"
        ]
      },
      {
        "num": 6,
        "title": "KT 2.2: Richard I, Saladin & the Third Crusade, 1189–92",
        "enquiryQuestion": "Why did Richard I win at Acre and Arsuf, yet fail to recapture Jerusalem?",
        "disciplinaryFocus": "Paper 2 Option B2 (Q4a 4m Two Features, Q4b 12m Explain Why, Q4c 16m Essay)",
        "sources": "Source A: Medieval Fortifications of Jerusalem Surrounding the Tower of David Citadel; Source B: Medieval European Manuscript Illumination of Sultan Saladin (Early 13th Century); Source C: Arab Historian Baha ad-Din ibn Shaddad on Richard’s Troops at Arsuf (7 September 1191)",
        "keyFigure": "Richard I & Saladin",
        "figureRole": "Historical Actor",
        "thematicStrand": "KT2: Involvements Overseas (1189–1204)",
        "vocabulary": [
          "Saladin",
          "Horns of Hattin",
          "Berengaria of Navarre",
          "Leopold of Austria",
          "Siege of Acre",
          "Battle of Arsuf",
          "Felt armour"
        ]
      },
      {
        "num": 7,
        "title": "KT 2.3: Richard’s Capture, 150,000-Mark Ransom & Aftermath, 1192–94",
        "enquiryQuestion": "Why was Richard I captured returning from Outremer, and how heavy was the ransom’s burden on England?",
        "disciplinaryFocus": "Paper 2 Option B2 (Q4a 4m Two Features, Q4b 12m Explain Why, Q4c 16m Essay)",
        "sources": "Source A: Tomb Effigy of Returning Hero King Richard I at Fontevraud Abbey (c1199); Source B: Eleanor of Aquitaine’s Furious Letter to Pope Celestine III (Spring 1193); Source C: Chronicler Roger of Howden on Collecting the 1193 Ransom Burden",
        "keyFigure": "Eleanor of Aquitaine",
        "figureRole": "Historical Actor",
        "thematicStrand": "KT2: Involvements Overseas (1189–1204)",
        "vocabulary": [
          "Aquileia",
          "Erdberg",
          "Dürnstein",
          "Henry VI",
          "Trifels",
          "Ransom",
          "Mark"
        ]
      },
      {
        "num": 8,
        "title": "KT 2.4: Richard, John, Chateau Gaillard & the Loss of Normandy, 1194–1204",
        "enquiryQuestion": "Why did Richard build Chateau Gaillard to save Normandy, and why did John lose both in 1204?",
        "disciplinaryFocus": "Paper 2 Option B2 (Q4a 4m Two Features, Q4b 12m Explain Why, Q4c 16m Essay)",
        "sources": "Source A: French Poet William the Breton Describing the Fall of Chateau Gaillard (March 1204); Source B: Limestone Curtain Walls of Caen Castle in Normandy (Surrendered 1204); Source C: Chronicler Gervase of Canterbury on Why John Lost Baronial Loyalty (1203–04)",
        "keyFigure": "Philip II Augustus & King John",
        "figureRole": "Historical Actor",
        "thematicStrand": "KT2: Involvements Overseas (1189–1204)",
        "vocabulary": [
          "Treaty of Le Goulet",
          "Isabella of Angoulême",
          "Chateau Gaillard",
          "Concentric castle",
          "Machicolation",
          "Roger de Lacy",
          "River blockade"
        ]
      },
      {
        "num": 9,
        "title": "KT 3.1: King John, Pope Innocent III & the Interdict, 1205–13",
        "enquiryQuestion": "Why did King John quarrel with the Papacy, and how did the Interdict affect everyday life?",
        "disciplinaryFocus": "Paper 2 Option B2 (Q4a 4m Two Features, Q4b 12m Explain Why, Q4c 16m Essay)",
        "sources": "Source A: Chronicler Roger of Wendover on the Impact of the 1208 Interdict (c1230s); Source B: Contemporary Account of John’s Seizure of Church Wealth (1208); Source C: Lincoln Cathedral Cloisters & Chapter House, Seat of Stephen Langton’s Church Allies (13th Century)",
        "keyFigure": "Pope Innocent III & Stephen Langton",
        "figureRole": "Historical Actor",
        "thematicStrand": "KT3: King John’s Downfall (1205–16)",
        "vocabulary": [
          "Papacy",
          "Pope Innocent III",
          "Stephen Langton",
          "Interdict",
          "Excommunication",
          "Pandulf",
          "Papal fief"
        ]
      },
      {
        "num": 10,
        "title": "KT 3.2: Worsening Relations, Financial Impositions & Rebellion, 1204–15",
        "enquiryQuestion": "Why did relations between King John and his barons collapse so catastrophically between 1204 and May 1215?",
        "disciplinaryFocus": "Paper 2 Option B2 (Q4a 4m Two Features, Q4b 12m Explain Why, Q4c 16m Essay)",
        "sources": "Source A: Fine Roll Record of King John’s Feudal Reliefs & Debts (1210–14); Source B: St Albans Chronicle on the Fate of Maud de Braose (1210); Source C: The Barnwell Chronicler on Northern Barons After the 1214 Failure",
        "keyFigure": "Maud de Braose & Robert FitzWalter",
        "figureRole": "Historical Actor",
        "thematicStrand": "KT3: King John’s Downfall (1205–16)",
        "vocabulary": [
          "Scutage",
          "Feudal relief",
          "Arbitrary power",
          "Poitevin favourites",
          "William de Braose",
          "Plot of 1212",
          "Robert FitzWalter"
        ]
      },
      {
        "num": 11,
        "title": "KT 3.3: Magna Carta, Runnymede & the First Barons’ War, 1215–16",
        "enquiryQuestion": "Why did Magna Carta fail at Runnymede, and how did the First Barons’ War erupt?",
        "disciplinaryFocus": "Paper 2 Option B2 (Q4a 4m Two Features, Q4b 12m Explain Why, Q4c 16m Essay)",
        "sources": "Source A: Key Clauses Translated from the 1215 Magna Carta (June 1215); Source B: Double-Sided Royal Great Seal of King John (Used 1199–1216); Source C: Dover Castle Curtain Walls & Gateways Held Against Prince Louis (1216)",
        "keyFigure": "King John & Stephen Langton",
        "figureRole": "Historical Actor",
        "thematicStrand": "KT3: King John’s Downfall (1205–16)",
        "vocabulary": [
          "Northampton",
          "March on London",
          "Runnymede",
          "Magna Carta",
          "Clause 39",
          "Clause 61",
          "First Baron’s War"
        ]
      },
      {
        "num": 12,
        "title": "KT 3.4: John’s Death, the 1216 Succession & William Marshal as Protector",
        "enquiryQuestion": "How did John’s death change 1216, and how did William Marshal save Henry III?",
        "disciplinaryFocus": "Paper 2 Option B2 (Q4a 4m Two Features, Q4b 12m Explain Why, Q4c 16m Essay)",
        "sources": "Source A: Chronicler Roger of Wendover on John’s Wash Crossing & Death (October 1216); Source B: Matthew Paris Illumination of Baronial Siege Combat at Lincoln Castle (c1250); Source C: William Marshal’s Bristol Reissue of Magna Carta (12 November 1216)",
        "keyFigure": "William Marshal & Nicola de la Haye",
        "figureRole": "Historical Actor",
        "thematicStrand": "KT3: King John’s Downfall (1205–16)",
        "vocabulary": [
          "The Wash",
          "Dysentery",
          "Newark Castle",
          "Succession",
          "Henry III",
          "Gloucester Abbey",
          "William Marshal"
        ]
      }
    ]
  },
  "anglo_saxon_norman": {
    "unitId": "anglo_saxon_norman",
    "yearGroup": "GCSE (9–1)",
    "keyStage": "GCSE",
    "title": "Edexcel Paper 2 (Option B1): Anglo-Saxon and Norman England, c1060–88",
    "subtitle": "Anglo-Saxon Governance, 1066 Conquest, Rebellions, Feudalism, Church Reform & Domesday (1HI0/B1)",
    "overarchingEnquiry": "How did the Norman Conquest destroy Anglo-Saxon elite power and reshape England between c1060 and 1088?",
    "textbookPdf": "/pdfs/anglo_saxon_norman_textbook.pdf",
    "workbookPdf": "/pdfs/anglo_saxon_norman_pupil_workbook.pdf",
    "enquiries": [
      {
        "num": 1,
        "title": "KT 1.1: Anglo-Saxon Society, Economy & the Earldoms, c1060",
        "enquiryQuestion": "How was Anglo-Saxon England governed, structured, and enriched around c1060?",
        "disciplinaryFocus": "Paper 2 Option B1 (Q4a 4m Two Features, Q4b 12m Explain Why, Q4c 16m Essay)",
        "sources": "Source A: Silver Penny of King Edward the Confessor (c1050–53); Source B: Secular Law Code of King Cnut Upheld Under Edward (c1020–60); Source C: Opening Folio of the Anglo-Saxon Chronicle (Peterborough E-Text)",
        "keyFigure": "William I & Anglo-Saxon / Norman Actors",
        "figureRole": "Historical Actor",
        "thematicStrand": "KT1: Anglo-Saxon England & Conquest (1060–66)",
        "vocabulary": [
          "Witan",
          "Thegns",
          "Ceorls",
          "Shire reeve",
          "Tithings",
          "Hue and cry",
          "Wergild"
        ]
      },
      {
        "num": 2,
        "title": "KT 1.2: The House of Godwin, Tostig’s Exile & the 1066 Succession Crisis",
        "enquiryQuestion": "Why did Godwin dominance and Tostig’s downfall plunge England into crisis by 5 January 1066?",
        "disciplinaryFocus": "Paper 2 Option B1 (Q4a 4m Two Features, Q4b 12m Explain Why, Q4c 16m Essay)",
        "sources": "Source A: Bayeux Tapestry Scene 23 — Harold’s Oath on the Relics (c1070s); Source B: Bayeux Tapestry Scene 26 — Funeral of Edward the Confessor (Jan 1066); Source C: Vita Ædwardi Regis on Edward’s Deathbed Bequest (c1065–67)",
        "keyFigure": "William I & Anglo-Saxon / Norman Actors",
        "figureRole": "Historical Actor",
        "thematicStrand": "KT1: Anglo-Saxon England & Conquest (1060–66)",
        "vocabulary": [
          "House of Godwin",
          "Sub-regulus",
          "Embassy",
          "Relics",
          "Perjury",
          "Exile",
          "Aethling"
        ]
      },
      {
        "num": 3,
        "title": "KT 1.3: Rival Claimants, Gate Fulford & Stamford Bridge, 1066",
        "enquiryQuestion": "How did Harold survive two rival invasions in September 1066 yet leave southern England exposed?",
        "disciplinaryFocus": "Paper 2 Option B1 (Q4a 4m Two Features, Q4b 12m Explain Why, Q4c 16m Essay)",
        "sources": "Source A: Anglo-Saxon Chronicle (C-Text) on Stamford Bridge (25 Sept 1066); Source B: Bayeux Tapestry Scene 35 — Building Duke William’s Fleet (1066); Source C: Evaluating Later Saga Memory — Snorri Sturluson’s Heimskringla (c1230)",
        "keyFigure": "William I & Anglo-Saxon / Norman Actors",
        "figureRole": "Historical Actor",
        "thematicStrand": "KT1: Anglo-Saxon England & Conquest (1060–66)",
        "vocabulary": [
          "Rival claimants",
          "Papal banner",
          "Select fyrd",
          "Housecarls",
          "Gate Fulford",
          "Stamford Bridge",
          "Shield wall"
        ]
      },
      {
        "num": 4,
        "title": "KT 1.4: The Battle of Hastings — Troops, Tactics & the March on London, 1066",
        "enquiryQuestion": "Why did Duke William win the Battle of Hastings on 14 October 1066 and force England’s surrender?",
        "disciplinaryFocus": "Paper 2 Option B1 (Q4a 4m Two Features, Q4b 12m Explain Why, Q4c 16m Essay)",
        "sources": "Source A: Bayeux Tapestry Scene 57 — The Death of King Harold (c1070s); Source B: William of Poitiers on the Feigned Retreats at Hastings (c1071–77); Source C: Anglo-Saxon Chronicle (D-Text) on English Defeat at Hastings",
        "keyFigure": "William I & Anglo-Saxon / Norman Actors",
        "figureRole": "Historical Actor",
        "thematicStrand": "KT1: Anglo-Saxon England & Conquest (1060–66)",
        "vocabulary": [
          "Senlac Hill",
          "Danish battle-axe",
          "Couched lance",
          "Feigned retreat",
          "Combined arms",
          "March on London",
          "Dysentery"
        ]
      },
      {
        "num": 5,
        "title": "KT 2.1: Submission of the Earls, Marcher Earldoms & Castles, 1066–68",
        "enquiryQuestion": "How did William secure initial control through oaths, Marcher earldoms, and castles between 1066 and 1068?",
        "disciplinaryFocus": "Paper 2 Option B1 (Q4a 4m Two Features, Q4b 12m Explain Why, Q4c 16m Essay)",
        "sources": "Source A: Orderic Vitalis on Why England Lacked Castles (c1120s); Source B: Norman Curtain Walls and Keep Ruins at Ludlow on the Welsh March; Source C: Anglo-Saxon Chronicle (D-Text) on Berkhamsted & Oppressive Regents (1066–67)",
        "keyFigure": "William I & Anglo-Saxon / Norman Actors",
        "figureRole": "Historical Actor",
        "thematicStrand": "KT2: William in Power (1066–87)",
        "vocabulary": [
          "Berkhamsted",
          "Forfeiture",
          "Marcher earldoms",
          "Motte",
          "Bailey",
          "Palisade",
          "Castellan"
        ]
      },
      {
        "num": 6,
        "title": "KT 2.2: Anglo-Saxon Resistance — Exeter, Edwin & Morcar, York & Ely, 1068–71",
        "enquiryQuestion": "Why did fierce Anglo-Saxon rebellions erupt across 1068–71 yet fail to overthrow King William?",
        "disciplinaryFocus": "Paper 2 Option B1 (Q4a 4m Two Features, Q4b 12m Explain Why, Q4c 16m Essay)",
        "sources": "Source A: Orderic Vitalis on Exeter’s Defiance & Countess Gytha (1068); Source B: Simeon of Durham on the Slaughter of Earl Robert Cumin (Jan 1069); Source C: Norman West Tower of Ely Rising Above Fenland Meadows",
        "keyFigure": "William I & Anglo-Saxon / Norman Actors",
        "figureRole": "Historical Actor",
        "thematicStrand": "KT2: William in Power (1066–87)",
        "vocabulary": [
          "Rougemont Castle",
          "Robert Cumin",
          "Sweyn Estrithson",
          "Hereward the Wake",
          "Isle of Ely",
          "Guerrilla warfare",
          "Abbot Turold"
        ]
      },
      {
        "num": 7,
        "title": "KT 2.3: The Harrying of the North (1069–70) & Changes in Landownership",
        "enquiryQuestion": "How did the Harrying of the North and the revolution in landownership secure William’s power by 1087?",
        "disciplinaryFocus": "Paper 2 Option B1 (Q4a 4m Two Features, Q4b 12m Explain Why, Q4c 16m Essay)",
        "sources": "Source A: Orderic Vitalis Condemning the Harrying of the North (c1120s); Source B: Abbot Aethelwig & Starving Northern Refugees at Evesham (1070); Source C: Yorkshire Domesday Entry for Preston in Amounderness (1086)",
        "keyFigure": "William I & Anglo-Saxon / Norman Actors",
        "figureRole": "Historical Actor",
        "thematicStrand": "KT2: William in Power (1066–87)",
        "vocabulary": [
          "Harrying of the North",
          "Wasta",
          "Tenants-in-chief",
          "Bookland",
          "Castlery",
          "Feudal relief",
          "Crown-wearings"
        ]
      },
      {
        "num": 8,
        "title": "KT 2.4: The Revolt of the Earls (1075), Waltheof’s Execution & Royal Power",
        "enquiryQuestion": "Why did two Norman earls and one Saxon earl rebel in 1075, and what did their defeat prove?",
        "disciplinaryFocus": "Paper 2 Option B1 (Q4a 4m Two Features, Q4b 12m Explain Why, Q4c 16m Essay)",
        "sources": "Source A: Anglo-Saxon Chronicle (E-Text) on the Exning Wedding Plot (1075); Source B: Archbishop Lanfranc’s Letter to King William During the Siege of Norwich (1075); Source C: Archbishop Lanfranc’s Warning Letter to Earl Roger de Breteuil (1075)",
        "keyFigure": "William I & Anglo-Saxon / Norman Actors",
        "figureRole": "Historical Actor",
        "thematicStrand": "KT2: William in Power (1066–87)",
        "vocabulary": [
          "Revolt of the Earls",
          "Ralph de Gael",
          "Roger de Breteuil",
          "Earl Waltheof",
          "Excommunication",
          "Bishop Wulfstan",
          "Prince Cnut"
        ]
      },
      {
        "num": 9,
        "title": "KT 3.1: The Feudal System, Tenants-in-Chief & Norman Government",
        "enquiryQuestion": "How deeply did feudalism and centralisation transform English landholding and government?",
        "disciplinaryFocus": "Paper 2 Option B1 (Q4a 4m Two Features, Q4b 12m Explain Why, Q4c 16m Essay)",
        "sources": "Source A: Royal Writ of William I Summoning Abbot Aethelwig’s Knights (c1072); Source B: Dialogus de Scaccario / Leges Henrici on the Murdrum Fine; Source C: Silver PAXS Penny of William I Struck by Lincoln Moneyer Wihtric (c1083–86)",
        "keyFigure": "William I & Anglo-Saxon / Norman Actors",
        "figureRole": "Historical Actor",
        "thematicStrand": "KT3: Norman England (1066–88)",
        "vocabulary": [
          "Feudal hierarchy",
          "Homage",
          "Knight service",
          "Labour service",
          "Subinfeudation",
          "Royal demesne",
          "Murdrum fine"
        ]
      },
      {
        "num": 10,
        "title": "KT 3.2: Lanfranc’s Reforms of the Church & Norman Aristocratic Culture",
        "enquiryQuestion": "How did Lanfranc Normanise the English Church while aristocratic culture reshaped elite life?",
        "disciplinaryFocus": "Paper 2 Option B1 (Q4a 4m Two Features, Q4b 12m Explain Why, Q4c 16m Essay)",
        "sources": "Source A: Bayeux Tapestry Scene 31 — Deposed Pluralist Archbishop Stigand; Source B: Romanesque West Front of St Mary’s Norman Priory Church, Portchester; Source C: William I’s Royal Ordinance Creating Separate Church Courts (c1072–76)",
        "keyFigure": "William I & Anglo-Saxon / Norman Actors",
        "figureRole": "Historical Actor",
        "thematicStrand": "KT3: Norman England (1066–88)",
        "vocabulary": [
          "Pluralism",
          "Simony",
          "Celibacy",
          "Synods",
          "Romanesque",
          "Chivalry",
          "Peter’s Pence"
        ]
      },
      {
        "num": 11,
        "title": "KT 3.3: The Forest Laws, the Sheriff & Domesday Book, 1086",
        "enquiryQuestion": "Why did William enforce harsh Forest laws and compile Domesday Book in 1086?",
        "disciplinaryFocus": "Paper 2 Option B1 (Q4a 4m Two Features, Q4b 12m Explain Why, Q4c 16m Essay)",
        "sources": "Source A: Anglo-Saxon Chronicle Poem on William’s Forest Laws (1087); Source B: Anglo-Saxon Chronicle on the Gloucester Survey (Christmas 1085); Source C: Bound Parchment Volumes of Great and Little Domesday Book",
        "keyFigure": "William I & Anglo-Saxon / Norman Actors",
        "figureRole": "Historical Actor",
        "thematicStrand": "KT3: Norman England (1066–88)",
        "vocabulary": [
          "Royal Forest",
          "Venison and vert",
          "New Forest",
          "Domesday Book",
          "Seven circuits",
          "Clamores",
          "Little Domesday"
        ]
      },
      {
        "num": 12,
        "title": "KT 3.4: William I’s Personality, Robert Curthose & the 1087–88 Succession",
        "enquiryQuestion": "Why did William I quarrel with Robert Curthose, and how did William Rufus defeat Odo’s 1088 rebellion?",
        "disciplinaryFocus": "Paper 2 Option B1 (Q4a 4m Two Features, Q4b 12m Explain Why, Q4c 16m Essay)",
        "sources": "Source A: Anglo-Saxon Chronicle (E-Text) Obituary of King William I (1087); Source B: Silver Penny of King William II (‘William Rufus’, c1089); Source C: Orderic Vitalis on the Quarrel Between William and Robert Curthose (c1120s)",
        "keyFigure": "William I & Anglo-Saxon / Norman Actors",
        "figureRole": "Historical Actor",
        "thematicStrand": "KT3: Norman England (1066–88)",
        "vocabulary": [
          "Robert Curthose",
          "Gerberoy",
          "William Rufus",
          "Mantes",
          "Patrimony",
          "Nithing",
          "Rochester Castle"
        ]
      }
    ]
  },
  "spain_new_world": {
    "unitId": "spain_new_world",
    "yearGroup": "GCSE (9–1)",
    "keyStage": "GCSE",
    "title": "Edexcel Paper 2 (Option P1): Spain and the ‘New World’, c1490–c1555",
    "subtitle": "Exploration, Conquest of the Aztecs & Incas, Colonial Law, Potosí Silver & Imperial Spain (1HI0/P1)",
    "overarchingEnquiry": "How and why did Spain build an American empire between c1490 and c1555, how did Indigenous nations respond, and how did Atlantic treasure reshape Spain?",
    "textbookPdf": "/pdfs/spain_new_world_textbook.pdf",
    "workbookPdf": "/pdfs/spain_new_world_pupil_workbook.pdf",
    "deliveryRoutes": {
      "routeA": {
        "label": "Route A: Chronological Specification Spine (KT1 → KT2 → KT3)",
        "sequence": [
          1,
          2,
          3,
          4,
          5,
          6,
          7,
          8,
          9,
          10,
          11,
          12,
          13,
          14
        ],
        "rationale": "Recommended default for Paper 2 Q2 8-mark Analytical Narrative coherence across c1490–1512, 1511–28, and 1528–55."
      },
      "routeB": {
        "label": "Route B: 4-Strand Thematic Delivery Sequence",
        "strands": [
          {
            "strand": "Strand 1: Exploration, Voyages & Atlantic Geopolitics",
            "lessons": [
              1,
              2,
              5,
              6
            ]
          },
          {
            "strand": "Strand 2: Indigenous Peoples, Conquest & Resistance",
            "lessons": [
              3,
              7,
              8,
              10,
              11
            ]
          },
          {
            "strand": "Strand 3: Colonial Law, Missionaries & Imperial Governance",
            "lessons": [
              4,
              9,
              12
            ]
          },
          {
            "strand": "Strand 4: Silver, Trade, Slavery & Economic Impact on Spain",
            "lessons": [
              13,
              14
            ]
          }
        ],
        "rationale": "Ideal for departments tracing thematic causation across voyages, Indigenous resistance, colonial law, and economic impact before locking KT date-fences."
      }
    },
    "enquiries": [
      {
        "num": 1,
        "title": "KT 1.1: Spain c1490, Queen Isabella & Sponsorship of Columbus",
        "enquiryQuestion": "Why did Queen Isabella agree to sponsor Columbus in 1492 after other rulers refused?",
        "disciplinaryFocus": "Paper 2 Option P1 (Q1 2×4m Consequence, Q2 8m Narrative, Q3 2×8m Importance)",
        "sources": "The Capitulations of Santa Fe (17 April 1492); Columbus’s Letter to the Monarchs (Prologue to Journal, 1492); Spanish Royal Order to the Town of Palos (30 April 1492)",
        "keyFigure": "Queen Isabella I & Christopher Columbus",
        "figureRole": "Monarch of Castile & Genoese Navigator",
        "thematicStrand": "Exploration, Voyages & Atlantic Geopolitics",
        "vocabulary": [
          "Reconquista",
          "Crusading spirit",
          "Granada",
          "Queen Isabella",
          "Capitulations of Santa Fe",
          "Caravel"
        ]
      },
      {
        "num": 2,
        "title": "KT 1.2: Columbus’s First Voyage (1492) & La Navidad",
        "enquiryQuestion": "How did Columbus survive the 1492 crossing and found Spain’s first outpost in the Caribbean?",
        "disciplinaryFocus": "Paper 2 Option P1 (Q1 2×4m Consequence, Q2 8m Narrative, Q3 2×8m Importance)",
        "sources": "Columbus’s Journal on the False Logbook (9 September 1492); Columbus’s Journal on Landing in the Bahamas (12 October 1492); Chief Guacanagarí’s Help at the Wreck of the Santa María (25 December 1492)",
        "keyFigure": "Christopher Columbus & Chief Guacanagarí",
        "figureRole": "Navigator & Taino Cacique",
        "thematicStrand": "Exploration, Voyages & Atlantic Geopolitics",
        "vocabulary": [
          "Trade winds",
          "Mutiny",
          "Bahamas",
          "Hispaniola",
          "La Navidad",
          "Guacanagarí"
        ]
      },
      {
        "num": 3,
        "title": "KT 1.3: Tainos, Caribs, Gold & the Treaty of Tordesillas (1494)",
        "enquiryQuestion": "How did Spanish contact affect Caribbean peoples and divide the globe with Portugal?",
        "disciplinaryFocus": "Paper 2 Option P1 (Q1 2×4m Consequence, Q2 8m Narrative, Q3 2×8m Importance)",
        "sources": "Treaty of Tordesillas Clause (7 June 1494); Dr Diego Álvarez Chanca on the Caribs (1494); Friar Ramón Pané on Taino Beliefs (c1498)",
        "keyFigure": "Caonabó & Pope Alexander VI",
        "figureRole": "Taino Leader & Papal Arbiter",
        "thematicStrand": "Indigenous Peoples, Conquest & Resistance",
        "vocabulary": [
          "Tainos",
          "Caribs",
          "Caonabó",
          "Hawk’s bell",
          "Treaty of Tordesillas",
          "League"
        ]
      },
      {
        "num": 4,
        "title": "KT 1.4: Santo Domingo (1496), Smallpox & Caribbean Imperial Policy",
        "enquiryQuestion": "How did Spain take direct control of the Caribbean from Columbus by 1512?",
        "disciplinaryFocus": "Paper 2 Option P1 (Q1 2×4m Consequence, Q2 8m Narrative, Q3 2×8m Importance)",
        "sources": "Columbus’s Letter From Chains to Juana de la Torre (1500); Antonio de Montesinos’s Advent Sermon (December 1511); Royal Charter of the House of Trade in Seville (1503)",
        "keyFigure": "Antonio de Montesinos & Bartolomé de las Casas",
        "figureRole": "Dominican Friar & Advocate",
        "thematicStrand": "Colonial Law, Missionaries & Imperial Governance",
        "vocabulary": [
          "Santo Domingo",
          "Smallpox",
          "Monopoly on trade",
          "Catholic missionaries",
          "Antonio de Montesinos",
          "Laws of Burgos"
        ]
      },
      {
        "num": 5,
        "title": "KT 2.1: Conquest of Cuba (1511–14) & Balboa’s Pacific Claim (1513)",
        "enquiryQuestion": "How did conquering Cuba and claiming the Pacific launch Spain’s mainland empire?",
        "disciplinaryFocus": "Paper 2 Option P1 (Q1 2×4m Consequence, Q2 8m Narrative, Q3 2×8m Importance)",
        "sources": "Bartolomé de las Casas Recording Hatuey’s Last Words (1512); Las Casas on the Caonao Massacre (1513); Letter from Diego Velázquez to King Ferdinand (1514)",
        "keyFigure": "Hatuey, Diego Velázquez & Vasco Núñez de Balboa",
        "figureRole": "Taino Leader & Spanish Conquistadors",
        "thematicStrand": "Exploration, Voyages & Atlantic Geopolitics",
        "vocabulary": [
          "Diego Velázquez",
          "Hatuey",
          "Caonao",
          "Baracoa",
          "Vasco Núñez de Balboa",
          "Pedrarias Dávila"
        ]
      },
      {
        "num": 6,
        "title": "KT 2.2: Magellan’s Voyage & the Claim to the Philippines (1519–22)",
        "enquiryQuestion": "Why did Magellan’s voyage transform global geography despite costing 252 lives?",
        "disciplinaryFocus": "Paper 2 Option P1 (Q1 2×4m Consequence, Q2 8m Narrative, Q3 2×8m Importance)",
        "sources": "Royal Contract Between King Charles I and Magellan (1518); Antonio Pigafetta’s Diary of the Pacific Crossing (1521); Chief Lapulapu’s Defiance at Mactan (April 1521)",
        "keyFigure": "Ferdinand Magellan & Chief Lapulapu",
        "figureRole": "Navigator & Ruler of Mactan",
        "thematicStrand": "Exploration, Voyages & Atlantic Geopolitics",
        "vocabulary": [
          "Ferdinand Magellan",
          "Strait of Magellan",
          "Scurvy",
          "Philippines",
          "Chief Lapulapu",
          "Circumnavigation"
        ]
      },
      {
        "num": 7,
        "title": "KT 2.3: Cortés’s Expedition to Mexico (1519) & Tlaxcalans",
        "enquiryQuestion": "How did Cortés march 500 Spaniards into the heart of the mighty Aztec Empire?",
        "disciplinaryFocus": "Paper 2 Option P1 (Q1 2×4m Consequence, Q2 8m Narrative, Q3 2×8m Importance)",
        "sources": "Bernal Díaz del Castillo’s First Sight of Tenochtitlan (1519); Florentine Codex: Aztec View of Malintzin (c1555–77); Tlaxcalan Chronicle: The Lienzo de Tlaxcala (c1552)",
        "keyFigure": "Malintzin, Montezuma II & Hernán Cortés",
        "figureRole": "Nahua Interpreter, Mexica Emperor & Conquistador",
        "thematicStrand": "Indigenous Peoples, Conquest & Resistance",
        "vocabulary": [
          "Hernán Cortés",
          "Montezuma",
          "Aztecs",
          "Tlaxcalans",
          "Malintzin",
          "Tenochtitlan"
        ]
      },
      {
        "num": 8,
        "title": "KT 2.4: The Fall of Tenochtitlan (1521) & Aztec Surrender",
        "enquiryQuestion": "How did the Aztecs nearly defeat Cortés in 1520, yet surrender Tenochtitlan in 1521?",
        "disciplinaryFocus": "Paper 2 Option P1 (Q1 2×4m Consequence, Q2 8m Narrative, Q3 2×8m Importance)",
        "sources": "Anales de Tlatelolco: Aztec Lament (1528); Florentine Codex on Smallpox in Tenochtitlan (1520); Bernal Díaz on La Noche Triste (30 June 1520)",
        "keyFigure": "Cuitláhuac, Cuauhtémoc & Hernán Cortés",
        "figureRole": "Aztec Rulers & Conquistador",
        "thematicStrand": "Indigenous Peoples, Conquest & Resistance",
        "vocabulary": [
          "Pedro de Alvarado",
          "La Noche Triste",
          "Cuitláhuac",
          "Brigantines",
          "Cuauhtémoc",
          "Aqueduct"
        ]
      },
      {
        "num": 9,
        "title": "KT 2.5: New Spain (1523–28), Aztec Aftermath & Base at Panama",
        "enquiryQuestion": "How did Cortés rebuild Mexico into New Spain, and why did Panama become vital?",
        "disciplinaryFocus": "Paper 2 Option P1 (Q1 2×4m Consequence, Q2 8m Narrative, Q3 2×8m Importance)",
        "sources": "Indigenous Nahua Petition in Codex Osuna (1565); Franciscan Friar Toribio Motolinía on Tenochtitlan’s Ruins (1541); Cortés’s Ordinance for New Spain Settlers (1524)",
        "keyFigure": "Hernán Cortés & Indigenous Nahua Leaders",
        "figureRole": "Governor of New Spain & Nahua Petitioners",
        "thematicStrand": "Colonial Law, Missionaries & Imperial Governance",
        "vocabulary": [
          "New Spain",
          "Governor and Captain-General",
          "Mexico City",
          "Panama",
          "Nombre de Dios",
          "Encomienda"
        ]
      },
      {
        "num": 10,
        "title": "KT 3.1: Contact with the Incas (1528), Civil War & Pizarro (1530)",
        "enquiryQuestion": "Why was the mighty Inca Empire vulnerable when Pizarro sailed south from Panama in 1530?",
        "disciplinaryFocus": "Paper 2 Option P1 (Q1 2×4m Consequence, Q2 8m Narrative, Q3 2×8m Importance)",
        "sources": "Guaman Poma de Ayala on Inca Justice and Order (c1615); Ruiz & Pizarro’s Discovery of the Inca Raft at Sea (1526–28); Pedro Cieza de León on the Death of Huayna Capac (1553)",
        "keyFigure": "Huayna Capac, Atahuallpa & Huascar",
        "figureRole": "Inca Rulers & Civil War Rivals",
        "thematicStrand": "Indigenous Peoples, Conquest & Resistance",
        "vocabulary": [
          "Incas",
          "Quipu",
          "Francisco Pizarro",
          "Huayna Capac",
          "Atahuallpa",
          "Huascar"
        ]
      },
      {
        "num": 11,
        "title": "KT 3.2: Cajamarca, Inca Revolt & Siege of Cuzco (1532–37)",
        "enquiryQuestion": "How did 168 Spaniards capture Atahuallpa yet nearly lose Peru during the siege of Cuzco?",
        "disciplinaryFocus": "Paper 2 Option P1 (Q1 2×4m Consequence, Q2 8m Narrative, Q3 2×8m Importance)",
        "sources": "Titu Cusi Yupanqui (Son of Manco Inca) on Spanish Greed (1570); Francisco de Jerez on the Ambush at Cajamarca (1534); Pedro Pizarro on Melting Atahuallpa’s Ransom (1571)",
        "keyFigure": "Atahuallpa, Manco Inca & Francisco Pizarro",
        "figureRole": "Sapa Incas & Spanish Conquistador",
        "thematicStrand": "Indigenous Peoples, Conquest & Resistance",
        "vocabulary": [
          "Battle of Cajamarca",
          "Ransom Room",
          "Manco Inca",
          "Siege of Cuzco",
          "Sacsayhuamán",
          "Lima"
        ]
      },
      {
        "num": 12,
        "title": "KT 3.3: Viceroys, Encomiendas, Las Casas & the New Laws (1542)",
        "enquiryQuestion": "Why did Spain’s battle between profit and justice explode over the New Laws of 1542?",
        "disciplinaryFocus": "Paper 2 Option P1 (Q1 2×4m Consequence, Q2 8m Narrative, Q3 2×8m Importance)",
        "sources": "Bartolomé de las Casas Before the Royal Court (1542); Extract from the New Laws of November 1542; Petition from Spanish Settlers in Mexico City (1543)",
        "keyFigure": "Bartolomé de las Casas & Antonio de Mendoza",
        "figureRole": "Dominican Reformer & First Viceroy of New Spain",
        "thematicStrand": "Colonial Law, Missionaries & Imperial Governance",
        "vocabulary": [
          "Viceroy",
          "Antonio de Mendoza",
          "Audiencia",
          "New Laws",
          "Gonzalo Pizarro",
          "Pedro de la Gasca"
        ]
      },
      {
        "num": 13,
        "title": "KT 3.4: Silver at Potosí & Zacatecas (1545–46) & La Paz (1548)",
        "enquiryQuestion": "How did silver mines and the founding of La Paz transform Spain into a global empire?",
        "disciplinaryFocus": "Paper 2 Option P1 (Q1 2×4m Consequence, Q2 8m Narrative, Q3 2×8m Importance)",
        "sources": "Pedro Cieza de León Describing Potosí (1553); Felipe Guaman Poma on Miners Inside Potosí (c1615); Founding Act of Our Lady of Peace — La Paz (20 October 1548)",
        "keyFigure": "Felipe Guaman Poma & Diego Huallpa",
        "figureRole": "Andean Chronicler & Prospector of Potosí",
        "thematicStrand": "Silver, Trade, Slavery & Economic Impact on Spain",
        "vocabulary": [
          "Potosí",
          "Cerro Rico",
          "Zacatecas",
          "Quinto real",
          "La Paz",
          "Alonso de Mendoza"
        ]
      },
      {
        "num": 14,
        "title": "KT 3.5: Impact on Spain — Gold, Silver, Slavery & Government",
        "enquiryQuestion": "Did American treasure truly strengthen Spain, or quietly weaken its economy by c1555?",
        "disciplinaryFocus": "Paper 2 Option P1 (Q1 2×4m Consequence, Q2 8m Narrative, Q3 2×8m Importance)",
        "sources": "Spanish Complaints Against Rising Prices (Cortes of Castile, 1548); Martin de Azpilcueta Explaining Inflation (1556); Royal Asiento Licence Record (c1518–40)",
        "keyFigure": "King Charles I / V & Martín de Azpilcueta",
        "figureRole": "Spanish Monarch & Economist",
        "thematicStrand": "Silver, Trade, Slavery & Economic Impact on Spain",
        "vocabulary": [
          "Inflation",
          "Charles V",
          "Asiento",
          "Royal fifth",
          "House of Trade",
          "Council of the Indies"
        ]
      }
    ]
  },
  "british_america": {
      "unitId": "british_america",
      "yearGroup": "GCSE (9–1)",
      "keyStage": "GCSE",
      "title": "Edexcel Paper 2 (Option P2): British America, 1713–83: empire and revolution",
      "subtitle": "Settlement, Piracy, Slavery, Great Awakening, French & Indian War, Revolution & Loyalists (1HI0/P2)",
      "overarchingEnquiry": "How did thirteen thriving British colonies transform into an independent nation and a loyal Canada between 1713 and 1783?",
      "textbookPdf": "/pdfs/british_america_textbook.pdf",
      "workbookPdf": "/pdfs/british_america_pupil_workbook.pdf",
      "deliveryRoutes": {
          "routeA": {
              "label": "Route A: Chronological Specification Spine (KT1 → KT2 → KT3)",
              "sequence": [
                  1,
                  2,
                  3,
                  4,
                  5,
                  6,
                  7,
                  8,
                  9,
                  10,
                  11,
                  12,
                  13,
                  14,
                  15,
                  16
              ],
              "rationale": "Recommended default for post-June 2025 Paper 2 Option P2 coherence across 1713–41, 1742–64, and 1765–83."
          },
          "routeB": {
              "label": "Route B: 4-Strand Thematic Delivery Sequence",
              "strands": [
                  {
                      "strand": "Strand 1: Settlement, Trade & Maritime Order",
                      "lessons": [
                          1,
                          2,
                          5
                      ]
                  },
                  {
                      "strand": "Strand 2: Slavery, Resistance & Aftermath",
                      "lessons": [
                          3,
                          4,
                          16
                      ]
                  },
                  {
                      "strand": "Strand 3: Faith, Reason & Print Culture",
                      "lessons": [
                          6,
                          7
                      ]
                  },
                  {
                      "strand": "Strand 4: Imperial Wars & Revolution",
                      "lessons": [
                          8,
                          9,
                          10,
                          11,
                          12,
                          13,
                          14,
                          15
                      ]
                  }
              ],
              "rationale": "Ideal for departments tracing thematic causation across trade, slavery, ideas, and revolution before locking KT date-fences."
          }
      },
      "enquiries": [
          {
              "num": 1,
              "title": "KT 1.1: Colonial Society, Expansion & Immigration (1713–41)",
              "enquiryQuestion": "How did expansion and immigration transform colonial society between 1713 and 1741?",
              "disciplinaryFocus": "Paper 2 Option P2 (Split Q1a/b 2×4m Consequence, Q2 8m Narrative, Q3 2×8m Importance)",
              "sources": "Letter from a German Immigrant in Pennsylvania (1724); Account of Scots-Irish Arrival on the Frontier (1730); Petition from Cherokee Leaders to South Carolina (1730)",
              "keyFigure": "Alexander Spotswood & Frontier Settlers",
              "figureRole": "Virginia Governor & Migrant Families",
              "vocabulary": [
                  "Thirteen Colonies",
                  "Backcountry",
                  "Scots-Irish",
                  "Indentured servant",
                  "Colonial assembly",
                  "Board of Trade"
              ]
          },
          {
              "num": 2,
              "title": "KT 1.2: Atlantic Trade, Piracy & Governor Spotswood (1713–22)",
              "enquiryQuestion": "How did Britain suppress piracy and secure American trade between 1713 and 1722?",
              "disciplinaryFocus": "Paper 2 Option P2 (Split Q1a/b 2×4m Consequence, Q2 8m Narrative, Q3 2×8m Importance)",
              "sources": "King George I’s Proclamation of Pardon (September 1717); Account of ‘Black Sam’ Bellamy’s Speech (1717); Petition of Virginia Tobacco Planters (1717)",
              "keyFigure": "Edward Teach (‘Blackbeard’) & Gov. Spotswood",
              "figureRole": "Pirate Captain & Virginia Governor",
              "vocabulary": [
                  "Tobacco",
                  "Piracy",
                  "Privateer",
                  "Vice-admiralty court",
                  "Pardon",
                  "Bounty"
              ]
          },
          {
              "num": 3,
              "title": "KT 1.3: Transatlantic Slavery, Plantations & Colonial Society (1713–41)",
              "enquiryQuestion": "How did transatlantic slavery shape the colonial economy and society between 1713 and 1741?",
              "disciplinaryFocus": "Paper 2 Option P2 (Split Q1a/b 2×4m Consequence, Q2 8m Narrative, Q3 2×8m Importance)",
              "sources": "Olaudah Equiano’s Memory of the Middle Passage (published 1789); Runaway Advertisement in the Virginia Gazette (1737); South Carolina Slave Code Provision (1712 / revised 1735)",
              "keyFigure": "Enslaved Africans & James Oglethorpe",
              "figureRole": "Plantation Labourers & Georgia Founder",
              "vocabulary": [
                  "Atlantic trade triangle",
                  "Middle Passage",
                  "Chattel slavery",
                  "Task system",
                  "Slave codes",
                  "Fugitive"
              ]
          },
          {
              "num": 4,
              "title": "KT 1.4: Resistance & Fear: Stono (1739) & New York (1741)",
              "enquiryQuestion": "How did the Stono Rebellion and New York Conspiracy reshape colonial control between 1739 and 1741?",
              "disciplinaryFocus": "Paper 2 Option P2 (Split Q1a/b 2×4m Consequence, Q2 8m Narrative, Q3 2×8m Importance)",
              "sources": "Letter from Francisco Menéndez & Fort Mose Militia (1738); Eyewitness Account of the Stono March (1739); Extracts from the South Carolina Negro Act (May 1740)",
              "keyFigure": "Jemmy (Cato), Francisco Menéndez & Mary Burton",
              "figureRole": "Stono Leader, Fort Mose Commander & Witness",
              "vocabulary": [
                  "Fort Mose",
                  "Stono Rebellion",
                  "White colonial militia",
                  "Negro Act (1740)",
                  "New York Conspiracy",
                  "Mary Burton"
              ]
          },
          {
              "num": 5,
              "title": "KT 1.5: Smuggling, Customs Revenue & the Fur Trade (1713–41)",
              "enquiryQuestion": "Why did Britain struggle to control colonial smuggling, customs revenue, and the fur trade by 1741?",
              "disciplinaryFocus": "Paper 2 Option P2 (Split Q1a/b 2×4m Consequence, Q2 8m Narrative, Q3 2×8m Importance)",
              "sources": "Preamble to the Molasses Act (1733); Complaint of a Rhode Island Merchant (1734); Customs Inspector’s Report to the Treasury (1738)",
              "keyFigure": "Haudenosaunee & Cherokee Fur Diplomats",
              "figureRole": "Indigenous Nations & Trade Negotiators",
              "vocabulary": [
                  "Mercantilism",
                  "Salutary neglect",
                  "Navigation Acts",
                  "Molasses Act (1733)",
                  "Smuggling",
                  "Customs revenue"
              ]
          },
          {
              "num": 6,
              "title": "KT 2.1: Religious Revivals & the Great Awakening (1730s–40s)",
              "enquiryQuestion": "How did the Great Awakening and revivalist preachers disrupt colonial society in the 1730s–40s?",
              "disciplinaryFocus": "Paper 2 Option P2 (Split Q1a/b 2×4m Consequence, Q2 8m Narrative, Q3 2×8m Importance)",
              "sources": "Nathan Cole’s Race to Hear Whitefield (1740); Benjamin Franklin Listening to Whitefield (1739); Old Light Critique by Charles Chauncy (1743)",
              "keyFigure": "George Whitefield & Phillis Wheatley",
              "figureRole": "Revivalist Preacher & Enslaved Poet",
              "vocabulary": [
                  "Great Awakening",
                  "Revivalist preachers",
                  "George Whitefield",
                  "Jonathan Edwards",
                  "Old Lights",
                  "New Lights"
              ]
          },
          {
              "num": 7,
              "title": "KT 2.2: The Enlightenment & Benjamin Franklin (1742–64)",
              "enquiryQuestion": "How significant were the Enlightenment and Benjamin Franklin for colonial society?",
              "disciplinaryFocus": "Paper 2 Option P2 (Split Q1a/b 2×4m Consequence, Q2 8m Narrative, Q3 2×8m Importance)",
              "sources": "Franklin’s Rules for the Library Company (1731); Sayings from Poor Richard’s Almanack (1733–58); Phillis Wheatley’s Letter on Reason & Freedom (1774)",
              "keyFigure": "Benjamin Franklin",
              "figureRole": "Printer, Scientist & Philanthropist",
              "vocabulary": [
                  "The Enlightenment",
                  "John Locke",
                  "Public libraries",
                  "Philanthropist",
                  "Pennsylvania Gazette",
                  "Poor Richard’s Almanack"
              ]
          },
          {
              "num": 8,
              "title": "KT 2.3: King George’s War & Outbreak of the French & Indian War (1744–57)",
              "enquiryQuestion": "Why did imperial conflict erupt in North America and nearly defeat Britain by 1757?",
              "disciplinaryFocus": "Paper 2 Option P2 (Split Q1a/b 2×4m Consequence, Q2 8m Narrative, Q3 2×8m Importance)",
              "sources": "Massachusetts Anger Over Returning Louisbourg (1748); Ottawa Chief’s Warning on British Expansion (1754); George Washington’s Letter After Braddock’s Defeat (1755)",
              "keyFigure": "George Washington & Edward Braddock",
              "figureRole": "Colonial Militia & British General",
              "vocabulary": [
                  "King George’s War",
                  "Louisbourg",
                  "Ohio River Valley",
                  "Fort Necessity",
                  "Braddock’s defeat",
                  "Fort William Henry"
              ]
          },
          {
              "num": 9,
              "title": "KT 2.4: Pitt, Wolfe at Quebec (1759) & the Treaty of Paris (1763)",
              "enquiryQuestion": "How did Britain conquer Canada, and why did the Treaty of Paris (1763) create new crises?",
              "disciplinaryFocus": "Paper 2 Option P2 (Split Q1a/b 2×4m Consequence, Q2 8m Narrative, Q3 2×8m Importance)",
              "sources": "William Pitt’s Promise to Colonial Assemblies (December 1757); Treaty of Easton Agreement Note (October 1758); Officer’s Eyewitness Note on the Plains of Abraham (1759)",
              "keyFigure": "William Pitt & Major-General James Wolfe",
              "figureRole": "War Minister & Commander at Quebec",
              "vocabulary": [
                  "William Pitt",
                  "Treaty of Easton (1758)",
                  "James Wolfe",
                  "Plains of Abraham",
                  "Treaty of Paris (1763)",
                  "Fort Pitt"
              ]
          },
          {
              "num": 10,
              "title": "KT 2.5: Pontiac’s Rebellion, Proclamation Act & Paxton Boys (1763–64)",
              "enquiryQuestion": "How did Pontiac’s Rebellion, the Proclamation Act, and the Paxton Boys shatter frontier peace in 1763–64?",
              "disciplinaryFocus": "Paper 2 Option P2 (Split Q1a/b 2×4m Consequence, Q2 8m Narrative, Q3 2×8m Importance)",
              "sources": "Speech Attributed to Pontiac Outside Detroit (May 1763); Royal Proclamation of October 1763 (Extract); Benjamin Franklin Condemning the Paxton Boys (January 1764)",
              "keyFigure": "Neolin, Chief Pontiac & Conestoga Victims",
              "figureRole": "Lenape Prophet & Odawa War Leader",
              "vocabulary": [
                  "Jeffery Amherst",
                  "Neolin",
                  "Pontiac’s Rebellion",
                  "Proclamation Act (1763)",
                  "Paxton Boys",
                  "Conestoga"
              ]
          },
          {
              "num": 11,
              "title": "KT 2.6: Postwar Relations, War Debt & the Sugar Act (1763–64)",
              "enquiryQuestion": "Why did the Sugar Act (1764) shatter postwar goodwill between Britain and the colonies?",
              "disciplinaryFocus": "Paper 2 Option P2 (Split Q1a/b 2×4m Consequence, Q2 8m Narrative, Q3 2×8m Importance)",
              "sources": "George Grenville Defending Colonial Taxes (1764); Preamble to the Sugar Act (April 1764); Boston Merchants’ Protest Committee (1764)",
              "keyFigure": "George Grenville & James Otis",
              "figureRole": "British Prime Minister & Boston Lawyer",
              "vocabulary": [
                  "George Grenville",
                  "British war debt",
                  "Standing army",
                  "Sugar Act (1764)",
                  "Currency Act (1764)",
                  "Boston merchants"
              ]
          },
          {
              "num": 12,
              "title": "KT 3.1: Stamp Act, Townshend Duties & Boston Massacre (1765–70)",
              "enquiryQuestion": "Why did British tax policies spiral into the Boston Massacre between 1765 and 1770?",
              "disciplinaryFocus": "Paper 2 Option P2 (Split Q1a/b 2×4m Consequence, Q2 8m Narrative, Q3 2×8m Importance)",
              "sources": "Resolution of the Stamp Act Congress (October 1765); Mercy Otis Warren on Boycotts & Liberty (c1770); Diary of a Boston Apprentice on Troops (1768)",
              "keyFigure": "Crispus Attucks, Mercy Otis Warren & John Adams",
              "figureRole": "Sailor, Writer & Defence Lawyer",
              "vocabulary": [
                  "Stamp Act (1765)",
                  "Sons of Liberty",
                  "Daughters of Liberty",
                  "Declaratory Act (1766)",
                  "Townshend Duties (1767)",
                  "Boston Massacre (1770)"
              ]
          },
          {
              "num": 13,
              "title": "KT 3.2: Tea Party, Intolerable Acts & Continental Congresses (1773–75)",
              "enquiryQuestion": "How did the Boston Tea Party and Intolerable Acts drive the colonies from protest to war?",
              "disciplinaryFocus": "Paper 2 Option P2 (Split Q1a/b 2×4m Consequence, Q2 8m Narrative, Q3 2×8m Importance)",
              "sources": "Shoemaker George Hewes on the Tea Party (1773); Lord North Justifying the Coercive Acts (1774); Patrick Henry at the First Continental Congress (1774)",
              "keyFigure": "Sam Adams & Continental Congress Delegates",
              "figureRole": "Patriot Organiser & Colonial Leaders",
              "vocabulary": [
                  "Boston Tea Party (1773)",
                  "Intolerable Acts (1774)",
                  "Quebec Act (1774)",
                  "First Continental Congress",
                  "Lexington and Concord",
                  "Second Continental Congress"
              ]
          },
          {
              "num": 14,
              "title": "KT 3.3: Common Sense, Independence & Saratoga (1776–78)",
              "enquiryQuestion": "How did Common Sense, Washington’s leadership, and Saratoga transform the War of Independence?",
              "disciplinaryFocus": "Paper 2 Option P2 (Split Q1a/b 2×4m Consequence, Q2 8m Narrative, Q3 2×8m Importance)",
              "sources": "Thomas Paine, Common Sense (January 1776); Opening of the Declaration of Independence (4 July 1776); Soldier Joseph Plumb Martin at Valley Forge (Winter 1777–78)",
              "keyFigure": "Thomas Paine, Thomas Jefferson & George Washington",
              "figureRole": "Pamphleteer, Drafter & Commander",
              "vocabulary": [
                  "Common Sense",
                  "Declaration of Independence",
                  "Valley Forge",
                  "Trenton",
                  "Saratoga (1777)",
                  "Baron von Steuben"
              ]
          },
          {
              "num": 15,
              "title": "KT 3.4: British Mistakes, Yorktown & the Peace of Paris (1778–83)",
              "enquiryQuestion": "Why did Britain lose the War of Independence and what did the Peace of Paris (1783) decide?",
              "disciplinaryFocus": "Paper 2 Option P2 (Split Q1a/b 2×4m Consequence, Q2 8m Narrative, Q3 2×8m Importance)",
              "sources": "Letter of a British Supply Officer in New York (1778); British Officer’s Note on Patriot Guerrillas in Carolina (1780); Cornwallis’s Surrender Dispatch From Yorktown (October 1781)",
              "keyFigure": "Lord Cornwallis, Rochambeau & Benjamin Franklin",
              "figureRole": "British General, French Ally & Diplomat",
              "vocabulary": [
                  "British mistakes",
                  "Charles Cornwallis",
                  "Yorktown (1781)",
                  "Admiral de Grasse",
                  "Rochambeau",
                  "Lord North"
              ]
          },
          {
              "num": 16,
              "title": "KT 3.5: Aftermath: Slavery, Indigenous Peoples & Loyalists (1775–83+)",
              "enquiryQuestion": "Who gained and who lost most from American independence after 1783?",
              "disciplinaryFocus": "Paper 2 Option P2 (Split Q1a/b 2×4m Consequence, Q2 8m Narrative, Q3 2×8m Importance)",
              "sources": "Lord Dunmore’s Proclamation (November 1775); Boston King’s Memoir of Reaching Birchtown (1783); Joseph Brant Explaining Mohawk Loyalty to Britain (1776)",
              "keyFigure": "Boston King & Thayendanegea (Joseph Brant)",
              "figureRole": "Black Loyalist & Mohawk Diplomat",
              "vocabulary": [
                  "Lord Dunmore’s Proclamation",
                  "Book of Negroes",
                  "Birchtown",
                  "Thayendanegea (Joseph Brant)",
                  "Sullivan Expedition (1779)",
                  "Loyalists"
              ]
          }
      ]
  },
  "american_west": {
    "unitId": "american_west",
    "yearGroup": "GCSE (9–1)",
    "keyStage": "GCSE",
    "title": "Edexcel Paper 2 (Option P3): The American West, c1835–c1895",
    "subtitle": "Indigenous Nations, Pioneer Migration, Ranching, Frontier Lawlessness & Federal Conquest (1HI0/P3)",
    "overarchingEnquiry": "How and why did federal expansion, railroads, ranching, and homesteading transform the Great Plains and destroy the independent way of life of Indigenous nations between c1835 and c1895?",
    "textbookPdf": "/pdfs/american_west_textbook.pdf",
    "workbookPdf": "/pdfs/american_west_pupil_workbook.pdf",
    "deliveryRoutes": {
      "routeA": {
        "label": "Route A: Chronological Specification Spine (KT1 → KT2 → KT3)",
        "sequence": [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12],
        "rationale": "Recommended default for Paper 2 Q2 8-mark Analytical Narrative coherence across c1835–62, c1862–76, and c1876–95."
      },
      "routeB": {
        "label": "Route B: 4-Strand Thematic Delivery Sequence",
        "strands": [
          { "strand": "Strand 1: Indigenous Peoples & US Policy", "lessons": [1, 4, 8, 11, 12] },
          { "strand": "Strand 2: Migration, Railroads & Homesteading", "lessons": [2, 5, 9] },
          { "strand": "Strand 3: Ranching, Cowboys & the Open Range", "lessons": [6, 9] },
          { "strand": "Strand 4: Frontier Lawlessness, Lawmen & Range Wars", "lessons": [3, 7, 10] }
        ],
        "rationale": "Ideal for departments teaching long-run thematic change first before consolidating chronological KT date-fences."
      }
    },
    "enquiries": [
      {
        "num": 1,
        "title": "KT 1.1: Indigenous Peoples of the Plains — Beliefs & Way of Life",
        "enquiryQuestion": "How did buffalo hunting, social structures, and spiritual beliefs sustain Indigenous nations on the Plains?",
        "disciplinaryFocus": "Consequence & Cultural Worldview Analysis (Q1 8m & Q3 8m)",
        "sources": "George Catlin Comanche Horsemanship (1834); Karl Bodmer Assiniboine Tipi Camp (1833); Luther Standing Bear & Chief Joseph Speeches",
        "keyFigure": "Chief Luther Standing Bear & Chief Joseph",
        "figureRole": "Oglala Lakota Educator & Nez Perce Leader",
        "thematicStrand": "Indigenous Peoples & US Policy",
        "vocabulary": ["Indigenous peoples of the Plains", "Tipi", "Travois", "Wakan Tanka", "Counting coup", "Warrior brotherhoods", "Nomadic"]
      },
      {
        "num": 2,
        "title": "KT 1.2: Migration & Early Settlement, 1836–50",
        "enquiryQuestion": "Why did pioneers risk the Oregon Trail, and why did Brigham Young’s Mormons succeed?",
        "disciplinaryFocus": "Analytical Narrative & Leadership Importance (Q2 8m & Q3 8m)",
        "sources": "John O’Sullivan Manifest Destiny (1845); Narcissa Whitman Oregon Letters (1836); Virginia Reed Donner Testimony (1847); Brigham Young Pioneer Instructions (1847)",
        "keyFigure": "Brigham Young & Narcissa Whitman",
        "figureRole": "Mormon Pioneer Leader & Early Oregon Trail Traveller",
        "thematicStrand": "Migration, Railroads & Homesteading",
        "vocabulary": ["Manifest Destiny", "Oregon Trail", "Pre-emption Bill", "Forty-Niners", "Donner Party", "Mormon migration", "Perpetual Emigrating Fund"]
      },
      {
        "num": 3,
        "title": "KT 1.3: Early Settlement Problems & Frontier Lawlessness",
        "enquiryQuestion": "Why was early Plains farming so hard, and why were mining camps so lawless?",
        "disciplinaryFocus": "Consequence & Institutional Weakness Analysis (Q1 8m & Q3 8m)",
        "sources": "Luzena Stanley Wilson Forty-Niner Memoir (1849); San Francisco Committee of Vigilance Constitution (1851); Norman Assing Chinese Miners’ Letter (1852)",
        "keyFigure": "Luzena Stanley Wilson & Norman Assing",
        "figureRole": "California Camp Entrepreneur & Chinese Community Leader",
        "thematicStrand": "Frontier Lawlessness, Lawmen & Range Wars",
        "vocabulary": ["Great American Desert", "Sod house", "Claim-jumping", "US Marshals", "Vigilantes", "Lynch law", "Foreign Miners’ Tax"]
      },
      {
        "num": 4,
        "title": "KT 1.4: US Policy, the Permanent Indian Frontier & the 1851 Treaties",
        "enquiryQuestion": "Why did mass migration break the Permanent Indian Frontier and destabilise the 1851 treaties?",
        "disciplinaryFocus": "Analytical Narrative & Treaty Importance (Q2 8m & Q3 8m)",
        "sources": "Trade and Intercourse Act (1834); Fort Laramie Treaty Articles (1851); Indian Appropriations Act (1851); Mitchell Council Report",
        "keyFigure": "Conquering Bear & Thomas Fitzpatrick",
        "figureRole": "Brulé Lakota Chief & US Treaty Commissioner",
        "thematicStrand": "Indigenous Peoples & US Policy",
        "vocabulary": ["Permanent Indian Frontier", "Fort Laramie Treaty (1851)", "Annuities", "Indian Appropriations Act (1851)", "Reservations", "Safe corridor"]
      },
      {
        "num": 5,
        "title": "KT 2.1: Railroads, the 1862 Homestead Act & Farming Solutions",
        "enquiryQuestion": "How far did the 1862 Acts, railroads, and new technology solve homesteaders’ problems?",
        "disciplinaryFocus": "Consequence & Technological Importance (Q1 8m & Q3 8m)",
        "sources": "Homestead Act (1862); Pacific Railroad Act (1862); Promontory Point Photograph (1869); Mattie Oblinger Nebraska Letters (1873–76)",
        "keyFigure": "Mattie Oblinger & Chinese Central Pacific Crews",
        "figureRole": "Nebraska Homesteader & Sierra Nevada Railroad Builders",
        "thematicStrand": "Migration, Railroads & Homesteading",
        "vocabulary": ["Homestead Act (1862)", "Pacific Railroad Act (1862)", "Land grants", "Timber Culture Act (1873)", "Sod-buster plough", "Wind pump", "Barbed wire"]
      },
      {
        "num": 6,
        "title": "KT 2.2: Growth of Ranching, Cowboys & Cattle Barons",
        "enquiryQuestion": "How did railroads, Abilene, and open-range ranching transform cowboys and the cattle industry?",
        "disciplinaryFocus": "Analytical Narrative & Economic Importance (Q2 8m & Q3 8m)",
        "sources": "Joseph McCoy Historic Sketches of the Cattle Trade (1874); Nat Love Autobiography (1907); Charles Goodnight Trail Rules; Iliff Ranch Records",
        "keyFigure": "Joseph McCoy, Charles Goodnight, John Iliff & Nat Love",
        "figureRole": "Abilene Promoter, Cattle Ranchers & Formerly Enslaved Cowboy",
        "thematicStrand": "Ranching, Cowboys & the Open Range",
        "vocabulary": ["Texas Longhorn", "Texas fever", "Goodnight-Loving Trail", "Chisholm Trail", "Abilene", "Open range", "Cattle barons"]
      },
      {
        "num": 7,
        "title": "KT 2.3: Law & Order in Cow Towns & Railroad Settlements",
        "enquiryQuestion": "How effectively did marshals, gun bans, and federal courts tame cow towns by 1876?",
        "disciplinaryFocus": "Consequence & Federal/Municipal Policing Analysis (Q1 8m)",
        "sources": "Abilene Gun Ordinance (1870); Pinkerton Express Robbery Poster (1868); Judge Isaac Parker Fort Smith Records (1875); Bass Reeves Service Record",
        "keyFigure": "Bass Reeves, Thomas 'Bear River' Smith & Wild Bill Hickok",
        "figureRole": "Deputy US Marshal in Indian Territory & Abilene Town Marshals",
        "thematicStrand": "Frontier Lawlessness, Lawmen & Range Wars",
        "vocabulary": ["Hell on Wheels", "Cow towns", "Gun ordinances", "Pinkerton Detective Agency", "Reno Gang", "Town Marshal", "Federal Territory"]
      },
      {
        "num": 8,
        "title": "KT 2.4: Plains Wars & Changing Indigenous Lives, 1862–75",
        "enquiryQuestion": "Why did broken treaties and gold rushes trigger Plains wars between 1862 and 1875?",
        "disciplinaryFocus": "Analytical Narrative & Second Fort Laramie Importance (Q2 8m & Q3 8m)",
        "sources": "Little Crow Speech (1862); Captain Silas Soules Sand Creek Letter (1864); Red Cloud Cooper Union Speech (1870); Second Fort Laramie Treaty (1868)",
        "keyFigure": "Red Cloud, Black Kettle, Little Crow & Captain Silas Soules",
        "figureRole": "Oglala Lakota, Cheyenne & Dakota Leaders; US Army Whistleblower",
        "thematicStrand": "Indigenous Peoples & US Policy",
        "vocabulary": ["Little Crow’s War (1862)", "Treaty of Fort Wise (1861)", "Sand Creek Massacre (1864)", "Bozeman Trail", "Red Cloud’s War (1866–68)", "Second Fort Laramie Treaty (1868)", "Great Sioux Reservation"]
      },
      {
        "num": 9,
        "title": "KT 3.1: Farming Technology, the 1886–87 Winter & Exoduster / Oklahoma Settlement",
        "enquiryQuestion": "Why did the open range end while dry farming, Exodusters, and Oklahoma closed the frontier?",
        "disciplinaryFocus": "Consequence, End of Open Range & Exoduster Importance (Q1 8m & Q3 8m)",
        "sources": "Benjamin 'Pap' Singleton Senate Testimony (1880); Williston H. Cox Nicodemus Report; Charles Russell 'Waiting for a Chinook' (1887); Frederick Jackson Turner Frontier Thesis (1893)",
        "keyFigure": "Benjamin 'Pap' Singleton & Hardy Webster Campbell",
        "figureRole": "Exoduster Movement Leader & Dry-Farming Pioneer",
        "thematicStrand": "Migration, Railroads & Homesteading",
        "vocabulary": ["Dry farming", "Turkey Red wheat", "Great Die-Up (1886–87)", "End of the open range", "Exoduster movement (1879)", "Oklahoma Land Rush (1893)", "Closure of the frontier"]
      },
      {
        "num": 10,
        "title": "KT 3.2: Sheriffs, Billy the Kid, OK Corral & the Johnson County War",
        "enquiryQuestion": "Why did rivalries between cattle barons and small settlers spark Tombstone and Johnson County violence?",
        "disciplinaryFocus": "Analytical Narrative on Johnson County (1892) & Lawlessness Importance (Q2 8m & Q3 8m)",
        "sources": "Governor Lew Wallace Amnesty Letter to Billy the Kid (1879); Tombstone Epitaph OK Corral Report (1881); Wyoming Stock Growers Association Blacklist; Asa Mercer 'Banditti of the Plains' (1894)",
        "keyFigure": "Billy the Kid, Wyatt Earp, Ella Watson & Nate Champion",
        "figureRole": "Lincoln County Outlaw, Tombstone Lawman & Johnson County Homesteaders",
        "thematicStrand": "Frontier Lawlessness, Lawmen & Range Wars",
        "vocabulary": ["Lincoln County War", "OK Corral (1881)", "Vendetta Ride", "Wyoming Stock Growers Association", "Maverick Law", "Johnson County War (1892)", "KC Ranch"]
      },
      {
        "num": 11,
        "title": "KT 3.3: Little Bighorn (1876), the Ghost Dance & Wounded Knee (1890)",
        "enquiryQuestion": "How did victory at the Little Bighorn in 1876 lead to Wounded Knee by 1890?",
        "disciplinaryFocus": "Analytical Narrative & Turning-Point Importance (Q2 8m & Q3 8m)",
        "sources": "Moving Robe Woman (Tȟašína Máni) Lakota Account (1876); Wooden Leg Cheyenne Account; Wovoka Ghost Dance Message (1889); Black Elk & Louise Weasel Bear Wounded Knee Testimonies (1890)",
        "keyFigure": "Sitting Bull, Crazy Horse, Moving Robe Woman & Wovoka",
        "figureRole": "Lakota & Cheyenne Leaders/Warriors & Paiute Ghost Dance Prophet",
        "thematicStrand": "Indigenous Peoples & US Policy",
        "vocabulary": ["Pahá Sápa (Black Hills)", "Battle of the Little Bighorn (1876)", "Winter campaigns", "Wovoka", "Ghost Dance", "Spotted Elk (Big Foot)", "Wounded Knee Massacre (1890)"]
      },
      {
        "num": 12,
        "title": "KT 3.4: Extermination of the Buffalo, Reservations & the Dawes Act (1887)",
        "enquiryQuestion": "How did buffalo extermination, reservations, and the 1887 Dawes Act destroy Plains independence?",
        "disciplinaryFocus": "Consequence & Whole-Period Significance of Dawes Act (Q1 8m & Q3 8m)",
        "sources": "Rath & Wright Dodge City Hide Yard Photo (1878); Captain Richard Henry Pratt Carlisle Speech; Zitkála-Šá (Gertrude Simmons Bonnin) Boarding School Memoir; Dawes General Allotment Act (1887)",
        "keyFigure": "Zitkála-Šá (Gertrude Simmons Bonnin) & Chief Sitting Bull",
        "figureRole": "Yankton Dakota Writer/Activist & Hunkpapa Lakota Leader",
        "thematicStrand": "Indigenous Peoples & US Policy",
        "vocabulary": ["Northern & Southern herds", "Hide tanning (1871)", "Indian Agency rations", "Indian Police", "Off-reservation boarding schools", "Dawes Act (1887)", "Allotment"]
      }
    ]
  },
  "crime_punishment": {
    "unitId": "crime_punishment",
    "yearGroup": "GCSE (9–1)",
    "keyStage": "GCSE",
    "title": "Edexcel Paper 1 (Option 10): Crime and Punishment in Britain, c1000–present & Whitechapel, c1870–c1900",
    "subtitle": "Changing Definitions of Crime, Law Enforcement, Punishment Aims & Inner-City Whitechapel Policing (1HI0/10)",
    "overarchingEnquiry": "How and why did definitions of crime, methods of law enforcement, and the purpose of punishment transform across Britain from c1000 to the present day—and why did policing Whitechapel c1870–c1900 prove so challenging?",
    "textbookPdf": "/pdfs/crime_punishment_textbook.pdf",
    "workbookPdf": "/pdfs/crime_punishment_pupil_workbook_MASTER.pdf",
    "sequenceLength": "20 Canonical Enquiries • 40 × 50-Minute Lessons (2-Lesson Delivery Sequence)",
    "examTimingBreakdown": {
      "paperCode": "1HI0/10",
      "durationMinutes": 80,
      "totalMarks": 52,
      "spagMarks": 4,
      "weighting": "30% of GCSE",
      "sectionA": "Section A: Whitechapel, c1870–c1900 (16 marks • 25 mins) — Q1 Describe two features (4m, 5 mins), Q2(a) Source Utility on Sources A & B (8m, 14 mins), Q2(b) Archival Follow-Up on Source A/B (4m, 6 mins)",
      "sectionB": "Section B: Crime and Punishment, c1000–present (36 marks incl. 4 SPaG • 55 mins) — Q3 Cross-Period Similarity/Difference (4m, 6 mins), Q4 Causation 'Explain why' (12m, 18 mins), Q5 OR Q6 Evaluative Essay 'How far do you agree?' (16m + 4 SPaG, 31 mins)"
    },
    "curriculumLinks": {
      "priorLearning": "Builds on KS2 Crime & Punishment Through Time and KS3 Medieval England (1066 Conquest, Henry II & Becket, 1215 Magna Carta, 1351 Statute of Labourers), Crown, Church & Parliament (Reformation heresy/treason, 1605 Plot, Civil War), Water & Sanitation / Industrialisation (Victorian slums, laissez-faire, Booth’s poverty maps), The Great War (1916 conscription), and Post-War Britain (Race Relations Acts & 1960s social reforms).",
      "futureLinks": "Reinforces GCSE Paper 2 Option B1 (Anglo-Saxon & Norman England: tithings, shire reeves, Forest Laws, Murdrum fines) and Paper 3 source provenance evaluation, feeding directly into A-Level History, Law, Politics, Sociology, and Criminology."
    },
    "sendAndInclusionSummary": "Every enquiry pairs a 6-card Visual Story Sheet, Studio Audio / en-GB read-aloud, Single-Card Concept Widget Steppers, a Section B Living Timeline plus Whitechapel Historic Environment Street & Booth 1889 Explorer (Section A), Classroom Spotlight zero-spoiler hints, and uniform 8.5mm monochrome Workbook Verso 5-Stage Chronological Spines (with worked Cornell shorthand on KT1 Enquiry 1 Page 2).",
    "deliveryRoutes": {
      "routeA": {
        "label": "Route A: Chronological Era Spine + Historic Environment (KT1 → KT2 → KT3 → KT4 → KT5 • 40 × 50-min Lessons)",
        "sequence": [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20],
        "rationale": "Recommended default securing strict Paper 1 chronological era boundaries (c1000–c1500, c1500–c1700, c1700–c1900, c1900–present) before applying KT3 Peel/CID policing directly into KT5 Whitechapel (c1870–c1900)."
      },
      "routeB": {
        "label": "Route B: 4-Strand Thematic Delivery + Whitechapel Depth",
        "strands": [
          { "strand": "Strand 1: Changing Definitions of Crime (Authority, Property, Morality & Tech)", "lessons": [1, 2, 5, 6, 9, 10, 13] },
          { "strand": "Strand 2: Law Enforcement, Courts & Forensic Detection", "lessons": [1, 3, 4, 6, 11, 14] },
          { "strand": "Strand 3: Punishments — Retribution, Deterrence, Removal & Rehabilitation", "lessons": [2, 7, 8, 12, 15, 16] },
          { "strand": "Strand 4: Whitechapel Historic Environment, c1870–c1900 (Section A)", "lessons": [17, 18, 19, 20] }
        ],
        "rationale": "Ideal for synoptic revision or thematic teaching emphasising Q3 cross-period comparisons across crime, policing, and punishment strands."
      }
    },
    "enquiries": [
      {
        "num": 1,
        "title": "KT 1.1: Anglo-Saxon Crime, Tithings & the Saxon Wergild, c1000–1066",
        "enquiryQuestion": "How did Anglo-Saxon kings rely on local communities, religion, and the Saxon Wergild to keep the peace?",
        "disciplinaryFocus": "Paper 1 Section B: Q3 Cross-Period Similarity/Difference (4m) & Q4 Causation (12m)",
        "sources": "Textus Roffensis Law Folio; King Alfred’s Wergild Schedule (c890); Laws of King Cnut on Tithings (c1020); Anglo-Saxon Silver Penny; Ælfric’s Colloquy Ploughman (c1005)",
        "keyFigure": "King Cnut & Anglo-Saxon Shire Reeves",
        "figureRole": "Anglo-Saxon Lawmaker & County Royal Officials",
        "thematicStrand": "KT1: Medieval England (c1000–c1500)",
        "vocabulary": ["Tithing", "Hue and cry", "Shire reeve", "Saxon Wergild", "Blood feud", "Oath-helpers", "Trial by ordeal"]
      },
      {
        "num": 2,
        "title": "KT 1.2: The Norman Conquest — Forest Laws, Murdrum & Ending Wergild",
        "enquiryQuestion": "How far did the Norman Conquest transform crime, law enforcement, and punishment after 1066?",
        "disciplinaryFocus": "Paper 1 Section B: Q3 Difference (4m) & Q5/Q6 Change vs Continuity Essay (16m + 4 SPaG)",
        "sources": "New Forest Royal Deer Reserve; Peterborough Chronicle on Forest Laws (1087); Laws of William I on Murdrum (c1075); Traitors’ Gate Deterrence; Orderic Vitalis on Harrying of the North (1069–70)",
        "keyFigure": "King William I (William the Conqueror)",
        "figureRole": "Norman Monarch & Enforcer of Royal Forest Laws",
        "thematicStrand": "KT1: Medieval England (c1000–c1500)",
        "vocabulary": ["Forest Laws", "Social crime", "Murdrum fine", "Trial by combat", "Frankpledge", "Outlaw", "Poaching"]
      },
      {
        "num": 3,
        "title": "KT 1.3: Later Medieval Justice — Henry II, Parish Constables & JPs, 1154–1500",
        "enquiryQuestion": "How did royal government centralise courts and policing across later medieval England between 1154 and 1500?",
        "disciplinaryFocus": "Paper 1 Section B: Q3 Similarity (4m) & Q4 Royal Centralisation Causation (12m)",
        "sources": "Magna Carta Clause 39 (1215); Statute of Winchester on Watches & Hue and Cry (1285); Statute of Labourers (1351); Leominster Ducking Stool; John Ball’s Speech (1381)",
        "keyFigure": "King Henry II",
        "figureRole": "Founder of the English Common Law & Circuit Assizes",
        "thematicStrand": "KT1: Medieval England (c1000–c1500)",
        "vocabulary": ["Assize of Clarendon", "Common Law", "Parish constable", "Coroner", "Justices of the Peace", "Statute of Labourers", "High treason"]
      },
      {
        "num": 4,
        "title": "KT 1.4: Case Study — The Church: Sanctuary, Benefit of Clergy & Ending Ordeal (1215)",
        "enquiryQuestion": "Why did the Catholic Church wield such powerful—and controversial—influence over medieval justice in the early thirteenth century?",
        "disciplinaryFocus": "Paper 1 Section B: Q3 Similarity (4m), Q4 Causation (12m) & Q5/Q6 Institutional Essay (16m + 4 SPaG)",
        "sources": "Medieval Sanctuary Cathedrals Reference Map; Canon 18 Fourth Lateran Council (1215); Durham Cathedral Sanctuary Register (1477); Pillory Engraving; Bedfordshire Assize Roll on Benefit of Clergy",
        "keyFigure": "Pope Innocent III",
        "figureRole": "Head of the Catholic Church Who Ended Trial by Ordeal (1215)",
        "thematicStrand": "KT1: Medieval England (c1000–c1500)",
        "vocabulary": ["Church courts", "Sanctuary", "Abjure the realm", "Benefit of Clergy", "Neck verse", "Fourth Lateran Council", "Petty jury"]
      },
      {
        "num": 5,
        "title": "KT 2.1: Heresy, Treason & the Tudor Religious Rollercoaster, c1500–1623",
        "enquiryQuestion": "Why did Tudor and early Stuart religious changes turn personal faith into the capital crimes of heresy and treason?",
        "disciplinaryFocus": "Paper 1 Section B: Q3 Difference (4m) & Q4 Causation on Crimes Against Authority (12m)",
        "sources": "Anne Askew’s Tower Interrogation Account (1546); Act Against Jesuits & Seminary Priests (1585); Venetian Report on Marian Burnings (1555); Early Modern Heresy & Enclosures Map; Game Act (1671)",
        "keyFigure": "Anne Askew & Tudor Monarchs",
        "figureRole": "Protestant Reformer & Tudor Supreme Heads/Governors",
        "thematicStrand": "KT2: Early Modern England (c1500–c1700)",
        "vocabulary": ["Heresy", "Treason", "Royal Supremacy", "Recusancy", "Book of Martyrs", "Enclosure", "Smuggling"]
      },
      {
        "num": 6,
        "title": "KT 2.2: Vagabondage, Tudor Poor Laws, Town Watchmen & Bridewells",
        "enquiryQuestion": "Why did sixteenth-century England fear wandering poor families as criminals—and how did towns police them?",
        "disciplinaryFocus": "Paper 1 Section B: Q3 Similarity (4m) & Q4 Socio-Economic / Print Causation (12m)",
        "sources": "Thomas Harman on the 'Counterfeit Crank' (1567); Norwich Census of the Poor (1570); Dekker’s Bellman of London on Watchmen (1608); Bridewell Courtyard; Elizabethan Poor Law (1601)",
        "keyFigure": "Displaced Tudor Vagrants & Parish Magistrates",
        "figureRole": "Landless Rural Labourers & Enforcers of the 1601 Poor Law",
        "thematicStrand": "KT2: Early Modern England (c1500–c1700)",
        "vocabulary": ["Vagabondage", "Sturdy beggars", "Deserving poor", "Houses of Correction", "1601 Poor Law", "Town watchmen", "Thief-takers"]
      },
      {
        "num": 7,
        "title": "KT 2.3: Case Study — The Gunpowder Plotters (1605), Transportation & Start of the Bloody Code",
        "enquiryQuestion": "Why did early modern rulers combine gruesome treason spectacles, North American transportation, and the start of the Bloody Code?",
        "disciplinaryFocus": "Paper 1 Section B: Q3 Similarity (4m), Q4 Causation (12m) & Q5/Q6 Punishment Aims Essay (16m + 4 SPaG)",
        "sources": "Monteagle Warning Letter (Oct 1605); James I’s Torture Warrant Against Fawkes (Nov 1605); Guy Fawkes’s Lantern; Virginia Transportation Commission (1615); Indentured Convict Letter (1623)",
        "keyFigure": "Robert Catesby, Guy Fawkes & King James I",
        "figureRole": "Catholic Gunpowder Conspirators & Stuart Monarch",
        "thematicStrand": "KT2: Early Modern England (c1500–c1700)",
        "vocabulary": ["Gunpowder Plotters", "Monteagle letter", "Popish Recusants Act", "Transportation", "Bloody Code", "Hanged, drawn, and quartered", "Indentured labour"]
      },
      {
        "num": 8,
        "title": "KT 2.4: Case Study — Matthew Hopkins & the East Anglian Witch-Hunts, 1645–47",
        "enquiryQuestion": "Why did witchcraft accusations reach such deadly intensity under Matthew Hopkins between 1645 and 1647—and how were those convicted punished?",
        "disciplinaryFocus": "Paper 1 Section B: Q3 Similarity (4m) & Q5/Q6 Multi-Factor Intensity Essay (16m + 4 SPaG)",
        "sources": "James I’s Daemonologie (1597); Matthew Hopkins’s Discovery of Witches (1647); Vicar John Gaule’s Critique (1646); East Anglian Tour Map (1645–47); Suffolk Assize Hanging Record (1645)",
        "keyFigure": "Matthew Hopkins & Elizabeth Clarke",
        "figureRole": "Self-Styled 'Witchfinder General' & Accused Manningtree Widow",
        "thematicStrand": "KT2: Early Modern England (c1500–c1700)",
        "vocabulary": ["Daemonologie", "1604 Witchcraft Act", "Matthew Hopkins", "Familiars", "Sleep deprivation", "Devil’s mark", "Royal Society"]
      },
      {
        "num": 9,
        "title": "KT 3.1: Highway Robbery, Poaching & Smuggling in 18th-Century Britain",
        "enquiryQuestion": "Why did highway robbery, poaching, and smuggling boom in the eighteenth century—and why did highway robbery disappear after 1800?",
        "disciplinaryFocus": "Paper 1 Section B: Q3 Similarity/Difference (4m) & Q4 Rise-and-Decline Causation (12m)",
        "sources": "Polperro Smugglers’ Cove; Parson Woodforde’s Diary on Contraband Gin (1777); Waltham Black Act (1723); Dick Turpin Epping Forest Engraving; Horace Walpole on Hyde Park Robbery (1750)",
        "keyFigure": "Richard 'Dick' Turpin & The Hawkhurst Gang",
        "figureRole": "Turnpike Highwayman & Armed Coastal Smuggling Syndicate",
        "thematicStrand": "KT3: 18th & 19th Century Britain (c1700–c1900)",
        "vocabulary": ["Highway robbery", "Turnpikes", "Dick Turpin", "Bow Street Horse Patrol", "Hawkhurst Gang", "Waltham Black Act", "Import duties"]
      },
      {
        "num": 10,
        "title": "KT 3.2: Ending Witchcraft Prosecutions (1736) & The Tolpuddle Martyrs (1834–36)",
        "enquiryQuestion": "What do the 1736 Witchcraft Act and the 1834 Tolpuddle Martyrs reveal about how authorities redefined crime?",
        "disciplinaryFocus": "Paper 1 Section B: Q3 Similarity/Difference (4m) & Q4 Changing Definitions Causation (12m)",
        "sources": "Witchcraft Act (1736); Squire Frampton’s Tolpuddle Warning Poster (Feb 1834); George Loveless’s Court Statement (March 1834); Thames Prison Hulks; The Times on Copenhagen Fields (April 1834)",
        "keyFigure": "George Loveless & The Tolpuddle Martyrs",
        "figureRole": "Dorset Agricultural Trade Unionists Transported in 1834",
        "thematicStrand": "KT3: 18th & 19th Century Britain (c1700–c1900)",
        "vocabulary": ["1736 Witchcraft Act", "Enlightenment", "Tolpuddle Martyrs", "George Loveless", "1797 Unlawful Oaths Act", "Copenhagen Fields", "Prison hulks"]
      },
      {
        "num": 11,
        "title": "KT 3.3: Case Study — The Fielding Brothers, Robert Peel’s Met (1829) & Rise of CID",
        "enquiryQuestion": "How did Britain move from unpaid parish constables to Bow Street Runners, Peel’s Metropolitan Police, and plain-clothes CID detectives?",
        "disciplinaryFocus": "Paper 1 Section B: Q3 Difference (4m), Q4 Causation (12m) & Q5/Q6 Policing Essay (16m + 4 SPaG)",
        "sources": "Henry Fielding Portrait; Metropolitan Police General Instructions (Sept 1829); Mounted Victorian Met Officer (1898); Royal Commission Rural Police Report (1839); Dickens on Detectives (1850)",
        "keyFigure": "Henry & Sir John Fielding and Sir Robert Peel",
        "figureRole": "Bow Street Magistrates (1749) & Home Secretary (1829)",
        "thematicStrand": "KT3: 18th & 19th Century Britain (c1700–c1900)",
        "vocabulary": ["Bow Street Runners", "The Hue and Cry", "1823 Gaols Act", "Metropolitan Police Act", "Policing by consent", "1856 Police Act", "CID"]
      },
      {
        "num": 12,
        "title": "KT 3.4: Case Study — Ending the Bloody Code & Transportation, Howard, Fry & Pentonville (1842)",
        "enquiryQuestion": "Why did prisons replace transportation and public hangings—and how did Pentonville’s Separate System work in practice?",
        "disciplinaryFocus": "Paper 1 Section B: Q3 Difference (4m), Q4 Pentonville Causation (12m) & Q5/Q6 Penal Reform Essay (16m + 4 SPaG)",
        "sources": "Pentonville Radial Plan (1842); John Howard’s State of the Prisons (1777); Brixton Tread-Mill Broadside; Mayhew on Masked Pentonville Prisoners (1862); Dickens Against Public Hangings (1849)",
        "keyFigure": "John Howard & Elizabeth Fry",
        "figureRole": "Pioneering Sanitary & Humanitarian Prison Reformers",
        "thematicStrand": "KT3: 18th & 19th Century Britain (c1700–c1900)",
        "vocabulary": ["Bloody Code", "John Howard", "Elizabeth Fry", "Pentonville Prison", "Separate System", "Silent System", "1868 Capital Punishment Act"]
      },
      {
        "num": 13,
        "title": "KT 4.1: Crime in Modern Britain — Cybercrime, Smuggling, Driving, Race & Drug Crimes",
        "enquiryQuestion": "How have technology and changing social attitudes transformed definitions of crime in modern Britain since c1900?",
        "disciplinaryFocus": "Paper 1 Section B: Q3 Similarity/Difference (4m) & Q4 Modern Definitions Causation (12m)",
        "sources": "7 July 2005 Hyde Park Memorial; Race Relations Act (1968) Extract; Road Safety / Breathalyser Notice (1967); Misuse of Drugs Act (1971) Schedule; National Cyber Security Advisory",
        "keyFigure": "Post-War Parliamentarians & Civil Rights Campaigners",
        "figureRole": "Architects of Race Relations, Hate-Crime & Equality Statutes",
        "thematicStrand": "KT4: Modern Britain (c1900–present)",
        "vocabulary": ["Cybercrime", "People-trafficking", "Driving offences", "1967 Breathalyser", "Race Relations Act (1968)", "Hate crime (2005–06)", "1971 Misuse of Drugs Act"]
      },
      {
        "num": 14,
        "title": "KT 4.2: Modern Law Enforcement — Forensics, DNA, Specialisation & Prevention",
        "enquiryQuestion": "How far have forensic science, DNA profiling, specialist units, and community prevention transformed modern policing?",
        "disciplinaryFocus": "Paper 1 Section B: Q3 Difference (4m) & Q5/Q6 Science/Tech vs Prevention Essay (16m + 4 SPaG)",
        "sources": "Galton/Henry Fingerprint Classification Card (1901); London Police Call Box; Modern Battenburg Patrol Car; Neighbourhood Watch & CCTV Street Sign; Sir Alec Jeffreys DNA Lab Record (1984)",
        "keyFigure": "Professor Sir Alec Jeffreys",
        "figureRole": "Geneticist Who Discovered Forensic DNA Profiling (1984)",
        "thematicStrand": "KT4: Modern Britain (c1900–present)",
        "vocabulary": ["Fingerprint Branch (1901)", "DNA profiling (1984)", "National DNA Database", "CCTV & ANPR", "National Crime Agency", "Neighbourhood Watch (1982)", "PCSOs (2002)"]
      },
      {
        "num": 15,
        "title": "KT 4.3: Case Study 1 — Conscientious Objectors (WWI & WWII), Modern Prisons & Non-Custodial Sentences",
        "enquiryQuestion": "Why did treatment of Conscientious Objectors shift between the World Wars—and how have modern prisons and non-custodial sentences evolved?",
        "disciplinaryFocus": "Paper 1 Section B: Q3 WWI vs WWII Difference (4m) & Q4 Penal Evolution Causation (12m)",
        "sources": "March 1916 Military Service Act Tribunal Poster; WWI Conscientious Objectors at Dyce/Dartmoor Camp; Absolutist Prison Testimony; WWII Civilian Tribunal Record (1940); Alexander Paterson Open-Prison Report",
        "keyFigure": "WWI & WWII Conscientious Objectors & Alexander Paterson",
        "figureRole": "Pacifist Dissenters & Reformist Prison Commissioner",
        "thematicStrand": "KT4: Modern Britain (c1900–present)",
        "vocabulary": ["Conscientious Objectors", "1916 Military Service Act", "Absolutists", "Alternativists", "Open prisons (1933)", "Borstals & YOIs", "Electronic tagging & Community Service"]
      },
      {
        "num": 16,
        "title": "KT 4.4: Case Study 2 — The Derek Bentley Case (1953) & Abolition of the Death Penalty",
        "enquiryQuestion": "How significant were controversial 1950s executions like Derek Bentley in ending capital punishment in Britain?",
        "disciplinaryFocus": "Paper 1 Section B: Q4 Causation (12m) & Q5/Q6 Abolition of Death Penalty Essay (16m + 4 SPaG)",
        "sources": "HM Prison Wandsworth Gatehouse; Derek Bentley Trial Statement & Iris Bentley Appeal; Parliamentary Reprieve Motion (Jan 1953); Sydney Silverman’s 1965 Abolition Debate; Royal Courts of Justice 1998 Quashing Ruling",
        "keyFigure": "Derek Bentley, Iris Bentley & Sydney Silverman MP",
        "figureRole": "1953 Miscarriage-of-Justice Subject, Campaigner & Parliamentary Abolitionist",
        "thematicStrand": "KT4: Modern Britain (c1900–present)",
        "vocabulary": ["Derek Bentley (1953)", "Joint enterprise", "Timothy Evans (1950)", "Ruth Ellis (1955)", "1957 Homicide Act", "Sydney Silverman", "1965 Abolition of Death Penalty Act"]
      },
      {
        "num": 17,
        "title": "KT 5.1: Whitechapel’s Inner-City Context — Rookeries, Lodging Houses, Peabody & Workhouses",
        "enquiryQuestion": "How did rookeries, common lodging houses, workhouses, and sweated poverty fuel crime and discontent in Whitechapel c1870–c1900?",
        "disciplinaryFocus": "Paper 1 Section A (Whitechapel): Q1 Two Features (4m), Q2(a) Source Utility (8m) & Q2(b) Follow-Up (4m)",
        "sources": "Charles Booth’s 1889 Poverty Map of Whitechapel; Dorset Street Photograph (c1900); Peabody Dwellings Plate; Workhouse Casual Ward Engraving; Medical Officer Sanitary Report",
        "keyFigure": "Charles Booth, George Peabody & Dr Thomas Barnardo",
        "figureRole": "Social Investigator & East End Housing / Child Philanthropists",
        "thematicStrand": "KT5: Whitechapel Historic Environment (c1870–c1900)",
        "vocabulary": ["Rookeries", "Flower and Dean Street", "Common lodging houses", "Peabody Estate (1881)", "Whitechapel workhouse", "Casual wards & oakum", "Sweated trades"]
      },
      {
        "num": 18,
        "title": "KT 5.2: Migration, Poverty & Tensions — Irish Dockers, Jewish Refugees & Radicals",
        "enquiryQuestion": "Why did casual work, transient lodging houses, and Irish and Eastern European Jewish migration create acute tensions in Whitechapel?",
        "disciplinaryFocus": "Paper 1 Section A (Whitechapel): Q1 Two Features (4m), Q2(a) Source Utility (8m) & Q2(b) Follow-Up (4m)",
        "sources": "Gustave Doré’s Wentworth Street Engraving (1872); London Docks Call-On Testimony; 1888 Lords Sweating System Report; Jewish Board of Guardians Report; Special Branch Fenian/Anarchist Log",
        "keyFigure": "Irish Dockers & Eastern European Jewish Refugees",
        "figureRole": "Whitechapel Migrant Working Communities (c1870–c1900)",
        "thematicStrand": "KT5: Whitechapel Historic Environment (c1870–c1900)",
        "vocabulary": ["Fluctuating population", "Navvies & dockers", "Fenians", "1881 Russian pogroms", "Jewish Board of Guardians", "Socialists & anarchists", "Antisemitism"]
      },
      {
        "num": 19,
        "title": "KT 5.3: Policing Whitechapel — Met Context, Sir Charles Warren & H Division Beats",
        "enquiryQuestion": "Why did H Division beat constables and Commissioner Sir Charles Warren struggle so severely to police Whitechapel’s streets and rookeries?",
        "disciplinaryFocus": "Paper 1 Section A (Whitechapel): Q1 Two Features (4m), Q2(a) Source Utility (8m) & Q2(b) Follow-Up (4m)",
        "sources": "Sir Charles Warren Portrait; 1887 Bloody Sunday Riot Bludgeon; H Division Leman Street Beat Report; Punch 'Blind-Man’s Buff' (22 Sept 1888); Report on Bessarabian Tigers Protection Rackets",
        "keyFigure": "Sir Charles Warren & H Division Beat Constables",
        "figureRole": "Metropolitan Police Commissioner (1886–88) & Leman Street Officers",
        "thematicStrand": "KT5: Whitechapel Historic Environment (c1870–c1900)",
        "vocabulary": ["H Division (Leman Street)", "Beat constable", "Sir Charles Warren", "Bloody Sunday (1887)", "CID (1878)", "Protection rackets", "Bessarabian Tigers"]
      },
      {
        "num": 20,
        "title": "KT 5.4: Investigative Policing in 1888 — Jack the Ripper, Rival Forces, Media & Sources",
        "enquiryQuestion": "Why did CID detectives fail to catch Jack the Ripper in 1888—and how do historians interrogate local and national Whitechapel sources?",
        "disciplinaryFocus": "Paper 1 Section A (Whitechapel): Q1 Two Features (4m), Q2(a) Source Utility (8m) & Q2(b) Archival Follow-Up Mastery (4m)",
        "sources": "Inspector Frederick Abberline Portrait; Met 'Notice to the Occupiers' Handbill (1888); 'Dear Boss' Letter (Sept 1888); Illustrated Police News Front Page; Punch 'The Nemesis of Neglect' & Old Bailey Interior",
        "keyFigure": "Inspector Frederick Abberline & Coroner Wynne Baxter",
        "figureRole": "Scotland Yard / H Division Lead Detective & Whitechapel Coroner",
        "thematicStrand": "KT5: Whitechapel Historic Environment (c1870–c1900)",
        "vocabulary": ["Inspector Abberline", "City of London Police", "Goulston Street graffito", "Whitechapel Vigilance Committee", "Bertillon system", "Charles Booth’s survey", "Coroners’ reports & Census returns"]
      }
    ]
  },
  "aqa_health_people": {
    "unitId": "aqa_health_people",
    "yearGroup": "GCSE (9–1)",
    "keyStage": "GCSE",
    "unitTitle": "Britain: Health and the People, c1000 to the Present Day",
    "specCode": "AQA Paper 2 Sec A (8145/2A/A)",
    "overarchingEnquiry": "How and why did medicine, surgery, and public health in Britain change across a thousand years from c1000 to the present day?",
    "textbookPdf": "/pdfs/aqa_health_people_textbook_medieval.pdf",
    "workbookPdf": "/pdfs/aqa_health_people_pupil_workbook_medieval.pdf",
    "enquiries": [
      {
        "num": 1,
        "title": "KT 1.1: Supernatural & Natural Beliefs: Hippocrates, Galen, Four Humours & Medieval Doctors",
        "enquiryQuestion": "Why did ancient Greek and Roman theories dominate medieval British medicine for five centuries?",
        "keyTopic": "Part 1 (KT1): Medicine Stands Still, c1000–c1500",
        "stages": [
          "Supernatural Beliefs: God & Astrology",
          "Hippocrates & the Four Humours",
          "Galen’s Theory of Opposites & Miasma",
          "Training Medieval Doctors & Diagnosis",
          "Humoral Treatments: Bloodletting & Purging"
        ],
        "examFocus": "AQA Paper 2A Q1: Source Utility (8m) • AQA Paper 2A Q2: Significance Over Time (8m)"
      },
      {
        "num": 2,
        "title": "KT 1.2: Medieval Surgery, Barber-Surgeons, John of Arderne & Islamic Medicine",
        "enquiryQuestion": "How far did Islamic scholarship and skilled medieval surgeons overcome the dangers of medieval surgery?",
        "keyTopic": "Part 1 (KT1): Medicine Stands Still, c1000–c1500",
        "stages": [
          "Islamic Medicine: Rhazes & Avicenna",
          "Abulcasis & Knowledge Reaching Europe",
          "Barber-Surgeons, Cauterisation & Wound Men",
          "John of Arderne: England’s Master Surgeon",
          "Apothecaries, Wise Women & Herbal Remedies"
        ],
        "examFocus": "AQA Paper 2A Q1: Source Utility (8m) • AQA Paper 2A Q2: Significance Over Time (8m)"
      },
      {
        "num": 3,
        "title": "KT 1.3: Medieval Public Health: Monasteries vs Towns & the Christian Church",
        "enquiryQuestion": "Why were medieval monasteries so much cleaner than medieval English towns?",
        "keyTopic": "Part 1 (KT1): Medicine Stands Still, c1000–c1500",
        "stages": [
          "Christianity: Helping & Hindering Medicine",
          "Christian Hospitals: Care, Not Cure",
          "Monastic Hygiene Systems & Clean Water",
          "Medieval Towns: Cesspits, Water & Rakers",
          "Limits of Town Councils & King’s Ordinances"
        ],
        "examFocus": "AQA Paper 2A Q1: Source Utility (8m) • AQA Paper 2A Q3: Cross-Period Comparison (8m)"
      },
      {
        "num": 4,
        "title": "KT 1.4: The Black Death in Britain (1348–1350): Beliefs, Treatments & Consequences",
        "enquiryQuestion": "Why were medieval Britons powerless to stop the Black Death, and how did it change society?",
        "keyTopic": "Part 1 (KT1): Medicine Stands Still, c1000–c1500",
        "stages": [
          "Arrival & Symptoms of the Black Death",
          "Beliefs About Causes: God, Planets & Miasma",
          "Supernatural Responses: Flagellants & Prayer",
          "Treatments & Prevention: Posies & Quarantine",
          "Social, Economic & Public Health Impact"
        ],
        "examFocus": "AQA Paper 2A Q1: Source Utility (8m) • AQA Paper 2A Q4: Factor Evaluation Essay (16m + 4 SPaG)"
      },
      {
        "num": 5,
        "title": "KT 2.1: Challenging Galen: Vesalius, Ambroise Paré & William Harvey’s Circulation of Blood",
        "enquiryQuestion": "Why did Renaissance breakthroughs transform medical knowledge faster than everyday medical cures?",
        "keyTopic": "Part 2 (KT2): The Beginnings of Change, c1500–c1800",
        "stages": [
          "Renaissance, Print & the Royal Society",
          "Andreas Vesalius & the Anatomical Revolution",
          "Ambroise Paré & Battlefield Surgery",
          "William Harvey & Blood Circulation",
          "Limits of Renaissance Change on Everyday Care"
        ],
        "examFocus": "AQA Paper 2A Q2: Significance Over Time (8m) • AQA Paper 2A Q3: Cross-Period Comparison (8m)"
      },
      {
        "num": 6,
        "title": "KT 2.2: Dealing with Disease: Great Plague of 1665, Quackery & Voluntary Hospitals (Thomas Coram)",
        "enquiryQuestion": "How much had everyday medical treatments and hospitals really changed between 1348 and the 1750s?",
        "keyTopic": "Part 2 (KT2): The Beginnings of Change, c1500–c1800",
        "stages": [
          "Traditional vs New Treatments & Sydenham",
          "Quackery & Patent Medicines",
          "The Great Plague of London (1665)",
          "The Lord Mayor’s Orders & Strict Quarantine",
          "Voluntary Hospitals: Guy’s & Foundling Hospital"
        ],
        "examFocus": "AQA Paper 2A Q1: Source Utility (8m) • AQA Paper 2A Q3: Cross-Period Comparison (8m)"
      },
      {
        "num": 7,
        "title": "KT 2.3: Scientific Surgery & Enlightenment Practice: John Hunter & Changing Medical Training",
        "enquiryQuestion": "How did John Hunter turn eighteenth-century surgery from a rough craft into a respected science?",
        "keyTopic": "Part 2 (KT2): The Beginnings of Change, c1500–c1800",
        "stages": [
          "Rising Status & Training of Surgeons",
          "John Hunter’s Scientific Surgery",
          "Hunter’s Anatomical Collections & Cadavers",
          "Training a Generation of British Surgeons",
          "Limits of 18th-Century Surgery & Exclusion"
        ],
        "examFocus": "AQA Paper 2A Q1: Source Utility (8m) • AQA Paper 2A Q2: Significance Over Time (8m)"
      },
      {
        "num": 8,
        "title": "KT 2.4: Prevention of Disease: Edward Jenner, Smallpox Vaccination & Public Opposition",
        "enquiryQuestion": "Why did Edward Jenner’s smallpox vaccine face fierce opposition before transforming global health?",
        "keyTopic": "Part 2 (KT2): The Beginnings of Change, c1500–c1800",
        "stages": [
          "Smallpox & Lady Mary Wortley Montagu",
          "Edward Jenner’s 1796 Cowpox Vaccination",
          "Opposition to Vaccination: Doctors & Fear",
          "Parliament & the Royal Jennerian Society",
          "1853 Compulsory Act & Global Legacy"
        ],
        "examFocus": "AQA Paper 2A Q1: Source Utility (8m) • AQA Paper 2A Q4: Factor Evaluation Essay (16m + 4 SPaG)"
      },
      {
        "num": 9,
        "title": "KT 3.1: Fighting Pain & Infection: James Simpson (Chloroform), Joseph Lister & Aseptic Surgery",
        "enquiryQuestion": "Why did painless anaesthetics initially make Victorian surgery more deadly until Joseph Lister fought infection?",
        "keyTopic": "Part 3 (KT3): A Revolution in Medicine, c1800–c1900",
        "stages": [
          "Three Surgical Barriers & Early Anaesthetics",
          "Simpson, Chloroform, Greener & Victoria",
          "Joseph Lister & Carbolic Acid Antiseptics",
          "Opposition to Joseph Lister’s Methods",
          "Aseptic Operating Theatres & Women Doctors"
        ],
        "examFocus": "AQA Paper 2A Q1: Source Utility (8m) • AQA Paper 2A Q2: Significance Over Time (8m)"
      },
      {
        "num": 10,
        "title": "KT 3.2: The Germ Theory Revolution: Louis Pasteur, Robert Koch, Paul Ehrlich & Magic Bullets",
        "enquiryQuestion": "Why was the discovery of Germ Theory the greatest intellectual turning point in the history of medicine?",
        "keyTopic": "Part 3 (KT3): A Revolution in Medicine, c1800–c1900",
        "stages": [
          "Louis Pasteur’s Germ Theory (1861)",
          "Robert Koch’s Microbe Hunting (Anthrax, TB, Cholera)",
          "New Vaccines & Acceptance in Britain",
          "Paul Ehrlich & the First Magic Bullet",
          "Why Germ Theory Was a Turning Point — & Its Limits"
        ],
        "examFocus": "AQA Paper 2A Q2: Significance Over Time (8m) • AQA Paper 2A Q3: Cross-Period Comparison (8m)"
      },
      {
        "num": 11,
        "title": "KT 3.3: Industrial Towns, Cholera & John Snow’s Broad Street Pump (1854)",
        "enquiryQuestion": "Why did Victorian governments resist cleaning industrial slums even after Chadwick and John Snow proved the danger?",
        "keyTopic": "Part 3 (KT3): A Revolution in Medicine, c1800–c1900",
        "stages": [
          "Overcrowding & Back-to-Back Housing",
          "Cholera Epidemics & Laissez-Faire Attitudes",
          "Edwin Chadwick’s 1842 Sanitary Report",
          "The 1848 Public Health Act & Its Limits",
          "John Snow & the Broad Street Pump (1854)"
        ],
        "examFocus": "AQA Paper 2A Q1: Source Utility (8m) • AQA Paper 2A Q2: Significance Over Time (8m)"
      },
      {
        "num": 12,
        "title": "KT 3.4: Public Health Reform: The Great Stink, Joseph Bazalgette & the 1875 Public Health Act",
        "enquiryQuestion": "What finally forced the British government to abandon laissez-faire and clean Britain’s cities by 1875?",
        "keyTopic": "Part 3 (KT3): A Revolution in Medicine, c1800–c1900",
        "stages": [
          "The Great Stink of London (1858)",
          "Joseph Bazalgette’s London Sewer Network",
          "Germ Theory & the 1867 Reform Act",
          "The Compulsory 1875 Public Health Act",
          "The End of Laissez-Faire & Turning Point"
        ],
        "examFocus": "AQA Paper 2A Q1: Source Utility (8m) • AQA Paper 2A Q4: Factor Evaluation Essay (16m + 4 SPaG)"
      },
      {
        "num": 13,
        "title": "KT 4.1: Modern Pharmaceutical Breakthroughs: Fleming, Florey, Chain, Penicillin & Antibiotic Resistance",
        "enquiryQuestion": "How did chance, teamwork, and the Second World War turn penicillin into a global medical revolution?",
        "keyTopic": "Part 4 (KT4): Modern Medicine & the NHS, c1900–Present",
        "stages": [
          "Alexander Fleming’s Chance Discovery (1928)",
          "Howard Florey, Ernst Chain & the Oxford Team",
          "US Wartime Mass Production & D-Day",
          "The Pharmaceutical Industry & Drug Safety",
          "Antibiotic Resistance & Alternative Treatments"
        ],
        "examFocus": "AQA Paper 2A Q1: Source Utility (8m) • AQA Paper 2A Q2: Significance Over Time (8m)"
      },
      {
        "num": 14,
        "title": "KT 4.2: Impact of War & Technology: WWI/WWII Surgery (Gillies, McIndoe), X-Rays, DNA & Keyhole Surgery",
        "enquiryQuestion": "How did two world wars and modern technology transform diagnosis, surgery, and human survival?",
        "keyTopic": "Part 4 (KT4): Modern Medicine & the NHS, c1900–Present",
        "stages": [
          "WWI Surgery: X-Rays, Blood Banks & Shell Shock",
          "Plastic Surgery: Harold Gillies & Archibald McIndoe",
          "DNA, Genetics & Targeted Medicine",
          "Diagnostic Scanners & Radiation Therapy",
          "Transplants, Keyhole & Robotic Surgery"
        ],
        "examFocus": "AQA Paper 2A Q1: Source Utility (8m) • AQA Paper 2A Q4: Factor Evaluation Essay (16m + 4 SPaG)"
      },
      {
        "num": 15,
        "title": "KT 4.3: Welfare State Origins: Booth & Rowntree, Liberal Social Reforms (1906–11) & Beveridge Report (1942)",
        "enquiryQuestion": "How did poverty surveys and two world wars shift Britain from laissez-faire to the Welfare State?",
        "keyTopic": "Part 4 (KT4): Modern Medicine & the NHS, c1900–Present",
        "stages": [
          "Booth, Rowntree & the Boer War Crisis",
          "Liberal Reforms: School Meals & Pensions",
          "The 1911 National Insurance Act & Its Limits",
          "Impact of the Second World War on Welfare",
          "The 1942 Beveridge Report & the Five Giants"
        ],
        "examFocus": "AQA Paper 2A Q1: Source Utility (8m) • AQA Paper 2A Q3: Cross-Period Comparison (8m)"
      },
      {
        "num": 16,
        "title": "KT 4.4: Creation of the NHS (1948), Modern Public Health Debates & Weighing AQA’s 7 Factors",
        "enquiryQuestion": "How did the NHS transform British life after 1948, and which AQA factors shaped health most since c1000?",
        "keyTopic": "Part 4 (KT4): Modern Medicine & the NHS, c1900–Present",
        "stages": [
          "Aneurin Bevan, BMA Opposition & the NHS",
          "Immediate Impact of the NHS on British Health",
          "Rising Healthcare Costs & Ageing Population",
          "Modern Public Health: Smoking, Obesity & Epidemics",
          "Weighing AQA’s 7 Factors Across 1,000 Years"
        ],
        "examFocus": "AQA Paper 2A Q1: Source Utility (8m) • AQA Paper 2A Q4: Factor Evaluation Essay (16m + 4 SPaG)"
      }
    ]
  },
  "aqa_power_people": {
    "unitId": "aqa_power_people",
    "yearGroup": "GCSE (9–1)",
    "keyStage": "GCSE",
    "unitTitle": "Britain: Power and the people: c1170 to the present day",
    "specCode": "AQA Paper 2 Sec A (8145/2A/B)",
    "overarchingEnquiry": "How and why did the relationship between the citizen and the state in Britain change across 850 years from c1170 to the present day?",
    "textbookPdf": "/pdfs/aqa_power_people_textbook_part1.pdf",
    "workbookPdf": "/pdfs/aqa_power_people_pupil_workbook_part1.pdf",
    "enquiries": [
      {
        "num": 1,
        "title": "KT 1.1: Feudal Kingship, King John & the Road to Runnymede (c1170–1215)",
        "enquiryQuestion": "Why did baronial dissatisfaction with King John’s rule bring England to civil rebellion by June 1215?",
        "keyTopic": "Part 1: Challenging authority and feudalism",
        "stages": [
          "Feudalism & Kingship",
          "Normandy & John’s Rule",
          "Interdict & Bouvines",
          "Army of God Rebels",
          "Runnymede Resolution"
        ],
        "examFocus": "AQA Paper 2A AQA Paper 2A Q1 Source Utility (8m) • AQA Paper 2A AQA Paper 2A Q2 Significance (8m)"
      },
      {
        "num": 2,
        "title": "KT 1.2: Magna Carta: Terms, War & Short- and Long-Term Impact (1215–1225)",
        "enquiryQuestion": "Why did Magna Carta fail in 1215 yet grow into a lasting constitutional symbol?",
        "keyTopic": "Part 1: Challenging authority and feudalism",
        "stages": [
          "Terms of Magna Carta",
          "Clause 61 & Exclusion",
          "First Barons’ War",
          "Reissued Under Henry III",
          "Short & Long-Term Impact"
        ],
        "examFocus": "AQA Paper 2A AQA Paper 2A Q2 Significance (8m) • AQA Paper 2A AQA Paper 2A Q1 Source Utility (8m)"
      },
      {
        "num": 3,
        "title": "KT 1.3: Henry III, Simon de Montfort & the Origins of Parliament (1258–1265)",
        "enquiryQuestion": "Why was Simon de Montfort’s 1265 Parliament a turning point even after he died at Evesham?",
        "keyTopic": "Part 1: Challenging authority and feudalism",
        "stages": [
          "Henry III & Baronial Anger",
          "Provisions of Oxford",
          "Montfort Rules at Lewes",
          "Parliament of 1265",
          "Evesham & Long-Term Impact"
        ],
        "examFocus": "AQA Paper 2A AQA Paper 2A Q2 Significance (8m) • AQA Paper 2A AQA Paper 2A Q1 Source Utility (8m)"
      },
      {
        "num": 4,
        "title": "KT 1.4: The Peasants’ Revolt: Causes, Rebellion & Impact (1348–1381)",
        "enquiryQuestion": "How close did ordinary rebels come to shattering feudal serfdom during the 1381 Peasants’ Revolt?",
        "keyTopic": "Part 1: Challenging authority and feudalism",
        "stages": [
          "Plague & Wage Freeze",
          "Poll Tax & John Ball",
          "London & Mile End",
          "Smithfield & Tyler’s Death",
          "Impact of the Revolt"
        ],
        "examFocus": "AQA Paper 2A AQA Paper 2A Q3 Compare Events (8m) • AQA Paper 2A AQA Paper 2A Q1 Source Utility (8m)"
      },
      {
        "num": 5,
        "title": "KT 2.1: The Pilgrimage of Grace: Causes, Rising & Royal Reaction (1536–1537)",
        "enquiryQuestion": "Why did the 1536 Pilgrimage of Grace frighten Henry VIII so deeply before ending in execution?",
        "keyTopic": "Part 2: Challenging royal authority",
        "stages": [
          "Religious Anger in the North",
          "Mixed Causes & Aske’s Oath",
          "Implications for Royal Authority",
          "Henry VIII’s Deceit",
          "Retaliation & Impact"
        ],
        "examFocus": "AQA Paper 2A AQA Paper 2A Q1 Source Utility (8m) • AQA Paper 2A AQA Paper 2A Q2 Significance (8m)"
      },
      {
        "num": 6,
        "title": "KT 2.2: Causes of the English Revolution & Civil War (1603–1646)",
        "enquiryQuestion": "How did Charles I’s Divine Right spark Civil War and forge the New Model Army?",
        "keyTopic": "Part 2: Challenging royal authority",
        "stages": [
          "Divine Right vs Parliament",
          "Ship Money & Religion",
          "Grand Remonstrance & Raid",
          "The New Model Army",
          "Naseby Breaks Charles I"
        ],
        "examFocus": "AQA Paper 2A AQA Paper 2A Q2 Significance (8m) • AQA Paper 2A AQA Paper 2A Q1 Source Utility (8m)"
      },
      {
        "num": 7,
        "title": "KT 2.3: Political Radicalism, Charles I’s Trial & Cromwell’s Commonwealth (1646–1660)",
        "enquiryQuestion": "Why did the English Revolution execute a monarch and spark Leveller democracy—yet end with Restoration in 1660?",
        "keyTopic": "Part 2: Challenging royal authority",
        "stages": [
          "Putney Debates & Levellers",
          "Diggers & Radical Backlash",
          "Trial of Charles I",
          "Oliver Cromwell’s Republic",
          "Short & Long-Term Impact"
        ],
        "examFocus": "AQA Paper 2A AQA Paper 2A Q2 Significance (8m) • AQA Paper 2A AQA Paper 2A Q1 Source Utility (8m)"
      },
      {
        "num": 8,
        "title": "KT 2.4: The American Revolution & Right to Representation (1763–1783)",
        "enquiryQuestion": "Why did British colonists rebel over representation in 1776, and how did losing America reshape reform in Britain?",
        "keyTopic": "Part 2: Challenging royal authority",
        "stages": [
          "Taxation Without MPs",
          "Boston Clashes Escalate",
          "From Protest to War",
          "Independence & Paris Treaty",
          "Impact on Britain"
        ],
        "examFocus": "AQA Paper 2A AQA Paper 2A Q3 Compare Events (8m) • AQA Paper 2A AQA Paper 2A Q1 Source Utility (8m)"
      },
      {
        "num": 9,
        "title": "KT 3.1: Radical Protest & the Great Reform Act of 1832 (1789–1867)",
        "enquiryQuestion": "Did the 1832 Great Reform Act bring genuine democracy to Britain, or merely protect wealthy elites from revolution?",
        "keyTopic": "Part 3: Reform and reformers",
        "stages": [
          "Old Corruption & War Fear",
          "Peterloo Massacre",
          "Reform Crisis & Bristol",
          "Great Reform Act Terms",
          "Further Reform & 1867 Act"
        ],
        "examFocus": "AQA Paper 2A AQA Paper 2A Q2 Significance (8m) • AQA Paper 2A AQA Paper 2A Q1 Source Utility (8m)"
      },
      {
        "num": 10,
        "title": "KT 3.2: Chartism: Causes, Actions & Democratic Legacy (1836–1850s)",
        "enquiryQuestion": "Why did Chartism fail by 1848 yet see five of its Six Points become British law?",
        "keyTopic": "Part 3: Reform and reformers",
        "stages": [
          "Why Workers Turned Chartist",
          "Moral vs Physical Force",
          "Petitions & Newport Rising",
          "Kennington Common 1848",
          "Short & Long-Term Impact"
        ],
        "examFocus": "AQA Paper 2A AQA Paper 2A Q1 Source Utility (8m) • AQA Paper 2A AQA Paper 2A Q2 Significance (8m)"
      },
      {
        "num": 11,
        "title": "KT 3.3: Campaigning Groups: Anti-Slavery, Anti-Corn Law & Social Reform (1787–1875)",
        "enquiryQuestion": "Why did single-issue campaigning groups succeed where violent protests often failed in nineteenth-century Britain?",
        "keyTopic": "Part 3: Reform and reformers",
        "stages": [
          "Anti-Slavery Movement",
          "Anti-Corn Law League",
          "Factory Reformers",
          "Social Reformers",
          "Why Campaigns Won"
        ],
        "examFocus": "AQA Paper 2A AQA Paper 2A Q3 Compare Events (8m) • AQA Paper 2A AQA Paper 2A Q1 Source Utility (8m)"
      },
      {
        "num": 12,
        "title": "KT 3.4: Workers’ Movements & Trade Unionism (1824–1900)",
        "enquiryQuestion": "How did trade unionism survive Tolpuddle’s defeat to win national recognition through Matchgirls and Dockers by 1889?",
        "keyTopic": "Part 3: Reform and reformers",
        "stages": [
          "Early Unions & GNCTU",
          "Tolpuddle Martyrs",
          "New Model Unions",
          "Match Girls & Dockers’ Strikes",
          "Impact of Trade Unionism"
        ],
        "examFocus": "AQA Paper 2A AQA Paper 2A Q2 Significance (8m) • AQA Paper 2A AQA Paper 2A Q1 Source Utility (8m)"
      },
      {
        "num": 13,
        "title": "KT 4.1: Women’s Rights: Suffragists, Suffragettes & the Vote (1897–1928)",
        "enquiryQuestion": "Why did women finally win equal voting rights by 1928 after decades of peaceful and militant protest?",
        "keyTopic": "Part 4: Equality and rights",
        "stages": [
          "Why Women Wanted the Vote",
          "Peaceful NUWSS Suffragist Methods",
          "Pankhursts & Militant Suffragettes",
          "Police Repression & Hunger Strikes",
          "War Effort, 1918 & 1928 Acts"
        ],
        "examFocus": "AQA Paper 2A AQA Paper 2A Q1 Source Utility (8m) • AQA Paper 2A AQA Paper 2A Q2 Significance (8m)"
      },
      {
        "num": 14,
        "title": "KT 4.2: Women’s Rights: Progress Towards Equality (1945–Present)",
        "enquiryQuestion": "How far did women achieve equality during the second half of the 20th century?",
        "keyTopic": "Part 4: Equality and rights",
        "stages": [
          "Post-War Legal & Workplace Gaps",
          "Ford Dagenham Sewing Machinists Strike",
          "Landmark 1970s Equality Laws",
          "Grassroots Feminist Protest Movements",
          "Top Offices & Remaining Gaps"
        ],
        "examFocus": "AQA Paper 2A AQA Paper 2A Q2 Significance (8m) • AQA Paper 2A AQA Paper 2A Q3 Similarity/Difference (8m)"
      },
      {
        "num": 15,
        "title": "KT 4.3: Workers’ Rights: The 1926 General Strike & Trade Union Reform",
        "enquiryQuestion": "Why did the 1926 General Strike fail before Margaret Thatcher’s late 20th-century union reforms?",
        "keyTopic": "Part 4: Equality and rights",
        "stages": [
          "Coal Crisis & Red Friday",
          "Nine Days of National Stoppage",
          "Propaganda & 1927 Union Limits",
          "1970s Militancy & Grunwick Strike",
          "Thatcher Reforms & 1984–85 Miners"
        ],
        "examFocus": "AQA Paper 2A AQA Paper 2A Q1 Source Utility (8m) • AQA Paper 2A AQA Paper 2A Q3 Similarity/Difference (8m)"
      },
      {
        "num": 16,
        "title": "KT 4.4: Minority Rights: Multi-Racial Society, Brixton & Scarman (1948–Present)",
        "enquiryQuestion": "How did discrimination, grassroots protest, and the 1981 Brixton Riots drive minority rights reform across post-war Britain?",
        "keyTopic": "Part 4: Equality and rights",
        "stages": [
          "Windrush & Multi-Racial Society",
          "Boycotts & Race Relations Acts",
          "Sus Law & Mangrove Nine",
          "Operation Swamp & Brixton Riots",
          "Scarman Report & Later Reform"
        ],
        "examFocus": "AQA Paper 2A AQA Paper 2A Q2 Significance (8m) • AQA Paper 2A AQA Paper 2A Q4 Factor Essay (16m + 4 SPaG)"
      }
    ]
  },
  "aqa_migration_empires": {
    "unitId": "aqa_migration_empires",
    "yearGroup": "GCSE (9–1)",
    "keyStage": "GCSE",
    "unitTitle": "Britain: Migration, empires and the people: c790 to the present day",
    "specCode": "AQA Paper 2 Sec A (8145/2A/C)",
    "overarchingEnquiry": "How and why did migration, empires, and Britain’s global identity change across 1,200 years from c790 to the present day?",
    "textbookPdf": "/pdfs/aqa_migration_empires_textbook_part1.pdf",
    "workbookPdf": "/pdfs/aqa_migration_empires_pupil_workbook_part1.pdf",
    "enquiries": [
      {
        "num": 1,
        "title": "Invasion: Vikings, Danelaw and Alfred’s Wessex (c790–954)",
        "enquiryQuestion": "Why did Viking raids turn into permanent settlement, and how did Alfred’s Wessex reshape England?",
        "keyTopic": "Part 1: Conquered and conquerors",
        "stages": [
          "Coastal Raids and Longships",
          "Land Hunger and Conquest",
          "Alfred Survives the Crisis",
          "The Danelaw and Burhs",
          "Jorvik and English Unity"
        ],
        "examFocus": "AQA Paper 2A Q1: AO3 (8 marks): Utility of content + provenance/context. • AQA Paper 2A Q2: AO1 (2 marks) + AO2 (6 marks): Short-term and long-term significance."
      },
      {
        "num": 2,
        "title": "North Sea Empire & Norman Kingdom: Cnut, Emma and 1066 (1002–1087)",
        "enquiryQuestion": "Why was eleventh-century England pulled between a Scandinavian North Sea Empire and a Norman Kingdom?",
        "keyTopic": "Part 1: Conquered and conquerors",
        "stages": [
          "Cnut and North Sea Empire",
          "Emma of Normandy’s Bridge",
          "1066: Stamford Bridge to Hastings",
          "Norman Conquest and French Ties",
          "Domesday and New Migrants"
        ],
        "examFocus": "AQA Paper 2A Q1: AO3 (8 marks): Content + provenance + contextual knowledge. • AQA Paper 2A Q3: AO1 (4 marks) + AO2 (4 marks): Two explicit second-order comparisons."
      },
      {
        "num": 3,
        "title": "The Angevin Empire, Ireland and Losses Under King John (1154–1216)",
        "enquiryQuestion": "How did the Angevin Empire stretch from Scotland to Spain, and why did losing it transform Britain?",
        "keyTopic": "Part 1: Conquered and conquerors",
        "stages": [
          "Henry II and Angevin Reach",
          "Cross-Channel Trade and Finance",
          "Anglo-Norman Invasion of Ireland",
          "Loss of Normandy and Bouvines",
          "Magna Carta and Looking Inward"
        ],
        "examFocus": "AQA Paper 2A Q1: AO3 (8 marks): Content + provenance + contextual knowledge. • AQA Paper 2A Q2: AO1 (2 marks) + AO2 (6 marks): Short-term and long-term impact."
      },
      {
        "num": 4,
        "title": "The Birth of English Identity: The Hundred Years’ War (1337–1453)",
        "enquiryQuestion": "Why did England fight the Hundred Years’ War, and how did defeat spark the birth of English identity?",
        "keyTopic": "Part 1: Conquered and conquerors",
        "stages": [
          "Wool Trade, Crécy and Calais",
          "Henry V and Agincourt (1415)",
          "Joan of Arc and 1453 Defeat",
          "Parliament and English Cloth",
          "Language and English Nationhood"
        ],
        "examFocus": "AQA Paper 2A Q4: AO1 (8m) + AO2 (8m) + SPaG (4m): Weighing 7 spec factors across multiple Part 1 topics."
      },
      {
        "num": 5,
        "title": "Sugar and the Caribbean: Piracy, John Hawkins and the Slave Trade (c1550–1750)",
        "enquiryQuestion": "How did Tudor piracy turn into the Barbados sugar economy and Britain’s slave trade?",
        "keyTopic": "Part 2: Looking west",
        "stages": [
          "Piracy and John Hawkins (1562)",
          "Sugar Settlements in Barbados",
          "Middle Passage and Resistance",
          "Economic Impact on British Ports",
          "Sugar, Diet and Black Britain"
        ],
        "examFocus": "AQA Paper 2A Q1: AO3 (8 marks): Content + provenance + contextual knowledge. • AQA Paper 2A Q2: AO1 (2 marks) + AO2 (6 marks): Short-term and long-term impact."
      },
      {
        "num": 6,
        "title": "Colonisation in North America: Raleigh, Jamestown and the Pilgrim Fathers (1584–c1750)",
        "enquiryQuestion": "Why did early North American colonies nearly fail, and how did commodities and migrants make them thrive?",
        "keyTopic": "Part 2: Looking west",
        "stages": [
          "Raleigh and Roanoke’s Failure",
          "Jamestown and Chief Powhatan",
          "Tobacco and Trade Commodities",
          "Pilgrim Fathers and Massachusetts",
          "Indentured Servants to Slavery"
        ],
        "examFocus": "AQA Paper 2A Q1: AO3 (8 marks): Content + provenance + contextual knowledge. • AQA Paper 2A Q3: AO1 (4 marks) + AO2 (4 marks): Two explicit second-order comparisons."
      },
      {
        "num": 7,
        "title": "The War of Independence and Loss of the American Colonies (1754–1783)",
        "enquiryQuestion": "Why did Britain lose the American War of Independence, and did 1783 destroy British imperial power?",
        "keyTopic": "Part 2: Looking west",
        "stages": [
          "Debt, Stamp Act and Proclamation",
          "Boston Outrage and Thomas Paine",
          "Saratoga Brings In France (1777)",
          "Loyalists and Yorktown Defeat (1781)",
          "1783 Peace and Empire’s Second Act"
        ],
        "examFocus": "AQA Paper 2A Q1: AO3 (8 marks): Content + provenance + contextual knowledge. • AQA Paper 2A Q2: AO1 (2 marks) + AO2 (6 marks): Short-term and long-term impact."
      },
      {
        "num": 8,
        "title": "Migrants to and from Britain: Huguenots, Ulster Plantations and Highland Clearances (c1600–c1815)",
        "enquiryQuestion": "Why did early modern migrants enter Britain, settle Ulster, and leave the Scottish Highlands?",
        "keyTopic": "Part 2: Looking west",
        "stages": [
          "1685 Huguenot Flight to Britain",
          "Spitalfields Silk and Finance",
          "The Ulster Plantations (1609)",
          "Culloden Breaks Highland Clans",
          "Highland Clearances and Sheep"
        ],
        "examFocus": "AQA Paper 2A Q4: AO1 (8m) + AO2 (8m) + SPaG (4m): Cross-era thematic essay comparing >= 2 Parts."
      },
      {
        "num": 9,
        "title": "Expansion in India: The East India Company, Robert Clive and Warren Hastings (1600–1856)",
        "enquiryQuestion": "How did the East India Company build an Indian empire under Robert Clive and Warren Hastings?",
        "keyTopic": "Part 3: Expansion and empire",
        "stages": [
          "East India Company Forts & Sepoys",
          "Robert Clive and Plassey (1757)",
          "Warren Hastings and Nabob Scandals",
          "India Act and Subsidiary Alliances",
          "Economic Shift: Dhaka to Lancashire"
        ],
        "examFocus": "AQA Paper 2A Q1: AO3 (8 marks): Content + provenance + contextual knowledge. • AQA Paper 2A Q3: AO1 (4 marks) + AO2 (4 marks): Two explicit second-order comparisons."
      },
      {
        "num": 10,
        "title": "The Indian Rebellion (1857): Causes, Impact and the British Raj (1848–1900)",
        "enquiryQuestion": "What caused the 1857 Indian Rebellion, and how did crushing it transform British rule in India?",
        "keyTopic": "Part 3: Expansion and empire",
        "stages": [
          "Dalhousie and Deep Grievances",
          "Enfield Cartridges and Meerut (1857)",
          "Rani Lakshmibai and Bloody War",
          "Queen Victoria’s 1858 British Raj",
          "Railways, Famines and 1885 Congress"
        ],
        "examFocus": "AQA Paper 2A Q1: AO3 (8 marks): Content + provenance + contextual knowledge. • AQA Paper 2A Q2: AO1 (2 marks) + AO2 (6 marks): Short-term and long-term impact."
      },
      {
        "num": 11,
        "title": "Expansion in Africa: Scramble, Cecil Rhodes, the Boer War and Propaganda (c1800–1902)",
        "enquiryQuestion": "Why did Britain join the Scramble for Africa, and how did the Boer War shatter imperial confidence?",
        "keyTopic": "Part 3: Expansion and empire",
        "stages": [
          "Trade, Egypt and Suez (1869–82)",
          "Berlin Conference & Scramble (1884)",
          "Cecil Rhodes and South African Gold",
          "The Boer War (1899–1902) Crisis",
          "Social Darwinism & Propaganda"
        ],
        "examFocus": "AQA Paper 2A Q1: AO3 (8 marks): Content + provenance + contextual knowledge. • AQA Paper 2A Q3: AO1 (4 marks) + AO2 (4 marks): Two explicit second-order comparisons."
      },
      {
        "num": 12,
        "title": "Victorian Migration: Irish, Jewish, Convict Transportation and Asians in Africa (c1800–1905)",
        "enquiryQuestion": "Why did millions migrate within Britain, flood into Victorian cities, or sail across the Empire after 1800?",
        "keyTopic": "Part 3: Expansion and empire",
        "stages": [
          "Rural-to-Urban Shift Inside Britain",
          "Irish Famine Migration to Ports",
          "Jewish Refugees and the 1905 Aliens Act",
          "Transportation to Botany Bay (1788)",
          "Indentured Indians in East & South Africa"
        ],
        "examFocus": "AQA Paper 2A Q4: AO1 (8m) + AO2 (8m) + SPaG (4m): Cross-era essay across Parts 2 & 3 weighing all 7 factors."
      },
      {
        "num": 13,
        "title": "The End of Empire: World Wars, Suez, Gandhi, Nkrumah and Kenyatta (1914–1965)",
        "enquiryQuestion": "Why did Britain’s global empire collapse so rapidly between 1945 and 1965?",
        "keyTopic": "Part 4: Britain in the 20th century",
        "stages": [
          "Two World Wars Bankrupt Empire",
          "Gandhi and 1947 Indian Partition",
          "The 1956 Suez Humiliation",
          "Kwame Nkrumah Wins Freedom in Ghana",
          "Jomo Kenyatta and Kenya (1963)"
        ],
        "examFocus": "AQA Paper 2A Q1: AO3 (8 marks): Content + provenance + contextual knowledge. • AQA Paper 2A Q2: AO1 (2 marks) + AO2 (6 marks): Short-term and long-term impact."
      },
      {
        "num": 14,
        "title": "Legacy of Empire: Windrush, Claudia Jones and Migration from Asia and Africa (1948–1979)",
        "enquiryQuestion": "Why did Commonwealth citizens migrate to post-war Britain, and how did they reshape British life despite racism?",
        "keyTopic": "Part 4: Britain in the 20th century",
        "stages": [
          "Windrush and the 1948 Nationality Act",
          "Colour Bar and Claudia Jones",
          "Bristol Boycott and Race Laws",
          "South Asians & Idi Amin’s Uganda (1972)",
          "Jayaben Desai and Equal Status"
        ],
        "examFocus": "AQA Paper 2A Q1: AO3 (8 marks): Content + provenance + contextual knowledge. • AQA Paper 2A Q3: AO1 (4 marks) + AO2 (4 marks): Two explicit second-order comparisons."
      },
      {
        "num": 15,
        "title": "Legacy of Empire: The Commonwealth and the Falklands War (1949–1999)",
        "enquiryQuestion": "Why did Empire become the Commonwealth, and how did the 1982 Falklands War shape Britain?",
        "keyTopic": "Part 4: Britain in the 20th century",
        "stages": [
          "1949 Declaration Launches Commonwealth",
          "Apartheid Disputes and Post-Colonial Voice",
          "Argentina Invades Falklands (April 1982)",
          "High-Cost Victory at Sea and Stanley",
          "1983 Election Bounce and 1997 Handover"
        ],
        "examFocus": "AQA Paper 2A Q1: AO3 (8 marks): Content + provenance + contextual knowledge. • AQA Paper 2A Q2: AO1 (2 marks) + AO2 (6 marks): Short-term and long-term impact."
      },
      {
        "num": 16,
        "title": "Britain and Europe: Cold War, EU Membership and Modern Migration (1945–Present)",
        "enquiryQuestion": "How did Britain’s relationship with Europe evolve from 1945 to Brexit, and how has modern migration reshaped Britain?",
        "keyTopic": "Part 4: Britain in the 20th century",
        "stages": [
          "WWII Poles to 1973 EEC Entry",
          "Fall of Berlin Wall and Maastricht EU",
          "Post-2004 European Workers in Britain",
          "Non-European Migrants and Global Crisis",
          "The 2016 Brexit Pivot and Full Arc"
        ],
        "examFocus": "AQA Paper 2A Q4: AO1 (8m) + AO2 (8m) + SPaG (4m): Full synoptic essay comparing at least two (ideally three–four) historical parts."
      }
    ]
  },
  "aqa_elizabethan_england": {
    "unitId": "aqa_elizabethan_england",
    "yearGroup": "GCSE (9–1)",
    "keyStage": "GCSE",
    "unitTitle": "Elizabethan England, c1568–1603",
    "specCode": "AQA Paper 2 Sec B (8145/2B/C)",
    "overarchingEnquiry": "How effectively did Queen Elizabeth I govern England, manage social and economic change, and overcome religious and foreign crises between c1568 and 1603?",
    "textbookPdf": "/pdfs/aqa_elizabethan_england_textbook.pdf",
    "workbookPdf": "/pdfs/aqa_elizabethan_england_pupil_workbook.pdf",
    "enquiries": [
      {
        "num": 1,
        "title": "KT 1.1: Elizabeth I’s Background, Royal Court, Patronage & Key Ministers",
        "enquiryQuestion": "How did Queen Elizabeth I use her court, patronage, and ministers to rule England?",
        "keyTopic": "Part 1 (KT1): Elizabeth’s Court and Parliament, c1568–1603",
        "stages": [
          "Elizabeth’s Background & Character",
          "Court Life, Patronage & Royal Progresses",
          "William Cecil (Lord Burghley) & Christopher Hatton",
          "Francis Walsingham & Robert Dudley (Earl of Leicester)",
          "Controlled Balance Among Ministers"
        ],
        "examFocus": "AQA Paper 2B Q1: Interpretation Plausibility (8m) • Q2: Importance (8m) • Q3: Narrative Account (8m)"
      },
      {
        "num": 2,
        "title": "KT 1.2: The Privy Council, Parliament & Local Government",
        "enquiryQuestion": "How smoothly did Elizabeth I work with her Privy Council, Parliament, and local officials?",
        "keyTopic": "Part 1 (KT1): Elizabeth’s Court and Parliament, c1568–1603",
        "stages": [
          "The Privy Council’s Role & Daily Government",
          "Elizabeth & Parliament: Taxation & Cooperation",
          "Clashes Over Freedom of Speech & Royal Prerogative",
          "The Monopolies Crisis & Parliament’s Growing Voice",
          "Local Government: Lords Lieutenant & Justices of the Peace"
        ],
        "examFocus": "AQA Paper 2B Q1: Interpretation Plausibility (8m) • Q2: Importance (8m) • Q3: Narrative Account (8m)"
      },
      {
        "num": 3,
        "title": "KT 1.3: Difficulties of a Female Ruler: Marriage, Suitors & Propaganda",
        "enquiryQuestion": "Why did remaining unmarried pose grave dangers to Elizabeth I—and how did she turn it into strength?",
        "keyTopic": "Part 1 (KT1): Elizabeth’s Court and Parliament, c1568–1603",
        "stages": [
          "The Difficulties of a Female Ruler & Succession Fear",
          "Early Suitors: Philip II of Spain & Robert Dudley",
          "The French Courtship: Francis, Duke of Anjou",
          "The Virgin Queen & Royal Propaganda",
          "Turning Marriage Diplomacy into Foreign Leverage"
        ],
        "examFocus": "AQA Paper 2B Q1: Interpretation Plausibility (8m) • Q2: Importance (8m) • Q3: Narrative Account (8m)"
      },
      {
        "num": 4,
        "title": "KT 1.4: Factional Rivalry, Essex’s Rebellion (1601) & Late Elizabethan Rule",
        "enquiryQuestion": "Did factional rivalry and Essex’s Rebellion expose weakness at the end of Elizabeth’s reign?",
        "keyTopic": "Part 1 (KT1): Elizabeth’s Court and Parliament, c1568–1603",
        "stages": [
          "Declining Prestige & Loss of the Old Ministers",
          "Factional Rivalry: Robert Cecil vs Earl of Essex",
          "Disaster in Ireland & Loss of Sweet Wines Monopoly",
          "Essex’s Rebellion (February 1601)",
          "The Golden Speech & Strength of Late Elizabethan Authority"
        ],
        "examFocus": "AQA Paper 2B Q1: Interpretation Plausibility (8m) • Q2: Importance (8m) • Q3: Narrative Account (8m)"
      },
      {
        "num": 5,
        "title": "KT 2.1: A ‘Golden Age’? Living Standards, Gentry & the Great Rebuilding",
        "enquiryQuestion": "Was Elizabeth I’s reign really a ‘Golden Age’ for everyone in England?",
        "keyTopic": "Part 2 (KT2): Life in Elizabethan Times",
        "stages": [
          "The Great Chain of Being & Living Standards",
          "Growing Prosperity, Fashions & the Rise of the Gentry",
          "The Great Rebuilding, Robert Smythson & Hardwick Hall",
          "Education, Grammar Schools & Expanding Universities",
          "The ‘Golden Age’ Debate: Myth vs Reality"
        ],
        "examFocus": "AQA Paper 2B Q1: Interpretation Plausibility (8m) • Q2: Importance (8m) • Q3: Narrative Account (8m)"
      },
      {
        "num": 6,
        "title": "KT 2.2: Culture, Pastimes & the Elizabethan Theatre",
        "enquiryQuestion": "Why did the Elizabethan theatre flourish despite fierce opposition?",
        "keyTopic": "Part 2 (KT2): Life in Elizabethan Times",
        "stages": [
          "Everyday Pastimes, Music & Blood Sports",
          "Birth of Permanent Theatres & the Globe",
          "Inside the Theatre: Stagecraft & Affordable Audiences",
          "William Shakespeare, Acting Companies & Noble Patrons",
          "Attitudes to the Theatre: Court Support vs Bitter Opposition"
        ],
        "examFocus": "AQA Paper 2B Q1: Interpretation Plausibility (8m) • Q2: Importance (8m) • Q3: Narrative Account (8m)"
      },
      {
        "num": 7,
        "title": "KT 2.3: Poverty, Attitudes to the Poor & the 1601 Poor Law",
        "enquiryQuestion": "Why did poverty grow so sharply under Elizabeth I, and how did attitudes shift by 1601?",
        "keyTopic": "Part 2 (KT2): Life in Elizabethan Times",
        "stages": [
          "Population Growth, Inflation & Bad Harvests",
          "Enclosure, Cloth Troubles & the Dissolution Legacy",
          "Attitudes to the Poor: Vagabondage, Pamphlets & Fear",
          "Local Innovation: Norwich, Ipswich & Private Charity",
          "Government Action & the 1601 Elizabethan Poor Law"
        ],
        "examFocus": "AQA Paper 2B Q1: Interpretation Plausibility (8m) • Q2: Importance (8m) • Q3: Narrative Account (8m)"
      },
      {
        "num": 8,
        "title": "KT 2.4: English Sailors: Hawkins, Drake, Raleigh & Global Trade",
        "enquiryQuestion": "What drove Elizabethan English sailors across the globe—trade, plunder, empire, or slavery?",
        "keyTopic": "Part 2 (KT2): Life in Elizabethan Times",
        "stages": [
          "Motives, Printing & Improved Ship Technology",
          "John Hawkins & England’s Entry into the Transatlantic Slave Trade",
          "Francis Drake’s Circumnavigation (1577–1580) & Privateering",
          "Walter Raleigh & the Failed Roanoke Colonies",
          "Global Trading Companies & the East India Company (1600)"
        ],
        "examFocus": "AQA Paper 2B Q1: Interpretation Plausibility (8m) • Q2: Importance (8m) • Q3: Narrative Account (8m)"
      },
      {
        "num": 9,
        "title": "KT 3.1: Religious Matters: The Middle Way, Jesuits & Catholic Threat",
        "enquiryQuestion": "How serious a threat did English and foreign Catholics pose to Elizabeth I?",
        "keyTopic": "Part 3 (KT3): Troubles at Home and Abroad",
        "stages": [
          "Elizabeth’s ‘Middle Way’ Religious Settlement",
          "The Northern Rebellion (1569) & Durham Cathedral",
          "Elizabeth’s Excommunication: The 1570 Papal Bull",
          "Seminary Priests & Jesuit Missionaries: Edmund Campion",
          "Recusancy Fines, Repression & Divided Catholic Loyalties"
        ],
        "examFocus": "AQA Paper 2B Q1: Interpretation Plausibility (8m) • Q2: Importance (8m) • Q3: Narrative Account (8m)"
      },
      {
        "num": 10,
        "title": "KT 3.2: The Puritan Challenge: Grindal, Whitgift & Limits of Dissent",
        "enquiryQuestion": "Why did Elizabeth I clash with Puritans—and why did the Puritan challenge fail to change her Church?",
        "keyTopic": "Part 3 (KT3): Troubles at Home and Abroad",
        "stages": [
          "Puritan Beliefs & Demands",
          "Early Clashes: Vestments Controversy & Matthew Parker",
          "Prophesyings & the Suspension of Archbishop Grindal",
          "Archbishop John Whitgift’s Crackdown & Three Articles",
          "Separatists, Marprelate Tracts & Limits of the Puritan Threat"
        ],
        "examFocus": "AQA Paper 2B Q1: Interpretation Plausibility (8m) • Q2: Importance (8m) • Q3: Narrative Account (8m)"
      },
      {
        "num": 11,
        "title": "KT 3.3: Mary, Queen of Scots: Arrival, Plots, Walsingham & Execution",
        "enquiryQuestion": "Why was Mary, Queen of Scots such a deadly danger to Elizabeth I—and why did it take 19 years to execute her?",
        "keyTopic": "Part 3 (KT3): Troubles at Home and Abroad",
        "stages": [
          "Mary’s Arrival in England & Elizabeth’s Terrible Dilemma",
          "The Ridolfi Plot (1571) & Execution of Norfolk",
          "The Throckmorton Plot (1583) & Bond of Association",
          "Walsingham’s Trap & the Babington Plot (1586)",
          "Trial, Execution at Fotheringhay (1587) & Impact"
        ],
        "examFocus": "AQA Paper 2B Q1: Interpretation Plausibility (8m) • Q2: Importance (8m) • Q3: Narrative Account (8m)"
      },
      {
        "num": 12,
        "title": "KT 3.4: Conflict with Spain & the Spanish Armada (1585–1588)",
        "enquiryQuestion": "Why did war break out with Spain—and how did England defeat Philip II’s 1588 Armada?",
        "keyTopic": "Part 3 (KT3): Troubles at Home and Abroad",
        "stages": [
          "Reasons for Conflict: Trade, Religion & the Netherlands",
          "Philip II’s Invasion Plan & Drake’s Cadiz Raid (1587)",
          "Channel Crescent Formation & the Calais Fireships",
          "Battle of Gravelines, Tilbury Speech & Atlantic Storms",
          "Why England Won & Significance of Victory"
        ],
        "examFocus": "AQA Paper 2B Q1: Interpretation Plausibility (8m) • Q2: Importance (8m) • Q3: Narrative Account (8m)"
      },
      {
        "num": 13,
        "title": "KT 4.1: Historic Environment Studio Hub — Armada, Kenilworth & Burghley’s Almshouses",
        "enquiryQuestion": "How do historic sites and battlefields illuminate the culture, values, and power of Elizabethan England?",
        "keyTopic": "Part 4 (KT4): The Historic Environment of Elizabethan England",
        "stages": [
          "Mastering the Five Historic Environment Lenses",
          "2027 Specified Site: The Spanish Armada (English Channel & North Sea)",
          "2028 Specified Site: Kenilworth Castle (Warwickshire)",
          "2029 Specified Site: Lord Burghley’s Almshouses (Stamford)",
          "Answering Paper 2B Question 4 & Launching the Interactive Studio"
        ],
        "examFocus": "AQA Paper 2B Q4: Historic Environment Specified Site Essay (16m, 0 SPaG: 2027 Armada / 2028 Kenilworth / 2029 Burghley)"
      }
    ]
  },
  "aqa_norman_england": {
    "unitId": "aqa_norman_england",
    "yearGroup": "GCSE (9–1)",
    "keyStage": "GCSE",
    "unitTitle": "Norman England, c1066–c1100",
    "specCode": "AQA Paper 2 Sec B (8145/2B/A)",
    "overarchingEnquiry": "How far did the Norman Conquest transform England’s kingship, society, law, Church, and landscape between c1066 and c1100?",
    "textbookPdf": "/pdfs/aqa_norman_england_textbook.pdf",
    "workbookPdf": "/pdfs/aqa_norman_england_pupil_workbook.pdf",
    "enquiries": [
      {
        "num": 1,
        "title": "KT 1.1: Causes of Norman Conquest — Claimants and Claims (1066)",
        "enquiryQuestion": "Why did Edward’s death trigger a four-way struggle for the English throne in 1066?",
        "keyTopic": "Part 1 (KT1): The Normans: conquest and control, c1066–c1100",
        "stages": [
          "Death of Edward the Confessor & Succession Crisis",
          "Edgar Ætheling: The Forgotten Blood Heir",
          "Harold Godwinson: Witan Choice vs Broken Oath",
          "Harald Hardrada: The Fierce Viking Claim",
          "William of Normandy’s Claim & Papal Blessing"
        ],
        "examFocus": "AQA Paper 2B Q1: Interpretation Plausibility (8m, 0 provenance) • Q2: Importance (8m) • Q3: Narrative Account (8m)"
      },
      {
        "num": 2,
        "title": "KT 1.2: Military Aspects — Stamford Bridge, Hastings & Tactics (1066)",
        "enquiryQuestion": "Why did Harold II win at Stamford Bridge yet fall three weeks later at Hastings?",
        "keyTopic": "Part 1 (KT1): The Normans: conquest and control, c1066–c1100",
        "stages": [
          "Battle of Stamford Bridge (25 Sept 1066)",
          "Pevensey Landing & Norman Castles",
          "Anglo-Saxon Shieldwall vs Norman Assault",
          "Cavalry, Archers & Feigned Retreats",
          "Death of Harold & Decisive Norman Victory"
        ],
        "examFocus": "AQA Paper 2B Q1: Interpretation Plausibility (8m) • Q2: Importance (8m) • Q3: Narrative Account (8m)"
      },
      {
        "num": 3,
        "title": "KT 1.3: Establishing Control — Harrying, Castles & Revolts (1067–1075)",
        "enquiryQuestion": "How did King William I turn military victory at Hastings into permanent mastery across England?",
        "keyTopic": "Part 1 (KT1): The Normans: conquest and control, c1066–c1100",
        "stages": [
          "Motte-and-Bailey Castles & Marcher Earldoms",
          "Early Revolts: Exeter, Edwin and Morcar",
          "Edgar Ætheling & The Harrying of the North",
          "Hereward the Wake & The Ely Fenland Stand",
          "The Revolt of the Earls & Execution of Waltheof"
        ],
        "examFocus": "AQA Paper 2B Q1: Interpretation Plausibility (8m) • Q2: Importance (8m) • Q3: Narrative Account (8m)"
      },
      {
        "num": 4,
        "title": "KT 1.4: William’s Government & William II’s Inheritance (1087–c1100)",
        "enquiryQuestion": "How did William I govern England, and how securely did William II Rufus rule?",
        "keyTopic": "Part 1 (KT1): The Normans: conquest and control, c1066–c1100",
        "stages": [
          "King William’s Leadership, Writs & Royal Treasury",
          "Patronage, Crown-Wearing & Royal Authority",
          "William’s Death & Divided Inheritance (1087)",
          "Bishop Odo’s 1088 Rebellion & Rufus’s Victory",
          "William II Rufus’s Rule to c1100 & New Forest Death"
        ],
        "examFocus": "AQA Paper 2B Q1: Interpretation Plausibility (8m) • Q2: Importance (8m) • Q3: Narrative Account (8m)"
      },
      {
        "num": 5,
        "title": "KT 2.1: Feudalism, Landholding, Lordship & Patronage (1066–c1100)",
        "enquiryQuestion": "How did feudal landholding and patronage replace the Anglo-Saxon aristocracy?",
        "keyTopic": "Part 2 (KT2): Life under the Normans",
        "stages": [
          "King, Tenants-in-Chief & Feudal Landholding",
          "Knights, Knight Service & Subinfeudation",
          "Peasants, Villeins & Manorial Duties",
          "Patronage, Primogeniture & Feudal Inheritance",
          "Replacement of the Anglo-Saxon Aristocracy"
        ],
        "examFocus": "AQA Paper 2B Q1: Interpretation Plausibility (8m) • Q2: Importance (8m) • Q3: Narrative Account (8m)"
      },
      {
        "num": 6,
        "title": "KT 2.2: Law, Justice, Forest Laws & the Domesday Book (1066–1086)",
        "enquiryQuestion": "How did Norman law courts, Forest laws, and Domesday strengthen royal control?",
        "keyTopic": "Part 2 (KT2): Life under the Normans",
        "stages": [
          "Continuity in Government, Courts & Trial by Ordeal",
          "Norman Legal Changes: Trial by Battle & Murdrum Fine",
          "Forest Laws: Purpose, Impact & Social Anger",
          "The Domesday Book (1085–1086): Purpose & Execution",
          "Domesday’s Significance for Royal Control"
        ],
        "examFocus": "AQA Paper 2B Q1: Interpretation Plausibility (8m) • Q2: Importance (8m) • Q3: Narrative Account (8m)"
      },
      {
        "num": 7,
        "title": "KT 2.3: Continuity & Change in Rural Villages (c1066–c1100)",
        "enquiryQuestion": "How far did Norman rule transform everyday life inside rural English villages?",
        "keyTopic": "Part 2 (KT2): Life under the Normans",
        "stages": [
          "Continuity in Open-Field Farming & Village Rhythms",
          "Peasant Work, Food & Seasonal Hardship",
          "Peasant Housing & Village Church Life",
          "Rising Rents, Lost Freedom & Regional Devastation",
          "Weighing Continuity vs Change in Rural England"
        ],
        "examFocus": "AQA Paper 2B Q1: Interpretation Plausibility (8m) • Q2: Importance (8m) • Q3: Narrative Account (8m)"
      },
      {
        "num": 8,
        "title": "KT 2.4: Norman Towns, Trade, Guilds & Social Consequences (c1066–c1100)",
        "enquiryQuestion": "How did towns, trade, stone architecture, and bilingual speech reshape English society?",
        "keyTopic": "Part 2 (KT2): Life under the Normans",
        "stages": [
          "The Growth of Norman Towns & Castle Boroughs",
          "Markets, Cross-Channel Trade & Commerce",
          "Craft Guilds & Burgage Tenure Freedom",
          "Stone Buildings & England’s First Jewish Townsfolk",
          "Language & Wide Social Consequences of Conquest"
        ],
        "examFocus": "AQA Paper 2B Q1: Interpretation Plausibility (8m) • Q2: Importance (8m) • Q3: Narrative Account (8m)"
      },
      {
        "num": 9,
        "title": "KT 3.1: The Anglo-Saxon Church & Archbishop Lanfranc’s Reforms (1066–1089)",
        "enquiryQuestion": "How did Archbishop Lanfranc reform and Normanise the English Church after 1066?",
        "keyTopic": "Part 3 (KT3): The Norman Church and monasticism",
        "stages": [
          "The Late Anglo-Saxon Church & Norman Criticism",
          "Fall of Archbishop Stigand & Normanisation of Bishops",
          "Archbishop Lanfranc’s Moral & Administrative Reforms",
          "Councils, Synods & Separate Church Courts",
          "Urban Sees & Canterbury Primacy Over York (1072)"
        ],
        "examFocus": "AQA Paper 2B Q1: Interpretation Plausibility (8m) • Q2: Importance (8m) • Q3: Narrative Account (8m)"
      },
      {
        "num": 10,
        "title": "KT 3.2: Cathedrals, Romanesque Architecture, Wealth & Education (1070–c1100)",
        "enquiryQuestion": "How did Romanesque cathedrals, Church wealth, and Latin education transform England?",
        "keyTopic": "Part 3 (KT3): The Norman Church and monasticism",
        "stages": [
          "Wealth & Political Role of the Norman Church",
          "Monumental Cathedral-Building Programmes",
          "Romanesque Architecture: Arches, Piers & Vaults",
          "Diocesan Administration & Everyday Parish Priests",
          "Changes in Education & Cathedral Schools"
        ],
        "examFocus": "AQA Paper 2B Q1: Interpretation Plausibility (8m) • Q2: Importance (8m) • Q3: Narrative Account (8m)"
      },
      {
        "num": 11,
        "title": "KT 3.3: Crown, Papacy, William II Rufus & Archbishop Anselm (1073–c1100)",
        "enquiryQuestion": "Why did Crown–Papacy relations break into open conflict under William II Rufus and Anselm?",
        "keyTopic": "Part 3 (KT3): The Norman Church and monasticism",
        "stages": [
          "William I & Pope Gregory VII: Firm Royal Boundaries",
          "William II Rufus, Ranulf Flambard & Church Vacancies",
          "Anselm Becomes Reluctant Archbishop of Canterbury",
          "The Council of Rockingham (1095): King vs Pope",
          "Anselm’s Exile & The Investiture Controversy"
        ],
        "examFocus": "AQA Paper 2B Q1: Interpretation Plausibility (8m) • Q2: Importance (8m) • Q3: Narrative Account (8m)"
      },
      {
        "num": 12,
        "title": "KT 3.4: Norman Monasticism, Cluniac Orders & Monastic Life (1070–c1100)",
        "enquiryQuestion": "How did Norman rule transform English monasteries, Cluniac devotion, and Latin learning?",
        "keyTopic": "Part 3 (KT3): The Norman Church and monasticism",
        "stages": [
          "Reform of Monasteries & Replacement of Anglo-Saxon Abbots",
          "Growth of Benedictine Houses & Cluniac Orders",
          "Lanfranc’s Monastic Constitutions & Strict Discipline",
          "Monastic Daily Life, Charity & Healthcare",
          "Monastic Learning, Schools & Shift to Latin Usage"
        ],
        "examFocus": "AQA Paper 2B Q1: Interpretation Plausibility (8m) • Q2: Importance (8m) • Q3: Narrative Account (8m)"
      },
      {
        "num": 13,
        "title": "KT 4.1: Historic Environment Studio Hub — Hastings, White Tower & Castle Acre",
        "enquiryQuestion": "How do Norman battlefields, stone keeps, and priories illuminate conquest, control, and monasticism?",
        "keyTopic": "Part 4 (KT4): The historic environment of Norman England",
        "stages": [
          "Mastering the Five Historic Environment Lenses",
          "2027 Specified Site: The Battle of Hastings (1066)",
          "2028 Specified Site: The White Tower, London",
          "2029 Specified Site: Castle Acre Priory, Norfolk",
          "Answering Paper 2B Question 4 & Launching the Studio"
        ],
        "examFocus": "AQA Paper 2B Q4: Historic Environment Specified Site Essay (16m, 0 SPaG: 2027 Battle of Hastings / 2028 White Tower / 2029 Castle Acre Priory)"
      }
    ]
  },
  "warfare_british_society": {
    "unitId": "warfare_british_society",
    "yearGroup": "GCSE (9–1)",
    "keyStage": "GCSE",
    "title": "Edexcel Paper 1 (Option 12): Warfare and British society, c1250–present & London and the Second World War, 1939–45",
    "subtitle": "Medieval Longbows & Falkirk/Agincourt, New Model Army & Naseby, Waterloo/Balaclava & Cardwell, Somme, Iraq 2003 & London Blitz (1HI0/12)",
    "overarchingEnquiry": "How has the nature and experience of warfare in Britain changed from c1250 to the present, and how did Londoners experience the Second World War (1939–45)?",
    "textbookPdf": "/pdfs/warfare_british_society_textbook_medieval.pdf",
    "workbookPdf": "/pdfs/warfare_british_society_pupil_workbook.pdf",
    "enquiries": [
      {
        "num": 1,
        "title": "KT 1.1: Medieval Army Composition, Weaponry & Decline of the Knight, c1250–c1500",
        "enquiryQuestion": "Why did infantry and longbowmen rise while the mounted knight declined between 1250 and 1500?",
        "disciplinaryFocus": "Paper 1 Section B Thematic (Q3 4m Compare, Q4 12m Explain Why, Q5/Q6 16m+4 SPaG)",
        "sources": "Source A: Medieval Manuscript Illuminating Royal Siege Operations; Source B: Jean Froissart Describes English Longbows at Crécy (1346); Source C: Excavated Medieval Iron Bodkin Arrowhead",
        "keyFigure": "Commanders, Soldiers & Civilians",
        "figureRole": "Historical Actor",
        "thematicStrand": "KT1: Medieval Warfare (c1250–c1500)",
        "vocabulary": [
          "Composition of the army",
          "Mounted knight",
          "Longbow",
          "Schiltrons",
          "Bodkin arrowhead",
          "Gunpowder"
        ]
      },
      {
        "num": 2,
        "title": "KT 1.2: Feudal Recruitment, Training & Impact on Civilians, c1250–c1500",
        "enquiryQuestion": "How were medieval armies recruited and trained, and why did campaigns bring heavy burdens to civilians?",
        "disciplinaryFocus": "Paper 1 Section B Thematic (Q3 4m Compare, Q4 12m Explain Why, Q5/Q6 16m+4 SPaG)",
        "sources": "Source A: Medieval Walled Defences of Caernarfon (c1283–1330); Source B: King Edward III Orders Compulsory Sunday Archery (1363); Source C: Northern English Villagers Petition Against Purveyance (1339)",
        "keyFigure": "Commanders, Soldiers & Civilians",
        "figureRole": "Historical Actor",
        "thematicStrand": "KT1: Medieval Warfare (c1250–c1500)",
        "vocabulary": [
          "Medieval feudal army",
          "Feudal duties",
          "Scutage",
          "Indentures",
          "Purveyance",
          "Army plunder"
        ]
      },
      {
        "num": 3,
        "title": "KT 1.3: Case Study — The Battle of Falkirk (22 July 1298)",
        "enquiryQuestion": "Why did Edward I’s English army defeat William Wallace’s Scots at the Battle of Falkirk in 1298?",
        "disciplinaryFocus": "Paper 1 Section B Thematic (Q3 4m Compare, Q4 12m Explain Why, Q5/Q6 16m+4 SPaG)",
        "sources": "Source A: Walter of Guisborough’s Chronicle on Edward’s Strategy (c1300); Source B: Memorial Statue of Guardian William Wallace; Source C: John of Fordun Blames Scottish Noble Treachery (c1380)",
        "keyFigure": "Commanders, Soldiers & Civilians",
        "figureRole": "Historical Actor",
        "thematicStrand": "KT1: Medieval Warfare (c1250–c1500)",
        "vocabulary": [
          "Battle of Falkirk (1298)",
          "William Wallace",
          "Edward I",
          "Combined arms",
          "Stalemate",
          "Scorched earth"
        ]
      },
      {
        "num": 4,
        "title": "KT 1.4: Case Study — The Battle of Agincourt (25 October 1415)",
        "enquiryQuestion": "How did Henry V’s smaller, exhausted English army crush France’s mighty host at Agincourt in 1415?",
        "disciplinaryFocus": "Paper 1 Section B Thematic (Q3 4m Compare, Q4 12m Explain Why, Q5/Q6 16m+4 SPaG)",
        "sources": "Source A: St. Albans Chronicle Depicting Agincourt Longbows & Stakes (c1420); Source B: French Eyewitness Jehan de Waurin on French Overcrowding (c1450); Source C: Memorial Stone on the Narrow Agincourt Battlefield Plain",
        "keyFigure": "Commanders, Soldiers & Civilians",
        "figureRole": "Historical Actor",
        "thematicStrand": "KT1: Medieval Warfare (c1250–c1500)",
        "vocabulary": [
          "Battle of Agincourt (1415)",
          "Henry V",
          "Harfleur",
          "Sharpened stakes",
          "Chivalry",
          "Men-at-arms"
        ]
      },
      {
        "num": 5,
        "title": "KT 2.1: Early Modern Weapons, Pike-and-Shot & the Standing Army, c1500–c1700",
        "enquiryQuestion": "How far did early modern weaponry and the development of a standing army transform English warfare by 1700?",
        "disciplinaryFocus": "Paper 1 Section B Thematic (Q3 4m Compare, Q4 12m Explain Why, Q5/Q6 16m+4 SPaG)",
        "sources": "Source A: Seventeenth-Century Siege Cannon & Artillery Carriage Woodcut; Source B: Humfrey Barwick Explains Why Muskets Beat Longbows (1594); Source C: King Charles II’s Royal Warrant for the Guards (1661)",
        "keyFigure": "Commanders, Soldiers & Civilians",
        "figureRole": "Historical Actor",
        "thematicStrand": "KT2: Early Modern Warfare (c1500–c1700)",
        "vocabulary": [
          "Musketeer",
          "Pikemen",
          "Dragoons",
          "Flintlock musket",
          "Standing army",
          "Socket bayonet"
        ]
      },
      {
        "num": 6,
        "title": "KT 2.2: Recruitment, Training & the New Model Army (c1500–c1700)",
        "enquiryQuestion": "Why was Parliament’s New Model Army created in 1645, and how did it change recruitment and training?",
        "disciplinaryFocus": "Paper 1 Section B Thematic (Q3 4m Compare, Q4 12m Explain Why, Q5/Q6 16m+4 SPaG)",
        "sources": "Source A: An Agreement of the People — Putney Soldier Demands (1647); Source B: Oliver Cromwell Defends Merit-Based Officers (September 1643); Source C: The Souldiers Pocket Bible Issued to Troops (1643)",
        "keyFigure": "Commanders, Soldiers & Civilians",
        "figureRole": "Historical Actor",
        "thematicStrand": "KT2: Early Modern Warfare (c1500–c1700)",
        "vocabulary": [
          "New Model Army",
          "Trained Bands",
          "Self-Denying Ordinance",
          "Ironsides",
          "Promotion on merit",
          "Putney Debates"
        ]
      },
      {
        "num": 7,
        "title": "KT 2.3: Civil War’s Impact on Civilians — Taxes, Requisitioning & Sieges, c1500–c1700",
        "enquiryQuestion": "Why did the English Civil Wars inflict heavier disruption, taxes, and requisitioning on civilians than earlier wars?",
        "disciplinaryFocus": "Paper 1 Section B Thematic (Q3 4m Compare, Q4 12m Explain Why, Q5/Q6 16m+4 SPaG)",
        "sources": "Source A: Wenceslaus Hollar’s Panorama of London Under Wartime Fortification (1647); Source B: Dorset Clubmen Petition Protesting Both Armies (1645); Source C: Mary Moore, Colchester Civilian Inside the 1648 Siege (1648)",
        "keyFigure": "Commanders, Soldiers & Civilians",
        "figureRole": "Historical Actor",
        "thematicStrand": "KT2: Early Modern Warfare (c1500–c1700)",
        "vocabulary": [
          "Requisitioning",
          "Free quarter",
          "Assessment tax",
          "Excise tax",
          "Clubmen",
          "Billeting"
        ]
      },
      {
        "num": 8,
        "title": "KT 2.4: Case Study — The Battle of Naseby (14 June 1645)",
        "enquiryQuestion": "Why did Parliament’s New Model Army destroy Charles I’s main field army at Naseby in 1645?",
        "disciplinaryFocus": "Paper 1 Section B Thematic (Q3 4m Compare, Q4 12m Explain Why, Q5/Q6 16m+4 SPaG)",
        "sources": "Source A: State Manuscript Letters — Analogous Evidence of Intercepted Intelligence; Source B: Sir Edward Walker (Royalist) on Hand-to-Hand Combat at Naseby (1645); Source C: Anthony van Dyck’s Triple Portrait of King Charles I",
        "keyFigure": "Commanders, Soldiers & Civilians",
        "figureRole": "Historical Actor",
        "thematicStrand": "KT2: Early Modern Warfare (c1500–c1700)",
        "vocabulary": [
          "Battle of Naseby (1645)",
          "Oliver Cromwell",
          "Prince Rupert",
          "Baggage train",
          "The King’s Cabinet Opened",
          "Sir Thomas Fairfax"
        ]
      },
      {
        "num": 9,
        "title": "KT 3.1: Industrialisation, Rifled Weaponry & the Decline of the Cavalry, c1700–c1900",
        "enquiryQuestion": "How did industrialisation transform weapons, transport, and the balance of armies between 1700 and 1900?",
        "disciplinaryFocus": "Paper 1 Section B Thematic (Q3 4m Compare, Q4 12m Explain Why, Q5/Q6 16m+4 SPaG)",
        "sources": "Source A: Engineering Diagram of Hiram Maxim’s Automatic Gun (c1884–1911); Source B: Sir William Howard Russell Reports Rifled Firepower at Balaclava (1854); Source C: British War Office Inquiry on Army Transport in Crimea (1855)",
        "keyFigure": "Commanders, Soldiers & Civilians",
        "figureRole": "Historical Actor",
        "thematicStrand": "KT3: 18th & 19th C. Warfare (c1700–c1900)",
        "vocabulary": [
          "Industrialisation",
          "Mass production of weapons",
          "Rifles",
          "Minié bullet",
          "Heavy artillery",
          "Decline of the cavalry"
        ]
      },
      {
        "num": 10,
        "title": "KT 3.2: Cardwell’s Army Reforms, Civilians & War Reporting, c1700–c1900",
        "enquiryQuestion": "How did Cardwell’s reforms professionalise the Victorian army, and how did newspaper reporting and photography change public attitudes?",
        "disciplinaryFocus": "Paper 1 Section B Thematic (Q3 4m Compare, Q4 12m Explain Why, Q5/Q6 16m+4 SPaG)",
        "sources": "Source A: British Infantry Digging Trenches During the Boer War (c1900); Source B: William Howard Russell Exposed Crimean Winter Neglect (Dec 1854); Source C: House of Commons Debate on Abolishing Commission Purchase (1871)",
        "keyFigure": "Commanders, Soldiers & Civilians",
        "figureRole": "Historical Actor",
        "thematicStrand": "KT3: 18th & 19th C. Warfare (c1700–c1900)",
        "vocabulary": [
          "Cardwell’s army reforms",
          "Professionalisation",
          "Purchase of commissions",
          "William Howard Russell",
          "Roger Fenton",
          "Jingoism"
        ]
      },
      {
        "num": 11,
        "title": "KT 3.3: Case Study — The Battle of Waterloo (18 June 1815)",
        "enquiryQuestion": "Why did the Duke of Wellington’s Allied army and Prussian allies defeat Napoleon at Waterloo in 1815?",
        "disciplinaryFocus": "Paper 1 Section B Thematic (Q3 4m Compare, Q4 12m Explain Why, Q5/Q6 16m+4 SPaG)",
        "sources": "Source A: Elizabeth Butler’s Painting of the 28th Foot in Square at Quatre Bras (1875); Source B: Ensign Rees Gronow Describes Life Inside a Waterloo Square (1815); Source C: Jacques-Louis David’s Portrait of Emperor Napoleon Bonaparte",
        "keyFigure": "Commanders, Soldiers & Civilians",
        "figureRole": "Historical Actor",
        "thematicStrand": "KT3: 18th & 19th C. Warfare (c1700–c1900)",
        "vocabulary": [
          "Battle of Waterloo (1815)",
          "Duke of Wellington",
          "Reverse slope",
          "Infantry square",
          "Hougoumont",
          "Marshal Blücher"
        ]
      },
      {
        "num": 12,
        "title": "KT 3.4: Case Study — The Battle of Balaclava (25 October 1854)",
        "enquiryQuestion": "Why did the Battle of Balaclava (1854) bring mixed triumph and the tragic Charge of the Light Brigade?",
        "disciplinaryFocus": "Paper 1 Section B Thematic (Q3 4m Compare, Q4 12m Explain Why, Q5/Q6 16m+4 SPaG)",
        "sources": "Source A: William Simpson’s Panorama Showing British Dead & Sick at Balaclava (1855); Source B: Lord Raglan’s Exact Written Fourth Order (25 October 1854); Source C: Portrait of Light Brigade Leader Lord Cardigan",
        "keyFigure": "Commanders, Soldiers & Civilians",
        "figureRole": "Historical Actor",
        "thematicStrand": "KT3: 18th & 19th C. Warfare (c1700–c1900)",
        "vocabulary": [
          "Battle of Balaclava (1854)",
          "Lord Raglan",
          "Thin Red Line",
          "Heavy Brigade",
          "Charge of the Light Brigade",
          "Purchase of commissions"
        ]
      },
      {
        "num": 13,
        "title": "KT 4.1: Modern Weapons, Specialised Corps & 21st-Century Guerrilla Warfare, c1900–present",
        "enquiryQuestion": "How did new technology, specialised logistics, and 21st-century guerrilla enemies transform modern British warfare?",
        "disciplinaryFocus": "Paper 1 Section B Thematic (Q3 4m Compare, Q4 12m Explain Why, Q5/Q6 16m+4 SPaG)",
        "sources": "Source A: Operation Trinity Atomic Test Fireball, July 1945; Source B: RAF Pilot Describes Channel Radar Guidance in 1940; Source C: British Army Bomb Disposal Officer in Helmand / Iraq (2007)",
        "keyFigure": "Commanders, Soldiers & Civilians",
        "figureRole": "Historical Actor",
        "thematicStrand": "KT4: Modern Warfare (c1900–present)",
        "vocabulary": [
          "Logistics corps",
          "Specialised bomb disposal units",
          "Chemical weapons",
          "Nuclear weapons",
          "Radar",
          "Guerrilla warfare"
        ]
      },
      {
        "num": 14,
        "title": "KT 4.2: Conscription, Women, Conscientious Objectors & Home Fronts, c1900–present",
        "enquiryQuestion": "Why did twentieth-century \"Total War\" pull all British civilians—including women and Conscientious Objectors—directly into wartime life?",
        "disciplinaryFocus": "Paper 1 Section B Thematic (Q3 4m Compare, Q4 12m Explain Why, Q5/Q6 16m+4 SPaG)",
        "sources": "Source A: WWI Conscientious Objectors Breaking Granite at Dyce Work Camp (1916); Source B: Munitions Worker Lilian Miles Recalls WWI Shell Filling (1917); Source C: Cold War Civil Defence Booklet — Protect and Survive (1980)",
        "keyFigure": "Commanders, Soldiers & Civilians",
        "figureRole": "Historical Actor",
        "thematicStrand": "KT4: Modern Warfare (c1900–present)",
        "vocabulary": [
          "Conscription",
          "National Service",
          "Conscientious Objectors",
          "Home Front",
          "Censorship",
          "Propaganda"
        ]
      },
      {
        "num": 15,
        "title": "KT 4.3: Case Study — The Western Front & Battle of the Somme (1916)",
        "enquiryQuestion": "Why did the Battle of the Somme (1916) become the deadliest British battle in history, and how far was General Haig to blame?",
        "disciplinaryFocus": "Paper 1 Section B Thematic (Q3 4m Compare, Q4 12m Explain Why, Q5/Q6 16m+4 SPaG)",
        "sources": "Source A: Soldier Wading Through Shell-Cratered Somme / Passchendaele Mud; Source B: Sergeant Charles Bartram’s Letter on the First Minute Over the Top (July 1916); Source C: Field Marshal Haig’s Diary Defending Somme Pressure (July–Nov 1916)",
        "keyFigure": "Commanders, Soldiers & Civilians",
        "figureRole": "Historical Actor",
        "thematicStrand": "KT4: Modern Warfare (c1900–present)",
        "vocabulary": [
          "Western Front",
          "War of attrition",
          "Battle of the Somme (1916)",
          "General Haig",
          "Creeping barrage",
          "Pals battalions"
        ]
      },
      {
        "num": 16,
        "title": "KT 4.4: Case Study — The Iraq War (2003)",
        "enquiryQuestion": "How did high-tech weaponry and surveillance win the 2003 Iraq invasion swiftly, yet struggle during the post-war occupation?",
        "disciplinaryFocus": "Paper 1 Section B Thematic (Q3 4m Compare, Q4 12m Explain Why, Q5/Q6 16m+4 SPaG)",
        "sources": "Source A: Stop the War Anti-Iraq Demonstration in Central London (15 Feb 2003); Source B: US-UK Briefing on GPS-Guided Precision Strikes (March 2003); Source C: Tracked Bomb-Disposal Robot Inspecting an Iraq Roadside IED (c2005)",
        "keyFigure": "Commanders, Soldiers & Civilians",
        "figureRole": "Historical Actor",
        "thematicStrand": "KT4: Modern Warfare (c1900–present)",
        "vocabulary": [
          "Iraq War (2003)",
          "Operation Telic",
          "High-tech weaponry",
          "Surveillance techniques",
          "Shock and Awe",
          "Chilcot Inquiry"
        ]
      },
      {
        "num": 17,
        "title": "KT 5.1: Target London — Capital Role, Docks & 1939 Preparations",
        "enquiryQuestion": "Why was London a prime German target in 1939, and how effectively did the government prepare citizens?",
        "disciplinaryFocus": "Paper 1 Section A Historic Environment (Q1 4m Features, Q2a 8m Utility, Q2b 4m Follow-Up)",
        "sources": "Source A: ARP Fitting Gas Masks on London Schoolchildren (1939); Source B: Evacuee Peggy Terry Recalls Arrival in Rural Oxfordshire (Sept 1939); Source C: Poplar Council Air Raid Precautions Report on Surface Shelters (Aug 1940)",
        "keyFigure": "Commanders, Soldiers & Civilians",
        "figureRole": "Historical Actor",
        "thematicStrand": "Section A: London & WWII (1939–45)",
        "vocabulary": [
          "Evacuation",
          "Phoney War",
          "Anderson shelters",
          "Gas masks",
          "Port & industrial centre",
          "Blackout"
        ]
      },
      {
        "num": 18,
        "title": "KT 5.2: Nature of Attacks — Black Saturday, Incendiaries & the Deptford V2 (1940–45)",
        "enquiryQuestion": "How did German bombing tactics against London evolve from Black Saturday (1940) to the Deptford V2 attack (1944)?",
        "disciplinaryFocus": "Paper 1 Section A Historic Environment (Q1 4m Features, Q2a 8m Utility, Q2b 4m Follow-Up)",
        "sources": "Source A: Aerial V2 Bomb Devastation Across East/South London Terraces (1945); Source B: Auxiliary Firefighter Len Reynolds Recalls Black Saturday (7 Sept 1940); Source C: Thirteen-Year-Old June Gaida Remembers the Deptford V2 Strike (Nov 1944)",
        "keyFigure": "Commanders, Soldiers & Civilians",
        "figureRole": "Historical Actor",
        "thematicStrand": "Section A: London & WWII (1939–45)",
        "vocabulary": [
          "Black Saturday (7 September 1940)",
          "Incendiaries",
          "Second Great Fire of London",
          "V1 flying bomb",
          "V2 rocket",
          "Deptford V2 attack (1944)"
        ]
      },
      {
        "num": 19,
        "title": "KT 5.3a: Blitz Shelters & Disasters — The Tube, ‘Mickey’s Shelter’, South Hallsville & Bethnal Green",
        "enquiryQuestion": "How did Londoners shelter from the Blitz, and what lessons came out of tragedies at South Hallsville and Bethnal Green?",
        "disciplinaryFocus": "Paper 1 Section A Historic Environment (Q1 4m Features, Q2a 8m Utility, Q2b 4m Follow-Up)",
        "sources": "Source A: Bethnal Green Underground Station Entrance Stairs Today (2009); Source B: Ministry of Health Progress Report on Poplar Shelters (Late 1940); Source C: Daily Record Report on Bombed East London School (11 Sept 1940)",
        "keyFigure": "Commanders, Soldiers & Civilians",
        "figureRole": "Historical Actor",
        "thematicStrand": "Section A: London & WWII (1939–45)",
        "vocabulary": [
          "Underground stations",
          "‘Mickey’s shelter’",
          "South Hallsville School (1940)",
          "Bethnal Green (1943)",
          "Morrison shelter",
          "Mass Observation reports"
        ]
      },
      {
        "num": 20,
        "title": "KT 5.3b: Everyday Survival — Work Disruption, Leisure & Morale (1939–45)",
        "enquiryQuestion": "How far did Londoners carry on work, dancehalls, and theatres as normal—and how justified were government worries about morale?",
        "disciplinaryFocus": "Paper 1 Section A Historic Environment (Q1 4m Features, Q2a 8m Utility, Q2b 4m Follow-Up)",
        "sources": "Source A: Bomb Damage at Holland House Library, Kensington (October 1940); Source B: Secret Woman Worker’s Diary on Walking Past Blitz Rubble (9 Sept 1940); Source C: Ministry of Home Security Home Intelligence Morale Report (Oct 1940)",
        "keyFigure": "Commanders, Soldiers & Civilians",
        "figureRole": "Historical Actor",
        "thematicStrand": "Section A: London & WWII (1939–45)",
        "vocabulary": [
          "Disruption to daily life & work",
          "Balham Tube disaster (14 Oct 1940)",
          "Leisure activities",
          "Café de Paris (8 March 1941)",
          "Morale",
          "Home Intelligence"
        ]
      },
      {
        "num": 21,
        "title": "KT 5.4: London’s Response — The Royal Family, Cabinet War Rooms & ‘Dig for Victory’",
        "enquiryQuestion": "How did the Royal Family, Cabinet War Rooms, and public spaces like Victoria Park and the Tower moat rally London’s war response?",
        "disciplinaryFocus": "Paper 1 Section A Historic Environment (Q1 4m Features, Q2a 8m Utility, Q2b 4m Follow-Up)",
        "sources": "Source A: Ministry of Agriculture \"Dig for Victory\" Poster (c1941); Source B: Sir John Colville’s Diary on Secret Abandonment of Royal Evacuation (1940); Source C: Mass Observation Visit to Hyde Park Demonstration Garden (1942)",
        "keyFigure": "Commanders, Soldiers & Civilians",
        "figureRole": "Historical Actor",
        "thematicStrand": "Section A: London & WWII (1939–45)",
        "vocabulary": [
          "Cabinet War Rooms",
          "Buckingham Palace",
          "‘Dig for Victory’",
          "Victoria Park",
          "Tower of London moat",
          "Church House"
        ]
      },
      {
        "num": 22,
        "title": "KT 5.5: Blitz Purpose, Propaganda, Censorship & Section A Source Enquiries",
        "enquiryQuestion": "Why did Germany launch the Blitz, how did propaganda and censorship shape attitudes, and how do historians investigate sources on WWII London?",
        "disciplinaryFocus": "Paper 1 Section A Historic Environment (Q1 4m Features, Q2a 8m Utility, Q2b 4m Follow-Up)",
        "sources": "Source A: Wartime British Food & Public Information Broadsheet (1941); Source B: Mass Observation Report on Attitudes to Newsreel Propaganda (7 Oct 1940); Source C: Former MOI Press Censor Memoirs on Voluntary Newspaper Rules (1962)",
        "keyFigure": "Commanders, Soldiers & Civilians",
        "figureRole": "Historical Actor",
        "thematicStrand": "Section A: London & WWII (1939–45)",
        "vocabulary": [
          "Nature & purpose of the Blitz",
          "Ministry of Information (MOI)",
          "Newsreels",
          "Local council records",
          "Memoirs",
          "Self-censorship"
        ]
      }
    ]
  },
  "russia_soviet_union": {
    "unitId": "russia_soviet_union",
    "yearGroup": "GCSE (9–1)",
    "keyStage": "GCSE",
    "unitTitle": "Russia and the Soviet Union, 1917–41",
    "specCode": "Pearson Edexcel GCSE Paper 3 • Option 30 (1HI0/30)",
    "overarchingEnquiry": "How and why did Tsarism collapse in 1917, and how did Lenin and Stalin build a Communist dictatorship across Russia and the Soviet Union by 1941?",
    "textbookPdf": "/pdfs/russia_soviet_union_28p_master_textbook.pdf",
    "workbookPdf": "/pdfs/russia_soviet_union_pupil_workbook_MASTER.pdf",
    "enquiries": [
      {
        "num": 1,
        "title": "Growth of Opposition to the Tsar in Early 1917",
        "keyTopic": "Key Topic 1 (KT1): The Revolutions of 1917",
        "disciplinaryFocus": "Paper 3 Modern Depth Study (Q1 4m Inference, Q2 12m Explain Why, Q3a 8m Utility, Q3b–d 4m/4m/16m+4 SPaG Interpretations)",
        "sources": "Source: Source A: Imperial State Duma Admission Ticket (Original Entry Pass #39); Source: Source B: Secret Petrograd Okhrana Police Report on Bread Queues (October 1916); Source: Source C: “The Russian Ruling House” — Satirical Caricature of Rasputin, Nicholas II & Alexandra (1916); Source: Source D: Letter from Tsarina Alexandra to Tsar Nicholas II at Mogilev (December 1916); Source: Source E: From an Infantryman’s Unsent Trench Letter, Russian South-Western Front (January 1917)",
        "keyFigure": "Historical Actors",
        "figureRole": "Key Individual",
        "thematicStrand": "Key Topic 1 (KT1): The Revolutions of 1917",
        "stages": [
          "Military Defeats in the First World War",
          "Rural Strain and Growing Peasant Discontent",
          "Economic Crisis and Town Worker Strikes",
          "The Tsar as Commander-in-Chief",
          "Alexandra, Rasputin, and Royal Isolation"
        ],
        "vocabulary": [
          "Autocracy",
          "Commander-in-Chief",
          "State Duma",
          "Inflation",
          "Rasputin",
          "Mogilev"
        ],
        "workbookPages": "KT1 pp. 2–5",
        "examFocus": "Edexcel Paper 3: Q1 Inference (4m) • Q2 Causation (12m) • Q3a Source Utility (8m) • Q3b–d Interpretations (4m+4m+16m+4 SPaG)"
      },
      {
        "num": 2,
        "title": "The February Revolution, 1917",
        "keyTopic": "Key Topic 1 (KT1): The Revolutions of 1917",
        "disciplinaryFocus": "Paper 3 Modern Depth Study (Q1 4m Inference, Q2 12m Explain Why, Q3a 8m Utility, Q3b–d 4m/4m/16m+4 SPaG Interpretations)",
        "sources": "Source: Source A: Mutinous Petrograd Garrison Detachment in a Requisitioned Car (March 1917); Source: Source B: Account by Menshevik Witness Nikolai Sukhanov on International Women’s Day (23 February 1917); Source: Source C: Urgent Telegram from Duma President Mikhail Rodzianko to Tsar Nicholas II (26 February 1917); Source: Source D: From Sergeant Timofei Kirpichnikov’s Recollection of the Volynsky Regiment Mutiny (27 February 1917); Source: Source E: Official Instrument of Abdication Signed by Tsar Nicholas II at Pskov (2 March 1917)",
        "keyFigure": "Historical Actors",
        "figureRole": "Key Individual",
        "thematicStrand": "Key Topic 1 (KT1): The Revolutions of 1917",
        "stages": [
          "Putilov Strikes and International Women’s Day",
          "General Strike Paralyses the Capital",
          "Fatal Orders and the Garrison Mutiny",
          "The Tsar’s Absence and Twin Centres of Power",
          "Abdication at Pskov and End of the Romanovs"
        ],
        "vocabulary": [
          "International Women’s Day",
          "Putilov",
          "Petrograd Garrison",
          "Mutiny",
          "Pskov",
          "Abdication"
        ],
        "workbookPages": "KT1 pp. 6–9",
        "examFocus": "Edexcel Paper 3: Q1 Inference (4m) • Q2 Causation (12m) • Q3a Source Utility (8m) • Q3b–d Interpretations (4m+4m+16m+4 SPaG)"
      },
      {
        "num": 3,
        "title": "The Provisional Government, Dual Control & Kornilov",
        "keyTopic": "Key Topic 1 (KT1): The Revolutions of 1917",
        "disciplinaryFocus": "Paper 3 Modern Depth Study (Q1 4m Inference, Q2 12m Explain Why, Q3a 8m Utility, Q3b–d 4m/4m/16m+4 SPaG Interpretations)",
        "sources": "Source: Source A: Soviet Order Number 1 Issued by the Petrograd Soviet (1 March 1917); Source: Source B: Declaration by the Provisional Government on Land Reform (19 March 1917); Source: Source C: Proclamation by General Lavr Kornilov During His Advance on Petrograd (27 August 1917); Source: Source D: Bolshevik Demonstration in Petrograd Bearing Slogans Against “Capitalist Ministers” (18 June 1917); Source: Source E: From British Ambassador Sir George Buchanan’s Diary on the Aftermath of Kornilov (September 1917)",
        "keyFigure": "Historical Actors",
        "figureRole": "Key Individual",
        "thematicStrand": "Key Topic 1 (KT1): The Revolutions of 1917",
        "stages": [
          "Establishment of the Provisional Government",
          "Dual Control and Soviet Order Number 1",
          "Weaknesses Over War and the Land Question",
          "Kerensky and the Disastrous June Offensive",
          "Significance of the Kornilov Revolt"
        ],
        "vocabulary": [
          "Provisional Government",
          "Dual Control",
          "Soviet Order Number 1",
          "Alexander Kerensky",
          "June Offensive",
          "Kornilov Revolt"
        ],
        "workbookPages": "KT1 pp. 10–13",
        "examFocus": "Edexcel Paper 3: Q1 Inference (4m) • Q2 Causation (12m) • Q3a Source Utility (8m) • Q3b–d Interpretations (4m+4m+16m+4 SPaG)"
      },
      {
        "num": 4,
        "title": "Lenin’s Return & the Bolshevik Seizure of Power",
        "keyTopic": "Key Topic 1 (KT1): The Revolutions of 1917",
        "disciplinaryFocus": "Paper 3 Modern Depth Study (Q1 4m Inference, Q2 12m Explain Why, Q3a 8m Utility, Q3b–d 4m/4m/16m+4 SPaG Interpretations)",
        "sources": "Source: Source A: From Vladimir Lenin’s April Theses, Published in Pravda (7 April 1917); Source: Source B: Leon Trotsky Inspecting Armed Red Detachments on Red Square (1917–18); Source: Source C: John Reed’s Eyewitness Account of Guards and Citizens Outside the Winter Palace (25 October 1917); Source: Source D: Original Izvestia Front Page Printing the “Decree on Land” Signed by Lenin (28 October 1917); Source: Source E: Protest Letter from Menshevik Leader Julius Martov Leaving the Soviet Congress (25 October 1917)",
        "keyFigure": "Historical Actors",
        "figureRole": "Key Individual",
        "thematicStrand": "Key Topic 1 (KT1): The Revolutions of 1917",
        "stages": [
          "Lenin’s Return and the April Theses",
          "The July Days Setback and Autumn Soviet Surge",
          "Roles of Lenin and Trotsky Before the Coup",
          "The Bolshevik Seizure of Power",
          "Reasons for Bolshevik Victory in October"
        ],
        "vocabulary": [
          "April Theses",
          "July Days",
          "Leon Trotsky",
          "Military Revolutionary Committee",
          "Aurora",
          "Sovnarkom"
        ],
        "workbookPages": "KT1 pp. 14–17",
        "examFocus": "Edexcel Paper 3: Q1 Inference (4m) • Q2 Causation (12m) • Q3a Source Utility (8m) • Q3b–d Interpretations (4m+4m+16m+4 SPaG)"
      },
      {
        "num": 5,
        "title": "Early Bolshevik Rule & Brest-Litovsk",
        "keyTopic": "Key Topic 2 (KT2): The Bolsheviks in Power, 1917–24",
        "disciplinaryFocus": "Paper 3 Modern Depth Study (Q1 4m Inference, Q2 12m Explain Why, Q3a 8m Utility, Q3b–d 4m/4m/16m+4 SPaG Interpretations)",
        "sources": "Source: Source A: Map of Territory Ceded under the Treaty of Brest-Litovsk (1918); Source: Source B: Pro-Constituent Assembly Demonstration in Petrograd (January 1918); Source: Source C: The Bolshevik Decree on Land (26 October 1917); Source: Source D: Lenin’s Address to the Bolshevik Central Committee on Peace (February 1918); Source: Source E: Peasant Soldier’s Letter Home on Returning from the Front (Early 1918)",
        "keyFigure": "Historical Actors",
        "figureRole": "Key Individual",
        "thematicStrand": "Key Topic 2 (KT2): The Bolsheviks in Power, 1917–24",
        "stages": [
          "Popular Bolshevik Decrees & Sovnarkom",
          "Coercion, Press Bans & First Restrictions",
          "Closing the Constituent Assembly",
          "Treaty of Brest-Litovsk: Reasons & Terms",
          "Significance & Hostile Reactions to the Treaty"
        ],
        "vocabulary": [
          "Sovnarkom",
          "decrees",
          "Constituent Assembly",
          "Cheka",
          "Treaty of Brest-Litovsk",
          "reparations"
        ],
        "workbookPages": "KT2 pp. 2–5",
        "examFocus": "Edexcel Paper 3: Q1 Inference (4m) • Q2 Causation (12m) • Q3a Source Utility (8m) • Q3b–d Interpretations (4m+4m+16m+4 SPaG)"
      },
      {
        "num": 6,
        "title": "The Civil War & Bolshevik Victory",
        "keyTopic": "Key Topic 2 (KT2): The Bolsheviks in Power, 1917–24",
        "disciplinaryFocus": "Paper 3 Modern Depth Study (Q1 4m Inference, Q2 12m Explain Why, Q3a 8m Utility, Q3b–d 4m/4m/16m+4 SPaG Interpretations)",
        "sources": "Source: Source A: Bolshevik Propaganda Poster: “Have You Volunteered?” (1920); Source: Source B: White Army Propaganda Poster Depicting Trotsky (1919); Source: Source C: Trotsky’s Order on Deserters and Commanders (1918); Source: Source D: Report on White Rule in Southern Russia by General Wrangel (1919); Source: Source E: Winston Churchill on British Aid and Withdrawal (1919–20)",
        "keyFigure": "Historical Actors",
        "figureRole": "Key Individual",
        "thematicStrand": "Key Topic 2 (KT2): The Bolsheviks in Power, 1917–24",
        "stages": [
          "Causes & Rival Factions of the Civil War",
          "Nature of Fighting & Foreign Intervention",
          "Leon Trotsky & the Red Army Machine",
          "Bolshevik Strengths vs White Defeat",
          "Consequences of the Civil War"
        ],
        "vocabulary": [
          "Civil War",
          "Whites",
          "foreign intervention",
          "Red Army",
          "political commissar",
          "pogrom"
        ],
        "workbookPages": "KT2 pp. 6–9",
        "examFocus": "Edexcel Paper 3: Q1 Inference (4m) • Q2 Causation (12m) • Q3a Source Utility (8m) • Q3b–d Interpretations (4m+4m+16m+4 SPaG)"
      },
      {
        "num": 7,
        "title": "Red Terror, War Communism & Kronstadt",
        "keyTopic": "Key Topic 2 (KT2): The Bolsheviks in Power, 1917–24",
        "disciplinaryFocus": "Paper 3 Modern Depth Study (Q1 4m Inference, Q2 12m Explain Why, Q3a 8m Utility, Q3b–d 4m/4m/16m+4 SPaG Interpretations)",
        "sources": "Source: Source A: Tsar Nicholas II and His Children in Captivity at Tobolsk (1917–18); Source: Source B: Save the Children Relief Photograph from the 1921 Volga Famine; Source: Source C: Felix Dzerzhinsky Explaining Cheka Methods (June 1918); Source: Source D: Demands of the Kronstadt Sailors’ Committee (1 March 1921); Source: Source E: Lenin Admitting Retreat at the Tenth Party Congress (March 1921)",
        "keyFigure": "Historical Actors",
        "figureRole": "Key Individual",
        "thematicStrand": "Key Topic 2 (KT2): The Bolsheviks in Power, 1917–24",
        "stages": [
          "The Red Terror & Execution of the Romanovs",
          "War Communism: Reasons & Key Policies",
          "Effects, Famine & Unpopularity of War Communism",
          "The Kronstadt Naval Mutiny",
          "Centralisation, the Politburo & Creation of the USSR"
        ],
        "vocabulary": [
          "Red Terror",
          "War Communism",
          "unpopularity",
          "Kronstadt Mutiny",
          "centralisation",
          "Politburo"
        ],
        "workbookPages": "KT2 pp. 10–13",
        "examFocus": "Edexcel Paper 3: Q1 Inference (4m) • Q2 Causation (12m) • Q3a Source Utility (8m) • Q3b–d Interpretations (4m+4m+16m+4 SPaG)"
      },
      {
        "num": 8,
        "title": "The NEP & Bolshevik Social Change",
        "keyTopic": "Key Topic 2 (KT2): The Bolsheviks in Power, 1917–24",
        "disciplinaryFocus": "Paper 3 Modern Depth Study (Q1 4m Inference, Q2 12m Explain Why, Q3a 8m Utility, Q3b–d 4m/4m/16m+4 SPaG Interpretations)",
        "sources": "Source: Source A: Vladimir Lenin Defending the NEP at the Tenth Party Congress (March 1921); Source: Source B: Young Pioneers Troop at a Soviet Camp (Mid-1920s); Source: Source C: Aleksandra Kollontai on Family Equality and Women’s Liberation (1920); Source: Source D: Moscow Worker’s Reaction to Nepmen Prosperity (1923); Source: Source E: Decree on the Liquidation of Illiteracy (December 1919)",
        "keyFigure": "Historical Actors",
        "figureRole": "Key Individual",
        "thematicStrand": "Key Topic 2 (KT2): The Bolsheviks in Power, 1917–24",
        "stages": [
          "The New Economic Policy: Reasons & Terms",
          "Effects of the NEP: Recovery & the Scissors Crisis",
          "Social Changes for Women & Family Life",
          "Education, Literacy Drives & Youth Organisations",
          "Agitprop, Cinema & Experimental Culture"
        ],
        "vocabulary": [
          "New Economic Policy",
          "Nepmen",
          "Scissors Crisis",
          "social changes",
          "women",
          "education"
        ],
        "workbookPages": "KT2 pp. 14–17",
        "examFocus": "Edexcel Paper 3: Q1 Inference (4m) • Q2 Causation (12m) • Q3a Source Utility (8m) • Q3b–d Interpretations (4m+4m+16m+4 SPaG)"
      },
      {
        "num": 9,
        "title": "The Struggle for Power & Stalin’s Rise",
        "keyTopic": "Key Topic 3 (KT3): Stalin’s Rise to Power and Dictatorship, 1924–41",
        "disciplinaryFocus": "Paper 3 Modern Depth Study (Q1 4m Inference, Q2 12m Explain Why, Q3a 8m Utility, Q3b–d 4m/4m/16m+4 SPaG Interpretations)",
        "sources": "Source: Source A: Vladimir Lenin and Joseph Stalin at Gorki (1922); Source: Source B: Leon Trotsky Working at His Desk in Exile (Coyoacán, Mexico); Source: Source C: Extracts from Lenin’s Secret Political Testament (December 1922 – January 1923); Source: Source D: Nikolai Bukharin’s Secret Warning to Lev Kamenev (July 1928); Source: Source E: Stalin’s Speech Defending “Socialism in One Country” (December 1924)",
        "keyFigure": "Historical Actors",
        "figureRole": "Key Individual",
        "thematicStrand": "Key Topic 3 (KT3): Stalin’s Rise to Power and Dictatorship, 1924–41",
        "stages": [
          "Lenin’s Death & His Suppressed Testament",
          "Stalin vs His Rivals: Strengths & Weaknesses",
          "Isolating Trotsky: Permanent Revolution vs One Country",
          "Crushing the United Opposition",
          "Defeating Bukharin & Stalin’s Emergence as Leader"
        ],
        "vocabulary": [
          "struggle for power",
          "General Secretary",
          "Lenin’s Testament",
          "Socialism in One Country",
          "United Opposition",
          "emergence"
        ],
        "workbookPages": "KT3 pp. 2–5",
        "examFocus": "Edexcel Paper 3: Q1 Inference (4m) • Q2 Causation (12m) • Q3a Source Utility (8m) • Q3b–d Interpretations (4m+4m+16m+4 SPaG)"
      },
      {
        "num": 10,
        "title": "Purges, Show Trials & the NKVD Police State",
        "keyTopic": "Key Topic 3 (KT3): Stalin’s Rise to Power and Dictatorship, 1924–41",
        "disciplinaryFocus": "Paper 3 Modern Depth Study (Q1 4m Inference, Q2 12m Explain Why, Q3a 8m Utility, Q3b–d 4m/4m/16m+4 SPaG Interpretations)",
        "sources": "Source: Source A: Stalin Walking with NKVD Chief Nikolai Yezhov along the Moscow–Volga Canal (1937); Source: Source B: NKVD Troika Execution Order Stamped “Execute” (1937); Source: Source C: Poet Anna Akhmatova Remembering Queues Outside Leningrad’s Prison (Late 1930s); Source: Source D: Andrei Vyshinsky’s Closing Speech at the First Moscow Show Trial (August 1936); Source: Source E: Kolyma Gulag Survivor Varlam Shalamov on Camp Survival (1937–39)",
        "keyFigure": "Historical Actors",
        "figureRole": "Key Individual",
        "thematicStrand": "Key Topic 3 (KT3): Stalin’s Rise to Power and Dictatorship, 1924–41",
        "stages": [
          "Reasons for the Purges & Kirov’s Murder",
          "The Moscow Show Trials & Old Bolsheviks",
          "Yezhov’s NKVD & the Police State",
          "Purges of the Red Army & Armed Forces",
          "Labour Camps (the Gulag) & Lasting Consequences"
        ],
        "vocabulary": [
          "purges",
          "NKVD",
          "police state",
          "show trials",
          "purges of the armed forces",
          "labour camps"
        ],
        "workbookPages": "KT3 pp. 6–9",
        "examFocus": "Edexcel Paper 3: Q1 Inference (4m) • Q2 Causation (12m) • Q3a Source Utility (8m) • Q3b–d Interpretations (4m+4m+16m+4 SPaG)"
      },
      {
        "num": 11,
        "title": "Propaganda, Official Culture & the 1936 Constitution",
        "keyTopic": "Key Topic 3 (KT3): Stalin’s Rise to Power and Dictatorship, 1924–41",
        "disciplinaryFocus": "Paper 3 Modern Depth Study (Q1 4m Inference, Q2 12m Explain Why, Q3a 8m Utility, Q3b–d 4m/4m/16m+4 SPaG Interpretations)",
        "sources": "Source: Source A: Anti-Religious Poster “The Triumph of Christianity” by Dmitry Moor (1930s); Source: Source B: Planned Architectural Model of the Palace of Soviets (1930s); Source: Source C: Rules of Socialist Realism at the First Congress of Soviet Writers (1934); Source: Source D: Alexander Solzhenitsyn Describing Forced Standing Ovations (Late 1930s); Source: Source E: Article 125 & Article 126 of the New Constitution of the USSR (1936)",
        "keyFigure": "Historical Actors",
        "figureRole": "Key Individual",
        "thematicStrand": "Key Topic 3 (KT3): Stalin’s Rise to Power and Dictatorship, 1924–41",
        "stages": [
          "Propaganda, Censorship & Control of the Media",
          "Official Culture & Socialist Realism",
          "Control over Religion: Churches, Mosques & Atheism",
          "The New Constitution of 1936: Paper Democracy",
          "The Cult of Stalin: Building a Secular God"
        ],
        "vocabulary": [
          "propaganda",
          "censorship",
          "official culture",
          "socialist realism",
          "religion",
          "New Constitution of 1936"
        ],
        "workbookPages": "KT3 pp. 10–13",
        "examFocus": "Edexcel Paper 3: Q1 Inference (4m) • Q2 Causation (12m) • Q3a Source Utility (8m) • Q3b–d Interpretations (4m+4m+16m+4 SPaG)"
      },
      {
        "num": 12,
        "title": "Education, Youth & Rewriting the Past",
        "keyTopic": "Key Topic 3 (KT3): Stalin’s Rise to Power and Dictatorship, 1924–41",
        "disciplinaryFocus": "Paper 3 Modern Depth Study (Q1 4m Inference, Q2 12m Explain Why, Q3a 8m Utility, Q3b–d 4m/4m/16m+4 SPaG Interpretations)",
        "sources": "Source: Source A: Joseph Stalin Carrying Daughter Svetlana at a State Event (1935); Source: Source B: Soviet Adult & Youth Literacy Propaganda Poster (Interwar Era); Source: Source C: Extracts from Stalin’s Short Course Party History (1938); Source: Source D: Moscow Student Nina Lugovskaya’s Secret Diary Entry (Mid-1930s); Source: Source E: Teacher Instructions for Ink-Erasing Disgraced Officials from Schoolbooks (1937)",
        "keyFigure": "Historical Actors",
        "figureRole": "Key Individual",
        "thematicStrand": "Key Topic 3 (KT3): Stalin’s Rise to Power and Dictatorship, 1924–41",
        "stages": [
          "Strict Discipline, Exams & Political Schools",
          "Pioneers, Komsomol & Pavlik Morozov",
          "Rewriting History & the 1938 Short Course",
          "Everyday Conformity, Private Doubts & Survival",
          "Synthesis: How Stalin’s Dictatorship Held Together"
        ],
        "vocabulary": [
          "Young Pioneers",
          "Komsomol",
          "Pavlik Morozov",
          "Short Course",
          "rewriting history",
          "Stalin’s dictatorship"
        ],
        "workbookPages": "KT3 pp. 14–17",
        "examFocus": "Edexcel Paper 3: Q1 Inference (4m) • Q2 Causation (12m) • Q3a Source Utility (8m) • Q3b–d Interpretations (4m+4m+16m+4 SPaG)"
      },
      {
        "num": 13,
        "title": "Collectivisation, Kulaks & the Famine in Ukraine",
        "keyTopic": "Key Topic 4 (KT4): Economic and Social Changes, 1924–41",
        "disciplinaryFocus": "Paper 3 Modern Depth Study (Q1 4m Inference, Q2 12m Explain Why, Q3a 8m Utility, Q3b–d 4m/4m/16m+4 SPaG Interpretations)",
        "sources": "Source: Source A: Soviet State Grain Procurement vs Total Harvest Chart (1928–33); Source: Source B: Ukrainian Anti-Kulak & Anti-Religious Kolkhoz Poster (1930s); Source: Source C: Stalin Explaining Forced Collectivisation & Industrial Speed (December 1929); Source: Source D: Lev Kopelev Remembering Grain Requisition Squads in Ukraine (1932–33); Source: Source E: Notice Under the “Law of Five Ears of Grain” (August 1932)",
        "keyFigure": "Historical Actors",
        "figureRole": "Key Individual",
        "thematicStrand": "Key Topic 4 (KT4): Economic and Social Changes, 1924–41",
        "stages": [
          "Reasons for Ending the NEP & Collectivisation",
          "Nature of Collective Farms & Tractor Stations",
          "“Liquidation of the Kulaks as a Class”",
          "Peasant Resistance & Livestock Slaughter",
          "The Famine in Ukraine (Holodomor) & Overall Impact"
        ],
        "vocabulary": [
          "NEP",
          "collectivisation",
          "mechanisation",
          "kulaks",
          "Famine in Ukraine",
          "Kolkhoz"
        ],
        "workbookPages": "KT4 pp. 2–5",
        "examFocus": "Edexcel Paper 3: Q1 Inference (4m) • Q2 Causation (12m) • Q3a Source Utility (8m) • Q3b–d Interpretations (4m+4m+16m+4 SPaG)"
      },
      {
        "num": 14,
        "title": "Industrialisation, Five-Year Plans & Stakhanovites",
        "keyTopic": "Key Topic 4 (KT4): Economic and Social Changes, 1924–41",
        "disciplinaryFocus": "Paper 3 Modern Depth Study (Q1 4m Inference, Q2 12m Explain Why, Q3a 8m Utility, Q3b–d 4m/4m/16m+4 SPaG Interpretations)",
        "sources": "Source: Source A: Soviet Five-Year Plan Hydroelectric Turbine Construction (1930s); Source: Source B: “Stakhanovites of Socialist Production” Painting by Tikhov (1930s); Source: Source C: Joseph Stalin’s Warning to Factory Managers (February 1931); Source: Source D: American Volunteer John Scott Describing Magnitogorsk Blast Furnaces (1932); Source: Source E: Anonymous Factory Worker’s Letter Complaining About Stakhanovite Quotas (1936)",
        "keyFigure": "Historical Actors",
        "figureRole": "Key Individual",
        "thematicStrand": "Key Topic 4 (KT4): Economic and Social Changes, 1924–41",
        "stages": [
          "Reasons for Stalin’s Rapid Industrialisation Drive",
          "Gosplan & the Three Five-Year Plans",
          "Spectacular Industrial Successes",
          "Failures, Botched Quality & Slave Labour",
          "The Stakhanovite Movement & Piece-Rate Pressure"
        ],
        "vocabulary": [
          "industrialisation",
          "Gosplan",
          "Five-Year Plans",
          "successes and failures",
          "Stakhanovite Movement",
          "Magnitogorsk"
        ],
        "workbookPages": "KT4 pp. 6–9",
        "examFocus": "Edexcel Paper 3: Q1 Inference (4m) • Q2 Causation (12m) • Q3a Source Utility (8m) • Q3b–d Interpretations (4m+4m+16m+4 SPaG)"
      },
      {
        "num": 15,
        "title": "Living & Working Conditions: Towns vs Countryside",
        "keyTopic": "Key Topic 4 (KT4): Economic and Social Changes, 1924–41",
        "disciplinaryFocus": "Paper 3 Modern Depth Study (Q1 4m Inference, Q2 12m Explain Why, Q3a 8m Utility, Q3b–d 4m/4m/16m+4 SPaG Interpretations)",
        "sources": "Source: Source A: Official Soviet Internal Identity Passport Format (Continuing the 1932 System); Source: Source B: Moscow Workers’ Club Sports and Leisure Facilities (1930s); Source: Source C: Children Outside a Snowy “Special Settlement” Exile Barrack (Early 1930s); Source: Source D: Resident’s Account of Life Inside a Moscow Kommunalka (Mid-1930s); Source: Source E: Supreme Soviet Work-Discipline Decree (26 June 1940)",
        "keyFigure": "Historical Actors",
        "figureRole": "Key Individual",
        "thematicStrand": "Key Topic 4 (KT4): Economic and Social Changes, 1924–41",
        "stages": [
          "Living Conditions in Booming Soviet Towns",
          "Working Conditions, Discipline & Internal Passports",
          "Living & Working Conditions in the Countryside",
          "Sharp Inequality Among Soviet Social Groups",
          "Genuine Gains: Metro Palaces, Health & Welfare"
        ],
        "vocabulary": [
          "living",
          "working conditions",
          "towns",
          "countryside",
          "social groups",
          "kommunalki"
        ],
        "workbookPages": "KT4 pp. 10–13",
        "examFocus": "Edexcel Paper 3: Q1 Inference (4m) • Q2 Causation (12m) • Q3a Source Utility (8m) • Q3b–d Interpretations (4m+4m+16m+4 SPaG)"
      },
      {
        "num": 16,
        "title": "Women, Family Life & Ethnic Persecution",
        "keyTopic": "Key Topic 4 (KT4): Economic and Social Changes, 1924–41",
        "disciplinaryFocus": "Paper 3 Modern Depth Study (Q1 4m Inference, Q2 12m Explain Why, Q3a 8m Utility, Q3b–d 4m/4m/16m+4 SPaG Interpretations)",
        "sources": "Source: Source A: Women Workers’ Dormitory Beneath “Cadres Decide Everything” Banner (1935); Source: Source B: Central Asian “Hujum” Campaign Meeting Calling Women to Discard Veils (Late 1920s); Source: Source C: Extracts from the Decree Protecting Motherhood and Childhood (27 June 1936); Source: Source D: NKVD Secret Order Deporting Soviet Koreans from the Far East (August 1937); Source: Source E: Working Mother’s Complaint Printed in Rabotnitsa Magazine (Late 1930s)",
        "keyFigure": "Historical Actors",
        "figureRole": "Key Individual",
        "thematicStrand": "Key Topic 4 (KT4): Economic and Social Changes, 1924–41",
        "stages": [
          "The “Great Retreat” & 1936 Family Code",
          "Women’s Employment & the “Double Burden”",
          "The Political Position of Women",
          "From National Tolerance to Russification & Purges",
          "Ethnic Operations & Mass Borderland Deportations"
        ],
        "vocabulary": [
          "family life",
          "employment",
          "political position of women",
          "persecution of ethnic minorities",
          "Double burden",
          "Koreans"
        ],
        "workbookPages": "KT4 pp. 14–17",
        "examFocus": "Edexcel Paper 3: Q1 Inference (4m) • Q2 Causation (12m) • Q3a Source Utility (8m) • Q3b–d Interpretations (4m+4m+16m+4 SPaG)"
      }
    ]
  },
  "maos_china": {
    "unitId": "maos_china",
    "yearGroup": "GCSE (9–1)",
    "keyStage": "GCSE",
    "unitTitle": "Mao’s China, 1945–76",
    "specCode": "Pearson Edexcel GCSE Paper 3 • Option 32 (1HI0/32)",
    "overarchingEnquiry": "How did the Chinese Communist Party win power in 1949, transform China’s economy and society, and unleash the Cultural Revolution by 1976?",
    "textbookPdf": "/pdfs/maos_china_28p_master_textbook.pdf",
    "workbookPdf": "/pdfs/maos_china_pupil_workbook_MASTER.pdf",
    "enquiries": [
      {
        "num": 1,
        "title": "The Civil War, 1945–49",
        "keyTopic": "Key Topic 1 (KT1): Establishing Communist Rule, 1945–57",
        "disciplinaryFocus": "Paper 3 Modern Depth Study (Q1 4m Inference, Q2 12m Explain Why, Q3a 8m Utility, Q3b–d 4m/4m/16m+4 SPaG Interpretations)",
        "sources": "Source: Source A: PLA Troops Marching Down Nanjing Road, Shanghai (May 1949); Source: Source B: Diary of Shanghai Resident & Shopkeeper Wu Meiling During Hyperinflation (November 1948); Source: Source C: CCP Order Listing Nationalist Leaders as Civil War Criminals (December 1948); Source: Source D: Account of a Conscripted Peasant Rifleman in the Nationalist Army (Winter 1948); Source: Source E: US State Department White Paper Assessment of Chiang Kai-shek’s Collapse (August 1949)",
        "keyFigure": "Historical Actors",
        "figureRole": "Key Individual",
        "thematicStrand": "Key Topic 1 (KT1): Establishing Communist Rule, 1945–57",
        "stages": [
          "Relative Strengths & Weaknesses",
          "Mao’s Strategic Leadership",
          "Military Factors & PLA Victories",
          "Unrest in the Towns & Cities",
          "Communist Triumph & Taiwan Retreat"
        ],
        "vocabulary": [
          "Guomindang",
          "People’s Liberation Army",
          "Yan’an",
          "Huaihai Campaign",
          "Hyperinflation",
          "Taiwan"
        ],
        "workbookPages": "KT1 pp. 4–6",
        "examFocus": "Edexcel Paper 3: Q1 Inference (4m) • Q2 Causation (12m) • Q3a Source Utility (8m) • Q3b–d Interpretations (4m+4m+16m+4 SPaG)"
      },
      {
        "num": 2,
        "title": "Communist Rule, 1949–54",
        "keyTopic": "Key Topic 1 (KT1): Establishing Communist Rule, 1945–57",
        "disciplinaryFocus": "Paper 3 Modern Depth Study (Q1 4m Inference, Q2 12m Explain Why, Q3a 8m Utility, Q3b–d 4m/4m/16m+4 SPaG Interpretations)",
        "sources": "Source: Source A: The 1954 PRC Constitution Drafting Committee Group Photograph (Beijing, 1954); Source: Source B: From Article 2 of the CCP Constitution on Democratic Centralism (1945–1956); Source: Source C: Carved Relief Commemorating the 1 October 1949 Tiananmen Military Parade; Source: Source D: Recollection of an Alleyway Resident on the Street Committee & Danwei System (1953); Source: Source E: Mao Zedong’s Speech \"On the People’s Democratic Dictatorship\" (June 1949)",
        "keyFigure": "Historical Actors",
        "figureRole": "Key Individual",
        "thematicStrand": "Key Topic 1 (KT1): Establishing Communist Rule, 1945–57",
        "stages": [
          "Ideology & Role of Mao",
          "Mao’s Dominant Position",
          "CCP in Government",
          "New Mass Party Membership",
          "Democratic Centralism"
        ],
        "vocabulary": [
          "CPPCC",
          "Zhou Enlai",
          "Politburo",
          "Danwei",
          "Democratic Centralism",
          "Korean War"
        ],
        "workbookPages": "KT1 pp. 7–9",
        "examFocus": "Edexcel Paper 3: Q1 Inference (4m) • Q2 Causation (12m) • Q3a Source Utility (8m) • Q3b–d Interpretations (4m+4m+16m+4 SPaG)"
      },
      {
        "num": 3,
        "title": "Consolidating the CCP’s Hold on Power, 1951–52",
        "keyTopic": "Key Topic 1 (KT1): Establishing Communist Rule, 1945–57",
        "disciplinaryFocus": "Paper 3 Modern Depth Study (Q1 4m Inference, Q2 12m Explain Why, Q3a 8m Utility, Q3b–d 4m/4m/16m+4 SPaG Interpretations)",
        "sources": "Source: Source A: China Pictorial Report on the Execution of Plotters Accused of Shelling Tiananmen (1951); Source: Source B: Mao Zedong’s Telegram on Execution Quotas in Early 1951; Source: Source C: Testimony of a Shanghai Textile Clerk During the Five Antis Audits (Spring 1952); Source: Source D: Shanghai Daxin Machine Works Operating Under State Supervision (1952); Source: Source E: Speech by Mayor Chen Yi Reporting on Shanghai’s Five Antis Results (June 1952)",
        "keyFigure": "Historical Actors",
        "figureRole": "Key Individual",
        "thematicStrand": "Key Topic 1 (KT1): Establishing Communist Rule, 1945–57",
        "stages": [
          "Opponents of Communist Rule",
          "Use of Terror & Mass Trials",
          "The Three Antis Movement",
          "The Five Antis Movement",
          "Consolidated Power"
        ],
        "vocabulary": [
          "Counter-Revolutionaries",
          "Mass Accusation Rallies",
          "Three Antis",
          "Five Antis",
          "Liu Qingshan",
          "Hukou"
        ],
        "workbookPages": "KT1 pp. 10–12",
        "examFocus": "Edexcel Paper 3: Q1 Inference (4m) • Q2 Causation (12m) • Q3a Source Utility (8m) • Q3b–d Interpretations (4m+4m+16m+4 SPaG)"
      },
      {
        "num": 4,
        "title": "The Hundred Flowers Campaign, 1956–57",
        "keyTopic": "Key Topic 1 (KT1): Establishing Communist Rule, 1945–57",
        "disciplinaryFocus": "Paper 3 Modern Depth Study (Q1 4m Inference, Q2 12m Explain Why, Q3a 8m Utility, Q3b–d 4m/4m/16m+4 SPaG Interpretations)",
        "sources": "Source: Source A: Official Anti-Rightist Case Rehabilitation Archive Document (1957 Case File); Source: Source B: Peking University Student Lin Zhao Defending Open Criticism (May 1957); Source: Source C: Peking University Professor Ge Peiqi Criticising Party Arrogance (May 1957); Source: Source D: Shanghai Library Reading Room During the 1950s Intellectual Mobilisation; Source: Source E: People’s Daily Editorial Announcing the Anti-Rightist Counter-Attack (8 June 1957)",
        "keyFigure": "Historical Actors",
        "figureRole": "Key Individual",
        "thematicStrand": "Key Topic 1 (KT1): Establishing Communist Rule, 1945–57",
        "stages": [
          "Reasons for Hundred Flowers",
          "Key Features of Campaign",
          "Criticism & Mao’s Reaction",
          "The Anti-Rightist Purge",
          "Results of the Campaign"
        ],
        "vocabulary": [
          "Hundred Flowers Campaign",
          "Hungarian Uprising",
          "Dazibao",
          "Anti-Rightist Purge",
          "Ding Ling",
          "Lin Zhao"
        ],
        "workbookPages": "KT1 pp. 13–15",
        "examFocus": "Edexcel Paper 3: Q1 Inference (4m) • Q2 Causation (12m) • Q3a Source Utility (8m) • Q3b–d Interpretations (4m+4m+16m+4 SPaG)"
      },
      {
        "num": 5,
        "title": "Early Changes in Agriculture, 1949–57",
        "keyTopic": "Key Topic 2 (KT2): Agriculture and Industry, 1949–65",
        "disciplinaryFocus": "Paper 3 Modern Depth Study (Q1 4m Inference, Q2 12m Explain Why, Q3a 8m Utility, Q3b–d 4m/4m/16m+4 SPaG Interpretations)",
        "sources": "Source: Source A: US Information Service Pamphlet Page Depicting CCP Land Reform (Early 1950s); Source: Source B: Recollection of a Poor Shanxi Peasant Woman at a Speak Bitterness Meeting (1950); Source: Source C: US Pamphlet Illustration of a Rural Struggle Session and Execution (Early 1950s); Source: Source D: From Mao Zedong’s Speech \"On the Question of Agricultural Cooperation\" (July 1955); Source: Source E: Rural Middle Peasant’s Complaint Over Higher-Stage Collectives (1956)",
        "keyFigure": "Historical Actors",
        "figureRole": "Key Individual",
        "thematicStrand": "Key Topic 2 (KT2): Agriculture and Industry, 1949–65",
        "stages": [
          "Reasons for Land Redistribution",
          "Features of Land Redistribution",
          "Moves Toward Cooperation",
          "Shift to Enforced Collectivisation",
          "End of Private Land Ownership"
        ],
        "vocabulary": [
          "Agrarian Reform Law",
          "Landlordism",
          "Speak Bitterness",
          "Mutual Aid Teams",
          "Agricultural Producers’ Cooperatives",
          "Enforced Collectivisation"
        ],
        "workbookPages": "KT2 pp. 4–6",
        "examFocus": "Edexcel Paper 3: Q1 Inference (4m) • Q2 Causation (12m) • Q3a Source Utility (8m) • Q3b–d Interpretations (4m+4m+16m+4 SPaG)"
      },
      {
        "num": 6,
        "title": "Industry and the Five-Year Plan, 1953–57",
        "keyTopic": "Key Topic 2 (KT2): Agriculture and Industry, 1949–65",
        "disciplinaryFocus": "Paper 3 Modern Depth Study (Q1 4m Inference, Q2 12m Explain Why, Q3a 8m Utility, Q3b–d 4m/4m/16m+4 SPaG Interpretations)",
        "sources": "Source: Source A: Chinese Engineers Guan Zixiang and Luo Yaoxing Inspecting Iron Ore at Anshan (1952–53); Source: Source B: From Premier Zhou Enlai’s Report on the First Five-Year Plan (1955–57); Source: Source C: Construction of the Lanzhou Oil Refinery Under the First Five-Year Plan (1957); Source: Source D: Testimony of a Female Shanghai Cotton Weaver on Consumer Shortages (1956); Source: Source E: Recollection of a Chinese Engineer on Working Alongside Soviet Advisers (Mid-1950s)",
        "keyFigure": "Historical Actors",
        "figureRole": "Key Individual",
        "thematicStrand": "Key Topic 2 (KT2): Agriculture and Industry, 1949–65",
        "stages": [
          "Reasons for First Five-Year Plan",
          "USSR Financial & Technical Support",
          "Targets of the Plan",
          "Successes of the Plan",
          "Failures of the Plan"
        ],
        "vocabulary": [
          "First Five-Year Plan",
          "Sino-Soviet Treaty",
          "Anshan Steel",
          "Wuhan Yangtze River Bridge",
          "Heavy Industry",
          "Command Economy"
        ],
        "workbookPages": "KT2 pp. 7–9",
        "examFocus": "Edexcel Paper 3: Q1 Inference (4m) • Q2 Causation (12m) • Q3a Source Utility (8m) • Q3b–d Interpretations (4m+4m+16m+4 SPaG)"
      },
      {
        "num": 7,
        "title": "The Great Leap Forward & Great Famine, 1958–62",
        "keyTopic": "Key Topic 2 (KT2): Agriculture and Industry, 1949–65",
        "disciplinaryFocus": "Paper 3 Modern Depth Study (Q1 4m Inference, Q2 12m Explain Why, Q3a 8m Utility, Q3b–d 4m/4m/16m+4 SPaG Interpretations)",
        "sources": "Source: Source A: Great Leap Forward Rural Propaganda Wall Mural in Shanghai Countryside (1958); Source: Source B: Peng Dehuai’s Private Letter to Mao at the Lushan Conference (14 July 1959); Source: Source C: 1958 Four Pests Campaign Poster: \"Everybody Comes to Beat Sparrows\"; Source: Source D: Testimony of a Henan Commune Villager During the Xinyang Famine (Winter 1959); Source: Source E: Statement by Liu Shaoqi to the Seven Thousand Cadres Conference (January 1962)",
        "keyFigure": "Historical Actors",
        "figureRole": "Key Individual",
        "thematicStrand": "Key Topic 2 (KT2): Agriculture and Industry, 1949–65",
        "stages": [
          "Reasons for the Great Leap",
          "Communes & Lysenkoism",
          "Successes, Failures & Causes",
          "Lushan Conference (1959)",
          "The Great Famine"
        ],
        "vocabulary": [
          "Great Leap Forward",
          "People’s Communes",
          "Lysenkoism",
          "Backyard Furnaces",
          "Lushan Conference",
          "Great Famine"
        ],
        "workbookPages": "KT2 pp. 10–12",
        "examFocus": "Edexcel Paper 3: Q1 Inference (4m) • Q2 Causation (12m) • Q3a Source Utility (8m) • Q3b–d Interpretations (4m+4m+16m+4 SPaG)"
      },
      {
        "num": 8,
        "title": "Economic Reform Under Liu & Deng, 1962–65",
        "keyTopic": "Key Topic 2 (KT2): Agriculture and Industry, 1949–65",
        "disciplinaryFocus": "Paper 3 Modern Depth Study (Q1 4m Inference, Q2 12m Explain Why, Q3a 8m Utility, Q3b–d 4m/4m/16m+4 SPaG Interpretations)",
        "sources": "Source: Source A: Workers Operating Drilling Equipment at the Daqing Oilfield (1960s); Source: Source B: Deng Xiaoping’s Pragmatic Remarks at a Communist Youth League Meeting (July 1962); Source: Source C: Red Flag Canal Irrigation Works Built in Linxian, Hebei/Henan Border (1962); Source: Source D: Recollection of an Anhui Villager Returning to Household Plots (1962–63); Source: Source E: Mao Zedong’s Warning to the CCP Central Committee (September 1962)",
        "keyFigure": "Historical Actors",
        "figureRole": "Key Individual",
        "thematicStrand": "Key Topic 2 (KT2): Agriculture and Industry, 1949–65",
        "stages": [
          "Mao Steps Back",
          "Restoration of Private Farming",
          "Features of Rural Reform",
          "Industrial & Financial Reform",
          "Recovery & Mao’s Alarm"
        ],
        "vocabulary": [
          "Liu Shaoqi",
          "Deng Xiaoping",
          "Seven Thousand Cadres Conference",
          "Production Teams",
          "Private Farming",
          "Daqing Oilfield"
        ],
        "workbookPages": "KT2 pp. 13–15",
        "examFocus": "Edexcel Paper 3: Q1 Inference (4m) • Q2 Causation (12m) • Q3a Source Utility (8m) • Q3b–d Interpretations (4m+4m+16m+4 SPaG)"
      },
      {
        "num": 9,
        "title": "Reasons for the Cultural Revolution, 1962–66",
        "keyTopic": "Key Topic 3 (KT3): The Cultural Revolution and Its Aftermath, 1966–76",
        "disciplinaryFocus": "Paper 3 Modern Depth Study (Q1 4m Inference, Q2 12m Explain Why, Q3a 8m Utility, Q3b–d 4m/4m/16m+4 SPaG Interpretations)",
        "sources": "Source: Source A: Cultural Revolution Propaganda Poster: \"Liu Shaoqi, Deng Xiaoping and Tao Zhu Must Get Out!\" (1966–67); Source: Source B: Mao Zedong’s Criticism of Elitist Education Before Politburo Colleagues (1964–65); Source: Source C: Mass Struggle Poster & Rally Against Peking University Leaders Lu Ping and Peng Peiyun (Summer 1966); Source: Source D: Mao Zedong’s \"Bombard the Headquarters\" Poster (5 August 1966); Source: Source E: Recollection of a Beijing Secondary Schoolgirl Reading Mao’s Call (Summer 1966)",
        "keyFigure": "Historical Actors",
        "figureRole": "Key Individual",
        "thematicStrand": "Key Topic 3 (KT3): The Cultural Revolution and Its Aftermath, 1966–76",
        "stages": [
          "Power Struggle: Mao, Liu & Deng",
          "Purification of Communism",
          "PLA & Cultural Radicals",
          "Wu Han Play & May Circular",
          "Launching the Attack on Liu & Deng"
        ],
        "vocabulary": [
          "Socialist Education Movement",
          "Lin Biao",
          "Jiang Qing",
          "Wu Han",
          "May Sixteenth Circular",
          "Bombard the Headquarters"
        ],
        "workbookPages": "KT3 pp. 4–6",
        "examFocus": "Edexcel Paper 3: Q1 Inference (4m) • Q2 Causation (12m) • Q3a Source Utility (8m) • Q3b–d Interpretations (4m+4m+16m+4 SPaG)"
      },
      {
        "num": 10,
        "title": "The Red Guards and the Red Terror, 1966–67",
        "keyTopic": "Key Topic 3 (KT3): The Cultural Revolution and Its Aftermath, 1966–76",
        "disciplinaryFocus": "Paper 3 Modern Depth Study (Q1 4m Inference, Q2 12m Explain Why, Q3a 8m Utility, Q3b–d 4m/4m/16m+4 SPaG Interpretations)",
        "sources": "Source: Source A: Jiang Qing, Zhou Enlai, and Kang Sheng Addressing Red Guards in Beijing (December 1966); Source: Source B: Red Guard Proclamation on Smashing the \"Four Olds\" in Beijing (August 1966); Source: Source C: Street Walls Covered in Big-Character Posters (Dazibao) During the Cultural Revolution (1967); Source: Source D: Account by a Surviving Beijing Teacher of a 1966 Struggle Session; Source: Source E: Confidential Warning From a Former Red Guard on Factional Warfare (1967)",
        "keyFigure": "Historical Actors",
        "figureRole": "Key Individual",
        "thematicStrand": "Key Topic 3 (KT3): The Cultural Revolution and Its Aftermath, 1966–76",
        "stages": [
          "Mao’s Hold on Young People",
          "Four Olds & Cultural Destruction",
          "Jiang Qing & Attack on CCP",
          "The Use of Terror",
          "Growth of Anarchy"
        ],
        "vocabulary": [
          "Red Guards",
          "Four Olds",
          "Song Binbin",
          "January Storm",
          "Struggle Sessions",
          "Lao She"
        ],
        "workbookPages": "KT3 pp. 7–9",
        "examFocus": "Edexcel Paper 3: Q1 Inference (4m) • Q2 Causation (12m) • Q3a Source Utility (8m) • Q3b–d Interpretations (4m+4m+16m+4 SPaG)"
      },
      {
        "num": 11,
        "title": "Effects of the Cultural Revolution, 1966–71",
        "keyTopic": "Key Topic 3 (KT3): The Cultural Revolution and Its Aftermath, 1966–76",
        "disciplinaryFocus": "Paper 3 Modern Depth Study (Q1 4m Inference, Q2 12m Explain Why, Q3a 8m Utility, Q3b–d 4m/4m/16m+4 SPaG Interpretations)",
        "sources": "Source: Source A: Shanghai Cultural Revolution Poster: \"Smash Economism!\" (March 1967); Source: Source B: Recollection of a Former Senior Engineer Forced Out of a Wuhan Steel Plant (1968); Source: Source C: Public Struggle Session Against Tibetan Leader the Panchen Lama (1964–1966); Source: Source D: Official CCP Central Committee Communiqué Announcing Lin Biao’s Death (1971–72); Source: Source E: Diary Extract of a Shanghai Schoolgirl Barred From University Entrance (1969)",
        "keyFigure": "Historical Actors",
        "figureRole": "Key Individual",
        "thematicStrand": "Key Topic 3 (KT3): The Cultural Revolution and Its Aftermath, 1966–76",
        "stages": [
          "Purging CCP, Liu & Deng",
          "Rise & Fall of Lin Biao",
          "Social Effects & Education",
          "Industry & Removal of Technicians",
          "Move to Countryside & Farming"
        ],
        "vocabulary": [
          "Revolutionary Committees",
          "Ninth Party Congress",
          "Project 571",
          "Lost Generation",
          "Stinking Ninth Category",
          "Economism"
        ],
        "workbookPages": "KT3 pp. 10–12",
        "examFocus": "Edexcel Paper 3: Q1 Inference (4m) • Q2 Causation (12m) • Q3a Source Utility (8m) • Q3b–d Interpretations (4m+4m+16m+4 SPaG)"
      },
      {
        "num": 12,
        "title": "The End of the Cultural Revolution, 1968–76",
        "keyTopic": "Key Topic 3 (KT3): The Cultural Revolution and Its Aftermath, 1966–76",
        "disciplinaryFocus": "Paper 3 Modern Depth Study (Q1 4m Inference, Q2 12m Explain Why, Q3a 8m Utility, Q3b–d 4m/4m/16m+4 SPaG Interpretations)",
        "sources": "Source: Source A: Official Certificate of Honour for the Down to the Countryside Movement (1970s); Source: Source B: Recollection of a Sent-Down Shanghai Youth in Heilongjiang (1969–74); Source: Source C: Chairman Mao Memorial Hall (Mausoleum) Built in Tiananmen Square (1976–77); Source: Source D: Anonymous Protest Poem Pasted at Tiananmen Square During Zhou Enlai Mourning (April 1976); Source: Source E: CCP Central Committee Notice Confirming Arrest of the Gang of Four (October 1976)",
        "keyFigure": "Historical Actors",
        "figureRole": "Key Individual",
        "thematicStrand": "Key Topic 3 (KT3): The Cultural Revolution and Its Aftermath, 1966–76",
        "stages": [
          "End of Red Guards & PLA Order",
          "Down to the Villages Campaign",
          "Zhou Enlai & Deng’s Return",
          "Gang of Four & Mao’s Death",
          "Fall of the Gang of Four"
        ],
        "vocabulary": [
          "Down to the Countryside",
          "Zhiqing",
          "Richard Nixon",
          "Four Modernisations",
          "Gang of Four",
          "Hua Guofeng"
        ],
        "workbookPages": "KT3 pp. 13–15",
        "examFocus": "Edexcel Paper 3: Q1 Inference (4m) • Q2 Causation (12m) • Q3a Source Utility (8m) • Q3b–d Interpretations (4m+4m+16m+4 SPaG)"
      },
      {
        "num": 13,
        "title": "Communist Control, Propaganda & the Laogai, 1949–76",
        "keyTopic": "Key Topic 4 (KT4): Social and Cultural Changes, 1949–76",
        "disciplinaryFocus": "Paper 3 Modern Depth Study (Q1 4m Inference, Q2 12m Explain Why, Q3a 8m Utility, Q3b–d 4m/4m/16m+4 SPaG Interpretations)",
        "sources": "Source: Source A: Collection of Enamel Chairman Mao Loyalty Badges (1966–1971); Source: Source B: Secret Letter Written in Blood by Imprisoned Student Dissident Lin Zhao (c.1965); Source: Source C: Propaganda Lithograph: \"Raise Up the Great Red Flag of Mao Zedong’s Thought\" (c.1967); Source: Source D: Recollection of a Former \"Rightist\" Inmate in a Qinghai Laogai Camp (1958–62); Source: Source E: State Regulations on Reform Through Labour (Article 2, August 1954)",
        "keyFigure": "Historical Actors",
        "figureRole": "Key Individual",
        "thematicStrand": "Key Topic 4 (KT4): Social and Cultural Changes, 1949–76",
        "stages": [
          "Propaganda Across Daily Life",
          "Censorship & Silenced Voices",
          "The Cult of Mao",
          "Thought Control & Danwei",
          "Reform Through Labour (Laogai)"
        ],
        "vocabulary": [
          "Cult of Mao",
          "Censorship",
          "Thought Control",
          "Dang’an",
          "Laogai",
          "Zhang Zhixin"
        ],
        "workbookPages": "KT4 pp. 4–6",
        "examFocus": "Edexcel Paper 3: Q1 Inference (4m) • Q2 Causation (12m) • Q3a Source Utility (8m) • Q3b–d Interpretations (4m+4m+16m+4 SPaG)"
      },
      {
        "num": 14,
        "title": "Family Life and the Role of Women, 1949–76",
        "keyTopic": "Key Topic 4 (KT4): Social and Cultural Changes, 1949–76",
        "disciplinaryFocus": "Paper 3 Modern Depth Study (Q1 4m Inference, Q2 12m Explain Why, Q3a 8m Utility, Q3b–d 4m/4m/16m+4 SPaG Interpretations)",
        "sources": "Source: Source A: Women Preparing Food Inside a People’s Commune Canteen Kitchen (1958); Source: Source B: Articles 1 and 2 of the Marriage Law of the People’s Republic of China (1 May 1950); Source: Source C: Chairman Mao Zedong with Dazhai Model Brigade Leader Chen Yonggui (1966); Source: Source D: Recollection of a Shanxi Commune Peasant Woman on Daily Work and Home Chores (1960s); Source: Source E: Recollection of a Shanghai Cotton Mill Mother Using Work-Unit Childcare (1956)",
        "keyFigure": "Historical Actors",
        "figureRole": "Key Individual",
        "thematicStrand": "Key Topic 4 (KT4): Social and Cultural Changes, 1949–76",
        "stages": [
          "Foot Binding & Marriage Law",
          "Mixed Impact of Marriage Law",
          "Collectivisation & Rural Communes",
          "Town Families & Women Workers",
          "Double Burden & Limits"
        ],
        "vocabulary": [
          "Marriage Law (1950)",
          "Foot Binding",
          "Women’s Federation",
          "Iron Girls",
          "Work-Points",
          "Double Burden"
        ],
        "workbookPages": "KT4 pp. 7–9",
        "examFocus": "Edexcel Paper 3: Q1 Inference (4m) • Q2 Causation (12m) • Q3a Source Utility (8m) • Q3b–d Interpretations (4m+4m+16m+4 SPaG)"
      },
      {
        "num": 15,
        "title": "Education and Health Under Mao, 1949–76",
        "keyTopic": "Key Topic 4 (KT4): Social and Cultural Changes, 1949–76",
        "disciplinaryFocus": "Paper 3 Modern Depth Study (Q1 4m Inference, Q2 12m Explain Why, Q3a 8m Utility, Q3b–d 4m/4m/16m+4 SPaG Interpretations)",
        "sources": "Source: Source A: Shanghai Residents Reading Picture-Story Booklets During Early Literacy Drive (Sept 1951); Source: Source B: Mao Zedong’s \"June 26 Directive\" Criticising China’s Ministry of Health (26 June 1965); Source: Source C: Clean Municipal Water Works Facility in Shanghai (April 1967); Source: Source D: Recollection of a Teenage Barefoot Doctor Serving in Rural Anhui (1970); Source: Source E: Recollection of a Former Beijing Secondary Student on Post-1966 Classrooms (1971)",
        "keyFigure": "Historical Actors",
        "figureRole": "Key Individual",
        "thematicStrand": "Key Topic 4 (KT4): Social and Cultural Changes, 1949–76",
        "stages": [
          "Causes of Changes in Education",
          "Growth in Literacy & Pinyin",
          "Collapse of Education After 1966",
          "Health Provision & Barefoot Doctors",
          "Healthcare Successes & Failures"
        ],
        "vocabulary": [
          "Hanyu Pinyin",
          "Simplified Characters",
          "Patriotic Hygiene",
          "Barefoot Doctors",
          "Schistosomiasis",
          "Lost Generation"
        ],
        "workbookPages": "KT4 pp. 10–12",
        "examFocus": "Edexcel Paper 3: Q1 Inference (4m) • Q2 Causation (12m) • Q3a Source Utility (8m) • Q3b–d Interpretations (4m+4m+16m+4 SPaG)"
      },
      {
        "num": 16,
        "title": "Cultural Change, Art & Attacks on Religion, 1949–76",
        "keyTopic": "Key Topic 4 (KT4): Social and Cultural Changes, 1949–76",
        "disciplinaryFocus": "Paper 3 Modern Depth Study (Q1 4m Inference, Q2 12m Explain Why, Q3a 8m Utility, Q3b–d 4m/4m/16m+4 SPaG Interpretations)",
        "sources": "Source: Source A: White Horse Temple in Luoyang — One of China’s Oldest Buddhist Sites Ransacked in 1966; Source: Source B: Jiang Qing’s Speech to Military Cultural Workers on Revolutionary Literature and Art (Feb 1966); Source: Source C: Muslim Men Praying Inside a Mosque in Western China (c.1950); Source: Source D: Recollection of a Chinese Protestant Pastor’s Daughter on Secret House Worship (1967); Source: Source E: Statement From Tan Houlan’s Red Guard Raid Team at the Temple of Confucius, Qufu (Nov 1966)",
        "keyFigure": "Historical Actors",
        "figureRole": "Key Individual",
        "thematicStrand": "Key Topic 4 (KT4): Social and Cultural Changes, 1949–76",
        "stages": [
          "Attacking Traditional Culture",
          "Jiang Qing & Model Operas",
          "Suppression of Christianity",
          "Confucianism, Buddhism & Ancestors",
          "Islam & Persistent Beliefs"
        ],
        "vocabulary": [
          "Eight Model Operas",
          "Three-Self Patriotic",
          "Ancestor Worship",
          "Confucianism",
          "Red Detachment of Women",
          "Qufu"
        ],
        "workbookPages": "KT4 pp. 13–15",
        "examFocus": "Edexcel Paper 3: Q1 Inference (4m) • Q2 Causation (12m) • Q3a Source Utility (8m) • Q3b–d Interpretations (4m+4m+16m+4 SPaG)"
      }
    ]
  },
  "cme_new": {
    "unitId": "cme_new",
    "yearGroup": "GCSE (9–1)",
    "keyStage": "GCSE",
    "title": "Conflict in the Middle East (1945–1995)",
    "subtitle": "Pearson Edexcel GCSE History (Paper 2)",
    "overarchingEnquiry": "Why has peace proved so elusive in the Middle East?",
    "textbookPdf": "/pdfs/cme_new_textbook_KT1.pdf",
    "workbookPdf": "/pdfs/cme_new_pupil_workbook_KT1.pdf",
    "enquiries": [
      {
        "num": 1,
        "title": "KT 1.0: Imperial Promises & The British Mandate, 1915–1939",
        "enquiryQuestion": "How did conflicting British promises make war in Palestine inevitable?",
        "disciplinaryFocus": "Edexcel Paper 2 (Period Study): Q1 Consequences (8m) • Q2 Analytical Narrative (8m) • Q3 Importance (16m)",
        "sources": "Source A: McMahon's Letter to Sharif Hussein of Mecca (24 October 1915); Source B: The Sykes-Picot Agreement Map (May 1916); Source C: The Balfour Declaration (2 November 1917); Source D: General Allenby Enters Jerusalem (11 December 1917)",
        "keyFigure": "Historical Actors",
        "figureRole": "Key Individual",
        "thematicStrand": "Pearson Edexcel GCSE History (Paper 2)",
        "stages": [
          "The McMahon-Hussein Correspondence",
          "The Secret Sykes-Picot Agreement",
          "The Balfour Declaration",
          "The British Mandate & Rising Immigration",
          "The Arab Revolt & The 1939 White Paper"
        ],
        "vocabulary": [
          "Sykes-Picot Agreement",
          "Mandate",
          "Balfour Declaration",
          "Zionism",
          "Arab Nationalism",
          "Chokepoint"
        ]
      },
      {
        "num": 2,
        "title": "KT 1.1: The End of the British Mandate, 1945–1947",
        "enquiryQuestion": "Why did Britain hand Palestine back to the UN in 1947?",
        "disciplinaryFocus": "Edexcel Paper 2 (Period Study): Q1 Consequences (8m) • Q2 Analytical Narrative (8m) • Q3 Importance (16m)",
        "sources": "Source A: Survivors in the Bergen-Belsen Camp Hospital after Liberation (1945); Source B: Jewish Leaders Detained at Latrun after Operation Agatha (June 1946); Source C: The King David Hotel after the Bombing (22 July 1946); Source D: The Sergeants Affair, Netanya (July 1947)",
        "keyFigure": "Historical Actors",
        "figureRole": "Key Individual",
        "thematicStrand": "Pearson Edexcel GCSE History (Paper 2)",
        "stages": [
          "Holocaust Survivors & The 1,500 Monthly Limit",
          "The Zionist Paramilitary Insurgency",
          "The King David Hotel Bombing",
          "The Sergeants Affair & Public Backlash",
          "The SS Exodus Crisis & Handover to the UN"
        ],
        "vocabulary": [
          "1939 White Paper",
          "Jewish Agency",
          "Irgun",
          "King David Hotel",
          "Mandate",
          "UN Resolution 181"
        ]
      },
      {
        "num": 3,
        "title": "KT 1.2: The Creation of Israel & The 1948–49 War",
        "enquiryQuestion": "How did Israel survive the 1948–49 War, and at what human cost?",
        "disciplinaryFocus": "Edexcel Paper 2 (Period Study): Q1 Consequences (8m) • Q2 Analytical Narrative (8m) • Q3 Importance (16m)",
        "sources": "Source A: The Arab Invasion of 15 May 1948 — Two Explanations; Source B: An Israeli Avia S-199 Fighter Supplied by Czechoslovakia (June 1948); Source C: Refugees at Khan Yunis Camp, Gaza (1948–49) — Return or Resettlement?; Source D: Jordan's Arab Legion on the Walls of Jerusalem's Old City (1948)",
        "keyFigure": "Historical Actors",
        "figureRole": "Key Individual",
        "thematicStrand": "Pearson Edexcel GCSE History (Paper 2)",
        "stages": [
          "The Declaration of the State of Israel & The Pan-Arab Invasion",
          "The First UN Truce & The Czech Arms Supply",
          "The Palestinian Refugee Crisis (The Nakba)",
          "The 1949 Armistice Agreements (The Green Line)",
          "The Israeli Law of Return & Demographic Surge"
        ],
        "vocabulary": [
          "Declaration of the State of Israel",
          "First Truce",
          "Al-Nakba",
          "Green Line",
          "UNRWA",
          "Law of Return"
        ]
      },
      {
        "num": 4,
        "title": "KT 1.3: Nasser and the Suez Crisis, 1955–1957",
        "enquiryQuestion": "Why did the Suez Crisis happen, and who really won?",
        "disciplinaryFocus": "Edexcel Paper 2 (Period Study): Q1 Consequences (8m) • Q2 Analytical Narrative (8m) • Q3 Importance (16m)",
        "sources": "Source A: The Gaza Raid (28 February 1955) — Reprisal or Aggression?; Source B: Nasser with Nehru at Bandung (April 1955) and the Czech Arms Announcement (27 September 1955); Source C: Al-Ahram Front Page Announcing the Nationalisation of the Suez Canal Company (27 July 1956); Source D: RAF Reconnaissance Photograph of Port Said (November 1956)",
        "keyFigure": "Historical Actors",
        "figureRole": "Key Individual",
        "thematicStrand": "Pearson Edexcel GCSE History (Paper 2)",
        "stages": [
          "The Gaza Raid",
          "The Czech Arms Deal",
          "Dam Loans Cancelled & Suez Canal Nationalised",
          "The Secret Sèvres Plot & Invasion",
          "US Ultimatum & British Retreat"
        ],
        "vocabulary": [
          "Pan-Arabism",
          "Czech Arms Deal",
          "Nationalisation",
          "Secret Sèvres Agreement",
          "UNEF",
          "Straits of Tiran"
        ]
      },
      {
        "num": 5,
        "title": "KT 2.1: Rising Tensions: Water & Border Raids, 1964–1967",
        "enquiryQuestion": "Why did border tensions spiral towards another war by 1967?",
        "disciplinaryFocus": "Edexcel Paper 2 (Period Study): Q1 Consequences (8m) • Q2 Analytical Narrative (8m) • Q3 Importance (16m)",
        "sources": "Source A: The PLO Charter and Prime Minister Eshkol on the Threats of 1964; Source B: The Banias Spring, One of the River Jordan's Headwaters; Source C: Relief Map of the Golan Heights Above the Hula Valley; Source D: UN Security Council Resolution 228 on the Samu Raid",
        "keyFigure": "Historical Actors",
        "figureRole": "Key Individual",
        "thematicStrand": "Pearson Edexcel GCSE History (Paper 2)",
        "stages": [
          "The 1964 Cairo Conference & Founding of the PLO",
          "The Dispute Over the River Jordan Waterways",
          "Syrian Support for Fatah Border Raids",
          "The Israeli Raid on Samu",
          "The Aerial Battle of 7 April 1967"
        ],
        "vocabulary": [
          "Cairo Conference (1964)",
          "PLO (Palestine Liberation Organisation)",
          "Fatah",
          "National Water Carrier",
          "Samu Raid (1966)",
          "7 April 1967 Dogfight"
        ]
      },
      {
        "num": 6,
        "title": "KT 2.2: The Six-Day War, May–June 1967",
        "enquiryQuestion": "How did the May 1967 crisis end in a six-day Israeli victory?",
        "disciplinaryFocus": "Edexcel Paper 2 (Period Study): Q1 Consequences (8m) • Q2 Analytical Narrative (8m) • Q3 Importance (16m)",
        "sources": "Source A: Nasser and Eshkol on the Closure of the Straits of Tiran; Source B: The Egyptian–Jordanian Defence Pact and Israel's Fear of Encirclement; Source C: Israeli Armour Advancing Across Sinai, June 1967; Source D: Israeli Commanders Enter Jerusalem's Old City Through Lions' Gate",
        "keyFigure": "Historical Actors",
        "figureRole": "Key Individual",
        "thematicStrand": "Pearson Edexcel GCSE History (Paper 2)",
        "stages": [
          "Soviet Warning, UNEF Expelled & Tiran Closed",
          "The Jordan Defence Pact & Unity Cabinet",
          "Operation Focus: Pre-Emptive Air Supremacy",
          "Sinai Advance & Capture of East Jerusalem",
          "Storming the Golan Heights & Six-Day Victory"
        ],
        "vocabulary": [
          "UNEF (UN Emergency Force)",
          "Straits of Tiran",
          "Pre-emptive Strike",
          "Air Supremacy",
          "West Bank",
          "Western Wall"
        ]
      },
      {
        "num": 7,
        "title": "KT 2.3: Occupied Territories & UN Resolution 242",
        "enquiryQuestion": "Why did Israel’s 1967 victory make lasting peace even harder?",
        "disciplinaryFocus": "Edexcel Paper 2 (Period Study): Q1 Consequences (8m) • Q2 Analytical Narrative (8m) • Q3 Importance (16m)",
        "sources": "Source A: CIA Reference Map of Israel and the Occupied Territories (Post-1978); Source B: The Khartoum Resolution and Israel's Response; Source C: UN Security Council Resolution 242 and Its Competing Readings; Source D: Map of the Allon Plan",
        "keyFigure": "Historical Actors",
        "figureRole": "Key Individual",
        "thematicStrand": "Pearson Edexcel GCSE History (Paper 2)",
        "stages": [
          "The Capture of East Jerusalem",
          "The Khartoum Summit & The \"Three No’s\"",
          "UN Resolution 242: \"Land for Peace\"",
          "The Beginning of Israeli Settlements",
          "The Bar-Lev Line on the Suez Canal"
        ],
        "vocabulary": [
          "Occupied Territories",
          "Khartoum Conference",
          "The Three Noes",
          "UN Resolution 242",
          "Land for Peace",
          "Israeli Settlements"
        ]
      },
      {
        "num": 8,
        "title": "KT 2.4: The PLO, Black September & Munich, 1968–1972",
        "enquiryQuestion": "Why did Palestinian groups turn to international violence, and did it work?",
        "disciplinaryFocus": "Edexcel Paper 2 (Period Study): Q1 Consequences (8m) • Q2 Analytical Narrative (8m) • Q3 Importance (16m)",
        "sources": "Source A: Yasser Arafat in Battle Fatigues at the Cairo Summit (27 September 1970); Source B: King Hussein of Jordan Meets US President Nixon After Black September (8 December 1970); Source C: Map of Fedayeen Bases and the Syrian Incursion, Jordan (1970); Source D: Palestinian Refugee Children Amid Camp Ruins in Amman After Black September (1970)",
        "keyFigure": "Historical Actors",
        "figureRole": "Key Individual",
        "thematicStrand": "Pearson Edexcel GCSE History (Paper 2)",
        "stages": [
          "The Battle of Karameh",
          "The PFLP Airplane Hijacks at Dawson’s Field",
          "Black September (Civil War in Jordan)",
          "The Munich Olympics Massacre",
          "Israeli Retaliation (Operation Wrath of God)"
        ],
        "vocabulary": [
          "Fedayeen",
          "Battle of Karameh (1968)",
          "PFLP",
          "Dawson's Field (1970)",
          "Black September (1970)",
          "Munich Olympics (1972)"
        ]
      },
      {
        "num": 9,
        "title": "KT 2.5: The War of Attrition & Yom Kippur War, 1969–1973",
        "enquiryQuestion": "How did war and oil in 1973 finally break the diplomatic deadlock?",
        "disciplinaryFocus": "Edexcel Paper 2 (Period Study): Q1 Consequences (8m) • Q2 Analytical Narrative (8m) • Q3 Importance (16m)",
        "sources": "Source A: Nasser and the Israeli Army on the War of Attrition; Source B: Sadat's 1971 Peace Initiative and Israel's Reply; Source C: Egyptian Forces Cross the Suez Canal (October 1973); Source D: Israeli Tanks Cross the Canal at Deversoir (October 1973)",
        "keyFigure": "Historical Actors",
        "figureRole": "Key Individual",
        "thematicStrand": "Pearson Edexcel GCSE History (Paper 2)",
        "stages": [
          "The War of Attrition",
          "Sadat Expels Soviet Advisers",
          "The Surprise Attack on Yom Kippur",
          "The US Emergency Airlift & Israeli Counter-Attack",
          "The Arab Oil Embargo & Ceasefire"
        ],
        "vocabulary": [
          "War of Attrition",
          "Bar-Lev Line",
          "Anwar Sadat",
          "Yom Kippur",
          "OPEC Oil Embargo",
          "Shuttle Diplomacy"
        ]
      },
      {
        "num": 10,
        "title": "KT 3.1: Shuttle Diplomacy to Camp David, 1974–1981",
        "enquiryQuestion": "How did Egypt and Israel make peace—and why did it cost Sadat his life?",
        "disciplinaryFocus": "Edexcel Paper 2 (Period Study): Q1 Consequences (8m) • Q2 Analytical Narrative (8m) • Q3 Importance (16m)",
        "sources": "Source A: Official Portrait of US Secretary of State Henry Kissinger (1970s); Source B: Sadat's Knesset Speech and Begin's Reply (20 November 1977); Source C: Sadat, Carter and Begin at the Signing of the Camp David Accords (17 September 1978); Source D: Sadat, Carter and Begin Join Hands at the Treaty Signing (26 March 1979)",
        "keyFigure": "Historical Actors",
        "figureRole": "Key Individual",
        "thematicStrand": "Pearson Edexcel GCSE History (Paper 2)",
        "stages": [
          "Kissinger’s Shuttle Diplomacy",
          "Sadat’s Historic Visit to Jerusalem",
          "The Camp David Summit",
          "The Egypt-Israel Peace Treaty",
          "Arab Boycott & The Assassination of Sadat"
        ],
        "vocabulary": [
          "Stagflation",
          "Shuttle Diplomacy",
          "Sinai II Agreement",
          "Likud",
          "Camp David Accords",
          "Treaty of Washington"
        ]
      },
      {
        "num": 11,
        "title": "KT 3.2: The PLO in Lebanon & The 1982 Invasion, 1974–1985",
        "enquiryQuestion": "Did Israel’s 1982 invasion of Lebanon solve its northern security problem or create a deeper crisis?",
        "disciplinaryFocus": "Edexcel Paper 2 (Period Study): Q1 Consequences (8m) • Q2 Analytical Narrative (8m) • Q3 Importance (16m)",
        "sources": "Source A: Yasser Arafat’s Speech to the UN General Assembly (13 November 1974); Source B: Israeli Troops Beside Lebanese Civilians During Operation Litani (March 1978); Source C: Defence Minister Ariel Sharon Overlooking Besieged West Beirut (Summer 1982); Source D: Official Inquiry Into the Sabra and Shatila Massacres (February 1983)",
        "keyFigure": "Historical Actors",
        "figureRole": "Key Individual",
        "thematicStrand": "Pearson Edexcel GCSE History (Paper 2)",
        "stages": [
          "Arafat’s 1974 Speech to the UN",
          "PLO Activities in Lebanon & Operation Litani",
          "Operation Peace for Galilee & Siege of Beirut",
          "The Sabra and Shatila Massacres",
          "Results of the 1982 Invasion"
        ],
        "vocabulary": [
          "UN Observer Status",
          "Fatahland",
          "Operation Litani",
          "Operation Peace for Galilee",
          "Sabra and Shatila",
          "Hezbollah"
        ]
      },
      {
        "num": 12,
        "title": "KT 3.3: The Occupied Territories, First Intifada & 1988 UN Speech, 1987–1993",
        "enquiryQuestion": "How did a stone-throwing uprising in Gaza and Arafat’s 1988 UN speech transform the search for peace?",
        "disciplinaryFocus": "Edexcel Paper 2 (Period Study): Q1 Consequences (8m) • Q2 Analytical Narrative (8m) • Q3 Importance (16m)",
        "sources": "Source A: Reference Map: Israel and the Occupied Territories (West Bank & Gaza Strip); Source B: Underground UNLU Leaflet Calling for Strikes and Boycotts (January 1988); Source C: Israeli Troops and Palestinian Demonstrators in the Gaza Strip (21 December 1987); Source D: Yasser Arafat’s UN Statement Renouncing Terrorism (December 1988)",
        "keyFigure": "Historical Actors",
        "figureRole": "Key Individual",
        "thematicStrand": "Pearson Edexcel GCSE History (Paper 2)",
        "stages": [
          "Tension in the Israeli Occupied Territories",
          "Outbreak of the First Palestinian Intifada",
          "Israel’s Response & Consequences of the Intifada",
          "Arafat Renounces Terrorism at the UN (1988)",
          "Significance of Arafat’s 1988 UN Speech"
        ],
        "vocabulary": [
          "Occupied Territories",
          "Jewish Settlements",
          "First Palestinian Intifada",
          "UNLU",
          "Hamas",
          "Two-State Solution"
        ]
      },
      {
        "num": 13,
        "title": "KT 3.4: Superpower Shifts, the Oslo Accords & Oslo II, 1989–1995",
        "enquiryQuestion": "Why did the Oslo Accords bring hope for peace, yet fail to end the conflict?",
        "disciplinaryFocus": "Edexcel Paper 2 (Period Study): Q1 Consequences (8m) • Q2 Analytical Narrative (8m) • Q3 Importance (16m)",
        "sources": "Source A: The Opening Session of the Madrid Peace Conference (30 October 1991); Source B: Shimon Peres Signs the Agreement Drafted in the Secret Oslo Channel (13 September 1993); Source C: The Rabin–Arafat Handshake on the White House Lawn (13 September 1993); Source D: The Oslo II Map (1995): Rabin and Edward Said on the Oslo Process",
        "keyFigure": "Historical Actors",
        "figureRole": "Key Individual",
        "thematicStrand": "Pearson Edexcel GCSE History (Paper 2)",
        "stages": [
          "The Madrid Peace Conference",
          "The Secret Oslo Negotiations",
          "The Oslo I Accord & The White House Handshake",
          "Israel-Jordan Peace Treaty & Oslo II",
          "Extremist Violence & The Assassination of Rabin"
        ],
        "vocabulary": [
          "Two-State Solution",
          "Madrid Conference",
          "Oslo I Accords",
          "Oslo II Accords",
          "Area A, B, C",
          "Yigal Amir"
        ]
      }
    ]
  },
  "edexcel_medicine": {
    "unitId": "edexcel_medicine",
    "yearGroup": "GCSE (9–1)",
    "keyStage": "GCSE",
    "title": "Medicine in Britain & the Western Front (c. 1250–Present)",
    "subtitle": "Pearson Edexcel GCSE History (Paper 1)",
    "overarchingEnquiry": "How has medicine changed from c1250 to the modern day?",
    "textbookPdf": "/pdfs/edexcel_medicine_textbook_medieval.pdf",
    "workbookPdf": "/pdfs/edexcel_medicine_pupil_workbook_medieval.pdf",
    "enquiries": [
      {
        "num": 1,
        "title": "KT1.1: Supernatural & Religious Explanations of Disease (c1250–c1500)",
        "enquiryQuestion": "Why did the medieval Catholic Church hold an unshakeable monopoly over beliefs about the causes of disease?",
        "disciplinaryFocus": "Edexcel Paper 1 (Option 11): Q1 Features (4m) • Q2a Source Utility (8m) • Q2b Follow-Up (4m) • Q3 Similarity/Difference (4m) • Q4 Causation (12m) • Q5/6 Judgement (16m+4 SPaG)",
        "sources": "Source A (Written Extract): Pastoral Letter of William Zouche, Archbishop of York, on the Pestilence (July 1348); Source B (Written Extract): The Sarum Rite for the Seclusion of Lepers (c.1300); Source C (Astrological Chart): The Zodiac Man (Homo Signorum), Almanac of Gutun Owain (c.1488–1489); Source D (Material Artefact): Openwork Pewter Pilgrim Badge of St Thomas Becket’s Shrine, Canterbury (c.1350–1400)",
        "keyFigure": "Historical Actors",
        "figureRole": "Key Individual",
        "thematicStrand": "KT1: c1250–c1500: Medicine in Medieval England",
        "stages": [
          "Divine Retribution & Original Sin",
          "Moral Taint: Leprosy & Lazar Houses",
          "Astrological Influences & The Zodiac Man",
          "Spiritual Intercession, Relics & Pilgrimage",
          "Monastic Scriptoria, Galen & Censorship"
        ],
        "vocabulary": [
          "God's Punishment",
          "Flagellation",
          "Astrology",
          "Miasma",
          "The Medieval Church"
        ]
      },
      {
        "num": 2,
        "title": "KT1.2: Rational Explanations: Galen, The Four Humours & Miasma (c1250–c1500)",
        "enquiryQuestion": "Why did ancient ideas like the Four Humours and miasma dominate medieval medicine?",
        "disciplinaryFocus": "Edexcel Paper 1 (Option 11): Q1 Features (4m) • Q2a Source Utility (8m) • Q2b Follow-Up (4m) • Q3 Similarity/Difference (4m) • Q4 Causation (12m) • Q5/6 Judgement (16m+4 SPaG)",
        "sources": "Source A (Written Extract): Bartholomew the Englishman, On the Properties of Things (De Proprietatibus Rerum, c.1240); Source B (Illuminated Manuscript): Humoral Qualities of Herbs & Foods, Tacuinum Sanitatis (c.1390); Source C (Written Extract): Galen of Pergamon, Method of Medicine, on the Theory of Opposites (c.1280 translation); Source D (Diagnostic Woodcut): Uroscopy Consultation from Johannes de Ketham’s Fasciculo de medicina (1493/1494)",
        "keyFigure": "Historical Actors",
        "figureRole": "Key Individual",
        "thematicStrand": "KT1: c1250–c1500: Medicine in Medieval England",
        "stages": [
          "Galen’s Rationality & University Training",
          "The Four Bodily Humours",
          "Galen’s Theory of Opposites",
          "The Matula & Diagnostic Uroscopy",
          "Miasma Theory & Foul Vapours"
        ],
        "vocabulary": [
          "Four Humours",
          "Theory of Opposites",
          "Urine Charts",
          "Miasma",
          "Galenic Dogma"
        ]
      },
      {
        "num": 3,
        "title": "KT1.3: Approaches to Prevention & Treatment: Rituals, Bleeding & Purging (c1250–c1500)",
        "enquiryQuestion": "Why did standard medieval medical treatments frequently endanger the lives of the patients they were meant to cure?",
        "disciplinaryFocus": "Edexcel Paper 1 (Option 11): Q1 Features (4m) • Q2a Source Utility (8m) • Q2b Follow-Up (4m) • Q3 Similarity/Difference (4m) • Q4 Causation (12m) • Q5/6 Judgement (16m+4 SPaG)",
        "sources": "Source A (Written Extract): Benedict of Peterborough, Miracles of St Thomas Becket (c.1200); Source B (Surgical Woodcut): The Phlebotomy \"Vein Man\" Chart, Fasciculo de medicina (1493/1494); Source C (Surgical Engraving): Early Modern Clyster Syringe & Enema Pipes; Source D (Written Extract): Compendium on the Preparation of Theriac, Guild of Apothecaries (c.1400)",
        "keyFigure": "Historical Actors",
        "figureRole": "Key Individual",
        "thematicStrand": "KT1: c1250–c1500: Medicine in Medieval England",
        "stages": [
          "Religious Rituals, Prayer & Penance",
          "Humoral Phlebotomy (Bloodletting)",
          "Purging, Vomiting & Enemas",
          "Herbal Apothecary Remedies & Theriac",
          "The Regimen Sanitatis & Clean Air"
        ],
        "vocabulary": [
          "Bloodletting",
          "Purging",
          "Regimen Sanitatis",
          "Theriaca",
          "Herbal Remedies"
        ]
      },
      {
        "num": 4,
        "title": "KT1.4: Medical Care Providers & Monastic Hospitals: ‘Care Not Cure’ (c1250–c1500)",
        "enquiryQuestion": "How did social hierarchy and the Catholic Church shape who provided medical care in medieval England?",
        "disciplinaryFocus": "Edexcel Paper 1 (Option 11): Q1 Features (4m) • Q2a Source Utility (8m) • Q2b Follow-Up (4m) • Q3 Similarity/Difference (4m) • Q4 Causation (12m) • Q5/6 Judgement (16m+4 SPaG)",
        "sources": "Source A (Written Extract): Geoffrey Chaucer, Description of the \"Doctour of Phisik\", The Canterbury Tales (c.1387); Source B (Civic Record): Ordinance of the Pepperers and Apothecaries of Cheapside, City of London (1316); Source C (Surgical Illumination): Medieval Surgeon Treating a Head Wound, Chirurgia of Roger Frugardi (c.1300); Source D (Written Extract): Statutes of St Bartholomew’s Hospital, London (1123 / 1316 revision)",
        "keyFigure": "Historical Actors",
        "figureRole": "Key Individual",
        "thematicStrand": "KT1: c1250–c1500: Medicine in Medieval England",
        "stages": [
          "University Physicians & High Consultation Fees",
          "Guild Apothecaries & Spicers",
          "Barber-Surgeons & Wound Care",
          "Monastic Hospitals: Care Not Cure",
          "Women Healers & Household Care"
        ],
        "vocabulary": [
          "Monastic Infirmary",
          "Barber-Surgeon",
          "Apothecary",
          "University-Trained Physician",
          "Wise Woman"
        ]
      },
      {
        "num": 5,
        "title": "KT1.5: Case Study: Dealing with the Black Death (1348–1349)",
        "enquiryQuestion": "Why were medieval communities, doctors, and civic authorities completely powerless to stop the Black Death?",
        "disciplinaryFocus": "Edexcel Paper 1 (Option 11): Q1 Features (4m) • Q2a Source Utility (8m) • Q2b Follow-Up (4m) • Q3 Similarity/Difference (4m) • Q4 Causation (12m) • Q5/6 Judgement (16m+4 SPaG)",
        "sources": "Source A (Written Extract): Giovanni Boccaccio, The Decameron, Eyewitness Account of Plague in Florence (1348); Source B (Clinical Woodcut): Physician Attending a Bedridden Plague Victim, Fasciculo de medicina (1493/1494); Source C (Historical Miniature): The Flagellants Performing Public Penance at Doornik (1349); Source D (Written Extract): Royal Proclamation of King Edward III to the Mayor of London (April 1349)",
        "keyFigure": "Historical Actors",
        "figureRole": "Key Individual",
        "thematicStrand": "KT1: c1250–c1500: Medicine in Medieval England",
        "stages": [
          "Arrival of the Pestilence at Melcombe Regis",
          "Buboes & Pneumonic Terror",
          "Desperate Cures & Bloodletting",
          "King Edward III’s Cleanliness Order",
          "Mass Burial Pits & Demographic Collapse"
        ],
        "vocabulary": [
          "Black Death",
          "Buboes",
          "Quarantine",
          "Pomander",
          "Winchester Cemetery Order"
        ]
      },
      {
        "num": 6,
        "title": "KT2.1: The New Spirit of Enquiry: Humanism, The Printing Press & The Royal Society (c1500–c1700)",
        "enquiryQuestion": "How did the invention of printing and the scientific method challenge 1,500 years of medical orthodoxy?",
        "disciplinaryFocus": "Edexcel Paper 1 (Option 11): Q1 Features (4m) • Q2a Source Utility (8m) • Q2b Follow-Up (4m) • Q3 Similarity/Difference (4m) • Q4 Causation (12m) • Q5/6 Judgement (16m+4 SPaG)",
        "sources": "Source A: Renaissance Printing House with Movable Metal Type, by Jan van der Straet (Stradanus, c.1580); Source B: Desiderius Erasmus, The Praise of Folly, on Humanism and Scholastic Ignorance (1511); Source C: Second Royal Charter Granted to the Royal Society of London by King Charles II (1662); Source D: Henry Oldenburg, Preface to Philosophical Transactions, Volume 1 (March 1665)",
        "keyFigure": "Historical Actors",
        "figureRole": "Key Individual",
        "thematicStrand": "KT2: c1500–c1700: The Medical Renaissance in England",
        "stages": [
          "The Printing Press & Information Revolution",
          "Renaissance Humanism & Ancient Texts",
          "Foundation of the Royal Society",
          "Philosophical Transactions & Peer Review",
          "Early Microscopes & Animalcules"
        ],
        "vocabulary": [
          "Church Monasteries",
          "Printing Press",
          "The Royal Society",
          "Nullius in Verba",
          "Philosophical Transactions",
          "Renaissance Paradox"
        ]
      },
      {
        "num": 7,
        "title": "KT2.2: Thomas Sydenham & The Art of Bedside Observation (1676)",
        "enquiryQuestion": "How did Thomas Sydenham's focus on direct observation challenge traditional medical practice?",
        "disciplinaryFocus": "Edexcel Paper 1 (Option 11): Q1 Features (4m) • Q2a Source Utility (8m) • Q2b Follow-Up (4m) • Q3 Similarity/Difference (4m) • Q4 Causation (12m) • Q5/6 Judgement (16m+4 SPaG)",
        "sources": "Source A: Thomas Sydenham on Treating Malarial \"Agues\" with Peruvian Bark (1676); Source B: Thomas Sydenham on the \"Cool Regimen\" for Smallpox (1676); Source C: Title Page of Thomas Sydenham’s Observationes Medicae (1676; Geneva Edition, 1683); Source D: Thomas Sydenham, Observationes Medicae, on Bedside Observation (1676)",
        "keyFigure": "Historical Actors",
        "figureRole": "Key Individual",
        "thematicStrand": "KT2: c1500–c1700: The Medical Renaissance in England",
        "stages": [
          "Thomas Sydenham & Bedside Observation",
          "Quinine & Cinchona Bark for Malaria",
          "Cool Therapy for Smallpox Fevers",
          "Observationes Medicae & Disease Classification",
          "Conservative Resistance & Continuing Continuity"
        ],
        "vocabulary": [
          "Clinical Case Notes",
          "Observationes Medicae (1676)",
          "Disease Classification",
          "Cinchona Bark",
          "Cooling Regime",
          "Humoural Persistence"
        ]
      },
      {
        "num": 8,
        "title": "KT2.3: Andreas Vesalius & The Anatomical Revolution (1543)",
        "enquiryQuestion": "Why did Andreas Vesalius succeed in overturning 1,400 years of Galenic anatomical authority?",
        "disciplinaryFocus": "Edexcel Paper 1 (Option 11): Q1 Features (4m) • Q2a Source Utility (8m) • Q2b Follow-Up (4m) • Q3 Similarity/Difference (4m) • Q4 Causation (12m) • Q5/6 Judgement (16m+4 SPaG)",
        "sources": "Source A (Woodcut Frontispiece): Title Page of De Humani Corporis Fabrica, Basel (1543); Source B (Written Extract): Andreas Vesalius, Preface to De Humani Corporis Fabrica (1543); Source C (Written Extract): Andreas Vesalius Disproving Pores in the Septum of the Heart (1543); Source D: Two Clashing Views on Galen’s Authority — Andreas Vesalius (1543) and Professor Jacobus Sylvius (1551)",
        "keyFigure": "Historical Actors",
        "figureRole": "Key Individual",
        "thematicStrand": "KT2: c1500–c1700: The Medical Renaissance in England",
        "stages": [
          "Andreas Vesalius & Padua Anatomical Dissections",
          "Publication of De Humani Corporis Fabrica (1543)",
          "Key Corrected Errors: Jawbone, Septum & Sternum",
          "Galenist Backlash & Resignation from Padua",
          "Long-Term Impact on Surgery & Barber-Surgeon Training"
        ],
        "vocabulary": [
          "De Fabrica (1543)",
          "Padua Anatomical Theatre",
          "Cathedra",
          "Galenic Errors",
          "Heart Septum",
          "Empirical Anatomy"
        ]
      },
      {
        "num": 9,
        "title": "KT2.4: William Harvey & The Circulation of the Blood (1628)",
        "enquiryQuestion": "Why did William Harvey's discovery of blood circulation meet fierce medical resistance?",
        "disciplinaryFocus": "Edexcel Paper 1 (Option 11): Q1 Features (4m) • Q2a Source Utility (8m) • Q2b Follow-Up (4m) • Q3 Similarity/Difference (4m) • Q4 Causation (12m) • Q5/6 Judgement (16m+4 SPaG)",
        "sources": "Source A (Written Extract): William Harvey, De Motu Cordis, Chapter 2–4, on Dissecting Cold-Blooded Reptiles (1628); Source B (Written Extract): William Harvey, De Motu Cordis, Mathematical Proof of Blood Volume (1628); Source C (Copperplate Engraving): Forearm Venous Valve Experiment, De Motu Cordis (1628); Source D: Two Clashing Views on Circulation — John Aubrey on Harvey’s Reception & Dr Jean Riolan’s Galenic Objection (1648)",
        "keyFigure": "Historical Actors",
        "figureRole": "Key Individual",
        "thematicStrand": "KT2: c1500–c1700: The Medical Renaissance in England",
        "stages": [
          "William Harvey & Venous Valves",
          "The Mechanical Pump & Mathematical Proof",
          "Publication of De Motu Cordis (1628)",
          "Opposition from 'Galenists' & Professional Scepticism",
          "Marcello Malpighi Confirms Capillaries (1661)"
        ],
        "vocabulary": [
          "De Motu Cordis (1628)",
          "Mechanical Pump",
          "Vein Valves",
          "Circulator",
          "Capillaries",
          "Blood Volume Calculation"
        ]
      },
      {
        "num": 10,
        "title": "KT2.5: Continuity in Treatment & The Great Plague of London (1665)",
        "enquiryQuestion": "Why did the Great Plague of 1665 reveal the severe limitations of Renaissance medical progress?",
        "disciplinaryFocus": "Edexcel Paper 1 (Option 11): Q1 Features (4m) • Q2a Source Utility (8m) • Q2b Follow-Up (4m) • Q3 Similarity/Difference (4m) • Q4 Causation (12m) • Q5/6 Judgement (16m+4 SPaG)",
        "sources": "Source A (Copperplate Broadside): Nine Scenes of the Great Plague of London by John Dunstall (c.1665–1666); Source B (Written Extract): Royal College of Physicians, Directions for the Prevention and Cure of the Plague (1665); Source C (Written Extract): Orders Conceived and Published by the Lord Mayor and Aldermen of London (July 1665); Source D (Written Extract): Daniel Defoe / Civic Plague Records on the Slaughter of Dogs and Cats & Street Bonfires (Summer 1665)",
        "keyFigure": "Historical Actors",
        "figureRole": "Key Individual",
        "thematicStrand": "KT2: c1500–c1700: The Medical Renaissance in England",
        "stages": [
          "Outbreak in St Giles & Flight of the Wealthy",
          "Continuity of Supernatural & Humoral Treatments",
          "Lord Mayor's Orders: Red Crosses & Watchmen",
          "Culling Animals & Smoking Fires",
          "Midnight Dead Carts & 100,000 Plague Deaths"
        ],
        "vocabulary": [
          "Bills of Mortality",
          "Municipal Quarantine",
          "Searchers of the Dead",
          "Plague Doctor Beak",
          "Miasmatic Pomander",
          "Mass Lime Pits"
        ]
      },
      {
        "num": 11,
        "title": "KT3.1: Ideas on Causes: Pasteur’s Germ Theory & Koch’s Microbe Hunters (c.1861–c.1883)",
        "enquiryQuestion": "Why did it take over two decades for British doctors to accept Louis Pasteur’s Germ Theory?",
        "disciplinaryFocus": "Edexcel Paper 1 (Option 11): Q1 Features (4m) • Q2a Source Utility (8m) • Q2b Follow-Up (4m) • Q3 Similarity/Difference (4m) • Q4 Causation (12m) • Q5/6 Judgement (16m+4 SPaG)",
        "sources": "Source A (Written Extract): Early Victorian Medical Textbook on \"Spontaneous Generation\" & Atmospheric Miasma (c.1852); Source B: Louis Pasteur, Address to the Sorbonne University, Paris (7 April 1864); Source C: Two Clashing Views in Britain — Dr Henry Charlton Bastian (1875) vs Physicist John Tyndall (1876); Source D: Robert Koch’s Solid Culture & Microscopic Plate of Tuberculosis Bacilli (1884)",
        "keyFigure": "Historical Actors",
        "figureRole": "Key Individual",
        "thematicStrand": "KT3: c1700–c1900: Medicine in 18th- and 19th-Century Britain",
        "stages": [
          "Spontaneous Generation & Miasma Orthodoxy",
          "Louis Pasteur's Swan-Neck Flask Experiments",
          "British Medical Scepticism & John Tyndall",
          "Robert Koch & Staining Specific Microbes",
          "Discovery of Tuberculosis & Cholera Bacteria"
        ],
        "vocabulary": [
          "Spontaneous Generation",
          "Germ Theory (1861)",
          "Agar Jelly",
          "Aniline Dyes",
          "Koch’s Postulates (1882)"
        ]
      },
      {
        "num": 12,
        "title": "KT3.2: Approaches to Prevention: Edward Jenner & The Smallpox Vaccine (1796–1853)",
        "enquiryQuestion": "Why did Edward Jenner’s smallpox vaccine face ferocious opposition despite proving scientifically successful?",
        "disciplinaryFocus": "Edexcel Paper 1 (Option 11): Q1 Features (4m) • Q2a Source Utility (8m) • Q2b Follow-Up (4m) • Q3 Similarity/Difference (4m) • Q4 Causation (12m) • Q5/6 Judgement (16m+4 SPaG)",
        "sources": "Source A (Written Extract): Lady Mary Wortley Montagu, Letter from Adrianople on Smallpox Inoculation (Variolation, 1 April 1717); Source B: Dr Edward Jenner’s Inquiry (1798) — Case of James Phipps & Hand Plate of Milkmaid Sarah Nelmes; Source C: James Gillray, 'The Cow-Pock—or—the Wonderful Effects of the New Inoculation!' (12 June 1802); Source D: Debate in the House of Commons on Dr Jenner's Petition (2 June 1802)",
        "keyFigure": "Historical Actors",
        "figureRole": "Key Individual",
        "thematicStrand": "KT3: c1700–c1900: Medicine in 18th- and 19th-Century Britain",
        "stages": [
          "Smallpox Variolation & Suttonian Inoculation",
          "Edward Jenner & The James Phipps Vaccination",
          "Scepticism from the Royal Society & Caricaturists",
          "Parliamentary Grants & 1840 Vaccination Act",
          "Compulsory Vaccination & Global Eradication"
        ],
        "vocabulary": [
          "Inoculation",
          "Vaccination",
          "Cowpox",
          "1853 Compulsory Act",
          "Anti-Vaccination League"
        ]
      },
      {
        "num": 13,
        "title": "KT3.3: Improvements in Hospital Care: Florence Nightingale & British Nursing Reform (1854–1890s)",
        "enquiryQuestion": "How did nursing pioneers and sanitary reform transform 19th-century hospital care?",
        "disciplinaryFocus": "Edexcel Paper 1 (Option 11): Q1 Features (4m) • Q2a Source Utility (8m) • Q2b Follow-Up (4m) • Q3 Similarity/Difference (4m) • Q4 Causation (12m) • Q5/6 Judgement (16m+4 SPaG)",
        "sources": "Source A (Written Extract): Hospital Physician’s Testimony on Pre-Reform Voluntary Wards & Untrained Nurses (1848); Source B: Florence Nightingale, Letter from the Barrack Hospital, Scutari (November 1854); Source C: Florence Nightingale's 'Coxcomb' Diagram of Crimean War Mortality (1858); Source D: Florence Nightingale, 'Notes on Hospitals' (1859)",
        "keyFigure": "Historical Actors",
        "figureRole": "Key Individual",
        "thematicStrand": "KT3: c1700–c1900: Medicine in 18th- and 19th-Century Britain",
        "stages": [
          "Hospital Squalor & The 'Betsy Prig' Reputation",
          "Nightingale’s British Reform Catalyst (1854–1856)",
          "Notes on Nursing & Statistical Reforms",
          "The Pavilion Plan Hospital Design",
          "St Thomas’ School & British Nursing Reform"
        ],
        "vocabulary": [
          "Hospitalism",
          "Scutari Barrack Hospital",
          "Coxcomb (Polar Area Chart)",
          "Pavilion Hospital Plan",
          "Nightingale Training School (1860)"
        ]
      },
      {
        "num": 14,
        "title": "KT3.4: The Surgical Revolution: Ether (1846), Chloroform & Antisepsis (1846–1890s)",
        "enquiryQuestion": "How did 19th-century surgeons overcome the twin killers of pain and infection?",
        "disciplinaryFocus": "Edexcel Paper 1 (Option 11): Q1 Features (4m) • Q2a Source Utility (8m) • Q2b Follow-Up (4m) • Q3 Similarity/Difference (4m) • Q4 Causation (12m) • Q5/6 Judgement (16m+4 SPaG)",
        "sources": "Source A: Contemporary Medical Account of Pre-Anaesthetic Surgery under Robert Liston (c.1840s); Source B: Two Clashing Views on Chloroform Anaesthesia — Prof. James Young Simpson (1847) vs Dr John Hall (Crimea, 1854); Source C: John Eric Erichsen, Professor of Surgery, on \"Hospitalism\" and Post-Operative Mortality (1874); Source D (Surgical Engraving): Operating Under Joseph Lister’s Steam Carbolic Spray, Antiseptic Surgery (1882)",
        "keyFigure": "Historical Actors",
        "figureRole": "Key Individual",
        "thematicStrand": "KT3: c1700–c1900: Medicine in 18th- and 19th-Century Britain",
        "stages": [
          "Speed Surgery, Shock & Early Inhaled Gases",
          "James Simpson & The Discovery of Chloroform",
          "The 'Black Period' of Surgery & High Infection",
          "Joseph Lister & Carbolic Acid Spray",
          "From Antiseptic to Aseptic Operating Theatres"
        ],
        "vocabulary": [
          "Chloroform (1847)",
          "The \"Black Period\" of Surgery",
          "Antiseptic Surgery",
          "Aseptic Surgery",
          "steam steriliser (1881)"
        ]
      },
      {
        "num": 15,
        "title": "KT3.5: Public Health & Cholera: John Snow, The Broad Street Pump & The 1875 Public Health Act (1854–1875)",
        "enquiryQuestion": "Why did the British government abandon its laissez-faire policy to pass the compulsory 1875 Public Health Act?",
        "disciplinaryFocus": "Edexcel Paper 1 (Option 11): Q1 Features (4m) • Q2a Source Utility (8m) • Q2b Follow-Up (4m) • Q3 Similarity/Difference (4m) • Q4 Causation (12m) • Q5/6 Judgement (16m+4 SPaG)",
        "sources": "Source A: Edwin Chadwick, Report on the Sanitary Condition of the Labouring Population of Great Britain (1842); Source B: Dr John Snow's Spot Map of the Broad Street Cholera Outbreak (1854); Source C: Two Clashing Conclusions on Cholera (1855) — Dr John Snow’s Water-Company Table vs The General Board of Health; Source D (Political Cartoon): \"Father Thames Introducing His Offspring to the Fair City of London\", Punch (3 July 1858)",
        "keyFigure": "Historical Actors",
        "figureRole": "Key Individual",
        "thematicStrand": "KT3: c1700–c1900: Medicine in 18th- and 19th-Century Britain",
        "stages": [
          "Cholera Epidemics & Laissez-Faire Inaction",
          "John Snow & The Broad Street Pump Handle",
          "Southwark vs Lambeth Water Comparison",
          "The Great Stink & Bazalgette's London Sewers",
          "The 1875 Public Health Act & End of Laissez-Faire"
        ],
        "vocabulary": [
          "Cholera",
          "Laissez-faire",
          "Broad Street Pump (1854)",
          "The Great Stink (1858)",
          "1875 Public Health Act"
        ]
      },
      {
        "num": 16,
        "title": "KT4.1: Ideas on Causes: Genetics, DNA & The Human Genome Project (c.1953–present)",
        "enquiryQuestion": "How did unlocking the double helix and mapping the human genome revolutionise our understanding of disease causation?",
        "disciplinaryFocus": "Edexcel Paper 1 (Option 11): Q1 Features (4m) • Q2a Source Utility (8m) • Q2b Follow-Up (4m) • Q3 Similarity/Difference (4m) • Q4 Causation (12m) • Q5/6 Judgement (16m+4 SPaG)",
        "sources": "Source A: Gregor Mendel, 'Experiments in Plant Hybridisation' (1866 / translated 1901); Source B: Dr Rosalind Franklin, MRC Laboratory Research Report, King's College London (1952); Source C: Reconstruction of Watson and Crick’s 1953 DNA Double Helix Demonstration Model; Source D: President Bill Clinton and Prime Minister Tony Blair, Joint Declaration on the Human Genome Project (26 June 2000)",
        "keyFigure": "Historical Actors",
        "figureRole": "Key Individual",
        "thematicStrand": "KT4: c1900–present: Medicine in Modern Britain",
        "stages": [
          "Mendel & Early Genetics",
          "Franklin & Photograph 51",
          "Watson & Crick’s Model",
          "Human Genome Project",
          "Screening & Treatment Gap"
        ],
        "vocabulary": [
          "DNA (Deoxyribonucleic Acid)",
          "X-ray Crystallography",
          "Human Genome Project",
          "Hereditary Disease",
          "Base Pairing"
        ]
      },
      {
        "num": 17,
        "title": "KT4.2: Lifestyle Factors & The Technological Revolution in Diagnosis (c.1900–present)",
        "enquiryQuestion": "How did the shift toward lifestyle diseases and the rise of diagnostic scanning transform 20th-century medicine?",
        "disciplinaryFocus": "Edexcel Paper 1 (Option 11): Q1 Features (4m) • Q2a Source Utility (8m) • Q2b Follow-Up (4m) • Q3 Similarity/Difference (4m) • Q4 Causation (12m) • Q5/6 Judgement (16m+4 SPaG)",
        "sources": "Source A: Wilhelm Conrad Röntgen, 'On a New Kind of Rays', Würzburg (28 December 1895); Source B: Medical Report on the Clinical Introduction of Fibre-Optic Gastrointestinal Endoscopy (1960s); Source C: Clinician Positioning a Patient in Godfrey Hounsfield’s Original EMI CT Brain Scanner (early 1970s); Source D: Annual Report of the Chief Medical Officer on Chronic & Lifestyle Mortality in Britain (1972)",
        "keyFigure": "Historical Actors",
        "figureRole": "Key Individual",
        "thematicStrand": "KT4: c1900–present: Medicine in Modern Britain",
        "stages": [
          "Röntgen & Early X-Rays",
          "Blood Labs & Endoscopy",
          "Hounsfield’s CT & MRI",
          "Epidemiological Shift",
          "State Lifestyle Campaigns"
        ],
        "vocabulary": [
          "X-ray",
          "CT Scanner (Computed Tomography)",
          "MRI (Magnetic Resonance Imaging)",
          "Endoscope",
          "Epidemiological Transition"
        ]
      },
      {
        "num": 18,
        "title": "KT4.3: The Search for Magic Bullets, High-Tech Treatments & The Birth of the NHS (1909–1948)",
        "enquiryQuestion": "How did synthetic magic bullets and the foundation of the NHS dismantle medical inequality in Britain?",
        "disciplinaryFocus": "Edexcel Paper 1 (Option 11): Q1 Features (4m) • Q2a Source Utility (8m) • Q2b Follow-Up (4m) • Q3 Similarity/Difference (4m) • Q4 Causation (12m) • Q5/6 Judgement (16m+4 SPaG)",
        "sources": "Source A: Paul Ehrlich, Address to the 17th International Medical Congress, London (August 1913); Source B: Gerhard Domagk, \"A Contribution to the Chemotherapy of Bacterial Infections\" (15 February 1935); Source C (Official Leaflet): UK Government Household Information Leaflet, \"The New National Health Service\" (July 1948); Source D: The Battle Over the NHS (1946–1948) — Aneurin Bevan vs The British Medical Association (BMA)",
        "keyFigure": "Historical Actors",
        "figureRole": "Key Individual",
        "thematicStrand": "KT4: c1900–present: Medicine in Modern Britain",
        "stages": [
          "Paul Ehrlich & Salvarsan 606",
          "Gerhard Domagk & Prontosil (1932)",
          "Unequal Pre-1948 Care & Wartime Unity",
          "Aneurin Bevan & The Launch of the NHS (1948)",
          "High-Tech Care & Financial Pressures"
        ],
        "vocabulary": [
          "Magic Bullet",
          "Salvarsan 606",
          "Prontosil",
          "National Health Service (NHS)",
          "Emergency Medical Service"
        ]
      },
      {
        "num": 19,
        "title": "KT4.4: Case Study 1: The Antibiotic Revolution: Fleming, Florey & Chain and Penicillin (1928–1945)",
        "enquiryQuestion": "How did an accidental laboratory mould transform into humanity’s first mass-produced antibiotic wonder drug?",
        "disciplinaryFocus": "Edexcel Paper 1 (Option 11): Q1 Features (4m) • Q2a Source Utility (8m) • Q2b Follow-Up (4m) • Q3 Similarity/Difference (4m) • Q4 Causation (12m) • Q5/6 Judgement (16m+4 SPaG)",
        "sources": "Source A: Alexander Fleming’s Penicillium Culture Plate & Paper in the British Journal of Experimental Pathology (1928–1929); Source B: Dr Norman Heatley’s Recollection of Improvised Penicillin Extraction at Oxford (1940); Source C: Howard Florey, Ernst Chain, and Norman Heatley, 'Further Observations on Penicillin', 'The Lancet' (16 August 1941); Source D: Allied Wartime Penicillin Motivational Poster: 'Penicillin Saves Soldiers' Lives!' (1944)",
        "keyFigure": "Historical Actors",
        "figureRole": "Key Individual",
        "thematicStrand": "KT4: c1900–present: Medicine in Modern Britain",
        "stages": [
          "Alexander Fleming’s Accidental Discovery",
          "Florey & Chain at Oxford",
          "Mice Trials & Albert Alexander",
          "US Government & Mass Production",
          "D-Day & Superbugs"
        ],
        "vocabulary": [
          "Penicillin",
          "Antibiotic",
          "Freeze-Drying",
          "Deep-Tank Fermentation",
          "Antibiotic Resistance"
        ]
      },
      {
        "num": 20,
        "title": "KT4.5: Case Study 2: Public Health & The Fight Against Lung Cancer (c.1950–present)",
        "enquiryQuestion": "How have modern science and government action combined to fight lung cancer?",
        "disciplinaryFocus": "Edexcel Paper 1 (Option 11): Q1 Features (4m) • Q2a Source Utility (8m) • Q2b Follow-Up (4m) • Q3 Similarity/Difference (4m) • Q4 Causation (12m) • Q5/6 Judgement (16m+4 SPaG)",
        "sources": "Source A: Richard Doll and Austin Bradford Hill, 'Smoking and Carcinoma of the Lung', 'BMJ' (30 September 1950); Source B: NHS Thoracic Diagnostic Pathway — Low-Dose CT, PET-CT & Fibre-Optic Bronchoscopy (c.2015); Source C: Royal College of Surgeons Clinical Briefing on Keyhole VATS Lobectomy & Stereotactic Radiotherapy (c.2016); Source D: Cancer Research UK Briefing on Pharmacogenomics & Immunotherapy in Non-Small-Cell Lung Cancer (c.2018)",
        "keyFigure": "Historical Actors",
        "figureRole": "Key Individual",
        "thematicStrand": "KT4: c1900–present: Medicine in Modern Britain",
        "stages": [
          "The Diagnostic Challenge",
          "High-Tech Diagnostic Scans",
          "Keyhole Surgery & CyberKnife",
          "Targeted Genetic Oncology",
          "Government Statutory Action"
        ],
        "vocabulary": [
          "Carcinoma",
          "Epidemiology",
          "Bronchoscopy",
          "Immunotherapy",
          "Plain Packaging"
        ]
      },
      {
        "num": 21,
        "title": "KT5.1: The Theatre of War: The British Sector, Trench Geography & Battles (1914–1918)",
        "enquiryQuestion": "How did the geography of the British sector and trench design shape medical challenges on the Western Front?",
        "disciplinaryFocus": "Edexcel Paper 1 (Option 11): Q1 Features (4m) • Q2a Source Utility (8m) • Q2b Follow-Up (4m) • Q3 Similarity/Difference (4m) • Q4 Causation (12m) • Q5/6 Judgement (16m+4 SPaG)",
        "sources": "Source A (Aerial Photograph): Belgian Military Aviation Reconnaissance of Frontline Trench Lines in Flanders near Ypres (3 January 1918); Source B: From the Official War Diary of an RAMC Field Ambulance Officer, Ypres Salient (October 1917); Source C (Photograph): Troops Crossing Chateau Wood on a Duckboard Track, Ypres Salient (29 October 1917); Source D: From an Account by a British Army Medical Officer at the Underground Hospital, Arras (April 1917)",
        "keyFigure": "Historical Actors",
        "figureRole": "Key Individual",
        "thematicStrand": "KT5: The British Sector of the Western Front, 1914–18",
        "stages": [
          "Flanders Mud & The Ypres Salient",
          "Trench System Organisation & Movement",
          "The Trench System & Evacuation Bottlenecks",
          "Arras Underground Hospital (Thompson’s Cave)",
          "Mass Battles: The Somme & Cambrai"
        ],
        "vocabulary": [
          "Frontline Trench",
          "Communication Trench",
          "Reserve Trench",
          "Ypres Salient",
          "Thompson’s Cave"
        ]
      },
      {
        "num": 22,
        "title": "KT5.2: The Trench Environment: Mud, Vermin & Non-Combat Illnesses (1914–1918)",
        "enquiryQuestion": "How did the horrific physical environment of the trenches create widespread non-combat medical crises?",
        "disciplinaryFocus": "Edexcel Paper 1 (Option 11): Q1 Features (4m) • Q2a Source Utility (8m) • Q2b Follow-Up (4m) • Q3 Similarity/Difference (4m) • Q4 Causation (12m) • Q5/6 Judgement (16m+4 SPaG)",
        "sources": "Source A (Clinical Photograph): Bilateral Trench Foot in a British Soldier (29 November 1916); Source B: From 2nd Battalion Routine Standing Orders on the Prevention of Trench Foot (December 1915); Source C: From a Report by the British War Office Committee on Trench Fever (February 1918); Source D: Report of an RAMC Divisional Sanitary Squad on Latrines & Water Chlorination, Somme Sector (August 1916)",
        "keyFigure": "Historical Actors",
        "figureRole": "Key Individual",
        "thematicStrand": "KT5: The British Sector of the Western Front, 1914–18",
        "stages": [
          "Flanders Mud & Trench Foot",
          "Preventing Trench Foot: Whale Oil & The Buddy System",
          "Trench Fever, Body Lice & Delousing Measures",
          "Sanitation, Dysentery & Water Chlorination",
          "Shell Shock, NYDN & Psychological Trauma"
        ],
        "vocabulary": [
          "Trench Foot",
          "Whale Oil",
          "Trench Fever",
          "Body Lice",
          "Chloride of Lime"
        ]
      },
      {
        "num": 23,
        "title": "KT5.3: Battlefield Trauma: High Explosive Shrapnel, Gas Attacks & Infection (1914–1918)",
        "enquiryQuestion": "How did industrialised weaponry and manured soil create terrifying new forms of wound trauma and infection?",
        "disciplinaryFocus": "Edexcel Paper 1 (Option 11): Q1 Features (4m) • Q2a Source Utility (8m) • Q2b Follow-Up (4m) • Q3 Similarity/Difference (4m) • Q4 Causation (12m) • Q5/6 Judgement (16m+4 SPaG)",
        "sources": "Source A: Report of an RAMC Consulting Surgeon on High Explosive Shrapnel Trauma in Flanders (1916); Source B: From an RAMC Surgical Report on Wound Infections in Flanders (1916); Source C: From an Account by an RAMC Medical Officer of the First Chlorine Gas Attack at Second Ypres (22 April 1915); Source D: Report of RAMC Consulting Surgeons to the War Office on Steel Helmets and Cranial Wounds (1916)",
        "keyFigure": "Historical Actors",
        "figureRole": "Key Individual",
        "thematicStrand": "KT5: The British Sector of the Western Front, 1914–18",
        "stages": [
          "Artillery Firepower & Jagged Shrapnel Trauma",
          "Manured Flanders Soil & The Gas Gangrene Crisis",
          "Chemical Warfare: Chlorine & Phosgene Gases",
          "Head Trauma & The Brodie Steel Helmet",
          "Mustard Gas & The Small Box Respirator"
        ],
        "vocabulary": [
          "High-Explosive Shell",
          "Gas Gangrene",
          "Tetanus",
          "Brodie Helmet",
          "Mustard Gas"
        ]
      },
      {
        "num": 24,
        "title": "KT5.4: The Chain of Evacuation: Stretcher Bearers, RAP, Dressing Stations & CCS (1914–1918)",
        "enquiryQuestion": "How did the Chain of Evacuation move wounded soldiers from frontline trenches to hospitals?",
        "disciplinaryFocus": "Edexcel Paper 1 (Option 11): Q1 Features (4m) • Q2a Source Utility (8m) • Q2b Follow-Up (4m) • Q3 Similarity/Difference (4m) • Q4 Causation (12m) • Q5/6 Judgement (16m+4 SPaG)",
        "sources": "Source A (Photograph): Stretcher Bearers Carrying a Wounded Soldier through Mud at the Battle of Passchendaele (1917); Source B: From the Diary of Captain J. C. Dunn, Medical Officer to the 2nd Battalion, Royal Welch Fusiliers (1916); Source C: From an Inspection Report on Advanced Dressing Stations in the Somme Sector (August 1916); Source D: Surgical Sister’s Triage & Operating Theatre Account at No. 10 Casualty Clearing Station, Remy Siding near Poperinghe (August 1917)",
        "keyFigure": "Historical Actors",
        "figureRole": "Key Individual",
        "thematicStrand": "KT5: The British Sector of the Western Front, 1914–18",
        "stages": [
          "Stretcher Bearers & Frontline Retrieval",
          "Regimental Aid Posts: First Aid Under Fire",
          "Advanced Dressing Stations & Field Ambulances",
          "Casualty Clearing Stations & Triage Nursing",
          "Base Hospitals, Specialist Surgery & Transport"
        ],
        "vocabulary": [
          "Chain of Evacuation",
          "Regimental Aid Post (RAP)",
          "Casualty Clearing Station (CCS)",
          "Triage",
          "QAIMNS & VAD Nurses"
        ]
      },
      {
        "num": 25,
        "title": "KT5.5: Surgical Breakthroughs: The Thomas Splint, Wound Debridement & Mobile X-Rays (1914–1918)",
        "enquiryQuestion": "How did pioneering surgical techniques and mechanical innovations conquer the crisis of compound fractures and wound sepsis?",
        "disciplinaryFocus": "Edexcel Paper 1 (Option 11): Q1 Features (4m) • Q2a Source Utility (8m) • Q2b Follow-Up (4m) • Q3 Similarity/Difference (4m) • Q4 Causation (12m) • Q5/6 Judgement (16m+4 SPaG)",
        "sources": "Source A (Photograph): Prefabricated Operating Theatre Hut at No. 23 Casualty Clearing Station, Lozinghem (July 1916); Source B: From a Paper by Dr Alexis Carrel and Dr Henry Dakin on Wound Treatment (1916); Source C: From an Official Report by Sir Robert Jones on the Use of the Thomas Splint (1917); Source D: Allied Mobile Field Radiography Van (\"Voiture Radiologique\" / \"Petite Curie\") on the Western Front (1914–1915)",
        "keyFigure": "Historical Actors",
        "figureRole": "Key Individual",
        "thematicStrand": "KT5: The British Sector of the Western Front, 1914–18",
        "stages": [
          "Surgical Wound Debridement & Excision",
          "The Carrel-Dakin Antiseptic Irrigation Method",
          "The Thomas Splint & Broken Thigh Bones",
          "Mobile X-Ray Units at the Frontline",
          "Diagnostic Limitations of Battlefield Radiography"
        ],
        "vocabulary": [
          "Compound Fracture",
          "Thomas Splint",
          "Traction",
          "Wound Debridement",
          "Carrel-Dakin Method"
        ]
      },
      {
        "num": 26,
        "title": "KT5.6: Lifesaving Innovations: Blood Storage, Brain Surgery & Plastic Reconstruction (1914–1918)",
        "enquiryQuestion": "How did Western Front casualties drive lifesaving breakthroughs in blood storage and specialist surgery?",
        "disciplinaryFocus": "Edexcel Paper 1 (Option 11): Q1 Features (4m) • Q2a Source Utility (8m) • Q2b Follow-Up (4m) • Q3 Similarity/Difference (4m) • Q4 Causation (12m) • Q5/6 Judgement (16m+4 SPaG)",
        "sources": "Source A: Dr. Richard Lewisohn, Clinical Report on the Use of Sodium Citrate in Blood Transfusion (1915); Source B: Dr. Francis Peyton Rous and Dr. Joseph Turner, Research on Preserving Human Blood Cells (1916); Source C: From a Report by Captain Oswald H. Robertson on Stored Blood Transfusions at the Battle of Cambrai (1917); Source D: From the Western Front War Diary of Major Harvey Cushing at CCS No. 46, Mendinghem (August 1917)",
        "keyFigure": "Historical Actors",
        "figureRole": "Key Individual",
        "thematicStrand": "KT5: The British Sector of the Western Front, 1914–18",
        "stages": [
          "Blood-Loss Shock & Sodium Citrate",
          "Glucose Refrigeration & Extended Blood Storage",
          "Oswald Robertson & The Cambrai Blood Depot",
          "Harvey Cushing: Precision Brain Surgery & Magnets",
          "Harold Gillies: Plastic Reconstruction & The Tubed Pedicle"
        ],
        "vocabulary": [
          "Sodium Citrate",
          "Blood Depot",
          "Harvey Cushing",
          "Harold Gillies",
          "Tubed Pedicle"
        ]
      }
    ]
  },
  "eee": {
    "unitId": "eee",
    "yearGroup": "GCSE (9–1)",
    "keyStage": "GCSE",
    "title": "Early Elizabethan England (1558–1588)",
    "subtitle": "Pearson Edexcel GCSE History (Paper 2)",
    "overarchingEnquiry": "From religious division to the Armada: How did Elizabeth secure her throne?",
    "textbookPdf": "/pdfs/eee_textbook_KT1.pdf",
    "workbookPdf": "/pdfs/eee_pupil_workbook_KT1.pdf",
    "enquiries": [
      {
        "num": 1,
        "title": "KT 1.1: The Situation on Elizabeth’s Accession, 1558",
        "enquiryQuestion": "Why was Elizabeth’s position so insecure at home and abroad in 1558?",
        "disciplinaryFocus": "Edexcel Paper 2 (Option B4): Q4(a) Features (4m) • Q4(b) Causation (12m) • Q4(c) Judgement Essay (16m)",
        "sources": "Source A: Sir William Cecil’s Accession Day Memorandum (17 November 1558); Source B: Queen Elizabeth I Coronation Portrait (1559); Source C: John Knox, 'The First Blast of the Trumpet Against the Monstrous Regiment of Women' (1558); Source D: Royal Commission of the Peace and Parliamentary Subsidy Instructions (1559)",
        "keyFigure": "Historical Actors",
        "figureRole": "Key Individual",
        "thematicStrand": "Pearson Edexcel GCSE History (Paper 2)",
        "stages": [
          "Accession of Elizabeth I",
          "Features of Elizabethan Government",
          "Challenges of Gender & Legitimacy",
          "Parliament & Local Government",
          "Foreign Threats: France & Scotland"
        ],
        "vocabulary": [
          "Great Chain of Being",
          "Patronage",
          "Privy Council",
          "Queen Regnant",
          "Legitimacy",
          "Debasement"
        ]
      },
      {
        "num": 2,
        "title": "KT 1.2: The 'Settlement' of Religion, 1559",
        "enquiryQuestion": "How did Elizabeth’s 1559 Religious Settlement try to unite a divided country?",
        "disciplinaryFocus": "Edexcel Paper 2 (Option B4): Q4(a) Features (4m) • Q4(b) Causation (12m) • Q4(c) Judgement Essay (16m)",
        "sources": "Source A: Engraving of the House of Lords Passing the 1559 Settlement; Source B: Elizabethan Royal Instrument and Great Seal (Symbolising the 1559 Supremacy); Source C: Title Page of the Elizabethan Book of Common Prayer (1559 Text, 1562 Printing); Source D: Sir William Cecil's Confidential Memorandum on Passing the Uniformity Bill (April 1559)",
        "keyFigure": "Historical Actors",
        "figureRole": "Key Individual",
        "thematicStrand": "Pearson Edexcel GCSE History (Paper 2)",
        "stages": [
          "Religious Divisions in 1558",
          "The Act of Supremacy",
          "The Act of Uniformity",
          "The Royal Injunctions",
          "Enforcing the Settlement & Church Role"
        ],
        "vocabulary": [
          "Act of Supremacy",
          "Act of Uniformity",
          "Royal Injunctions",
          "Visitations",
          "Puritan",
          "Recusant"
        ]
      },
      {
        "num": 3,
        "title": "KT 1.3: Challenge to the Religious Settlement",
        "enquiryQuestion": "Why did opposition from Puritan zealots and Catholic traditionalists test Elizabeth’s middle way during the 1560s?",
        "disciplinaryFocus": "Edexcel Paper 2 (Option B4): Q4(a) Features (4m) • Q4(b) Causation (12m) • Q4(c) Judgement Essay (16m)",
        "sources": "Source A: Bishop John Jewel on the Crucifix Controversy in the Royal Chapel (February 1560); Source B: Chronicle Account of Archbishop Parker and the Lambeth Vestments Confrontation (March 1566); Source C: Map of Northern Catholic Strongholds and Mary, Queen of Scots’s Captivity Sites (1568–1587); Source D: Father William Allen on Founding the English College at Douai (1568)",
        "keyFigure": "Historical Actors",
        "figureRole": "Key Individual",
        "thematicStrand": "Pearson Edexcel GCSE History (Paper 2)",
        "stages": [
          "The Nature of the Puritan Challenge",
          "The Crucifix & Vestments Controversy",
          "The Catholic Challenge at Home",
          "Foreign Threats: France & The Netherlands",
          "Escalating Tensions: The Genoese Loan"
        ],
        "vocabulary": [
          "Papal Bull",
          "Excommunication",
          "Counter-Reformation",
          "Vestment Controversy",
          "Crucifix Controversy",
          "Genoese Loan"
        ]
      },
      {
        "num": 4,
        "title": "KT 1.4: The Problem of Mary, Queen of Scots, 1568–69",
        "enquiryQuestion": "Why was Mary, Queen of Scots such a dangerous problem for Elizabeth from 1568?",
        "disciplinaryFocus": "Edexcel Paper 2 (Option B4): Q4(a) Features (4m) • Q4(b) Causation (12m) • Q4(c) Judgement Essay (16m)",
        "sources": "Source A: Mary, Queen of Scots’s Letter to Elizabeth from Carlisle (28 May 1568); Source B: The Deed of Abdication Extorted from Mary at Lochleven Castle (24 July 1567); Source C: The Disputed Casket Letters Produced by Regent Moray at the York Inquiry (December 1568); Source D: Hampton Court Palace, Venue of the 1568–69 Casket Letters Inquiry",
        "keyFigure": "Historical Actors",
        "figureRole": "Key Individual",
        "thematicStrand": "Pearson Edexcel GCSE History (Paper 2)",
        "stages": [
          "Mary’s Claim to the English Throne",
          "The Murder of Lord Darnley",
          "Abdication, Langside & Escape",
          "The 1568–69 Inquiry & Casket Letters",
          "Mary’s Imprisonment in England"
        ],
        "vocabulary": [
          "Abdicate",
          "Divine Right of Kings",
          "House Arrest",
          "Casket Letters",
          "Heir Presumptive",
          "Lord Darnley"
        ]
      },
      {
        "num": 5,
        "title": "KT 2.1: Plots and Revolts at Home, 1569–1587",
        "enquiryQuestion": "Why did Catholic rebellions and plots finally persuade Elizabeth to execute Mary in 1587?",
        "disciplinaryFocus": "Edexcel Paper 2 (Option B4): Q4(a) Features (4m) • Q4(b) Causation (12m) • Q4(c) Judgement Essay (16m)",
        "sources": "Source A: Proclamation of the Northern Earls at Durham (November 1569); Source B: Indictment and Trial Record of the Duke of Norfolk (January 1572); Source C: Interrogation of Francis Throckmorton in the Tower of London (1583); Source D: Anthony Babington’s Coded Letter to Mary, Queen of Scots (6 July 1586)",
        "keyFigure": "Historical Actors",
        "figureRole": "Key Individual",
        "thematicStrand": "Pearson Edexcel GCSE History (Paper 2)",
        "stages": [
          "The Revolt of the Northern Earls",
          "Papal Bull & The Ridolfi Plot",
          "The Throckmorton Plot & Bond of Association",
          "The Babington Plot & Walsingham’s Spies",
          "The Execution of Mary, Queen of Scots"
        ],
        "vocabulary": [
          "Revolt of the Northern Earls",
          "Ridolfi Plot",
          "Throckmorton Plot",
          "Babington Plot",
          "Walsingham's Spy Network",
          "Bond of Association"
        ]
      },
      {
        "num": 6,
        "title": "KT 2.2: Relations with Spain, 1569–1585",
        "enquiryQuestion": "Why did rivalry with Spain slide toward open war between 1569 and 1585?",
        "disciplinaryFocus": "Edexcel Paper 2 (Option B4): Q4(a) Features (4m) • Q4(b) Causation (12m) • Q4(c) Judgement Essay (16m)",
        "sources": "Source A: Sir John Hawkins’s Account of the Ambush at San Juan de Ulúa (1568); Source B: Jodocus Hondius's 1595 Map of Drake’s Global Circumnavigation and Raids; Source C: Eyewitness Account of Drake’s Raid on the Silver Ship Cacafuego (March 1579); Source D: The Duke of Parma's Dispatch to King Philip II on the Armada Strategy (January 1588)",
        "keyFigure": "Historical Actors",
        "figureRole": "Key Individual",
        "thematicStrand": "Pearson Edexcel GCSE History (Paper 2)",
        "stages": [
          "Political and Religious Rivalry with Spain",
          "Commercial Rivalry in the New World",
          "Drake’s Voyage in the Golden Hind",
          "Knighting Drake on the Golden Hind",
          "Collapse of Indirect Diplomacy"
        ],
        "vocabulary": [
          "Spanish Netherlands",
          "Antwerp",
          "Sea Beggars",
          "Privateer",
          "Circumnavigation",
          "Golden Hind"
        ]
      },
      {
        "num": 7,
        "title": "KT 2.3: The Outbreak of War with Spain, 1585–1588",
        "enquiryQuestion": "How did war in the Netherlands and Drake’s raid on Cadiz trigger the Armada?",
        "disciplinaryFocus": "Edexcel Paper 2 (Option B4): Q4(a) Features (4m) • Q4(b) Causation (12m) • Q4(c) Judgement Essay (16m)",
        "sources": "Source A: Terms of the Anglo-Dutch Treaty of Nonsuch (10 August 1585); Source B: Queen Elizabeth I’s Furious Letter to the Earl of Leicester (10 February 1586); Source C: Duke of Parma’s Secret Warning to King Philip II (January 1588); Source D: William Borough’s Chart of Drake’s Raid on Cadiz Harbour (April 1587)",
        "keyFigure": "Historical Actors",
        "figureRole": "Key Individual",
        "thematicStrand": "Pearson Edexcel GCSE History (Paper 2)",
        "stages": [
          "The Treaty of Nonsuch",
          "Dudley and Clashing War Aims",
          "Setbacks in the Netherlands",
          "Drake’s Raid on Cadiz",
          "A Crucial One-Year Delay"
        ],
        "vocabulary": [
          "Treaty of Nonsuch",
          "Robert Dudley",
          "Governor-General",
          "Ostend",
          "Cadiz",
          "Singeing the King’s Beard"
        ]
      },
      {
        "num": 8,
        "title": "KT 2.4: The Spanish Armada: Strategy, Conflict & Defeat, 1588",
        "enquiryQuestion": "Why did Philip II’s Spanish Armada fail to conquer England in 1588?",
        "disciplinaryFocus": "Edexcel Paper 2 (Option B4): Q4(a) Features (4m) • Q4(b) Causation (12m) • Q4(c) Judgement Essay (16m)",
        "sources": "Source A: The Battle of Gravelines and the Fireships (8 August 1588); Source B: Duke of Medina Sidonia's Post-Action Report to King Philip II (1588); Source C: Cartographic Routes and Shipwrecks of the Spanish Armada (1588); Source D: The Armada Portrait of Queen Elizabeth I (1588)",
        "keyFigure": "Historical Actors",
        "figureRole": "Key Individual",
        "thematicStrand": "Pearson Edexcel GCSE History (Paper 2)",
        "stages": [
          "Spanish Invasion Plans & Channel Battles",
          "Calais Roads & The Fireships",
          "The Battle of Gravelines",
          "The Winds & Atlantic Retreat",
          "Consequences of the English Victory"
        ],
        "vocabulary": [
          "Armada",
          "Duke of Medina Sidonia",
          "Galleon",
          "Fireships",
          "Battle of Gravelines",
          "Protestant Wind"
        ]
      },
      {
        "num": 9,
        "title": "KT 3.1: Education and Leisure in Elizabethan England, 1558–1588",
        "enquiryQuestion": "How did educational expansion and popular theatrical culture reflect both social change and strict Tudor hierarchy?",
        "disciplinaryFocus": "Edexcel Paper 2 (Option B4): Q4(a) Features (4m) • Q4(b) Causation (12m) • Q4(c) Judgement Essay (16m)",
        "sources": "Source A: Contemporary Elizabethan Wooden Hornbook with Alphabet and Lord's Prayer (c. 1570s); Source B: Roger Ascham on Cruelty and the Birch Rod in Tudor Grammar Schools (1570); Source C: Register of Oxford University Studies and Navigational Sciences (1577); Source D: Illustration of Elizabethan Bear-Baiting in London (19th-Century Engraving)",
        "keyFigure": "Historical Actors",
        "figureRole": "Key Individual",
        "thematicStrand": "Pearson Edexcel GCSE History (Paper 2)",
        "stages": [
          "Attitudes to Education & Literacy",
          "Grammar Schools",
          "Universities & Noble Education",
          "Sports and Pastimes by Social Class",
          "Development of the Theatre"
        ],
        "vocabulary": [
          "Grammar School",
          "Petty School",
          "Humanism",
          "Literacy",
          "Pastimes",
          "The Theatre"
        ]
      },
      {
        "num": 10,
        "title": "KT 3.2: The Problem of the Poor and Vagabondage, 1558–1588",
        "enquiryQuestion": "Why did poverty rise in Elizabethan England, and how did laws toward the poor change?",
        "disciplinaryFocus": "Edexcel Paper 2 (Option B4): Q4(a) Features (4m) • Q4(b) Causation (12m) • Q4(c) Judgement Essay (16m)",
        "sources": "Source A: Sir William Cecil's Parliamentary Memoranda on Bad Harvests and Soaring Grain Prices (1570s); Source B: Contemporary Complaint on the Evils of Sheep Enclosure and Village Ruin (1560s); Source C: William Harrison on the Three Categories of the Elizabethan Poor (1577); Source D: Contemporary Elizabethan Woodcut of an Armed ‘Upright Man’ (Sturdy Beggar) on the Highway (c. 1570s)",
        "keyFigure": "Historical Actors",
        "figureRole": "Key Individual",
        "thematicStrand": "Pearson Edexcel GCSE History (Paper 2)",
        "stages": [
          "Population Growth & Rising Prices",
          "Changes in Farming: Enclosure & Sheep",
          "Changing Attitudes to the Poor",
          "The 1572 Vagabonds Act",
          "The 1576 Act for Relief of the Poor"
        ],
        "vocabulary": [
          "Enclosure",
          "Impotent Poor",
          "Able-Bodied Poor",
          "Vagabondage",
          "Poor Rate",
          "1576 Poor Relief Act"
        ]
      },
      {
        "num": 11,
        "title": "KT 3.3: Exploration and Voyages of Discovery, 1558–1588",
        "enquiryQuestion": "How did navigational science, galleon engineering, and Drake’s circumnavigation turn England into an oceanic sea power?",
        "disciplinaryFocus": "Edexcel Paper 2 (Option B4): Q4(a) Features (4m) • Q4(b) Causation (12m) • Q4(c) Judgement Essay (16m)",
        "sources": "Source A: Cast-Brass Mariner's Astrolabe for Latitude Navigation (1603); Source B: Augustine Ryther's Sea Chart of the English Channel and Atlantic Approaches; Source C: Contemporary Plate of the Race-Built English Galleon Ark Royal (1587); Source D: Richard Hakluyt on Drake’s Circumnavigation and Global Reach (1589)",
        "keyFigure": "Historical Actors",
        "figureRole": "Key Individual",
        "thematicStrand": "Pearson Edexcel GCSE History (Paper 2)",
        "stages": [
          "New Navigational Technology",
          "Improvements in Ship Design",
          "The Search for New Trade Routes",
          "Drake’s Circumnavigation",
          "Significance of Drake’s Voyage"
        ],
        "vocabulary": [
          "Circumnavigation",
          "Astrolabe",
          "Quadrant",
          "Log and Line",
          "Mercator Projection",
          "Golden Hind"
        ]
      },
      {
        "num": 12,
        "title": "KT 3.4: Raleigh and the Colonisation of Virginia, 1584–1588",
        "enquiryQuestion": "Why did Sir Walter Raleigh promote Virginia, and why did both the 1585 and 1587 Roanoke settlements fail?",
        "disciplinaryFocus": "Edexcel Paper 2 (Option B4): Q4(a) Features (4m) • Q4(b) Causation (12m) • Q4(c) Judgement Essay (16m)",
        "sources": "Source A: Queen Elizabeth’s Royal Patent to Sir Walter Raleigh (25 March 1584); Source B: John White's Watercolour of an Algonquin Sacred Fire Prayer Ceremony (1585); Source C: The Roanoke Island Colony Map by John White (1585); Source D: John White Watercolour of an Algonquin Chief (Herowan) of Roanoke (1585)",
        "keyFigure": "Historical Actors",
        "figureRole": "Key Individual",
        "thematicStrand": "Pearson Edexcel GCSE History (Paper 2)",
        "stages": [
          "Raleigh’s Patent & Planning",
          "Recruiting Colonists & Leaders",
          "The First Roanoke Colony & Disaster",
          "Conflict & Evacuation",
          "The ‘Lost Colony’ & Significance"
        ],
        "vocabulary": [
          "Royal Charter",
          "Virginia",
          "Roanoke",
          "Algonquian",
          "Manteo and Wanchese",
          "Lost Colony"
        ]
      }
    ]
  },
  "gcse_cold_war": {
    "unitId": "gcse_cold_war",
    "yearGroup": "GCSE (9–1)",
    "keyStage": "GCSE",
    "title": "Superpower Relations & the Cold War (1941–1991)",
    "subtitle": "Pearson Edexcel GCSE History (Paper 2 • Option P4)",
    "overarchingEnquiry": "Why did the wartime Grand Alliance collapse into nuclear confrontation — and why did the Cold War end peacefully by 1991?",
    "textbookPdf": "/pdfs/gcse_cold_war_textbook_KT1.pdf",
    "workbookPdf": "/pdfs/gcse_cold_war_pupil_workbook_KT1.pdf",
    "enquiries": [
      {
        "num": 1,
        "title": "KT 1.1: The Grand Alliance & Wartime Conferences, 1941–45",
        "enquiryQuestion": "Why did the wartime Grand Alliance unravel between Tehran (1943) and Potsdam (1945)?",
        "disciplinaryFocus": "Edexcel Paper 2 (Period Study): Q1 Consequences (8m) • Q2 Analytical Narrative (8m) • Q3 Importance (16m)",
        "sources": "Source A: Signed Secret Yalta Agreement on Soviet Entry Against Japan (11 February 1945); Source B: The Big Three at the Yalta Conference, Crimea (February 1945); Source C: The Ruined Brandenburg Gate and Reichstag in Divided Berlin (1945); Source D: President Harry S. Truman’s Potsdam Diary Entry (25 July 1945)",
        "keyFigure": "Historical Actors",
        "figureRole": "Key Individual",
        "thematicStrand": "Pearson Edexcel GCSE History (Paper 2 • Option P4)",
        "stages": [
          "Ideological Rivals in a Marriage of Convenience",
          "The Tehran Conference & Early Compromises",
          "The Yalta Conference at the Peak of Unity",
          "New Leaders & Clashes at Potsdam",
          "Atomic Diplomacy & The End of Trust"
        ],
        "vocabulary": [
          "Grand Alliance",
          "Capitalism",
          "Communism",
          "Second Front",
          "Declaration on Liberated Europe",
          "Reparations"
        ]
      },
      {
        "num": 2,
        "title": "KT 1.2: Telegrams, Satellite States, Truman Doctrine & Marshall Plan, 1946–48",
        "enquiryQuestion": "How did mutual suspicion in 1946 harden into rival American and Soviet economic blocs by 1948?",
        "disciplinaryFocus": "Edexcel Paper 2 (Period Study): Q1 Consequences (8m) • Q2 Analytical Narrative (8m) • Q3 Importance (16m)",
        "sources": "Source A: George F. Kennan’s \"Long Telegram\" from Moscow (22 February 1946); Source B: Joseph Stalin Addressing Voters at the Bolshoi Theatre, Moscow (9 February 1946); Source C: Soviet Ambassador Nikolai Novikov’s Telegram from Washington (27 September 1946); Source D: Divided Village on the Inner-German Border, Mödlareuth (July 1949)",
        "keyFigure": "Historical Actors",
        "figureRole": "Key Individual",
        "thematicStrand": "Pearson Edexcel GCSE History (Paper 2 • Option P4)",
        "stages": [
          "The War of Words: Kennan & Novikov Telegrams",
          "Churchill’s Iron Curtain & Soviet Satellite States",
          "The Truman Doctrine & Containment (March 1947)",
          "The Marshall Plan & Dollar Imperialism",
          "Stalin’s Counter-Bloc: Cominform & Comecon"
        ],
        "vocabulary": [
          "Containment",
          "Satellite States",
          "Truman Doctrine",
          "Marshall Plan",
          "Dollar Imperialism",
          "Cominform",
          "Comecon"
        ]
      },
      {
        "num": 3,
        "title": "KT 1.3: The Berlin Crisis (1948–49), NATO, Arms Race & Warsaw Pact",
        "enquiryQuestion": "How did the 1948–49 Berlin Crisis divide Germany and create rival military alliances?",
        "disciplinaryFocus": "Edexcel Paper 2 (Period Study): Q1 Consequences (8m) • Q2 Analytical Narrative (8m) • Q3 Importance (16m)",
        "sources": "Reference Map A: Allied Occupation Zones and the Three Berlin Air Corridors (1948–49); Source B: Lieutenant Gail Halvorsen (\"The Candy Bomber\") Preparing Parachutes (1948); Source C: Article 5 of the North Atlantic Treaty Founding NATO (4 April 1949); Source D: US \"Castle Bravo\" Hydrogen Bomb Test at Bikini Atoll (1 March 1954)",
        "keyFigure": "Historical Actors",
        "figureRole": "Key Individual",
        "thematicStrand": "Pearson Edexcel GCSE History (Paper 2 • Option P4)",
        "stages": [
          "Bizonia, Trizonia & The Deutschmark Trigger",
          "Operation Vittles & The Berlin Airlift",
          "Formation of NATO & Collective Security (April 1949)",
          "Two German States: FRG & GDR (1949)",
          "The Nuclear Arms Race & The Warsaw Pact (1949–55)"
        ],
        "vocabulary": [
          "Bizonia & Trizonia",
          "Deutschmark",
          "Berlin Airlift",
          "FRG & GDR",
          "NATO",
          "Warsaw Pact"
        ]
      },
      {
        "num": 4,
        "title": "KT 1.4: The Hungarian Uprising & International Reaction, 1956",
        "enquiryQuestion": "Why did Khrushchev crush the 1956 Hungarian Uprising—and why didn’t the West help?",
        "disciplinaryFocus": "Edexcel Paper 2 (Period Study): Q1 Consequences (8m) • Q2 Analytical Narrative (8m) • Q3 Importance (16m)",
        "sources": "Source A: Nikita Khrushchev’s \"Secret Speech\" to the 20th Party Congress (25 February 1956); Source B: Sixteen Points of the Hungarian University Students of Budapest (22 October 1956); Source C: Prime Minister Imre Nagy’s Final Radio Broadcast from Budapest (05:20 am, 4 November 1956); Source D: Wrecked Soviet T-34-85 Tank Outside a Shell-Damaged Budapest Apartment Block (November 1956)",
        "keyFigure": "Historical Actors",
        "figureRole": "Key Individual",
        "thematicStrand": "Pearson Edexcel GCSE History (Paper 2 • Option P4)",
        "stages": [
          "Rákosi’s Terror & Khrushchev’s \"Secret Speech\"",
          "Imre Nagy’s Reforms & Leaving the Warsaw Pact",
          "Operation Whirlwind: Khrushchev’s Tank Invasion",
          "Western Inaction, Suez & Cold War Consequences",
          "János Kádár’s Repression & Nagy’s Execution"
        ],
        "vocabulary": [
          "De-Stalinisation",
          "ÁVH",
          "Imre Nagy",
          "Operation Whirlwind",
          "János Kádár",
          "Suez Crisis"
        ]
      },
      {
        "num": 5,
        "title": "KT 2.1: The Berlin Crisis, Summit Meetings & Construction of the Berlin Wall, 1958–63",
        "enquiryQuestion": "Why did the Berlin Crisis end in a concrete wall in August 1961?",
        "disciplinaryFocus": "Edexcel Paper 2 (Period Study): Q1 Consequences (8m) • Q2 Analytical Narrative (8m) • Q3 Importance (16m)",
        "sources": "Source A: Nikita Khrushchev’s Berlin Ultimatum Note to the Western Powers (27 November 1958); Source B: President John F. Kennedy’s Private Reflection After the Vienna Summit (4 June 1961); Source C: West Berlin Mayor Willy Brandt’s Urgent Letter to President Kennedy (16 August 1961); Source D: US and Soviet Tanks Facing Off at Checkpoint Charlie, Berlin (27 October 1961)",
        "keyFigure": "Historical Actors",
        "figureRole": "Key Individual",
        "thematicStrand": "Pearson Edexcel GCSE History (Paper 2 • Option P4)",
        "stages": [
          "The East German Refugee Crisis & Brain Drain",
          "Geneva, Camp David & The U-2 Crisis",
          "Kennedy & Khrushchev at the Vienna Summit",
          "Construction of the Berlin Wall & Checkpoint Charlie",
          "Impact on Superpower Relations & Kennedy in Berlin"
        ],
        "vocabulary": [
          "Brain Drain",
          "Berlin Ultimatum",
          "Camp David Summit",
          "U-2 Incident",
          "Vienna Summit",
          "Berlin Wall",
          "Checkpoint Charlie"
        ]
      },
      {
        "num": 6,
        "title": "KT 2.2: The Cuban Revolution, Bay of Pigs & The Thirteen Days, 1959–62",
        "enquiryQuestion": "How did Cuba push the superpowers to the nuclear brink—and then toward safer rules?",
        "disciplinaryFocus": "Edexcel Paper 2 (Period Study): Q1 Consequences (8m) • Q2 Analytical Narrative (8m) • Q3 Importance (16m)",
        "sources": "Source A: Cuban Revolutionary Leader Fidel Castro Speaking in Washington, D.C. (April 1959); Source B: US Navy P-2H Neptune Patrol Aircraft Intercepting a Soviet Freighter During the Quarantine (October 1962); Source C: Declassified USAF U-2 Reconnaissance Photograph of San Cristóbal Missile Site, Cuba (14 October 1962); Source D: Nikita Khrushchev’s First Urgent Letter to President Kennedy (26 October 1962)",
        "keyFigure": "Historical Actors",
        "figureRole": "Key Individual",
        "thematicStrand": "Pearson Edexcel GCSE History (Paper 2 • Option P4)",
        "stages": [
          "The Cuban Revolution & Castro’s Shift Toward Moscow",
          "The Bay of Pigs Invasion & Soviet Missiles",
          "U-2 Discovery & Kennedy’s Naval Quarantine",
          "The Thirteen Days Climax & Secret Turkey Deal",
          "The Hotline, Nuclear Treaties & Long-Term Consequences"
        ],
        "vocabulary": [
          "Cuban Revolution",
          "Bay of Pigs",
          "ExComm",
          "Naval Quarantine",
          "Hotline",
          "Limited Test Ban Treaty",
          "Outer Space Treaty"
        ]
      },
      {
        "num": 7,
        "title": "KT 2.3: Opposition in Czechoslovakia & Dubček’s Prague Spring, 1968",
        "enquiryQuestion": "Why did Dubček’s 1968 ‘Prague Spring’ reforms alarm Moscow so deeply?",
        "disciplinaryFocus": "Edexcel Paper 2 (Period Study): Q1 Consequences (8m) • Q2 Analytical Narrative (8m) • Q3 Importance (16m)",
        "sources": "Source A: The Czechoslovak Communist Party’s Action Programme (5 April 1968); Source B: Prague Spring Civic Assembly at Mount Říp with President Svoboda and Alexander Dubček (10 May 1968); Source C: Ludvík Vaculík’s \"Two Thousand Words\" Manifesto in Litreární listy (27 June 1968); Source D: Kremlin Transcript of Leonid Brezhnev’s Telephone Call to Alexander Dubček (13 August 1968)",
        "keyFigure": "Historical Actors",
        "figureRole": "Key Individual",
        "thematicStrand": "Pearson Edexcel GCSE History (Paper 2 • Option P4)",
        "stages": [
          "Stalinist Stagnation Under Antonín Novotný",
          "Alexander Dubček & the Action Programme",
          "Warsaw Pact Loyalty & Radical Calls for Pluralism",
          "Alarm in Moscow, East Berlin & Warsaw",
          "The Warsaw Letter & Summer Diplomatic Pressure"
        ],
        "vocabulary": [
          "Antonín Novotný",
          "StB",
          "Alexander Dubček",
          "Prague Spring",
          "Action Programme",
          "Socialism with a human face",
          "Two Thousand Words"
        ]
      },
      {
        "num": 8,
        "title": "KT 2.4: The Soviet Invasion of Czechoslovakia, Brezhnev Doctrine & International Reaction, 1968–70",
        "enquiryQuestion": "How did the 1968 invasion of Czechoslovakia tighten Soviet control yet split Communism?",
        "disciplinaryFocus": "Edexcel Paper 2 (Period Study): Q1 Consequences (8m) • Q2 Analytical Narrative (8m) • Q3 Importance (16m)",
        "sources": "Source A: Warsaw Pact Tank Column Deployed Beneath Hradčany Castle, Prague (August 1968); Source B: Leonid Brezhnev Proclaiming the \"Brezhnev Doctrine\" in Warsaw (12 November 1968); Source C: Portrait of Alexander Dubček (Prague Spring First Secretary, Photographed c. 1989); Source D: Declarations of the French and Italian Communist Parties Condemning the Invasion (21 August 1968)",
        "keyFigure": "Historical Actors",
        "figureRole": "Key Individual",
        "thematicStrand": "Pearson Edexcel GCSE History (Paper 2 • Option P4)",
        "stages": [
          "The Warsaw Pact Invasion of August 1968",
          "Passive Resistance on the Streets of Prague",
          "The Brezhnev Doctrine & One-Party Rule",
          "The Moscow Protocol & Gustáv Husák’s Normalisation",
          "Western Restraint & Splits in World Communism"
        ],
        "vocabulary": [
          "Passive Resistance",
          "Jan Palach",
          "Moscow Protocol",
          "Gustáv Husák",
          "Normalisation",
          "Brezhnev Doctrine",
          "Eurocommunism"
        ]
      },
      {
        "num": 9,
        "title": "KT 3.1: Détente in the 1970s — SALT 1, the Helsinki Accords & SALT 2, 1970–79",
        "enquiryQuestion": "How genuinely did Détente ease superpower rivalry between 1970 and 1979?",
        "disciplinaryFocus": "Edexcel Paper 2 (Period Study): Q1 Consequences (8m) • Q2 Analytical Narrative (8m) • Q3 Importance (16m)",
        "sources": "Source A: Official White House Portrait of US President Richard Nixon (c. 1971); Source B: Extract from the Anti-Ballistic Missile (ABM) Treaty & Interim Agreement (SALT 1, 26 May 1972); Source C: The Orbital Handshake During the Apollo–Soyuz Test Project (17 July 1975); Source D: Extract from Principle VII & Basket III of the Helsinki Final Act (1 August 1975)",
        "keyFigure": "Historical Actors",
        "figureRole": "Key Individual",
        "thematicStrand": "Pearson Edexcel GCSE History (Paper 2 • Option P4)",
        "stages": [
          "Superpower Pressures Behind Détente",
          "The Moscow Summit & SALT 1 Agreements",
          "Symbolic Thaw & Space Cooperation",
          "The Three Baskets of the Helsinki Accords",
          "Carter, SALT 2 & Strained Détente"
        ],
        "vocabulary": [
          "Détente",
          "Mutually Assured Destruction (MAD)",
          "SALT 1",
          "Anti-Ballistic Missile (ABM) Treaty",
          "MIRV",
          "Apollo–Soyuz Mission",
          "Helsinki Accords"
        ]
      },
      {
        "num": 10,
        "title": "KT 3.2: Soviet Invasion of Afghanistan, Olympic Boycotts & Reagan’s ‘Second Cold War’, 1979–85",
        "enquiryQuestion": "Why did superpower relations plunge from Détente into a dangerous ‘Second Cold War’ between 1979 and 1985?",
        "disciplinaryFocus": "Edexcel Paper 2 (Period Study): Q1 Consequences (8m) • Q2 Analytical Narrative (8m) • Q3 Importance (16m)",
        "sources": "Source A: Official White House Portrait of US President Jimmy Carter (1977); Source B: President Jimmy Carter’s State of the Union Address Proclaiming the Carter Doctrine (23 January 1980); Source C: Reference Map of Nations Boycotting the 1980 Moscow Olympic Games; Source D: Extract from President Ronald Reagan’s \"Evil Empire\" Speech (8 March 1983)",
        "keyFigure": "Historical Actors",
        "figureRole": "Key Individual",
        "thematicStrand": "Pearson Edexcel GCSE History (Paper 2 • Option P4)",
        "stages": [
          "Crisis in Kabul & The Soviet Invasion",
          "The Carter Doctrine & Death of Détente",
          "Tit-for-Tat Olympic Boycotts",
          "Ronald Reagan & The Second Cold War",
          "Star Wars (SDI) & Soviet Economic Strain"
        ],
        "vocabulary": [
          "Mujahideen",
          "Carter Doctrine",
          "Operation Cyclone",
          "Olympic Boycotts",
          "Second Cold War",
          "Evil Empire Speech",
          "Reagan Doctrine"
        ]
      },
      {
        "num": 11,
        "title": "KT 3.3: Gorbachev’s ‘New Thinking’ & The Superpower Summits, 1985–89",
        "enquiryQuestion": "How did Mikhail Gorbachev’s ‘New Thinking’ and superpower summit diplomacy transform US–Soviet relations between 1985 and 1989?",
        "disciplinaryFocus": "Edexcel Paper 2 (Period Study): Q1 Consequences (8m) • Q2 Analytical Narrative (8m) • Q3 Importance (16m)",
        "sources": "Source A: Joint US–Soviet Statement at the Close of the Geneva Summit (21 November 1985); Source B: President Ronald Reagan Speaking at the Brandenburg Gate, West Berlin (12 June 1987); Source C: Gorbachev and Reagan Signing the INF Treaty at the White House (8 December 1987); Source D: Mikhail Gorbachev’s Address to the United Nations General Assembly (7 December 1988)",
        "keyFigure": "Historical Actors",
        "figureRole": "Key Individual",
        "thematicStrand": "Pearson Edexcel GCSE History (Paper 2 • Option P4)",
        "stages": [
          "Soviet Crisis & Exhaustion by 1985",
          "Gorbachev’s Perestroika, Glasnost & Reform",
          "Geneva, Reykjavik & Early Summit Diplomacy",
          "The INF Treaty & Disarmament Breakthrough",
          "Leaving Afghanistan, UN Cuts & The Malta Summit"
        ],
        "vocabulary": [
          "New Thinking",
          "Perestroika",
          "Glasnost",
          "Chernobyl",
          "Reykjavik Summit",
          "INF Treaty",
          "Malta Summit"
        ]
      },
      {
        "num": 12,
        "title": "KT 3.4: The Collapse of Eastern Europe, Fall of the Berlin Wall & End of the USSR, 1989–91",
        "enquiryQuestion": "Why did Soviet control in Eastern Europe—and the USSR itself—collapse between 1989 and 1991?",
        "disciplinaryFocus": "Edexcel Paper 2 (Period Study): Q1 Consequences (8m) • Q2 Analytical Narrative (8m) • Q3 Importance (16m)",
        "sources": "Source A: Soviet Spokesman Gennady Gerasimov Explaining the \"Sinatra Doctrine\" (25 October 1989); Source B: East and West Berliners Celebrating Atop the Berlin Wall at the Brandenburg Gate (November 1989); Source C: Reference Map of Cold War Alliances and the Warsaw Pact Eastern Bloc Swept by the 1989–91 Collapse; Source D: Boris Yeltsin’s Appeal \"To the Citizens of Russia\" from Atop a Tank in Moscow (19 August 1991)",
        "keyFigure": "Historical Actors",
        "figureRole": "Key Individual",
        "thematicStrand": "Pearson Edexcel GCSE History (Paper 2 • Option P4)",
        "stages": [
          "The Sinatra Doctrine & Upheaval in Poland and Hungary",
          "East German Protests & Fall of the Berlin Wall",
          "Eastern European Revolutions & German Reunification",
          "Warsaw Pact’s End, Secession & August 1991 Coup",
          "The CIS, Gorbachev’s Resignation & End of the USSR"
        ],
        "vocabulary": [
          "Sinatra Doctrine",
          "Solidarity",
          "Velvet Revolution",
          "German Reunification",
          "Gang of Eight",
          "Boris Yeltsin",
          "Commonwealth of Independent States"
        ]
      }
    ]
  },
  "usa": {
    "unitId": "usa",
    "yearGroup": "GCSE (9–1)",
    "keyStage": "GCSE",
    "title": "The USA: Conflict at Home & Abroad (1954–1975)",
    "subtitle": "Pearson Edexcel GCSE History (Paper 3)",
    "overarchingEnquiry": "Torn apart by two simultaneous existential struggles, the United States fought a ferocious battle for its own soul at home and abroad. On the domestic front, Black Americans risked their lives against Jim Crow terror, police dogs, and disenfranchisement—advancing from the legal triumph of Brown v. Topeka and MLK's non-violent marches to the fiery radicalism of Malcolm X and Black Power. Simultaneously, deep in the Southeast Asian jungle, over 500,000 conscripted GIs waged a brutal counter-insurgency against resilient Vietcong guerrillas. As napalm, the 1968 Tet Offensive, and the My Lai massacre were beamed into American living rooms, anti-war protests, student strikes, and the Kent State shootings fractured the nation, culminating in painful withdrawal and the fall of Saigon in 1975.",
    "textbookPdf": "/pdfs/usa_textbook_KT1.pdf",
    "workbookPdf": "/pdfs/usa_pupil_workbook_KT1.pdf",
    "enquiries": [
      {
        "num": 1,
        "title": "KT 1.1: Segregation & Early Civil Rights, c.1950–1954",
        "enquiryQuestion": "How did Jim Crow laws enforce segregation—and how did activists begin challenging them?",
        "disciplinaryFocus": "Edexcel Paper 3 (Modern Depth): Q1 Inference (4m) • Q2 Causation (12m) • Q3(a) Source Utility (8m) • Q3(b–d) Interpretations (4m+4m+16m+4 SPaG)",
        "sources": "Source A: Mississippi State Code Statute Enforcing Separate Public Facilities (1942, reissued 1952); Source B: Archival Photograph of 'Colored Waiting Room' Sign at a Southern Transit Terminal (c. 1950s); Source C: Sworn Deposition of Amzie Moore, NAACP Field Worker, on Voter Registration Obstacles in Cleveland, Mississippi (1954); Source D: From an Address by Thurgood Marshall, Chief Legal Counsel for the NAACP, to the National Convention (July 1953)",
        "keyFigure": "Historical Actors",
        "figureRole": "Key Individual",
        "thematicStrand": "Pearson Edexcel GCSE History (Paper 3)",
        "stages": [
          "The Plessy v. Ferguson Precedent",
          "Institutionalisation of Jim Crow",
          "Systematic Voter Disenfranchisement",
          "Formation of NAACP Legal Defence",
          "The Double V Campaign & Executive Order 9981"
        ],
        "vocabulary": [
          "Jim Crow Laws",
          "Plessy v. Ferguson",
          "NAACP",
          "CORE",
          "Disenfranchisement"
        ]
      },
      {
        "num": 2,
        "title": "KT 1.2: Education: Brown v. Topeka & Little Rock, 1954–1957",
        "enquiryQuestion": "Why did school desegregation force the federal government to send troops into Little Rock?",
        "disciplinaryFocus": "Edexcel Paper 3 (Modern Depth): Q1 Inference (4m) • Q2 Causation (12m) • Q3(a) Source Utility (8m) • Q3(b–d) Interpretations (4m+4m+16m+4 SPaG)",
        "sources": "Source A: From the Unanimous Supreme Court Opinion Delivered by Chief Justice Earl Warren in Brown v. Board of Education (17 May 1954); Source B: Declaration of Constitutional Principles (The Southern Manifesto) Signed by 101 Southern Congressmen (12 March 1956); Source C: Arkansas Governor Orval Faubus Televised Address Announcing the Deployment of the Arkansas National Guard (2 September 1957); Source D: 101st Airborne Division Paratroopers Escorting the Little Rock Nine to Central High School (September 1957)",
        "keyFigure": "Historical Actors",
        "figureRole": "Key Individual",
        "thematicStrand": "Pearson Edexcel GCSE History (Paper 3)",
        "stages": [
          "The Brown v. Board Ruling",
          "Southern Massive Resistance & Brown II",
          "Faubus Blocks the Little Rock Nine",
          "Eisenhower Deploys the 101st Airborne",
          "The Lost Year in Little Rock"
        ],
        "vocabulary": [
          "Brown v. Board of Education",
          "Earl Warren",
          "Orval Faubus",
          "101st Airborne Division",
          "The Lost Year"
        ]
      },
      {
        "num": 3,
        "title": "KT 1.3: The Montgomery Bus Boycott, 1955–1956",
        "enquiryQuestion": "Why did the Montgomery Bus Boycott succeed in ending segregated transport?",
        "disciplinaryFocus": "Edexcel Paper 3 (Modern Depth): Q1 Inference (4m) • Q2 Causation (12m) • Q3(a) Source Utility (8m) • Q3(b–d) Interpretations (4m+4m+16m+4 SPaG)",
        "sources": "Source A: Montgomery Police Department Arrest Report for Rosa Parks (1 December 1955); Source B: Mimeographed Boycott Leaflet Authored by Jo Ann Robinson and the Women's Political Council (2 December 1955); Source C: Dr Martin Luther King Jr. Addressing 5,000 Boycott Supporters at Holt Street Baptist Church (5 December 1955); Source D: Oral History Account by Reverend B.J. Simms on Directing the Montgomery Volunteer Carpool Fleet (Recorded 1972)",
        "keyFigure": "Historical Actors",
        "figureRole": "Key Individual",
        "thematicStrand": "Pearson Edexcel GCSE History (Paper 3)",
        "stages": [
          "The Arrest of Rosa Parks",
          "Founding of the MIA & Boycott Launch",
          "The 381-Day Carpool Operation",
          "Browder v. Gayle Supreme Court Ruling",
          "Desegregated Buses Roll in Montgomery"
        ],
        "vocabulary": [
          "Rosa Parks",
          "Montgomery Improvement Association",
          "Martin Luther King Jr.",
          "381 Days",
          "Browder v. Gayle"
        ]
      },
      {
        "num": 4,
        "title": "KT 1.4: Southern White Resistance & The KKK, 1954–1960",
        "enquiryQuestion": "How and why did Southern segregationists fight back against integration after 1954?",
        "disciplinaryFocus": "Edexcel Paper 3 (Modern Depth): Q1 Inference (4m) • Q2 Causation (12m) • Q3(a) Source Utility (8m) • Q3(b–d) Interpretations (4m+4m+16m+4 SPaG)",
        "sources": "Source A: Archival Photograph of Segregationist Protesters Rallying at the Arkansas State Capitol in Little Rock (1959); Source B: Front-Page Report from the Chicago Defender on the Lynching of Emmett Till (10 September 1955); Source C: From the Closing Arguments of Defence Counsel J.W. Kellum in the Emmett Till Murder Trial in Sumner, Mississippi (September 1955); Source D: Excerpt from the Civil Rights Act of 1957 Passed by the United States Congress (9 September 1957)",
        "keyFigure": "Historical Actors",
        "figureRole": "Key Individual",
        "thematicStrand": "Pearson Edexcel GCSE History (Paper 3)",
        "stages": [
          "Formation of White Citizens' Councils",
          "The Murder of Emmett Till",
          "The All-White Jury Acquittal",
          "Resurgence of KKK Bombing Campaigns",
          "Passage of the Flawed 1957 Act"
        ],
        "vocabulary": [
          "The Southern Manifesto",
          "White Citizens' Councils",
          "Ku Klux Klan",
          "Dixiecrats",
          "Civil Rights Act of 1957"
        ]
      },
      {
        "num": 5,
        "title": "KT 2.1: Sit-Ins, Freedom Rides & James Meredith, 1960–1962",
        "enquiryQuestion": "How did student sit-ins and Freedom Rides force the federal government to act?",
        "disciplinaryFocus": "Edexcel Paper 3 (Modern Depth): Q1 Inference (4m) • Q2 Causation (12m) • Q3(a) Source Utility (8m) • Q3(b–d) Interpretations (4m+4m+16m+4 SPaG)",
        "sources": "Source A: Three Black College Students Sitting Calmly at a Segregated Woolworth Lunch Counter in Durham, North Carolina (10 February 1960); Source B: Non-Violent Direct Action Guidelines Issued by the Student Nonviolent Coordinating Committee (SNCC) (October 1960); Source C: Firebombed and Gutted Greyhound Bus Carrying Interracial Freedom Riders Outside Anniston, Alabama (14 May 1961); Source D: Eyewitness Testimony of Freedom Rider Jim Peck on the Mob Assault in Birmingham, Alabama (14 May 1961)",
        "keyFigure": "Historical Actors",
        "figureRole": "Key Individual",
        "thematicStrand": "Pearson Edexcel GCSE History (Paper 3)",
        "stages": [
          "The Greensboro Lunch Counter Sit-Ins",
          "The Founding of SNCC",
          "The Launch of the Freedom Rides",
          "The Anniston & Montgomery Ambush",
          "The ICC Desegregation Order"
        ],
        "vocabulary": [
          "Greensboro Sit-Ins",
          "SNCC",
          "Freedom Rides",
          "Anniston Bus Bombing",
          "James Meredith"
        ]
      },
      {
        "num": 6,
        "title": "KT 2.2: Birmingham, Selma & Civil Rights Laws, 1963–1965",
        "enquiryQuestion": "How did protests in Birmingham and Selma lead to the 1964 and 1965 Acts?",
        "disciplinaryFocus": "Edexcel Paper 3 (Modern Depth): Q1 Inference (4m) • Q2 Causation (12m) • Q3(a) Source Utility (8m) • Q3(b–d) Interpretations (4m+4m+16m+4 SPaG)",
        "sources": "Source A: From Dr Martin Luther King Jr.'s 'Letter from Birmingham Jail' Written to Moderate White Clergymen (16 April 1963); Source B: Dr Martin Luther King Jr. Delivering His 'I Have a Dream' Address at the Lincoln Memorial (28 August 1963); Source C: Archival Photograph of President Lyndon B. Johnson Signing the Civil Rights Act of 1964 in the East Room of the White House (2 July 1964); Source D: Alabama State Troopers Confronting Peaceful Marchers at the Edmund Pettus Bridge Moments Before \"Bloody Sunday\" (7 March 1965)",
        "keyFigure": "Historical Actors",
        "figureRole": "Key Individual",
        "thematicStrand": "Pearson Edexcel GCSE History (Paper 3)",
        "stages": [
          "Project C & The Children's Crusade in Birmingham",
          "The March on Washington for Jobs and Freedom",
          "Passage of the Civil Rights Act of 1964",
          "'Bloody Sunday' at Edmund Pettus Bridge in Selma",
          "Enactment of the Voting Rights Act of 1965"
        ],
        "vocabulary": [
          "Eugene 'Bull' Connor",
          "Children's Crusade",
          "March on Washington",
          "16th Street Baptist Church",
          "Letter from Birmingham Jail"
        ]
      },
      {
        "num": 7,
        "title": "KT 2.3: Malcolm X, Black Power & The Black Panthers, 1963–1970",
        "enquiryQuestion": "Why did the Black Power movement challenge Martin Luther King’s non-violent approach?",
        "disciplinaryFocus": "Edexcel Paper 3 (Modern Depth): Q1 Inference (4m) • Q2 Causation (12m) • Q3(a) Source Utility (8m) • Q3(b–d) Interpretations (4m+4m+16m+4 SPaG)",
        "sources": "Source A: Front Page of the Nation of Islam Newspaper 'Muhammad Speaks' Featuring Malcolm X (March 1963); Source B: From Malcolm X's Landmark Address 'The Ballot or the Bullet' Delivered in Cleveland, Ohio (3 April 1964); Source C: SNCC Chairman Stokely Carmichael Speaking in Mississippi During the March Against Fear (June 1966); Source D: San José State University Memorial Plaque Commemorating Tommie Smith and John Carlos’s 1968 Olympic Protest",
        "keyFigure": "Historical Actors",
        "figureRole": "Key Individual",
        "thematicStrand": "Pearson Edexcel GCSE History (Paper 3)",
        "stages": [
          "Malcolm X & The Black Muslims (Nation of Islam)",
          "The Meredith March & The Cry of 'Black Power'",
          "Founding of the Black Panther Party in Oakland",
          "The Mexico City Olympics Black Power Salute",
          "Black Panther Community Survival Programmes"
        ],
        "vocabulary": [
          "Malcolm X",
          "The Ballot or the Bullet",
          "Stokely Carmichael",
          "Black Power",
          "Black Panther Party",
          "1968 Mexico Olympics"
        ]
      },
      {
        "num": 8,
        "title": "KT 2.4: Urban Riots, King’s Assassination & Progress by 1975",
        "enquiryQuestion": "Why did riots erupt in Northern cities, and how much had changed by 1975?",
        "disciplinaryFocus": "Edexcel Paper 3 (Modern Depth): Q1 Inference (4m) • Q2 Causation (12m) • Q3(a) Source Utility (8m) • Q3(b–d) Interpretations (4m+4m+16m+4 SPaG)",
        "sources": "Source A: Statement of Watts Resident Tommy Jacquette on the Causes of the Los Angeles Uprising (August 1965); Source B: From the Summary of the Report of the National Advisory Commission on Civil Disorders (The Kerner Commission) (29 February 1968); Source C: Senator Robert F. Kennedy Announcing the Assassination of Martin Luther King Jr. to a Crowd in Indianapolis (4 April 1968); Source D: Excerpt from the Civil Rights Act of 1968 (The Fair Housing Act) Signed by President Johnson (11 April 1968)",
        "keyFigure": "Historical Actors",
        "figureRole": "Key Individual",
        "thematicStrand": "Pearson Edexcel GCSE History (Paper 3)",
        "stages": [
          "The Watts Rebellion in Los Angeles",
          "Dr King's Chicago Freedom Movement",
          "The Detroit & Newark Rebellions",
          "The Kerner Commission Report",
          "King's Assassination & The 1968 Civil Rights Act"
        ],
        "vocabulary": [
          "Watts Riots",
          "Long, Hot Summers",
          "Kerner Commission",
          "De Facto Segregation",
          "White Backlash"
        ]
      },
      {
        "num": 9,
        "title": "KT 3.1: Early US Involvement in Vietnam & Diem, 1954–1963",
        "enquiryQuestion": "Why did the USA back Ngo Dinh Diem’s unpopular regime in South Vietnam?",
        "disciplinaryFocus": "Edexcel Paper 3 (Modern Depth): Q1 Inference (4m) • Q2 Causation (12m) • Q3(a) Source Utility (8m) • Q3(b–d) Interpretations (4m+4m+16m+4 SPaG)",
        "sources": "Source A: President Dwight D. Eisenhower Press Conference Formulating the 'Domino Theory' in Southeast Asia (7 April 1954); Source B: Map of the Demarcation Line along the 17th Parallel and Infiltration Corridors into South Vietnam (1962); Source C: U.S. Army H-21 Shawnee Helicopter Operating Over South Vietnamese Rice Paddies (1963); Source D: State Department Telegram No. 243 (Cable 243) Sent to US Ambassador Henry Cabot Lodge Jr. in Saigon (24 August 1963)",
        "keyFigure": "Historical Actors",
        "figureRole": "Key Individual",
        "thematicStrand": "Pearson Edexcel GCSE History (Paper 3)",
        "stages": [
          "Dien Bien Phu & The Geneva Partition",
          "Diem Takes Power & Rejects Elections",
          "Formation of the Vietcong (NLF)",
          "Failure of the Strategic Hamlet Program & The Buddhist Crisis",
          "The Overthrow & Assassination of Diem"
        ],
        "vocabulary": [
          "Geneva Accords",
          "17th Parallel",
          "Domino Theory",
          "Ngo Dinh Diem",
          "Strategic Hamlets",
          "Buddhist Crisis",
          "Diem Coup"
        ]
      },
      {
        "num": 10,
        "title": "KT 3.2: Escalation Under Johnson & Gulf of Tonkin, 1963–1965",
        "enquiryQuestion": "How did the 1964 Gulf of Tonkin incident lead to US ground war in Vietnam?",
        "disciplinaryFocus": "Edexcel Paper 3 (Modern Depth): Q1 Inference (4m) • Q2 Causation (12m) • Q3(a) Source Utility (8m) • Q3(b–d) Interpretations (4m+4m+16m+4 SPaG)",
        "sources": "Source A: Declassified Flash Precedence Cable from Captain John Herrick of the USS Maddox (4 August 1964); Source B: Official Statement Broadcast by Radio Hanoi Condemning US Fabrications in the Gulf of Tonkin (6 August 1964); Source C: Joint Resolution of Congress: The Gulf of Tonkin Resolution (Public Law 88-408) (7 August 1964); Source D: United States Air Force B-52 Stratofortress Dropping Ordnance During Operation Rolling Thunder (c. 1966)",
        "keyFigure": "Historical Actors",
        "figureRole": "Key Individual",
        "thematicStrand": "Pearson Edexcel GCSE History (Paper 3)",
        "stages": [
          "ARVN Deterioration & Vietcong Expansion",
          "The Gulf of Tonkin Incident",
          "The Gulf of Tonkin Resolution Passes Congress",
          "Operation Rolling Thunder Bombing Offensive",
          "First US Ground Combat Troops Land at Da Nang"
        ],
        "vocabulary": [
          "Gulf of Tonkin Incident",
          "Gulf of Tonkin Resolution",
          "Pleiku",
          "Operation Rolling Thunder",
          "Da Nang Landing",
          "General William Westmoreland"
        ]
      },
      {
        "num": 11,
        "title": "KT 3.3: Vietcong Guerrilla Tactics vs US Warfare, 1965–1968",
        "enquiryQuestion": "Why did high-tech American military tactics fail to defeat the Vietcong?",
        "disciplinaryFocus": "Edexcel Paper 3 (Modern Depth): Q1 Inference (4m) • Q2 Causation (12m) • Q3(a) Source Utility (8m) • Q3(b–d) Interpretations (4m+4m+16m+4 SPaG)",
        "sources": "Source A: U.S. Army \"Tunnel Rats\" Preparing Demolition Charges at a Vietcong Tunnel Shaft (1967); Source B: Excerpt from US Military Assistance Command Vietnam (MACV) Field Manual: 'Viet Cong Booby Traps and Mines' (1967); Source C: Vietnamese Porters Pushing Pack-Bicycles Laden with Heavy Supply Crates and Sacks (c. 1967); Source D: Bell UH-1 Iroquois 'Huey' Helicopter Landing Combat Troops of the 1st Cavalry Division in a Jungle Clearing (1966)",
        "keyFigure": "Historical Actors",
        "figureRole": "Key Individual",
        "thematicStrand": "Pearson Edexcel GCSE History (Paper 3)",
        "stages": [
          "Vietcong Asymmetric Guerrilla Tactics",
          "Underground Tunnels of Cu Chi & Booby Traps",
          "The Ho Chi Minh Trail Supply Lifeline",
          "Chemical Defoliation & Napalm Warfare",
          "Search & Destroy Operations ('Zippo Raids')"
        ],
        "vocabulary": [
          "Guerrilla Warfare",
          "Cu Chi Tunnels",
          "Ho Chi Minh Trail",
          "Search and Destroy",
          "Agent Orange",
          "Napalm"
        ]
      },
      {
        "num": 12,
        "title": "KT 3.4: Tet Offensive, Nixon & Vietnamisation, 1968–1971",
        "enquiryQuestion": "Why did Nixon introduce ‘Vietnamisation’, and why did invading Cambodia backfire?",
        "disciplinaryFocus": "Edexcel Paper 3 (Modern Depth): Q1 Inference (4m) • Q2 Causation (12m) • Q3(a) Source Utility (8m) • Q3(b–d) Interpretations (4m+4m+16m+4 SPaG)",
        "sources": "Source A: Editorial Declaration by CBS Evening News Anchor Walter Cronkite Following the Tet Offensive (27 February 1968); Source B: President Richard Nixon Visiting Soldiers of the 1st Infantry Division at Di An, South Vietnam (30 July 1969); Source C: From President Nixon’s Address to the Nation Announcing the Cambodian Incursion (30 April 1970); Source D: South Vietnamese (ARVN) 1st Armored Brigade Column on Route 9 in Laos During Operation Lam Son 719 (1971)",
        "keyFigure": "Historical Actors",
        "figureRole": "Key Individual",
        "thematicStrand": "Pearson Edexcel GCSE History (Paper 3)",
        "stages": [
          "The Tet Offensive Surprise Attacks",
          "Walter Cronkite Verdict & The Credibility Gap",
          "Johnson's Exit & The Nixon Doctrine",
          "Nixon Announces 'Vietnamisation' & Secret Incursions",
          "Phased Troop Withdrawals & Morale Collapse"
        ],
        "vocabulary": [
          "Tet Offensive",
          "Credibility Gap",
          "Walter Cronkite",
          "Nixon Doctrine",
          "Vietnamisation",
          "Cambodian Incursion"
        ]
      },
      {
        "num": 13,
        "title": "KT 4.1: Growing Opposition: Media, My Lai & Kent State, 1968–1971",
        "enquiryQuestion": "Why did public opposition to the Vietnam War surge inside the USA after 1968?",
        "disciplinaryFocus": "Edexcel Paper 3 (Modern Depth): Q1 Inference (4m) • Q2 Causation (12m) • Q3(a) Source Utility (8m) • Q3(b–d) Interpretations (4m+4m+16m+4 SPaG)",
        "sources": "Source A: Helicopter Pilot Warrant Officer Hugh Thompson Jr., Who Intervened to Halt the My Lai Killings (March 1968); Source B: US Army Combat Photographer Ronald L. Haeberle's Photograph of Soldiers Burning Dwellings in My Lai (16 March 1968); Source C: Drawing Birthdate Capsules from Glass Urn During the First US Selective Service Draft Lottery (1 December 1969); Source D: Ohio National Guardsmen Dispersing Student Demonstrators with Tear Gas on Kent State Commons (4 May 1970)",
        "keyFigure": "Historical Actors",
        "figureRole": "Key Individual",
        "thematicStrand": "Pearson Edexcel GCSE History (Paper 3)",
        "stages": [
          "The Living Room War & Television Media",
          "The Draft System & Class Inequity",
          "Exposure of the My Lai Massacre",
          "The Kent State University Shootings",
          "Publication of the Pentagon Papers"
        ],
        "vocabulary": [
          "Living Room War",
          "Military Draft",
          "My Lai Massacre",
          "Kent State University",
          "Pentagon Papers",
          "Vietnam Veterans Against the War"
        ]
      },
      {
        "num": 14,
        "title": "KT 4.2: Support for the War & The ‘Silent Majority’, 1968–1972",
        "enquiryQuestion": "Why did millions of Americans continue to support the war in Vietnam?",
        "disciplinaryFocus": "Edexcel Paper 3 (Modern Depth): Q1 Inference (4m) • Q2 Causation (12m) • Q3(a) Source Utility (8m) • Q3(b–d) Interpretations (4m+4m+16m+4 SPaG)",
        "sources": "Source A: President Richard Nixon's Televised 'Silent Majority' Address to the Nation (3 November 1969); Source B: President Richard Nixon Greeting Hard-Hatted Construction Workers (1970, National Archives); Source C: Archival Photograph of Construction Union Hard Hats on the White House Cabinet Table Following the Hard Hat Riots (26 May 1970); Source D: Gallup Opinion Poll Findings on Public Attitudes Toward the Anti-War Movement and the Nixon Administration (May 1970)",
        "keyFigure": "Historical Actors",
        "figureRole": "Key Individual",
        "thematicStrand": "Pearson Edexcel GCSE History (Paper 3)",
        "stages": [
          "Cold War Patriotism & The Red Threat",
          "Nixon's 'Silent Majority' Address",
          "The Hard Hat Riots in New York City",
          "Congressional Hawks & The Fear of Humiliation",
          "Nixon's 49-State Landslide Re-election"
        ],
        "vocabulary": [
          "Cold War Patriotism",
          "Silent Majority",
          "Hard Hat Riots",
          "Congressional Hawks",
          "Honour and National Credibility",
          "1972 Presidential Landslide"
        ]
      },
      {
        "num": 15,
        "title": "KT 4.3: The Paris Peace Accords & Fall of Saigon, 1972–1975",
        "enquiryQuestion": "How did the USA withdraw from Vietnam, and why did Saigon fall so fast?",
        "disciplinaryFocus": "Edexcel Paper 3 (Modern Depth): Q1 Inference (4m) • Q2 Causation (12m) • Q3(a) Source Utility (8m) • Q3(b–d) Interpretations (4m+4m+16m+4 SPaG)",
        "sources": "Source A: Formal Signing of the Paris Peace Accords at the Centre International de Conférences (27 January 1973); Source B: Key Articles from the 'Agreement on Ending the War and Restoring Peace in Viet-Nam' (27 January 1973); Source C: Released American Prisoners of War Celebrating Aboard a C-141 Starlifter During Operation Homecoming (12 February 1973); Source D: From General Van Tien Dung's Official Account of the Final Communist 'Ho Chi Minh Campaign' on Saigon (April 1975)",
        "keyFigure": "Historical Actors",
        "figureRole": "Key Individual",
        "thematicStrand": "Pearson Edexcel GCSE History (Paper 3)",
        "stages": [
          "Secret Paris Negotiations (Kissinger & Le Duc Tho)",
          "Operation Linebacker II (Christmas Bombings)",
          "Signing of the Paris Peace Accords",
          "Departure of Final US Combat Troops",
          "Congress Passes the War Powers Act Over Nixon's Veto"
        ],
        "vocabulary": [
          "Henry Kissinger",
          "1972 Christmas Bombings",
          "Paris Peace Accords",
          "Case-Church Amendment",
          "Ho Chi Minh Campaign",
          "Fall of Saigon"
        ]
      },
      {
        "num": 16,
        "title": "KT 4.4: Explaining US Failure in Vietnam, 1954–1975",
        "enquiryQuestion": "Why did the world’s strongest superpower fail to win the Vietnam War?",
        "disciplinaryFocus": "Edexcel Paper 3 (Modern Depth): Q1 Inference (4m) • Q2 Causation (12m) • Q3(a) Source Utility (8m) • Q3(b–d) Interpretations (4m+4m+16m+4 SPaG)",
        "sources": "Source A: US Infantryman Carrying an M60 Machine Gun While Wading Through a Mekong Delta Canal (c. 1968); Source B: Porters Hauling Heavy Supply Crates Up Steep Mountain Ladders Along the Truong Son (Ho Chi Minh Trail); Source C: Excerpt from the War Powers Resolution Passed by Congress Over President Nixon's Veto (7 November 1973); Source D: Official United States Department of Defense Statistical Summary of Human and Economic Costs of the Vietnam War (1975)",
        "keyFigure": "Historical Actors",
        "figureRole": "Key Individual",
        "thematicStrand": "Pearson Edexcel GCSE History (Paper 3)",
        "stages": [
          "The North Vietnamese Spring Offensive",
          "Operation Frequent Wind & The Fall of Saigon",
          "Vietnamese Revolutionary Nationalism & Will",
          "Saigon Corruption & Rural Peasant Alienation",
          "The Collapse of the American Domestic Home Front"
        ],
        "vocabulary": [
          "Guerrilla Tactics",
          "Hearts and Minds",
          "Saigon Regime Corruption",
          "Domestic Anti-War Opposition",
          "Soviet and Chinese Aid",
          "War Powers Act of 1973"
        ]
      }
    ]
  },
  "weimar_nazi_germany": {
    "unitId": "weimar_nazi_germany",
    "yearGroup": "GCSE (9–1)",
    "keyStage": "GCSE",
    "title": "Weimar & Nazi Germany (1918–1939)",
    "subtitle": "Pearson Edexcel GCSE History (Paper 3)",
    "overarchingEnquiry": "From Democracy to Dictatorship: How did Hitler destroy the Weimar Republic?",
    "textbookPdf": "/pdfs/weimar_nazi_germany_textbook_KT1.pdf",
    "workbookPdf": "/pdfs/weimar_nazi_germany_pupil_workbook_MASTER.pdf",
    "enquiries": [
      {
        "num": 1,
        "title": "KT 1.1: The Origins of the Republic, 1918–1919",
        "enquiryQuestion": "How did defeat in 1918 create the Weimar Republic—and weaken it from birth?",
        "disciplinaryFocus": "Edexcel Paper 3 (Modern Depth): Q1 Inference (4m) • Q2 Causation (12m) • Q3(a) Source Utility (8m) • Q3(b–d) Interpretations (4m+4m+16m+4 SPaG)",
        "sources": "Source A: Armed Workers and Soldiers Manning Barricades in Berlin (November 1918); Source B: Proclamation of the Republic by Philipp Scheidemann (9 November 1918); Source C: Chancellor Prince Max von Baden's Proclamation of Kaiser Wilhelm II's Abdication (9 November 1918); Source D: Reich President Friedrich Ebert's Address to the Weimar National Assembly (6 February 1919)",
        "keyFigure": "Historical Actors",
        "figureRole": "Key Individual",
        "thematicStrand": "Pearson Edexcel GCSE History (Paper 3)",
        "stages": [
          "Military Collapse & The Kiel Mutiny",
          "Abdication of Kaiser Wilhelm II",
          "Armistice & Ebert-Groener Pact",
          "The National Assembly at Weimar",
          "Weimar Constitution Architecture & Flaws"
        ],
        "vocabulary": [
          "Reichstag",
          "Reichsrat",
          "Armistice",
          "Constitution",
          "Dolchstoßlegende",
          "November Criminals",
          "Proportional Representation (PR)"
        ]
      },
      {
        "num": 2,
        "title": "KT 1.2: Early Challenges to the Republic, 1919–1923",
        "enquiryQuestion": "How did the Weimar Republic survive Versailles, armed revolts, and hyperinflation by 1923?",
        "disciplinaryFocus": "Edexcel Paper 3 (Modern Depth): Q1 Inference (4m) • Q2 Causation (12m) • Q3(a) Source Utility (8m) • Q3(b–d) Interpretations (4m+4m+16m+4 SPaG)",
        "sources": "Source A: Revolutionary Soldiers at the Brandenburg Gate during the Spartacist Uprising (January 1919); Source B: The \"Stab in the Back\" (Dolchstoßlegende) Nationalist Poster (1924); Source C: Freikorps Soldiers of Marinebrigade Ehrhardt during the Kapp Putsch in Berlin (March 1920); Source D: Chancellor Joseph Wirth’s Reichstag Speech on the Murder of Foreign Minister Walther Rathenau (25 June 1922)",
        "keyFigure": "Historical Actors",
        "figureRole": "Key Individual",
        "thematicStrand": "Pearson Edexcel GCSE History (Paper 3)",
        "stages": [
          "The Spartacist Uprising",
          "The Treaty of Versailles (The Diktat)",
          "The Kapp Putsch",
          "Political Assassinations & Judicial Bias",
          "Occupation of the Ruhr & Hyperinflation"
        ],
        "vocabulary": [
          "Diktat",
          "Reparations",
          "Spartacist League",
          "Freikorps",
          "Putsch",
          "Passive Resistance",
          "Hyperinflation"
        ]
      },
      {
        "num": 3,
        "title": "KT 1.3: The Recovery of the Republic, 1924–1929",
        "enquiryQuestion": "Did Gustav Stresemann truly solve Weimar Germany’s problems between 1924 and 1929?",
        "disciplinaryFocus": "Edexcel Paper 3 (Modern Depth): Q1 Inference (4m) • Q2 Causation (12m) • Q3(a) Source Utility (8m) • Q3(b–d) Interpretations (4m+4m+16m+4 SPaG)",
        "sources": "Source A: Chancellor Gustav Stresemann’s Decree on the Introduction of the Rentenmark (15 November 1923); Source B: A $1,000 German External Loan (Dawes Loan) Gold Bond Certificate (October 1924); Source C: Gustav Stresemann's Confidential Letter to the Former Crown Prince Wilhelm (7 September 1925); Source D: Gustav Stresemann’s Keynote Address to the League of Nations Assembly in Geneva (10 September 1926)",
        "keyFigure": "Historical Actors",
        "figureRole": "Key Individual",
        "thematicStrand": "Pearson Edexcel GCSE History (Paper 3)",
        "stages": [
          "Stresemann & The Rentenmark Currency",
          "The Dawes Plan & American Loans",
          "The Locarno Treaties",
          "Entry into the League of Nations",
          "The Kellogg-Briand Pact & The Young Plan"
        ],
        "vocabulary": [
          "Rentenmark",
          "Reichsmark",
          "Dawes Plan (1924)",
          "Young Plan (1929)",
          "Locarno Pact (1925)",
          "League of Nations",
          "Kellogg-Briand Pact (1928)"
        ]
      },
      {
        "num": 4,
        "title": "KT 1.4: Changes in Society, 1924–1929",
        "enquiryQuestion": "How far did everyday life and culture improve in Weimar’s ‘Golden Twenties’?",
        "disciplinaryFocus": "Edexcel Paper 3 (Modern Depth): Q1 Inference (4m) • Q2 Causation (12m) • Q3(a) Source Utility (8m) • Q3(b–d) Interpretations (4m+4m+16m+4 SPaG)",
        "sources": "Source A: The Horseshoe Estate (Hufeisensiedlung) in Berlin-Britz Designed by Bruno Taut (1925–1930); Source B: Alice Rühle-Gerstel, \"The New Woman\" (Die neue Frau, 1927); Source C: Walter Gropius, Bauhaus Manifesto and Principles of Modern Functional Design (Dessau, 1926); Source D: Otto Dix, The Skat Players (Card-Playing War Cripples, 1920)",
        "keyFigure": "Historical Actors",
        "figureRole": "Key Individual",
        "thematicStrand": "Pearson Edexcel GCSE History (Paper 3)",
        "stages": [
          "Rising Wages & The 1927 Unemployment Act",
          "The \"New Woman\" in Politics & Work",
          "The Bauhaus Movement & Modernist Architecture",
          "New Objectivity (Neue Sachlichkeit) in Art",
          "Cultural Backlash & Societal Division"
        ],
        "vocabulary": [
          "Standard of Living",
          "Unemployment Insurance Act (1927)",
          "New Woman (Neue Frau)",
          "Article 109",
          "Avant-garde",
          "New Objectivity (Neue Sachlichkeit)",
          "Bauhaus"
        ]
      },
      {
        "num": 5,
        "title": "KT 2.1: The Early Development of the Nazi Party, 1919–1922",
        "enquiryQuestion": "How did Hitler turn a tiny Munich fringe group into the violent Nazi Party?",
        "disciplinaryFocus": "Edexcel Paper 3 (Modern Depth): Q1 Inference (4m) • Q2 Causation (12m) • Q3(a) Source Utility (8m) • Q3(b–d) Interpretations (4m+4m+16m+4 SPaG)",
        "sources": "Source A: Anton Drexler, Founding Manifesto of the German Workers’ Party (DAP) (Munich, September 1919); Source B: The 25-Point Programme of the NSDAP (24 February 1920); Source C: Front Page of the Völkischer Beobachter (10 March 1920); Source D: Bavarian State Police Intelligence Report on Adolf Hitler's Speeches (November 1921)",
        "keyFigure": "Historical Actors",
        "figureRole": "Key Individual",
        "thematicStrand": "Pearson Edexcel GCSE History (Paper 3)",
        "stages": [
          "Anton Drexler & The German Workers' Party (DAP)",
          "The Twenty-Five Point Programme",
          "Party Rebranding & The Swastika Banner",
          "Hitler & Absolute Leadership (Führerprinzip)",
          "Formation of the Sturmabteilung (SA)"
        ],
        "vocabulary": [
          "DAP (German Workers' Party)",
          "NSDAP (National Socialist German Workers' Party)",
          "25-Point Programme",
          "Nationalism",
          "Socialism",
          "SA (Sturmabteilung)",
          "Stosstrupp (Shock Troop)"
        ]
      },
      {
        "num": 6,
        "title": "KT 2.2: The Munich Putsch and the Lean Years, 1923–1929",
        "enquiryQuestion": "How did Hitler turn the failed 1923 Munich Putsch into a new path to power?",
        "disciplinaryFocus": "Edexcel Paper 3 (Modern Depth): Q1 Inference (4m) • Q2 Causation (12m) • Q3(a) Source Utility (8m) • Q3(b–d) Interpretations (4m+4m+16m+4 SPaG)",
        "sources": "Source A: State Commissioner Gustav von Kahr’s Official Report on the Bürgerbräukeller Putsch (8 November 1923); Source B: Armed SA Stormtroopers Occupying Marienplatz During the Munich Putsch (9 November 1923); Source C: Hitler's Closing Speech at the Munich Treason Trial (27 March 1924); Source D: Joseph Goebbels, Personal Diary Entry on the Bamberg Conference (15 February 1926)",
        "keyFigure": "Historical Actors",
        "figureRole": "Key Individual",
        "thematicStrand": "Pearson Edexcel GCSE History (Paper 3)",
        "stages": [
          "The Bürgerbräukeller Coup & Failed March",
          "The Munich Treason Trial Platform",
          "Landsberg Fortress & Mein Kampf",
          "The Bamberg Conference & The Legal Path to Power",
          "Electoral Failure in the Golden Twenties"
        ],
        "vocabulary": [
          "The Bavarian Triumvirate",
          "Treason",
          "Landsberg Prison",
          "Mein Kampf ('My Struggle')",
          "Führerprinzip (The Leadership Principle)",
          "Gauleiter",
          "SS (Schutzstaffel)"
        ]
      },
      {
        "num": 7,
        "title": "KT 2.3: The Growth of Nazi Support, 1929–1932",
        "enquiryQuestion": "Why did the Great Depression turn the Nazis into Germany’s largest party by 1932?",
        "disciplinaryFocus": "Edexcel Paper 3 (Modern Depth): Q1 Inference (4m) • Q2 Causation (12m) • Q3(a) Source Utility (8m) • Q3(b–d) Interpretations (4m+4m+16m+4 SPaG)",
        "sources": "Source A: Report of the Berlin Police President on Mass Unemployment and Evictions (November 1930); Source B: Chancellor Heinrich Brüning's Emergency Decree on Budget Deficits (December 1931); Source C: Melita Maschmann, Account Rendered: Memoir of Middle-Class Youth in Berlin (1931–1932); Source D: Nazi Election Poster: \"Our Last Hope: Hitler\" (1932)",
        "keyFigure": "Historical Actors",
        "figureRole": "Key Individual",
        "thematicStrand": "Pearson Edexcel GCSE History (Paper 3)",
        "stages": [
          "The Wall Street Crash & Economic Meltdown",
          "Mass Unemployment & The \"Hunger Chancellor\"",
          "The Communist Threat & Polarisation",
          "Goebbels & Modern Propaganda Campaigns",
          "The July Reichstag Breakthrough"
        ],
        "vocabulary": [
          "The Wall Street Crash",
          "KPD (Communist Party of Germany)",
          "Hermann Müller",
          "Heinrich Brüning",
          "Article 48",
          "Negative Cohesion",
          "Rotfrontkämpferbund (Red Front Fighters' League)"
        ]
      },
      {
        "num": 8,
        "title": "KT 2.4: Hitler’s Appointment as Chancellor, 1932–1933",
        "enquiryQuestion": "Why did Germany’s conservative elites hand Hitler the Chancellorship in January 1933?",
        "disciplinaryFocus": "Edexcel Paper 3 (Modern Depth): Q1 Inference (4m) • Q2 Causation (12m) • Q3(a) Source Utility (8m) • Q3(b–d) Interpretations (4m+4m+16m+4 SPaG)",
        "sources": "Source A: Reichstag Election Statistical Return for the General Election of 6 November 1932; Source B: Franz von Papen's Boast to Conservative Associates (Late January 1933); Source C: General Kurt von Schleicher, Chancellor of Germany (December 1932–January 1933); Source D: The First Cabinet of Adolf Hitler (30 January 1933)",
        "keyFigure": "Historical Actors",
        "figureRole": "Key Individual",
        "thematicStrand": "Pearson Edexcel GCSE History (Paper 3)",
        "stages": [
          "The Nazi Setback & Financial Exhaustion",
          "General von Schleicher’s Failed Chancellor Gamble",
          "The Secret Schröder Villa Meeting",
          "The Backstairs Plot & Hindenburg’s Capitulation",
          "Appointment as Chancellor & Torchlight Parade"
        ],
        "vocabulary": [
          "Paul von Hindenburg",
          "The Camarilla",
          "Franz von Papen",
          "Kurt von Schleicher",
          "Backstairs Intrigue",
          "Cabinet"
        ]
      },
      {
        "num": 9,
        "title": "KT 3.1: The Creation of a Dictatorship, 1933–1934",
        "enquiryQuestion": "How did Hitler destroy Weimar democracy and become absolute dictator in 18 months?",
        "disciplinaryFocus": "Edexcel Paper 3 (Modern Depth): Q1 Inference (4m) • Q2 Causation (12m) • Q3(a) Source Utility (8m) • Q3(b–d) Interpretations (4m+4m+16m+4 SPaG)",
        "sources": "Source A: The Law Against the Establishment of Parties (Gesetz gegen die Neubildung von Parteien) (14 July 1933); Source B: The Reichstag Fire Emergency Decree (28 February 1933); Source C: Otto Wels, SPD Address Opposing the Enabling Act (23 March 1933); Source D: Adolf Hitler, Reichstag Address Justifying the Night of the Long Knives (13 July 1934)",
        "keyFigure": "Historical Actors",
        "figureRole": "Key Individual",
        "thematicStrand": "Pearson Edexcel GCSE History (Paper 3)",
        "stages": [
          "The Reichstag Fire",
          "The Reichstag Fire Decree & Mass Arrests",
          "The Enabling Act at Kroll Opera House",
          "The Night of the Long Knives (Jun 1934)",
          "Death of Hindenburg & The Army Oath (Aug 1934)"
        ],
        "vocabulary": [
          "The Reichstag Fire",
          "The Enabling Act (1933)",
          "Gleichschaltung",
          "Trade Unions",
          "The Night of the Long Knives (1934)",
          "Führer"
        ]
      },
      {
        "num": 10,
        "title": "KT 3.2: The Police State and Religion, 1933–1939",
        "enquiryQuestion": "How did the Nazis use terror and church policy to control German society?",
        "disciplinaryFocus": "Edexcel Paper 3 (Modern Depth): Q1 Inference (4m) • Q2 Causation (12m) • Q3(a) Source Utility (8m) • Q3(b–d) Interpretations (4m+4m+16m+4 SPaG)",
        "sources": "Source A: Munich Police President Heinrich Himmler’s Press Statement on Opening Dachau (20 March 1933); Source B: Gestapo Investigation Dossier on a Denunciation in Düsseldorf (1936); Source C: Law Establishing the People's Court (Volksgerichtshof) (24 April 1934); Source D: Pope Pius XI, Papal Encyclical 'Mit Brennender Sorge' (14 March 1937)",
        "keyFigure": "Historical Actors",
        "figureRole": "Key Individual",
        "thematicStrand": "Pearson Edexcel GCSE History (Paper 3)",
        "stages": [
          "The SS & Heinrich Himmler’s Terror Empire",
          "The Gestapo & Informer Network",
          "Nazifying the Legal System & People’s Court",
          "The Catholic Concordat & Papal Resistance",
          "The Reich Church & The Confessional Resistance"
        ],
        "vocabulary": [
          "SS (Schutzstaffel)",
          "SD (Sicherheitsdienst)",
          "Gestapo",
          "Schutzhaft (Protective Custody)",
          "The Concordat (1933)",
          "Reich Church",
          "Confessional Church"
        ]
      },
      {
        "num": 11,
        "title": "KT 3.3: Controlling and Influencing Attitudes, 1933–1939",
        "enquiryQuestion": "How did Goebbels use propaganda, censorship, and culture to shape German minds?",
        "disciplinaryFocus": "Edexcel Paper 3 (Modern Depth): Q1 Inference (4m) • Q2 Causation (12m) • Q3(a) Source Utility (8m) • Q3(b–d) Interpretations (4m+4m+16m+4 SPaG)",
        "sources": "Source A: Joseph Goebbels, Address on the Establishment of the Propaganda Ministry (15 March 1933); Source B: The Volksempfänger VE 301 Dyn 'People's Receiver' Radio (c. 1938); Source C: William L. Shirer, Berlin Diary on the Nuremberg Party Rally (September 1934); Source D: Foreign Correspondent Report on the Propaganda Facade of the Berlin Olympic Games (August 1936)",
        "keyFigure": "Historical Actors",
        "figureRole": "Key Individual",
        "thematicStrand": "Pearson Edexcel GCSE History (Paper 3)",
        "stages": [
          "Goebbels & The Reich Chamber of Culture",
          "Radio (Volksempfänger) & The Daily Press",
          "Mass Rallies & The Cult of the Führer",
          "The Berlin Olympic Games Showcase",
          "Degenerate Art vs Aryan Realism"
        ],
        "vocabulary": [
          "Censorship",
          "Propaganda",
          "Ministry of Public Enlightenment and Propaganda",
          "Volksempfänger (People’s Receiver)",
          "Reich Chamber of Culture",
          "Entartete Kunst (Degenerate Art)"
        ]
      },
      {
        "num": 12,
        "title": "KT 3.4: Opposition, Resistance and Conformity, 1933–1939",
        "enquiryQuestion": "Why did so few Germans openly resist the Nazis—and how did some try?",
        "disciplinaryFocus": "Edexcel Paper 3 (Modern Depth): Q1 Inference (4m) • Q2 Causation (12m) • Q3(a) Source Utility (8m) • Q3(b–d) Interpretations (4m+4m+16m+4 SPaG)",
        "sources": "Source A: Camouflaged Anti-Nazi Pamphlet ('Tarnschrift') Disguised as a Reclam Classic (1935); Source B: Sopade (SPD in Exile) Underground Intelligence Report from Central Germany (1937); Source C: Gestapo Situation Report on the Edelweiss Pirates in Cologne (1938); Source D: Secret SD Intelligence Report on the Hamburg 'Swing Youth' (1939)",
        "keyFigure": "Historical Actors",
        "figureRole": "Key Individual",
        "thematicStrand": "Pearson Edexcel GCSE History (Paper 3)",
        "stages": [
          "The Reality of Conformity & Everyday Grumbling",
          "Left-Wing Underground Workers’ Resistance",
          "The Edelweiss Pirates",
          "The Swing Youth",
          "Niemöller, Confessing Church & Pius XI"
        ],
        "vocabulary": [
          "Conformity",
          "Passive Resistance",
          "Active Resistance",
          "Pastor Niemöller",
          "Edelweiss Pirates",
          "Swing Youth"
        ]
      },
      {
        "num": 13,
        "title": "KT 4.1: Nazi Policies Towards Women, 1933–1939",
        "enquiryQuestion": "How successful were Nazi policies aimed at reshaping the lives of German women?",
        "disciplinaryFocus": "Edexcel Paper 3 (Modern Depth): Q1 Inference (4m) • Q2 Causation (12m) • Q3(a) Source Utility (8m) • Q3(b–d) Interpretations (4m+4m+16m+4 SPaG)",
        "sources": "Source A: Joseph Goebbels, Keynote Speech at the Opening of the Exhibition ‘The Woman’ (18 March 1933); Source B: The Law for the Encouragement of Marriage (1 June 1933); Source C: Gertrud Scholtz-Klink Addressing the Nazi Women's League (September 1935); Source D: The Law for the Prevention of Hereditarily Diseased Offspring (14 July 1933)",
        "keyFigure": "Historical Actors",
        "figureRole": "Key Individual",
        "thematicStrand": "Pearson Edexcel GCSE History (Paper 3)",
        "stages": [
          "Kinder, Küche, Kirche & Domestic Ideal",
          "The Law for the Encouragement of Marriage",
          "The Mother's Cross & Lebensborn Programme",
          "Forced Sterilisation & Hereditary Health Law",
          "Rearmament Demands & The Policy Reversal"
        ],
        "vocabulary": [
          "Kinder, Küche, Kirche",
          "Law for the Encouragement of Marriage (1933)",
          "The Mother’s Cross (Mutterkreuz)",
          "Lebensborn (Spring of Life)",
          "NS-Frauenschaft (NSF)",
          "Deutsches Frauenwerk (DFW)",
          "Gertrud Scholtz-Klink"
        ]
      },
      {
        "num": 14,
        "title": "KT 4.2: Nazi Policies Towards the Young, 1933–1939",
        "enquiryQuestion": "How did the Nazis use schools and youth groups to control the next generation?",
        "disciplinaryFocus": "Edexcel Paper 3 (Modern Depth): Q1 Inference (4m) • Q2 Causation (12m) • Q3(a) Source Utility (8m) • Q3(b–d) Interpretations (4m+4m+16m+4 SPaG)",
        "sources": "Source A: Adolf Hitler Addressing 54,000 Boys at the Nuremberg Rally (14 September 1935); Source B: League of German Maidens (BDM) Performing Synchronised Physical Drill at Tübingen (4 July 1937); Source C: The First Decree for the Implementation of the Law on the Hitler Youth (25 March 1939); Source D: Secret Sopade Report on Youth Dissatisfaction and Absenteeism (Autumn 1938)",
        "keyFigure": "Historical Actors",
        "figureRole": "Key Individual",
        "thematicStrand": "Pearson Edexcel GCSE History (Paper 3)",
        "stages": [
          "The Hitler Youth (Hitlerjugend) for Boys",
          "The League of German Maidens (BDM)",
          "Compulsory Youth Membership & Resistance",
          "Purging Teachers & The Nazi Teachers' League",
          "Indoctrinating the Curriculum & Elite Schools"
        ],
        "vocabulary": [
          "Indoctrination",
          "National Socialist Teachers' League (NSLB)",
          "Bernhard Rust",
          "Eugenics (Race Studies)",
          "Hitlerjugend (HJ)",
          "Bund Deutscher Mädel (BDM)",
          "Faith and Beauty Society"
        ]
      },
      {
        "num": 15,
        "title": "KT 4.3: Employment and Living Standards, 1933–1939",
        "enquiryQuestion": "Did Nazi economic policies genuinely improve life for ordinary German workers?",
        "disciplinaryFocus": "Edexcel Paper 3 (Modern Depth): Q1 Inference (4m) • Q2 Causation (12m) • Q3(a) Source Utility (8m) • Q3(b–d) Interpretations (4m+4m+16m+4 SPaG)",
        "sources": "Source A: Robert Ley Proclamation on the Dissolution of Trade Unions (2 May 1933); Source B: The Reich Labour Service Law (Reichsarbeitsdienstgesetz) (26 June 1935); Source C: Official Nazi Unemployment Figures Compared with Invisible Unemployment (1933–1939); Source D: Official Emblem of the Strength Through Joy (Kraft durch Freude / KdF) Organisation (1938)",
        "keyFigure": "Historical Actors",
        "figureRole": "Key Individual",
        "thematicStrand": "Pearson Edexcel GCSE History (Paper 3)",
        "stages": [
          "Smashed Unions & The German Labour Front (DAF)",
          "The Reich Labour Service (RAD) & Public Works",
          "Conscription & 'Invisible Unemployment'",
          "Strength Through Joy (KdF) & Beauty of Labour (SdA)",
          "Four-Year Plan & Guns vs Butter"
        ],
        "vocabulary": [
          "Invisible Unemployment",
          "Autarky",
          "Ersatz",
          "Hermann Goering",
          "National Labour Service (RAD)",
          "German Labour Front (DAF)",
          "Strength Through Joy (KdF)"
        ]
      },
      {
        "num": 16,
        "title": "KT 4.4: The Persecution of Minorities, 1933–1939",
        "enquiryQuestion": "How and why did Nazi persecution of Jews and minorities escalate by 1939?",
        "disciplinaryFocus": "Edexcel Paper 3 (Modern Depth): Q1 Inference (4m) • Q2 Causation (12m) • Q3(a) Source Utility (8m) • Q3(b–d) Interpretations (4m+4m+16m+4 SPaG)",
        "sources": "Source A: SA Stormtroopers Enforcing the Nationwide Anti-Jewish Boycott in Berlin (1 April 1933); Source B: Excerpt from an Official Secondary School Biology Textbook on Racial Hygiene (1935); Source C: The Reich Citizenship Law & Law for the Protection of German Blood and Honour (15 September 1935); Source D: Reinhard Heydrich's Secret Instructions for Kristallnacht (10 November 1938, 1:20 AM)",
        "keyFigure": "Historical Actors",
        "figureRole": "Key Individual",
        "thematicStrand": "Pearson Edexcel GCSE History (Paper 3)",
        "stages": [
          "Aryan Supremacy, April Boycott & 1933 Law",
          "Slavs, Roma, Homosexuals & Disabled People",
          "The Nuremberg Laws (Citizenship & Blood Protection)",
          "Kristallnacht (The Night of Broken Glass)",
          "Aryanisation, Fines & Forced Emigration"
        ],
        "vocabulary": [
          "Volksgemeinschaft",
          "Social Darwinism",
          "Untermenschen",
          "Asocials",
          "Anti-Semitism",
          "Eugenics",
          "Aryanisation"
        ]
      }
    ]
  },
  "cie_20c_core": {
    "unitId": "cie_20c_core",
    "yearGroup": "IGCSE (Years 10–11)",
    "keyStage": "IGCSE",
    "title": "20th Century International Relations (1919–1989)",
    "subtitle": "Cambridge IGCSE History (0470/0977 • Option B Core)",
    "overarchingEnquiry": "Why did international peace collapse after 1919, divide the world in the Cold War, and transform Europe by 1989?",
    "textbookPdf": "/pdfs/cie_20c_core_textbook.pdf",
    "workbookPdf": "/pdfs/cie_20c_core_pupil_workbook.pdf",
    "enquiries": [
      {
        "num": 1,
        "title": "KT 1.1: The Paris Peace Conference & Terms of Versailles (1919)",
        "enquiryQuestion": "Why did the Big Three compromise when drawing up the Treaty of Versailles?",
        "disciplinaryFocus": "Cambridge IGCSE 0470: Paper 1 Structured (4m/6m/10m) • Paper 2 Source Analysis • Paper 4 Depth Study Essay",
        "sources": "Woodrow Wilson’s Fourteen Points (January 1918); Georges Clemenceau at Paris (1919); British Election View (December 1918); The Signing of Peace in the Hall of Mirrors (1919)",
        "keyFigure": "Historical Actors",
        "figureRole": "Key Individual",
        "thematicStrand": "Key Topic KT1: Topic 1: Was the Treaty of Versailles fair?",
        "stages": [
          "Aims of Woodrow Wilson & Georges Clemenceau",
          "Lloyd George’s Balancing Act",
          "Compromises Among the Victors",
          "Territorial Losses & Military Limits",
          "War Guilt & Reparations"
        ],
        "vocabulary": [
          "Big Three",
          "Fourteen Points",
          "Self-determination",
          "Compromise",
          "Demilitarised",
          "Polish Corridor",
          "War Guilt"
        ]
      },
      {
        "num": 2,
        "title": "KT 1.2: Impact on Germany to 1923 & Fairness of the Treaty (1919–1923)",
        "enquiryQuestion": "Could the Treaty of Versailles be justified given its impact on Germany up to 1923?",
        "disciplinaryFocus": "Cambridge IGCSE 0470: Paper 1 Structured (4m/6m/10m) • Paper 2 Source Analysis • Paper 4 Depth Study Essay",
        "sources": "German Newspaper Headline (7 May 1919); French Defence of the Ruhr Occupation (January 1923); Hyperinflation Banknotes Used as Toys (1923); John Maynard Keynes, The Economic Consequences of the Peace (1919)",
        "keyFigure": "Historical Actors",
        "figureRole": "Key Individual",
        "thematicStrand": "Key Topic KT1: Topic 1: Was the Treaty of Versailles fair?",
        "stages": [
          "Political Shock & Uprisings in Germany",
          "Reparations Default & the Ruhr Crisis",
          "Hyperinflation & Social Suffering",
          "Arguments That Versailles Was Unfair",
          "Arguments That Versailles Was Justified"
        ],
        "vocabulary": [
          "Stab-in-the-back myth",
          "Kapp Putsch",
          "Ruhr",
          "Passive resistance",
          "Hyperinflation",
          "Rentenmark",
          "Brest-Litovsk"
        ]
      },
      {
        "num": 3,
        "title": "KT 2.1: League Organisation, 1920s Peacekeeping & Humanitarian Work (1920–1929)",
        "enquiryQuestion": "How successful was the League of Nations in peacekeeping and humanitarian work during the 1920s?",
        "disciplinaryFocus": "Cambridge IGCSE 0470: Paper 1 Structured (4m/6m/10m) • Paper 2 Source Analysis • Paper 4 Depth Study Essay",
        "sources": "Punch Cartoon: \"The Gap in the Bridge\" (December 1919); Article 16 of the League Covenant (1919); British Foreign Secretary on Vilna (1920); Greek Reaction to the Bulgaria Verdict (1925)",
        "keyFigure": "Historical Actors",
        "figureRole": "Key Individual",
        "thematicStrand": "Key Topic KT2: Topic 2: To what extent was the League of Nations a success?",
        "stages": [
          "Organisation, Membership & Weaknesses",
          "Vilna & the Aaland Islands",
          "The Corfu Crisis",
          "The Bulgarian Crisis",
          "Humanitarian Work & Commissions"
        ],
        "vocabulary": [
          "Collective security",
          "Unanimity",
          "Vilna",
          "Aaland Islands",
          "Corfu",
          "Bulgaria",
          "Nansen Passport"
        ]
      },
      {
        "num": 4,
        "title": "KT 2.2: The Great Depression, Manchuria & Abyssinia (1929–1936)",
        "enquiryQuestion": "Why did the League of Nations collapse under the crises of the 1930s?",
        "disciplinaryFocus": "Cambridge IGCSE 0470: Paper 1 Structured (4m/6m/10m) • Paper 2 Source Analysis • Paper 4 Depth Study Essay",
        "sources": "Extracts from the Lytton Report (October 1932); David Low Cartoon: \"The Doormat\" (1933); British Cabinet Fear of Closing the Suez Canal (1935); Emperor Haile Selassie’s Speech to the League (30 June 1936)",
        "keyFigure": "Historical Actors",
        "figureRole": "Key Individual",
        "thematicStrand": "Key Topic KT2: Topic 2: To what extent was the League of Nations a success?",
        "stages": [
          "Impact of the Great Depression",
          "Causes & Events of the Manchurian Crisis",
          "Consequences of the Manchurian Crisis",
          "Mussolini’s Invasion of Abyssinia",
          "Hoare-Laval Pact & Death of the League"
        ],
        "vocabulary": [
          "Great Depression",
          "Manchuria",
          "Mukden Incident",
          "Lytton Report",
          "Abyssinia",
          "Suez Canal",
          "Hoare-Laval Pact"
        ]
      },
      {
        "num": 5,
        "title": "KT 3.1: Hitler’s Aims, Rearmament, Rhineland & Anschluss (1933–1938)",
        "enquiryQuestion": "Why did Britain and France fail to stop Hitler overturning Versailles between 1933 and 1938?",
        "disciplinaryFocus": "Cambridge IGCSE 0470: Paper 1 Structured (4m/6m/10m) • Paper 2 Source Analysis • Paper 4 Depth Study Essay",
        "sources": "Hitler’s Mein Kampf on Lebensraum (1925); British Cartoon on Rearmament & the Rhineland (1936); Hitler’s Reflection on the 1936 Rhineland Gamble; Lord Lothian on the Rhineland (1936)",
        "keyFigure": "Historical Actors",
        "figureRole": "Key Individual",
        "thematicStrand": "Key Topic KT3: Topic 3: How far was Hitler’s foreign policy to blame for the outbreak of war in Europe in 1939?",
        "stages": [
          "Versailles Legacy, League Failures & Hitler’s Aims",
          "Rearmament & the Saar Plebiscite",
          "Remilitarisation of the Rhineland",
          "Alliances & the Spanish Civil War",
          "Anschluss with Austria"
        ],
        "vocabulary": [
          "Lebensraum",
          "Rearmament",
          "Luftwaffe",
          "Saar plebiscite",
          "Remilitarisation",
          "Anti-Comintern Pact",
          "Anschluss"
        ]
      },
      {
        "num": 6,
        "title": "KT 3.2: Appeasement, Munich, Nazi–Soviet Pact & Outbreak of War (1938–1939)",
        "enquiryQuestion": "Was appeasement justified, and why did war break out in September 1939?",
        "disciplinaryFocus": "Cambridge IGCSE 0470: Paper 1 Structured (4m/6m/10m) • Paper 2 Source Analysis • Paper 4 Depth Study Essay",
        "sources": "Churchill’s Speech on the Munich Agreement (5 October 1938); British Chiefs of Staff Warning (September 1938); Berryman Cartoon on Appeasement & Czechoslovakia (1938); Clifford Berryman Cartoon: \"Rendezvous\" / Honeymoon (1939)",
        "keyFigure": "Historical Actors",
        "figureRole": "Key Individual",
        "thematicStrand": "Key Topic KT3: Topic 3: How far was Hitler’s foreign policy to blame for the outbreak of war in Europe in 1939?",
        "stages": [
          "Appeasement: Arguments For & Against",
          "The Sudetenland Crisis & Munich Agreement",
          "Invasion of Czechoslovakia & End of Appeasement",
          "The Nazi–Soviet Pact",
          "Invasion of Poland & Declarations of War"
        ],
        "vocabulary": [
          "Appeasement",
          "Sudetenland",
          "Munich Agreement",
          "Prague",
          "Guarantee to Poland",
          "Nazi–Soviet Pact",
          "Two-front war"
        ]
      },
      {
        "num": 7,
        "title": "KT 4.1: Wartime Conferences & Soviet Control of Eastern Europe (1945–1948)",
        "enquiryQuestion": "Why did the US–Soviet alliance collapse as the USSR took control of Eastern Europe?",
        "disciplinaryFocus": "Cambridge IGCSE 0470: Paper 1 Structured (4m/6m/10m) • Paper 2 Source Analysis • Paper 4 Depth Study Essay",
        "sources": "Truman and Stalin at Potsdam (July 1945); Joseph Stalin’s Reply to Churchill (March 1946); Soviet Poster Promoting the 1946 Bloc Elections; Winston Churchill’s \"Iron Curtain\" Speech (5 March 1946)",
        "keyFigure": "Historical Actors",
        "figureRole": "Key Individual",
        "thematicStrand": "Key Topic KT4: Topic 4: Who was to blame for the Cold War?",
        "stages": [
          "Ideology & the Tehran and Yalta Conferences",
          "The Potsdam Conference & Atomic Shadow",
          "Creating Soviet Satellite States",
          "The Iron Curtain & Kennan’s Telegram",
          "Two Europes & Yugoslavia’s Exception"
        ],
        "vocabulary": [
          "Tehran",
          "Yalta",
          "Potsdam",
          "Satellite states",
          "Salami tactics",
          "Iron Curtain",
          "Long Telegram"
        ]
      },
      {
        "num": 8,
        "title": "KT 4.2: US Containment, Berlin Blockade & Cold War Blame (1947–1949)",
        "enquiryQuestion": "Who was more to blame for starting the Cold War: the USA or the USSR?",
        "disciplinaryFocus": "Cambridge IGCSE 0470: Paper 1 Structured (4m/6m/10m) • Paper 2 Source Analysis • Paper 4 Depth Study Essay",
        "sources": "Truman Doctrine Address to Congress (12 March 1947); Clifford Berryman Cartoon on Greek Aid (1947); Marshall Plan Poster in West Berlin (1949); Vyshinsky’s UN Attack on the Marshall Plan (September 1947)",
        "keyFigure": "Historical Actors",
        "figureRole": "Key Individual",
        "thematicStrand": "Key Topic KT4: Topic 4: Who was to blame for the Cold War?",
        "stages": [
          "Containment: Truman Doctrine & Marshall Plan",
          "The Berlin Blockade",
          "The Berlin Airlift",
          "Division of Germany, NATO & Warsaw Pact",
          "Assessing Cold War Responsibility"
        ],
        "vocabulary": [
          "Truman Doctrine",
          "Containment",
          "Marshall Plan",
          "Comecon",
          "Deutschmark",
          "Berlin Airlift",
          "NATO"
        ]
      },
      {
        "num": 9,
        "title": "KT 5.1: US Containment in Korea (1950–53) & Cuba (1959–62)",
        "enquiryQuestion": "How effectively did the USA contain communism in Korea and Cuba?",
        "disciplinaryFocus": "Cambridge IGCSE 0470: Paper 1 Structured (4m/6m/10m) • Paper 2 Source Analysis • Paper 4 Depth Study Essay",
        "sources": "MacArthur Landing at Inchon (September 1950); Truman on Dismissing General MacArthur (April 1951); Korean Civilian Refugees (1951); Adlai Stevenson Confronting the USSR at the UN (October 1962)",
        "keyFigure": "Historical Actors",
        "figureRole": "Key Individual",
        "thematicStrand": "Key Topic KT5: Topic 5: How effectively did the United States contain the spread of communism?",
        "stages": [
          "North Korean Invasion & US/UN Intervention",
          "MacArthur, China & the Korean Outcome",
          "Castro’s Revolution & the Bay of Pigs",
          "Soviet Missiles & Kennedy’s Blockade",
          "Aftermath of Cuba & Comparing Containment"
        ],
        "vocabulary": [
          "38th Parallel",
          "UN intervention",
          "MacArthur",
          "Castro",
          "Bay of Pigs",
          "Quarantine",
          "Hotline"
        ]
      },
      {
        "num": 10,
        "title": "KT 5.2: American Involvement in the Vietnam War (1955–75)",
        "enquiryQuestion": "Why was the world’s strongest superpower unable to defeat communist forces in Vietnam?",
        "disciplinaryFocus": "Cambridge IGCSE 0470: Paper 1 Structured (4m/6m/10m) • Paper 2 Source Analysis • Paper 4 Depth Study Essay",
        "sources": "President Eisenhower’s \"Domino\" Press Conference (7 April 1954); Ho Chi Minh Trail Supply Bicycles; Walter Cronkite Broadcast on Tet (February 1968); Martin Luther King Jr. Opposing the War (April 1967)",
        "keyFigure": "Historical Actors",
        "figureRole": "Key Individual",
        "thematicStrand": "Key Topic KT5: Topic 5: How effectively did the United States contain the spread of communism?",
        "stages": [
          "The Domino Theory & Escalation",
          "Guerrilla Warfare vs US Technology",
          "The Tet Offensive & My Lai Shock",
          "Growing Opposition in the USA",
          "Withdrawal, Fall of Saigon & Reasons for Defeat"
        ],
        "vocabulary": [
          "Domino theory",
          "Guerrilla warfare",
          "Ho Chi Minh Trail",
          "Agent Orange",
          "Tet Offensive",
          "Draft",
          "Vietnamisation"
        ]
      },
      {
        "num": 11,
        "title": "KT 6.1: Hungary (1956), Berlin Wall (1961) & Czechoslovakia (1968)",
        "enquiryQuestion": "How did the USSR crush challenges to its control in Hungary, Berlin, and Czechoslovakia?",
        "disciplinaryFocus": "Cambridge IGCSE 0470: Paper 1 Structured (4m/6m/10m) • Paper 2 Source Analysis • Paper 4 Depth Study Essay",
        "sources": "Hungarian Flag With Communist Crest Cut Out (1956); Imre Nagy’s Final Radio Appeal (4 November 1956); Armed East German Kampfgruppen Militia at the Brandenburg Gate (August 1961); Prague Street Protest Against Soviet Tanks (August 1968)",
        "keyFigure": "Historical Actors",
        "figureRole": "Key Individual",
        "thematicStrand": "Key Topic KT6: Topic 6: How secure was the USSR’s control over Eastern Europe, 1948–c.1989?",
        "stages": [
          "Opposition in Hungary & Imre Nagy",
          "The Refugee Crisis & Construction of the Berlin Wall",
          "Alexander Dubček & the Prague Spring",
          "Warsaw Pact Invasion & Brezhnev Doctrine",
          "Comparing Hungary (1956) & Czechoslovakia (1968)"
        ],
        "vocabulary": [
          "Imre Nagy",
          "Refugee crisis",
          "Berlin Wall",
          "Alexander Dubček",
          "Prague Spring",
          "Warsaw Pact invasion",
          "Brezhnev Doctrine"
        ]
      },
      {
        "num": 12,
        "title": "KT 6.2: Solidarity in Poland & Collapse of Soviet Control (1980–1989)",
        "enquiryQuestion": "How far was Gorbachev personally responsible for the collapse of Soviet control in Eastern Europe?",
        "disciplinaryFocus": "Cambridge IGCSE 0470: Paper 1 Structured (4m/6m/10m) • Paper 2 Source Analysis • Paper 4 Depth Study Essay",
        "sources": "Gdańsk Shipyard Workers’ 21 Demands (August 1980); Gennady Gerasimov Explaining the \"Sinatra Doctrine\" (October 1989); Schabowski’s Handwritten Note (9 November 1989); East German Border Opening at Bornholmer Street (November 1989)",
        "keyFigure": "Historical Actors",
        "figureRole": "Key Individual",
        "thematicStrand": "Key Topic KT6: Topic 6: How secure was the USSR’s control over Eastern Europe, 1948–c.1989?",
        "stages": [
          "Solidarity in Poland & Lech Wałęsa",
          "Gorbachev: Glasnost & Perestroika",
          "Ending the Brezhnev Doctrine & Solidarity’s Resurgence",
          "Fall of the Berlin Wall & Collapse of Soviet Control",
          "Gorbachev’s Role in the 1989 Collapse"
        ],
        "vocabulary": [
          "Solidarity",
          "Lech Walesa",
          "Martial law",
          "Perestroika",
          "Glasnost",
          "Sinatra Doctrine",
          "Velvet Revolution"
        ]
      }
    ]
  },
  "cie_germany": {
    "unitId": "cie_germany",
    "yearGroup": "IGCSE (Years 10–11)",
    "keyStage": "IGCSE",
    "title": "Germany (1918–1945)",
    "subtitle": "Cambridge IGCSE History (0470/0977 • Depth Study B)",
    "overarchingEnquiry": "How did Germany move from fragile Weimar democracy to Nazi dictatorship, persecution, and total defeat in 1945?",
    "textbookPdf": "/pdfs/cie_germany_textbook.pdf",
    "workbookPdf": "/pdfs/cie_germany_pupil_workbook.pdf",
    "enquiries": [
      {
        "num": 1,
        "title": "KT 1.1: Defeat in 1918, German Revolution & Weimar Constitution",
        "enquiryQuestion": "Why did the Weimar Republic begin its life facing such deep distrust in 1918–19?",
        "disciplinaryFocus": "Cambridge IGCSE 0470: Paper 1 Structured (4m/6m/10m) • Paper 2 Source Analysis • Paper 4 Depth Study Essay",
        "sources": "A Berlin Worker’s Wife on the 1918 Blockade; Imperial Abdication Proclamation (9 November 1918); Stab-in-the-Back Postcard (1919); Marie Juchacz’s Maiden Speech (19 February 1919)",
        "keyFigure": "Historical Actors",
        "figureRole": "Key Individual",
        "thematicStrand": "Key Topic 1: Focus 1: Was the Weimar Republic doomed from the start? (1918–1929)",
        "stages": [
          "War Exhaustion & the Naval Blockade",
          "The Kiel Mutiny & German Revolution",
          "Ebert, the Armistice & the Stab-in-the-Back Myth",
          "Drafting the Weimar Constitution",
          "Proportional Representation & Coalition Governments"
        ],
        "vocabulary": [
          "Naval blockade",
          "Kiel Mutiny",
          "Abdication",
          "Armistice",
          "Stab-in-the-back myth",
          "Reichstag",
          "Article 48"
        ]
      },
      {
        "num": 2,
        "title": "KT 1.2: Versailles, Uprisings, Ruhr Crisis & Hyperinflation (1919–1923)",
        "enquiryQuestion": "Why did 1919–1923 become a desperate struggle for the Weimar Republic’s survival?",
        "disciplinaryFocus": "Cambridge IGCSE 0470: Paper 1 Structured (4m/6m/10m) • Paper 2 Source Analysis • Paper 4 Depth Study Essay",
        "sources": "Berlin Crowds Protesting Versailles (May 1919); SPD & Trade Union General Strike Flyer (March 1920); General Hans von Seeckt on the Kapp Putsch (1920); One-Billion-Mark Reichsbank Note (5 November 1923)",
        "keyFigure": "Historical Actors",
        "figureRole": "Key Individual",
        "thematicStrand": "Key Topic 1: Focus 1: Was the Weimar Republic doomed from the start? (1918–1929)",
        "stages": [
          "Terms & Anger of the Treaty of Versailles",
          "The Spartacist Uprising & the Freikorps",
          "The Kapp Putsch & Political Assassinations",
          "Occupation of the Ruhr & Passive Resistance",
          "Hyperinflation Wipes Out Savings"
        ],
        "vocabulary": [
          "Diktat",
          "War guilt",
          "Reparations",
          "Spartacist Uprising",
          "Freikorps",
          "Kapp Putsch",
          "Passive resistance"
        ]
      },
      {
        "num": 3,
        "title": "KT 1.3: Stresemann’s Recovery, Foreign Policy & Weimar Culture (1923–1929)",
        "enquiryQuestion": "How far did Stresemann’s \"Golden Twenties\" truly solve Weimar’s deeper weaknesses?",
        "disciplinaryFocus": "Cambridge IGCSE 0470: Paper 1 Structured (4m/6m/10m) • Paper 2 Source Analysis • Paper 4 Depth Study Essay",
        "sources": "Metropolis Theatrical Film Poster (1927); A Berlin Woman on Weimar Nightlife & Work (c. 1928); Gustav Stresemann’s \"Dancing on a Volcano\" Warning (1929); A Bavarian Smallholder on Late-1920s Recovery (1928)",
        "keyFigure": "Historical Actors",
        "figureRole": "Key Individual",
        "thematicStrand": "Key Topic 1: Focus 1: Was the Weimar Republic doomed from the start? (1918–1929)",
        "stages": [
          "Stresemann, the Rentenmark & the Dawes Plan",
          "Locarno, the League & Kellogg-Briand",
          "Golden Twenties Weimar Culture",
          "Dependence on Short-Term Foreign Loans",
          "Political & Rural Fault Lines Beneath the Surface"
        ],
        "vocabulary": [
          "Rentenmark",
          "Dawes Plan",
          "Young Plan",
          "Locarno Pact",
          "League of Nations",
          "Kellogg-Briand Pact",
          "Bauhaus"
        ]
      },
      {
        "num": 4,
        "title": "KT 2.1: Early Nazi Party, Munich Putsch & Lean Years (1919–1929)",
        "enquiryQuestion": "How did a tiny Munich fringe group survive failure to build a national organisation by 1929?",
        "disciplinaryFocus": "Cambridge IGCSE 0470: Paper 1 Structured (4m/6m/10m) • Paper 2 Source Analysis • Paper 4 Depth Study Essay",
        "sources": "Anton Drexler at His Desk (1920); Front Page of Völkischer Beobachter (10 March 1920); An SPD Trade Unionist Warning About the SA (1922); A Munich Shopkeeper on the Beer Hall Putsch (November 1923)",
        "keyFigure": "Historical Actors",
        "figureRole": "Key Individual",
        "thematicStrand": "Key Topic 2: Focus 2: Why was Hitler able to dominate Germany by 1934? (1919–1934)",
        "stages": [
          "From DAP to NSDAP & the 25-Point Programme",
          "Formation of the SA (Brownshirts)",
          "The November 1923 Munich Putsch",
          "The Trial & Writing Mein Kampf",
          "Lean Years, Bamberg, the SS & Low 1928 Vote"
        ],
        "vocabulary": [
          "DAP",
          "NSDAP",
          "25-Point Programme",
          "SA",
          "Munich Putsch",
          "Mein Kampf",
          "Bamberg Conference"
        ]
      },
      {
        "num": 5,
        "title": "KT 2.2: Great Depression, Propaganda & Rise to Chancellor (1929–1933)",
        "enquiryQuestion": "Why did the Great Depression turn Hitler from a fringe leader into Chancellor by 1933?",
        "disciplinaryFocus": "Cambridge IGCSE 0470: Paper 1 Structured (4m/6m/10m) • Paper 2 Source Analysis • Paper 4 Depth Study Essay",
        "sources": "Unemployed Men Outside Berlin Labour Exchange (May 1932); A Hamburg Dockworker’s Wife on Depression Winter (1931); Nazi Poster: \"Our Last Hope: Hitler\" (1932); British Cartoon: \"The Temporary Triangle\" (Punch, Feb 1933)",
        "keyFigure": "Historical Actors",
        "figureRole": "Key Individual",
        "thematicStrand": "Key Topic 2: Focus 2: Why was Hitler able to dominate Germany by 1934? (1919–1934)",
        "stages": [
          "Wall Street Crash & Six Million Unemployed",
          "Goebbels, Nazi Propaganda & Hitler’s Oratory",
          "SA Violence & Fear of Communism",
          "Brüning, von Papen & von Schleicher",
          "Backstairs Intrigue & Hitler’s Appointment"
        ],
        "vocabulary": [
          "Wall Street Crash",
          "Joseph Goebbels",
          "Oratory",
          "Fear of communism",
          "Heinrich Brüning",
          "Franz von Papen",
          "Kurt von Schleicher"
        ]
      },
      {
        "num": 6,
        "title": "KT 2.3: Consolidation of Dictatorship (1933–1934)",
        "enquiryQuestion": "How did Hitler turn a fragile cabinet post into total dictatorship in just eighteen months?",
        "disciplinaryFocus": "Cambridge IGCSE 0470: Paper 1 Structured (4m/6m/10m) • Paper 2 Source Analysis • Paper 4 Depth Study Essay",
        "sources": "Reichstag Fire Emergency Decree (28 February 1933); Marinus van der Lubbe in Custody (September 1933); Otto Wels Defying the Enabling Act (23 March 1933); A Trade Unionist on the May 1933 Raid (May 1933)",
        "keyFigure": "Historical Actors",
        "figureRole": "Key Individual",
        "thematicStrand": "Key Topic 2: Focus 2: Why was Hitler able to dominate Germany by 1934? (1919–1934)",
        "stages": [
          "The Reichstag Fire, Emergency Decree & March Election",
          "The Enabling Act Kills Democracy",
          "Gleichschaltung: Unions, Parties & Local Parliaments",
          "Night of the Long Knives",
          "Death of Hindenburg & Oath as Führer"
        ],
        "vocabulary": [
          "Reichstag Fire",
          "Emergency decree",
          "Enabling Act",
          "Gleichschaltung",
          "Dachau",
          "Night of the Long Knives",
          "Ernst Röhm"
        ]
      },
      {
        "num": 7,
        "title": "KT 3.1: The Police State, Courts & Churches",
        "enquiryQuestion": "How did terror, biased courts, and church deals crush opposition inside Nazi Germany?",
        "disciplinaryFocus": "Cambridge IGCSE 0470: Paper 1 Structured (4m/6m/10m) • Paper 2 Source Analysis • Paper 4 Depth Study Essay",
        "sources": "A Worker on Gestapo Fear & Informers (c. 1936); Roland Freisler & the People’s Court (1943); Pope Pius XI Portrait (1924); Confessing Church \"Red Card\" (19 July 1934)",
        "keyFigure": "Historical Actors",
        "figureRole": "Key Individual",
        "thematicStrand": "Key Topic 3: Focus 3: How effectively did the Nazis control Germany, 1933–45?",
        "stages": [
          "Himmler, the SS & the Gestapo",
          "Block Wardens & Ordinary Informers",
          "Concentration Camps, People’s Court & Roland Freisler",
          "The Concordat with the Catholic Church",
          "Reich Church, Confessional Church & Niemöller"
        ],
        "vocabulary": [
          "Heinrich Himmler",
          "Gestapo",
          "Block warden",
          "Informer",
          "People’s Court",
          "Roland Freisler",
          "Concordat"
        ]
      },
      {
        "num": 8,
        "title": "KT 3.2: Propaganda, Censorship & Persecution of Jews and Minorities",
        "enquiryQuestion": "How did propaganda and escalating persecution lead from book burnings to the Holocaust?",
        "disciplinaryFocus": "Cambridge IGCSE 0470: Paper 1 Structured (4m/6m/10m) • Paper 2 Source Analysis • Paper 4 Depth Study Essay",
        "sources": "Volksempfänger VE 301 State Radio (c. 1938); Nuremberg Laws Racial Chart (September 1935); Victor Klemperer’s Diary on Everyday Isolation (1938); Kindertransport Arrival at Harwich (December 1938)",
        "keyFigure": "Historical Actors",
        "figureRole": "Key Individual",
        "thematicStrand": "Key Topic 3: Focus 3: How effectively did the Nazis control Germany, 1933–45?",
        "stages": [
          "Goebbels, Rallies, Radio, Press & Book Burnings",
          "The 1933 Boycott & 1935 Nuremberg Laws",
          "Kristallnacht (Night of Broken Glass)",
          "Persecution of Roma, Disabled People & Homosexuals",
          "The Holocaust (Final Solution)"
        ],
        "vocabulary": [
          "Ministry of Enlightenment and Propaganda",
          "Book burnings",
          "Antisemitism",
          "Nuremberg Laws",
          "Kristallnacht",
          "T4 programme",
          "Wannsee Conference"
        ]
      },
      {
        "num": 9,
        "title": "KT 3.3: Opposition, Non-Conformity & Resistance (1933–1945)",
        "enquiryQuestion": "Why did opposition inside Nazi Germany range from quiet non-conformity to failed assassination?",
        "disciplinaryFocus": "Cambridge IGCSE 0470: Paper 1 Structured (4m/6m/10m) • Paper 2 Source Analysis • Paper 4 Depth Study Essay",
        "sources": "Louis Armstrong Jazz Photograph (c. 1938); Bishop Galen’s Sermon Against T4 Killings (August 1941); Bonhoeffer Memorial Sculpture, Hamburg; The Sixth White Rose Leaflet (February 1943)",
        "keyFigure": "Historical Actors",
        "figureRole": "Key Individual",
        "thematicStrand": "Key Topic 3: Focus 3: How effectively did the Nazis control Germany, 1933–45?",
        "stages": [
          "Edelweiss Pirates & Swing Youth",
          "Bishop Galen & Dietrich Bonhoeffer",
          "Sophie Scholl & the White Rose",
          "The Kreisau Circle & Military Doubts",
          "Claus von Stauffenberg & the July 1944 Bomb Plot"
        ],
        "vocabulary": [
          "Edelweiss Pirates",
          "Swing Youth",
          "Passive non-conformity",
          "Bishop Galen",
          "Dietrich Bonhoeffer",
          "White Rose",
          "Kreisau Circle"
        ]
      },
      {
        "num": 10,
        "title": "KT 4.1: Youth, Hitler Youth & Nazi Education",
        "enquiryQuestion": "How did the Nazis use schools and youth groups to shape a loyal next generation?",
        "disciplinaryFocus": "Cambridge IGCSE 0470: Paper 1 Structured (4m/6m/10m) • Paper 2 Source Analysis • Paper 4 Depth Study Essay",
        "sources": "Baldur von Schirach Inspecting Youth Rally (1937); A Former Hitler Youth Member Recalling Camps (Post-War); A Mother’s Frustration Over Sunday Parades (1938); Nazi Pedagogical Wallchart on Family & Race (c. 1935)",
        "keyFigure": "Historical Actors",
        "figureRole": "Key Individual",
        "thematicStrand": "Key Topic 4: Focus 4: What was it like to live in Nazi Germany? (1933–1945)",
        "stages": [
          "Hitler Youth (HJ) & League of German Maidens (BDM)",
          "1939 Compulsion & Growing Tensions",
          "Curriculum Control: Eugenics, History & Maths",
          "The Teachers’ League & Adolf Hitler Schools",
          "Enthusiasm vs. Resentment Among Youth"
        ],
        "vocabulary": [
          "Hitler Youth (HJ)",
          "League of German Maidens (BDM)",
          "Indoctrination",
          "1939 compulsion",
          "Eugenics",
          "Teachers’ League",
          "Adolf Hitler Schools"
        ]
      },
      {
        "num": 11,
        "title": "KT 4.2: Women, Workers & Living Standards (1933–1939)",
        "enquiryQuestion": "Did ordinary German women and workers genuinely benefit under Nazi rule before 1939?",
        "disciplinaryFocus": "Cambridge IGCSE 0470: Paper 1 Structured (4m/6m/10m) • Paper 2 Source Analysis • Paper 4 Depth Study Essay",
        "sources": "NSV Welfare Poster: \"Mother and Child\" (1934); NS-Frauenschaft Meeting in Sigmaringen (c. 1935); Hermann Göring at Nuremberg (September 1937); KdF-Wagen (Volkswagen) Prototype Display (1938)",
        "keyFigure": "Historical Actors",
        "figureRole": "Key Individual",
        "thematicStrand": "Key Topic 4: Focus 4: What was it like to live in Nazi Germany? (1933–1945)",
        "stages": [
          "Women: Kinder, Küche, Kirche & Marriage Loans",
          "Reducing Unemployment: RAD, Autobahns & Rearmament",
          "Invisible Unemployment Behind the Figures",
          "DAF, Strength Through Joy (KdF) & Beauty of Labour",
          "Wages vs. Prices & Everyday Living Standards"
        ],
        "vocabulary": [
          "Kinder, Küche, Kirche",
          "Mother’s Cross",
          "RAD",
          "Autobahns",
          "Rearmament",
          "Invisible unemployment",
          "German Labour Front (DAF)"
        ]
      },
      {
        "num": 12,
        "title": "KT 4.3: Impact of the Second World War (1939–1945)",
        "enquiryQuestion": "How did Total War, bombing, and defeat shatter daily life on the German home front?",
        "disciplinaryFocus": "Cambridge IGCSE 0470: Paper 1 Structured (4m/6m/10m) • Paper 2 Source Analysis • Paper 4 Depth Study Essay",
        "sources": "Joseph Goebbels’s Sportpalast Speech (18 February 1943); German Passport Stamped \"J\" (April 1939); A Polish Forced Labourer’s Testimony (1944); A Berlin Mother on Bombing & Basements (1944)",
        "keyFigure": "Historical Actors",
        "figureRole": "Key Individual",
        "thematicStrand": "Key Topic 4: Focus 4: What was it like to live in Nazi Germany? (1933–1945)",
        "stages": [
          "Rationing, Black Market, Evacuations & Morale",
          "Albert Speer & Total War Mobilisation",
          "Women in War Factories & Forced Foreign Labour",
          "Allied Area Bombing: Hamburg & Dresden",
          "Final Defeat & Collapse in May 1945"
        ],
        "vocabulary": [
          "Rationing",
          "Black market",
          "Evacuations",
          "Albert Speer",
          "Total War",
          "Forced foreign labour",
          "Area bombing"
        ]
      }
    ]
  },
  "cie_russia": {
    "unitId": "cie_russia",
    "yearGroup": "IGCSE (Years 10–11)",
    "keyStage": "IGCSE",
    "title": "Russia (1905–1941)",
    "subtitle": "Cambridge IGCSE History (0470/0977 • Depth Study C)",
    "overarchingEnquiry": "How did Russia transform from Tsarist autocracy through 1917 revolution and civil war into Stalin’s totalitarian superpower by 1941?",
    "textbookPdf": "/pdfs/cie_russia_textbook.pdf",
    "workbookPdf": "/pdfs/cie_russia_pupil_workbook.pdf",
    "enquiries": [
      {
        "num": 1,
        "title": "KT 1.1: Tsarist Autocracy, Society & Opposition (1905)",
        "enquiryQuestion": "Why was Tsarist Russia so difficult to govern and so deeply divided in 1905?",
        "disciplinaryFocus": "Cambridge IGCSE 0470: Paper 1 Structured (4m/6m/10m) • Paper 2 Source Analysis • Paper 4 Depth Study Essay",
        "sources": "Imperial State Duma Admission Pass (1906); Peasant Petitions on Land and Redemption Taxes (1905); St Petersburg Metalworker’s Account of Shift Life (1904); Jewish Pale of Settlement Complaint Against Russification (1904)",
        "keyFigure": "Historical Actors",
        "figureRole": "Key Individual",
        "thematicStrand": "Key Topic 1: Focus 1: Why did the Tsarist regime collapse in 1917? (1905–1917)",
        "stages": [
          "Nicholas II & Tsarist Autocracy",
          "Peasants & the Countryside",
          "Industrial Workers & City Hardship",
          "Middle Classes & Ethnic Minorities",
          "Liberals, SRs, Mensheviks & Bolsheviks"
        ],
        "vocabulary": [
          "Autocracy",
          "Okhrana",
          "Mir",
          "Russification",
          "Pogrom",
          "Social Revolutionaries",
          "Bolsheviks"
        ]
      },
      {
        "num": 2,
        "title": "KT 1.2: The 1905 Revolution, October Manifesto, Dumas & Stolypin (1905–1914)",
        "enquiryQuestion": "How did Tsar Nicholas II survive the 1905 Revolution—and was Russia genuinely stronger by 1914?",
        "disciplinaryFocus": "Cambridge IGCSE 0470: Paper 1 Structured (4m/6m/10m) • Paper 2 Source Analysis • Paper 4 Depth Study Essay",
        "sources": "Father Gapon’s Workers’ Petition (22 January 1905); The October Manifesto (30 October / 17 October Old Style 1905); Article 4 of the Fundamental Laws (April 1906); Stolypin on Peasant Land Reform (1908)",
        "keyFigure": "Historical Actors",
        "figureRole": "Key Individual",
        "thematicStrand": "Key Topic 1: Focus 1: Why did the Tsarist regime collapse in 1917? (1905–1917)",
        "stages": [
          "Russo-Japanese War & Bloody Sunday",
          "The 1905 Revolution & St Petersburg Soviet",
          "The October Manifesto & Fundamental Laws",
          "The Four Dumas & Stolypin’s “Carrot and Stick”",
          "Lena Goldfields & Russia on the Eve of War"
        ],
        "vocabulary": [
          "Bloody Sunday",
          "Potemkin mutiny",
          "St Petersburg Soviet",
          "October Manifesto",
          "State Duma",
          "Fundamental Laws",
          "Stolypin’s necktie"
        ]
      },
      {
        "num": 3,
        "title": "KT 1.3: The First World War, Rasputin & the March 1917 Revolution (1914–1917)",
        "enquiryQuestion": "Why did the First World War destroy three hundred years of Romanov rule in March 1917?",
        "disciplinaryFocus": "Cambridge IGCSE 0470: Paper 1 Structured (4m/6m/10m) • Paper 2 Source Analysis • Paper 4 Depth Study Essay",
        "sources": "Petrograd Textile Worker’s Account of the Bread March (March 1917); Front-Line Soldier’s Letter on Shell Shortages (1915); “The Russian Ruling House” — Satirical Caricature (1916); Rodzianko’s Urgent Telegram to Nicholas II (March 1917)",
        "keyFigure": "Historical Actors",
        "figureRole": "Key Individual",
        "thematicStrand": "Key Topic 1: Focus 1: Why did the Tsarist regime collapse in 1917? (1905–1917)",
        "stages": [
          "Military Defeats & Economic Breakdown",
          "Nicholas at the Front, Alexandra & Rasputin",
          "International Women’s Day & City Strikes",
          "The Petrograd Garrison Mutiny",
          "The Abdication of Nicholas II"
        ],
        "vocabulary": [
          "Shell shortages",
          "Transport breakdown",
          "Inflation",
          "Tsarina Alexandra",
          "Grigori Rasputin",
          "Ministerial leapfrog",
          "International Women’s Day"
        ]
      },
      {
        "num": 4,
        "title": "KT 2.1: Dual Power, Provisional Government, Lenin’s April Theses & Crises (1917)",
        "enquiryQuestion": "Why did the Provisional Government lose support so rapidly between March and October 1917?",
        "disciplinaryFocus": "Cambridge IGCSE 0470: Paper 1 Structured (4m/6m/10m) • Paper 2 Source Analysis • Paper 4 Depth Study Essay",
        "sources": "Petrograd Soviet Order No. 1 (14 March 1917); Minister Kerensky Inspecting Front-Line Troops (July 1917); Peasant Village Resolution on Land Seizures (Summer 1917); Extracts from Lenin’s April Theses (April 1917)",
        "keyFigure": "Historical Actors",
        "figureRole": "Key Individual",
        "thematicStrand": "Key Topic 2: Focus 2: How did the Bolsheviks gain and consolidate power? (1917–1924)",
        "stages": [
          "Dual Power & Order No. 1",
          "Continuing the War & Delaying Land Reform",
          "Lenin’s Return & the April Theses",
          "The July Days Setback",
          "The Kornilov Affair & Armed Red Guards"
        ],
        "vocabulary": [
          "Dual Power",
          "Provisional Government",
          "Order No. 1",
          "Alexander Kerensky",
          "April Theses",
          "July Days",
          "Kornilov Affair"
        ]
      },
      {
        "num": 5,
        "title": "KT 2.2: November 1917 Revolution, Sovnarkom & Treaty of Brest-Litovsk (1917–1918)",
        "enquiryQuestion": "How did the Bolsheviks seize power in November 1917—and tighten their grip by March 1918?",
        "disciplinaryFocus": "Cambridge IGCSE 0470: Paper 1 Structured (4m/6m/10m) • Paper 2 Source Analysis • Paper 4 Depth Study Essay",
        "sources": "Trotsky Inspecting Revolutionary Troops (c. 1917); Decree on Land in Izvestia (10 November 1917); Ukrainian Peasant’s Reaction to Brest-Litovsk (Spring 1918); SR Protest Against Closing the Constituent Assembly (January 1918)",
        "keyFigure": "Historical Actors",
        "figureRole": "Key Individual",
        "thematicStrand": "Key Topic 2: Focus 2: How did the Bolsheviks gain and consolidate power? (1917–1924)",
        "stages": [
          "Trotsky, the MRC & Seizing Petrograd",
          "Sovnarkom, Early Decrees & the Cheka",
          "Closing the Constituent Assembly",
          "The Treaty of Brest-Litovsk",
          "Opposition & the Capital Moves to Moscow"
        ],
        "vocabulary": [
          "Military Revolutionary Committee",
          "Cruiser Aurora",
          "Sovnarkom",
          "Decree on Land",
          "Decree on Peace",
          "Cheka",
          "Constituent Assembly"
        ]
      },
      {
        "num": 6,
        "title": "KT 2.3: Russian Civil War, War Communism, Kronstadt & NEP (1918–1924)",
        "enquiryQuestion": "How did the Reds win the Civil War and replace War Communism with the NEP?",
        "disciplinaryFocus": "Cambridge IGCSE 0470: Paper 1 Structured (4m/6m/10m) • Paper 2 Source Analysis • Paper 4 Depth Study Essay",
        "sources": "“Have You Volunteered?” — Red Army Poster (1920); Antisemitic White Army Poster (1919); 1921 Volga Famine Testimony (Nansen Relief Era); Kronstadt Sailors’ Demands (March 1921)",
        "keyFigure": "Historical Actors",
        "figureRole": "Key Individual",
        "thematicStrand": "Key Topic 2: Focus 2: How did the Bolsheviks gain and consolidate power? (1917–1924)",
        "stages": [
          "Reds, Whites, Greens & Foreign Intervention",
          "Trotsky’s Red Army & the Red Terror",
          "War Communism, Grain Requisitioning & Famine",
          "The Kronstadt Mutiny",
          "The New Economic Policy & Birth of the USSR"
        ],
        "vocabulary": [
          "Whites and Greens",
          "Foreign intervention",
          "Red Terror",
          "War Communism",
          "Grain requisitioning",
          "Kronstadt mutiny",
          "New Economic Policy"
        ]
      },
      {
        "num": 7,
        "title": "KT 3.1: Lenin’s Death & Stalin’s Triumph Over Trotsky and Rivals (1924–1929)",
        "enquiryQuestion": "How did Joseph Stalin outmanoeuvre Leon Trotsky and every rival to rule the USSR by 1929?",
        "disciplinaryFocus": "Cambridge IGCSE 0470: Paper 1 Structured (4m/6m/10m) • Paper 2 Source Analysis • Paper 4 Depth Study Essay",
        "sources": "Stalin and Lenin at Gorki (September 1922); Extract from Lenin’s Testament (December 1922–January 1923); Young Communist Factory Worker on “Socialism in One Country” (1925); Nikolai Bukharin’s Warning Against Rapid Force (1928)",
        "keyFigure": "Historical Actors",
        "figureRole": "Key Individual",
        "thematicStrand": "Key Topic 3: Focus 3: How did Stalin gain and hold on to power? (1924–1941)",
        "stages": [
          "Lenin’s Testament & the Funeral Trick",
          "Stalin’s Power as General Secretary",
          "Socialism in One Country vs Permanent Revolution",
          "Defeating Trotsky, Zinoviev & Kamenev",
          "Removing Bukharin & Total Politburo Control"
        ],
        "vocabulary": [
          "Lenin’s Testament",
          "General Secretary",
          "Lenin Enrolment",
          "Socialism in One Country",
          "Permanent Revolution",
          "Politburo",
          "United Opposition"
        ]
      },
      {
        "num": 8,
        "title": "KT 3.2: The Great Purges, Show Trials, NKVD & Gulag Terror (1934–1939)",
        "enquiryQuestion": "Why did Stalin launch the Great Purges, NKVD terror, and the Siberian Gulags?",
        "disciplinaryFocus": "Cambridge IGCSE 0470: Paper 1 Structured (4m/6m/10m) • Paper 2 Source Analysis • Paper 4 Depth Study Essay",
        "sources": "Bukharin’s Final Plea at the 1938 Show Trial; Stalin & Nikolai Yezhov at the Volga Dam (April 1937); Family Waiting Outside a Leningrad Prison Gate (1937); NKVD Secret Order No. 00447 Arrest Quotas (July 1937)",
        "keyFigure": "Historical Actors",
        "figureRole": "Key Individual",
        "thematicStrand": "Key Topic 3: Focus 3: How did Stalin gain and hold on to power? (1924–1941)",
        "stages": [
          "Kirov’s Assassination & the Great Terror Begins",
          "Moscow Show Trials & Old Bolsheviks",
          "Purge of the Red Army",
          "Yezhov, NKVD Arrests & Everyday Suspicion",
          "Forced Labour Inside the Gulag System"
        ],
        "vocabulary": [
          "Sergei Kirov",
          "Great Purges",
          "Moscow Show Trials",
          "Old Bolsheviks",
          "Marshal Tukhachevsky",
          "NKVD",
          "Nikolai Yezhov"
        ]
      },
      {
        "num": 9,
        "title": "KT 3.3: Propaganda, Censorship, Cult of Personality & 1936 Constitution (1929–1941)",
        "enquiryQuestion": "How did Stalin use propaganda, youth groups, and the 1936 Constitution for control?",
        "disciplinaryFocus": "Cambridge IGCSE 0470: Paper 1 Structured (4m/6m/10m) • Paper 2 Source Analysis • Paper 4 Depth Study Essay",
        "sources": "Stalin and His Daughter Svetlana (1935); “Down with Illiteracy!” Soviet Literacy Poster (1927); Young Pioneer Camp Account at Artek (1931); Anti-Religious Poster by Dmitry Moor (1920s)",
        "keyFigure": "Historical Actors",
        "figureRole": "Key Individual",
        "thematicStrand": "Key Topic 3: Focus 3: How did Stalin gain and hold on to power? (1924–1941)",
        "stages": [
          "The Cult of Personality & Rewriting History",
          "Socialist Realism & Censorship",
          "Schools, Young Pioneers & Komsomol",
          "Attacking Religion & the Russian Orthodox Church",
          "The 1936 Soviet Constitution: Myth vs Reality"
        ],
        "vocabulary": [
          "Cult of personality",
          "Rewriting history",
          "Socialist Realism",
          "Glavlit",
          "Young Pioneers",
          "Komsomol",
          "League of the Militant Godless"
        ]
      },
      {
        "num": 10,
        "title": "KT 4.1: Collectivisation, Dekulakisation & Soviet Famine / Holodomor (1928–1934)",
        "enquiryQuestion": "Why did Stalin force collectivisation on the countryside—and what was its catastrophic human cost?",
        "disciplinaryFocus": "Cambridge IGCSE 0470: Paper 1 Structured (4m/6m/10m) • Paper 2 Source Analysis • Paper 4 Depth Study Essay",
        "sources": "“No Place for Priests and Kulaks!” Collectivisation Poster (1930s); Stalin’s “Dizzy with Success” Article (March 1930); Ukrainian Survivor’s Account of Grain Seizures (1932–33); British Journalist Gareth Jones on the Soviet Famine (1933)",
        "keyFigure": "Historical Actors",
        "figureRole": "Key Individual",
        "thematicStrand": "Key Topic 4: Focus 4: What was the impact of Stalin’s economic policies? (1928–1941)",
        "stages": [
          "Why Stalin Forced Collectivisation",
          "Dekulakisation & Terror in the Villages",
          "Kolkhoz Collective Farms & Peasant Resistance",
          "The Holodomor & Catastrophic Soviet Famine",
          "Collectivisation’s Economic & Human Legacy"
        ],
        "vocabulary": [
          "Grain crisis",
          "Collectivisation",
          "Kolkhoz",
          "Dekulakisation",
          "Motor Tractor Stations",
          "Holodomor",
          "Law of Spikelets"
        ]
      },
      {
        "num": 11,
        "title": "KT 4.2: The Five-Year Plans, Heavy Industry & Magnitogorsk (1928–1941)",
        "enquiryQuestion": "How successful were Stalin’s Five-Year Plans in turning the USSR into an industrial giant?",
        "disciplinaryFocus": "Cambridge IGCSE 0470: Paper 1 Structured (4m/6m/10m) • Paper 2 Source Analysis • Paper 4 Depth Study Essay",
        "sources": "Stalin’s “We Are 50–100 Years Behind” Speech (February 1931); American Engineer John Scott at Magnitogorsk (1930s); Alexei Stakhanov Explaining His Mining Method (1935); Official Five-Year Plan Output Figures (1928 vs 1940)",
        "keyFigure": "Historical Actors",
        "figureRole": "Key Individual",
        "thematicStrand": "Key Topic 4: Focus 4: What was the impact of Stalin’s economic policies? (1928–1941)",
        "stages": [
          "Gosplan & the Three Five-Year Plans",
          "Showpiece Projects: Magnitogorsk & Dnieproges",
          "Belomor Canal & the Stakhanovite Drive",
          "Achievements in Output & Defence",
          "Waste, Shoddy Goods & Human Cost"
        ],
        "vocabulary": [
          "Gosplan",
          "Heavy industry",
          "Five-Year Plans",
          "Magnitogorsk",
          "Dnieproges dam",
          "Belomor Canal",
          "Alexei Stakhanov"
        ]
      },
      {
        "num": 12,
        "title": "KT 4.3: Daily Life Under Stalin: Workers, Peasants, Women & Minorities (1928–1941)",
        "enquiryQuestion": "Did Stalin’s rule improve or worsen everyday life for workers, peasants, women, and ethnic minorities?",
        "disciplinaryFocus": "Cambridge IGCSE 0470: Paper 1 Structured (4m/6m/10m) • Paper 2 Source Analysis • Paper 4 Depth Study Essay",
        "sources": "The Serp i Molot Workers’ Club in Moscow (1930s); Female Factory Workers’ Dormitory, Ural Plant (1935); Soviet Mother’s Reflection on the 1936 Abortion Ban; Hujum Unveiling Ceremony, Uzbekistan (March 1927)",
        "keyFigure": "Historical Actors",
        "figureRole": "Key Individual",
        "thematicStrand": "Key Topic 4: Focus 4: What was the impact of Stalin’s economic policies? (1928–1941)",
        "stages": [
          "Workers’ Housing, Rationing & Moscow Metro Pride",
          "Internal Passports & Harsh Labour Discipline",
          "Women: Factory Work & the “Great Retreat”",
          "Russification & Ethnic Minority Deportations",
          "From Tsar Nicholas II to Joseph Stalin"
        ],
        "vocabulary": [
          "Kommunalka",
          "Rationing",
          "Moscow Metro",
          "Internal passports",
          "Great Retreat",
          "Double shift",
          "Russification"
        ]
      }
    ]
  },
  "cie_usa": {
    "unitId": "cie_usa",
    "yearGroup": "IGCSE (Years 10–11)",
    "keyStage": "IGCSE",
    "title": "The USA (1919–1941)",
    "subtitle": "Cambridge IGCSE History (0470/0977 • Depth Study D)",
    "overarchingEnquiry": "How did the United States swing from Roaring Twenties boom and intolerance through the Wall Street Crash and Great Depression to Roosevelt’s New Deal by 1941?",
    "textbookPdf": "/pdfs/cie_usa_textbook.pdf",
    "workbookPdf": "/pdfs/cie_usa_pupil_workbook.pdf",
    "enquiries": [
      {
        "num": 1,
        "title": "KT 1.1: Causes of the 1920s Economic Boom & Republican Policies",
        "enquiryQuestion": "Why did the American economy boom so rapidly during the 1920s?",
        "disciplinaryFocus": "Cambridge IGCSE 0470: Paper 1 Structured (4m/6m/10m) • Paper 2 Source Analysis • Paper 4 Depth Study Essay",
        "sources": "Sears, Roebuck Advertising Appeal (1922); President Coolidge’s Speech to Newspaper Editors (1925); Fordney-McCumber Tariff Act Rationale (1922); Rural Wife Receiving the Sears, Roebuck Catalogue (1923)",
        "keyFigure": "Historical Actors",
        "figureRole": "Key Individual",
        "thematicStrand": "Key Topic 1: Focus 1: How far did the US economy boom in the 1920s? (1919–1929)",
        "stages": [
          "War Boost & Rich Raw Materials",
          "Republican Laissez-Faire & Tariffs",
          "Rugged Individualism & Big Business Confidence",
          "Mass Advertising & Mail-Order Catalogues",
          "Hire Purchase Credit & Consumer Spending"
        ],
        "vocabulary": [
          "Laissez-faire",
          "Fordney-McCumber tariff",
          "Rugged individualism",
          "Mass advertising",
          "Mail-order catalogues",
          "Hire purchase credit",
          "Consumer spending"
        ]
      },
      {
        "num": 2,
        "title": "KT 1.2: Henry Ford, Assembly Line & Mass Production",
        "enquiryQuestion": "How did Henry Ford’s moving assembly line transform American industry and society?",
        "disciplinaryFocus": "Cambridge IGCSE 0470: Paper 1 Structured (4m/6m/10m) • Paper 2 Source Analysis • Paper 4 Depth Study Essay",
        "sources": "Henry Ford’s Justification for the Model T (1922); Model T Advertising Campaign (1920); Motor Industry Share of US Raw Materials (1928); Suburban Mother on Owning a Family Model T (1926)",
        "keyFigure": "Historical Actors",
        "figureRole": "Key Individual",
        "thematicStrand": "Key Topic 1: Focus 1: How far did the US economy boom in the 1920s? (1919–1929)",
        "stages": [
          "Henry Ford & the Model T Car",
          "The Moving Assembly Line",
          "Spin-Off Boom in Steel, Rubber, Glass & Oil",
          "Road Building & Growing Suburbs",
          "Five-Dollar Day vs Strict Anti-Union Control"
        ],
        "vocabulary": [
          "Model T car",
          "Standardisation",
          "Moving assembly line",
          "Spin-off boom",
          "Road building",
          "Suburbs",
          "Five-dollar day"
        ]
      },
      {
        "num": 3,
        "title": "KT 1.3: Farmers, Old Industries & Uneven Prosperity",
        "enquiryQuestion": "Who missed out on the 1920s American boom—and why did poverty deepen?",
        "disciplinaryFocus": "Cambridge IGCSE 0470: Paper 1 Structured (4m/6m/10m) • Paper 2 Source Analysis • Paper 4 Depth Study Essay",
        "sources": "Iowa Wheat Farmer’s Letter on Falling Prices (1925); Appalachian Coal Miner’s Account (1925); Rural Farm Woman’s Laundry Chore (Archival Photo); US Income Distribution Summary (1929)",
        "keyFigure": "Historical Actors",
        "figureRole": "Key Individual",
        "thematicStrand": "Key Topic 1: Focus 1: How far did the US economy boom in the 1920s? (1919–1929)",
        "stages": [
          "Overproduction & Falling Crop Prices",
          "Farm Bankruptcies & Rural Exodus",
          "Decline of Coal, Textiles & Railways",
          "Unequal Wealth & Excluded Workers",
          "Native Americans & Forgotten Communities"
        ],
        "vocabulary": [
          "Overproduction",
          "Falling crop prices",
          "European competition",
          "Farm bankruptcies",
          "Traditional coal and textiles",
          "Unequal wealth",
          "Sharecroppers"
        ]
      },
      {
        "num": 4,
        "title": "KT 2.1: Roaring Twenties, Popular Culture & Changing Roles of Women",
        "enquiryQuestion": "How far did popular culture and women’s lives change in the 1920s?",
        "disciplinaryFocus": "Cambridge IGCSE 0470: Paper 1 Structured (4m/6m/10m) • Paper 2 Source Analysis • Paper 4 Depth Study Essay",
        "sources": "April 1924 Radio Broadcast Listing (Indiana); Silent Movie Theatre Marquee (1920s); Charleston Dancers Outside the US Capitol (1920s); Young Chicago Typist on Flapper Freedom (1925)",
        "keyFigure": "Historical Actors",
        "figureRole": "Key Individual",
        "thematicStrand": "Key Topic 2: Focus 2: How far did US society change in the 1920s? (1919–1929)",
        "stages": [
          "The Jazz Age & Radio Revolution",
          "Hollywood Cinema, Talkies & Sport Heroes",
          "Women’s Vote, Jobs & Modern Appliances",
          "Flappers & Defying Old Rules",
          "Limits of Change: Rural Views & Lower Pay"
        ],
        "vocabulary": [
          "Jazz Age",
          "Radio",
          "Talkies",
          "Babe Ruth",
          "Nineteenth Amendment",
          "Flappers",
          "Modern household appliances"
        ]
      },
      {
        "num": 5,
        "title": "KT 2.2: Prohibition, Speakeasies & Organised Crime",
        "enquiryQuestion": "Why did Prohibition fail so badly—and how did it fuel organised crime?",
        "disciplinaryFocus": "Cambridge IGCSE 0470: Paper 1 Structured (4m/6m/10m) • Paper 2 Source Analysis • Paper 4 Depth Study Essay",
        "sources": "Seized Moonshine Still (1921); Chicago Resident’s Letter on Bribery and Speakeasies (1927); Chicago Police Raid on the Krazy Kat Speakeasy (1921); Al Capone Police Mugshot & Record (1930)",
        "keyFigure": "Historical Actors",
        "figureRole": "Key Individual",
        "thematicStrand": "Key Topic 2: Focus 2: How far did US society change in the 1920s? (1919–1929)",
        "stages": [
          "Eighteenth Amendment & Volstead Act",
          "Bootleggers, Speakeasies & Moonshine",
          "Corrupt Police & Failure of Agents",
          "Al Capone & Gang Warfare",
          "Capone Jailed & 1933 Repeal"
        ],
        "vocabulary": [
          "Eighteenth Amendment",
          "Volstead Act",
          "Temperance groups",
          "Bootleggers",
          "Speakeasies",
          "Moonshine",
          "Al Capone"
        ]
      },
      {
        "num": 6,
        "title": "KT 2.3: Intolerance, Ku Klux Klan, Red Scare & Immigration Quotas",
        "enquiryQuestion": "Why did racism, fear, and intolerance surge across 1920s America?",
        "disciplinaryFocus": "Cambridge IGCSE 0470: Paper 1 Structured (4m/6m/10m) • Paper 2 Source Analysis • Paper 4 Depth Study Essay",
        "sources": "Bartolomeo Vanzetti & Nicola Sacco (1923); Vanzetti’s Last Statement Before Execution (1927); Protest Against the 1924 Immigration Quota; Black Migrant’s Letter From Chicago (1922)",
        "keyFigure": "Historical Actors",
        "figureRole": "Key Individual",
        "thematicStrand": "Key Topic 2: Focus 2: How far did US society change in the 1920s? (1919–1929)",
        "stages": [
          "Red Scare, Palmer Raids & Sacco and Vanzetti",
          "Closing the Doors: 1921–24 Immigration Quotas",
          "Ku Klux Klan Revival",
          "Jim Crow, Lynching & the Great Migration North",
          "The Monkey Trial (Scopes 1925)"
        ],
        "vocabulary": [
          "Red Scare",
          "Palmer Raids",
          "Sacco and Vanzetti",
          "Immigration quotas",
          "Ku Klux Klan",
          "Jim Crow segregation",
          "Lynching"
        ]
      },
      {
        "num": 7,
        "title": "KT 3.1: Causes & Events of the Wall Street Crash (October 1929)",
        "enquiryQuestion": "Why did the booming Wall Street stock market crash so suddenly in October 1929?",
        "disciplinaryFocus": "Cambridge IGCSE 0470: Paper 1 Structured (4m/6m/10m) • Paper 2 Source Analysis • Paper 4 Depth Study Essay",
        "sources": "Economist Warning Against Overproduction (Spring 1929); New York Secretary’s Diary on Margin Buying (1929); Commerce Secretary & President Herbert Hoover (Archival Portrait); Trading Floor Clerk on Black Tuesday (29 October 1929)",
        "keyFigure": "Historical Actors",
        "figureRole": "Key Individual",
        "thematicStrand": "Key Topic 3: Focus 3: What were the causes and consequences of the Wall Street Crash? (1929–1933)",
        "stages": [
          "Overproduction & Falling Farm Incomes",
          "Speculation Fever & Buying on the Margin",
          "Uneven Trade & Global Warning Signs",
          "Black Thursday & Black Tuesday",
          "Instant Collapse of Fortunes"
        ],
        "vocabulary": [
          "Overproduction",
          "Speculation fever",
          "Buying on the margin",
          "Inflated share prices",
          "Black Thursday",
          "Black Tuesday",
          "Panic selling"
        ]
      },
      {
        "num": 8,
        "title": "KT 3.2: Human Impact of the Great Depression & Dust Bowl",
        "enquiryQuestion": "How severely did the Great Depression and Dust Bowl devastate ordinary Americans?",
        "disciplinaryFocus": "Cambridge IGCSE 0470: Paper 1 Structured (4m/6m/10m) • Paper 2 Source Analysis • Paper 4 Depth Study Essay",
        "sources": "Relief Bureau Survey of Unemployment (Early 1933); Mother in a Chicago Breadline (1932); Black Sharecropper in Mississippi (1933); 1935 Archival Photograph of Dust Bowl Refugees",
        "keyFigure": "Historical Actors",
        "figureRole": "Key Individual",
        "thematicStrand": "Key Topic 3: Focus 3: What were the causes and consequences of the Wall Street Crash? (1929–1933)",
        "stages": [
          "Bank Collapses & Wiped-Out Savings",
          "Breadlines, Hoovervilles & Rising Poverty",
          "Hardship for Black Workers & Women",
          "Dust Bowl Drought on the Great Plains",
          "Okie Migration to California"
        ],
        "vocabulary": [
          "Bank collapses",
          "12 million unemployed",
          "Breadlines",
          "Hoovervilles",
          "Hobos",
          "Dust Bowl drought",
          "Great Plains"
        ]
      },
      {
        "num": 9,
        "title": "KT 3.3: President Hoover’s Response, Bonus Army & 1932 Election",
        "enquiryQuestion": "Why did President Hoover’s response fail to stop the Depression or save him in 1932?",
        "disciplinaryFocus": "Cambridge IGCSE 0470: Paper 1 Structured (4m/6m/10m) • Paper 2 Source Analysis • Paper 4 Depth Study Essay",
        "sources": "Hoover’s Defence of Rugged Individualism (1931); Economists’ Open Letter on Smoot-Hawley (May 1930); Crowds Outside the American Union Bank (1930); First World War Veteran at Anacostia Camp (July 1932)",
        "keyFigure": "Historical Actors",
        "figureRole": "Key Individual",
        "thematicStrand": "Key Topic 3: Focus 3: What were the causes and consequences of the Wall Street Crash? (1929–1933)",
        "stages": [
          "Rugged Individualism & Voluntary Relief",
          "Smoot-Hawley Tariff Backlash",
          "RFC Loans & the Hoover Dam",
          "Bonus Army March & MacArthur Crackdown",
          "FDR’s Landslide Election Victory"
        ],
        "vocabulary": [
          "Voluntary relief",
          "Too-little-too-late",
          "Reconstruction Finance Corporation",
          "Hoover Dam",
          "Smoot-Hawley tariff",
          "Bonus Army march",
          "MacArthur crackdown"
        ]
      },
      {
        "num": 10,
        "title": "KT 4.1: Franklin D. Roosevelt, Hundred Days & First New Deal",
        "enquiryQuestion": "How did Roosevelt’s Hundred Days and First New Deal restore hope in 1933?",
        "disciplinaryFocus": "Cambridge IGCSE 0470: Paper 1 Structured (4m/6m/10m) • Paper 2 Source Analysis • Paper 4 Depth Study Essay",
        "sources": "Roosevelt’s First Fireside Chat (12 March 1933); CCC Recruit Writing Home to Ohio (1934); Sharecropper Family on the AAA (1934); NRA Blue Eagle Emblem (1933)",
        "keyFigure": "Historical Actors",
        "figureRole": "Key Individual",
        "thematicStrand": "Key Topic 4: Focus 4: How successful was the New Deal? (1933–1941)",
        "stages": [
          "Fireside Chats & Emergency Banking Act",
          "CCC & AAA: Work & Farm Rescue",
          "NRA Codes & PWA Public Building",
          "The Tennessee Valley Authority (TVA)",
          "Relief, Recovery & Reform Aims"
        ],
        "vocabulary": [
          "Fireside chats",
          "Bank Holiday",
          "Emergency Banking Act",
          "CCC",
          "AAA",
          "NRA",
          "PWA"
        ]
      },
      {
        "num": 11,
        "title": "KT 4.2: Second New Deal & Opposition to Roosevelt",
        "enquiryQuestion": "Why did the Second New Deal trigger fierce opposition from business, demagogues, and the Supreme Court?",
        "disciplinaryFocus": "Cambridge IGCSE 0470: Paper 1 Structured (4m/6m/10m) • Paper 2 Source Analysis • Paper 4 Depth Study Essay",
        "sources": "Retired Widow Receiving Early Social Security (1940); Flint Sit-Down Striker on the Wagner Act (1937); American Liberty League Critique (1935); Huey Long’s “Share Our Wealth” Appeal (1935)",
        "keyFigure": "Historical Actors",
        "figureRole": "Key Individual",
        "thematicStrand": "Key Topic 4: Focus 4: How successful was the New Deal? (1933–1941)",
        "stages": [
          "WPA Jobs, Wagner Act & Social Security",
          "Trade Unions & the Flint Sit-Down Strike",
          "Opposition from Republicans & Big Business",
          "Huey Long & Father Coughlin",
          "Supreme Court & Court-Packing Plan"
        ],
        "vocabulary": [
          "WPA",
          "Wagner Act",
          "Social Security Act",
          "Huey Long",
          "Father Coughlin",
          "Schechter case",
          "Court-packing plan"
        ]
      },
      {
        "num": 12,
        "title": "KT 4.3: Overall Success & Impact on US Society (1933–1941)",
        "enquiryQuestion": "How successful was the New Deal before war production ended the Depression in 1941?",
        "disciplinaryFocus": "Cambridge IGCSE 0470: Paper 1 Structured (4m/6m/10m) • Paper 2 Source Analysis • Paper 4 Depth Study Essay",
        "sources": "US Unemployment Statistics (1929–1941); Mary McLeod Bethune on Black New Deal Gains (1936); Female Office Worker on Lower NRA Codes (1934); Navajo Council Member on the Indian New Deal (1936)",
        "keyFigure": "Historical Actors",
        "figureRole": "Key Individual",
        "thematicStrand": "Key Topic 4: Focus 4: How successful was the New Deal? (1933–1941)",
        "stages": [
          "Job Gains vs 1937 Recession & Slow Farms",
          "Women & African Americans: Mixed Impact",
          "Native Americans & Industrial Unions",
          "Lend-Lease & Wartime Factory Orders",
          "Second World War Ends the Depression"
        ],
        "vocabulary": [
          "1937 recession",
          "Slow farm recovery",
          "Indian Reorganization Act",
          "Industrial unions",
          "Lend-Lease",
          "War production",
          "Second World War"
        ]
      }
    ]
  },
  "cie_ww1": {
    "unitId": "cie_ww1",
    "yearGroup": "IGCSE (Years 10–11)",
    "keyStage": "IGCSE",
    "title": "The First World War (1914–1918)",
    "subtitle": "Cambridge IGCSE History (0470/0977 • Depth Study A)",
    "overarchingEnquiry": "How did a promised six-week war become four years of global attrition—and why did Germany finally ask for an armistice on 11 November 1918?",
    "textbookPdf": "/pdfs/cie_ww1_textbook.pdf",
    "workbookPdf": "/pdfs/cie_ww1_pupil_workbook.pdf",
    "enquiries": [
      {
        "num": 1,
        "title": "KT 1.1: Schlieffen Plan, Battle of the Marne & Race to the Sea (1914)",
        "enquiryQuestion": "Why did the German Schlieffen Plan fail to win a quick victory in 1914?",
        "disciplinaryFocus": "Cambridge IGCSE 0470: Paper 1 Structured (4m/6m/10m) • Paper 2 Source Analysis • Paper 4 Depth Study Essay",
        "sources": "Ruin of Leuven University Library (August 1914); British Volunteers Enlisting at a Racecourse (1914); Belgian Nurse’s Letter From Liège (August 1914); Helmuth von Moltke’s Message to the Kaiser (September 1914)",
        "keyFigure": "Historical Actors",
        "figureRole": "Key Individual",
        "thematicStrand": "Key Topic 1: Focus 1: Why did the war on the Western Front become stalemated? (1914–1917)",
        "stages": [
          "Schlieffen Plan Assumptions",
          "Belgian Resistance & the BEF",
          "Russian Rapid Mobilisation",
          "Battle of the Marne & Retreat to the Aisne",
          "Race to the Sea & Stalemate"
        ],
        "vocabulary": [
          "Schlieffen Plan",
          "Two-front war",
          "Belgian resistance",
          "BEF",
          "Mobilisation",
          "Battle of the Marne",
          "Race to the Sea"
        ]
      },
      {
        "num": 2,
        "title": "KT 1.2: Trench Warfare, Daily Life & New Weapons (1914–1917)",
        "enquiryQuestion": "Why did defence beat attack so consistently in Western Front trenches?",
        "disciplinaryFocus": "Cambridge IGCSE 0470: Paper 1 Structured (4m/6m/10m) • Paper 2 Source Analysis • Paper 4 Depth Study Essay",
        "sources": "Private’s Letter on Rats and Trench Foot (Winter 1915); British War Office Order on Barbed Wire & Machine Guns (1915); Nurse’s Account of Mustard Gas Victims (1917); German Soldier’s Warning on Poison Gas Winds (1915)",
        "keyFigure": "Historical Actors",
        "figureRole": "Key Individual",
        "thematicStrand": "Key Topic 1: Focus 1: Why did the war on the Western Front become stalemated? (1914–1917)",
        "stages": [
          "Trench System Design & No-Man’s-Land",
          "Mud, Rats, Lice & Trench Foot",
          "Machine Guns, Wire & Heavy Artillery",
          "Poison Gas & Flamethrowers",
          "Tanks, Aircraft & Limited Breakthroughs"
        ],
        "vocabulary": [
          "Trench system",
          "No-man’s-land",
          "Trench foot",
          "Machine gun",
          "Heavy artillery",
          "Poison gas",
          "Flamethrower"
        ]
      },
      {
        "num": 3,
        "title": "KT 1.3: Battles of Attrition: Verdun, the Somme & Passchendaele (1916–1917)",
        "enquiryQuestion": "How costly were the great battles of attrition in 1916 and 1917?",
        "disciplinaryFocus": "Cambridge IGCSE 0470: Paper 1 Structured (4m/6m/10m) • Paper 2 Source Analysis • Paper 4 Depth Study Essay",
        "sources": "French Soldier’s Account of the Sacred Way at Verdun (1916); Private’s Diary From the First Day on the Somme (1 July 1916); Field Marshal Haig’s Diary Defending the Somme (1916); British Artillerymen Hauling a Gun at Passchendaele (1917)",
        "keyFigure": "Historical Actors",
        "figureRole": "Key Individual",
        "thematicStrand": "Key Topic 1: Focus 1: Why did the war on the Western Front become stalemated? (1914–1917)",
        "stages": [
          "Verdun: Bleeding France White",
          "The Battle of the Somme: Haig & First Day",
          "Creeping Barrage, Tanks & Somme Verdict",
          "Passchendaele: Third Ypres in Flooded Mud",
          "Price of Attrition & Remembering the Dead"
        ],
        "vocabulary": [
          "Attrition",
          "Verdun",
          "Erich von Falkenhayn",
          "Sir Douglas Haig",
          "Battle of the Somme",
          "Creeping barrage",
          "Passchendaele"
        ]
      },
      {
        "num": 4,
        "title": "KT 2.1: Eastern Front, Russian Collapse & Brest-Litovsk (1914–1918)",
        "enquiryQuestion": "Why did Russia collapse out of the First World War by March 1918?",
        "disciplinaryFocus": "Cambridge IGCSE 0470: Paper 1 Structured (4m/6m/10m) • Paper 2 Source Analysis • Paper 4 Depth Study Essay",
        "sources": "Intercepted Radio Signal Warning Before Tannenberg (1914); Russian Peasant Soldier’s Letter on Rifle Shortages (1915); Woman Textile Worker’s Account From Petrograd (March 1917); Lenin’s Appeal for Immediate Peace (November 1917)",
        "keyFigure": "Historical Actors",
        "figureRole": "Key Individual",
        "thematicStrand": "Key Topic 2: Focus 2: How important were the other fronts & global war? (1914–1918)",
        "stages": [
          "War of Movement: Tannenberg & Masurian Lakes",
          "Supply Collapse & the Brusilov Offensive",
          "Declining Tsarist Morale",
          "The 1917 Russian Revolution",
          "Treaty of Brest-Litovsk & Western Consequences"
        ],
        "vocabulary": [
          "War of movement",
          "Tannenberg",
          "Masurian Lakes",
          "Brusilov Offensive",
          "Supply collapse",
          "Tsarist morale",
          "Bolsheviks"
        ]
      },
      {
        "num": 5,
        "title": "KT 2.2: Gallipoli, Middle East, Colonies & Imperial Troops (1915–1918)",
        "enquiryQuestion": "How did Gallipoli, the Middle East, and imperial troops widen the Great War?",
        "disciplinaryFocus": "Cambridge IGCSE 0470: Paper 1 Structured (4m/6m/10m) • Paper 2 Source Analysis • Paper 4 Depth Study Essay",
        "sources": "ANZAC Soldier’s Diary at Anzac Cove (May 1915); Mustafa Kemal’s Famous Order to Ottoman Troops (April 1915); T. E. Lawrence on Guerrilla Raids (1917); African Carrier Corps Porter Account (East Africa, 1917)",
        "keyFigure": "Historical Actors",
        "figureRole": "Key Individual",
        "thematicStrand": "Key Topic 2: Focus 2: How important were the other fronts & global war? (1914–1918)",
        "stages": [
          "Dardanelles Failure & Anzac Cove",
          "Ottoman Defence & Evacuation",
          "Middle East, Arab Revolt & T. E. Lawrence",
          "Fighting Across German Colonies",
          "Indian, African, Canadian, ANZAC & Caribbean Troops"
        ],
        "vocabulary": [
          "Dardanelles",
          "Gallipoli",
          "Anzac Cove",
          "Ottoman defence",
          "Arab Revolt",
          "T. E. Lawrence",
          "German colonies"
        ]
      },
      {
        "num": 6,
        "title": "KT 2.3: War at Sea: Jutland, Blockade & U-Boat Campaign (1914–1918)",
        "enquiryQuestion": "Why did British sea control matter more than winning the Battle of Jutland?",
        "disciplinaryFocus": "Cambridge IGCSE 0470: Paper 1 Structured (4m/6m/10m) • Paper 2 Source Analysis • Paper 4 Depth Study Essay",
        "sources": "Royal Navy Seaman’s Account of Jutland (June 1916); British Newspaper Headline vs Real Outcome (June 1916); Lusitania Survivor’s Testimony (May 1915); German Admiral’s Argument for U-Boats (January 1917)",
        "keyFigure": "Historical Actors",
        "figureRole": "Key Individual",
        "thematicStrand": "Key Topic 2: Focus 2: How important were the other fronts & global war? (1914–1918)",
        "stages": [
          "The British Naval Blockade",
          "Battle of Jutland: Tactical Draw vs Strategic Control",
          "German U-Boats & Sinking of the Lusitania",
          "Unrestricted Submarine Warfare",
          "The Allied Convoy System"
        ],
        "vocabulary": [
          "British naval blockade",
          "Battle of Jutland",
          "Strategic sea control",
          "German U-boats",
          "Lusitania",
          "Unrestricted warfare",
          "Allied convoy system"
        ]
      },
      {
        "num": 7,
        "title": "KT 3.1: British Home Front: DORA, Conscription & Women’s Work",
        "enquiryQuestion": "How deeply did total war reshape daily life on the British Home Front?",
        "disciplinaryFocus": "Cambridge IGCSE 0470: Paper 1 Structured (4m/6m/10m) • Paper 2 Source Analysis • Paper 4 Depth Study Essay",
        "sources": "DORA Regulations Notice (1915); London Mother’s Diary on Food Queues (January 1918); Munitionette’s Letter on Yellow TNT Skin (1917); David Lloyd George on the Shell Crisis (1915)",
        "keyFigure": "Historical Actors",
        "figureRole": "Key Individual",
        "thematicStrand": "Key Topic 3: Focus 3: How important were the home fronts? (1914–1918)",
        "stages": [
          "DORA Controls, Censorship & Zeppelin Raids",
          "Food Queues & Compulsory Rationing",
          "Recruitment, Pals Battalions & 1916 Conscription",
          "The Shell Crisis & Munitions Factories",
          "Women in Transport, Farming, Nursing & 1918 Vote"
        ],
        "vocabulary": [
          "DORA",
          "Censorship",
          "Zeppelin raids",
          "Rationing",
          "Pals battalions",
          "Conscription",
          "Shell crisis"
        ]
      },
      {
        "num": 8,
        "title": "KT 3.2: German Home Front: Blockade, Turnip Winter & Hardship",
        "enquiryQuestion": "How severely did the Allied blockade break the German Home Front?",
        "disciplinaryFocus": "Cambridge IGCSE 0470: Paper 1 Structured (4m/6m/10m) • Paper 2 Source Analysis • Paper 4 Depth Study Essay",
        "sources": "German Weekly Urban Food Rations (1918); Berlin Mother’s Diary During the Turnip Winter (January 1917); German Medical Officer’s Report on Blockade Deaths (1918); Berlin Munitions Striker’s Leaflet (January 1918)",
        "keyFigure": "Historical Actors",
        "figureRole": "Key Individual",
        "thematicStrand": "Key Topic 3: Focus 3: How important were the home fronts? (1914–1918)",
        "stages": [
          "Allied Naval Blockade & Severe Civilian Hunger",
          "The Turnip Winter & Ersatz Food",
          "Coal Shortages & Rising Civilian Deaths",
          "Wartime Strikes & Spanish Flu",
          "Crumbling Trust in Kaiser Wilhelm II"
        ],
        "vocabulary": [
          "Allied naval blockade",
          "Turnip Winter",
          "Ersatz food",
          "Coal shortages",
          "Civilian deaths",
          "Wartime strikes",
          "Spanish flu"
        ]
      },
      {
        "num": 9,
        "title": "KT 3.3: Propaganda, Censorship & Conscientious Objectors",
        "enquiryQuestion": "How did governments control public opinion and punish war dissent?",
        "disciplinaryFocus": "Cambridge IGCSE 0470: Paper 1 Structured (4m/6m/10m) • Paper 2 Source Analysis • Paper 4 Depth Study Essay",
        "sources": "Viewer’s Memory of The Battle of the Somme Film (1916); Siegfried Sassoon’s Soldier’s Declaration (July 1917); Wounded Veteran Receiving a White Feather (1915); Quaker Witness Before a Local Tribunal (1916)",
        "keyFigure": "Historical Actors",
        "figureRole": "Key Individual",
        "thematicStrand": "Key Topic 3: Focus 3: How important were the home fronts? (1914–1918)",
        "stages": [
          "Posters, Newspapers & Official War Films",
          "Censoring Battlefield Casualties",
          "White Feathers & Anti-German Hostility",
          "Conscientious Objectors & Tribunals",
          "Prison & Resistance to Military Service"
        ],
        "vocabulary": [
          "Propaganda",
          "Official war films",
          "Battlefield casualties",
          "White feathers",
          "Anti-German hostility",
          "Conscientious objectors",
          "Tribunals"
        ]
      },
      {
        "num": 10,
        "title": "KT 4.1: Entry of the United States (1917)",
        "enquiryQuestion": "Why did the United States join the First World War in April 1917?",
        "disciplinaryFocus": "Cambridge IGCSE 0470: Paper 1 Structured (4m/6m/10m) • Paper 2 Source Analysis • Paper 4 Depth Study Essay",
        "sources": "Allied Loans & Trade Table (1914–1917); Decoded Zimmermann Telegram Extract (January 1917); Woodrow Wilson’s War Message to Congress (2 April 1917); French Soldier Watching US Doughboys Arrive (Spring 1918)",
        "keyFigure": "Historical Actors",
        "figureRole": "Key Individual",
        "thematicStrand": "Key Topic 4: Focus 4: Why did Germany ask for an armistice in 1918? (1917–1918)",
        "stages": [
          "Neutrality, Lusitania Outrage & Trade Ties",
          "Unrestricted U-Boat Warfare Returns",
          "The Zimmermann Telegram",
          "Declaration of War, Loans & Ships",
          "Fresh American Troops & Allied Morale"
        ],
        "vocabulary": [
          "Neutrality",
          "Trade ties",
          "Unrestricted U-boat warfare",
          "Zimmermann Telegram",
          "Woodrow Wilson",
          "Doughboys",
          "Allied morale"
        ]
      },
      {
        "num": 11,
        "title": "KT 4.2: Ludendorff Spring Offensive & Allied Hundred Days (1918)",
        "enquiryQuestion": "How did the war swing from near-German victory to Allied triumph in 1918?",
        "disciplinaryFocus": "Cambridge IGCSE 0470: Paper 1 Structured (4m/6m/10m) • Paper 2 Source Analysis • Paper 4 Depth Study Essay",
        "sources": "German Infantryman Looting a Captured British Depot (April 1918); Ludendorff on the “Black Day” at Amiens (8 August 1918); Marshal Ferdinand Foch’s Combined-Arms Order (August 1918); British Tank Crew Log at Amiens (August 1918)",
        "keyFigure": "Historical Actors",
        "figureRole": "Key Individual",
        "thematicStrand": "Key Topic 4: Focus 4: Why did Germany ask for an armistice in 1918? (1917–1918)",
        "stages": [
          "Germany’s Gamble Using Eastern Troops",
          "Early Breakthroughs & Overstretched Bulges",
          "Exhausted Supplies & American Reinforcements",
          "Allied Hundred Days: Tanks, Aircraft & Artillery",
          "Breaching the Hindenburg Line"
        ],
        "vocabulary": [
          "Spring Offensive",
          "Stormtroopers",
          "Operation Michael",
          "Second Battle of the Marne",
          "Allied Hundred Days",
          "Ferdinand Foch",
          "Hindenburg Line"
        ]
      },
      {
        "num": 12,
        "title": "KT 4.3: German Collapse, Kiel Mutiny & November Armistice (1918)",
        "enquiryQuestion": "Why did Germany finally sign the Armistice on 11 November 1918?",
        "disciplinaryFocus": "Cambridge IGCSE 0470: Paper 1 Structured (4m/6m/10m) • Paper 2 Source Analysis • Paper 4 Depth Study Essay",
        "sources": "German Sailor’s Account of the Kiel Mutiny (November 1918); Official Abdication Notice in Berlin Newspaper (9 November 1918); Main Military Terms of the Compiègne Armistice (11 November 1918); Allied Soldier Remembering 11 a.m., 11 November 1918",
        "keyFigure": "Historical Actors",
        "figureRole": "Key Individual",
        "thematicStrand": "Key Topic 4: Focus 4: Why did Germany ask for an armistice in 1918? (1917–1918)",
        "stages": [
          "Collapse of Bulgaria, Ottomans & Austria-Hungary",
          "The Kiel Mutiny & Nationwide Revolution",
          "Abdication of Kaiser Wilhelm II",
          "Armistice Signed at Compiègne",
          "Silence, Grief & the End of the First World War"
        ],
        "vocabulary": [
          "Bulgaria & Ottoman collapse",
          "Austria-Hungary",
          "Kiel Mutiny",
          "Nationwide revolution",
          "Abdication",
          "Philipp Scheidemann",
          "Compiègne"
        ]
      }
    ]
  },
  "igcse_edexcel_cold_war": {
    "unitId": "igcse_edexcel_cold_war",
    "yearGroup": "IGCSE (Years 10–11)",
    "keyStage": "IGCSE",
    "title": "A World Divided: Superpower Relations (1943–1972)",
    "subtitle": "Pearson Edexcel International GCSE History (4HI1/01 • Option 6)",
    "overarchingEnquiry": "How did wartime allies become bitter nuclear rivals before cautiously stepping toward Détente by 1972?",
    "textbookPdf": "/pdfs/igcse_edexcel_cold_war_textbook.pdf",
    "workbookPdf": "/pdfs/igcse_edexcel_cold_war_pupil_workbook.pdf",
    "enquiries": [
      {
        "num": 1,
        "title": "KT 1.1: Ideology & the Tehran Conference (1943)",
        "enquiryQuestion": "Why did ideological differences strain the Grand Alliance even during the Second World War?",
        "disciplinaryFocus": "Edexcel International GCSE 4HI1: Q(a) Impression / Features (6m) • Q(b) Effects / Explanation (8m) • Q(c) Judgement Essay (16m)",
        "sources": "Signed Secret Yalta Agreement on Soviet Entry Against Japan (11 February 1945); The Big Three at the Yalta Conference, Crimea (February 1945); The Ruined Brandenburg Gate and Reichstag in Divided Berlin (1945); President Harry S. Truman’s Potsdam Diary Entry (25 July 1945)",
        "keyFigure": "Historical Actors",
        "figureRole": "Key Individual",
        "thematicStrand": "Key Topic 1: Reasons for the Cold War",
        "stages": [
          "Ideological Rivals in a Marriage of Convenience",
          "The Tehran Conference & Early Compromises",
          "The Yalta Conference at the Peak of Unity",
          "New Leaders & Clashes at Potsdam",
          "Atomic Diplomacy & The End of Trust"
        ],
        "vocabulary": [
          "Grand Alliance",
          "Capitalism",
          "Communism",
          "Second Front",
          "Declaration on Liberated Europe",
          "Reparations"
        ]
      },
      {
        "num": 2,
        "title": "KT 1.2: Yalta, Potsdam & Rival Aims of Truman and Stalin (1945)",
        "enquiryQuestion": "How did Yalta, Potsdam, and leadership changes turn wartime allies into rivals in 1945?",
        "disciplinaryFocus": "Edexcel International GCSE 4HI1: Q(a) Impression / Features (6m) • Q(b) Effects / Explanation (8m) • Q(c) Judgement Essay (16m)",
        "sources": "Ruined Reichstag & Brandenburg Gate in Divided Berlin (July 1945); Top Secret Yalta Far East Agreement (11 February 1945); Winston Churchill’s Private Warning to Truman on Poland (May 1945); Truman, Stalin and Molotov at Potsdam (July 1945)",
        "keyFigure": "Historical Actors",
        "figureRole": "Key Individual",
        "thematicStrand": "Key Topic 1: Reasons for the Cold War",
        "stages": [
          "Ideological Differences & the Grand Alliance",
          "The Yalta Conference & Allied Agreements",
          "From Yalta to Potsdam: Changing Faces",
          "Potsdam Disputes Over Germany & Poland",
          "Hiroshima, Nagasaki & Atomic Mistrust"
        ],
        "vocabulary": [
          "Capitalism",
          "Communism",
          "Grand Alliance",
          "Yalta Conference",
          "Potsdam Conference",
          "Occupation zones",
          "Reparations"
        ]
      },
      {
        "num": 3,
        "title": "KT 2.1: Soviet Satellite States, Iron Curtain Speech & Cominform (1945–49)",
        "enquiryQuestion": "How did Stalin tighten control over Eastern Europe behind the Iron Curtain?",
        "disciplinaryFocus": "Edexcel International GCSE 4HI1: Q(a) Impression / Features (6m) • Q(b) Effects / Explanation (8m) • Q(c) Judgement Essay (16m)",
        "sources": "Joseph Stalin’s Interview in Pravda Replying to Churchill (13 March 1946); Soviet State Poster Glorifying Joseph Stalin (1946); US Embassy Telegram Reporting the Prague Coup (26 February 1948); Inner-German Border Photograph: Mödlareuth Divided Village (July 1949)",
        "keyFigure": "Historical Actors",
        "figureRole": "Key Individual",
        "thematicStrand": "Key Topic 2: Early developments in the Cold War, 1945–49",
        "stages": [
          "Churchill’s Iron Curtain Speech",
          "Soviet Expansion in Eastern Europe",
          "The Czechoslovak Coup Completes the Bloc",
          "Mapping Europe’s Divided Spheres",
          "Tito’s Yugoslavia: Split With Stalin"
        ],
        "vocabulary": [
          "Iron Curtain",
          "Satellite states",
          "Salami tactics",
          "Buffer zone",
          "Prague coup",
          "Titoism",
          "Coalition"
        ]
      },
      {
        "num": 4,
        "title": "KT 2.2: The Truman Doctrine & Marshall Plan (1947–48)",
        "enquiryQuestion": "How did US containment through the Truman Doctrine and Marshall Plan deepen Cold War division?",
        "disciplinaryFocus": "Edexcel International GCSE 4HI1: Q(a) Impression / Features (6m) • Q(b) Effects / Explanation (8m) • Q(c) Judgement Essay (16m)",
        "sources": "Clifford Berryman Cartoon on Aid to Greece & Turkey (April 1947); Harry S. Truman’s Address to Congress (12 March 1947); George Marshall’s Speech at Harvard University (5 June 1947); Founding Communiqué of Comecon (January 1949)",
        "keyFigure": "Historical Actors",
        "figureRole": "Key Individual",
        "thematicStrand": "Key Topic 2: Early developments in the Cold War, 1945–49",
        "stages": [
          "Kennan’s Long Telegram & Britain’s Crisis",
          "The Truman Doctrine & Global Containment",
          "The Marshall Plan Rebuilds Western Europe",
          "Soviet Retaliation: Cominform & Comecon",
          "Impact on Berlin & Divided Europe"
        ],
        "vocabulary": [
          "Containment",
          "Truman Doctrine",
          "Marshall Plan",
          "Isolationism",
          "Dollar imperialism",
          "Cominform",
          "Comecon"
        ]
      },
      {
        "num": 5,
        "title": "KT 2.3: The Berlin Blockade, Airlift & Formation of NATO (1948–49)",
        "enquiryQuestion": "Why did Stalin blockade Berlin—and how did the Airlift and NATO reshape Europe?",
        "disciplinaryFocus": "Edexcel International GCSE 4HI1: Q(a) Impression / Features (6m) • Q(b) Effects / Explanation (8m) • Q(c) Judgement Essay (16m)",
        "sources": "Soviet Military Announcement Beginning the Berlin Blockade (24 June 1948); President Truman Signing the NATO Proclamation in the Oval Office (24 August 1949); Lieutenant Gail Halvorsen, \"The Candy Bomber\" (1948); Mayor Ernst Reuter’s Speech to 300,000 West Berliners (9 September 1948)",
        "keyFigure": "Historical Actors",
        "figureRole": "Key Individual",
        "thematicStrand": "Key Topic 2: Early developments in the Cold War, 1945–49",
        "stages": [
          "Bizonia, the Deutschmark & Stalin’s Blockade",
          "The Allied Berlin Airlift Defies the Siege",
          "Why Stalin Could Not Break the Airlift",
          "Division of Germany Into East & West",
          "Formation of NATO & Armed Containment"
        ],
        "vocabulary": [
          "Deutschmark",
          "Berlin Blockade",
          "Berlin Airlift",
          "Air corridors",
          "FRG",
          "GDR",
          "NATO"
        ]
      },
      {
        "num": 6,
        "title": "KT 3.1: The Nuclear Arms Race, Khrushchev & Peaceful Coexistence",
        "enquiryQuestion": "How did hydrogen bombs, rockets, and Khrushchev’s peaceful coexistence shape the 1950s?",
        "disciplinaryFocus": "Edexcel International GCSE 4HI1: Q(a) Impression / Features (6m) • Q(b) Effects / Explanation (8m) • Q(c) Judgement Essay (16m)",
        "sources": "Nuclear Test Photograph: Operation Upshot-Knothole, Shot Badger (18 April 1953); Preamble & Article 4 of the Warsaw Pact Treaty (14 May 1955); US Titan II ICBM Inside Underground Launch Silo (1960s); Portrait of Cosmonaut Yuri Gagarin in Soviet Air Force Dress Uniform (1961)",
        "keyFigure": "Historical Actors",
        "figureRole": "Key Individual",
        "thematicStrand": "Key Topic 3: The Cold War in the 1950s",
        "stages": [
          "Escalation of the Nuclear Arms Race",
          "Formation of the Warsaw Pact (1955)",
          "ICBMs, Polaris & Mutually Assured Destruction",
          "The Space Race: Sputnik & Yuri Gagarin",
          "Kennedy’s Challenge & the Apollo Programme"
        ],
        "vocabulary": [
          "Arms Race",
          "Hydrogen bomb",
          "Warsaw Pact",
          "ICBM",
          "Polaris",
          "MAD",
          "Sputnik"
        ]
      },
      {
        "num": 7,
        "title": "KT 3.2: The Warsaw Pact & Hungarian Uprising (1955–56)",
        "enquiryQuestion": "Why did Soviet tanks crush Hungary’s 1956 uprising—and how did the West react?",
        "disciplinaryFocus": "Edexcel International GCSE 4HI1: Q(a) Impression / Features (6m) • Q(b) Effects / Explanation (8m) • Q(c) Judgement Essay (16m)",
        "sources": "Nikita Khrushchev’s \"Secret Speech\" to the 20th Party Congress (25 February 1956); Sixteen Points of the Hungarian University Students of Budapest (22 October 1956); Prime Minister Imre Nagy’s Final Radio Broadcast from Budapest (05:20 am, 4 November 1956); Wrecked Soviet T-34-85 Tank Outside a Shell-Damaged Budapest Apartment Block (November 1956)",
        "keyFigure": "Historical Actors",
        "figureRole": "Key Individual",
        "thematicStrand": "Key Topic 3: The Cold War in the 1950s",
        "stages": [
          "Rákosi’s Terror & Khrushchev’s \"Secret Speech\"",
          "Imre Nagy’s Reforms & Leaving the Warsaw Pact",
          "Operation Whirlwind: Khrushchev’s Tank Invasion",
          "Western Inaction, Suez & Cold War Consequences",
          "János Kádár’s Repression & Nagy’s Execution"
        ],
        "vocabulary": [
          "De-Stalinisation",
          "ÁVH",
          "Imre Nagy",
          "Operation Whirlwind",
          "János Kádár",
          "Suez Crisis",
          "Warsaw Pact"
        ]
      },
      {
        "num": 8,
        "title": "KT 4.1: Berlin Ultimatum, Vienna Summit & Berlin Wall (1958–61)",
        "enquiryQuestion": "Why did Khrushchev order the Berlin Wall built in August 1961?",
        "disciplinaryFocus": "Edexcel International GCSE 4HI1: Q(a) Impression / Features (6m) • Q(b) Effects / Explanation (8m) • Q(c) Judgement Essay (16m)",
        "sources": "Nikita Khrushchev’s Berlin Ultimatum Note to the Western Powers (27 November 1958); President John F. Kennedy’s Private Reflection After the Vienna Summit (4 June 1961); West Berlin Mayor Willy Brandt’s Urgent Letter to President Kennedy (16 August 1961); US and Soviet Tanks Facing Off at Checkpoint Charlie, Berlin (27 October 1961)",
        "keyFigure": "Historical Actors",
        "figureRole": "Key Individual",
        "thematicStrand": "Key Topic 4: Three crises: Berlin, Cuba, and Czechoslovakia",
        "stages": [
          "The East German Refugee Crisis & Brain Drain",
          "Geneva, Camp David & The U-2 Crisis",
          "Kennedy & Khrushchev at the Vienna Summit",
          "Construction of the Berlin Wall & Checkpoint Charlie",
          "Impact on Superpower Relations & Kennedy in Berlin"
        ],
        "vocabulary": [
          "Brain Drain",
          "Berlin Ultimatum",
          "Camp David Summit",
          "U-2 Incident",
          "Vienna Summit",
          "Berlin Wall",
          "Checkpoint Charlie"
        ]
      },
      {
        "num": 9,
        "title": "KT 4.2: Castro, Bay of Pigs & Cuban Missile Crisis (1959–62)",
        "enquiryQuestion": "How close did the Cuban Missile Crisis bring nuclear war—and why did peace hold?",
        "disciplinaryFocus": "Edexcel International GCSE 4HI1: Q(a) Impression / Features (6m) • Q(b) Effects / Explanation (8m) • Q(c) Judgement Essay (16m)",
        "sources": "Cuban Revolutionary Leader Fidel Castro Speaking in Washington, D.C. (April 1959); US Navy P-2H Neptune Patrol Aircraft Intercepting a Soviet Freighter During the Quarantine (October 1962); Declassified USAF U-2 Reconnaissance Photograph of San Cristóbal Missile Site, Cuba (14 October 1962); Nikita Khrushchev’s First Urgent Letter to President Kennedy (26 October 1962)",
        "keyFigure": "Historical Actors",
        "figureRole": "Key Individual",
        "thematicStrand": "Key Topic 4: Three crises: Berlin, Cuba, and Czechoslovakia",
        "stages": [
          "The Cuban Revolution & Castro’s Shift Toward Moscow",
          "The Bay of Pigs Invasion & Soviet Missiles",
          "U-2 Discovery & Kennedy’s Naval Quarantine",
          "The Thirteen Days Climax & Secret Turkey Deal",
          "The Hotline, Nuclear Treaties & Long-Term Consequences"
        ],
        "vocabulary": [
          "Cuban Revolution",
          "Bay of Pigs",
          "ExComm",
          "Naval Quarantine",
          "Hotline",
          "Limited Test Ban Treaty",
          "Outer Space Treaty"
        ]
      },
      {
        "num": 10,
        "title": "KT 4.3: Prague Spring, Soviet Invasion & Brezhnev Doctrine (1968)",
        "enquiryQuestion": "Why did the Warsaw Pact crush Czechoslovakia’s Prague Spring—and what changed afterwards?",
        "disciplinaryFocus": "Edexcel International GCSE 4HI1: Q(a) Impression / Features (6m) • Q(b) Effects / Explanation (8m) • Q(c) Judgement Essay (16m)",
        "sources": "The Czechoslovak Communist Party’s Action Programme (5 April 1968); Ludvík Vaculík’s \"Two Thousand Words\" Manifesto (27 June 1968); Unarmed Czech Protesters With National Flag Beside Burning Soviet Vehicle (August 1968); Leonid Brezhnev Explains the \"Brezhnev Doctrine\" in Warsaw (12 November 1968)",
        "keyFigure": "Historical Actors",
        "figureRole": "Key Individual",
        "thematicStrand": "Key Topic 4: Three crises: Berlin, Cuba, and Czechoslovakia",
        "stages": [
          "Economic Failure & Rise of Alexander Dubček",
          "‘Socialism with a Human Face’ & the Prague Spring",
          "The Warsaw Pact Invasion (August 1968)",
          "The Brezhnev Doctrine & \"Normalisation\"",
          "Impact of the Invasion on Global Cold War Relations"
        ],
        "vocabulary": [
          "Alexander Dubček",
          "Prague Spring",
          "Socialism with a human face",
          "Action Programme",
          "Two Thousand Words",
          "Warsaw Pact invasion",
          "Brezhnev Doctrine"
        ]
      },
      {
        "num": 11,
        "title": "KT 5.1: The Thaw — Hotline, Test Ban Treaty & Non-Proliferation Treaty (1963–68)",
        "enquiryQuestion": "How did the Hotline, Test Ban Treaty, and Non-Proliferation Treaty lower nuclear risk after Cuba?",
        "disciplinaryFocus": "Edexcel International GCSE 4HI1: Q(a) Impression / Features (6m) • Q(b) Effects / Explanation (8m) • Q(c) Judgement Essay (16m)",
        "sources": "Poet Natalya Gorbanevskaya’s Account of the Red Square Protest (25 August 1968); Soviet Dissident Author Aleksandr Solzhenitsyn (1970 Nobel Prize Laureate); President Nixon and Adviser Henry Kissinger Planning Détente at Camp David (1972); Apollo 8 \"Earthrise\" Photograph From Lunar Orbit (24 December 1968)",
        "keyFigure": "Historical Actors",
        "figureRole": "Key Individual",
        "thematicStrand": "Key Topic 5: The Thaw and moves towards Detente, 1963–72",
        "stages": [
          "Hotline, Test Ban Treaty & Early Thaw",
          "Nuclear Non-Proliferation Treaty (1968)",
          "Reasons for Détente: Economic Strain, Vietnam & China",
          "Ostpolitik & the Logic of Superpower Parity",
          "SALT I & the May 1972 Moscow Summit"
        ],
        "vocabulary": [
          "Détente",
          "Dissidents",
          "Samizdat",
          "Andrei Sakharov",
          "Nuclear parity",
          "Ostpolitik",
          "SALT I"
        ]
      },
      {
        "num": 12,
        "title": "KT 5.2: Détente — Nixon’s Visit to China & SALT 1 (1969–72)",
        "enquiryQuestion": "Why did Nixon visit China and sign SALT 1 with Brezhnev in 1972?",
        "disciplinaryFocus": "Edexcel International GCSE 4HI1: Q(a) Impression / Features (6m) • Q(b) Effects / Explanation (8m) • Q(c) Judgement Essay (16m)",
        "sources": "Official White House Portrait of US President Richard Nixon (c. 1971); Extract from the Anti-Ballistic Missile (ABM) Treaty & Interim Agreement (SALT 1, 26 May 1972); Basic Treaty Between West and East Germany (21 December 1972); Shanghai Communiqué (27 February 1972)",
        "keyFigure": "Historical Actors",
        "figureRole": "Key Individual",
        "thematicStrand": "Key Topic 5: The Thaw and moves towards Detente, 1963–72",
        "stages": [
          "Superpower Pressures Behind Détente",
          "The Moscow Summit & SALT 1 Agreements",
          "Ostpolitik & European Relaxation (1969–72)",
          "Nixon’s Visit to China (February 1972)",
          "Limits & Significance of Détente by 1972"
        ],
        "vocabulary": [
          "Détente",
          "Mutually Assured Destruction (MAD)",
          "SALT 1",
          "Anti-Ballistic Missile (ABM) Treaty",
          "MIRV",
          "Ostpolitik",
          "Shanghai Communiqué"
        ]
      }
    ]
  },
  "igcse_edexcel_germany": {
    "unitId": "igcse_edexcel_germany",
    "yearGroup": "IGCSE (Years 10–11)",
    "keyStage": "IGCSE",
    "title": "Germany: Development of Dictatorship (1918–1945)",
    "subtitle": "Pearson Edexcel International GCSE History (4HI1/01 • Option 3)",
    "overarchingEnquiry": "How did Germany move from fragile Weimar democracy to Nazi dictatorship, persecution, and total defeat in 1945?",
    "textbookPdf": "/pdfs/igcse_edexcel_germany_textbook.pdf",
    "workbookPdf": "/pdfs/igcse_edexcel_germany_pupil_workbook.pdf",
    "enquiries": [
      {
        "num": 1,
        "title": "KT 1.1: Defeat in 1918, German Revolution & Weimar Constitution",
        "enquiryQuestion": "Why did the Weimar Republic begin its life facing such deep distrust in 1918–19?",
        "disciplinaryFocus": "Edexcel International GCSE 4HI1: Q(a) Impression / Features (6m) • Q(b) Effects / Explanation (8m) • Q(c) Judgement Essay (16m)",
        "sources": "A Berlin Worker’s Wife on the 1918 Blockade; Imperial Abdication Proclamation (9 November 1918); Stab-in-the-Back Postcard (1919); Marie Juchacz’s Maiden Speech (19 February 1919)",
        "keyFigure": "Historical Actors",
        "figureRole": "Key Individual",
        "thematicStrand": "Key Topic 1: The establishment of the Weimar Republic and its early problems",
        "stages": [
          "War Exhaustion & the Naval Blockade",
          "The Kiel Mutiny & German Revolution",
          "Ebert, the Armistice & the Stab-in-the-Back Myth",
          "Drafting the Weimar Constitution",
          "Proportional Representation & Coalition Governments"
        ],
        "vocabulary": [
          "Naval blockade",
          "Kiel Mutiny",
          "Abdication",
          "Armistice",
          "Stab-in-the-back myth",
          "Reichstag",
          "Article 48"
        ]
      },
      {
        "num": 2,
        "title": "KT 1.2: Versailles, Uprisings, Ruhr Crisis & Hyperinflation (1919–1923)",
        "enquiryQuestion": "Why did 1919–1923 become a desperate struggle for the Weimar Republic’s survival?",
        "disciplinaryFocus": "Edexcel International GCSE 4HI1: Q(a) Impression / Features (6m) • Q(b) Effects / Explanation (8m) • Q(c) Judgement Essay (16m)",
        "sources": "Berlin Crowds Protesting Versailles (May 1919); SPD & Trade Union General Strike Flyer (March 1920); General Hans von Seeckt on the Kapp Putsch (1920); One-Billion-Mark Reichsbank Note (5 November 1923)",
        "keyFigure": "Historical Actors",
        "figureRole": "Key Individual",
        "thematicStrand": "Key Topic 1: The establishment of the Weimar Republic and its early problems",
        "stages": [
          "Terms & Anger of the Treaty of Versailles",
          "The Spartacist Uprising & the Freikorps",
          "The Kapp Putsch & Political Assassinations",
          "Occupation of the Ruhr & Passive Resistance",
          "Hyperinflation Wipes Out Savings"
        ],
        "vocabulary": [
          "Diktat",
          "War guilt",
          "Reparations",
          "Spartacist Uprising",
          "Freikorps",
          "Kapp Putsch",
          "Passive resistance"
        ]
      },
      {
        "num": 3,
        "title": "KT 2.1: Stresemann’s Recovery, Foreign Policy & Weimar Culture (1923–1929)",
        "enquiryQuestion": "How far did Stresemann’s \"Golden Twenties\" truly solve Weimar’s deeper weaknesses?",
        "disciplinaryFocus": "Edexcel International GCSE 4HI1: Q(a) Impression / Features (6m) • Q(b) Effects / Explanation (8m) • Q(c) Judgement Essay (16m)",
        "sources": "Metropolis Theatrical Film Poster (1927); A Berlin Woman on Weimar Nightlife & Work (c. 1928); Gustav Stresemann’s \"Dancing on a Volcano\" Warning (1929); A Bavarian Smallholder on Late-1920s Recovery (1928)",
        "keyFigure": "Historical Actors",
        "figureRole": "Key Individual",
        "thematicStrand": "Key Topic 2: The recovery of Germany, 1924–29",
        "stages": [
          "Stresemann, the Rentenmark & the Dawes Plan",
          "Locarno, the League & Kellogg-Briand",
          "Golden Twenties Weimar Culture",
          "Dependence on Short-Term Foreign Loans",
          "Political & Rural Fault Lines Beneath the Surface"
        ],
        "vocabulary": [
          "Rentenmark",
          "Dawes Plan",
          "Young Plan",
          "Locarno Pact",
          "League of Nations",
          "Kellogg-Briand Pact",
          "Bauhaus"
        ]
      },
      {
        "num": 4,
        "title": "KT 3.1: Early Nazi Party, Munich Putsch & Lean Years (1919–1929)",
        "enquiryQuestion": "How did a tiny Munich fringe group survive failure to build a national organisation by 1929?",
        "disciplinaryFocus": "Edexcel International GCSE 4HI1: Q(a) Impression / Features (6m) • Q(b) Effects / Explanation (8m) • Q(c) Judgement Essay (16m)",
        "sources": "Anton Drexler at His Desk (1920); Front Page of Völkischer Beobachter (10 March 1920); An SPD Trade Unionist Warning About the SA (1922); A Munich Shopkeeper on the Beer Hall Putsch (November 1923)",
        "keyFigure": "Historical Actors",
        "figureRole": "Key Individual",
        "thematicStrand": "Key Topic 3: The rise of Hitler and the Nazis to January 1933",
        "stages": [
          "From DAP to NSDAP & the 25-Point Programme",
          "Formation of the SA (Brownshirts)",
          "The November 1923 Munich Putsch",
          "The Trial & Writing Mein Kampf",
          "Lean Years, Bamberg, the SS & Low 1928 Vote"
        ],
        "vocabulary": [
          "DAP",
          "NSDAP",
          "25-Point Programme",
          "SA",
          "Munich Putsch",
          "Mein Kampf",
          "Bamberg Conference"
        ]
      },
      {
        "num": 5,
        "title": "KT 3.2: Great Depression, Propaganda & Rise to Chancellor (1929–1933)",
        "enquiryQuestion": "Why did the Great Depression turn Hitler from a fringe leader into Chancellor by 1933?",
        "disciplinaryFocus": "Edexcel International GCSE 4HI1: Q(a) Impression / Features (6m) • Q(b) Effects / Explanation (8m) • Q(c) Judgement Essay (16m)",
        "sources": "Unemployed Men Outside Berlin Labour Exchange (May 1932); A Hamburg Dockworker’s Wife on Depression Winter (1931); Nazi Poster: \"Our Last Hope: Hitler\" (1932); British Cartoon: \"The Temporary Triangle\" (Punch, Feb 1933)",
        "keyFigure": "Historical Actors",
        "figureRole": "Key Individual",
        "thematicStrand": "Key Topic 3: The rise of Hitler and the Nazis to January 1933",
        "stages": [
          "Wall Street Crash & Six Million Unemployed",
          "Goebbels, Nazi Propaganda & Hitler’s Oratory",
          "SA Violence & Fear of Communism",
          "Brüning, von Papen & von Schleicher",
          "Backstairs Intrigue & Hitler’s Appointment"
        ],
        "vocabulary": [
          "Wall Street Crash",
          "Joseph Goebbels",
          "Oratory",
          "Fear of communism",
          "Heinrich Brüning",
          "Franz von Papen",
          "Kurt von Schleicher"
        ]
      },
      {
        "num": 6,
        "title": "KT 4.1: Consolidation of Dictatorship (1933–1934)",
        "enquiryQuestion": "How did Hitler turn a fragile cabinet post into total dictatorship in just eighteen months?",
        "disciplinaryFocus": "Edexcel International GCSE 4HI1: Q(a) Impression / Features (6m) • Q(b) Effects / Explanation (8m) • Q(c) Judgement Essay (16m)",
        "sources": "Reichstag Fire Emergency Decree (28 February 1933); Marinus van der Lubbe in Custody (September 1933); Otto Wels Defying the Enabling Act (23 March 1933); A Trade Unionist on the May 1933 Raid (May 1933)",
        "keyFigure": "Historical Actors",
        "figureRole": "Key Individual",
        "thematicStrand": "Key Topic 4: Nazi Germany, 1933–39",
        "stages": [
          "The Reichstag Fire, Emergency Decree & March Election",
          "The Enabling Act Kills Democracy",
          "Gleichschaltung: Unions, Parties & Local Parliaments",
          "Night of the Long Knives",
          "Death of Hindenburg & Oath as Führer"
        ],
        "vocabulary": [
          "Reichstag Fire",
          "Emergency decree",
          "Enabling Act",
          "Gleichschaltung",
          "Dachau",
          "Night of the Long Knives",
          "Ernst Röhm"
        ]
      },
      {
        "num": 7,
        "title": "KT 4.2: The Police State, Courts & Churches",
        "enquiryQuestion": "How did terror, biased courts, and church deals crush opposition inside Nazi Germany?",
        "disciplinaryFocus": "Edexcel International GCSE 4HI1: Q(a) Impression / Features (6m) • Q(b) Effects / Explanation (8m) • Q(c) Judgement Essay (16m)",
        "sources": "A Worker on Gestapo Fear & Informers (c. 1936); Roland Freisler & the People’s Court (1943); Pope Pius XI Portrait (1924); Confessing Church \"Red Card\" (19 July 1934)",
        "keyFigure": "Historical Actors",
        "figureRole": "Key Individual",
        "thematicStrand": "Key Topic 4: Nazi Germany, 1933–39",
        "stages": [
          "Himmler, the SS & the Gestapo",
          "Block Wardens & Ordinary Informers",
          "Concentration Camps, People’s Court & Roland Freisler",
          "The Concordat with the Catholic Church",
          "Reich Church, Confessional Church & Niemöller"
        ],
        "vocabulary": [
          "Heinrich Himmler",
          "Gestapo",
          "Block warden",
          "Informer",
          "People’s Court",
          "Roland Freisler",
          "Concordat"
        ]
      },
      {
        "num": 8,
        "title": "KT 4.3: Propaganda, Censorship & Persecution of Jews and Minorities",
        "enquiryQuestion": "How did propaganda and escalating persecution lead from book burnings to the Holocaust?",
        "disciplinaryFocus": "Edexcel International GCSE 4HI1: Q(a) Impression / Features (6m) • Q(b) Effects / Explanation (8m) • Q(c) Judgement Essay (16m)",
        "sources": "Volksempfänger VE 301 State Radio (c. 1938); Nuremberg Laws Racial Chart (September 1935); Victor Klemperer’s Diary on Everyday Isolation (1938); Kindertransport Arrival at Harwich (December 1938)",
        "keyFigure": "Historical Actors",
        "figureRole": "Key Individual",
        "thematicStrand": "Key Topic 4: Nazi Germany, 1933–39",
        "stages": [
          "Goebbels, Rallies, Radio, Press & Book Burnings",
          "The 1933 Boycott & 1935 Nuremberg Laws",
          "Kristallnacht (Night of Broken Glass)",
          "Persecution of Roma, Disabled People & Homosexuals",
          "The Holocaust (Final Solution)"
        ],
        "vocabulary": [
          "Ministry of Enlightenment and Propaganda",
          "Book burnings",
          "Antisemitism",
          "Nuremberg Laws",
          "Kristallnacht",
          "T4 programme",
          "Wannsee Conference"
        ]
      },
      {
        "num": 9,
        "title": "KT 4.4: Youth, Hitler Youth & Nazi Education",
        "enquiryQuestion": "How did the Nazis use schools and youth groups to shape a loyal next generation?",
        "disciplinaryFocus": "Edexcel International GCSE 4HI1: Q(a) Impression / Features (6m) • Q(b) Effects / Explanation (8m) • Q(c) Judgement Essay (16m)",
        "sources": "Baldur von Schirach Inspecting Youth Rally (1937); A Former Hitler Youth Member Recalling Camps (Post-War); A Mother’s Frustration Over Sunday Parades (1938); Nazi Pedagogical Wallchart on Family & Race (c. 1935)",
        "keyFigure": "Historical Actors",
        "figureRole": "Key Individual",
        "thematicStrand": "Key Topic 4: Nazi Germany, 1933–39",
        "stages": [
          "Hitler Youth (HJ) & League of German Girls (BDM)",
          "1939 Compulsion & Growing Tensions",
          "Curriculum Control: Eugenics, History & Maths",
          "The Teachers’ League & Adolf Hitler Schools",
          "Enthusiasm vs. Resentment Among Youth"
        ],
        "vocabulary": [
          "Hitler Youth (HJ)",
          "League of German Girls (BDM)",
          "Indoctrination",
          "1939 compulsion",
          "Eugenics",
          "Teachers’ League",
          "Adolf Hitler Schools"
        ]
      },
      {
        "num": 10,
        "title": "KT 4.5: Women, Workers & Living Standards (1933–1939)",
        "enquiryQuestion": "Did ordinary German women and workers genuinely benefit under Nazi rule before 1939?",
        "disciplinaryFocus": "Edexcel International GCSE 4HI1: Q(a) Impression / Features (6m) • Q(b) Effects / Explanation (8m) • Q(c) Judgement Essay (16m)",
        "sources": "NSV Welfare Poster: \"Mother and Child\" (1934); NS-Frauenschaft Meeting in Sigmaringen (c. 1935); Hermann Göring at Nuremberg (September 1937); KdF-Wagen (Volkswagen) Prototype Display (1938)",
        "keyFigure": "Historical Actors",
        "figureRole": "Key Individual",
        "thematicStrand": "Key Topic 4: Nazi Germany, 1933–39",
        "stages": [
          "Women: Kinder, Küche, Kirche & Marriage Loans",
          "Reducing Unemployment: RAD, Autobahns & Rearmament",
          "Invisible Unemployment Behind the Figures",
          "DAF, Strength Through Joy (KdF) & Beauty of Labour",
          "Wages vs. Prices & Everyday Living Standards"
        ],
        "vocabulary": [
          "Kinder, Küche, Kirche",
          "Mother’s Cross",
          "RAD",
          "Autobahns",
          "Rearmament",
          "Invisible unemployment",
          "German Labour Front (DAF)"
        ]
      },
      {
        "num": 11,
        "title": "KT 5.1: Opposition, Non-Conformity & Resistance (1933–1945)",
        "enquiryQuestion": "Why did opposition inside Nazi Germany range from quiet non-conformity to failed assassination?",
        "disciplinaryFocus": "Edexcel International GCSE 4HI1: Q(a) Impression / Features (6m) • Q(b) Effects / Explanation (8m) • Q(c) Judgement Essay (16m)",
        "sources": "Louis Armstrong Jazz Photograph (c. 1938); Bishop Galen’s Sermon Against T4 Killings (August 1941); Bonhoeffer Memorial Sculpture, Hamburg; The Sixth White Rose Leaflet (February 1943)",
        "keyFigure": "Historical Actors",
        "figureRole": "Key Individual",
        "thematicStrand": "Key Topic 5: Germany and the occupied territories during the Second World War",
        "stages": [
          "Edelweiss Pirates & Swing Youth",
          "Bishop Galen & Dietrich Bonhoeffer",
          "Sophie Scholl & the White Rose",
          "The Kreisau Circle & Military Doubts",
          "Claus von Stauffenberg & the July 1944 Bomb Plot"
        ],
        "vocabulary": [
          "Edelweiss Pirates",
          "Swing Youth",
          "Passive non-conformity",
          "Bishop Galen",
          "Dietrich Bonhoeffer",
          "White Rose",
          "Kreisau Circle"
        ]
      },
      {
        "num": 12,
        "title": "KT 5.2: Impact of the Second World War (1939–1945)",
        "enquiryQuestion": "How did Total War, bombing, and defeat shatter daily life on the German home front?",
        "disciplinaryFocus": "Edexcel International GCSE 4HI1: Q(a) Impression / Features (6m) • Q(b) Effects / Explanation (8m) • Q(c) Judgement Essay (16m)",
        "sources": "Joseph Goebbels’s Sportpalast Speech (18 February 1943); German Passport Stamped \"J\" (April 1939); A Polish Forced Labourer’s Testimony (1944); A Berlin Mother on Bombing & Basements (1944)",
        "keyFigure": "Historical Actors",
        "figureRole": "Key Individual",
        "thematicStrand": "Key Topic 5: Germany and the occupied territories during the Second World War",
        "stages": [
          "Rationing, Black Market, Evacuations & Morale",
          "Albert Speer & Total War Mobilisation",
          "Women in War Factories & Forced Foreign Labour",
          "Allied Area Bombing: Hamburg & Dresden",
          "Final Defeat & Collapse in May 1945"
        ],
        "vocabulary": [
          "Rationing",
          "Black market",
          "Evacuations",
          "Albert Speer",
          "Total War",
          "Forced foreign labour",
          "Area bombing"
        ]
      }
    ]
  },
  "igcse_edexcel_medicine": {
    "unitId": "igcse_edexcel_medicine",
    "yearGroup": "IGCSE (Years 10–11)",
    "keyStage": "IGCSE",
    "title": "Changes in Medicine (c. 1848–c. 1948)",
    "subtitle": "Pearson Edexcel International GCSE History (4HI1/02 • Option B2)",
    "overarchingEnquiry": "How did medicine, surgery, and public health transform from miasma and cholera to penicillin and the NHS by 1948?",
    "textbookPdf": "/pdfs/igcse_edexcel_medicine_textbook.pdf",
    "workbookPdf": "/pdfs/igcse_edexcel_medicine_pupil_workbook.pdf",
    "enquiries": [
      {
        "num": 1,
        "title": "KT 1.1: Barriers to Progress, Miasma & Simpson’s Chloroform (1847–1860)",
        "enquiryQuestion": "Why did miasma, pain, and sepsis hold surgery back before Simpson’s chloroform?",
        "disciplinaryFocus": "Edexcel International GCSE 4HI1: Q(a) Impression / Features (6m) • Q(b) Effects / Explanation (8m) • Q(c) Judgement Essay (16m)",
        "sources": "Royal Portrait of Queen Victoria (Franz Xaver Winterhalter); Dr John Hall Opposes Chloroform in the Crimean War (1854); Joseph Lister Reports His First Carbolic Acid Breakthrough in The Lancet (1867); Portrait of Dr Elizabeth Garrett Anderson (Britain’s First Female Doctor, 1865)",
        "keyFigure": "Historical Actors",
        "figureRole": "Key Individual",
        "thematicStrand": "Key Topic 1: Progress in the mid-nineteenth century",
        "stages": [
          "Three Surgical Barriers & Early Anaesthetics",
          "Simpson, Chloroform, Greener & Victoria",
          "Joseph Lister & Carbolic Acid Antiseptics",
          "Opposition to Joseph Lister’s Methods",
          "Aseptic Operating Theatres & Women Doctors"
        ],
        "vocabulary": [
          "Anaesthetics",
          "Chloroform",
          "Black Period of Surgery",
          "Antiseptic surgery",
          "Carbolic acid",
          "Aseptic surgery",
          "Autoclave"
        ]
      },
      {
        "num": 2,
        "title": "KT 1.2: Florence Nightingale, Nursing & Chadwick’s Early Reforms (1848–1860s)",
        "enquiryQuestion": "How did Florence Nightingale and Edwin Chadwick begin transforming hospitals and public health?",
        "disciplinaryFocus": "Edexcel International GCSE 4HI1: Q(a) Impression / Features (6m) • Q(b) Effects / Explanation (8m) • Q(c) Judgement Essay (16m)",
        "sources": "Source A (Written Extract): Hospital Physician’s Testimony on Pre-Reform Voluntary Wards & Untrained Nurses (1848); Florence Nightingale, Letter from the Barrack Hospital, Scutari (November 1854); Florence Nightingale's 'Coxcomb' Diagram of Crimean War Mortality (1858); Florence Nightingale, 'Notes on Hospitals' (1859)",
        "keyFigure": "Historical Actors",
        "figureRole": "Key Individual",
        "thematicStrand": "Key Topic 1: Progress in the mid-nineteenth century",
        "stages": [
          "Pauper Hospital Squalor and Pre-Modern Nursing (c1700–1850)",
          "Florence Nightingale at Scutari: The Sanitary Revolution (1854–1856)",
          "Notes on Nursing and Statistical Reform (1859)",
          "The Pavilion Plan: Revolutionising Hospital Architecture (1860s)",
          "Professional Nurse Training and Mary Seacole (1860–1890s)"
        ],
        "vocabulary": [
          "Hospitalism",
          "Scutari Barrack Hospital",
          "Coxcomb (Polar Area Chart)",
          "Pavilion Hospital Plan",
          "Nightingale Training School (1860)"
        ]
      },
      {
        "num": 3,
        "title": "KT 1.3: Cholera, the 1848 Act & John Snow’s Broad Street Pump (1848–1854)",
        "enquiryQuestion": "Why did John Snow’s 1854 cholera breakthrough face fierce resistance from officials?",
        "disciplinaryFocus": "Edexcel International GCSE 4HI1: Q(a) Impression / Features (6m) • Q(b) Effects / Explanation (8m) • Q(c) Judgement Essay (16m)",
        "sources": "Microscopic Examination of Polluted London Water (Dr Arthur Hassall, 1854); 1831 Contemporary Map Tracing Cholera’s March from India to Europe; Edwin Chadwick’s 1842 Sanitary Report Compares Life Expectancy; The Times Newspaper Attacks Edwin Chadwick’s Board of Health (1 August 1854)",
        "keyFigure": "Historical Actors",
        "figureRole": "Key Individual",
        "thematicStrand": "Key Topic 1: Progress in the mid-nineteenth century",
        "stages": [
          "Overcrowding & Back-to-Back Housing",
          "Cholera Epidemics & Laissez-Faire Attitudes",
          "Edwin Chadwick’s 1842 Sanitary Report",
          "The 1848 Public Health Act & Its Limits",
          "John Snow & the Broad Street Pump (1854)"
        ],
        "vocabulary": [
          "Back-to-back housing",
          "Cholera",
          "Laissez-faire",
          "Edwin Chadwick",
          "1848 Public Health Act",
          "Dirty Party",
          "John Snow"
        ]
      },
      {
        "num": 4,
        "title": "KT 2.1: Louis Pasteur’s Germ Theory & Robert Koch’s Bacteriology (1861–1883)",
        "enquiryQuestion": "How did Pasteur’s Germ Theory and Koch’s bacteriology overturn centuries of miasma?",
        "disciplinaryFocus": "Edexcel International GCSE 4HI1: Q(a) Impression / Features (6m) • Q(b) Effects / Explanation (8m) • Q(c) Judgement Essay (16m)",
        "sources": "Source A (Written Extract): Early Victorian Medical Textbook on \"Spontaneous Generation\" & Atmospheric Miasma (c.1852); Louis Pasteur, Address to the Sorbonne University, Paris (7 April 1864); Two Clashing Views in Britain — Dr Henry Charlton Bastian (1875) vs Physicist John Tyndall (1876); Robert Koch’s Solid Culture & Microscopic Plate of Tuberculosis Bacilli (1884)",
        "keyFigure": "Historical Actors",
        "figureRole": "Key Individual",
        "thematicStrand": "Key Topic 2: Discovery and development, 1860–75",
        "stages": [
          "Spontaneous Generation and Miasma Orthodoxy (c1700–1850s)",
          "Louis Pasteur and the Germ Theory Breakthrough (1861)",
          "British Medical Scepticism and John Tyndall (1867–1876)",
          "Robert Koch: The Father of Modern Bacteriology (1876–1882)",
          "Isolating Specific Pathogens: Tuberculosis and Cholera (1882–1883)"
        ],
        "vocabulary": [
          "Spontaneous Generation",
          "Germ Theory (1861)",
          "Agar Jelly",
          "Aniline Dyes",
          "Koch’s Postulates (1882)"
        ]
      },
      {
        "num": 5,
        "title": "KT 2.2: Joseph Lister, Carbolic Acid & the Surgical Revolution (1846–1890s)",
        "enquiryQuestion": "Why did Joseph Lister’s carbolic acid antiseptics turn surgery into safer modern care?",
        "disciplinaryFocus": "Edexcel International GCSE 4HI1: Q(a) Impression / Features (6m) • Q(b) Effects / Explanation (8m) • Q(c) Judgement Essay (16m)",
        "sources": "Contemporary Medical Account of Pre-Anaesthetic Surgery under Robert Liston (c.1840s); Two Clashing Views on Chloroform Anaesthesia — Prof. James Young Simpson (1847) vs Dr John Hall (Crimea, 1854); John Eric Erichsen, Professor of Surgery, on \"Hospitalism\" and Post-Operative Mortality (1874); Source D (Surgical Engraving): Operating Under Joseph Lister’s Steam Carbolic Spray, Antiseptic Surgery (1882)",
        "keyFigure": "Historical Actors",
        "figureRole": "Key Individual",
        "thematicStrand": "Key Topic 2: Discovery and development, 1860–75",
        "stages": [
          "Pre-Anaesthetic Surgery: Raw Speed and Agony (c1700–1846)",
          "James Simpson and the Discovery of Chloroform (1847)",
          "The Black Period of Surgery: Sepsis and Gangrene (1847–1865)",
          "Joseph Lister and the Carbolic Acid Spray (1865–1870s)",
          "From Antiseptic to Aseptic Surgery (1880s–1890s)"
        ],
        "vocabulary": [
          "Chloroform (1847)",
          "The \"Black Period\" of Surgery",
          "Antiseptic Surgery",
          "Aseptic Surgery",
          "steam steriliser (1881)"
        ]
      },
      {
        "num": 6,
        "title": "KT 3.1: Vaccines, Paul Ehrlich & Magic Bullets (1875–1909)",
        "enquiryQuestion": "How did new vaccines and Paul Ehrlich’s magic bullets move medicine toward cures?",
        "disciplinaryFocus": "Edexcel International GCSE 4HI1: Q(a) Impression / Features (6m) • Q(b) Effects / Explanation (8m) • Q(c) Judgement Essay (16m)",
        "sources": "Microscopic Plate of Robert Koch’s Cholera Bacilli (W. Gummelt, 1897); Robert Koch’s Pure Tuberculosis Culture Plate (1882–1884); Louis Pasteur in His Laboratory Examining a Rabies Flask (Albert Edelfelt, 1885); Dr Henry Bastian Defends Spontaneous Generation in London (1872)",
        "keyFigure": "Historical Actors",
        "figureRole": "Key Individual",
        "thematicStrand": "Key Topic 3: Accelerating change, 1875–1905",
        "stages": [
          "Louis Pasteur’s Germ Theory (1861)",
          "Robert Koch’s Microbe Hunting (Anthrax, TB, Cholera)",
          "New Vaccines & Acceptance in Britain",
          "Paul Ehrlich & the First Magic Bullet",
          "Why Germ Theory Was a Turning Point — & Its Limits"
        ],
        "vocabulary": [
          "Germ Theory",
          "Spontaneous generation",
          "Swan-neck flask",
          "Robert Koch",
          "Agar",
          "Paul Ehrlich",
          "Magic bullets"
        ]
      },
      {
        "num": 7,
        "title": "KT 3.2: Great Stink, Clean Water & the 1875 Public Health Act (1858–1905)",
        "enquiryQuestion": "What finally forced Parliament to deliver clean water, sewers, and slum clearance by 1875?",
        "disciplinaryFocus": "Edexcel International GCSE 4HI1: Q(a) Impression / Features (6m) • Q(b) Effects / Explanation (8m) • Q(c) Judgement Essay (16m)",
        "sources": "Punch Cartoon: \"Faraday Giving His Card to Father Thames\" (21 July 1855); Opening of Crossness Main Drainage Works by the Prince of Wales (April 1865); Benjamin Disraeli’s \"Sanitas Sanitatum\" Speech in Manchester (3 April 1872); Extracts from the Compulsory Public Health Act (1875)",
        "keyFigure": "Historical Actors",
        "figureRole": "Key Individual",
        "thematicStrand": "Key Topic 3: Accelerating change, 1875–1905",
        "stages": [
          "The Great Stink of London (1858)",
          "Joseph Bazalgette’s London Sewer Network",
          "Germ Theory & the 1867 Reform Act",
          "The Compulsory 1875 Public Health Act",
          "The End of Laissez-Faire & Turning Point"
        ],
        "vocabulary": [
          "Great Stink",
          "Joseph Bazalgette",
          "Interceptor sewers",
          "1867 Reform Act",
          "1875 Public Health Act",
          "Medical Officer of Health",
          "Artisans’ Dwellings Act"
        ]
      },
      {
        "num": 8,
        "title": "KT 4.1: Liberal Social Reforms (1906–14) & the Origins of Welfare (1900–1942)",
        "enquiryQuestion": "Why did the Liberal government introduce school meals, pensions, and health insurance?",
        "disciplinaryFocus": "Edexcel International GCSE 4HI1: Q(a) Impression / Features (6m) • Q(b) Effects / Explanation (8m) • Q(c) Judgement Essay (16m)",
        "sources": "Seebohm Rowntree’s Poverty Survey of York (1901); British Soldiers Awaiting Medical Aid During the Boer War (Lance Calkin, 1900); Unemployed Shipbuilders on the Jarrow March to Westminster (October 1936); A Country Host Mother Recalls Wartime Evacuees Arriving in September 1939",
        "keyFigure": "Historical Actors",
        "figureRole": "Key Individual",
        "thematicStrand": "Key Topic 4: Government action and war, 1905–20",
        "stages": [
          "Booth, Rowntree & the Boer War Crisis",
          "Liberal Reforms: School Meals & Pensions",
          "The 1911 National Insurance Act & Its Limits",
          "Impact of the Second World War on Welfare",
          "The 1942 Beveridge Report & the Five Giants"
        ],
        "vocabulary": [
          "Charles Booth",
          "Seebohm Rowntree",
          "Boer War fitness crisis",
          "Liberal Social Reforms",
          "Old Age Pensions Act",
          "1911 National Insurance",
          "Emergency Medical Service"
        ]
      },
      {
        "num": 9,
        "title": "KT 4.2: WWI Surgery: Thomas Splint, Debridement & Mobile X-Rays (1914–1918)",
        "enquiryQuestion": "How did the Western Front drive rapid breakthroughs in mobile X-rays and the Thomas splint?",
        "disciplinaryFocus": "Edexcel International GCSE 4HI1: Q(a) Impression / Features (6m) • Q(b) Effects / Explanation (8m) • Q(c) Judgement Essay (16m)",
        "sources": "Source A (Photograph): Prefabricated Operating Theatre Hut at No. 23 Casualty Clearing Station, Lozinghem (July 1916); From a Paper by Dr Alexis Carrel and Dr Henry Dakin on Wound Treatment (1916); From an Official Report by Sir Robert Jones on the Use of the Thomas Splint (1917); Allied Mobile Field Radiography Van (\"Voiture Radiologique\" / \"Petite Curie\") on the Western Front (1914–1915)",
        "keyFigure": "Historical Actors",
        "figureRole": "Key Individual",
        "thematicStrand": "Key Topic 4: Government action and war, 1905–20",
        "stages": [
          "Wound Debridement & Surgical Excision (1914–1918)",
          "The Carrel-Dakin Antiseptic Irrigation Method (1915–1918)",
          "The Thomas Splint Revolution (Dec 1915–1916)",
          "Mobile X-Ray Units & Radiology (1914–1918)",
          "Tactical Limits of Battlefield X-Rays (1914–1918)"
        ],
        "vocabulary": [
          "Compound Fracture",
          "Thomas Splint",
          "Traction",
          "Wound Debridement",
          "Carrel-Dakin Method"
        ]
      },
      {
        "num": 10,
        "title": "KT 4.3: WWI Blood Transfusions, Brain Surgery & Plastic Surgery (1914–1918)",
        "enquiryQuestion": "How did blood storage, neurosurgery, and plastic surgery save thousands of soldiers by 1918?",
        "disciplinaryFocus": "Edexcel International GCSE 4HI1: Q(a) Impression / Features (6m) • Q(b) Effects / Explanation (8m) • Q(c) Judgement Essay (16m)",
        "sources": "Dr. Richard Lewisohn, Clinical Report on the Use of Sodium Citrate in Blood Transfusion (1915); Dr. Francis Peyton Rous and Dr. Joseph Turner, Research on Preserving Human Blood Cells (1916); From a Report by Captain Oswald H. Robertson on Stored Blood Transfusions at the Battle of Cambrai (1917); From the Western Front War Diary of Major Harvey Cushing at CCS No. 46, Mendinghem (August 1917)",
        "keyFigure": "Historical Actors",
        "figureRole": "Key Individual",
        "thematicStrand": "Key Topic 4: Government action and war, 1905–20",
        "stages": [
          "Haemorrhagic Shock & Sodium Citrate (1914–1915)",
          "Glucose Refrigeration & Extended Blood Storage (1916–1917)",
          "Captain Oswald Robertson & The Cambrai Blood Depot (Nov 1917)",
          "Harvey Cushing & Specialised Brain Surgery (1917–1918)",
          "Harold Gillies & Plastic Reconstruction (1917–1918)"
        ],
        "vocabulary": [
          "Sodium Citrate",
          "Blood Depot",
          "Harvey Cushing",
          "Harold Gillies",
          "Tubed Pedicle"
        ]
      },
      {
        "num": 11,
        "title": "KT 5.1: Penicillin: Fleming, Florey, Chain & WWII Mass Production (1928–1945)",
        "enquiryQuestion": "Why did penicillin need Florey, Chain, and Second World War funding to save millions?",
        "disciplinaryFocus": "Edexcel International GCSE 4HI1: Q(a) Impression / Features (6m) • Q(b) Effects / Explanation (8m) • Q(c) Judgement Essay (16m)",
        "sources": "Alexander Fleming’s Penicillium Culture Plate & Paper in the British Journal of Experimental Pathology (1928–1929); Dr Norman Heatley’s Recollection of Improvised Penicillin Extraction at Oxford (1940); Howard Florey, Ernst Chain, and Norman Heatley, 'Further Observations on Penicillin', 'The Lancet' (16 August 1941); Allied Wartime Penicillin Motivational Poster: 'Penicillin Saves Soldiers' Lives!' (1944)",
        "keyFigure": "Historical Actors",
        "figureRole": "Key Individual",
        "thematicStrand": "Key Topic 5: Advances in medicine, surgery, and public health, 1920–48",
        "stages": [
          "Alexander Fleming’s Accidental Discovery (1928–1929)",
          "Florey, Chain & The Oxford Team (1938–1940)",
          "Mice Trials & The Tragic Case of Albert Alexander (1940–1941)",
          "Peoria & US Industrial Mass Production (1941–1944)",
          "D-Day Allied Victory & Post-War Penicillin (1944–1948)"
        ],
        "vocabulary": [
          "Penicillin",
          "Antibiotic",
          "Freeze-Drying",
          "Deep-Tank Fermentation",
          "Antibiotic Resistance"
        ]
      },
      {
        "num": 12,
        "title": "KT 5.2: Immunisation Campaigns & Founding of the NHS (1920–1948)",
        "enquiryQuestion": "How did immunisation drives and Aneurin Bevan’s 1948 NHS reshape British health?",
        "disciplinaryFocus": "Edexcel International GCSE 4HI1: Q(a) Impression / Features (6m) • Q(b) Effects / Explanation (8m) • Q(c) Judgement Essay (16m)",
        "sources": "Paul Ehrlich, Address to the 17th International Medical Congress, London (August 1913); Gerhard Domagk, \"A Contribution to the Chemotherapy of Bacterial Infections\" (15 February 1935); Source C (Official Leaflet): UK Government Household Information Leaflet, \"The New National Health Service\" (July 1948); The Battle Over the NHS (1946–1948) — Aneurin Bevan vs The British Medical Association (BMA)",
        "keyFigure": "Historical Actors",
        "figureRole": "Key Individual",
        "thematicStrand": "Key Topic 5: Advances in medicine, surgery, and public health, 1920–48",
        "stages": [
          "Paul Ehrlich & Salvarsan 606 (1906–1909)",
          "Gerhard Domagk & Prontosil (1932–1935)",
          "Unequal Access & The Wartime Emergency Medical Service (1911–1945)",
          "Aneurin Bevan & The Launch of the NHS (1945–1948)",
          "Immunisation Campaigns & Universal Care by 1948 (1920–1948)"
        ],
        "vocabulary": [
          "Magic Bullet",
          "Salvarsan 606",
          "Prontosil",
          "National Health Service (NHS)",
          "Emergency Medical Service",
          "Immunisation",
          "NHS"
        ]
      }
    ]
  },
  "igcse_edexcel_usa": {
    "unitId": "igcse_edexcel_usa",
    "yearGroup": "IGCSE (Years 10–11)",
    "keyStage": "IGCSE",
    "title": "The USA (1918–1941)",
    "subtitle": "Pearson Edexcel International GCSE History (4HI1/02 • Option A3)",
    "overarchingEnquiry": "How did the United States move from 1920s boom and sharp social tensions to the Great Depression and New Deal by 1941?",
    "textbookPdf": "/pdfs/igcse_edexcel_usa_textbook.pdf",
    "workbookPdf": "/pdfs/igcse_edexcel_usa_pupil_workbook.pdf",
    "enquiries": [
      {
        "num": 1,
        "title": "KT 1.1: The 1920s Economic Boom, Credit & Republican Policies",
        "enquiryQuestion": "Why did the United States experience a booming consumer economy during the 1920s?",
        "disciplinaryFocus": "Edexcel International GCSE 4HI1: Q(a) Impression / Features (6m) • Q(b) Effects / Explanation (8m) • Q(c) Judgement Essay (16m)",
        "sources": "Sears, Roebuck Advertising Appeal (1922); President Coolidge’s Speech to Newspaper Editors (1925); Fordney-McCumber Tariff Act Rationale (1922); Rural Wife Receiving the Sears, Roebuck Catalogue (1923)",
        "keyFigure": "Historical Actors",
        "figureRole": "Key Individual",
        "thematicStrand": "Key Topic 1: The Roaring Twenties",
        "stages": [
          "War Boost & Rich Raw Materials",
          "Republican Laissez-Faire & Tariffs",
          "Rugged Individualism & Big Business Confidence",
          "Mass Advertising & Mail-Order Catalogues",
          "Hire Purchase Credit & Consumer Spending"
        ],
        "vocabulary": [
          "Laissez-faire",
          "Fordney-McCumber tariff",
          "Rugged individualism",
          "Mass advertising",
          "Mail-order catalogues",
          "Hire purchase credit",
          "Consumer spending"
        ]
      },
      {
        "num": 2,
        "title": "KT 1.2: Henry Ford, Mass Production & the Car Industry",
        "enquiryQuestion": "How did Henry Ford’s moving assembly line transform American manufacturing and daily life?",
        "disciplinaryFocus": "Edexcel International GCSE 4HI1: Q(a) Impression / Features (6m) • Q(b) Effects / Explanation (8m) • Q(c) Judgement Essay (16m)",
        "sources": "Henry Ford’s Justification for the Model T (1922); Model T Advertising Campaign (1920); Motor Industry Share of US Raw Materials (1928); Suburban Mother on Owning a Family Model T (1926)",
        "keyFigure": "Historical Actors",
        "figureRole": "Key Individual",
        "thematicStrand": "Key Topic 1: The Roaring Twenties",
        "stages": [
          "Henry Ford & the Model T Car",
          "The Moving Assembly Line",
          "Spin-Off Boom in Steel, Rubber, Glass & Oil",
          "Road Building & Growing Suburbs",
          "Five-Dollar Day vs Strict Anti-Union Control"
        ],
        "vocabulary": [
          "Model T car",
          "Standardisation",
          "Moving assembly line",
          "Spin-off boom",
          "Road building",
          "Suburbs",
          "Five-dollar day"
        ]
      },
      {
        "num": 3,
        "title": "KT 1.3: Changing Role of Women, Flappers, Jazz & Cinema",
        "enquiryQuestion": "How far did flappers, jazz, and Hollywood cinema transform women’s lives in the 1920s?",
        "disciplinaryFocus": "Edexcel International GCSE 4HI1: Q(a) Impression / Features (6m) • Q(b) Effects / Explanation (8m) • Q(c) Judgement Essay (16m)",
        "sources": "April 1924 Radio Broadcast Listing (Indiana); Silent Movie Theatre Marquee (1920s); Charleston Dancers Outside the US Capitol (1920s); Young Chicago Typist on Flapper Freedom (1925)",
        "keyFigure": "Historical Actors",
        "figureRole": "Key Individual",
        "thematicStrand": "Key Topic 1: The Roaring Twenties",
        "stages": [
          "The Jazz Age & Radio Revolution",
          "Hollywood Cinema, Talkies & Sport Heroes",
          "Women’s Vote, Jobs & Modern Appliances",
          "Flappers & Defying Old Rules",
          "Limits of Change: Rural Views & Lower Pay"
        ],
        "vocabulary": [
          "Jazz Age",
          "Radio",
          "Talkies",
          "Babe Ruth",
          "Nineteenth Amendment",
          "Flappers",
          "Modern household appliances"
        ]
      },
      {
        "num": 4,
        "title": "KT 2.1: Farmers, Old Industries & Black Americans Left Behind",
        "enquiryQuestion": "Why did farmers, older industries, and Black Americans miss out on 1920s prosperity?",
        "disciplinaryFocus": "Edexcel International GCSE 4HI1: Q(a) Impression / Features (6m) • Q(b) Effects / Explanation (8m) • Q(c) Judgement Essay (16m)",
        "sources": "Iowa Wheat Farmer’s Letter on Falling Prices (1925); Appalachian Coal Miner’s Account (1925); Rural Farm Woman’s Laundry Chore (Archival Photo); US Income Distribution Summary (1929)",
        "keyFigure": "Historical Actors",
        "figureRole": "Key Individual",
        "thematicStrand": "Key Topic 2: Increased social tensions in the 1920s",
        "stages": [
          "Overproduction & Falling Crop Prices",
          "Farm Bankruptcies & Rural Exodus",
          "Decline of Coal, Textiles & Railways",
          "Unequal Wealth & Excluded Workers",
          "Native Americans & Forgotten Communities"
        ],
        "vocabulary": [
          "Overproduction",
          "Falling crop prices",
          "European competition",
          "Farm bankruptcies",
          "Traditional coal and textiles",
          "Unequal wealth",
          "Sharecroppers"
        ]
      },
      {
        "num": 5,
        "title": "KT 2.2: Prohibition, Speakeasies & Organised Crime",
        "enquiryQuestion": "Why did Prohibition fail to stop drinking and end up fuelling organised crime?",
        "disciplinaryFocus": "Edexcel International GCSE 4HI1: Q(a) Impression / Features (6m) • Q(b) Effects / Explanation (8m) • Q(c) Judgement Essay (16m)",
        "sources": "Seized Moonshine Still (1921); Chicago Resident’s Letter on Bribery and Speakeasies (1927); Chicago Police Raid on the Krazy Kat Speakeasy (1921); Al Capone Police Mugshot & Record (1930)",
        "keyFigure": "Historical Actors",
        "figureRole": "Key Individual",
        "thematicStrand": "Key Topic 2: Increased social tensions in the 1920s",
        "stages": [
          "Eighteenth Amendment & Volstead Act",
          "Bootleggers, Speakeasies & Moonshine",
          "Corrupt Police & Failure of Agents",
          "Al Capone & Gang Warfare",
          "Capone Jailed & 1933 Repeal"
        ],
        "vocabulary": [
          "Eighteenth Amendment",
          "Volstead Act",
          "Temperance groups",
          "Bootleggers",
          "Speakeasies",
          "Moonshine",
          "Al Capone"
        ]
      },
      {
        "num": 6,
        "title": "KT 2.3: Red Scare, Ku Klux Klan & Immigration Quotas",
        "enquiryQuestion": "What caused fierce intolerance toward immigrants, radicals, and Black Americans in the 1920s?",
        "disciplinaryFocus": "Edexcel International GCSE 4HI1: Q(a) Impression / Features (6m) • Q(b) Effects / Explanation (8m) • Q(c) Judgement Essay (16m)",
        "sources": "Bartolomeo Vanzetti & Nicola Sacco (1923); Vanzetti’s Last Statement Before Execution (1927); Protest Against the 1924 Immigration Quota; Black Migrant’s Letter From Chicago (1922)",
        "keyFigure": "Historical Actors",
        "figureRole": "Key Individual",
        "thematicStrand": "Key Topic 2: Increased social tensions in the 1920s",
        "stages": [
          "Red Scare, Palmer Raids & Sacco and Vanzetti",
          "Closing the Doors: 1921–24 Immigration Quotas",
          "Ku Klux Klan Revival",
          "Jim Crow, Lynching & the Great Migration North",
          "The Monkey Trial (Scopes 1925)"
        ],
        "vocabulary": [
          "Red Scare",
          "Palmer Raids",
          "Sacco and Vanzetti",
          "Immigration quotas",
          "Ku Klux Klan",
          "Jim Crow segregation",
          "Lynching"
        ]
      },
      {
        "num": 7,
        "title": "KT 3.1: Wall Street Crash: Causes & Immediate Effects (1929)",
        "enquiryQuestion": "What caused the 1929 Wall Street Crash, and why did it wreck banks so fast?",
        "disciplinaryFocus": "Edexcel International GCSE 4HI1: Q(a) Impression / Features (6m) • Q(b) Effects / Explanation (8m) • Q(c) Judgement Essay (16m)",
        "sources": "Economist Warning Against Overproduction (Spring 1929); New York Secretary’s Diary on Margin Buying (1929); Commerce Secretary & President Herbert Hoover (Archival Portrait); Trading Floor Clerk on Black Tuesday (29 October 1929)",
        "keyFigure": "Historical Actors",
        "figureRole": "Key Individual",
        "thematicStrand": "Key Topic 3: The USA in Depression, 1929–33",
        "stages": [
          "Overproduction & Falling Farm Incomes",
          "Speculation Fever & Buying on the Margin",
          "Uneven Trade & Global Warning Signs",
          "Black Thursday & Black Tuesday",
          "Instant Collapse of Fortunes"
        ],
        "vocabulary": [
          "Overproduction",
          "Speculation fever",
          "Buying on the margin",
          "Inflated share prices",
          "Black Thursday",
          "Black Tuesday",
          "Panic selling"
        ]
      },
      {
        "num": 8,
        "title": "KT 3.2: Unemployment, Hoovervilles & the Dust Bowl",
        "enquiryQuestion": "How did mass unemployment, Hoovervilles, and the Dust Bowl devastate ordinary Americans?",
        "disciplinaryFocus": "Edexcel International GCSE 4HI1: Q(a) Impression / Features (6m) • Q(b) Effects / Explanation (8m) • Q(c) Judgement Essay (16m)",
        "sources": "Relief Bureau Survey of Unemployment (Early 1933); Mother in a Chicago Breadline (1932); Black Sharecropper in Mississippi (1933); 1935 Archival Photograph of Dust Bowl Refugees",
        "keyFigure": "Historical Actors",
        "figureRole": "Key Individual",
        "thematicStrand": "Key Topic 3: The USA in Depression, 1929–33",
        "stages": [
          "Bank Collapses & Wiped-Out Savings",
          "Breadlines, Hoovervilles & Rising Poverty",
          "Hardship for Black Workers & Women",
          "Dust Bowl Drought on the Great Plains",
          "Okie Migration to California"
        ],
        "vocabulary": [
          "Bank collapses",
          "12 million unemployed",
          "Breadlines",
          "Hoovervilles",
          "Hobos",
          "Dust Bowl drought",
          "Great Plains"
        ]
      },
      {
        "num": 9,
        "title": "KT 3.3: Hoover, Bonus Marchers & the 1932 Election",
        "enquiryQuestion": "Why did Franklin D. Roosevelt defeat Herbert Hoover so decisively in November 1932?",
        "disciplinaryFocus": "Edexcel International GCSE 4HI1: Q(a) Impression / Features (6m) • Q(b) Effects / Explanation (8m) • Q(c) Judgement Essay (16m)",
        "sources": "Hoover’s Defence of Rugged Individualism (1931); Economists’ Open Letter on Smoot-Hawley (May 1930); Crowds Outside the American Union Bank (1930); First World War Veteran at Anacostia Camp (July 1932)",
        "keyFigure": "Historical Actors",
        "figureRole": "Key Individual",
        "thematicStrand": "Key Topic 3: The USA in Depression, 1929–33",
        "stages": [
          "Rugged Individualism & Voluntary Relief",
          "Smoot-Hawley Tariff Backlash",
          "RFC Loans & the Hoover Dam",
          "Bonus Army March & MacArthur Crackdown",
          "FDR’s Landslide Election Victory"
        ],
        "vocabulary": [
          "Voluntary relief",
          "Too-little-too-late",
          "Reconstruction Finance Corporation",
          "Hoover Dam",
          "Smoot-Hawley tariff",
          "Bonus Army march",
          "MacArthur crackdown"
        ]
      },
      {
        "num": 10,
        "title": "KT 4.1: Hundred Days & First New Deal (AAA, CCC, NRA, TVA)",
        "enquiryQuestion": "How did Roosevelt’s Hundred Days and alphabet agencies restore hope in 1933–34?",
        "disciplinaryFocus": "Edexcel International GCSE 4HI1: Q(a) Impression / Features (6m) • Q(b) Effects / Explanation (8m) • Q(c) Judgement Essay (16m)",
        "sources": "Roosevelt’s First Fireside Chat (12 March 1933); CCC Recruit Writing Home to Ohio (1934); Sharecropper Family on the AAA (1934); NRA Blue Eagle Emblem (1933)",
        "keyFigure": "Historical Actors",
        "figureRole": "Key Individual",
        "thematicStrand": "Key Topic 4: Roosevelt and the New Deal, 1933–41",
        "stages": [
          "Fireside Chats & Emergency Banking Act",
          "CCC & AAA: Work & Farm Rescue",
          "NRA Codes & PWA Public Building",
          "The Tennessee Valley Authority (TVA)",
          "Relief, Recovery & Reform Aims"
        ],
        "vocabulary": [
          "Fireside chats",
          "Bank Holiday",
          "Emergency Banking Act",
          "CCC",
          "AAA",
          "NRA",
          "PWA"
        ]
      },
      {
        "num": 11,
        "title": "KT 4.2: Second New Deal, WPA, Social Security & Recovery (1935–41)",
        "enquiryQuestion": "How far did the WPA, Social Security Act, and Second New Deal end the Great Depression?",
        "disciplinaryFocus": "Edexcel International GCSE 4HI1: Q(a) Impression / Features (6m) • Q(b) Effects / Explanation (8m) • Q(c) Judgement Essay (16m)",
        "sources": "US Unemployment Statistics (1929–1941); Mary McLeod Bethune on Black New Deal Gains (1936); Female Office Worker on Lower NRA Codes (1934); Navajo Council Member on the Indian New Deal (1936)",
        "keyFigure": "Historical Actors",
        "figureRole": "Key Individual",
        "thematicStrand": "Key Topic 4: Roosevelt and the New Deal, 1933–41",
        "stages": [
          "Job Gains vs 1937 Recession & Slow Farms",
          "Women & African Americans: Mixed Impact",
          "Native Americans & Industrial Unions",
          "Lend-Lease & Wartime Factory Orders",
          "Second World War Ends the Depression"
        ],
        "vocabulary": [
          "1937 recession",
          "Slow farm recovery",
          "Indian Reorganization Act",
          "Industrial unions",
          "Lend-Lease",
          "War production",
          "Second World War"
        ]
      },
      {
        "num": 12,
        "title": "KT 5.1: Critics & Limits: Supreme Court, Long, Coughlin & Townsend",
        "enquiryQuestion": "Who posed the biggest threat to Roosevelt’s New Deal between 1934 and 1937?",
        "disciplinaryFocus": "Edexcel International GCSE 4HI1: Q(a) Impression / Features (6m) • Q(b) Effects / Explanation (8m) • Q(c) Judgement Essay (16m)",
        "sources": "Retired Widow Receiving Early Social Security (1940); Flint Sit-Down Striker on the Wagner Act (1937); American Liberty League Critique (1935); Huey Long’s “Share Our Wealth” Appeal (1935)",
        "keyFigure": "Historical Actors",
        "figureRole": "Key Individual",
        "thematicStrand": "Key Topic 5: Opposition to the New Deal",
        "stages": [
          "WPA Jobs, Wagner Act & Social Security",
          "Trade Unions & the Flint Sit-Down Strike",
          "Opposition from Republicans & Big Business",
          "Huey Long & Father Coughlin",
          "Supreme Court & Court-Packing Plan"
        ],
        "vocabulary": [
          "WPA",
          "Wagner Act",
          "Social Security Act",
          "Huey Long",
          "Father Coughlin",
          "Schechter case",
          "Court-packing plan"
        ]
      }
    ]
  },
  "igcse_edexcel_ussr": {
    "unitId": "igcse_edexcel_ussr",
    "yearGroup": "IGCSE (Years 10–11)",
    "keyStage": "IGCSE",
    "title": "Dictatorship & Conflict in the USSR (1924–1953)",
    "subtitle": "Pearson Edexcel International GCSE History (4HI1/01 • Option 5)",
    "overarchingEnquiry": "How did Stalin transform the Soviet Union through dictatorship, industrialisation, terror, and total war by 1953?",
    "textbookPdf": "/pdfs/igcse_edexcel_ussr_textbook.pdf",
    "workbookPdf": "/pdfs/igcse_edexcel_ussr_pupil_workbook.pdf",
    "enquiries": [
      {
        "num": 1,
        "title": "KT 1.1: Lenin’s Death, Testament & Rival Leaders (1924)",
        "enquiryQuestion": "Why was the Soviet leadership struggle so bitterly contested after Lenin’s death in 1924?",
        "disciplinaryFocus": "Edexcel International GCSE 4HI1: Q(a) Impression / Features (6m) • Q(b) Effects / Explanation (8m) • Q(c) Judgement Essay (16m)",
        "sources": "Stalin and Lenin at Gorki (September 1922); Extract from Lenin’s Testament (December 1922–January 1923); Young Communist Factory Worker on “Socialism in One Country” (1925); Nikolai Bukharin’s Warning Against Rapid Force (1928)",
        "keyFigure": "Historical Actors",
        "figureRole": "Key Individual",
        "thematicStrand": "Key Topic 1: The leadership struggle, 1924–29",
        "stages": [
          "Lenin’s Testament & the Funeral Trick",
          "Stalin’s Power as General Secretary",
          "Socialism in One Country vs Permanent Revolution",
          "Defeating Trotsky, Zinoviev & Kamenev",
          "Removing Bukharin & Total Politburo Control"
        ],
        "vocabulary": [
          "Lenin’s Testament",
          "General Secretary",
          "Lenin Enrolment",
          "Socialism in One Country",
          "Permanent Revolution",
          "Politburo",
          "United Opposition"
        ]
      },
      {
        "num": 2,
        "title": "KT 1.2: Stalin’s Victory Over His Rivals (1924–29)",
        "enquiryQuestion": "How did Stalin defeat Trotsky, Kamenev, Zinoviev, and Bukharin by 1929?",
        "disciplinaryFocus": "Edexcel International GCSE 4HI1: Q(a) Impression / Features (6m) • Q(b) Effects / Explanation (8m) • Q(c) Judgement Essay (16m)",
        "sources": "Vladimir Lenin and Joseph Stalin at Gorki (1922); Extracts from Lenin’s Secret Political Testament (December 1922 – January 1923); Stalin’s Speech Defending “Socialism in One Country” (December 1924); Leon Trotsky’s Preserved Study in Exile (Coyoacán, Mexico)",
        "keyFigure": "Historical Actors",
        "figureRole": "Key Individual",
        "thematicStrand": "Key Topic 1: The leadership struggle, 1924–29",
        "stages": [
          "Lenin’s Death & His Suppressed Testament",
          "Stalin vs His Rivals: Strengths & Weaknesses",
          "Isolating Trotsky: Permanent Revolution vs One Country",
          "Crushing the United Opposition",
          "Defeating Bukharin & Stalin’s Emergence as Leader"
        ],
        "vocabulary": [
          "struggle for power",
          "General Secretary",
          "Lenin’s Testament",
          "Socialism in One Country",
          "United Opposition",
          "emergence",
          "Troika"
        ]
      },
      {
        "num": 3,
        "title": "KT 2.1: Collectivisation, Kulaks, Kolkhoz & the Great Famine",
        "enquiryQuestion": "Why did forced collectivisation lead to dekulakisation and the Great Famine?",
        "disciplinaryFocus": "Edexcel International GCSE 4HI1: Q(a) Impression / Features (6m) • Q(b) Effects / Explanation (8m) • Q(c) Judgement Essay (16m)",
        "sources": "“No Place for Priests and Kulaks!” Collectivisation Poster (1930s); Stalin’s “Dizzy with Success” Article (March 1930); Ukrainian Survivor’s Account of Grain Seizures (1932–33); British Journalist Gareth Jones on the Soviet Famine (1933)",
        "keyFigure": "Historical Actors",
        "figureRole": "Key Individual",
        "thematicStrand": "Key Topic 2: Five-Year Plans and collectivisation",
        "stages": [
          "Why Stalin Forced Collectivisation",
          "Dekulakisation & Terror in the Villages",
          "Kolkhoz Collective Farms & Peasant Resistance",
          "The Holodomor & Catastrophic Soviet Famine",
          "Collectivisation’s Economic & Human Legacy"
        ],
        "vocabulary": [
          "Grain crisis",
          "Collectivisation",
          "Kolkhoz",
          "Dekulakisation",
          "Motor Tractor Stations",
          "Holodomor",
          "Law of Spikelets"
        ]
      },
      {
        "num": 4,
        "title": "KT 2.2: Gosplan, Five-Year Plans & Stakhanovites (1928–41)",
        "enquiryQuestion": "How successful were Gosplan’s Five-Year Plans in industrialising the USSR?",
        "disciplinaryFocus": "Edexcel International GCSE 4HI1: Q(a) Impression / Features (6m) • Q(b) Effects / Explanation (8m) • Q(c) Judgement Essay (16m)",
        "sources": "Joseph Stalin’s Warning to Factory Managers (February 1931); “Stakhanovites of Socialist Production” Painting by Tikhov (1930s); Soviet Five-Year Plan Hydroelectric Turbine Construction (1930s); American Volunteer John Scott Describing Magnitogorsk Blast Furnaces (1932)",
        "keyFigure": "Historical Actors",
        "figureRole": "Key Individual",
        "thematicStrand": "Key Topic 2: Five-Year Plans and collectivisation",
        "stages": [
          "Reasons for Stalin’s Rapid Industrialisation Drive",
          "Gosplan & the Three Five-Year Plans",
          "Spectacular Industrial Successes",
          "Failures, Botched Quality & Forced Labour",
          "The Stakhanovite Movement & Piece-Rate Pressure"
        ],
        "vocabulary": [
          "industrialisation",
          "Gosplan",
          "Five-Year Plans",
          "successes and failures",
          "Stakhanovite Movement",
          "Magnitogorsk",
          "Stakhanovites"
        ]
      },
      {
        "num": 5,
        "title": "KT 3.1: Kirov Murder, Great Purges, Show Trials, NKVD & Gulags",
        "enquiryQuestion": "Why did Stalin unleash the Great Purges and Moscow Show Trials in the 1930s?",
        "disciplinaryFocus": "Edexcel International GCSE 4HI1: Q(a) Impression / Features (6m) • Q(b) Effects / Explanation (8m) • Q(c) Judgement Essay (16m)",
        "sources": "Bukharin’s Final Plea at the 1938 Show Trial; Stalin & Nikolai Yezhov at the Volga Dam (April 1937); Family Waiting Outside a Leningrad Prison Gate (1937); NKVD Secret Order No. 00447 Arrest Quotas (July 1937)",
        "keyFigure": "Historical Actors",
        "figureRole": "Key Individual",
        "thematicStrand": "Key Topic 3: Purges, show trials, and cult of Stalin",
        "stages": [
          "Kirov’s Assassination & the Great Terror Begins",
          "Moscow Show Trials & Old Bolsheviks",
          "Purge of the Red Army",
          "Yezhov, NKVD Arrests & Everyday Suspicion",
          "Forced Labour Inside the Gulag System"
        ],
        "vocabulary": [
          "Sergei Kirov",
          "Great Purges",
          "Moscow Show Trials",
          "Old Bolsheviks",
          "Marshal Tukhachevsky",
          "NKVD",
          "Nikolai Yezhov"
        ]
      },
      {
        "num": 6,
        "title": "KT 3.2: Cult of Stalin, Censorship & Rewriting History",
        "enquiryQuestion": "How did the Cult of Stalin, censorship, and rewriting history sustain dictatorship?",
        "disciplinaryFocus": "Edexcel International GCSE 4HI1: Q(a) Impression / Features (6m) • Q(b) Effects / Explanation (8m) • Q(c) Judgement Essay (16m)",
        "sources": "Planned Architectural Model of the Palace of Soviets (1930s); Rules of Socialist Realism at the First Congress of Soviet Writers (1934); Anti-Religious Poster “The Triumph of Christianity” by Dmitry Moor (1930s); Article 125 & Article 126 of the New Constitution of the USSR (1936)",
        "keyFigure": "Historical Actors",
        "figureRole": "Key Individual",
        "thematicStrand": "Key Topic 3: Purges, show trials, and cult of Stalin",
        "stages": [
          "Propaganda, Censorship & Control of the Media",
          "Official Culture & Socialist Realism",
          "Control over Religion: Churches, Mosques & Atheism",
          "The New Constitution of 1936: Paper Democracy",
          "The Cult of Stalin: Building a Secular God"
        ],
        "vocabulary": [
          "propaganda",
          "censorship",
          "official culture",
          "socialist realism",
          "religion",
          "New Constitution of 1936",
          "Cult of Stalin"
        ]
      },
      {
        "num": 7,
        "title": "KT 4.1: Living & Working Conditions: Towns vs Countryside",
        "enquiryQuestion": "Did daily living and working conditions improve in towns or countryside by 1941?",
        "disciplinaryFocus": "Edexcel International GCSE 4HI1: Q(a) Impression / Features (6m) • Q(b) Effects / Explanation (8m) • Q(c) Judgement Essay (16m)",
        "sources": "Soviet Bilingual Identity and Residence Booklet (Post-War Example of the 1932 Passport Regime); Soviet Constructivist Workers’ Club Exterior (1930s); Children Outside a Snowy “Special Settlement” Exile Barrack (Early 1930s); Resident’s Account of Life Inside a Moscow Kommunalka (Mid-1930s)",
        "keyFigure": "Historical Actors",
        "figureRole": "Key Individual",
        "thematicStrand": "Key Topic 4: Life in the Soviet Union, 1924–41",
        "stages": [
          "Living Conditions in Booming Soviet Towns",
          "Working Conditions, Discipline & Internal Passports",
          "Living & Working Conditions in the Countryside",
          "Sharp Inequality Among Soviet Social Groups",
          "Genuine Gains: Metro Palaces, Health & Welfare"
        ],
        "vocabulary": [
          "living",
          "working conditions",
          "towns",
          "countryside",
          "social groups",
          "kommunalki",
          "internal passport"
        ]
      },
      {
        "num": 8,
        "title": "KT 4.2: Education, Youth & Rewriting the Past (1924–41)",
        "enquiryQuestion": "How did Stalin use schools, textbooks, and youth groups to shape a loyal generation?",
        "disciplinaryFocus": "Edexcel International GCSE 4HI1: Q(a) Impression / Features (6m) • Q(b) Effects / Explanation (8m) • Q(c) Judgement Essay (16m)",
        "sources": "Joseph Stalin Carrying Daughter Svetlana (1935); Soviet Adult & Youth Literacy Propaganda Poster (Interwar Era); Extracts from Stalin’s Short Course Party History (1938); Moscow Student Nina Lugovskaya’s Secret Diary Entry (Mid-1930s)",
        "keyFigure": "Historical Actors",
        "figureRole": "Key Individual",
        "thematicStrand": "Key Topic 4: Life in the Soviet Union, 1924–41",
        "stages": [
          "Strict Discipline, Exams & Political Schools",
          "Pioneers, Komsomol & Pavlik Morozov",
          "Rewriting History & the 1938 Short Course",
          "Everyday Conformity, Private Doubts & Survival",
          "Synthesis: How Stalin’s Dictatorship Held Together"
        ],
        "vocabulary": [
          "Young Pioneers",
          "Komsomol",
          "Pavlik Morozov",
          "Short Course",
          "rewriting history",
          "Stalin’s dictatorship"
        ]
      },
      {
        "num": 9,
        "title": "KT 4.3: Women, Family Life, Religion & Ethnic Minorities",
        "enquiryQuestion": "How did Stalin’s policies reshape women’s lives, religious faith, and ethnic minorities?",
        "disciplinaryFocus": "Edexcel International GCSE 4HI1: Q(a) Impression / Features (6m) • Q(b) Effects / Explanation (8m) • Q(c) Judgement Essay (16m)",
        "sources": "Extracts from the Decree Protecting Motherhood and Childhood (27 June 1936); Women Workers’ Dormitory Beneath “Cadres Decide Everything” Banner (1935); Working Mother’s Complaint Printed in Rabotnitsa Magazine (Late 1930s); Central Asian “Hujum” Campaign Meeting Calling Women to Discard Veils (Late 1920s)",
        "keyFigure": "Historical Actors",
        "figureRole": "Key Individual",
        "thematicStrand": "Key Topic 4: Life in the Soviet Union, 1924–41",
        "stages": [
          "The “Great Retreat” & 1936 Family Code",
          "Women’s Employment & the “Double Burden”",
          "The Political Position of Women",
          "From National Tolerance to Russification & Purges",
          "Ethnic Operations & Mass Borderland Deportations"
        ],
        "vocabulary": [
          "family life",
          "employment",
          "political position of women",
          "persecution of ethnic minorities",
          "Double burden",
          "Koreans",
          "Great Retreat"
        ]
      },
      {
        "num": 10,
        "title": "KT 5.1: German Invasion & the Great Patriotic War (1941–42)",
        "enquiryQuestion": "How did the Soviet Union survive the shock of Germany’s June 1941 invasion?",
        "disciplinaryFocus": "Edexcel International GCSE 4HI1: Q(a) Impression / Features (6m) • Q(b) Effects / Explanation (8m) • Q(c) Judgement Essay (16m)",
        "sources": "Allied Conference at Tehran (November 1943); Siege of Leningrad Diary (Tanya Savicheva, 1941–42); Factory Evacuation Worker’s Memory (Urals, Autumn 1941); German Soldier’s Letter Outside Moscow (November 1941)",
        "keyFigure": "Historical Actors",
        "figureRole": "Key Individual",
        "thematicStrand": "Key Topic 5: The Second World War and after, 1941–53",
        "stages": [
          "From the Nazi–Soviet Pact to Surprise Attack",
          "Territorial Losses & the Siege of Leningrad",
          "Evacuating Factories East of the Urals",
          "Russian Winter & the Defence of Moscow",
          "Patriotism & the Great Patriotic War"
        ],
        "vocabulary": [
          "Operation Barbarossa",
          "Nazi–Soviet Pact",
          "Great Patriotic War",
          "Siege of Leningrad",
          "Ural Mountains",
          "T-34 tank",
          "Georgy Zhukov"
        ]
      },
      {
        "num": 11,
        "title": "KT 5.2: Stalingrad, Total War & Soviet Victory (1942–45)",
        "enquiryQuestion": "Why did Stalingrad and Soviet total war production turn defeat into victory by 1945?",
        "disciplinaryFocus": "Edexcel International GCSE 4HI1: Q(a) Impression / Features (6m) • Q(b) Effects / Explanation (8m) • Q(c) Judgement Essay (16m)",
        "sources": "Soviet Sniper’s Account of Stalingrad (Autumn 1942); Order No. 227 (“Not One Step Back”, 28 July 1942); Ural Tank Factory Woman Welder’s Memoir (1943); Marshal Zhukov on Lend-Lease Trucks (Post-War Reflection)",
        "keyFigure": "Historical Actors",
        "figureRole": "Key Individual",
        "thematicStrand": "Key Topic 5: The Second World War and after, 1941–53",
        "stages": [
          "The Battle of Stalingrad",
          "Total War & Women’s Labour",
          "Allied Lend-Lease & the Western Front",
          "Kursk to the Fall of Berlin",
          "The Human Cost of Victory"
        ],
        "vocabulary": [
          "Stalingrad",
          "Operation Uranus",
          "Sixth Army",
          "Total war",
          "Lend-Lease aid",
          "Kursk",
          "D-Day"
        ]
      },
      {
        "num": 12,
        "title": "KT 5.3: Post-War Reconstruction, Control & Stalin’s Death (1945–53)",
        "enquiryQuestion": "Why did victory in 1945 bring renewed repression rather than freedom before Stalin’s death?",
        "disciplinaryFocus": "Edexcel International GCSE 4HI1: Q(a) Impression / Features (6m) • Q(b) Effects / Explanation (8m) • Q(c) Judgement Essay (16m)",
        "sources": "Stalin’s Bolshoi Theatre Election Speech (9 February 1946); US–Soviet Potsdam Tension (July 1945); Repatriated Soldier’s Account (1946); Zhdanov Attack on Anna Akhmatova (August 1946)",
        "keyFigure": "Historical Actors",
        "figureRole": "Key Individual",
        "thematicStrand": "Key Topic 5: The Second World War and after, 1941–53",
        "stages": [
          "The Fourth Five-Year Plan & Heavy Recovery",
          "Superpower Security & the Atomic Bomb",
          "Returning Prisoners & Gulag Expansion",
          "Zhdanovshchina & Late Stalin Purges",
          "The Death of Stalin"
        ],
        "vocabulary": [
          "Fourth Five-Year Plan",
          "1946–47 famine",
          "Atomic bomb",
          "Igor Kurchatov",
          "Zhdanovshchina",
          "Leningrad Affair",
          "Doctors’ Plot"
        ]
      }
    ]
  },
  "igcse_edexcel_ww1": {
    "unitId": "igcse_edexcel_ww1",
    "yearGroup": "IGCSE (Years 10–11)",
    "keyStage": "IGCSE",
    "title": "The Origins & Course of the First World War (1905–1918)",
    "subtitle": "Pearson Edexcel International GCSE History (4HI1/02 • Option A1)",
    "overarchingEnquiry": "How did European rivalries ignite the First World War in 1914 and lead to Germany’s defeat by November 1918?",
    "textbookPdf": "/pdfs/igcse_edexcel_ww1_textbook.pdf",
    "workbookPdf": "/pdfs/igcse_edexcel_ww1_pupil_workbook.pdf",
    "enquiries": [
      {
        "num": 1,
        "title": "KT 1.1: The Alliance System: Triple Alliance & Triple Entente (1905–14)",
        "enquiryQuestion": "How did rival European alliances turn regional quarrels into continental danger by 1914?",
        "disciplinaryFocus": "Edexcel International GCSE 4HI1: Q(a) Impression / Features (6m) • Q(b) Effects / Explanation (8m) • Q(c) Judgement Essay (16m)",
        "sources": "Jean-Jacques Henner, \"L’Alsace. Elle attend\" (\"Alsace: She Waits\", 1871); Sir Eyre Crowe’s Foreign Office Memorandum on Britain and Germany (1 January 1907); Terms of the Franco-Russian Military Convention (August 1892, ratified 1894); Kaiser Wilhelm II Complains of Encirclement (July 1908)",
        "keyFigure": "Historical Actors",
        "figureRole": "Key Individual",
        "thematicStrand": "Key Topic 1: The alliance system and international rivalry, 1905–14",
        "stages": [
          "The Triple Alliance & Franco-Russian Pact",
          "Ending Splendid Isolation & the Entente Cordiale",
          "The Anglo-Russian Agreement & Triple Entente",
          "Fear of Encirclement & Mutual Suspicion",
          "How Alliances Turned Local Crises Global"
        ],
        "vocabulary": [
          "Alliance System",
          "Triple Alliance",
          "Franco-Russian Alliance",
          "Splendid Isolation",
          "Entente Cordiale",
          "Triple Entente",
          "Encirclement"
        ]
      },
      {
        "num": 2,
        "title": "KT 1.2: Imperial Rivalry & the Anglo-German Naval Race (1905–14)",
        "enquiryQuestion": "Why did imperial rivalry and Dreadnought battleships poison Anglo-German relations by 1914?",
        "disciplinaryFocus": "Edexcel International GCSE 4HI1: Q(a) Impression / Features (6m) • Q(b) Effects / Explanation (8m) • Q(c) Judgement Essay (16m)",
        "sources": "Kaiser Wilhelm II Demands \"A Place in the Sun\" (Hamburg, June 1901); Bismarck Presiding Over the Berlin West Africa Conference (1884); Admiral Tirpitz Defends the German Naval Laws (Memoirs, 1919); British Admiralty Argument for Eight Dreadnoughts (1909)",
        "keyFigure": "Historical Actors",
        "figureRole": "Key Individual",
        "thematicStrand": "Key Topic 1: The alliance system and international rivalry, 1905–14",
        "stages": [
          "Kaiser Wilhelm II & Weltpolitik",
          "Colonial Tensions & Imperial Competition",
          "Admiral Tirpitz & the German Naval Laws",
          "HMS Dreadnought & the Anglo-German Naval Race",
          "European Rearmament on Land & Sea"
        ],
        "vocabulary": [
          "Weltpolitik",
          "German Naval Laws",
          "Admiral Tirpitz",
          "HMS Dreadnought",
          "Anglo-German naval race",
          "Rearmament",
          "Risk Theory"
        ]
      },
      {
        "num": 3,
        "title": "KT 2.1: Moroccan Crises, Bosnian Crisis & Balkan Wars (1905–13)",
        "enquiryQuestion": "How did the Moroccan crises, Bosnian annexation, and Balkan Wars raise war tension?",
        "disciplinaryFocus": "Edexcel International GCSE 4HI1: Q(a) Impression / Features (6m) • Q(b) Effects / Explanation (8m) • Q(c) Judgement Essay (16m)",
        "sources": "French Diplomat Watches the 1906 Algeciras Conference; David Lloyd George’s Mansion House Speech (21 July 1911); Serbian Prime Minister Nikola Pašić After the Balkan Wars (1913); Leonard Raven-Hill, \"The Boiling Point\" (Punch, 2 October 1912)",
        "keyFigure": "Historical Actors",
        "figureRole": "Key Individual",
        "thematicStrand": "Key Topic 2: The growth of tension in Europe, 1905–14",
        "stages": [
          "First Moroccan Crisis: Tangier & Algeciras",
          "Second Moroccan Crisis: The Agadir Gunboat",
          "The Bosnian Crisis: Austria Annexes Bosnia",
          "First & Second Balkan Wars",
          "Impact on International Relations by 1914"
        ],
        "vocabulary": [
          "Moroccan Crises",
          "Tangier",
          "Algeciras",
          "Agadir",
          "Bosnian Crisis",
          "Balkan Wars",
          "Slav nationalism"
        ]
      },
      {
        "num": 4,
        "title": "KT 2.2: Sarajevo Assassination & the July Crisis (1914)",
        "enquiryQuestion": "How did the Sarajevo assassination spiral through the July Crisis into world war?",
        "disciplinaryFocus": "Edexcel International GCSE 4HI1: Q(a) Impression / Features (6m) • Q(b) Effects / Explanation (8m) • Q(c) Judgement Essay (16m)",
        "sources": "The Black Hand Constitution & Oath (Belgrade, 1911); Serbia’s Official Reply to the Austrian Ultimatum (25 July 1914); F. H. Townsend, \"Bravo, Belgium!\" (Punch, 12 August 1914); German Chancellor Bethmann-Hollweg Meets the British Ambassador (4 August 1914)",
        "keyFigure": "Historical Actors",
        "figureRole": "Key Individual",
        "thematicStrand": "Key Topic 2: The growth of tension in Europe, 1905–14",
        "stages": [
          "Sarajevo: Assassination of Franz Ferdinand",
          "The German Blank Cheque & Austrian Ultimatum",
          "Mobilisation & Germany’s Two-Front Gamble",
          "The Schlieffen Plan & Neutral Belgium",
          "Britain’s Entry & Responsibility for War (4 Aug 1914)"
        ],
        "vocabulary": [
          "Black Hand",
          "Gavrilo Princip",
          "July Crisis",
          "Blank Cheque",
          "Ultimatum",
          "Mobilisation",
          "Schlieffen Plan"
        ]
      },
      {
        "num": 5,
        "title": "KT 3.1: Schlieffen Plan, Belgian Resistance, Marne & Stalemate (1914)",
        "enquiryQuestion": "Why did Germany’s Schlieffen Plan fail and lock Europe inside trench stalemate?",
        "disciplinaryFocus": "Edexcel International GCSE 4HI1: Q(a) Impression / Features (6m) • Q(b) Effects / Explanation (8m) • Q(c) Judgement Essay (16m)",
        "sources": "Ruin of Leuven University Library (August 1914); British Volunteers Enlisting at a Racecourse (1914); Belgian Nurse’s Letter From Liège (August 1914); Helmuth von Moltke’s Message to the Kaiser (September 1914)",
        "keyFigure": "Historical Actors",
        "figureRole": "Key Individual",
        "thematicStrand": "Key Topic 3: The Schlieffen Plan and outbreak of war",
        "stages": [
          "Schlieffen Plan Assumptions",
          "Belgian Resistance & the BEF",
          "Russian Rapid Mobilisation",
          "Battle of the Marne & Retreat to the Aisne",
          "Race to the Sea & Stalemate"
        ],
        "vocabulary": [
          "Schlieffen Plan",
          "Two-front war",
          "Belgian resistance",
          "BEF",
          "Mobilisation",
          "Battle of the Marne",
          "Race to the Sea"
        ]
      },
      {
        "num": 6,
        "title": "KT 4.1: Trench Life, Conditions & Industrial Weapons (1914–17)",
        "enquiryQuestion": "How did trench design and deadly new weapons shape daily survival on the Western Front?",
        "disciplinaryFocus": "Edexcel International GCSE 4HI1: Q(a) Impression / Features (6m) • Q(b) Effects / Explanation (8m) • Q(c) Judgement Essay (16m)",
        "sources": "Private’s Letter on Rats and Trench Foot (Winter 1915); British War Office Order on Barbed Wire & Machine Guns (1915); Nurse’s Account of Mustard Gas Victims (1917); German Soldier’s Warning on Poison Gas Winds (1915)",
        "keyFigure": "Historical Actors",
        "figureRole": "Key Individual",
        "thematicStrand": "Key Topic 4: The course of the war on land and sea",
        "stages": [
          "Trench System Design & No-Man’s-Land",
          "Mud, Rats, Lice & Trench Foot",
          "Machine Guns, Wire & Heavy Artillery",
          "Poison Gas & Flamethrowers",
          "Tanks, Aircraft & Limited Breakthroughs"
        ],
        "vocabulary": [
          "Trench system",
          "No-man’s-land",
          "Trench foot",
          "Machine gun",
          "Heavy artillery",
          "Poison gas",
          "Flamethrower"
        ]
      },
      {
        "num": 7,
        "title": "KT 4.2: Attrition Battles: Verdun, the Somme & Passchendaele (1916–17)",
        "enquiryQuestion": "Why did Verdun, the Somme, and Passchendaele cost hundreds of thousands for tiny gains?",
        "disciplinaryFocus": "Edexcel International GCSE 4HI1: Q(a) Impression / Features (6m) • Q(b) Effects / Explanation (8m) • Q(c) Judgement Essay (16m)",
        "sources": "French Soldier’s Account of the Sacred Way at Verdun (1916); Private’s Diary From the First Day on the Somme (1 July 1916); Field Marshal Haig’s Diary Defending the Somme (1916); British Artillerymen Hauling a Gun at Passchendaele (1917)",
        "keyFigure": "Historical Actors",
        "figureRole": "Key Individual",
        "thematicStrand": "Key Topic 4: The course of the war on land and sea",
        "stages": [
          "Verdun: Bleeding France White",
          "The Battle of the Somme: Haig & First Day",
          "Creeping Barrage, Tanks & Somme Verdict",
          "Passchendaele: Third Ypres in Flooded Mud",
          "Price of Attrition & Remembering the Dead"
        ],
        "vocabulary": [
          "Attrition",
          "Verdun",
          "Erich von Falkenhayn",
          "Sir Douglas Haig",
          "Battle of the Somme",
          "Creeping barrage",
          "Passchendaele"
        ]
      },
      {
        "num": 8,
        "title": "KT 4.3: War at Sea: Jutland, U-Boats & the Convoy System (1914–18)",
        "enquiryQuestion": "How did Jutland, U-boat warfare, and the convoy system decide control of the seas?",
        "disciplinaryFocus": "Edexcel International GCSE 4HI1: Q(a) Impression / Features (6m) • Q(b) Effects / Explanation (8m) • Q(c) Judgement Essay (16m)",
        "sources": "Royal Navy Seaman’s Account of Jutland (June 1916); British Newspaper Headline vs Real Outcome (June 1916); Lusitania Survivor’s Testimony (May 1915); German Admiral’s Argument for U-Boats (January 1917)",
        "keyFigure": "Historical Actors",
        "figureRole": "Key Individual",
        "thematicStrand": "Key Topic 4: The course of the war on land and sea",
        "stages": [
          "The British Naval Blockade",
          "Battle of Jutland: Tactical Draw vs Strategic Control",
          "German U-Boats & Sinking of the Lusitania",
          "Unrestricted Submarine Warfare",
          "The Allied Convoy System"
        ],
        "vocabulary": [
          "British naval blockade",
          "Battle of Jutland",
          "Strategic sea control",
          "German U-boats",
          "Lusitania",
          "Unrestricted warfare",
          "Allied convoy system"
        ]
      },
      {
        "num": 9,
        "title": "KT 5.1: German Home Front, Blockade & Turnip Winter (1916–18)",
        "enquiryQuestion": "How severely did the Allied blockade and Turnip Winter weaken Germany’s home front?",
        "disciplinaryFocus": "Edexcel International GCSE 4HI1: Q(a) Impression / Features (6m) • Q(b) Effects / Explanation (8m) • Q(c) Judgement Essay (16m)",
        "sources": "German Weekly Urban Food Rations (1918); Berlin Mother’s Diary During the Turnip Winter (January 1917); German Medical Officer’s Report on Blockade Deaths (1918); Berlin Munitions Striker’s Leaflet (January 1918)",
        "keyFigure": "Historical Actors",
        "figureRole": "Key Individual",
        "thematicStrand": "Key Topic 5: The defeat of Germany",
        "stages": [
          "Allied Naval Blockade & Severe Civilian Hunger",
          "The Turnip Winter & Ersatz Food",
          "Coal Shortages & Rising Civilian Deaths",
          "Wartime Strikes & Spanish Flu",
          "Crumbling Trust in Kaiser Wilhelm II"
        ],
        "vocabulary": [
          "Allied naval blockade",
          "Turnip Winter",
          "Ersatz food",
          "Coal shortages",
          "Civilian deaths",
          "Wartime strikes",
          "Spanish flu"
        ]
      },
      {
        "num": 10,
        "title": "KT 5.2: Russian Withdrawal & US Entry into the War (1917–18)",
        "enquiryQuestion": "Why did US entry outweigh Russia’s withdrawal as a decisive turning point in 1917–18?",
        "disciplinaryFocus": "Edexcel International GCSE 4HI1: Q(a) Impression / Features (6m) • Q(b) Effects / Explanation (8m) • Q(c) Judgement Essay (16m)",
        "sources": "Lenin’s Bolshevik Decree on Peace (8 November 1917); British War Cabinet Memo on US Financial Aid (Spring 1917); Text of the Zimmermann Telegram (16 January 1917); President Woodrow Wilson Asking Congress to Declare War (2 April 1917)",
        "keyFigure": "Historical Actors",
        "figureRole": "Key Individual",
        "thematicStrand": "Key Topic 5: The defeat of Germany",
        "stages": [
          "Consequences of the Bolshevik Revolution",
          "The Harsh Treaty of Brest-Litovsk",
          "Why the USA Entered the War: U-Boats & Zimmermann",
          "Impact of US Entry: Finance, Supplies & Manpower",
          "The Strategic Race Between East and West"
        ],
        "vocabulary": [
          "Bolshevik Revolution",
          "Treaty of Brest-Litovsk",
          "Unrestricted submarine warfare",
          "Zimmermann Telegram",
          "Woodrow Wilson",
          "Doughboys",
          "Allied morale"
        ]
      },
      {
        "num": 11,
        "title": "KT 5.3: Spring Offensive & Allied Hundred Days (1918)",
        "enquiryQuestion": "How did Germany’s Spring Offensive stall before the Hundred Days smashed its lines?",
        "disciplinaryFocus": "Edexcel International GCSE 4HI1: Q(a) Impression / Features (6m) • Q(b) Effects / Explanation (8m) • Q(c) Judgement Essay (16m)",
        "sources": "German Infantryman Looting a Captured British Depot (April 1918); Ludendorff on the “Black Day” at Amiens (8 August 1918); Marshal Ferdinand Foch’s Combined-Arms Order (August 1918); British Tank Crew Log at Amiens (August 1918)",
        "keyFigure": "Historical Actors",
        "figureRole": "Key Individual",
        "thematicStrand": "Key Topic 5: The defeat of Germany",
        "stages": [
          "Germany’s Gamble Using Eastern Troops",
          "Early Breakthroughs & Overstretched Bulges",
          "Exhausted Supplies & American Reinforcements",
          "Allied Hundred Days: Tanks, Aircraft & Artillery",
          "Breaching the Hindenburg Line"
        ],
        "vocabulary": [
          "Spring Offensive",
          "Stormtroopers",
          "Operation Michael",
          "Second Battle of the Marne",
          "Allied Hundred Days",
          "Ferdinand Foch",
          "Hindenburg Line"
        ]
      },
      {
        "num": 12,
        "title": "KT 5.4: Kiel Mutiny, Abdication & Armistice (November 1918)",
        "enquiryQuestion": "Why did Germany collapse politically and sign the Armistice on 11 November 1918?",
        "disciplinaryFocus": "Edexcel International GCSE 4HI1: Q(a) Impression / Features (6m) • Q(b) Effects / Explanation (8m) • Q(c) Judgement Essay (16m)",
        "sources": "German Sailor’s Account of the Kiel Mutiny (November 1918); Official Abdication Notice in Berlin Newspaper (9 November 1918); Main Military Terms of the Compiègne Armistice (11 November 1918); Allied Soldier Remembering 11 a.m., 11 November 1918",
        "keyFigure": "Historical Actors",
        "figureRole": "Key Individual",
        "thematicStrand": "Key Topic 5: The defeat of Germany",
        "stages": [
          "Collapse of Bulgaria, Ottomans & Austria-Hungary",
          "The Kiel Mutiny & Nationwide Revolution",
          "Abdication of Kaiser Wilhelm II",
          "Armistice Signed at Compiègne",
          "Silence, Grief & the End of the First World War"
        ],
        "vocabulary": [
          "Bulgaria & Ottoman collapse",
          "Austria-Hungary",
          "Kiel Mutiny",
          "Nationwide revolution",
          "Abdication",
          "Philipp Scheidemann",
          "Compiègne"
        ]
      }
    ]
  }
};
