/**
 * Part 1 (KT1) Lesson Data (Lessons 1–4)
 * AQA GCSE (9–1) History Paper 2 Section B (8145/2B/C):
 * Elizabethan England, c1568–1603 — Elizabeth's Court and Parliament
 */

const KT1_LESSONS = [
  // ==========================================================================
  // LESSON 1 (KT 1.1): Elizabeth I, Royal Court, Patronage & Key Ministers
  // ==========================================================================
  {
    id: 'lesson_1_1',
    num: '01',
    ktNum: 1,
    prefix: 'KT 1.1',
    thematic_strand: 'Court, Patronage & Governance',
    title: 'KT 1.1: Elizabeth I’s Background, Royal Court, Patronage & Key Ministers',
    enquiry: 'How did Queen Elizabeth I use her court, patronage, and ministers to rule England?',
    datesBadge: 'c1568–1590s',
    topicLabel: 'Part 1 (KT1): Elizabeth’s Court and Parliament, c1568–1603',
    specification_anchor:
      '1.1 Elizabeth I and her court: Elizabeth I’s background and character; court life including patronage and royal progresses; key ministers including William Cecil (Lord Burghley), Sir Francis Walsingham, Robert Dudley (Earl of Leicester), and Sir Christopher Hatton.',
    learning_objective:
      'Explain how Elizabeth I’s background, character, court life, patronage, royal progresses, and key ministers strengthened royal authority.',
    banner_image: '/images/aqa_elizabethan_england/l01_banner_hampton_court.jpg',
    banner_caption:
      'Hampton Court Palace West Front, one of the great Tudor royal palaces where Elizabeth I hosted courtiers, ambassadors, and Privy Council meetings (Public Domain).',
    bridges: ['Tudor Survival', 'Court Theatre', 'Patronage Web', 'Royal Progress', 'Trusted Ministers'],
    stages: [
      {
        stage: 1,
        date: '1533–1568',
        title: 'Elizabeth’s Background & Character',
        tag: '👑 ROYAL SURVIVAL & EDUCATION',
        actor: 'Elizabeth I, Anne Boleyn & Roger Ascham',
        trigger: 'Tower imprisonment in 1554 taught Elizabeth caution, poise, and steel.',
        desc: 'Elizabeth I • background • character • scholar • Protestant survivor',
        connective:
          'Turned dangerous childhood survival into sharp political caution, personal charm, and fierce independence on the throne.',
        question: 'How did Elizabeth I’s early background shape her character as queen?',
        level_4:
          'Surviving her mother Anne Boleyn’s execution, Mary I’s suspicions, and Tower imprisonment made Elizabeth I cautious, highly educated in six languages, and fiercely protective of royal authority.',
        image: '/images/aqa_elizabethan_england/elizabeth_coronation_portrait.jpg',
        image_alt:
          'Oil painting showing Queen Elizabeth I in gold coronation robes holding the orb and sceptre',
        caption:
          'Coronation portrait of Queen Elizabeth I holding the orb and sceptre, projecting royal majesty and lawful authority (Public Domain).',
        vss_photo: true,
        vss_stat: '6 Languages • Tower Survivor (1554)',
        vss_html:
          '<strong>Elizabeth I</strong> combined humanist scholarship with cautious political <strong>character</strong> forged during dangerous <strong>background</strong> years under Henry VIII and Mary I.',
        paragraphs: [
          '<span class="para-ref">[1.1]</span> Before taking the crown in 1558, <strong>Elizabeth I</strong> endured a perilous <strong>background</strong>. Her father, King Henry VIII, executed her mother Anne Boleyn when Elizabeth was two, and later declared his daughter illegitimate. Under her Catholic half-sister Mary I, suspect rebels linked Elizabeth to plots, locking her inside the Tower of London for eight weeks in 1554.',
          '<span class="para-ref">[1.2]</span> Those narrow escapes forged an unforgettable <strong>character</strong>. Taught by Cambridge scholars, Elizabeth spoke six languages, loved music and sharp debate, and read people’s motives with rare skill. She was decisive on core royal rights yet famously cautious when forced into costly wars or irreversible choices, preferring to delay until events moved in her favour.',
        ],
      },
      {
        stage: 2,
        date: '1558–1603',
        title: 'Court Life, Patronage & Royal Progresses',
        tag: '🏰 PATRONAGE & PROGRESSES',
        actor: 'Elizabeth I, Courtiers & Noble Hosts',
        trigger: 'Patronage turned greedy nobles into loyal servants competing for royal favour.',
        desc: 'court life • patronage • royal progresses • palaces • loyalty',
        connective:
          'Bound ambitious landowners directly to the Queen’s goodwill in London and across English counties.',
        question: 'How did court life, patronage, and royal progresses strengthen Elizabeth’s rule?',
        level_4:
          'Elizabeth used court life and patronage—granting offices, titles, and trade monopolies—to reward loyalty, while summer royal progresses let subjects see her splendour while noble hosts paid her household bills.',
        concept_widget: {
          type: 'stepper_cards',
          eyebrow: 'Interactive Court Machinery',
          title: 'How Elizabeth Kept Nobles Loyal Without a Standing Army',
          default_index: 0,
          caption: 'Tap through the three pillars of Elizabethan court control to see why nobles stayed loyal.',
          steps: [
            {
              tab_label: '1. The Royal Court',
              date: '500–1,000 People',
              badge: 'Moving Centre of Power',
              color: '#b45309',
              title: 'The Travelling Royal Court (Whitehall, Hampton Court & Greenwich)',
              prose:
                'Court life surrounded Elizabeth with roughly five hundred courtiers, servants, ambassadors, and guards. Whoever controlled access to the Queen’s Privy Chamber shaped policy, gossip, and career promotion.',
              so_what: 'Elizabeth stayed at the centre of power without paying for a permanent royal army.',
            },
            {
              tab_label: '2. Patronage',
              date: 'Offices & Titles',
              badge: 'Reward & Competition',
              color: '#dc2626',
              title: 'Royal Patronage & Controlled Rivalry',
              prose:
                'Only Elizabeth could hand out lucrative Crown offices, land leases, bishoprics, or trade monopolies. By balancing rival favourites carefully, she ensured no single noble family grew strong enough to rebel.',
              so_what: 'Ambitious gentry competed for royal smiles instead of plotting treason.',
            },
            {
              tab_label: '3. Royal Progresses',
              date: 'Every Summer',
              badge: 'Provincial Propaganda',
              color: '#0284c7',
              title: 'Summer Royal Progresses Across Southern & Midland Shires',
              prose:
                'Each summer Elizabeth left plague-prone London with hundreds of wagons to stay at grand houses like Kenilworth and Burghley. Crowds cheered her gilded carriage while wealthy hosts paid ruinous entertainment bills.',
              so_what: 'Progresses saved the Crown money while projecting majesty across English counties.',
            },
          ],
        },
        vss_img: '/images/aqa_elizabethan_england/l01_nonsuch_palace_1568.jpg',
        vss_stat: 'Whitehall, Hampton Court & Summer Progresses',
        vss_html:
          '<strong>Court life</strong> revolved around royal <strong>patronage</strong> of jobs and lands, while summer <strong>royal progresses</strong> carried Elizabeth’s majesty into the provinces.',
        svgConfig: {
          type: 'flow',
          kicker: 'THE ELIZABETHAN PATRONAGE ENGINE',
          steps: [
            { label: 'Court Access', sub1: '500+ nobles & clerks', sub2: 'Seek royal favour' },
            { label: 'Patronage', sub1: 'Jobs, land & titles', sub2: 'Given by Elizabeth' },
            { label: 'Progresses', sub1: 'Summer noble visits', sub2: 'Display + cut costs' },
          ],
        },
        paragraphs: [
          '<span class="para-ref">[2.1]</span> Wherever the Queen stayed—at Whitehall, Hampton Court, Greenwich, or Windsor—<strong>court life</strong> formed England’s true political nerve centre. Up to a thousand nobles, gentry, musicians, and servants crowded the presence chambers. To rise in wealth or status, ambitious families needed <strong>patronage</strong>: valuable royal jobs, tax-collecting posts, land grants, and knighthoods that Elizabeth guarded carefully.',
          '<span class="para-ref">[2.2]</span> Every summer, Elizabeth took court life onto the road through glittering <strong>royal progresses</strong> across southern and Midland counties. Riding in open carriages through cheering towns, she escaped London summer plague and visited noble mansions such as Kenilworth Castle. Progresses turned noblemen into eager, respectful hosts who paid huge banquet costs to keep the Queen’s goodwill.',
        ],
      },
      {
        stage: 3,
        date: '1558–1598',
        title: 'William Cecil (Lord Burghley) & Christopher Hatton',
        tag: '📜 CHIEF MINISTERS',
        actor: 'William Cecil (Lord Burghley) & Sir Christopher Hatton',
        trigger: 'Forty years of steady administration from Burghley anchored Elizabeth’s throne.',
        desc: 'William Cecil • Lord Burghley • Sir Christopher Hatton • administration',
        connective:
          'Gave Elizabeth reliable financial discipline, loyal Parliament management, and legal expertise across four decades.',
        question: 'Why were William Cecil and Sir Christopher Hatton indispensable to Elizabeth I?',
        level_4:
          'William Cecil (made Lord Burghley in 1571) served for forty years as Secretary of State and Lord Treasurer, balancing royal budgets and Parliament, while charming courtier Sir Christopher Hatton became Lord Chancellor and managed Commons business.',
        image: '/images/aqa_elizabethan_england/l01_christopher_hatton.jpg',
        image_alt:
          'Tudor portrait of Sir Christopher Hatton in black fur-trimmed robes holding the royal Great Seal purse',
        caption:
          'Portrait of Sir Christopher Hatton holding the Great Seal purse as Lord Chancellor alongside his golden hind emblem (Public Domain).',
        vss_stat: '40 Years Service • Burghley & Hatton',
        vss_html:
          '<strong>William Cecil (Lord Burghley)</strong> steered finance and policy for forty years, while <strong>Sir Christopher Hatton</strong> rose from court dancer to Lord Chancellor.',
        svgConfig: {
          type: 'pact',
          leftTitle: 'WILLIAM CECIL (BURGHLEY)',
          leftSub1: 'Secretary & Lord Treasurer',
          leftSub2: '40 years of steady rule',
          rightTitle: 'CHRISTOPHER HATTON',
          rightSub1: 'Moderate courtier & lawyer',
          rightSub2: 'Managed Commons & Seal',
          bottomBadge: 'BALANCED PRUDENT FINANCE WITH SMOOTH PARLIAMENT MANAGEMENT',
        },
        paragraphs: [
          '<span class="para-ref">[3.1]</span> Elizabeth chose her <strong>key ministers</strong> for brains and loyalty rather than ancient noble blood. Foremost among them stood <strong>William Cecil</strong>, created <strong>Lord Burghley</strong> in 1571. Serving first as Secretary of State and from 1572 as Lord High Treasurer, Burghley worked tirelessly for forty years. He audited royal accounts, kept peace with Parliament, and warned against reckless spending.',
          '<span class="para-ref">[3.2]</span> Alongside cautious Burghley sat <strong>Sir Christopher Hatton</strong>, a witty Northamptonshire gentleman who first caught Elizabeth’s eye as a graceful court dancer. Beneath his charm lay sharp legal judgement. Named Vice-Chamberlain and in 1587 Lord Chancellor, Hatton acted as Elizabeth’s voice in the House of Commons, soothing Puritan MPs and softening harsh disputes between Council factions.',
        ],
      },
      {
        stage: 4,
        date: '1568–1590',
        title: 'Francis Walsingham & Robert Dudley (Earl of Leicester)',
        tag: '🕵️ SPYMASTER & ROYAL FAVOURITE',
        actor: 'Sir Francis Walsingham & Robert Dudley (Earl of Leicester)',
        trigger: 'Walsingham’s European spy ring kept Catholic plots one step behind the Crown.',
        desc: 'Sir Francis Walsingham • Robert Dudley • Earl of Leicester • spies',
        connective:
          'Protected Elizabeth’s life through relentless intelligence work while expressing militant Protestant pressure at Council.',
        question: 'How did Sir Francis Walsingham and Robert Dudley serve contrasting roles at court?',
        level_4:
          'Puritan spymaster Sir Francis Walsingham built a Europe-wide intelligence network that cracked Catholic plots, while royal favourite Robert Dudley (Earl of Leicester) championed bold Protestant intervention abroad and court splendour.',
        image: '/images/aqa_elizabethan_england/l01_nonsuch_palace_1568.jpg',
        image_alt:
          '1568 drawing by Joris Hoefnagel showing Tudor courtiers and royal carriages outside ornate Nonsuch Palace',
        caption:
          'Nonsuch Palace drawn by Joris Hoefnagel in 1568, showing royal courtiers parading before one of Elizabeth’s favourite southern residences (Public Domain).',
        vss_photo: true,
        vss_stat: '50+ European Spies • Leicester’s Favour',
        vss_html:
          '<strong>Sir Francis Walsingham</strong> ran England’s spy network against Catholic assassins, while <strong>Robert Dudley, Earl of Leicester</strong> pushed bold Protestant policies.',
        paragraphs: [
          '<span class="para-ref">[4.1]</span> Becoming Principal Secretary in 1573, devout Puritan <strong>Sir Francis Walsingham</strong> built England’s first permanent spy service. Using personal funds, he paid informers, cryptographers, and double agents across Rome, Paris, and Madrid. Walsingham intercepted coded Catholic letters, tortured suspected traitors when pressed, and repeatedly exposed assassination plots against the Queen.',
          '<span class="para-ref">[4.2]</span> By contrast, <strong>Robert Dudley</strong>—created <strong>Earl of Leicester</strong> in 1564—was Elizabeth’s lifelong emotional favourite and Master of the Horse. Despite gossip over his first wife’s mysterious 1560 death, Dudley remained close to the Queen for thirty years. On Council, Leicester and Walsingham frequently pushed aggressive help for foreign Protestants, balancing Burghley’s cautious desire for peace.',
        ],
      },
      {
        stage: 5,
        date: '1568–1590s',
        title: 'Controlled Balance Among Ministers',
        tag: '⚖️ BALANCING FACTIONS',
        actor: 'Elizabeth I & Her Divided Councillors',
        trigger: 'Keeping Burghley and Leicester at odds stopped ministers dictating royal policy.',
        desc: 'balanced ministers • policy control • patronage • female authority',
        connective:
          'Prevented any single minister from dominating the Privy Council and kept final decisions firmly in Elizabeth’s hands.',
        question: 'Why did Elizabeth deliberately balance rival ministers against one another?',
        level_4:
          'By pitting cautious moderates like Burghley and Hatton against zealous Protestants like Dudley and Walsingham, Elizabeth ensured she heard competing advice and held the final casting vote on religion, marriage, and war.',
        image: '/images/aqa_elizabethan_england/elizabeth_darnley_portrait.jpg',
        image_alt:
          'The Darnley Portrait of Queen Elizabeth I in red and gold Tudor gown holding a feather fan',
        caption:
          'The Darnley Portrait of Queen Elizabeth I (c. 1575), projecting calm sovereign authority above competing Privy Council factions (Public Domain).',
        vss_stat: 'Divide & Rule • Final Royal Vote',
        vss_html:
          'Elizabeth balanced <strong>Burghley’s</strong> caution against <strong>Leicester</strong> and <strong>Walsingham</strong> so no minister could ever corner her royal decisions.',
        svgConfig: {
          type: 'balance',
          kicker: 'ROYAL CONTROL OF KEY MINISTERS',
          leftTitle: 'CAUTIOUS WING',
          leftPoints: [
            'William Cecil (Burghley)',
            'Sir Christopher Hatton',
            'Save money & avoid war',
          ],
          rightTitle: 'PROTESTANT WING',
          rightPoints: [
            'Robert Dudley (Leicester)',
            'Sir Francis Walsingham',
            'Aid foreign Protestants',
          ],
        },
        paragraphs: [
          '<span class="para-ref">[5.1]</span> Historians once asked whether Burghley or Elizabeth truly ruled England. Careful evidence proves the Queen stayed firmly in command. When Burghley, Walsingham, and Leicester disagreed over foreign wars, Catholic plots, or the Dutch Revolt, Elizabeth listened patiently. She played each minister off against his rivals, refusing to let any councillor trap her into hasty commitments.',
          '<span class="para-ref">[5.2]</span> Even her closest favourites learned sharp lessons when they crossed her will. When Leicester accepted command in the Netherlands without permission in 1586, Elizabeth sent blistering letters warning him of utter ruin. Until the deaths of Leicester in 1588, Walsingham in 1590, and Hatton in 1591, this carefully balanced circle of ministers made Elizabethan government remarkably resilient.',
        ],
      },
    ],
    sources: [
      {
        letter: 'A',
        title: 'Sir Robert Naunton Recalls Elizabeth’s Rule Over Courtiers',
        type: 'text',
        quote:
          'The Queen ruled much by faction and parties, which herself both made, upheld, and weakened as her own great judgement advised. She kept her servants in awe by giving and withholding favours.',
        provenance:
          'Sir Robert Naunton, Fragmenta Regalia (written c. 1630 by a former Elizabethan courtier looking back on Elizabeth’s court).',
        question_badge: 'Court Dynamics',
        question: 'What does Source A reveal about how Elizabeth controlled ambitious courtiers?',
        model_answer:
          'Source A reveals that Elizabeth actively created and balanced court factions, keeping ministers respectful by distributing or withholding royal patronage whenever she judged fit.',
        context:
          'Naunton observed Elizabeth’s court directly during the 1590s before serving under James I.',
        discussion_prompt:
          'What were the advantages—and hidden dangers—of ruling "by faction and parties" once older ministers died?',
      },
      {
        letter: 'B',
        title: 'Wenceslaus Hollar’s View of Whitehall Palace from the Thames',
        type: 'image',
        image: '/images/aqa_elizabethan_england/l01_s_whitehall_hollar.jpg',
        image_alt:
          '17th-century etching by Wenceslaus Hollar showing the riverfront buildings, roofs, and river barges of Whitehall Palace along the Thames',
        caption:
          'Etching of Whitehall Palace along the River Thames by Wenceslaus Hollar, showing England’s vast sprawling seat of Tudor government (Public Domain).',
        provenance: '17th-century architectural etching by Wenceslaus Hollar depicting Tudor Whitehall Palace.',
        question_badge: 'Material Culture',
        question: 'How does Source B help explain why access to court life mattered so much in Elizabethan politics?',
        model_answer:
          'Source B illustrates the huge sprawling complex of chambers and river stairs at Whitehall, showing how hundreds of courtiers and suitors crowded into one central hub seeking the Queen’s favour.',
        context:
          'Whitehall stretched across twenty-three acres beside Westminster, housing the Privy Council, banqueting halls, and tilt-yard.',
        discussion_prompt:
          'Why did noblemen spend fortunes maintaining townhouses near Whitehall rather than staying on their rural estates?',
      },
      {
        letter: 'C',
        title: 'Lady Margaret Hoby’s Yorkshire Gentry Diary (1599)',
        type: 'text',
        quote:
          'This day came letters from London telling how my cousin’s suit for a small customs office waits on Lord Burghley’s clerk, while our local tenants bring petitions for me to mend their sore hands and hear disputes.',
        provenance:
          'Adapted from the daily diary of Lady Margaret Hoby of Hackness, Yorkshire (the earliest surviving English woman’s diary, 1599–1605).',
        question_badge: 'Gentry & Women’s Voices',
        question: 'What does Source C show about how royal patronage reached ordinary county families?',
        model_answer:
          'Source C shows that even distant Yorkshire gentry relied on London patronage networks tied to Burghley’s clerks for offices, while gentry women exercised real local authority caring for tenants.',
        context:
          'Margaret Hoby managed a large northern estate, oversaw medical care for villagers, and tracked court news from London.',
        discussion_prompt:
          'Why is a gentry woman’s private diary valuable evidence alongside official court portraits?',
      },
      {
        letter: 'D',
        title: 'Sir Francis Walsingham Warns a Courtier About Royal Caution (1581)',
        type: 'text',
        quote:
          'Nothing is more dangerous than to press Her Majesty faster than her own spirit moves her. She sees the peril on every side, and will never hazard her crown on another man’s haste.',
        provenance:
          'Adapted from correspondence of Sir Francis Walsingham, Principal Secretary, during Anglo-French talks in 1581.',
        question_badge: 'Ministerial Frustration',
        question: 'How does Source D challenge the claim that ministers dictated Elizabethan policy?',
        model_answer:
          'Source D proves that even her powerful Principal Secretary Walsingham could not force Elizabeth to act against her cautious judgement when her crown was at stake.',
        context:
          'Walsingham often clashed respectfully with Elizabeth when she delayed money for intelligence or European Protestants.',
        discussion_prompt:
          'Why did Elizabeth’s caution frustrate Protestant councillors like Walsingham yet often protect England from bankruptcy?',
      },
      {
        letter: 'E',
        title: 'A Yeoman Witness Describes a Royal Progress (1578)',
        type: 'text',
        quote:
          'All our village stood beside the dusty road from dawn until noon to see the Queen’s gilded litter pass; she stayed her horses, smiled at the children, and thanked our parish bailiff for his loyal welcome.',
        provenance:
          'Adapted from parish accounts and eyewitness recollections of Queen Elizabeth I’s 1578 East Anglian Royal Progress.',
        question_badge: 'Provincial Reception',
        question: 'What does Source E suggest about the impact of royal progresses on ordinary subjects?',
        model_answer:
          'Source E shows that royal progresses turned distant monarchy into an unforgettable face-to-face spectacle, building personal loyalty among ordinary villagers as well as gentry hosts.',
        context:
          'During her 1578 progress through Suffolk and Norfolk, Elizabeth met crowds, watched civic pageants, and knighted loyal local squires.',
        discussion_prompt:
          'Why might a glowing eyewitness account omit the financial burden progresses placed on towns and hosts?',
      },
    ],
    vocab: [
      { term: 'Patronage', definition: 'The royal system of rewarding loyal subjects with Crown jobs, titles, land grants, and trade monopolies.' },
      { term: 'Royal progress', definition: 'Summer tours when Elizabeth I travelled with her court to stay at noble houses and be seen by ordinary subjects.' },
      { term: 'Privy Council', definition: 'The small group of senior ministers chosen by Elizabeth to advise her and run daily government.' },
      { term: 'Courtier', definition: 'A nobleman, gentleman, or lady-in-waiting attending the monarch’s court to seek influence and favour.' },
      { term: 'William Cecil', definition: 'Created Lord Burghley in 1571; Elizabeth’s cautious Secretary of State and Lord Treasurer for forty years.' },
      { term: 'Francis Walsingham', definition: 'Puritan Principal Secretary from 1573 who built England’s intelligence network to foil Catholic plots.' },
      { term: 'Robert Dudley', definition: 'Created Earl of Leicester in 1564; Elizabeth’s close favourite and leading advocate for foreign Protestants.' },
      { term: 'Christopher Hatton', definition: 'Skilled courtier and Lord Chancellor (1587) who managed Elizabeth’s business smoothly in the House of Commons.' },
    ],
    vocab_cloze_text:
      'Through [Patronage] of offices and titles, Elizabeth bound each ambitious [Courtier] to her crown, while every summer [Royal progress] carried Tudor majesty across the countryside. Inside the [Privy Council], cautious [William Cecil] balanced budgets alongside House of Commons manager [Christopher Hatton], while spymaster [Francis Walsingham] hunted conspirators and royal favourite [Robert Dudley] championed militant Protestants.',
    do_now: {
      is_baseline: true,
      items: [
        { stage: 1, question: 'Which Tudor king broke with Rome and ruled England as Elizabeth I’s father?', answer: 'Henry VIII', explanation: 'Henry VIII broke with the Catholic Pope in the 1530s and fathered Elizabeth I in 1533.' },
        { stage: 1, question: 'Which Catholic queen executed nearly 300 Protestants before Elizabeth took the throne in 1558?', answer: 'Mary I', explanation: 'Elizabeth’s half-sister Mary I ruled from 1553 to 1558 and sought to restore Catholicism.' },
        { stage: 2, question: 'In which year did Queen Elizabeth I inherit the English throne?', answer: '1558', explanation: 'Elizabeth became Queen in November 1558 upon the death of Mary I.' },
        { stage: 2, question: 'Which religious church did Elizabeth I head as Supreme Governor after 1559?', answer: 'Church of England', explanation: 'The 1559 Act of Supremacy established Elizabeth as Supreme Governor of the Church of England.' },
        { stage: 3, question: 'Which wealthy Catholic king of Spain had been married to Elizabeth’s sister Mary I?', answer: 'Philip II', explanation: 'Philip II ruled Spain and the Netherlands and briefly offered to marry Elizabeth in 1559.' },
        { stage: 3, question: 'What name is given to the two houses of England’s national law-making assembly?', answer: 'Parliament', explanation: 'Parliament comprised the House of Lords and the elected House of Commons.' },
        { stage: 4, question: 'Which northern kingdom was ruled until 1567 by Elizabeth’s Catholic cousin Mary Stuart?', answer: 'Scotland', explanation: 'Mary, Queen of Scots fled south into England in 1568 after Scottish nobles forced her abdication.' },
        { stage: 4, question: 'Which ancient French royal fortress was England’s last continental possession lost in 1558?', answer: 'Calais', explanation: 'England lost Calais to France in January 1558, months before Elizabeth’s accession.' },
        { stage: 5, question: 'What name describes Protestants who wanted to strip away remaining Catholic traditions from English churches?', answer: 'Puritans', explanation: 'Puritans hoped to purify the Church of England further of bishops, vestments, and ceremonies.' },
        { stage: 5, question: 'Who was the religious leader of the Roman Catholic Church based in Rome?', answer: 'The Pope', explanation: 'Pope Pius V later issued the 1570 Papal Bull excommunicating Queen Elizabeth I.' },
      ],
    },
    quiz: [
      { stage: 1, q: 'Why was Elizabeth I imprisoned inside the Tower of London for eight weeks in 1554?', options: ['Suspect rebels linked her to plots against Mary I', 'She refused to speak French at court', 'She invaded Scotland with Robert Dudley', 'She opposed Henry VIII’s church laws'], a: 'Suspect rebels linked her to plots against Mary I', explanation: 'Catholic Mary I feared Protestant rebels would replace her with her half-sister Elizabeth.' },
      { stage: 1, q: 'How many languages was highly educated Queen Elizabeth I able to speak?', options: ['Two', 'Four', 'Six', 'Ten'], a: 'Six', explanation: 'Cambridge tutors gave Elizabeth fluency in six languages alongside sharp political debate.' },
      { stage: 1, q: 'What happened to Elizabeth I’s mother, Anne Boleyn, when Elizabeth was two years old?', options: ['She fled to Spain', 'King Henry VIII executed her', 'She became Queen of Scotland', 'She founded Hardwick Hall'], a: 'King Henry VIII executed her', explanation: 'Henry VIII executed Anne Boleyn in 1536 and declared Elizabeth illegitimate.' },
      { stage: 1, q: 'How did Elizabeth I usually handle pressure to enter costly wars or rash choices?', options: ['She acted hastily without advice', 'She stayed cautious and preferred to delay', 'She handed power to Parliament', 'She disbanded her royal court'], a: 'She stayed cautious and preferred to delay', explanation: 'Elizabeth protected her crown by waiting until events turned in her favour.' },
      { stage: 2, q: 'Approximately how many people crowded around Elizabeth’s travelling royal court?', options: ['Up to one hundred', 'Up to one thousand', 'Over twenty thousand', 'Fewer than fifty'], a: 'Up to one thousand', explanation: 'Nobles, gentry, guards, musicians, and servants packed royal palaces like Whitehall and Hampton Court.' },
      { stage: 2, q: 'What was royal patronage in Elizabethan court life?', options: ['Selling church bells to Spain', 'Valuable royal jobs, land grants, and knighthoods', 'Paying parish taxes to the poor', 'Electing members of the Privy Council'], a: 'Valuable royal jobs, land grants, and knighthoods', explanation: 'Patronage let Elizabeth reward loyalty while keeping rival nobles competing for her favour.' },
      { stage: 2, q: 'Why did Queen Elizabeth I undertake summer royal progresses into southern and Midland counties?', options: ['To collect ship taxes personally', 'To escape London plague and make noble hosts pay her bills', 'To lead armies into France', 'To close down country mansions'], a: 'To escape London plague and make noble hosts pay her bills', explanation: 'Progresses spared Elizabeth London’s summer heat and plague while dazzling provincial crowds.' },
      { stage: 2, q: 'Which famous Warwickshire mansion hosted Elizabeth during her summer royal progresses?', options: ['Kenilworth Castle', 'Durham Cathedral', 'Fotheringhay Castle', 'Dover Castle'], a: 'Kenilworth Castle', explanation: 'Robert Dudley entertained Elizabeth lavishly at Kenilworth Castle on royal progress.' },
      { stage: 3, q: 'Which royal title was granted to Elizabeth’s long-serving chief minister William Cecil in 1571?', options: ['Earl of Essex', 'Lord Burghley', 'Duke of Norfolk', 'Earl of Leicester'], a: 'Lord Burghley', explanation: 'William Cecil became Lord Burghley in 1571 and served as Lord High Treasurer from 1572.' },
      { stage: 3, q: 'How many years did William Cecil (Lord Burghley) serve Queen Elizabeth I?', options: ['Ten years', 'Twenty years', 'Forty years', 'Five years'], a: 'Forty years', explanation: 'Burghley served from 1558 until his death in 1598, guiding royal finance and policy.' },
      { stage: 3, q: 'Which major royal office did Sir Christopher Hatton hold from 1587?', options: ['Lord High Admiral', 'Lord Chancellor', 'Archbishop of Canterbury', 'Master of the Horse'], a: 'Lord Chancellor', explanation: 'Hatton rose from courtier to Vice-Chamberlain and Lord Chancellor in 1587.' },
      { stage: 3, q: 'How did Sir Christopher Hatton especially help Elizabeth I inside Parliament?', options: ['He closed the House of Commons', 'He acted as her voice soothing Puritan MPs', 'He raised troops to arrest Burghley', 'He led naval raids on Seville'], a: 'He acted as her voice soothing Puritan MPs', explanation: 'Hatton used legal skill and charm to manage tricky debates in the House of Commons.' },
      { stage: 4, q: 'In which year did Sir Francis Walsingham become Elizabeth’s Principal Secretary and spymaster?', options: ['1558', '1564', '1573', '1588'], a: '1573', explanation: 'Walsingham took office in 1573 and funded agents across Rome, Paris, and Madrid.' },
      { stage: 4, q: 'How did Sir Francis Walsingham protect Queen Elizabeth I from Catholic assassins?', options: ['He built a permanent spy network intercepting coded letters', 'He hired Spanish galleons to patrol Dover', 'He banished all MPs from Whitehall', 'He cancelled royal progresses permanently'], a: 'He built a permanent spy network intercepting coded letters', explanation: 'Walsingham’s cryptographers and double agents uncovered Catholic conspiracies repeatedly.' },
      { stage: 4, q: 'Which noble title did Elizabeth I grant to her favourite Robert Dudley in 1564?', options: ['Lord Burghley', 'Earl of Leicester', 'Earl of Salisbury', 'Duke of Anjou'], a: 'Earl of Leicester', explanation: 'Robert Dudley became Earl of Leicester in 1564 and served as Master of the Horse.' },
      { stage: 4, q: 'What foreign policy did Robert Dudley and Walsingham frequently urge on the Privy Council?', options: ['Helping foreign Protestants abroad', 'Surrendering London to Philip II', 'Stopping all English sea voyages', 'Abolishing the Privy Chamber'], a: 'Helping foreign Protestants abroad', explanation: 'Dudley and Walsingham backed bold Protestant intervention, balancing Burghley’s caution.' },
      { stage: 5, q: 'How did Elizabeth I keep control when Burghley, Leicester, and Walsingham disagreed?', options: ['She played rival ministers off and kept the final vote', 'She handed all decisions to Burghley alone', 'She dismissed the Privy Council in 1580', 'She let Parliament pick her ministers'], a: 'She played rival ministers off and kept the final vote', explanation: 'Pitting cautious moderates against zealous Protestants prevented any councillor from trapping her.' },
      { stage: 5, q: 'Why did Elizabeth send angry warning letters to Robert Dudley in 1586?', options: ['He accepted command in the Netherlands without permission', 'He sold Nonsuch Palace to France', 'He refused to attend Whitehall', 'He joined the Papal conspiracy'], a: 'He accepted command in the Netherlands without permission', explanation: 'Even her closest favourite faced royal fury when he overstepped Elizabeth’s authority.' },
      { stage: 5, q: 'In which year did Robert Dudley, Earl of Leicester die, beginning the loss of Elizabeth’s old inner circle?', options: ['1573', '1586', '1588', '1601'], a: '1588', explanation: 'Leicester died in 1588, followed by Walsingham in 1590 and Hatton in 1591.' },
      { stage: 5, q: 'Why did Elizabeth’s balanced circle of ministers work well until around 1590?', options: ['England had no Parliament before 1590', 'Cautious Burghley balanced bold Leicester and Walsingham until they died', 'Foreign monarchs paid all court costs', 'Elizabeth retired to Kenilworth Castle'], a: 'Cautious Burghley balanced bold Leicester and Walsingham until they died', explanation: 'Their complementary skills sustained royal stability before generational change in the 1590s.' },
    ],
    exam_practice: {
      q1: {
        question: 'How convincing is Interpretation A about Queen Elizabeth I’s control over her court and ministers? Explain your answer based on your contextual knowledge and what it says in Interpretation A. [8 marks]',
        interpretation: {
          label: 'Interpretation A',
          author: 'Adapted from a modern Tudor political survey (2019)',
          text: 'Elizabeth I was little more than a figurehead managed behind the scenes by William Cecil and Sir Francis Walsingham. Because Tudor society believed a woman lacked political judgement, her male Privy Councillors dictated royal policy, while court progresses and patronage merely kept restless nobles entertained away from real power.',
        },
        tier_l1:
          'Interpretation A says William Cecil and Walsingham really controlled Elizabeth because she was a woman. However, Elizabeth was very clever, spoke six languages, and imprisoned nobles if they disobeyed her.',
        tier_l2:
          'Interpretation A has some truth because key ministers like William Cecil (Lord Burghley) and Francis Walsingham handled huge amounts of daily work, finances, and intelligence. However, it is unconvincing overall because Elizabeth regularly overruled her Council—delaying costly wars, choosing her own favourites like Robert Dudley, and using patronage and progresses to bind nobles personally to her will.',
        tier_l4:
          '<p>Interpretation A is convincing only in recognising the heavy workload carried by Elizabeth’s leading Privy Councillors. William Cecil (Lord Burghley) served for forty years as Secretary of State and Lord High Treasurer, balancing accounts and steering Parliament, while Sir Francis Walsingham built a Europe-wide spy service from 1573 that protected the Queen from Catholic plots. Tudor patriarchal assumptions genuinely meant some male councillors expected a female monarch to lean heavily on their advice.</p><p>However, Interpretation A is largely unconvincing because it underestimates Elizabeth’s personal command over both policy and patronage. Forged by her dangerous childhood background and humanist education in six languages, Elizabeth consistently retained the final casting vote on war, religion, and marriage. She deliberately balanced cautious advisers such as Burghley and Sir Christopher Hatton against militant Protestants like Robert Dudley (Earl of Leicester) and Walsingham so no faction could corner her. When Leicester accepted command in the Netherlands without permission in 1586, Elizabeth furiously rebuked him and asserted total supremacy.</p><p>Furthermore, dismissing royal patronage and summer progresses as empty entertainment misses how Tudor power actually worked. Controlling offices, titles, and land grants forced ambitious nobles to compete for Elizabeth’s goodwill at Whitehall and Hampton Court, while progresses let her showcase majesty across provincial England at noble hosts’ expense. Therefore, while ministers advised and administered, Interpretation A seriously understates Elizabeth’s firm personal control.</p>',
      },
      q2: {
        question: 'Explain what was important about patronage and royal progresses in Elizabethan England. [8 marks]',
        tier_l1:
          'Patronage and progresses were important because Elizabeth gave jobs to nobles she liked and stayed at their big houses every summer so she did not have to pay for food.',
        tier_l2:
          'Patronage was important because giving out offices, titles, and monopolies kept ambitious nobles loyal and competing for Elizabeth’s favour instead of rebelling. Royal progresses were also important because travelling through southern and Midland counties each summer let Elizabeth inspect local lords, project royal splendour to ordinary subjects, and shift the cost of feeding her court onto wealthy hosts.',
        tier_l4:
          '<p>Royal patronage was politically vital because Tudor England lacked a standing royal army or salaried national bureaucracy, meaning Elizabeth relied on powerful nobles and gentry to govern voluntarily. By controlling coveted Crown appointments—such as Privy Council seats, bishoprics, land leases, and trade monopolies—she gave ambitious courtiers a massive financial stake in staying loyal. Distributing rewards across competing circles around Burghley, Hatton, and Robert Dudley also prevented any single noble faction from monopolising court power or building a rival regional following.</p><p>Equally important, summer royal progresses extended court life beyond Whitehall and Hampton Court into the shires. Each summer Elizabeth travelled with hundreds of courtiers through southern and Midland counties, staying at grand houses such as Kenilworth Castle. This solved two major governance challenges simultaneously: it spared the Queen London’s summer plague while forcing wealthy hosts to absorb huge hospitality expenses, keeping noble fortunes busy serving the Crown. At the same time, riding visibly through cheering market towns transformed a distant female monarch into a living presence for ordinary subjects, reinforcing loyalty and awe across England.</p>',
      },
    },
    four_corners: {
      prompt: 'Which tool did Elizabeth I rely on MOST to keep her court and ministers loyal?',
      corners: [
        { label: 'Royal Patronage', summary: 'Controlling Crown jobs, titles, and land grants so courtiers competed for favour.' },
        { label: 'Balanced Ministers', summary: 'Playing cautious Burghley against Leicester and Walsingham on Council.' },
        { label: 'Royal Progresses', summary: 'Projecting majesty into counties while wealthy noble hosts paid court bills.' },
        { label: 'Personal Caution', summary: 'Delaying risky wars and keeping final royal decisions strictly in her own hands.' },
      ],
    },
  },

  // ==========================================================================
  // LESSON 2 (KT 1.2): Privy Council, Parliament & Local Government
  // ==========================================================================
  {
    id: 'lesson_1_2',
    num: '02',
    ktNum: 1,
    prefix: 'KT 1.2',
    thematic_strand: 'Court, Patronage & Governance',
    title: 'KT 1.2: The Privy Council, Parliament & Local Government',
    enquiry: 'How smoothly did Elizabeth I work with her Privy Council, Parliament, and local officials?',
    datesBadge: 'c1568–1601',
    topicLabel: 'Part 1 (KT1): Elizabeth’s Court and Parliament, c1568–1603',
    specification_anchor:
      '1.2 The Privy Council, Parliament, and local government: relations between Elizabeth I, the Privy Council, and Parliament (monopolies, taxation, freedom of speech); role of Lords Lieutenant and Justices of the Peace (JPs) in local government.',
    learning_objective:
      'Analyse relations between Elizabeth I, her Privy Council, and Parliament over taxation, monopolies, and freedom of speech, and explain how Lords Lieutenant and JPs ran local government.',
    banner_image: '/images/aqa_elizabethan_england/l02_banner_elizabeth_parliament.jpg',
    banner_caption:
      'Contemporary engraving showing Queen Elizabeth I enthroned before the House of Lords and Commons at Westminster (Public Domain).',
    bridges: ['Privy Council', 'Tax & Bills', 'Free Speech Row', 'Monopolies Clash', 'Lords Lt. & JPs'],
    stages: [
      {
        stage: 1,
        date: '1558–1603',
        title: 'The Privy Council’s Role & Daily Government',
        tag: '🏛️ PRIVY COUNCIL',
        actor: 'Elizabeth I & Privy Councillors',
        trigger: 'A small, sharp Privy Council met almost daily to run England’s domestic and foreign affairs.',
        desc: 'Privy Council • daily government • royal prerogative • advice',
        connective:
          'Coordinated national defence, tax collection, religion, and trade while keeping final sovereign authority in Elizabeth’s hands.',
        question: 'How did the Privy Council help Elizabeth I govern England day to day?',
        level_4:
          'Trimmed to around twelve to nineteen trusted advisers, the Privy Council met nearly every day to manage foreign diplomacy, national defence, religion, and local orders, while Elizabeth guarded her royal prerogative.',
        image: '/images/aqa_elizabethan_england/l02_great_seal_parchment.jpg',
        image_alt:
          'Elizabethan parchment royal letters patent bearing the wax Great Seal of Queen Elizabeth I',
        caption:
          'Elizabethan royal letters patent stamped with the Great Seal, the formal legal authority through which the Privy Council issued Crown orders (Public Domain).',
        vss_photo: true,
        vss_stat: '12–19 Councillors • Met Almost Daily',
        vss_html:
          'Trimmed to roughly nineteen members, the <strong>Privy Council</strong> ran daily government, diplomacy, and defence while advising <strong>Elizabeth I</strong>.',
        paragraphs: [
          '<span class="para-ref">[1.1]</span> While the royal court dazzled visitors, the smaller <strong>Privy Council</strong> actually ran daily government. Elizabeth cut Mary I’s sprawling council down to between twelve and nineteen trusted nobles and lawyers. Meeting almost daily at Whitehall, Privy Councillors oversaw foreign diplomacy, national security, poor relief, trade regulations, and the enforcement of religious laws across every English county.',
          '<span class="para-ref">[1.2]</span> Councillors enjoyed fierce debates around the Council table, yet Elizabeth fiercely guarded her <strong>royal prerogative</strong>—her exclusive right to decide marriage, religion, and war. Even when unanimous Privy Councillors begged her to name an heir or execute Mary, Queen of Scots, Elizabeth stood firm. She frequently stayed away from meetings or overruled petitions until she chose to act.',
        ],
      },
      {
        stage: 2,
        date: '1559–1601',
        title: 'Elizabeth & Parliament: Taxation & Cooperation',
        tag: '💷 PARLIAMENT & TAXATION',
        actor: 'Elizabeth I, House of Lords & House of Commons',
        trigger: 'Elizabeth summoned Parliament only when she desperately needed extraordinary war taxes.',
        desc: 'Parliament • taxation • subsidies • cooperation • 13 sessions',
        connective:
          'Forced the Crown to bargain with gentry MPs whenever foreign crises exhausted ordinary royal income.',
        question: 'Why did Elizabeth I summon Parliament only thirteen times across 44 years?',
        level_4:
          'Because Parliament only met when summoned by the Queen—chiefly to vote extraordinary taxation (subsidies) and pass statute laws—Elizabeth governed frugally through her Privy Council and summoned just thirteen sessions.',
        concept_widget: {
          type: 'stepper_cards',
          eyebrow: 'Crown Revenue & Commons Power',
          title: 'Why Elizabeth Needed Parliament Mainly for Extraordinary Subsidies',
          default_index: 0,
          caption: 'Tap to see how ordinary Crown rents differed from parliamentary war subsidies.',
          steps: [
            {
              tab_label: '1. Ordinary Income',
              date: 'Peacetime Revenue',
              badge: 'Without Parliament',
              color: '#0369a1',
              title: 'Crown Lands, Customs Duties & Feudal Dues',
              prose:
                'By running an austere peacetime budget through Lord Burghley’s Exchequer, Elizabeth covered ordinary palace and court bills using royal rents and woollen customs without asking MPs.',
              so_what: 'Kept Elizabeth politically independent for years between sessions.',
            },
            {
              tab_label: '2. Extraordinary Subsidies',
              date: 'War & Emergencies',
              badge: 'Commons Purse Power',
              color: '#b45309',
              title: 'Parliamentary Tax Grants (13 Sessions)',
              prose:
                'When conflicts in Scotland, France, the Netherlands, and Ireland emptied the Exchequer, Elizabeth summoned MPs to grant emergency subsidy taxes and pass nationwide statutes.',
              so_what: 'Tax leverage gave Commons MPs real bargaining confidence.',
            },
          ],
        },
        vss_stat: '13 Sessions in 44 Years • War Subsidies',
        vss_html:
          '<strong>Elizabeth I</strong> summoned <strong>Parliament</strong> mainly for war <strong>taxation</strong> and new laws, preferring frugal rule through her Privy Council.',
        svgConfig: {
          type: 'gauge',
          percent: 30,
          statText: '13',
          gaugeLabel: 'SESSIONS',
          ringColor: '#0284c7',
          fromTitle: 'ROYAL INCOME SHORTFALL',
          fromSub: 'Ordinary rents could not fund war',
          toTitle: 'SUBSIDIES FROM MPs',
          toSub: '13 sessions across 44 years',
        },
        paragraphs: [
          '<span class="para-ref">[2.1]</span> Unlike today’s permanent legislature, Tudor <strong>Parliament</strong> met only when the Queen called it. Across forty-four years Elizabeth summoned just thirteen sessions, lasting barely three years altogether. Parliament joined bishops and peers in the House of Lords with roughly four hundred gentry and merchants in the Commons. Usually both Houses cooperated smoothly whenever royal needs matched local priorities.',
          '<span class="para-ref">[2.2]</span> Elizabeth’s chief motive for calling Parliament was extraordinary <strong>taxation</strong>, known as subsidies. Ordinary Crown lands and customs duties covered peacetime bills, yet wars in Scotland, France, the Netherlands, and Ireland drained royal coffers. Because MPs held the purse strings over taxes and statute laws, Privy Councillors like Cecil and Hatton sat in Parliament to steer royal bills safely.',
        ],
      },
      {
        stage: 3,
        date: '1566–1593',
        title: 'Clashes Over Freedom of Speech & Royal Prerogative',
        tag: '🗣️ FREEDOM OF SPEECH',
        actor: 'Peter Wentworth, Puritan MPs & Elizabeth I',
        trigger: 'MPs like Peter Wentworth demanded freedom of speech to debate succession and Church reform.',
        desc: 'freedom of speech • Peter Wentworth • Puritan MPs • royal prerogative',
        connective:
          'Exposed sharp limits on parliamentary independence whenever Commons debates touched forbidden royal topics.',
        question: 'Why did clashes erupt between Elizabeth I and MPs over freedom of speech?',
        level_4:
          'Outspoken Puritan MPs such as Peter Wentworth insisted parliamentary freedom of speech allowed debate on marriage, succession, and Church reform—topics Elizabeth banned as royal prerogative, leading her to imprison Wentworth inside the Tower.',
        vss_img: '/images/aqa_elizabethan_england/l02_banner_elizabeth_parliament.jpg',
        vss_stat: '1576 & 1593 • Wentworth Imprisoned',
        vss_html:
          'Puritan MP <strong>Peter Wentworth</strong> demanded parliamentary <strong>freedom of speech</strong> on marriage and religion, leading Elizabeth to lock him in the Tower.',
        svgConfig: {
          type: 'pact',
          leftTitle: 'MPs’ DEMAND',
          leftSub1: 'Peter Wentworth (1576)',
          leftSub2: 'Debate Church & heirs',
          rightTitle: 'QUEEN’S REPLY',
          rightSub1: 'Protected royal prerogative',
          rightSub2: 'Jailed defiant MPs',
          bottomBadge: 'COMMONS HELD TAX POWER, YET ELIZABETH BARRED FORBIDDEN TOPICS',
        },
        paragraphs: [
          '<span class="para-ref">[3.1]</span> Friction flared whenever MPs tried to stretch traditional <strong>freedom of speech</strong>. Elizabeth accepted free debate on trade, roads, and poor relief, yet insisted foreign policy, religion, marriage, and the succession belonged strictly to her royal prerogative. When MPs pressed her to marry in 1566 or alter the Prayer Book in 1571, Elizabeth sharply ordered them to drop those subjects.',
          '<span class="para-ref">[3.2]</span> Bold Puritan MPs resisted. In 1576, <strong>Peter Wentworth</strong> denounced royal interference in the Commons, asking whether liberty had died. Fellow MPs themselves briefly committed him to the Tower of London to avoid offending the Queen. When Wentworth returned in 1593 with a succession petition, Elizabeth jailed him until his death four years later.',
        ],
      },
      {
        stage: 4,
        date: '1597–1601',
        title: 'The Monopolies Crisis & Parliament’s Growing Voice',
        tag: '🪙 MONOPOLIES CRISIS',
        actor: 'House of Commons, Monopolists & Elizabeth I',
        trigger: 'Angry 1601 Commons protests over pricey salt and starch forced Elizabeth to retreat.',
        desc: 'monopolies • inflation • House of Commons • 1601 Golden Speech',
        connective:
          'Proved MPs could force even an ageing Tudor queen to cancel unpopular grants when taxes were needed for war.',
        question: 'Why did royal monopolies spark a major clash with Parliament in 1597 and 1601?',
        level_4:
          'Short of cash in the 1590s, Elizabeth rewarded courtiers with monopolies—sole rights to sell everyday goods like salt, soap, and vinegar—driving up prices until angry 1601 MPs forced her to cancel abusive patents.',
        vss_img: '/images/aqa_elizabethan_england/l02_great_seal_parchment.jpg',
        vss_stat: 'Salt, Soap & Vinegar • 1601 Retreat',
        vss_html:
          'Cash-strapped Elizabeth granted courtiers <strong>monopolies</strong> on everyday goods, sparking fierce <strong>Parliament</strong> anger in 1597 and 1601 until she revoked key patents.',
        svgConfig: {
          type: 'flow',
          kicker: 'THE MONOPOLIES CLASH (1597–1601)',
          steps: [
            { label: 'War Debt', sub1: 'Irish & Spanish wars', sub2: 'Drain royal purse' },
            { label: 'Monopolies', sub1: 'Courtiers charge high', sub2: 'Prices on salt & iron' },
            { label: '1601 Backlash', sub1: 'Commons protests', sub2: 'Queen cancels patents' },
          ],
        },
        paragraphs: [
          '<span class="para-ref">[4.1]</span> By the late 1590s, grinding war in Ireland and rising inflation strained Crown finances, leading to bitter rows over <strong>monopolies</strong>. Unable to afford cash rewards, Elizabeth handed courtiers exclusive licences to produce or sell everyday goods—including salt, starch, iron, glass, and vinegar. Patent holders hiked retail prices sharply, angering ordinary shoppers and county MPs alike.',
          '<span class="para-ref">[4.2]</span> Complaints rumbled in 1597 and boiled over in November 1601, when MPs shouted down lists of monopolies and demanded legal reform rather than royal promises. Sensing her war taxation bill could stall, Elizabeth acted with masterly grace. She cancelled the worst monopolies immediately and charmed 140 MPs in her Golden Speech, turning conflict back into tears and loyalty.',
        ],
      },
      {
        stage: 5,
        date: '1558–1603',
        title: 'Local Government: Lords Lieutenant & Justices of the Peace',
        tag: '⚖️ LORDS LIEUTENANT & JPs',
        actor: 'Lords Lieutenant & Justices of the Peace (JPs)',
        trigger: 'Unpaid gentry JPs and noble Lords Lieutenant enforced royal laws in every shire.',
        desc: 'Lords Lieutenant • Justices of the Peace • JPs • local government',
        connective:
          'Linked Privy Council commands directly to English villages without expensive royal officials or soldiers.',
        question: 'How did Lords Lieutenant and JPs keep order in local government?',
        level_4:
          'In local government, noble Lords Lieutenant commanded county militias and beacons during invasion scares, while unpaid gentry Justices of the Peace (JPs) enforced laws, fixed wages, collected poor rates, and ran Quarter Sessions courts.',
        image: '/images/aqa_elizabethan_england/l07_norwich_guildhall_tudor.jpg',
        image_alt:
          'Flint-chequered Tudor Guildhall in Norwich where civic magistrates and JPs heard local court cases and organised poor relief',
        caption:
          'Norwich Guildhall, one of England’s finest Tudor civic halls where local magistrates and Justices of the Peace enforced Crown laws and poor relief (CC BY-SA 4.0).',
        vss_photo: true,
        vss_stat: 'Unpaid County Elites • Militias & Courts',
        vss_html:
          'In <strong>local government</strong>, <strong>Lords Lieutenant</strong> commanded county militias while <strong>Justices of the Peace (JPs)</strong> judged crimes, fixed wages, and collected poor relief.',
        paragraphs: [
          '<span class="para-ref">[5.1]</span> Outside London, <strong>local government</strong> depended entirely on unpaid county elites rather than salaried police. Each shire was headed by a nobleman named <strong>Lord Lieutenant</strong>, usually a Privy Councillor. Lords Lieutenant commanded county militias and inspected warning beacons. They also supervised gunpowder stores and answered urgently during invasion scares or rebellions.',
          '<span class="para-ref">[5.2]</span> Beneath them worked dozens of wealthy county gentlemen serving as <strong>Justices of the Peace</strong>, or <strong>JPs</strong>. Meeting four times yearly at Quarter Sessions courts, JPs judged thefts and brawls, fined Catholic recusants, fixed local wages and bread prices, maintained bridges, and oversaw parish poor relief. Serving unpaid brought prestige and local power, binding county gentry loyally to Elizabeth’s Crown.',
        ],
      },
    ],
    sources: [
      {
        letter: 'A',
        title: 'Peter Wentworth Challenges the Queen in the Commons (1576)',
        type: 'text',
        quote:
          'Sweet is the name of liberty, yet nothing is more necessary than freedom of speech in this House. None can speak without fear if rumours fly that Her Majesty is displeased with certain matters.',
        provenance:
          'Adapted from Peter Wentworth’s speech to the House of Commons, 8 February 1576.',
        question_badge: 'Parliamentary Privilege',
        question: 'What complaint does Source A raise about limits on freedom of speech in Elizabeth’s Parliament?',
        model_answer:
          'Source A argues that MPs could not debate honestly when royal warnings made them afraid of displeasing Queen Elizabeth, showing tight limits on parliamentary freedom of speech.',
        context:
          'MPs themselves interrupted Wentworth’s 1576 speech and briefly committed him to the Tower before Elizabeth released him.',
        discussion_prompt:
          'Why did fellow MPs—not just the Queen—stop Wentworth mid-speech in 1576?',
      },
      {
        letter: 'B',
        title: 'MPs Protest Over Monopolies in the House of Commons (1601)',
        type: 'text',
        quote:
          'Since I was born, I never saw the country in such misery from patents. Why is bread not on the list? Wait until next session and there will be a monopoly on bread as well!',
        provenance:
          'Adapted from Townshend’s Journal recording Commons protests by MPs Robert Wroth and William Hakewill during the November 1601 Monopolies Debate.',
        question_badge: 'Economic Grievance',
        question: 'Why did monopolies provoke such fierce anger in the 1601 Parliament according to Source B?',
        model_answer:
          'Source B reveals that monopolies on basic goods caused acute hardship for ordinary shoppers, leading MPs to mock royal patents sarcastically and warn that even daily bread might soon be monopolised.',
        context:
          'Courtiers such as Raleigh, Essex’s allies, and royal servants held monopolies on tin, playing cards, sweet wines, and starch.',
        discussion_prompt:
          'Why did Elizabeth choose to surrender on monopolies in 1601 rather than jail protesters as she had jailed Wentworth?',
      },
      {
        letter: 'C',
        title: 'Privy Council Orders to County JPs on Grain & Order (1596)',
        type: 'text',
        quote:
          'Her Majesty’s Privy Council straightly commands the Justices of the Peace in every shire to survey all corn barns, punish hoarders, keep markets well supplied, and watch closely for wandering rogues.',
        provenance:
          'Adapted from Privy Council circular letters sent to county Justices of the Peace during the 1596 harvest crisis.',
        question_badge: 'Centre–Locality Link',
        question: 'How does Source C demonstrate the vital role of JPs in Elizabethan local government?',
        model_answer:
          'Source C proves the Privy Council relied directly on local JPs to inspect grain supplies, curb food profiteering, and police disorder across English parishes.',
        context:
          'During the terrible harvests of 1594–97, the Privy Council issued its Book of Orders requiring JPs to regulate town corn markets.',
        discussion_prompt:
          'What happened if wealthy local JPs were themselves grain farmers who disliked capping corn prices?',
      },
      {
        letter: 'D',
        title: 'Christopher Saxton’s Atlas Map of Tudor Counties (1579)',
        type: 'image',
        image: '/images/aqa_elizabethan_england/l02_saxton_map_1579.jpg',
        image_alt:
          '1579 engraved map of England and Wales by Christopher Saxton displaying county boundaries and coastal towns',
        caption:
          'Christopher Saxton’s 1579 county map of England and Wales, commissioned under Thomas Seckford and Lord Burghley to aid Tudor administration (Public Domain).',
        provenance: 'First national county atlas of England and Wales, surveyed by Christopher Saxton (1579).',
        question_badge: 'State Mapping',
        question: 'How does Source D help explain how Burghley and Lords Lieutenant coordinated local government?',
        model_answer:
          'Source D shows that Burghley’s Privy Council used accurate county maps to track coastal harbours, militia musters under Lords Lieutenant, and shire administration across the realm.',
        context:
          'Burghley annotated Saxton’s county maps personally with notes on defensive coasts and local Catholic families.',
        discussion_prompt:
          'Why was reliable geography vital for both local government and national security after 1570?',
      },
      {
        letter: 'E',
        title: 'A Surrey Mustard-Maker Petitions Against a Salt Monopoly (1601)',
        type: 'text',
        quote:
          'For twenty years I cured bacon and salted herrings cheaply for poor cottagers, until one courtier’s salt patent raised the bushel fourfold and drove honest tradesmen to ruin.',
        provenance:
          'Adapted from contemporary artisan petitions presented to MPs ahead of the 1601 Monopolies Parliament.',
        question_badge: 'Working-People’s Voice',
        question: 'What does Source E reveal about how court patronage could hurt ordinary English families?',
        model_answer:
          'Source E illustrates that when Elizabeth rewarded courtiers with monopolies on essentials like salt, prices multiplied sharply and harmed small tradesmen and working households.',
        context:
          'Artisans, fishermen, and urban householders relied heavily on cheap salt to preserve meat and fish through winter.',
        discussion_prompt:
          'How does reading a tradesman’s grievance alongside Elizabeth’s Golden Speech deepen our view of late Tudor rule?',
      },
    ],
    vocab: [
      { term: 'Royal prerogative', definition: 'Powers belonging exclusively to the monarch—including marriage, succession, war, and Church rule—that Parliament could not debate uninvited.' },
      { term: 'Subsidies', definition: 'Extraordinary taxes voted by Parliament to help the Crown pay for expensive wars and emergencies.' },
      { term: 'Freedom of speech', definition: 'The parliamentary privilege allowing MPs to debate public bills openly, fiercely contested when touching royal prerogative.' },
      { term: 'Monopolies', definition: 'Exclusive royal licences granting a courtier sole control over selling a product, inflating prices in the 1590s.' },
      { term: 'Peter Wentworth', definition: 'Outspoken Puritan MP repeatedly imprisoned in the Tower of London for demanding free parliamentary debate on succession and religion.' },
      { term: 'Lord Lieutenant', definition: 'Leading nobleman appointed in each county to command trained-band militias and inspect coastal defences.' },
      { term: 'Justice of the Peace', definition: 'Unpaid local gentleman magistrate (JP) enforcing Crown laws, judging crimes, and organising poor relief in shires.' },
      { term: 'Quarter Sessions', definition: 'County courts held four times a year where JPs tried local offences, regulated prices, and enforced statutes.' },
    ],
    vocab_cloze_text:
      'Although Elizabeth summoned Parliament mainly to vote wartime [Subsidies], MPs like [Peter Wentworth] challenged her [Royal prerogative] over [Freedom of speech], while anger at court [Monopolies] peaked in 1601. Across the counties, every [Lord Lieutenant] led militias while unpaid gentlemen served as [Justice of the Peace] magistrates at [Quarter Sessions] courts.',
    quiz: [
      { stage: 1, q: 'Roughly how many advisers sat on Elizabeth I’s streamlined Privy Council?', options: ['Five to seven', 'Twelve to nineteen', 'Fifty to sixty', 'Over one hundred'], a: 'Twelve to nineteen', explanation: 'Elizabeth trimmed Mary I’s sprawling council to 12–19 sharp advisers meeting nearly daily.' },
      { stage: 1, q: 'Where did Elizabeth’s Privy Council usually meet almost daily to oversee government?', options: ['Whitehall Palace', 'Kenilworth Castle', 'York Minster', 'Plymouth Sound'], a: 'Whitehall Palace', explanation: 'Privy Councillors met almost daily at Whitehall to run diplomacy, security, and local orders.' },
      { stage: 1, q: 'What did Elizabeth mean by her "royal prerogative"?', options: ['Exclusive royal authority over marriage, religion, and war', 'The right of JPs to set county taxes', 'The Commons’ right to elect Privy Councillors', 'Free trade for London merchants'], a: 'Exclusive royal authority over marriage, religion, and war', explanation: 'Elizabeth banned MPs from debating core prerogative matters without her express permission.' },
      { stage: 1, q: 'How did Elizabeth respond when Privy Councillors pressed her to act before she wished?', options: ['She often stayed away or overruled their petitions', 'She dissolved the Privy Council forever', 'She let the Commons appoint replacements', 'She signed every bill at once'], a: 'She often stayed away or overruled their petitions', explanation: 'Elizabeth preserved final command by refusing to be cornered even by unanimous ministers.' },
      { stage: 2, q: 'How many times did Elizabeth I summon Parliament across her forty-four-year reign?', options: ['Every single year', 'Thirteen sessions', 'Twice only', 'Thirty-five sessions'], a: 'Thirteen sessions', explanation: 'Elizabeth summoned just thirteen parliamentary sessions, totalling around three years.' },
      { stage: 2, q: 'What were "subsidies" voted by Elizabeth’s Parliament?', options: ['Pensions for retired bishops', 'Extraordinary taxes to help fund wars', 'Rents paid by Kenilworth tenants', 'Fines on Spanish sailors'], a: 'Extraordinary taxes to help fund wars', explanation: 'Ordinary Crown income covered peacetime costs, so wars forced Elizabeth to ask MPs for subsidies.' },
      { stage: 2, q: 'Roughly how many gentry and town MPs sat in the Elizabethan House of Commons?', options: ['Forty', 'Four hundred', 'Four thousand', 'One hundred'], a: 'Four hundred', explanation: 'Around 400 MPs in the Commons sat alongside bishops and peers in the House of Lords.' },
      { stage: 2, q: 'Why did Privy Councillors like Cecil and Hatton attend parliamentary debates personally?', options: ['To steer royal tax and statute bills safely', 'To inspect militia armour', 'To audit Spanish shipwrecks', 'To collect customs duties in Plymouth'], a: 'To steer royal tax and statute bills safely', explanation: 'Leading ministers sat in Parliament to build cooperation and guide Crown business smoothly.' },
      { stage: 3, q: 'Which outspoken Puritan MP challenged Elizabeth I over parliamentary freedom of speech in 1576 and 1593?', options: ['Peter Wentworth', 'William Cecil', 'Robert Devereux', 'John Whitgift'], a: 'Peter Wentworth', explanation: 'Peter Wentworth insisted MPs must speak freely on Church reform and the succession.' },
      { stage: 3, q: 'Where did Elizabeth imprison Peter Wentworth after he raised the succession again in 1593?', options: ['Fotheringhay Castle', 'The Tower of London', 'Hardwick Hall', 'Norwich Guildhall'], a: 'The Tower of London', explanation: 'Elizabeth jailed Wentworth in the Tower of London in 1593, where he died four years later.' },
      { stage: 3, q: 'On which subjects did Elizabeth accept parliamentary freedom of speech?', options: ['Trade, roads, and poor relief', 'Her marriage and royal successor', 'Foreign war declarations', 'Her royal prerogative over bishops'], a: 'Trade, roads, and poor relief', explanation: 'MPs could debate domestic economic and social bills freely, provided they left prerogative alone.' },
      { stage: 3, q: 'Who briefly sent Peter Wentworth to the Tower in 1576 to avoid offending the Queen?', options: ['Fellow MPs in the Commons', 'Spanish ambassadors', 'The Pope in Rome', 'County Lords Lieutenant'], a: 'Fellow MPs in the Commons', explanation: 'Most MPs feared royal anger and distanced themselves from Wentworth’s bold challenge.' },
      { stage: 4, q: 'Why did Elizabeth grant courtiers royal monopolies during the 1590s?', options: ['Unable to afford cash rewards, she gave exclusive licences', 'Parliament banned Crown customs duties', 'London merchants requested higher prices', 'Spain demanded free English trade'], a: 'Unable to afford cash rewards, she gave exclusive licences', explanation: 'With Irish and Spanish wars draining funds, monopolies paid courtiers without cash cost to the Crown.' },
      { stage: 4, q: 'Which everyday household goods soared in price due to 1590s monopolies?', options: ['Salt, starch, iron, glass, and vinegar', 'Tea, coffee, and porcelain', 'Coal and steam engines', 'Silk stockings from China'], a: 'Salt, starch, iron, glass, and vinegar', explanation: 'Exclusive royal patents raised prices on daily essentials, infuriating MPs and shoppers.' },
      { stage: 4, q: 'How did Elizabeth settle the furious 1601 Parliament row over monopolies?', options: ['She cancelled the worst monopolies and gave her Golden Speech', 'She arrested all 400 MPs', 'She refused to summon Parliament ever again', 'She handed monopolies to the Earl of Essex'], a: 'She cancelled the worst monopolies and gave her Golden Speech', explanation: 'Cancelling hated patents and charming MPs preserved her tax grant and royal prestige.' },
      { stage: 4, q: 'In which month and year did the climax of the Commons monopolies protests occur?', options: ['November 1576', 'July 1588', 'November 1601', 'March 1568'], a: 'November 1601', explanation: 'After rumbling in 1597, anger boiled over in November 1601 before Elizabeth retreated.' },
      { stage: 5, q: 'What was the main duty of a county Lord Lieutenant in Elizabethan local government?', options: ['Commanding county trained-band militias and warning beacons', 'Fixing bread prices at Quarter Sessions', 'Collecting parliamentary subsidies in London', 'Teaching Cambridge Latin'], a: 'Commanding county trained-band militias and warning beacons', explanation: 'Lords Lieutenant led county military preparedness against invasion or rebellion.' },
      { stage: 5, q: 'Who carried out daily judicial and administrative duties in counties as Justices of the Peace (JPs)?', options: ['Salaried royal soldiers', 'Unpaid wealthy county gentlemen', 'Spanish diplomats', 'Parish apprentices'], a: 'Unpaid wealthy county gentlemen', explanation: 'County gentry served unpaid as JPs for local prestige and authority.' },
      { stage: 5, q: 'What were the county courts held four times a year by JPs called?', options: ['Star Chamber', 'Quarter Sessions', 'Privy Chambers', 'High Commission'], a: 'Quarter Sessions', explanation: 'At Quarter Sessions, JPs tried crimes, fined recusants, fixed wages, and supervised poor relief.' },
      { stage: 5, q: 'Why were unpaid JPs willing to carry out so many Privy Council orders?', options: ['Serving unpaid brought prestige and local power', 'Elizabeth paid each JP £1,000 a year', 'Refusal meant automatic execution', 'JPs received monopolies on salt'], a: 'Serving unpaid brought prestige and local power', explanation: 'Serving as a JP confirmed a gentleman’s standing at the top of local society.' },
    ],
    exam_practice: {
      q2: {
        question: 'Explain what was important about the Privy Council and Justices of the Peace (JPs) in governing Elizabethan England. [8 marks]',
        tier_l1:
          'The Privy Council met nearly every day to give Elizabeth advice, and JPs worked in the counties to stop crimes and check poor relief without getting paid.',
        tier_l2:
          'The Privy Council was important because twelve to nineteen senior ministers met almost daily at Whitehall to run foreign diplomacy, defence, and finances. Justices of the Peace were equally important in local government because unpaid county gentlemen judged crimes at Quarter Sessions, fixed wages, fined Catholic recusants, and ran poor relief.',
        tier_l4:
          '<p>The Privy Council was essential as the central steering wheel of Elizabethan government. By trimming Mary I’s sprawling body down to twelve to nineteen capable nobles and administrators meeting almost daily at Whitehall, Elizabeth ensured rapid coordination on foreign policy, national security, and parliamentary bills. Crucially, while Burghley, Walsingham, and Hatton debated sharply and managed Parliament’s subsidies, Elizabeth kept her royal prerogative intact by consulting or overruling councillors as she judged fit.</p><p>However, Privy Council orders would have remained parchment letters without local Justices of the Peace (JPs). Because England had no paid national police force or standing civil service, unpaid county gentlemen executed Crown policy across every parish. Meeting four times yearly at Quarter Sessions courts, JPs judged thefts, regulated grain and wage rates during 1590s famines, policed religious recusancy, and supervised parish poor relief, while noble Lords Lieutenant readied local militias. Rewarding county gentlemen with unpaid authority bound provincial elites loyally to London, creating remarkably stable two-tier government.</p>',
      },
      q3: {
        question: 'Write an account of the ways in which relations between Elizabeth I and Parliament became strained over freedom of speech and monopolies. [8 marks]',
        tier_l1:
          'Relations got strained because Peter Wentworth wanted freedom of speech in Parliament, so Elizabeth put him in the Tower. Later in 1601 MPs got cross about monopolies on salt, so she cancelled them.',
        tier_l2:
          'First, relations became strained over freedom of speech when Puritan MPs like Peter Wentworth tried to debate Elizabeth’s marriage, succession, and Church reform in 1576 and 1593. Elizabeth insisted these belonged to her royal prerogative and imprisoned Wentworth in the Tower. Later, in 1597 and November 1601, MPs protested furiously against royal monopolies raising prices on salt and starch, forcing Elizabeth to cancel hated patents and deliver her Golden Speech.',
        tier_l4:
          '<p>Relations between Elizabeth I and Parliament shifted from broad mid-reign cooperation toward sharper tension whenever parliamentary independence collided with royal prerogative and war finance. In the 1560s and 1570s, Puritan MPs pressed repeatedly for deeper Church reform and a named royal successor. Elizabeth permitted free debate on local trade or poor relief, yet treated religion, marriage, and succession as strictly royal affairs. When MP Peter Wentworth challenged these boundaries in 1576—and again in 1593 with a succession petition—fearful MPs and royal anger combined to send him to the Tower of London, where he died.</p><p>By the late 1590s, tension shifted from religious conscience to economic grievance, driven directly by war costs in Ireland and Spain. Unable to fund court patronage in cash, Elizabeth awarded monopolies giving courtiers sole control over everyday essentials like salt, iron, and starch, inflating household prices during harvest hardship. Complaints in 1597 escalated into uproar in November 1601, when MPs threatened to delay war subsidies unless monopolies ended. Realising confrontation could cost vital taxes, Elizabeth deftly retreated—revoking abusive patents and winning back MPs’ devotion through her 1601 Golden Speech.</p>',
      },
    },
    four_corners: {
      prompt: 'Which aspect of Elizabethan governance showed the GREATEST strength?',
      corners: [
        { label: 'Privy Council Skill', summary: 'Small 12–19 member cabinet coordinating daily policy and Parliament.' },
        { label: 'Parliamentary Balance', summary: 'Managing 13 sessions cleanly and retreating gracefully in 1601.' },
        { label: 'Unpaid Local JPs', summary: 'Binding county gentlemen to enforce Crown laws and poor relief.' },
        { label: 'Lords Lieutenant', summary: 'Readying county trained-band militias and beacons during invasion scares.' },
      ],
    },
  },

  // ==========================================================================
  // LESSON 3 (KT 1.3): Marriage, Succession Crisis & Female Monarchy
  // ==========================================================================
  {
    id: 'lesson_1_3',
    num: '03',
    ktNum: 1,
    prefix: 'KT 1.3',
    thematic_strand: 'Gender, Monarchy & Propaganda',
    title: 'KT 1.3: Difficulties of a Female Ruler: Marriage, Suitors & Propaganda',
    enquiry: 'Why did remaining unmarried pose grave dangers to Elizabeth I—and how did she turn it into strength?',
    datesBadge: 'c1558–1592',
    topicLabel: 'Part 1 (KT1): Elizabeth’s Court and Parliament, c1568–1603',
    specification_anchor:
      '1.3 The difficulties of a female ruler: relations with Parliament, the problem of marriage and the succession (suitors including Philip II, Robert Dudley, and Duke of Anjou); the Virgin Queen image and royal propaganda.',
    learning_objective:
      'Evaluate the difficulties of a female ruler, assess why Elizabeth rejected marriage suitors (Philip II, Robert Dudley, Duke of Anjou), and explain how royal propaganda projected the Virgin Queen.',
    banner_image: '/images/aqa_elizabethan_england/elizabeth_coronation_portrait.jpg',
    banner_caption:
      'The Coronation Portrait of young Queen Elizabeth I (c. 1559), capturing royal splendour just as Parliament pressed her to marry and secure an heir (Public Domain).',
    bridges: ['Female Rule', '1562 Smallpox', 'Royal Suitors', 'Anjou Split', 'Virgin Queen'],
    stages: [
      {
        stage: 1,
        date: '1558–1566',
        title: 'The Difficulties of a Female Ruler & Succession Fear',
        tag: '⚖️ FEMALE MONARCHY',
        actor: 'Elizabeth I, John Knox & Privy Council',
        trigger: 'When smallpox nearly killed Elizabeth in 1562, fear of civil war over the succession gripped England.',
        desc: 'difficulties of a female ruler • succession crisis • 1562 smallpox • patriarchy',
        connective:
          'Convinced nobles and MPs that an unmarried queen risked Catholic takeover or bloody civil war upon her death.',
        question: 'Why did Tudor society view an unmarried female ruler as a dangerous risk?',
        level_4:
          'Patriarchal Tudor society doubted a woman could command armies or govern men alone, and Elizabeth’s near-fatal 1562 smallpox scare heightened terror of a Catholic takeover by Mary, Queen of Scots unless she married and produced an heir.',
        image: '/images/aqa_elizabethan_england/elizabeth_pelican_portrait.jpg',
        image_alt:
          'The Pelican Portrait of Queen Elizabeth I wearing a red velvet gown and pelican breast jewel',
        caption:
          'The Pelican Portrait (c. 1575), portraying Elizabeth as a selfless sovereign mother sacrificing herself for her Protestant subjects (Public Domain).',
        vss_photo: true,
        vss_stat: '1562 Smallpox Scare • No Named Heir',
        vss_html:
          'Patriarchal critics doubted <strong>a female ruler</strong>, while the 1562 smallpox crisis fuelled terror of a <strong>succession crisis</strong> if Elizabeth stayed single.',
        paragraphs: [
          '<span class="para-ref">[1.1]</span> In sixteenth-century Europe, ruling as an unmarried queen broke every conventional rule. Preachers like John Knox claimed female rule defied nature, while courtiers doubted a woman could command soldiers or outwit foreign kings. Above all, Tudor law expected a wife to obey her husband—meaning marriage threatened to hand English sovereignty either to a foreign prince or to a scheming English faction.',
          '<span class="para-ref">[1.2]</span> Yet staying single terrified Parliament and the Privy Council over the <strong>succession crisis</strong>. When smallpox nearly killed twenty-nine-year-old Elizabeth in October 1562, England lacked any Protestant heir. If she died suddenly, her Catholic cousin Mary, Queen of Scots might claim the throne and ignite religious civil war. Even so, Elizabeth refused to name a successor, fearing plots would gather around a rising star.',
        ],
      },
      {
        stage: 2,
        date: '1559–1575',
        title: 'Early Suitors: Philip II of Spain & Robert Dudley',
        tag: '💍 PHILIP II & ROBERT DUDLEY',
        actor: 'King Philip II of Spain & Robert Dudley (Earl of Leicester)',
        trigger: 'Marrying Catholic Philip II risked foreign rule, while marrying Dudley risked noble rebellion.',
        desc: 'suitors • Philip II • Robert Dudley • political trap',
        connective:
          'Showed that every available husband threatened either England’s Protestant independence or court unity.',
        question: 'Why did Elizabeth reject early marriage offers from Philip II and Robert Dudley?',
        level_4:
          'Elizabeth politely stalled Catholic King Philip II to keep Spain friendly without surrendering England to Habsburg control, while rejecting English favourite Robert Dudley because noble rivals hated his ambition and his wife’s suspicious 1560 death.',
        image: '/images/aqa_elizabethan_england/ki_philip_ii.jpg',
        image_alt:
          'Prado Museum portrait of King Philip II of Spain dressed in black velvet court attire wearing the Order of the Golden Fleece',
        caption:
          'King Philip II of Spain by Sofonisba Anguissola, widower of Mary I who unsuccessfully proposed marriage to Elizabeth I in 1559 (Public Domain).',
        vss_stat: '1559 Philip Offer • 1560 Amy Robsart',
        vss_html:
          'Marrying Catholic <strong>Philip II</strong> risked English independence, while marrying favourite <strong>Robert Dudley</strong> risked splitting the English nobility.',
        svgConfig: {
          type: 'balance',
          kicker: 'EARLY SUITOR DILEMMAS (1559–75)',
          leftTitle: 'KING PHILIP II',
          leftPoints: [
            'Powerful Catholic ally',
            'Hated after Mary I’s fires',
            'Risked Spanish control',
          ],
          rightTitle: 'ROBERT DUDLEY',
          rightPoints: [
            'Beloved English courtier',
            'Amy Robsart death scandal',
            'Rivals threatened revolt',
          ],
        },
        paragraphs: [
          '<span class="para-ref">[2.1]</span> Within months of taking the throne, Elizabeth faced powerful <strong>suitors</strong>. Her late sister’s husband, King <strong>Philip II</strong> of Spain, offered marriage in 1559 to keep England Catholic and allied against France. Yet English subjects loathed Spain after the loss of Calais and Mary I’s burnings. Elizabeth stalled Philip politely—buying Spanish friendship long enough to pass her Protestant Religious Settlement before gently declining.',
          '<span class="para-ref">[2.2]</span> Her heart leaned instead toward handsome English courtier <strong>Robert Dudley</strong>, later Earl of Leicester. Yet marrying an English subject carried explosive risks. When Dudley’s wife Amy Robsart was found dead at the foot of a staircase in 1560, dark rumours swept Europe. William Cecil warned that elevating Dudley would spark aristocratic rebellion, forcing Elizabeth to keep him strictly as favourite rather than husband.',
        ],
      },
      {
        stage: 3,
        date: '1578–1581',
        title: 'The French Courtship: Francis, Duke of Anjou',
        tag: '🇫🇷 THE ANJOU MATCH',
        actor: 'Francis, Duke of Anjou & John Stubbs',
        trigger: 'Courtship with Catholic Duke of Anjou protected England from Spain yet outraged English Protestants.',
        desc: 'Duke of Anjou • French alliance • John Stubbs • religious outcry',
        connective:
          'Used marriage diplomacy one final time to deter Spain before Elizabeth embraced permanent single rule.',
        question: 'Why did Elizabeth’s courtship with the French Duke of Anjou divide England?',
        level_4:
          'In 1578–81, middle-aged Elizabeth courted Catholic Francis, Duke of Anjou to secure French backing against Spain, yet Protestant critics like John Stubbs and half her Privy Council protested furiously until she broke off the match.',
        image: '/images/aqa_elizabethan_england/l03_duke_of_anjou_valois.jpg',
        image_alt:
          'Full-length French Renaissance portrait of Francis, Duke of Anjou in silver doublet and ermine cape',
        caption:
          'Portrait of Francis, Duke of Anjou ("her Frog"), younger brother of the French king and Elizabeth’s last serious marriage suitor in 1578–81 (Public Domain).',
        vss_stat: '1578–81 • Last Serious Suitor',
        vss_html:
          'Courting Catholic <strong>Duke of Anjou</strong> won brief French protection against Spain, yet horrified English Protestants and ended Elizabeth’s <strong>marriage</strong> plans.',
        svgConfig: {
          type: 'flow',
          kicker: 'THE ANJOU COURTSHIP (1578–81)',
          steps: [
            { label: 'Spanish Threat', sub1: 'Philip II grows strong', sub2: 'England needs allies' },
            { label: 'Anjou Talks', sub1: 'French Catholic prince', sub2: 'Visits London (1579)' },
            { label: 'Public Outcry', sub1: 'Protestants protest', sub2: 'Match abandoned 1581' },
          ],
        },
        paragraphs: [
          '<span class="para-ref">[3.1]</span> By the late 1570s, growing Spanish power in the Netherlands pushed forty-five-year-old Elizabeth into one last dazzling courtship with <strong>Francis, Duke of Anjou</strong>, younger brother of the French king. Though Anjou was twenty-two years younger and Catholic, Elizabeth nicknamed him her "Frog", kissed him publicly at Greenwich, and dangled marriage to pull France into resisting Philip II.',
          '<span class="para-ref">[3.2]</span> Inside England, however, the Anjou match triggered uproar. Memories of France’s 1572 St Bartholomew’s Day Massacre of Protestants ran raw. Puritan lawyer John Stubbs printed a fierce warning tract against a French Catholic husband—costing Stubbs his right hand on the scaffold. Faced with weeping ladies-in-waiting and a split Privy Council, Elizabeth paid Anjou off in 1581, closing the door on marriage forever.',
        ],
      },
      {
        stage: 4,
        date: '1575–1603',
        title: 'The Virgin Queen & Royal Propaganda',
        tag: '🎨 ROYAL PROPAGANDA',
        actor: 'Elizabeth I, Nicholas Hilliard & Marcus Gheeraerts',
        trigger: 'Elizabeth turned her unmarried state into the semi-divine "Virgin Queen" married to England.',
        desc: 'Virgin Queen • royal propaganda • portraits • censorship',
        connective:
          'Transformed potential female weakness into mystical royal majesty celebrated in paintings, coins, and Accession Day.',
        question: 'How did Elizabeth I use royal propaganda to project female authority?',
        level_4:
          'Once marriage passed, Elizabeth’s court crafted the "Virgin Queen" image—controlled through official portrait patterns, coded symbols like the Ermine and Sieve portraits, Accession Day tilts, and strict book censorship.',
        image: '/images/aqa_elizabethan_england/elizabeth_sieve_portrait.jpg',
        image_alt:
          'The Sieve Portrait of Queen Elizabeth I holding a sieve of purity beside a globe and imperial column',
        caption:
          'The Sieve Portrait of Elizabeth I (1583), using a classical Roman vestal sieve and global sphere as visual propaganda for pure, imperial rule (Public Domain).',
        vss_stat: '17 Nov Accession Day • Portrait Control',
        vss_html:
          'Court artists crafted the <strong>Virgin Queen</strong> myth through controlled portraits, coins, and annual Accession Day jousts as visual <strong>royal propaganda</strong>.',
        paragraphs: [
          '<span class="para-ref">[4.1]</span> Having rejected every husband, Elizabeth brilliantly turned singleness into sacred duty. She declared herself already married—to the Kingdom of England—and presented herself as the radiant <strong>Virgin Queen</strong>, "Gloriana", and protector of true Protestant faith. Every 17 November, churches rang bells and nobles staged dazzling Accession Day tournaments celebrating the anniversary of her crown.',
          '<span class="para-ref">[4.2]</span> Visual <strong>royal propaganda</strong> reinforced that spell across every town. Privy Council inspectors destroyed unflattering likenesses and issued approved court patterns by Nicholas Hilliard and Marcus Gheeraerts. Paintings packed heavy symbolism: the Sieve of chastity, the royal Ermine of purity, and—after 1588—her hand resting possessively atop the globe while Spanish ships wrecked behind her.',
        ],
      },
      {
        stage: 5,
        date: '1558–1592',
        title: 'Turning Marriage Diplomacy into Foreign Leverage',
        tag: '♟️ DIPLOMATIC LEVERAGE',
        actor: 'Elizabeth I & European Ambassadors',
        trigger: 'Twenty years of endless marriage talks kept France and Spain off balance without losing independence.',
        desc: 'marriage diplomacy • foreign alliances • female authority • independence',
        connective:
          'Demonstrated how Elizabeth converted European gender expectations into a flexible shield protecting England’s sovereignty.',
        question: 'Did Elizabeth’s refusal to marry ultimately strengthen or weaken her reign?',
        level_4:
          'Remaining unmarried kept England’s throne dangerously exposed to an unclear succession until 1603, yet twenty years of flexible marriage diplomacy prevented Catholic powers uniting against England while safeguarding royal authority.',
        image: '/images/aqa_elizabethan_england/elizabeth_ermine_portrait.jpg',
        image_alt:
          'The Ermine Portrait of Queen Elizabeth I wearing black and gold Tudor dress with a white ermine symbolising purity beside a sword of state',
        caption:
          'The Ermine Portrait (1585), pairing the royal sword of justice with an ermine emblem to proclaim spotless yet firm female authority (Public Domain).',
        vss_stat: '23 Years of Suitors • Sovereign Crown',
        vss_html:
          'Dangling <strong>marriage</strong> offers kept rivals divided for two decades, preserving English independence even though the unresolved <strong>succession</strong> worried councillors.',
        svgConfig: {
          type: 'gauge',
          percent: 78,
          statText: '23 YRS',
          gaugeLabel: 'DIPLOMACY',
          ringColor: '#b45309',
          fromTitle: 'KEPT RIVALS GUESSING',
          fromSub: 'Spain & France stalled by talks',
          toTitle: 'PRICE PAID',
          toSub: 'Unresolved heir until 1603',
        },
        paragraphs: [
          '<span class="para-ref">[5.1]</span> Looking across twenty-three years of courtship from 1559 to 1581, Elizabeth’s refusal to marry proved a shrewd defensive shield. She kept Philip II, Archduke Charles of Austria, and the French Anjou match alive whenever danger threatened. This stopped France and Spain forming a united Catholic crusade against England without sacrificing castles or coin.',
          '<span class="para-ref">[5.2]</span> Yet her choice carried a real long-term price. Never naming an heir kept Mary, Queen of Scots’s Catholic supporters plotting until 1587, and left courtiers whispering about Scottish King James VI through the tense 1590s. Even so, Elizabeth died peacefully in 1603 after forty-four years on the throne, proving a female ruler could command Europe’s respect alone.',
        ],
      },
    ],
    sources: [
      {
        letter: 'A',
        title: 'Elizabeth I Answers Parliament’s Marriage Petition (1559)',
        type: 'text',
        quote:
          'I am already bound unto an husband, which is the kingdom of England. And reproach me so no more that I have no children: for every one of you, and as many as are English, are my children.',
        provenance:
          'Adapted from William Camden’s record of Queen Elizabeth I’s reply to the House of Commons marriage delegation, February 1559.',
        question_badge: 'Royal Self-Presentation',
        question: 'How does Source A show Elizabeth turning expectations of marriage and motherhood to her political advantage?',
        model_answer:
          'Source A shows Elizabeth disarming male MPs by presenting herself as already married to England and mother to every subject, turning criticism of her single state into patriotic devotion.',
        context:
          'Camden compiled his Annals using Burghley’s state papers, though writing early in James I’s reign.',
        discussion_prompt:
          'Why was presenting herself as "married to the kingdom" cleverer than simply telling MPs to mind their own business?',
      },
      {
        letter: 'B',
        title: 'The Ditchley Portrait of Queen Elizabeth I (c. 1592)',
        type: 'image',
        image: '/images/aqa_elizabethan_england/l03_ditchley_portrait_elizabeth.jpg',
        image_alt:
          'Full-length Ditchley Portrait by Marcus Gheeraerts showing Elizabeth I in white jewelled gown standing atop a map of England between bright sky and storm clouds',
        caption:
          'Marcus Gheeraerts the Younger, The Ditchley Portrait (c. 1592), commissioned by Sir Henry Lee to welcome Elizabeth back into royal favour (Public Domain).',
        provenance: 'Oil painting by Marcus Gheeraerts the Younger, c. 1592 (National Portrait Gallery).',
        question_badge: 'Visual Propaganda',
        question: 'What political messages about female authority are packed into Source B?',
        model_answer:
          'Source B depicts Elizabeth towering majestically over a detailed map of England while storm clouds part behind her, portraying her divine power as bringing peace and sunlight to the entire nation.',
        context:
          'Sir Henry Lee hung this huge portrait in Oxfordshire during Elizabeth’s 1592 progress to regain royal favour.',
        discussion_prompt:
          'How does the Ditchley Portrait hide Elizabeth’s actual age of nearly sixty in 1592—and why did court art always show her ageless?',
      },
      {
        letter: 'C',
        title: 'John Stubbs Condemns the French Anjou Marriage (1579)',
        type: 'text',
        quote:
          'This French Catholic prince comes from a bloody house stained with the murder of true Christians in Paris. If our Queen wed him, foreign counsellors will creep into England and overturn our gospel.',
        provenance:
          'Adapted from John Stubbs’s printed pamphlet The Discovery of a Gaping Gulf, August 1579.',
        question_badge: 'Protestant Opposition',
        question: 'Why did many English Protestants fiercely oppose the Duke of Anjou match according to Source C?',
        model_answer:
          'Source C explains that English Protestants distrusted Anjou because of French Catholic persecution like the 1572 Paris massacre and feared a foreign prince would undermine England’s Protestant Church.',
        context:
          'Furious at Stubbs’s public attack on her marriage plans, Elizabeth had his right hand severed by a butcher’s cleaver in Westminster.',
        discussion_prompt:
          'Why did Elizabeth punish Stubbs so savagely even though she herself broke off the Anjou match two years later?',
      },
      {
        letter: 'D',
        title: 'Spanish Ambassador De Silva Reports Elizabeth’s Courtship Tactics (1565)',
        type: 'text',
        quote:
          'The Queen plays with all these marriage ambassadors like chess pieces. She smiles at Vienna one month and Paris the next, yet I tell Your Majesty Philip II that she intends never to share her crown with any living man.',
        provenance:
          'Adapted from diplomatic dispatches by Diego Guzmán de Silva, Spanish Ambassador in London, 1565.',
        question_badge: 'Diplomatic Assessment',
        question: 'What does Source D reveal about how foreign diplomats judged Elizabeth’s marriage talks?',
        model_answer:
          'Source D reveals that sharp ambassadors realised Elizabeth used competing suitors from Austria, France, and Spain like diplomatic chess pieces to keep rival powers divided while protecting her personal crown.',
        context:
          'Foreign ambassadors spent years reporting Elizabeth’s health, temper, and marriage hints back to Catholic capitals.',
        discussion_prompt:
          'If ambassadors suspected Elizabeth would never marry, why did European kings still keep sending marriage proposals?',
      },
      {
        letter: 'E',
        title: 'Privy Council Order Controlling Royal Portraits (1596)',
        type: 'text',
        quote:
          'Whereas unskilful painters have presumed to sell deformed likenesses of Her Majesty’s royal person, every unapproved portrait shall be seized and defaced so only approved patterns remain on public view.',
        provenance:
          'Adapted from a Privy Council decree issued in 1596 ordering the destruction of unauthorised paintings of Queen Elizabeth I.',
        question_badge: 'Image Censorship',
        question: 'What does Source E prove about how the Elizabethan government managed royal propaganda?',
        model_answer:
          'Source E proves the Privy Council actively censored unapproved portraits so subjects saw only ageless, majestic likenesses of the ageing Virgin Queen.',
        context:
          'By 1596, sixty-three-year-old Elizabeth adopted Nicholas Hilliard’s youthful "Mask of Youth" pattern across all new portraits.',
        discussion_prompt:
          'Why did strict control over portraits become even more important in the 1590s than in the 1560s?',
      },
    ],
    vocab: [
      { term: 'Female ruler', definition: 'A reigning queen in a patriarchal age that doubted women’s capacity to command soldiers or govern men alone.' },
      { term: 'Succession crisis', definition: 'Deep national anxiety over who would inherit the crown if Elizabeth died unmarried without an heir.' },
      { term: 'Suitors', definition: 'Royal or noble candidates proposing marriage to Elizabeth I, notably Philip II, Robert Dudley, and the Duke of Anjou.' },
      { term: 'Duke of Anjou', definition: 'French Catholic prince courted by Elizabeth between 1578 and 1581 to win French protection against Spain.' },
      { term: 'Virgin Queen', definition: 'Elizabeth’s carefully crafted royal image presenting her as pure, ageless, and devoted solely to England.' },
      { term: 'Royal propaganda', definition: 'Portraits, coins, pageants, and Accession Day festivals designed to inspire awe, unity, and obedience.' },
      { term: 'Accession Day', definition: '17 November, celebrated every year across England with church bells, bonfires, and noble jousts.' },
      { term: 'John Stubbs', definition: 'Puritan lawyer whose 1579 pamphlet opposing the Anjou marriage led Elizabeth to order his right hand cut off.' },
    ],
    vocab_cloze_text:
      'In a patriarchal era suspicious of a [Female ruler], Elizabeth’s near-fatal 1562 smallpox triggered fear of a [Succession crisis]. Rejecting early [Suitors] including Philip II and Robert Dudley, she later tested a French match with the [Duke of Anjou], provoking protests from [John Stubbs]. Abandoning marriage in 1581, she promoted the [Virgin Queen] myth through [Royal propaganda] and joyful [Accession Day] celebrations.',
    quiz: [
      { stage: 1, q: 'Which illness nearly killed twenty-nine-year-old Queen Elizabeth I in October 1562?', options: ['Smallpox', 'Bubonic plague', 'Cholera', 'Typhus'], a: 'Smallpox', explanation: 'Elizabeth’s 1562 smallpox attack panicked her Council because no Protestant heir existed.' },
      { stage: 1, q: 'Why did Tudor law create a special trap for a reigning queen who married?', options: ['A wife was expected to obey her husband, threatening sovereignty', 'Married queens lost all Crown lands', 'Parliament automatically dissolved upon royal weddings', 'Bishops forbade queens from wearing crowns'], a: 'A wife was expected to obey her husband, threatening sovereignty', explanation: 'Marrying a foreign prince or English noble risked handing royal authority to her husband.' },
      { stage: 1, q: 'Who was Elizabeth’s Catholic cousin whom councillors feared might seize the crown if Elizabeth died suddenly?', options: ['Mary, Queen of Scots', 'Lady Margaret Hoby', 'Bess of Hardwick', 'Queen Mary I'], a: 'Mary, Queen of Scots', explanation: 'Mary, Queen of Scots had a strong hereditary claim backed by European Catholics.' },
      { stage: 1, q: 'Why did Elizabeth refuse to name an official successor even when she stayed single?', options: ['She feared plots would gather around a rising star', 'She planned to turn England into a republic', 'Parliament forbade naming heirs', 'Spain promised to choose for her'], a: 'She feared plots would gather around a rising star', explanation: 'Remembering plots around herself under Mary I, Elizabeth guarded power by keeping the heir unnamed.' },
      { stage: 2, q: 'Why did King Philip II of Spain propose marriage to Elizabeth I in 1559?', options: ['To keep England Catholic and allied against France', 'To restore Calais to English soldiers', 'To convert Spain to Protestantism', 'To reward Sir Francis Drake'], a: 'To keep England Catholic and allied against France', explanation: 'Philip II had been married to Mary I and wanted to keep England in the Habsburg alliance.' },
      { stage: 2, q: 'Why did English subjects strongly oppose any marriage to King Philip II?', options: ['They blamed Spain for Mary I’s burnings and the loss of Calais', 'Philip II had no royal army', 'He spoke only Latin', 'He wanted to abolish Parliament'], a: 'They blamed Spain for Mary I’s burnings and the loss of Calais', explanation: 'Anti-Spanish anger ran high after Mary I’s unpopular Spanish marriage.' },
      { stage: 2, q: 'What scandal in 1560 helped block Elizabeth from marrying her favourite Robert Dudley?', options: ['His wife Amy Robsart was found dead at the foot of a staircase', 'Dudley invaded Scotland without orders', 'He converted openly to Catholicism', 'He stole taxes from Whitehall'], a: 'His wife Amy Robsart was found dead at the foot of a staircase', explanation: 'Rumours surrounding Amy Robsart’s death made marrying Dudley politically explosive.' },
      { stage: 2, q: 'Who warned Elizabeth I that marrying Robert Dudley would trigger noble opposition?', options: ['William Cecil', 'Duke of Anjou', 'Peter Wentworth', 'Sir John Hawkins'], a: 'William Cecil', explanation: 'Cecil feared envious aristocrats would rebel if Elizabeth elevated Dudley to king consort.' },
      { stage: 3, q: 'Between which years did Elizabeth I conduct her final serious marriage talks with Francis, Duke of Anjou?', options: ['1559–1562', '1568–1570', '1578–1581', '1595–1601'], a: '1578–1581', explanation: 'Elizabeth dangled the Anjou match from 1578 to 1581 to win French help against Spain.' },
      { stage: 3, q: 'Why did Elizabeth’s 1578–81 courtship with the Duke of Anjou alarm English Protestants?', options: ['Anjou was a French Catholic linked to the house behind the 1572 massacre', 'Anjou demanded to close the Globe Theatre', 'He refused to visit Greenwich', 'He wanted England to conquer Ireland'], a: 'Anjou was a French Catholic linked to the house behind the 1572 massacre', explanation: 'Memories of the 1572 St Bartholomew’s Day Massacre made a French Catholic prince deeply unpopular.' },
      { stage: 3, q: 'Which Puritan lawyer lost his right hand for printing a pamphlet against the Anjou marriage?', options: ['John Stubbs', 'Peter Wentworth', 'Edmund Campion', 'Christopher Hatton'], a: 'John Stubbs', explanation: 'Stubbs published The Discovery of a Gaping Gulf in 1579 and suffered public mutilation.' },
      { stage: 3, q: 'Why did Elizabeth dangle marriage talks with France’s Duke of Anjou from 1578 to 1581?', options: ['To pull France into resisting Philip II', 'She planned to banish him to Ireland', 'She mocked him in Parliament', 'She copied a Spanish proverb'], a: 'To pull France into resisting Philip II', explanation: 'Courting Anjou charmed French envoys to counter Spain before she ended talks in 1581.' },
      { stage: 4, q: 'On which annual date did Elizabethans celebrate Accession Day with bells and noble jousts?', options: ['5 November', '17 November', '25 December', '8 August'], a: '17 November', explanation: '17 November marked the anniversary of Elizabeth’s 1558 accession to the throne.' },
      { stage: 4, q: 'Which famous court painters produced approved royal patterns for Elizabeth’s "Virgin Queen" portraits?', options: ['Nicholas Hilliard and Marcus Gheeraerts', 'Hans Holbein and Rubens', 'John White and Thomas Harman', 'Robert Smythson and Richard Burbage'], a: 'Nicholas Hilliard and Marcus Gheeraerts', explanation: 'Hilliard and Gheeraerts painted iconic symbolic likenesses approved by the Privy Council.' },
      { stage: 4, q: 'What did the Privy Council do to unflattering likenesses of Elizabeth I?', options: ['Destroyed unflattering likenesses and issued approved court patterns', 'Hung them inside Parliament', 'Sent them as gifts to Philip II', 'Printed them in textbooks'], a: 'Destroyed unflattering likenesses and issued approved court patterns', explanation: 'Strict censorship protected the ageless "Gloriana" image across towns and noble houses.' },
      { stage: 4, q: 'What did the classical sieve and ermine in Elizabeth’s portraits symbolise?', options: ['Chastity and royal purity', 'Agricultural famine relief', 'Naval gunpowder quality', 'Poor Law charity tests'], a: 'Chastity and royal purity', explanation: 'Roman legend linked the sieve to purity, celebrating Elizabeth as the Virgin Queen.' },
      { stage: 5, q: 'How did twenty-three years of courtship diplomacy protect England before 1581?', options: ['Stopped France and Spain forming a united Catholic crusade', 'It ended all piracy in the Atlantic', 'It forced the Pope to crown Elizabeth', 'It united Scotland and Spain'], a: 'Stopped France and Spain forming a united Catholic crusade', explanation: 'Dangling marriage prospects prevented a joint Catholic crusade against England.' },
      { stage: 5, q: 'Which foreign ruler did courtiers increasingly whisper about as Elizabeth’s likely successor in the 1590s?', options: ['King James VI of Scotland', 'Duke of Medina Sidonia', 'Duke of Anjou', 'Archduke Charles'], a: 'King James VI of Scotland', explanation: 'Protestant James VI of Scotland, Mary Stuart’s son, peacefully succeeded Elizabeth in 1603.' },
      { stage: 5, q: 'Why did Elizabeth’s refusal to name an heir remain a lasting risk throughout her reign?', options: ['It kept Catholic hopes alive for Mary, Queen of Scots until 1587', 'It forced MPs to abolish subsidies', 'It drove William Cecil into exile', 'It banned royal progresses'], a: 'It kept Catholic hopes alive for Mary, Queen of Scots until 1587', explanation: 'Without an agreed Protestant heir, Catholic conspirators repeatedly targeted Elizabeth.' },
      { stage: 5, q: 'How long did Queen Elizabeth I rule England before dying peacefully in 1603?', options: ['Twenty-two years', 'Thirty years', 'Forty-four years', 'Fifty-five years'], a: 'Forty-four years', explanation: 'Reigning from 1558 to 1603, Elizabeth proved a female monarch could rule with lasting strength.' },
    ],
    exam_practice: {
      q1: {
        question: 'How convincing is Interpretation A about Elizabeth I’s handling of marriage and royal authority? Explain your answer based on your contextual knowledge and what it says in Interpretation A. [8 marks]',
        interpretation: {
          label: 'Interpretation A',
          author: 'Adapted from a twentieth-century constitutional essay (1974)',
          text: 'Elizabeth’s refusal to marry was a selfish gamble driven purely by childhood trauma. By rejecting sensible proposals from Philip II and the Duke of Anjou, she left England dangerously exposed without an heir, forcing MPs and Privy Councillors into constant panic while wasting court money on empty portrait flattery.',
        },
        tier_l1:
          'Interpretation A says Elizabeth refused to marry because of her childhood and put England in danger. This is partly true because she nearly died of smallpox in 1562, but her Virgin Queen portraits were actually popular.',
        tier_l2:
          'Interpretation A is partly convincing because Elizabeth’s refusal to marry or name an heir genuinely terrified Parliament and Councillors after her 1562 smallpox crisis, leaving Catholic Mary, Queen of Scots as a threat. However, it is unconvincing in calling her policy merely selfish: marrying Philip II risked Spanish domination, marrying Robert Dudley risked noble revolt, and her marriage diplomacy plus Virgin Queen propaganda protected England’s independence for decades.',
        tier_l4:
          '<p>Interpretation A is convincing in highlighting the acute anxiety caused by an unresolved succession. When twenty-nine-year-old Elizabeth nearly died of smallpox in October 1562, England possessed no agreed Protestant heir, giving Parliament and the Privy Council genuine reason to fear religious civil war or a takeover by Catholic Mary, Queen of Scots. Even as late as 1593, MP Peter Wentworth risked the Tower to press her on the succession, showing anxiety persisted throughout her reign.</p><p>However, Interpretation A is deeply unconvincing in dismissing Elizabeth’s refusal to marry as a "selfish gamble" or her propaganda as "empty flattery." Tudor patriarchy meant any husband threatened to subordinate the Queen’s sovereignty. King Philip II’s 1559 offer was rejected by English subjects who hated Spanish influence, Robert Dudley’s candidacy after Amy Robsart’s 1560 death threatened noble rebellion, and the 1578–81 match with the Catholic Duke of Anjou provoked fierce Protestant outrage exemplified by John Stubbs’s tract. Far from reckless, dangling those negotiations for twenty-three years brilliantly kept France and Spain divided.</p><p>Equally, royal portraits by Nicholas Hilliard and Marcus Gheeraerts alongside 17 November Accession Day festivals were deliberate statecraft, not vanity. By crafting the "Virgin Queen" married to England, Elizabeth transformed a potential female weakness into sacred unity. Thus, while succession risk was real, Interpretation A misses the shrewd political logic behind her single rule.</p>',
      },
      q3: {
        question: 'Write an account of the ways in which Queen Elizabeth I dealt with the problem of marriage and the succession during her reign. [8 marks]',
        tier_l1:
          'Elizabeth had lots of suitors like Philip II, Robert Dudley, and the Duke of Anjou, but she said no to all of them. When she caught smallpox in 1562 everyone panicked, so she made portraits calling herself the Virgin Queen.',
        tier_l2:
          'Elizabeth dealt with marriage first by using early suitors like Philip II and Robert Dudley diplomatically before rejecting them to protect English independence and court peace. When Parliament pressed her after the 1562 smallpox crisis, she banned MPs from debating her marriage. Later she courted the Duke of Anjou (1578–81) to deter Spain, before embracing the Virgin Queen image through propaganda portraits.',
        tier_l4:
          '<p>Elizabeth I tackled the interlocking problems of marriage and succession through cautious delay, diplomatic courtship, and tight control over Parliament and her royal image. Immediately after 1558, she faced intense pressure as a female ruler to wed, yet every suitor carried sharp danger. She gently stalled Catholic King Philip II of Spain in 1559—avoiding foreign domination while securing peace for her Religious Settlement—and rejected beloved English courtier Robert Dudley after Amy Robsart’s 1560 death made elevating him explosive among rival nobles. When near-fatal smallpox in 1562 alarmed the Commons into demanding an heir, Elizabeth asserted her royal prerogative and barred MPs from interfering.</p><p>During the late 1570s, rising Spanish power pushed Elizabeth into one final strategic courtship with the French Catholic Duke of Anjou (1578–81). Though this move kept France friendly against Spain, fierce Protestant opposition led by Puritan writer John Stubbs and divisions inside her Privy Council convinced her to pay Anjou off in 1581. Thereafter, Elizabeth turned permanent singleness into royal propaganda: celebrating herself as the ageless "Virgin Queen" wedded to England through censored portraits by Hilliard and Gheeraerts and annual Accession Day pageants, keeping power undivided until James VI peacefully succeeded her in 1603.</p>',
      },
    },
    four_corners: {
      prompt: 'Which suitor posed the MOST realistic yet politically dangerous marriage option for Elizabeth I?',
      corners: [
        { label: 'Philip II (1559)', summary: 'Mighty Spanish ally, yet deeply hated by English Protestants after Mary I.' },
        { label: 'Robert Dudley', summary: 'Elizabeth’s lifelong English favourite, blocked by the 1560 scandal and noble envy.' },
        { label: 'Duke of Anjou (1578–81)', summary: 'Brought French protection vs Spain, yet outraged Protestants like Stubbs.' },
        { label: 'No Husband (Virgin Queen)', summary: 'Preserved total female independence at the cost of an unsettled heir.' },
      ],
    },
  },

  // ==========================================================================
  // LESSON 4 (KT 1.4): Factional Rivalry, Essex Rebellion (1601) & Late Authority
  // ==========================================================================
  {
    id: 'lesson_1_4',
    num: '04',
    ktNum: 1,
    prefix: 'KT 1.4',
    thematic_strand: 'Factional Rivalry & Late Reign',
    title: 'KT 1.4: Factional Rivalry, Essex’s Rebellion (1601) & Late Elizabethan Rule',
    enquiry: 'Did factional rivalry and Essex’s Rebellion expose weakness at the end of Elizabeth’s reign?',
    datesBadge: '1590–1603',
    topicLabel: 'Part 1 (KT1): Elizabeth’s Court and Parliament, c1568–1603',
    specification_anchor:
      '1.4 Factional rivalry and the late Elizabethan court: rivalry between Robert Cecil and Robert Devereux (Earl of Essex) in the 1590s; declining prestige, monopolies crisis, Essex’s Rebellion (1601), the Golden Speech, and strength of Elizabeth’s authority at the end of her reign.',
    learning_objective:
      'Explain how factional rivalry between Robert Cecil and the Earl of Essex led to Essex’s Rebellion (1601), evaluate Elizabeth’s declining prestige and Golden Speech, and judge her late authority.',
    banner_image: '/images/aqa_elizabethan_england/l01_s_whitehall_hollar.jpg',
    banner_caption:
      'Wenceslaus Hollar’s etching of Whitehall Palace on the Thames—seat of late Elizabethan court factional rivalry between Robert Cecil and the Earl of Essex (Public Domain).',
    bridges: ['Old Guard Gone', 'Cecil vs Essex', '1599 Ireland', '1601 Rebellion', 'Golden Speech'],
    stages: [
      {
        stage: 1,
        date: '1588–1598',
        title: 'Declining Prestige & Loss of the Old Ministers',
        tag: '⏳ LATE REIGN STRAINS',
        actor: 'Elizabeth I, Ageing Court & Taxpayers',
        trigger: 'Four bad harvests, high war taxes, and the deaths of old ministers darkened the 1590s.',
        desc: '1590s • declining prestige • war fatigue • loss of old guard',
        connective:
          'Left an ageing queen surrounded by sharper, hungrier young rivals competing for dwindling Crown wealth.',
        question: 'Why did Elizabeth’s prestige decline during the difficult decade of the 1590s?',
        level_4:
          'During the 1590s, Elizabeth lost veteran advisers Leicester (1588), Walsingham (1590), Hatton (1591), and Burghley (1598), while endless wars in Spain and Ireland, four terrible harvests, inflation, and monopolies drained royal prestige.',
        image: '/images/aqa_elizabethan_england/l04_essex_house_strand_hollar.jpg',
        image_alt:
          'Historic architectural plan of Arundel and Essex Houses between The Strand and the River Thames in London',
        caption:
          'Historic plan of Essex House on the Strand in London, headquarters of the Earl of Essex’s desperate political faction by 1601 (Public Domain).',
        vss_photo: true,
        vss_stat: '1594–97 Famine • War Costs Soar',
        vss_html:
          'Deaths of her old guard left <strong>Elizabeth I</strong> facing <strong>declining prestige</strong> amid <strong>1590s</strong> famine, high taxes, and bitter court ambition.',
        paragraphs: [
          '<span class="para-ref">[1.1]</span> The 1590s tested Queen Elizabeth I as severely as any decade of her reign. Within ten years, death stripped away her trusted inner circle: Robert Dudley in 1588, Sir Francis Walsingham in 1590, Sir Christopher Hatton in 1591, and faithful Lord Burghley in 1598. With an ageing, childless queen approaching seventy, hungry younger courtiers fought desperately for offices and access.',
          '<span class="para-ref">[1.2]</span> Across the kingdom, <strong>declining prestige</strong> mirrored real hardship. Endless naval war with Spain, Hugh O’Neill’s costly Irish rebellion, and four disastrous harvests between 1594 and 1597 drove bread prices skyward. Heavy parliamentary taxes and hated monopolies sparked local anger, making the Virgin Queen’s glittering court portraits feel distant from everyday suffering.',
        ],
      },
      {
        stage: 2,
        date: '1591–1599',
        title: 'Factional Rivalry: Robert Cecil vs Earl of Essex',
        tag: '⚔️ FACTIONAL RIVALRY',
        actor: 'Robert Cecil & Robert Devereux (Earl of Essex)',
        trigger: 'While Robert Cecil worked quietly at paperwork, fiery Earl of Essex chased military glory.',
        desc: 'factional rivalry • Robert Cecil • Robert Devereux • Earl of Essex',
        connective:
          'Broke Elizabeth’s old balance of factions because Essex refused to share power peacefully with the Cecils.',
        question: 'Why did fierce factional rivalry erupt between Robert Cecil and the Earl of Essex?',
        level_4:
          'In the 1590s, hard-working administrator Robert Cecil (Burghley’s son) dominated court patronage, infuriating dashing military hero Robert Devereux, Earl of Essex, who felt insulted and turned reckless.',
        image: '/images/aqa_elizabethan_england/ki_robert_cecil_salisbury.jpg',
        image_alt:
          'Portrait of Robert Cecil, 1st Earl of Salisbury wearing black velvet and white ruff beside the red royal seal cushion',
        caption:
          'Robert Cecil (later 1st Earl of Salisbury) painted in 1602 with the motto Sero, sed serio ("Late, but in earnest"), Elizabeth’s tireless chief secretary (Public Domain).',
        vss_stat: 'Cecil (Desk Control) vs Essex (War Glory)',
        vss_html:
          'In the 1590s, bitter <strong>factional rivalry</strong> pitted patient administrator <strong>Robert Cecil</strong> against proud war hero <strong>Robert Devereux, Earl of Essex</strong>.',
        svgConfig: {
          type: 'balance',
          kicker: '1590S COURT FACTIONAL RIVALRY',
          leftTitle: 'ROBERT CECIL',
          leftPoints: [
            'Burghley’s trained son',
            'Controlled Council papers',
            'Won Secretaryship (1596)',
          ],
          rightTitle: 'EARL OF ESSEX',
          rightPoints: [
            'Dashing 1596 Cadiz hero',
            'Craved exclusive favour',
            'Lost patience & respect',
          ],
        },
        paragraphs: [
          '<span class="para-ref">[2.1]</span> Unlike Elizabeth’s earlier ministers, the two rivals of the 1590s despised one another. Short, hunchbacked <strong>Robert Cecil</strong> was Lord Burghley’s brilliantly organised son, mastering paperwork and winning appointment as Secretary of State in 1596. Opposite him stood handsome, fiery <strong>Robert Devereux</strong>, <strong>Earl of Essex</strong>—Leicester’s stepson and the Queen’s dazzling new favourite.',
          '<span class="para-ref">[2.2]</span> Essex won cheering London crowds after storming Spanish Cadiz in 1596, yet lacked political patience. Whenever Cecil rewarded his own allies while Essex was away at sea, Essex erupted. In a famous 1598 Council row over Ireland, Elizabeth boxed Essex’s ears; furious, the Earl half-drew his sword on his Queen, shattering trust irreparably.',
        ],
      },
      {
        stage: 3,
        date: '1599–1600',
        title: 'Disaster in Ireland & Loss of Sweet Wines Monopoly',
        tag: '📉 IRELAND & RUIN',
        actor: 'Earl of Essex, Hugh O’Neill & Elizabeth I',
        trigger: 'Disobeying orders in Ireland and losing his sweet wines monopoly drove Essex to financial ruin.',
        desc: 'Ireland expedition • 1599 truce • monopolies crisis • court disgrace',
        connective:
          'Cut off Essex’s money, followers, and royal access, pushing him from proud courtier toward treason.',
        question: 'How did the 1599 Irish campaign and loss of monopolies destroy Essex’s career?',
        level_4:
          'Sent to crush Hugh O’Neill’s rebellion in 1599, Essex wasted money, made an unauthorised truce, burst muddy into Elizabeth’s bedchamber, and lost his vital sweet wines monopoly—leaving him bankrupt and desperate.',
        vss_img: '/images/aqa_elizabethan_england/ki_robert_devereux_essex.jpg',
        vss_stat: '1599 Irish Truce • Sweet Wines Lost',
        vss_html:
          'After failing in <strong>Ireland</strong> and bursting into Elizabeth’s room in 1599, Essex was banned from court and stripped of his <strong>sweet wines</strong> monopoly.',
        svgConfig: {
          type: 'flow',
          kicker: 'ESSEX’S COLLAPSE (1599–1600)',
          steps: [
            { label: '1599 Ireland', sub1: '16,000 troops wasted', sub2: 'Unauthorised truce' },
            { label: 'Court Disgrace', sub1: 'Burst into bedchamber', sub2: 'Banned from Whitehall' },
            { label: 'Bankruptcy', sub1: 'Sweet wines lost', sub2: 'Plotters gather' },
          ],
        },
        paragraphs: [
          '<span class="para-ref">[3.1]</span> In 1599, Essex marched to Ireland commanding sixteen thousand soldiers to crush Tyrone’s Rebellion—yet accomplished nothing. Ignoring direct royal orders, he agreed a private truce with Irish rebel leader Hugh O’Neill, knighted dozens of officers, and rode straight back to London uninvited. Bursting travel-stained into Elizabeth’s unguarded bedchamber before she wore her wig, Essex expected charm to save him.',
          '<span class="para-ref">[3.2]</span> Instead, Elizabeth placed him under house arrest and stripped away his government posts. Worse still, in autumn 1600 she refused to renew Essex’s priceless monopoly on sweet wines—his main income source—remarking coldly that an unruly beast must be stinted of food. Facing bankruptcy and watching Cecil rule supreme, Essex plotted an armed coup.',
        ],
      },
      {
        stage: 4,
        date: 'Feb 1601',
        title: 'Essex’s Rebellion (February 1601)',
        tag: '🚨 ESSEX’S REBELLION (1601)',
        actor: 'Earl of Essex, London Citizens & Robert Cecil',
        trigger: 'Essex’s February 1601 march through London failed to rally a single ward and ended at the block.',
        desc: 'Essex’s Rebellion • 1601 • London • treason execution',
        connective:
          'Proved ordinary Londoners and county elites remained fiercely loyal to Elizabeth despite 1590s hardship.',
        question: 'Why did Essex’s Rebellion of February 1601 collapse within twelve hours?',
        level_4:
          'On 8 February 1601, Essex locked up four Privy Councillors and marched 200 armed followers through London claiming to rescue the Queen from Cecil, yet Londoners bolted their doors and Cecil’s troops swiftly arrested and executed him.',
        image: '/images/aqa_elizabethan_england/ki_robert_devereux_essex.jpg',
        image_alt:
          'Portrait of Robert Devereux, 2nd Earl of Essex in silver doublet wearing the Order of the Garter ribbon',
        caption:
          'Robert Devereux, 2nd Earl of Essex by Marcus Gheeraerts the Younger—Elizabeth’s fallen favourite executed for treason after his 1601 rebellion (Public Domain).',
        vss_photo: true,
        vss_stat: '8 Feb 1601 • Zero Citizens Joined',
        vss_html:
          'On 8 February 1601, <strong>Essex’s Rebellion</strong> marched 200 men into London, yet not one citizen joined and Cecil’s royal guards swiftly captured him.',
        paragraphs: [
          '<span class="para-ref">[4.1]</span> By January 1601, Essex House on the Strand swarmed with debt-ridden nobles and Puritans. After paying Shakespeare’s company at the Globe to perform <em>Richard II</em>—a play about toppling a weak monarch—Essex acted on 8 February 1601. When four royal councillors arrived to question him, Essex locked them inside his library and led two hundred armed supporters toward the City of London.',
          '<span class="para-ref">[4.2]</span> Shouting that wicked advisers threatened his life, Essex expected London’s apprentices to rise behind him. Not a single citizen joined. Instead, Robert Cecil proclaimed him a traitor at every street corner while Bishop Bancroft’s guards barred Ludgate. Trapped by royal cannon beside the Thames, Essex surrendered that evening and died on the Tower scaffold on 25 February 1601.',
        ],
      },
      {
        stage: 5,
        date: 'Nov 1601–1603',
        title: 'The Golden Speech & Strength of Late Elizabethan Authority',
        tag: '👑 1601 GOLDEN SPEECH',
        actor: 'Elizabeth I, House of Commons & Robert Cecil',
        trigger: 'Elizabeth’s 1601 Golden Speech melted monopolies protests and proved her authority endured.',
        desc: '1601 Golden Speech • monopolies crisis • strength of Elizabeth’s authority • 1603',
        connective:
          'Showed that despite 1590s fatigue and court faction, Elizabeth kept supreme public affection until her 1603 death.',
        question: 'How strong was Elizabeth I’s royal authority at the end of her reign?',
        level_4:
          'Although 1590s economic distress and court faction dented royal prestige, the total collapse of Essex’s 1601 rising and Parliament’s tearful response to the 1601 Golden Speech proved Elizabeth’s authority remained unbroken until 1603.',
        vss_img: '/images/aqa_elizabethan_england/elizabeth_procession_1601.jpg',
        vss_stat: '30 Nov 1601 • Peaceable 1603 Transition',
        vss_html:
          'Elizabeth’s <strong>1601 Golden Speech</strong> defused the <strong>monopolies crisis</strong>, proving the lasting <strong>strength of Elizabeth’s authority at the end of her reign</strong>.',
        svgConfig: {
          type: 'gauge',
          percent: 82,
          statText: '1601',
          gaugeLabel: 'AUTHORITY',
          ringColor: '#059669',
          fromTitle: 'ESSEX DEFEATED + GOLDEN SPEECH',
          fromSub: 'Zero public backing for rebellion',
          toTitle: '1603 LEGACY',
          toSub: 'Smooth succession to James VI',
        },
        paragraphs: [
          '<span class="para-ref">[5.1]</span> Later that same year, Elizabeth answered the <strong>monopolies crisis</strong> with her unforgettable <strong>Golden Speech</strong> on 30 November 1601. Addressing 140 kneeling MPs at Whitehall, sixty-eight-year-old Elizabeth promised immediate cancellation of hated patents. She told them: "You never had, nor shall have, any that will love you better."',
          '<span class="para-ref">[5.2]</span> Debating the strength of <strong>Elizabeth’s authority</strong> at the end of her reign reveals striking resilience. True, 1590s wars, hunger, and Cecil–Essex factional rivalry dulled her glamour while ministers quietly wrote to King James VI of Scotland behind her back. Yet Essex failed completely to win a single London street, Parliament cheered her Golden Speech, and England passed smoothly to James I when she died in March 1603.',
        ],
      },
    ],
    sources: [
      {
        letter: 'A',
        title: 'Queen Elizabeth I’s Golden Speech to Parliament (30 November 1601)',
        type: 'text',
        quote:
          'I have ever used to set the last Judgement Day before mine eyes, and so to rule as I shall be judged to answer before a higher Judge. To be a King and wear a crown is a thing more glorious to them that see it than it is pleasant to them that bear it.',
        provenance:
          'Adapted from the printed official text of Queen Elizabeth I’s Golden Speech to 140 MPs at Whitehall, 30 November 1601.',
        question_badge: 'Royal Oratory',
        question: 'How does Source A explain why the 1601 Golden Speech restored loyalty in Parliament?',
        model_answer:
          'Source A shows Elizabeth appealing humbly to shared Christian duty and portraying ruling as a heavy burden borne out of love for her people, disarming angry MPs after the monopolies crisis.',
        context:
          'Elizabeth ordered copies of the Golden Speech printed immediately so subjects across England could read her words.',
        discussion_prompt:
          'Was the Golden Speech genuine maternal emotion, calculated political theatre—or both?',
      },
      {
        letter: 'B',
        title: 'The Procession Picture of Late Elizabethan Court Splendour (c. 1601)',
        type: 'image',
        image: '/images/aqa_elizabethan_england/elizabeth_procession_1601.jpg',
        image_alt:
          'Oil painting showing Queen Elizabeth I carried under an embroidered canopy by male courtiers including Lord Worcester and Knights of the Garter',
        caption:
          'The Procession Picture (c. 1601), showing Elizabeth carried under a canopy surrounded by leading noblemen near the end of her reign (Public Domain).',
        provenance: 'Oil painting attributed to Robert Peake the Elder, c. 1601 (Sherborne Castle).',
        question_badge: 'Court Presentation',
        question: 'What does Source B suggest about the strength of Elizabeth’s authority around 1601?',
        model_answer:
          'Source B depicts leading nobles proudly carrying Elizabeth’s royal canopy in glittering harmony, projecting unshaken deference and majesty right after Essex’s rebellion.',
        context:
          'The painting was commissioned by Edward Somerset, Earl of Worcester—who had personally been locked inside Essex House during the 1601 rising.',
        discussion_prompt:
          'Why would a nobleman who witnessed Essex’s rebellion want himself painted shoulder-to-shoulder beside loyal courtiers?',
      },
      {
        letter: 'C',
        title: 'Essex’s Desperate Letter Before His Final Fall (1600)',
        type: 'text',
        quote:
          'When I look upon my enemies dominating Her Majesty’s ear, stripping my patents while I sit exiled from court like a caged hawk, can honour endure such quiet ruin?',
        provenance:
          'Adapted from correspondence written by Robert Devereux, Earl of Essex while excluded from court in autumn 1600.',
        question_badge: 'Factional Motive',
        question: 'What motives pushed the Earl of Essex toward rebellion according to Source C?',
        model_answer:
          'Source C shows Essex was driven by injured noble pride, hatred of Robert Cecil’s monopoly over royal access, and financial ruin after losing his court patents.',
        context:
          'By late 1600 Essex owed over £16,000 and lost his sweet wines patent worth around £5,000 a year.',
        discussion_prompt:
          'Why did Essex still pretend his rising aimed to "rescue" Elizabeth from Cecil rather than overthrow the Queen?',
      },
      {
        letter: 'D',
        title: 'A London Apprentice Witness to Essex’s March (8 February 1601)',
        type: 'text',
        quote:
          'My master slammed the shop shutters tight when Essex’s men ran shouting down Fenchurch Street. Though folks grumbled often at salt prices and Irish taxes, no tradesman risked his neck to fight against our old Queen.',
        provenance:
          'Adapted from contemporary London citizen chronicles and trial testimonies following the February 1601 rising.',
        question_badge: 'History from Below',
        question: 'What does Source D reveal about ordinary Londoners’ attitudes during Essex’s Rebellion?',
        model_answer:
          'Source D reveals that although ordinary Londoners disliked 1590s taxes and monopolies, they still valued peace and loyalty to Elizabeth far too strongly to join an aristocratic revolt.',
        context:
          'London merchants feared street looting and civil war far more than royal monopolies.',
        discussion_prompt:
          'What does London’s refusal to support Essex tell us about the real difference between grumbling at policy and rebelling against the monarch?',
      },
      {
        letter: 'E',
        title: 'Sir John Harington Notes the Queen’s Mood in Her Final Years (1602)',
        type: 'text',
        quote:
          'The Queen is quite disquieted; she walks much in her privy chamber, stamps with her feet at ill news, and thrusts her rusty sword into the wall hangings, grieving bitterly that old friends are gone.',
        provenance:
          'Adapted from private letters by Elizabeth’s godson Sir John Harington written in 1601–1602.',
        question_badge: 'Private Glimpse',
        question: 'How does Source E balance the confident public image shown in Sources A and B?',
        model_answer:
          'Source E shows that behind her triumphant public Golden Speech and court processions, the ageing Queen felt lonely, irritable, and deeply strained after losing her old ministers and executing Essex.',
        context:
          'Harington wrote frankly to friends away from court, contrasting private royal frailty with public majesty.',
        discussion_prompt:
          'Why do historians need private eyewitness letters like Source E alongside official speeches and paintings?',
      },
    ],
    vocab: [
      { term: 'Factional rivalry', definition: 'Bitter competition between rival noble and ministerial cliques at court for power, patronage, and the Queen’s ear.' },
      { term: 'Robert Cecil', definition: 'Lord Burghley’s disciplined son, Secretary of State from 1596, who steered late Elizabethan government and the 1603 succession.' },
      { term: 'Earl of Essex', definition: 'Robert Devereux; dashing military favourite whose rivalry with Robert Cecil and 1599 Irish failure ended in his 1601 rebellion.' },
      { term: 'Declining prestige', definition: 'Growing public fatigue and criticism during the 1590s caused by famine harvests, Irish war taxes, and ageing rule.' },
      { term: 'Tyrone’s Rebellion', definition: 'Costly Irish uprising led by Hugh O’Neill (1594–1603) that wrecked Essex’s military reputation in 1599.' },
      { term: 'Essex’s Rebellion', definition: 'Brief armed uprising in London on 8 February 1601 led by the Earl of Essex, crushed within hours with zero popular support.' },
      { term: 'Golden Speech', definition: 'Elizabeth I’s celebrated address on 30 November 1601 revoking hated monopolies and winning back parliamentary devotion.' },
      { term: 'Richard II', definition: 'Shakespeare’s play about deposing a king, deliberately commissioned by Essex’s followers on the eve of the 1601 rising.' },
    ],
    vocab_cloze_text:
      'In the 1590s, [Declining prestige] amid war and famine sharpened [Factional rivalry] between administrator [Robert Cecil] and war hero the [Earl of Essex]. Ruined after [Tyrone’s Rebellion] in Ireland and stripped of his sweet wines patent, Essex staged [Richard II] at the Globe and launched [Essex’s Rebellion] in February 1601—before Elizabeth calmed Parliament with her [Golden Speech].',
    quiz: [
      { stage: 1, q: 'In which year did Elizabeth’s veteran chief minister William Cecil (Lord Burghley) die?', options: ['1588', '1590', '1598', '1601'], a: '1598', explanation: 'Burghley’s death in 1598 completed the passing of Elizabeth’s old inner circle.' },
      { stage: 1, q: 'How many disastrous harvests struck England consecutively between 1594 and 1597?', options: ['One', 'Two', 'Four', 'Ten'], a: 'Four', explanation: 'Four straight bad harvests (1594–97) drove bread prices skyward and deepened 1590s hardship.' },
      { stage: 1, q: 'Which two ongoing conflicts drained royal money during the 1590s?', options: ['War with Spain and Hugh O’Neill’s Irish rebellion', 'Civil war in Scotland and war with France', 'Crusades and German wars', 'Dutch invasion of Kent'], a: 'War with Spain and Hugh O’Neill’s Irish rebellion', explanation: 'Ongoing naval war with Spain and Irish fighting forced repeated taxes and monopolies.' },
      { stage: 1, q: 'Why did court competition grow sharper in the 1590s than in earlier decades?', options: ['Hungry younger courtiers fought over dwindling offices as the Queen aged', 'Elizabeth stopped calling the Privy Council', 'Parliament banned all noble titles', 'Spain captured Whitehall Palace'], a: 'Hungry younger courtiers fought over dwindling offices as the Queen aged', explanation: 'With old ministers gone and an ageing childless queen, rivals battled fiercely for influence.' },
      { stage: 2, q: 'Who was Lord Burghley’s son who became Secretary of State in 1596?', options: ['Robert Cecil', 'Robert Devereux', 'Christopher Hatton', 'Francis Walsingham'], a: 'Robert Cecil', explanation: 'Hard-working Robert Cecil controlled Privy Council paperwork and royal patronage.' },
      { stage: 2, q: 'Which port raid in 1596 made Robert Devereux, Earl of Essex a cheering London hero?', options: ['Cadiz', 'Calais', 'Dunkirk', 'Plymouth'], a: 'Cadiz', explanation: 'Essex won popular fame storming Spanish Cadiz in 1596, feeding his clash with Cecil.' },
      { stage: 2, q: 'What happened during the famous 1598 Privy Council argument over Ireland?', options: ['Elizabeth boxed Essex’s ears and he half-drew his sword', 'Cecil resigned as Secretary', 'Parliament arrested both men', 'Essex sailed to Virginia'], a: 'Elizabeth boxed Essex’s ears and he half-drew his sword', explanation: 'Essex’s furious breach of royal respect permanently damaged his standing with the Queen.' },
      { stage: 2, q: 'Why did Robert Cecil win out over Essex in daily court politics?', options: ['Cecil stayed at Whitehall mastering paperwork while Essex went to sea', 'Cecil commanded sixteen thousand soldiers', 'Cecil married Mary, Queen of Scots', 'Essex refused to accept any titles'], a: 'Cecil stayed at Whitehall mastering paperwork while Essex went to sea', explanation: 'Being beside the Queen daily let Cecil control appointments and patronage.' },
      { stage: 3, q: 'How many soldiers did Essex command during his failed 1599 campaign in Ireland?', options: ['Two hundred', 'Two thousand', 'Sixteen thousand', 'Fifty thousand'], a: 'Sixteen thousand', explanation: 'Despite 16,000 troops, Essex wasted months and struck an unauthorised truce.' },
      { stage: 3, q: 'Who was the Irish rebel leader with whom Essex made an unauthorised truce in 1599?', options: ['Hugh O’Neill', 'Robert Dudley', 'Peter Wentworth', 'Thomas Howard'], a: 'Hugh O’Neill', explanation: 'Instead of crushing Tyrone’s Rebellion, Essex made a private truce with Hugh O’Neill.' },
      { stage: 3, q: 'Which vital monopoly did Elizabeth refuse to renew for Essex in autumn 1600, ruining him financially?', options: ['Sweet wines', 'Salt', 'Woollen cloth', 'Playing cards'], a: 'Sweet wines', explanation: 'Losing his sweet wines patent cut off Essex’s main income and left him deeply in debt.' },
      { stage: 3, q: 'How did Essex shock the Queen immediately upon returning uninvited from Ireland in 1599?', options: ['He burst travel-stained into her unguarded bedchamber', 'He marched armed troops into Westminster Hall', 'He wrote a pamphlet with John Stubbs', 'He sailed straight to Spain'], a: 'He burst travel-stained into her unguarded bedchamber', explanation: 'Seeing Elizabeth before she was dressed or wigged turned royal affection into house arrest.' },
      { stage: 4, q: 'Which Shakespeare play did Essex’s supporters pay the Globe Theatre to perform on the eve of the 1601 rising?', options: ['Hamlet', 'Richard II', 'Henry V', 'Macbeth'], a: 'Richard II', explanation: 'Richard II showed the deposing of an ill-advised monarch, hoping to stir London crowds.' },
      { stage: 4, q: 'On which exact date did Essex’s Rebellion march into London?', options: ['30 November 1601', '8 February 1601', '17 November 1599', '24 March 1603'], a: '8 February 1601', explanation: 'On 8 February 1601 Essex locked up four councillors and marched 200 followers into the City.' },
      { stage: 4, q: 'How many London citizens joined Essex’s armed followers during his February 1601 march?', options: ['Over five thousand', 'Around one thousand', 'Not a single citizen', 'Two hundred apprentices'], a: 'Not a single citizen', explanation: 'Londoners bolted their doors while Robert Cecil proclaimed Essex a traitor.' },
      { stage: 4, q: 'What happened to the Earl of Essex on 25 February 1601?', options: ['He escaped to Scotland', 'He surrendered and died on the Tower scaffold', 'He became Lord Treasurer', 'He was pardoned by Parliament'], a: 'He surrendered and died on the Tower scaffold', explanation: 'Captured at Essex House, Essex was swiftly tried and beheaded for treason.' },
      { stage: 5, q: 'On which date did Queen Elizabeth I deliver her Golden Speech to 140 MPs?', options: ['8 February 1601', '30 November 1601', '24 March 1603', '8 August 1588'], a: '30 November 1601', explanation: 'Delivered on 30 November 1601 at Whitehall, the Golden Speech defused the monopolies crisis.' },
      { stage: 5, q: 'What immediate policy concession did Elizabeth promise in her 1601 Golden Speech?', options: ['Immediate cancellation of hated patents', 'Naming Robert Cecil as king', 'Ending all taxes forever', 'Invading Ireland personally'], a: 'Immediate cancellation of hated patents', explanation: 'Revoking hated patents showed flexibility and won MPs’ tearful devotion.' },
      { stage: 5, q: 'What happened to the English throne when Elizabeth I died peacefully in March 1603?', options: ['Civil war erupted immediately', 'England passed smoothly to James I', 'Robert Cecil seized the crown', 'Parliament elected a president'], a: 'England passed smoothly to James I', explanation: 'Cecil’s careful diplomacy ensured a peaceful handover to Protestant James VI in 1603.' },
      { stage: 5, q: 'What does the rapid failure of Essex’s 1601 rebellion prove about Elizabeth’s authority?', options: ['Essex failed to win a single London street and Parliament cheered her', 'Her Privy Council no longer obeyed her', 'London supported Cecil’s overthrow', 'Spain controlled the Thames'], a: 'Essex failed to win a single London street and Parliament cheered her', explanation: 'Despite grumbling at 1590s hardship, royal loyalty held firm against treason.' },
    ],
    exam_practice: {
      q1: {
        question: 'How convincing is Interpretation A about the strength of Elizabeth I’s authority at the end of her reign? Explain your answer based on your contextual knowledge and what it says in Interpretation A. [8 marks]',
        interpretation: {
          label: 'Interpretation A',
          author: 'Adapted from a political commentary on late Tudor rule (2015)',
          text: 'By the late 1590s Elizabeth I had lost real control over her court and country. Bitter rivalry between Robert Cecil and the Earl of Essex paralysed the Privy Council, rising prices turned subjects against the Queen, and only Essex’s own stupidity prevented his 1601 rebellion from toppling an exhausted, unpopular monarch.',
        },
        tier_l1:
          'Interpretation A says Elizabeth lost control in the 1590s because Cecil and Essex argued and prices went up. However, Essex got zero help in London and everyone liked her Golden Speech in 1601.',
        tier_l2:
          'Interpretation A is partly convincing because the 1590s saw declining prestige: Elizabeth lost old advisers like Burghley (1598), faced bad harvests and monopolies anger, and saw sharp faction between Robert Cecil and Essex. However, it exaggerates her weakness because Londoners refused to support Essex’s February 1601 rising and her 1601 Golden Speech restored deep parliamentary loyalty before a peaceful 1603 succession.',
        tier_l4:
          '<p>Interpretation A is convincing in pointing out the severe strains on late Elizabethan government during the 1590s. Having lost veteran councillors such as Leicester (1588), Walsingham (1590), Hatton (1591), and Lord Burghley (1598), sixty-something Elizabeth faced fierce factional rivalry between desk-bound Robert Cecil and reckless war hero the Earl of Essex. At the same time, four bad harvests (1594–97), grinding Irish and Spanish war taxation, and inflated monopolies genuinely eroded royal prestige—illustrated by MPs’ anger in the 1597 and 1601 Parliaments.</p><p>However, Interpretation A goes far too far in claiming Elizabeth had "lost real control" or was saved solely by Essex’s blunders. Even after Essex disobeyed orders in Ireland in 1599, Elizabeth decisively stripped his posts and withheld his sweet wines monopoly in 1600, breaking his faction cleanly. When Essex marched two hundred armed men through London on 8 February 1601—even staging <em>Richard II</em> to incite crowds—not one London citizen joined him, while Cecil’s proclamations and royal guards crushed the rising within hours.</p><p>Finally, Elizabeth’s deft cancellation of hated patents during her 30 November 1601 Golden Speech turned parliamentary revolt into devotion, and England transferred peacefully to James VI in March 1603. Therefore, while late Elizabethan rule suffered real economic strain and faction, Interpretation A severely underestimates the enduring strength of Elizabeth’s authority.</p>',
      },
      q2: {
        question: 'Explain what was important about Essex’s Rebellion (1601) for Elizabeth I’s authority. [8 marks]',
        tier_l1:
          'Essex’s Rebellion was important because Essex marched into London in 1601 to fight Cecil, got arrested, and had his head cut off, showing Elizabeth was still in charge.',
        tier_l2:
          'Essex’s Rebellion was important first because it exposed how dangerous factional rivalry had grown in the 1590s after old ministers died and Essex lost his sweet wines monopoly. Second, its rapid failure within twelve hours—with zero Londoners joining—proved that despite 1590s war taxes and bad harvests, Elizabeth I’s royal authority remained strong at the end of her reign.',
        tier_l4:
          '<p>Essex’s Rebellion of February 1601 was important first as a dramatic warning of how unstable late Elizabethan court politics had become after Elizabeth’s old inner circle died. Once Robert Cecil secured control of Council offices in 1596, proud favourite Robert Devereux, Earl of Essex felt shut out. Following his disastrous 1599 truce with Hugh O’Neill in Ireland, house arrest, and Elizabeth’s refusal to renew his lucrative sweet wines monopoly in 1600, desperate court ambition escalated into open treason—showing that Elizabeth’s old strategy of balancing competing favourites had broken down.</p><p>Yet the rebellion’s swift collapse was even more important in proving the underlying strength of Elizabeth’s authority at the end of her reign. Even though Essex commissioned Shakespeare’s <em>Richard II</em> and marched two hundred armed followers through London claiming to rescue the Queen, not a single citizen joined him, and Cecil’s guards captured him before nightfall. Combined with her masterly November 1601 Golden Speech defusing the monopolies crisis, Essex’s execution on 25 February 1601 showed that neither desperate courtiers nor economic discontent could shake public loyalty before Elizabeth’s peaceful handover to James I in 1603.</p>',
      },
    },
    four_corners: {
      prompt: 'How strong was Elizabeth I’s authority between 1598 and 1603?',
      corners: [
        { label: 'Very Strong', summary: 'Essex gained 0 Londoners, Golden Speech charmed MPs, 1603 transition was peaceful.' },
        { label: 'Strained but Intact', summary: 'Famine, monopolies & faction hurt prestige, yet Crown institutions held firm.' },
        { label: 'Weakened by Faction', summary: 'Cecil vs Essex crippled Council unity and forced concessions in 1601.' },
        { label: 'Fading Majesty', summary: 'Ageing queen relied heavily on Cecil preparing quietly for James VI.' },
      ],
    },
  },
];

module.exports = { KT1_LESSONS };
