/**
 * scripts/components/eee_v3_skills_configs.cjs
 *
 * Single Shared Config for Early Elizabethan England, 1558–88 (Edexcel 1HI0/B4)
 * GCSE v3 12-Page Skills-First Right Recto Pages (pp. 5, 7, 9, 11 per Key Topic)
 * AND Page-Matched Teacher Mark Schemes.
 *
 * Zero Overlap Invariant vs. Companion Assessment Pack (`eee_assessment_pack.pdf`):
 *  - p. 5 Q1(a)/(b) rapid feature shots use strictly Lesson X.1 Q1(a) & Q1(b) stems.
 *  - Assessment Pack Feature Bank (12 x 2m) uses strictly non-overlapping drills.
 *  - Every Q1, Q2, and Q3 stem is loaded dynamically verbatim from `data/eee.json`.
 */

const EEE_V3_SKILLS_CONFIGS = {
  // ==========================================================================
  // KEY TOPIC 1: QUEEN, GOVERNMENT AND RELIGION, 1558–69
  // ==========================================================================
  lesson_1_1: {
    template: 'feature_audit_lab',
    rectoPage: 5,
    notesPage: 4,
    badgeLeft: 'KT 1.1 &bull; Skills Lab',
    skillLabel: 'Q1 Feature Shots + Crisis Triage (AO1/AO2)',
    timingLabel: '12–15 Mins',
    eqIdx: 2,
    q1aStemMatch: 'French threat in 1558',
    q1bStemMatch: 'character and strengths',
    q1aModel:
      'One feature of the French threat in 1558 was the strategic encirclement of England through France’s traditional Auld Alliance with Scotland. Battle-hardened French garrison troops were stationed along the Scottish border under Regent Mary of Guise while England had just lost Calais in January 1558, exposing the realm to a two-front Catholic invasion.',
    q1bModel:
      'One feature of Elizabeth’s character and strengths was her exceptional humanist education and linguistic skill. Tutored by Roger Ascham, she spoke Latin, French, Italian, and Greek fluently, enabling her to negotiate directly with foreign ambassadors and craft persuasive speeches to Parliament.',
    step2Title: 'Step 2 &bull; 1558 Crisis Severity Triage (Zero Pre-Filled Answers)',
    step2Subtitle: 'Rank 1 = Greatest immediate threat &bull; Draw facts from p. 4 Notes',
    auditHeaders: ['1558 Threat', 'Key Fact / Date (from p. 4)', 'Why It Threatened Rule', 'Rank'],
    auditColWidths: ['32mm', '68mm', '1fr', '15mm'],
    auditLineCount: 2,
    auditRows: [
      {
        label: 'Debt &amp; Loans',
        keyCol1: '£300,000 debt (vs. ~£286,000 annual income); 14% high-interest loans on the Antwerp market; debased coinage.',
        keyCol2: 'Limited funds for armies, forts, or patronage; demanding heavy taxes from Parliament risked unrest.',
        keyRank: '2–3',
      },
      {
        label: 'Legitimacy &amp; Gender',
        keyCol1: 'Catholics rejected Anne Boleyn’s 1533 marriage; Mary, Queen of Scots claimed the throne; unmarried woman aged 25.',
        keyCol2: 'Gave Catholic powers a rival candidate; patriarchal doubts weakened obedience and created succession panic.',
        keyRank: '2',
      },
      {
        label: 'Religious Divisions',
        keyCol1: 'Marian bishops in Lords; rural north/west Catholic; London, East Anglia &amp; returning exiles Protestant.',
        keyCol2: 'A settlement too extreme in either direction risked domestic rebellion or foreign Catholic crusade.',
        keyRank: '1–3',
      },
      {
        label: 'France &amp; Scotland',
        keyCol1: 'Calais lost (Jan 1558); French garrisons in Scotland under Mary of Guise via the Auld Alliance; Mary married Dauphin.',
        keyCol2: 'Exposed England to a realistic two-front Catholic invasion backed by stronger continental armies.',
        keyRank: '1',
      },
    ],
    step3Title: 'Step 3 &bull; Justify Your #1 Threat (Focused Analytical Paragraph)',
    step3Prompt:
      'In one causal paragraph, argue which challenge posed the greatest immediate danger to Elizabeth in 1558. Pair two concrete facts or dates from your audit above with a direct link to royal survival.',
    step3Model:
      'France and Scotland posed the most immediate danger to Elizabeth in 1558 because foreign encirclement threatened rapid military overthrow, not just political tension. After losing Calais in January 1558, England faced French garrison troops stationed along the Scottish border under Regent Mary of Guise through the Auld Alliance. Crucially, France also backed Mary, Queen of Scots’ Catholic claim to the throne. This meant that—unlike debt or gender doubts, which Elizabeth could manage over time—an early French invasion could unite domestic Catholics and topple the Protestant queen before her government even took hold.',
  },

  lesson_1_2: {
    template: 'q2_faded_lab',
    mode: 'two_models',
    rectoPage: 7,
    notesPage: 6,
    badgeLeft: 'KT 1.2 &bull; Causation Lab',
    skillLabel: 'Q2 Explain Why: Complete the Essay (AO1 + AO2)',
    timingLabel: '12 Marks &bull; 15 Mins',
    eqIdx: 2,
    q2StimulusMatch: 'Religious divisions in 1558',
    modelCue: 'Underline 2 concrete facts/dates and circle the causal link in each model paragraph below.',
    models: [
      {
        heading: 'Model Para 1 &bull; Religious Divisions (Stimulus 1)',
        text: 'Elizabeth designed her 1559 settlement as a Protestant ‘middle way’ to heal deep divisions without sparking civil war. Returning Marian exiles demanded radical reform, yet rural northern parishes and twenty-six Marian bishops clung to Catholic traditions. Consequently, she paired Protestant doctrine with familiar robes, ‘Supreme Governor’, and a 12-pence recusancy fine.',
        keyFacts: 'Marian exiles; 26 Marian bishops; ‘Supreme Governor’; 12-pence recusancy fine.',
        keyLink: '‘Consequently, she paired Protestant doctrine with familiar robes...’',
      },
      {
        heading: 'Model Para 2 &bull; The French Threat (Stimulus 2)',
        text: 'Foreign danger in 1558–59 deterred an aggressively anti-Catholic Church that might unite Europe against England. With Calais lost and French troops in Scotland backing Mary Stuart’s claim, Elizabeth needed King Philip II’s neutrality before the Treaty of Cateau-Cambrésis (April 1559). As a result, keeping church ornaments reassured Spain and prevented a Catholic crusade.',
        keyFacts: 'Calais lost; French troops in Scotland; Philip II; Treaty of Cateau-Cambrésis (April 1559).',
        keyLink: '‘As a result, keeping church ornaments reassured Spain...’',
      },
    ],
    step2Title: 'Step 2 &bull; Complete the Essay: Write Paragraph 3 (Own Knowledge &mdash; Level 4 Unlock)',
    step2PlanLeft: '3rd Factor Beyond Stimulus:',
    step2PlanRight: '2 Precise Facts / Dates (p. 6):',
    step2Cue:
      'Match the models above: state one distinct factor beyond religious divisions and France (e.g. royal control, personal beliefs, or enforcing unity), pack in 2 specifics, and close with a causal link (‘This meant that...’).',
    step2Model:
      'Finally, Elizabeth’s personal tastes and defence of royal authority directly shaped the Church’s structure. Favouring dignified ceremony, choral music, and strict hierarchy over Puritan equality, she insisted that loyal bishops govern beneath the Crown. Enforcing the Oath of Supremacy and fifty-seven Royal Injunctions (summer 1559) gave Elizabeth and William Cecil control over every English pulpit. This meant that outward conformity could be policed nationwide while leaving private beliefs unsearched, securing obedience across the kingdom.',
  },

  lesson_1_3: {
    template: 'q3_weighing_lab',
    rectoPage: 9,
    notesPage: 8,
    badgeLeft: 'KT 1.3 &bull; Weighing Lab',
    skillLabel: 'Q3 Counter-Argument Skill (16m &bull; 0 SPaG)',
    timingLabel: '10–12 Mins',
    eqIdx: 2,
    q3Match: 'Catholic challenge was a greater threat',
    step1Title: 'Step 1 &bull; Factor Weighing Grid (Compare Against p. 8 Notes)',
    colForHeader: 'Case FOR Statement &bull; Catholic Challenge',
    colAgainstHeader: 'Case AGAINST &bull; Puritan &amp; Own-Knowledge Factors',
    row1Label: 'Evidence &amp; Dates',
    row2Label: 'Weight / Limit Check',
    keyForEvidence: 'Northern/western recusancy, noble anger, Philip II, Pope Pius V &amp; Alba’s Spanish army in the Netherlands (1567); Genoese Loan embargo (1568).',
    keyForLimit: 'Most English Catholics conformed outwardly in the early 1560s (‘Church Papists’); no Papal Bull excommunicating Elizabeth yet (until 1570).',
    keyAgainstEvidence: 'Puritan bishops (Jewel, Grindal) &amp; Crucifix/Vestments crises (1562–66); 37 London priests refused Archbishop Parker’s 1566 surplice rules.',
    keyAgainstLimit: 'Puritans were loyal to Elizabeth as queen (not plotting to depose her) and lacked foreign military backing; Parker’s Advertisements contained defiance.',
    step2Title: 'Step 2 &bull; Counter-Argument Paragraph Micro-Lab (16m Skill &bull; 0 SPaG)',
    step2Cue:
      'Write ONE sharp counter-argument paragraph starting with a counterweight (‘However, a more significant limit/factor was...’). Introduce specific evidence beyond the two stimulus bullets to test the statement.',
    step2Model:
      'However, the immediate domestic threat posed by English Catholics before 1569 should not be overstated—nor should the internal disruption caused by Puritans be ignored. In the early 1560s, most English Catholics attended parish services as ‘Church Papists’ rather than rebelling, and Pope Pius V did not excommunicate Elizabeth until 1570. By contrast, radical Puritans challenged Elizabeth’s royal supremacy directly from inside the Church of England during the Crucifix and Vestments crises (1562–66), when thirty-seven London priests were suspended for defying Archbishop Parker’s rules. Because Puritans refused to obey a queen acting as Supreme Governor on worship, they created a stubborn constitutional test even without foreign armies.',
  },

  lesson_1_4: {
    template: 'q3_verdict_lab',
    rectoPage: 11,
    notesPage: 10,
    badgeLeft: 'KT 1.4 &bull; Verdict Lab',
    skillLabel: 'Q3 Criteria &amp; Verdict Micro-Lab (16m &bull; 0 SPaG)',
    timingLabel: '10 Mins',
    eqIdx: 2,
    q3Match: 'claim to the English throne was the main problem',
    step1Title: 'Step 1 &bull; Set Your Criteria &amp; Weigh Both Sides (Check p. 10 Notes)',
    criteriaHint: 'Long-term dynastic claim vs. 1568 arrival &amp; Catholic nobility trigger.',
    col2Header: '2. Strongest Factor + Proof',
    col3Header: '3. Why Rival Falls Short',
    keyCriteria: 'Distinguish between the underlying reason Mary was dangerous (her bloodline claim) and the immediate trigger turning risk into crisis in 1568–69 (her arrival &amp; Catholic nobility).',
    keyCol2: 'Mary’s Tudor claim (granddaughter of Margaret Tudor) gave English Catholics and foreign powers a legitimate rival queen, even before 1568.',
    keyCol3: 'Her arrival after Langside (May 1568) and the Casket Letters inquiry (1568–69) only trapped Elizabeth because Mary already carried that rival claim into Norfolk’s marriage plot (1569).',
    step2Title: 'Step 2 &bull; Q3 Sustained Verdict Paragraph Practice (Level 4 &bull; 0 SPaG)',
    step2Cue:
      'Write ONE clinching judgement paragraph stating your criteria, directly comparing both sides with precise dates/facts, and concluding how far you agree. <em>(Full timed 16-mark essays sit in the Companion Assessment Pack.)</em>',
    step2Model:
      'Judged by root cause, I agree strongly that Mary’s claim to the English throne was the fundamental problem in 1568–69, though her arrival in England activated it. As granddaughter of Henry VII’s daughter Margaret Tudor, Mary held an undeniable Catholic claim, whereas devout Catholics questioned Elizabeth’s legitimacy. Her defeat at Langside (May 1568) and flight south certainly created an urgent dilemma—evident in the inconclusive Casket Letters inquiry (1568–69)—yet Elizabeth could simply have sheltered an ordinary exiled cousin. It was specifically Mary’s Tudor bloodline that made Catholic nobles like the Duke of Norfolk plot to marry her in autumn 1569, turning exile into an existential threat.',
  },

  // ==========================================================================
  // KEY TOPIC 2: CHALLENGES TO ELIZABETH AT HOME AND ABROAD, 1569–88
  // ==========================================================================
  lesson_2_1: {
    template: 'feature_audit_lab',
    rectoPage: 5,
    notesPage: 4,
    badgeLeft: 'KT 2.1 &bull; Skills Lab',
    skillLabel: 'Q1 Feature Shots + 4-Plot Escalation Audit (AO1/AO2)',
    timingLabel: '12–15 Mins',
    eqIdx: 2,
    q1aStemMatch: 'Walsingham and the use of spies',
    q1bStemMatch: 'Revolt of the Northern Earls',
    q1aModel:
      'One feature of Walsingham’s use of spies was an extensive network of double agents and expert codebreakers across England and Europe. In the 1586 Babington Plot, double agent Gilbert Gifford smuggled Mary Stuart’s secret letters inside Chartley Manor beer barrels straight to Walsingham’s cryptographer Thomas Phelippes to decipher.',
    q1bModel:
      'One feature of the Revolt of the Northern Earls was its religious defiance against Elizabeth’s Protestant settlement. In November 1569, the Catholic Earls of Northumberland and Westmorland seized Durham Cathedral, tore up the English Bible and Prayer Book, and celebrated a traditional Latin Mass.',
    step2Title: 'Step 2 &bull; The 4-Plot Escalation Audit, 1569–86 (Zero Pre-Filled Answers)',
    step2Subtitle: 'Score Threat 1–5 &bull; Draw facts from p. 4 Notes',
    auditHeaders: ['Revolt / Plot', 'Plotters &amp; Foreign Backer', 'How Exposed / Why It Failed', '1–5'],
    auditColWidths: ['36mm', '68mm', '1fr', '14mm'],
    auditLineCount: 2,
    auditRows: [
      {
        label: 'Northern Earls (1569)',
        keyCol1: 'Earls of Northumberland &amp; Westmorland; hoped for Spanish troops from Alba &amp; Papal support.',
        keyCol2: 'No foreign landing arrived; Elizabeth’s southern army marched north; crushed Jan 1570 (~450 executed).',
        keyRank: '4',
      },
      {
        label: 'Ridolfi Plot (1571)',
        keyCol1: 'Roberto Ridolfi (Italian banker), Duke of Norfolk, Philip II, Pope Pius V &amp; Alba.',
        keyCol2: 'William Cecil’s network intercepted letters; Norfolk executed (1572); Philip refused troops before Mary ruled.',
        keyRank: '3',
      },
      {
        label: 'Throckmorton (1583)',
        keyCol1: 'Francis Throckmorton, French Duke of Guise, Spanish Ambassador Mendoza &amp; Philip II.',
        keyCol2: 'Walsingham raided Throckmorton’s house; papers found; Mendoza expelled; Bond of Association (1584).',
        keyRank: '4',
      },
      {
        label: 'Babington (1586)',
        keyCol1: 'Anthony Babington &amp; Catholic conspirators backed by Philip II to assassinate Elizabeth.',
        keyCol2: 'Double agent Gilbert Gifford &amp; codebreaker Thomas Phelippes trapped Mary with coded approval letter.',
        keyRank: '5',
      },
    ],
    step3Title: 'Step 3 &bull; Turning-Point Paragraph (Causation Practice)',
    step3Prompt:
      'Why did the Babington Plot (1586) finally cross the line that forced Elizabeth to execute Mary, Queen of Scots in February 1587? Support with Walsingham’s proof and the Bond of Association.',
    step3Model:
      'The Babington Plot (1586) finally forced Elizabeth to execute Mary because it delivered undeniable legal proof of Mary’s direct consent to regicide just as foreign war with Spain became imminent. Earlier plots had implicated Mary only indirectly, allowing Elizabeth to protect a fellow anointed monarch. However, when Walsingham’s double agent Gilbert Gifford intercepted the beer-barrel letters at Chartley Manor and Thomas Phelippes cracked the cipher, Mary’s written endorsement of Elizabeth’s murder satisfied the 1584 Bond of Association and Act for the Queen’s Safety. Consequently, Parliament and the Privy Council left Elizabeth no credible way to spare Mary safely.',
  },

  lesson_2_2: {
    template: 'q3_weighing_lab',
    rectoPage: 7,
    notesPage: 6,
    badgeLeft: 'KT 2.2 &bull; Weighing Lab',
    skillLabel: 'Q3 Counter-Argument Skill (16m &bull; 0 SPaG)',
    timingLabel: '10–12 Mins',
    eqIdx: 2,
    q3Match: 'Commercial rivalry was the main reason',
    step1Title: 'Step 1 &bull; Factor Weighing Grid (Compare Against p. 6 Notes)',
    colForHeader: 'Case FOR Statement &bull; Commercial Rivalry',
    colAgainstHeader: 'Case AGAINST &bull; Political, Religious &amp; Diplomatic Factors',
    row1Label: 'Evidence &amp; Dates',
    row2Label: 'Weight / Limit Check',
    keyForEvidence: 'New World trade restrictions; Hawkins at San Juan de Ulúa (1568); Drake’s raids on Nombre de Dios (1572) &amp; Cacafuego (~£140k silver; £400k total 1580).',
    keyForLimit: 'Plunder alone did not cause open war until 1585—Philip II tolerated friction while Elizabeth avoided formal military alliances in Europe.',
    keyAgainstEvidence: 'Protestant vs. Catholic clash (Papal Bull 1570, Catholic plots backing Mary); Netherlands revolt (Pacification of Ghent 1576; William of Orange murdered 1584; Treaty of Joinville 1584).',
    keyAgainstLimit: 'Religious and strategic fears (a hostile French-Spanish Catholic alliance after 1584) turned colonial disputes into an existential security crisis.',
    step2Title: 'Step 2 &bull; Counter-Argument Paragraph Micro-Lab (16m Skill &bull; 0 SPaG)',
    step2Cue:
      'Write ONE sharp counter-argument paragraph starting with a counterweight (‘However, political and religious tension was more decisive...’). Bring in evidence beyond Drake’s raids—such as the Netherlands or 1584 diplomacy.',
    step2Model:
      'However, political and religious rivalry in Europe—especially over the Netherlands—turned commercial anger into a true countdown to war. While Drake’s £400,000 plunder outraged Madrid, Philip II did not declare war after Elizabeth knighted Drake aboard the Golden Hind in April 1581. What truly alarmed Elizabeth’s Privy Council was the collapse of Protestant resistance after William of Orange was assassinated in July 1584, followed by the Treaty of Joinville uniting Catholic France and Spain against England. Because an unchecked Spanish army across the Channel threatened direct invasion and Catholic restoration, strategic survival ultimately outweighed Atlantic trade profits.',
  },

  lesson_2_3: {
    template: 'q3_verdict_lab',
    rectoPage: 9,
    notesPage: 8,
    badgeLeft: 'KT 2.3 &bull; Verdict Lab',
    skillLabel: 'Q3 Criteria &amp; Verdict Micro-Lab (16m &bull; 0 SPaG)',
    timingLabel: '10 Mins',
    eqIdx: 2,
    q3Match: 'actions of Robert Dudley were the main reason',
    step1Title: 'Step 1 &bull; Set Your Criteria &amp; Weigh Both Sides (Check p. 8 Notes)',
    criteriaHint: 'Dudley’s Dutch failures vs. Treaty of Nonsuch, Cadiz (1587) &amp; Philip II’s goals.',
    col2Header: '2. Strongest Factor + Proof',
    col3Header: '3. Why Rival Falls Short',
    keyCriteria: 'Judge by which action convinced Philip II that full-scale invasion of England was unavoidable by 1587–88.',
    keyCol2: 'Elizabeth’s signing of the Treaty of Nonsuch (Aug 1585) put England formally at war; Drake’s Cadiz raid (Apr 1587) destroyed ~30 ships and seasoned barrel staves, forcing Armada preparations.',
    keyCol3: 'Robert Dudley provoked Philip by accepting Governor-General of the Netherlands (1586), yet his underfunded army suffered setbacks (Zutphen) and was symptomatic of Elizabeth’s decision at Nonsuch.',
    step2Title: 'Step 2 &bull; Q3 Sustained Verdict Paragraph Practice (Level 4 &bull; 0 SPaG)',
    step2Cue:
      'Write ONE clinching judgement paragraph stating your criteria, directly comparing Dudley’s actions against Nonsuch or Cadiz (1587), and concluding how far you agree. <em>(Full timed 16-mark essays sit in the Companion Assessment Pack.)</em>',
    step2Model:
      'Measured by what drove Philip II toward launching the Armada, I only partially agree that Robert Dudley’s actions were the main cause between 1585 and 1588. Dudley undeniably angered Madrid by accepting the title Governor-General of the Netherlands in January 1586, appearing to claim sovereignty over Spanish territory. Yet Dudley’s expedition was poorly funded, split by mistrust, and achieved little militarily before his recall in late 1587. Far more decisive were the Treaty of Nonsuch (August 1585)—which committed English troops directly against Spain—and Drake’s Cadiz raid (April 1587), destroying roughly thirty ships and seasoned timber. Those state-level actions convinced Philip II that England had to be conquered.',
  },

  lesson_2_4: {
    template: 'q2_faded_lab',
    mode: 'one_model',
    rectoPage: 11,
    notesPage: 10,
    badgeLeft: 'KT 2.4 &bull; Causation Lab',
    skillLabel: 'Q2 Explain Why: Plan &amp; Write Own Knowledge (AO1 + AO2)',
    timingLabel: '12 Marks &bull; 15 Mins',
    eqIdx: 2,
    q2StimulusMatch: 'Spanish invasion plans',
    modelCue: 'Underline 2 concrete facts/names and circle the causal link in Model Paragraph 1 below.',
    models: [
      {
        heading: 'Model Para 1 &bull; Spanish Invasion Plans (Stimulus 1)',
        text: 'Fatal flaws in Philip II’s invasion plans crippled the Armada before battle even began. He ordered the inexperienced Duke of Medina Sidonia’s 130-ship fleet to link up off Flanders with the Duke of Parma’s 27,000 troops, yet Parma held no deep-water port for heavy galleons and messages took days to arrive. Consequently, the rendezvous collapsed into chaos off Calais.',
        keyFacts: 'Medina Sidonia; 130-ship fleet; Duke of Parma (27,000 troops); no deep-water port.',
        keyLink: '‘Consequently, the rendezvous collapsed into chaos off Calais.’',
      },
    ],
    planTitle: 'Step 2 &bull; Quick Plan (Zero Pre-Filled Answers &mdash; Use p. 10 Notes)',
    planHeaders: ['Para 2 &bull; English Ship Design &amp; Tactics (Stim. 2)', 'Para 3 &bull; Own Knowledge (e.g. Fireships / Weather)'],
    planRow1: 'Key Facts / Dates',
    planRow2: 'Causal Link (‘This meant that...’)',
    keyPlanCol1Facts: 'John Hawkins’ race-built galleons (low forecastles); rapid broadside cannons; faster manoeuvring than high-sided Spanish boarding ships.',
    keyPlanCol1Link: 'English ships kept outside grappling range and hammered Spanish hulls continuously at Gravelines (8 August 1588).',
    keyPlanCol2Facts: 'Night of 7 August: 8 burning fireships sent into Calais Roads; Spanish cut anchors; south-westerly gales (‘Protestant Wind’).',
    keyPlanCol2Link: 'Broke the crescent formation permanently and drove crippled ships north around Scotland &amp; Ireland (only 67 returned).',
    step3Title: 'Step 3 &bull; Write Paragraph 3 (Own Knowledge) in Full &mdash; Level 4 Unlock',
    step3Cue:
      'Match Model Paragraph 1 above: explain ONE decisive factor beyond invasion plans and ship design (Calais fireships, Battle of Gravelines, or Atlantic weather) with exact dates and a clear causal ending.',
    step3Model:
      'Finally, ruthless English tactics at Calais followed by fierce Atlantic storms turned tactical defeat into total catastrophe. On the night of 7 August 1588, Lord Howard and Drake drifted eight blazing fireships toward the anchored Spanish crescent, panicking captains into cutting their cables and scattering into open water. Exposed without anchors or formation, the battered fleet could not regroup with Parma after the Battle of Gravelines (8 August). Strong south-westerly gales—celebrated in England as the ‘Protestant Wind’—then forced Spanish galleons north around Scotland and western Ireland, wrecking dozens on rocky reefs so only sixty-seven shattered ships reached Spain.',
  },

  // ==========================================================================
  // KEY TOPIC 3: ELIZABETHAN SOCIETY IN THE AGE OF EXPLORATION, 1558–88
  // ==========================================================================
  lesson_3_1: {
    template: 'feature_audit_lab',
    rectoPage: 5,
    notesPage: 4,
    badgeLeft: 'KT 3.1 &bull; Skills Lab',
    skillLabel: 'Q1 Feature Shots + Social Hierarchy Audit (AO1/AO2)',
    timingLabel: '12–15 Mins',
    eqIdx: 2,
    q1aStemMatch: 'sport and pastimes',
    q1bStemMatch: 'education in the home',
    q1aModel:
      'One feature of sport and pastimes in early Elizabethan England was sharp division by social class alongside shared blood sports. While nobles practised expensive pursuits like hunting deer, hawking, and real tennis, all social ranks attended Southwark arenas such as the Paris Garden to gamble on bear-baiting and cockfighting.',
    q1bModel:
      'One feature of education in the home was private tuition for children of the nobility. Wealthy noble boys and girls were taught at home by university-educated tutors in Latin, French, music, dancing, and horse-riding, though noble girls also learned needlework and household management.',
    step2Title: 'Step 2 &bull; Tudor Social Hierarchy: Change vs. Continuity Audit (Zero Pre-Filled Answers)',
    step2Subtitle: 'Compare across classes &bull; Draw facts from p. 4 Notes',
    auditHeaders: ['Social Group', 'Education: What Changed vs. Stayed Fixed?', 'Sport, Pastimes &amp; Theatre'],
    auditColWidths: ['32mm', '1fr', '1fr'],
    auditLineCount: 3,
    auditRows: [
      {
        label: 'Nobility &amp; Gentry',
        keyCol1: 'Private tutors at home; growth in Oxford/Cambridge (Emmanuel &amp; Jesus Colleges) &amp; Inns of Court. Girls still excluded from universities.',
        keyCol2: 'Exclusive deer hunting, hawking, real tennis &amp; fencing; sat in covered galleries at playhouses like The Theatre (1576).',
      },
      {
        label: 'Middling Sort',
        keyCol1: '70+ new Protestant grammar schools (1560s–70s) &amp; petty schools lifted male literacy to ~30%; classical Latin/Greek hours 6am–5pm.',
        keyCol2: 'Bowls, archery, cards &amp; music; rising patronage of permanent London playhouses &amp; the Queen’s Men (1583).',
      },
      {
        label: 'Labouring Poor',
        keyCol1: 'Strong continuity: ~70% men &amp; ~90% women still illiterate; farm labourers’ children worked from age ~6; rare bright-boy scholarships.',
        keyCol2: 'Shared football, wrestling, tavern gambling, bear-baiting &amp; cockfighting; stood as 1-penny ‘groundlings’ in the playhouse yard.',
      },
    ],
    step3Title: 'Step 3 &bull; Evaluative Claim (Class &amp; Change Paragraph)',
    step3Prompt:
      'Who gained most from Elizabethan educational and cultural change — and which groups saw continuity instead? Support with specific evidence from two social classes in your audit above.',
    step3Model:
      'Middling-sort and gentry boys gained the most from Elizabethan educational change, whereas girls and the labouring poor experienced overwhelming continuity. Over seventy new grammar schools opened in the 1560s and 1570s alongside expanding petty schools, lifting overall male literacy to roughly thirty percent and preparing merchant and yeoman sons for careers in law and trade. By contrast, farm labourers’ children rarely escaped work after age six, leaving around seventy percent of men and ninety percent of women illiterate. Meanwhile, while playhouses like The Theatre (1576) brought penny groundlings and gallery gentry under one roof, seating still mirrored strict Tudor rank.',
  },

  lesson_3_2: {
    template: 'q3_weighing_lab',
    rectoPage: 7,
    notesPage: 6,
    badgeLeft: 'KT 3.2 &bull; Weighing Lab',
    skillLabel: 'Q3 Counter-Argument Skill (16m &bull; 0 SPaG)',
    timingLabel: '10–12 Mins',
    eqIdx: 2,
    q3Match: 'Economic pressures were the main reason',
    step1Title: 'Step 1 &bull; Factor Weighing Grid (Compare Against p. 6 Notes)',
    colForHeader: 'Case FOR Statement &bull; Economic Pressures',
    colAgainstHeader: 'Case AGAINST &bull; Demographic, Farming &amp; Other Factors',
    row1Label: 'Evidence &amp; Dates',
    row2Label: 'Weight / Limit Check',
    keyForEvidence: 'Inflation &amp; rising grain/food prices; debasement of currency; collapse of Antwerp wool trade; rack-renting &amp; stagnant real wages (1563 Statute of Artificers).',
    keyForLimit: 'Economic shocks bit hardest because long-term supply could not keep pace with rapid demographic growth.',
    keyAgainstEvidence: 'Population jumped ~3m (1551) to ~4m (1601); bad harvests; enclosure for sheep grazing cutting farm labour; dissolution of monasteries removing charity; returning soldiers.',
    keyAgainstLimit: 'Population growth and bad harvests created the underlying structural squeeze that turned trade slumps and enclosure into mass vagabondage.',
    step2Title: 'Step 2 &bull; Counter-Argument Paragraph Micro-Lab (16m Skill &bull; 0 SPaG)',
    step2Cue:
      'Write ONE sharp counter-argument paragraph starting with a counterweight (‘However, underlying social and demographic shifts...’). Add evidence beyond sheep farming and enclosure—such as lost monastic charity or bad harvests.',
    step2Model:
      'However, long-term economic pressures alone would not have triggered widespread panic without deeper social changes and disastrous harvests. Earlier in the century, Henry VIII’s dissolution of the monasteries had stripped England of traditional parish safety nets for the sick, elderly, and hungry, leaving poor towns without reliable charity. When consecutive poor harvests struck later in Elizabeth’s reign—compounded by rising numbers of demobilised soldiers returning from European conflicts—ordinary families tipped rapidly from scraping by into begging on the roads. Consequently, economic factors interacted directly with weakened social support and population pressure to drive up vagabondage.',
  },

  lesson_3_3: {
    template: 'q2_faded_lab',
    mode: 'independent',
    rectoPage: 9,
    notesPage: 8,
    badgeLeft: 'KT 3.3 &bull; Causation Lab',
    skillLabel: 'Q2 Explain Why: Independent Plan (AO1 + AO2)',
    timingLabel: '12 Marks &bull; 15 Mins',
    eqIdx: 2,
    q2StimulusMatch: 'Spanish treasure',
    step1Title: 'Step 1 &bull; Quick 3-Cause Plan (Zero Pre-Filled Answers &mdash; Use p. 8 Notes)',
    planHeaders: ['Factor 1 &bull; Spanish Treasure', 'Factor 2 &bull; Sea-Power Reputation', 'Factor 3 &bull; Own Knowledge'],
    planRow1: 'Specific Facts / Dates',
    planRow2: 'Why Significant (‘This meant...’)',
    keyFactor1Facts: 'Golden Hind (1577–80); Pacific raids incl. Cacafuego; ~£400,000 bullion return (4,700% profit).',
    keyFactor1Link: 'Elizabeth’s share exceeded annual Crown income, clearing foreign debt &amp; inspiring London investors.',
    keyFactor2Facts: 'First Englishman to circumnavigate the globe; claimed Nova Albion (June 1579); crossed Pacific &amp; Indian Oceans.',
    keyFactor2Link: 'Shattered Spain’s oceanic monopoly myth and inspired Raleigh’s subsequent Virginia colonial ventures.',
    keyFactor3Facts: 'Diplomatic clash with Philip II; Elizabeth knighted Drake aboard Golden Hind (April 1581).',
    keyFactor3Link: 'Public royal defiance deepened Anglo-Spanish hostility, accelerating the slide to open war in 1585.',
    step2Title: 'Step 2 &bull; Level 4 Significance Paragraph Practice',
    step2Choices: ['Factor 1', 'Factor 2', 'Factor 3 (Own Know.)'],
    step2Cue:
      'Pick ONE factor (default: Factor 3 Own Knowledge to practise unlocking Level 4) and write a tight analytical paragraph linking 2 exact facts/dates to why Drake’s voyage mattered. <em>(Full timed 12-mark essays sit in the Companion Assessment Pack.)</em>',
    step2Model:
      'Drake’s circumnavigation was profoundly significant diplomatically because it pushed England and Spain much closer to open war. Furious at English raids on Pacific ships carrying silver he viewed as Spain’s exclusive monopoly, Philip II demanded that Elizabeth execute Drake as a pirate. Instead, Elizabeth boarded the Golden Hind at Deptford in April 1581 and publicly knighted Drake on deck. This calculated royal snub humiliated Philip II, proved the English Crown openly endorsed aggressive privateering against Spain’s empire, and deepened the mistrust that culminated in the Treaty of Nonsuch and war in 1585.',
  },

  lesson_3_4: {
    template: 'q3_verdict_lab',
    rectoPage: 11,
    notesPage: 10,
    badgeLeft: 'KT 3.4 &bull; Verdict Lab',
    skillLabel: 'Q3 Criteria &amp; Verdict Micro-Lab (16m &bull; 0 SPaG)',
    timingLabel: '10 Mins',
    eqIdx: 2,
    q3Match: 'drive to expand trade was the main reason',
    step1Title: 'Step 1 &bull; Set Your Criteria &amp; Weigh Both Sides (Check p. 10 Notes)',
    criteriaHint: 'Long-term trade motives vs. anti-Spanish base &amp; Raleigh’s leadership.',
    col2Header: '2. Strongest Factor + Proof',
    col3Header: '3. Why Rival Falls Short',
    keyCriteria: 'Distinguish between long-term merchant hopes (trade &amp; raw materials) and the urgent 1584–85 reason Elizabeth approved the royal charter (anti-Spanish strategy).',
    keyCol2: 'By 1584–85, war with Spain loomed: Roanoke offered a privateering base to raid Caribbean treasure fleets, weakening Philip II while Raleigh’s patent (1584) drove recruitment and planning.',
    keyCol3: 'Trade disruption at Antwerp inspired merchants to seek new markets and goods (timber, wine, gold), yet profits took decades—alone it would not explain urgent Crown backing in 1584–85.',
    step2Title: 'Step 2 &bull; Q3 Sustained Verdict Paragraph Practice (Level 4 &bull; 0 SPaG)',
    step2Cue:
      'Write ONE clinching judgement paragraph stating your criteria, directly comparing trade expansion against anti-Spanish strategy or Raleigh’s drive, and justifying how far you agree. <em>(Full timed 16-mark essays sit in the Companion Assessment Pack.)</em>',
    step2Model:
      'Judged by why Elizabeth finally approved a colony in 1584–85, I only partly agree that expanding trade was the main reason for attempting Virginia. Disruptions to the Antwerp cloth trade certainly motivated London merchants to hunt direct sources of timber, wine, and potential gold without paying Spanish duties. However, trade rewards were slow and uncertain, especially given England’s weak naval logistics. In the crisis years leading to the Treaty of Nonsuch (1585), Elizabeth backed Sir Walter Raleigh’s 1584 patent above all because Roanoke promised an Atlantic base from which English privateers could strike Spanish treasure fleets—linking commerce directly to national survival.',
  },
};

module.exports = { EEE_V3_SKILLS_CONFIGS };
