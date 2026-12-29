/**
 * eee_workbook_master_data.cjs
 *
 * Canonical Single Source of Truth for Early Elizabethan England, 1558–88
 * (Pearson Edexcel GCSE History Paper 2, Option B4 — 1HI0/B4).
 *
 * Drives in 1-to-1 parity:
 *  1. Printed Pupil Workbooks (3 x 16-page A4 saddle-stitch booklets: KT1, KT2, KT3; zero combined master)
 *  2. Page-Matched Teacher Mark Schemes & Grade 9 WAGOLLs (HTML + PDF)
 *  3. Standalone Classroom Projection Mini-Mocks (HTML QP + MS)
 *  4. Web App Interactive Lessons (`data/eee.json`, `public/data/eee.json`, `database.json`, `units/eee/data.js`)
 *
 * Strict Edexcel 1HI0/B4 Exam Rules Enforced:
 *  - Total Paper Marks: 32 (Q1a [2m] + Q1b [2m] = 4m; Q2 Explain why = 12m; Q3/Q4 How far agree = 16m, ZERO SPaG)
 *  - 100% Verbatim Specification Stems: Every Q1, Q2, and Q3/Q4 stem uses literal phrases from `1HI0/B4`.
 *  - Bottom 2x5 (10-Term) Shuffled Spec Word Bank on every Lesson Left (Verso) Page (120 terms total).
 */

const EEE_BOOKLETS = {
  KT1: {
    id: 'KT1',
    keyTopicNum: 1,
    totalPages: 12,
    dateRange: '1558–1569',
    title: 'Key Topic 1: Queen, Government and Religion, 1558–69',
    subtitle: 'Accession Crisis, The 1559 Religious Settlement, Puritan & Catholic Challenges, and Mary, Queen of Scots',
    footerQuip: 'Early Elizabethan England, 1558–88 • Key Topic 1 Pupil Workbook (1HI0/B4)',
    cover: {
      src: '../../images/elizabeth_coronation_robes.jpg',
      alt: 'Coronation Portrait of Queen Elizabeth I wearing cloth-of-gold robes trimmed with ermine and holding the sceptre and orb, c. 1600 after 1559 original',
      photographer: 'Unknown English Artist',
      date: '1559 (c. 1600 copy)',
      repository: 'National Portrait Gallery, London (NPG 2607)',
      title: 'Queen Elizabeth I (‘The Coronation Portrait’, 1559)',
      caption:
        'Crowned at Westminster Abbey on 15 January 1559, twenty-five-year-old Elizabeth used rich royal symbolism to project divinely ordained authority over a bankrupt and religiously divided realm.',
      cmeHeroHeightMm: 64,
      hubUrl: 'https://historystep.co.uk/?view=lessons&unit=eee&lesson=kt1.1-accession-1558',
      clues: [
        'Cloth-of-gold mantle trimmed with white ermine fur, projecting divine-right majesty.',
        'Sceptre and sovereign orb held firmly to assert legitimate rule despite her gender.',
        'Loose flowing hair beneath the imperial state crown — symbol of a virgin queen.',
      ],
      hingeQuestion:
        'Why was projecting unquestionable divine-right authority at her January 1559 coronation vital for a twenty-five-year-old unmarried Protestant queen?',
    },
    lessons: [
      {
        code: 'KT 1.1',
        num: 1,
        appLessonId: 'lesson_1_1',
        slug: 'kt1.1-accession-1558',
        aliases: ['kt1.1-accession-1558', 'kt1.1', 'lesson_1_1'],
        pages: 'pp. 4–5',
        textbookSpread: 'Textbook pp. 4–5',
        title: 'The Situation on Elizabeth’s Accession, 1558',
        enquiryQuestion:
          'Why was Elizabeth’s position so insecure at home and abroad in 1558?',
        qrUrl: 'https://historystep.co.uk/?view=lessons&unit=eee&lesson=kt1.1-accession-1558',
        vocabBank: [
          'Privy Council',
          'Calais',
          '£300,000',
          'Anne Boleyn',
          'Justices of the Peace',
          'William Cecil',
          'Auld Alliance',
          'patronage',
          'Antwerp',
          'Lords Lieutenant',
        ],
        stages: [
          {
            date: '17 NOV 1558',
            questionHeading: 'Why did inherited debt and foreign loans create a crisis in 1558?',
          },
          {
            date: 'NOV–DEC 1558',
            questionHeading: 'How did Elizabeth use patronage and factions to control her court?',
          },
          {
            date: 'DEC 1558',
            questionHeading: 'Why did doubts over gender, marriage, and legitimacy threaten rule?',
          },
          {
            date: 'JAN–MAY 1559',
            questionHeading: 'Why did the Crown rely on Parliament and unpaid local gentry?',
          },
          {
            date: '1559–1560',
            questionHeading: 'Why did losing Calais and the Auld Alliance create encirclement?',
          },
        ],
        q1: {
          stem: 'Describe one feature of the French threat in 1558.',
          clue: 'Feature (1m) + specific supporting detail such as Calais, the Auld Alliance, or Mary Stuart’s claim (1m).',
          wagoll:
            'One feature of the French threat in 1558 was the strategic encirclement of England through France’s traditional Auld Alliance with Scotland. Battle-hardened French garrison troops were stationed along the Scottish border under Regent Mary of Guise while England had just lost Calais in January 1558, exposing the realm to a two-front Catholic invasion.',
        },
        extended: {
          type: 'explain_12',
          questionNum: '2',
          tariff: 'Question 2: Explain Why [12 Marks]',
          shortLabel: 'Q2 Why',
          marks: 12,
          stem: 'Explain why Elizabeth faced challenges on becoming queen in 1558.',
          stimulus: ['Elizabeth’s legitimacy', 'Financial weaknesses'],
          wagoll:
            'First, Elizabeth’s disputed legitimacy posed an immediate dynastic challenge in 1558 because devout Catholics rejected Henry VIII’s divorce from Catherine of Aragon and his 1533 marriage to Anne Boleyn. Under Roman Catholic canon law—and Henry VIII’s own 1536 Act of Succession passed after Anne Boleyn’s execution—strict Catholics viewed Elizabeth as illegitimate. Consequently, Catholic powers promoted her cousin Mary, Queen of Scots, married to the French Dauphin Francis, as England’s rightful Catholic monarch, encouraging Mary to quarter England’s royal coat of arms.\n\nSecond, severe financial weaknesses crippled the Crown’s capacity to defend or govern England securely. Elizabeth inherited a £300,000 debt from Mary I’s French war against ordinary royal revenue of roughly £286,000 a year, worsened by currency debasement and high-interest 14% loans on the Antwerp money market. Because asking Parliament for extraordinary taxation risked rebellion, debt left Elizabeth short of funds to equip armies, repair forts, or reward loyalty.\n\nFinally, foreign encirclement coincided with sixteenth-century doubts over Elizabeth’s gender and the succession. Having lost Calais in January 1558, England faced French garrisons in Scotland under Regent Mary of Guise via the Auld Alliance, threatening a two-front Catholic invasion. Simultaneously, patriarchal belief in the Great Chain of Being—sharpened by Mary I’s troubled reign—made elites distrust a woman ruling alone, while twenty-five-year-old unmarried Elizabeth lacked a Protestant heir yet risked noble faction or foreign domination if she married.',
        },
      },
      {
        code: 'KT 1.2',
        num: 2,
        appLessonId: 'lesson_1_2',
        slug: 'kt1.2-religious-settlement',
        aliases: ['kt1.2-religious-settlement', 'kt1.2', 'lesson_1_2'],
        pages: 'pp. 6–7',
        textbookSpread: 'Textbook pp. 6–7',
        title: 'The ‘Settlement’ of Religion, 1559',
        enquiryQuestion:
          'How did Elizabeth’s 1559 Religious Settlement try to unite a divided country?',
        qrUrl: 'https://historystep.co.uk/?view=lessons&unit=eee&lesson=kt1.2-religious-settlement',
        vocabBank: [
          'Supreme Governor',
          'recusants',
          'Marian exiles',
          'Royal Injunctions',
          'Act of Supremacy',
          'Church courts',
          'Book of Common Prayer',
          'visitations',
          'Act of Uniformity',
          'Oath of Supremacy',
        ],
        stages: [
          {
            date: 'NOV 1558–JAN 1559',
            questionHeading: 'Why did England’s religious divisions require a cautious compromise?',
          },
          {
            date: 'MAY 1559',
            questionHeading: 'Why did Elizabeth adopt the title ‘Supreme Governor’ under Supremacy?',
          },
          {
            date: 'MAY 1559',
            questionHeading: 'How did the Act of Uniformity balance Protestant and Catholic worship?',
          },
          {
            date: 'SUMMER 1559',
            questionHeading: 'How did the 57 Royal Injunctions regulate local parish worship?',
          },
          {
            date: '1559–1560s',
            questionHeading: 'How did visitations and the Church of England enforce daily order?',
          },
        ],
        q1: {
          stem: 'Describe one feature of the role of the Church of England in society.',
          clue: 'Feature (1m) + specific factual detail such as Church courts, parish charity, or preaching obedience (1m).',
          wagoll:
            'One feature of the role of the Church of England in society was enforcing moral discipline and royal obedience through local Church courts. These ecclesiastical courts supervised everyday community behaviour by prosecuting slander, adultery, non-attendance at Sunday worship, and disputes over wills and marriage contracts.',
        },
        extended: {
          type: 'explain_12',
          questionNum: '2',
          tariff: 'Question 2: Explain Why [12 Marks]',
          shortLabel: 'Q2 Why',
          marks: 12,
          stem: 'Explain why Elizabeth’s religious settlement (1559) took the form it did in 1559.',
          stimulus: ['Religious divisions in 1558', 'The French threat'],
          wagoll:
            'First, Elizabeth’s 1559 religious settlement took the form of a Protestant ‘middle way’ to heal deep 1558 domestic divisions without provoking civil war. Whereas London, East Anglia, and Marian exiles returning from Geneva demanded radical reform, most rural northern and western parishes—and twenty-six Marian bishops in the House of Lords—favoured traditional Catholicism. Consequently, Elizabeth paired Protestant doctrine with reassuring continuity: taking the title ‘Supreme Governor’ rather than ‘Supreme Head’, fusing the 1549 and 1552 communion wordings in the Book of Common Prayer, keeping clergy vestments, and capping Sunday recusancy fines at 12 pence (one shilling).\n\nSecond, dangerous foreign threats in 1558–59 deterred an aggressively anti-Catholic settlement that might unite Catholic powers against England. Having lost Calais, England faced French troops in Scotland backing Mary, Queen of Scots’ Catholic claim, while needing King Philip II of Spain’s diplomatic neutrality before the Treaty of Cateau-Cambrésis in April 1559. Retaining church ornaments, bishops, and moderate penalties reassured Philip II that England had rejected Calvinist extremism, averting a Catholic crusade.\n\nFinally, Elizabeth’s personal tastes and defence of the royal prerogative shaped the Church’s structure. Favouring dignified ceremony, choral music, and hierarchy over Puritan congregational equality, she insisted bishops govern beneath the Crown. Enforcing the Oath of Supremacy and fifty-seven Royal Injunctions enabled Elizabeth and William Cecil to control every English pulpit while requiring outward conformity rather than persecuting private conscience.',
        },
      },
      {
        code: 'KT 1.3',
        num: 3,
        appLessonId: 'lesson_1_3',
        slug: 'kt1.3-puritan-catholic-challenges',
        aliases: ['kt1.3-puritan-catholic-challenges', 'kt1.3', 'lesson_1_3'],
        pages: 'pp. 8–9',
        textbookSpread: 'Textbook pp. 8–9',
        title: 'Challenge to the Religious Settlement, 1559–69',
        enquiryQuestion:
          'Why did opposition from Puritan zealots and Catholic traditionalists test Elizabeth’s middle way during the 1560s?',
        qrUrl: 'https://historystep.co.uk/?view=lessons&unit=eee&lesson=kt1.3-puritan-catholic-challenges',
        vocabBank: [
          'Vestments Controversy',
          'foreign powers',
          'Genoese Loan',
          'Puritans',
          'Duke of Alba',
          'surplice',
          'Matthew Parker',
          'crucifix',
          'Pope Pius V',
          'Counter-Reformation',
        ],
        stages: [
          {
            date: 'Puritan Objections',
            questionHeading: 'Why did Puritan demands over crucifixes challenge royal authority?',
          },
          {
            date: 'Vestments Crisis',
            questionHeading: 'How did Archbishop Parker defeat Puritan defiance over vestments?',
          },
          {
            date: 'Catholic Recusants',
            questionHeading: 'Why did most English Catholics conform outwardly in the early 1560s?',
          },
          {
            date: 'France & Netherlands',
            questionHeading: 'Why did Alba’s Spanish army in the Netherlands alarm the Privy Council?',
          },
          {
            date: 'Spanish Bullion Clash',
            questionHeading: 'How did seizing the Genoese Loan strain relations with Catholic Spain?',
          },
        ],
        q1: {
          stem: 'Describe one feature of the Puritan challenge to the religious settlement.',
          clue: 'Feature (1m) + specific factual detail such as crucifixes or the 1566 Vestments Controversy (1m).',
          wagoll:
            'One feature of the Puritan challenge was fierce opposition to traditional clerical vestments such as the white linen surplice, which Puritans condemned as ‘rags of Rome’. When Archbishop Matthew Parker enforced uniformity through his 1566 Book of Advertisements, 37 London Puritan ministers refused to conform and were dismissed from their livings.',
        },
        extended: {
          type: 'essay_16',
          questionNum: '3',
          tariff: 'Question 3: Evaluative Essay [16 Marks — Zero SPaG]',
          shortLabel: 'Q3 Agree',
          marks: 16,
          stem: '‘The Catholic challenge was a greater threat to Elizabeth’s religious settlement than the Puritan challenge in the years 1559–69.’ How far do you agree? Explain your answer.',
          stimulus: ['The role of the Catholic nobility', 'The Puritan challenge'],
          wagoll:
            'Between 1559 and 1569, the Catholic challenge posed a substantially greater threat to Elizabeth’s religious settlement than the Puritan challenge because Catholic opposition combined powerful northern aristocratic armies, a rival claimant to the throne, and dangerous foreign powers, whereas Puritans lacked foreign backing or any desire to depose the Queen.\n\nOn the one hand, the Catholic challenge carried mortal political and military danger, particularly in the late 1560s. Roughly one-third of the English nobility and gentry—concentrated in the north under ancient magnates like the Earls of Northumberland and Westmorland—remained loyal to Catholicism, sheltering Catholic priests while lax local JPs ignored recusancy. Although the Papacy issued no immediate excommunication in 1559–65, international Catholic pressure escalated sharply after 1567 when Philip II sent the Duke of Alba with 10,000 veteran Spanish troops to crush Protestants in the nearby Netherlands and Elizabeth seized the £85,000 Genoese Loan in 1568. Once Catholic Mary, Queen of Scots fled to England in May 1568, northern Catholic earls gained a legitimate figurehead, culminating in armed insurrection in November 1569 where rebels tore up English Bibles and celebrated Latin Mass in Durham Cathedral.\n\nOn the other hand, Puritans mounted vocal clerical opposition inside the Church of England during the early 1560s. Returning Protestant exiles influenced by John Calvin demanded the removal of ‘popish’ ornaments: Puritan bishops threatened to resign until Elizabeth removed the silver crucifix from her Royal Chapel. Friction peaked in the 1566 Vestments Controversy when clergy refused to wear the white surplice; however, when Archbishop Matthew Parker dismissed 37 non-conforming London preachers, most Puritans reluctantly conformed.\n\nOverall, I strongly agree with the statement. While Puritans noisily challenged church ceremony, they remained fiercely loyal to a Protestant Queen because replacing Elizabeth meant Catholic rule. Conversely, the Catholic challenge possessed noble militias, papal sympathy, Alba’s nearby Spanish army, and Mary Stuart’s rival claim—making it a far graver threat to both the settlement and Elizabeth’s crown by 1569.',
        },
      },
      {
        code: 'KT 1.4',
        num: 4,
        appLessonId: 'lesson_1_4',
        slug: 'kt1.4-mary-queen-of-scots',
        aliases: ['kt1.4-mary-queen-of-scots', 'kt1.4', 'lesson_1_4'],
        pages: 'pp. 10–11',
        textbookSpread: 'Textbook pp. 10–11',
        title: 'The Problem of Mary, Queen of Scots, 1568–69',
        enquiryQuestion:
          'Why was Mary, Queen of Scots such a dangerous problem for Elizabeth from 1568?',
        qrUrl: 'https://historystep.co.uk/?view=lessons&unit=eee&lesson=kt1.4-mary-queen-of-scots',
        vocabBank: [
          'Casket Letters',
          'Lord Darnley',
          'Margaret Tudor',
          'Langside',
          'abdicate',
          'Duke of Norfolk',
          'house arrest',
          'James VI',
          'Earl of Bothwell',
          'York',
        ],
        stages: [
          {
            date: '1560–1565',
            questionHeading: 'Why did Mary Stuart’s Tudor bloodline threaten Elizabeth’s throne?',
          },
          {
            date: 'FEB 1567',
            questionHeading: 'How did Lord Darnley’s murder and Bothwell’s marriage destroy Mary’s rule?',
          },
          {
            date: '1567–1568',
            questionHeading: 'Why did Mary’s defeat at Langside and flight to England trap Elizabeth?',
          },
          {
            date: 'OCT 1568–JAN 1569',
            questionHeading: 'Why did the 1568–69 inquiry over the Casket Letters reach no verdict?',
          },
          {
            date: '1569',
            questionHeading: 'How did Mary’s captivity spark the 1569 Norfolk marriage conspiracy?',
          },
        ],
        q1: {
          stem: 'Describe one feature of relations between Elizabeth and Mary, Queen of Scots, in the years 1568–69.',
          clue: 'Feature (1m) + specific factual detail such as house arrest, the York Inquiry, or the Casket Letters (1m).',
          wagoll:
            'One feature of relations between Elizabeth and Mary in 1568–69 was Elizabeth’s decision to detain Mary under guarded house arrest while convening the York and Westminster Inquiry (October 1568–January 1569). By examining the disputed Casket Letters without passing a formal guilty or innocent verdict, Elizabeth avoided restoring Mary to Scotland while keeping her neutralised in English custody.',
        },
        extended: {
          type: 'essay_16',
          questionNum: '3',
          tariff: 'Question 3: Evaluative Essay [16 Marks — Zero SPaG]',
          shortLabel: 'Q3 Agree',
          marks: 16,
          stem: '‘Mary, Queen of Scots’ claim to the English throne was the main problem in relations between Elizabeth and Mary in the years 1568–69.’ How far do you agree? Explain your answer.',
          stimulus: ['Mary’s arrival in England (1568)', 'The Catholic nobility'],
          wagoll:
            'Mary, Queen of Scots’ legitimate Catholic claim to the English throne was indeed the underlying root problem in relations between the two queens in 1568–69, because without that hereditary claim neither her arrival in England nor English noble conspiracies would have endangered Elizabeth’s crown.\n\nFirst, Mary’s dynastic bloodline made her uniquely dangerous. As the granddaughter of Henry VIII’s elder sister Margaret Tudor, Mary possessed an unimpeachable legitimate Tudor pedigree, whereas Roman Catholics regarded Elizabeth as the illegitimate daughter of Anne Boleyn. Unlike Elizabeth, Mary had also given birth to an heir (James VI) in 1566. Consequently, Catholic Europe and English traditionalists viewed Mary not merely as a neighbouring monarch, but as the rightful Catholic alternative waiting to replace Elizabeth.\n\nSecond, however, Mary’s sudden arrival in England in May 1568 turned a distant dynastic claim into an immediate constitutional and diplomatic crisis. Having fled Scottish imprisonment after the murder of her husband Lord Darnley and her scandalous marriage to the Earl of Bothwell, Mary was defeated at Langside and crossed into England demanding English troops to crush Scotland’s Protestant regency under the Earl of Moray. Every option damaged Elizabeth: helping Mary risked deposing a friendly Protestant Scottish government; handing her back risked executing an anointed sovereign; freeing her risked her seeking French military aid. Even the 1568–69 York and Westminster Inquiry over the Casket Letters could only manage—not solve—the crisis by reaching no formal verdict to justify indefinite house arrest.\n\nThird, the ambition of England’s nobility and court factions turned Mary’s captivity into active conspiracy in 1569. Protestant courtiers including Robert Dudley secretly proposed marrying Mary to England’s premier nobleman, the Duke of Norfolk, to settle the succession, while Catholic Earls of Northumberland and Westmorland went further—planning to wed Mary to Norfolk, overthrow Cecil, and restore Catholicism by force.\n\nIn conclusion, I largely agree with the statement. While Mary’s flight to England in May 1568 and the scheming of English nobles triggered the immediate crisis of 1568–69, both only mattered because Mary possessed a powerful, legitimate Catholic claim to Elizabeth’s throne; without that bloodline claim, she would have been a powerless exile rather than a mortal magnet for rebellion.',
        },
      },
    ],
    centrefold: {
      subtitle: '1558–1569: From Bankrupt Accession & Via Media Settlement to Captive Scottish Rival',
      qrUrl: 'https://historystep.co.uk/?view=timeline&unit=eee&kt=1',
      nodes: [
        {
          num: 1,
          date: '17 Nov 1558',
          title: 'Accession & £300k Debt',
          teacherKey: [
            'Elizabeth ascends aged 25 inheriting £300,000 Crown debt and high interest loans.',
            'Appoints William Cecil Principal Secretary and trims the Privy Council to 19 loyal advisers.',
            'Faces legitimacy doubts (Catholic view of Anne Boleyn) and French troops in Scotland.',
          ],
        },
        {
          num: 2,
          date: 'May 1559',
          title: 'Acts of Supremacy & Uniformity',
          teacherKey: [
            'Act of Supremacy names Elizabeth ‘Supreme Governor’; clergy swear Oath (all Catholic bishops except one deprived).',
            'Act of Uniformity enforces 1559 Book of Common Prayer with fused 1549/1552 communion wording.',
            'Recusants fined 1 shilling (12d) per missed Sunday service; traditional vestments retained.',
          ],
        },
        {
          num: 3,
          date: 'Summer–Aut 1559',
          title: '57 Injunctions & Visitations',
          teacherKey: [
            '57 Royal Injunctions ban fake miracles/pilgrimages and place an English Bible in every parish.',
            'Royal Visitations tour England; ~400 clergy resign out of ~8,000.',
            'Treaty of Cateau-Cambrésis (Apr 1559) ends French war; Calais remains French.',
          ],
        },
        {
          num: 4,
          date: '1562–1566',
          title: 'Crucifix & Vestments Crises',
          teacherKey: [
            'Puritan bishops threaten to resign over Royal Chapel crucifix; Elizabeth quietly backs down.',
            '1566: Archbishop Parker enforces the white linen surplice in the Vestments Controversy.',
            '37 London Puritan ministers are dismissed at Lambeth Palace for refusing to conform.',
          ],
        },
        {
          num: 5,
          date: 'Feb–Jul 1567',
          title: 'Darnley Murder & Abdication',
          teacherKey: [
            '1567: Lord Darnley is murdered in suspicious circumstances; Mary marries chief suspect Bothwell.',
            'Outraged Scottish Protestant lords rebel and imprison Mary.',
            'Jul 1567: Mary forced to abdicate in favour of her infant Protestant son, James VI.',
          ],
        },
        {
          num: 6,
          date: '1567–May 1568',
          title: 'Alba’s Army & Mary’s Flight',
          teacherKey: [
            '1567: Philip II sends Duke of Alba with 10,000 Spanish troops to crush Dutch Protestants.',
            'May 1568: After escaping captivity and losing at Langside, Mary flees south into England.',
            'Catholic powers across Europe step up pressure on England’s Protestant settlement.',
          ],
        },
        {
          num: 7,
          date: 'Nov–Dec 1568',
          title: 'Genoese Loan & York Inquiry',
          teacherKey: [
            'Oct 1568–Jan 1569: York/Westminster Inquiry examines Casket Letters; no formal verdict keeps Mary detained.',
            'Nov 1568: Spanish ships carrying £85,000 Genoese gold for Alba’s troops shelter in English ports.',
            'Elizabeth seizes the Genoese bullion loan; Alba retaliates with a trade embargo at Antwerp.',
          ],
        },
        {
          num: 8,
          date: 'Autumn 1569',
          title: 'Norfolk Marriage Plot Fails',
          teacherKey: [
            'Court plot hatches to marry Catholic captive Mary Stuart to Protestant Duke of Norfolk.',
            'Robert Dudley confesses the secret scheme to Elizabeth, who furiously forbids the marriage.',
            'Norfolk is sent to the Tower (Oct 1569), pushing northern Catholic Earls toward open revolt.',
          ],
        },
      ],
    },
    consolidation: {
      page12Title: 'Key Topic 1 Rapid Essay Blueprints: 5-Minute Exam Planning Grids [2 × 6m = 12 Marks]',
      blueprintA: {
        code: 'Blueprint A',
        examType: 'Paper 2 Q2 • Explain Why (12m Stem)',
        marks: 6,
        stem: 'Explain why relations between Elizabeth and Mary, Queen of Scots were a problem in the years 1568–69.',
        stimulus: ['Mary’s arrival in England (1568)', 'the Casket Letters'],
        rows: [
          {
            label: 'Reason 1 (Stimulus 1)',
            evidenceModel: 'May 1568 flight into England after Langside; granddaughter of Margaret Tudor with infant son James VI.',
            linkModel: 'Trapped Elizabeth: helping Mary alienated Protestant Scotland, while detaining her inspired English Catholic plots.',
          },
          {
            label: 'Reason 2 (Stimulus 2)',
            evidenceModel: 'Oct 1568–Jan 1569 York/Westminster Inquiry; Regent Moray produced Casket Letters implicating Mary in Darnley’s murder.',
            linkModel: 'Reaching no formal verdict avoided executing an anointed queen yet forced Elizabeth into tense indefinite captivity.',
          },
          {
            label: 'Reason 3 (Own Knowledge)',
            evidenceModel: '1569 secret court marriage plot to wed Mary to England’s premier peer, the Duke of Norfolk, backed by Catholic northern earls.',
            linkModel: 'Threatened Cecil’s government and the Protestant succession directly, sparking Norfolk’s arrest and the 1569 revolt.',
          },
        ],
      },
      blueprintB: {
        code: 'Blueprint B',
        examType: 'Paper 2 Q3/Q4 • How Far Agree (16m Stem — Zero SPaG)',
        marks: 6,
        stem: '‘The Puritan challenge was a serious threat to Elizabeth’s religious settlement in the years 1559–69.’ How far do you agree? Explain your answer.',
        stimulus: ['opposition to vestments and crucifixes', 'Archbishop Matthew Parker'],
        forModel:
          'Zealous returning exiles demanded thorough Protestant reform, forced Elizabeth to remove crucifixes from parish churches in the 1562 Crucifix Controversy, came within one vote of major change at the 1563 Convocation, and saw 37 London ministers refuse Archbishop Parker’s 1566 surplice rules.',
        againstModel:
          'Puritans lacked an alternative Protestant monarch and stayed loyal to Elizabeth; Archbishop Matthew Parker’s Book of Advertisements (1566) isolated refusal to 37 ministers while most conformed, leaving entrenched Catholic nobility, foreign powers, and Mary Stuart’s 1568 arrival far more dangerous.',
        verdictModel:
          'Disagree overall: Puritans created stubborn internal friction inside the Church of England, yet their loyalty to Elizabeth and Parker’s enforcement kept their threat far smaller than Catholic rebellion and foreign intervention.',
      },
      workoutTitle: 'Paper 2 Question 1 Feature Workout: High-Probability Spec Drills [6 × 2m = 12 Marks]',
      drills: [
        {
          num: '1(a)',
          stem: 'Describe one feature of Elizabeth’s character and strengths.',
          wagoll:
            'One feature of Elizabeth’s character and strengths was her exceptional humanist education and linguistic skill. Tutored by Roger Ascham, she spoke Latin, French, Italian, and Greek fluently, enabling her to negotiate directly with foreign ambassadors and craft persuasive speeches to Parliament.',
        },
        {
          num: '1(b)',
          stem: 'Describe one feature of the scope and impact of the Puritan challenge, 1559–69.',
          wagoll:
            'One feature of the Puritan challenge was vocal clergy opposition to crucifixes and clerical vestments as ‘popish’ remnants. Threatening bishops’ resignations forced Elizabeth to remove crucifixes from ordinary parish churches, while 37 London ministers were dismissed in 1566 for refusing to wear the white linen surplice.',
        },
        {
          num: '1(c)',
          stem: 'Describe one feature of Elizabeth’s religious settlement (1559).',
          wagoll:
            'One feature of Elizabeth’s religious settlement (1559) was the Act of Supremacy, which ended papal authority in England and named Elizabeth ‘Supreme Governor’ of the Church of England. All clergy and royal officials had to swear an Oath of Supremacy accepting her authority or lose their posts.',
        },
        {
          num: '1(d)',
          stem: 'Describe one feature of Mary, Queen of Scots’ claim to the English throne.',
          wagoll:
            'One feature of Mary, Queen of Scots’ claim was her legitimate Tudor descent as the granddaughter of Henry VIII’s elder sister, Margaret Tudor. Because Catholics deemed Elizabeth illegitimate, they viewed Catholic Mary Stuart as England’s rightful monarch and immediate heir.',
        },
        {
          num: '1(e)',
          stem: 'Describe one feature of the problem of Elizabeth’s legitimacy and gender in 1558.',
          wagoll:
            'One feature of Elizabeth’s legitimacy and gender problem was that devout Catholics rejected Henry VIII’s 1533 marriage to Anne Boleyn, while patriarchal beliefs doubted whether an unmarried 25-year-old woman could command armies or govern safely without a husband.',
        },
        {
          num: '1(f)',
          stem: 'Describe one feature of Elizabeth’s financial weaknesses in 1558.',
          wagoll:
            'One feature of Elizabeth’s financial weaknesses in 1558 was the crippling £300,000 Crown debt inherited from Mary I’s French war. With ordinary royal revenue around £286,000 a year, the Crown relied on high-interest 14% loans from Antwerp bankers.',
        },
      ],
    },
    miniMock: {
      title: 'Key Topic 1 End-of-Topic Mini-Mock (1558–69)',
      totalMarks: 16,
      timeMinutes: 25,
      q1a: {
        stem: 'Describe one feature of the Church of England’s role in Elizabethan society.',
        wagoll:
          'One feature of the Church of England’s role in society was enforcing outward obedience and community discipline in every parish. Under the 1559 Royal Injunctions, parish churches ran moral church courts, collected local poor relief, and delivered weekly government-approved sermons teaching loyalty to the Queen.',
      },
      q1b: {
        stem: 'Describe one feature of the problem of marriage for Elizabeth.',
        wagoll:
          'One feature of the problem of marriage was the no-win political choice between domestic and foreign suitors. Marrying an English courtier like Robert Dudley risked violent noble jealousy and faction, whereas marrying a foreign Catholic prince like Philip II risked foreign domination and Protestant anger.',
      },
      q2: {
        questionNum: '2',
        tariff: 'Question 2: Explain Why [12 Marks]',
        stem: 'Explain why Mary, Queen of Scots created problems for Elizabeth in the years 1568–69.',
        stimulus: ['her arrival in England in 1568', 'the Duke of Norfolk'],
        wagoll:
          'First, Mary Stuart’s arrival in England in May 1568 placed Elizabeth’s most dangerous Catholic dynastic rival directly inside the realm. After losing the Battle of Langside and fleeing across the Solway Firth to Workington, Mary brought her legitimate Tudor bloodline—as granddaughter of Henry VIII’s elder sister Margaret Tudor and mother to a male heir, James VI—onto English soil. For devout English Catholics who questioned Anne Boleyn’s marriage and watched unmarried Elizabeth rule without an heir, Mary became an immediate, living figurehead for replacing the Protestant queen.\n\nSecond, Mary’s presence trapped Elizabeth in an impossible diplomatic dilemma between 1568 and 1569 where every option risked severe fallout. Helping restore Mary in Scotland would wreck England’s vital Protestant alliance with Regent Moray; handing Mary over to Scottish rebel lords risked endorsing the overthrow of an anointed monarch; yet permitting her to sail to France invited a Guise-backed Catholic invasion. Forced to stage the inconclusive 1568–69 York–Westminster Inquiry over the eight Casket Letters, Elizabeth could neither safely release nor condemn her cousin, prolonging instability.\n\nFinally, keeping Mary captive in English manor houses quickly destabilised Elizabeth’s court and nobility through marriage intrigue. In 1569 courtiers hatched a secret scheme to marry Mary to England’s premier peer, the Duke of Norfolk, hoping to secure the succession. When Elizabeth angrily forbade the match and sent Norfolk to the Tower of London in October 1569, panicked Catholic earls Northumberland and Westmorland launched open armed rebellion, proving Mary’s arrival could ignite domestic revolt.',
      },
    },
  },

  KT2: {
    id: 'KT2',
    keyTopicNum: 2,
    totalPages: 12,
    dateRange: '1569–1588',
    title: 'Key Topic 2: Challenges to Elizabeth at Home and Abroad, 1569–88',
    subtitle: 'Catholic Plots & Mary’s Execution, Anglo-Spanish Rivalry, Outbreak of War, and Defeat of the Armada',
    footerQuip: 'Early Elizabethan England, 1558–88 • Key Topic 2 Pupil Workbook (1HI0/B4)',
    cover: {
      src: '../../images/armada_portrait.jpg',
      alt: 'The Armada Portrait of Queen Elizabeth I c. 1588 attributed to George Gower, showing Elizabeth with her hand on the globe and English fireships and wrecked Spanish galleons in the two windows behind her',
      photographer: 'Attributed to George Gower',
      date: 'c. 1588',
      repository: 'Woburn Abbey Collection, Bedfordshire',
      title: 'The Armada Portrait of Queen Elizabeth I (c. 1588)',
      caption:
        'Painted straight after the defeat of Philip II’s invasion fleet in August 1588, Gower’s portrait celebrates Protestant deliverance and England’s emerging Atlantic ambition.',
      cmeHeroHeightMm: 64,
      hubUrl: 'https://historystep.co.uk/?view=lessons&unit=eee&lesson=kt2.1-plots-and-revolts',
      clues: [
        'Right hand resting over the Americas on the globe, signalling English imperial ambition.',
        'Left window depicting English fireships advancing across calm sunlit waters.',
        'Right window showing Spanish Armada galleons wrecked on storm-lashed rocky cliffs.',
      ],
      hingeQuestion:
        'How did the Armada Portrait turn England’s narrow naval survival in August 1588 into a powerful myth of Protestant triumph and global reach?',
    },
    lessons: [
      {
        code: 'KT 2.1',
        num: 1,
        appLessonId: 'lesson_2_1',
        slug: 'kt2.1-plots-and-revolts',
        aliases: ['kt2.1-plots-and-revolts', 'kt2.1', 'lesson_2_1'],
        pages: 'pp. 4–5',
        textbookSpread: 'Textbook pp. 4–5',
        title: 'Plots and Revolts at Home, 1569–87',
        enquiryQuestion:
          'Why did Catholic rebellions and plots finally persuade Elizabeth to execute Mary in 1587?',
        qrUrl: 'https://historystep.co.uk/?view=lessons&unit=eee&lesson=kt2.1-plots-and-revolts',
        vocabBank: [
          'Babington Plot',
          'Regnans in Excelsis',
          'Durham Cathedral',
          'Francis Walsingham',
          'Ridolfi Plot',
          'Fotheringhay',
          'Bond of Association',
          'Northern Earls',
          'Thomas Phelippes',
          'Throckmorton Plot',
        ],
        stages: [
          {
            date: 'NOV 1569–JAN 1570',
            questionHeading: 'Why did the Revolt of the Northern Earls fail to depose Elizabeth?',
          },
          {
            date: '1570–1572',
            questionHeading: 'How did the 1570 Papal Bull and Ridolfi Plot endanger the Queen?',
          },
          {
            date: '1583–1584',
            questionHeading: 'Why did the Throckmorton Plot produce the Bond of Association?',
          },
          {
            date: 'JULY 1586',
            questionHeading: 'How did Walsingham’s beer-barrel cipher trap expose Babington and Mary?',
          },
          {
            date: '8 FEB 1587',
            questionHeading: 'Why was Mary Stuart’s execution at Fotheringhay so significant?',
          },
        ],
        q1: {
          stem: 'Describe one feature of Walsingham and the use of spies.',
          clue: 'Feature (1m) + specific factual detail such as double agents, ciphers, or Thomas Phelippes (1m).',
          wagoll:
            'One feature of Walsingham’s use of spies was an extensive network of double agents and expert codebreakers across England and Europe. In the 1586 Babington Plot, double agent Gilbert Gifford smuggled Mary Stuart’s secret letters inside Chartley Manor beer barrels straight to Walsingham’s cryptographer Thomas Phelippes to decipher.',
        },
        extended: {
          type: 'explain_12',
          questionNum: '2',
          tariff: 'Question 2: Explain Why [12 Marks]',
          shortLabel: 'Q2 Why',
          marks: 12,
          stem: 'Explain why Mary, Queen of Scots was executed in 1587.',
          stimulus: ['The Babington Plot', 'Walsingham’s spies'],
          wagoll:
            'First, the immediate trigger for Mary, Queen of Scots’ execution in February 1587 was her proven personal treason in the 1586 Babington Plot. Unlike the Ridolfi (1571) and Throckmorton (1583) plots where Mary’s personal guilt remained deniable, Anthony Babington planned for six gentlemen to assassinate Elizabeth alongside a foreign Catholic invasion. On 17 July 1586 Mary wrote back explicitly approving Elizabeth’s murder; under the 1584 Bond of Association and 1585 Act for the Queen’s Safety, endorsing regicide made her legally liable to trial and execution at Fotheringhay Castle.\n\nSecond, Sir Francis Walsingham’s intelligence network and spies manufactured the irrefutable proof needed to overcome Elizabeth’s reluctance to execute an anointed sovereign. Walsingham used double agent Gilbert Gifford to intercept ciphered letters smuggled inside waterproof beer barrels at Chartley Manor and passed them to cryptographer Thomas Phelippes. Once Phelippes decoded Mary’s consent and forged a postscript exposing Babington’s accomplices, Cecil and Parliament held unassailable evidence pressuring Elizabeth to sign the death warrant.\n\nFinally, open war with Spain from August 1585 made sparing Mary an intolerable national security risk. Since Pope Pius V’s 1570 bull Regnans in Excelsis had excommunicated Elizabeth, Philip II was assembling an invasion Armada by 1586–87. Councillors warned that while Mary lived, Spanish invaders and domestic plotters possessed a legitimate Catholic replacement queen; executing her removed that Catholic figurehead before Spanish fleets could sail.',
        },
      },
      {
        code: 'KT 2.2',
        num: 2,
        appLessonId: 'lesson_2_2',
        slug: 'kt2.2-relations-with-spain',
        aliases: ['kt2.2-relations-with-spain', 'kt2.2', 'lesson_2_2'],
        pages: 'pp. 6–7',
        textbookSpread: 'Textbook pp. 6–7',
        title: 'Relations with Spain, 1569–85',
        enquiryQuestion:
          'Why did rivalry with Spain slide toward open war between 1569 and 1585?',
        qrUrl: 'https://historystep.co.uk/?view=lessons&unit=eee&lesson=kt2.2-relations-with-spain',
        vocabBank: [
          'Spanish Netherlands',
          'Antwerp',
          'Sea Beggars',
          'Golden Hind',
          'Philip II',
          'Portugal',
          'knighthood',
          'William of Orange',
          '£400,000',
          'privateering',
        ],
        stages: [
          {
            date: '1569–1572',
            questionHeading: 'Why did Spanish rule in the Netherlands threaten English security?',
          },
          {
            date: '1569–1577',
            questionHeading: 'How did English privateering challenge Spain’s New World trade?',
          },
          {
            date: '1577–1580',
            questionHeading: 'How did Drake’s voyage in the Golden Hind raid Spanish Pacific wealth?',
          },
          {
            date: '1580–1581',
            questionHeading: 'Why did publicly knighting Francis Drake in 1581 infuriate King Philip II?',
          },
          {
            date: '1581–1585',
            questionHeading: 'Why had rivalry with Spain reached the brink of open war by 1585?',
          },
        ],
        q1: {
          stem: 'Describe one feature of privateering and the activities of Drake.',
          clue: 'Feature (1m) + specific factual detail such as royal backing, Panama silver raids, or the £400,000 haul in 1580 (1m).',
          wagoll:
            'One feature of Drake’s privateering was Crown-backed raiding against Spanish treasure ships and ports in the Americas. During his 1577–80 circumnavigation aboard the Golden Hind, Drake raided Spanish Pacific shipping and returned with £400,000 of silver and gold, before Elizabeth publicly knighted him in 1581.',
        },
        extended: {
          type: 'essay_16',
          questionNum: '3',
          tariff: 'Question 3: Evaluative Essay [16 Marks — Zero SPaG]',
          shortLabel: 'Q3 Agree',
          marks: 16,
          stem: '‘Commercial rivalry was the main reason for rivalry between England and Spain in the years 1569–85.’ How far do you agree? Explain your answer.',
          stimulus: ['Privateering and the activities of Drake', 'Political and religious rivalry'],
          wagoll:
            'While commercial rivalry and Francis Drake’s audacious privateering provoked bitter Spanish anger throughout the 1570s, political and strategic rivalry over the Spanish Netherlands—intensified by religious hostility—was ultimately the decisive reason Anglo-Spanish relations collapsed toward war by 1585.\n\nCommercial rivalry certainly poisoned relations between 1569 and 1581. Following the 1568 Spanish ambush of John Hawkins and Francis Drake, English merchants sought to break Philip II’s strict trade monopoly over the New World. Backed secretly by Elizabeth and court investors, Drake raided Spanish silver trains in Panama and sailed into the unguarded Pacific during his 1577–80 voyage, returning roughly £400,000 in bullion to Plymouth. When Elizabeth publicly defied Spanish protests by boarding the Golden Hind to knight Drake in 1581, Philip II viewed Elizabeth as a state sponsor of piracy.\n\nHowever, religious rivalry steadily transformed commercial friction into an ideological conflict. Devoutly Catholic Philip II saw himself as the champion of the Counter-Reformation, especially after Pope Pius V excommunicated Elizabeth in 1570. Spain backed Catholic conspiracies to put Mary, Queen of Scots on the English throne—promising troops in the 1571 Ridolfi Plot and money in the 1583 Throckmorton Plot—while Elizabeth sheltered Dutch Protestant ‘Sea Beggars’ and sent quiet loans to Dutch rebels.\n\nAbove all, geopolitical security in the Netherlands proved decisive in pushing both countries to the brink of open war. England could never tolerate a hostile Spanish army controlling deep-water Channel ports and the Antwerp cloth market just across from southern England. By 1584–85, Dutch resistance faltered after William of Orange was assassinated and Spain’s skilled commander, the Duke of Parma, captured Antwerp—leaving indirect English aid broken and forcing Elizabeth to choose direct intervention under the 1585 Treaty of Nonsuch.\n\nOverall, I disagree that commercial rivalry was the main reason. Privateering for silver inflamed pride on both sides, yet Philip II tolerated Drake’s raids for over a decade without invading; it was the strategic and religious crisis in the Netherlands by 1585 that compelled England and Spain toward open war.',
        },
      },
      {
        code: 'KT 2.3',
        num: 3,
        appLessonId: 'lesson_2_3',
        slug: 'kt2.3-outbreak-of-war',
        aliases: ['kt2.3-outbreak-of-war', 'kt2.3', 'lesson_2_3'],
        pages: 'pp. 8–9',
        textbookSpread: 'Textbook pp. 8–9',
        title: 'Outbreak of War with Spain, 1585–88',
        enquiryQuestion:
          'How did war in the Netherlands and Drake’s raid on Cadiz trigger the Armada?',
        qrUrl: 'https://historystep.co.uk/?view=lessons&unit=eee&lesson=kt2.3-outbreak-of-war',
        vocabBank: [
          'Treaty of Nonsuch',
          'Robert Dudley',
          'Governor-General',
          'different aims',
          'Ostend',
          'Duke of Parma',
          'Cadiz',
          '30 ships',
          'Singeing the beard',
          '1-year delay',
        ],
        stages: [
          {
            date: 'AUG–DEC 1585',
            questionHeading: 'Why did Elizabeth send Robert Dudley to the Netherlands in 1585?',
          },
          {
            date: '1586',
            questionHeading: 'Why did Elizabeth and Robert Dudley clash over aims in the Netherlands?',
          },
          {
            date: '1586–1587',
            questionHeading: 'Why did English involvement in the Netherlands achieve limited military success?',
          },
          {
            date: 'APRIL 1587',
            questionHeading: 'How did Drake’s 1587 raid on Cadiz disrupt Philip II’s fleet?',
          },
          {
            date: '1587–1588',
            questionHeading: 'Why was delaying the Armada by a year so important for England?',
          },
        ],
        q1: {
          stem: 'Describe one feature of Drake and the raid on Cadiz (1587).',
          clue: 'Feature (1m) + specific factual detail such as 30 ships destroyed, naval stores burned, or delaying the Armada by 1 year (1m).',
          wagoll:
            'One feature of Drake’s raid on Cadiz in April 1587—nicknamed ‘singeing the King of Spain’s beard’—was the pre-emptive destruction of Spanish shipping and supplies. Sailing straight into Cadiz harbour, Drake destroyed around 30 ships and vital naval stores, delaying the Armada’s launch by a crucial year.',
        },
        extended: {
          type: 'essay_16',
          questionNum: '3',
          tariff: 'Question 3: Evaluative Essay [16 Marks — Zero SPaG]',
          shortLabel: 'Q3 Agree',
          marks: 16,
          stem: '‘The actions of Robert Dudley were the main reason for deteriorating relations with Spain in the years 1585–88.’ How far do you agree? Explain your answer.',
          stimulus: ['English direct involvement in the Netherlands', 'Drake and the raid on Cadiz'],
          wagoll:
            'Robert Dudley’s provocative actions in the Netherlands certainly deepened Philip II’s determination to defeat England, yet they were part of a wider strategic escalation in which Elizabeth’s Treaty of Nonsuch (1585), Mary Stuart’s execution (1587), and Francis Drake’s raid on Cadiz (1587) played equally decisive roles in turning tension into full-scale invasion by 1588.\n\nOn the one hand, Dudley’s actions in 1585–87 directly challenged Philip II’s sovereignty over the Spanish Netherlands. In 1586, without Elizabeth’s permission, Dudley accepted the supreme title of ‘Governor-General’, implying England intended to replace Spanish rule permanently rather than broker a compromise peace. Although Dudley’s campaign suffered from underfunding, clashing aims with Elizabeth, and quarrels with Dutch leaders, his garrisons stopped the Duke of Parma from capturing deep-water Ostend—convincing Philip II that he could never crush the Dutch rebels until England itself was neutralised.\n\nOn the other hand, Elizabeth’s foundational decision to sign the Treaty of Nonsuch in August 1585 had already crossed the diplomatic point of no return. Financing 7,400 English soldiers to fight Philip’s commander, the Duke of Parma, amounted to an open act of war, prompting Philip II immediately to seize English shipping in Spanish ports and begin planning the Armada.\n\nFurthermore, events in 1587 escalated hostilities to irreversible naval warfare. In February 1587, Elizabeth executed Catholic Mary, Queen of Scots, prompting papal backing for a crusade against England. Soon after, in spring 1587, Elizabeth sent Francis Drake to raid Cadiz harbour, where he humiliated Spain by destroying 30 ships and vital naval supplies—nicknamed ‘singeing the King of Spain’s beard’—delaying the Armada to 1588 while locking Spain onto invasion.\n\nIn conclusion, I only partly agree. Dudley’s acceptance of the Governor-Generalship and his defence of Ostend angered Spain, but they were a consequence of Elizabeth’s Treaty of Nonsuch—and it was Mary’s execution alongside Drake’s raid on Cadiz in 1587 that drove Anglo-Spanish relations to all-out invasion in 1588.',
        },
      },
      {
        code: 'KT 2.4',
        num: 4,
        appLessonId: 'lesson_2_4',
        slug: 'kt2.4-spanish-armada',
        aliases: ['kt2.4-spanish-armada', 'kt2.4', 'lesson_2_4'],
        pages: 'pp. 10–11',
        textbookSpread: 'Textbook pp. 10–11',
        title: 'The Armada, 1588',
        enquiryQuestion:
          'Why did Philip II’s Spanish Armada fail to conquer England in 1588?',
        qrUrl: 'https://historystep.co.uk/?view=lessons&unit=eee&lesson=kt2.4-spanish-armada',
        vocabBank: [
          'Gravelines',
          'crescent formation',
          'Tilbury',
          'fireships',
          'Lord Howard',
          'Protestant Wind',
          'race-built',
          'Isle of Wight',
          'broadsides',
          'Calais',
        ],
        stages: [
          {
            date: 'MAY–6 AUG 1588',
            questionHeading: 'What were Philip II’s Spanish invasion plans and why were they flawed?',
          },
          {
            date: '7–8 AUG 1588',
            questionHeading: 'How did eight midnight fireships at Calais shatter the Spanish fleet?',
          },
          {
            date: '8 AUG 1588',
            questionHeading: 'How did race-built galleons and broadsides win at Gravelines?',
          },
          {
            date: 'AUG–SEPT 1588',
            questionHeading: 'Why did gales and cut anchors wreck retreating ships off Ireland?',
          },
          {
            date: 'AUG 1588–1589',
            questionHeading: 'How did Tilbury and the Armada victory secure Elizabeth’s prestige?',
          },
        ],
        q1: {
          stem: 'Describe one feature of Spanish invasion plans in 1588.',
          clue: 'Feature (1m) + specific factual detail such as 130 ships, Medina Sidonia meeting Parma’s 27,000 troops, or landing in Kent (1m).',
          wagoll:
            'One feature of Spanish invasion plans in 1588 was the combined naval-and-land rendezvous in the English Channel. Philip II ordered the Duke of Medina Sidonia to sail 130 ships up the Channel to link up with the Duke of Parma’s 27,000 veteran soldiers in the Netherlands and escort their invasion barges across to Kent.',
        },
        extended: {
          type: 'explain_12',
          questionNum: '2',
          tariff: 'Question 2: Explain Why [12 Marks]',
          shortLabel: 'Q2 Why',
          marks: 12,
          stem: 'Explain why the English achieved victory over the Spanish Armada in 1588.',
          stimulus: ['Spanish invasion plans', 'English ship design and tactics'],
          wagoll:
            'First, fatal flaws in Philip II’s Spanish invasion plans undermined the Armada before battle even began. Philip ordered the Duke of Medina Sidonia’s 130-ship fleet to rendezvous off Flanders with the Duke of Parma’s 27,000 soldiers, yet Parma controlled no deep-water port in the Netherlands for heavy galleons to dock, while week-long message delays prevented coordination. Furthermore, inexperienced Medina Sidonia suffered severe seasickness and lacked naval combat experience, while Drake’s 1587 Cadiz raid had delayed the fleet and crippled Spanish supplies.\n\nSecond, superior English ship design and naval tactics shattered the fleet off Calais. John Hawkins’ fast, low-castled ‘race-built’ galleons outsailed high-sided Spanish warships built for grappling and boarding, while English gunners fired rapid broadsides. On the night of 7 August 1588, Lord Howard and Francis Drake sent eight burning fireships toward Calais, panicking Spanish captains into cutting their anchors and breaking their defensive crescent formation before close-range English broadsides battered them at the Battle of Gravelines on 8 August.\n\nFinally, fierce weather—celebrated in England as the ‘Protestant Wind’—turned defeat at Gravelines into total catastrophe. Strong south-westerly winds blocked retreat to Parma, driving crippled, anchorless Spanish galleons north around Scotland and western Ireland into violent Atlantic gales that wrecked dozens on rocky reefs, leaving only 67 shattered ships to reach Spain.',
        },
      },
    ],
    centrefold: {
      subtitle: '1569–1588: From Northern Rebellion & Catholic Plots to the Defeat of the Spanish Armada',
      qrUrl: 'https://historystep.co.uk/?view=timeline&unit=eee&kt=2',
      nodes: [
        {
          num: 1,
          date: 'Nov 1569–Jan 1570',
          title: 'Revolt of Northern Earls',
          teacherKey: [
            'Earls of Northumberland and Westmorland march on Durham Cathedral and celebrate Latin Mass.',
            'Promised Spanish troops never land; Royal army under Earl of Sussex crushes the rising.',
            'Elizabeth orders ~450 rebels executed under martial law and reorganises Council of the North.',
          ],
        },
        {
          num: 2,
          date: '1570–1572',
          title: 'Papal Bull & Ridolfi Plot',
          teacherKey: [
            'Feb 1570: Pope Pius V issues papal bull excommunicating Elizabeth as a heretic.',
            '1571: Italian banker Roberto Ridolfi plots 10,000-man Spanish landing and Mary-Norfolk marriage.',
            'Cecil uncovers ciphers; Duke of Norfolk is executed on Tower Hill in June 1572.',
          ],
        },
        {
          num: 3,
          date: '1577–Apr 1581',
          title: 'Circumnavigation & Knighthood',
          teacherKey: [
            '1577–80: Francis Drake sails Golden Hind round the globe, raiding Spanish Pacific treasure.',
            'Returns ~£400,000 in Spanish bullion to Plymouth (4,700% return for Elizabeth and investors).',
            'Apr 1581: Elizabeth defies Philip II by boarding Golden Hind to publicly knight Drake.',
          ],
        },
        {
          num: 4,
          date: '1583–1584',
          title: 'Throckmorton & Joinville',
          teacherKey: [
            'Nov 1583: Walsingham uncovers Throckmorton Plot (French Guise invasion + Spanish gold); Mendoza expelled.',
            '1584: Bond of Association pledges signatories to hunt down anyone plotting or benefiting from regicide.',
            'Jul–Dec 1584: William of Orange assassinated; Spain and French Catholic League sign Treaty of Joinville.',
          ],
        },
        {
          num: 5,
          date: 'Aug 1585–1587',
          title: 'Treaty of Nonsuch & Dudley',
          teacherKey: [
            'Aug 1585: Elizabeth signs Treaty of Nonsuch, sending 7,400 English troops under Robert Dudley to Netherlands.',
            'Jan 1586: Dudley accepts title ‘Governor-General’, infuriating Elizabeth; clashing aims starve his campaign.',
            '1586–87: Officer defections hurt Dutch trust, yet Dudley’s garrisons deny Parma deep-water Ostend.',
          ],
        },
        {
          num: 6,
          date: 'Jul 1586–Feb 1587',
          title: 'Babington & Mary’s Execution',
          teacherKey: [
            'Jul 1586: Walsingham’s double agent Gifford and codebreaker Phelippes decode Mary’s beer-barrel letters.',
            'Oct 1586: Mary convicted under Act for the Queen’s Safety for endorsing Elizabeth’s assassination.',
            '8 Feb 1587: Mary, Queen of Scots executed at Fotheringhay Castle, intensifying Philip II’s war resolve.',
          ],
        },
        {
          num: 7,
          date: '19–22 Apr 1587',
          title: 'Drake’s Raid on Cadiz',
          teacherKey: [
            'Drake sails boldly into Cadiz harbour (‘singeing the King of Spain’s beard’), destroying ~30 ships.',
            'Raids Spanish coastal ports and treasure shipping, forcing Philip II to defend his own coastline.',
            'Delays Spanish Armada launch by one crucial year while English ships and defences prepare.',
          ],
        },
        {
          num: 8,
          date: 'Jul–Aug 1588',
          title: 'Calais Fireships & Gravelines',
          teacherKey: [
            '7 Aug 1588: 8 midnight English fireships scatter Medina Sidonia’s anchored crescent off Calais.',
            '8 Aug 1588: Race-built English galleons shatter Spanish hulls at close range at Battle of Gravelines.',
            'Gales drive anchorless fleet around Scotland and Ireland; Elizabeth rallies troops at Tilbury; only 67 ships return.',
          ],
        },
      ],
    },
    consolidation: {
      page12Title: 'Key Topic 2 Rapid Essay Blueprints: 5-Minute Exam Planning Grids [2 × 6m = 12 Marks]',
      blueprintA: {
        code: 'Blueprint A',
        examType: 'Paper 2 Q2 • Explain Why (12m Stem)',
        marks: 6,
        stem: 'Explain why the Revolt of the Northern Earls took place in 1569–70.',
        stimulus: ['the Duke of Norfolk', 'Catholicism in the north'],
        rows: [
          {
            label: 'Reason 1 (Stimulus 1)',
            evidenceModel: '1569 court plot for Catholic-sympathising Duke of Norfolk to marry Mary, Queen of Scots; Elizabeth sent Norfolk to the Tower (Oct 1569).',
            linkModel: 'Panicked Earls of Northumberland and Westmorland into launching desperate armed rebellion rather than face arrest for treason.',
          },
          {
            label: 'Reason 2 (Stimulus 2)',
            evidenceModel: 'Deep northern Catholic loyalty; Protestant Bishop James Pilkington of Durham alienated local gentry; rebels held Latin Mass in Durham Cathedral.',
            linkModel: 'Religious resentment rallied 4,600 northern rebels hoping to restore Roman Catholicism and overthrow Elizabeth’s 1559 settlement.',
          },
          {
            label: 'Reason 3 (Own Knowledge)',
            evidenceModel: 'Loss of noble political power & income under Elizabeth: Cecil and Protestant ‘new men’ replaced Northumberland and Westmorland in northern offices.',
            linkModel: 'Political humiliation and lost royal patronage pushed both earls to gamble on replacing Elizabeth with Catholic Mary Stuart.',
          },
        ],
      },
      blueprintB: {
        code: 'Blueprint B',
        examType: 'Paper 2 Q3/Q4 • How Far Agree (16m Stem — Zero SPaG)',
        marks: 6,
        stem: '‘Drake’s raid on Cadiz (1587) was the most significant turning point in Anglo-Spanish relations in the years 1585–88.’ How far do you agree? Explain your answer.',
        stimulus: ['English direct involvement in the Netherlands', '‘singeing the King of Spain’s beard’'],
        forModel:
          'In April 1587 Drake burned roughly 30 ships and seasoned wooden barrel staves in Cadiz harbour (‘singeing the King of Spain’s beard’), delaying the Armada by 12 months, ruining later Spanish provisions, and provoking Philip II’s unstoppable push for invasion.',
        againstModel:
          'Open war really began earlier with the August 1585 Treaty of Nonsuch and Robert Dudley’s 7,400-strong Dutch expedition (Jan 1586 Governor-General insult), while Mary Stuart’s execution in February 1587 gave Philip II a Catholic crusade and personal claim to England’s throne.',
        verdictModel:
          'Partially agree: Cadiz shaped the timing and humiliation of the Armada crisis, yet English intervention in the Netherlands (1585) crossed the threshold into direct war and Mary’s execution (1587) cemented Philip’s religious resolve.',
      },
      workoutTitle: 'Paper 2 Question 1 Feature Workout: High-Probability Spec Drills [6 × 2m = 12 Marks]',
      drills: [
        {
          num: '1(a)',
          stem: 'Describe one feature of the Revolt of the Northern Earls, 1569–70.',
          wagoll:
            'One feature of the Revolt of the Northern Earls was its religious defiance against Elizabeth’s Protestant settlement. In November 1569, the Catholic Earls of Northumberland and Westmorland seized Durham Cathedral, tore up the English Bible and Prayer Book, and celebrated a traditional Latin Mass.',
        },
        {
          num: '1(b)',
          stem: 'Describe one feature of the Ridolfi Plot (1571).',
          wagoll:
            'One feature of the 1571 Ridolfi Plot was its plan for a coordinated foreign Catholic invasion and domestic coup. Italian banker Roberto Ridolfi arranged for 10,000 Spanish troops from the Netherlands to land in England while the Duke of Norfolk married Mary, Queen of Scots and deposed Elizabeth.',
        },
        {
          num: '1(c)',
          stem: 'Describe one feature of the Throckmorton Plot (1583).',
          wagoll:
            'One feature of the 1583 Throckmorton Plot was joint Franco-Spanish Catholic involvement. Uncovered when Walsingham’s agents tortured courier Francis Throckmorton, the plot planned for the French Duke of Guise to invade Sussex financed by Spanish gold, leading to ambassador Mendoza’s expulsion.',
        },
        {
          num: '1(d)',
          stem: 'Describe one feature of the key events of the Spanish Armada.',
          wagoll:
            'One feature of the key events of the Spanish Armada was the midnight fireship attack at Calais on 7 August 1588. English commanders sent eight burning ships toward the anchored Spanish fleet, panicking Spanish captains into cutting their anchors and scattering into English broadsides at Gravelines.',
        },
        {
          num: '1(e)',
          stem: 'Describe one feature of the significance of Mary, Queen of Scots’ execution in 1587.',
          wagoll:
            'One feature of the significance of Mary’s execution in February 1587 was that it removed the main Catholic figurehead for domestic plots inside England while provoking international fury from Philip II of Spain, who accelerated preparations for the 1588 Armada to claim the English crown himself.',
        },
        {
          num: '1(f)',
          stem: 'Describe one feature of privateering and the activities of Drake in the years 1569–85.',
          wagoll:
            'One feature of Drake’s privateering was raiding Spanish New World treasure ships such as the Cacafuego during his 1577–80 voyage. Elizabeth’s decision to publicly knight Drake aboard the Golden Hind in April 1581 signalled open royal approval and infuriated Philip II.',
        },
      ],
    },
    miniMock: {
      title: 'Key Topic 2 End-of-Topic Mini-Mock (1569–88)',
      totalMarks: 16,
      timeMinutes: 25,
      q1a: {
        stem: 'Describe one feature of Drake’s raid on Cadiz (1587).',
        wagoll:
          'One feature of Drake’s April 1587 raid on Cadiz—nicknamed ‘singeing the King of Spain’s beard’—was destroying around 30 Spanish warships and huge stocks of seasoned barrel staves, delaying the Armada’s launch by a full year and forcing Spain to use unseasoned green timber barrels.',
      },
      q1b: {
        stem: 'Describe one feature of the actions of Robert Dudley in the Netherlands.',
        wagoll:
          'One feature of Robert Dudley’s actions was accepting the title ‘Governor-General of the Netherlands’ in January 1586 while commanding 7,400 English troops. This furious breach of Elizabeth’s orders convinced Philip II that England aimed to rule Spanish territory directly.',
      },
      q2: {
        questionNum: '2',
        tariff: 'Question 2: Explain Why [12 Marks]',
        stem: 'Explain why the Catholic plots against Elizabeth failed in the years 1571–86.',
        stimulus: ['Sir Francis Walsingham and the use of spies', 'lack of foreign military support'],
        wagoll:
          'First, effective counter-espionage led by William Cecil and Sir Francis Walsingham exposed every major Catholic plot before conspirators could strike. Cecil’s network intercepted Roberto Ridolfi’s letters in 1571, leading to the Duke of Norfolk’s execution in 1572, while Walsingham placed courier Francis Throckmorton under surveillance and arrest in 1583 to uncover his papers. In the 1586 Babington Plot, Walsingham’s double agent Gilbert Gifford smuggled Mary’s letters inside Chartley Hall beer barrels straight to codebreaker Thomas Phelippes, capturing undeniable proof of Mary endorsing Elizabeth’s murder.\n\nSecond, unreliable and hesitant foreign military support left domestic plotters fatally isolated. Although Ridolfi, Throckmorton, and Babington all relied on continental Catholic armies, King Philip II repeatedly refused to commit Spanish troops from the Netherlands until Elizabeth was already dead or overthrown. Simultaneously, internal French Wars of Religion weakened the Catholic Duke of Guise’s invasion plans, and the expulsion of Spanish ambassador Bernardino de Mendoza after Throckmorton (1584) cut the plotters’ direct diplomatic link to Madrid.\n\nFinally, weak domestic Catholic backing combined with tougher government security laws starved conspiracies of local strength. Most English Catholics conformed outwardly as loyal ‘Church Papists’ rather than risking treason for foreign invasion, despite Pope Pius V’s 1570 excommunication. Parliament further hardened defences through the 1584 Bond of Association and 1585 Act for the Queen’s Safety, legally sealing Mary’s execution at Fotheringhay in February 1587 and removing the Catholic plots’ central figurehead.',
      },
    },
  },

  KT3: {
    id: 'KT3',
    keyTopicNum: 3,
    totalPages: 12,
    dateRange: '1558–1588',
    title: 'Key Topic 3: Elizabethan Society in the Age of Exploration, 1558–88',
    subtitle: 'Education & Leisure, Poverty & Vagabondage, Oceanic Exploration, and the Colonisation of Virginia',
    footerQuip: 'Early Elizabethan England, 1558–88 • Key Topic 3 Pupil Workbook (1HI0/B4)',
    cover: {
      src: '../../images/john_white_chief_herowan.jpg',
      alt: 'John White 1585 watercolour inscribed A cheife Herowan showing a standing Carolina Algonquian Secotan leader wearing a copper gorget on a cord, feather ornament, and fringed deerskin apron',
      photographer: 'John White (Watercolour)',
      date: '1585',
      repository: 'The British Museum, London (1906,0509.1.21)',
      title: '‘A cheife Herowan’ — Algonquian Leader at Roanoke (1585)',
      caption:
        'Painted from life on Roanoke Island during Raleigh’s 1585 Virginia expedition, John White’s watercolour records Secotan leadership before English food demands sparked fatal violence.',
      cmeHeroHeightMm: 65,
      hubUrl: 'https://historystep.co.uk/?view=lessons&unit=eee&lesson=kt3.1-education-and-leisure',
      clues: [
        'Square copper gorget on a neck cord — prized trade metal English settlers bartered for corn.',
        'Shaved roach hairstyle, upright feather, and body markings denoting elite Secotan rank.',
        'Composed folded-arm stance painted from life before Ralph Lane’s ambush killed Wingina.',
      ],
      hingeQuestion:
        'Why did English dependence on Algonquian food supplies rapidly turn initial curiosity—captured in John White’s 1585 watercolours—into fatal conflict at Roanoke?',
    },
    lessons: [
      {
        code: 'KT 3.1',
        num: 1,
        appLessonId: 'lesson_3_1',
        slug: 'kt3.1-education-and-leisure',
        aliases: ['kt3.1-education-and-leisure', 'kt3.1', 'lesson_3_1'],
        pages: 'pp. 4–5',
        textbookSpread: 'Textbook pp. 4–5',
        title: 'Education and Leisure, 1558–88',
        enquiryQuestion:
          'How did educational expansion and popular theatrical culture reflect both social change and strict Tudor hierarchy?',
        qrUrl: 'https://historystep.co.uk/?view=lessons&unit=eee&lesson=kt3.1-education-and-leisure',
        vocabBank: [
          'groundlings',
          'grammar schools',
          'Great Chain of Being',
          'The Theatre',
          'petty schools',
          'Inns of Court',
          'bear-baiting',
          'James Burbage',
          'dame schools',
          'Oxford',
        ],
        stages: [
          {
            date: 'Attitudes & Literacy',
            questionHeading: 'How did Tudor hierarchy and gender shape basic literacy and schooling?',
          },
          {
            date: 'Grammar Schools',
            questionHeading: 'How did endowed grammar schools educate gentry and merchant sons?',
          },
          {
            date: 'Universities & Tutors',
            questionHeading: 'How did noble home tutors differ from Oxford, Cambridge, and Law Inns?',
          },
          {
            date: 'Sports by Class',
            questionHeading: 'How did blood sports and pastimes reflect class divides in England?',
          },
          {
            date: 'Rise of the Theatre',
            questionHeading: 'Why did purpose-built London playhouses thrive despite Puritan anger?',
          },
        ],
        q1: {
          stem: 'Describe one feature of sport and pastimes in early Elizabethan England.',
          clue: 'Feature (1m) + specific factual detail such as noble hunting/fencing, violent folk football, or bear-baiting (1m).',
          wagoll:
            'One feature of sport and pastimes in early Elizabethan England was sharp division by social class alongside shared blood sports. While nobles practised expensive pursuits like hunting deer, hawking, and real tennis, all social ranks attended Southwark arenas such as the Paris Garden to gamble on bear-baiting and cockfighting.',
        },
        extended: {
          type: 'essay_16',
          questionNum: '3',
          tariff: 'Question 3: Evaluative Essay [16 Marks — Zero SPaG]',
          shortLabel: 'Q3 Agree',
          marks: 16,
          stem: '‘The growth of the theatre was the most significant feature of sport, pastimes and the theatre in early Elizabethan England.’ How far do you agree? Explain your answer.',
          stimulus: ['The theatre', 'Pastimes of the nobility and lower classes'],
          wagoll:
            'The dramatic rise of permanent commercial playhouses after 1576 was indeed the most innovative and culturally significant feature of Elizabethan leisure, even though traditional class-divided sports and blood sports continued to occupy the everyday lives of far more rural English people.\n\nOn the one hand, the transformation of the theatre between 1576 and 1588 revolutionized English entertainment. Whereas early Elizabethan strolling players performed in temporary inn-yards and risked arrest as vagabonds under the 1572 Act unless licensed by noble patrons such as the Earl of Leicester’s Men or the Queen’s Men (1583), actor James Burbage built England’s first purpose-built playhouse—‘The Theatre’ in Shoreditch—in 1576, swiftly followed by the Curtain (1577) and the Rose (1587). Uniquely, playhouses brought opposing social classes under one roof while preserving visible hierarchy: labourer ‘groundlings’ paid just one penny to stand in the open pit watching gripping secular dramas by Christopher Marlowe and Thomas Kyd, while gentry and nobles paid extra for cushioned seats in covered upper galleries, despite fierce Puritan opposition over plague and immorality.\n\nOn the other hand, traditional pastimes of the nobility and lower classes remained central to reinforcing the social order across every county outside London. Aristocratic leisure intentionally displayed wealth and chivalric exclusivity: peers maintained private deer parks for hunting on horseback, practised hawking and fencing, and competed in royal Accession Day tilts. Conversely, working labourers played rough, rule-free parish folk football where whole villages brawled across fields, often resulting in broken bones or deaths.\n\nFurthermore, spectator blood sports and tavern pastimes were far more widespread nationally than London playgoing. Across towns and Southwark arenas like the Paris Garden, rich and poor alike gambled heavily on chained bear-baiting, bull-baiting, and cockfighting, while archery, dice, ballads, and alehouse drinking structured weekly parish life across rural shires.\n\nOverall, I agree with the statement. Although blood sports and class-based country pastimes involved larger rural numbers and reinforced traditional hierarchy, they represented centuries-old continuity; the creation of permanent, affordable commercial theatres after 1576 was the defining new cultural breakthrough of Elizabeth’s reign.',
        },
      },
      {
        code: 'KT 3.2',
        num: 2,
        appLessonId: 'lesson_3_2',
        slug: 'kt3.2-poverty-and-vagabondage',
        aliases: ['kt3.2-poverty-and-vagabondage', 'kt3.2', 'lesson_3_2'],
        pages: 'pp. 6–7',
        textbookSpread: 'Textbook pp. 6–7',
        title: 'The ‘Problem’ of the Poor, 1558–88',
        enquiryQuestion:
          'Why did poverty rise in Elizabethan England, and how did laws toward the poor change?',
        qrUrl: 'https://historystep.co.uk/?view=lessons&unit=eee&lesson=kt3.2-poverty-and-vagabondage',
        vocabBank: [
          'enclosure',
          'idle poor',
          '1572 Vagabonds Act',
          'impotent poor',
          'bad harvests',
          'House of Correction',
          'sheep farming',
          'vagabondage',
          'poor rate',
          'inflation',
        ],
        stages: [
          {
            date: 'Population & Inflation',
            questionHeading: 'How did rapid population growth and bad harvests fuel food inflation?',
          },
          {
            date: 'Enclosure & Wool',
            questionHeading: 'Why did enclosure and profitable sheep farming cause rural eviction?',
          },
          {
            date: 'Deserving vs Idle Poor',
            questionHeading: 'Why did Tudor authorities divide the impotent poor from the idle poor?',
          },
          {
            date: '1572 Vagabonds Act',
            questionHeading: 'How did the 1572 Vagabonds Act combine whipping with compulsory rates?',
          },
          {
            date: '1576 Poor Relief Act',
            questionHeading: 'How did the 1576 Poor Relief Act help the able-bodied poor find work?',
          },
        ],
        q1: {
          stem: 'Describe one feature of policies towards the poor in early Elizabethan England.',
          clue: 'Feature (1m) + specific factual detail from the 1563 Statute of Artificers, 1572 Vagabonds Act, or 1576 Poor Relief Act (1m).',
          wagoll:
            'One feature of Elizabethan policies towards the poor was combining harsh physical punishment for idle vagrants with compulsory local taxation for genuine relief. Under the 1572 Vagabonds Act, JPs levied a compulsory parish poor rate to support the impotent poor while ordering unlicensed able-bodied vagrants to be whipped and burned with a hot iron.',
        },
        extended: {
          type: 'essay_16',
          questionNum: '3',
          tariff: 'Question 3: Evaluative Essay [16 Marks — Zero SPaG]',
          shortLabel: 'Q3 Agree',
          marks: 16,
          stem: '‘Economic pressures were the main reason for the increase in poverty and vagabondage in the years 1558–88.’ How far do you agree? Explain your answer.',
          stimulus: ['Sheep farming and enclosure', 'Population growth'],
          wagoll:
            'Economic pressures—such as price inflation, falling real wages, cloth trade slumps, and agricultural enclosure for sheep farming—played a major role in impoverishing Elizabethan labourers, yet sustained demographic population growth was the underlying root catalyst that made every economic shock so severe between 1558 and 1588.\n\nOn the one hand, economic and agricultural pressures directly destroyed rural jobs and purchasing power. Because raw wool and cloth accounted for roughly 80% of England’s exports, profit-seeking landowners enclosed open village strip-fields with hedges and converted arable crop land into pasture for sheep farming, which required a tiny fraction of the workforce. Evicted tenant farmers and landless cottagers lost common grazing rights while rack-renting landlords sharply raised entry fines and rents. Simultaneously, sudden foreign trade disruptions—such as the Duke of Alba’s 1568 Antwerp cloth embargo—threw thousands of East Anglian and West Country spinners and weavers out of work overnight, while earlier Tudor coin debasement fuelled price inflation as real wages stagnated.\n\nOn the other hand, rapid population growth from roughly 3 million in 1551 to nearly 4 million by 1588 was the fundamental structural driver behind rising poverty and vagabondage. With hundreds of thousands more mouths to feed and stagnant farming yields, demand for grain and housing permanently outstripped supply—quadrupling bread prices whenever consecutive bad harvests struck in the mid-1550s, 1573–77, and 1586. Surplus rural youths unable to inherit land flooded into towns like London and Norwich looking for work, swelling the ranks of wandering ‘masterless men’ who terrified magistrates.\n\nFurthermore, long-term institutional changes left destitute families without a safety net: Henry VIII’s earlier Dissolution of the Monasteries had abolished traditional church charity and hospital alms, forcing jobless families onto the roads until Parliament introduced compulsory poor rates in 1572 and wool work-stocks in 1576.\n\nIn conclusion, I agree to a large extent because inflation, rack-renting, cloth embargoes, and sheep enclosure were the immediate mechanisms that evicted tenants and crushed wages. However, those economic pressures were inseparable from relentless population growth: without a million extra people competing for scarce jobs, land, and grain, neither bad harvests nor enclosure would have produced mass vagabondage on such a national scale.',
        },
      },
      {
        code: 'KT 3.3',
        num: 3,
        appLessonId: 'lesson_3_3',
        slug: 'kt3.3-exploration-and-drake',
        aliases: ['kt3.3-exploration-and-drake', 'kt3.3', 'lesson_3_3'],
        pages: 'pp. 8–9',
        textbookSpread: 'Textbook pp. 8–9',
        title: 'Exploration and Voyages of Discovery, 1558–88',
        enquiryQuestion:
          'How did navigational science, galleon engineering, and Drake’s circumnavigation turn England into an oceanic sea power?',
        qrUrl: 'https://historystep.co.uk/?view=lessons&unit=eee&lesson=kt3.3-exploration-and-drake',
        vocabBank: [
          'Mercator',
          'race-built galleons',
          'astrolabe',
          'Nova Albion',
          'joint-stock companies',
          'lateen sails',
          'Golden Hind',
          'quadrant',
          'John Hawkins',
          'Antwerp',
        ],
        stages: [
          {
            date: '1558–1575',
            questionHeading: 'How did astrolabes, quadrants, and Mercator maps transform navigation?',
          },
          {
            date: '1558–1577',
            questionHeading: 'How did race-built galleons and lateen sails improve ocean ships?',
          },
          {
            date: '1560s–1570s',
            questionHeading: 'Why did Antwerp’s collapse drive English trade and Atlantic voyages?',
          },
          {
            date: '1577–1580',
            questionHeading: 'How did Francis Drake complete his 1577–80 circumnavigation?',
          },
          {
            date: '1580–1588',
            questionHeading: 'Why was Drake’s circumnavigation so significant for England?',
          },
        ],
        q1: {
          stem: 'Describe one feature of the impact of new technology on ships and sailing.',
          clue: 'Feature (1m) + specific factual detail such as astrolabes/quadrants, 1569 Mercator maps, or race-built galleons with lateen sails (1m).',
          wagoll:
            'One feature of the impact of new technology on sailing was accurate open-ocean navigation using brass astrolabes, quadrants, and Gerardus Mercator’s 1569 world map projection. By plotting true compass bearings as straight lines and measuring star latitude accurately, English captains could sail safely across vast oceans out of sight of coastlines.',
        },
        extended: {
          type: 'explain_12',
          questionNum: '2',
          tariff: 'Question 2: Explain Why [12 Marks]',
          shortLabel: 'Q2 Why',
          marks: 12,
          stem: 'Explain why Drake’s circumnavigation of the globe (1577–80) was significant.',
          stimulus: ['Spanish treasure', 'England’s reputation as a sea power'],
          wagoll:
            'First, Drake’s circumnavigation (1577–80) was financially and commercially transformative because of the vast haul of captured Spanish treasure brought back to Plymouth in September 1580. Having raided Spanish Pacific ports and captured Spanish treasure ships, the Golden Hind returned roughly £400,000 in bullion—delivering a staggering 4,700% profit to royal and noble investors. Elizabeth’s personal Crown share exceeded her entire annual income, enabling her to pay off England’s foreign debt while encouraging wealthy London merchants to fund joint-stock companies.\n\nSecond, the voyage dramatically elevated England’s reputation as a global sea power and inspired early colonial ambition. Despite losing four of his five ships and crossing the uncharted Pacific and Indian Oceans, Drake returned as the first Englishman to sail around the world. Furthermore, in June 1579 Drake landed on North America’s Pacific coast and claimed ‘Nova Albion’ for Queen Elizabeth, demonstrating that Philip II’s Pacific monopoly could be breached and inspiring Sir Walter Raleigh’s subsequent Virginia expeditions.\n\nFinally, the circumnavigation had major diplomatic significance by sharply escalating Anglo-Spanish hostility toward war. Furious at English plunder in waters claimed exclusively by Spain, Philip II demanded Drake’s execution as a pirate; instead, Elizabeth publicly boarded the Golden Hind in April 1581 and knighted Drake on deck. This calculated royal defiance humiliated Philip II, proved Elizabeth backed maritime aggression against Spain’s empire, and deepened the strategic rivalry that culminated in war in 1585.',
        },
      },
      {
        code: 'KT 3.4',
        num: 4,
        appLessonId: 'lesson_3_4',
        slug: 'kt3.4-virginia-roanoke',
        aliases: ['kt3.4-virginia-roanoke', 'kt3.4', 'lesson_3_4'],
        pages: 'pp. 10–11',
        textbookSpread: 'Textbook pp. 10–11',
        title: 'Attempted Colonisation of Virginia, 1584–90',
        enquiryQuestion:
          'Why did Sir Walter Raleigh promote Virginia, and why did both the 1585 and 1587 Roanoke settlements fail?',
        qrUrl: 'https://historystep.co.uk/?view=lessons&unit=eee&lesson=kt3.4-virginia-roanoke',
        vocabBank: [
          'Tiger',
          'Walter Raleigh',
          'Wingina',
          'CROATOAN',
          'Native Americans',
          'Ralph Lane',
          'Manteo',
          'John White',
          'Richard Grenville',
          'Roanoke',
        ],
        stages: [
          {
            date: '1584',
            questionHeading: 'Why did Sir Walter Raleigh plan to colonise Virginia in 1584?',
          },
          {
            date: 'APRIL 1585',
            questionHeading: 'Why did recruiting 107 soldiers and gentlemen weaken the 1585 voyage?',
          },
          {
            date: 'JUNE 1585–1586',
            questionHeading: 'How did the wreck of the Tiger ruin seed corn and force food reliance?',
          },
          {
            date: 'JUNE 1586',
            questionHeading: 'Why did killing Chief Wingina force Lane’s colonists to flee with Drake?',
          },
          {
            date: '1587–1590',
            questionHeading: 'Why did the Armada turn John White’s 1587 families into a Lost Colony?',
          },
        ],
        q1: {
          stem: 'Describe one feature of the significance of Raleigh in the attempted colonisation of Virginia.',
          clue: 'Feature (1m) + specific factual detail such as securing the 1584 royal charter, fundraising, naming Virginia, or bringing Manteo and Wanchese to London (1m).',
          wagoll:
            'One feature of Raleigh’s significance was masterminding, funding, and promoting the entire Virginia venture despite Elizabeth forbidding him to sail in person. Armed with his 1584 royal patent, Raleigh sent an initial scouting voyage, named ‘Virginia’ to honour the Queen, and recruited court investors and colonists.',
        },
        extended: {
          type: 'essay_16',
          questionNum: '3',
          tariff: 'Question 3: Evaluative Essay [16 Marks — Zero SPaG]',
          shortLabel: 'Q3 Agree',
          marks: 16,
          stem: '‘The drive to expand trade was the main reason for the attempted colonisation of Virginia.’ How far do you agree? Explain your answer.',
          stimulus: ['The significance of Raleigh', 'Rivalry with Spain'],
          wagoll:
            'The drive to expand trade and acquire raw materials untied to European rivals was a powerful economic motive behind the attempted colonisation of Virginia in the 1580s, yet strategic rivalry with Catholic Spain—championed by Sir Walter Raleigh—was equally crucial in winning royal backing from Queen Elizabeth.\n\nOn the one hand, commercial pressures strongly encouraged English merchants and courtiers to establish an American colony. Since the disruption of the Antwerp cloth market and Spanish trade embargoes had exposed England’s dangerous over-reliance on European wool exports, North America offered both a new market for English woollens and a direct source of raw materials—such as timber, wine, and hoped-for gold—without paying duties to Spanish middlemen. Friendly Native American trade scouted in 1584 also suggested rich commercial rewards.\n\nOn the other hand, geopolitical and religious rivalry with Philip II’s Spain gave Virginia urgent strategic purpose by 1584–85. As Anglo-Spanish tension slid toward open war under the Treaty of Nonsuch (1585), Elizabeth and her advisers backed Virginia primarily because Roanoke offered a permanent North American base from which English privateers could ambush Spanish treasure fleets sailing from the Caribbean—draining Philip II’s war chest while challenging Catholic domination of the New World.\n\nFinally, neither commercial nor anti-Spanish motives would have produced an expedition in 1584–87 without the personal ambition and organisation of Sir Walter Raleigh. Granted a royal patent by Elizabeth in 1584, Raleigh raised private wealth, flattered Elizabeth by naming the territory ‘Virginia’, brought Manteo and Wanchese to London so English scholars could learn their language, and organised both the 1585 Grenville/Lane venture and John White’s 1587 family colony.\n\nIn conclusion, I agree to a substantial extent, because long-term trade independence from Europe underpinned merchant investment. However, trade cannot be separated from anti-Spanish strategy: in the crisis years of 1584–88, Elizabeth approved Raleigh’s venture above all because Virginia promised to enrich English commerce while striking at Spain’s Atlantic treasure lifeline.',
        },
      },
    ],
    centrefold: {
      subtitle: '1558–1590: Education, Poor Relief Legislation, Global Navigation & the Roanoke Ventures',
      qrUrl: 'https://historystep.co.uk/?view=timeline&unit=eee&kt=3',
      nodes: [
        {
          num: 1,
          date: '1563 & 1560s',
          title: 'Population Rise & Artificers',
          teacherKey: [
            'Population rises from ~3m to ~4m alongside enclosure for sheep farming and price inflation.',
            '1563 Statute of Artificers caps wages and sets rules on local poor relief.',
            'Pamphlets stoke fears of wandering able-bodied beggars spreading crime and disorder.',
          ],
        },
        {
          num: 2,
          date: '1569',
          title: 'Mercator’s World Map',
          teacherKey: [
            'Gerardus Mercator publishes his cylindrical map projection with parallel latitude/longitude grid.',
            'Combined with brass astrolabes and quadrants, sailors plot accurate open-ocean compass bearings.',
            'John Hawkins pioneers fast, low-forecastle ‘race-built’ galleons with triangular lateen sails.',
          ],
        },
        {
          num: 3,
          date: '1572 & 1576',
          title: 'Vagabonds & Poor Relief Acts',
          teacherKey: [
            '1572 Vagabonds Act introduces compulsory parish poor rate alongside whipping and ear-burning.',
            '1576 Poor Relief Act recognises unemployment is economic as well as moral.',
            'Parishes supply raw wool/hemp for able-bodied work; stubborn vagrants sent to a House of Correction.',
          ],
        },
        {
          num: 4,
          date: '1576',
          title: 'Rise of London Playhouses',
          teacherKey: [
            'First permanent purpose-built playhouse (‘The Theatre’) opens in Shoreditch outside City walls.',
            'Followed by The Curtain (1577) and The Rose (1587); Queen’s Men formed in 1583.',
            'Penny pit spectators stand beneath covered gentry galleries; Puritans condemn plague and sin.',
          ],
        },
        {
          num: 5,
          date: 'Dec 1577–Sep 1580',
          title: 'Drake’s Circumnavigation',
          teacherKey: [
            'Drake sails Golden Hind through southern seas into the Pacific to raid Spanish silver.',
            'Claims Nova Albion (June 1579) on the Pacific coast before crossing the Indian Ocean home.',
            'Returns ~£400,000 treasure to Plymouth (4,700% investor profit) and boosts English sea prestige.',
          ],
        },
        {
          num: 6,
          date: '1584',
          title: 'Raleigh’s Virginia Charter',
          teacherKey: [
            'Mar 1584: Elizabeth grants Walter Raleigh a royal patent to colonise unclaimed North America.',
            'Initial scouts visit Roanoke Island and bring Native Americans Manteo and Wanchese to London.',
            'Raleigh plans trade expansion and a base for raiding Spanish Atlantic treasure fleets.',
          ],
        },
        {
          num: 7,
          date: '1585–Jun 1586',
          title: 'First Roanoke Colony Fails',
          teacherKey: [
            'Apr–Jun 1585: 107 male colonists (mostly soldiers, few farmers) sail under Grenville and Ralph Lane.',
            'Flagship Tiger hits a sandbar, seawater ruining seed corn and forcing reliance on Native Americans.',
            'Jun 1586: After Lane’s men ambush and kill Chief Wingina, starving settlers evacuate with Drake.',
          ],
        },
        {
          num: 8,
          date: '1587–Aug 1590',
          title: 'John White & ‘CROATOAN’',
          teacherKey: [
            '1587: John White leads 118 men, women, and children (including baby Virginia Dare) back to Roanoke.',
            '1588 Spanish Armada causes Elizabeth to impound every English ship, trapping White for 3 years.',
            'Aug 1590: White returns to find Roanoke deserted with ‘CROATOAN’ carved into a palisade post.',
          ],
        },
      ],
    },
    consolidation: {
      page12Title: 'Key Topic 3 Rapid Essay Blueprints: 5-Minute Exam Planning Grids [2 × 6m = 12 Marks]',
      blueprintA: {
        code: 'Blueprint A',
        examType: 'Paper 2 Q2 • Explain Why (12m Stem)',
        marks: 6,
        stem: 'Explain why English sailors went on voyages of exploration in the years 1558–88.',
        stimulus: ['the drive to expand trade', 'new technology on ships and sailing'],
        rows: [
          {
            label: 'Reason 1 (Stimulus 1)',
            evidenceModel: 'Antwerp cloth market disruption & Spanish embargoes hit woollen exports; merchants formed joint-stock companies for global trade.',
            linkModel: 'Forced London merchants and investors to fund oceanic expeditions hunting direct spice, silk, and New World markets.',
          },
          {
            label: 'Reason 2 (Stimulus 2)',
            evidenceModel: 'Brass astrolabes, quadrants/back-staffs, Mercator’s 1569 map projection, and Hawkins’s sleek race-built galleons with lateen sails.',
            linkModel: 'Made multi-month Atlantic and Pacific crossings far more accurate, seaworthy, and well-armed, enabling ambitious global voyages.',
          },
          {
            label: 'Reason 3 (Own Knowledge)',
            evidenceModel: 'Privateering wealth & Protestant rivalry with Spain: Drake’s 1577–80 Golden Hind raid on the Cacafuego yielded a 4,700% investor return.',
            linkModel: 'Spectacular bullion profits and patriotic desire to weaken Catholic Philip II’s empire inspired gentry and royal backing.',
          },
        ],
      },
      blueprintB: {
        code: 'Blueprint B',
        examType: 'Paper 2 Q3/Q4 • How Far Agree (16m Stem — Zero SPaG)',
        marks: 6,
        stem: '‘Education in the home and schools changed very little in early Elizabethan England.’ How far do you agree? Explain your answer.',
        stimulus: ['grammar schools', 'petty and dame schools'],
        forModel:
          'Education still reinforced the Great Chain of Being: ~70% of men and ~90% of women remained illiterate, farm labourers’ children worked from age six, and girls were barred from grammar schools and Oxford/Cambridge.',
        againstModel:
          'Over 70 new Protestant town grammar schools opened in the 1560s–70s (with scholarships for poorer bright boys), petty schools expanded middling male literacy to ~30%, and Emmanuel/Jesus Colleges & Inns of Court grew rapidly.',
        verdictModel:
          'Agree for the rural poor and women (strong continuity), but disagree for gentry, merchant, and yeoman boys, whose schooling and literacy expanded markedly.',
      },
      workoutTitle: 'Paper 2 Question 1 Feature Workout: High-Probability Spec Drills [6 × 2m = 12 Marks]',
      drills: [
        {
          num: '1(a)',
          stem: 'Describe one feature of education in the home in early Elizabethan England.',
          wagoll:
            'One feature of education in the home was private tuition for children of the nobility. Wealthy noble boys and girls were taught at home by university-educated tutors in Latin, French, music, dancing, and horse-riding, though noble girls also learned needlework and household management.',
        },
        {
          num: '1(b)',
          stem: 'Describe one feature of changing policies towards the poor in early Elizabethan England.',
          wagoll:
            'One feature of changing policies towards the poor was combining punishment with structured local support. The 1572 Vagabonds Act introduced a compulsory national poor rate alongside whipping and ear-boring for idle beggars, while the 1576 Poor Relief Act ordered parishes to supply raw wool and flax so the genuinely unemployed could work.',
        },
        {
          num: '1(c)',
          stem: 'Describe one feature of changing attitudes towards the poor in early Elizabethan England.',
          wagoll:
            'One feature of changing attitudes towards the poor was Parliament’s recognition by the 1576 Poor Relief Act that some able-bodied people were genuinely unemployed rather than lazy criminals, leading parishes to provide raw wool and flax so the deserving unemployed could earn a living.',
        },
        {
          num: '1(d)',
          stem: 'Describe one feature of new technology on ships and sailing in Elizabethan England.',
          wagoll:
            'One feature of new ship and sailing technology was combining low-castled English galleons with triangular lateen sails and precision astrolabes or quadrants. These improvements gave captains greater speed, manoeuvrability, and latitude accuracy for longer trans-oceanic voyages.',
        },
        {
          num: '1(e)',
          stem: 'Describe one feature of education in schools in early Elizabethan England.',
          wagoll:
            'One feature of education in schools was the rapid expansion of fee-paying town grammar schools for boys aged 10 to 14. Over 70 grammar schools were founded in the 1560s and 1570s, teaching a strict classical curriculum of Latin, Greek, scripture, and rhetoric from 6 a.m. to 5 p.m.',
        },
        {
          num: '1(f)',
          stem: 'Describe one feature of the drive to expand trade in the Elizabethan era.',
          wagoll:
            'One feature of the drive to expand trade was establishing royal chartered joint-stock companies to bypass Spanish and Antwerp markets. Merchants pooled capital in the Muscovy Company (Russia) and Levant Company (1581, Ottoman Empire) while explorers like Martin Frobisher searched for a Northwest Passage to Asia.',
        },
      ],
    },
    miniMock: {
      title: 'Key Topic 3 End-of-Topic Mini-Mock (1558–88)',
      totalMarks: 16,
      timeMinutes: 25,
      q1a: {
        stem: 'Describe one feature of the theatre in early Elizabethan England.',
        wagoll:
          'One feature of the Elizabethan theatre was socially mixed yet physically tiered audiences inside open-air playhouses like The Theatre (1576). Poorer ‘groundlings’ paid just one penny to stand in the uncovered yard around the stage while wealthy gentry paid extra to sit in covered galleries.',
      },
      q1b: {
        stem: 'Describe one feature of Drake’s circumnavigation of the globe.',
        wagoll:
          'One feature of Drake’s 1577–80 circumnavigation was raiding Spanish Pacific ports and treasure ships along South America. Sailing the Golden Hind through the Strait of Magellan, Drake captured the Spanish galleon Cacafuego carrying £140,000 in silver and jewels before crossing the Pacific home.',
      },
      q2: {
        questionNum: '2',
        tariff: 'Question 2: Explain Why [12 Marks]',
        stem: 'Explain why voyages of exploration increased during Elizabeth’s reign.',
        stimulus: ['new technology on ships and sailing', 'the drive to expand trade'],
        wagoll:
          'First, major advances in ship design and navigation made long oceanic voyages far safer and more achievable. Gerardus Mercator’s 1569 world map helped sailors plot straight-line bearings accurately, while improved astrolabes and quadrants enabled captains to calculate latitude on open oceans. Simultaneously, John Hawkins developed faster, low-castled ‘race-built’ galleons fitted with triangular lateen sails for manoeuvrability and heavier broadside cannon for protection, empowering English crews to survive journeys across the Atlantic and Pacific.\n\nSecond, disruption to traditional European commerce created an urgent drive to expand English trade routes. Rising tension with Catholic Spain damaged England’s vital woollen cloth exports through Antwerp in the Spanish Netherlands, pushing London merchants to search for alternative markets and Asian luxury goods without paying Spanish duties. Investors pooled money in chartered joint-stock companies—such as the Muscovy Company trading with Russia and the Levant Company (1581) reaching the Ottoman Empire—while sailors like Martin Frobisher searched for a Northwest Passage to Asia.\n\nFinally, rivalry with Spain and the lure of enormous privateering treasure attracted royal and gentry investment. After Spanish forces ambushed Hawkins at San Juan de Ulúa (1568), captains like Francis Drake sailed into the Pacific aboard the Golden Hind (1577–80), seizing roughly £400,000 in Spanish bullion (including the Cacafuego) and claiming Nova Albion (1579). These dazzling profits—and Elizabeth’s 1584 patent to Sir Walter Raleigh for Virginia—convinced wealthy courtiers to finance even bolder voyages challenging Philip II’s global empire.',
      },
    },
  },
};

const { applyCanonicalStageOverrides } = require('./components/canonical_stage_loader.cjs');
Object.values(EEE_BOOKLETS).forEach((b) => {
  if (Array.isArray(b.lessons)) applyCanonicalStageOverrides('eee', b.lessons);
});

require('./components/resolve_unit_enquiries.cjs').syncWorkbookEnquiryConfigs('eee', Object.values(EEE_BOOKLETS).flatMap(b => b.backCoverRows || []));

module.exports = {
  EEE_BOOKLETS,
};
