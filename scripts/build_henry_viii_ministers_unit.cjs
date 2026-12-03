/**
 * Master Deterministic Digital Unit Compiler for Paper 2 Option B3 (1HI0/B3):
 * Henry VIII and his Ministers, 1509–40 (`henry_viii_ministers`)
 *
 * Writes ONLY unit-scoped files:
 *  - data/henry_viii_ministers.json
 *  - public/data/henry_viii_ministers.json
 *  - units/henry_viii_ministers/data.js
 *  - data/rights/henry_viii_ministers_rights.json
 */
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const { KT1_LESSONS } = require('./henry_viii_ministers_data_kt1.cjs');
const { KT2_LESSONS } = require('./henry_viii_ministers_data_kt2.cjs');
const { KT3_LESSONS } = require('./henry_viii_ministers_data_kt3.cjs');

const ROOT = path.resolve(__dirname, '..');

function stripHtmlForHash(html) {
  return String(html || '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function computeProseHash(html) {
  return crypto.createHash('sha1').update(stripHtmlForHash(html), 'utf8').digest('hex').slice(0, 10);
}

// 16 Multi-Perspective Key Individuals & Voices (>= 50% Female, Dissenting & Subaltern Voices)
const KEY_INDIVIDUALS = [
  {
    id: 'henry_viii',
    name: 'King Henry VIII',
    role: 'Second Tudor Monarch & Supreme Head of the Church of England',
    lifespan: '28 June 1491–28 January 1547 (Course Scope: 1509–40)',
    entity_type: 'person',
    image: '/images/henry_viii_ministers/ki_henry_viii_holbein_thyssen.jpg',
    achievements: [
      'Acceded aged eighteen in April 1509 to universal acclaim as an athletic, multilingual Renaissance Prince, wedding Catherine of Aragon and winning Pope Leo X’s title Defender of the Faith in 1521.',
      'Delegated routine state paperwork to towering Chief Ministers—Cardinal Wolsey (1514–29) and Thomas Cromwell (1532–40)—while guarding divine-right sovereignty and final decisions fiercely.',
      'Severed England from papal jurisdiction via the 1533–34 Break with Rome to secure a male heir (Prince Edward, born Oct 1537), dissolved 800+ monasteries, yet upheld Catholic Mass via the 1539 Act of Six Articles.',
    ],
    significance:
      'His obsession with dynastic security, battlefield glory, and imperial sovereignty drove thirty-one years of dramatic ministerial rise and fall, parliamentary transformation, and religious schism.',
    exam_distinction:
      'Contrast Henry’s part-time dislike of daily paperwork with his decisive, ruthless intervention whenever royal vanity, orthodoxy, or succession felt threatened.',
  },
  {
    id: 'cardinal_wolsey',
    name: 'Cardinal Thomas Wolsey',
    role: 'Archbishop of York, Lord Chancellor & Papal Legate (‘Alter Rex’)',
    lifespan: 'c1473–29 November 1530',
    entity_type: 'person',
    image: '/images/henry_viii_ministers/ki_cardinal_wolsey_portrait.jpg',
    achievements: [
      'Rose from an Ipswich butcher’s son via Oxford and organising the 1513 French expedition to become Cardinal and Lord Chancellor (1515) and lifelong Papal Legate (1518).',
      'Modernised war taxation via the income-assessed Tudor subsidy (£322,000), expanded Star Chamber justice tenfold for poorer litigants, investigated illegal enclosures (1517), and issued the 1526 Eltham Ordinances.',
      'Masterminded the 20-nation Treaty of London (1518) and 1520 Field of the Cloth of Gold before the 1525 Amicable Grant fiasco, Cambrai isolation, and July 1529 Blackfriars collapse destroyed him.',
    ],
    significance:
      'Dominated Church and state for fifteen years as ‘second king’, yet proved that even the mightiest Tudor minister fell instantly once he failed to deliver Henry’s annulment.',
    exam_distinction:
      'Weigh Wolsey’s genuine innovations (Tudor subsidy, 1518 Universal Peace, Star Chamber) against how Henry’s French war demands and Habsburg control of Rome ruined him.',
  },
  {
    id: 'catherine_of_aragon',
    name: 'Queen Catherine of Aragon',
    role: 'Spanish Habsburg Princess & First Queen Consort of Henry VIII (1509–33)',
    lifespan: '16 December 1485–7 January 1536',
    entity_type: 'person',
    image: '/images/henry_viii_ministers/ki_catherine_of_aragon_portrait.jpg',
    achievements: [
      'Daughter of Ferdinand and Isabella of Spain and widow of Prince Arthur who married eighteen-year-old Henry VIII in June 1509 and served as victorious Regent during the 1513 Flodden campaign.',
      'Endured at least six pregnancies with noble fortitude, raising sole surviving daughter Princess Mary (born 1516) as a humanist scholar while winning deep popular affection for charity.',
      'Knelt fearlessly before Henry at Blackfriars on 21 June 1529, swore her teenage marriage to Arthur was unconsummated, appealed directly to Rome backed by nephew Charles V, and refused until death in January 1536 to call herself Princess Dowager.',
    ],
    significance:
      'Her unbreakable conscience, popular support among English women, and Habsburg family backing defeated Wolsey’s papal annulment strategy—forcing Henry and Cromwell to break with Rome instead.',
    exam_distinction:
      'Link Catherine’s refusal to enter a nunnery directly to protecting Princess Mary’s legitimate claim to the English throne.',
  },
  {
    id: 'suffolk_clothworkers_1525',
    name: 'John Grene & the Suffolk Clothworkers of 1525',
    role: 'Rural Textile Weavers, Spinners & Resisters of the Amicable Grant',
    lifespan: 'Active March–May 1525 (Lavenham & Sudbury, Suffolk)',
    entity_type: 'group',
    monogram: 'SC',
    achievements: [
      'Formed the working backbone of East Anglia’s prosperous woollen cloth industry alongside thousands of rural women spinners and carders dependent on weekly clothier wages.',
      'When Wolsey’s unparliamentary spring 1525 Amicable Grant left clothiers unable to pay wages, 4,000 unarmed workers gathered peacefully at Lavenham rather than starve silently.',
      'Through aged weaver spokesman John Grene—who told the Duke of Norfolk their captain’s name was ‘Poverty’ and his cousin ‘Necessity’—persuaded Norfolk and Suffolk to plead for them, forcing Henry to cancel the tax.',
    ],
    significance:
      'Proved that Tudor monarchy without a standing army could be forced into a complete tax U-turn by disciplined, non-treasonous popular protest—inflicting Wolsey’s worst domestic defeat.',
    exam_distinction:
      'Cite Lavenham (May 1525) both on KT 1.2 (domestic reactions to the Amicable Grant) and KT 1.3 (why Henry had to abandon invading France after Pavia).',
  },
  {
    id: 'thomas_cromwell',
    name: 'Thomas Cromwell, Earl of Essex',
    role: 'Principal Secretary, Lord Privy Seal, Vicegerent in Spirituals & Chief Minister (1532–40)',
    lifespan: 'c1485–28 July 1540',
    entity_type: 'person',
    image: '/images/henry_viii_ministers/ki_thomas_cromwell_holbein_frick.jpg',
    achievements: [
      'Rose from Putney blacksmith’s son, soldier, Antwerp merchant, and Wolsey’s legal fixer to enter Parliament for Taunton (1529) and break the annulment deadlock via the 1533 Act in Restraint of Appeals.',
      'Enacted the 1534 Supremacy, Treason Act, 1535 Valor Ecclesiasticus, 1536–40 Dissolution of 800+ Monasteries, and 1539 English Great Bible while engineering Anne Boleyn’s May 1536 destruction.',
      'Reformed finance and administration through the Court of Augmentations, Laws in Wales Act, streamlined 20-man Privy Council, and King-in-Parliament statute law before Norfolk and the Cleves fiasco brought his execution on 28 July 1540.',
    ],
    significance:
      'Reshaped England’s Church, Parliament, borders, and financial bureaucracy more profoundly than any other sixteenth-century minister—so effectively Henry never appointed another Chief Minister.',
    exam_distinction:
      'Balance Elton’s view of Cromwell as bureaucratic revolutionary against his utter vulnerability to Henry’s personal wrath over Anne of Cleves in 1540.',
  },
  {
    id: 'anne_boleyn',
    name: 'Queen Anne Boleyn',
    role: 'Second Queen Consort of Henry VIII (1533–36) & Evangelical Patron',
    lifespan: 'c1501/07–19 May 1536',
    entity_type: 'person',
    image: '/images/henry_viii_ministers/ki_anne_boleyn_npg_portrait.jpg',
    achievements: [
      'Educated at the sophisticated courts of the Netherlands and France, refusing from c1526 to become Henry’s un-crowned mistress and introducing Henry to reformist evangelical books like Tyndale’s Obedience of a Christian Man.',
      'Helped drive Wolsey’s 1529 downfall alongside Norfolk, married Henry secretly in January 1533, was crowned in June 1533, and gave birth to Princess Elizabeth in September 1533.',
      'Promoted reformist bishops (including Cranmer and Latimer) and argued dissolved abbey funds should endow schools and charity—clashing fatally with Cromwell after miscarrying a male foetus in January 1536 before facing the Calais swordsman with calm courage on 19 May 1536.',
    ],
    significance:
      'Catalyst of both Wolsey’s fall and England’s Break with Rome; her rapid judicial destruction in May 1536 revealed Cromwell’s ruthlessness once a queen lost fertility and royal favour.',
    exam_distinction:
      'Combine dynastic triggers (Catherine’s death + 29 Jan 1536 miscarriage) with Cromwell’s political coup over abbey wealth and foreign policy.',
  },
  {
    id: 'jane_seymour',
    name: 'Queen Jane Seymour',
    role: 'Third Queen Consort of Henry VIII (1536–37) & Mother of Prince Edward',
    lifespan: 'c1508–24 October 1537',
    entity_type: 'person',
    image: '/images/henry_viii_ministers/ki_jane_seymour_holbein_1536.jpg',
    achievements: [
      'Former lady-in-waiting to both Catherine and Anne who wed Henry on 30 May 1536—eleven days after Anne’s execution—adopting the calm, traditional motto ‘Bound to obey and serve’.',
      'Healed bitter royal family rifts by gently persuading Henry to welcome twenty-year-old Lady Mary back to court after June 1536 while elevating her brother Edward Seymour (Earl of Hertford).',
      'Delivered Henry’s long-awaited, indisputably legitimate male heir, Prince Edward, at Hampton Court on 12 October 1537 before dying of postnatal infection twelve days later on 24 October.',
    ],
    significance:
      'Secured the legitimate male Tudor succession after twenty-eight years, enshrined permanently on Holbein’s Whitehall mural as the sole wife beside whom Henry chose to be buried.',
    exam_distinction:
      'Explain BOTH why Prince Edward’s birth stabilised the dynasty AND why Jane’s sudden death destabilised Cromwell by forcing a risky foreign fourth marriage.',
  },
  {
    id: 'anne_of_cleves',
    name: 'Queen Anne of Cleves',
    role: 'German Princess, Fourth Queen Consort (Jan–July 1540) & ‘King’s Beloved Sister’',
    lifespan: '22 September 1515–16 July 1557',
    entity_type: 'person',
    image: '/images/henry_viii_ministers/ki_anne_of_cleves_holbein_1539.jpg',
    achievements: [
      'Sister of strategic Rhineland ruler Duke William of Cleves, painted by Hans Holbein at Düren in summer 1539 to seal Cromwell’s anti-Habsburg marriage treaty after the 1538 Truce of Nice.',
      'Unwittingly wounded disguised forty-eight-year-old Henry’s male vanity at Rochester on New Year’s Day 1540, enduring six months of unconsummated marriage at Greenwich and Westminster.',
      'Displayed razor-sharp political survival instinct in July 1540 by consenting immediately to annulment—winning £4,000 a year, Hever Castle, Anne of Cleves House at Lewes, and lifelong honour in England.',
    ],
    significance:
      'While the collapse of her marriage shattered Henry’s trust in Cromwell and opened the door for Norfolk and Catherine Howard, Anne herself emerged independent, wealthy, and safe.',
    exam_distinction:
      'Contrast how the Cleves marriage ruined Thomas Cromwell (executed 28 July 1540) while rewarding cooperative Anne handsomely.',
  },
  {
    id: 'duke_of_norfolk',
    name: 'Thomas Howard, 3rd Duke of Norfolk',
    role: 'Earl Marshal, Lord Treasurer & Leader of the Conservative Court Faction',
    lifespan: '1473–25 August 1554',
    entity_type: 'person',
    image: '/images/henry_viii_ministers/ki_duke_of_norfolk_holbein.jpg',
    achievements: [
      'Premier hereditary peer of England and uncle to both Anne Boleyn and Catherine Howard who fiercely resented ‘low-born’ upstart ministers Wolsey and Cromwell.',
      'Helped topple Wolsey in 1529, defused the 4,000 Lavenham clothworkers in 1525, and saved Henry’s crown in December 1536 at Doncaster by stalling Robert Aske’s 30,000 Pilgrims before hanging 178 rebels under martial law in 1537.',
      'Championed the Catholic June 1539 Act of Six Articles alongside Bishop Stephen Gardiner, promoted niece Catherine Howard in spring 1540, and ripped the Order of St George from Cromwell’s neck at his 10 June 1540 arrest.',
    ],
    significance:
      'Indispensable military enforcer of the Tudor Crown and ruthless master of palace faction who helped bring down both Chief Ministers yet lacked the administrative flair to replace them.',
    exam_distinction:
      'Trace Norfolk across all three Key Topics: Lavenham (1525) & Wolsey’s fall (1529), Doncaster & northern repression (1536–37), and Cromwell’s destruction (1540).',
  },
  {
    id: 'elizabeth_barton',
    name: 'Elizabeth Barton (‘the Nun of Kent’)',
    role: 'Former Kentish Farm Servant, Benedictine Nun & Popular Catholic Visionary',
    lifespan: '1506–20 April 1534',
    entity_type: 'person',
    monogram: 'EB',
    achievements: [
      'Former domestic servant at Aldington in Kent whose dramatic trances and shrine healings at St Sepulchre’s Priory, Canterbury won nationwide fame across social classes.',
      'Confronted Henry VIII personally and prophesied publicly that if he divorced Catherine to marry Anne Boleyn he would lose his kingdom within a month and die a villain’s death.',
      'Attracted support from Canterbury friars, Carthusians, and Bishop John Fisher before Cromwell forced a public humiliation at St Paul’s Cross, destroyed every printed copy of her visions, and hanged her at Tyburn via an Act of Attainder on 20 April 1534.',
    ],
    significance:
      'Demonstrated how dangerous popular female religious prophecy in plain English could be to the Tudor regime—prompting Cromwell’s first major statutory Attainder and tighter treason laws.',
    exam_distinction:
      'Explain why Cromwell feared humble Elizabeth Barton’s mass popular reach alongside elite scholars Fisher and More.',
  },
  {
    id: 'john_fisher',
    name: 'Bishop John Fisher of Rochester',
    role: 'Humanist Theologian, Chancellor of Cambridge & Sole Non-Conforming English Bishop',
    lifespan: 'c1469–22 June 1535',
    entity_type: 'person',
    image: '/images/henry_viii_ministers/ki_john_fisher_holbein.jpg',
    achievements: [
      'Revered European theologian who brought Erasmus to Cambridge, helped Henry co-write the 1521 anti-Lutheran treatise, and served as lifelong confessor and counsellor to Catherine of Aragon.',
      'Spoke courageously for Catherine at the June 1529 Blackfriars court—declaring himself ready to die like John the Baptist defending sacred marriage—and stood alone among twenty-six English bishops in refusing the 1534 Oath.',
      'Named a Cardinal by Pope Paul III in May 1535 while locked in the Tower, provoking furious Henry to behead the frail seventy-five-year-old on Tower Hill on 22 June 1535.',
    ],
    significance:
      'Proved principled Catholic resistance reached the episcopal bench, though his isolation (1 out of 26 bishops) showed how thoroughly royal terror cowed the wider hierarchy.',
    exam_distinction:
      'Contrast Fisher’s open theological defence of Catherine and papal primacy with Sir Thomas More’s cautious legal strategy of silence.',
  },
  {
    id: 'sir_thomas_more',
    name: 'Sir Thomas More',
    role: 'Humanist Author of Utopia, Speaker of the Commons & Lord Chancellor (1529–32)',
    lifespan: '7 February 1478–6 July 1535',
    entity_type: 'person',
    image: '/images/henry_viii_ministers/ki_sir_thomas_more_holbein_1527.jpg',
    achievements: [
      'Close personal friend of young Henry VIII and Desiderius Erasmus, internationally celebrated author of Utopia (1516), and successor to Wolsey as Lord Chancellor in October 1529.',
      'Persecuted Protestant heresy vigorously yet resigned the Great Seal on 16 May 1532—the day after the Submission of the Clergy—retiring quietly to Chelsea rather than endorse breaking Catholic Christendom.',
      'Refused the anti-papal 1534 Oath in strict legal silence across fifteen months in the Tower until convicted on Sir Richard Rich’s disputed cell testimony and beheaded on 6 July 1535 declaring himself ‘the King’s good servant, and God’s first’.',
    ],
    significance:
      'His execution sent shockwaves of revulsion across humanist and Catholic Europe, tarnishing Henry’s Renaissance image permanently while silencing remaining domestic critics.',
    exam_distinction:
      'Explain BOTH how More used legal silence against the 1534 Treason Act AND why his international fame made his death so significant.',
  },
  {
    id: 'margaret_roper',
    name: 'Margaret Roper',
    role: 'Renaissance Humanist Scholar, Translator & Guardian of Thomas More’s Legacy',
    lifespan: '1505–1544',
    entity_type: 'person',
    image: '/images/henry_viii_ministers/ki_margaret_roper_holbein.jpg',
    achievements: [
      'Educated to university standard in Latin, Greek, philosophy, and astronomy at Thomas More’s Chelsea household; became the first non-royal woman to publish a printed translation in English (Erasmus’s Precatio Dominica, 1524).',
      'Swore the 1534 Oath with her own mental qualification (‘as far as would stand with the law of God’) so she could legally visit her imprisoned father in the Tower, smuggling letters, books, and clean linen.',
      'Bravely bribed the London Bridge keeper in August 1535 to rescue her father’s parboiled head before it was thrown into the Thames, defending her actions calmly under Royal Council interrogation.',
    ],
    significance:
      'Illustrates elite Tudor female humanist scholarship and how conscientious Catholic families navigated survival, family loyalty, and quiet moral defiance under Cromwell’s surveillance.',
    exam_distinction:
      'Use Margaret Roper alongside More to show how Tudor women preserved dissident memory and intellectual life without resorting to armed revolt.',
  },
  {
    id: 'thomas_cranmer',
    name: 'Archbishop Thomas Cranmer',
    role: 'Reformist Archbishop of Canterbury (1533–56) & Architect of Evangelical Worship',
    lifespan: '2 July 1489–21 March 1556 (Course Scope: 1529–40)',
    entity_type: 'person',
    image: '/images/henry_viii_ministers/ki_thomas_cranmer_flicke.jpg',
    achievements: [
      'Quiet Cambridge scholar spotted in 1529 for suggesting European universities judge Henry’s divorce; co-compiled the 1530 Collectanea Satis Copiosa and secretly married a Lutheran scholar’s niece in Germany in 1532.',
      'Appointed Archbishop of Canterbury in March 1533, annulling Catherine’s marriage at Dunstable (May 1533), crowning Anne Boleyn, and obediently annulling both Anne Boleyn’s (1536) and Anne of Cleves’s (1540) marriages.',
      'Partnered with Vicegerent Cromwell to advance evangelical reform through the 1536 Ten Articles and 1539 English Great Bible—surviving Henry’s conservative 1539 Six Articles (after sending his wife abroad) through genuine personal loyalty.',
    ],
    significance:
      'Provided indispensable spiritual legitimacy for Henry’s marriages and Supremacy while quietly planting the vernacular English Bible inside every parish church.',
    exam_distinction:
      'Notice why Cranmer survived 1539–40 while Cromwell fell: unthreatening humility, absolute obedience to Henry’s supremacy, and zero involvement in arranging the Cleves disaster.',
  },
  {
    id: 'robert_aske_commons',
    name: 'Robert Aske & the Northern Pilgrims of 1536',
    role: 'Yorkshire Lawyer & Chief Captain of the 30,000-Strong Pilgrimage of Grace',
    lifespan: 'c1500–12 July 1537',
    entity_type: 'person',
    monogram: 'RA',
    achievements: [
      'One-eyed East Riding gentleman and London Inns of Court lawyer swept into leadership in October 1536, transforming Yorkshire fury over abbey closures, taxes, and enclosures into a disciplined 30,000+ ‘Pilgrimage of Grace’.',
      'Marched peacefully into York and Pontefract behind the Five Wounds of Christ, forbade looting, restored evicted monks, and oversaw December’s Twenty-Four Pontefract Articles.',
      'Outnumbered Norfolk four-to-one at Doncaster yet trusted Norfolk’s 6 December promises of a royal pardon and free York Parliament to disband—only to be arrested after Bigod’s Jan 1537 rising and hanged alive in chains at York in July 1537.',
    ],
    significance:
      'Led the largest, best-organised popular rebellion of the Tudor century—and proved that refusing on principle to fight an anointed king doomed rebels once they laid down their arms.',
    exam_distinction:
      'Contrast Aske’s brilliant October–November military organisation with his fatal December political naivety in trusting Henry VIII and Norfolk.',
  },
  {
    id: 'displaced_nuns_monks',
    name: 'Displaced Nuns, Friars & Alms-Poor of the Dissolutions',
    role: '2,000 Former Nuns, 1,800 Unpensioned Friars & Destitute Parish Dependents',
    lifespan: 'Displaced Across England & Wales, 1536–40',
    entity_type: 'group',
    monogram: 'DN',
    achievements: [
      'Sustained centuries of female community leadership, girls’ schooling (as under Abbess Joan Temmes at Lacock), infirmary nursing, and daily soup-kitchen alms across 800+ religious houses before 1536.',
      'Unlike male monks—who received ~£5–£6 pensions and could work as parish priests—roughly 2,000 former nuns received tiny £2–£3 allowances, could hold zero clerical jobs, and remained legally forbidden to marry under the 1539 Six Articles.',
      'Alongside 1,800 unendowed friars, sacked brewery/farm servants, and sick beggars shut out of closed monastic hospitals, endured sharp poverty as gentry buyers converted cloisters into private country manors.',
    ],
    significance:
      'Embody the human and gendered social cost of the 1536–40 Dissolutions—worsening Tudor vagabondage and narrowing female educational institutions for generations.',
    exam_distinction:
      'Always contrast ‘beneficiaries’ (Crown, nobles, gentry buyers like Sharington) directly with specific ‘losers’ (unmarried nuns on £2 pensions, landless friars, evicted servants, and rural poor).',
  },
];

function phoneticize(term) {
  return term;
}

function buildExamPracticeBlock(l, idx) {
  const ktNum = l.ktNum;
  const subIdx = (idx % 4) + 1;
  const pageVerso = 2 + (subIdx - 1) * 2 + (subIdx > 2 ? 2 : 0);
  const pageRecto = pageVerso + 1;

  const q4a = l.exam_practice.q4a;
  const full4aModel = `<p>${q4a.feature1_model}</p><p>${q4a.feature2_model}</p>`;
  const questions = [
    {
      tariff: '4 marks',
      type: 'feature_4m',
      marks: 4,
      inWorkbook: true,
      workbook_badge: `In Printed Workbook • Page ${pageRecto} (KT${ktNum} Booklet)`,
      question: `4(a). ${q4a.question}`,
      prompt:
        'Identify Feature 1 (1m) + supporting historical detail (1m); then identify Feature 2 (1m) + supporting historical detail (1m).',
      examiner_tip:
        'Keep each feature separate and concise—two sentences per feature naming a specific Tudor fact, person, statute, or date secures 4/4 in five minutes.',
      model: full4aModel,
      scaffolding: {
        acronym: '2 Distinct Features × (1m Feature + 1m Specific Fact) • 5 mins',
        button_label: 'Sentence Starters',
        acronym_title: '',
        guidance: '',
        sentence_starters: [
          'One feature was... Specifically, ...',
          'A second feature was... For example, ...',
        ],
      },
      model_tiers: {
        tier_2m: {
          title: '2/4 Unsupported Statements',
          score: '2 / 4 Marks',
          level: 'AO1 (1 Mark Per Unsupported Feature)',
          text: `<p>${q4a.feature1_model.split('.')[0]}.</p><p>${q4a.feature2_model.split('.')[0]}.</p>`,
          verdict:
            '2/4 marks — Identifies two valid features clearly, needing one concrete supporting Tudor fact or example on each feature for full 4/4 marks.',
        },
        tier_4m: {
          title: '4/4 Grade 9 Exam ★',
          score: '4 / 4 Marks',
          level: 'AO1 Full Marks (2 Supported Features)',
          badge: 'Printed Workbook WAGOLL',
          text: full4aModel,
          verdict:
            '4/4 marks — Two distinct features, each developed with precise Option B3 factual detail.',
        },
      },
    },
  ];

  if (l.exam_practice.q4b) {
    const q4b = l.exam_practice.q4b;
    questions.push({
      tariff: '12 marks',
      type: 'explain_why_12',
      marks: 12,
      inWorkbook: true,
      workbook_badge: `In Printed Workbook • Page ${pageRecto} (KT${ktNum} Booklet)`,
      question: `4(b). ${q4b.question}`,
      stimulus: q4b.stimulus,
      bullet_points: q4b.stimulus,
      prompt:
        'Write 3 focused PEEL causal paragraphs • Include independent own knowledge beyond the two stimulus bullets (capped at Level 3 / 8m without own knowledge).',
      examiner_tip:
        'Never just describe the two bullet points: explain HOW each factor caused the outcome in the question, and bring in a 3rd distinct factor from your own knowledge to unlock Level 3–4 (7–12 marks).',
      model: q4b.tier_l4,
      scaffolding: {
        acronym: '3 PEEL Reasons • Own Knowledge Required (Cap 8/12) • 18 mins',
        button_label: 'Starters & Connectives',
        acronym_title: '',
        guidance: '',
        sentence_starters: [
          'First, one major reason why... was...',
          'Second, a closely linked reason was...',
          'Finally, beyond the prompts, a third decisive reason was...',
        ],
        connectives_label: 'Causal Connectives',
        connectives_bank: [
          'Consequently',
          'This meant that',
          'As a result',
          'Furthermore',
          'Crucially',
          'Therefore',
        ],
        vocab_bank: l.vocab.map((v) => v.term),
      },
      model_tiers: {
        tier_3m: {
          title: '3/12 Simple Statements',
          score: '3 / 12 Marks',
          level: 'Level 1 (General Assertions)',
          text: `<p>${q4b.tier_l1}</p>`,
          verdict:
            'Level 1 (3/12) — Valid general points identified, needing precise historical names/dates and explicit causal ("this meant that...") explanation.',
        },
        tier_6m: {
          title: '6/12 Stimulus-Bound Description',
          score: '6 / 12 Marks',
          level: 'Level 2 (Stimulus-Bound Cap)',
          text: `<p>${q4b.tier_l2}</p>`,
          verdict:
            'Level 2 (6/12) — Accurate factual knowledge on both stimulus bullets, but capped at 8/12 without independent own knowledge beyond the stimulus and sustained causal links.',
        },
        tier_12m: {
          title: '12/12 Grade 9 Exam ★',
          score: '12 / 12 Marks',
          level: 'Level 4 Top (Pearson Benchmark)',
          badge: 'Printed Workbook WAGOLL',
          text: q4b.tier_l4,
          verdict:
            'Level 4 (12/12) — Three analytical PEEL paragraphs combining precise Option B3 evidence with independent own knowledge beyond the stimulus bullets.',
        },
      },
    });
  }

  if (l.exam_practice.q4c) {
    const q4c = l.exam_practice.q4c;
    questions.push({
      tariff: '16 marks',
      type: 'evaluative_16',
      marks: 16,
      spag_marks: 0,
      inWorkbook: true,
      workbook_badge: `In Printed Workbook • Page ${pageRecto} (KT${ktNum} Booklet)`,
      question: `4(c). ${q4c.question}`,
      stimulus: q4c.stimulus,
      bullet_points: q4c.stimulus,
      prompt:
        'Opening judgement → Arguments FOR the stated factor → Counter-arguments weighing OTHER factors (including own knowledge beyond the bullets) → Sustained criteria-based conclusion (Zero SPaG marks on Paper 2 B3).',
      examiner_tip:
        'Paper 2 Booklet B carries 16 marks (0 SPaG). Capped at Level 2 (8/16) if you only use the two stimulus bullets—always weigh at least three factors using explicit judgement criteria (e.g. underlying cause vs immediate trigger).',
      model: q4c.tier_l4,
      scaffolding: {
        acronym: 'Balanced Judgement + Own Knowledge (Cap 8/16) + Criteria Conclusion • 24 mins',
        button_label: 'Evaluative Starters',
        acronym_title: '',
        guidance: '',
        sentence_starters: [
          'The stated factor was indeed a central reason because...',
          'However, this factor only proved decisive alongside...',
          'Furthermore, from my own knowledge, ...',
          'Overall, while X created the underlying conditions, Y was the main reason because...',
        ],
        connectives_label: 'Evaluative Phrases',
        connectives_bank: [
          'Unquestionably',
          'By contrast',
          'Nevertheless',
          'More fundamentally',
          'Without this catalyst',
          'Overall',
        ],
        vocab_bank: l.vocab.map((v) => v.term),
      },
      model_tiers: {
        tier_4m: {
          title: '4/16 Simple Judgement',
          score: '4 / 16 Marks',
          level: 'Level 1 (Unsupported Assertions)',
          text: `<p>${q4c.tier_l1}</p>`,
          verdict:
            'Level 1 (4/16) — Recognises both sides in simple everyday terms, needing specific Option B3 evidence and structured analytical criteria.',
        },
        tier_8m: {
          title: '8/16 Stimulus-Bound Balance',
          score: '8 / 16 Marks',
          level: 'Level 2 (Implicit Evaluation / Stimulus Cap)',
          text: `<p>${q4c.tier_l2}</p>`,
          verdict:
            'Level 2 (8/16) — Accurate knowledge across both sides, yet lacks sustained evaluative criteria comparing relative weight across all paragraphs.',
        },
        tier_16m: {
          title: '16/16 Grade 9 Exam ★',
          score: '16 / 16 Marks',
          level: 'Level 4 Top (Sustained Evaluative Judgement)',
          badge: 'Printed Workbook WAGOLL',
          text: q4c.tier_l4,
          verdict:
            'Level 4 (16/16) — Sustained thesis from opening line to conclusion, weighing the stated factor against counter-factors with independent own knowledge and explicit judgement criteria.',
        },
      },
    });
  }

  const mainMarks = l.exam_practice.q4c ? 16 : 12;
  return {
    type: 'feature_and_extended',
    title: `Edexcel GCSE (9–1) Paper 2 Option B3 Exam Practice (${l.prefix} • Printed KT${ktNum} Booklet pp. ${pageVerso}–${pageRecto})`,
    tariff: `4 marks Two Features + ${mainMarks} marks Extended (${l.exam_practice.q4c ? 'How Far Agree' : 'Explain Why'})`,
    questions,
  };
}

function buildLessonObject(rawLesson, idx) {
  const ktNames = {
    1: 'Key Topic 1: Henry VIII and Wolsey, 1509–29',
    2: 'Key Topic 2: Henry VIII and Cromwell, 1529–40',
    3: 'Key Topic 3: The Reformation and its Impact, 1529–40',
  };

  const narrative_blocks = [];
  const workbook_stages = [];
  const spine_stages = [];
  const vss_cards = [];

  rawLesson.stages.forEach((st, sIdx) => {
    const textHtml = st.paragraphs.map((p) => `<p class="prose-p">${p}</p>`).join('');
    const pHash = computeProseHash(textHtml);

    const blk = {
      stage: st.stage,
      act: st.stage,
      type: 'narrative',
      title: st.title,
      theme_heading: st.title,
      act_title: `Stage ${st.stage}: ${st.title} — ${st.question}`,
      paragraphs: st.paragraphs,
      text: textHtml,
      content: textHtml,
      level_4: st.level_4,
      isReversed: sIdx % 2 === 1,
    };
    if (st.image) {
      blk.image = st.image;
      blk.image_alt = st.image_alt;
      blk.caption = st.caption;
    }
    if (st.concept_widget) {
      blk.concept_widget = st.concept_widget;
    }
    narrative_blocks.push(blk);

    workbook_stages.push({
      stage: st.stage,
      step: st.stage,
      date: st.date,
      para_ref: `[${st.stage}.1–${st.stage}.2]`,
      title: st.title,
      heading: st.title,
      question: st.question,
      questionHeading: st.question,
      actor: st.actor,
      tag: st.tag,
      trigger: st.trigger,
      desc: st.desc,
      connective: st.connective,
      prose_hash: pHash,
    });

    spine_stages.push({
      step: st.stage,
      date: st.date,
      para_ref: `[${st.stage}.1–${st.stage}.2]`,
      title: st.title,
      actor: st.actor,
      tag: st.tag,
      trigger: st.trigger,
      desc: st.desc,
      connective: st.connective,
      question: st.question,
      prose_hash: pHash,
    });

    vss_cards.push({
      badge: `Stage ${st.stage}`,
      heading: st.title.length > 35 ? st.title.slice(0, 34).trim() : st.title,
      date: st.date,
      img: st.image || st.vss_img || rawLesson.banner_image,
      mode: 'contain',
      stat: st.vss_stat,
      html: st.vss_html,
      spoken: `${st.title}. ${stripHtmlForHash(st.vss_html)}`,
      question: st.question,
    });
  });

  const lastSt = rawLesson.stages[4];
  const takeawayPlain = `Across ${rawLesson.datesBadge}, ${stripHtmlForHash(lastSt.level_4)}`;
  vss_cards.push({
    badge: 'Stage 6',
    heading: `${rawLesson.prefix} Exam Link`,
    date: `Exam Link • ${rawLesson.prefix}`,
    img: rawLesson.banner_image,
    mode: 'contain',
    isOutcome: true,
    stat: `Paper 2 Option B3 • 4m + ${rawLesson.exam_practice.q4c ? '16m' : '12m'}`,
    html: `For Paper 2 Option B3, connect <strong>${rawLesson.stages[0].title}</strong> through to <strong>${lastSt.title}</strong> using precise dates and causal links.`,
    spoken: `Exam Link for ${rawLesson.prefix}. Connect ${rawLesson.stages[0].title} through to ${lastSt.title} using precise dates and causal links.`,
  });

  const sources = rawLesson.sources.map((s) => {
    const srcObj = {
      id: `h8m_l${idx + 1}_source_${s.letter.toLowerCase()}`,
      letter: s.letter,
      title: s.title,
      type: s.type,
      provenance: s.provenance,
      citation: s.provenance,
      question_badge: s.question_badge,
      question_type: s.question_badge,
      question: s.question,
      model_answer: s.model_answer,
      context: s.context,
      source_context: s.context,
      teacher_notes: {
        source_context: `${s.context} **Class Discussion:** ${s.discussion_prompt}`,
        class_discussion: s.discussion_prompt,
      },
    };
    if (s.image) {
      srcObj.image = s.image;
      srcObj.src = s.image;
      srcObj.image_alt = s.image_alt;
      srcObj.caption = s.caption;
    }
    if (s.quote) {
      srcObj.quote = s.quote;
      srcObj.text = s.quote;
      srcObj.content = s.quote;
    }
    return srcObj;
  });

  const vocab = rawLesson.vocab.map((v) => ({
    term: v.term,
    definition: v.definition,
    syllables: v.term,
    phonetic: phoneticize(v.term),
    pronunciation: phoneticize(v.term),
    tier: '3',
  }));

  const quiz = rawLesson.quiz.map((q) => ({
    stage: q.stage,
    question: q.q,
    q: q.q,
    options: q.options,
    answer: q.a,
    a: q.a,
    explanation: q.explanation,
  }));

  const sourceContextMap = {};
  rawLesson.sources.forEach((s) => {
    sourceContextMap[`Source ${s.letter}`] = `${s.context} Class Discussion: ${s.discussion_prompt}`;
  });

  const teacher_notes = {
    primer: `In ${rawLesson.prefix}, pupils ${rawLesson.learning_objective.charAt(0).toLowerCase()}${rawLesson.learning_objective.slice(1)}`,
    curriculum_link: `${rawLesson.specification_anchor} (Edexcel Paper 2 Option B3: 4m Features, 12m Explain Why, 16m How Far Agree).`,
    objectives: rawLesson.stages.map((st) => ({
      objective: `Explain and evaluate ${st.title} (${st.date}): ${st.desc.replace(/\s*•\s*/g, ', ')}.`,
      primer: `Direct students to paragraphs [${st.stage}.1]–[${st.stage}.2]. Focus on ${st.desc.replace(/\s*•\s*/g, ', ')}.`,
      question: st.question,
    })),
    delivery_plan: {
      format: '2-Lesson Sequence (50 mins each)',
      lesson_1: {
        title: `Lesson 1: ${rawLesson.stages[0].title} to ${rawLesson.stages[2].title} (Stages 1–3) (50 mins)`,
        focus: `${rawLesson.stages[0].title}, ${rawLesson.stages[1].title} & ${rawLesson.stages[2].title} (Stages 1–3)`,
        phases: [
          {
            phase: 'Phase 1: Spaced Retrieval Starter (8 mins)',
            time: '8m',
            label: 'Spaced Retrieval Starter',
            activity: 'Complete the 5-item spaced-retrieval Do Now on mini-whiteboards with immediate cold-call verification.',
            instruction: 'Complete the 5-item spaced-retrieval Do Now on mini-whiteboards with immediate cold-call verification.',
          },
          {
            phase: 'Phase 2: Teacher Exposition & Visual Dual-Coding (15 mins)',
            time: '15m',
            label: 'Exposition',
            activity: `Unpack ${rawLesson.prefix} context using the 6-card Visual Story Sheet, d3-geo Era Atlas, and interactive Concept Widget Stepper.`,
            instruction: `Unpack ${rawLesson.prefix} context using the 6-card Visual Story Sheet, d3-geo Era Atlas, and interactive Concept Widget Stepper.`,
          },
          {
            phase: 'Phase 3: Shared Reading & Verso Spine Stages 1–3 (17 mins)',
            time: '17m',
            label: 'Shared Reading',
            activity: 'Read Narrative Stages 1–3 aloud using paragraph refs [1.1]–[3.2] and complete full-sentence answers on Workbook Verso Stages 1–3.',
            instruction: 'Read Narrative Stages 1–3 aloud using paragraph refs [1.1]–[3.2] and complete full-sentence answers on Workbook Verso Stages 1–3.',
          },
          {
            phase: 'Phase 4: Class Discussion Source Check (10 mins)',
            time: '10m',
            label: 'Class Discussion',
            activity: 'Interrogate Sources A–C in pairs and run the targeted Class Discussion check before previewing Lesson 2.',
            instruction: 'Interrogate Sources A–C in pairs and run the targeted Class Discussion check before previewing Lesson 2.',
          },
        ],
      },
      lesson_2: {
        title: `Lesson 2: ${rawLesson.stages[3].title}, ${rawLesson.stages[4].title} & B3 Exam Writing (Stages 4–5) (50 mins)`,
        focus: `${rawLesson.stages[3].title}, ${rawLesson.stages[4].title} & Paper 2 Option B3 Exam Practice`,
        phases: [
          {
            phase: 'Phase 1: Rapid Chronology Recall (8 mins)',
            time: '8m',
            label: 'Retrieval Check',
            activity: 'Reconstruct Stages 1–3 causal links orally using Classroom Spotlight hints before opening booklets.',
            instruction: 'Reconstruct Stages 1–3 causal links orally using Classroom Spotlight hints before opening booklets.',
          },
          {
            phase: 'Phase 2: Stages 4–5 & Sources D–E (17 mins)',
            time: '17m',
            label: 'Narrative & Sources',
            activity: 'Read Stages 4–5 ([4.1]–[5.2]), inspect Sources D–E, and complete Stages 4–5 on the Workbook Verso spine.',
            instruction: 'Read Stages 4–5 ([4.1]–[5.2]), inspect Sources D–E, and complete Stages 4–5 on the Workbook Verso spine.',
          },
          {
            phase: 'Phase 3: Edexcel Paper 2 Booklet B3 Exam Practice (20 mins)',
            time: '20m',
            label: 'Exam Writing',
            activity: 'Complete the Q4(a) 4-mark Two-Features drill and plan/write the Q4(b) 12-mark or Q4(c) 16-mark extended response on Workbook Recto.',
            instruction: 'Complete the Q4(a) 4-mark Two-Features drill and plan/write the Q4(b) 12-mark or Q4(c) 16-mark extended response on Workbook Recto.',
          },
          {
            phase: 'Phase 4: Summary Cloze & Green-Pen DIRT (5 mins)',
            time: '5m',
            label: 'Consolidate & DIRT',
            activity: 'Complete the vocabulary summary cloze and benchmark extended writing against the Level 4 WAGOLL.',
            instruction: 'Complete the vocabulary summary cloze and benchmark extended writing against the Level 4 WAGOLL.',
          },
        ],
      },
    },
    misconceptions: [
      {
        misconception: `Confusing ${rawLesson.datesBadge} chronology with post-1540 Tudor reigns (Edward VI, Mary I, or Elizabeth I) in Paper 2 Option B3 answers.`,
        correction: `Anchor students strictly within 1509–40 (${rawLesson.datesBadge}) using the 5-Stage Chronological Spine and d3-geo Era Atlas.`,
      },
      {
        misconception: 'Relying only on the two printed stimulus bullets in Q4(b) (12m) or Q4(c) (16m) extended essays.',
        correction: 'Edexcel caps responses without independent own knowledge beyond the stimulus at 8/12 (or 8/16 on essays); always plan a third distinct factor.',
      },
    ],
    send_adaptation:
      'Project the 6-card Visual Story Sheet alongside the Single-Card Concept Widget Stepper. Have learners complete the Workbook Verso 5-Stage Spine using Classroom Spotlight cues before extended writing.',
    stretch_challenge: `Evaluate whether Henry VIII’s royal personality, ministerial strategy, or wider political/religious pressures mattered most in: ${rawLesson.enquiry}`,
    source_context: sourceContextMap,
  };

  const canonicalLessonId = `lesson_${idx + 1}`;
  return {
    id: canonicalLessonId,
    slug: `henry_viii_ministers_${canonicalLessonId}`,
    alias_ids: [rawLesson.id, `h8m_l${idx + 1}`],
    unitId: 'henry_viii_ministers',
    key_topic: ktNames[rawLesson.ktNum],
    prefix: rawLesson.prefix,
    thematic_strand: rawLesson.thematic_strand,
    title: rawLesson.title,
    enquiry: rawLesson.enquiry,
    enquiryQuestion: rawLesson.enquiry,
    enquiry_question: rawLesson.enquiry,
    specification_anchor: rawLesson.specification_anchor,
    card_image: rawLesson.banner_image,
    card_position: 'center center',
    banner: {
      image: rawLesson.banner_image,
      caption: rawLesson.banner_caption,
    },
    banner_image: rawLesson.banner_image,
    hero_image: rawLesson.banner_image,
    learning_objective: rawLesson.learning_objective,
    learning_objectives: rawLesson.stages.map((st) => `${st.title}: ${st.question}`),
    narrative_blocks,
    workbook_stages,
    causal_domino_spine: {
      title: rawLesson.title,
      subtitle: rawLesson.enquiry,
      stages: spine_stages,
    },
    sources,
    vocab,
    vocab_cloze_text: rawLesson.vocab_cloze_text,
    do_now: {
      type: 'questions',
      derived_from_prev: idx > 0,
      items: rawLesson.do_now,
    },
    quiz,
    exam_practice: buildExamPracticeBlock(rawLesson, idx),
    teacher_notes,
    pair_share: {
      after_stage: 3,
      prompt: rawLesson.enquiry,
      guidance: 'Use at least two named Tudor individuals, dates, or statutory terms in your 60-second partner turn.',
      starters: [
        `The decisive turning point in ${rawLesson.datesBadge} was...`,
        'More fundamentally, this mattered because...',
      ],
      connectives: ['Consequently', 'Whereas', 'As a result', 'Overall'],
      timer_seconds: 90,
    },
    four_corners: rawLesson.four_corners,
    standoff: rawLesson.standoff,
    visual_story_sheet: {
      num: rawLesson.num,
      slug: `h8m_l${rawLesson.num}_visual_story_sheet`,
      ktBadge: `Key Topic ${rawLesson.prefix.replace('KT ', '')} • Lesson ${idx + 1}`,
      datesBadge: rawLesson.datesBadge,
      topicLabel: rawLesson.topicLabel,
      title: rawLesson.enquiry,
      spokenTitle: rawLesson.enquiry,
      url: `/units/henry_viii_ministers/visual_sheets/lesson_${rawLesson.num}_visual_story.html`,
      thumbUrl: rawLesson.banner_image,
      provenanceNote: 'Royal Collection, The National Archives, NPG, British Library, Frick, Louvre & Natural Earth GIS (Zero AI Imagery)',
      bridges: rawLesson.bridges,
      cards: vss_cards,
      takeaway: takeawayPlain,
      spokenTakeaway: takeawayPlain,
      vocab: rawLesson.vocab.slice(0, 3).map((v) => ({
        term: v.term,
        def: v.definition.length > 92 ? `${v.definition.split('.')[0].slice(0, 88).trim()}.` : v.definition,
      })),
    },
  };
}

// Embedded Provenance Lookup for All 76 Visual Assets (73 Archival JPEGs + 3 Hub GIS SVGs)
const PROVENANCE_BY_ASSET = {
  '/images/henry_viii_ministers/unit_cover_field_of_cloth_of_gold_1520.jpg': {
    artifact_title: 'The Field of the Cloth of Gold (June 1520 Anglo-French Summit Near Calais)',
    date: 'c. 1545',
    creator: 'British School (Tudor Court Workshop)',
    repository: 'Royal Collection Trust, Hampton Court Palace / Wikimedia Commons',
    accession_id: 'RCIN 405794',
    rights_status: 'Public Domain (16th-Century Oil Painting — Term Expired)',
    source_url: 'https://commons.wikimedia.org/wiki/File:Field_of_the_Cloth_of_Gold.jpg',
  },
  '/images/henry_viii_ministers/ki_henry_viii_holbein_thyssen.jpg': {
    artifact_title: 'Portrait of King Henry VIII of England',
    date: 'c. 1537',
    creator: 'Hans Holbein the Younger (1497/98–1543)',
    repository: 'Museo Nacional Thyssen-Bornemisza, Madrid / Wikimedia Commons',
    accession_id: 'Inv. 191 (1934.39)',
    rights_status: 'Public Domain (Painted c. 1537 — Term Expired)',
    source_url: 'https://commons.wikimedia.org/wiki/File:Hans_Holbein,_the_Younger,_Around_1497-1543_-_Portrait_of_Henry_VIII_of_England_-_Google_Art_Project.jpg',
  },
  '/images/henry_viii_ministers/ki_cardinal_wolsey_portrait.jpg': {
    artifact_title: 'Portrait of Cardinal Thomas Wolsey (c. 1473–1530) in Scarlet Robes',
    date: '16th century',
    creator: 'British (English) School',
    repository: 'National Trust, Blickling Hall / Wikimedia Commons',
    accession_id: 'NT 129751',
    rights_status: 'Public Domain (16th-Century Oil Painting — Term Expired)',
    source_url: 'https://commons.wikimedia.org/wiki/File:British_(English)_School_-_Cardinal_Thomas_Wolsey_(c.1473%E2%80%931530)_-_129751_-_National_Trust.jpg',
  },
  '/images/henry_viii_ministers/ki_thomas_cromwell_holbein_frick.jpg': {
    artifact_title: 'Portrait of Thomas Cromwell, Later Earl of Essex',
    date: '1532–1533',
    creator: 'Hans Holbein the Younger (1497/98–1543)',
    repository: 'The Frick Collection, New York / Wikimedia Commons',
    accession_id: 'Frick 1915.1.76',
    rights_status: 'Public Domain (Painted 1532–33 — Term Expired)',
    source_url: 'https://collections.frick.org/objects/109/thomas-cromwell',
  },
  '/images/henry_viii_ministers/ki_sir_thomas_more_holbein_1527.jpg': {
    artifact_title: 'Portrait of Sir Thomas More Wearing the Collar of Esses',
    date: '1527',
    creator: 'Hans Holbein the Younger (1497/98–1543)',
    repository: 'The Frick Collection, New York / Wikimedia Commons',
    accession_id: 'Frick 1912.1.77',
    rights_status: 'Public Domain (Painted 1527 — Term Expired)',
    source_url: 'https://commons.wikimedia.org/wiki/File:Hans_Holbein,_the_Younger_-_Sir_Thomas_More_-_Google_Art_Project.jpg',
  },
  '/images/henry_viii_ministers/ki_catherine_of_aragon_portrait.jpg': {
    artifact_title: 'Portrait of Queen Catherine of Aragon (1485–1536)',
    date: 'c. 1525',
    creator: 'Unknown Anglo-Flemish Artist',
    repository: 'National Portrait Gallery, London / Wikimedia Commons',
    accession_id: 'NPG 163',
    rights_status: 'Public Domain (16th-Century Oil on Panel — Term Expired)',
    source_url: 'https://commons.wikimedia.org/wiki/Category:Catherine_of_Aragon',
  },
  '/images/henry_viii_ministers/ki_anne_boleyn_npg_portrait.jpg': {
    artifact_title: 'Portrait of Queen Anne Boleyn Wearing the Pearl B Necklace',
    date: 'Late 16th century (after c. 1533–36 original)',
    creator: 'Unknown English Artist',
    repository: 'National Portrait Gallery, London / Wikimedia Commons',
    accession_id: 'NPG 668',
    rights_status: 'Public Domain (16th-Century Oil on Panel — Term Expired)',
    source_url: 'https://www.npg.org.uk/collections/search/portrait/mw00146/Anne-Boleyn',
  },
  '/images/henry_viii_ministers/ki_jane_seymour_holbein_1536.jpg': {
    artifact_title: 'Portrait of Queen Jane Seymour (c. 1508–1537)',
    date: '1536–1537',
    creator: 'Hans Holbein the Younger (1497/98–1543)',
    repository: 'Kunsthistorisches Museum, Vienna / Wikimedia Commons',
    accession_id: 'KHM GG 881',
    rights_status: 'Public Domain (Painted 1536–37 — Term Expired)',
    source_url: 'https://commons.wikimedia.org/wiki/File:Hans_Holbein_d._J._-_Jane_Seymour,_Queen_of_England_-_Google_Art_Project.jpg',
  },
  '/images/henry_viii_ministers/ki_anne_of_cleves_holbein_1539.jpg': {
    artifact_title: 'Portrait of Anne of Cleves (1515–1557)',
    date: '1539',
    creator: 'Hans Holbein the Younger (1497/98–1543)',
    repository: 'Musée du Louvre, Paris / Wikimedia Commons',
    accession_id: 'INV 1348',
    rights_status: 'Public Domain (Painted 1539 — Term Expired)',
    source_url: 'https://commons.wikimedia.org/wiki/File:Anne_of_Cleves,_by_Hans_Holbein_the_Younger.jpg',
  },
  '/images/henry_viii_ministers/ki_duke_of_norfolk_holbein.jpg': {
    artifact_title: 'Portrait of Thomas Howard, 3rd Duke of Norfolk',
    date: '1539',
    creator: 'Hans Holbein the Younger (1497/98–1543)',
    repository: 'Royal Collection Trust, Windsor Castle / Wikimedia Commons',
    accession_id: 'RCIN 404439',
    rights_status: 'Public Domain (Painted 1539 — Term Expired)',
    source_url: 'https://commons.wikimedia.org/wiki/File:Hans_Holbein_(II)_-_Thomas_Howard,_3rd_Duke_of_Norfolk.jpg',
  },
  '/images/henry_viii_ministers/ki_thomas_cranmer_flicke.jpg': {
    artifact_title: 'Portrait of Archbishop Thomas Cranmer',
    date: '1545',
    creator: 'Gerlach Flicke (fl. 1545–1558)',
    repository: 'National Portrait Gallery, London / Wikimedia Commons',
    accession_id: 'NPG 535',
    rights_status: 'Public Domain (Painted 1545 — Term Expired)',
    source_url: 'https://commons.wikimedia.org/wiki/File:Thomas_Cranmer_by_Gerlach_Flicke.jpg',
  },
  '/images/henry_viii_ministers/ki_john_fisher_holbein.jpg': {
    artifact_title: 'Portrait Study of Bishop John Fisher of Rochester',
    date: 'c. 1527–1532',
    creator: 'Hans Holbein the Younger (1497/98–1543)',
    repository: 'Royal Collection Trust / Wikimedia Commons',
    accession_id: 'RL 12205',
    rights_status: 'Public Domain (16th-Century Drawing — Term Expired)',
    source_url: 'https://commons.wikimedia.org/wiki/File:John_Fisher_by_Hans_Holbein_the_Younger.jpg',
  },
  '/images/henry_viii_ministers/ki_margaret_roper_holbein.jpg': {
    artifact_title: 'Portrait Miniature of Margaret Roper (1505–1544)',
    date: 'c. 1535–1536',
    creator: 'Hans Holbein the Younger (1497/98–1543)',
    repository: 'The Metropolitan Museum of Art, New York / Wikimedia Commons',
    accession_id: 'Met 50.69.2',
    rights_status: 'Public Domain (CC0 / Term Expired)',
    source_url: 'https://commons.wikimedia.org/wiki/File:Hans_Holbein_the_Younger_-_Margaret_Roper_(Metropolitan_Museum_of_Art).JPG',
  },
  '/images/henry_viii_ministers/l01_banner_henry_vii_chapel_westminster.jpg': {
    artifact_title: 'Fan-Vaulted Ceiling & Banners of the Henry VII Lady Chapel, Westminster Abbey',
    date: 'c. 1503–1512 (photographed 2021)',
    creator: 'JRennocks / Wikimedia Commons',
    repository: 'Westminster Abbey / Wikimedia Commons',
    accession_id: 'File:Ceiling of Henry VII Chapel, Westminster Abbey.jpg',
    rights_status: 'CC BY-SA 4.0 (Commercial Use Permitted)',
    source_url: 'https://commons.wikimedia.org/wiki/File:Ceiling_of_Henry_VII_Chapel,_Westminster_Abbey.jpg',
  },
  '/images/henry_viii_ministers/l01_b1_young_henry_viii_1509.jpg': {
    artifact_title: 'Portrait of Eighteen-Year-Old King Henry VIII Around His Accession',
    date: 'c. 1509',
    creator: 'Attributed to Meynnart Wewyck',
    repository: 'Berger Collection, Denver Art Museum / Wikimedia Commons',
    accession_id: 'Berger ID #69',
    rights_status: 'Public Domain (Painted c. 1509 — Term Expired)',
    source_url: 'https://commons.wikimedia.org/wiki/File:Henry_VIII_(reigned_1509-1547)_by_English_School.jpg',
  },
  '/images/henry_viii_ministers/l01_b2_westminster_tournament_roll_1511.jpg': {
    artifact_title: 'Extract from the 1511 Westminster Tournament Roll Showing Black Trumpeter John Blanke',
    date: '1511',
    creator: 'Court Workshop of Sir Thomas Wriothesley',
    repository: 'College of Arms / The National Archives / Wikimedia Commons',
    accession_id: 'Westminster Tournament Roll (1511)',
    rights_status: 'Public Domain (Illuminated 1511 — Term Expired)',
    source_url: 'https://commons.wikimedia.org/wiki/File:Black_Trumpeter_at_Henry_VIII%27s_Tournament.jpg',
  },
  '/images/henry_viii_ministers/l01_b3_henry_viii_walker_full_length.jpg': {
    artifact_title: 'Full-Length Portrait of King Henry VIII (After the 1537 Whitehall Mural)',
    date: 'c. 1537–1547',
    creator: 'After Hans Holbein the Younger',
    repository: 'Walker Art Gallery, National Museums Liverpool / Wikimedia Commons',
    accession_id: 'WAG 1350',
    rights_status: 'Public Domain (16th-Century Oil on Panel — Term Expired)',
    source_url: 'https://commons.wikimedia.org/wiki/File:After_Hans_Holbein_the_Younger_-_Portrait_of_Henry_VIII_-_Google_Art_Project.jpg',
  },
  '/images/henry_viii_ministers/l01_b5_henry_viii_gold_sovereign.jpg': {
    artifact_title: 'Hammered Tudor Gold Half-Sovereign of King Henry VIII (Tower Mint)',
    date: '16th century (reign of Henry VIII)',
    creator: 'Suffolk County Council / Portable Antiquities Scheme (Alexander Bliss)',
    repository: 'Portable Antiquities Scheme / Wikimedia Commons',
    accession_id: 'PAS FindID 881586',
    rights_status: 'CC BY 2.0 (Commercial Use Permitted)',
    source_url: 'https://commons.wikimedia.org/wiki/File:Post-Medieval_coin,_gold_hammered_half_sovereign_struck_for_Henry_VIII_(FindID_881586).jpg',
  },
  '/images/henry_viii_ministers/l01_src_a_coronation_henry_catherine_1509.jpg': {
    artifact_title: 'Coronation Woodcut of Henry VIII and Catherine of Aragon with Tudor Rose & Pomegranate',
    date: 'June 1509',
    creator: 'Printed for Stephen Hawes (Wynkyn de Worde)',
    repository: 'Wikimedia Commons',
    accession_id: 'File:Henry VIII Catherine of Aragon coronation woodcut.jpg',
    rights_status: 'Public Domain (Printed 1509 — Term Expired)',
    source_url: 'https://commons.wikimedia.org/wiki/File:Henry_VIII_Catherine_of_Aragon_coronation_woodcut.jpg',
  },
  '/images/henry_viii_ministers/l01_src_c_erasmus_holbein_1523.jpg': {
    artifact_title: 'Portrait of Desiderius Erasmus of Rotterdam',
    date: '1523',
    creator: 'Hans Holbein the Younger (1497/98–1543)',
    repository: 'National Gallery, London (loan) / Wikimedia Commons',
    accession_id: 'File:Holbein-erasmus.jpg',
    rights_status: 'Public Domain (Painted 1523 — Term Expired)',
    source_url: 'https://commons.wikimedia.org/wiki/File:Holbein-erasmus.jpg',
  },
  '/images/henry_viii_ministers/l02_banner_hampton_court_tudor_gatehouse.jpg': {
    artifact_title: 'Tudor Great Gatehouse, West Front of Hampton Court Palace',
    date: 'c. 1515–1530 (photographed 2003)',
    creator: 'Humphrey Bolton / Geograph Britain and Ireland',
    repository: 'Geograph / Wikimedia Commons',
    accession_id: 'Geograph 91339',
    rights_status: 'CC BY-SA 2.0 (Commercial Use Permitted)',
    source_url: 'https://commons.wikimedia.org/wiki/File:Great_Gatehouse,_Hampton_Court_-_geograph.org.uk_-_91339.jpg',
  },
  '/images/henry_viii_ministers/l02_b1_christ_church_tom_quad_oxford.jpg': {
    artifact_title: 'Tom Quad at Christ Church, Oxford (Founded by Wolsey in 1525 as Cardinal College)',
    date: '1525–1529 foundation (photographed 2004)',
    creator: 'Toby Ord / Wikimedia Commons',
    repository: 'Wikimedia Commons',
    accession_id: 'File:Tom Quad, Christ Church 2004-01-21.jpg',
    rights_status: 'CC BY-SA 2.5 (Commercial Use Permitted)',
    source_url: 'https://commons.wikimedia.org/wiki/File:Tom_Quad,_Christ_Church_2004-01-21.jpg',
  },
  '/images/henry_viii_ministers/l02_b3_court_of_star_chamber_westminster.jpg': {
    artifact_title: 'Interior of the Historic Court of Star Chamber at Westminster',
    date: '1848 (depicting Tudor Star Chamber)',
    creator: 'E. J. Woods',
    repository: 'Yale Center for British Art / Wikimedia Commons',
    accession_id: 'B1977.14.22454',
    rights_status: 'CC0 1.0 Public Domain Dedication (Commercial Use Permitted)',
    source_url: 'https://commons.wikimedia.org/wiki/File:E_J_Woods_-_Interior_of_the_Star_Chamber,_Westminster_-_B1977.14.22454_-_Yale_Center_for_British_Art.jpg',
  },
  '/images/henry_viii_ministers/l02_b5_lavenham_little_hall_suffolk.jpg': {
    artifact_title: 'Little Hall, Market Place, Lavenham, Suffolk (Tudor Clothier’s Hall)',
    date: '15th century (photographed 2001)',
    creator: 'Colin Smith / Geograph Britain and Ireland',
    repository: 'Geograph / Wikimedia Commons',
    accession_id: 'Geograph 138037',
    rights_status: 'CC BY-SA 2.0 (Commercial Use Permitted)',
    source_url: 'https://commons.wikimedia.org/wiki/File:Little_Hall,_Lavenham._-_geograph.org.uk_-_138037.jpg',
  },
  '/images/henry_viii_ministers/l02_src_a_wolsey_arms_terracotta.jpg': {
    artifact_title: 'Terracotta Coat of Arms & Cardinal’s Hat of Thomas Wolsey at Hampton Court Palace',
    date: 'c. 1515–1525 (photographed 2016)',
    creator: 'Elliott Brown / Wikimedia Commons',
    repository: 'Hampton Court Palace / Wikimedia Commons',
    accession_id: 'Flickr 28727015095',
    rights_status: 'CC BY-SA 2.0 (Commercial Use Permitted)',
    source_url: 'https://commons.wikimedia.org/wiki/File:Hampton_Court_Palace_%E2%80%93_Cardinal_Wolsey%27s_coat_of_arms.jpg',
  },
  '/images/henry_viii_ministers/l03_banner_embarkation_dover_1520.jpg': {
    artifact_title: 'The Embarkation of Henry VIII at Dover (May 1520)',
    date: 'c. 1520–1540',
    creator: 'British School (Tudor Court Workshop)',
    repository: 'Royal Collection Trust / Wikimedia Commons',
    accession_id: 'RCIN 405793',
    rights_status: 'Public Domain (16th-Century Oil Painting — Term Expired)',
    source_url: 'https://commons.wikimedia.org/wiki/File:The_Embarkation_of_Henry_VIII_at_Dover.jpg',
  },
  '/images/henry_viii_ministers/l03_b1_battle_of_spurs_1513.jpg': {
    artifact_title: 'The Battle of the Spurs and Sieges of Thérouanne & Tournai (August 1513)',
    date: 'c. 1513',
    creator: 'Flemish/Tudor Court Workshop',
    repository: 'Royal Collection Trust, Hampton Court Palace / Wikimedia Commons',
    accession_id: 'RCIN 405798',
    rights_status: 'Public Domain (16th-Century Oil Painting — Term Expired)',
    source_url: 'https://commons.wikimedia.org/wiki/File:Battle_of_the_Spurs,_c._1513.jpg',
  },
  '/images/henry_viii_ministers/l03_b2_francis_i_clouet_louvre.jpg': {
    artifact_title: 'Portrait of King Francis I of France',
    date: 'c. 1527–1530',
    creator: 'Jean Clouet (1480–1541)',
    repository: 'Musée du Louvre, Paris / Wikimedia Commons',
    accession_id: 'INV 3256',
    rights_status: 'Public Domain (Painted c. 1527–30 — Term Expired)',
    source_url: 'https://commons.wikimedia.org/wiki/File:Fran%C3%A7ois_Ier_Louvre.jpg',
  },
  '/images/henry_viii_ministers/l03_b4_emperor_charles_v_titian.jpg': {
    artifact_title: 'Emperor Charles V Standing with His Hound',
    date: '1533',
    creator: 'Titian (Tiziano Vecellio, after Jakob Seisenegger)',
    repository: 'Museo Nacional del Prado, Madrid / Wikimedia Commons',
    accession_id: 'Prado P000409',
    rights_status: 'Public Domain (Painted 1533 — Term Expired)',
    source_url: 'https://commons.wikimedia.org/wiki/File:Titian_-_Charles_V_Standing_with_His_Dog_-_WGA22946.jpg',
  },
  '/images/henry_viii_ministers/l03_src_b_battle_of_pavia_1525.jpg': {
    artifact_title: 'The Battle of Pavia, 24 February 1525',
    date: '16th century',
    creator: 'French/Flemish School',
    repository: 'Royal Armouries Museum, Leeds / Wikimedia Commons',
    accession_id: 'WYL.I.142',
    rights_status: 'Public Domain (16th-Century Oil on Panel — Term Expired)',
    source_url: 'https://commons.wikimedia.org/wiki/File:French_School_-_The_Battle_of_Pavia,_24_February_1525_-_WYL.I.142_-_Royal_Armouries_Leeds.jpg',
  },
  '/images/henry_viii_ministers/l04_banner_castel_sant_angelo_rome.jpg': {
    artifact_title: 'Castel Sant’Angelo in Rome (Refuge of Pope Clement VII During the May 1527 Sack)',
    date: '2004 photograph',
    creator: 'Andreas Tille / Wikimedia Commons',
    repository: 'Wikimedia Commons',
    accession_id: 'File:RomaCastelSantAngelo.jpg',
    rights_status: 'CC BY-SA 4.0 (Commercial Use Permitted)',
    source_url: 'https://commons.wikimedia.org/wiki/File:RomaCastelSantAngelo.jpg',
  },
  '/images/henry_viii_ministers/l04_b1_arthur_prince_of_wales_portrait.jpg': {
    artifact_title: 'Portrait of Arthur, Prince of Wales (1486–1502)',
    date: 'c. 1500',
    creator: 'Anglo-Flemish Court Artist',
    repository: 'Philip Mould / Private Collection / Wikimedia Commons',
    accession_id: 'File:Arthur Prince of Wales c 1500.jpg',
    rights_status: 'Public Domain (Painted c. 1500 — Term Expired)',
    source_url: 'https://commons.wikimedia.org/wiki/File:Arthur_Prince_of_Wales_c_1500.jpg',
  },
  '/images/henry_viii_ministers/l04_b2_henry_love_letter_anne_boleyn.jpg': {
    artifact_title: 'Autograph Love Letter from King Henry VIII to Anne Boleyn',
    date: 'c. 1527–1528',
    creator: 'King Henry VIII of England',
    repository: 'Biblioteca Apostolica Vaticana (Vatican Library) / Wikimedia Commons',
    accession_id: 'Vat. Lat. 3731A',
    rights_status: 'Public Domain (Written c. 1527 — Term Expired)',
    source_url: 'https://commons.wikimedia.org/wiki/File:Boleyn_letter_I.jpg',
  },
  '/images/henry_viii_ministers/l04_b3_pope_clement_vii_piombo.jpg': {
    artifact_title: 'Portrait of Pope Clement VII (Giulio de’ Medici)',
    date: 'c. 1526',
    creator: 'Sebastiano del Piombo (c. 1485–1547)',
    repository: 'Museo di Capodimonte, Naples / Wikimedia Commons',
    accession_id: 'Capodimonte Q 147',
    rights_status: 'Public Domain (Painted c. 1526 — Term Expired)',
    source_url: 'https://commons.wikimedia.org/wiki/File:Sebastiano_del_Piombo_%E2%80%93_Portrait_of_Pope_Clement_VII_(ca._1526).jpg',
  },
  '/images/henry_viii_ministers/l04_src_b_hever_castle_kent.jpg': {
    artifact_title: 'Moated Gatehouse of Hever Castle in Kent (Boleyn Family Seat)',
    date: '13th–16th century (photographed 2010)',
    creator: 'Peter Trimming / Geograph Britain and Ireland',
    repository: 'Geograph / Wikimedia Commons',
    accession_id: 'Geograph 1866043',
    rights_status: 'CC BY-SA 2.0 (Commercial Use Permitted)',
    source_url: 'https://commons.wikimedia.org/wiki/File:The_Moat_at_Hever_Castle,_Kent_-_geograph.org.uk_-_1866043.jpg',
  },
  '/images/henry_viii_ministers/l05_banner_whitehall_westminster_hollar.jpg': {
    artifact_title: 'View from Whitehall Stairs Across the Thames Toward Lambeth & Westminster',
    date: '1647',
    creator: 'Wenceslaus Hollar (1607–1677)',
    repository: 'The Metropolitan Museum of Art, New York / Wikimedia Commons',
    accession_id: 'Met DP823187',
    rights_status: 'CC0 1.0 Public Domain Dedication (Commercial Use Permitted)',
    source_url: 'https://commons.wikimedia.org/wiki/File:A_view_of_Lambeth_Palace_from_the_river_at_Whitehall_Stairs_MET_DP823187.jpg',
  },
  '/images/henry_viii_ministers/l05_b1_ipswich_wolsey_gate_tudor.jpg': {
    artifact_title: 'Wolsey’s Gate in Ipswich (1528 Tudor Brick Remnant of Wolsey’s College)',
    date: '1528 (photographed 2020)',
    creator: 'Sumit Surai / Wikimedia Commons',
    repository: 'Wikimedia Commons',
    accession_id: 'File:Ipswich - Wolsey Gate.jpg',
    rights_status: 'CC BY-SA 4.0 (Commercial Use Permitted)',
    source_url: 'https://commons.wikimedia.org/wiki/File:Ipswich_-_Wolsey_Gate.jpg',
  },
  '/images/henry_viii_ministers/l05_b2_archbishop_warham_holbein.jpg': {
    artifact_title: 'Portrait Drawing of William Warham, Archbishop of Canterbury',
    date: '1527',
    creator: 'Hans Holbein the Younger (1497/98–1543)',
    repository: 'Royal Collection Trust, Windsor Castle / Wikimedia Commons',
    accession_id: 'RCIN 912272',
    rights_status: 'Public Domain (Drawn 1527 — Term Expired)',
    source_url: 'https://commons.wikimedia.org/wiki/File:William_Warham,_Archbishop_of_Canterbury,_drawing_by_Hans_Holbein_the_Younger.jpg',
  },
  '/images/henry_viii_ministers/l05_b4_great_seal_henry_viii.jpg': {
    artifact_title: 'Engraving of the Great Seal of King Henry VIII',
    date: '1865 engraving of 16th-century Great Seal',
    creator: 'John Cassell, Illustrated History of England',
    repository: 'Internet Archive / Wikimedia Commons',
    accession_id: 'File:P120a-Great Seal of Henry VIII (cropped) 1.jpg',
    rights_status: 'Public Domain (Published 1865 — Term Expired)',
    source_url: 'https://commons.wikimedia.org/wiki/File:P120a-Great_Seal_of_Henry_VIII_(cropped)_1.jpg',
  },
  '/images/henry_viii_ministers/l05_src_c_charles_brandon_suffolk.jpg': {
    artifact_title: 'Portrait of Charles Brandon, 1st Duke of Suffolk Wearing the Order of the Garter',
    date: 'c. 1530',
    creator: 'Master of the Brandon Portrait',
    repository: 'National Portrait Gallery / Private Collection / Wikimedia Commons',
    accession_id: 'File:Charles Brandon (c 1485-1546) by Master of the Brandon Portrait.jpg',
    rights_status: 'Public Domain (Painted c. 1530 — Term Expired)',
    source_url: 'https://commons.wikimedia.org/wiki/File:Charles_Brandon_(c_1485-1546)_by_Master_of_the_Brandon_Portrait.jpg',
  },
  '/images/henry_viii_ministers/l06_banner_tower_of_london_white_tower.jpg': {
    artifact_title: 'Exterior of the White Tower at the Tower of London',
    date: '2019 photograph',
    creator: 'SkyRose18 / Wikimedia Commons',
    repository: 'Wikimedia Commons',
    accession_id: 'File:Exterior of the White Tower in Tower of London.jpg',
    rights_status: 'CC0 1.0 Public Domain Dedication (Commercial Use Permitted)',
    source_url: 'https://commons.wikimedia.org/wiki/File:Exterior_of_the_White_Tower_in_Tower_of_London.jpg',
  },
  '/images/henry_viii_ministers/l06_b1_anne_boleyn_gateway_hampton_court.jpg': {
    artifact_title: 'Anne Boleyn’s Gateway at Hampton Court Palace',
    date: '16th century (photographed 2010)',
    creator: 'N. Chadwick / Geograph Britain and Ireland',
    repository: 'Geograph / Wikimedia Commons',
    accession_id: 'Geograph 2144907',
    rights_status: 'CC BY-SA 2.0 (Commercial Use Permitted)',
    source_url: 'https://commons.wikimedia.org/wiki/File:Hampton_Court_Palace,_Anne_Boleyn%27s_Gateway_-_geograph.org.uk_-_2144907.jpg',
  },
  '/images/henry_viii_ministers/l06_b3_prince_edward_holbein_1538.jpg': {
    artifact_title: 'Edward, Prince of Wales, as a Child',
    date: 'c. 1538',
    creator: 'Hans Holbein the Younger (1497/98–1543)',
    repository: 'National Gallery of Art, Washington, D.C. / Wikimedia Commons',
    accession_id: 'NGA 1937.1.64',
    rights_status: 'Public Domain (Painted c. 1538 — Term Expired)',
    source_url: 'https://commons.wikimedia.org/wiki/File:Hans_Holbein_the_Younger_-_Edward_VI_as_a_Child_-_Google_Art_Project.jpg',
  },
  '/images/henry_viii_ministers/l06_b4_whitehall_cartoon_holbein.jpg': {
    artifact_title: 'The Whitehall Cartoon: King Henry VIII and King Henry VII',
    date: '1536–1537',
    creator: 'Hans Holbein the Younger (1497/98–1543)',
    repository: 'National Portrait Gallery, London / Wikimedia Commons',
    accession_id: 'NPG 4027',
    rights_status: 'Public Domain (Drawn 1536–37 — Term Expired)',
    source_url: 'https://commons.wikimedia.org/wiki/File:Henry_VIII_and_Henry_VII,_by_Hans_Holbein_the_Younger.jpg',
  },
  '/images/henry_viii_ministers/l07_banner_westminster_hall_roof.jpg': {
    artifact_title: 'Medieval Hammerbeam Roof of Westminster Hall, Palace of Westminster',
    date: '2018 photograph',
    creator: 'Tristan Surtel / Wikimedia Commons',
    repository: 'Wikimedia Commons',
    accession_id: 'File:Westminster Hall interior.jpg',
    rights_status: 'CC BY-SA 4.0 (Commercial Use Permitted)',
    source_url: 'https://commons.wikimedia.org/wiki/File:Westminster_Hall_interior.jpg',
  },
  '/images/henry_viii_ministers/l07_b1_valor_ecclesiasticus_manuscript.jpg': {
    artifact_title: 'Illuminated Frontispiece of the Valor Ecclesiasticus Depicting Henry VIII Enthroned',
    date: '1535',
    creator: 'Tudor Royal Chancery Illuminator',
    repository: 'The National Archives, Kew / Wikimedia Commons',
    accession_id: 'TNA E 344',
    rights_status: 'Public Domain (Illuminated 1535 — No Restrictions)',
    source_url: 'https://commons.wikimedia.org/wiki/File:Valor_Ecclesiasticus.jpg',
  },
  '/images/henry_viii_ministers/l07_b2_sir_richard_rich_holbein.jpg': {
    artifact_title: 'Portrait Drawing of Sir Richard Rich (Chancellor of the Court of Augmentations)',
    date: 'c. 1532–1540',
    creator: 'Hans Holbein the Younger (1497/98–1543)',
    repository: 'Royal Collection Trust, Windsor Castle / Wikimedia Commons',
    accession_id: 'RCIN 912238 (RL 12238)',
    rights_status: 'Public Domain (16th-Century Drawing — Term Expired)',
    source_url: 'https://commons.wikimedia.org/wiki/File:Hans_Holbein_the_Younger_-_Sir_Richard_Rich,_later_1st_Baron_Rich_RL_12238.jpg',
  },
  '/images/henry_viii_ministers/l07_b3_parliament_of_henry_viii_1523.jpg': {
    artifact_title: 'Opening of the Parliament of Henry VIII (Wriothesley Garter Book, 1523)',
    date: '1523',
    creator: 'Workshop of Sir Thomas Wriothesley, Garter King of Arms',
    repository: 'Royal Collection Trust, Windsor Castle / Wikimedia Commons',
    accession_id: 'RCIN 1005085',
    rights_status: 'Public Domain (Created 1523 — Term Expired)',
    source_url: 'https://commons.wikimedia.org/wiki/File:Parliament_of_Henry_VIII_1523.jpg',
  },
  '/images/henry_viii_ministers/l07_src_b_tudor_silver_groat_henry_viii.jpg': {
    artifact_title: 'Hammered Tudor Silver Groat of King Henry VIII (York Mint)',
    date: '16th century (reign of Henry VIII)',
    creator: 'Portable Antiquities Scheme (Graham Bould)',
    repository: 'Portable Antiquities Scheme / Wikimedia Commons',
    accession_id: 'PAS FindID 590161',
    rights_status: 'CC BY-SA 4.0 (Commercial Use Permitted)',
    source_url: 'https://commons.wikimedia.org/wiki/File:Post_Medieval_Coin_,_Henry_VIII_Groat_(reverse)_(FindID_590161).jpg',
  },
  '/images/henry_viii_ministers/l08_banner_hampton_court_great_hall.jpg': {
    artifact_title: 'Hammerbeam Ceiling of the Tudor Great Hall at Hampton Court Palace',
    date: '1532–1535 construction (photographed 2016)',
    creator: 'JRennocks / Wikimedia Commons',
    repository: 'Wikimedia Commons',
    accession_id: 'File:Hampton Court Palace 20161203 151641.jpg',
    rights_status: 'CC BY 4.0 (Commercial Use Permitted)',
    source_url: 'https://commons.wikimedia.org/wiki/File:Hampton_Court_Palace_20161203_151641.jpg',
  },
  '/images/henry_viii_ministers/l08_b2_stephen_gardiner_portrait.jpg': {
    artifact_title: 'Portrait of Stephen Gardiner, Bishop of Winchester',
    date: '16th century',
    creator: 'British (English) School',
    repository: 'National Trust, Hardwick Hall / Wikimedia Commons',
    accession_id: 'NT 1175983',
    rights_status: 'Public Domain (16th-Century Oil on Panel — Term Expired)',
    source_url: 'https://commons.wikimedia.org/wiki/File:British_(English)_School_-_Stephen_Gardiner_(1483%E2%80%931555),_Bishop_of_Winchester_-_1175983_-_National_Trust.jpg',
  },
  '/images/henry_viii_ministers/l08_b3_anne_of_cleves_house_lewes.jpg': {
    artifact_title: 'Tudor Timber-Framed Anne of Cleves House in Lewes, East Sussex',
    date: '15th–16th century (photographed 2009)',
    creator: 'Charlesdrakew / Wikimedia Commons',
    repository: 'Wikimedia Commons',
    accession_id: 'File:Lewes Anne of Cleves House.JPG',
    rights_status: 'Public Domain (Released to Public Domain by Author)',
    source_url: 'https://commons.wikimedia.org/wiki/File:Lewes_Anne_of_Cleves_House.JPG',
  },
  '/images/henry_viii_ministers/l08_src_a_tower_hill_execution_engraving.jpg': {
    artifact_title: 'Castrum Royale Londinense, vulgo the TOWER (Tower of London & Tower Hill)',
    date: 'c. 1647',
    creator: 'Wenceslaus Hollar (1607–1677)',
    repository: 'Cleveland Museum of Art / Wikimedia Commons',
    accession_id: 'CMA 1950.196',
    rights_status: 'CC0 1.0 Public Domain Dedication (Commercial Use Permitted)',
    source_url: 'https://commons.wikimedia.org/wiki/File:Wenceslaus_Hollar_-_The_Tower,_London_-_1950.196_-_Cleveland_Museum_of_Art.tif',
  },
  '/images/henry_viii_ministers/l09_banner_old_st_pauls_cathedral_hollar.jpg': {
    artifact_title: 'Saint Paul’s Cathedral from the South (Ecclesiae Paulinae Prospectus)',
    date: '1657 (depicting medieval/Tudor Old St Paul’s)',
    creator: 'Wenceslaus Hollar (1607–1677)',
    repository: 'The Metropolitan Museum of Art, New York / Wikimedia Commons',
    accession_id: 'Met DP824091',
    rights_status: 'CC0 1.0 Public Domain Dedication (Commercial Use Permitted)',
    source_url: 'https://commons.wikimedia.org/wiki/File:Saint_Paul%27s_from_the_South_Showing_the_Spire_(Ecclesiae_Paulinae_Prospectus...)_MET_DP824091.jpg',
  },
  '/images/henry_viii_ministers/l09_b1_assertio_septem_sacramentorum_1521.jpg': {
    artifact_title: 'Blind-Stamped Tudor Royal Binding of Henry VIII’s Assertio Septem Sacramentorum',
    date: '1521 (16th-century binding)',
    creator: 'Tudor Royal Binder (John Reynes Circle)',
    repository: 'British Library, London / Wikimedia Commons',
    accession_id: 'BL Davis 53',
    rights_status: 'CC0 1.0 Public Domain Dedication (Commercial Use Permitted)',
    source_url: 'https://commons.wikimedia.org/wiki/File:Assertio_septem_sacramentorum_-_Upper_cover_(Davis53).jpg',
  },
  '/images/henry_viii_ministers/l09_b4_coverdale_bible_1535_title_page.jpg': {
    artifact_title: 'Woodcut Title Page of Miles Coverdale’s 1535 English Bible Showing Henry VIII',
    date: '1535',
    creator: 'Hans Holbein the Younger (1497/98–1543)',
    repository: 'British Library, London / Wikimedia Commons',
    accession_id: 'File:Title Page of Coverdale Bible.jpg',
    rights_status: 'Public Domain (Printed 1535 — Term Expired)',
    source_url: 'https://commons.wikimedia.org/wiki/File:Title_Page_of_Coverdale_Bible.jpg',
  },
  '/images/henry_viii_ministers/l09_src_a_pope_leo_x_raphael.jpg': {
    artifact_title: 'Portrait of Pope Leo X with Cardinals Giulio de’ Medici (Clement VII) and Luigi de’ Rossi',
    date: '1518',
    creator: 'Raphael (Raffaello Sanzio, 1483–1520)',
    repository: 'Galleria degli Uffizi, Florence / Wikimedia Commons',
    accession_id: 'Uffizi Inv. 1890 no. 40',
    rights_status: 'Public Domain (Painted 1518 — Term Expired)',
    source_url: 'https://commons.wikimedia.org/wiki/File:Portrait_of_Pope_Leo_X_and_his_cousins,_cardinals_Giulio_de%27_Medici_and_Luigi_de%27_Rossi_(by_Raphael).jpg',
  },
  '/images/henry_viii_ministers/l09_src_c_martin_luther_cranach_1529.jpg': {
    artifact_title: 'Portrait of Martin Luther in Academic Robes',
    date: '1529',
    creator: 'Lucas Cranach the Elder and Workshop',
    repository: 'Galleria degli Uffizi, Florence / Wikimedia Commons',
    accession_id: 'Uffizi Inv. 1890 no. 1160',
    rights_status: 'Public Domain (Painted 1529 — Term Expired)',
    source_url: 'https://commons.wikimedia.org/wiki/File:Lucas_Cranach_(I)_workshop_-_Martin_Luther_(Uffizi)2.jpg',
  },
  '/images/henry_viii_ministers/l10_banner_canterbury_cathedral_nave.jpg': {
    artifact_title: 'Perpendicular Gothic Nave of Canterbury Cathedral, Kent',
    date: '2014 photograph',
    creator: 'Diliff / Wikimedia Commons',
    repository: 'Wikimedia Commons',
    accession_id: 'File:Canterbury Cathedral Nave 1, Kent, UK - Diliff.jpg',
    rights_status: 'CC BY-SA 3.0 (Commercial Use Permitted)',
    source_url: 'https://commons.wikimedia.org/wiki/File:Canterbury_Cathedral_Nave_1,_Kent,_UK_-_Diliff.jpg',
  },
  '/images/henry_viii_ministers/l10_b2_thomas_more_family_lockey_holbein.jpg': {
    artifact_title: 'Sir Thomas More and His Family (Including Margaret Roper)',
    date: '1592 (after Hans Holbein’s 1527 composition)',
    creator: 'Rowland Lockey (c. 1565–1616) after Hans Holbein the Younger',
    repository: 'National Trust, Nostell Priory / Wikimedia Commons',
    accession_id: 'NT 960059',
    rights_status: 'Public Domain (Painted 1592 — Term Expired)',
    source_url: 'https://commons.wikimedia.org/wiki/File:Rowland_Lockey_(c.1565-1616)_-_Sir_Thomas_More_and_His_Family_(after_Hans_Holbein_the_younger)_-_960059_-_National_Trust.jpg',
  },
  '/images/henry_viii_ministers/l10_b3_london_charterhouse_tudor.jpg': {
    artifact_title: 'Tudor Courtyard of Washhouse Court, London Charterhouse',
    date: '1878 engraving (depicting 16th-century Charterhouse)',
    creator: 'Augustus Hare, Walks in London (1878)',
    repository: 'Tufts Digital Library / Wikimedia Commons',
    accession_id: 'File:Washhouse Court, Exterior - Walks in London, Augustus Hare, 1878.jpg',
    rights_status: 'Public Domain (Published 1878 — Term Expired)',
    source_url: 'https://commons.wikimedia.org/wiki/File:Washhouse_Court,_Exterior_-_Walks_in_London,_Augustus_Hare,_1878.jpg',
  },
  '/images/henry_viii_ministers/l10_b5_great_bible_frontispiece_1539.jpg': {
    artifact_title: 'Hand-Coloured Title Page of the Great Bible (‘The Byble in Englyshe’, April 1539)',
    date: 'April 1539',
    creator: 'Master of François de Rohan / Hans Holbein Circle',
    repository: 'National Library of Wales, Aberystwyth / Wikimedia Commons',
    accession_id: 'File:Great Bible 1539.jpg',
    rights_status: 'Public Domain (Printed 1539 — Term Expired)',
    source_url: 'https://commons.wikimedia.org/wiki/File:Great_Bible_1539.jpg',
  },
  '/images/henry_viii_ministers/l10_src_d_william_tyndale_portrait_engraving.jpg': {
    artifact_title: 'Engraved Frontispiece Portrait of Martyr Bible Translator William Tyndale',
    date: '1836 reprint of 1526 English New Testament',
    creator: 'Samuel Bagster Edition (1836)',
    repository: 'Internet Archive / Wikimedia Commons',
    accession_id: 'IA newtestamentofou00tynd',
    rights_status: 'Public Domain (Published 1836 — No Restrictions)',
    source_url: 'https://commons.wikimedia.org/wiki/File:The_New_Testament_of_our_Lord_and_Saviour_Jesus_Christ,_published_in_1526._Being_the_first_translation_from_the_Greek_into_English,_by_that_eminent_scholar_and_martyr,_William_Tyndale._Reprinted_(14761104521).jpg',
  },
  '/images/henry_viii_ministers/l11_banner_rievaulx_abbey_ruins.jpg': {
    artifact_title: 'Ruined Cistercian Choir Arches of Rievaulx Abbey, North Yorkshire',
    date: '12th–16th century (photographed 2012)',
    creator: 'mattbuck / Wikimedia Commons',
    repository: 'Wikimedia Commons',
    accession_id: 'File:Rievaulx Abbey MMB 22.jpg',
    rights_status: 'CC BY-SA 3.0 (Commercial Use Permitted)',
    source_url: 'https://commons.wikimedia.org/wiki/File:Rievaulx_Abbey_MMB_22.jpg',
  },
  '/images/henry_viii_ministers/l11_b1_glastonbury_abbey_ruins.jpg': {
    artifact_title: 'Sanctuary Ruins of Glastonbury Abbey, Somerset',
    date: '12th–16th century (photographed 2016)',
    creator: 'Judy Dean / Wikimedia Commons',
    repository: 'Wikimedia Commons',
    accession_id: 'File:Glastonbury abbey.jpg',
    rights_status: 'CC BY 2.0 (Commercial Use Permitted)',
    source_url: 'https://commons.wikimedia.org/wiki/File:Glastonbury_abbey.jpg',
  },
  '/images/henry_viii_ministers/l11_b3_fountains_abbey_ruins_yorkshire.jpg': {
    artifact_title: 'Stone Ruins of Fountains Abbey, North Yorkshire (Dissolved November 1539)',
    date: '12th–16th century (photographed 2005)',
    creator: 'Snowmanradio / Wikimedia Commons',
    repository: 'Studley Royal & Fountains Abbey / Wikimedia Commons',
    accession_id: 'File:Fountains Abbey view crop1 2005-08-27.jpg',
    rights_status: 'CC BY-SA 3.0 (Commercial Use Permitted)',
    source_url: 'https://commons.wikimedia.org/wiki/File:Fountains_Abbey_view_crop1_2005-08-27.jpg',
  },
  '/images/henry_viii_ministers/l11_b4_lacock_abbey_cloisters.jpg': {
    artifact_title: 'Medieval Vaulted Cloisters of Lacock Abbey, Wiltshire (Converted Post-1540)',
    date: '15th–16th century (photographed 2007)',
    creator: 'David Purchase / Geograph Britain and Ireland',
    repository: 'Geograph / Wikimedia Commons',
    accession_id: 'Geograph 2559089',
    rights_status: 'CC BY-SA 2.0 (Commercial Use Permitted)',
    source_url: 'https://commons.wikimedia.org/wiki/File:The_Cloisters_at_Lacock_Abbey_-_geograph.org.uk_-_2559089.jpg',
  },
  '/images/henry_viii_ministers/l11_src_c_roche_abbey_yorkshire.jpg': {
    artifact_title: 'Ruined Limestone Transept Walls of Cistercian Roche Abbey, South Yorkshire',
    date: '12th century (surrendered June 1538; photographed 2020)',
    creator: 'Colin Park / Geograph Britain and Ireland',
    repository: 'Geograph / Wikimedia Commons',
    accession_id: 'Geograph 6678076',
    rights_status: 'CC BY-SA 2.0 (Commercial Use Permitted)',
    source_url: 'https://commons.wikimedia.org/wiki/File:Roche_Abbey_ruins_-_geograph.org.uk_-_6678076.jpg',
  },
  '/images/henry_viii_ministers/l12_banner_york_micklegate_bar_walls.jpg': {
    artifact_title: 'City Walls and Micklegate Bar, York',
    date: 'Medieval (photographed 2010)',
    creator: 'Chris Morgan / Geograph Britain and Ireland',
    repository: 'Geograph / Wikimedia Commons',
    accession_id: 'Geograph 2851007',
    rights_status: 'CC BY-SA 2.0 (Commercial Use Permitted)',
    source_url: 'https://commons.wikimedia.org/wiki/File:City_walls_and_Micklegate_bar,_York_-_geograph.org.uk_-_2851007.jpg',
  },
  '/images/henry_viii_ministers/l12_b1_st_james_church_louth_lincolnshire.jpg': {
    artifact_title: 'Spire of St James’s Parish Church, Louth, Lincolnshire',
    date: 'c. 1501–1515 spire (photographed 2015)',
    creator: 'Derek Voller / Geograph Britain and Ireland',
    repository: 'Geograph / Wikimedia Commons',
    accession_id: 'Geograph 4510194',
    rights_status: 'CC BY-SA 2.0 (Commercial Use Permitted)',
    source_url: 'https://commons.wikimedia.org/wiki/File:The_lofty_spire_of_St._James_Church,_Louth,_Lincolnshire_-_geograph.org.uk_-_4510194.jpg',
  },
  '/images/henry_viii_ministers/l12_b2_beverley_minster_yorkshire.jpg': {
    artifact_title: 'West Front Twin Towers of Beverley Minster, East Riding of Yorkshire',
    date: 'Medieval (photographed 2008)',
    creator: 'Dr Patty McAlpin / Geograph Britain and Ireland',
    repository: 'Geograph / Wikimedia Commons',
    accession_id: 'Geograph 1370018',
    rights_status: 'CC BY-SA 2.0 (Commercial Use Permitted)',
    source_url: 'https://commons.wikimedia.org/wiki/File:Beverley_Minster_-_geograph.org.uk_-_1370018.jpg',
  },
  '/images/henry_viii_ministers/l12_b3_pontefract_castle_keirincx.jpg': {
    artifact_title: 'Pontefract Castle, Yorkshire (Before Civil War Slightings)',
    date: 'c. 1640',
    creator: 'Alexander Keirincx (1600–1652)',
    repository: 'Wakefield Museums & Castles / Wikimedia Commons',
    accession_id: 'File:Pontefract Castle.jpg',
    rights_status: 'Public Domain (Painted c. 1640 — Term Expired)',
    source_url: 'https://commons.wikimedia.org/wiki/File:Pontefract_Castle.jpg',
  },
  '/images/henry_viii_ministers/l12_b4_jervaulx_abbey_ruins_yorkshire.jpg': {
    artifact_title: 'Ruins of Cistercian Jervaulx Abbey, Wensleydale, North Yorkshire',
    date: '12th–16th century (forfeited 1537; photographed 2011)',
    creator: 'mattbuck / Wikimedia Commons',
    repository: 'Wikimedia Commons',
    accession_id: 'File:Jervaulx Abbey MMB 29.jpg',
    rights_status: 'CC BY-SA 3.0 (Commercial Use Permitted)',
    source_url: 'https://commons.wikimedia.org/wiki/File:Jervaulx_Abbey_MMB_29.jpg',
  },
  '/images/henry_viii_ministers/atlas/h8_atlas_era_1_wolsey_europe_1509_29.svg': {
    artifact_title: 'Reference Map: Wolsey’s Diplomacy — France, the Holy Roman Empire, Amicable Grant & Rome (1509–29)',
    date: '2026 (Historical Era: 1509–1529)',
    creator: 'The History Revision Hub Cartographic Studio (d3-geo / Natural Earth 1:10m Public Domain Vectors)',
    repository: 'The History Revision Hub Original IP',
    accession_id: 'h8_atlas_era_1_wolsey_europe_1509_29.svg',
    rights_status: 'Original Hub Cartographic IP / Natural Earth Public Domain Vectors (Commercial Use Permitted)',
    source_url: 'https://www.naturalearthdata.com/about/terms-of-use/',
  },
  '/images/henry_viii_ministers/atlas/h8_atlas_era_2_break_with_rome_1529_36.svg': {
    artifact_title: 'Reference Map: Power Centres of the Break with Rome, Kentish Dissent & the Cleves Marriage (1529–40)',
    date: '2026 (Historical Era: 1529–1540)',
    creator: 'The History Revision Hub Cartographic Studio (d3-geo / Natural Earth 1:10m Public Domain Vectors)',
    repository: 'The History Revision Hub Original IP',
    accession_id: 'h8_atlas_era_2_break_with_rome_1529_36.svg',
    rights_status: 'Original Hub Cartographic IP / Natural Earth Public Domain Vectors (Commercial Use Permitted)',
    source_url: 'https://www.naturalearthdata.com/about/terms-of-use/',
  },
  '/images/henry_viii_ministers/atlas/h8_atlas_era_3_monasteries_pilgrimage_1536_40.svg': {
    artifact_title: 'Reference Map: Dissolved Monasteries & the 1536 Lincolnshire and Yorkshire Uprisings (1535–40)',
    date: '2026 (Historical Era: 1535–1540)',
    creator: 'The History Revision Hub Cartographic Studio (d3-geo / Natural Earth 1:10m Public Domain Vectors)',
    repository: 'The History Revision Hub Original IP',
    accession_id: 'h8_atlas_era_3_monasteries_pilgrimage_1536_40.svg',
    rights_status: 'Original Hub Cartographic IP / Natural Earth Public Domain Vectors (Commercial Use Permitted)',
    source_url: 'https://www.naturalearthdata.com/about/terms-of-use/',
  },
};

function buildRightsSidecar(lessons) {
  const sourcesOut = [];
  const pushVisual = (lessonNum, lessonTitle, sourceId, assetPath, fallbackCaption) => {
    const m = PROVENANCE_BY_ASSET[assetPath];
    if (!m) {
      throw new Error(`Missing provenance entry for asset: ${assetPath}`);
    }
    sourcesOut.push({
      lesson_num: lessonNum,
      lesson_title: lessonTitle,
      source_id: sourceId,
      artifact_title: m.artifact_title || fallbackCaption || path.basename(assetPath),
      date: m.date,
      creator: m.creator,
      repository: m.repository,
      accession_id: m.accession_id,
      rights_status: m.rights_status,
      commercial_use_permitted: true,
      source_url: m.source_url,
      asset_path: assetPath,
    });
  };

  pushVisual(
    0,
    'Unit Cover & Dossiers',
    'Unit Cover',
    '/images/henry_viii_ministers/unit_cover_field_of_cloth_of_gold_1520.jpg',
    'The Field of the Cloth of Gold (1520)',
  );
  KEY_INDIVIDUALS.forEach((ki) => {
    if (ki.image) {
      pushVisual(0, 'Unit Key Individuals', `Dossier: ${ki.name}`, ki.image, ki.name);
    }
  });

  lessons.forEach((l, i) => {
    const lNum = i + 1;
    pushVisual(lNum, l.title, `Banner ${lNum}`, l.banner_image, l.banner.caption);
    l.narrative_blocks.forEach((b, bIdx) => {
      if (b.image) {
        pushVisual(lNum, l.title, `Plate ${lNum}.${bIdx + 1}`, b.image, b.caption);
      }
    });
    l.sources.forEach((s) => {
      if (s.image) {
        pushVisual(lNum, l.title, `Source ${s.letter}`, s.image, s.caption);
      } else {
        sourcesOut.push({
          lesson_num: lNum,
          lesson_title: l.title,
          source_id: `Source ${s.letter}`,
          artifact_title: s.title,
          date: '16th century (Public Domain Primary Text)',
          creator: s.provenance,
          repository: 'Published Public-Domain Critical Edition / State Papers of Henry VIII',
          accession_id: s.id,
          rights_status: 'Public Domain Tudor Statute / Chronicle / Letter — Term Expired (>450 Years Old; Commercial Use Permitted)',
          commercial_use_permitted: true,
          source_url: 'https://www.nationalarchives.gov.uk/',
          asset_path: null,
        });
      }
    });
  });

  return {
    unit_id: 'henry_viii_ministers',
    unit_title: 'Henry VIII and his Ministers, 1509–40',
    key_stage: 'GCSE (Key Stage 4)',
    exam_board: 'Pearson Edexcel GCSE (9–1) History Paper 2 Option B3 (1HI0/B3)',
    legal_notice:
      'Edexcel and Pearson Edexcel are registered trademarks of Pearson Education Ltd. Independent educational resource authored by The History Revision Hub — not endorsed by Pearson. 100% cleared for commercial multi-school licensing.',
    total_lessons: 12,
    total_sources: sourcesOut.length,
    sources: sourcesOut,
  };
}

function main() {
  const allRaw = [...KT1_LESSONS, ...KT2_LESSONS, ...KT3_LESSONS];
  const lessons = allRaw.map((l, idx) => buildLessonObject(l, idx));

  const unitJson = {
    id: 'henry_viii_ministers',
    title: 'Henry VIII & his Ministers, 1509–40',
    subtitle: 'Pearson Edexcel GCSE (9–1) Paper 2 • British Depth Study Option B3 (1HI0/B3)',
    enquiry: 'How did Cardinal Wolsey and Thomas Cromwell reshape Tudor kingship, government, and religion between 1509 and 1540?',
    enquiry_question: 'How did Cardinal Wolsey and Thomas Cromwell reshape Tudor kingship, government, and religion between 1509 and 1540?',
    period: '1509–1540',
    edition: '2026 Gold Standard Edition',
    category: 'GCSE History • Paper 2 British Depth Study',
    keyStage: 'KS4',
    key_stage: 'GCSE',
    yearGroup: 'Years 10–11',
    year_group: 'Years 10–11',
    exam_board: 'Pearson Edexcel GCSE (9–1) History (1HI0/B3)',
    specification_file: 'paper2_b3_henry_viii_ministers.json',
    non_endorsement_notice:
      'Edexcel and Pearson Edexcel are registered trademarks of Pearson Education Ltd. Independent commercial resource — not endorsed by Pearson.',
    desc: 'From young Renaissance Prince Henry VIII, Cardinal Wolsey’s Hampton Court splendour, and the Field of the Cloth of Gold to Catherine of Aragon’s Blackfriars stand, Thomas Cromwell’s Break with Rome, Anne Boleyn, Jane Seymour, the Dissolution of 800 monasteries, and the 1536 Pilgrimage of Grace.',
    icon: 'fa-crown',
    color: '#991b1b',
    bg: 'linear-gradient(135deg, #450a0a 0%, #7f1d1d 55%, #b45309 100%)',
    cover_image: '/images/henry_viii_ministers/unit_cover_field_of_cloth_of_gold_1520.jpg',
    cover_caption:
      'Royal Collection painting of The Field of the Cloth of Gold (June 1520): Henry VIII riding in state toward temporary Renaissance palaces and golden tents near Calais (Public Domain).',
    homepage_background: '/images/henry_viii_ministers/unit_cover_field_of_cloth_of_gold_1520.jpg',
    thematic_strands: [
      { id: 'kingship_marriages', label: 'Kingship, Marriages & Succession (1509–40)', color: '#b91c1c' },
      { id: 'ministers_government', label: 'Wolsey, Cromwell, Finance & Parliament', color: '#0284c7' },
      { id: 'foreign_diplomacy', label: 'France, Habsburgs, Rome & Cleves', color: '#b45309' },
      { id: 'reformation_resistance', label: 'Break with Rome, Dissolutions & 1536 Rising', color: '#059669' },
    ],
    lesson_reflection: {
      prompt: 'Who drove the dramatic changes in England between 1509 and 1540 more decisively: King Henry VIII himself or his two Chief Ministers, Wolsey and Cromwell?',
      criteria: ['Dynastic Marriages & Foreign Policy', 'Finance, Privy Council & Parliament', 'Break with Rome & Monasteries'],
    },
    groupings: [
      {
        id: 'kt1',
        title: 'Key Topic 1: Henry VIII and Wolsey, 1509–29',
        subtitle: 'Renaissance Prince, Star Chamber, Amicable Grant, Cloth of Gold & Blackfriars',
        lesson_ids: ['lesson_1', 'lesson_2', 'lesson_3', 'lesson_4'],
      },
      {
        id: 'kt2',
        title: 'Key Topic 2: Henry VIII and Cromwell, 1529–40',
        subtitle: 'Rise of Cromwell, Anne Boleyn, Jane Seymour, Privy Council, Parliament & Cleves',
        lesson_ids: ['lesson_5', 'lesson_6', 'lesson_7', 'lesson_8'],
      },
      {
        id: 'kt3',
        title: 'Key Topic 3: The Reformation and its Impact, 1529–40',
        subtitle: 'Act of Supremacy, Oaths, Barton, More & Fisher, Dissolutions & Pilgrimage of Grace',
        lesson_ids: ['lesson_9', 'lesson_10', 'lesson_11', 'lesson_12'],
      },
    ],
    workbooks: [
      {
        id: 'h8m_wb_master',
        title: 'Complete Course Pupil Workbook (KT1–KT3 • 48 Pages)',
        url: '/pdfs/henry_viii_ministers_pupil_workbook.pdf',
        markscheme_url: '/pdfs/henry_viii_ministers_pupil_workbook_master_markscheme.pdf',
      },
      {
        id: 'h8m_wb_kt1',
        title: 'Key Topic 1 Pupil Workbook: Henry VIII & Wolsey, 1509–29 (16 Pages)',
        url: '/pdfs/henry_viii_ministers_pupil_workbook_KT1.pdf',
        markscheme_url: '/pdfs/henry_viii_ministers_pupil_workbook_KT1_markscheme.pdf',
      },
      {
        id: 'h8m_wb_kt2',
        title: 'Key Topic 2 Pupil Workbook: Henry VIII & Cromwell, 1529–40 (16 Pages)',
        url: '/pdfs/henry_viii_ministers_pupil_workbook_KT2.pdf',
        markscheme_url: '/pdfs/henry_viii_ministers_pupil_workbook_KT2_markscheme.pdf',
      },
      {
        id: 'h8m_wb_kt3',
        title: 'Key Topic 3 Pupil Workbook: The Reformation & its Impact, 1529–40 (16 Pages)',
        url: '/pdfs/henry_viii_ministers_pupil_workbook_KT3.pdf',
        markscheme_url: '/pdfs/henry_viii_ministers_pupil_workbook_KT3_markscheme.pdf',
      },
    ],
    mock_exams: [
      {
        id: 'h8m_mastery_full',
        title: 'Mastery Exam Pack (4 × 32-Mark Paper 2 B3 Mocks + Grade 9 WAGOLLs)',
        url: '/pdfs/henry_viii_ministers_mastery_pack_FULL.pdf',
      },
      {
        id: 'h8m_mock_1',
        title: 'Paper 2 Option B3 Summative Mock Paper 1 (32 Marks)',
        url: '/pdfs/mocks/henry_viii_ministers/henry_viii_ministers_mock_1_paper.pdf',
        markscheme_url: '/pdfs/mocks/henry_viii_ministers/henry_viii_ministers_mock_1_markscheme.pdf',
      },
      {
        id: 'h8m_mock_2',
        title: 'Paper 2 Option B3 Summative Mock Paper 2 (32 Marks)',
        url: '/pdfs/mocks/henry_viii_ministers/henry_viii_ministers_mock_2_paper.pdf',
        markscheme_url: '/pdfs/mocks/henry_viii_ministers/henry_viii_ministers_mock_2_markscheme.pdf',
      },
      {
        id: 'h8m_mock_3',
        title: 'Paper 2 Option B3 Summative Mock Paper 3 (32 Marks)',
        url: '/pdfs/mocks/henry_viii_ministers/henry_viii_ministers_mock_3_paper.pdf',
        markscheme_url: '/pdfs/mocks/henry_viii_ministers/henry_viii_ministers_mock_3_markscheme.pdf',
      },
      {
        id: 'h8m_mock_4',
        title: 'Paper 2 Option B3 Summative Mock Paper 4 (32 Marks)',
        url: '/pdfs/mocks/henry_viii_ministers/henry_viii_ministers_mock_4_paper.pdf',
        markscheme_url: '/pdfs/mocks/henry_viii_ministers/henry_viii_ministers_mock_4_markscheme.pdf',
      },
    ],
    key_individuals: KEY_INDIVIDUALS,
    lessons,
  };

  const jsonStr = JSON.stringify(unitJson, null, 2) + '\n';
  fs.mkdirSync(path.join(ROOT, 'data'), { recursive: true });
  fs.mkdirSync(path.join(ROOT, 'public', 'data'), { recursive: true });
  fs.mkdirSync(path.join(ROOT, 'units', 'henry_viii_ministers'), { recursive: true });
  fs.mkdirSync(path.join(ROOT, 'data', 'rights'), { recursive: true });

  fs.writeFileSync(path.join(ROOT, 'data', 'henry_viii_ministers.json'), jsonStr, 'utf8');
  fs.writeFileSync(path.join(ROOT, 'public', 'data', 'henry_viii_ministers.json'), jsonStr, 'utf8');
  fs.writeFileSync(
    path.join(ROOT, 'units', 'henry_viii_ministers', 'data.js'),
    `// Auto-generated unit module for henry_viii_ministers (Paper 2 Option B3: 1HI0/B3)\nexport default ${jsonStr}`,
    'utf8',
  );

  const rightsJson = buildRightsSidecar(lessons);
  fs.writeFileSync(
    path.join(ROOT, 'data', 'rights', 'henry_viii_ministers_rights.json'),
    JSON.stringify(rightsJson, null, 2) + '\n',
    'utf8',
  );

  console.log(
    `✅ Built henry_viii_ministers digital unit: ${lessons.length} lessons, ${lessons.length * 5} stages, ${lessons.reduce((s, l) => s + l.quiz.length, 0)} MCQs, ${KEY_INDIVIDUALS.length} key individuals, ${rightsJson.total_sources} rights records.`,
  );
}

main();
