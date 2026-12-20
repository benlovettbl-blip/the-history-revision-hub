/**
 * Pearson Edexcel GCSE (9–1) History Paper 1 Option 10 (1HI0/10):
 * Crime and punishment in Britain, c1000–present & Whitechapel, c1870–c1900
 *
 * Unseen Additional Practice Question Bank across all 20 Canonical Lessons (lesson_1_1 .. lesson_5_4).
 *
 * Strictly calibrated to:
 *  - Official Edexcel Paper 1 Option 10 Tariffs ONLY:
 *      * Section B Thematic (KT1–KT4, lesson_1_1..4_4):
 *          Q3 [4 marks] Similarity / Difference across periods
 *          Q4 [12 marks] "Explain why..." (2 stimulus bullets + own knowledge)
 *          Q5/Q6 [16 marks + 4 SPaG] Evaluative judgement essay (2 stimulus bullets + own knowledge)
 *      * Section A Historic Environment: Whitechapel, c1870–c1900 (KT5, lesson_5_1..5_4):
 *          Q1 [4 marks] "Describe two features of..."
 *          Q2(a) [8 marks] "How useful are Sources A and B for an enquiry into...?" (genuinely unseen archival extracts)
 *          Q2(b) [4 marks] "How could you follow up Source A/B to find out more about...?" (specific Whitechapel records)
 *  - Zero duplication with canonical lesson `exam_practice` or Mock Papers A–C/Radar
 *  - Full 3-level `model_tiers` + AO1/AO2/AO3/SPaG examiner guidance
 */

function tiers4mComparison(t1, v1, t2, v2, t4, v4) {
  return {
    tier_1m: {
      title: '1/4 General Assertion',
      score: '1 / 4 Marks',
      level: 'Level 1 (Simple / Generalised Statement)',
      text: t1,
      verdict: v1,
    },
    tier_2m: {
      title: '2/4 Undetailed / One-Sided',
      score: '2 / 4 Marks',
      level: 'Level 1 Top / Level 2 Low (Limited Period Detail)',
      text: t2,
      verdict: v2,
    },
    tier_4m: {
      title: '4/4 Grade 9 Exam ★',
      score: '4 / 4 Marks',
      level: 'Level 2 Top (Pearson Exam Standard)',
      badge: 'Edexcel Benchmark',
      text: t4,
      verdict: v4,
    },
  };
}

function tiers12m(t3, v3, t6, v6, t12, v12) {
  return {
    tier_3m: {
      title: '3/12 Simple Story',
      score: '3 / 12 Marks',
      level: 'Level 1 (Simple / Generalised Statements)',
      text: t3,
      verdict: v3,
    },
    tier_6m: {
      title: '6/12 Descriptive / Two Prompts Only',
      score: '6 / 12 Marks',
      level: 'Level 2 Ceiling (Descriptive / Lacks Causal Analysis)',
      text: t6,
      verdict: v6,
    },
    tier_12m: {
      title: '12/12 Grade 9 Exam ★',
      score: '12 / 12 Marks',
      level: 'Level 4 Top (Pearson Exam Standard)',
      badge: 'Edexcel Benchmark',
      text: t12,
      verdict: v12,
    },
  };
}

function tiers16m(t4, v4, t10, v10, t16, v16) {
  return {
    tier_4m: {
      title: '4/16 One-Sided Assertion',
      score: '4 / 16 Marks (+1 SPaG)',
      level: 'Level 1 (Generalised Assertions)',
      text: t4,
      verdict: v4,
    },
    tier_10m: {
      title: '10/16 Two-Sided Descriptive',
      score: '10 / 16 Marks (+2–3 SPaG)',
      level: 'Level 3 Low (Balanced Description / Lacks Sustained Criteria)',
      text: t10,
      verdict: v10,
    },
    tier_16m: {
      title: '16/16 Grade 9 Exam ★',
      score: '16 / 16 Marks (+4 SPaG)',
      level: 'Level 4 Top (Substantiated Evaluative Judgement)',
      badge: 'Edexcel Benchmark',
      text: t16,
      verdict: v16,
    },
  };
}

export const MOCK_BANK_CRIME_PUNISHMENT = {
  "crime_punishment": {
    "lesson_1_1": [
      {
        "id": "cp_l1_1_extra_q3",
        "mockId": "cp_hub_practice",
        "qCode": "3",
        "mockTitle": "Edexcel-Style Option 10 Practice Station (Thematic Study)",
        "paperCode": "Option 10 (1HI0/10)",
        "type": "4-Mark Difference",
        "marks": 4,
        "targetMins": 5,
        "questionText": "Explain one way in which the Saxon Wergild in Anglo-Saxon England (c1000–1066) was different from how violent crimes and murder are punished in modern Britain (c1900–present).",
        "stimulus": [],
        "sourceExtract": "",
        "modelAnswer": "One key difference is that Anglo-Saxon courts treated homicide and injury primarily through unequal cash compensation paid to the victim’s kin, whereas modern Britain prosecutes violent crime equally through custodial or community state sentences. In Anglo-Saxon England (c1000–1066), the Saxon Wergild set graded blood-prices by social rank—such as 1,200 shillings for a nobleman versus 200 shillings for a ceorl—paid directly to bereaved families to prevent blood feuds. In contrast, in modern Britain (c1900–present), murder carries a mandatory life prison sentence regardless of the victim’s wealth, while any state criminal injuries compensation is separate from the offender’s punishment.",
        "model_tiers": {
          "tier_1m": {
            "title": "1/4 General Assertion",
            "score": "1 / 4 Marks",
            "level": "Level 1 (Simple / Generalised Statement)",
            "text": "In Anglo-Saxon England killers paid money called Wergild to the victim’s family, whereas today murderers go to prison instead.",
            "verdict": "AO2 Level 1 (1 mark) • AO1 Level 0 (0 marks). Valid general contrast without specific detail on status-graded shilling values or modern life sentences."
          },
          "tier_2m": {
            "title": "2/4 Undetailed / One-Sided",
            "score": "2 / 4 Marks",
            "level": "Level 1 Top / Level 2 Low (Limited Period Detail)",
            "text": "In Anglo-Saxon England the Saxon Wergild paid 1,200 shillings for a killed nobleman and 200 shillings for a peasant to stop blood feuds, which is totally different from today.",
            "verdict": "AO2 Level 1 (1 mark) • AO1 Level 1 (1 mark). Strong detail on Anglo-Saxon Wergild, but leaves the modern period vague—capping at 2/4."
          },
          "tier_4m": {
            "title": "4/4 Grade 9 Exam ★",
            "score": "4 / 4 Marks",
            "level": "Level 2 Top (Pearson Exam Standard)",
            "badge": "Edexcel Benchmark",
            "text": "One key difference is that Anglo-Saxon courts treated homicide and injury primarily through unequal cash compensation paid to the victim’s kin, whereas modern Britain prosecutes violent crime equally through custodial or community state sentences. In Anglo-Saxon England (c1000–1066), the Saxon Wergild set graded blood-prices by social rank—such as 1,200 shillings for a nobleman versus 200 shillings for a ceorl—paid directly to bereaved families to prevent blood feuds. In contrast, in modern Britain (c1900–present), murder carries a mandatory life prison sentence regardless of the victim’s wealth, while any state criminal injuries compensation is separate from the offender’s punishment.",
            "verdict": "AO2 Level 2 (2 marks) • AO1 Level 2 (2 marks). Explicit analytical difference backed by precise historical detail from BOTH named eras."
          }
        },
        "pdfUrl": "/pdfs/mocks/crime_punishment/mock_a_2026_predict.pdf",
        "mockUrl": "/gcse-crime-punishment-c1000-present/"
      },
      {
        "id": "cp_l1_1_extra_q5",
        "mockId": "cp_hub_practice",
        "qCode": "5",
        "mockTitle": "Edexcel-Style Option 10 Practice Station (Thematic Study)",
        "paperCode": "Option 10 (1HI0/10)",
        "type": "16+4 Mark Evaluative Judgement",
        "marks": 16,
        "spagMarks": 4,
        "marksDisplay": "16 Marks + 4 SPaG",
        "targetMins": 25,
        "questionText": "‘Local village communities mattered far more than royal authority in enforcing law and order in Anglo-Saxon England, c1000–1066.’ How far do you agree? Explain your answer.",
        "stimulus": [
          "ten-man tithings and the hue and cry",
          "written royal law codes and shire reeves"
        ],
        "sourceExtract": "",
        "modelAnswer": "<p>Local village communities were clearly the everyday engine of law enforcement in Anglo-Saxon England because the kingdom possessed no paid police force. Nevertheless, local collective policing did not operate in a vacuum: Anglo-Saxon monarchs constructed the legal framework, supervised county courts through shire reeves, and relied alongside communities on the spiritual authority of the Christian Church.</p><p>In support of the statement, day-to-day crime prevention and pursuit rested overwhelmingly on neighbours inside small rural burhs and hamlets. Every free male aged twelve and over had to join a ten-man <strong>tithing</strong> bound by collective financial responsibility: if one member committed a theft and absconded, the remaining nine men had to bring him before the hundred court or pay a fine. Likewise, when an offence occurred, victims or witnesses shouted the <strong>hue and cry</strong>, obliging every villager within earshot to abandon their ploughs and pursue the fugitive. Even inside hundred and shire courts, guilt or credibility rested on local <em>oath-helpers</em> who knew the accused’s character intimately. Therefore, because the king lacked any paid constabulary, everyday policing and courtroom credibility depended heavily on local village communities.</p><p>However, Anglo-Saxon kings exercised decisive top-down authority in defining crimes, standardising compensation, and overseeing local enforcement. Rulers such as Æthelred and Cnut issued unified <strong>written law codes</strong> protecting the ‘King’s Mund’, meaning royal peace, fixing exact <strong>Saxon Wergild</strong> schedules to halt destructive blood feuds, and decreeing capital hanging or corporal mutilation for treason, arson, counterfeiting coins, and repeat theft. Crucially, the monarch appointed the <strong>shire reeve</strong>, or sheriff, in each county to inspect tithings twice a year, summon the posse, and ensure royal sentences were carried out. Consequently, royal authority mattered crucially as the supervising framework that standardised rules and enforced compliance across shires.</p><p>Furthermore, the Christian Church provided an essential third pillar whenever human witnesses and royal officials reached deadlock. Swearing oaths on holy relics deterred perjury through terror of eternal damnation, while priests conducted <strong>trials by ordeal</strong>—using hot iron, boiling water, or consecrated bread—so God Himself could deliver a verdict in hard cases. Thus, the Christian Church bridged the gap between village policing and royal authority by anchoring oath-taking and ordeal verdicts in shared religious fear.</p><p>Overall, I largely agree with the statement. While Anglo-Saxon kings set the national rules through law codes and shire reeves and the Church decided contested trials, royal authority lacked salaried officers on the ground—meaning peace depended daily on ten-man tithings and neighbours answering the hue and cry.</p>",
        "model_tiers": {
          "tier_4m": {
            "title": "4/16 One-Sided Assertion",
            "score": "4 / 16 Marks (+1 SPaG)",
            "level": "Level 1 (Generalised Assertions)",
            "text": "I agree because Anglo-Saxon villages had no police officers, so neighbours in tithings had to chase criminals using the hue and cry. Kings wrote laws, so both mattered.",
            "verdict": "AO1/AO2 Level 1 (4 marks + 1 SPaG). Brief assertions mentioning tithings and laws without developed evidence or sustained evaluation."
          },
          "tier_10m": {
            "title": "10/16 Two-Sided Descriptive",
            "score": "10 / 16 Marks (+2–3 SPaG)",
            "level": "Level 3 Low (Balanced Description / Lacks Sustained Criteria)",
            "text": "<p>On the one hand, local communities did most law enforcement. Men aged twelve joined tithings of ten neighbours and had to pay a fine if one escaped, while villagers chased thieves when the hue and cry was shouted.</p><p>On the other hand, kings issued written law codes setting Saxon Wergild amounts and appointed shire reeves to run shire courts and punish treason or coin-forging.</p><p>In conclusion, communities mattered more every day, though kings made the laws.</p>",
            "verdict": "AO1/AO2 Level 3 Low (10 marks + 2 SPaG). Accurate two-sided coverage of the stimulus prompts, but omits the third factor (Church oaths/trial by ordeal) and lacks sustained evaluative criteria."
          },
          "tier_16m": {
            "title": "16/16 Grade 9 Exam ★",
            "score": "16 / 16 Marks (+4 SPaG)",
            "level": "Level 4 Top (Substantiated Evaluative Judgement)",
            "badge": "Edexcel Benchmark",
            "text": "<p>Local village communities were clearly the everyday engine of law enforcement in Anglo-Saxon England because the kingdom possessed no paid police force. Nevertheless, local collective policing did not operate in a vacuum: Anglo-Saxon monarchs constructed the legal framework, supervised county courts through shire reeves, and relied alongside communities on the spiritual authority of the Christian Church.</p><p>In support of the statement, day-to-day crime prevention and pursuit rested overwhelmingly on neighbours inside small rural burhs and hamlets. Every free male aged twelve and over had to join a ten-man <strong>tithing</strong> bound by collective financial responsibility: if one member committed a theft and absconded, the remaining nine men had to bring him before the hundred court or pay a fine. Likewise, when an offence occurred, victims or witnesses shouted the <strong>hue and cry</strong>, obliging every villager within earshot to abandon their ploughs and pursue the fugitive. Even inside hundred and shire courts, guilt or credibility rested on local <em>oath-helpers</em> who knew the accused’s character intimately. Therefore, because the king lacked any paid constabulary, everyday policing and courtroom credibility depended heavily on local village communities.</p><p>However, Anglo-Saxon kings exercised decisive top-down authority in defining crimes, standardising compensation, and overseeing local enforcement. Rulers such as Æthelred and Cnut issued unified <strong>written law codes</strong> protecting the ‘King’s Mund’, meaning royal peace, fixing exact <strong>Saxon Wergild</strong> schedules to halt destructive blood feuds, and decreeing capital hanging or corporal mutilation for treason, arson, counterfeiting coins, and repeat theft. Crucially, the monarch appointed the <strong>shire reeve</strong>, or sheriff, in each county to inspect tithings twice a year, summon the posse, and ensure royal sentences were carried out. Consequently, royal authority mattered crucially as the supervising framework that standardised rules and enforced compliance across shires.</p><p>Furthermore, the Christian Church provided an essential third pillar whenever human witnesses and royal officials reached deadlock. Swearing oaths on holy relics deterred perjury through terror of eternal damnation, while priests conducted <strong>trials by ordeal</strong>—using hot iron, boiling water, or consecrated bread—so God Himself could deliver a verdict in hard cases. Thus, the Christian Church bridged the gap between village policing and royal authority by anchoring oath-taking and ordeal verdicts in shared religious fear.</p><p>Overall, I largely agree with the statement. While Anglo-Saxon kings set the national rules through law codes and shire reeves and the Church decided contested trials, royal authority lacked salaried officers on the ground—meaning peace depended daily on ten-man tithings and neighbours answering the hue and cry.</p>",
            "verdict": "AO1/AO2 Level 4 Top (16 marks + 4 SPaG). Weighs local community mechanisms against royal centralisation and Church trials, reaching a balanced judgement on framework vs daily execution."
          }
        },
        "pdfUrl": "/pdfs/mocks/crime_punishment/mock_a_2026_predict.pdf",
        "mockUrl": "/gcse-crime-punishment-c1000-present/",
        "spag_marks": 4,
        "tariff": "16 Marks + 4 SPaG"
      }
    ],
    "lesson_1_2": [
      {
        "id": "cp_l1_2_extra_q3",
        "mockId": "cp_hub_practice",
        "qCode": "3",
        "mockTitle": "Edexcel-Style Option 10 Practice Station (Thematic Study)",
        "paperCode": "Option 10 (1HI0/10)",
        "type": "4-Mark Similarity",
        "marks": 4,
        "targetMins": 5,
        "questionText": "Explain one way in which public attitudes towards breaking William I’s Forest Laws in Norman England were similar to attitudes towards smuggling tobacco and alcohol in modern Britain (c1900–present).",
        "stimulus": [],
        "sourceExtract": "",
        "modelAnswer": "One clear similarity is that ordinary communities in both periods viewed these offences as acceptable \"social crimes\" rather than moral wrongs, making enforcement difficult. After 1066, English peasants deeply resented William I’s Forest Laws—which fenced off 30% of England for royal hunting and outlawed taking deer or firewood—so villagers sheltered local poachers rather than reporting them to hated foresters. Similarly, in modern Britain (c1900–present), many citizens buy cheap untaxed cigarettes or alcohol brought back illegally without paying customs duty, viewing tax evasion against the government as a victimless offence.",
        "model_tiers": {
          "tier_1m": {
            "title": "1/4 General Assertion",
            "score": "1 / 4 Marks",
            "level": "Level 1 (Simple / Generalised Statement)",
            "text": "In both Norman England and modern Britain, ordinary people did not think poaching or smuggling cheap cigarettes was a real crime.",
            "verdict": "AO2 Level 1 (1 mark) • AO1 Level 0 (0 marks). Identifies shared public tolerance without naming Forest Laws, social crime, or customs duty."
          },
          "tier_2m": {
            "title": "2/4 Undetailed / One-Sided",
            "score": "2 / 4 Marks",
            "level": "Level 1 Top / Level 2 Low (Limited Period Detail)",
            "text": "Both were viewed as social crimes. Under William I’s Forest Laws peasants lost common hunting rights across 30% of England, so villagers protected poachers.",
            "verdict": "AO2 Level 1 (1 mark) • AO1 Level 1 (1 mark). Detailed on Norman Forest Laws, but lacks explicit parallel detail on modern duty-free tobacco/alcohol smuggling."
          },
          "tier_4m": {
            "title": "4/4 Grade 9 Exam ★",
            "score": "4 / 4 Marks",
            "level": "Level 2 Top (Pearson Exam Standard)",
            "badge": "Edexcel Benchmark",
            "text": "One clear similarity is that ordinary communities in both periods viewed these offences as acceptable \"social crimes\" rather than moral wrongs, making enforcement difficult. After 1066, English peasants deeply resented William I’s Forest Laws—which fenced off 30% of England for royal hunting and outlawed taking deer or firewood—so villagers sheltered local poachers rather than reporting them to hated foresters. Similarly, in modern Britain (c1900–present), many citizens buy cheap untaxed cigarettes or alcohol brought back illegally without paying customs duty, viewing tax evasion against the government as a victimless offence.",
            "verdict": "AO2 Level 2 (2 marks) • AO1 Level 2 (2 marks). Crisp cross-period \"social crime\" comparison grounded in specific Norman and modern evidence."
          }
        },
        "pdfUrl": "/pdfs/mocks/crime_punishment/mock_a_2026_predict.pdf",
        "mockUrl": "/gcse-crime-punishment-c1000-present/"
      },
      {
        "id": "cp_l1_2_extra_q4",
        "mockId": "cp_hub_practice",
        "qCode": "4",
        "mockTitle": "Edexcel-Style Option 10 Practice Station (Thematic Study)",
        "paperCode": "Option 10 (1HI0/10)",
        "type": "12-Mark Causation",
        "marks": 12,
        "targetMins": 18,
        "questionText": "Explain why King William I introduced harsh new crimes and punishments in England after 1066.",
        "stimulus": [
          "Anglo-Saxon rebellions (1068–70)",
          "William I’s Forest Laws and the Murdrum fine"
        ],
        "sourceExtract": "",
        "modelAnswer": "<p>First, William I faced fierce <strong>Anglo-Saxon rebellions between 1068 and 1070</strong> as fewer than 10,000 Norman settlers sought to control roughly two million conquered English subjects. Major uprisings in Exeter, York, and the East Anglian Fens convinced William that mild penalties would invite overthrow; consequently, he combined capital executions of rebel leaders with terrifying collective reprisals—most notably the Harrying of the North in 1069–70, where burning crops and livestock starved an estimated 100,000 people to deter future revolt. Therefore, severe military insecurity forced William to introduce terrifying punishments to crush English resistance and protect Norman rule.</p><p>Second, William created new statutory offences—specifically <strong>the Murdrum fine and Forest Laws</strong>—to protect Norman lives and aristocratic privilege. Under the Murdrum law, if a Norman was found secretly killed and the culprit went uncaptured within five days, the entire local hundred had to pay a crippling collective fine, forcing English villages to police anti-Norman ambushes. Simultaneously, William designated roughly 30% of England as Royal Forest for elite hunting, employing hated foresters and threatening blinding, castration, or hanging against peasants caught poaching deer or cutting timber. Consequently, protecting an outnumbered Norman elite and asserting exclusive hunting privileges directly explain why William created harsh new crimes after 1066.</p><p>Finally, William reshaped punishment to <strong>centralise royal authority and enrich the Crown treasury</strong>. Abolishing the old Saxon Wergild paid to victims’ families, William decreed that all criminal fines and forfeited estates be paid directly to the King, turning every felony into an insult against royal majesty while adding martial <strong>trial by combat</strong> to reflect Norman warrior status. Thus, redirecting compensation to the Crown both enriched the royal treasury and stamped absolute Norman authority over English justice.</p>",
        "model_tiers": {
          "tier_3m": {
            "title": "3/12 Simple Story",
            "score": "3 / 12 Marks",
            "level": "Level 1 (Simple / Generalised Statements)",
            "text": "William I brought in harsh laws after 1066 because the English hated the Normans and kept rebelling. He also loved hunting deer so he made the Forest Laws and blinded poachers.",
            "verdict": "AO1/AO2 Level 1 (3 marks). Simple narrative touching on rebellion and hunting without analytical PEEL links or Murdrum/Wergild evidence."
          },
          "tier_6m": {
            "title": "6/12 Descriptive / Two Prompts Only",
            "score": "6 / 12 Marks",
            "level": "Level 2 Ceiling (Descriptive / Lacks Causal Analysis)",
            "text": "<p>One reason was <strong>Anglo-Saxon rebellions in 1068–70</strong> in York and East Anglia. Because Normans were outnumbered, William executed rebels and destroyed northern farmland in the Harrying of the North so 100,000 starved as a warning.</p><p>Another reason was <strong>Forest Laws and the Murdrum fine</strong>. If a Norman was murdered and the killer escaped, the whole hundred paid a huge Murdrum fine, while Forest Laws reserved 30% of England for royal hunting and punished poachers with blinding.</p>",
            "verdict": "AO1/AO2 Level 2 Max (6 marks). Covers both stimulus prompts accurately, but omits a third distinct factor from own knowledge (ending the Saxon Wergild to divert fines into the King’s treasury and introducing trial by combat)."
          },
          "tier_12m": {
            "title": "12/12 Grade 9 Exam ★",
            "score": "12 / 12 Marks",
            "level": "Level 4 Top (Pearson Exam Standard)",
            "badge": "Edexcel Benchmark",
            "text": "<p>First, William I faced fierce <strong>Anglo-Saxon rebellions between 1068 and 1070</strong> as fewer than 10,000 Norman settlers sought to control roughly two million conquered English subjects. Major uprisings in Exeter, York, and the East Anglian Fens convinced William that mild penalties would invite overthrow; consequently, he combined capital executions of rebel leaders with terrifying collective reprisals—most notably the Harrying of the North in 1069–70, where burning crops and livestock starved an estimated 100,000 people to deter future revolt. Therefore, severe military insecurity forced William to introduce terrifying punishments to crush English resistance and protect Norman rule.</p><p>Second, William created new statutory offences—specifically <strong>the Murdrum fine and Forest Laws</strong>—to protect Norman lives and aristocratic privilege. Under the Murdrum law, if a Norman was found secretly killed and the culprit went uncaptured within five days, the entire local hundred had to pay a crippling collective fine, forcing English villages to police anti-Norman ambushes. Simultaneously, William designated roughly 30% of England as Royal Forest for elite hunting, employing hated foresters and threatening blinding, castration, or hanging against peasants caught poaching deer or cutting timber. Consequently, protecting an outnumbered Norman elite and asserting exclusive hunting privileges directly explain why William created harsh new crimes after 1066.</p><p>Finally, William reshaped punishment to <strong>centralise royal authority and enrich the Crown treasury</strong>. Abolishing the old Saxon Wergild paid to victims’ families, William decreed that all criminal fines and forfeited estates be paid directly to the King, turning every felony into an insult against royal majesty while adding martial <strong>trial by combat</strong> to reflect Norman warrior status. Thus, redirecting compensation to the Crown both enriched the royal treasury and stamped absolute Norman authority over English justice.</p>",
            "verdict": "AO1/AO2 Level 4 Top (12 marks). Three sustained analytical paragraphs linking military insecurity, Norman elite protection, and royal revenue centralisation."
          }
        },
        "pdfUrl": "/pdfs/mocks/crime_punishment/mock_a_2026_predict.pdf",
        "mockUrl": "/gcse-crime-punishment-c1000-present/"
      }
    ],
    "lesson_1_3": [
      {
        "id": "cp_l1_3_extra_q3",
        "mockId": "cp_hub_practice",
        "qCode": "3",
        "mockTitle": "Edexcel-Style Option 10 Practice Station (Thematic Study)",
        "paperCode": "Option 10 (1HI0/10)",
        "type": "4-Mark Difference",
        "marks": 4,
        "targetMins": 5,
        "questionText": "Explain one way in which royal courts in later medieval England (1154–1500) were different from courts in Anglo-Saxon England (c1000–1066).",
        "stimulus": [],
        "sourceExtract": "",
        "modelAnswer": "One major difference was that Henry II established a uniform national Common Law enforced by travelling royal judges, whereas Anglo-Saxon courts relied heavily on regional customs and local shire or hundred assemblies. In Anglo-Saxon England (c1000–1066), local elders and oath-helpers judged cases largely by oral shire custom, turning to Church ordeals when deadlocked. In contrast, under the Assize of Clarendon (1166), Henry II sent royal circuit judges (\"justices in eyre\") across England to try serious felonies using standardised written royal law and county gaols.",
        "model_tiers": {
          "tier_1m": {
            "title": "1/4 General Assertion",
            "score": "1 / 4 Marks",
            "level": "Level 1 (Simple / Generalised Statement)",
            "text": "Henry II sent royal judges around the country to use the same laws everywhere, whereas Anglo-Saxon courts were local.",
            "verdict": "AO2 Level 1 (1 mark) • AO1 Level 0 (0 marks). Valid contrast lacking specific detail on shire/hundred custom vs the 1166 Assize of Clarendon and Common Law."
          },
          "tier_2m": {
            "title": "2/4 Undetailed / One-Sided",
            "score": "2 / 4 Marks",
            "level": "Level 1 Top / Level 2 Low (Limited Period Detail)",
            "text": "Under Henry II’s Assize of Clarendon in 1166, royal circuit judges travelled around England applying written Common Law, which was much more centralised.",
            "verdict": "AO2 Level 1 (1 mark) • AO1 Level 1 (1 mark). Strong detail on Henry II, needing explicit contrast with Anglo-Saxon hundred/shire custom."
          },
          "tier_4m": {
            "title": "4/4 Grade 9 Exam ★",
            "score": "4 / 4 Marks",
            "level": "Level 2 Top (Pearson Exam Standard)",
            "badge": "Edexcel Benchmark",
            "text": "One major difference was that Henry II established a uniform national Common Law enforced by travelling royal judges, whereas Anglo-Saxon courts relied heavily on regional customs and local shire or hundred assemblies. In Anglo-Saxon England (c1000–1066), local elders and oath-helpers judged cases largely by oral shire custom, turning to Church ordeals when deadlocked. In contrast, under the Assize of Clarendon (1166), Henry II sent royal circuit judges (\"justices in eyre\") across England to try serious felonies using standardised written royal law and county gaols.",
            "verdict": "AO2 Level 2 (2 marks) • AO1 Level 2 (2 marks). Precise institutional comparison across Anglo-Saxon and Angevin medieval periods."
          }
        },
        "pdfUrl": "/pdfs/mocks/crime_punishment/mock_a_2026_predict.pdf",
        "mockUrl": "/gcse-crime-punishment-c1000-present/"
      },
      {
        "id": "cp_l1_3_extra_q6",
        "mockId": "cp_hub_practice",
        "qCode": "6",
        "mockTitle": "Edexcel-Style Option 10 Practice Station (Thematic Study)",
        "paperCode": "Option 10 (1HI0/10)",
        "type": "16+4 Mark Evaluative Judgement",
        "marks": 16,
        "spagMarks": 4,
        "marksDisplay": "16 Marks + 4 SPaG",
        "targetMins": 25,
        "questionText": "‘Between c1000 and c1500, law enforcement in England changed very little because it remained dependent on unpaid local communities.’ How far do you agree? Explain your answer.",
        "stimulus": [
          "tithings, the hue and cry and parish constables",
          "Justices of the Peace (1361) and royal judges"
        ],
        "sourceExtract": "",
        "modelAnswer": "<p>Across the entire medieval period from c1000 to c1500, England never created a salaried police force, leaving everyday pursuit of suspects heavily reliant on unpaid neighbours. Even so, claiming law enforcement \"changed very little\" seriously underestimates the steady expansion of royal officials, central courts, and Crown-appointed magistrates after 1154, alongside dramatic shifts in trial procedures after 1215.</p><p>On the one hand, grassroots street and village enforcement displayed remarkable continuity across all five centuries. Anglo-Saxon <strong>tithings</strong>, continued by the Normans as frankpledge, and the <strong>hue and cry</strong> remained the frontline method for raising the alarm and chasing thieves through fields and town lanes right up to 1500. Even when Edward I’s Statute of Winchester in 1285 formalised the <strong>parish constable</strong> and town night watches, these men were unpaid local householders serving one-year duties alongside their normal trades rather than professional state officers. Therefore, at street and village level, reliance on unpaid community duty showed genuine continuity across the medieval period.</p><p>On the other hand, royal government took increasingly direct command over serious crime investigation, detention, and courts after 1154. Under the Assize of Clarendon in 1166, Henry II dispatched travelling <strong>royal judges</strong>, meaning \"justices in eyre\", to try felonies under uniform Common Law and ordered sheriffs to build county gaols. Richard I introduced county <strong>coroners</strong> in 1194 to investigate unnatural deaths and expanded keepers of the peace in 1195, while from 1285 sheriffs could compel local men into an armed <em>posse comitatus</em> when the hue and cry failed. Consequently, royal oversight over investigation, county gaols, and felony trials changed law enforcement far more significantly than the statement suggests.</p><p>Most decisively, the <strong>Justices of the Peace Act in 1361</strong> shifted local judicial power away from traditional community hundred courts into the hands of Crown-appointed gentry magistrates. Meeting four times a year in Quarter Sessions, JPs held royal authority to arrest suspects, enforce the 1351 Statute of Labourers, and try minor and middling crimes—while Pope Innocent III’s 1215 ban on trial by ordeal replaced supernatural community rituals with twelve-man petty juries. As a result, the rise of Crown-appointed JPs and secular trial juries decisively transformed medieval justice from local custom into royal administration.</p><p>In conclusion, I only partly agree. While catching a thief on foot still depended on unpaid villagers, watchmen, and parish constables in 1500 just as in 1000, who supervised them, who investigated deaths, and who judged suspects transformed fundamentally from local custom to royal Common Law and Crown-appointed JPs.</p>",
        "model_tiers": {
          "tier_4m": {
            "title": "4/16 One-Sided Assertion",
            "score": "4 / 16 Marks (+1 SPaG)",
            "level": "Level 1 (Generalised Assertions)",
            "text": "I agree because there were no police officers in medieval England, so villagers still used tithings and the hue and cry from 1000 to 1500.",
            "verdict": "AO1/AO2 Level 1 (4 marks + 1 SPaG). One-sided general assertion ignoring post-1154 royal centralisation."
          },
          "tier_10m": {
            "title": "10/16 Two-Sided Descriptive",
            "score": "10 / 16 Marks (+2–3 SPaG)",
            "level": "Level 3 Low (Balanced Description / Lacks Sustained Criteria)",
            "text": "<p>There was strong continuity because tithings and the hue and cry carried on throughout c1000–c1500, and parish constables from 1285 were unpaid locals serving for a year.</p><p>However, there were big changes too. Henry II sent royal judges around England in 1166, coroners started in 1194, and the 1361 Justices of the Peace Act let Crown-appointed lords judge crimes four times a year.</p>",
            "verdict": "AO1/AO2 Level 3 Low (10 marks + 2 SPaG). Balanced description of continuity and change, needing explicit analytical criteria distinguishing physical pursuit from judicial supervision."
          },
          "tier_16m": {
            "title": "16/16 Grade 9 Exam ★",
            "score": "16 / 16 Marks (+4 SPaG)",
            "level": "Level 4 Top (Substantiated Evaluative Judgement)",
            "badge": "Edexcel Benchmark",
            "text": "<p>Across the entire medieval period from c1000 to c1500, England never created a salaried police force, leaving everyday pursuit of suspects heavily reliant on unpaid neighbours. Even so, claiming law enforcement \"changed very little\" seriously underestimates the steady expansion of royal officials, central courts, and Crown-appointed magistrates after 1154, alongside dramatic shifts in trial procedures after 1215.</p><p>On the one hand, grassroots street and village enforcement displayed remarkable continuity across all five centuries. Anglo-Saxon <strong>tithings</strong>, continued by the Normans as frankpledge, and the <strong>hue and cry</strong> remained the frontline method for raising the alarm and chasing thieves through fields and town lanes right up to 1500. Even when Edward I’s Statute of Winchester in 1285 formalised the <strong>parish constable</strong> and town night watches, these men were unpaid local householders serving one-year duties alongside their normal trades rather than professional state officers. Therefore, at street and village level, reliance on unpaid community duty showed genuine continuity across the medieval period.</p><p>On the other hand, royal government took increasingly direct command over serious crime investigation, detention, and courts after 1154. Under the Assize of Clarendon in 1166, Henry II dispatched travelling <strong>royal judges</strong>, meaning \"justices in eyre\", to try felonies under uniform Common Law and ordered sheriffs to build county gaols. Richard I introduced county <strong>coroners</strong> in 1194 to investigate unnatural deaths and expanded keepers of the peace in 1195, while from 1285 sheriffs could compel local men into an armed <em>posse comitatus</em> when the hue and cry failed. Consequently, royal oversight over investigation, county gaols, and felony trials changed law enforcement far more significantly than the statement suggests.</p><p>Most decisively, the <strong>Justices of the Peace Act in 1361</strong> shifted local judicial power away from traditional community hundred courts into the hands of Crown-appointed gentry magistrates. Meeting four times a year in Quarter Sessions, JPs held royal authority to arrest suspects, enforce the 1351 Statute of Labourers, and try minor and middling crimes—while Pope Innocent III’s 1215 ban on trial by ordeal replaced supernatural community rituals with twelve-man petty juries. As a result, the rise of Crown-appointed JPs and secular trial juries decisively transformed medieval justice from local custom into royal administration.</p><p>In conclusion, I only partly agree. While catching a thief on foot still depended on unpaid villagers, watchmen, and parish constables in 1500 just as in 1000, who supervised them, who investigated deaths, and who judged suspects transformed fundamentally from local custom to royal Common Law and Crown-appointed JPs.</p>",
            "verdict": "AO1/AO2 Level 4 Top (16 marks + 4 SPaG). Sustains a sophisticated distinction between unpaid grassroots pursuit (continuity) and royal judicial/magisterial centralisation (change)."
          }
        },
        "pdfUrl": "/pdfs/mocks/crime_punishment/mock_a_2026_predict.pdf",
        "mockUrl": "/gcse-crime-punishment-c1000-present/",
        "spag_marks": 4,
        "tariff": "16 Marks + 4 SPaG"
      }
    ],
    "lesson_1_4": [
      {
        "id": "cp_l1_4_extra_q3",
        "mockId": "cp_hub_practice",
        "qCode": "3",
        "mockTitle": "Edexcel-Style Option 10 Practice Station (Thematic Study)",
        "paperCode": "Option 10 (1HI0/10)",
        "type": "4-Mark Difference",
        "marks": 4,
        "targetMins": 5,
        "questionText": "Explain one way in which deciding guilt or innocence in English courts after 1215 was different from deciding guilt or innocence in the eleventh and twelfth centuries.",
        "stimulus": [],
        "sourceExtract": "",
        "modelAnswer": "One decisive difference was the replacement of supernatural trials by ordeal with verdicts delivered by twelve-man human trial juries after 1215. During the eleventh and twelfth centuries, when local courts could not establish guilt, priests administered trials by hot iron, boiling water, or cold water so God could reveal the truth—plus Norman trial by combat. After Pope Innocent III banned clergy from blessing ordeals at the Fourth Lateran Council in November 1215, King Henry III’s judges ordered English courts by 1219 to rely on petty juries weighing witness evidence.",
        "model_tiers": {
          "tier_1m": {
            "title": "1/4 General Assertion",
            "score": "1 / 4 Marks",
            "level": "Level 1 (Simple / Generalised Statement)",
            "text": "Before 1215 priests used trial by hot iron or water so God could decide, whereas after 1215 juries decided guilt instead.",
            "verdict": "AO2 Level 1 (1 mark) • AO1 Level 0 (0 marks). Valid general contrast without naming Pope Innocent III’s 1215 ban or twelve-man petty juries."
          },
          "tier_2m": {
            "title": "2/4 Undetailed / One-Sided",
            "score": "2 / 4 Marks",
            "level": "Level 1 Top / Level 2 Low (Limited Period Detail)",
            "text": "Before 1215 courts used trials by hot iron and cold water where healed burns meant God judged the suspect innocent, until the Pope banned priests from taking part in 1215.",
            "verdict": "AO2 Level 1 (1 mark) • AO1 Level 1 (1 mark). Accurate pre-1215 detail, needing explicit explanation of how 1219 royal petty juries replaced ordeals."
          },
          "tier_4m": {
            "title": "4/4 Grade 9 Exam ★",
            "score": "4 / 4 Marks",
            "level": "Level 2 Top (Pearson Exam Standard)",
            "badge": "Edexcel Benchmark",
            "text": "One decisive difference was the replacement of supernatural trials by ordeal with verdicts delivered by twelve-man human trial juries after 1215. During the eleventh and twelfth centuries, when local courts could not establish guilt, priests administered trials by hot iron, boiling water, or cold water so God could reveal the truth—plus Norman trial by combat. After Pope Innocent III banned clergy from blessing ordeals at the Fourth Lateran Council in November 1215, King Henry III’s judges ordered English courts by 1219 to rely on petty juries weighing witness evidence.",
            "verdict": "AO2 Level 2 (2 marks) • AO1 Level 2 (2 marks). Sharp causal contrast across the 1215 papal turning point."
          }
        },
        "pdfUrl": "/pdfs/mocks/crime_punishment/mock_a_2026_predict.pdf",
        "mockUrl": "/gcse-crime-punishment-c1000-present/"
      },
      {
        "id": "cp_l1_4_extra_q5",
        "mockId": "cp_hub_practice",
        "qCode": "5",
        "mockTitle": "Edexcel-Style Option 10 Practice Station (Thematic Study)",
        "paperCode": "Option 10 (1HI0/10)",
        "type": "16+4 Mark Evaluative Judgement",
        "marks": 16,
        "spagMarks": 4,
        "marksDisplay": "16 Marks + 4 SPaG",
        "targetMins": 25,
        "questionText": "‘The main impact of the Church on English justice in the early thirteenth century was allowing guilty criminals to escape royal punishment.’ How far do you agree? Explain your answer.",
        "stimulus": [
          "Benefit of Clergy and Sanctuary",
          "Pope Innocent III ending trial by ordeal (1215)"
        ],
        "sourceExtract": "",
        "modelAnswer": "<p>In the early thirteenth century, separate ecclesiastical privileges frustrated royal sheriffs and judges by shielding thousands of felons from the King’s gallows. Nevertheless, reducing the medieval Church’s impact merely to \"helping criminals escape\" is overly narrow: the Church deliberately championed Christian reformation over bloodshed, policed moral behaviour across every parish, and fundamentally modernised English trials in 1215.</p><p>In support of the statement, <strong>Benefit of Clergy and Sanctuary</strong> created glaring loopholes in royal deterrence. Originally intended so ordained priests would be tried only in Bishop’s courts, Benefit of Clergy was claimed by any man who memorised Psalm 51:1, the <em>‘neck verse’</em> —allowing literate laymen to escape hanging in exchange for lenient penances or pilgrimages, while excluding women completely because women could not be priests. Similarly, fugitives reaching a designated abbey or cathedral knocker claimed <strong>Sanctuary</strong> for forty days where no sheriff dared arrest them, before swearing to <em>abjure the realm</em> into exile—often slipping back into England unpunished. Therefore, Benefit of Clergy and Sanctuary genuinely undermined royal deterrence by enabling many guilty offenders to avoid the King’s gallows.</p><p>However, these Church practices reflected a principled theological commitment to <strong>rehabilitation and mercy</strong> rather than lawlessness. Whereas royal courts relied heavily on capital hanging to deter crime, Church courts sought to save the sinner’s immortal soul through confession, public penance, and spiritual reform—preserving the rehabilitative ideal centuries before modern prison reformers, while actively prosecuting moral offences like slander, adultery, and heresy across society. Consequently, the Church’s influence went far beyond helping criminals escape, as its courts disciplined everyday morality while championing spiritual reform.</p><p>Most importantly, the Church reshaped secular English trials forever when <strong>Pope Innocent III ended trial by ordeal</strong> at the Fourth Lateran Council in November 1215. Forbidding Catholic priests from blessing hot iron or water forced King Henry III’s government in 1219 to instruct circuit judges to use twelve-man trial juries instead, accelerating rational evidence-based verdicts across England. Thus, abolishing trial by ordeal proved far more consequential than ecclesiastical loopholes because it permanently transformed how guilt was decided in English royal courts.</p><p>Overall, I disagree that shielding criminals was the Church’s <em>main</em> impact. While Benefit of Clergy and Sanctuary clearly created an unequal two-tier loophole against royal hanging, Pope Innocent III’s 1215 abolition of trial by ordeal had a far deeper, permanent impact by birthing English trial by jury.</p>",
        "model_tiers": {
          "tier_4m": {
            "title": "4/16 One-Sided Assertion",
            "score": "4 / 16 Marks (+1 SPaG)",
            "level": "Level 1 (Generalised Assertions)",
            "text": "I agree because criminals could run into a church for Sanctuary or read a Bible verse to get Benefit of Clergy so they did not get hanged.",
            "verdict": "AO1/AO2 Level 1 (4 marks + 1 SPaG). One-sided summary of Sanctuary and Benefit of Clergy without counter-arguments on 1215 or moral reform."
          },
          "tier_10m": {
            "title": "10/16 Two-Sided Descriptive",
            "score": "10 / 16 Marks (+2–3 SPaG)",
            "level": "Level 3 Low (Balanced Description / Lacks Sustained Criteria)",
            "text": "<p>On the one hand, Benefit of Clergy let men memorise Psalm 51, known as the neck verse, to be tried in lenient Church courts instead of being hanged, while Sanctuary stopped sheriffs arresting fugitives for 40 days before exile.</p><p>On the other hand, Church courts tried moral crimes to reform sinners, and in 1215 Pope Innocent III banned priests from running trials by ordeal, which led to trial by jury.</p>",
            "verdict": "AO1/AO2 Level 3 Low (10 marks + 2 SPaG). Accurate balance across both prompts, needing sustained evaluative weighing of short-term loopholes vs long-term jury reform."
          },
          "tier_16m": {
            "title": "16/16 Grade 9 Exam ★",
            "score": "16 / 16 Marks (+4 SPaG)",
            "level": "Level 4 Top (Substantiated Evaluative Judgement)",
            "badge": "Edexcel Benchmark",
            "text": "<p>In the early thirteenth century, separate ecclesiastical privileges frustrated royal sheriffs and judges by shielding thousands of felons from the King’s gallows. Nevertheless, reducing the medieval Church’s impact merely to \"helping criminals escape\" is overly narrow: the Church deliberately championed Christian reformation over bloodshed, policed moral behaviour across every parish, and fundamentally modernised English trials in 1215.</p><p>In support of the statement, <strong>Benefit of Clergy and Sanctuary</strong> created glaring loopholes in royal deterrence. Originally intended so ordained priests would be tried only in Bishop’s courts, Benefit of Clergy was claimed by any man who memorised Psalm 51:1, the <em>‘neck verse’</em> —allowing literate laymen to escape hanging in exchange for lenient penances or pilgrimages, while excluding women completely because women could not be priests. Similarly, fugitives reaching a designated abbey or cathedral knocker claimed <strong>Sanctuary</strong> for forty days where no sheriff dared arrest them, before swearing to <em>abjure the realm</em> into exile—often slipping back into England unpunished. Therefore, Benefit of Clergy and Sanctuary genuinely undermined royal deterrence by enabling many guilty offenders to avoid the King’s gallows.</p><p>However, these Church practices reflected a principled theological commitment to <strong>rehabilitation and mercy</strong> rather than lawlessness. Whereas royal courts relied heavily on capital hanging to deter crime, Church courts sought to save the sinner’s immortal soul through confession, public penance, and spiritual reform—preserving the rehabilitative ideal centuries before modern prison reformers, while actively prosecuting moral offences like slander, adultery, and heresy across society. Consequently, the Church’s influence went far beyond helping criminals escape, as its courts disciplined everyday morality while championing spiritual reform.</p><p>Most importantly, the Church reshaped secular English trials forever when <strong>Pope Innocent III ended trial by ordeal</strong> at the Fourth Lateran Council in November 1215. Forbidding Catholic priests from blessing hot iron or water forced King Henry III’s government in 1219 to instruct circuit judges to use twelve-man trial juries instead, accelerating rational evidence-based verdicts across England. Thus, abolishing trial by ordeal proved far more consequential than ecclesiastical loopholes because it permanently transformed how guilt was decided in English royal courts.</p><p>Overall, I disagree that shielding criminals was the Church’s <em>main</em> impact. While Benefit of Clergy and Sanctuary clearly created an unequal two-tier loophole against royal hanging, Pope Innocent III’s 1215 abolition of trial by ordeal had a far deeper, permanent impact by birthing English trial by jury.</p>",
            "verdict": "AO1/AO2 Level 4 Top (16 marks + 4 SPaG). Evaluates unequal clerical loopholes alongside Christian reform theology and the landmark 1215 jury transition."
          }
        },
        "pdfUrl": "/pdfs/mocks/crime_punishment/mock_a_2026_predict.pdf",
        "mockUrl": "/gcse-crime-punishment-c1000-present/",
        "spag_marks": 4,
        "tariff": "16 Marks + 4 SPaG"
      }
    ],
    "lesson_2_1": [
      {
        "id": "cp_l2_1_extra_q3",
        "mockId": "cp_hub_practice",
        "qCode": "3",
        "mockTitle": "Edexcel-Style Option 10 Practice Station (Thematic Study)",
        "paperCode": "Option 10 (1HI0/10)",
        "type": "4-Mark Similarity",
        "marks": 4,
        "targetMins": 5,
        "questionText": "Explain one way in which royal responses to treason in early modern England (c1500–c1700) were similar to royal responses to rebellion in Norman England (c1066–c1100).",
        "stimulus": [],
        "sourceExtract": "",
        "modelAnswer": "One clear similarity was the use of extreme, public capital punishment to terrify subjects and protect a vulnerable monarch’s authority. In Norman England after 1066, William I crushed Anglo-Saxon rebellions by executing rebel leaders and devastating northern farmland so nobody dared challenge Norman rule. Similarly, in early modern England (c1500–c1700), Tudor and Stuart monarchs lacking a standing police force executed traitors—such as Catholic plotters under Elizabeth I and the 1605 Gunpowder Plotters under James I—via public hanging, drawing, and quartering to deter future conspiracies.",
        "model_tiers": {
          "tier_1m": {
            "title": "1/4 General Assertion",
            "score": "1 / 4 Marks",
            "level": "Level 1 (Simple / Generalised Statement)",
            "text": "Both Norman and early modern kings punished traitors and rebels with brutal public executions to scare everyone else.",
            "verdict": "AO2 Level 1 (1 mark) • AO1 Level 0 (0 marks). Valid general point on public execution deterrence without specific period evidence."
          },
          "tier_2m": {
            "title": "2/4 Undetailed / One-Sided",
            "score": "2 / 4 Marks",
            "level": "Level 1 Top / Level 2 Low (Limited Period Detail)",
            "text": "In early modern England Tudor and Stuart monarchs publicly hanged, drawn, and quartered traitors like the 1605 Gunpowder Plotters to deter rebellions, just like William I did.",
            "verdict": "AO2 Level 1 (1 mark) • AO1 Level 1 (1 mark). Specific on 1605 early modern treason, needing matching concrete detail on Norman rebellion punishment."
          },
          "tier_4m": {
            "title": "4/4 Grade 9 Exam ★",
            "score": "4 / 4 Marks",
            "level": "Level 2 Top (Pearson Exam Standard)",
            "badge": "Edexcel Benchmark",
            "text": "One clear similarity was the use of extreme, public capital punishment to terrify subjects and protect a vulnerable monarch’s authority. In Norman England after 1066, William I crushed Anglo-Saxon rebellions by executing rebel leaders and devastating northern farmland so nobody dared challenge Norman rule. Similarly, in early modern England (c1500–c1700), Tudor and Stuart monarchs lacking a standing police force executed traitors—such as Catholic plotters under Elizabeth I and the 1605 Gunpowder Plotters under James I—via public hanging, drawing, and quartering to deter future conspiracies.",
            "verdict": "AO2 Level 2 (2 marks) • AO1 Level 2 (2 marks). Explicit analytical similarity supported by accurate Norman and Tudor/Stuart evidence."
          }
        },
        "pdfUrl": "/pdfs/mocks/crime_punishment/mock_a_2026_predict.pdf",
        "mockUrl": "/gcse-crime-punishment-c1000-present/"
      },
      {
        "id": "cp_l2_1_extra_q5",
        "mockId": "cp_hub_practice",
        "qCode": "5",
        "mockTitle": "Edexcel-Style Option 10 Practice Station (Thematic Study)",
        "paperCode": "Option 10 (1HI0/10)",
        "type": "16+4 Mark Evaluative Judgement",
        "marks": 16,
        "spagMarks": 4,
        "marksDisplay": "16 Marks + 4 SPaG",
        "targetMins": 25,
        "questionText": "‘Religious change was the most important factor affecting definitions of crime in early modern England, c1500–c1700.’ How far do you agree? Explain your answer.",
        "stimulus": [
          "heresy and treason under Tudor monarchs",
          "poverty, enclosures and vagabondage"
        ],
        "sourceExtract": "",
        "modelAnswer": "<p>Religious upheaval was a central engine redefining serious crime in early modern England, transforming private worship and witchcraft into capital felonies against Crown and God. Even so, economic pressures—population growth, land enclosures, and new import taxes—were equally powerful in criminalising everyday survival and trade among ordinary people through vagabondage, poaching, and smuggling laws.</p><p>In support of the statement, the sixteenth-century Reformation fused Church and Crown authority so tightly that <strong>heresy and treason</strong> became inseparable. After Henry VIII’s 1534 Act of Supremacy made the monarch head of the Church, denying royal religious authority became treason, while rapid dynastic swings saw Mary I burn 283 Protestants at the stake for heresy in 1553–58 and Elizabeth I and James I execute Catholic priests and plotters for treason after the 1570 Papal Bull and 1605 Gunpowder Plot. Religious change also sharpened <strong>witchcraft statutes</strong>: moving trials from lenient medieval Church courts into secular courts in 1542 and 1563 and culminating in James I’s capital 1604 Witchcraft Act and Puritan East Anglian panics in 1645–47. Therefore, religious division directly redefined heresy, treason, and witchcraft into major capital offences across early modern England.</p><p>However, sweeping socio-economic changes drove Parliament to invent harsh new crimes against <strong>vagabondage</strong> that affected far larger numbers of ordinary English families than heresy trials. As England’s population nearly doubled toward four million, rising inflation, sheep-farming <strong>enclosures</strong>, and the 1536–40 Dissolution of the Monasteries left thousands homeless. Terrified of \"masterless\" sturdy beggars—stoked by cheap printed pamphlets like Harman’s 1567 <em>Caveat</em>—Parliament passed punitive Vagrancy Acts — stocks in 1495, branding in 1547, and Houses of Correction in 1597 and 1601. Consequently, population growth and economic distress rivalled religion in importance by criminalising poverty and homelessness on a national scale.</p><p>Furthermore, elite wealth protection and fiscal policy redefined property crimes completely independently of religion. Landowners passed the 1671 Game Act restricting hunting to wealthy squires—expanding <strong>poaching</strong>—while seventeenth-century government import duties on tea, brandy, and cloth turned coastal <strong>smuggling</strong> into a booming ‘social’ crime and launched the capital Bloody Code by 1688. As a result, landowners’ protection of property and Crown customs policy reshaped everyday definitions of crime quite independently of religious conflict.</p><p>In conclusion, while religious change was the decisive factor redefining high-profile capital crimes against authority and morality — heresy, treason, and witchcraft, it was matched in everyday impact by economic and class pressures that criminalised vagabondage, poaching, and smuggling across England.</p>",
        "model_tiers": {
          "tier_4m": {
            "title": "4/16 One-Sided Assertion",
            "score": "4 / 16 Marks (+1 SPaG)",
            "level": "Level 1 (Generalised Assertions)",
            "text": "I agree because Tudor kings and queens kept changing religion between Catholic and Protestant, burning people for heresy and hanging Catholics for treason.",
            "verdict": "AO1/AO2 Level 1 (4 marks + 1 SPaG). One-sided summary of religious crimes ignoring vagabondage, witchcraft, and smuggling."
          },
          "tier_10m": {
            "title": "10/16 Two-Sided Descriptive",
            "score": "10 / 16 Marks (+2–3 SPaG)",
            "level": "Level 3 Low (Balanced Description / Lacks Sustained Criteria)",
            "text": "<p>Religious change created major crimes because Henry VIII broke with Rome, Mary I burned nearly 300 Protestants for heresy, and Elizabeth I and James I executed Catholic plotters for treason. Religion also made witchcraft a death-penalty crime in 1604.</p><p>On the other hand, rising population and enclosures caused homelessness, leading Parliament to criminalise vagabondage in 1547 and 1601, while import taxes increased smuggling.</p>",
            "verdict": "AO1/AO2 Level 3 Low (10 marks + 2 SPaG). Covers both sides with valid examples, needing sharper analytical weighing of elite/authority crimes vs mass socio-economic crimes."
          },
          "tier_16m": {
            "title": "16/16 Grade 9 Exam ★",
            "score": "16 / 16 Marks (+4 SPaG)",
            "level": "Level 4 Top (Substantiated Evaluative Judgement)",
            "badge": "Edexcel Benchmark",
            "text": "<p>Religious upheaval was a central engine redefining serious crime in early modern England, transforming private worship and witchcraft into capital felonies against Crown and God. Even so, economic pressures—population growth, land enclosures, and new import taxes—were equally powerful in criminalising everyday survival and trade among ordinary people through vagabondage, poaching, and smuggling laws.</p><p>In support of the statement, the sixteenth-century Reformation fused Church and Crown authority so tightly that <strong>heresy and treason</strong> became inseparable. After Henry VIII’s 1534 Act of Supremacy made the monarch head of the Church, denying royal religious authority became treason, while rapid dynastic swings saw Mary I burn 283 Protestants at the stake for heresy in 1553–58 and Elizabeth I and James I execute Catholic priests and plotters for treason after the 1570 Papal Bull and 1605 Gunpowder Plot. Religious change also sharpened <strong>witchcraft statutes</strong>: moving trials from lenient medieval Church courts into secular courts in 1542 and 1563 and culminating in James I’s capital 1604 Witchcraft Act and Puritan East Anglian panics in 1645–47. Therefore, religious division directly redefined heresy, treason, and witchcraft into major capital offences across early modern England.</p><p>However, sweeping socio-economic changes drove Parliament to invent harsh new crimes against <strong>vagabondage</strong> that affected far larger numbers of ordinary English families than heresy trials. As England’s population nearly doubled toward four million, rising inflation, sheep-farming <strong>enclosures</strong>, and the 1536–40 Dissolution of the Monasteries left thousands homeless. Terrified of \"masterless\" sturdy beggars—stoked by cheap printed pamphlets like Harman’s 1567 <em>Caveat</em>—Parliament passed punitive Vagrancy Acts — stocks in 1495, branding in 1547, and Houses of Correction in 1597 and 1601. Consequently, population growth and economic distress rivalled religion in importance by criminalising poverty and homelessness on a national scale.</p><p>Furthermore, elite wealth protection and fiscal policy redefined property crimes completely independently of religion. Landowners passed the 1671 Game Act restricting hunting to wealthy squires—expanding <strong>poaching</strong>—while seventeenth-century government import duties on tea, brandy, and cloth turned coastal <strong>smuggling</strong> into a booming ‘social’ crime and launched the capital Bloody Code by 1688. As a result, landowners’ protection of property and Crown customs policy reshaped everyday definitions of crime quite independently of religious conflict.</p><p>In conclusion, while religious change was the decisive factor redefining high-profile capital crimes against authority and morality — heresy, treason, and witchcraft, it was matched in everyday impact by economic and class pressures that criminalised vagabondage, poaching, and smuggling across England.</p>",
            "verdict": "AO1/AO2 Level 4 Top (16 marks + 4 SPaG). Integrates heresy/treason/witchcraft against vagabondage, enclosures, print panic, Game Acts, and smuggling."
          }
        },
        "pdfUrl": "/pdfs/mocks/crime_punishment/mock_a_2026_predict.pdf",
        "mockUrl": "/gcse-crime-punishment-c1000-present/",
        "spag_marks": 4,
        "tariff": "16 Marks + 4 SPaG"
      }
    ],
    "lesson_2_2": [
      {
        "id": "cp_l2_2_extra_q3",
        "mockId": "cp_hub_practice",
        "qCode": "3",
        "mockTitle": "Edexcel-Style Option 10 Practice Station (Thematic Study)",
        "paperCode": "Option 10 (1HI0/10)",
        "type": "4-Mark Difference",
        "marks": 4,
        "targetMins": 5,
        "questionText": "Explain one way in which urban street patrolling in early modern England (c1500–c1700) was different from urban policing in modern Britain (c1900–present).",
        "stimulus": [],
        "sourceExtract": "",
        "modelAnswer": "One clear difference is that early modern towns relied on unpaid amateur watchmen carrying basic lanterns, whereas modern British cities deploy salaried, scientifically equipped police officers and rapid-response patrols. In early modern England (c1500–c1700), male householders took unpaid turns as night watchmen patrolling from 10 p.m. to dawn with a candle lamp and bell under a part-time town constable. In contrast, in modern Britain (c1900–present), full-time trained police officers and PCSOs patrol using patrol cars, two-way radios, 999 dispatch, CCTV, and ANPR cameras.",
        "model_tiers": {
          "tier_1m": {
            "title": "1/4 General Assertion",
            "score": "1 / 4 Marks",
            "level": "Level 1 (Simple / Generalised Statement)",
            "text": "Early modern towns had unpaid watchmen with bells and lamps, whereas modern police are paid professionals with cars and radios.",
            "verdict": "AO2 Level 1 (1 mark) • AO1 Level 0 (0 marks). Valid general contrast needing richer operational detail on both periods."
          },
          "tier_2m": {
            "title": "2/4 Undetailed / One-Sided",
            "score": "2 / 4 Marks",
            "level": "Level 1 Top / Level 2 Low (Limited Period Detail)",
            "text": "In early modern towns unpaid male householders patrolled between 10 p.m. and dawn carrying a bell and lantern under the town constable.",
            "verdict": "AO2 Level 1 (1 mark) • AO1 Level 1 (1 mark). Accurate early modern detail, omitting concrete modern equivalents (PCSOs, 999 cars, CCTV/ANPR)."
          },
          "tier_4m": {
            "title": "4/4 Grade 9 Exam ★",
            "score": "4 / 4 Marks",
            "level": "Level 2 Top (Pearson Exam Standard)",
            "badge": "Edexcel Benchmark",
            "text": "One clear difference is that early modern towns relied on unpaid amateur watchmen carrying basic lanterns, whereas modern British cities deploy salaried, scientifically equipped police officers and rapid-response patrols. In early modern England (c1500–c1700), male householders took unpaid turns as night watchmen patrolling from 10 p.m. to dawn with a candle lamp and bell under a part-time town constable. In contrast, in modern Britain (c1900–present), full-time trained police officers and PCSOs patrol using patrol cars, two-way radios, 999 dispatch, CCTV, and ANPR cameras.",
            "verdict": "AO2 Level 2 (2 marks) • AO1 Level 2 (2 marks). Explicit contrast in professionalism, training, and surveillance technology across both eras."
          }
        },
        "pdfUrl": "/pdfs/mocks/crime_punishment/mock_a_2026_predict.pdf",
        "mockUrl": "/gcse-crime-punishment-c1000-present/"
      },
      {
        "id": "cp_l2_2_extra_q6",
        "mockId": "cp_hub_practice",
        "qCode": "6",
        "mockTitle": "Edexcel-Style Option 10 Practice Station (Thematic Study)",
        "paperCode": "Option 10 (1HI0/10)",
        "type": "16+4 Mark Evaluative Judgement",
        "marks": 16,
        "spagMarks": 4,
        "marksDisplay": "16 Marks + 4 SPaG",
        "targetMins": 25,
        "questionText": "‘Media exaggeration via the printing press was the main reason why vagabondage was treated so harshly in sixteenth-century England.’ How far do you agree? Explain your answer.",
        "stimulus": [
          "cheap printed pamphlets on ‘sturdy beggars’",
          "rising population, enclosures and the 1536 Dissolution"
        ],
        "sourceExtract": "",
        "modelAnswer": "<p>Cheap printed woodcuts and \"rogue literature\" played a potent role in whipping up Tudor moral panic, convincing literate ratepayers and MPs that wandering beggars belonged to organised criminal underworld gangs. Nevertheless, media sensationalism only caught fire because real demographic and economic crises physically flooded England’s roads with destitute strangers—inside a state lacking a professional police force.</p><p>In support of the statement, the spread of the <strong>mechanical printing press</strong> transformed attitudes toward homeless strangers. Bestselling pamphlets such as Thomas Harman’s <em>A Caveat for Common Cursitors</em> in 1567 depicted vivid woodcuts of deceitful \"Counterfeit Cranks\" smearing soap on their mouths to fake epilepsy and \"hookers\" stealing linen through windows. By stereotyping unemployed wanderers as lazy, dishonest tricksters rather than hungry labourers, print media hardened gentry attitudes behind punitive statutes like the 1547 Vagrancy Act with V-branding and 1572 ear-boring and hanging.</p><p>However, the underlying root cause of the crisis was genuine <strong>economic and religious upheaval</strong> rather than printer invention. Between 1500 and 1600 England’s population surged from roughly 2.4 million to 4.1 million, driving food inflation and halving real wages, while landlords enclosed common arable land for low-labour sheep pastures. Simultaneously, Henry VIII’s <strong>Dissolution of the Monasteries in 1536–40</strong> demolished the medieval Church’s charitable safety net, forcing genuine crowds of landless families onto town streets—as confirmed when Norwich’s 1570 poor census found real poverty rather than Harman’s fictional gangs. Therefore, real demographic and economic upheaval was a more fundamental cause of harsh anti-vagrancy laws than media exaggeration alone.</p><p>Furthermore, Tudor <strong>political insecurity and weak parish policing</strong> made \"masterless men\" terrifying to authorities. Relying solely on unpaid parish constables and night watchmen, Tudor monarchs and JPs feared unattached wanderers outside manor supervision would spread plague, burden local parish poor rates, or join rebellions like Kett’s Rebellion in 1549—prompting the 1597 and 1601 Poor Laws to lock \"undeserving\" vagrants inside Bridewell Houses of Correction. Consequently, acute Tudor fears of disorder and rising parish poor rates reinforced economic pressures in driving authorities to treat vagabondage so harshly.</p><p>Overall, I disagree that print media was the <em>main</em> reason. While pamphlets turned sympathy into suspicion and shaped harsh stereotypes, structural economic distress—population growth, enclosures, and closed monasteries—combined with ratepayer and public-order fears was the primary engine driving sixteenth-century vagabondage laws.</p>",
        "model_tiers": {
          "tier_4m": {
            "title": "4/16 One-Sided Assertion",
            "score": "4 / 16 Marks (+1 SPaG)",
            "level": "Level 1 (Generalised Assertions)",
            "text": "I disagree because people became vagabonds mainly because monasteries closed and landlords fenced off sheep fields, though pamphlets made people scared of them too.",
            "verdict": "AO1/AO2 Level 1 (4 marks + 1 SPaG). Brief assertions without named statutes, pamphlet evidence, or analytical structure."
          },
          "tier_10m": {
            "title": "10/16 Two-Sided Descriptive",
            "score": "10 / 16 Marks (+2–3 SPaG)",
            "level": "Level 3 Low (Balanced Description / Lacks Sustained Criteria)",
            "text": "<p>Printed pamphlets like Thomas Harman’s 1567 book scared wealthy people by claiming sturdy beggars faked illnesses to steal, encouraging harsh laws like the 1547 Vagrancy Act.</p><p>However, real economic problems created vagabonds: rising population, sheep enclosures, and Henry VIII closing monasteries in 1536 left thousands jobless and homeless.</p>",
            "verdict": "AO1/AO2 Level 3 Low (10 marks + 2 SPaG). Balanced coverage of print vs economy, missing the third factor (weak policing / fear of \"masterless\" rebellion and parish poor-rate costs)."
          },
          "tier_16m": {
            "title": "16/16 Grade 9 Exam ★",
            "score": "16 / 16 Marks (+4 SPaG)",
            "level": "Level 4 Top (Substantiated Evaluative Judgement)",
            "badge": "Edexcel Benchmark",
            "text": "<p>Cheap printed woodcuts and \"rogue literature\" played a potent role in whipping up Tudor moral panic, convincing literate ratepayers and MPs that wandering beggars belonged to organised criminal underworld gangs. Nevertheless, media sensationalism only caught fire because real demographic and economic crises physically flooded England’s roads with destitute strangers—inside a state lacking a professional police force.</p><p>In support of the statement, the spread of the <strong>mechanical printing press</strong> transformed attitudes toward homeless strangers. Bestselling pamphlets such as Thomas Harman’s <em>A Caveat for Common Cursitors</em> in 1567 depicted vivid woodcuts of deceitful \"Counterfeit Cranks\" smearing soap on their mouths to fake epilepsy and \"hookers\" stealing linen through windows. By stereotyping unemployed wanderers as lazy, dishonest tricksters rather than hungry labourers, print media hardened gentry attitudes behind punitive statutes like the 1547 Vagrancy Act with V-branding and 1572 ear-boring and hanging.</p><p>However, the underlying root cause of the crisis was genuine <strong>economic and religious upheaval</strong> rather than printer invention. Between 1500 and 1600 England’s population surged from roughly 2.4 million to 4.1 million, driving food inflation and halving real wages, while landlords enclosed common arable land for low-labour sheep pastures. Simultaneously, Henry VIII’s <strong>Dissolution of the Monasteries in 1536–40</strong> demolished the medieval Church’s charitable safety net, forcing genuine crowds of landless families onto town streets—as confirmed when Norwich’s 1570 poor census found real poverty rather than Harman’s fictional gangs. Therefore, real demographic and economic upheaval was a more fundamental cause of harsh anti-vagrancy laws than media exaggeration alone.</p><p>Furthermore, Tudor <strong>political insecurity and weak parish policing</strong> made \"masterless men\" terrifying to authorities. Relying solely on unpaid parish constables and night watchmen, Tudor monarchs and JPs feared unattached wanderers outside manor supervision would spread plague, burden local parish poor rates, or join rebellions like Kett’s Rebellion in 1549—prompting the 1597 and 1601 Poor Laws to lock \"undeserving\" vagrants inside Bridewell Houses of Correction. Consequently, acute Tudor fears of disorder and rising parish poor rates reinforced economic pressures in driving authorities to treat vagabondage so harshly.</p><p>Overall, I disagree that print media was the <em>main</em> reason. While pamphlets turned sympathy into suspicion and shaped harsh stereotypes, structural economic distress—population growth, enclosures, and closed monasteries—combined with ratepayer and public-order fears was the primary engine driving sixteenth-century vagabondage laws.</p>",
            "verdict": "AO1/AO2 Level 4 Top (16 marks + 4 SPaG). Weighs Harman’s print panic against demographic/monastic causes and Tudor policing anxieties."
          }
        },
        "pdfUrl": "/pdfs/mocks/crime_punishment/mock_a_2026_predict.pdf",
        "mockUrl": "/gcse-crime-punishment-c1000-present/",
        "spag_marks": 4,
        "tariff": "16 Marks + 4 SPaG"
      }
    ],
    "lesson_2_3": [
      {
        "id": "cp_l2_3_extra_q3",
        "mockId": "cp_hub_practice",
        "qCode": "3",
        "mockTitle": "Edexcel-Style Option 10 Practice Station (Thematic Study)",
        "paperCode": "Option 10 (1HI0/10)",
        "type": "4-Mark Similarity",
        "marks": 4,
        "targetMins": 5,
        "questionText": "Explain one way in which the Gunpowder Plot of 1605 was similar to terrorist attacks in modern Britain (c1900–present).",
        "stimulus": [],
        "sourceExtract": "",
        "modelAnswer": "One striking similarity is that both used concealed mass-casualty explosives driven by extreme ideological or religious grievances to strike at the heart of London’s authority. In November 1605, Robert Catesby and Guy Fawkes hid 36 barrels of gunpowder beneath the House of Lords to blow up Protestant King James I and Parliament and restore Catholic rule. Similarly, in modern Britain—such as IRA bombings or the 7 July 2005 London transport suicide bombings that killed 52 commuters—extremist cells used coordinated explosives in the capital to advance political-religious aims.",
        "model_tiers": {
          "tier_1m": {
            "title": "1/4 General Assertion",
            "score": "1 / 4 Marks",
            "level": "Level 1 (Simple / Generalised Statement)",
            "text": "Both the Gunpowder Plotters in 1605 and modern terrorists tried to set off bombs in London for religious or political reasons.",
            "verdict": "AO2 Level 1 (1 mark) • AO1 Level 0 (0 marks). Valid general point without specific detail on 36 barrels/James I or IRA / 7 July 2005 bombings."
          },
          "tier_2m": {
            "title": "2/4 Undetailed / One-Sided",
            "score": "2 / 4 Marks",
            "level": "Level 1 Top / Level 2 Low (Limited Period Detail)",
            "text": "In 1605 Robert Catesby and Guy Fawkes hid 36 barrels of gunpowder under Parliament to kill King James I for religious reasons, just like modern terrorists.",
            "verdict": "AO2 Level 1 (1 mark) • AO1 Level 1 (1 mark). Detailed on 1605, needing concrete modern British counter-example (IRA or 7 July 2005)."
          },
          "tier_4m": {
            "title": "4/4 Grade 9 Exam ★",
            "score": "4 / 4 Marks",
            "level": "Level 2 Top (Pearson Exam Standard)",
            "badge": "Edexcel Benchmark",
            "text": "One striking similarity is that both used concealed mass-casualty explosives driven by extreme ideological or religious grievances to strike at the heart of London’s authority. In November 1605, Robert Catesby and Guy Fawkes hid 36 barrels of gunpowder beneath the House of Lords to blow up Protestant King James I and Parliament and restore Catholic rule. Similarly, in modern Britain—such as IRA bombings or the 7 July 2005 London transport suicide bombings that killed 52 commuters—extremist cells used coordinated explosives in the capital to advance political-religious aims.",
            "verdict": "AO2 Level 2 (2 marks) • AO1 Level 2 (2 marks). Clear ideological and tactical parallel backed by precise 1605 and 2005 evidence."
          }
        },
        "pdfUrl": "/pdfs/mocks/crime_punishment/mock_a_2026_predict.pdf",
        "mockUrl": "/gcse-crime-punishment-c1000-present/"
      },
      {
        "id": "cp_l2_3_extra_q5",
        "mockId": "cp_hub_practice",
        "qCode": "5",
        "mockTitle": "Edexcel-Style Option 10 Practice Station (Thematic Study)",
        "paperCode": "Option 10 (1HI0/10)",
        "type": "16+4 Mark Evaluative Judgement",
        "marks": 16,
        "spagMarks": 4,
        "marksDisplay": "16 Marks + 4 SPaG",
        "targetMins": 25,
        "questionText": "‘Retribution and deterrence remained the only important aims of punishment in England in the period c1500–c1700.’ How far do you agree? Explain your answer.",
        "stimulus": [
          "the execution of the Gunpowder Plotters (1606) and start of the Bloody Code",
          "transportation to North America and Houses of Correction"
        ],
        "sourceExtract": "",
        "modelAnswer": "<p>Retribution and public deterrence clearly remained the dominant aims of punishment between c1500 and c1700, reaching new extremes in both treason spectacles and the launch of the Bloody Code. Yet claiming they were the <em>only</em> important aims overlooks genuine early modern innovations: both Tudor Houses of Correction and Stuart convict transportation to North America introduced physical removal, imperial labour, and early hopes of reforming petty offenders.</p><p>On the one hand, lacking a national police force to prevent crime by certainty of arrest, Tudor and Stuart authorities relied overwhelmingly on terrifying public punishment. For high treason, <strong>Guy Fawkes and the surviving Gunpowder Plotters</strong> were dragged on hurdles in January 1606 to be publicly hanged, drawn, and quartered so crowds witnessed the agony awaiting anyone plotting against King James I. Equally, wealthy landowning MPs launched the <strong>Bloody Code</strong>—raising capital offences to 50 by 1688, covering minor thefts like stealing rabbits or cloth—alongside public pillories, stocks, cart-tail whippings, and heresy burnings designed to frighten onlookers into obedience. Therefore, terrifying public spectacles and capital statutes confirm that retribution and deterrence dominated early modern penal policy.</p><p>On the other hand, seventeenth-century England pioneered <strong>transportation to North America</strong> from c1615 under James I, blending deterrence with physical removal, colonial empire-building, and rehabilitation. Between 50,000 and 80,000 men, women, and children were shipped to Virginia and Maryland for seven or fourteen years’ indentured plantation labour: judges welcomed a proportionate alternative to hanging petty thieves, Britain populated its American colonies cheaply, and authorities believed hard work far from bad London company could reform convicts. Consequently, transportation demonstrates that physical removal, colonial labour, and early hopes of reform also became significant aims alongside deterrence.</p><p>Furthermore, sixteenth-century towns established <strong>Bridewell Houses of Correction</strong>, which were extended nationwide under the 1597–1601 Poor Laws. Rather than merely maiming \"sturdy beggars\" and young petty offenders, these institutions set inmates to spinning, weaving, and beating hemp to instil disciplined work habits. Thus, Bridewells prove that early modern authorities actively pursued labour-based rehabilitation alongside traditional retribution and deterrence.</p><p>In conclusion, I agree that retribution and deterrence remained the <em>primary</em> aims throughout c1500–c1700, especially under the growing Bloody Code; however, I disagree they were the <em>only</em> important aims, since Bridewells and North American transportation planted significant early seeds of removal and labour-based reform.</p>",
        "model_tiers": {
          "tier_4m": {
            "title": "4/16 One-Sided Assertion",
            "score": "4 / 16 Marks (+1 SPaG)",
            "level": "Level 1 (Generalised Assertions)",
            "text": "I mostly agree because people were hanged under the Bloody Code and Guy Fawkes was hanged, drawn, and quartered to scare everyone, though some people were sent to America.",
            "verdict": "AO1/AO2 Level 1 (4 marks + 1 SPaG). Brief summary without analytical paragraphs or clear explanation of punishment aims."
          },
          "tier_10m": {
            "title": "10/16 Two-Sided Descriptive",
            "score": "10 / 16 Marks (+2–3 SPaG)",
            "level": "Level 3 Low (Balanced Description / Lacks Sustained Criteria)",
            "text": "<p>Deterrence and retribution were huge in c1500–c1700. The Gunpowder Plotters were publicly hanged, drawn, and quartered in 1606, whipping and stocks shamed beggars, and the Bloody Code reached 50 capital crimes by 1688.</p><p>However, transportation to North America under James I sent 50,000–80,000 convicts to do 7 or 14 years’ colony work as a chance to reform, and Houses of Correction taught vagrants work habits.</p>",
            "verdict": "AO1/AO2 Level 3 Low (10 marks + 2 SPaG). Solid factual balance across both prompts, needing explicit evaluation of \"only important aims\"."
          },
          "tier_16m": {
            "title": "16/16 Grade 9 Exam ★",
            "score": "16 / 16 Marks (+4 SPaG)",
            "level": "Level 4 Top (Substantiated Evaluative Judgement)",
            "badge": "Edexcel Benchmark",
            "text": "<p>Retribution and public deterrence clearly remained the dominant aims of punishment between c1500 and c1700, reaching new extremes in both treason spectacles and the launch of the Bloody Code. Yet claiming they were the <em>only</em> important aims overlooks genuine early modern innovations: both Tudor Houses of Correction and Stuart convict transportation to North America introduced physical removal, imperial labour, and early hopes of reforming petty offenders.</p><p>On the one hand, lacking a national police force to prevent crime by certainty of arrest, Tudor and Stuart authorities relied overwhelmingly on terrifying public punishment. For high treason, <strong>Guy Fawkes and the surviving Gunpowder Plotters</strong> were dragged on hurdles in January 1606 to be publicly hanged, drawn, and quartered so crowds witnessed the agony awaiting anyone plotting against King James I. Equally, wealthy landowning MPs launched the <strong>Bloody Code</strong>—raising capital offences to 50 by 1688, covering minor thefts like stealing rabbits or cloth—alongside public pillories, stocks, cart-tail whippings, and heresy burnings designed to frighten onlookers into obedience. Therefore, terrifying public spectacles and capital statutes confirm that retribution and deterrence dominated early modern penal policy.</p><p>On the other hand, seventeenth-century England pioneered <strong>transportation to North America</strong> from c1615 under James I, blending deterrence with physical removal, colonial empire-building, and rehabilitation. Between 50,000 and 80,000 men, women, and children were shipped to Virginia and Maryland for seven or fourteen years’ indentured plantation labour: judges welcomed a proportionate alternative to hanging petty thieves, Britain populated its American colonies cheaply, and authorities believed hard work far from bad London company could reform convicts. Consequently, transportation demonstrates that physical removal, colonial labour, and early hopes of reform also became significant aims alongside deterrence.</p><p>Furthermore, sixteenth-century towns established <strong>Bridewell Houses of Correction</strong>, which were extended nationwide under the 1597–1601 Poor Laws. Rather than merely maiming \"sturdy beggars\" and young petty offenders, these institutions set inmates to spinning, weaving, and beating hemp to instil disciplined work habits. Thus, Bridewells prove that early modern authorities actively pursued labour-based rehabilitation alongside traditional retribution and deterrence.</p><p>In conclusion, I agree that retribution and deterrence remained the <em>primary</em> aims throughout c1500–c1700, especially under the growing Bloody Code; however, I disagree they were the <em>only</em> important aims, since Bridewells and North American transportation planted significant early seeds of removal and labour-based reform.</p>",
            "verdict": "AO1/AO2 Level 4 Top (16 marks + 4 SPaG). Directly interrogates the word \"only\", balancing Bloody Code terror against Bridewells and Virginia transportation."
          }
        },
        "pdfUrl": "/pdfs/mocks/crime_punishment/mock_a_2026_predict.pdf",
        "mockUrl": "/gcse-crime-punishment-c1000-present/",
        "spag_marks": 4,
        "tariff": "16 Marks + 4 SPaG"
      }
    ],
    "lesson_2_4": [
      {
        "id": "cp_l2_4_extra_q3",
        "mockId": "cp_hub_practice",
        "qCode": "3",
        "mockTitle": "Edexcel-Style Option 10 Practice Station (Thematic Study)",
        "paperCode": "Option 10 (1HI0/10)",
        "type": "4-Mark Difference",
        "marks": 4,
        "targetMins": 5,
        "questionText": "Explain one way in which the punishment of witchcraft in early modern England (1542–1684) was different from the punishment of heresy in the sixteenth century.",
        "stimulus": [],
        "sourceExtract": "",
        "modelAnswer": "One important difference was the method and legal classification of execution: convicted English witches were hanged at the gallows as secular felons, whereas Tudor heretics were burned alive at the stake for spiritual rebellion. Under the 1542, 1563, and 1604 Witchcraft Acts—including the 112+ victims of Matthew Hopkins’s 1645–47 East Anglian hunts—witchcraft was tried in common-law assize courts and punished by hanging by the neck. In contrast, Tudor heresy—such as Anne Askew in 1546 or Mary I’s 283 Protestant martyrs—was punished by burning to ashes to purge corrupt religious belief.",
        "model_tiers": {
          "tier_1m": {
            "title": "1/4 General Assertion",
            "score": "1 / 4 Marks",
            "level": "Level 1 (Simple / Generalised Statement)",
            "text": "In England witches were hanged on the gallows, whereas heretics were burned to death at the stake.",
            "verdict": "AO2 Level 1 (1 mark) • AO1 Level 0 (0 marks). Accurate core contrast needing statutory/case-study detail from early modern England."
          },
          "tier_2m": {
            "title": "2/4 Undetailed / One-Sided",
            "score": "2 / 4 Marks",
            "level": "Level 1 Top / Level 2 Low (Limited Period Detail)",
            "text": "During Matthew Hopkins’s 1645–47 witch-hunts over 112 convicted witches were hanged under the 1604 Act rather than burned.",
            "verdict": "AO2 Level 1 (1 mark) • AO1 Level 1 (1 mark). Strong witchcraft detail, needing explicit comparison with Tudor heresy burnings (e.g. Mary I / Anne Askew)."
          },
          "tier_4m": {
            "title": "4/4 Grade 9 Exam ★",
            "score": "4 / 4 Marks",
            "level": "Level 2 Top (Pearson Exam Standard)",
            "badge": "Edexcel Benchmark",
            "text": "One important difference was the method and legal classification of execution: convicted English witches were hanged at the gallows as secular felons, whereas Tudor heretics were burned alive at the stake for spiritual rebellion. Under the 1542, 1563, and 1604 Witchcraft Acts—including the 112+ victims of Matthew Hopkins’s 1645–47 East Anglian hunts—witchcraft was tried in common-law assize courts and punished by hanging by the neck. In contrast, Tudor heresy—such as Anne Askew in 1546 or Mary I’s 283 Protestant martyrs—was punished by burning to ashes to purge corrupt religious belief.",
            "verdict": "AO2 Level 2 (2 marks) • AO1 Level 2 (2 marks). Targets and corrects one of the most common GCSE misconceptions (hanging vs burning in England)."
          }
        },
        "pdfUrl": "/pdfs/mocks/crime_punishment/mock_a_2026_predict.pdf",
        "mockUrl": "/gcse-crime-punishment-c1000-present/"
      },
      {
        "id": "cp_l2_4_extra_q4",
        "mockId": "cp_hub_practice",
        "qCode": "4",
        "mockTitle": "Edexcel-Style Option 10 Practice Station (Thematic Study)",
        "paperCode": "Option 10 (1HI0/10)",
        "type": "12-Mark Causation",
        "marks": 12,
        "targetMins": 18,
        "questionText": "Explain why Matthew Hopkins was able to secure so many witchcraft convictions during the witch-hunts of 1645–47.",
        "stimulus": [
          "the breakdown of royal authority during the English Civil War",
          "Hopkins’s interrogation methods and searching for Devil’s marks"
        ],
        "sourceExtract": "",
        "modelAnswer": "<p>First, the <strong>administrative and judicial breakdown of the English Civil War in 1642–49</strong> removed the normal legal safeguards that usually restrained village witch panics. With regular royal circuit assize judges disrupted across Parliamentary East Anglia in 1645, anxious local Justices of the Peace and town corporations—such as Chelmsford and Bury St Edmunds—hired self-styled \"Witchfinder General\" Matthew Hopkins and John Stearne for generous fees and accepted irregular evidence in packed special courts. Therefore, the wartime collapse of regular royal assizes removed vital judicial checks and allowed Hopkins to secure mass convictions in local courts.</p><p>Second, Hopkins systematically manufactured courtroom \"proof\" through <strong>relentless sleep deprivation, pricking, and swimming tests</strong>. Although torture on the rack was illegal without royal warrant, Hopkins bypassed the law by keeping elderly widows—starting with eighty-year-old one-legged Elizabeth Clarke in Manningtree—awake for three or four consecutive nights until delirious suspects confessed to keeping animal familiars and named neighbours, while female searchers and retractable-pin prickers treated ordinary moles or scars as insensitive <em>Devil’s marks</em>. Consequently, manipulative interrogation and fabricated physical evidence routinely produced false confessions that persuaded East Anglian juries to convict.</p><p>Finally, <strong>Puritan religious zeal and wartime economic distress</strong> primed East Anglian juries to convict. Steeped in King James I’s <em>Daemonologie</em> and the capital 1604 Witchcraft Act, fervent East Anglian Puritans believed Satan was actively exploiting Civil War chaos, while poor harvests, heavy Parliamentary war taxes, and absent soldier-husbands led guilty householders to scapegoat destitute widows who begged at cottage doors—sending at least 112 people to the gallows. As a result, heightened Puritan fear of Satan combined with wartime hardship made local communities and juries far more willing to accept Hopkins’s accusations.</p>",
        "model_tiers": {
          "tier_3m": {
            "title": "3/12 Simple Story",
            "score": "3 / 12 Marks",
            "level": "Level 1 (Simple / Generalised Statements)",
            "text": "Hopkins got lots of people hanged in 1645–47 because the Civil War meant there were no proper judges, and he kept old women awake for days and pricked them with pins until they confessed.",
            "verdict": "AO1/AO2 Level 1 (3 marks). Simple summary touching on the Civil War and sleep deprivation without deeper religious/economic context or structured analysis."
          },
          "tier_6m": {
            "title": "6/12 Descriptive / Two Prompts Only",
            "score": "6 / 12 Marks",
            "level": "Level 2 Ceiling (Descriptive / Lacks Causal Analysis)",
            "text": "<p>One reason was the <strong>English Civil War</strong>. Normal royal assize judges stopped touring East Anglia, so local JPs paid Hopkins high fees to hunt witches without strict court checks.</p><p>Another reason was <strong>Hopkins’s interrogation methods</strong>. He stripped suspects to prick scars as Devil’s marks, swam suspects in rivers, and kept elderly women like Elizabeth Clarke awake for nights until they confessed to animal imps and named other women.</p>",
            "verdict": "AO1/AO2 Level 2 Max (6 marks). Covers both stimulus prompts well, omitting a third independent factor (Puritan religious anxiety, the 1604 Act, and wartime harvest/charity breakdown)."
          },
          "tier_12m": {
            "title": "12/12 Grade 9 Exam ★",
            "score": "12 / 12 Marks",
            "level": "Level 4 Top (Pearson Exam Standard)",
            "badge": "Edexcel Benchmark",
            "text": "<p>First, the <strong>administrative and judicial breakdown of the English Civil War in 1642–49</strong> removed the normal legal safeguards that usually restrained village witch panics. With regular royal circuit assize judges disrupted across Parliamentary East Anglia in 1645, anxious local Justices of the Peace and town corporations—such as Chelmsford and Bury St Edmunds—hired self-styled \"Witchfinder General\" Matthew Hopkins and John Stearne for generous fees and accepted irregular evidence in packed special courts. Therefore, the wartime collapse of regular royal assizes removed vital judicial checks and allowed Hopkins to secure mass convictions in local courts.</p><p>Second, Hopkins systematically manufactured courtroom \"proof\" through <strong>relentless sleep deprivation, pricking, and swimming tests</strong>. Although torture on the rack was illegal without royal warrant, Hopkins bypassed the law by keeping elderly widows—starting with eighty-year-old one-legged Elizabeth Clarke in Manningtree—awake for three or four consecutive nights until delirious suspects confessed to keeping animal familiars and named neighbours, while female searchers and retractable-pin prickers treated ordinary moles or scars as insensitive <em>Devil’s marks</em>. Consequently, manipulative interrogation and fabricated physical evidence routinely produced false confessions that persuaded East Anglian juries to convict.</p><p>Finally, <strong>Puritan religious zeal and wartime economic distress</strong> primed East Anglian juries to convict. Steeped in King James I’s <em>Daemonologie</em> and the capital 1604 Witchcraft Act, fervent East Anglian Puritans believed Satan was actively exploiting Civil War chaos, while poor harvests, heavy Parliamentary war taxes, and absent soldier-husbands led guilty householders to scapegoat destitute widows who begged at cottage doors—sending at least 112 people to the gallows. As a result, heightened Puritan fear of Satan combined with wartime hardship made local communities and juries far more willing to accept Hopkins’s accusations.</p>",
            "verdict": "AO1/AO2 Level 4 Top (12 marks). Explains judicial vacuum, coercive confession manufacture, and Puritan socio-economic scapegoating in tandem."
          }
        },
        "pdfUrl": "/pdfs/mocks/crime_punishment/mock_a_2026_predict.pdf",
        "mockUrl": "/gcse-crime-punishment-c1000-present/"
      }
    ],
    "lesson_3_1": [
      {
        "id": "cp_l3_1_extra_q3",
        "mockId": "cp_hub_practice",
        "qCode": "3",
        "mockTitle": "Edexcel-Style Option 10 Practice Station (Thematic Study)",
        "paperCode": "Option 10 (1HI0/10)",
        "type": "4-Mark Difference",
        "marks": 4,
        "targetMins": 5,
        "questionText": "Explain one way in which smuggling in eighteenth-century Britain (c1700–c1800) was different from smuggling in modern Britain (c1900–present).",
        "stimulus": [],
        "sourceExtract": "",
        "modelAnswer": "One key difference lies in the legality of the goods smuggled and public attitudes toward the hardest traffickers. In eighteenth-century Britain, gangs like the Hawkhurst Gang landed legal everyday goods—such as tea, brandy, and silk—on beaches solely to evade high government import duties, winning widespread community support. In contrast, in modern Britain (c1900–present), alongside tax-evading cigarettes, major organised crime networks smuggle completely prohibited Class A drugs (banned under the 1971 Misuse of Drugs Act) and traffic vulnerable human beings inside container lorries—crimes overwhelmingly condemned by the public.",
        "model_tiers": {
          "tier_1m": {
            "title": "1/4 General Assertion",
            "score": "1 / 4 Marks",
            "level": "Level 1 (Simple / Generalised Statement)",
            "text": "In the 1700s smugglers brought in legal tea and brandy to avoid tax, whereas modern smugglers bring in illegal drugs and traffic people.",
            "verdict": "AO2 Level 1 (1 mark) • AO1 Level 0 (0 marks). Valid core distinction needing named gangs/acts and fuller development."
          },
          "tier_2m": {
            "title": "2/4 Undetailed / One-Sided",
            "score": "2 / 4 Marks",
            "level": "Level 1 Top / Level 2 Low (Limited Period Detail)",
            "text": "In eighteenth-century Britain gangs like the Hawkhurst Gang smuggled legal tea and brandy onto beaches to avoid import taxes and locals helped them.",
            "verdict": "AO2 Level 1 (1 mark) • AO1 Level 1 (1 mark). Strong 18th-century detail, needing explicit contrast with modern Class A drugs (1971 Act) and people-trafficking."
          },
          "tier_4m": {
            "title": "4/4 Grade 9 Exam ★",
            "score": "4 / 4 Marks",
            "level": "Level 2 Top (Pearson Exam Standard)",
            "badge": "Edexcel Benchmark",
            "text": "One key difference lies in the legality of the goods smuggled and public attitudes toward the hardest traffickers. In eighteenth-century Britain, gangs like the Hawkhurst Gang landed legal everyday goods—such as tea, brandy, and silk—on beaches solely to evade high government import duties, winning widespread community support. In contrast, in modern Britain (c1900–present), alongside tax-evading cigarettes, major organised crime networks smuggle completely prohibited Class A drugs (banned under the 1971 Misuse of Drugs Act) and traffic vulnerable human beings inside container lorries—crimes overwhelmingly condemned by the public.",
            "verdict": "AO2 Level 2 (2 marks) • AO1 Level 2 (2 marks). Contrasts legal tax-evasion contraband vs prohibited modern narcotics and people-trafficking."
          }
        },
        "pdfUrl": "/pdfs/mocks/crime_punishment/mock_a_2026_predict.pdf",
        "mockUrl": "/gcse-crime-punishment-c1000-present/"
      },
      {
        "id": "cp_l3_1_extra_q4",
        "mockId": "cp_hub_practice",
        "qCode": "4",
        "mockTitle": "Edexcel-Style Option 10 Practice Station (Thematic Study)",
        "paperCode": "Option 10 (1HI0/10)",
        "type": "12-Mark Causation",
        "marks": 12,
        "targetMins": 18,
        "questionText": "Explain why authorities found it so difficult to stamp out smuggling and poaching in eighteenth-century Britain.",
        "stimulus": [
          "high import duties and the 1723 Waltham Black Act",
          "armed gangs such as the Hawkhurst Gang"
        ],
        "sourceExtract": "",
        "modelAnswer": "<p>First, government policies—<strong>steep import duties and the 1723 Waltham Black Act</strong>—created both massive financial incentives and deep popular resentment. Taxing imported tea, brandy, and silk at up to 100% of their value guaranteed huge profits for contraband traders, while the Waltham Black Act made over fifty offences—even carrying snares, owning hunting dogs, or blackening one’s face near deer parks—punishable by hanging, convincing rural labourers that Parliament wrote laws solely for rich landowners. Therefore, huge financial rewards alongside perceived legal injustice ensured widespread participation in both smuggling and poaching despite harsh penalties.</p><p>Second, both poaching and smuggling operated as protected <strong>‘social crimes’</strong> shielded by whole communities across social classes. Coastal villagers lent barns, ponies, and alibis to night landings, while respectable parsons, such as Parson Woodforde, and local Justices of the Peace quietly bought cheap French brandy and tea—making witnesses refuse to testify and sympathetic juries reluctant to hang neighbours under the Bloody Code. Consequently, broad community complicity deprived magistrates of informers and convictions, making both crimes almost impossible to stamp out.</p><p>Finally, <strong>weak pre-1829 policing was physically overwhelmed by large armed gangs</strong> across vast coastlines and forests. With zero professional county police forces and only a handful of mounted customs riding officers patrolling thousands of miles of coves in Cornwall, Sussex, and Kent, heavily armed syndicates like the <strong>Hawkhurst Gang</strong> intimidated informers and fought pitched battles against customs men until Peel and Gladstone slashed import tariffs in the 1840s. Thus, inadequate policing resources left authorities physically outmatched by well-armed smuggling and poaching gangs across rural coastlines and forests.</p>",
        "model_tiers": {
          "tier_3m": {
            "title": "3/12 Simple Story",
            "score": "3 / 12 Marks",
            "level": "Level 1 (Simple / Generalised Statements)",
            "text": "Authorities could not stop smuggling and poaching because taxes on tea were very high, ordinary villagers bought smuggled goods, and there were no proper police to catch big gangs.",
            "verdict": "AO1/AO2 Level 1 (3 marks). Simple points lacking specific 1723 Waltham Black Act or Hawkhurst Gang analysis."
          },
          "tier_6m": {
            "title": "6/12 Descriptive / Two Prompts Only",
            "score": "6 / 12 Marks",
            "level": "Level 2 Ceiling (Descriptive / Lacks Causal Analysis)",
            "text": "<p>One reason was <strong>high import duties and the 1723 Waltham Black Act</strong>. Huge taxes on tea and brandy made smuggling very profitable, while the Black Act hanged people just for carrying snares or disguising their faces, which locals thought was unfair.</p><p>Another reason was <strong>large armed gangs like the Hawkhurst Gang</strong>. They had guns and horses and overpowered the small number of customs officers trying to guard long coastlines.</p>",
            "verdict": "AO1/AO2 Level 2 Max (6 marks). Develops both stimulus prompts, omitting a third distinct factor (widespread \"social crime\" complicity from villagers, parsons, gentry, and reluctant juries)."
          },
          "tier_12m": {
            "title": "12/12 Grade 9 Exam ★",
            "score": "12 / 12 Marks",
            "level": "Level 4 Top (Pearson Exam Standard)",
            "badge": "Edexcel Benchmark",
            "text": "<p>First, government policies—<strong>steep import duties and the 1723 Waltham Black Act</strong>—created both massive financial incentives and deep popular resentment. Taxing imported tea, brandy, and silk at up to 100% of their value guaranteed huge profits for contraband traders, while the Waltham Black Act made over fifty offences—even carrying snares, owning hunting dogs, or blackening one’s face near deer parks—punishable by hanging, convincing rural labourers that Parliament wrote laws solely for rich landowners. Therefore, huge financial rewards alongside perceived legal injustice ensured widespread participation in both smuggling and poaching despite harsh penalties.</p><p>Second, both poaching and smuggling operated as protected <strong>‘social crimes’</strong> shielded by whole communities across social classes. Coastal villagers lent barns, ponies, and alibis to night landings, while respectable parsons, such as Parson Woodforde, and local Justices of the Peace quietly bought cheap French brandy and tea—making witnesses refuse to testify and sympathetic juries reluctant to hang neighbours under the Bloody Code. Consequently, broad community complicity deprived magistrates of informers and convictions, making both crimes almost impossible to stamp out.</p><p>Finally, <strong>weak pre-1829 policing was physically overwhelmed by large armed gangs</strong> across vast coastlines and forests. With zero professional county police forces and only a handful of mounted customs riding officers patrolling thousands of miles of coves in Cornwall, Sussex, and Kent, heavily armed syndicates like the <strong>Hawkhurst Gang</strong> intimidated informers and fought pitched battles against customs men until Peel and Gladstone slashed import tariffs in the 1840s. Thus, inadequate policing resources left authorities physically outmatched by well-armed smuggling and poaching gangs across rural coastlines and forests.</p>",
            "verdict": "AO1/AO2 Level 4 Top (12 marks). Links fiscal/class legislation, multi-class \"social crime\" complicity, and pre-police enforcement weakness."
          }
        },
        "pdfUrl": "/pdfs/mocks/crime_punishment/mock_a_2026_predict.pdf",
        "mockUrl": "/gcse-crime-punishment-c1000-present/"
      }
    ],
    "lesson_3_2": [
      {
        "id": "cp_l3_2_extra_q3",
        "mockId": "cp_hub_practice",
        "qCode": "3",
        "mockTitle": "Edexcel-Style Option 10 Practice Station (Thematic Study)",
        "paperCode": "Option 10 (1HI0/10)",
        "type": "4-Mark Difference",
        "marks": 4,
        "targetMins": 5,
        "questionText": "Explain one way in which attitudes towards witchcraft in Britain after 1736 were different from attitudes towards witchcraft in early modern England (c1603–25).",
        "stimulus": [],
        "sourceExtract": "",
        "modelAnswer": "One fundamental difference was that early modern lawmakers treated witchcraft as a genuine satanic felony punishable by death, whereas post-1736 law dismissed magic as impossible fraud. Under King James I—who wrote Daemonologie (1597) and passed the 1604 Witchcraft Act—judges hanged people convicted of summoning evil spirits or animal familiars. In contrast, influenced by Enlightenment rationalism and the Royal Society, Parliament’s 1736 Witchcraft Act repealed capital witchcraft statutes and punished pretend fortune-tellers only with minor fines or short imprisonment for tricking gullible customers.",
        "model_tiers": {
          "tier_1m": {
            "title": "1/4 General Assertion",
            "score": "1 / 4 Marks",
            "level": "Level 1 (Simple / Generalised Statement)",
            "text": "Under James I people believed witches were real and hanged them, whereas after 1736 the government said witches were fake con-artists.",
            "verdict": "AO2 Level 1 (1 mark) • AO1 Level 0 (0 marks). Valid general contrast without citing the 1604 and 1736 Witchcraft Acts or penalties."
          },
          "tier_2m": {
            "title": "2/4 Undetailed / One-Sided",
            "score": "2 / 4 Marks",
            "level": "Level 1 Top / Level 2 Low (Limited Period Detail)",
            "text": "Under the 1736 Witchcraft Act Parliament stopped believing in real magic and only fined or jailed people for pretending to tell fortunes.",
            "verdict": "AO2 Level 1 (1 mark) • AO1 Level 1 (1 mark). Accurate on 1736, needing explicit contrast with James I’s Daemonologie and the capital 1604 Act."
          },
          "tier_4m": {
            "title": "4/4 Grade 9 Exam ★",
            "score": "4 / 4 Marks",
            "level": "Level 2 Top (Pearson Exam Standard)",
            "badge": "Edexcel Benchmark",
            "text": "One fundamental difference was that early modern lawmakers treated witchcraft as a genuine satanic felony punishable by death, whereas post-1736 law dismissed magic as impossible fraud. Under King James I—who wrote Daemonologie (1597) and passed the 1604 Witchcraft Act—judges hanged people convicted of summoning evil spirits or animal familiars. In contrast, influenced by Enlightenment rationalism and the Royal Society, Parliament’s 1736 Witchcraft Act repealed capital witchcraft statutes and punished pretend fortune-tellers only with minor fines or short imprisonment for tricking gullible customers.",
            "verdict": "AO2 Level 2 (2 marks) • AO1 Level 2 (2 marks). Contrasts demonic capital felony (1604) against Enlightenment fraud misdemeanour (1736)."
          }
        },
        "pdfUrl": "/pdfs/mocks/crime_punishment/mock_a_2026_predict.pdf",
        "mockUrl": "/gcse-crime-punishment-c1000-present/"
      },
      {
        "id": "cp_l3_2_extra_q5",
        "mockId": "cp_hub_practice",
        "qCode": "5",
        "mockTitle": "Edexcel-Style Option 10 Practice Station (Thematic Study)",
        "paperCode": "Option 10 (1HI0/10)",
        "type": "16+4 Mark Evaluative Judgement",
        "marks": 16,
        "spagMarks": 4,
        "marksDisplay": "16 Marks + 4 SPaG",
        "targetMins": 25,
        "questionText": "‘Changing attitudes of the wealthy ruling classes were the main reason why definitions of crime changed in the period c1700–c1900.’ How far do you agree? Explain your answer.",
        "stimulus": [
          "the ending of witchcraft prosecutions (1736)",
          "the Tolpuddle Martyrs (1834–36)"
        ],
        "sourceExtract": "",
        "modelAnswer": "<p>Because wealthy landowners and educated MPs monopolised Parliament and the judiciary throughout the eighteenth and early nineteenth centuries, shifts in elite thinking directly reshaped the statute book—ending witchcraft trials while inventing harsh property and anti-union prosecutions. Even so, elite attitudes were not the sole driver: economic transformation, transport technology, and rising working-class public protest increasingly forced lawmakers to adapt or retreat.</p><p>In support of the statement, changing elite beliefs decisively explained both the <strong>1736 Witchcraft Act</strong> and the expansion of property laws. Inspired by the Royal Society in 1660 and Enlightenment science, educated judges and MPs abandoned superstition—decriminalising witchcraft into petty fraud in 1736 even while many rural villagers still feared witches. Conversely, when landowners feared threats to their estates or agricultural profits, they weaponised the law: passing the 1723 Waltham Black Act against poachers and, in 1834, convicting George Loveless and the <strong>Tolpuddle Martyrs</strong> under an obscure 1797 naval mutiny oath law to crush rural trade unions. Therefore, shifting elite priorities—from Enlightenment scepticism to fear of collective labour—directly shaped which actions Parliament and judges defined as criminal.</p><p>However, the dramatic 1836 reversal of the <strong>Tolpuddle Martyrs’</strong> seven-year Australian transportation sentences proves that organised <strong>working-class protest and the press</strong> could override ruling-class hostility. Mobilised by the London-Dorchester Committee and cheap newspapers, 100,000 peaceful demonstrators marched from Copenhagen Fields alongside an 800,000-signature petition, compelling Home Secretary Lord John Russell to grant full royal pardons and return the six Dorset labourers home. Consequently, working-class protest and press campaigns demonstrated that ruling-class attitudes alone could not permanently sustain unpopular criminal definitions.</p><p>Furthermore, structural <strong>economic, fiscal, and transport changes</strong> reshaped criminal activity independently of elite philosophy. High eighteenth-century import tariffs created mass smuggling until 1840s free-trade cuts made contraband unprofitable, while turnpike roads and unbanked cash fuelled highway robbery under the 1772 Act before railways and banknotes wiped it out by the 1840s. As a result, changing economic incentives and transport networks altered patterns of smuggling and highway robbery regardless of ruling-class attitudes.</p><p>In conclusion, I agree that ruling-class attitudes—moving from superstition toward Enlightenment science while fiercely guarding elite property and employer power—initiated most legal changes in c1700–c1900; yet by the 1830s–40s, mass public opinion and industrial economics increasingly dictated which laws survived.</p>",
        "model_tiers": {
          "tier_4m": {
            "title": "4/16 One-Sided Assertion",
            "score": "4 / 16 Marks (+1 SPaG)",
            "level": "Level 1 (Generalised Assertions)",
            "text": "I agree because rich MPs made the laws, so when they stopped believing in witches in 1736 witchcraft ended, and when they feared unions they arrested the Tolpuddle Martyrs.",
            "verdict": "AO1/AO2 Level 1 (4 marks + 1 SPaG). Simple one-sided statement without examining the 1836 public-opinion pardon or economic/transport drivers."
          },
          "tier_10m": {
            "title": "10/16 Two-Sided Descriptive",
            "score": "10 / 16 Marks (+2–3 SPaG)",
            "level": "Level 3 Low (Balanced Description / Lacks Sustained Criteria)",
            "text": "<p>Wealthy MPs changed laws when their attitudes shifted: scientific thinking from the Royal Society led to the 1736 Witchcraft Act, while fear of workers demanding higher wages led Squire Frampton and Lord Melbourne to transport the Tolpuddle Martyrs in 1834.</p><p>However, working-class protests at Copenhagen Fields and massive petitions forced the government to pardon the Tolpuddle Martyrs in 1836, and railways and lower taxes ended highway robbery and smuggling.</p>",
            "verdict": "AO1/AO2 Level 3 Low (10 marks + 2 SPaG). Balanced coverage of prompts and own knowledge, needing tighter evaluative weighing."
          },
          "tier_16m": {
            "title": "16/16 Grade 9 Exam ★",
            "score": "16 / 16 Marks (+4 SPaG)",
            "level": "Level 4 Top (Substantiated Evaluative Judgement)",
            "badge": "Edexcel Benchmark",
            "text": "<p>Because wealthy landowners and educated MPs monopolised Parliament and the judiciary throughout the eighteenth and early nineteenth centuries, shifts in elite thinking directly reshaped the statute book—ending witchcraft trials while inventing harsh property and anti-union prosecutions. Even so, elite attitudes were not the sole driver: economic transformation, transport technology, and rising working-class public protest increasingly forced lawmakers to adapt or retreat.</p><p>In support of the statement, changing elite beliefs decisively explained both the <strong>1736 Witchcraft Act</strong> and the expansion of property laws. Inspired by the Royal Society in 1660 and Enlightenment science, educated judges and MPs abandoned superstition—decriminalising witchcraft into petty fraud in 1736 even while many rural villagers still feared witches. Conversely, when landowners feared threats to their estates or agricultural profits, they weaponised the law: passing the 1723 Waltham Black Act against poachers and, in 1834, convicting George Loveless and the <strong>Tolpuddle Martyrs</strong> under an obscure 1797 naval mutiny oath law to crush rural trade unions. Therefore, shifting elite priorities—from Enlightenment scepticism to fear of collective labour—directly shaped which actions Parliament and judges defined as criminal.</p><p>However, the dramatic 1836 reversal of the <strong>Tolpuddle Martyrs’</strong> seven-year Australian transportation sentences proves that organised <strong>working-class protest and the press</strong> could override ruling-class hostility. Mobilised by the London-Dorchester Committee and cheap newspapers, 100,000 peaceful demonstrators marched from Copenhagen Fields alongside an 800,000-signature petition, compelling Home Secretary Lord John Russell to grant full royal pardons and return the six Dorset labourers home. Consequently, working-class protest and press campaigns demonstrated that ruling-class attitudes alone could not permanently sustain unpopular criminal definitions.</p><p>Furthermore, structural <strong>economic, fiscal, and transport changes</strong> reshaped criminal activity independently of elite philosophy. High eighteenth-century import tariffs created mass smuggling until 1840s free-trade cuts made contraband unprofitable, while turnpike roads and unbanked cash fuelled highway robbery under the 1772 Act before railways and banknotes wiped it out by the 1840s. As a result, changing economic incentives and transport networks altered patterns of smuggling and highway robbery regardless of ruling-class attitudes.</p><p>In conclusion, I agree that ruling-class attitudes—moving from superstition toward Enlightenment science while fiercely guarding elite property and employer power—initiated most legal changes in c1700–c1900; yet by the 1830s–40s, mass public opinion and industrial economics increasingly dictated which laws survived.</p>",
            "verdict": "AO1/AO2 Level 4 Top (16 marks + 4 SPaG). Integrates Enlightenment rationalism, class-driven prosecution, Copenhagen Fields public pressure, and economic/transport shifts."
          }
        },
        "pdfUrl": "/pdfs/mocks/crime_punishment/mock_a_2026_predict.pdf",
        "mockUrl": "/gcse-crime-punishment-c1000-present/",
        "spag_marks": 4,
        "tariff": "16 Marks + 4 SPaG"
      }
    ],
    "lesson_3_3": [
      {
        "id": "cp_l3_3_extra_q3",
        "mockId": "cp_hub_practice",
        "qCode": "3",
        "mockTitle": "Edexcel-Style Option 10 Practice Station (Thematic Study)",
        "paperCode": "Option 10 (1HI0/10)",
        "type": "4-Mark Similarity",
        "marks": 4,
        "targetMins": 5,
        "questionText": "Explain one way in which crime-detection methods of the Fielding brothers (c1750–1780) were similar to policing in modern Britain (c1900–present).",
        "stimulus": [],
        "sourceExtract": "",
        "modelAnswer": "One clear similarity is that both created a centralised national intelligence network to share descriptions of wanted suspects and stolen property across separate local jurisdictions. From the 1770s at Bow Street, Magistrate Sir John Fielding published The Hue and Cry gazette so provincial magistrates could spot fugitives fleeing London on horseback. Similarly, in modern Britain from 1974, the Police National Computer (PNC) enabled all UK police forces to share criminal records, missing persons, and stolen vehicle registrations instantly across county borders.",
        "model_tiers": {
          "tier_1m": {
            "title": "1/4 General Assertion",
            "score": "1 / 4 Marks",
            "level": "Level 1 (Simple / Generalised Statement)",
            "text": "Both The Hue and Cry newspaper and the Police National Computer shared information about criminals across the whole country.",
            "verdict": "AO2 Level 1 (1 mark) • AO1 Level 0 (0 marks). Valid general point without specific historical detail on Bow Street or the 1974 PNC."
          },
          "tier_2m": {
            "title": "2/4 Undetailed / One-Sided",
            "score": "2 / 4 Marks",
            "level": "Level 1 Top / Level 2 Low (Limited Period Detail)",
            "text": "Sir John Fielding published The Hue and Cry at Bow Street in the 1770s listing stolen horses and fugitive descriptions for magistrates nationwide.",
            "verdict": "AO2 Level 1 (1 mark) • AO1 Level 1 (1 mark). Strong 18th-century detail, needing explicit parallel detail on the 1974 PNC."
          },
          "tier_4m": {
            "title": "4/4 Grade 9 Exam ★",
            "score": "4 / 4 Marks",
            "level": "Level 2 Top (Pearson Exam Standard)",
            "badge": "Edexcel Benchmark",
            "text": "One clear similarity is that both created a centralised national intelligence network to share descriptions of wanted suspects and stolen property across separate local jurisdictions. From the 1770s at Bow Street, Magistrate Sir John Fielding published The Hue and Cry gazette so provincial magistrates could spot fugitives fleeing London on horseback. Similarly, in modern Britain from 1974, the Police National Computer (PNC) enabled all UK police forces to share criminal records, missing persons, and stolen vehicle registrations instantly across county borders.",
            "verdict": "AO2 Level 2 (2 marks) • AO1 Level 2 (2 marks). Sharp cross-period crime-intelligence comparison."
          }
        },
        "pdfUrl": "/pdfs/mocks/crime_punishment/mock_a_2026_predict.pdf",
        "mockUrl": "/gcse-crime-punishment-c1000-present/"
      },
      {
        "id": "cp_l3_3_extra_q4",
        "mockId": "cp_hub_practice",
        "qCode": "4",
        "mockTitle": "Edexcel-Style Option 10 Practice Station (Thematic Study)",
        "paperCode": "Option 10 (1HI0/10)",
        "type": "12-Mark Causation",
        "marks": 12,
        "targetMins": 18,
        "questionText": "Explain why professional, state-funded police forces expanded across Britain in the years 1829–1878.",
        "stimulus": [
          "rapid urbanisation and rising fear of crime",
          "the 1856 County and Borough Police Act"
        ],
        "sourceExtract": "",
        "modelAnswer": "<p>First, <strong>rapid industrial urbanisation and rising property crime</strong> overwhelmed traditional parish constables and elderly night watchmen. As London’s population surged past 1.5 million by 1830 alongside booming factory cities like Manchester and Birmingham—and economic downturns such as 1826 sparked crime spikes—anonymity in crowded slums convinced MPs that unpaid medieval-style policing could no longer protect commerce or public order. Therefore, mounting urban crime fears created overwhelming pressure on Parliament to replace amateur constables with salaried professional forces.</p><p>Second, Home Secretary <strong>Sir Robert Peel’s 1829 Metropolitan Police Act</strong> proved that a salaried force could deter crime without becoming continental-style military tyrants. By dressing 1,000 full-time \"Peelers\" in civilian-style blue tailcoats and top hats, arming them only with wooden truncheons, and training them under Commissioners Rowan and Mayne to prevent crime impartially, Peel gradually won middle- and working-class trust and created a working model for provincial towns. Consequently, the Metropolitan Police’s visible success overcame traditional English hostility to state policing and directly encouraged expansion beyond London.</p><p>Finally, <strong>national government legislation and specialist reform—above all the 1856 County and Borough Police Act</strong>—closed regional loopholes and added detective capability. Because optional laws in 1835 and 1839 left roughly a third of counties unpoliced, encouraging mobile criminals to flee via new railways into unpoliced shires, Parliament made inspected forces compulsory nationwide in 1856 backed by 25% Treasury grants, before adding plain-clothes investigation through Scotland Yard’s Detective Branch in 1842 and Howard Vincent’s 200-strong CID in 1878. Thus, mandatory national legislation, Treasury funding, and specialist detective units ensured professional policing expanded permanently across Britain by 1878.</p>",
        "model_tiers": {
          "tier_3m": {
            "title": "3/12 Simple Story",
            "score": "3 / 12 Marks",
            "level": "Level 1 (Simple / Generalised Statements)",
            "text": "Police forces spread across Britain after 1829 because cities grew huge during the Industrial Revolution so crime went up, and in 1856 the government forced every town and county to set up a police force.",
            "verdict": "AO1/AO2 Level 1 (3 marks). Generalised narrative touching on cities and 1856 without Peel’s 1829 consent model or 1842/1878 CID."
          },
          "tier_6m": {
            "title": "6/12 Descriptive / Two Prompts Only",
            "score": "6 / 12 Marks",
            "level": "Level 2 Ceiling (Descriptive / Lacks Causal Analysis)",
            "text": "<p>One reason was <strong>rapid urbanisation and rising fear of crime</strong>. Industrial cities like London and Manchester grew so fast that unpaid watchmen and parish constables could not cope, especially during the 1826 economic slump.</p><p>Another reason was <strong>the 1856 County and Borough Police Act</strong>. Earlier laws in 1835 and 1839 were optional, so in 1856 Parliament forced every county and town to set up an inspected police force with government funding.</p>",
            "verdict": "AO1/AO2 Level 2 Max (6 marks). Covers both stimulus prompts, omitting a third independent aspect (Peel’s non-military 1829 Met blueprint winning public consent + 1842/1878 CID detection)."
          },
          "tier_12m": {
            "title": "12/12 Grade 9 Exam ★",
            "score": "12 / 12 Marks",
            "level": "Level 4 Top (Pearson Exam Standard)",
            "badge": "Edexcel Benchmark",
            "text": "<p>First, <strong>rapid industrial urbanisation and rising property crime</strong> overwhelmed traditional parish constables and elderly night watchmen. As London’s population surged past 1.5 million by 1830 alongside booming factory cities like Manchester and Birmingham—and economic downturns such as 1826 sparked crime spikes—anonymity in crowded slums convinced MPs that unpaid medieval-style policing could no longer protect commerce or public order. Therefore, mounting urban crime fears created overwhelming pressure on Parliament to replace amateur constables with salaried professional forces.</p><p>Second, Home Secretary <strong>Sir Robert Peel’s 1829 Metropolitan Police Act</strong> proved that a salaried force could deter crime without becoming continental-style military tyrants. By dressing 1,000 full-time \"Peelers\" in civilian-style blue tailcoats and top hats, arming them only with wooden truncheons, and training them under Commissioners Rowan and Mayne to prevent crime impartially, Peel gradually won middle- and working-class trust and created a working model for provincial towns. Consequently, the Metropolitan Police’s visible success overcame traditional English hostility to state policing and directly encouraged expansion beyond London.</p><p>Finally, <strong>national government legislation and specialist reform—above all the 1856 County and Borough Police Act</strong>—closed regional loopholes and added detective capability. Because optional laws in 1835 and 1839 left roughly a third of counties unpoliced, encouraging mobile criminals to flee via new railways into unpoliced shires, Parliament made inspected forces compulsory nationwide in 1856 backed by 25% Treasury grants, before adding plain-clothes investigation through Scotland Yard’s Detective Branch in 1842 and Howard Vincent’s 200-strong CID in 1878. Thus, mandatory national legislation, Treasury funding, and specialist detective units ensured professional policing expanded permanently across Britain by 1878.</p>",
            "verdict": "AO1/AO2 Level 4 Top (12 marks). Connects structural urban pressure, Peel’s 1829 legitimacy, and 1856/1878 statutory expansion."
          }
        },
        "pdfUrl": "/pdfs/mocks/crime_punishment/mock_a_2026_predict.pdf",
        "mockUrl": "/gcse-crime-punishment-c1000-present/"
      }
    ],
    "lesson_3_4": [
      {
        "id": "cp_l3_4_extra_q3",
        "mockId": "cp_hub_practice",
        "qCode": "3",
        "mockTitle": "Edexcel-Style Option 10 Practice Station (Thematic Study)",
        "paperCode": "Option 10 (1HI0/10)",
        "type": "4-Mark Difference",
        "marks": 4,
        "targetMins": 5,
        "questionText": "Explain one way in which living conditions inside Pentonville Prison (opened 1842) were different from conditions in eighteenth-century gaols inspected by John Howard (1777).",
        "stimulus": [],
        "sourceExtract": "",
        "modelAnswer": "One striking difference was the shift from filthy, chaotic communal wards run by corrupt fee-charging gaolers to clean, state-regulated individual cells. When John Howard published The State of the Prisons in 1777, men, women, children, and debtors were crammed together unwashed without sanitation, rampant with typhus (\"gaol fever\"), and forced to pay private gaolers for food or release. In contrast, at Pentonville Model Prison (1842) under the Separate System, salaried warders housed each convict in a clean, heated 4m-by-2m cell equipped with a washbasin, flushing toilet, hammock, and daily food rations.",
        "model_tiers": {
          "tier_1m": {
            "title": "1/4 General Assertion",
            "score": "1 / 4 Marks",
            "level": "Level 1 (Simple / Generalised Statement)",
            "text": "Eighteenth-century prisons were dirty and crowded with disease, whereas Pentonville in 1842 had clean separate cells with toilets.",
            "verdict": "AO2 Level 1 (1 mark) • AO1 Level 0 (0 marks). Valid general contrast without citing John Howard’s 1777 findings or Pentonville’s Separate System features."
          },
          "tier_2m": {
            "title": "2/4 Undetailed / One-Sided",
            "score": "2 / 4 Marks",
            "level": "Level 1 Top / Level 2 Low (Limited Period Detail)",
            "text": "At Pentonville in 1842 prisoners lived alone in clean 4m-by-2m cells with a washbasin, toilet, and heating under the Separate System.",
            "verdict": "AO2 Level 1 (1 mark) • AO1 Level 1 (1 mark). Detailed on 1842 Pentonville, needing explicit contrast with 18th-century gaol fees, mixed wards, and typhus."
          },
          "tier_4m": {
            "title": "4/4 Grade 9 Exam ★",
            "score": "4 / 4 Marks",
            "level": "Level 2 Top (Pearson Exam Standard)",
            "badge": "Edexcel Benchmark",
            "text": "One striking difference was the shift from filthy, chaotic communal wards run by corrupt fee-charging gaolers to clean, state-regulated individual cells. When John Howard published The State of the Prisons in 1777, men, women, children, and debtors were crammed together unwashed without sanitation, rampant with typhus (\"gaol fever\"), and forced to pay private gaolers for food or release. In contrast, at Pentonville Model Prison (1842) under the Separate System, salaried warders housed each convict in a clean, heated 4m-by-2m cell equipped with a washbasin, flushing toilet, hammock, and daily food rations.",
            "verdict": "AO2 Level 2 (2 marks) • AO1 Level 2 (2 marks). Contrasts 1777 corrupt communal squalor against 1842 sanitary cellular design."
          }
        },
        "pdfUrl": "/pdfs/mocks/crime_punishment/mock_a_2026_predict.pdf",
        "mockUrl": "/gcse-crime-punishment-c1000-present/"
      },
      {
        "id": "cp_l3_4_extra_q4",
        "mockId": "cp_hub_practice",
        "qCode": "4",
        "mockTitle": "Edexcel-Style Option 10 Practice Station (Thematic Study)",
        "paperCode": "Option 10 (1HI0/10)",
        "type": "12-Mark Causation",
        "marks": 12,
        "targetMins": 18,
        "questionText": "Explain why Pentonville Prison was built around the separate system in 1842 and why prison regimes became harsher by 1865.",
        "stimulus": [
          "Christian reflection and preventing corruption in Pentonville (1842)",
          "mental illness and the 1865 Prisons Act (‘hard labour, hard fare, hard board’)"
        ],
        "sourceExtract": "",
        "modelAnswer": "<p>First, Pentonville was built in 1842 as a national \"Model Prison\" because Britain needed a clean, purposeful domestic replacement as the <strong>Bloody Code shrank and Australian transportation declined</strong>. Following Peel’s 1820s repeal of over 100 capital laws and mounting colonial anger against convict ships, reformers designed Pentonville’s five radial wings of 520 solitary cells so prisoners could <strong>reflect on their sins with a chaplain and Bible</strong> without being corrupted in \"schools of crime\" by hardened inmates—enforced via thick walls, chapel cubicles, and hooded masks. Therefore, reformers adopted the Separate System at Pentonville in 1842 to replace hanging and transportation with isolated religious reflection.</p><p>Second, serious operational weaknesses—especially <strong>mental breakdown and high costs</strong>—discredited pure solitary reform within a decade. Locked alone for up to twenty-three hours a day doing monotonous cell weaving, scores of Pentonville inmates suffered hallucinations, psychosis, and suicide inside the first eight years, proving extreme isolation broke minds rather than teaching employable skills. Consequently, mounting alarm over inmate mental breakdown eroded confidence in reformative solitude and paved the way for harsher deterrent regimes.</p><p>Finally, 1850s–60s public panics over street \"garrotting\" robberies and the final <strong>abolition of Australian transportation in 1868</strong> convinced politicians and Assistant Director Sir Edmund Du Cane that prisons were too soft. Consequently, the <strong>1865 Prisons Act</strong>, nationalised in 1877, imposed the harsh deterrent Silent System summed up as <em>‘hard labour, hard fare, and a hard board’</em>—replacing mattresses with wooden planks and forcing silent inmates onto pointless treadwheels, cell cranks, and oakum-picking. As a result, public crime panics and the end of transportation explain why Victorian authorities turned to punitive physical deterrence by 1865.</p>",
        "model_tiers": {
          "tier_3m": {
            "title": "3/12 Simple Story",
            "score": "3 / 12 Marks",
            "level": "Level 1 (Simple / Generalised Statements)",
            "text": "Pentonville was built in 1842 to keep prisoners apart so they would read the Bible and reform, but going mad in isolation and fear of crime made the government bring in hard labour and wooden beds in 1865.",
            "verdict": "AO1/AO2 Level 1 (3 marks). Brief chronological summary lacking detailed architecture, transportation context, or crank/treadwheel specifics."
          },
          "tier_6m": {
            "title": "6/12 Descriptive / Two Prompts Only",
            "score": "6 / 12 Marks",
            "level": "Level 2 Ceiling (Descriptive / Lacks Causal Analysis)",
            "text": "<p>Pentonville opened in 1842 using the <strong>Separate System</strong> with 520 single cells, masks, and chapel stalls so prisoners could not corrupt each other and would turn to Christian religion.</p><p>However, constant solitude caused <strong>mental illness and suicides</strong>, so by the <strong>1865 Prisons Act</strong> authorities switched to the Silent System of \"hard labour, hard fare, hard board\" using wooden beds, cranks, and treadwheels.</p>",
            "verdict": "AO1/AO2 Level 2 Max (6 marks). Addresses both stimulus prompts, omitting a third wider causal driver (ending the Bloody Code and Australian transportation + 1850s–60s garrotting crime panics)."
          },
          "tier_12m": {
            "title": "12/12 Grade 9 Exam ★",
            "score": "12 / 12 Marks",
            "level": "Level 4 Top (Pearson Exam Standard)",
            "badge": "Edexcel Benchmark",
            "text": "<p>First, Pentonville was built in 1842 as a national \"Model Prison\" because Britain needed a clean, purposeful domestic replacement as the <strong>Bloody Code shrank and Australian transportation declined</strong>. Following Peel’s 1820s repeal of over 100 capital laws and mounting colonial anger against convict ships, reformers designed Pentonville’s five radial wings of 520 solitary cells so prisoners could <strong>reflect on their sins with a chaplain and Bible</strong> without being corrupted in \"schools of crime\" by hardened inmates—enforced via thick walls, chapel cubicles, and hooded masks. Therefore, reformers adopted the Separate System at Pentonville in 1842 to replace hanging and transportation with isolated religious reflection.</p><p>Second, serious operational weaknesses—especially <strong>mental breakdown and high costs</strong>—discredited pure solitary reform within a decade. Locked alone for up to twenty-three hours a day doing monotonous cell weaving, scores of Pentonville inmates suffered hallucinations, psychosis, and suicide inside the first eight years, proving extreme isolation broke minds rather than teaching employable skills. Consequently, mounting alarm over inmate mental breakdown eroded confidence in reformative solitude and paved the way for harsher deterrent regimes.</p><p>Finally, 1850s–60s public panics over street \"garrotting\" robberies and the final <strong>abolition of Australian transportation in 1868</strong> convinced politicians and Assistant Director Sir Edmund Du Cane that prisons were too soft. Consequently, the <strong>1865 Prisons Act</strong>, nationalised in 1877, imposed the harsh deterrent Silent System summed up as <em>‘hard labour, hard fare, and a hard board’</em>—replacing mattresses with wooden planks and forcing silent inmates onto pointless treadwheels, cell cranks, and oakum-picking. As a result, public crime panics and the end of transportation explain why Victorian authorities turned to punitive physical deterrence by 1865.</p>",
            "verdict": "AO1/AO2 Level 4 Top (12 marks). Explains both the 1842 Separate System launch and the 1865 deterrent hardening with precision."
          }
        },
        "pdfUrl": "/pdfs/mocks/crime_punishment/mock_a_2026_predict.pdf",
        "mockUrl": "/gcse-crime-punishment-c1000-present/"
      }
    ],
    "lesson_4_1": [
      {
        "id": "cp_l4_1_extra_q3",
        "mockId": "cp_hub_practice",
        "qCode": "3",
        "mockTitle": "Edexcel-Style Option 10 Practice Station (Thematic Study)",
        "paperCode": "Option 10 (1HI0/10)",
        "type": "4-Mark Similarity",
        "marks": 4,
        "targetMins": 5,
        "questionText": "Explain one way in which modern forms of theft since the late twentieth century are similar to fraud and theft in nineteenth-century Britain.",
        "stimulus": [],
        "sourceExtract": "",
        "modelAnswer": "One clear similarity is that both exploit anonymity to commit traditional crimes against property—stealing money or goods through deception—without confronting victims face to face. In nineteenth-century cities like Victorian London, rapid urban growth let pickpockets, confidence tricksters, and cheque forgers vanish into anonymous crowds. Similarly, in modern Britain, cybercriminals use phishing emails, hacked passwords, and cloned bank details to commit the same underlying theft and fraud, hiding behind anonymous overseas servers rather than dark alleys.",
        "model_tiers": {
          "tier_1m": {
            "title": "1/4 General Assertion",
            "score": "1 / 4 Marks",
            "level": "Level 1 (Simple / Generalised Statement)",
            "text": "Both modern cybercriminals and Victorian thieves stole people’s money using trickery and hid so they would not get caught.",
            "verdict": "AO2 Level 1 (1 mark) • AO1 Level 0 (0 marks). Valid general point lacking specific phishing/hacking and Victorian urban fraud detail."
          },
          "tier_2m": {
            "title": "2/4 Undetailed / One-Sided",
            "score": "2 / 4 Marks",
            "level": "Level 1 Top / Level 2 Low (Limited Period Detail)",
            "text": "Modern cybercriminals use phishing emails and hacking to steal bank money from overseas, which is really an old crime of fraud using computers.",
            "verdict": "AO2 Level 1 (1 mark) • AO1 Level 1 (1 mark). Strong modern detail, needing concrete nineteenth-century comparison."
          },
          "tier_4m": {
            "title": "4/4 Grade 9 Exam ★",
            "score": "4 / 4 Marks",
            "level": "Level 2 Top (Pearson Exam Standard)",
            "badge": "Edexcel Benchmark",
            "text": "One clear similarity is that both exploit anonymity to commit traditional crimes against property—stealing money or goods through deception—without confronting victims face to face. In nineteenth-century cities like Victorian London, rapid urban growth let pickpockets, confidence tricksters, and cheque forgers vanish into anonymous crowds. Similarly, in modern Britain, cybercriminals use phishing emails, hacked passwords, and cloned bank details to commit the same underlying theft and fraud, hiding behind anonymous overseas servers rather than dark alleys.",
            "verdict": "AO2 Level 2 (2 marks) • AO1 Level 2 (2 marks). Captures the key specification theme of \"old crimes using new means\"."
          }
        },
        "pdfUrl": "/pdfs/mocks/crime_punishment/mock_a_2026_predict.pdf",
        "mockUrl": "/gcse-crime-punishment-c1000-present/"
      },
      {
        "id": "cp_l4_1_extra_q5",
        "mockId": "cp_hub_practice",
        "qCode": "5",
        "mockTitle": "Edexcel-Style Option 10 Practice Station (Thematic Study)",
        "paperCode": "Option 10 (1HI0/10)",
        "type": "16+4 Mark Evaluative Judgement",
        "marks": 16,
        "spagMarks": 4,
        "marksDisplay": "16 Marks + 4 SPaG",
        "targetMins": 25,
        "questionText": "‘New technology has been a more important factor than changing social attitudes in changing definitions of crime in Britain since c1900.’ How far do you agree? Explain your answer.",
        "stimulus": [
          "motor vehicles and computer cybercrime",
          "the Race Relations Acts and hate-crime laws"
        ],
        "sourceExtract": "",
        "modelAnswer": "<p>Since c1900, rapid technological advances in motor transport and digital computing have generated vast numbers of everyday offences and transformed how ancient crimes like fraud and smuggling are committed. Nevertheless, when assessing <em>changing definitions of what counts as a crime</em>, shifting social attitudes toward multicultural equality, personal morality, and recreational drugs proved even more fundamental—both criminalising prejudice and decriminalising once-punished private acts.</p><p>On the one hand, <strong>mass motorisation and digital technology</strong> forced Parliament to pass sweeping new statutory codes. The explosion from a handful of cars in 1900 to over thirty million vehicles created genuinely new <strong>driving offences</strong>: driving tests and 30 mph built-up speed limits in 1934, breathalyser drink-driving limits in 1967, compulsory seatbelts, and bans on handheld mobile phones while driving. Equally, the internet and smartphones birthed <strong>cybercrime</strong> under the Computer Misuse Act 1990—from computer hacking and ransomware extortion to online copyright piracy and global phishing fraud—while containerised transport expanded people-trafficking. Therefore, new transport and digital technologies compelled lawmakers to define broad new categories of regulatory and online offences.</p><p>On the other hand, much cybercrime merely updates traditional theft, whereas <strong>changing social attitudes</strong> toward equality and human rights genuinely redefined moral boundaries in British law. As post-war Commonwealth migration built a multicultural society, public and parliamentary revulsion against racism produced the <strong>1965 and 1968 Race Relations Acts</strong>, followed by the <strong>2005 Criminal Justice Act</strong> and <strong>2006 Racial and Religious Hatred Act</strong>, empowering courts to impose tougher sentences for ‘hate crimes’ targeting race, religion, disability, or sexual orientation. Consequently, evolving social attitudes toward equality produced a deeper conceptual shift in what British society judged morally criminal than technology alone.</p><p>Furthermore, evolving social and medical attitudes reshaped both <strong>decriminalisation and drug laws</strong>. Liberal 1960s reforms saw the <strong>1967 Sexual Offences Act</strong> decriminalise consenting homosexual acts for men over twenty-one and the <strong>1967 Abortion Act</strong> legalise medical terminations, while growing concern over youth addiction prompted the <strong>1971 Misuse of Drugs Act</strong> classifying Class A, B, and C narcotics. Thus, changing social and medical attitudes reshaped the legal boundaries of both personal freedom and recreational drug crime after c1900.</p><p>In conclusion, I disagree with the statement. While technology created huge new categories of traffic regulation and high-scale digital fraud, meaning \"old crimes by new means\", changing social attitudes caused the deepest conceptual redefinitions—turning racial hatred and drug supply into serious crimes while decriminalising homosexuality and abortion.</p>",
        "model_tiers": {
          "tier_4m": {
            "title": "4/16 One-Sided Assertion",
            "score": "4 / 16 Marks (+1 SPaG)",
            "level": "Level 1 (Generalised Assertions)",
            "text": "I agree because cars and computers did not exist before 1900, so speeding, drink-driving, and hacking are huge new crimes today.",
            "verdict": "AO1/AO2 Level 1 (4 marks + 1 SPaG). One-sided summary ignoring hate crimes, 1967 decriminalisations, and drug laws."
          },
          "tier_10m": {
            "title": "10/16 Two-Sided Descriptive",
            "score": "10 / 16 Marks (+2–3 SPaG)",
            "level": "Level 3 Low (Balanced Description / Lacks Sustained Criteria)",
            "text": "<p>Technology created big new crimes: millions of cars led to speeding, insurance, and 1967 breathalyser laws, while the internet created hacking, phishing fraud, and illegal downloads.</p><p>However, changing attitudes in multicultural Britain created race and hate crimes under the 1968 Race Relations Act and 2005–06 Acts, banned drugs in 1971, and decriminalised homosexuality and abortion in 1967.</p>",
            "verdict": "AO1/AO2 Level 3 Low (10 marks + 2 SPaG). Balanced factual coverage, needing analytical distinction between \"old crimes with new tools\" vs genuine moral redefinition."
          },
          "tier_16m": {
            "title": "16/16 Grade 9 Exam ★",
            "score": "16 / 16 Marks (+4 SPaG)",
            "level": "Level 4 Top (Substantiated Evaluative Judgement)",
            "badge": "Edexcel Benchmark",
            "text": "<p>Since c1900, rapid technological advances in motor transport and digital computing have generated vast numbers of everyday offences and transformed how ancient crimes like fraud and smuggling are committed. Nevertheless, when assessing <em>changing definitions of what counts as a crime</em>, shifting social attitudes toward multicultural equality, personal morality, and recreational drugs proved even more fundamental—both criminalising prejudice and decriminalising once-punished private acts.</p><p>On the one hand, <strong>mass motorisation and digital technology</strong> forced Parliament to pass sweeping new statutory codes. The explosion from a handful of cars in 1900 to over thirty million vehicles created genuinely new <strong>driving offences</strong>: driving tests and 30 mph built-up speed limits in 1934, breathalyser drink-driving limits in 1967, compulsory seatbelts, and bans on handheld mobile phones while driving. Equally, the internet and smartphones birthed <strong>cybercrime</strong> under the Computer Misuse Act 1990—from computer hacking and ransomware extortion to online copyright piracy and global phishing fraud—while containerised transport expanded people-trafficking. Therefore, new transport and digital technologies compelled lawmakers to define broad new categories of regulatory and online offences.</p><p>On the other hand, much cybercrime merely updates traditional theft, whereas <strong>changing social attitudes</strong> toward equality and human rights genuinely redefined moral boundaries in British law. As post-war Commonwealth migration built a multicultural society, public and parliamentary revulsion against racism produced the <strong>1965 and 1968 Race Relations Acts</strong>, followed by the <strong>2005 Criminal Justice Act</strong> and <strong>2006 Racial and Religious Hatred Act</strong>, empowering courts to impose tougher sentences for ‘hate crimes’ targeting race, religion, disability, or sexual orientation. Consequently, evolving social attitudes toward equality produced a deeper conceptual shift in what British society judged morally criminal than technology alone.</p><p>Furthermore, evolving social and medical attitudes reshaped both <strong>decriminalisation and drug laws</strong>. Liberal 1960s reforms saw the <strong>1967 Sexual Offences Act</strong> decriminalise consenting homosexual acts for men over twenty-one and the <strong>1967 Abortion Act</strong> legalise medical terminations, while growing concern over youth addiction prompted the <strong>1971 Misuse of Drugs Act</strong> classifying Class A, B, and C narcotics. Thus, changing social and medical attitudes reshaped the legal boundaries of both personal freedom and recreational drug crime after c1900.</p><p>In conclusion, I disagree with the statement. While technology created huge new categories of traffic regulation and high-scale digital fraud, meaning \"old crimes by new means\", changing social attitudes caused the deepest conceptual redefinitions—turning racial hatred and drug supply into serious crimes while decriminalising homosexuality and abortion.</p>",
            "verdict": "AO1/AO2 Level 4 Top (16 marks + 4 SPaG). Distinguishes technological means from statutory moral redefinition across 1934–2006."
          }
        },
        "pdfUrl": "/pdfs/mocks/crime_punishment/mock_a_2026_predict.pdf",
        "mockUrl": "/gcse-crime-punishment-c1000-present/",
        "spag_marks": 4,
        "tariff": "16 Marks + 4 SPaG"
      }
    ],
    "lesson_4_2": [
      {
        "id": "cp_l4_2_extra_q3",
        "mockId": "cp_hub_practice",
        "qCode": "3",
        "mockTitle": "Edexcel-Style Option 10 Practice Station (Thematic Study)",
        "paperCode": "Option 10 (1HI0/10)",
        "type": "4-Mark Difference",
        "marks": 4,
        "targetMins": 5,
        "questionText": "Explain one way in which the use of science and technology in policing in modern Britain (c1900–present) is different from detective investigation by the CID in late nineteenth-century Britain (1878–1900).",
        "stimulus": [],
        "sourceExtract": "",
        "modelAnswer": "One decisive difference is the shift from relying on eyewitness interviews and visual sketches to proving identity microscopically through fingerprints and DNA profiling. When the Metropolitan Police CID operated between 1878 and 1900—such as in Whitechapel in 1888—detectives had no fingerprinting or blood-typing and relied on crime-scene photographs, post-mortem sketches, and door-to-door questioning. In contrast, since Scotland Yard’s Fingerprint Branch (1901) and Sir Alec Jeffreys’s discovery of DNA profiling (1984; 1995 National DNA Database), modern Scenes of Crime Officers match microscopic sweat, saliva, or blood traces scientifically.",
        "model_tiers": {
          "tier_1m": {
            "title": "1/4 General Assertion",
            "score": "1 / 4 Marks",
            "level": "Level 1 (Simple / Generalised Statement)",
            "text": "Victorian CID detectives only had witnesses and drawings, whereas modern police use fingerprints and DNA evidence.",
            "verdict": "AO2 Level 1 (1 mark) • AO1 Level 0 (0 marks). Valid contrast lacking dates, Alec Jeffreys (1984), or 1878–1900 CID specifics."
          },
          "tier_2m": {
            "title": "2/4 Undetailed / One-Sided",
            "score": "2 / 4 Marks",
            "level": "Level 1 Top / Level 2 Low (Limited Period Detail)",
            "text": "Modern police use the 1901 Fingerprint Branch and Sir Alec Jeffreys’s 1984 DNA profiling on the National DNA Database to catch killers from tiny blood drops.",
            "verdict": "AO2 Level 1 (1 mark) • AO1 Level 1 (1 mark). Strong modern detail, needing explicit comparison with late-Victorian CID methods (1878–1900)."
          },
          "tier_4m": {
            "title": "4/4 Grade 9 Exam ★",
            "score": "4 / 4 Marks",
            "level": "Level 2 Top (Pearson Exam Standard)",
            "badge": "Edexcel Benchmark",
            "text": "One decisive difference is the shift from relying on eyewitness interviews and visual sketches to proving identity microscopically through fingerprints and DNA profiling. When the Metropolitan Police CID operated between 1878 and 1900—such as in Whitechapel in 1888—detectives had no fingerprinting or blood-typing and relied on crime-scene photographs, post-mortem sketches, and door-to-door questioning. In contrast, since Scotland Yard’s Fingerprint Branch (1901) and Sir Alec Jeffreys’s discovery of DNA profiling (1984; 1995 National DNA Database), modern Scenes of Crime Officers match microscopic sweat, saliva, or blood traces scientifically.",
            "verdict": "AO2 Level 2 (2 marks) • AO1 Level 2 (2 marks). Precise scientific contrast between pre-1901 CID and modern DNA/fingerprint forensics."
          }
        },
        "pdfUrl": "/pdfs/mocks/crime_punishment/mock_a_2026_predict.pdf",
        "mockUrl": "/gcse-crime-punishment-c1000-present/"
      },
      {
        "id": "cp_l4_2_extra_q4",
        "mockId": "cp_hub_practice",
        "qCode": "4",
        "mockTitle": "Edexcel-Style Option 10 Practice Station (Thematic Study)",
        "paperCode": "Option 10 (1HI0/10)",
        "type": "12-Mark Causation",
        "marks": 12,
        "targetMins": 18,
        "questionText": "Explain why police methods for preventing and detecting crime changed so dramatically in Britain from c1900 to the present.",
        "stimulus": [
          "increasing specialisation within the police force",
          "Neighbourhood Watch (1982) and PCSOs (2002)"
        ],
        "sourceExtract": "",
        "modelAnswer": "<p>First, the growing complexity of twentieth- and twenty-first-century crime drove <strong>increasing specialisation within the police force</strong>. Because generalist beat constables could not untangle international banking fraud, online hacking, or terrorist networks alone, forces established dedicated units including the Fraud Squad, Drug Squads, Special Branch / Counter-Terrorism Command, Armed Response Vehicles, dog-handling units, Police Central e-Crime squads, and the <strong>National Crime Agency, the NCA, in 2013</strong>—alongside recruiting female officers from 1919 and training recruits professionally at Hendon Police College in 1934. Therefore, increasingly sophisticated fraud, drug trafficking, and cybercrime forced police forces to replace generalist beat policing with specialist squads.</p><p>Second, breakthroughs in <strong>forensic science, transport, and digital surveillance</strong> revolutionised both response speed and courtroom proof. Patrol cars and two-way radios, 1930s, paired with the \"999\" emergency telephone system in 1937 ended slow foot pursuits, while the 1974 Police National Computer, CCTV networks, and ANPR cameras tracked suspects nationwide; most decisively, Scotland Yard’s Fingerprint Branch in 1901 and Sir Alec Jeffreys’s <strong>DNA profiling in 1984 and the 1995 National DNA Database</strong> enabled microscopic biological traces to solve cold cases. Consequently, rapid scientific and communications breakthroughs transformed both how swiftly officers responded to emergencies and how reliably detectives proved guilt.</p><p>Finally, concerns that motorised \"fire-brigade\" policing had weakened community links prompted a deliberate <strong>move back towards active crime prevention</strong>. Launching <strong>Neighbourhood Watch</strong> at Mollington, Cheshire in 1982 mobilised millions of volunteer households to deter burglary, while the 2002 introduction of uniformed <strong>Police Community Support Officers, PCSOs,</strong> and the Prevent counter-extremism strategy prioritised visible reassurance and early intervention. As a result, public dissatisfaction with impersonal motorised patrols explains why modern forces deliberately revived community-based crime prevention.</p>",
        "model_tiers": {
          "tier_3m": {
            "title": "3/12 Simple Story",
            "score": "3 / 12 Marks",
            "level": "Level 1 (Simple / Generalised Statements)",
            "text": "Police methods changed after 1900 because police got cars, CCTV, and DNA tests, set up special units for drugs and terrorism, and started Neighbourhood Watch in 1982.",
            "verdict": "AO1/AO2 Level 1 (3 marks). General list of modern features without sustained PEEL causal explanation."
          },
          "tier_6m": {
            "title": "6/12 Descriptive / Two Prompts Only",
            "score": "6 / 12 Marks",
            "level": "Level 2 Ceiling (Descriptive / Lacks Causal Analysis)",
            "text": "<p>One reason was <strong>increasing specialisation</strong>. Complex crimes like fraud, drugs, cybercrime, and terrorism meant police set up specialist units like Special Branch, Armed Response, e-crime squads, and the National Crime Agency, plus women officers from 1919.</p><p>Another reason was the <strong>move towards prevention through Neighbourhood Watch in 1982 and PCSOs in 2002</strong>, getting communities and support officers working together on the streets to stop burglary and antisocial behaviour.</p>",
            "verdict": "AO1/AO2 Level 2 Max (6 marks). Covers both stimulus prompts well, omitting a third independent factor (forensic & surveillance science: 1901 fingerprints, 1937 999 cars/radios, CCTV/ANPR, and 1984 DNA profiling)."
          },
          "tier_12m": {
            "title": "12/12 Grade 9 Exam ★",
            "score": "12 / 12 Marks",
            "level": "Level 4 Top (Pearson Exam Standard)",
            "badge": "Edexcel Benchmark",
            "text": "<p>First, the growing complexity of twentieth- and twenty-first-century crime drove <strong>increasing specialisation within the police force</strong>. Because generalist beat constables could not untangle international banking fraud, online hacking, or terrorist networks alone, forces established dedicated units including the Fraud Squad, Drug Squads, Special Branch / Counter-Terrorism Command, Armed Response Vehicles, dog-handling units, Police Central e-Crime squads, and the <strong>National Crime Agency, the NCA, in 2013</strong>—alongside recruiting female officers from 1919 and training recruits professionally at Hendon Police College in 1934. Therefore, increasingly sophisticated fraud, drug trafficking, and cybercrime forced police forces to replace generalist beat policing with specialist squads.</p><p>Second, breakthroughs in <strong>forensic science, transport, and digital surveillance</strong> revolutionised both response speed and courtroom proof. Patrol cars and two-way radios, 1930s, paired with the \"999\" emergency telephone system in 1937 ended slow foot pursuits, while the 1974 Police National Computer, CCTV networks, and ANPR cameras tracked suspects nationwide; most decisively, Scotland Yard’s Fingerprint Branch in 1901 and Sir Alec Jeffreys’s <strong>DNA profiling in 1984 and the 1995 National DNA Database</strong> enabled microscopic biological traces to solve cold cases. Consequently, rapid scientific and communications breakthroughs transformed both how swiftly officers responded to emergencies and how reliably detectives proved guilt.</p><p>Finally, concerns that motorised \"fire-brigade\" policing had weakened community links prompted a deliberate <strong>move back towards active crime prevention</strong>. Launching <strong>Neighbourhood Watch</strong> at Mollington, Cheshire in 1982 mobilised millions of volunteer households to deter burglary, while the 2002 introduction of uniformed <strong>Police Community Support Officers, PCSOs,</strong> and the Prevent counter-extremism strategy prioritised visible reassurance and early intervention. As a result, public dissatisfaction with impersonal motorised patrols explains why modern forces deliberately revived community-based crime prevention.</p>",
            "verdict": "AO1/AO2 Level 4 Top (12 marks). Synthesises specialist squads, scientific/surveillance leaps, and community prevention."
          }
        },
        "pdfUrl": "/pdfs/mocks/crime_punishment/mock_a_2026_predict.pdf",
        "mockUrl": "/gcse-crime-punishment-c1000-present/"
      }
    ],
    "lesson_4_3": [
      {
        "id": "cp_l4_3_extra_q3",
        "mockId": "cp_hub_practice",
        "qCode": "3",
        "mockTitle": "Edexcel-Style Option 10 Practice Station (Thematic Study)",
        "paperCode": "Option 10 (1HI0/10)",
        "type": "4-Mark Difference",
        "marks": 4,
        "targetMins": 5,
        "questionText": "Explain one way in which the British government’s treatment of Conscientious Objectors in the Second World War (1939–45) was different from its treatment of them in the First World War (1916–18).",
        "stimulus": [],
        "sourceExtract": "",
        "modelAnswer": "One major difference was the replacement of biased military-dominated tribunals and brutal hard-labour imprisonment with fairer civilian tribunals that used prison only as a last resort. After the 1916 Military Service Act in WWI, military tribunals granted full exemption to barely 400 of ~16,000 Conscientious Objectors, sending ~1,500 \"absolutists\" to harsh solitary labour at prisons like Dartmoor and Wakefield where dozens died. In contrast, in WWII (1939–45), civilian tribunals heard over 59,000 men and women sympathetically—directing almost three-quarters into farm, hospital, or Blitz civil-defence work to uphold freedom of conscience against Nazism.",
        "model_tiers": {
          "tier_1m": {
            "title": "1/4 General Assertion",
            "score": "1 / 4 Marks",
            "level": "Level 1 (Simple / Generalised Statement)",
            "text": "In WWI Conscientious Objectors were treated harshly and sent to prison, whereas in WWII the government gave most of them farm or ambulance work.",
            "verdict": "AO2 Level 1 (1 mark) • AO1 Level 0 (0 marks). Valid general contrast lacking tribunal composition, numbers (16,000 vs 59,000), or absolutists."
          },
          "tier_2m": {
            "title": "2/4 Undetailed / One-Sided",
            "score": "2 / 4 Marks",
            "level": "Level 1 Top / Level 2 Low (Limited Period Detail)",
            "text": "In WWI ~16,000 men faced biased military tribunals and absolutists endured brutal hard labour in Dartmoor prison and lost the vote until 1926.",
            "verdict": "AO2 Level 1 (1 mark) • AO1 Level 1 (1 mark). Detailed on WWI, needing explicit contrast with WWII civilian tribunals and 59,000+ exemptions."
          },
          "tier_4m": {
            "title": "4/4 Grade 9 Exam ★",
            "score": "4 / 4 Marks",
            "level": "Level 2 Top (Pearson Exam Standard)",
            "badge": "Edexcel Benchmark",
            "text": "One major difference was the replacement of biased military-dominated tribunals and brutal hard-labour imprisonment with fairer civilian tribunals that used prison only as a last resort. After the 1916 Military Service Act in WWI, military tribunals granted full exemption to barely 400 of ~16,000 Conscientious Objectors, sending ~1,500 \"absolutists\" to harsh solitary labour at prisons like Dartmoor and Wakefield where dozens died. In contrast, in WWII (1939–45), civilian tribunals heard over 59,000 men and women sympathetically—directing almost three-quarters into farm, hospital, or Blitz civil-defence work to uphold freedom of conscience against Nazism.",
            "verdict": "AO2 Level 2 (2 marks) • AO1 Level 2 (2 marks). Model WWI vs WWII case-study contrast."
          }
        },
        "pdfUrl": "/pdfs/mocks/crime_punishment/mock_a_2026_predict.pdf",
        "mockUrl": "/gcse-crime-punishment-c1000-present/"
      },
      {
        "id": "cp_l4_3_extra_q5",
        "mockId": "cp_hub_practice",
        "qCode": "5",
        "mockTitle": "Edexcel-Style Option 10 Practice Station (Thematic Study)",
        "paperCode": "Option 10 (1HI0/10)",
        "type": "16+4 Mark Evaluative Judgement",
        "marks": 16,
        "spagMarks": 4,
        "marksDisplay": "16 Marks + 4 SPaG",
        "targetMins": 25,
        "questionText": "‘Modern changes to punishment since c1900 have completely replaced retribution and deterrence as the purpose of punishment in Britain.’ How far do you agree? Explain your answer.",
        "stimulus": [
          "open prisons and specialised treatment of young offenders",
          "non-custodial alternatives to prison"
        ],
        "sourceExtract": "",
        "modelAnswer": "<p>Since c1900, British penal policy has shifted further toward rehabilitation and restorative payback than in any earlier era—abolishing judicial hanging, corporal birching, and Victorian hard labour. Nevertheless, claiming rehabilitation has <em>completely</em> replaced retribution and deterrence is overstated: high-security imprisonment, mandatory life tariffs, and political pressure for tough sentencing ensure public protection and deterrence remain central pillars of modern justice.</p><p>In support of the statement, twentieth-century reforms dismantled Victorian retributive cruelty inside <strong>prisons and youth justice</strong>. Recognising that locking children with adult convicts bred reoffending, Britain opened its first educational <strong>Borstal</strong> in Kent in 1902, abolished child hanging in 1908 and 1933, and raised the age of criminal responsibility to ten in 1963. Guided by Commissioner Alexander Paterson, Britain pioneered <strong>open prisons</strong> at New Hall Camp in 1933 to prepare low-risk inmates for work, abolished prison hard labour and flogging in the 1948 Criminal Justice Act, and ended capital punishment completely across 1965–98. Therefore, modern penal reforms clearly elevated rehabilitation above physical retribution across both youth justice and adult imprisonment.</p><p>Equally, the rapid expansion of <strong>non-custodial alternatives to prison</strong> prioritised keeping minor offenders employed and rehabilitating behaviour in the community. Starting with Probation Officers in 1907 and Parole/suspended sentences in 1967, courts introduced unpaid <strong>Community Service Orders</strong> in 1972, drug/alcohol treatment orders, electronic ankle tagging, 1990s, and restorative justice meetings—driven both by rehabilitative ideals and practical pressure to ease prison overcrowding. Consequently, community penalties demonstrate a sustained effort to reform minor offenders outside prison walls rather than simply punishing them.</p><p>However, <strong>retribution, public protection, and deterrence</strong> were never abandoned. Britain’s prison population has risen past 85,000, with terrorist and murder offenders locked inside Category A high-security prisons under whole-life tariffs that explicitly punish and incapacitate. Even in youth justice, high reoffending rates saw Borstals replaced by tougher Detention Centres, meaning \"short, sharp shock\", and <strong>Young Offender Institutions in 1982</strong>, while tabloid criticism of \"holiday-camp\" open prisons and tougher 2005 hate-crime tariffs show retribution and deterrence remain politically powerful.</p><p>In conclusion, I partly agree: rehabilitation transformed twentieth-century sentencing by ending the gallows, reforming prisons, and creating community payback, yet it supplemented rather than <em>completely</em> replaced deterrence and retribution for serious and persistent crime.</p>",
        "model_tiers": {
          "tier_4m": {
            "title": "4/16 One-Sided Assertion",
            "score": "4 / 16 Marks (+1 SPaG)",
            "level": "Level 1 (Generalised Assertions)",
            "text": "I agree because Britain stopped hanging people, opened Borstals for young people, and uses community service and electronic tags instead of hard labour.",
            "verdict": "AO1/AO2 Level 1 (4 marks + 1 SPaG). One-sided summary missing Category A life sentences, YOI deterrence, and evaluation of \"completely\"."
          },
          "tier_10m": {
            "title": "10/16 Two-Sided Descriptive",
            "score": "10 / 16 Marks (+2–3 SPaG)",
            "level": "Level 3 Low (Balanced Description / Lacks Sustained Criteria)",
            "text": "<p>Rehabilitation grew hugely after 1900: Borstals in 1902 educated young offenders, open prisons started in 1933, hard labour ended in 1948, and non-custodial sentences like probation in 1907, community service in 1972, and electronic tagging helped offenders reform.</p><p>However, deterrence and retribution still exist: murderers and terrorists get life in Category A high-security prisons, Young Offender Institutions have tough rules, and many newspapers demand harsher prison sentences.</p>",
            "verdict": "AO1/AO2 Level 3 Low (10 marks + 2 SPaG). Balanced coverage of rehabilitation vs custody, needing sharper focus on why \"completely\" fails."
          },
          "tier_16m": {
            "title": "16/16 Grade 9 Exam ★",
            "score": "16 / 16 Marks (+4 SPaG)",
            "level": "Level 4 Top (Substantiated Evaluative Judgement)",
            "badge": "Edexcel Benchmark",
            "text": "<p>Since c1900, British penal policy has shifted further toward rehabilitation and restorative payback than in any earlier era—abolishing judicial hanging, corporal birching, and Victorian hard labour. Nevertheless, claiming rehabilitation has <em>completely</em> replaced retribution and deterrence is overstated: high-security imprisonment, mandatory life tariffs, and political pressure for tough sentencing ensure public protection and deterrence remain central pillars of modern justice.</p><p>In support of the statement, twentieth-century reforms dismantled Victorian retributive cruelty inside <strong>prisons and youth justice</strong>. Recognising that locking children with adult convicts bred reoffending, Britain opened its first educational <strong>Borstal</strong> in Kent in 1902, abolished child hanging in 1908 and 1933, and raised the age of criminal responsibility to ten in 1963. Guided by Commissioner Alexander Paterson, Britain pioneered <strong>open prisons</strong> at New Hall Camp in 1933 to prepare low-risk inmates for work, abolished prison hard labour and flogging in the 1948 Criminal Justice Act, and ended capital punishment completely across 1965–98. Therefore, modern penal reforms clearly elevated rehabilitation above physical retribution across both youth justice and adult imprisonment.</p><p>Equally, the rapid expansion of <strong>non-custodial alternatives to prison</strong> prioritised keeping minor offenders employed and rehabilitating behaviour in the community. Starting with Probation Officers in 1907 and Parole/suspended sentences in 1967, courts introduced unpaid <strong>Community Service Orders</strong> in 1972, drug/alcohol treatment orders, electronic ankle tagging, 1990s, and restorative justice meetings—driven both by rehabilitative ideals and practical pressure to ease prison overcrowding. Consequently, community penalties demonstrate a sustained effort to reform minor offenders outside prison walls rather than simply punishing them.</p><p>However, <strong>retribution, public protection, and deterrence</strong> were never abandoned. Britain’s prison population has risen past 85,000, with terrorist and murder offenders locked inside Category A high-security prisons under whole-life tariffs that explicitly punish and incapacitate. Even in youth justice, high reoffending rates saw Borstals replaced by tougher Detention Centres, meaning \"short, sharp shock\", and <strong>Young Offender Institutions in 1982</strong>, while tabloid criticism of \"holiday-camp\" open prisons and tougher 2005 hate-crime tariffs show retribution and deterrence remain politically powerful.</p><p>In conclusion, I partly agree: rehabilitation transformed twentieth-century sentencing by ending the gallows, reforming prisons, and creating community payback, yet it supplemented rather than <em>completely</em> replaced deterrence and retribution for serious and persistent crime.</p>",
            "verdict": "AO1/AO2 Level 4 Top (16 marks + 4 SPaG). Evaluates the adverb \"completely\" across open prisons, youth justice, non-custodial sentences, and Category A deterrence."
          }
        },
        "pdfUrl": "/pdfs/mocks/crime_punishment/mock_a_2026_predict.pdf",
        "mockUrl": "/gcse-crime-punishment-c1000-present/",
        "spag_marks": 4,
        "tariff": "16 Marks + 4 SPaG"
      }
    ],
    "lesson_4_4": [
      {
        "id": "cp_l4_4_extra_q3",
        "mockId": "cp_hub_practice",
        "qCode": "3",
        "mockTitle": "Edexcel-Style Option 10 Practice Station (Thematic Study)",
        "paperCode": "Option 10 (1HI0/10)",
        "type": "4-Mark Difference",
        "marks": 4,
        "targetMins": 5,
        "questionText": "Explain one way in which the use of the death penalty in mid-twentieth-century Britain (1957–65) was different from its use under the eighteenth-century Bloody Code.",
        "stimulus": [],
        "sourceExtract": "",
        "modelAnswer": "One stark difference was the dramatic restriction of capital punishment from hundreds of minor property offences down to just five narrow categories of murder. Under the eighteenth-century Bloody Code (peaking at 222 capital crimes by 1810), people could be publicly hanged for petty non-violent thefts such as pickpocketing, shoplifting, or cutting down cherry trees. In contrast, under the 1957 Homicide Act—passed after outcry over cases like Derek Bentley—Parliament restricted the death penalty strictly to five types of \"capital murder\", such as shooting a police officer or murder during theft.",
        "model_tiers": {
          "tier_1m": {
            "title": "1/4 General Assertion",
            "score": "1 / 4 Marks",
            "level": "Level 1 (Simple / Generalised Statement)",
            "text": "Under the Bloody Code you could be hanged for over 200 small thefts, whereas in 1957 you could only be hanged for a few types of murder.",
            "verdict": "AO2 Level 1 (1 mark) • AO1 Level 0 (0 marks). Valid general contrast needing exact figures (222 crimes vs 5 categories of capital murder)."
          },
          "tier_2m": {
            "title": "2/4 Undetailed / One-Sided",
            "score": "2 / 4 Marks",
            "level": "Level 1 Top / Level 2 Low (Limited Period Detail)",
            "text": "Under the 1957 Homicide Act hanging was restricted to just five categories of capital murder such as killing a police officer or murder with a gun.",
            "verdict": "AO2 Level 1 (1 mark) • AO1 Level 1 (1 mark). Accurate on 1957, needing matching concrete detail on the 18th-century Bloody Code."
          },
          "tier_4m": {
            "title": "4/4 Grade 9 Exam ★",
            "score": "4 / 4 Marks",
            "level": "Level 2 Top (Pearson Exam Standard)",
            "badge": "Edexcel Benchmark",
            "text": "One stark difference was the dramatic restriction of capital punishment from hundreds of minor property offences down to just five narrow categories of murder. Under the eighteenth-century Bloody Code (peaking at 222 capital crimes by 1810), people could be publicly hanged for petty non-violent thefts such as pickpocketing, shoplifting, or cutting down cherry trees. In contrast, under the 1957 Homicide Act—passed after outcry over cases like Derek Bentley—Parliament restricted the death penalty strictly to five types of \"capital murder\", such as shooting a police officer or murder during theft.",
            "verdict": "AO2 Level 2 (2 marks) • AO1 Level 2 (2 marks). Crisp statutory comparison across KT3 and KT4."
          }
        },
        "pdfUrl": "/pdfs/mocks/crime_punishment/mock_a_2026_predict.pdf",
        "mockUrl": "/gcse-crime-punishment-c1000-present/"
      },
      {
        "id": "cp_l4_4_extra_q4",
        "mockId": "cp_hub_practice",
        "qCode": "4",
        "mockTitle": "Edexcel-Style Option 10 Practice Station (Thematic Study)",
        "paperCode": "Option 10 (1HI0/10)",
        "type": "12-Mark Causation",
        "marks": 12,
        "targetMins": 18,
        "questionText": "Explain why the Derek Bentley case (1953) and other controversial 1950s executions weakened parliamentary support for the death penalty.",
        "stimulus": [
          "Derek Bentley and Christopher Craig (1952–53)",
          "Timothy Evans (1950) and Ruth Ellis (1955)"
        ],
        "sourceExtract": "",
        "modelAnswer": "<p>First, the January 1953 hanging of nineteen-year-old <strong>Derek Bentley</strong> exposed glaring moral unfairness in mandatory capital law and \"joint enterprise\". During a November 1952 Croydon rooftop burglary, Bentley—who suffered epilepsy and severe learning difficulties with a mental age of around ten—was already under police arrest when sixteen-year-old <strong>Christopher Craig</strong> fatally shot PC Sidney Miles after Bentley’s ambiguous shout, <em>\"Let him have it, Chris.\"</em> Because Craig was under eighteen he was spared the gallows, whereas Home Secretary David Maxwell Fyfe ignored a jury mercy plea and 200 MPs’ motion to hang Bentley at Wandsworth—convincing lawmakers the reprieve system was an unjust lottery. Therefore, Bentley’s hanging exposed fatal unfairness in capital sentencing and directly undermined MPs’ confidence in keeping the death penalty.</p><p>Second, the executions of <strong>Timothy Evans in 1950 and Ruth Ellis in 1955</strong> shattered faith in both judicial infallibility and mandatory hanging without mitigating emotion. When serial killer John Christie’s hidden victims were uncovered at 10 Rillington Place in 1953, MPs realised innocent neighbour Timothy Evans had almost certainly been wrongly hanged—an error no court could undo—while hanging twenty-eight-year-old mother Ruth Ellis in 1955 after years of violent domestic abuse by David Blakely provoked revulsion outside Holloway Prison. Consequently, the Evans miscarriage of justice and public outrage over Ellis’s case convinced growing numbers of politicians that mandatory hanging was morally indefensible.</p><p>Finally, these three cases energised <strong>parliamentary abolitionists and failed compromises</strong>. Press sympathy and Iris Bentley’s campaign pushed the government into the 1957 Homicide Act, whose unworkable anomalies—still hanging gun murderers while sparing poisoners—convinced cross-party MPs to back Sydney Silverman’s <strong>1965 Murder Abolition of Death Penalty Act</strong>. As a result, public campaigns triggered by these 1950s executions and failed statutory compromises directly propelled Parliament toward full abolition in 1965.</p>",
        "model_tiers": {
          "tier_3m": {
            "title": "3/12 Simple Story",
            "score": "3 / 12 Marks",
            "level": "Level 1 (Simple / Generalised Statements)",
            "text": "Parliament turned against hanging because Derek Bentley had learning difficulties and did not fire the gun yet got hanged in 1953, Timothy Evans was innocent, and Ruth Ellis had been abused by her boyfriend.",
            "verdict": "AO1/AO2 Level 1 (3 marks). Accurate basic facts told as a list without analytical links to parliamentary reform."
          },
          "tier_6m": {
            "title": "6/12 Descriptive / Two Prompts Only",
            "score": "6 / 12 Marks",
            "level": "Level 2 Ceiling (Descriptive / Lacks Causal Analysis)",
            "text": "<p>One reason was <strong>Derek Bentley and Christopher Craig in 1952–53</strong>. Bentley was 19 with a mental age of 10 and was already held by police when 16-year-old Craig shot PC Miles, yet Craig lived while Bentley was hanged despite 200 MPs signing a motion.</p><p>Another reason was <strong>Timothy Evans in 1950 and Ruth Ellis in 1955</strong>. Discovering John Christie’s bodies in 1953 proved Evans had been wrongly hanged, and hanging abused mother Ruth Ellis shocked the public.</p>",
            "verdict": "AO1/AO2 Level 2 Max (6 marks). Covers both stimulus prompts well, omitting a third analytical link (expose of the Home Secretary reprieve lottery, the unworkable 1957 Homicide Act compromise, and Sydney Silverman’s MP campaign)."
          },
          "tier_12m": {
            "title": "12/12 Grade 9 Exam ★",
            "score": "12 / 12 Marks",
            "level": "Level 4 Top (Pearson Exam Standard)",
            "badge": "Edexcel Benchmark",
            "text": "<p>First, the January 1953 hanging of nineteen-year-old <strong>Derek Bentley</strong> exposed glaring moral unfairness in mandatory capital law and \"joint enterprise\". During a November 1952 Croydon rooftop burglary, Bentley—who suffered epilepsy and severe learning difficulties with a mental age of around ten—was already under police arrest when sixteen-year-old <strong>Christopher Craig</strong> fatally shot PC Sidney Miles after Bentley’s ambiguous shout, <em>\"Let him have it, Chris.\"</em> Because Craig was under eighteen he was spared the gallows, whereas Home Secretary David Maxwell Fyfe ignored a jury mercy plea and 200 MPs’ motion to hang Bentley at Wandsworth—convincing lawmakers the reprieve system was an unjust lottery. Therefore, Bentley’s hanging exposed fatal unfairness in capital sentencing and directly undermined MPs’ confidence in keeping the death penalty.</p><p>Second, the executions of <strong>Timothy Evans in 1950 and Ruth Ellis in 1955</strong> shattered faith in both judicial infallibility and mandatory hanging without mitigating emotion. When serial killer John Christie’s hidden victims were uncovered at 10 Rillington Place in 1953, MPs realised innocent neighbour Timothy Evans had almost certainly been wrongly hanged—an error no court could undo—while hanging twenty-eight-year-old mother Ruth Ellis in 1955 after years of violent domestic abuse by David Blakely provoked revulsion outside Holloway Prison. Consequently, the Evans miscarriage of justice and public outrage over Ellis’s case convinced growing numbers of politicians that mandatory hanging was morally indefensible.</p><p>Finally, these three cases energised <strong>parliamentary abolitionists and failed compromises</strong>. Press sympathy and Iris Bentley’s campaign pushed the government into the 1957 Homicide Act, whose unworkable anomalies—still hanging gun murderers while sparing poisoners—convinced cross-party MPs to back Sydney Silverman’s <strong>1965 Murder Abolition of Death Penalty Act</strong>. As a result, public campaigns triggered by these 1950s executions and failed statutory compromises directly propelled Parliament toward full abolition in 1965.</p>",
            "verdict": "AO1/AO2 Level 4 Top (12 marks). Connects Bentley’s joint-enterprise injustice, Evans’s irreversible miscarriage, and the 1957->1965 parliamentary chain."
          }
        },
        "pdfUrl": "/pdfs/mocks/crime_punishment/mock_a_2026_predict.pdf",
        "mockUrl": "/gcse-crime-punishment-c1000-present/"
      }
    ],
    "lesson_5_1": [
      {
        "id": "cp_l5_1_extra_q1",
        "mockId": "cp_whitechapel_practice",
        "qCode": "1",
        "mockTitle": "Edexcel-Style Option 10 Practice Station (Section A: Whitechapel)",
        "paperCode": "Option 10 (1HI0/10)",
        "type": "4-Mark Two Features",
        "marks": 4,
        "targetMins": 5,
        "questionText": "1(a) Describe one feature of attempts to improve housing or relieve poverty in Whitechapel, c1870–c1900. [2 marks] 1(b) Describe one feature of attempts to improve housing or relieve poverty in Whitechapel, c1870–c1900. [2 marks]",
        "stimulus": [],
        "sourceExtract": "",
        "modelAnswer": "<p><strong>Feature 1 (The Peabody Estate, 1881):</strong> Following the 1875 Artisans’ Dwellings Act slum clearance near Royal Mint Street, American philanthropist George Peabody’s trust opened eleven sanitary brick blocks containing 286 flats in 1881—though weekly rents of 3s to 6s priced out the poorest casual labourers.</p><p><strong>Feature 2 (Whitechapel Workhouses &amp; Barnardo’s):</strong> Whitechapel’s workhouse and Baker’s Row casual wards offered basic beds and gruel under deliberately harsh deterrent rules—splitting families and requiring oakum-picking or stone-breaking—whereas Dr Thomas Barnardo opened boys’ and girls’ homes from 1870 to shelter destitute East End orphans humanely.</p>",
        "model_tiers": {
          "tier_1m": {
            "title": "1/4 General Assertion",
            "score": "1 / 4 Marks",
            "level": "Level 1 (Simple / Generalised Statement)",
            "text": "Feature 1: The Peabody Estate built nicer flats. Feature 2: Workhouses gave poor people a bed.",
            "verdict": "AO1 (2 marks: 1m + 1m). Identifies two valid features without supporting historical detail."
          },
          "tier_2m": {
            "title": "2/4 Undetailed / One-Sided",
            "score": "2 / 4 Marks",
            "level": "Level 1 Top / Level 2 Low (Limited Period Detail)",
            "text": "Feature 1: The Peabody Estate opened in 1881 with 286 clean brick flats charging 3s to 6s a week rent. Feature 2: Workhouses helped poor people.",
            "verdict": "AO1 (3 marks: 2m + 1m). Full supporting detail on Feature 1; Feature 2 lacks specific detail on casual labour or family separation."
          },
          "tier_4m": {
            "title": "4/4 Grade 9 Exam ★",
            "score": "4 / 4 Marks",
            "level": "Level 2 Top (Pearson Exam Standard)",
            "badge": "Edexcel Benchmark",
            "text": "<p><strong>Feature 1 (The Peabody Estate, 1881):</strong> Following the 1875 Artisans’ Dwellings Act slum clearance near Royal Mint Street, American philanthropist George Peabody’s trust opened eleven sanitary brick blocks containing 286 flats in 1881—though weekly rents of 3s to 6s priced out the poorest casual labourers.</p><p><strong>Feature 2 (Whitechapel Workhouses &amp; Barnardo’s):</strong> Whitechapel’s workhouse and Baker’s Row casual wards offered basic beds and gruel under deliberately harsh deterrent rules—splitting families and requiring oakum-picking or stone-breaking—whereas Dr Thomas Barnardo opened boys’ and girls’ homes from 1870 to shelter destitute East End orphans humanely.</p>",
            "verdict": "AO1 (4 marks: 2m + 2m). Two distinct features each developed with precise Whitechapel supporting detail."
          }
        },
        "pdfUrl": "/pdfs/mocks/crime_punishment/mock_a_2026_predict.pdf",
        "mockUrl": "/gcse-crime-punishment-c1000-present/",
        "tariff": "4 Marks (2 × 2 Marks)"
      },
      {
        "id": "cp_l5_1_extra_q2a",
        "mockId": "cp_whitechapel_practice",
        "qCode": "2(a)",
        "mockTitle": "Edexcel-Style Option 10 Practice Station (Section A: Whitechapel)",
        "paperCode": "Option 10 (1HI0/10)",
        "type": "8-Mark Source Utility",
        "marks": 8,
        "targetMins": 12,
        "questionText": "Study Sources A and B. How useful are Sources A and B for an enquiry into living conditions and their link to crime in Whitechapel, c1870–c1900? Explain your answer, using Sources A and B and your knowledge of the historical context.",
        "stimulus": [],
        "sourceExtract": "\n          <div class=\"proj-pair-grid\">\n            <div class=\"proj-pane proj-pane-source\">\n              <div class=\"proj-pane-header\">\n                <span class=\"proj-badge proj-badge-source\">Source A</span>\n                <span class=\"proj-prov\">From an annual sanitary report by Dr John Loane, Medical Officer of Health for the Whitechapel District Board of Works, 1884.</span>\n              </div>\n              <div class=\"proj-pane-body\">\n                \"In the narrow courts leading out of Flower and Dean Street and Thrawl Street, houses built two centuries ago for single weavers’ families are now partitioned into dark tenements without through-ventilation. In one house visited by my sanitary inspector, nine persons slept in a damp ground-floor room measuring ten feet by eleven, sharing a single overflowing yard privy with thirty-two neighbours. Landlords subdivide every landing for weekly rent while sewage seeps beneath rotted floorboards.\"\n              </div>\n            </div>\n            <div class=\"proj-pane proj-pane-source\">\n              <div class=\"proj-pane-header\">\n                <span class=\"proj-badge proj-badge-source\">Source B</span>\n                <span class=\"proj-prov\">From <em>In Darkest London</em> (1889) by social novelist and investigator Margaret Harkness, recording the words of an unemployed seamstress outside a Dorset Street common lodging house.</span>\n              </div>\n              <div class=\"proj-pane-body\">\n                \"If stitching matchboxes or trouser-hems all day leaves you a penny short of the deputy’s fourpence at midnight, the lodging-house door stays bolted in your face. Sooner than enter the Whitechapel casual ward to pick oakum like a convict, a woman must walk Commercial Street in the fog to beg, lift a handkerchief, or sell herself for doss-money.\"\n              </div>\n            </div>\n          </div>\n        ",
        "modelAnswer": "<p><strong>Source A</strong> is highly useful for documenting the physical squalor and extreme overcrowding inside Whitechapel’s worst rookeries. Dr John Loane details \"nine persons\" crammed into a \"ten feet by eleven\" room off Flower and Dean Street, sharing one overflowing privy with thirty-two neighbours amid seeping sewage. This aligns closely with historical context: Charles Booth’s 1889 poverty map shaded Flower and Dean Street black, meaning \"Lowest class. Vicious, semi-criminal\", where coal soot and subdivided rooms bred typhus and drove residents into noisy pubs. Regarding provenance, as Whitechapel’s official Medical Officer of Health reporting empirical sanitary inspections to the District Board of Works in 1884, Loane provides authoritative quantitative evidence of slum housing—though his medical remit focuses on sanitation rather than explaining how residents earned money or turned to crime.</p><p><strong>Source B</strong> is equally useful because it bridges that gap, revealing from a destitute woman’s perspective how precarious lodging costs directly triggered survival crime. The interviewee explains that falling \"a penny short of the deputy’s fourpence at midnight\" in Dorset Street forced women to choose between hated oakum-picking in the Whitechapel casual ward or turning to petty theft, meaning \"lift a handkerchief\", and street prostitution on Commercial Street. Contextually, over 200 common lodging houses sheltered roughly 8,500 nightly transients at 4d a bed, or 2d over a stretched rope, and H Division estimated ~1,200 destitute prostitutes worked Whitechapel by 1888. Evaluating provenance, although reformist writer Margaret Harkness selected poignant cases in 1889 to shock middle-class readers into social reform, her firsthand East End fieldwork authentically captures why fear of the punitive workhouse pushed impoverished women into street crime.</p>",
        "model_tiers": {
          "tier_2m": {
            "title": "2/8 Surface Paraphrase",
            "score": "2 / 8 Marks",
            "level": "Level 1 (Simple Judgements / Paraphrase)",
            "text": "Source A is useful because it says nine people slept in one damp room in Flower and Dean Street. Source B is useful because it shows women stole or became prostitutes to get fourpence for a bed.",
            "verdict": "AO3 Level 1 (2 marks). Copies details from both sources without deploying own contextual knowledge or evaluating Nature/Origin/Purpose."
          },
          "tier_5m": {
            "title": "5/8 Content + Context (Weak Provenance)",
            "score": "5 / 8 Marks",
            "level": "Level 2 Top (Content & Context / Generic Provenance)",
            "text": "<p>Source A is useful for showing rookery overcrowding in Flower and Dean Street, where nine people shared one small room and 32 shared one privy. From my own knowledge, rookeries were terrible slums marked black on Charles Booth’s poverty map, and Dr Loane was a doctor there so he knew the truth.</p><p>Source B is useful for showing links to crime because women needed 4d for a Dorset Street lodging house bed and hated oakum-picking in the Whitechapel workhouse, pushing ~1,200 women into prostitution.</p>",
            "verdict": "AO3 Level 2 (5 marks). Good content and contextual knowledge on both sources, but treats provenance generically (\"he was there so he knew\") rather than analysing purpose and enquiry focus."
          },
          "tier_8m": {
            "title": "8/8 Grade 9 Exam ★",
            "score": "8 / 8 Marks",
            "level": "Level 3 Top (Content + Context + Provenance on Both)",
            "badge": "Edexcel Benchmark",
            "text": "<p><strong>Source A</strong> is highly useful for documenting the physical squalor and extreme overcrowding inside Whitechapel’s worst rookeries. Dr John Loane details \"nine persons\" crammed into a \"ten feet by eleven\" room off Flower and Dean Street, sharing one overflowing privy with thirty-two neighbours amid seeping sewage. This aligns closely with historical context: Charles Booth’s 1889 poverty map shaded Flower and Dean Street black, meaning \"Lowest class. Vicious, semi-criminal\", where coal soot and subdivided rooms bred typhus and drove residents into noisy pubs. Regarding provenance, as Whitechapel’s official Medical Officer of Health reporting empirical sanitary inspections to the District Board of Works in 1884, Loane provides authoritative quantitative evidence of slum housing—though his medical remit focuses on sanitation rather than explaining how residents earned money or turned to crime.</p><p><strong>Source B</strong> is equally useful because it bridges that gap, revealing from a destitute woman’s perspective how precarious lodging costs directly triggered survival crime. The interviewee explains that falling \"a penny short of the deputy’s fourpence at midnight\" in Dorset Street forced women to choose between hated oakum-picking in the Whitechapel casual ward or turning to petty theft, meaning \"lift a handkerchief\", and street prostitution on Commercial Street. Contextually, over 200 common lodging houses sheltered roughly 8,500 nightly transients at 4d a bed, or 2d over a stretched rope, and H Division estimated ~1,200 destitute prostitutes worked Whitechapel by 1888. Evaluating provenance, although reformist writer Margaret Harkness selected poignant cases in 1889 to shock middle-class readers into social reform, her firsthand East End fieldwork authentically captures why fear of the punitive workhouse pushed impoverished women into street crime.</p>",
            "verdict": "AO3 Level 3 Top (8 marks). Integrates Content, precise Whitechapel Context, and detailed Provenance (NOP) tailored directly to the enquiry across both sources."
          }
        },
        "pdfUrl": "/pdfs/mocks/crime_punishment/mock_a_2026_predict.pdf",
        "mockUrl": "/gcse-crime-punishment-c1000-present/"
      },
      {
        "id": "cp_l5_1_extra_q2b",
        "mockId": "cp_whitechapel_practice",
        "qCode": "2(b)",
        "mockTitle": "Edexcel-Style Option 10 Practice Station (Section A: Whitechapel)",
        "paperCode": "Option 10 (1HI0/10)",
        "type": "4-Mark Follow-up Enquiry",
        "marks": 4,
        "targetMins": 5,
        "questionText": "Study Source A. How could you follow up Source A to find out more about household overcrowding and trades in Whitechapel’s rookeries? In your answer, you must give the question you would ask and the type of source you could use.",
        "stimulus": [],
        "sourceExtract": "\n          <div class=\"proj-single-card\">\n            <div class=\"proj-pane proj-pane-source\">\n              <div class=\"proj-pane-header\">\n                <span class=\"proj-badge proj-badge-source\">Source A</span>\n                <span class=\"proj-prov\">From an annual sanitary report by Dr John Loane, Medical Officer of Health for the Whitechapel District Board of Works, 1884.</span>\n              </div>\n              <div class=\"proj-pane-body\">\n                \"In the narrow courts leading out of Flower and Dean Street and Thrawl Street, houses built two centuries ago for single weavers’ families are now partitioned into dark tenements without through-ventilation. In one house visited by my sanitary inspector, nine persons slept in a damp ground-floor room measuring ten feet by eleven, sharing a single overflowing yard privy with thirty-two neighbours.\"\n              </div>\n            </div>\n          </div>\n        ",
        "modelAnswer": "<strong>Detail in Source A that I would follow up:</strong> \"nine persons slept in a damp ground-floor room measuring ten feet by eleven\" in the courts off Flower and Dean Street.<br><br><strong>Question I would ask:</strong> How typical was nine-person single-room overcrowding across Flower and Dean Street households in the 1880s, and what sweated or casual trades did those residents rely on?<br><br><strong>Type of source I could use:</strong> The 1881 or 1891 Decennial Census Enumerators’ Books for the Spitalfields / Whitechapel registration district (or Charles Booth’s 1888–89 poverty survey street notebooks).<br><br><strong>How this might help answer my question:</strong> Census returns list every numbered house on Flower and Dean Street alongside the exact headcount, ages, birthplaces, and stated occupations per household, confirming whether Loane’s 1884 case was representative.",
        "model_tiers": {
          "tier_1m": {
            "title": "1/4 General Assertion",
            "score": "1 / 4 Marks",
            "level": "Level 1 (Simple / Generalised Statement)",
            "text": "Detail: nine people in one room. Question: Was Whitechapel crowded? Source: A history book. Help: Books have lots of facts.",
            "verdict": "AO3 (1 mark). Valid detail selected, but question is too broad and \"a history book\" is not a contemporary archival source (0m for source/help)."
          },
          "tier_2m": {
            "title": "2/4 Undetailed / One-Sided",
            "score": "2 / 4 Marks",
            "level": "Level 1 Top / Level 2 Low (Limited Period Detail)",
            "text": "Detail: \"nine persons slept in a damp ground-floor room\". Question: How many people lived in each house on Flower and Dean Street? Source: Census records. Help: They count people.",
            "verdict": "AO3 (3 marks). Valid detail, linked question, and acceptable source type, needing sharper explanation of how 1881/1891 Whitechapel census returns list household numbers and trades."
          },
          "tier_4m": {
            "title": "4/4 Grade 9 Exam ★",
            "score": "4 / 4 Marks",
            "level": "Level 2 Top (Pearson Exam Standard)",
            "badge": "Edexcel Benchmark",
            "text": "<strong>Detail in Source A that I would follow up:</strong> \"nine persons slept in a damp ground-floor room measuring ten feet by eleven\" in the courts off Flower and Dean Street.<br><br><strong>Question I would ask:</strong> How typical was nine-person single-room overcrowding across Flower and Dean Street households in the 1880s, and what sweated or casual trades did those residents rely on?<br><br><strong>Type of source I could use:</strong> The 1881 or 1891 Decennial Census Enumerators’ Books for the Spitalfields / Whitechapel registration district (or Charles Booth’s 1888–89 poverty survey street notebooks).<br><br><strong>How this might help answer my question:</strong> Census returns list every numbered house on Flower and Dean Street alongside the exact headcount, ages, birthplaces, and stated occupations per household, confirming whether Loane’s 1884 case was representative.",
            "verdict": "AO3 (4 marks: 1+1+1+1). Exact quote, tightly linked enquiry question, specific named local/national record, and precise explanation."
          }
        },
        "pdfUrl": "/pdfs/mocks/crime_punishment/mock_a_2026_predict.pdf",
        "mockUrl": "/gcse-crime-punishment-c1000-present/"
      }
    ],
    "lesson_5_2": [
      {
        "id": "cp_l5_2_extra_q1",
        "mockId": "cp_whitechapel_practice",
        "qCode": "1",
        "mockTitle": "Edexcel-Style Option 10 Practice Station (Section A: Whitechapel)",
        "paperCode": "Option 10 (1HI0/10)",
        "type": "4-Mark Two Features",
        "marks": 4,
        "targetMins": 5,
        "questionText": "1(a) Describe one feature of Eastern European Jewish settlement in Whitechapel during the 1880s. [2 marks] 1(b) Describe one feature of Eastern European Jewish settlement in Whitechapel during the 1880s. [2 marks]",
        "stimulus": [],
        "sourceExtract": "",
        "modelAnswer": "<p><strong>Feature 1 (Refugees from Post-1881 Russian Pogroms):</strong> Following the 1881 assassination of Tsar Alexander II and violent antisemitic pogroms across the Russian Empire, over 30,000 Yiddish-speaking Russian and Polish Jewish refugees settled around Spitalfields, Wentworth Street, and Brick Lane—pushing parts of Whitechapel past 90% Jewish occupancy.</p><p><strong>Feature 2 (Sweated Workshops &amp; Community Self-Help):</strong> Because newcomers spoke little English and observed the Saturday Sabbath, many worked 14-hour shifts for Jewish ‘sweater’ masters in tailoring, bootmaking, and cap-making while relying on the Jewish Board of Guardians and Soup Kitchen rather than the parish workhouse.</p>",
        "model_tiers": {
          "tier_1m": {
            "title": "1/4 General Assertion",
            "score": "1 / 4 Marks",
            "level": "Level 1 (Simple / Generalised Statement)",
            "text": "Feature 1: Many Jews came from Russia in the 1880s. Feature 2: They worked in tailoring sweatshops in Whitechapel.",
            "verdict": "AO1 (2 marks: 1m + 1m). Two valid features identified without deeper supporting detail."
          },
          "tier_2m": {
            "title": "2/4 Undetailed / One-Sided",
            "score": "2 / 4 Marks",
            "level": "Level 1 Top / Level 2 Low (Limited Period Detail)",
            "text": "Feature 1: After Tsar Alexander II was assassinated in 1881, Russian pogroms drove over 30,000 Jewish refugees into Whitechapel and Spitalfields. Feature 2: Many worked hard.",
            "verdict": "AO1 (3 marks: 2m + 1m). Full 2/2 on Feature 1; Feature 2 needs concrete detail on sweated trades, Sabbath observance, or Board of Guardians."
          },
          "tier_4m": {
            "title": "4/4 Grade 9 Exam ★",
            "score": "4 / 4 Marks",
            "level": "Level 2 Top (Pearson Exam Standard)",
            "badge": "Edexcel Benchmark",
            "text": "<p><strong>Feature 1 (Refugees from Post-1881 Russian Pogroms):</strong> Following the 1881 assassination of Tsar Alexander II and violent antisemitic pogroms across the Russian Empire, over 30,000 Yiddish-speaking Russian and Polish Jewish refugees settled around Spitalfields, Wentworth Street, and Brick Lane—pushing parts of Whitechapel past 90% Jewish occupancy.</p><p><strong>Feature 2 (Sweated Workshops &amp; Community Self-Help):</strong> Because newcomers spoke little English and observed the Saturday Sabbath, many worked 14-hour shifts for Jewish ‘sweater’ masters in tailoring, bootmaking, and cap-making while relying on the Jewish Board of Guardians and Soup Kitchen rather than the parish workhouse.</p>",
            "verdict": "AO1 (4 marks: 2m + 2m). Two distinct, historically rich Whitechapel features."
          }
        },
        "pdfUrl": "/pdfs/mocks/crime_punishment/mock_a_2026_predict.pdf",
        "mockUrl": "/gcse-crime-punishment-c1000-present/",
        "tariff": "4 Marks (2 × 2 Marks)"
      },
      {
        "id": "cp_l5_2_extra_q2a",
        "mockId": "cp_whitechapel_practice",
        "qCode": "2(a)",
        "mockTitle": "Edexcel-Style Option 10 Practice Station (Section A: Whitechapel)",
        "paperCode": "Option 10 (1HI0/10)",
        "type": "8-Mark Source Utility",
        "marks": 8,
        "targetMins": 12,
        "questionText": "Study Sources A and B. How useful are Sources A and B for an enquiry into the causes of tension involving immigrant communities in Whitechapel during the 1880s? Explain your answer, using Sources A and B and your knowledge of the historical context.",
        "stimulus": [],
        "sourceExtract": "\n          <div class=\"proj-pair-grid\">\n            <div class=\"proj-pane proj-pane-source\">\n              <div class=\"proj-pane-header\">\n                <span class=\"proj-badge proj-badge-source\">Source A</span>\n                <span class=\"proj-prov\">From sworn evidence given to the House of Lords Select Committee on the Sweating System, May 1888, by Thomas Grady, a London-born East End boot-finisher.</span>\n              </div>\n              <div class=\"proj-pane-body\">\n                \"Ten years ago an English boot-riveter earned twenty-five shillings a week in a proper workshop. Now Polish and Russian ‘greeners’ land at the London Docks without a shilling or a word of English, and small masters crowd twelve of them into a Whitechapel cellar working sixteen hours a day for bread and weak tea. How can a family man pay four shillings rent when foreign sweatshops halve our piece-rates?\"\n              </div>\n            </div>\n            <div class=\"proj-pane proj-pane-source\">\n              <div class=\"proj-pane-header\">\n                <span class=\"proj-badge proj-badge-source\">Source B</span>\n                <span class=\"proj-prov\">From an editorial report in <em>The Jewish Chronicle</em>, a London newspaper serving Britain’s Jewish community, published on 14 September 1888.</span>\n              </div>\n              <div class=\"proj-pane-body\">\n                \"Following the Hanbury Street murder, reckless penny newspapers spread false rumours of a Jewish ‘Leather Apron’ assailant. On Saturday afternoon hostile crowds gathered along Wentworth Street and Grave Lane shouting threats and jostling innocent foreign workmen, until Inspector Abberline’s officers arrested John Pizer and released him entirely cleared—preventing what might have become a disgraceful East End riot.\"\n              </div>\n            </div>\n          </div>\n        ",
        "modelAnswer": "<p><strong>Source A</strong> is highly useful for revealing the economic grievances over jobs, wages, and housing that fuelled local resentment toward Eastern European immigrants in the 1880s. Boot-finisher Thomas Grady complains that newly arrived Russian and Polish \"greeners\" accepted sixteen-hour cellar shifts for minimal pay, undercutting English artisans’ piece-rates while competing for scarce 4s-a-week rooms. Historically, economic depression in the 1880s coincided with casual dock unemployment, where Irish and local labourers fought daily at dock gates, and subcontracted tailoring/bootmaking sweatshops across Spitalfields. Evaluating provenance, Grady was testifying to Parliament’s 1888 Lords Committee to win protection for domestic unionised tradesmen, so he unfairly blames vulnerable refugees rather than exploitative landlords and subcontracting employers—yet that very resentment makes Source A invaluable evidence of working-class economic hostility.</p><p><strong>Source B</strong> is equally useful because it shows how underlying prejudice and sensational journalism turned economic friction into acute antisemitic street violence in autumn 1888. <em>The Jewish Chronicle</em> describes angry mobs menacing Jewish residents along Wentworth Street after penny papers blamed a mythical Jewish \"Leather Apron\", bootmaker John Pizer, swiftly cleared by Inspector Abberline, for Annie Chapman’s murder. Contextually, language barriers, Sunday-work disputes, suspicion of Berner Street socialist/anarchist clubs, such as *Arbeter Fraint*, and press xenophobia meant ‘foreigners’ were routinely scapegoated—forcing H Division and Sir Charles Warren, later at Goulston Street, to guard against anti-Jewish riots. Regarding provenance, as Britain’s leading Anglo-Jewish newspaper writing in September 1888 to defend East End refugees and praise calm police protection, Source B reliably documents both antisemitic intimidation and H Division’s public-order role.</p>",
        "model_tiers": {
          "tier_2m": {
            "title": "2/8 Surface Paraphrase",
            "score": "2 / 8 Marks",
            "level": "Level 1 (Simple Paraphrase)",
            "text": "Source A is useful because it shows English bootmakers were angry that Russian immigrants worked 16 hours for low pay. Source B is useful because crowds shouted at Jewish workers after \"Leather Apron\" rumours.",
            "verdict": "AO3 Level 1 (2 marks). Summarises surface content without contextual depth or provenance evaluation."
          },
          "tier_5m": {
            "title": "5/8 Content + Context",
            "score": "5 / 8 Marks",
            "level": "Level 2 Top (Content & Context / Limited Provenance)",
            "text": "<p>Source A shows economic tension over sweatshops cutting bootmakers’ pay. From my own knowledge, over 30,000 Jews fled Russian pogroms after 1881 and worked in tailoring and boot sweatshops while housing was scarce.</p><p>Source B shows antisemitic attacks after Annie Chapman’s murder in September 1888 when papers blamed \"Leather Apron\", increasing attacks on Jews that H Division had to police.</p>",
            "verdict": "AO3 Level 2 (5 marks). Accurate content and contextual links, needing explicit NOP evaluation of the 1888 Lords Committee witness bias and The Jewish Chronicle’s editorial perspective."
          },
          "tier_8m": {
            "title": "8/8 Grade 9 Exam ★",
            "score": "8 / 8 Marks",
            "level": "Level 3 Top (Content + Context + Provenance on Both)",
            "badge": "Edexcel Benchmark",
            "text": "<p><strong>Source A</strong> is highly useful for revealing the economic grievances over jobs, wages, and housing that fuelled local resentment toward Eastern European immigrants in the 1880s. Boot-finisher Thomas Grady complains that newly arrived Russian and Polish \"greeners\" accepted sixteen-hour cellar shifts for minimal pay, undercutting English artisans’ piece-rates while competing for scarce 4s-a-week rooms. Historically, economic depression in the 1880s coincided with casual dock unemployment, where Irish and local labourers fought daily at dock gates, and subcontracted tailoring/bootmaking sweatshops across Spitalfields. Evaluating provenance, Grady was testifying to Parliament’s 1888 Lords Committee to win protection for domestic unionised tradesmen, so he unfairly blames vulnerable refugees rather than exploitative landlords and subcontracting employers—yet that very resentment makes Source A invaluable evidence of working-class economic hostility.</p><p><strong>Source B</strong> is equally useful because it shows how underlying prejudice and sensational journalism turned economic friction into acute antisemitic street violence in autumn 1888. <em>The Jewish Chronicle</em> describes angry mobs menacing Jewish residents along Wentworth Street after penny papers blamed a mythical Jewish \"Leather Apron\", bootmaker John Pizer, swiftly cleared by Inspector Abberline, for Annie Chapman’s murder. Contextually, language barriers, Sunday-work disputes, suspicion of Berner Street socialist/anarchist clubs, such as *Arbeter Fraint*, and press xenophobia meant ‘foreigners’ were routinely scapegoated—forcing H Division and Sir Charles Warren, later at Goulston Street, to guard against anti-Jewish riots. Regarding provenance, as Britain’s leading Anglo-Jewish newspaper writing in September 1888 to defend East End refugees and praise calm police protection, Source B reliably documents both antisemitic intimidation and H Division’s public-order role.</p>",
            "verdict": "AO3 Level 3 Top (8 marks). Balances economic sweatshop grievances (Source A) against press-stoked antisemitic flashpoints (Source B) with rigorous NOP."
          }
        },
        "pdfUrl": "/pdfs/mocks/crime_punishment/mock_a_2026_predict.pdf",
        "mockUrl": "/gcse-crime-punishment-c1000-present/"
      },
      {
        "id": "cp_l5_2_extra_q2b",
        "mockId": "cp_whitechapel_practice",
        "qCode": "2(b)",
        "mockTitle": "Edexcel-Style Option 10 Practice Station (Section A: Whitechapel)",
        "paperCode": "Option 10 (1HI0/10)",
        "type": "4-Mark Follow-up Enquiry",
        "marks": 4,
        "targetMins": 5,
        "questionText": "Study Source B. How could you follow up Source B to find out more about how H Division policed attacks on Jewish residents in Whitechapel? In your answer, you must give the question you would ask and the type of source you could use.",
        "stimulus": [],
        "sourceExtract": "\n          <div class=\"proj-single-card\">\n            <div class=\"proj-pane proj-pane-source\">\n              <div class=\"proj-pane-header\">\n                <span class=\"proj-badge proj-badge-source\">Source B</span>\n                <span class=\"proj-prov\">From an editorial report in <em>The Jewish Chronicle</em>, published on 14 September 1888.</span>\n              </div>\n              <div class=\"proj-pane-body\">\n                \"On Saturday afternoon hostile crowds gathered along Wentworth Street and Grave Lane shouting threats and jostling innocent foreign workmen, until Inspector Abberline’s officers arrested John Pizer and released him entirely cleared—preventing what might have become a disgraceful East End riot.\"\n              </div>\n            </div>\n          </div>\n        ",
        "modelAnswer": "<strong>Detail in Source B that I would follow up:</strong> \"hostile crowds gathered along Wentworth Street and Grave Lane shouting threats and jostling innocent foreign workmen\".<br><br><strong>Question I would ask:</strong> How many street assaults or public-order offences against Jewish residents were recorded and prosecuted by H Division in September–October 1888, and were extra beat constables deployed to Wentworth Street?<br><br><strong>Type of source I could use:</strong> Local Metropolitan Police H Division (Leman Street Station) Occurrence Books and Charge Registers, cross-checked against Thames Police Court summary conviction records for autumn 1888.<br><br><strong>How this might help answer my question:</strong> Leman Street occurrence logs and charge sheets record extra patrol deployments, reported assaults, and whether language barriers or reluctance to testify prevented convictions.",
        "model_tiers": {
          "tier_1m": {
            "title": "1/4 General Assertion",
            "score": "1 / 4 Marks",
            "level": "Level 1 (Simple / Generalised Statement)",
            "text": "Detail: hostile crowds in Wentworth Street. Question: Were lots of people attacked? Source: Newspapers. Help: Newspapers report crimes.",
            "verdict": "AO3 (1–2 marks). \"Newspapers\" is too vague without specifying local police/court records that track actual H Division arrests."
          },
          "tier_2m": {
            "title": "2/4 Undetailed / One-Sided",
            "score": "2 / 4 Marks",
            "level": "Level 1 Top / Level 2 Low (Limited Period Detail)",
            "text": "Detail: \"hostile crowds gathered along Wentworth Street\". Question: How many people were arrested by H Division for attacking Jewish residents in September 1888? Source: H Division police records.",
            "verdict": "AO3 (3 marks). Strong detail, question, and local police source; needs fuller explanation of how Leman Street charge/occurrence books answer the question."
          },
          "tier_4m": {
            "title": "4/4 Grade 9 Exam ★",
            "score": "4 / 4 Marks",
            "level": "Level 2 Top (Pearson Exam Standard)",
            "badge": "Edexcel Benchmark",
            "text": "<strong>Detail in Source B that I would follow up:</strong> \"hostile crowds gathered along Wentworth Street and Grave Lane shouting threats and jostling innocent foreign workmen\".<br><br><strong>Question I would ask:</strong> How many street assaults or public-order offences against Jewish residents were recorded and prosecuted by H Division in September–October 1888, and were extra beat constables deployed to Wentworth Street?<br><br><strong>Type of source I could use:</strong> Local Metropolitan Police H Division (Leman Street Station) Occurrence Books and Charge Registers, cross-checked against Thames Police Court summary conviction records for autumn 1888.<br><br><strong>How this might help answer my question:</strong> Leman Street occurrence logs and charge sheets record extra patrol deployments, reported assaults, and whether language barriers or reluctance to testify prevented convictions.",
            "verdict": "AO3 (4 marks: 1+1+1+1). Seamless archival chain naming H Division Leman Street occurrence/charge books and Thames Magistrates’ Court."
          }
        },
        "pdfUrl": "/pdfs/mocks/crime_punishment/mock_a_2026_predict.pdf",
        "mockUrl": "/gcse-crime-punishment-c1000-present/"
      }
    ],
    "lesson_5_3": [
      {
        "id": "cp_l5_3_extra_q1",
        "mockId": "cp_whitechapel_practice",
        "qCode": "1",
        "mockTitle": "Edexcel-Style Option 10 Practice Station (Section A: Whitechapel)",
        "paperCode": "Option 10 (1HI0/10)",
        "type": "4-Mark Two Features",
        "marks": 4,
        "targetMins": 5,
        "questionText": "1(a) Describe one feature of the problems caused for H Division by gangs, protection rackets, and alcohol in Whitechapel, c1870–c1900. [2 marks] 1(b) Describe one feature of the problems caused for H Division by gangs, protection rackets, and alcohol in Whitechapel, c1870–c1900. [2 marks]",
        "stimulus": [],
        "sourceExtract": "",
        "modelAnswer": "<p><strong>Feature 1 (Protection Rackets &amp; Witness Intimidation):</strong> Organised gangs such as the Bessarabian Tigers and Odessians demanded weekly \"protection money\" from Whitechapel shopkeepers and market traders, smashing premises and beating anyone who refused—leaving victims too terrified to report extortion or testify for H Division.</p><p><strong>Feature 2 (Pubs, Gin Palaces &amp; Drunken Disorder):</strong> Hundreds of Whitechapel pubs and gin houses sold cheap, strong spirits to casual workers seeking escape from squalid rooms, fuelling nightly street brawls, domestic assaults, and attacks on lone beat constables.</p>",
        "model_tiers": {
          "tier_1m": {
            "title": "1/4 General Assertion",
            "score": "1 / 4 Marks",
            "level": "Level 1 (Simple / Generalised Statement)",
            "text": "Feature 1: Gangs demanded protection money from shops. Feature 2: People got drunk in pubs and started fights.",
            "verdict": "AO1 (2 marks: 1m + 1m). Valid outlines needing named Whitechapel gangs (Bessarabian Tigers) and policing consequences."
          },
          "tier_2m": {
            "title": "2/4 Undetailed / One-Sided",
            "score": "2 / 4 Marks",
            "level": "Level 1 Top / Level 2 Low (Limited Period Detail)",
            "text": "Feature 1: Gangs like the Bessarabian Tigers ran protection rackets, smashing shops and scaring witnesses into silence so H Division could not prosecute them. Feature 2: Lots of alcohol was sold.",
            "verdict": "AO1 (3 marks: 2m + 1m). Full marks on Feature 1; Feature 2 needs development on gin palaces and assaults on beat constables."
          },
          "tier_4m": {
            "title": "4/4 Grade 9 Exam ★",
            "score": "4 / 4 Marks",
            "level": "Level 2 Top (Pearson Exam Standard)",
            "badge": "Edexcel Benchmark",
            "text": "<p><strong>Feature 1 (Protection Rackets &amp; Witness Intimidation):</strong> Organised gangs such as the Bessarabian Tigers and Odessians demanded weekly \"protection money\" from Whitechapel shopkeepers and market traders, smashing premises and beating anyone who refused—leaving victims too terrified to report extortion or testify for H Division.</p><p><strong>Feature 2 (Pubs, Gin Palaces &amp; Drunken Disorder):</strong> Hundreds of Whitechapel pubs and gin houses sold cheap, strong spirits to casual workers seeking escape from squalid rooms, fuelling nightly street brawls, domestic assaults, and attacks on lone beat constables.</p>",
            "verdict": "AO1 (4 marks: 2m + 2m). Two distinct crime/policing features grounded in Whitechapel specifics."
          }
        },
        "pdfUrl": "/pdfs/mocks/crime_punishment/mock_a_2026_predict.pdf",
        "mockUrl": "/gcse-crime-punishment-c1000-present/",
        "tariff": "4 Marks (2 × 2 Marks)"
      },
      {
        "id": "cp_l5_3_extra_q2a",
        "mockId": "cp_whitechapel_practice",
        "qCode": "2(a)",
        "mockTitle": "Edexcel-Style Option 10 Practice Station (Section A: Whitechapel)",
        "paperCode": "Option 10 (1HI0/10)",
        "type": "8-Mark Source Utility",
        "marks": 8,
        "targetMins": 12,
        "questionText": "Study Sources A and B. How useful are Sources A and B for an enquiry into why policing Whitechapel was so difficult for the Metropolitan Police in 1887–88? Explain your answer, using Sources A and B and your knowledge of the historical context.",
        "stimulus": [],
        "sourceExtract": "\n          <div class=\"proj-pair-grid\">\n            <div class=\"proj-pane proj-pane-source\">\n              <div class=\"proj-pane-header\">\n                <span class=\"proj-badge proj-badge-source\">Source A</span>\n                <span class=\"proj-prov\">From an editorial in <em>Reynold’s Newspaper</em>, a radical working-class Sunday newspaper published in London, 20 November 1887 (one week after the \"Bloody Sunday\" demonstration).</span>\n              </div>\n              <div class=\"proj-pane-body\">\n                \"Sir Charles Warren has turned the Metropolitan Police from civil guardians into a sabre-rattling garrison at the beck and call of the Home Secretary. Last Sunday in Trafalgar Square, mounted constables baton-charged starving East End workmen marching peacefully for bread. Can any Whitechapel docker trust a blue uniform when its general treats the poor as a foreign enemy?\"\n              </div>\n            </div>\n            <div class=\"proj-pane proj-pane-source\">\n              <div class=\"proj-pane-header\">\n                <span class=\"proj-badge proj-badge-source\">Source B</span>\n                <span class=\"proj-prov\">From the memoirs of Detective Sergeant Benjamin Leeson, recalling his early service as a uniformed H Division beat constable stationed at Leman Street in the late 1880s.</span>\n              </div>\n              <div class=\"proj-pane-body\">\n                \"Down Flower and Dean Street or Brady Street a lone constable rarely ventured after dark if he valued his skull; we walked those courts in pairs. Our regulation boots rang on the cobbles a hundred yards off and our bullseye oil lamps gave every pickpocket and gang lookout fair warning, while iron flowerpots were dropped from unlit upper windows before we could blow a whistle.\"\n              </div>\n            </div>\n          </div>\n        ",
        "modelAnswer": "<p><strong>Source A</strong> is highly useful for explaining the deep political and class mistrust that poisoned relations between Whitechapel’s working-class residents and the Metropolitan Police by 1887–88. <em>Reynold’s Newspaper</em> condemns ex-army general Commissioner Sir Charles Warren, appointed in 1886 under direct Home Office control, for ordering baton charges against unemployed East End marchers during Trafalgar Square’s \"Bloody Sunday\" riot on 13 November 1887, where hundreds were injured and Alfred Linnell died. Historically, this militarised suppression convinced many Whitechapel dockers and Social Democratic Federation supporters that police existed solely to protect wealthy West End property, starving H Division of witness cooperation. Regarding provenance, although <em>Reynold’s Newspaper</em> used emotive anti-government rhetoric, meaning \"sabre-rattling garrison\", to rally radical working-class readers, that anger is authentic evidence of why East End public attitudes were so hostile.</p><p><strong>Source B</strong> complements Source A by revealing the physical street hazards and flawed beat equipment facing H Division constables on the ground from Leman Street Station. Benjamin Leeson recalls that dark rookeries like Flower and Dean Street were so violent officers had to patrol in pairs against ambushes from upper windows, while noisy regulation boots and bullseye oil lanterns alerted criminal lookouts well before a constable arrived. Contextually, H Division had roughly 575 officers for ~176,000 inhabitants, with high rural turnover and dismissals for drunkenness on duty, relying on fixed timed beats and whistles, introduced in 1884, rather than plain-clothes stealth. Evaluating provenance, although Leeson wrote later memoirs that dramatised East End danger, his firsthand operational experience as an H Division beat officer reliably pinpoints why uniformed preventative patrols struggled inside Whitechapel’s alleys.</p>",
        "model_tiers": {
          "tier_2m": {
            "title": "2/8 Surface Paraphrase",
            "score": "2 / 8 Marks",
            "level": "Level 1 (Simple Paraphrase)",
            "text": "Source A shows workers hated Sir Charles Warren after police hit unemployed marchers in Trafalgar Square. Source B shows constables made noise with boots and lamps and had flowerpots dropped on them.",
            "verdict": "AO3 Level 1 (2 marks). Extracts valid surface points without own contextual knowledge or provenance analysis."
          },
          "tier_5m": {
            "title": "5/8 Content + Context",
            "score": "5 / 8 Marks",
            "level": "Level 2 Top (Content & Context / Basic Provenance)",
            "text": "<p>Source A is useful because it shows how Sir Charles Warren’s crackdown on Bloody Sunday on 13 Nov 1887 made working-class East Enders distrust the Met, which reported to the Home Secretary rather than a local council.</p><p>Source B is useful because PC Leeson shows Flower and Dean Street rookeries were dangerous and timed beats with lanterns and heavy boots warned gangs before whistles could summon help.</p>",
            "verdict": "AO3 Level 2 (5 marks). Strong contextual integration, needing fuller evaluation of radical press purpose (Source A) vs retrospective officer memoir perspective (Source B)."
          },
          "tier_8m": {
            "title": "8/8 Grade 9 Exam ★",
            "score": "8 / 8 Marks",
            "level": "Level 3 Top (Content + Context + Provenance on Both)",
            "badge": "Edexcel Benchmark",
            "text": "<p><strong>Source A</strong> is highly useful for explaining the deep political and class mistrust that poisoned relations between Whitechapel’s working-class residents and the Metropolitan Police by 1887–88. <em>Reynold’s Newspaper</em> condemns ex-army general Commissioner Sir Charles Warren, appointed in 1886 under direct Home Office control, for ordering baton charges against unemployed East End marchers during Trafalgar Square’s \"Bloody Sunday\" riot on 13 November 1887, where hundreds were injured and Alfred Linnell died. Historically, this militarised suppression convinced many Whitechapel dockers and Social Democratic Federation supporters that police existed solely to protect wealthy West End property, starving H Division of witness cooperation. Regarding provenance, although <em>Reynold’s Newspaper</em> used emotive anti-government rhetoric, meaning \"sabre-rattling garrison\", to rally radical working-class readers, that anger is authentic evidence of why East End public attitudes were so hostile.</p><p><strong>Source B</strong> complements Source A by revealing the physical street hazards and flawed beat equipment facing H Division constables on the ground from Leman Street Station. Benjamin Leeson recalls that dark rookeries like Flower and Dean Street were so violent officers had to patrol in pairs against ambushes from upper windows, while noisy regulation boots and bullseye oil lanterns alerted criminal lookouts well before a constable arrived. Contextually, H Division had roughly 575 officers for ~176,000 inhabitants, with high rural turnover and dismissals for drunkenness on duty, relying on fixed timed beats and whistles, introduced in 1884, rather than plain-clothes stealth. Evaluating provenance, although Leeson wrote later memoirs that dramatised East End danger, his firsthand operational experience as an H Division beat officer reliably pinpoints why uniformed preventative patrols struggled inside Whitechapel’s alleys.</p>",
            "verdict": "AO3 Level 3 Top (8 marks). Pairs national/political mistrust (Bloody Sunday) with local H Division street obstacles and rigorous NOP."
          }
        },
        "pdfUrl": "/pdfs/mocks/crime_punishment/mock_a_2026_predict.pdf",
        "mockUrl": "/gcse-crime-punishment-c1000-present/"
      },
      {
        "id": "cp_l5_3_extra_q2b",
        "mockId": "cp_whitechapel_practice",
        "qCode": "2(b)",
        "mockTitle": "Edexcel-Style Option 10 Practice Station (Section A: Whitechapel)",
        "paperCode": "Option 10 (1HI0/10)",
        "type": "4-Mark Follow-up Enquiry",
        "marks": 4,
        "targetMins": 5,
        "questionText": "Study Source B. How could you follow up Source B to find out more about assaults on beat constables and recruitment turnover in H Division? In your answer, you must give the question you would ask and the type of source you could use.",
        "stimulus": [],
        "sourceExtract": "\n          <div class=\"proj-single-card\">\n            <div class=\"proj-pane proj-pane-source\">\n              <div class=\"proj-pane-header\">\n                <span class=\"proj-badge proj-badge-source\">Source B</span>\n                <span class=\"proj-prov\">From the memoirs of Detective Sergeant Benjamin Leeson, recalling service as an H Division beat constable in the late 1880s.</span>\n              </div>\n              <div class=\"proj-pane-body\">\n                \"Down Flower and Dean Street or Brady Street a lone constable rarely ventured after dark if he valued his skull; we walked those courts in pairs... iron flowerpots were dropped from unlit upper windows before we could blow a whistle.\"\n              </div>\n            </div>\n          </div>\n        ",
        "modelAnswer": "<strong>Detail in Source B that I would follow up:</strong> \"Down Flower and Dean Street or Brady Street a lone constable rarely ventured after dark... iron flowerpots were dropped from unlit upper windows\".<br><br><strong>Question I would ask:</strong> How frequently were H Division beat constables injured on duty in Whitechapel’s rookeries during the 1880s, and did violent assaults increase resignations among new recruits?<br><br><strong>Type of source I could use:</strong> Metropolitan Police H Division Personnel, Sick/Injury, and Resignation Registers for Leman Street Station (held at The National Archives, MEPO 4 / MEPO 21).<br><br><strong>How this might help answer my question:</strong> H Division personnel and injury ledgers log every officer placed on the sick list from street assaults alongside length of service and reasons for leaving, testing whether Leeson’s memoir exaggerated beat danger.",
        "model_tiers": {
          "tier_1m": {
            "title": "1/4 General Assertion",
            "score": "1 / 4 Marks",
            "level": "Level 1 (Simple / Generalised Statement)",
            "text": "Detail: flowerpots dropped on constables. Question: Was being a policeman scary? Source: Police diaries. Help: They tell us how constables felt.",
            "verdict": "AO3 (1–2 marks). Vague emotional question and non-specific source type."
          },
          "tier_2m": {
            "title": "2/4 Undetailed / One-Sided",
            "score": "2 / 4 Marks",
            "level": "Level 1 Top / Level 2 Low (Limited Period Detail)",
            "text": "Detail: \"a lone constable rarely ventured after dark\". Question: How many H Division constables were injured by street attacks in the 1880s? Source: H Division police records.",
            "verdict": "AO3 (3 marks). Good detail and question; naming exact H Division injury/personnel registers and explaining how they test Leeson’s claim secures full 4/4."
          },
          "tier_4m": {
            "title": "4/4 Grade 9 Exam ★",
            "score": "4 / 4 Marks",
            "level": "Level 2 Top (Pearson Exam Standard)",
            "badge": "Edexcel Benchmark",
            "text": "<strong>Detail in Source B that I would follow up:</strong> \"Down Flower and Dean Street or Brady Street a lone constable rarely ventured after dark... iron flowerpots were dropped from unlit upper windows\".<br><br><strong>Question I would ask:</strong> How frequently were H Division beat constables injured on duty in Whitechapel’s rookeries during the 1880s, and did violent assaults increase resignations among new recruits?<br><br><strong>Type of source I could use:</strong> Metropolitan Police H Division Personnel, Sick/Injury, and Resignation Registers for Leman Street Station (held at The National Archives, MEPO 4 / MEPO 21).<br><br><strong>How this might help answer my question:</strong> H Division personnel and injury ledgers log every officer placed on the sick list from street assaults alongside length of service and reasons for leaving, testing whether Leeson’s memoir exaggerated beat danger.",
            "verdict": "AO3 (4 marks: 1+1+1+1). Precise archival follow-up naming MEPO H Division injury and personnel registers."
          }
        },
        "pdfUrl": "/pdfs/mocks/crime_punishment/mock_a_2026_predict.pdf",
        "mockUrl": "/gcse-crime-punishment-c1000-present/"
      }
    ],
    "lesson_5_4": [
      {
        "id": "cp_l5_4_extra_q1",
        "mockId": "cp_whitechapel_practice",
        "qCode": "1",
        "mockTitle": "Edexcel-Style Option 10 Practice Station (Section A: Whitechapel)",
        "paperCode": "Option 10 (1HI0/10)",
        "type": "4-Mark Two Features",
        "marks": 4,
        "targetMins": 5,
        "questionText": "1(a) Describe one feature of the Whitechapel Vigilance Committee (1888). [2 marks] 1(b) Describe one feature of the Whitechapel Vigilance Committee (1888). [2 marks]",
        "stimulus": [],
        "sourceExtract": "",
        "modelAnswer": "<p><strong>Feature 1 (Businessmen’s Reward Campaign):</strong> Founded on 10 September 1888 at the Crown pub on Mile End Road by sixteen local tradesmen chaired by builder George Lusk, the Committee petitioned Home Secretary Henry Matthews—who refused an official government reward—and raised its own private reward fund for leads on the killer.</p><p><strong>Feature 2 (Private Patrols &amp; Investigative Disruption):</strong> Unemployed men hired by the Committee patrolled Whitechapel nightly in galoshes with sticks, whistles, and blazing torches alongside two private detectives, often scaring suspects away, flooding H Division with false tips, and receiving the notorious \"From Hell\" box.</p>",
        "model_tiers": {
          "tier_1m": {
            "title": "1/4 General Assertion",
            "score": "1 / 4 Marks",
            "level": "Level 1 (Simple / Generalised Statement)",
            "text": "Feature 1: Local businessmen set it up to offer a reward. Feature 2: Men patrolled the streets at night with whistles and torches.",
            "verdict": "AO1 (2 marks: 1m + 1m). Two valid features identified at surface level."
          },
          "tier_2m": {
            "title": "2/4 Undetailed / One-Sided",
            "score": "2 / 4 Marks",
            "level": "Level 1 Top / Level 2 Low (Limited Period Detail)",
            "text": "Feature 1: Set up on 10 September 1888 by Whitechapel businessmen led by George Lusk, they raised a private reward after the Home Secretary refused to offer one. Feature 2: They patrolled streets.",
            "verdict": "AO1 (3 marks: 2m + 1m). Full 2/2 on Feature 1; Feature 2 needs concrete detail on noisy patrols/private detectives hindering police."
          },
          "tier_4m": {
            "title": "4/4 Grade 9 Exam ★",
            "score": "4 / 4 Marks",
            "level": "Level 2 Top (Pearson Exam Standard)",
            "badge": "Edexcel Benchmark",
            "text": "<p><strong>Feature 1 (Businessmen’s Reward Campaign):</strong> Founded on 10 September 1888 at the Crown pub on Mile End Road by sixteen local tradesmen chaired by builder George Lusk, the Committee petitioned Home Secretary Henry Matthews—who refused an official government reward—and raised its own private reward fund for leads on the killer.</p><p><strong>Feature 2 (Private Patrols &amp; Investigative Disruption):</strong> Unemployed men hired by the Committee patrolled Whitechapel nightly in galoshes with sticks, whistles, and blazing torches alongside two private detectives, often scaring suspects away, flooding H Division with false tips, and receiving the notorious \"From Hell\" box.</p>",
            "verdict": "AO1 (4 marks: 2m + 2m). Complete, accurate coverage of George Lusk’s Whitechapel Vigilance Committee."
          }
        },
        "pdfUrl": "/pdfs/mocks/crime_punishment/mock_a_2026_predict.pdf",
        "mockUrl": "/gcse-crime-punishment-c1000-present/",
        "tariff": "4 Marks (2 × 2 Marks)"
      },
      {
        "id": "cp_l5_4_extra_q2a",
        "mockId": "cp_whitechapel_practice",
        "qCode": "2(a)",
        "mockTitle": "Edexcel-Style Option 10 Practice Station (Section A: Whitechapel)",
        "paperCode": "Option 10 (1HI0/10)",
        "type": "8-Mark Source Utility",
        "marks": 8,
        "targetMins": 12,
        "questionText": "Study Sources A and B. How useful are Sources A and B for an enquiry into why police investigations failed to catch Jack the Ripper in autumn 1888? Explain your answer, using Sources A and B and your knowledge of the historical context.",
        "stimulus": [],
        "sourceExtract": "\n          <div class=\"proj-pair-grid\">\n            <div class=\"proj-pane proj-pane-source\">\n              <div class=\"proj-pane-header\">\n                <span class=\"proj-badge proj-badge-source\">Source A</span>\n                <span class=\"proj-prov\">From a confidential report by Metropolitan Police Commissioner Sir Charles Warren to the Home Office, 6 November 1888, explaining his actions at Goulston Street at 5:30 a.m. on 30 September 1888.</span>\n              </div>\n              <div class=\"proj-pane-body\">\n                \"Above the bloodstained fragment of Catherine Eddowes’s apron in the doorway of 108–119 Goulston Street was written in chalk: ‘The Juwes are the men that will not be blamed for nothing.’ An officer of the City of London Police urged waiting until daylight for a photographer. Seeing daybreak approaching over Wentworth Street market and fearing an immediate massacre of innocent Jewish inhabitants if a crowd read those words, I ordered the writing sponged away at once after copying the text.\"\n              </div>\n            </div>\n            <div class=\"proj-pane proj-pane-source\">\n              <div class=\"proj-pane-header\">\n                <span class=\"proj-badge proj-badge-source\">Source B</span>\n                <span class=\"proj-prov\">From Whitechapel Coroner Wynne Edwin Baxter’s official inquest proceedings into the murder of Annie Chapman, September 1888, recording Police Surgeon Dr George Bagster Phillips’s post-mortem testimony.</span>\n              </div>\n              <div class=\"proj-pane-body\">\n                \"Dr Phillips testified that he examined the body in the Hanbury Street yard at 6:30 a.m. and made detailed anatomical notes. Certain organs had been removed by incisions displaying considerable anatomical skill, such as a surgeon, butcher, or slaughterman might possess. As to the dark stains found upon a suspect’s leather apron and cuffs, chemical microscopy cannot distinguish whether old dried blood is human or from a slaughterhouse beast, nor can skin impressions on the fence be matched to any individual.\"\n              </div>\n            </div>\n          </div>\n        ",
        "modelAnswer": "<p><strong>Source A</strong> is highly useful for illustrating how cross-border police rivalry and public-order pressure compromised potential physical evidence during the \"Double Event\" of 30 September 1888. Because Catherine Eddowes was murdered inside Mitre Square—just inside the separate <strong>City of London Police</strong> boundary—before her killer dropped a bloodstained apron piece inside Met territory at Goulston Street, two rival forces clashed at the scene: City detectives under Major Henry Smith wanted the chalk handwriting photographed, whereas Met Commissioner Sir Charles Warren erased it at 5:30 a.m. Contextually, this friction mirrored wider tensions between Scotland Yard CID, H Division, and the City Police. Evaluating provenance, Warren wrote confidentially to the Home Office on 6 November 1888, days before resigning, to justify his controversial order by highlighting genuine antisemitic riot risks near Wentworth Street—making Source A valuable both for exposing inter-force friction and for showing how Whitechapel’s ethnic tensions complicated detective priorities.</p><p><strong>Source B</strong> is equally useful because it pinpoints the decisive scientific barrier that prevented even diligent 1888 detectives from securing physical proof. Coroner Wynne Baxter’s inquest records Dr George Bagster Phillips conducting prompt crime-scene and mortuary post-mortems—guiding Inspector Abberline to interview slaughterers, butchers, and medical students—yet admitting that 1888 laboratories could neither distinguish human from animal blood nor match fingerprints, meaning \"skin impressions\". Historically, despite modern investigative steps like crime-scene sketches, mortuary photography, notably Mary Jane Kelly, and 80,000 handbills, Scotland Yard did not adopt fingerprinting until 1901 or ABO blood-typing until after 1901, let alone 1984 DNA, leaving police reliant on catching the killer in the act amid 300+ media hoax letters. As sworn clinical testimony at an official coroner’s inquest, Source B is highly reliable evidence of pre-forensic limitations.</p>",
        "model_tiers": {
          "tier_2m": {
            "title": "2/8 Surface Paraphrase",
            "score": "2 / 8 Marks",
            "level": "Level 1 (Simple Paraphrase)",
            "text": "Source A is useful because Sir Charles Warren rubbed out chalk writing in Goulston Street before City Police photographed it. Source B is useful because Dr Phillips could not tell human blood from animal blood.",
            "verdict": "AO3 Level 1 (2 marks). Valid surface extraction without wider context or provenance evaluation."
          },
          "tier_5m": {
            "title": "5/8 Content + Context",
            "score": "5 / 8 Marks",
            "level": "Level 2 Top (Content & Context / Basic Provenance)",
            "text": "<p>Source A shows rivalry between the Met and City of London Police after Catherine Eddowes was killed in Mitre Square on 30 September 1888, when Warren wiped the Goulston Street chalk clue fearing an antisemitic riot.</p><p>Source B shows scientific limits at Annie Chapman’s inquest: Dr Phillips checked anatomy so police interviewed butchers, but in 1888 there was no fingerprinting in 1901 or blood-typing.</p>",
            "verdict": "AO3 Level 2 (5 marks). Strong content and contextual knowledge; needs explicit evaluation of Warren’s self-justifying Home Office report and sworn coroner’s inquest reliability."
          },
          "tier_8m": {
            "title": "8/8 Grade 9 Exam ★",
            "score": "8 / 8 Marks",
            "level": "Level 3 Top (Content + Context + Provenance on Both)",
            "badge": "Edexcel Benchmark",
            "text": "<p><strong>Source A</strong> is highly useful for illustrating how cross-border police rivalry and public-order pressure compromised potential physical evidence during the \"Double Event\" of 30 September 1888. Because Catherine Eddowes was murdered inside Mitre Square—just inside the separate <strong>City of London Police</strong> boundary—before her killer dropped a bloodstained apron piece inside Met territory at Goulston Street, two rival forces clashed at the scene: City detectives under Major Henry Smith wanted the chalk handwriting photographed, whereas Met Commissioner Sir Charles Warren erased it at 5:30 a.m. Contextually, this friction mirrored wider tensions between Scotland Yard CID, H Division, and the City Police. Evaluating provenance, Warren wrote confidentially to the Home Office on 6 November 1888, days before resigning, to justify his controversial order by highlighting genuine antisemitic riot risks near Wentworth Street—making Source A valuable both for exposing inter-force friction and for showing how Whitechapel’s ethnic tensions complicated detective priorities.</p><p><strong>Source B</strong> is equally useful because it pinpoints the decisive scientific barrier that prevented even diligent 1888 detectives from securing physical proof. Coroner Wynne Baxter’s inquest records Dr George Bagster Phillips conducting prompt crime-scene and mortuary post-mortems—guiding Inspector Abberline to interview slaughterers, butchers, and medical students—yet admitting that 1888 laboratories could neither distinguish human from animal blood nor match fingerprints, meaning \"skin impressions\". Historically, despite modern investigative steps like crime-scene sketches, mortuary photography, notably Mary Jane Kelly, and 80,000 handbills, Scotland Yard did not adopt fingerprinting until 1901 or ABO blood-typing until after 1901, let alone 1984 DNA, leaving police reliant on catching the killer in the act amid 300+ media hoax letters. As sworn clinical testimony at an official coroner’s inquest, Source B is highly reliable evidence of pre-forensic limitations.</p>",
            "verdict": "AO3 Level 3 Top (8 marks). Masterful Section A synthesis of jurisdictional friction, riot prevention, and pre-1901 forensic limits."
          }
        },
        "pdfUrl": "/pdfs/mocks/crime_punishment/mock_a_2026_predict.pdf",
        "mockUrl": "/gcse-crime-punishment-c1000-present/"
      },
      {
        "id": "cp_l5_4_extra_q2b",
        "mockId": "cp_whitechapel_practice",
        "qCode": "2(b)",
        "mockTitle": "Edexcel-Style Option 10 Practice Station (Section A: Whitechapel)",
        "paperCode": "Option 10 (1HI0/10)",
        "type": "4-Mark Follow-up Enquiry",
        "marks": 4,
        "targetMins": 5,
        "questionText": "Study Source B. How could you follow up Source B to find out more about how medical post-mortem findings shaped CID suspect enquiries in Whitechapel in 1888? In your answer, you must give the question you would ask and the type of source you could use.",
        "stimulus": [],
        "sourceExtract": "\n          <div class=\"proj-single-card\">\n            <div class=\"proj-pane proj-pane-source\">\n              <div class=\"proj-pane-header\">\n                <span class=\"proj-badge proj-badge-source\">Source B</span>\n                <span class=\"proj-prov\">From Whitechapel Coroner Wynne Edwin Baxter’s official inquest proceedings into the murder of Annie Chapman, September 1888.</span>\n              </div>\n              <div class=\"proj-pane-body\">\n                \"Certain organs had been removed by incisions displaying considerable anatomical skill, such as a surgeon, butcher, or slaughterman might possess. As to the dark stains found upon a suspect’s leather apron and cuffs, chemical microscopy cannot distinguish whether old dried blood is human or from a slaughterhouse beast.\"\n              </div>\n            </div>\n          </div>\n        ",
        "modelAnswer": "<strong>Detail in Source B that I would follow up:</strong> \"incisions displaying considerable anatomical skill, such as a surgeon, butcher, or slaughterman might possess\".<br><br><strong>Question I would ask:</strong> Did all police surgeons examining the 1888 Whitechapel victims agree with Dr Phillips about anatomical skill, and how thoroughly did CID detectives investigate local Whitechapel slaughtermen and medical students?<br><br><strong>Type of source I could use:</strong> Complete Middlesex / City of London Coroners’ Inquest Reports alongside Scotland Yard CID investigation files and Inspector Abberline’s suspect interview logs (The National Archives, MEPO 3/140).<br><br><strong>How this might help answer my question:</strong> Comparing Dr Thomas Bond’s and City Surgeon Dr Frederick Gordon Brown’s post-mortem reports with MEPO 3/140 detective logs shows whether conflicting medical opinions sent CID officers down contradictory lines of inquiry.",
        "model_tiers": {
          "tier_1m": {
            "title": "1/4 General Assertion",
            "score": "1 / 4 Marks",
            "level": "Level 1 (Simple / Generalised Statement)",
            "text": "Detail: anatomical skill of a surgeon or butcher. Question: Who was Jack the Ripper? Source: Internet articles. Help: They explain theories.",
            "verdict": "AO3 (1 mark). Unanswerable question (\"Who was Jack the Ripper?\") and modern secondary source (0m)."
          },
          "tier_2m": {
            "title": "2/4 Undetailed / One-Sided",
            "score": "2 / 4 Marks",
            "level": "Level 1 Top / Level 2 Low (Limited Period Detail)",
            "text": "Detail: \"displaying considerable anatomical skill, such as a surgeon, butcher, or slaughterman\". Question: How many Whitechapel butchers and surgeons did CID detectives interview? Source: Police investigation files.",
            "verdict": "AO3 (3 marks). Valid detail, focused question, and acceptable source; naming exact coroners’ reports / MEPO 3/140 CID files and explaining how they answer secures 4/4."
          },
          "tier_4m": {
            "title": "4/4 Grade 9 Exam ★",
            "score": "4 / 4 Marks",
            "level": "Level 2 Top (Pearson Exam Standard)",
            "badge": "Edexcel Benchmark",
            "text": "<strong>Detail in Source B that I would follow up:</strong> \"incisions displaying considerable anatomical skill, such as a surgeon, butcher, or slaughterman might possess\".<br><br><strong>Question I would ask:</strong> Did all police surgeons examining the 1888 Whitechapel victims agree with Dr Phillips about anatomical skill, and how thoroughly did CID detectives investigate local Whitechapel slaughtermen and medical students?<br><br><strong>Type of source I could use:</strong> Complete Middlesex / City of London Coroners’ Inquest Reports alongside Scotland Yard CID investigation files and Inspector Abberline’s suspect interview logs (The National Archives, MEPO 3/140).<br><br><strong>How this might help answer my question:</strong> Comparing Dr Thomas Bond’s and City Surgeon Dr Frederick Gordon Brown’s post-mortem reports with MEPO 3/140 detective logs shows whether conflicting medical opinions sent CID officers down contradictory lines of inquiry.",
            "verdict": "AO3 (4 marks: 1+1+1+1). Exemplifies top-mark Section A source selection across coroners’ reports and national police investigation records."
          }
        },
        "pdfUrl": "/pdfs/mocks/crime_punishment/mock_a_2026_predict.pdf",
        "mockUrl": "/gcse-crime-punishment-c1000-present/"
      }
    ]
  }
};
