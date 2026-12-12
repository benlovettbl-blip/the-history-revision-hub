/**
 * Part 2 (KT2) Lesson Data (Lessons 5–8)
 * AQA GCSE (9–1) History Paper 2 Section B (8145/2B/C):
 * Elizabethan England, c1568–1603 — Life in Elizabethan Times
 */

const KT2_LESSONS = [
  // ==========================================================================
  // LESSON 5 (KT 2.1): A ‘Golden Age’? Living Standards, Gentry & Architecture
  // ==========================================================================
  {
    id: 'lesson_2_1',
    num: '05',
    ktNum: 2,
    prefix: 'KT 2.1',
    thematic_strand: 'Society, Economy & Architecture',
    title: 'KT 2.1: A ‘Golden Age’ — Living Standards, Gentry & the Great Rebuilding',
    enquiry: 'Was Elizabeth I’s reign really a ‘Golden Age’ for everyone in England?',
    datesBadge: 'c1568–1603',
    topicLabel: 'Part 2 (KT2): Life in Elizabethan Times',
    specification_anchor:
      '2.1 A ‘Golden Age’: living standards and fashions; growing prosperity and the rise of the gentry; the Elizabethan theatre and its achievements; attitudes to the theatre.',
    learning_objective:
      'Evaluate how living standards, fashions, growing prosperity, the rise of the gentry, and the Great Rebuilding divided Elizabethan England between wealthy elites and the labouring poor.',
    banner_image: '/images/aqa_elizabethan_england/l05_banner_hardwick_hall.jpg',
    banner_caption:
      'Hardwick Hall in Derbyshire, built in the 1590s by Bess of Hardwick and architect Robert Smythson to display gentry wealth through towering glass windows (CC BY-SA 4.0).',
    bridges: ['Great Chain', 'Rise of Gentry', 'Great Rebuilding', 'Schools & Universities', 'Golden Age Myth'],
    stages: [
      {
        stage: 1,
        date: '1558–1603',
        title: 'The Great Chain of Being & Living Standards',
        tag: '🪜 SOCIAL HIERARCHY',
        actor: 'Nobility, Gentry, Yeomen & Labouring Poor',
        trigger: 'Elizabethans believed God fixed every person’s rank from queen down to beggar.',
        desc: 'living standards • Great Chain of Being • wealthy elite • labouring poor',
        connective:
          'Created vast gaps in diet, housing, and comfort between rich landowners and ordinary wage earners.',
        question: 'How did the Great Chain of Being divide Elizabethan living standards?',
        level_4:
          'Elizabethans believed God ordered society in the Great Chain of Being, leaving the wealthy elite with rich meat banquets and brick houses while the labouring poor survived on rye bread, pottage, and rising prices.',
        vss_img: '/images/aqa_elizabethan_england/l05_banner_hardwick_hall.jpg',
        vss_stat: 'Top 5% Wealth • Bread & Pottage Diet',
        vss_html:
          'Under the <strong>Great Chain of Being</strong>, growing prosperity lifted <strong>living standards</strong> for the wealthy <strong>elite</strong> while the <strong>labouring poor</strong> ate coarse food and rye bread.',
        concept_widget: {
          type: 'stepper_cards',
          eyebrow: 'Interactive Social Ladder',
          title: 'Inside the Elizabethan Great Chain of Being',
          default_index: 0,
          caption: 'Tap each social rank to compare how living standards differed across Elizabeth’s kingdom.',
          steps: [
            {
              tab_label: '1. Nobles & Gentry',
              date: 'Top 5% of England',
              badge: 'Wealthy Elite',
              color: '#b45309',
              title: 'Titled Peers and Country Gentlemen',
              prose:
                'Around fifty noble families held great titles, supported beneath them by thousands of gentry squires who owned country manors, hired servants, and ran county courts.',
              so_what: 'Falling monastic land into private hands enriched this elite dramatically.',
            },
            {
              tab_label: '2. Yeomen & Merchants',
              date: 'Middling Sort',
              badge: 'Growing Comfort',
              color: '#0369a1',
              title: 'Freehold Farmers and Town Traders',
              prose:
                'Prosperous yeomen farmers and urban cloth merchants benefited from rising grain and wool prices, adding brick chimneys, glass panes, pewter plates, and feather beds to their homes.',
              so_what: 'Middling families saw the steepest everyday jump in household comfort.',
            },
            {
              tab_label: '3. Labouring Poor',
              date: 'Over Half the Nation',
              badge: 'Hardship & Hunger',
              color: '#991b1b',
              title: 'Farm Day-Labourers, Cottagers and Servants',
              prose:
                'Daily labourers owned no land, rented one-room mud-and-timber cottages, and spent nearly eighty per cent of their weekly wages on coarse barley or rye bread and vegetable pottage.',
              so_what: 'When harvests failed in the 1590s, wage workers fell rapidly into hunger.',
            },
          ],
        },
        paragraphs: [
          '<span class="para-ref">[1.1]</span> Elizabethan people believed God ordered all creation inside a strict ladder called the <strong>Great Chain of Being</strong>. At the peak sat the Queen and roughly fifty titled noble families. Beneath this wealthy <strong>elite</strong> stood country gentlemen, yeomen farmers, craftsmen, and the vast mass of the <strong>labouring poor</strong>. Challenging one’s fixed rank was treated as sin against heaven itself.',
          '<span class="para-ref">[1.2]</span> Everyday <strong>living standards</strong> reflected this steep social divide. Wealthy landowners dined on spiced venison, swan, roast beef, sweet marzipan, and imported wine while wearing velvet. By contrast, farm labourers lived in smoky two-room cottages. They ate coarse rye bread and pea pottage, drank weak ale, and rarely tasted fresh butchered meat.',
        ],
      },
      {
        stage: 2,
        date: '1560s–1590s',
        title: 'Growing Prosperity, Fashions & the Rise of the Gentry',
        tag: '💎 RISE OF THE GENTRY',
        actor: 'The Gentry, Yeomen & Sumptuary Inspectors',
        trigger: 'Ex-monastic land and trade profits turned country gentry into England’s booming class.',
        desc: 'growing prosperity • rise of the gentry • fashions • sumptuary laws',
        connective:
          'Shifted real wealth and local leadership away from old medieval barons toward educated country squires.',
        question: 'Why did the gentry grow richer and more powerful under Elizabeth I?',
        level_4:
          'Buying former monastic land, selling food to growing towns, and investing in overseas trade sparked the rise of the gentry, who showed off growing prosperity through expensive fashions despite royal sumptuary laws.',
        image: '/images/aqa_elizabethan_england/ki_bess_of_hardwick.jpg',
        image_alt:
          'Portrait of Elizabeth Talbot, Countess of Shrewsbury (Bess of Hardwick), wearing formal black velvet gown, crisp white lace ruff, and multiple strands of pearls',
        caption:
          'Bess of Hardwick rose from modest Derbyshire gentry through four strategic marriages to become England’s wealthiest woman after the Queen (Public Domain).',
        vss_photo: true,
        vss_stat: 'Ex-Abbey Lands • Starch Ruffs & Silk',
        vss_html:
          'Former abbey lands and trade fuelled the <strong>rise of the gentry</strong>, whose <strong>fashions</strong> and country estates showcased <strong>growing prosperity</strong>.',
        paragraphs: [
          '<span class="para-ref">[2.1]</span> Elizabeth’s reign saw unmistakable <strong>growing prosperity</strong> among landowners and town traders, led by the <strong>rise of the gentry</strong>. Unlike older titled barons, gentry families held no noble peerages, yet they bought former church estates sold off after Henry VIII closed monasteries. Farming wool and grain efficiently for England’s rising population multiplied gentry rents, while smart sons entered law, Parliament, and overseas trading ventures.',
          '<span class="para-ref">[2.2]</span> Wealthy elites flaunted new money through extravagant <strong>fashions</strong>. Both men and women stiffened pleated linen collars called ruffs with starch, padded woollen doublets into sharp silhouettes, and wore Venetian lace and pearl embroidery. Alarmed that merchants were dressing like lords, Elizabeth enforced strict <strong>sumptuary laws</strong> stating which rank could legally wear purple silk, cloth of gold, or sable fur.',
        ],
      },
      {
        stage: 3,
        date: '1570–1597',
        title: 'The Great Rebuilding, Robert Smythson & Hardwick Hall',
        tag: '🏛️ GREAT REBUILDING',
        actor: 'Bess of Hardwick & Architect Robert Smythson',
        trigger: 'Peace at home replaced grim castles with glass-filled prodigy houses like Hardwick Hall.',
        desc: 'Great Rebuilding • Hardwick Hall • Bess of Hardwick • Robert Smythson',
        connective:
          'Turned elite architecture from defensive stone forts into bright display palaces celebrating Tudor peace.',
        question: 'What did Hardwick Hall and the Great Rebuilding show about changing society?',
        level_4:
          'Because internal rebellions grew rarer, architect Robert Smythson designed bright gentry homes like Bess of Hardwick’s Hardwick Hall with vast glass windows, symmetry, and long galleries that celebrated wealth rather than warfare.',
        image: '/images/aqa_elizabethan_england/l05_bess_hardwick_chamber_interior.jpg',
        image_alt:
          'High Great Chamber inside Hardwick Hall featuring carved plaster hunting frieze, Brussels tapestries, and vast tall mullioned windows',
        caption:
          'The High Great Chamber at Hardwick Hall, demonstrating Renaissance symmetry, plasterwork decoration, and huge glass windows during the Great Rebuilding (CC BY-SA 4.0).',
        vss_photo: true,
        vss_stat: '1590–1597 • “More Glass Than Wall”',
        vss_html:
          'In the <strong>Great Rebuilding</strong>, <strong>Robert Smythson</strong> designed <strong>Hardwick Hall</strong> for <strong>Bess of Hardwick</strong> with huge glass windows instead of castle arrow slits.',
        paragraphs: [
          '<span class="para-ref">[3.1]</span> Across peaceful counties, richer landowners launched what historians call the <strong>Great Rebuilding</strong>. Medieval barons had built thick defensive castles with narrow arrow slits. Under Elizabeth, gentry builders replaced cramped dark halls with symmetrical brick and limestone houses. These bright country homes boasted tall chimneys, warm oak panelling, and spacious long galleries.',
          '<span class="para-ref">[3.2]</span> No building summed up gentry ambition better than <strong>Hardwick Hall</strong> in Derbyshire. It was completed between 1590 and 1597 by England’s second-richest woman, <strong>Bess of Hardwick</strong>, and pioneer architect <strong>Robert Smythson</strong>. Local rhyme declared the mansion had "more glass than wall", proclaiming wealth when glass cost fortunes. Beneath her roofline initials, poorer yeomen also upgraded wooden halls with glass windows and brick hearths.',
        ],
      },
      {
        stage: 4,
        date: '1560s–1603',
        title: 'Education, Grammar Schools & Expanding Universities',
        tag: '📚 EDUCATION BOOM',
        actor: 'Merchant Founders, Grammar Pupils & University Scholars',
        trigger: 'Endowed grammar schools trained gentry and merchant boys for law, Church, and office.',
        desc: 'grammar schools • Oxford • Cambridge • literacy • girls’ education',
        connective:
          'Equipped middling and gentry sons for royal administration while excluding almost all poor children and girls.',
        question: 'Who benefited from the expansion of grammar schools and universities?',
        level_4:
          'Wealthy merchants and nobles founded dozens of grammar schools alongside expanding Oxford and Cambridge colleges to train gentry and yeomen sons in Latin, rhetoric, and law, though poor children and most girls remained excluded.',
        image: '/images/aqa_elizabethan_england/l05_oxford_college_1675.jpg',
        image_alt:
          'Historic architectural engraving showing quadrangles, stone halls, and spires of an Oxford University college',
        caption:
          'Oxford University colleges expanded sharply under Elizabeth I as wealthy gentry sent sons to learn law and politics alongside future clergy (Public Domain).',
        vss_photo: true,
        vss_stat: '72+ New Schools • Latin & Law',
        vss_html:
          'Expanded <strong>grammar schools</strong>, <strong>Oxford</strong>, and <strong>Cambridge</strong> raised male gentry literacy while leaving most working families and women reliant on home training.',
        paragraphs: [
          '<span class="para-ref">[4.1]</span> Alongside finer houses came a sharp expansion in formal schooling for middling and elite boys. Towns and charitable merchants founded over seventy new <strong>grammar schools</strong> across England, teaching Latin, Greek, debating, and Bible study from six in the morning until late afternoon. Bright yeomen’s sons sometimes won scholarships alongside gentleman boys, helping gentry families master royal law and estate accounting.',
          '<span class="para-ref">[4.2]</span> Higher up, <strong>Oxford</strong> and <strong>Cambridge</strong> doubled in student numbers, founding new colleges like Jesus College, Oxford in 1571. London’s Inns of Court functioned almost as a third university training future MPs and Justices of the Peace. Even so, schooling remained deeply unequal: parish poor children worked the fields from age seven, while girls—apart from wealthy heiresses educated by private tutors—learned only needlework and housekeeping.',
        ],
      },
      {
        stage: 5,
        date: '1590s–1603',
        title: 'The ‘Golden Age’ Debate: Myth vs Reality',
        tag: '⚖️ GOLDEN AGE DEBATE',
        actor: 'Courtiers, Poets, Historians & Rural Poor',
        trigger: 'Gloriana propaganda celebrated peace and art while ignoring inflation, plague, and hunger.',
        desc: 'Golden Age • Gloriana propaganda • poverty • war taxes • inequality',
        connective:
          'Shows the "Golden Age" label fit wealthy patrons and playwrights far better than struggling day-labourers.',
        question: 'Why do modern historians question calling Elizabeth I’s reign a ‘Golden Age’?',
        level_4:
          'While literature, drama, and gentry architecture flourished, historians question the ‘Golden Age’ myth because royal propaganda masked persecution of Catholics, rising inflation, deadly plague outbreaks, and severe 1590s famine.',
        vss_img: '/images/aqa_elizabethan_england/elizabeth_ermine_portrait.jpg',
        vss_stat: 'Culture vs Hardship • 1590s Crisis',
        vss_html:
          'Royal portraits spun a dazzling <strong>Golden Age</strong> image, yet rising prices, plague, and <strong>labouring poor</strong> hardship meant prosperity reached only a narrow minority.',
        concept_widget: {
          type: 'stepper_cards',
          eyebrow: 'Historical Interpretation Weigh-Up',
          title: 'Testing the Elizabethan ‘Golden Age’ Claim',
          default_index: 0,
          caption: 'Compare the achievements celebrated in royal propaganda against everyday realities.',
          steps: [
            {
              tab_label: 'Case FOR a Golden Age',
              date: 'Culture & Stability',
              badge: 'Elite Achievement',
              color: '#047857',
              title: 'Architecture, Drama, Trade and Relative Peace',
              prose:
                'England avoided brutal foreign religious civil wars, expanded overseas voyages, built Hardwick Hall, raised male gentry literacy, and produced Shakespeare’s plays and brilliant portrait art.',
              so_what: 'For landlords, merchants, and playwrights, opportunities expanded rapidly.',
            },
            {
              tab_label: 'Case AGAINST a Golden Age',
              date: 'Poverty & Tension',
              badge: 'Hidden Hardship',
              color: '#b91c1c',
              title: 'Inflation, Famine, War Costs and Persecution',
              prose:
                'Real wages halved across the century, four harvests failed in 1594–97, plague killed thousands in London, Catholic priests were executed, and bloody English conquest scarred Ireland.',
              so_what: 'Ordinary labourers often endured falling living standards behind palace splendour.',
            },
          ],
        },
        paragraphs: [
          '<span class="para-ref">[5.1]</span> Later writers praised Elizabeth’s reign as a romantic <strong>‘Golden Age’</strong> of peace, poetry, and national pride. Court festivals, portrait symbolism, and writers such as Edmund Spenser encouraged subjects to view Elizabeth as "Gloriana", bringing harmony after Mary I’s burnings. England genuinely escaped the bloody religious civil wars tearing France apart, while architecture, music, and drama scaled heights unmatched before.',
          '<span class="para-ref">[5.2]</span> Modern historians, however, stress how unevenly this wealth was shared. Rising population and falling silver value drove relentless food inflation, halving the real spending power of farm wages between 1550 and 1600. Deadly plague epidemics shut London streets repeatedly, religious dissenters faced heavy fines or execution, and 1590s famine starved northern parishes—making England a golden age chiefly for the <strong>wealthy elite</strong>.',
        ],
      },
    ],
    sources: [
      {
        letter: 'A',
        title: 'William Harrison Describes Diet and Wealth Across Classes (1577)',
        type: 'text',
        quote:
          'The nobility do not sit down without great variety of meats and costly spices, while merchants dine cleanly upon beef and wine. Yet our poor artificers and husbandmen must content themselves with brown bread of rye and thin pottage when grain grows dear.',
        provenance:
          'Adapted from William Harrison’s Description of England, published in Holinshed’s Chronicles (1577).',
        question_badge: 'Social Inequality',
        question: 'How does Source A support the view that living standards were sharply divided in Elizabethan England?',
        model_answer:
          'Source A contrasts the varied meats, spices, and wine enjoyed by nobles and merchants with the plain rye bread and thin pottage eaten by ordinary workers when food prices rose.',
        context:
          'William Harrison was a country parson in Essex who observed everyday Tudor houses, furniture, and meals closely.',
        discussion_prompt:
          'Why is an observant rural parson’s description useful alongside grand noble portraits when measuring living standards?',
      },
      {
        letter: 'B',
        title: 'Woodcut of an Elizabethan Tudor Schoolroom',
        type: 'image',
        image: '/images/aqa_elizabethan_england/l05_tudor_schoolroom_woodcut.jpg',
        image_alt:
          '16th-century woodcut showing a robed Tudor schoolmaster seated at a high desk holding a birch switch while boys sit reading open books',
        caption:
          'Tudor woodcut showing a grammar schoolmaster instructing male pupils with Latin texts and a birch rod (Public Domain).',
        provenance: 'Contemporary 16th-century printed woodcut of an English schoolroom.',
        question_badge: 'Material Culture',
        question: 'What does Source B reveal about discipline and who attended Elizabethan grammar schools?',
        model_answer:
          'Source B shows boys learning from printed books under strict discipline symbolised by the master’s birch rod, confirming that formal Latin schooling was restricted to male pupils.',
        context:
          'School days lasted from six in the morning until five in the evening, six days a week, using corporal punishment regularly.',
        discussion_prompt:
          'Why did Elizabethan towns exclude girls from grammar schools even though England was ruled by a highly educated queen?',
      },
      {
        letter: 'C',
        title: 'Bess of Hardwick Instructs Builders at Hardwick Hall (1590s)',
        type: 'text',
        quote:
          'See that the great chamber stonework and tall casements go forward without delay before frost catches the mortar, for I mean no house in Derbyshire to match its light and height.',
        provenance:
          'Adapted from building instructions and estate papers of Elizabeth, Countess of Shrewsbury (Bess of Hardwick), c1591–1597.',
        question_badge: 'Gentry Ambition',
        question: 'What does Source C tell historians about why the gentry invested in the Great Rebuilding?',
        model_answer:
          'Source C shows Bess of Hardwick demanding towering height and abundant light so Hardwick Hall would outshine rival gentry and noble houses in Derbyshire as a monument to her status.',
        context:
          'Born into minor Derbyshire gentry, Bess amassed vast coal, lead, and land wealth through four shrewd marriages.',
        discussion_prompt:
          'Why did ambitious Elizabethan gentry spend fortunes on huge glass windows instead of defensive castle battlements?',
      },
      {
        letter: 'D',
        title: 'The Ermine Portrait of Queen Elizabeth I (1585)',
        type: 'image',
        image: '/images/aqa_elizabethan_england/elizabeth_ermine_portrait.jpg',
        image_alt:
          'Oil painting of Queen Elizabeth I wearing black velvet gown, gold and pearl jewellery, huge lace ruff, and a tiny crowned ermine resting on her sleeve',
        caption:
          'The Ermine Portrait (1585), displaying sumptuous velvet, pearl embroidery, and lace ruffs restricted to the highest rank under sumptuary laws (Public Domain).',
        provenance: 'Attributed to William Segar, painted in 1585 at Hatfield House.',
        question_badge: 'Royal Image & Fashion',
        question: 'How does Source D show the link between Elizabethan fashion and royal authority?',
        model_answer:
          'Source D uses huge lace ruffs, pearl-encrusted velvet, and a royal ermine symbol of purity to set Elizabeth visibly above ordinary subjects, reinforcing sumptuary laws and Gloriana prestige.',
        context:
          'A single gilded gown in Elizabeth’s wardrobe could cost more than an ordinary farm labourer earned in twenty years.',
        discussion_prompt:
          'Why did Elizabeth pass strict sumptuary laws punishing subjects who wore fabrics above their social rank?',
      },
      {
        letter: 'E',
        title: 'A Suffolk Parish Inventory of a Farm Labourer’s Cottage (1589)',
        type: 'text',
        quote:
          'In the hall: one plain board table on trestles, one iron pot, two wooden bowls, and two stools. In the loft: one straw mattress and one old blanket. Total goods valued at twenty-eight shillings.',
        provenance:
          'Adapted from surviving 1589 probate inventories of rural Suffolk cottages.',
        question_badge: 'History from Below',
        question: 'How does Source E challenge the idea of widespread prosperity across all classes?',
        model_answer:
          'Source E proves that even late in Elizabeth’s reign, a rural labourer’s entire lifetime possessions amounted to bare stools, an iron pot, and a straw mattress worth only twenty-eight shillings.',
        context:
          'Historians use thousands of parish probate inventories to test whether rising prosperity reached ordinary cottages.',
        discussion_prompt:
          'How do ordinary household lists like Source E change our verdict on the "Golden Age"?',
      },
    ],
    vocab: [
      { term: 'Great Chain of Being', definition: 'The Elizabethan belief that God arranged all creation in a fixed ladder from Queen and nobles down to labourers.' },
      { term: 'Gentry', definition: 'Wealthy untitled landowners below the nobility who grew rich from ex-monastic lands, farming, and local office.' },
      { term: 'Sumptuary laws', definition: 'Royal rules stating which fabrics, furs, and colours each social rank was permitted to wear.' },
      { term: 'Great Rebuilding', definition: 'The boom in building comfortable glass-windowed gentry mansions and brick-chimneyed farmhouses under Elizabeth.' },
      { term: 'Hardwick Hall', definition: 'Famed Derbyshire prodigy house built 1590–97 for Bess of Hardwick, celebrated for having "more glass than wall".' },
      { term: 'Bess of Hardwick', definition: 'Elizabeth Talbot; shrewd Derbyshire gentlewoman who rose to become England’s wealthiest woman after the Queen.' },
      { term: 'Robert Smythson', definition: 'Leading Elizabethan architect who designed symmetrical Renaissance gentry mansions including Hardwick Hall and Wollaton.' },
      { term: 'Grammar school', definition: 'Fee-paying or endowed town school teaching Latin, Greek, and rhetoric primarily to gentry and merchant boys.' },
    ],
    vocab_cloze_text:
      'Society followed the [Great Chain of Being], reinforced by [Sumptuary laws] controlling dress. As former abbey land enriched the [Gentry], the [Great Rebuilding] took shape when [Bess of Hardwick] hired architect [Robert Smythson] to raise glass-filled [Hardwick Hall], while merchants endowed [Grammar school] foundations for gentry and yeomen sons.',
    quiz: [
      { stage: 1, q: 'What did Elizabethans believe the Great Chain of Being showed?', options: ['God fixed every person’s rank in a strict social ladder', 'All citizens had equal voting rights', 'Merchants ruled above kings and nobles', 'Only playwrights could own stone houses'], a: 'God fixed every person’s rank in a strict social ladder', explanation: 'Challenging social hierarchy was viewed as offending divine order.' },
      { stage: 1, q: 'Roughly how many titled noble families stood directly beneath Elizabeth I at the top of society?', options: ['Five', 'Fifty', 'Five thousand', 'Fifty thousand'], a: 'Fifty', explanation: 'England’s peerage numbered only around fifty noble households.' },
      { stage: 1, q: 'What formed the daily staple food of the Elizabethan labouring poor?', options: ['Coarse rye or barley bread and vegetable pottage', 'Imported sugar marzipan and venison', 'French wine and roast swan', 'Spiced oranges and white cake'], a: 'Coarse rye or barley bread and vegetable pottage', explanation: 'Wage workers spent most income on dark bread and broth, rarely tasting meat.' },
      { stage: 1, q: 'Which middling groups stood between nobles and the labouring poor?', options: ['Country gentlemen, yeomen farmers, and craftsmen', 'Homeless vagabonds', 'Monks and nuns', 'Spanish sailors'], a: 'Country gentlemen, yeomen farmers, and craftsmen', explanation: 'Landowners and skilled middling groups stood well above daily farm labourers.' },
      { stage: 2, q: 'What former property helped spark the rise of the gentry?', options: ['Former church estates sold after Henry VIII closed monasteries', 'William the Conqueror’s Doomsday gifts', 'Selling royal palaces in Westminster', 'Importing Irish farmland'], a: 'Former church estates sold after Henry VIII closed monasteries', explanation: 'Ambitious gentry bought abbey estates and profited from rising rents and wool.' },
      { stage: 2, q: 'What did Elizabethan sumptuary laws control?', options: ['Which rank could wear purple silk, cloth of gold, or sable fur', 'How many plays Shakespeare wrote yearly', 'When parishes held church bells', 'How wide ships could sail across the Channel'], a: 'Which rank could wear purple silk, cloth of gold, or sable fur', explanation: 'Elizabeth sought to keep merchants from dressing above their station like lords.' },
      { stage: 2, q: 'What neck fashion did wealthy Elizabethans stiffen with starch and Venetian lace?', options: ['Pleated linen ruffs', 'Leather cravats', 'Chainmail collars', 'Woollen hoods'], a: 'Pleated linen ruffs', explanation: 'Starched linen ruffs became an unmistakable badge of elite wealth.' },
      { stage: 2, q: 'Apart from estate rents, where did smart gentry sons seek profitable new careers?', options: ['Law, Parliament, and overseas trading ventures', 'Building medieval castles', 'Serving Catholic monasteries', 'Working as farm day-labourers'], a: 'Law, Parliament, and overseas trading ventures', explanation: 'Educated younger gentry sons climbed steadily through law and trade.' },
      { stage: 3, q: 'What architectural change defined the Elizabethan Great Rebuilding?', options: ['Replacing grim castles with bright symmetrical glass-windowed houses', 'Building stone forts along the Scottish border', 'Pulling down London’s bridges', 'Forbidding brick chimneys in villages'], a: 'Replacing grim castles with bright symmetrical glass-windowed houses', explanation: 'Domestic peace let builders prioritise light, comfort, and display over defence.' },
      { stage: 3, q: 'Who was the famed architect hired by Bess of Hardwick to design Hardwick Hall?', options: ['Robert Smythson', 'Inigo Jones', 'Christopher Wren', 'William Cecil'], a: 'Robert Smythson', explanation: 'Robert Smythson pioneered tall glass-filled English Renaissance prodigy houses.' },
      { stage: 3, q: 'What famous Derbyshire saying summed up Hardwick Hall’s 1597 design?', options: ['"Hardwick Hall, more glass than wall"', '"Built of mud to keep out Spain"', '"Smaller than a yeoman’s barn"', '"Dark inside as a Norman keep"'], a: '"Hardwick Hall, more glass than wall"', explanation: 'Huge clear glass windows advertised extraordinary gentry wealth.' },
      { stage: 3, q: 'Which new indoor room became popular in Elizabethan great houses for winter walking and displaying portraits?', options: ['The Long Gallery', 'The Dungeon Keep', 'The Drawbridge Gatehouse', 'The Guard Barracks'], a: 'The Long Gallery', explanation: 'Long galleries ran along upper storeys to display tapestries and family portraits.' },
      { stage: 4, q: 'Over how many new grammar schools were founded during Elizabeth I’s reign?', options: ['Seven', 'Over seventy', 'Over seven hundred', 'None'], a: 'Over seventy', explanation: 'Endowed grammar schools grew rapidly to prepare boys for universities and trade.' },
      { stage: 4, q: 'Which two ancient English universities doubled in student numbers under Elizabeth?', options: ['Oxford and Cambridge', 'Durham and Bristol', 'York and Norwich', 'Edinburgh and Dublin'], a: 'Oxford and Cambridge', explanation: 'Both Oxford and Cambridge became finishing schools for gentry MPs and clergy.' },
      { stage: 4, q: 'What formed the core daily curriculum in Elizabethan grammar schools?', options: ['Latin, Greek, rhetoric, and Bible study', 'Engineering, navigation, and gunpowder', 'French ballet and Italian opera', 'Farming and sheep shearing'], a: 'Latin, Greek, rhetoric, and Bible study', explanation: 'Classical languages opened careers in the Church, royal courts, and law.' },
      { stage: 4, q: 'Who remained largely excluded from grammar schools and universities?', options: ['Labouring poor children and almost all girls', 'Sons of wealthy town merchants', 'Younger sons of knights', 'Future Anglican clergy'], a: 'Labouring poor children and almost all girls', explanation: 'Poor youths worked early, while wealthy girls studied privately at home.' },
      { stage: 5, q: 'What happened to the real purchasing power of farm workers’ wages between 1550 and 1600?', options: ['It roughly doubled', 'It stayed unchanged', 'It roughly halved due to food inflation', 'It disappeared completely in 1559'], a: 'It roughly halved due to food inflation', explanation: 'Rising prices outpaced static daily pay, squeezing ordinary labourers hard.' },
      { stage: 5, q: 'Why did poets like Edmund Spenser describe Elizabeth I as "Gloriana"?', options: ['To view Elizabeth as bringing harmony after Mary I’s burnings', 'Because she conquered northern Spain', 'Because she abolished all taxes', 'To mock Robert Dudley in 1588'], a: 'To view Elizabeth as bringing harmony after Mary I’s burnings', explanation: 'Court artists and poets shaped loyal opinion behind polished royal imagery.' },
      { stage: 5, q: 'Which economic shift between 1550 and 1600 challenges the Golden Age claim?', options: ['Inflation halved the spending power of farm wages while plague hit London', 'A French conquest of Kent', 'Complete collapse of grammar schools', 'Elizabeth banning all sheep farming'], a: 'Inflation halved the spending power of farm wages while plague hit London', explanation: 'Food inflation, plague, and 1590s famine brought severe hardship to working families.' },
      { stage: 5, q: 'For which group was Elizabethan England chiefly a ‘Golden Age’?', options: ['Making England a golden age chiefly for the wealthy elite', 'Every English villager owned glass windows by 1600', 'Only sailors earned money during the reign', 'England experienced constant civil war in the 1570s'], a: 'Making England a golden age chiefly for the wealthy elite', explanation: 'Social class determined whether Elizabeth’s reign felt golden or grim.' },
    ],
    exam_practice: {
      q1: {
        question: 'How convincing is Interpretation A about whether Elizabethan England was a ‘Golden Age’? Explain your answer based on your contextual knowledge and what it says in Interpretation A. [8 marks]',
        interpretation: {
          label: 'Interpretation A',
          author: 'Adapted from a cultural history of Tudor Britain (2018)',
          text: 'Elizabeth I’s reign truly deserves its fame as England’s Golden Age. Rising prosperity reshaped the entire nation, turning muddy cottages into glass-windowed homes, sending ordinary boys into thriving grammar schools, and filling every table with better food and finer clothes.',
        },
        tier_l1:
          'Interpretation A says everyone got rich in a Golden Age with glass houses and better schools. However, poor people stayed poor, ate rye bread, and suffered bad harvests in the 1590s.',
        tier_l2:
          'Interpretation A is partly convincing because the gentry and yeomen enjoyed growing prosperity during the Great Rebuilding, seen at Hardwick Hall, while over seventy grammar schools opened. However, it exaggerates how far wealth spread because the labouring poor saw real wages halve, endured rye bread and pottage diets, and suffered famine in the 1590s.',
        tier_l4:
          '<p>Interpretation A is convincing in recognising genuine economic and cultural expansion among England’s upper and middling ranks. Buying ex-monastic estates and profiting from wool and grain sparked the rise of the gentry, who rebuilt medieval timber halls into symmetrical brick and stone houses fitted with chimneys, pewterware, and glass panes during the Great Rebuilding. Prodigy houses like Bess of Hardwick’s Hardwick Hall—designed by Robert Smythson—alongside over seventy new grammar schools and booming Oxford and Cambridge admissions prove that opportunities genuinely widened for gentlemen and prosperous yeomen.</p><p>However, Interpretation A is largely unconvincing in claiming this Golden Age reshaped "the entire nation" and lifted every table. Under the rigid Great Chain of Being, over half of England belonged to the labouring poor, whose daily wages lost roughly half their buying power to inflation between 1550 and 1600. Farm labourers still rented bare two-room cottages, ate dark barley bread and vegetable pottage, could not enter grammar schools, and faced acute hunger during four failed harvests between 1594 and 1597.</p><p>Therefore, while Interpretation A rightly highlights elite architectural, educational, and fashionable vitality, it seriously exaggerates how widely prosperity reached ordinary English families.</p>',
      },
      q2: {
        question: 'Explain what was important about the rise of the gentry in Elizabethan England. [8 marks]',
        tier_l1:
          'The rise of the gentry was important because country gentlemen bought old monastery land, built big houses like Hardwick Hall, and wore silk clothes.',
        tier_l2:
          'The rise of the gentry was important first because gentlemen enriched by ex-monastic lands took over vital local government roles as Justices of the Peace and MPs. Second, their growing prosperity drove the Great Rebuilding of glass-filled mansions like Hardwick Hall and boosted grammar school and university education.',
        tier_l4:
          '<p>The rise of the gentry was politically vital because it reshaped how England was governed at both national and parish level. Having purchased former monastic estates earlier in the century and profited from rising agricultural rents and overseas trade, untitled gentry squires came to dominate the House of Commons and serve unpaid as Justices of the Peace. By binding ambitious county gentlemen directly to Crown law enforcement and Quarter Sessions courts, Elizabeth maintained order across England without a costly royal army or salaried bureaucracy.</p><p>Socially and culturally, the gentry’s growing prosperity transformed England’s landscape and education. Determined to display status inside the Great Chain of Being, gentry patrons launched the Great Rebuilding—exemplified by Bess of Hardwick and Robert Smythson’s glass-filled Hardwick Hall—while competing through starched ruffs and fine fashions despite royal sumptuary laws. At the same time, gentry demand for legally trained administrators doubled student numbers at Oxford, Cambridge, and endowed grammar schools, cementing the gentry as England’s enduring ruling class.</p>',
      },
      q3: {
        question: 'Write an account of how living standards changed during Elizabeth I’s reign. [8 marks]',
        tier_l1:
          'Living standards went up for rich nobles and gentry who built Hardwick Hall and wore nice clothes, while poor people still lived in small houses and struggled when food got expensive.',
        tier_l2:
          'Early in the reign, rising wool and grain profits enabled gentry and yeomen to upgrade homes with brick chimneys, glass windows, and pewterware during the Great Rebuilding. However, ongoing population growth and food inflation squeezed the labouring poor’s real wages, leading to severe hardship during the 1594–97 bad harvests.',
        tier_l4:
          '<p>Living standards changed sharply along class lines across Elizabeth I’s reign, widening the gap between landed families and wage earners. Beginning in the 1560s and 1570s, rising food and wool prices combined with domestic peace enrichment triggered the Great Rebuilding for gentry and prosperous yeomen. Families replaced smoky open hearths with brick chimneys, fitted clear glass windows instead of wooden shutters, and swapped wooden trenchers for pewter dishes and feather beds—reaching an elite peak in mansions like Hardwick Hall in the 1590s and expanding grammar school education for gentry boys.</p><p>Yet for the labouring poor—over half the population—the long-term trend ran in reverse. Rapid population growth outpaced jobs, driving bread prices up while real wages roughly halved between 1550 and 1600. Cottagers still survived on dark rye bread and thin pottage in bare timber dwellings. By the 1590s, four failed harvests alongside war taxation tipped fragile living standards into acute poverty, prompting Parliament’s 1601 Poor Law.</p>',
      },
    },
    four_corners: {
      prompt: 'Which judgement best captures Elizabethan society between 1568 and 1603?',
      corners: [
        { label: 'Genuine Golden Age', summary: 'Peace, architecture, drama & gentry mobility flourished like never before.' },
        { label: 'Golden ONLY for Elites', summary: 'Gentry and yeomen prospered hugely while day-labourers faced rising inflation.' },
        { label: 'Deeply Divided Nation', summary: 'Great Chain of Being & sumptuary laws hardened gaps between rich and poor.' },
        { label: 'Strained Late Crisis', summary: '1590s plague, famine & war costs tarnished early Elizabethan optimism.' },
      ],
    },
  },

  // ==========================================================================
  // LESSON 6 (KT 2.2): Culture, Pastimes & the Elizabethan Theatre
  // ==========================================================================
  {
    id: 'lesson_2_2',
    num: '06',
    ktNum: 2,
    prefix: 'KT 2.2',
    thematic_strand: 'Culture, Theatre & Public Debate',
    title: 'KT 2.2: Culture, Pastimes & the Elizabethan Theatre',
    enquiry: 'Why did the Elizabethan theatre flourish despite fierce opposition?',
    datesBadge: '1576–1603',
    topicLabel: 'Part 2 (KT2): Life in Elizabethan Times',
    specification_anchor:
      '2.1 A ‘Golden Age’: living standards and fashions; growing prosperity and the rise of the gentry; the Elizabethan theatre and its achievements; attitudes to the theatre.',
    learning_objective:
      'Explain the achievements of the Elizabethan theatre, including the Globe and William Shakespeare, and analyse why it attracted both strong court support and fierce Puritan and civic opposition.',
    banner_image: '/images/aqa_elizabethan_england/l06_banner_visscher_southwark.jpg',
    banner_caption:
      'Claes Jansz Visscher’s 1616 engraving of London’s Bankside showing the polygonal Globe and Bear Garden theatres crowded just south of London Bridge (Public Domain).',
    bridges: ['Tudor Pastimes', 'Purpose-Built Playhouses', 'The Globe Stage', 'Shakespeare & Patrons', 'Support vs Opposition'],
    stages: [
      {
        stage: 1,
        date: '1558–1603',
        title: 'Everyday Pastimes, Music & Blood Sports',
        tag: '🐻 SPORT & LEISURE',
        actor: 'Nobles, Apprentices & Tavern Spectators',
        trigger: 'Before theatres opened, rich hunted deer while crowds packed Southwark bear-baiting rings.',
        desc: 'pastimes • blood sports • bear-baiting • inns • music',
        connective:
          'Built lively commercial Bankside entertainment districts where the first permanent playhouses soon stood.',
        question: 'How did leisure pastimes differ between rich elites and ordinary workers?',
        level_4:
          'Wealthy nobles enjoyed hawking, deer hunting, real tennis, and lute music, while ordinary workers played rough parish football, sang ballads in taverns, and gambled on bloody Southwark bear-baiting and cockfighting.',
        image: '/images/aqa_elizabethan_england/l06_southwark_bear_baiting.jpg',
        image_alt:
          'Historic woodcut map detail of Southwark Bankside depicting two round amphitheatres labelled The Bolle bayting and The Beare bayting',
        caption:
          '16th-century Agas map detail of Bankside showing bull-baiting and bear-baiting rings outside City of London control (Public Domain).',
        vss_photo: true,
        vss_stat: 'Hunting vs Bear-Baiting • Bankside',
        vss_html:
          'Nobles hunted deer and played tennis, while ordinary Londoners bet on bloody Southwark <strong>bear-baiting</strong> before theatres transformed popular culture.',
        paragraphs: [
          '<span class="para-ref">[1.1]</span> Before purpose-built playhouses appeared, leisure in Elizabethan England reflected rank just as sharply as clothes and meals. Nobles and gentry filled private estates with costly deer hunts, falconry, fencing, real tennis, and evening lute music. Educated courtiers wrote love sonnets and danced energetic galliards at Whitehall festivals, treating refined leisure as proof of noble breeding.',
          '<span class="para-ref">[1.2]</span> Working villagers and London apprentices sought noisy communal fun on holy days and Sunday afternoons. Men played chaotic village football across open fields, danced round maypoles, and crowded taverns to hear street ballads. Across the River Thames in Southwark’s Bankside—outside City magistrates’ reach—throngs gambled pennies watching mastiff dogs attack chained bears, bulls, and fighting cocks inside timber arenas.',
        ],
      },
      {
        stage: 2,
        date: '1576–1599',
        title: 'Birth of Permanent Theatres & the Globe',
        tag: '🎭 RISE OF PLAYHOUSES',
        actor: 'James Burbage, Richard Burbage & Southwark Builders',
        trigger: 'City bans pushed actor James Burbage to erect permanent timber playhouses outside London’s walls.',
        desc: 'The Theatre 1576 • the Globe 1599 • Southwark • purpose-built theatres',
        connective:
          'Turned roaming street players into wealthy shareholders running commercial stages for thousands daily.',
        question: 'Why did acting move into permanent buildings like the Globe?',
        level_4:
          'Banned inside London walls in 1574, actor-manager James Burbage built The Theatre in Shoreditch in 1576, and his sons later rebuilt its timbers in Southwark in 1599 as the iconic Globe.',
        image: '/images/aqa_elizabethan_england/l06_globe_theatre_hollar_1647.jpg',
        image_alt:
          '17th-century etching by Wenceslaus Hollar depicting the polygonal timber Globe theatre in Southwark beside the Hope playhouse',
        caption:
          'Wenceslaus Hollar’s etching of the Globe theatre on Bankside (mislabeled due to engraving mix-up with Bear Garden, still preserving the authentic round Bankside exterior) (Public Domain).',
        vss_photo: true,
        vss_stat: '1576 The Theatre • 1599 The Globe',
        vss_html:
          'After City bans, <strong>James Burbage</strong> built <strong>The Theatre (1576)</strong> before his sons raised Southwark’s famous <strong>Globe (1599)</strong> outside aldermen control.',
        paragraphs: [
          '<span class="para-ref">[2.1]</span> Early Tudor actors had wandered England performing on carts or inside noisy coaching-inn yards. Worried by rowdy crowds and plague spread, the City of London Council banned public inn-yard plays inside city walls in 1574. Instead of quitting, clever actor-manager James Burbage leased land just north of the City boundaries in Shoreditch and opened England’s first permanent purpose-built playhouse, simply named <strong>The Theatre</strong>, in 1576.',
          '<span class="para-ref">[2.2]</span> Rival venues soon followed—the Curtain, the Rose, and the Swan—turning London into Europe’s liveliest drama capital. When Burbage’s Shoreditch lease expired over winter 1598, his sons and fellow actors dismantled The Theatre’s oak frame overnight and floated it across the frozen Thames. In summer 1599 they erected <strong>the Globe</strong> in freewheeling Southwark, welcoming up to three thousand spectators a day.',
        ],
      },
      {
        stage: 3,
        date: '1587–1603',
        title: 'Inside the Theatre: Stagecraft & Affordable Audiences',
        tag: '🎟️ STAGE & CROWD',
        actor: 'Groundlings, Gallery Elites & Boy Actors',
        trigger: 'A penny bought standing room in the pit while gentry sat sheltered in tiered galleries.',
        desc: 'groundlings • galleries • thrust stage • all-male cast • Elizabethan theatre',
        connective:
          'Mixed nobles, craftsmen, and apprentices inside one dramatic space, making playwrights write for every taste.',
        question: 'How were playhouses like the Globe shared by rich and poor?',
        level_4:
          'Open-air circular playhouses charged one penny for poor groundlings standing in the pit and extra pennies for covered gallery seats, using lavish costumes, trapdoors, and boy actors rather than painted scenery.',
        image: '/images/aqa_elizabethan_england/l06_swan_theatre_drawing.jpg',
        image_alt:
          'Contemporary 1596 ink sketch by Johannes de Witt showing the Swan Theatre’s circular galleries, open yard, raised thrust stage, and tiring-house balcony',
        caption:
          'The only surviving eyewitness interior sketch of an Elizabethan playhouse (the Swan Theatre, 1596), showing tiered galleries and open thrust stage (Public Domain).',
        vss_photo: true,
        vss_stat: '1d Groundlings • 3,000 Capacity',
        vss_html:
          'In open-air round playhouses, penny <strong>groundlings</strong> stood round a jutting stage while wealthier playgoers paid extra for cushioned seats in tiered wooden galleries.',
        paragraphs: [
          '<span class="para-ref">[3.1]</span> Playhouses like the Rose and the Globe thrilled rich and poor side by side. Dropping one penny into a box let servants, soldiers, and market women enter the pit as <strong>groundlings</strong>. Exposed to wind and rain, they stood right against a raised wooden stage. Paying two or three pence bought covered benches inside three-tiered oak galleries, while rich gallants paid sixpence beside the stage.',
          '<span class="para-ref">[3.2]</span> Without electric lights or painted backdrops, performances began around two in the afternoon under hoisted flags and trumpet blasts. Companies spent fortunes on cast-off velvet noble costumes, fired real cannons, hoisted gods from painted "heavens" roofs, and sent ghosts rising through floor trapdoors. Women were legally barred from acting professionally, so skilled teenage boy apprentices played Juliet, Lady Macbeth, and Cleopatra.',
        ],
      },
      {
        stage: 4,
        date: '1588–1603',
        title: 'William Shakespeare, Acting Companies & Noble Patrons',
        tag: '✒️ SHAKESPEARE & PATRONS',
        actor: 'William Shakespeare, Lord Chamberlain’s Men & Christopher Marlowe',
        trigger: 'Royal and noble patrons protected licensed acting companies from arrest as vagabonds.',
        desc: 'William Shakespeare • acting companies • patrons • Lord Chamberlain’s Men',
        connective:
          'Gave playwrights steady incomes and court audiences while rewarding England with timeless English drama.',
        question: 'Why did actors need noble patrons, and what did Shakespeare achieve?',
        level_4:
          'Under 1572 vagrancy laws, unlicensed actors faced arrest, so companies relied on noble patrons like the Lord Chamberlain to back playwrights including William Shakespeare and Christopher Marlowe.',
        image: '/images/aqa_elizabethan_england/ki_shakespeare.jpg',
        image_alt:
          'Chandos oil portrait showing playwright William Shakespeare with dark beard, open white collar, and gold hoop earring',
        caption:
          'The Chandos portrait of William Shakespeare, shareholder, actor, and chief playwright of the Lord Chamberlain’s Men at the Globe (Public Domain).',
        vss_photo: true,
        vss_stat: '1572 Licensing • 38+ Plays',
        vss_html:
          'Because unattached players risked arrest, <strong>acting companies</strong> sought noble <strong>patrons</strong>—enabling <strong>William Shakespeare</strong> to transform English drama.',
        paragraphs: [
          '<span class="para-ref">[4.1]</span> Acting could easily cross the law without high-level protection. Under the 1572 Vagabonds Act, strolling players without a lord’s licence could be whipped as sturdy beggars. Leading <strong>acting companies</strong> therefore sought powerful noble <strong>patrons</strong> for legal safety. Leicester’s Men backed Robert Dudley, the Admiral’s Men starred Christopher Marlowe’s tragedies, and Elizabeth patronised the Queen’s Men.',
          '<span class="para-ref">[4.2]</span> Stratford glove-maker’s son <strong>William Shakespeare</strong> became shareholder, actor, and chief dramatist for the brilliant <strong>Lord Chamberlain’s Men</strong>, backed by Elizabeth’s cousin Lord Hunsdon. Across histories like <em>Henry V</em> and tragedies like <em>Hamlet</em>, Shakespeare mixed groundling slapstick with courtly poetry. He invented hundreds of everyday English phrases that people still speak today.',
        ],
      },
      {
        stage: 5,
        date: '1574–1603',
        title: 'Attitudes to the Theatre: Court Support vs Bitter Opposition',
        tag: '⚖️ THEATRE CONTROVERSY',
        actor: 'Queen Elizabeth I, Puritan Preachers & City Aldermen',
        trigger: 'Playhouses won glowing royal protection even while Puritans and London mayors hated them.',
        desc: 'attitudes to the theatre • support from court • opposition from Puritans • London authorities',
        connective:
          'Kept Southwark stages packed and profitable only because Privy Council backing outweighed local opposition.',
        question: 'Why were attitudes to the theatre split between court and city?',
        level_4:
          'The theatre enjoyed vital support from court and Queen Elizabeth, who hired actors for royal holidays and taxed them lightly, while facing intense opposition from Puritans warning of sin and London authorities fearing plague, riots, and pickpockets.',
        vss_img: '/images/aqa_elizabethan_england/l06_banner_visscher_southwark.jpg',
        vss_stat: 'Privy Council vs City & Puritans',
        vss_html:
          'Sharp <strong>attitudes to the theatre</strong> pitted vital <strong>support from court</strong> against fierce <strong>opposition from Puritans</strong> and suspicious <strong>London authorities</strong>.',
        concept_widget: {
          type: 'stepper_cards',
          eyebrow: 'Interactive Attitude Balance',
          title: 'Two Sides of the Elizabethan Theatre Debate',
          default_index: 0,
          caption: 'Explore why Elizabeth’s court championed drama while civic elders and Puritans fought to shut it.',
          steps: [
            {
              tab_label: 'Support from Court',
              date: 'Queen & Privy Council',
              badge: 'Royal Protection',
              color: '#047857',
              title: 'Why Elizabeth and Ministers Backed Playhouses',
              prose:
                'Queen Elizabeth loved court performances at Christmas and Shrovetide, using Tudor history plays to glorify monarchy and keep crowds loyal while Privy Councillors shielded their favourite acting companies.',
              so_what: 'Royal censorship via the Master of the Revels kept plays safe and licensed.',
            },
            {
              tab_label: 'Opposition from Puritans',
              date: 'Moral & Religious',
              badge: 'Sin & Idleness',
              color: '#b45309',
              title: 'Why Puritan Preachers Condemned Drama',
              prose:
                'Puritans denounced theatres as "chapels of Satan" because plays ran on Sundays, encouraged drunkenness and swearing, showed boys dressed as women, and distracted apprentices from Bible study.',
              so_what: 'Preachers argued God sent London plague to punish playgoing.',
            },
            {
              tab_label: 'London Authorities',
              date: 'Mayor & Aldermen',
              badge: 'Order & Plague',
              color: '#991b1b',
              title: 'Why City Magistrates Feared Crowd Trouble',
              prose:
                'London’s Lord Mayor hated losing apprentices from work, feared political riots like Essex’s 1601 staging of Richard II, and saw packed pits spreading deadly bubonic plague and pickpockets.',
              so_what: 'City bans forced theatres south to Southwark beyond Mayor jurisdiction.',
            },
          ],
        },
        paragraphs: [
          '<span class="para-ref">[5.1]</span> Deeply split <strong>attitudes to the theatre</strong> ran straight down English society. Playhouses survived only through decisive <strong>support from court</strong>. Queen Elizabeth watched plays joyfully every Christmas at Whitehall, appointing her Master of the Revels to read scripts for loyalty before licensing companies. Ministers recognised that public plays glorifying English kings like <em>Henry V</em> stirred national pride cheaply—and allowed noble patrons to showcase prestige.',
          '<span class="para-ref">[5.2]</span> Outside court walls, fierce <strong>opposition from Puritans</strong> and fear among <strong>London authorities</strong> never faded. Puritan preachers condemned stages as dens of sin promoting Sabbath-breaking and cross-dressing boys. Meanwhile, London’s Lord Mayor hated apprentices skipping workshops and noisy crowds attracting pickpockets. Yet stages stayed open unless severe bubonic plague forced the Privy Council to pause plays.',
        ],
      },
    ],
    sources: [
      {
        letter: 'A',
        title: 'Swiss Traveller Thomas Platter Visits the Globe (1599)',
        type: 'text',
        quote:
          'On September 21st after dinner I crossed the Thames by ferry and saw the tragedy of Julius Caesar very pleasingly performed. At the end they danced marvellously together, and for a penny anyone may stand, or sit in galleries for higher payment.',
        provenance:
          'Adapted from the London travel diary of Swiss physician Thomas Platter, September 1599.',
        question_badge: 'Eyewitness Evidence',
        question: 'What does Source A show about the appeal and organisation of the newly built Globe theatre?',
        model_answer:
          'Source A confirms that the Globe was drawing overseas visitors by 1599 with impressive Shakespeare plays like Julius Caesar, energetic closing dances, and tiered ticket prices starting at one penny.',
        context:
          'Platter also noted the proximity of taverns, bear-baiting pits, and ferry boats carrying thousands daily across the Thames to Bankside.',
        discussion_prompt:
          'Why is a foreign visitor’s private diary often less biased about English theatres than either a court poet or a Puritan sermon?',
      },
      {
        letter: 'B',
        title: 'Puritan Writer Philip Stubbes Denounces Playhouses (1583)',
        type: 'text',
        quote:
          'Do they not maintain bawdry, induce whoredom, and corrupt youth with filthy gestures? Every playhouse is a sink of Satan, drawing servants from their masters and mocking honest godly sermons.',
        provenance:
          'Adapted from Philip Stubbes’s Puritan tract The Anatomie of Abuses (1583).',
        question_badge: 'Religious Opposition',
        question: 'Why does Source B oppose Elizabethan theatres so fiercely?',
        model_answer:
          'Source B attacks playhouses on moral and religious grounds, claiming they corrupt young people’s behaviour, encourage sin, lure servants away from honest work, and rival godly church preaching.',
        context:
          'Stubbes wrote repeatedly against dancing, Sunday sports, bear-baiting, and flashy ruffs as signs of national sin.',
        discussion_prompt:
          'Why did Puritan writers link playgoing to London’s terrible plague outbreaks in the 1590s?',
      },
      {
        letter: 'C',
        title: 'Lord Mayor and Aldermen Petition the Privy Council Against Plays (1597)',
        type: 'text',
        quote:
          'Playhouses are ordinary places of meeting for thieves, masterless men, and contrivers of treason. In time of sickness, hot crowds packed together spread infection throughout our whole City of London.',
        provenance:
          'Adapted from the Corporation of London’s letter to the Privy Council, 28 July 1597.',
        question_badge: 'Civic Law & Order',
        question: 'Compare Source C with Source B: how do London authorities’ objections differ slightly from Puritan attacks?',
        model_answer:
          'While Source B emphasises moral sin against God, Source C stresses practical civic dangers—crime, masterless vagrants, potential political treason, and bubonic plague infection inside crowded City streets.',
        context:
          'Four years later, Essex’s supporters indeed paid the Globe forty shillings to stage Richard II right before their 1601 rebellion.',
        discussion_prompt:
          'How did the geography of Southwark allow acting companies to dodge the London Mayor’s rules?',
      },
      {
        letter: 'D',
        title: 'Royal Privy Council Order Protecting Acting Companies (1598)',
        type: 'text',
        quote:
          'Whereas Her Majesty takes delight in honest pastimes presented before her at court, only the Lord Admiral’s and Lord Chamberlain’s Companies shall play publicly so they remain practised to serve Her Highness.',
        provenance:
          'Adapted from Privy Council minutes issued at Whitehall Palace, February 1598.',
        question_badge: 'Court Patronage',
        question: 'How does Source D explain why theatres stayed open despite protests like Source C?',
        model_answer:
          'Source D proves the Privy Council directly shielded top companies like the Lord Chamberlain’s Men because Queen Elizabeth enjoyed their court shows and wanted actors rehearsed for royal holidays.',
        context:
          'By narrowing public licences to two elite companies, ministers satisfied court tastes while calming City fears of uncontrolled troupes.',
        discussion_prompt:
          'Who held more practical power over theatre survival in 1598: London’s Mayor or the Privy Council?',
      },
      {
        letter: 'E',
        title: 'Testimony of a London Silk-Weaver’s Apprentice on Bankside Playgoing (1596)',
        type: 'text',
        quote:
          'Six of us apprentices saved a penny apiece from our dinner ale and ran after noon bells to the Rose pit; though master swore he would beat us for idling, seeing Tamburlaine strut in velvet was worth a bruised back.',
        provenance:
          'Adapted from guild disciplinary records and contemporary London apprentice testimonies, 1590s.',
        question_badge: 'History from Below',
        question: 'What does Source E suggest about why ordinary London workers defied civic disapproval to attend plays?',
        model_answer:
          'Source E shows that exciting costumes, heroic drama, and affordable penny entry gave hard-worked apprentices a thrilling escape worth risking their masters’ anger.',
        context:
          'Guild masters complained regularly that apprentices slipped across London Bridge during workdays to watch plays and bear-baiting.',
        discussion_prompt:
          'Why do working-class perspectives like Source E prove that Tudor theatres were genuine mass culture rather than elite entertainment?',
      },
    ],
    vocab: [
      { term: 'Blood sports', definition: 'Popular noisy spectacles where spectators bet on dogs fighting chained bears, bulls, or cocks.' },
      { term: 'The Globe', definition: 'Famous open-air polygonal playhouse erected in Southwark in 1599 by Shakespeare’s company.' },
      { term: 'Groundlings', definition: 'Ordinary working playgoers who paid one penny to stand in the open yard around the stage.' },
      { term: 'Acting companies', definition: 'Organised troupes of male actors and shareholders, such as the Lord Chamberlain’s Men and Admiral’s Men.' },
      { term: 'Patron', definition: 'A wealthy nobleman or Queen who licensed and legally protected an acting company from vagrancy arrest.' },
      { term: 'William Shakespeare', definition: 'Actor, Globe shareholder, and England’s greatest playwright, author of Hamlet and Henry V.' },
      { term: 'Puritan opposition', definition: 'Moral attacks by strict Protestants condemning theatres as sinful distractions from Sabbath worship.' },
      { term: 'Master of the Revels', definition: 'The royal official who censored scripts and arranged plays for Queen Elizabeth’s court.' },
    ],
    vocab_cloze_text:
      'Beyond Bankside [Blood sports], permanent stages began in 1576 and peaked at [The Globe] in 1599, where penny [Groundlings] watched [William Shakespeare] perform. Licensed by a noble [Patron] and the [Master of the Revels], [Acting companies] survived fierce [Puritan opposition] and suspicious London magistrates.',
    quiz: [
      { stage: 1, q: 'Which blood sport drew loud Bankside crowds outside London’s walls?', options: ['Mastiff dogs attacking chained bears, bulls, and fighting cocks', 'Chariot racing', 'Jousting on barges', 'Golf matches'], a: 'Mastiff dogs attacking chained bears, bulls, and fighting cocks', explanation: 'Spectators gambled money watching dogs attack chained bears and bulls.' },
      { stage: 1, q: 'Which leisure pastimes belonged chiefly to wealthy nobles and gentry?', options: ['Hunting deer, hawking, real tennis, and lute music', 'Village field football and morris dancing', 'Cockfighting inside taverns', 'Unlicensed cart drama'], a: 'Hunting deer, hawking, real tennis, and lute music', explanation: 'Hunting parks, hawks, and private tennis courts demanded landed estates.' },
      { stage: 1, q: 'Why did Southwark’s Bankside grow into a booming leisure zone?', options: ['It lay outside City magistrates’ reach across the River Thames', 'Elizabeth owned the Bear Garden personally', 'No poor people were allowed across London Bridge', 'Spain financed its stone arenas'], a: 'It lay outside City magistrates’ reach across the River Thames', explanation: 'Southwark sat in Surrey beyond the Lord Mayor’s jurisdiction.' },
      { stage: 1, q: 'Before purpose-built playhouses opened, what rough games and tavern fun did apprentices enjoy?', options: ['Chaotic village football, maypoles, and street ballads in taverns', 'Stone castles only', 'Inside St Paul’s Choir', 'Royal navy galleons'], a: 'Chaotic village football, maypoles, and street ballads in taverns', explanation: 'Holy days brought lively communal street games and tavern songs before theatres boomed.' },
      { stage: 2, q: 'Who built England’s first permanent purpose-built playhouse, The Theatre, in 1576?', options: ['James Burbage', 'William Shakespeare', 'Bess of Hardwick', 'Francis Drake'], a: 'James Burbage', explanation: 'Burbage opened The Theatre in Shoreditch outside City walls in 1576.' },
      { stage: 2, q: 'Why did London’s City Council ban inn-yard plays inside the walls in 1574?', options: ['Worried by rowdy crowds and plague spread', 'Lack of oak wood in Kent', 'Orders from King Philip II', 'Because no one bought tickets'], a: 'Worried by rowdy crowds and plague spread', explanation: 'City aldermen linked large crowds to disease and unruly disorder.' },
      { stage: 2, q: 'How did actors obtain oak timbers to build the Globe in Southwark in 1599?', options: ['They dismantled The Theatre overnight and carried beams across the Thames', 'Elizabeth gifted trees from Kenilworth Castle', 'Lord Burghley imported timber from Muscovy', 'They bought Westminster Hall roof'], a: 'They dismantled The Theatre overnight and carried beams across the Thames', explanation: 'Cuthbert and Richard Burbage salvaged The Theatre’s frame when its lease ended.' },
      { stage: 2, q: 'Roughly how many spectators could pack into the open-air Globe theatre?', options: ['Three hundred', 'One thousand', 'Up to three thousand', 'Twenty thousand'], a: 'Up to three thousand', explanation: 'The three-storey wooden ring and open pit held vast diverse London crowds.' },
      { stage: 3, q: 'How much did a groundling pay to stand in the open pit around the Globe stage?', options: ['One penny', 'One shilling', 'Ten pounds', 'Nothing'], a: 'One penny', explanation: 'A single penny made Elizabethan plays affordable even for labourers and apprentices.' },
      { stage: 3, q: 'Who played female roles such as Juliet and Lady Macbeth on Elizabethan stages?', options: ['Trained teenage boy apprentices', 'Gentry noblewomen in masks', 'Italian opera singers', 'Retired church bishops'], a: 'Trained teenage boy apprentices', explanation: 'English law banned women from appearing on public commercial stages.' },
      { stage: 3, q: 'How did playhouses create dramatic spectacle without painted scenery backdrops?', options: ['Costly noble costumes, trapdoors, flying harnesses, and cannon blasts', 'Candlelight projectors from Venice', 'Painted stone statues on every seat', 'Performances only at midnight'], a: 'Costly noble costumes, trapdoors, flying harnesses, and cannon blasts', explanation: 'Costumes, poetry, and stage machinery gripped audiences’ imagination.' },
      { stage: 3, q: 'At what time of day did open-air Elizabethan plays normally begin?', options: ['Around two in the afternoon', 'At nine at night', 'At dawn', 'Only after midnight'], a: 'Around two in the afternoon', explanation: 'Afternoon daylight lit the open stage and let audiences cross the river home before dark.' },
      { stage: 4, q: 'Why did Elizabethan acting companies urgently need wealthy noble patrons after 1572?', options: ['Without a lord’s licence, players risked whipping as illegal vagabonds', 'Only nobles knew how to read plays', 'Patrons paid every penny ticket', 'Puritans could not enter noble houses'], a: 'Without a lord’s licence, players risked whipping as illegal vagabonds', explanation: 'The 1572 Vagabonds Act forced actors to carry noble household liveries.' },
      { stage: 4, q: 'Which top acting company counted William Shakespeare as shareholder and playwright?', options: ['The Lord Chamberlain’s Men', 'The Mayor’s Apprentices', 'The Northern Guild', 'The Spanish Players'], a: 'The Lord Chamberlain’s Men', explanation: 'Protected by Elizabeth’s cousin, the company dominated the Globe from 1599.' },
      { stage: 4, q: 'Why did playwright Christopher Marlowe also matter to Elizabethan theatre?', options: ['The Admiral’s Men starred Christopher Marlowe’s tragedies', 'He served as Archbishop of Canterbury', 'He built Hardwick Hall', 'He commanded Drake’s flagship'], a: 'The Admiral’s Men starred Christopher Marlowe’s tragedies', explanation: 'Marlowe’s tragedies rivalled Shakespeare’s company across 1590s London.' },
      { stage: 4, q: 'How did Shakespeare’s plays appeal to both poor groundlings and court nobles?', options: ['Mixed groundling slapstick with courtly poetry', 'Performing half in Latin and half in Spanish', 'Giving free bread to gallery seats', 'Charging nobles zero entry'], a: 'Mixed groundling slapstick with courtly poetry', explanation: 'Rich wordplay, ghosts, clowns, and royal plots held all social classes rapt.' },
      { stage: 5, q: 'Who gave the Elizabethan theatre crucial survival backing despite local bans?', options: ['Queen Elizabeth I and her Privy Council', 'London’s Lord Mayor', 'Radical Puritan preachers', 'Pope Pius V'], a: 'Queen Elizabeth I and her Privy Council', explanation: 'Support from court kept top companies licensed and protected.' },
      { stage: 5, q: 'Which royal court official checked and licensed play scripts to block treason?', options: ['The Master of the Revels', 'The Lord Lieutenant', 'The Overseer of the Poor', 'The Sheriff of York'], a: 'The Master of the Revels', explanation: 'Censorship kept political satire safe while letting royal patronage shield plays.' },
      { stage: 5, q: 'Why did Puritan preachers attack the Elizabethan theatre?', options: ['Condemned stages as dens of sin promoting Sabbath-breaking', 'Plays were far too quiet and short', 'Actors refused to charge enough money', 'Theatres taught Latin theology'], a: 'Condemned stages as dens of sin promoting Sabbath-breaking', explanation: 'Moral and biblical objections made Puritans constant enemies of playhouses.' },
      { stage: 5, q: 'What practical dangers made London’s Lord Mayor oppose theatres?', options: ['Apprentices skipping workshops, pickpockets, and bubonic plague', 'Lack of ferry boats on the Thames', 'Shortage of bear food', 'Complaints from Scottish sheep farmers'], a: 'Apprentices skipping workshops, pickpockets, and bubonic plague', explanation: 'Whenever London plague deaths spiked, the Privy Council paused plays.' },
    ],
    exam_practice: {
      q1: {
        question: 'How convincing is Interpretation A about attitudes to the Elizabethan theatre? Explain your answer based on your contextual knowledge and what it says in Interpretation A. [8 marks]',
        interpretation: {
          label: 'Interpretation A',
          author: 'Adapted from an urban social study of Tudor London (2017)',
          text: 'Apart from a tiny circle of bored courtiers, Elizabethan society united in hating the theatre. Ordinary Londoners feared pickpockets, Puritan preachers condemned stages as dens of sin, and only ruthless bribery kept the Globe open against overwhelming public disgust.',
        },
        tier_l1:
          'Interpretation A says nearly everyone hated theatres except a few courtiers. That is wrong because poor groundlings paid a penny to stand there and Shakespeare’s Globe held three thousand people.',
        tier_l2:
          'Interpretation A is convincing about strong opposition from Puritans like Philip Stubbes and London authorities fearing plague and crime. However, it is unconvincing overall because thousands of ordinary Londoners flocked daily as penny groundlings to the Globe, while decisive support from Queen Elizabeth and noble patrons kept leading companies open legitimately.',
        tier_l4:
          '<p>Interpretation A is convincing only when describing the real hostility directed at playhouses by Puritan moralists and London’s civic rulers. Strict Puritans denounced theatres as sinful distractions from Sunday worship where boy actors dressed as women, while London’s Lord Mayor and aldermen repeatedly petitioned the Privy Council warning that crammed yards spread plague, drew apprentices from workshops, and sheltered pickpockets and unrest—prompting City bans in 1574 that forced venues out to Shoreditch and Southwark.</p><p>However, Interpretation A is fundamentally unconvincing in claiming "overwhelming public disgust" or "bribery" kept stages alive. Up to three thousand Londoners packed the Globe each afternoon, proving enormous ordinary enthusiasm—from apprentices paying one penny as standing groundlings to merchants sitting in cushioned galleries. Far from needing bribery, top acting companies like the Lord Chamberlain’s Men thrived through open, legal support from court: noble patrons protected actors from 1572 vagrancy laws, Queen Elizabeth watched plays every Christmas, and the Master of the Revels officially licensed scripts.</p><p>Therefore, while opposition from Puritans and London authorities was intense, Interpretation A completely ignores both fierce popular appetite and vital royal patronage.</p>',
      },
      q2: {
        question: 'Explain what was important about the Elizabethan theatre in England’s ‘Golden Age’. [8 marks]',
        tier_l1:
          'The Elizabethan theatre was important because Shakespeare wrote famous plays at the Globe and poor people could pay just a penny to watch.',
        tier_l2:
          'The Elizabethan theatre was important first because cheap penny admission created shared national culture bringing groundlings and gentry together in purpose-built playhouses like the Globe. Second, protected by court patrons, playwrights like William Shakespeare produced lasting English drama that also reinforced royal loyalty.',
        tier_l4:
          '<p>The Elizabethan theatre was socially important because it created England’s first mass-market cultural institution bridging deep class divisions. Starting with James Burbage’s The Theatre in 1576 and climaxing in Southwark’s Globe in 1599, permanent playhouses welcomed up to three thousand spectators an afternoon. Charging a single penny for open-pit groundlings alongside gallery seating for gentry allowed rich and poor to share Shakespeare’s histories, comedies, and tragedies side by side—a cultural achievement rarely matched elsewhere in sixteenth-century Europe.</p><p>Equally important, theatre achievements demonstrated both the power of royal patronage and sharp religious tensions of the age. Under noble patrons, companies like the Lord Chamberlain’s Men employed genius writers such as William Shakespeare and Christopher Marlowe, entertaining Queen Elizabeth at Whitehall while reinforcing Tudor patriotism in plays like <em>Henry V</em>. Yet intense Puritan attacks and civic plague bans showed how fragile cultural freedoms remained without Privy Council protection.</p>',
      },
      q3: {
        question: 'Write an account of how the Elizabethan theatre developed between 1574 and 1603. [8 marks]',
        tier_l1:
          'First London banned plays inside the city in 1574, so James Burbage built The Theatre outside in 1576. Later actors built the Globe in 1599 where Shakespeare wrote famous plays.',
        tier_l2:
          'After London’s 1574 inn-yard ban and the 1572 Vagabonds Act, companies secured noble patrons and James Burbage opened The Theatre outside City walls in 1576. Expansion on Bankside culminated in the 1599 Globe, where Shakespeare’s Lord Chamberlain’s Men flourished under court support despite ongoing Puritan and civic opposition.',
        tier_l4:
          '<p>The Elizabethan theatre transformed rapidly from disorganised street performances into a thriving commercial industry within thirty years. Earlier wandering players had performed inside noisy tavern courtyards, leaving actors vulnerable after the 1572 Vagabonds Act threatened unlicensed performers with whipping and London’s City Council banned inn-yard plays inside city walls in 1574 over plague and crime fears. In response, companies secured noble patrons for legal protection, while James Burbage bypassed City rules by opening The Theatre in Shoreditch in 1576.</p><p>Its instant commercial success sparked a construction boom in Southwark’s freewheeling Bankside—producing the Rose, the Swan, and finally the Globe in 1599 when Burbage’s sons floated The Theatre’s timbers across the Thames. Backed by Queen Elizabeth and her Master of the Revels, William Shakespeare and the Lord Chamberlain’s Men drew three thousand rich and poor spectators daily, even as Puritan preachers and London’s Mayor fought relentlessly to shut them down.</p>',
      },
    },
    four_corners: {
      prompt: 'Which factor mattered MOST to the success of the Elizabethan theatre?',
      corners: [
        { label: 'Support from Court', summary: 'Queen Elizabeth & Privy Council patrons protected actors from City bans.' },
        { label: 'Ordinary Spectators', summary: 'Penny groundlings packed Bankside playhouses for 3,000-strong daily crowds.' },
        { label: 'Burbage’s Playhouses', summary: 'Moving outside London walls to purpose-built venues like the 1599 Globe.' },
        { label: 'Playwright Genius', summary: 'Shakespeare & Marlowe wrote gripping drama appealing across all ranks.' },
      ],
    },
  },

  // ==========================================================================
  // LESSON 7 (KT 2.3): Poverty, Inflation & Attitudes to the Poor
  // ==========================================================================
  {
    id: 'lesson_2_3',
    num: '07',
    ktNum: 2,
    prefix: 'KT 2.3',
    thematic_strand: 'Poverty, Social Policy & Welfare',
    title: 'KT 2.3: Poverty, Attitudes to the Poor & the 1601 Poor Law',
    enquiry: 'Why did poverty grow so sharply under Elizabeth I, and how did attitudes shift by 1601?',
    datesBadge: '1563–1601',
    topicLabel: 'Part 2 (KT2): Life in Elizabethan Times',
    specification_anchor:
      '2.2 Poverty: the reasons for the increase in poverty; attitudes and responses to poverty; the reasons for government action and the seriousness of the problem.',
    learning_objective:
      'Explain the causes of rising Elizabethan poverty, evaluate shifting local and national attitudes toward the deserving and idle poor, and assess the impact of the 1601 Elizabethan Poor Law.',
    banner_image: '/images/aqa_elizabethan_england/l07_banner_bruegel_harvesters.jpg',
    banner_caption:
      'Pieter Bruegel’s 1565 painting The Harvesters, capturing seasonal rural grain labour whose failure triggered widespread hunger in Tudor Europe (Public Domain).',
    bridges: ['Causes of Poverty', 'Enclosure & Wool', 'Fear of Vagabonds', 'Norwich & Burghley', '1601 Poor Law'],
    stages: [
      {
        stage: 1,
        date: '1558–1597',
        title: 'Population Growth, Inflation & Bad Harvests',
        tag: '🍞 PRICES & POPULATION',
        actor: 'Growing Rural Families, Tenants & Wage Workers',
        trigger: 'England’s population jumped by a million while silver coin debasement and 1590s harvests drove bread prices up.',
        desc: 'increase in poverty • population growth • inflation • bad harvests',
        connective:
          'Left more mouths competing for fewer jobs while weekly farm wages bought half as much bread.',
        question: 'How did population growth, inflation, and bad harvests raise poverty?',
        level_4:
          'Population growth from three million to over four million strained jobs and pushed food prices up via inflation, while bad harvests—especially four failures in 1594–97—pushed struggling labourers into starvation.',
        image: '/images/aqa_elizabethan_england/l07_silver_shilling.jpg',
        image_alt:
          'Sixteenth-century hammered silver Tudor shilling bearing the crowned profile of Queen Elizabeth I',
        caption:
          'Hammered Elizabethan silver shilling; Elizabeth withdrew Henry VIII’s debased coins in 1560, yet European silver imports kept food inflation climbing (Public Domain).',
        vss_photo: true,
        vss_stat: '3M → 4.2M People • 4x Failed Harvests',
        vss_html:
          'Steep <strong>population growth</strong>, price <strong>inflation</strong>, and repeated <strong>bad harvests</strong> combined to trigger a severe <strong>increase in poverty</strong>.',
        paragraphs: [
          '<span class="para-ref">[1.1]</span> The sharp <strong>increase in poverty</strong> across Elizabeth’s reign began with relentless <strong>population growth</strong>. Between 1540 and 1600, England’s population jumped by more than a third, climbing past four million people. Villages could not create enough farm work for younger sons, pushing landless teenagers onto dusty roads toward London and market towns just as wages fell.',
          '<span class="para-ref">[1.2]</span> Worse still, relentless <strong>inflation</strong> sent wheat and firewood prices soaring to roughly four times their 1520 levels. European silver imports and earlier coin debasement fuelled rising prices. Whenever cold wet summers brought <strong>bad harvests</strong>—above all four failures in 1594–97—bread turned unaffordable. Thousands of working families fell rapidly into sudden beggary.',
        ],
      },
      {
        stage: 2,
        date: '1536–1590s',
        title: 'Enclosure, Cloth Troubles & the Dissolution Legacy',
        tag: '🐑 ENCLOSURE & MONASTERIES',
        actor: 'Wool Landlords, Former Monks & Displaced Villagers',
        trigger: 'Sheep fences replaced plough teams while closed monasteries left old and sick villagers without help.',
        desc: 'enclosure • wool trade • dissolution of monasteries • rack-renting',
        connective:
          'Stripped rural villages of both jobs and traditional monastery charity during hard winters.',
        question: 'How did enclosure, cloth slumps, and closed monasteries worsen poverty?',
        level_4:
          'Landlords fenced common fields via enclosure for profitable sheep grazing, reducing village farm jobs just as the Antwerp cloth slump hit weavers and the earlier dissolution of monasteries removed vital local charity.',
        vss_img: '/images/aqa_elizabethan_england/l07_banner_bruegel_harvesters.jpg',
        vss_stat: 'Sheep Over Men • Closed Abbeys',
        vss_html:
          'Hedging common land through <strong>enclosure</strong> cut farm jobs while the earlier <strong>dissolution legacy</strong> and cloth trade slumps wiped out old village safety nets.',
        concept_widget: {
          type: 'stepper_cards',
          eyebrow: 'Structural Causes Breakdown',
          title: 'How Land and Trade Changes Created Rural Homelessness',
          default_index: 0,
          caption: 'Tap each structural pressure to see how it removed jobs or charity from ordinary parishes.',
          steps: [
            {
              tab_label: '1. Enclosure & Rack-Renting',
              date: 'Sheep vs Ploughmen',
              badge: 'Lost Village Jobs',
              color: '#b45309',
              title: 'Fencing Open Fields for Profitable Wool',
              prose:
                'Wealthy landlords fenced common pastures into private sheep runs through enclosure, needing one shepherd where twenty ploughmen once worked, while raising tenant rents sharply.',
              so_what: 'Displaced families became homeless vagrants seeking parish help.',
            },
            {
              tab_label: '2. Dissolution Legacy',
              date: '1536–1540 Onward',
              badge: 'Missing Safety Net',
              color: '#991b1b',
              title: 'Loss of Monastic Charity and Hospitals',
              prose:
                'When Henry VIII closed monasteries in the 1530s, villages lost daily abbey bread doles, sickhouses, and cheap lodgings—leaving parishes without organised relief when population surged.',
              so_what: 'Towns and government eventually had to replace church charity with poor taxes.',
            },
            {
              tab_label: '3. Cloth Slumps & Soldiers',
              date: '1560s–1590s',
              badge: 'Urban Unemployment',
              color: '#0369a1',
              title: 'Antwerp Trade Closures and Disbanded Troops',
              prose:
                'Trade rows with Spain closed Antwerp markets to English woollen cloth spinners, while demobilised wounded soldiers returned from France, the Netherlands, and Ireland with no pensions.',
              so_what: 'Armed ex-soldiers begging on roads terrified gentry JPs.',
            },
          ],
        },
        paragraphs: [
          '<span class="para-ref">[2.1]</span> Changing farming practices deepened village distress. Seeking quick wool profits, greedy landowners enclosed shared open fields with hedges—a change called <strong>enclosure</strong>—and replaced crops with sheep. A single shepherd and dog could tend flocks across fields that once employed a dozen ploughmen, while landlords rack-rented remaining tenants off ancestral plots. When rows with Spain shut Antwerp cloth markets, cottage spinners lost spare income too.',
          '<span class="para-ref">[2.2]</span> At the same time, England still felt the shock of the <strong>dissolution of monasteries</strong> carried out by Henry VIII in the 1530s. Abbeys had fed passing travellers, nursed sick elderly villagers, and handed bread at abbey gates. Without monastic relief—and with unpaid wounded soldiers drifting home from European wars—ordinary towns suddenly faced desperate homeless strangers knocking at every door.',
        ],
      },
      {
        stage: 3,
        date: '1567–1598',
        title: 'Attitudes to the Poor: Vagabondage, Pamphlets & Fear',
        tag: '⚠️ FEAR OF VAGABONDS',
        actor: 'Justices of the Peace, Thomas Harman & Sturdy Beggars',
        trigger: 'Lurid tales like Thomas Harman’s 1567 book fuelled fear of wandering beggars and rebellion.',
        desc: 'attitudes to poverty • vagabondage • deserving poor • idle poor',
        connective:
          'Separated deserving poor widows and orphans from idle vagabonds whipped under the 1572 Vagabonds Act.',
        question: 'Why did attitudes to poverty divide ‘deserving’ and ‘idle’ poor?',
        level_4:
          'Most Elizabethans aided helpless deserving poor—elderly widows, orphans, and blind neighbours—while Parliament’s 1572 Vagabonds Act ordered idle wandering beggars whipped and ear-bored.',
        image: '/images/aqa_elizabethan_england/l07_sturdy_beggar_woodcut.jpg',
        image_alt:
          '16th-century English woodcut depicting a ragged barefoot wanderer carrying a walking staff and beggar’s satchel along a country road',
        caption:
          'Sixteenth-century Tudor woodcut of a ragged wandering beggar; wealthy observers often blamed unemployment on idleness rather than inflation (Public Domain).',
        vss_photo: true,
        vss_stat: '1572 Whip & Ear-Boring • Deserving vs Idle',
        vss_html:
          'Terrified of mobile <strong>vagabondage</strong>, Tudor lawmakers separated helpless <strong>deserving poor</strong> from able-bodied <strong>idle poor</strong> threatened with whipping.',
        paragraphs: [
          '<span class="para-ref">[3.1]</span> Shifting <strong>attitudes to poverty</strong> mixed genuine Christian sympathy with intense class fear. Most Elizabethans accepted helping the "impotent" or <strong>deserving poor</strong>—elderly widows, orphans, blind neighbours, and injured folk too weak to labour. By contrast, wandering able-bodied beggars without a master—known as <strong>vagabonds</strong> or the <strong>idle poor</strong>—horrified respectable householders who saw unemployment as laziness rather than economic bad luck.',
          '<span class="para-ref">[3.2]</span> Lurid tracts like Kent magistrate Thomas Harman’s 1567 warning book fuelled panic about roaming "sturdy beggars". Stories claimed vagabonds faked sores with soap foam and spread plague. Fearing rising mobs like 1549’s Kett’s Rebellion, harsh early <strong>responses to poverty</strong> hardened. Parliament’s 1572 Vagabonds Act ordered caught vagrants whipped and ear-bored with hot iron, with hanging for repeat offenders.',
        ],
      },
      {
        stage: 4,
        date: '1570–1599',
        title: 'Local Innovation: Norwich, Ipswich & Private Charity',
        tag: '🏘️ LOCAL SOLUTIONS',
        actor: 'Norwich Magistrates, Lady Relief Organisers & Lord Burghley',
        trigger: 'Forward-thinking towns like Norwich proved survey-led work schemes and taxes beat mere whipping.',
        desc: 'Norwich 1570 • Ipswich • York • local poor rate • almshouses',
        connective:
          'Built real municipal blueprints that Parliament later copied directly into national law.',
        question: 'How did towns like Norwich and York pioneer smarter responses to poverty?',
        level_4:
          'Seeing whipping fail, cities like Norwich (1570), Ipswich, and York taxed wealthy citizens to fund wool spinning work, schooling for poor children, hospitals, and private charities like Burghley’s Almshouses.',
        image: '/images/aqa_elizabethan_england/he_2029_burghleys_almshouses_historic.jpg',
        image_alt:
          'Historic stone two-storey St Martin’s Hospital / Lord Burghley’s Almshouses in Stamford showing Tudor arched doorway and mullioned windows',
        caption:
          'Lord Burghley’s Almshouses at Stamford (rebuilt 1597), an enduring example of elite Tudor private charity housing twelve elderly deserving poor men (CC BY-SA 2.0).',
        vss_photo: true,
        vss_stat: 'Norwich 1570 • Local Poor Taxes',
        vss_html:
          'Civic <strong>responses</strong> in <strong>Norwich</strong>, York, and <strong>Ipswich</strong> paired local poor taxes with job <strong>schemes</strong> and charities like <strong>Burghley’s Almshouses</strong>.',
        paragraphs: [
          '<span class="para-ref">[4.1]</span> Before national law caught up, progressive Tudor towns proved punishment alone never fed hungry streets. In 1570, <strong>Norwich</strong> magistrates carried out a house-by-house Census of the Poor. Over two thousand townsfolk needed help—mostly poor female spinners and widows, not lazy rogues. Norwich launched local work <strong>schemes</strong> funded by compulsory weekly rich taxes, buying raw wool so jobless poor could spin yarn for wages.',
          '<span class="para-ref">[4.2]</span> Other towns tested bold local <strong>responses</strong> too. <strong>Ipswich</strong> licensed honest beggars and opened a youth training hospital in 1569, while <strong>York</strong> gave beggars badges and ran weaving workshops. Wealthy statesmen also endowed brick refuges—like William Cecil’s 1597 <strong>Burghley’s Almshouses</strong> in Stamford sheltering twelve elderly men.',
        ],
      },
      {
        stage: 5,
        date: '1597–1601',
        title: 'Government Action & the 1601 Elizabethan Poor Law',
        tag: '📜 1601 POOR LAW',
        actor: 'Parliament, Privy Council & Parish Overseers',
        trigger: 'Famine and riot threats in the late 1590s finally compelled national parish relief across England.',
        desc: 'government action • seriousness of the problem • 1601 Elizabethan Poor Law',
        connective:
          'Made the state permanently responsible for parish poverty relief for more than two hundred years.',
        question: 'Why did the government act, and how did the 1601 Elizabethan Poor Law work?',
        level_4:
          'Frightened by the seriousness of 1594–97 famine, bread riots, and rising vagrancy, Parliament united earlier experiments in the 1601 Elizabethan Poor Law, taxing every parish via Overseers to aid the deserving, employ the able-bodied, and punish the idle.',
        vss_img: '/images/aqa_elizabethan_england/l07_norwich_guildhall_tudor.jpg',
        vss_stat: '1601 Act • 4 Categories • Lasted to 1834',
        vss_html:
          'Faced with the <strong>seriousness of the problem</strong> in the 1590s, <strong>government action</strong> climaxed in the <strong>1601 Elizabethan Poor Law</strong> taxing every English parish.',
        concept_widget: {
          type: 'stepper_cards',
          eyebrow: '1601 Legislation Blueprint',
          title: 'How Every Parish Operated the 1601 Poor Law',
          default_index: 0,
          caption: 'Tap through the three pillars enforced by unpaid parish Overseers of the Poor.',
          steps: [
            {
              tab_label: '1. Compulsory Poor Rate',
              date: 'Every Parish Taxed',
              badge: 'National Finance',
              color: '#1e3a8a',
              title: 'Parish Overseers Collect Mandatory Rates',
              prose:
                'Unpaid local Overseers of the Poor—supervised by county JPs—assessed property owners weekly and jailed anyone refusing to pay the parish poor rate.',
              so_what: 'Moved welfare permanently from optional charity to enforceable national tax.',
            },
            {
              tab_label: '2. Relief & Apprenticeships',
              date: 'Deserving & Able Poor',
              badge: 'Food & Work',
              color: '#047857',
              title: 'Food for the Weak, Flax and Wool for Workers',
              prose:
                'Elderly, sick, and orphaned people received cash doles, bread, or almshouse shelter; poor youths learned trades as apprentices; able unemployed adults received parish flax, hemp, or iron to work.',
              so_what: 'Recognised for the first time that able adults could genuinely lack work.',
            },
            {
              tab_label: '3. Houses of Correction',
              date: 'Idle Poor',
              badge: 'Deterrent Punishment',
              color: '#991b1b',
              title: 'Whipping and Hard Labour for Refusers',
              prose:
                'Able beggars who refused parish work—or wandered outside their home parish without passes—were whipped back home or locked inside regional Houses of Correction to beat hemp.',
              so_what: 'Balanced compassion for locals with strict deterrence against strangers.',
            },
          ],
        },
        paragraphs: [
          '<span class="para-ref">[5.1]</span> By the late 1590s, the sheer <strong>seriousness of the problem</strong> forced bold national <strong>government action</strong>. Four bad harvests (1594–97) doubled wheat prices, wounded veterans begged along highways, and food riots broke out in Oxfordshire in 1596. Fearing revolt during Spanish war, Parliament codified 1597 measures into the <strong>1601 Elizabethan Poor Law</strong>.',
          '<span class="para-ref">[5.2]</span> Copying Norwich nationwide, the 1601 Act ordered every parish to appoint unpaid Overseers collecting a mandatory poor rate. Deserving elderly and sick villagers received food or shelter. Able jobless adults received parish wool or flax to earn wages, while refusers faced Houses of Correction. This clear framework lasted until 1834.',
        ],
      },
    ],
    sources: [
      {
        letter: 'A',
        title: 'Thomas Harman Warns Gentlemen Against "Sturdy Beggars" (1567)',
        type: 'text',
        quote:
          'These sturdy ruffians wander from shire to shire pretending blindness or tying soap-froth sores upon their legs, living idly upon honest farmers’ alms while plotting theft by night.',
        provenance:
          'Adapted from A Caveat or Warning for Common Cursitors by Kent magistrate Thomas Harman (1567).',
        question_badge: 'Elite Fear & Bias',
        question: 'How useful is Source A for explaining Tudor attitudes to poverty—and why should historians treat it cautiously?',
        model_answer:
          'Source A usefully reveals deep gentry suspicion that mobile able-bodied beggars were dishonest idlers and criminals, though historians treat its stereotypes cautiously because Harman sensationalised rare tricksters while ignoring real unemployment.',
        context:
          'Harman’s bestselling pamphlet helped inspire Parliament’s harsh 1572 Vagabonds Act.',
        discussion_prompt:
          'Why did wealthy magistrates prefer blaming tricksters and laziness rather than enclosure or low wages?',
      },
      {
        letter: 'B',
        title: '1567 Woodcut from Harman’s Pamphlet Showing Travelling Vagrants',
        type: 'image',
        image: '/images/aqa_elizabethan_england/l07_harman_vagabonds_1567.jpg',
        image_alt:
          'Sixteenth-century printed woodcut from Harman’s Caveat showing two ragged travelling figures, a barefoot male "Counterfeit Crank" holding a staff beside his disguised companion',
        caption:
          'Illustration from Harman’s Caveat (1567) contrasting a "respectable" figure with a ragged vagrant, stoking middle-class fear of roaming disguised criminals (Public Domain).',
        provenance: 'Printed woodcut in Thomas Harman, A Caveat for Common Cursitors (London, 1567).',
        question_badge: 'Visual Propaganda',
        question: 'How did woodcuts like Source B influence laws such as the 1572 Vagabonds Act?',
        model_answer:
          'Source B presented travelling poor people as sly deceptive rogues rather than desperate workers, encouraging gentry MPs to pass brutal punishments like whipping and ear-boring in 1572.',
        context:
          'Cheap illustrated tracts spread southern English fears rapidly to country gentlemen and London shopkeepers.',
        discussion_prompt:
          'Why can printed cartoons or woodcuts sway politicians more powerfully than dry census numbers?',
      },
      {
        letter: 'C',
        title: 'Entries from the Norwich Census of the Poor (1570)',
        type: 'text',
        quote:
          'Agnes Hargrave, aged 52, widow, lame in her right hand, spins a little wool earning twopence a week; keeps two fatherless children; very poor and neat, prays for parish work and bread.',
        provenance:
          'Adapted from the official Norwich Mayor’s Census of the Poor survey (1570).',
        question_badge: 'History from Below',
        question: 'How does Source C challenge Thomas Harman’s claims in Source A?',
        model_answer:
          'Source C proves that typical poor people in Norwich were not idle tricksters but hardworking injured widows and elderly textile spinners eager to earn honest wages despite crushing poverty.',
        context:
          'Norwich’s 1570 survey interviewed over 2,300 poor residents individually, reshaping civic policy across Tudor England.',
        discussion_prompt:
          'Why did carrying out house-by-house interviews change how Norwich magistrates treated poor citizens?',
      },
      {
        letter: 'D',
        title: 'Woodcut from Edmund Spenser’s Shepherd’s Calendar (1579)',
        type: 'image',
        image: '/images/aqa_elizabethan_england/l07_spenser_shepherds_1579.jpg',
        image_alt:
          '1579 woodcut landscape showing shepherds tending grazing sheep across fenced fields beneath zodiac arches',
        caption:
          'Woodcut from Spenser’s Shepheardes Calender (1579), depicting enclosed sheep-grazing pastures that transformed Tudor countryside employment (Public Domain).',
        provenance: 'Printed woodcut in Edmund Spenser, The Shepheardes Calender (1579).',
        question_badge: 'Agrarian Change',
        question: 'How does Source D help explain one major rural cause of Elizabethan poverty?',
        model_answer:
          'Source D illustrates the spread of profitable sheep pastures across rural England, showing the livestock boom behind enclosure that displaced many farm ploughmen from village jobs.',
        context:
          'Sir Thomas More had famously complained earlier in the century that sheep were "eating up men" across fenced estates.',
        discussion_prompt:
          'Why did landlords fence fields for sheep even though they knew village farmworkers would lose employment?',
      },
      {
        letter: 'E',
        title: 'Clause from the Act for the Relief of the Poor (1601)',
        type: 'text',
        quote:
          'Churchwardens and four substantial householders in every parish shall be Overseers of the Poor, setting to work children and adults having no means, and taxing every inhabitant to relieve the lame, impotent, old, and blind.',
        provenance:
          'Adapted from the Elizabethan Poor Law statute (43 Elizabeth I, c. 2), 1601.',
        question_badge: 'Landmark Statute',
        question: 'What major change in government action is shown in Source E?',
        model_answer:
          'Source E shows the government making every parish legally obliged to raise local taxes, provide paid work stock for able adults, and support helpless elderly or disabled neighbours directly.',
        context:
          'Parliament acted in 1601 partly out of pity and partly out of real alarm following 1590s famine and unrest.',
        discussion_prompt:
          'Why was it significant that the 1601 Act created both work for the able-bodied and relief for the elderly rather than relying only on whipping?',
      },
    ],
    vocab: [
      { term: 'Inflation', definition: 'Sustained steep rise in everyday prices—especially grain and bread—while workers’ daily pay lagged behind.' },
      { term: 'Enclosure', definition: 'Landlords fencing open common fields into private sheep pastures, cutting rural jobs for ploughmen.' },
      { term: 'Vagabondage', definition: 'Wandering from parish to parish without settled work or a master, feared as dangerous idleness and crime.' },
      { term: 'Deserving poor', definition: 'People unable to work through age, sickness, blindness, or infancy whom Tudors judged worthy of parish help.' },
      { term: 'Idle poor', definition: 'Fit able-bodied people without work, often blamed unjustly as lazy tricksters or sent to Houses of Correction.' },
      { term: 'Norwich Census', definition: 'Groundbreaking 1570 city survey showing poor citizens needed work and relief rather than simple whipping.' },
      { term: 'Overseers of the Poor', definition: 'Unpaid parish householders appointed under the 1601 Poor Law to collect poor rates and distribute aid.' },
      { term: '1601 Poor Law', definition: 'Landmark national law taxing parishes to relieve the helpless poor, employ the jobless, and punish refusers.' },
    ],
    vocab_cloze_text:
      'Sharp [Inflation], [Enclosure] of common pastures, and bad harvests fuelled [Vagabondage]. Influenced by the [Norwich Census], lawmakers separated the helpless [Deserving poor] from the able-bodied [Idle poor]—culminating in the [1601 Poor Law], which ordered parish [Overseers of the Poor] to collect poor rates and organise work.',
    quiz: [
      { stage: 1, q: 'Roughly how high did England’s population grow during Elizabeth I’s reign?', options: ['From 3 million to over 4 million', 'From 10 million to 20 million', 'It shrank by half', 'It stayed under 1 million'], a: 'From 3 million to over 4 million', explanation: 'Rapid population growth outpaced farm jobs and drove down real wages.' },
      { stage: 1, q: 'How did bad harvests between 1594 and 1597 directly increase poverty?', options: ['Four harvest failures sent grain and bread prices soaring beyond labourers’ wages', 'Spanish fleets burned Kent cornfields', 'Farmers stopped growing wheat by royal order', 'Plague wiped out every sheep'], a: 'Four harvest failures sent grain and bread prices soaring beyond labourers’ wages', explanation: 'When consecutive rains ruined crops, poor day-labourers faced starvation.' },
      { stage: 1, q: 'Why did everyday prices rise so sharply across sixteenth-century England?', options: ['Inflation from rising demand, earlier coin debasement, and imported silver', 'Elizabeth raised income tax to 50%', 'Merchants burned gold coins', 'Parliament abolished silver shillings'], a: 'Inflation from rising demand, earlier coin debasement, and imported silver', explanation: 'Prices rose roughly fourfold while daily wages stayed nearly frozen.' },
      { stage: 1, q: 'Why did landless teenagers leave Tudor villages in large numbers?', options: ['Lack of village work pushed them toward towns in search of wages', 'Grammar schools recruited them all', 'Every village was walled off', 'Elizabeth ordered youths to move to York'], a: 'Lack of village work pushed them toward towns in search of wages', explanation: 'Surplus rural labourers walked highways looking for casual work, raising town fears.' },
      { stage: 2, q: 'How did enclosure by landlords throw village ploughmen out of work?', options: ['A single shepherd and dog replaced a dozen ploughmen', 'Landlords flooded fields to build canals', 'Enclosure doubled wheat wages', 'Sheep ate village houses'], a: 'A single shepherd and dog replaced a dozen ploughmen', explanation: 'Wool brought rich rents with far smaller labour forces than grain farming.' },
      { stage: 2, q: 'Why did the 1530s dissolution of monasteries still deepen Elizabethan poverty decades later?', options: ['Abbeys had fed travellers, nursed elderly villagers, and handed bread', 'Monks taxed poor farmers in 1580', 'Monasteries owned the Globe Theatre', 'Elizabeth rebuilt forty abbeys'], a: 'Abbeys had fed travellers, nursed elderly villagers, and handed bread', explanation: 'No national system immediately replaced monastic alms when numbers grew.' },
      { stage: 2, q: 'Which European trade port closure hurt English woollen cloth spinners badly?', options: ['Antwerp', 'Lisbon', 'Calais', 'Venice'], a: 'Antwerp', explanation: 'Disputes with Spanish-ruled Netherlands cut off England’s prime Antwerp cloth market.' },
      { stage: 2, q: 'Why did disbanded Tudor soldiers add to roadside poverty in the 1580s–90s?', options: ['Unpaid wounded soldiers drifted home from European wars', 'Soldiers refused all pay', 'Spain hired English soldiers', 'Elizabeth banned soldiers from farming'], a: 'Unpaid wounded soldiers drifted home from European wars', explanation: 'Wounded veterans begged along highways, frightening magistrates.' },
      { stage: 3, q: 'Which group did Tudors regard sympathetically as the "deserving" or impotent poor?', options: ['Elderly widows, sick neighbours, orphans, and blind villagers', 'Travelling soldiers with weapons', 'Young apprentices skipping work', 'Rich merchants wearing velvet'], a: 'Elderly widows, sick neighbours, orphans, and blind villagers', explanation: 'Christians accepted a moral duty to feed helpless locals unable to work.' },
      { stage: 3, q: 'Who wrote the 1567 bestselling warning book popularising fear of trickster vagabonds?', options: ['Thomas Harman', 'William Shakespeare', 'Francis Walsingham', 'John Hawkins'], a: 'Thomas Harman', explanation: 'Harman’s Caveat portrayed homeless vagrants as cunning organised gangs.' },
      { stage: 3, q: 'What punishment did the harsh 1572 Vagabonds Act impose on first-time caught vagrants?', options: ['Whipped and ear-bored with hot iron', 'Six months in grammar school', 'Ten shillings cash grant', 'Deportation to Spain'], a: 'Whipped and ear-bored with hot iron', explanation: 'Maiming and whipping aimed to deter mobile able-bodied beggars.' },
      { stage: 3, q: 'Why did gentry JPs fear wandering vagabonds so intensely?', options: ['Fearing rising mobs like 1549’s Kett’s Rebellion', 'Vagrants controlled the House of Lords', 'Beggars owned sheep farms', 'Vagabonds ran the Globe Theatre'], a: 'Fearing rising mobs like 1549’s Kett’s Rebellion', explanation: 'Memories of 1549’s Kett’s Rebellion kept magistrates anxious about roaming crowds.' },
      { stage: 4, q: 'What did the groundbreaking 1570 Norwich Census of the Poor discover?', options: ['Over two thousand poor townsfolk—mostly industrious widows and sick workers—genuinely needed relief', 'All poor people in Norwich were actors', 'Only five beggars lived in the city', 'Wool workers were wealthier than knights'], a: 'Over two thousand poor townsfolk—mostly industrious widows and sick workers—genuinely needed relief', explanation: 'Facts proved unemployment and low female spinning wages drove poverty, not pure idleness.' },
      { stage: 4, q: 'How did Norwich finance its 1570s local poor relief and spinning jobs?', options: ['By taxing wealthy citizens with compulsory weekly poor rates', 'By raiding Spanish silver ships', 'By selling Norwich Guildhall', 'By charging admission to cathedral prayers'], a: 'By taxing wealthy citizens with compulsory weekly poor rates', explanation: 'Compulsory civic taxation replaced random begging with structured relief.' },
      { stage: 4, q: 'Which Suffolk town pioneered licensed begging and a youth work hospital in 1569?', options: ['Ipswich', 'Bristol', 'Exeter', 'Plymouth'], a: 'Ipswich', explanation: 'Ipswich’s civic scheme helped inspire national legislation later in the reign.' },
      { stage: 4, q: 'What did Lord Burghley’s 1597 Almshouses in Stamford shelter?', options: ['Brick refuges sheltering twelve elderly men free', 'A punishment prison for vagabonds', 'A royal theatre complex', 'A wool factory for Drake’s sailors'], a: 'Brick refuges sheltering twelve elderly men free', explanation: 'Rich statesmen still combined private Christian alms with national law.' },
      { stage: 5, q: 'In which year did Parliament pass the landmark national Elizabethan Poor Law?', options: ['1559', '1572', '1588', '1601'], a: '1601', explanation: 'Building on 1597–98 statutes, 1601’s Act lasted over two centuries.' },
      { stage: 5, q: 'Who collected poor taxes and distributed food or work inside every parish after 1601?', options: ['Overseers of the Poor', 'Lords Lieutenant', 'Puritan preachers', 'Navy admirals'], a: 'Overseers of the Poor', explanation: 'Unpaid householders served as parish Overseers monitored by county JPs.' },
      { stage: 5, q: 'How did the 1601 Poor Law treat fit, able-bodied people who genuinely wanted work?', options: ['Supplied parish wool, flax, or hemp so they could earn wages', 'Hung them immediately', 'Sent them to Oxford colleges', 'Forced them into Bear Gardens'], a: 'Supplied parish wool, flax, or hemp so they could earn wages', explanation: 'Lawmakers recognised structural unemployment required work stocks alongside doles.' },
      { stage: 5, q: 'What happened under the 1601 Act to "idle poor" adults who refused parish work?', options: ['Refusers faced Houses of Correction', 'They received golden pensions', 'They became Justices of the Peace', 'They were pardoned automatically'], a: 'Refusers faced Houses of Correction', explanation: 'Tough deterrence still targeted those refusing available labour.' },
    ],
    exam_practice: {
      q1: {
        question: 'How convincing is Interpretation A about Elizabeth I’s government’s response to poverty? Explain your answer based on your contextual knowledge and what it says in Interpretation A. [8 marks]',
        interpretation: {
          label: 'Interpretation A',
          author: 'Adapted from a history of Tudor social policy (2016)',
          text: 'Elizabethan governments showed zero compassion toward the poor. Obsessed with Thomas Harman’s scare stories, ministers treated every unemployed person as a dangerous criminal to be whipped and branded, changing nothing of importance before Elizabeth died in 1603.',
        },
        tier_l1:
          'Interpretation A says the government only whipped poor people and changed nothing. That is wrong because Norwich helped poor people and Parliament passed the 1601 Poor Law.',
        tier_l2:
          'Interpretation A is partly convincing about early Tudor brutality, such as the 1572 Vagabonds Act ordering whipping and ear-boring for vagrants inspired by Harman’s pamphlets. However, it is unconvincing overall because civic leaders in Norwich and Ipswich pioneered structured work relief, culminating in the compassionate and lasting 1601 Elizabethan Poor Law.',
        tier_l4:
          '<p>Interpretation A is convincing in highlighting the harsh fear with which Tudor elites initially viewed wandering unemployment. Influenced by sensational tracts like Thomas Harman’s 1567 <em>Caveat</em>, magistrates feared mobile "sturdy beggars" threatened crime, plague, and riots—producing brutal statutes such as the 1572 Vagabonds Act, which ordered able-bodied vagrants whipped and burned through the ear, with execution for repeat offenders.</p><p>However, Interpretation A is deeply unconvincing in claiming the government showed "zero compassion" and changed nothing before 1603. Progressive cities like Norwich (whose 1570 Census revealed hardworking elderly widows rather than rogues), Ipswich, and York proved local compulsory taxes and work stocks worked far better than cruelty. Frightened by the seriousness of 1594–97 famine and Oxfordshire unrest, Parliament copied these reforms nationally in the 1601 Elizabethan Poor Law.</p><p>By forcing every parish through Overseers of the Poor to raise compulsory poor rates, feed the helpless deserving poor, apprentice youths, and supply wool or flax to jobless workers alongside Houses of Correction for refusers, 1601 marked a watershed change in state responsibility that lasted until 1834.</p>',
      },
      q2: {
        question: 'Explain what was important about the 1601 Elizabethan Poor Law. [8 marks]',
        tier_l1:
          'The 1601 Poor Law was important because it taxed rich people in every parish to feed old and sick poor people and give jobs to unemployed workers.',
        tier_l2:
          'The 1601 Poor Law was important first because it made parish taxation and state responsibility for poverty permanent law rather than leaving welfare to voluntary alms. Second, it crucially recognised the difference between helpless deserving poor, genuinely jobless workers needing flax or wool, and idle refusers.',
        tier_l4:
          '<p>The 1601 Elizabethan Poor Law was a turning point in English social history because it created England’s first permanent, nationwide welfare system funded by mandatory taxation. Earlier monasteries had collapsed in the 1530s and voluntary charity could not cope with 1590s population growth, four failed harvests, and cloth slumps. By obliging unpaid parish Overseers of the Poor under JP supervision to levy compulsory poor rates on every property owner, the 1601 Act established local state responsibility that survived until 1834.</p><p>Just as important, the 1601 Act replaced indiscriminate cruelty with a clear three-way distinction copied from pioneers like Norwich and Ipswich. Elderly, sick, and orphaned "deserving poor" received steady food and shelter; unemployed adults willing to work were supplied parish wool, flax, or iron while poor children became apprentices; and only persistent refusers faced whipping or Houses of Correction. Although strangers were still moved back to home parishes, the law preserved social stability during severe crisis.</p>',
      },
      q3: {
        question: 'Write an account of the ways in which poverty increased and attitudes to the poor changed during Elizabeth I’s reign. [8 marks]',
        tier_l1:
          'Poverty increased because England’s population grew, bad harvests pushed bread prices up, and enclosure cost farm workers their jobs. At first the government whipped beggars in 1572, then passed the 1601 Poor Law.',
        tier_l2:
          'Population growth past four million, inflation, enclosure for sheep, and 1594–97 bad harvests drove sharp increases in poverty. Initially pamphlets like Harman’s spurred brutal laws like the 1572 Vagabonds Act, before local pioneers in Norwich and severe 1590s crisis shifted policy into parish taxation and work under the 1601 Poor Law.',
        tier_l4:
          '<p>Poverty surged across Elizabeth’s reign due to deep economic and demographic shocks. England’s population climbed from three to over four million while inflation quadrupled grain prices, slashing farm workers’ real wages in half. Enclosure of open fields for profitable sheep pastures removed village ploughmen, Antwerp trade disputes hurt cloth spinners, the loss of monasteries left towns without old alms, and four disastrous harvests between 1594 and 1597 tipped marginal families into severe want.</p><p>These pressures drove a decisive shift in Tudor attitudes and law. In the 1560s and 1570s, sensational warnings like Thomas Harman’s fuelled fear of wandering vagabonds, prompting brutal punishments under the 1572 Vagabonds Act. Yet civic surveys such as Norwich’s 1570 Census demonstrated that many poor folk genuinely lacked available work. Faced with famine and Oxfordshire unrest in the late 1590s, Parliament combined local experiments into the 1601 Poor Law, balancing deterrence against refusers with permanent parish taxation to feed the helpless and employ the jobless.</p>',
      },
    },
    four_corners: {
      prompt: 'Which cause contributed MOST to the increase in Elizabethan poverty?',
      corners: [
        { label: 'Population & Inflation', summary: 'More people chased fewer jobs while grain prices quadrupled ahead of wages.' },
        { label: '1590s Bad Harvests', summary: 'Four failed crops (1594–97) turned tight budgets into acute nationwide hunger.' },
        { label: 'Enclosure & Cloth Slump', summary: 'Sheep runs & Antwerp wool disputes stripped rural families of work.' },
        { label: 'Loss of Monasteries', summary: 'Closing 1530s abbeys left villages with no parish safety net.' },
      ],
    },
  },

  // ==========================================================================
  // LESSON 8 (KT 2.4): English Sailors, Exploration, Piracy & Trade
  // ==========================================================================
  {
    id: 'lesson_2_4',
    num: '08',
    ktNum: 2,
    prefix: 'KT 2.4',
    thematic_strand: 'Empire, Maritime Expansion & Encounters',
    title: 'KT 2.4: English Sailors: Hawkins, Drake, Raleigh & Global Trade',
    enquiry: 'What drove Elizabethan English sailors across the globe—trade, plunder, empire, or slavery?',
    datesBadge: '1562–1600',
    topicLabel: 'Part 2 (KT2): Life in Elizabethan Times',
    specification_anchor:
      '2.3 English sailors: Hawkins and Drake; circumnavigation 1577–1580, voyages and trade; the role of Raleigh.',
    learning_objective:
      'Assess the achievements and human consequences of English sailors including John Hawkins, Francis Drake’s 1577–80 circumnavigation, Walter Raleigh’s Roanoke colony, and the 1600 East India Company.',
    banner_image: '/images/aqa_elizabethan_england/l08_banner_vroom_galleons.jpg',
    banner_caption:
      'Hendrick Cornelisz Vroom’s maritime painting showing heavily gunned Tudor-era galleons manoeuvring across the open Atlantic Ocean (Public Domain).',
    bridges: ['New Tech & Ships', 'Hawkins & Slave Trade', 'Drake 1577–80', 'Raleigh & Roanoke', 'Global Trading Companies'],
    stages: [
      {
        stage: 1,
        date: '1558–1580',
        title: 'Motives, Printing & Improved Ship Technology',
        tag: '🧭 SHIPS & NAVIGATION',
        actor: 'Shipwright Matthew Baker, Cartographers & Merchant Adventurers',
        trigger: 'Better maps, astrolabes, and fast race-built galleons let small English crews cross oceans.',
        desc: 'voyages • trade • astrolabes • Mercator maps • race-built galleons',
        connective:
          'Turned island sailors locked out of Europe’s ports into ocean explorers chasing spices and silver.',
        question: 'Why could English sailors attempt long-distance ocean voyages?',
        level_4:
          'Closing Antwerp cloth markets drove English merchants to seek direct Asian spices and American trade, aided by printed sea charts, astrolabes, magnetic compasses, and Matthew Baker’s swift race-built galleons.',
        image: '/images/aqa_elizabethan_england/l08_ortelius_world_map_1570.jpg',
        image_alt:
          'Hand-coloured 1570 world atlas map Theatrum Orbis Terrarum by Abraham Ortelius depicting the Americas, Africa, Europe, and vast imagined southern continent',
        caption:
          'Abraham Ortelius’s landmark 1570 world atlas Theatrum Orbis Terrarum; printed maps and improved astrolabes transformed Elizabethan ocean navigation (Public Domain).',
        vss_photo: true,
        vss_stat: 'Astrolabes • Printed Atlases • Galleons',
        vss_html:
          'Cut off from Antwerp trade, English captains launched <strong>voyages of discovery</strong> using improved astrolabes, printed maps, and swift <strong>race-built galleons</strong>.',
        paragraphs: [
          '<span class="para-ref">[1.1]</span> Before Elizabeth’s reign, most English ships hugged European coasts carrying woollen cloth to Antwerp. When disputes with Catholic Spain disrupted Netherlands ports in the 1560s, London merchants urgently backed new <strong>voyages of discovery</strong> and trade. Seeking direct routes to Russia, Africa, and Asia, English gentlemen pooled risks inside joint-stock partnerships.',
          '<span class="para-ref">[1.2]</span> Bold technology made ocean crossings survivable. Printed atlases such as Mercator and Ortelius maps replaced guesswork, while brass astrolabes measured sun latitude. Meanwhile, royal shipwright Matthew Baker built nimble <strong>race-built galleons</strong>. Their lower castles, longer keels, and heavy cannon decks outran and outgunned clumsier foreign vessels.',
        ],
      },
      {
        stage: 2,
        date: '1562–1569',
        title: 'John Hawkins & England’s Entry into the Transatlantic Slave Trade',
        tag: '⛓️ HAWKINS & SLAVERY',
        actor: 'John Hawkins, West African Captives & Spanish Settlers',
        trigger: 'Hawkins violently kidnapped West Africans to sell illegally in Spain’s Caribbean colonies.',
        desc: 'John Hawkins • transatlantic slave trade • Guinea • San Juan de Ulúa',
        connective:
          'Drew England into brutal human trafficking while igniting violent naval conflict with Spain.',
        question: 'What was John Hawkins’s role in the slave trade and Spanish tension?',
        level_4:
          'Plymouth captain John Hawkins pioneered England’s role in the transatlantic slave trade in 1562–68, violently seizing hundreds of West Africans for Caribbean sale until Spanish warships crushed his fleet at San Juan de Ulúa.',
        image: '/images/aqa_elizabethan_england/ki_john_hawkins.jpg',
        image_alt:
          'Sixteenth-century miniature portrait of English sea captain and naval treasurer Sir John Hawkins wearing high ruff and black doublet',
        caption:
          'Sir John Hawkins; celebrated by Elizabethan investors for gold profits and warship design, yet infamously England’s pioneer of the transatlantic slave trade (Public Domain).',
        vss_photo: true,
        vss_stat: '1562–68 Voyages • San Juan de Ulúa',
        vss_html:
          'Backed by wealthy London investors, <strong>John Hawkins</strong> launched England’s bloody <strong>transatlantic slave trade</strong> until a Spanish ambush at San Juan de Ulúa.',
        paragraphs: [
          '<span class="para-ref">[2.1]</span> Plymouth seaman <strong>John Hawkins</strong> first won royal investors by breaking violently into Spain’s American trade monopoly. Between 1562 and 1568, Hawkins led three armed slaving raids along West Africa’s Guinea coast. He launched England’s entry into the brutal <strong>transatlantic slave trade</strong>. Armed sailors burned towns and kidnapped over twelve hundred African men, women, and children.',
          '<span class="para-ref">[2.2]</span> Packed into suffocating ship holds across the Atlantic, survivors were sold illegally for silver, hides, and pearls to Spanish Caribbean planters. Hawkins returned wealthy, and Elizabeth invested ships in his third voyage. Yet in 1568 a Spanish fleet trapped Hawkins’s squad at San Juan de Ulúa in Mexico. Sinking most ships, the ambush sparked lifelong hatred in young cousin Francis Drake.',
        ],
      },
      {
        stage: 3,
        date: '1577–1580',
        title: 'Francis Drake’s Circumnavigation (1577–1580) & Privateering',
        tag: '🌍 DRAKE 1577–80',
        actor: 'Sir Francis Drake & Crew of the Golden Hind',
        trigger: 'Drake sailed around the globe raiding unguarded Spanish Pacific treasure ports and returning rich.',
        desc: 'Francis Drake • circumnavigation 1577–1580 • privateering • Golden Hind',
        connective:
          'Multiplied Elizabeth’s royal treasury forty-seven times for investors while provoking Philip II toward war.',
        question: 'Why did Drake’s 1577–1580 circumnavigation provoke King Philip II?',
        level_4:
          'Using royal privateering backing, Francis Drake’s 1577–80 circumnavigation aboard the Golden Hind raided Spanish Pacific silver ships, claimed Nova Albion, and brought £400,000 home—earning a knighthood that infuriated Spain.',
        image: '/images/aqa_elizabethan_england/l08_golden_hind_cacafuego.jpg',
        image_alt:
          'Historical maritime painting depicting Francis Drake’s English galleon Golden Hind firing into the larger Spanish silver ship Nuestra Señora de la Concepción off South America',
        caption:
          'Francis Drake’s Golden Hind intercepting the Spanish silver treasure galleon Cacafuego in the Pacific during his 1577–80 circumnavigation (Public Domain).',
        vss_photo: true,
        vss_stat: '1577–80 Voyage • 4,700% Profit',
        vss_html:
          'Licenced for <strong>privateering</strong>, <strong>Francis Drake’s circumnavigation (1577–1580)</strong> plundered Spanish Pacific silver aboard the <em>Golden Hind</em> and proved English naval skill.',
        paragraphs: [
          '<span class="para-ref">[3.1]</span> Seeking both glory and plunder, Plymouth captain <strong>Francis Drake</strong> sailed in November 1577 on the first English <strong>circumnavigation (1577–1580)</strong> of the world. Queen Elizabeth and Walsingham secretly backed his anti-Spanish <strong>privateering</strong>—state-approved raiding against rival shipping. Battling storms round South America cost four of five ships. Drake slipped alone into the Pacific aboard the renamed <em>Golden Hind</em>.',
          '<span class="para-ref">[3.2]</span> Catching unguarded Spanish ports in Chile and Peru by surprise, Drake seized the massive treasure ship <em>Cacafuego</em> loaded with silver. Sailing north past California, Coast Miwok communities sheltered his crew at "Nova Albion". Drake then crossed the Pacific to buy spices, reaching Plymouth in 1580. Investors earned a 4,700 per cent profit, and Elizabeth knighted Drake—infuriating King Philip II.',
        ],
      },
      {
        stage: 4,
        date: '1584–1590',
        title: 'Walter Raleigh & the Failed Roanoke Colonies',
        tag: '🗺️ RALEIGH & ROANOKE',
        actor: 'Sir Walter Raleigh, John White & Secotan/Croatoan Peoples',
        trigger: 'Raleigh raised funds for England’s first North American settlement in Virginia, only for settlers to vanish.',
        desc: 'Walter Raleigh • Roanoke • Virginia • Indigenous peoples • colonisation',
        connective:
          'Taught English planners brutal lessons about food supplies and Indigenous diplomacy before later Virginia settlements.',
        question: 'What was the role of Walter Raleigh, and why did his Roanoke colonies fail?',
        level_4:
          'Court favourite Walter Raleigh won a 1584 royal charter and organised two Virginia expeditions to Roanoke Island, failing due to bad harvests, ruined food supplies, violent clashes with local Algonquian peoples, and Armada shipping delays.',
        image: '/images/aqa_elizabethan_england/l08_john_white_croatoan.jpg',
        image_alt:
          '1585 watercolour painting by colonist artist John White depicting Algonquian village of Pomeiooc enclosed within circular wooden palisade fences in coastal Carolina',
        caption:
          'John White’s 1585 eyewitness watercolour of the palisaded Algonquian town of Pomeiooc near Roanoke Island, documenting Indigenous agriculture and settlement (Public Domain).',
        vss_photo: true,
        vss_stat: '1585 & 1587 • “CROATOAN” Mystery',
        vss_html:
          'Although <strong>Walter Raleigh</strong> never stepped ashore himself, his costly 1585–87 <strong>Roanoke colony</strong> ventures failed amid starvation, Indigenous clashes, and Armada delays.',
        paragraphs: [
          '<span class="para-ref">[4.1]</span> While Drake chased silver, flamboyant courtier <strong>Sir Walter Raleigh</strong> championed permanent English settlement in North America. Elizabeth granted him a 1584 patent to plant a royal <strong>colony</strong> named "Virginia". Raleigh raised private funds and recruited farmers, artisans, and families. However, the Queen kept her favourite safely at Whitehall instead of sailing west.',
          '<span class="para-ref">[4.2]</span> Both expeditions to marshy <strong>Roanoke Island</strong> (1585 and 1587) collapsed in disaster. Arriving too late for planting, settlers depended on Secotan and Croatoan peoples for corn. Impatient English soldiers soon stole grain and murdered Secotan chief Wingina, sparking fierce retaliation. Delayed three years by the 1588 Armada, John White returned in 1590 to empty huts marked "CROATOAN".',
        ],
      },
      {
        stage: 5,
        date: '1555–1600',
        title: 'Global Trading Companies & the East India Company (1600)',
        tag: '🚢 GLOBAL TRADE',
        actor: 'London Merchants, Levant Traders & East India Company',
        trigger: 'Organised merchant companies shifted England’s wealth from coastal piracy toward permanent world trade.',
        desc: 'voyages and trade • Muscovy Company • Levant Company • East India Company 1600',
        connective:
          'Laid commercial foundations for England’s worldwide trading empire far outlasting privateering raids.',
        question: 'How did joint-stock companies and the 1600 East India Co. shift trade?',
        level_4:
          'Merchants pooled huge capital into royal monopoly companies trading furs with Russia, silk with Turkey, and spices via the 1600 East India Company—shifting England from coastal wool exports toward permanent Asian and global commerce.',
        vss_img: '/images/aqa_elizabethan_england/l08_banner_vroom_galleons.jpg',
        vss_stat: '1555 Muscovy • 1600 East India Co.',
        vss_html:
          'Royal charters crowned Elizabethan <strong>voyages and trade</strong> when merchants launched the 1600 <strong>East India Company</strong>, transforming England into a global maritime trader.',
        concept_widget: {
          type: 'stepper_cards',
          eyebrow: 'Interactive Trade Network',
          title: 'England’s Three Great Elizabethan Trading Companies',
          default_index: 0,
          caption: 'Tap each chartered company to see how England bypassed European blockades.',
          steps: [
            {
              tab_label: '1. Muscovy Company (1555)',
              date: 'Northern Route',
              badge: 'Furs & Naval Hemp',
              color: '#0369a1',
              title: 'Sailing Past Arctic Norway to Tsar Ivan IV’s Russia',
              prose:
                'England’s first major joint-stock company sold English woollen cloth in Moscow and brought back Arctic furs, beeswax, tallow, and vital hemp rope for Tudor naval shipyards.',
              so_what: 'Proved shared investor stock could fund dangerous distant expeditions.',
            },
            {
              tab_label: '2. Levant Company (1581)',
              date: 'Mediterranean Route',
              badge: 'Ottoman Alliance',
              color: '#b45309',
              title: 'Direct Diplomacy with the Ottoman Sultan in Istanbul',
              prose:
                'Backed by Elizabeth’s letters to Sultan Murad III, English vessels bypassed Venice and traded cloth and tin directly for Persian silk, sweet currants, cotton, and eastern spices.',
              so_what: 'Opened friendly Muslim-Christian trade ties while fighting Catholic Spain.',
            },
            {
              tab_label: '3. East India Company (1600)',
              date: '31 December 1600',
              badge: 'Asian Spices',
              color: '#047857',
              title: 'Round the Cape of Good Hope to India and Indonesia',
              prose:
                'Granting 218 merchants a fifteen-year Asian monopoly, Elizabeth’s 1600 charter launched four ships led by James Lancaster straight into the pepper and spice ports of Sumatra and Java.',
              so_what: 'Started over two centuries of English maritime dominance across Asia.',
            },
          ],
        },
        paragraphs: [
          '<span class="para-ref">[5.1]</span> Long-term change came less from risky piracy than from organised <strong>voyages and trade</strong>. Because single voyages risked ruin, London investors formed joint-stock companies sharing costs. Following the Arctic <strong>Muscovy Company</strong> (1555), Elizabeth signed treaties with Ottoman Sultan Murad III. Her 1581 <strong>Levant Company</strong> brought Middle Eastern silk, cotton, and currants directly into London.',
          '<span class="para-ref">[5.2]</span> On 31 December 1600, Queen Elizabeth signed the charter creating the <strong>East India Company</strong>. Over two hundred London merchants won sole English rights to trade across Asia past the Cape of Good Hope. James Lancaster’s 1601 expedition to Sumatra broke Portuguese spice monopolies, laying commercial roots for global empire.',
        ],
      },
    ],
    sources: [
      {
        letter: 'A',
        title: 'An Early Witness Account of Slaving Raids on West Africa (1560s)',
        type: 'text',
        quote:
          'English ships dropped anchor near our coastal creeks before dawn with muskets and iron chains; families fled inland through burning thatch while strong men and weeping mothers were dragged aboard boats never to see home again.',
        provenance:
          'Adapted from contemporary West African and Portuguese river-factor testimonies recording John Hawkins’s 1564–68 slave-raiding expeditions along the Sierra Leone river.',
        question_badge: 'Human Cost & Voices',
        question: 'How does Source A challenge patriotic Elizabethan descriptions of John Hawkins’s voyages?',
        model_answer:
          'While Elizabethan investors praised Hawkins as a daring naval hero, Source A exposes the terror, family separation, and armed violence inflicted upon West African communities during England’s earliest slave raids.',
        context:
          'Hawkins teamed briefly with Portuguese renegades and rival local kings, capturing over 1,200 people across three voyages.',
        discussion_prompt:
          'Why is it vital for historians to read accounts of African victims’ experiences alongside royal investors’ profit ledgers?',
      },
      {
        letter: 'B',
        title: 'Woodcut of Francis Drake Meeting Coast Miwok People at Nova Albion (1579)',
        type: 'image',
        image: '/images/aqa_elizabethan_england/l08_drake_nova_albion.jpg',
        image_alt:
          'Early engraved illustration showing Coast Miwok people offering feathered baskets and crowned headdress to Francis Drake on the California shore beside repaired boats',
        caption:
          'Engraved plate illustrating Francis Drake’s 1579 stop in "Nova Albion" (California), where Coast Miwok residents brought food and gifts to his weary crew (Public Domain).',
        provenance: 'Engraved plate in Theodor de Bry’s America series based on Drake expedition accounts.',
        question_badge: 'Imperial Gaze',
        question: 'How does Source B reflect European misunderstandings during global encounters?',
        model_answer:
          'Source B illustrates how English sailors mistook Coast Miwok ceremonial gifts and hospitality for voluntary submission to Queen Elizabeth’s rule, claiming the territory "Nova Albion" through European eyes.',
        context:
          'Drake spent five weeks repairing the Golden Hind in California in 1579 before crossing the vast Pacific Ocean.',
        discussion_prompt:
          'Why must historians be careful when using European drawings of non-European peoples’ ceremonies?',
      },
      {
        letter: 'C',
        title: 'Algonquian Chief Wingina’s Response Recorded at Roanoke (1586)',
        type: 'text',
        quote:
          'At first we shared corn and showed them how to set fish weirs; yet their hungry soldiers demanded more grain each moon, killed our elders at a false peace parley, and brought wasting sickness into every town.',
        provenance:
          'Adapted from eyewitness colonial and Secotan encounter accounts collected around Ralph Lane’s 1585–86 Roanoke garrison.',
        question_badge: 'Multi-Perspective Encounter',
        question: 'What does Source C reveal about the real reasons Walter Raleigh’s Roanoke colonies failed?',
        model_answer:
          'Source C reveals that English colonists relied on Secotan corn and fishing knowledge to survive, yet ruined trust through violent grain raids, false parleys, and imported European diseases.',
        context:
          'Ralph Lane murdered Secotan leader Wingina in 1586, destroying local alliances before Drake rescued the starving 1585 garrison.',
        discussion_prompt:
          'How does Source C change the traditional mystery story of the "Lost Colony" into a clearer explanation of English mistakes?',
      },
      {
        letter: 'D',
        title: 'Royal Charter Establishing the East India Company (31 December 1600)',
        type: 'image',
        image: '/images/aqa_elizabethan_england/l08_east_india_company_charter.jpg',
        image_alt:
          'Parchment royal charter scroll bearing ornate illuminated initial letter and Queen Elizabeth I’s title founding the Governor and Company of Merchants of London trading into the East Indies',
        caption:
          'The original illuminated Royal Charter of 31 December 1600 granting 218 merchants exclusive English trading rights to the East Indies (Public Domain).',
        provenance: 'Parchment Royal Charter sealed at Westminster, 31 December 1600 (British Library / India Office Records).',
        question_badge: 'Official State Record',
        question: 'What does Source D prove about the changing goals of Elizabethan overseas ventures by 1600?',
        model_answer:
          'Source D proves that by 1600 the English Crown had moved beyond short-term privateering raids to grant permanent legal monopolies supporting organised long-term Asian spice trade.',
        context:
          'Subscribers raised over £68,000 for the Company’s first 1601 voyage under Captain James Lancaster.',
        discussion_prompt:
          'Why did merchants need a signed Royal Charter with Queen Elizabeth’s seal rather than simply sailing east independently?',
      },
      {
        letter: 'E',
        title: 'Spanish Ambassador Mendoza Demands Drake’s Plunder Back (1580)',
        type: 'text',
        quote:
          'Master Drake has robbed His Catholic Majesty’s peaceful Pacific towns of silver without declaration of war; justice demands you arrest this pirate and restore every coin.',
        provenance:
          'Adapted from complaints lodged by Spanish Ambassador Bernardino de Mendoza at Whitehall, November 1580.',
        question_badge: 'Geopolitical Clash',
        question: 'Compare Source E with Elizabeth’s knighting of Drake in 1581: what does this show about Anglo-Spanish relations?',
        model_answer:
          'While Mendoza furiously condemned Drake as a pirate demanding treasure back, Elizabeth’s decision to knight Drake on the Golden Hind showed open royal defiance and growing hostility toward Spain.',
        context:
          'Elizabeth actually got the French ambassador to tap Drake’s shoulder with the sword—a clever diplomatic wink that still enraged Philip II.',
        discussion_prompt:
          'Why did privateering make open war with Spain almost unavoidable by the mid-1580s?',
      },
    ],
    vocab: [
      { term: 'Race-built galleon', definition: 'Fast, low-decked English warship designed by Matthew Baker with heavy broadside guns and sharp manoeuvrability.' },
      { term: 'Transatlantic slave trade', definition: 'Brutal forced capture and sale of enslaved Africans across the Atlantic, pioneered for England by John Hawkins.' },
      { term: 'Privateering', definition: 'Royally encouraged raiding of enemy ships and ports for treasure during undeclared sea war.' },
      { term: 'Circumnavigation', definition: 'Sailing completely around the globe, first achieved by an Englishman under Francis Drake in 1577–80.' },
      { term: 'Golden Hind', definition: 'Francis Drake’s flagship (originally Pelican) aboard which he completed the 1577–80 world voyage.' },
      { term: 'Walter Raleigh', definition: 'Courtier and writer who funded and organised England’s first Virginia colonies at Roanoke Island.' },
      { term: 'Roanoke', definition: 'Failed 1585–90 English settlement off Carolina where 115 colonists vanished leaving "CROATOAN" carved.' },
      { term: 'East India Company', definition: 'Chartered joint-stock trading giant founded on 31 December 1600 to control English spice trade in Asia.' },
    ],
    vocab_cloze_text:
      'Sailing fast [Race-built galleon] warships, Plymouth captain John Hawkins entered the [Transatlantic slave trade], while [Privateering] hero Francis Drake steered the [Golden Hind] through England’s first [Circumnavigation] in 1577–80. Later, [Walter Raleigh] sponsored the ill-fated [Roanoke] settlement before merchants secured a royal charter for the 1600 [East India Company].',
    quiz: [
      { stage: 1, q: 'Why did London merchants seek brand-new overseas voyages in the 1560s?', options: ['Disputes with Catholic Spain disrupted Netherlands ports', 'England ran out of oak ships', 'Spain invited England to share Peru’s mines', 'Elizabeth closed London Bridge'], a: 'Disputes with Catholic Spain disrupted Netherlands ports', explanation: 'Blocked European ports pushed traders toward Russia, Africa, Turkey, and Asia.' },
      { stage: 1, q: 'Which navigation instrument helped Elizabethan captains calculate latitude from the sun?', options: ['The astrolabe', 'The telescope', 'The barometer', 'The telegraph'], a: 'The astrolabe', explanation: 'Improved brass astrolabes and Mercator/Ortelius maps made ocean crossings possible.' },
      { stage: 1, q: 'Who designed nimble "race-built" galleons for Elizabeth’s navy?', options: ['Master shipwright Matthew Baker', 'Architect Robert Smythson', 'Archbishop John Whitgift', 'Thomas Harman'], a: 'Master shipwright Matthew Baker', explanation: 'Baker trimmed high castles to produce fast, heavily gunned ships.' },
      { stage: 1, q: 'How did joint-stock partnerships allow risky voyages to go ahead?', options: ['English gentlemen pooled risks inside joint-stock partnerships', 'The Pope paid their shipwrights', 'Ordinary farm labourers paid an overseas tax', 'Only the Queen funded every ship alone'], a: 'English gentlemen pooled risks inside joint-stock partnerships', explanation: 'Joint-stock shares stopped one wreck from ruining a single merchant.' },
      { stage: 2, q: 'Which English sea captain pioneered England’s involvement in the transatlantic slave trade in 1562?', options: ['John Hawkins', 'Walter Raleigh', 'Robert Cecil', 'Matthew Parker'], a: 'John Hawkins', explanation: 'Hawkins captured West Africans to sell illegally across Spanish Caribbean islands.' },
      { stage: 2, q: 'Where did Hawkins trade enslaved African captives illegally despite Philip II’s ban?', options: ['Spanish Caribbean colonies', 'Scottish Highlands', 'Arctic Russia', 'Southwark Bankside'], a: 'Spanish Caribbean colonies', explanation: 'Colonial planters secretly traded silver and hides for captive labour.' },
      { stage: 2, q: 'What happened to Hawkins and young Drake at San Juan de Ulúa in Mexico in 1568?', options: ['A Spanish fleet ambushed their ships, leaving only two vessels surviving', 'Philip II awarded Hawkins a castle', 'They settled the Roanoke colony', 'They captured Lisbon peacefully'], a: 'A Spanish fleet ambushed their ships, leaving only two vessels surviving', explanation: 'Spain’s ambush fuelled lifelong anger and desire for revenge in Drake.' },
      { stage: 2, q: 'What did Queen Elizabeth I invest in John Hawkins’s third Caribbean voyage?', options: ['Elizabeth invested ships in his third voyage', 'She served as Governor of Virginia', 'She signed the 1601 Poor Law', 'She directed plays at the Globe'], a: 'Elizabeth invested ships in his third voyage', explanation: 'Even the Queen backed Hawkins’s lucrative Caribbean ventures before San Juan de Ulúa.' },
      { stage: 3, q: 'Between which years did Francis Drake complete his world circumnavigation?', options: ['1558–1561', '1568–1571', '1577–1580', '1595–1598'], a: '1577–1580', explanation: 'Drake sailed out in late 1577 and returned triumphantly to Plymouth in September 1580.' },
      { stage: 3, q: 'What was the name of Francis Drake’s famed galleon during his world voyage?', options: ['The Golden Hind', 'The Mayflower', 'The Sovereign', 'The Mary Rose'], a: 'The Golden Hind', explanation: 'Renamed from Pelican, the Golden Hind survived storms around Cape Horn and the Pacific.' },
      { stage: 3, q: 'What prize vessel did Drake capture off Peru carrying massive Spanish silver?', options: ['The Cacafuego (Nuestra Señora de la Concepción)', 'The San Martin', 'The Great Harry', 'The Santa Maria'], a: 'The Cacafuego (Nuestra Señora de la Concepción)', explanation: 'Plundering the unguarded Cacafuego made Drake’s voyage fabulously profitable.' },
      { stage: 3, q: 'How did Elizabeth I respond in 1581 despite Spanish demands to execute Drake as a pirate?', options: ['She openly knighted Drake aboard the Golden Hind at Deptford', 'She handed Drake to Madrid', 'She burned his silver at Whitehall', 'She banished him to Roanoke'], a: 'She openly knighted Drake aboard the Golden Hind at Deptford', explanation: 'Knighting Drake signalled royal pride and defiance toward King Philip II.' },
      { stage: 4, q: 'Which Elizabethan courtier held the 1584 patent to colonise "Virginia" in North America?', options: ['Sir Walter Raleigh', 'Lord Burghley', 'Earl of Leicester', 'Archbishop Grindal'], a: 'Sir Walter Raleigh', explanation: 'Raleigh financed and planned expeditions while Queen Elizabeth kept him at court.' },
      { stage: 4, q: 'Why did relations break down fatally between Roanoke settlers and local Secotan peoples in 1585–86?', options: ['Soldiers stole corn supplies and killed Secotan leader Wingina', 'Secotan warriors invaded Plymouth', 'Spanish ships landed at Roanoke first', 'Settlers refused to carry metal tools'], a: 'Soldiers stole corn supplies and killed Secotan leader Wingina', explanation: 'English violence destroyed crucial Indigenous help in farming and survival.' },
      { stage: 4, q: 'Why did relief take three years to reach John White’s second Roanoke colony?', options: ['Delayed three years by the 1588 Armada', 'The Atlantic Ocean froze solid', 'Raleigh forgot where Virginia lay', 'Parliament banned voyages west'], a: 'Delayed three years by the 1588 Armada', explanation: 'Wartime shipping embargoes left governor John White stranded in England.' },
      { stage: 4, q: 'What sole clue did John White find carved on a post when he finally reached empty Roanoke in 1590?', options: ['CROATOAN', 'GLORIANA', 'ARMADA', 'PLYMOUTH'], a: 'CROATOAN', explanation: 'The vanished 115 colonists had apparently left toward friendly Croatoan island.' },
      { stage: 5, q: 'Which chartered company traded English woollen cloth through Arctic Russia from 1555?', options: ['The Muscovy Company', 'The East India Company', 'The Virginia Company', 'The Hudson Bay Company'], a: 'The Muscovy Company', explanation: 'Muscovy traders supplied vital Russian hemp rope and furs.' },
      { stage: 5, q: 'With which powerful empire did Queen Elizabeth sign friendly trade treaties for the 1581 Levant Company?', options: ['The Ottoman Empire', 'Ming China', 'Spain’s Peru Viceroyalty', 'France’s Catholic League'], a: 'The Ottoman Empire', explanation: 'Protestant England traded happily with Muslim Istanbul against shared Catholic foe Spain.' },
      { stage: 5, q: 'On what exact date did Elizabeth I grant the Royal Charter creating the East India Company?', options: ['31 December 1600', '8 August 1588', '17 November 1558', '24 March 1603'], a: '31 December 1600', explanation: 'Signed on the final day of 1600, it launched long-term English trade in Asia.' },
      { stage: 5, q: 'What long-term impact did Elizabethan voyages and trading companies achieve?', options: ['Broke Portuguese spice monopolies, laying roots for global empire', 'Ended all conflict with Spain immediately', 'Made Roanoke England’s biggest city', 'Stopped all wool farming in England'], a: 'Broke Portuguese spice monopolies, laying roots for global empire', explanation: 'Joint-stock companies, ocean ships, and trade links transformed England’s place in the world.' },
    ],
    exam_practice: {
      q1: {
        question: 'How convincing is Interpretation A about the achievements of English sailors under Elizabeth I? Explain your answer based on your contextual knowledge and what it says in Interpretation A. [8 marks]',
        interpretation: {
          label: 'Interpretation A',
          author: 'Adapted from a maritime history textbook (2014)',
          text: 'Elizabethan sailors like Francis Drake and Walter Raleigh were fearless empire-builders who sailed purely to plant peaceful British settlements across North America, returning unstained wealth to London while defeating Spanish tyranny without moral blame.',
        },
        tier_l1:
          'Interpretation A says Drake and Raleigh were spotless empire-builders who made peaceful colonies. That is wrong because Roanoke failed, Drake stole Spanish treasure, and Hawkins kidnapped African slaves.',
        tier_l2:
          'Interpretation A is convincing about the huge courage and maritime skill of sailors like Francis Drake in completing his 1577–80 circumnavigation and raising profits for London investors. However, it is unconvincing because Raleigh’s Roanoke colonies collapsed violently and failed to settle permanently, Drake’s fortune came largely from privateering theft, and John Hawkins pioneered England’s brutal transatlantic slave trade.',
        tier_l4:
          '<p>Interpretation A is convincing only in recognising the remarkable seamanship, enterprise, and strategic ambition of Elizabethan mariners. Supported by printed Ortelius maps, astrolabes, and Matthew Baker’s fast race-built galleons, Francis Drake completed England’s first circumnavigation between 1577 and 1580, challenging Spain’s global monopoly and returning a 4,700 per cent profit to investors. Furthermore, merchant pioneers forged real long-term commercial routes through the Muscovy, Levant, and 1600 East India companies.</p><p>However, Interpretation A is deeply unconvincing in portraying sailors as spotless founders of peaceful colonies. Sir Walter Raleigh’s 1585 and 1587 settlements at Roanoke Island failed completely amid starvation, violent theft of Secotan grain, and Armada shipping delays, leaving zero permanent Elizabethan colonies in America. Even more starkly, the wealth brought home was far from "unstained": Drake’s knighthood rewarded state-backed privateering plunder from ships like the <em>Cacafuego</em>, while John Hawkins launched England’s bloody participation in the transatlantic slave trade between 1562 and 1568.</p><p>Therefore, Interpretation A romanticises maritime skill while ignoring rampant piracy, colonial failure, and human enslavement.</p>',
      },
      q2: {
        question: 'Explain what was important about Sir Francis Drake’s voyages for Elizabethan England. [8 marks]',
        tier_l1:
          'Drake’s voyages were important because he sailed around the world in the Golden Hind from 1577 to 1580, stole lots of Spanish silver, and made Elizabeth rich.',
        tier_l2:
          'Drake’s 1577–80 circumnavigation was important first because plundering Spanish Pacific treasure ships like the Cacafuego brought enormous wealth and 4,700 per cent returns to Elizabeth and London investors. Second, proving English galleons could outfight Spain worldwide inspired naval confidence while worsening Anglo-Spanish tensions toward war.',
        tier_l4:
          '<p>Francis Drake’s 1577–1580 circumnavigation aboard the <em>Golden Hind</em> was economically and strategically vital for Elizabethan England. At a time when traditional Antwerp wool markets faced disruption, Drake’s Pacific raids on unguarded ports and the silver ship <em>Cacafuego</em> brought home roughly £400,000 in treasure, handing Queen Elizabeth and London investors an astonishing 4,700 per cent return that helped stabilise royal finances and pay down Crown debt.</p><p>Equally important, Drake’s voyages reshaped international politics and English confidence. Making the first English voyage around the globe proved that Matthew Baker’s race-built galleons, astrolabes, and seamen could challenge Spain anywhere in the oceans—establishing early trade links in the Moluccas and inspiring later charters like the 1600 East India Company. Yet by openly knighting Drake in 1581 despite Ambassador Mendoza’s protests, Elizabeth enraged King Philip II, turning Atlantic privateering into a direct trigger for the 1585 war and 1588 Armada.</p>',
      },
      q3: {
        question: 'Write an account of how English voyages of exploration and trade developed between 1562 and 1600. [8 marks]',
        tier_l1:
          'First John Hawkins traded slaves in the 1560s, then Drake sailed round the world in 1577–80. In 1585 Walter Raleigh sent settlers to Roanoke who disappeared, and in 1600 the East India Company started.',
        tier_l2:
          'Blocked Antwerp cloth markets pushed Hawkins into 1562–68 Caribbean slaving raids and Drake into his 1577–80 privateering circumnavigation. In the 1580s Walter Raleigh attempted permanent colonisation at Roanoke while peaceful merchants turned joint-stock voyages toward Asia in the 1600 East India Company.',
        tier_l4:
          '<p>English ocean enterprise shifted rapidly from violent opportunistic raids toward permanent global trade networks between 1562 and 1600. Cut off from Dutch Antwerp cloth ports, Plymouth captains led first by John Hawkins in 1562–68 broke forcibly into Spain’s New World monopoly by kidnapping West Africans for Caribbean sale—until Spain’s 1568 ambush at San Juan de Ulúa ignited open hostility. Armed with improved atlases, astrolabes, and race-built galleons, Francis Drake then turned retaliation global during his 1577–80 circumnavigation, raiding Pacific treasure ships and winning a royal knighthood.</p><p>From the 1580s, ventures broadened beyond piracy. Sir Walter Raleigh funded two ambitious North American settlement attempts at Roanoke Island (1585–87), which failed through late planting, brutal clashes with Secotan peoples, and 1588 Armada delays. Ultimately, England’s most durable breakthroughs came from organised merchant companies—building on Muscovy and 1581 Levant ties to secure Elizabeth’s 31 December 1600 charter creating the East India Company.</p>',
      },
    },
    four_corners: {
      prompt: 'What BEST explains why Elizabethan overseas voyages expanded so rapidly?',
      corners: [
        { label: 'Plunder & Silver Lust', summary: 'Privateering wealth from Spanish ships & Pacific towns yielded 4,700% returns.' },
        { label: 'Blocked European Trade', summary: 'Spanish Netherlands rows forced merchants to open Russian, Levant & Asian links.' },
        { label: 'Galleon & Map Tech', summary: 'Astrolabes, Ortelius maps & race-built galleons made oceans crossable.' },
        { label: 'Royal Encouragement', summary: 'Elizabeth backed syndicates, knighted Drake & chartered the 1600 East India Co.' },
      ],
    },
  },
];

module.exports = { KT2_LESSONS };
