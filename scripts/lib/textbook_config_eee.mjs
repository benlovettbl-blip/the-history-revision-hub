/**
 * scripts/lib/textbook_config_eee.mjs
 *
 * Reusable unit editorial config for Early Elizabethan England, 1558–1588 (Edexcel 1HI0/B4).
 * Supplies the ~15% per-unit editorial layer (palette, 13 hand-picked figures,
 * Why It Matters notes, In Figures strips, 4-beat Sequences, and Hodder-style
 * right-margin Examiner Notes) consumed by scripts/generate_student_textbook.mjs.
 */

export const EEE_TEXTBOOK_CONFIG = {
  unitId: 'eee',
  editionId: 'HS-TB-EEE-COLOUR-80P',
  title: 'Early Elizabethan England',
  years: '1558–1588',
  boardLabel: 'Edexcel GCSE · Paper 2B (1HI0/B4)',
  specCode: '1HI0/B4',
  specFile: 'public/data/specifications/paper2_b4_early_elizabethan_england.json',
  accent: '#6E1D2F', // Tudor Burgundy
  accentWash: '#F3E3E7', // Visible ~12% Tudor Rose task panel for Q1–Q5 & Source Q1–Q2
  navy: '#14233C',
  gold: '#9E7630',
  green: '#1B5E3A',
  greenWash: '#F4F9F6',
  roseWash: '#FCF6F7',
  ivory: '#F8F5EE',
  parchment: '#FBF8F2',

  // Hand-picked commercial-cleared teaching plates (strict calm diet: 13 total across 12 chapters)
  // Portrait (ratio < 1.15) -> Page 1 outer margin; Landscape (ratio >= 1.15) -> Page 3 panoramic showcase
  curatedFigures: {
    1: ['family_of_henry_viii_c1545.jpg'],
    2: ['b0_l2_bishops_bible_elizabeth_frontispiece.jpg', 'c23_lambeth_palace_hollar.jpg'],
    3: ['b1_l3_foxe_latimer_preaching_woodcut.jpg'],
    4: ['kirk_o_field_darnley_1567.jpg'],
    5: ['execution_fotheringhay_beale_1587.png'],
    6: ['seville_spanish_treasure_fleet_16c.jpg'],
    7: ['l12_siege_of_antwerp_1585.jpg'],
    8: ['armada_fireships_calais_1588.jpg'],
    9: ['l9_s1_tudor_schoolroom_woodcut.jpg'],
    10: ['l10_s3_harman_caveat_vagabonds_1567.jpg'],
    11: ['l08_banner_vroom_galleons.jpg'],
    12: ['john_white_village_secotan.jpg'],
  },

  // 4×Q1 (2+2m), 4×Q2 (12m), 4×Q3 (16m)
  workshopRotation: {
    1: 'q1',
    2: 'q2',
    3: 'q3',
    4: 'q1',
    5: 'q2',
    6: 'q3',
    7: 'q1',
    8: 'q2',
    9: 'q1',
    10: 'q3',
    11: 'q2',
    12: 'q3',
  },

  chapters: {
    1: {
      yearTag: '1558–1560',
      runningRight: 'Accession & Early Threats',
      whyItMatters:
        'Elizabeth took the throne at twenty-five with no standing army, heavy Crown debts, and hostile neighbours — understanding these 1558 pressures explains why she ruled cautiously over the next thirty years.',
      inFigures: [
        ['£300,000', 'Crown debt inherited from Mary I’s war with France and coin debasement'],
        ['£286,000', 'Ordinary annual royal income available to run the entire kingdom'],
        ['14%', 'Steep interest charged on royal loans from Antwerp bankers in Flanders'],
        ['Age 25', 'Elizabeth’s age on 17 November 1558 when Mary I died'],
      ],
      sequence: [
        ['Jan 1558', 'Loss of Calais under Mary I leaves England exposed across the Channel.'],
        ['17 Nov 1558', 'Elizabeth becomes Queen at Hatfield House aged twenty-five and appoints William Cecil.'],
        ['1558–1559', 'Debates over legitimacy, gender, and marriage intensify as Parliament gathers.'],
        ['July 1560', 'English aid helps Scottish Protestants expel French garrisons from Scotland.'],
      ],
      workshop: {
        meta: 'Edexcel Paper 2B · Q1(a) & Q1(b) · 2 + 2 Marks · 6 Mins',
        devNoteTitle: 'Why 1 / 2 Caps',
        devNote: 'Names a true feature of 1558 England, but misses a sharp supporting detail such as the Auld Alliance, Calais, or six spoken languages.',
        topNoteTitle: 'Why 2 / 2 Wins',
        topNote: 'Pairs one clear feature directly with exact proof — one crisp sentence earns full marks with zero wasted introduction.',
        extTitle: 'Plan Q2 (12 marks) in Your Exercise Book',
        extSteps: [
          'Pick <strong>three distinct aspects</strong>: legitimacy, money, and a 3rd own-knowledge factor (e.g. France/Scotland or gender).',
          'Attach exact 1558 figures: <em>1536 Succession Act</em>, <em>£300,000 debt</em>, <em>14% interest</em>, or <em>Calais</em>.',
          'End each paragraph by stating <em>how</em> that pressure made ruling harder in 1558.',
        ],
      },
    },

    2: {
      yearTag: '1559',
      runningRight: 'Enforcement & Parish Life',
      whyItMatters:
        'Placing an English Bible in every parish sat at the heart of Elizabeth’s middle way — giving Protestants God’s word in English while keeping dignified royal ceremony.',
      inFigures: [
        ['All but one', 'Surviving Catholic bishops refused the Oath of Supremacy and lost office'],
        ['~8,000', 'Parish priests swore the Oath, keeping familiar village vicars'],
        ['1 shilling', 'Weekly recusancy fine (12 pence) for missing Sunday church'],
        ['~400', 'Clergy resigned or were dismissed across all of England and Wales'],
      ],
      sequence: [
        ['November 1558', 'Elizabeth inherits a kingdom split sharply between Catholic counties and Protestant ports.'],
        ['May 1559', 'Acts of Supremacy and Uniformity pass Parliament, creating the middle-way Church.'],
        ['Summer 1559', '57 Royal Injunctions set strict parish rules for English Bibles, hymns, and dress.'],
        ['Autumn 1559', '125 commissioners complete Royal Visitations; around 400 clergy resign nationwide.'],
      ],
      workshop: {
        meta: 'Edexcel Paper 2B · Q2 Explain Why · 12 Marks · 18 Mins',
        devNoteTitle: 'Why It Caps at 4 / 12',
        devNote: 'Identifies valid motives (avoiding civil war and invasion), but stays descriptive — no exact dates, statutes, or figures to prove causal links.',
        topNotes: [
          ['Aspect 1 · Exact Proof', 'Pairs regional divisions with <em>surviving Catholic bishops</em>, <em>Supreme Governor</em>, communion wording, and <em>1 shilling</em> fines to show <em>how</em> compromise calmed parishes.'],
          ['Aspect 2 · Foreign Pressure', 'Connects lost <em>Calais</em> and <em>Cateau-Cambrésis (April 1559)</em> directly to keeping bishops, the white surplice, and ornaments to reassure Philip II.'],
        ],
        yourTurnSteps: [
          'Open with a clear <strong>topic sentence</strong> naming a 3rd aspect outside the two bullets (e.g. Elizabeth’s personal tastes or the 57 Injunctions).',
          'Add <strong>exact 1559 proof</strong> such as <em>125 commissioners</em>, <em>8,000 priests</em>, or <em>Royal Visitations</em>.',
          'Close with a <strong>causal link</strong> back to why the Settlement took a cautious, middle-way form.',
        ],
      },
    },

    3: {
      yearTag: '1559–1569',
      runningRight: 'Puritan & Catholic Pressures',
      whyItMatters:
        'Elizabeth faced quiet resistance from two opposite sides at once — understanding why Catholic resistance linked to foreign armies explains why she feared it far more than Puritan protests.',
      inFigures: [
        ['37', 'London ministers suspended in 1566 for refusing the white surplice'],
        ['10,000', 'Veteran Spanish troops led into the Netherlands by Alba in 1567'],
        ['£85,000', 'Genoese loan money seized by Elizabeth in November 1568'],
        ['1566', 'Year Pope Pius V banned Catholics from attending Anglican services'],
      ],
      sequence: [
        ['1559–60', 'Puritan bishops pressure Elizabeth during the Crucifix Controversy; she keeps her chapel crucifix.'],
        ['1566', 'Parker enforces dress rules (37 ministers lose jobs); Pope Pius V hardens Catholic stance.'],
        ['1567', 'Philip II sends the Duke of Alba and 10,000 veteran soldiers into Flanders.'],
        ['Nov 1568', 'Elizabeth seizes the £85,000 Genoese loan, triggering Alba’s Antwerp trade embargo.'],
      ],
      workshop: {
        meta: 'Edexcel Paper 2B · Q3 How Far Do You Agree · 16 Marks · 26 Mins',
        devNoteTitle: 'Why It Caps at 5 / 16',
        devNote: 'Mentions both Catholics and Puritans accurately, but lacks specific dates, fails to judge foreign backing, and offers only a brief ending verdict.',
        topNotes: [
          ['Aspect 1 · Catholic Home Threat', 'Links <em>Church papists</em>, the <em>1566 papal ban</em>, and <em>Mary’s 1568 arrival</em> to prove domestic defiance carried real military danger.'],
          ['Aspect 2 · Foreign Backing', 'Connects <em>Alba’s 10,000 troops (1567)</em> and the <em>£85,000 Genoese loan (1568)</em> to explain why Catholics looked far deadlier than Puritans.'],
        ],
        yourTurnSteps: [
          'Write a <strong>3rd aspect on Puritans</strong> (<em>Crucifix Controversy</em>, <em>1566 Vestments Crisis</em>, <em>37 ministers</em>) explaining why they stayed loyal.',
          'Compare both sides using one clear test: <strong>threat to Elizabeth’s crown</strong>, not just loudness of protest.',
          'Finish with a <strong>2–3 sentence verdict</strong> weighing domestic defiance, Mary, and Alba against Puritan loyalty.',
        ],
      },
    },

    4: {
      yearTag: '1568–1569',
      runningRight: 'The Problem of Mary Stuart',
      whyItMatters:
        'Mary’s arrival in Cumbria handed Elizabeth’s critics a legitimate Catholic rival living right inside England — every choice Elizabeth faced carried serious danger.',
      inFigures: [
        ['May 1568', 'Mary crosses the Solway Firth into Cumbria begging for English help'],
        ['1566', 'Birth of Prince James VI, giving Mary a healthy male heir'],
        ['Oct 1568', 'York and Westminster inquiry opens over the Casket Letters'],
        ['Sept 1569', 'Norfolk sent to the Tower after Dudley reveals the marriage plot'],
      ],
      sequence: [
        ['1565–1567', 'Mary marries Darnley, bears James, and Darnley dies in the Kirk o’ Field blast (Feb 1567).'],
        ['July 1567', 'Captured at Lochleven Castle, Mary is forced to abdicate in favour of infant James.'],
        ['May 1568', 'Defeated at Langside, Mary escapes by fishing boat into England seeking aid.'],
        ['1568–1569', 'Inquiry reaches no verdict; Norfolk marriage scheming sparks northern revolt fears.'],
      ],
      workshop: {
        meta: 'Edexcel Paper 2B · Q1(a) & Q1(b) · 2 + 2 Marks · 6 Mins',
        devNoteTitle: 'Why 1 / 2 Caps',
        devNote: 'States a true point about Mary and Elizabeth, yet misses an exact anchor such as the York inquiry, Margaret Tudor, or James VI.',
        topNoteTitle: 'Why 2 / 2 Wins',
        topNote: 'Matches one clear feature with sharp 1568–69 detail — proving secure knowledge in just two lines.',
        extTitle: 'Plan Q2 (12 marks) in Your Exercise Book',
        extSteps: [
          'Build <strong>three aspects</strong> on challenges to the 1559 Settlement: Puritans, English Catholics, and foreign pressure.',
          'Cite exact proof: <em>37 London ministers (1566)</em>, <em>Church papists</em>, and <em>Alba’s 10,000 troops (1567)</em>.',
          'Explain <em>how</em> each group threatened uniformity — never just retell the story.',
        ],
      },
    },

    5: {
      yearTag: '1569–1587',
      runningRight: 'Plots, Spies & Execution',
      whyItMatters:
        'Beale’s eyewitness sketch of Fotheringhay shows the dramatic climax of eighteen years of Catholic conspiracy — after 1587, English plots faded while Philip II prepared to invade.',
      inFigures: [
        ['4,600', 'Northern rebels marching under Catholic banners in November 1569'],
        ['~450', 'Rebels executed across the north after the revolt collapsed'],
        ['£20 / month', 'Harsh new recusancy fine set by Parliament in 1581'],
        ['8 Feb 1587', 'Date Mary, Queen of Scots was beheaded at Fotheringhay Castle'],
      ],
      sequence: [
        ['Nov 1569', 'Northern Earls take Durham Cathedral and restore Mass before retreating in winter.'],
        ['1570–1571', 'Pope Pius V issues the 1570 Papal Bull; Ridolfi Plot traps the Duke of Norfolk.'],
        ['1583–1585', 'Throckmorton Plot foiled; Parliament passes the Act for the Queen’s Safety.'],
        ['1586–1587', 'Walsingham cracks Mary’s coded Babington letters; executed 8 February 1587.'],
      ],
      workshop: {
        meta: 'Edexcel Paper 2B · Q2 Explain Why · 12 Marks · 18 Mins',
        devNoteTitle: 'Why It Caps at 4 / 12',
        devNote: 'Knows Mary was executed for plotting against Elizabeth, yet omits exact proof such as Gilbert Gifford, Thomas Phelippes, the 17 July 1586 reply, the 1585 Act, and Spain’s invasion threat.',
        topNotes: [
          ['Aspect 1 · Proven Treason', 'Contrasts <em>1571/1583</em> with Mary’s written <em>17 July 1586</em> reply under the <em>1585 Act for the Queen’s Safety</em> to explain direct guilt.'],
          ['Aspect 2 · Walsingham’s Proof', 'Tracks <em>Chartley Hall beer barrels</em>, <em>Gilbert Gifford</em>, and <em>Thomas Phelippes</em> to show how spies overcame Elizabeth’s hesitation.'],
        ],
        yourTurnSteps: [
          'Build a <strong>3rd aspect</strong> on the wider foreign threat: open war with Spain from <em>1585</em> and the <em>1570 Papal Bull</em>.',
          'Show why keeping Mary alive gave Philip II and English rebels a <strong>ready-made Catholic heir</strong>.',
          'Close by linking Mary’s execution back to national security in <em>1586–87</em>.',
        ],
      },
    },

    6: {
      yearTag: '1569–1585',
      runningRight: 'Drake & Anglo-Spanish Rivalry',
      whyItMatters:
        'Treasure raids angered Philip II for over a decade, yet Elizabeth hesitated to declare war until Spain threatened the Channel ports directly opposite the Thames.',
      inFigures: [
        ['1568', 'Spanish ambush of Hawkins and Drake at San Juan de Ulúa'],
        ['£400,000', 'Estimated Spanish silver and plunder carried home by Drake in 1580'],
        ['April 1581', 'Elizabeth knights Drake aboard the Golden Hind at Deptford'],
        ['7,400', 'English troops promised to Dutch rebels under the Treaty of Nonsuch'],
      ],
      sequence: [
        ['1568–1572', 'San Juan de Ulúa ambush sparks revenge raids; Drake strikes Panama silver trains.'],
        ['1577–1580', 'Drake sails around South America into Spain’s unguarded Pacific Ocean.'],
        ['1580–1581', 'Philip II seizes Portugal; Elizabeth defies Spain by knighting Drake publicly.'],
        ['1584–1585', 'William of Orange killed; Treaty of Joinville unites Spain and France’s Catholic League.'],
      ],
      workshop: {
        meta: 'Edexcel Paper 2B · Q3 How Far Do You Agree · 16 Marks · 26 Mins',
        devNoteTitle: 'Why It Caps at 5 / 16',
        devNote: 'Recalls Drake raiding treasure ships, yet treats rivalry as one-sided piracy and overlooks religion and the Netherlands crisis.',
        topNotes: [
          ['Aspect 1 · Commercial Raids', 'Traces <em>San Juan de Ulúa (1568)</em> to <em>£400,000 plunder</em> and <em>knighting Drake (1581)</em> to show why Spain viewed England as pirate-backed.'],
          ['Aspect 2 · Religious Clash', 'Pairs the <em>1570 Papal Bull</em> and <em>1584 Mendoza expulsion</em> with England sheltering Dutch Sea Beggars to prove deepening distrust.'],
        ],
        yourTurnSteps: [
          'Write a <strong>3rd aspect on the Netherlands (1584–85)</strong>: <em>William of Orange’s murder</em>, <em>Joinville</em>, and <em>Nonsuch</em>.',
          'Explain why Channel ports opposite London posed a sharper danger than Caribbean silver raids.',
          'End with a <strong>clear judgement</strong> answering whether trade rivalry or Netherlands security triggered war.',
        ],
      },
    },

    7: {
      yearTag: '1585–1588',
      runningRight: 'Netherlands War & Cadiz Raid',
      whyItMatters:
        'Signing Nonsuch crossed the point of no return — while Dudley’s campaign struggled in Flanders, Drake’s daring strike on Cadiz bought England twelve crucial months to prepare.',
      inFigures: [
        ['10 Aug 1585', 'Treaty of Nonsuch commits 7,400 English troops to Dutch rebels'],
        ['Jan 1586', 'Dudley accepts the Governor-General title without royal consent'],
        ['30 ships', 'Spanish vessels destroyed by Drake inside Cadiz harbour (April 1587)'],
        ['12 months', 'Vital delay gained before Philip II launched the Armada in 1588'],
      ],
      sequence: [
        ['Aug 1585', 'Elizabeth signs the Treaty of Nonsuch; Philip II seizes English merchant ships.'],
        ['Jan 1586', 'Robert Dudley angers Elizabeth by accepting title of Governor-General in Flanders.'],
        ['1586–1587', 'Underfunded Dutch campaign stalls; English captains betray Deventer and Zutphen.'],
        ['April 1587', 'Drake raids Cadiz harbour, burning 30 ships and seasoned barrel wood, delaying the Armada by a year.'],
      ],
      workshop: {
        meta: 'Edexcel Paper 2B · Q1(a) & Q1(b) · 2 + 2 Marks · 6 Mins',
        devNoteTitle: 'Why 1 / 2 Caps',
        devNote: 'Mentions Cadiz or the Netherlands broadly, without naming exact figures like 30 ships, 7,400 troops, or the 1585 treaty.',
        topNoteTitle: 'Why 2 / 2 Wins',
        topNote: 'Pairs each distinct feature cleanly with sharp 1585–87 detail, earning 2/2 in two crisp sentences.',
        extTitle: 'Plan Q3 (16 marks) in Your Exercise Book',
        extSteps: [
          'Evaluate <strong>Dudley’s Governor-General title (1586)</strong> against <strong>Nonsuch (1585)</strong> and <strong>1587 shocks</strong> (Mary + Cadiz).',
          'Weigh which event actually flipped cold tension into a full-scale invasion order.',
          'Draft a <strong>3-sentence verdict</strong> stating your exact criterion (e.g. direct trigger vs deepening anger).',
        ],
      },
    },

    8: {
      yearTag: '1588',
      runningRight: 'The Spanish Armada Campaign',
      whyItMatters:
        'Victory in 1588 was never luck alone — flawed Spanish rendezvous plans, faster race-built English gunnery, midnight fireships, and Atlantic storms combined in sequence.',
      inFigures: [
        ['130 ships', 'Huge Spanish Armada carrying 30,000 men under Medina Sidonia'],
        ['27,000', 'Veteran Spanish troops waiting under Parma in Flanders'],
        ['8 fireships', 'Blazing English vessels drifted into Calais roads on 7 August 1588'],
        ['~67 ships', 'Limped back to Spain after 25+ wrecked off Scotland and Ireland'],
      ],
      sequence: [
        ['May–Jul 1588', 'Armada sails from Lisbon into the Channel; tight crescent resists early skirmishes.'],
        ['6–7 Aug 1588', 'Stranded off Calais waiting for Parma; eight English fireships scatter the fleet.'],
        ['8 Aug 1588', 'Eight hours of close broadsides at Gravelines wreck five ships and scatter Spain north.'],
        ['Aug–Sep 1588', 'Atlantic gales smash 25+ anchorless ships along Scotland and western Ireland.'],
      ],
      workshop: {
        meta: 'Edexcel Paper 2B · Q2 Explain Why · 12 Marks · 18 Mins',
        devNoteTitle: 'Why It Caps at 4 / 12',
        devNote: 'Mentions faster ships, Parma’s army, and storms correctly, but skips exact numbers, gun-carriage differences, and Parma’s lack of a deep-water port.',
        topNotes: [
          ['Aspect 1 · Flawed Spanish Plan', 'Connects <em>130 ships</em> and <em>Parma’s 27,000 troops</em> directly to missing deep-water ports and Dutch blockaders at Calais.'],
          ['Aspect 2 · Ships & Tactics', 'Pairs <em>four-wheeled gun carriages</em> and <em>eight fireships (7 Aug)</em> with <em>Gravelines broadsides (8 Aug)</em> to show cause and effect.'],
        ],
        yourTurnSteps: [
          'Write a <strong>3rd aspect on weather</strong>: the <em>‘Protestant Wind’</em> forcing anchorless ships north around Ireland.',
          'Cite exact figures: <em>25+ shipwrecks</em>, <em>faulty charts</em>, and roughly <em>67 ships returning</em>.',
          'Link weather back to battle: Gravelines broke the fleet <em>first</em>; storms finished it off.',
        ],
      },
    },

    9: {
      yearTag: '1558–1588',
      runningRight: 'Education, Sport & Theatre',
      whyItMatters:
        'Elizabethan culture mirrored strict Tudor class lines — more boys gained Latin schooling and crowds flocked to London playhouses, yet poorer children and most girls stayed largely excluded.',
      inFigures: [
        ['30%', 'Approximate share of Elizabethan men able to read and write by the 1580s'],
        ['10%', 'Approximate share of Elizabethan women able to read and write by the 1580s'],
        ['70+', 'New town grammar schools founded across the 1560s and 1570s'],
        ['1576', 'Year James Burbage opened The Theatre in Shoreditch, London'],
      ],
      sequence: [
        ['1560s–1570s', 'Over seventy new grammar schools open, funded by guilds and wealthy merchants.'],
        ['1570', 'Roger Ascham’s Scholemaster champions gentler humanist teaching over beatings.'],
        ['1572', 'Parliament requires travelling actors to carry a nobleman’s licence to perform.'],
        ['1576–1587', 'The Theatre, Curtain, and Rose boom despite Puritan protests and plague fears.'],
      ],
      workshop: {
        meta: 'Edexcel Paper 2B · Q1(a) & Q1(b) · 2 + 2 Marks · 6 Mins',
        devNoteTitle: 'Why 1 / 2 Caps',
        devNote: 'Describes sport or home teaching in general terms, missing class examples like deer-park hunting, noble tutors, or dame schools.',
        topNoteTitle: 'Why 2 / 2 Wins',
        topNote: 'Links one crisp feature directly to an accurate social example, locking full marks cleanly.',
        extTitle: 'Plan Q3 (16 marks) in Your Exercise Book',
        extSteps: [
          'Compare <strong>London’s theatre boom (1576+)</strong> against <strong>sports divided by class</strong> (hunting/real tennis vs football/bear-baiting).',
          'Add a <strong>3rd aspect</strong> on Puritan opposition, plague closures, or who could afford admission (1 penny groundlings).',
          'Weigh reach: did theatres change more lives than village and noble sports?',
        ],
      },
    },

    10: {
      yearTag: '1558–1588',
      runningRight: 'Poverty, Attitudes & Poor Laws',
      whyItMatters:
        'Harman’s famous 1567 woodcut reflects real Tudor fear of roaming beggars — yet Parliament slowly learned that harsh whipping alone could not cure rising population, harvest failures, and cloth slumps.',
      inFigures: [
        ['3m → ~4m', 'Rapid English population growth between 1558 and 1588'],
        ['80%+', 'Share of English exports made up by woollen cloth'],
        ['1572', 'Vagabonds Act creates compulsory parish poor rates alongside ear-boring'],
        ['1576', 'Poor Relief Act provides wool, flax, and hemp work for the able-bodied'],
      ],
      sequence: [
        ['1558–1570s', 'Growing population, bad harvests, enclosure, and Antwerp slumps squeeze wages.'],
        ['1563', 'Poor Relief Act sets fines for officials/refusers over alms; Statute of Artificers caps wages.'],
        ['1572', 'Vagabonds Act sets a compulsory local poor rate, register, and harsh vagrancy penalties.'],
        ['1576', 'Poor Relief Act separates able-bodied unemployed from idle rogues using Bridewells.'],
      ],
      workshop: {
        meta: 'Edexcel Paper 2B · Q3 How Far Do You Agree · 16 Marks · 26 Mins',
        devNoteTitle: 'Why It Caps at 5 / 16',
        devNote: 'Notes rising prices and sheep farming, yet skips exact figures, population pressure, and the limits of charity.',
        topNotes: [
          ['Aspect 1 · Economic Squeezes', 'Pairs <em>80% cloth exports</em> with <em>Antwerp trade slumps</em> and <em>sheep enclosure</em> to show why village jobs disappeared.'],
          ['Aspect 2 · Population Surge', 'Uses the jump from <em>3 million to nearly 4 million</em> to explain rising food prices and strained town housing.'],
        ],
        yourTurnSteps: [
          'Add a <strong>3rd aspect</strong> on weak relief systems or fear of vagabondage (no permanent parish rate before <em>1572</em>).',
          'Do <strong>NOT</strong> cite the <em>1601 Poor Law</em> — stay strictly inside Edexcel’s 1558–88 window.',
          'Conclude by judging whether economic shocks or population growth drove poverty most deeply.',
        ],
      },
    },

    11: {
      yearTag: '1558–1588',
      runningRight: 'Navigation, Trade & Drake',
      whyItMatters:
        'Sleek race-built galleons built for trade and ocean raiding transformed England from a small island kingdom into a serious Atlantic naval power within one generation.',
      inFigures: [
        ['1569', 'Year Gerardus Mercator published his flat world navigation map'],
        ['1577–80', 'Years of Drake’s complete circumnavigation around the globe'],
        ['£400,000', 'Spanish silver and treasure carried home aboard the Golden Hind'],
        ['4,700%', 'Estimated profit return paid out to Drake’s royal and merchant backers'],
      ],
      sequence: [
        ['1560s–1570s', 'Brass astrolabes, quadrants, Mercator’s 1569 map, and lateen sails reshape sailing.'],
        ['1570s', 'Hawkins builds agile race-built galleons; merchants hunt fresh cloth markets abroad.'],
        ['1577–1580', 'Drake survives Magellan’s Strait, raids Peru and Mexico, and crosses the Pacific.'],
        ['April 1581', 'Elizabeth knights Drake at Deptford, fuelling both pride and Spanish fury.'],
      ],
      workshop: {
        meta: 'Edexcel Paper 2B · Q2 Explain Why · 12 Marks · 18 Mins',
        devNoteTitle: 'Why It Caps at 4 / 12',
        devNote: 'Calls Drake’s voyage important for gold and prestige, without adding exact figures, ship losses, or diplomatic fallout.',
        topNotes: [
          ['Aspect 1 · Vast Treasure', 'Pairs <em>£400,000 Spanish silver</em> and <em>4,700% investor returns</em> with Crown debt relief to prove financial impact.'],
          ['Aspect 2 · Sea-Power Prestige', 'Links surviving Pacific winds and new global charts directly to inspiring later voyages like Roanoke.'],
        ],
        yourTurnSteps: [
          'Build a <strong>3rd aspect on Spain</strong>: <em>Philip II’s fury</em>, Drake’s <em>1581 knighthood</em>, and worsening distrust.',
          'Remember: Magellan’s crew (1519–22) went first — call Drake the <strong>first Englishman</strong>.',
          'End by tying Drake’s significance directly to the slide towards war after <em>1581</em>.',
        ],
      },
    },

    12: {
      yearTag: '1584–1590',
      runningRight: 'Raleigh, Roanoke & Virginia',
      whyItMatters:
        'John White’s 1585 watercolour preserves rare eyewitness respect for Algonquian society — balancing English colonising ambitions with the Indigenous people who already lived there.',
      inFigures: [
        ['1584', 'Elizabeth grants Raleigh a royal patent (he never sailed himself)'],
        ['108 men', 'First colony left on Roanoke Island under Ralph Lane in 1585'],
        ['115', 'Men, women, and children in John White’s 1587 family settlement'],
        ['Aug 1590', 'Delayed relief arrives to find Roanoke empty — only “CROATOAN” carved'],
      ],
      sequence: [
        ['March 1584', 'Raleigh wins his patent; Amadas and Barlowe bring Manteo and Wanchese to London.'],
        ['Summer 1585', 'Grenville’s flagship The Tiger grounds at Wokokon, spoiling seed corn and salt.'],
        ['June 1586', 'After drought and conflict over a silver cup, Drake evacuates Lane’s surviving settlers.'],
        ['1587–1590', 'White’s 115 settlers stay behind; Armada delays rescue until August 1590.'],
      ],
      workshop: {
        meta: 'Edexcel Paper 2B · Q3 How Far Do You Agree · 16 Marks · 26 Mins',
        devNoteTitle: 'Why It Caps at 5 / 16',
        devNote: 'Mentions merchants and Spanish rivalry only broadly, skipping Raleigh’s patent, exact 1585–87 dates, and developed analysis.',
        topNotes: [
          ['Aspect 1 · Expanding Trade', 'Connects disrupted <em>Antwerp cloth markets</em> to demand for American timber, dyes, and new buyers to show economic pull.'],
          ['Aspect 2 · Rivalry with Spain', 'Links <em>Spanish silver routes</em> and a privateering base near the West Indies to why 1584–85 urgency grew sharply.'],
        ],
        yourTurnSteps: [
          'Write a <strong>3rd aspect on Raleigh’s ambition</strong> — note he <em>financed</em> the voyages but <strong>never sailed to Virginia</strong>.',
          'Add precise names: <em>Manteo &amp; Wanchese</em>, <em>Thomas Harriot</em>, <em>Ralph Lane</em>, or <em>John White</em>.',
          'Conclude by weighing trade hopes against anti-Spanish strategy in the crisis of <em>1584–85</em>.',
        ],
      },
    },
  },
};
