/**
 * Disciplinary Skills Progression Data (All-Through Primary & Secondary Architecture)
 *
 * Maps the four fundamental historical thinking strands from Lower Key Stage 2 (Ages 7–9)
 * and Upper Key Stage 2 (Ages 9–11) right through Years 7–9 (KS3) and Years 10–11 (GCSE):
 * 1. Causation & Consequence
 * 2. Change & Continuity
 * 3. Source Comprehension, Utility & Provenance
 * 4. Historical Interpretations
 *
 * Provides concrete progression steps, cognitive scaffolds, and age-calibrated outcomes.
 */

export const DISCIPLINARY_STRANDS = [
  {
    id: 'causation',
    title: 'Causation & Consequence',
    icon: 'fa-solid fa-arrows-split-up-and-left',
    color: '#b45309',
    bgColor: '#fffbeb',
    borderColor: '#fde68a',
    summary:
      'Progresses from concrete physical triggers in Lower KS2 and multi-reason explanations in Upper KS2 to single-cause PEEL paragraphs in Year 7, thematic categorization in Year 8, 16-mark causal hierarchies in Year 9, and Edexcel GCSE consequence & synoptic factor essays.',
    years: {
      'Lower KS2 (Y3–4)': {
        stage: 'Primary Foundations (Ages 7–9)',
        skillHeadline: 'Concrete triggers & direct consequences ("Why did it happen and what changed?")',
        progression:
          'Pupils connect clear physical or human causes to immediate outcomes. Studying Stone Age to Iron Age Britain, Ancient Egypt, and Roman Britain, children explain how melting Ice Age glaciers flooded Doggerland around 6500 BC, how annual Nile inundations created fertile Kemet farmland, and why broken Roman treaties sparked Boudicca’s AD 60–61 rebellion.',
        scaffold:
          'Primary Causal Stem: "Doggerland flooded around 6500 BC because... As a result, Britain became..."',
        assessmentFormat:
          'Dual-scaffolded sentence completion and 2–3 sentence causal explanation using Historian Word Banks.',
        modelQuestion:
          'Why did Queen Boudicca and the Iceni tribe rebel against Roman rule in AD 60?',
      },
      'Upper KS2 (Y5–6)': {
        stage: 'KS3-Bridge Readiness (Ages 9–11)',
        skillHeadline: 'Grouping multiple connected reasons & human choices',
        progression:
          'Pupils move beyond a single trigger to combine two or three linked causes. Studying Early Islamic Baghdad, the Ancient Maya, Anglo-Saxons & Vikings, and World War II, pupils weigh environmental, technological, and human factors—such as why Baghdad became a world centre of learning around AD 900 or why severe drought, deforestation, and warfare led Maya families to leave southern lowland cities.',
        scaffold:
          'Multi-Reason Bridge Frame: "One important reason [Event] happened was... A second connected reason was... Together, this meant that..."',
        assessmentFormat:
          'Illustrated Primary Workbooks and 2-page lesson sheets combining source detective tasks, chronology, two viewpoints, and a structured Big Question paragraph.',
        modelQuestion:
          'Why did the British government evacuate 1.5 million children during Operation Pied Piper in September 1939?',
      },
      'Year 7': {
        stage: 'KS3 Foundations',
        skillHeadline:
          'Single-cause assertions & distinguishing triggers from background conditions',
        progression:
          'Pupils learn to distinguish between what happened and why it happened. They move beyond mere narrative storytelling by employing explicit causal connectives ("because", "as a result of", "this led to") to explain medieval events like William of Normandy\'s victory at Hastings or the rapid spread of the Black Death.',
        scaffold:
          'Sentence Starter: "William won the Battle of Hastings primarily because... This gave him a tactical advantage because..."',
        assessmentFormat:
          'Single PEEL paragraph focusing on one primary cause with supporting factual evidence.',
        modelQuestion: 'Explain why William, Duke of Normandy, won the Battle of Hastings in 1066.',
      },
      'Year 8': {
        stage: 'KS3 Analytical Extension',
        skillHeadline: 'Multi-causal categorization (Social, Economic, Political, Religious)',
        progression:
          'Pupils categorize causes into thematic dimensions and evaluate relative significance. They assess competing drivers behind major historical shifts, such as determining whether economic greed or religious zeal was the primary catalyst for European maritime exploration (1450–1750).',
        scaffold:
          'Categorization Matrix: "While economic desire for luxury trade routes was a crucial long-term factor, religious competition between Catholic and Protestant states acted as an immediate catalyst because..."',
        assessmentFormat:
          'Comparative multi-paragraph essay evaluating and ranking two competing causes.',
        modelQuestion:
          'To what extent was economic greed the primary cause of European global exploration (1450–1750)?',
      },
      'Year 9': {
        stage: 'KS3 Synthesis & Pre-GCSE Rigour',
        skillHeadline: 'Causal hierarchies & the "Powder Keg" structural model',
        progression:
          'Pupils construct sophisticated causal hierarchies, evaluating how underlying structural tensions (Militarism, Alliances, Imperialism, Nationalism) interacted with the trigger event at Sarajevo. Pupils weigh whether the assassination caused the war or merely detonated an existing powder keg.',
        scaffold:
          'Hierarchy Anchor: "Although the assassination of Archduke Franz Ferdinand triggered the July Crisis, it was only explosive because the alliance system had already divided the Great Powers into rigid opposing camps."',
        assessmentFormat:
          '16-mark structured causation essay with explicit criteria-based judgment.',
        modelQuestion:
          'Was the assassination of Franz Ferdinand the main cause of the First World War? (16 marks)',
      },
      'Year 10': {
        stage: 'GCSE Specialisation (Paper 2 Conflict in Middle East)',
        skillHeadline: 'Edexcel 4-mark Consequence isolation & 8-mark Analytical Narratives',
        progression:
          'Pupils master the updated Edexcel Paper 2 format: isolating one distinct consequence and detailing both its immediate and secondary historical ramifications. They construct 8-mark analytical narratives demonstrating cause-and-effect links across complex geopolitical events.',
        scaffold:
          'Edexcel 4-Mark Consequence Frame: "One consequence of [Event] was [Specific Consequence]. This occurred because [Contextual Evidence]. As a result, this changed [Subsequent Impact]."',
        assessmentFormat:
          'Edexcel Paper 2 Question 1 (4 marks: Explain one consequence...) and Question 2 (8 marks: Narrative account).',
        modelQuestion:
          'Explain one consequence of the 1947 UN Partition Plan for Jewish-Arab relations in Palestine. (4 marks)',
      },
      'Year 11': {
        stage: 'GCSE Synoptic Mastery (Paper 1 Medicine & Paper 2 Elizabeth)',
        skillHeadline: 'Synoptic factor weighing across 750 years (16 marks + 4 SPaG)',
        progression:
          'Pupils evaluate overarching historical factors across centuries: Government, Science & Technology, Individuals, War, Religion, and Chance. They judge which factor was most decisive across medieval, renaissance, industrial, and modern eras, sustaining a coherent thesis throughout.',
        scaffold:
          'Factor Matrix: "Although individual genius (Fleming, Florey, Chain) was essential to isolating penicillin, government funding and wartime urgency were the decisive factors, as state mobilisation was required for mass production."',
        assessmentFormat:
          '16-mark (+4 SPaG) thematic judgment essay spanning 1250 to the present day.',
        modelQuestion:
          '"The most important factor in the development of medicine was science and technology." How far do you agree? (16 marks + 4 SPaG)',
      },
    },
  },
  {
    id: 'change_continuity',
    title: 'Change & Continuity',
    icon: 'fa-solid fa-clock-rotate-left',
    color: '#15803d',
    bgColor: '#f0fdf4',
    borderColor: '#bbf7d0',
    summary:
      'Progresses from spotting tangible everyday changes and continuities in Lower KS2 and simultaneous global contrasts in Upper KS2 to challenging linear progress in Year 7, evaluating pace/extent in Year 8, turning points in Year 9, and Edexcel 4-mark similarity/difference in GCSE.',
    years: {
      'Lower KS2 (Y3–4)': {
        stage: 'Primary Foundations (Ages 7–9)',
        skillHeadline: 'Everyday transformations vs things that stayed the same',
        progression:
          'Pupils track visible changes in tools, homes, food, and beliefs while noticing what stayed the same for ordinary families. Across Prehistoric and Roman Britain, pupils see how bronze and iron transformed farming and hillforts, and how paved Roman forums and heated villas changed town life while most rural families continued living in thatched Celtic roundhouses.',
        scaffold:
          'Change & Continuity Stem: "For wealthy town dwellers, Roman rule changed homes and roads by... However, in the countryside many families still..."',
        assessmentFormat:
          'Side-by-side comparison table and short summary contrasting change in towns with rural continuity.',
        modelQuestion:
          'How did everyday life change from Old Stone Age hunter-gatherers to Neolithic farmers at Skara Brae?',
      },
      'Upper KS2 (Y5–6)': {
        stage: 'KS3-Bridge Readiness (Ages 9–11)',
        skillHeadline: 'Simultaneous worlds (c. AD 900) & lasting historical legacies',
        progression:
          'Pupils develop secure mental timelines by comparing societies that existed at the exact same time—contrasting the Round City of Baghdad or Classic Maya cities around AD 900 with Anglo-Saxon and Viking Britain—while tracing how Greek democracy, Arabic numerals (0–9), and post-1945 British rebuilding continue to shape modern life.',
        scaffold:
          'Simultaneous Contrast Frame: "Around AD 900, scholars in Baghdad used paper mills and free bimaristan hospitals, whereas in Anglo-Saxon England books were copied onto costly calfskin vellum in monasteries."',
        assessmentFormat:
          'Comparative 2-paragraph response weighing simultaneous societies or long-term cultural legacies.',
        modelQuestion:
          'In what ways was everyday life in Baghdad around AD 900 different from life in Anglo-Saxon Britain?',
      },
      'Year 7': {
        stage: 'KS3 Foundations',
        skillHeadline: 'Challenging linear progress: regression, collapse & stagnation',
        progression:
          'Pupils challenge the popular misconception that history is an uninterrupted march of improvement. By contrasting sophisticated Roman public health systems (aqueducts, public baths, sewers) with medieval cesspits, pupils identify periods of regression, collapse, and stagnation.',
        scaffold:
          'Continuum Starter: "Public health did not improve steadily after antiquity; in fact, the collapse of Roman administration led to dramatic regression in urban sanitation because..."',
        assessmentFormat:
          'Comparative timeline and analytical paragraph identifying turning points versus periods of stagnation.',
        modelQuestion:
          'Why did public health and sanitation regress in Britain following the collapse of Roman rule?',
      },
      'Year 8': {
        stage: 'KS3 Analytical Extension',
        skillHeadline: 'Pace, nature & extent of change (Revolution vs Social Continuity)',
        progression:
          'Pupils evaluate whether technological transformation matched human reality. In studying Industrialisation and Empire, pupils contrast revolutionary changes in steam manufacturing with the continuity of working-class exploitation, disease, and political disenfranchisement.',
        scaffold:
          'Extent Spectrum: "While the mechanisation of textiles represented revolutionary technological change, the everyday living conditions and health of factory workers remained fundamentally unchanged until the Public Health Act of 1848."',
        assessmentFormat:
          'Thematic extended response weighing industrial progress against working-class hardship.',
        modelQuestion:
          'Did the Industrial Revolution represent genuine progress for the British population between 1750 and 1900?',
      },
      'Year 9': {
        stage: 'KS3 Synthesis & Pre-GCSE Rigour',
        skillHeadline: 'Decisive turning points versus entrenched continuities',
        progression:
          'Pupils assess whether watershed events (1914, 1918, 1945) created a genuinely new social and geopolitical order or masked persistent continuities. In Post-War Britain, pupils evaluate whether the Welfare State fundamentally changed British society or whether inequalities persisted.',
        scaffold:
          'Turning Point Criteria: "For an event to be a true turning point, it must alter both institutional structures and lived experiences. While the Treaty of Versailles redrew European borders, the underlying imperial power struggles continued..."',
        assessmentFormat:
          '16-mark evaluative essay assessing the extent of social or political transformation.',
        modelQuestion:
          'How far did the founding of the NHS and Welfare State transform British society between 1945 and 1970?',
      },
      'Year 10': {
        stage: 'GCSE Specialisation (Paper 3 Weimar & Nazi Germany)',
        skillHeadline: 'Institutional dismantle versus administrative continuity',
        progression:
          'Pupils analyse how the Nazi regime dismantled the democratic institutions of the Weimar Republic while preserving traditional bureaucratic, judicial, and industrial hierarchies to maintain state efficiency and rearmament.',
        scaffold:
          'Institutional Comparison: "Although the political constitution was completely overturned through Gleichschaltung, the judiciary, big business cartels, and civil service exhibited deep institutional continuity with the Weimar past."',
        assessmentFormat:
          'Edexcel Paper 3 analytical explanation questions on the impact of totalitarian rule.',
        modelQuestion:
          'Explain why the lives of German women changed in the years 1933–1939. (12 marks)',
      },
      'Year 11': {
        stage: 'GCSE Synoptic Mastery (Paper 1 Medicine)',
        skillHeadline: 'Edexcel 4-mark Similarity or Difference across 750 years',
        progression:
          'Pupils master the Edexcel 4-mark comparative format: identifying ONE way in which two historical eras were similar OR different (e.g. treatment of the Black Death in 1348 vs Great Plague in 1665) and explaining the underlying historical reasons for continuity or change.',
        scaffold:
          'Edexcel 4-Mark Comparative Framework: "One way in which treatments in the 14th and 17th centuries were similar was the reliance on humoural bloodletting. In 1348... Similarly, in 1665... This similarity existed because both periods still lacked an accurate understanding of germ theory."',
        assessmentFormat:
          'Edexcel Paper 1 Question 3 (4 marks: Explain one way in which [X] was similar / different...)',
        modelQuestion:
          'Explain one way in which attempts to treat or prevent disease were similar during the Black Death (1348) and the Great Plague (1665). (4 marks)',
      },
    },
  },
  {
    id: 'source_utility',
    title: 'Source Utility & Provenance',
    icon: 'fa-solid fa-magnifying-glass-chart',
    color: '#1d4ed8',
    bgColor: '#eff6ff',
    borderColor: '#bfdbfe',
    summary:
      'Progresses from observing physical artefact clues in Lower KS2 and questioning eyewitness purpose in Upper KS2 to supported inferences in Year 7, Nature/Origin/Purpose (NOP) in Year 8, contextual propaganda testing in Year 9, and Edexcel 8m/12m source utility in GCSE.',
    years: {
      'Lower KS2 (Y3–4)': {
        stage: 'Primary Foundations (Ages 7–9)',
        skillHeadline: 'Archaeological detective clues ("What can we see and what can we work out?")',
        progression:
          'Pupils learn how historians investigate periods with few or no written books by examining surviving objects—such as chipped flint handaxes, Star Carr red-deer antler masks, the Amesbury Archer’s grave goods, Egyptian shabti figures, Greek painted pottery, and Vindolanda ink letters—separating literal observation from sensible detective deduction.',
        scaffold:
          'Artefact Detective Stem: "Looking closely at Source A, I can see... This clue tells historians that people in this period..."',
        assessmentFormat:
          'Guided source observation & 1–2 sentence deduction from authentic museum photographs and inscriptions.',
        modelQuestion:
          'What clues do the Amesbury Archer’s copper knives, gold hair-rings, and Alpine tooth enamel give archaeologists about Bronze Age travel?',
      },
      'Upper KS2 (Y5–6)': {
        stage: 'KS3-Bridge Readiness (Ages 9–11)',
        skillHeadline: 'Cross-checking eyewitness voices against material evidence ("Who made this and why?")',
        progression:
          'Pupils begin asking who created a source and why their viewpoint might be one-sided. They cross-check shocked monastic chronicles of the AD 793 Lindisfarne raid against bone combs, amber beads, and Baghdad silver dirhams dug up in Viking Jorvik, and inspect 1939 Home Office leaflets, Kindertransport documents, and wartime broadcasts.',
        scaffold:
          'Cross-Check Stem: "Monk Alcuin wrote Source A to warn Christians after the raid on Lindisfarne, so he focused on Viking violence. However, archaeological finds from Jorvik also prove that..."',
        assessmentFormat:
          'Paired-source comparison balancing an eyewitness writer’s purpose against physical archaeological evidence.',
        modelQuestion:
          'Why must historians study Jorvik workshop finds alongside monk chronicles when judging the Vikings?',
      },
      'Year 7': {
        stage: 'KS3 Foundations',
        skillHeadline: 'Primary source comprehension & supported inferences',
        progression:
          'Pupils distinguish between literal information and historical inferences. Using medieval sources (monastic chronicles, illuminations, taxation rolls), pupils learn to quote evidence and infer what life was like for ordinary people.',
        scaffold:
          'Inference Stem: "From Source A, I can infer that medieval peasants lived in constant insecurity. The source details that... This suggests that..."',
        assessmentFormat:
          'Supported inference task with direct source citations and caption cross-referencing.',
        modelQuestion:
          'What can you infer from Source A about the impact of the Black Death on everyday village life?',
      },
      'Year 8': {
        stage: 'KS3 Analytical Extension',
        skillHeadline: 'Interrogating Provenance: Nature, Origin & Purpose (NOP)',
        progression:
          'Pupils evaluate how the author, date, medium, and intended audience shape a source\'s testimony. Rather than dismissing sources as "biased", pupils explore how perspective reveals the motives and beliefs of colonial governors, enslaved diarists, or factory owners.',
        scaffold:
          'NOP Interrogation Frame: "Because Source B is a parliamentary petition written by mill owners seeking to avoid regulation, its purpose is to exaggerate the economic danger of limiting child labour. However, it is highly useful because it demonstrates contemporary commercial priorities."',
        assessmentFormat:
          'Comparative utility evaluation balancing source content against author provenance.',
        modelQuestion:
          'How useful are Sources B and C for an enquiry into the working conditions of children in Victorian textile mills?',
      },
      'Year 9': {
        stage: 'KS3 Synthesis & Pre-GCSE Rigour',
        skillHeadline: 'Contextual testing & utility of propaganda',
        progression:
          'Pupils move beyond the trap of "it is biased, therefore it is useless". Pupils analyse British and German Great War recruitment posters, trench newspapers, and censorship reports, using their own historical knowledge to explain what the source reveals about morale and state control.',
        scaffold:
          'Utility Formula: "Source A is useful for understanding British home front morale because, although it presents an idealised depiction of trench life, this deliberate distortion reveals the government\'s anxiety over maintaining voluntary enlistment in late 1914."',
        assessmentFormat:
          'Structured 10–12 mark utility response testing content and provenance against own knowledge.',
        modelQuestion:
          'How useful is Source A for an enquiry into government attitudes toward recruitment in 1914?',
      },
      'Year 10': {
        stage: 'GCSE Specialisation (Paper 3 Weimar & Nazi Germany)',
        skillHeadline: 'Edexcel Paper 3 4-mark Inference & 12-mark Utility',
        progression:
          'Pupils master Edexcel Question 1 (giving two inferences with supporting details) and Question 3a (evaluating two contemporary sources for a specific enquiry, evaluating content, context, and provenance: author, motive, audience).',
        scaffold:
          'Edexcel 12-Mark Utility Architecture: For Source A: 1) Content analysis with own knowledge; 2) Provenance evaluation (NOP); 3) Judged utility for enquiry. Repeat for Source B.',
        assessmentFormat:
          'Edexcel Paper 3 Q1 (4 marks: Inferences) and Q3a (12 marks: Source Utility).',
        modelQuestion:
          'How useful are Sources A and B for an enquiry into the methods used by the Nazi regime to control youth in Germany? (12 marks)',
      },
      'Year 11': {
        stage: 'GCSE Synoptic Mastery (Paper 1 Western Front)',
        skillHeadline: 'Paper 1 8-mark Utility with Provenance Clues & 4-mark Follow-Up',
        progression:
          'Pupils evaluate two sources for an enquiry into the British sector of the Western Front (injuries, treatments, evacuation chains), providing provenance scaffolding (author, motive, audience). Pupils then design a historical follow-up enquiry selecting a specific primary source (e.g. RAMC war diary).',
        scaffold:
          'Follow-Up 4-Step Protocol: 1) Detail in source to follow up; 2) Question I would ask; 3) Type of source I would use; 4) How this source would answer my question.',
        assessmentFormat:
          'Edexcel Paper 1 Question 2a (8 marks: Utility) & Question 2b (4 marks: How would you follow up Source X).',
        modelQuestion:
          'How useful are Sources A and B for an enquiry into the treatment of gas casualties in casualty clearing stations on the Western Front? (8 marks)',
      },
    },
  },
  {
    id: 'interpretations',
    title: 'Historical Interpretations',
    icon: 'fa-solid fa-comments',
    color: '#7c3aed',
    bgColor: '#faf5ff',
    borderColor: '#e9d5ff',
    summary:
      'Progresses from seeing how new archaeological finds revise our picture of the past in Lower KS2 and testing popular stereotypes in Upper KS2 to contested medieval monarchs in Year 7, historiographical shifts in Year 8, academic debates in Year 9, and Edexcel Paper 3 24-mark evaluations in GCSE.',
    years: {
      'Lower KS2 (Y3–4)': {
        stage: 'Primary Foundations (Ages 7–9)',
        skillHeadline: 'How new archaeological discoveries change stories about the past',
        progression:
          'Pupils discover that historians update their ideas whenever fresh evidence is dug up or decoded—such as the 1850 Orkney storm uncovering Neolithic Skara Brae, Jean-François Champollion cracking Egyptian hieroglyphs on the Rosetta Stone in 1822, or waterlogged Bronze Age homes found at Must Farm.',
        scaffold:
          'Discovery Stem: "Before archaeologists uncovered [Discovery], people used to think... Now this evidence proves that..."',
        assessmentFormat:
          'Short explanation showing how an archaeological discovery changed what historians knew.',
        modelQuestion:
          'How did cracking the Rosetta Stone in 1822 change what historians could learn about Ancient Egypt?',
      },
      'Upper KS2 (Y5–6)': {
        stage: 'KS3-Bridge Readiness (Ages 9–11)',
        skillHeadline: 'Testing popular stereotypes ("Raiders or Traders?" / "Did the Maya vanish?")',
        progression:
          'Pupils weigh two contrasting claims about a society using real evidence—debating whether Vikings should be remembered mainly as fierce raiders or global traders and settlers, why calling the Ancient Maya a "vanished civilisation" ignores northern Yucatán cities and 7 million living Maya today, and who was left out of Athenian democracy.',
        scaffold:
          'Two-Viewpoint Bridge Frame: "Some people describe the Vikings only as fierce raiders because... However, a fuller historical view shows they were also skilled traders and settlers because..."',
        assessmentFormat:
          'Balanced two-sided conclusion testing a popular historical label against archaeological and written evidence.',
        modelQuestion:
          '"The Vikings were nothing more than violent raiders." Use evidence from Lindisfarne and Jorvik to explain whether you agree.',
      },
      'Year 7': {
        stage: 'KS3 Foundations',
        skillHeadline: 'Recognising that history is constructed & contested',
        progression:
          'Pupils understand that history is not simply "the past", but rather accounts constructed by historians based on surviving evidence. Pupils contrast conflicting viewpoints on medieval monarchs (e.g. King John as a tyrannical monster vs. an unfortunate administrator facing impossible inflation).',
        scaffold:
          'Interpretation Lens: "Historian A and Historian B reach contrasting conclusions about King John because Historian A focuses on monastic chronicles, whereas Historian B examines royal financial accounts."',
        assessmentFormat:
          'Short comparison explaining why two historians might view the same king differently.',
        modelQuestion:
          'Why do modern historians have different views about the reign of King John?',
      },
      'Year 8': {
        stage: 'KS3 Analytical Extension',
        skillHeadline: 'Deconstructing historiographical shifts over time',
        progression:
          'Pupils investigate why interpretations change over generations. Studying the British Empire and the colonisation of Australia, pupils examine how Victorian imperial histories celebrated "civilising missions", whereas post-colonial and modern historians foreground dispossession, violence, and indigenous resistance.',
        scaffold:
          'Historiographical Shift Frame: "Writing in 1890, Historian X celebrated the expansion of British rule because Victorian culture prioritised imperial prestige. In contrast, modern historians writing after the 1970s emphasise the voices of First Nations peoples because..."',
        assessmentFormat:
          "Analytical paragraph deconstructing how a historian's contemporary context influences their scholarship.",
        modelQuestion:
          'How and why have historical interpretations of the British Empire changed over the last 100 years?',
      },
      'Year 9': {
        stage: 'KS3 Synthesis & Pre-GCSE Rigour',
        skillHeadline: 'Evaluating academic debates ("Lions led by Donkeys")',
        progression:
          'Pupils engage with authentic historiographical arguments. In studying the Somme, pupils contrast the orthodox critique of British generalship (Alan Clark) with modern revisionist scholarship (Gary Sheffield, Richard Holmes), evaluating which interpretation is more persuasive using statistical and tactical evidence.',
        scaffold:
          'Evaluative Balance: "While Interpretation 1 persuasively highlights the catastrophic casualties on 1 July 1916, Interpretation 2 is ultimately more convincing because it recognises the tactical and technological learning curve that the British Army underwent by late 1916."',
        assessmentFormat:
          '16-mark structured interpretations essay weighing competing historical arguments.',
        modelQuestion:
          'How far do you agree with Interpretation 1 that British generals on the Western Front were "donkeys" leading "lions"? (16 marks)',
      },
      'Year 10': {
        stage: 'GCSE Specialisation (Paper 3 Weimar & Nazi Germany)',
        skillHeadline: 'Edexcel Paper 3 Section B 24-mark Interpretation Suite',
        progression:
          'Pupils master the full Edexcel Paper 3 interpretation sequence: 1) Question 3b (4 marks: How do Interpretations 1 and 2 differ?); 2) Question 3c (4 marks: Why do they differ? E.g. differing evidence/focus); 3) Question 3d (16 marks + 4 SPaG: How far do you agree with Interpretation 2 using both interpretations and own knowledge?).',
        scaffold:
          'Edexcel Paper 3 Architecture: Q3b: Extract contrasting views with direct quotes. Q3c: Explain how they use different sources/focus. Q3d: Balanced essay evaluating Interpretation 1 and Interpretation 2 with precise historical knowledge, concluding with a sustained judgment.',
        assessmentFormat: 'Full Edexcel Paper 3 Section B examination suite (total 24 marks).',
        modelQuestion:
          'How far do you agree with Interpretation 2 that the police state was the main reason the Nazi regime maintained control over the German people? (16 marks + 4 SPaG)',
      },
      'Year 11': {
        stage: 'GCSE Synoptic Mastery (Paper 2 & 3)',
        skillHeadline: 'Nuanced historiographical critique & Grade 8/9 synthesis',
        progression:
          'Pupils achieve mastery by identifying nuanced assumptions and historiographical traditions. In Early Elizabethan England and Weimar Germany, pupils synthesise conflicting viewpoints under strict time constraints, reaching balanced, criteria-driven conclusions.',
        scaffold:
          'Synthesis Frame: "Although Interpretation 1 rightly identifies the coercive impact of the Gestapo, it overlooks the degree of voluntary denunciation and widespread social consent demonstrated by Interpretation 2. Therefore, a nuanced judgement must recognise that control operated through a combination of fear and popular consensus."',
        assessmentFormat:
          'Timed mock evaluations demonstrating high-level academic synthesis and evaluative flair.',
        modelQuestion:
          'Assess the convincingness of competing interpretations regarding the degree of popular support for the Nazi regime between 1933 and 1939.',
      },
    },
  },
];

export const YEAR_GROUPS_PROGRESSION = [
  {
    year: 'Lower KS2 (Y3–4)',
    ks: 'Primary Foundations',
    subtitle: 'Concrete Chronology, Artefact Clues & Direct Causes',
    focus:
      'Building secure BC/AD mental timelines, observing physical archaeological artefacts without written texts, and connecting direct causes to everyday change.',
    color: '#0369a1',
    badge: '#e0f2fe',
    badgeText: '#0369a1',
  },
  {
    year: 'Upper KS2 (Y5–6)',
    ks: 'KS3-Bridge Primary',
    subtitle: 'Simultaneous Worlds, Eyewitness Motive & Stereotype Testing',
    focus:
      'Contrasting c. AD 900 global civilisations with Britain, cross-checking eyewitness viewpoints against archaeology, and writing structured 2-paragraph explanations.',
    color: '#0f766e',
    badge: '#ccfbf1',
    badgeText: '#0f766e',
  },
  {
    year: 'Year 7',
    ks: 'Key Stage 3',
    subtitle: 'Foundational Knowledge & Single-Concept Reasoning',
    focus:
      'Establishing secure historical vocabulary, literal vs inferential reading, single-cause PEEL structures, and non-linear progress.',
    color: '#1b365d',
    badge: '#dbeafe',
    badgeText: '#1e40af',
  },
  {
    year: 'Year 8',
    ks: 'Key Stage 3',
    subtitle: 'Analytical Categorization & Provenance Interrogation',
    focus:
      'Multi-causal ranking (Social, Political, Economic, Cultural), NOP (Nature, Origin, Purpose) interrogation, and historiographical shifts.',
    color: '#1b4332',
    badge: '#dcfce7',
    badgeText: '#166534',
  },
  {
    year: 'Year 9',
    ks: 'Key Stage 3',
    subtitle: 'Historiographical Debate & Pre-GCSE Essay Rigour',
    focus:
      '16-mark causal hierarchies, evaluating propaganda utility with context, and academic debate ("Lions led by Donkeys").',
    color: '#4c1d95',
    badge: '#ede9fe',
    badgeText: '#5b21b6',
  },
  {
    year: 'Year 10',
    ks: 'Key Stage 4 (GCSE)',
    subtitle: 'Edexcel Exam Specialisation (Papers 2 & 3)',
    focus:
      'Direct 4-mark consequence isolation, 8-mark narratives, 12-mark utility, and the full 24-mark Paper 3 interpretation suite.',
    color: '#7c2d12',
    badge: '#fff7ed',
    badgeText: '#9a3412',
  },
  {
    year: 'Year 11',
    ks: 'Key Stage 4 (GCSE)',
    subtitle: 'Synoptic Mastery & Long-Arc Analysis (Papers 1, 2 & 3)',
    focus:
      '16-mark synoptic factor essays across 750 years (Medicine), 4-mark similarity or difference, Western Front 8-mark utility & follow-up enquiries.',
    color: '#1e1b4b',
    badge: '#ecfeff',
    badgeText: '#0e7490',
  },
];
