# Evidence-Based Redesign of the Mind Map and Concept Map Engine for The History Revision Hub

> **Saved:** 2026-12-12 | **Source:** Deep Research Synthesis for The History Revision Hub (Edexcel 1HI0, AQA 8145, OCR Ancient History J198, KS3 & KS2 Mind / Concept Maps)

Redesigning The History Revision Hub across 52 curriculum units (GCSE Pearson Edexcel 1HI0, AQA 8145, OCR Ancient History J198, Key Stage 3, and Key Stage 2) requires replacing the legacy 5-ring horizontal tree (450–650 nodes per unit) with a genre-adaptive, propositional concept-map engine governed by deterministic JSON, selective progressive disclosure, and retrieval-first interaction. Meta-analytic evidence across 142 independent effect sizes (*n* = 11,814) shows that learning with concept and knowledge maps yields a moderate overall advantage (*g* = 0.58), with active construction (*g* = 0.72) substantially outperforming passive study of supplied maps (*g* = 0.43). Yet controlled experiments also establish that open-book concept mapping is markedly inferior to closed-book retrieval practice (*d* = 1.50 in favour of retrieval), whereas closed-book retrieval-based concept mapping performed immediately before paragraph writing improves delayed retention among both undergraduates and secondary pupils.

> **Epistemic Boundary Condition:** Direct randomised controlled trials testing digital mind or concept maps specifically within UK GCSE History (ages 14–16) are absent from the peer-reviewed literature. The Education Endowment Foundation's (EEF) 2021 systematic review identified only 15 contemporary cognitive-science studies on concept and knowledge mapping—concentrated mostly on ages 8–14, with only six delivered primarily by regular classroom teachers across geography, literacy, mathematics, and science—and two subsequent EEF-funded GCSE science schema-development pilots returned mixed results and did not progress to full trial. History-specific empirical studies remain small-scale or non-UK, including a six-week collaborative concept-mapping intervention with 14-year-olds in Malaysia and a classroom discourse study (*n* = 20) of semi-empty causal concept maps in secondary history. Accordingly, this blueprint triangulates cross-domain cognitive psychology meta-analyses, information-visualization research, UK history-didactic scholarship, British Dyslexia Association (BDA 2023) accessibility standards, and 2023–2025 UK GCSE examiner reports.

---

## 1. Executive Summary & Six Non-Negotiable Pedagogical Design Laws

The current engine fails on four converging structural fronts: its strict hierarchy forbids synoptic cross-links, its 450–650 node trees overwhelm working memory on screen and collapse into microscopic printouts, its uniform org-chart ignores disciplinary differences across historical genres, and its tap-to-unfold mechanics reward passive viewing over active recall. To transcend these limitations inside a 100% client-side deterministic JS/SVG architecture (`data/mindmaps/<unitId>.json`, zero live LLM calls), six non-negotiable pedagogical design laws must govern every layout, interaction mode, print template, and CI lint check:

1. **Law of Propositional Discipline (Zero Unlabelled Edges):** Every hierarchical branch and synoptic cross-link must carry a concise, historically precise linking verb (e.g., *triggered*, *accelerated*, *funded*, *undermined*, *persisted despite*) so that every linked pair reads as a testable proposition (`Node A → verb → Node B`). Unlabelled connectors signal vague association rather than AO2 historical explanation.
2. **Law of Retrieval-First Sequencing (Retrieve Spatially, Then Write):** Studying a pre-filled map serves only as an initial novice scaffold, never as the terminal revision task. Every interactive unit and printable blurt pack must prioritise closed-book, scaffolded spatial retrieval before prompting extended paragraph transfer, operationalising the empirical advantage of the concept-map-then-prose retrieval sequence.
3. **Law of Genre-Matched Topology (Spatial Geometry Mirrors Second-Order Concepts):** Canvas layout must physically encode the epistemological structure of the unit—an Era × Factor swimlane matrix for Thematic Studies, a directed causal-narrative spine for Period Studies, a convergent causal web with an embedded historiographical split for Depth Studies, a site-anchored feature map for Historic Environments, and a concrete story-to-concept ladder for KS2/KS3.
4. **Law of Strict Working-Memory & Perceptual Ceilings:** On-screen views must obey Cowan's ~4-chunk working-memory limit (3–5 sibling children per parent; 4–6 cards visible in a 390px mobile viewport; 15–25 core nodes per focal desktop map), paired with BDA (2023) sans-serif typography (16–19px screen / 12–14pt print), ≤5 categorical hues, and redundant non-colour encoding.
5. **Law of Selective Cross-Link Filtering (Zero Spaghetti, Zero Illusion Edges):** Synoptic cross-links remain hidden on the resting overview behind compact node badges (`↗n`) and surface only on demand via Factor Lenses, Exam-Question Lenses, or single-node spotlighting (2–6 active arcs at once), avoiding both crossing-dense spaghetti webs and ambiguous edge bundling.
6. **Law of Modular Reprographics & Deterministic Ethical Restraint:** Whole-course 500–650 node prints are mathematically illegible (144.6–188.0 mm²/node, ~3.5–4.5pt text on A3) and must be replaced by modular multi-sheet packs (1-page Course Spine plus scoped Key-Topic/Factor A3/A4 sheets). Sensitive and atrocity units (e.g., the Holocaust/Shoah, transatlantic slavery, massacres) must enforce a deterministic `sensitivityTier` lock that disables timers, points, streaks, celebration animations, role-play prompts, and perpetrator-gaze iconography.

---

## 2. Evidence Synthesis by Theme

### 2.1 Mind Maps vs. Concept Maps vs. Dual-Coded Graphic Organisers vs. Knowledge Organisers

In UK schools, "mind map," "concept map," and "knowledge organiser" are frequently used interchangeably, yet they represent distinct visual grammars with very different empirical track records and disciplinary fits for history.

| Dimension | Radiant Mind Map (Buzan Tradition) | Propositional Concept Map (Novak & Cañas) | Dual-Coded Graphic Organiser (Caviglioli / Mayer) | UK Knowledge Organiser (Tabular / Boxed A4) |
| :--- | :--- | :--- | :--- | :--- |
| **Core Topology** | Single central image/topic radiating outward in a strict hierarchical tree. | Directed network (general-to-specific hierarchy plus cross-links across branches) anchored to a Focus Question. | Four canonical spatial structures: Define/Hierarchy, Compare, Sequence/Continuum, and Cause–Effect. | Static grid of summary tables, key dates, definitions, and facts on a single A4 page. |
| **Edge Semantics** | Unlabelled curved branches carrying isolated keywords. | Labelled linking verbs/phrases creating explicit propositions (`A — verb → B`). | Spatial grammar (alignment, containment, proximity, arrows) carries meaning without decorative clutter. | No explicit connectors; relies on tabular grouping and headings. |
| **Empirical Evidence Base** | Modest, narrow base. Farrand et al. (2002, *n* = 50 medical students) measured a 10% 1-week factual recall gain (95% CI: −1% to 22%, borderline; 15% if motivation equalised), accompanied by lower student motivation without sustained training. | Strongest meta-analytic support: Nesbit & Adesope (2006, 55 studies: *g* = 0.82 constructing, *g* = 0.37 studying); Schroeder et al. (2018, 142 effect sizes, *n* = 11,814: overall *g* = 0.58; constructing *g* = 0.72; studying *g* = 0.43; >4 weeks *g* = 0.72). | Fiorella & Mayer (2015/2016) report median *d* = 0.62 for mapping (39 tests) and *d* = 1.07 for graphic organisers across 8/8 tests; Mayer's multimedia principle averages *d* = 1.35 when visuals clarify structure rather than decorate. | Widely adopted in English schools for self-quizzing and specifying core knowledge, but lacks dedicated RCTs isolating A4 knowledge organisers from the retrieval routines built around them. |
| **Fit for UK History Disciplines** | Weak for multi-causal webs, change/continuity, and thematic factor interaction; promotes flat listing. | High fit for multi-causal reasoning, thematic factor synthesis, and AO2/AO4 relational argument. | High fit for aligning geometry to second-order concepts—notably separating chronological sequence from causation. | Useful for AO1 fingertip vocabulary and dates, but risks Ofsted's "isolated facts" pitfall when detached from narrative and enquiry. |
| **Architectural Verdict** | Retire rigid radiant-tree constraint; keep short keyword labels and chunking. | Adopt as semantic core: Focus Questions, labelled propositions, cross-links, and 15–25-node focal scope. | Adopt as spatial grammar: genre-specific topologies with zero decorative clipart. | Embed as companion reference: concise AO1 Evidence Drawer and print footer, never a monolithic text wall. |

Two moderators in the concept-mapping literature carry direct consequences for platform design. First, Schroeder et al. (2018) found that concept mapping produced a large effect (*g* = 0.72) when learners sustained map use for more than four weeks, while noting large effects for studying maps among secondary (*g* = 1.24, *k* = 4) and intermediate students (*g* = 0.82, *k* = 7) despite small sub-group sample sizes. Second, the EEF (2021) warns that when pupils with low prior knowledge attempt blank-slate concept mapping, the dual burden of parsing unfamiliar historical material and inventing spatial layout triggers cognitive overload—making teacher-generated maps or Novak & Cañas's partially completed "expert skeletons" more effective during initial schema formation. History-specific classroom evidence reinforces this balance: a controlled classroom discourse study (*n* = 20 secondary students studying 19th-century imperialism) found that completing semi-empty concept maps provoked significantly more causal explanation, argumentation, and use of historical and metahistorical concepts than collaboratively writing a summary.

### 2.2 Resolving the Retrieval vs. Concept Mapping Debate for GCSE Transfer

Any revision engine centred on concept maps must reconcile positive meta-analyses with the decisive retrieval-practice challenge posed by Jeffrey Karpicke and Janell Blunt. In *Science* (2011), Karpicke and Blunt showed that open-book elaborative concept mapping yielded substantially weaker 1-week delayed retention than free-recall retrieval practice on both verbatim and conceptual inference items (*M* = 0.67 vs. 0.45, *d* = 1.50), and even when the final criterion test required constructing a concept map from memory (*d* = 1.01), with 101 of 120 undergraduates (84%) performing better after retrieval practice. Notably, learners displayed a strong metacognitive illusion: they predicted that open-book concept mapping would match or beat retrieval practice because manipulating visible text feels fluent and productive.

Following methodological critiques of Karpicke and Blunt (2011) by Mintzes et al. (2011), four follow-up studies resolved the apparent contradiction and established the exact instructional sequence required for GCSE History transfer:

1. **Closed-Book Retrieval-Based Concept Mapping (Blunt & Karpicke, 2014):** Demonstrated that when students constructed concept maps from memory (closed-book retrieval-based concept mapping), long-term retention on both verbatim and inference questions equalled paragraph free-recall retrieval, and both substantially outperformed additional study; moreover, importance ratings showed that learners building maps from memory preferentially selected the more central macro-level ideas from the text.
2. **Retiring Open-Book Copying (O'Day & Karpicke, 2021):** Established that bolting 10–20 minutes of open-book concept mapping onto free-recall retrieval added zero learning benefit over retrieval alone—and in Experiment 1 retrieval alone actually outperformed the combined condition on final free recall (*d* = 0.53) despite consuming far less study time. Open-book copying therefore wastes revision time and must be retired as a primary study mode.
3. **The CM → PW Sequencing Advantage (Ortega-Tudela et al., 2019; Lechuga et al., 2024):** Uncovered a crucial sequencing effect across both undergraduates and a naturalistic high-school sample (*N* = 60): performing closed-book concept mapping first and paragraph free-recall immediately afterward (`CM → PW`) significantly outperformed the inverse order (`PW → CM`) on a 2-week delayed test. Crucially, mediation analysis in the 2024 high-school study showed opposing direct and indirect effects—concept mapping first yielded a lower initial retrieval proportion (*M* = 0.24 vs. 0.34 in Trial 1), dampening the raw total effect, yet once practice success was accounted for, starting with spatial concept mapping produced a significant direct delayed advantage. Retrieving a relational map before writing prose foregrounds semantic links and macro-structure, priming a better organised paragraph retrieval strategy—provided learners receive enough structural scaffolding to keep initial retrieval success high.
4. **Guided Retrieval Skeletons for Younger & Lower-Prior-Knowledge Learners (Karpicke et al., 2014):** Confirmed that younger learners struggle severely with unguided recall (~10% recalled) and unguided concept mapping (~20% even open-book), whereas partially completed concept maps and relational question maps enabled successful retrieval and beat repeated studying. For KS2, KS3, and SEND/Foundation GCSE learners, guided retrieval skeletons are non-negotiable.

### 2.3 Cognitive Load, Working-Memory Ceilings, Visual Grammar & Lethal Mutations

Under Sweller's Cognitive Load Theory, a 500-node tree injects extreme extraneous load through visual search, split attention, and simultaneous element interactivity. Nelson Cowan (2001, 2010) established that human working memory maintains roughly 4 meaningful chunks (typically 3–5) within the focus of attention, while Novak and Cañas (2008) note that working memory handles relationships among only two or three concepts at a time, recommending 15–25 concepts per focal concept map and warning that more than 30 becomes unreadable. Simultaneously, Slava Kalyuga's Expertise Reversal Effect (2003, 2009) demonstrates that dense scaffolds and pre-filled relational cues that help novices can hinder more knowledgeable learners by imposing redundant processing.

Richard Mayer's Cognitive Theory of Multimedia Learning (2020/2021) translates these memory constraints into strict SVG visual grammar. The **Coherence Principle** (median *d* = 1.66 in lab experiments removing interesting but irrelevant text, photos, or clips; decorative illustrations scoring *d* < 0.00 in Levin, Anglin, & Carney, 1987) bans decorative icons and quirky clipart—precisely the "lethal mutation" of dual coding flagged in EEF (2021). The **Spatial Contiguity Principle** requires every linking verb to sit directly on or immediately next to its connecting edge rather than in a side legend or hover-only panel, preventing split-attention eye sweeps. The **Signaling** and **Segmenting** principles mandate restrained visual highlighting and learner-paced progressive disclosure (`Overview → Branch Focus → Evidence Drawer`) rather than rendering an entire specification at once.

Perception and accessibility standards tighten these ceilings further. Colin Ware (2004, 2020) shows that reliable preattentive categorical discrimination degrades beyond 5–6 colour hues (with 6–12 widely spaced hues representing the absolute upper limit) and that hue discriminability drops on small shapes. Under WCAG 1.4.1 (Use of Color) and the BDA Dyslexia Friendly Style Guide (2023), hue can never be the sole carrier of category identity, red–green pairs must be avoided for colour-vision deficiency, and typography must prioritise clean sans-serifs and generous spacing. As summarised in UK dyslexia typography guidance citing Zorzi et al. (2012, *PNAS*, *n* = 94 Italian and French dyslexic children aged 8–14), wider inter-letter and inter-word spacing boosted reading speed by ~20% and roughly halved errors, whereas specialist "dyslexia fonts" such as Dyslexie and OpenDyslexic show no consistent objective reading-speed advantage over plain sans-serifs.

| Visual / Cognitive Parameter | Evidence-Based Cap / Specification | Empirical & Standards Grounding |
| :--- | :--- | :--- |
| **Visible Nodes (Desktop Focal Map)** | 15–25 nodes (hard ceiling 30); whole unit split into 1 Course Spine + per-Key-Topic sub-maps. | Novak & Cañas (2008) 15–25 concept guideline (>30 unreadable); CLT extraneous-load control. |
| **Visible Nodes (390px Mobile Viewport)** | 4–6 sibling/chain cards without vertical scroll (`390×844px` → `624px` usable canvas; `72px` card + `32px` labelled link = `104px/item`). | Cowan (2001, 2010) 4±1 chunk capacity; BDA `16px` screen minimum & WCAG 2.2 AA `≥44px` (`48px` recommended) touch targets. |
| **Branching Factor per Parent** | 2–4 children (hard ceiling 5; KS2 ceiling 3). | Cowan working-memory limit (3–5 chunks); Gestalt proximity/grouping clarity. |
| **Node Label Length** | 3–8 words (`≤48 chars` desktop/print; `≤34 chars` mobile; max 2 wrapped lines). Longer factual detail moves to an expandable Evidence Drawer. | Prevents prose-in-bubbles copying; preserves crisp propositions; ensures `12pt` print box legibility. |
| **Categorical Colour Coding** | 4–5 hues max per map, widely spaced, no red–green/pink pairs; paired with redundant encoding (border stroke pattern, corner glyph shape, monochrome hatching). | Ware (2004/2020) 5–6 preattentive hue cap; BDA (2023) colour-blindness rule; WCAG 1.4.1. |
| **Typography & Spacing (BDA 2023)** | Plain sans-serif (`Open Sans`, `Arial`, `Verdana`, `Calibri`); `16–19px` screen / `12–14pt` print; headings `≥20%` larger; `1.5` line spacing; expanded letter spacing (~35% average letter width) with inter-word spacing `≥3.5×` inter-letter; left-aligned; bold only for emphasis (no italics, underlining, or ALL CAPS continuous text). | BDA Dyslexia Friendly Style Guide (2023); Zorzi et al. (2012) spacing effect. |
| **Canvas Background & Contrast** | Light, non-stark-white screen canvas (warm cream/off-white `#FAF8F4` or `#F8F7F2`) with dark charcoal text (`#1A1D21`) maintaining high foreground-to-background contrast per WCAG and BDA guidance. | BDA (2023): dark coloured text on a light, non-white single-colour background with zero background patterns. |
| **Simultaneous Cross-Links Displayed** | 0 on resting overview (badge-only `↗n`); 2–6 max when a Node, Factor Lens, or Exam Lens is active. | Purchase (1997/2002): edge crossings are the primary degrader of graph comprehension. |

To prevent **lethal mutations**—practices severed from their cognitive-science foundations—the engine must systematically engineer out five recurring school mind-map anti-patterns:
1. **The 500-node wall of pills**, which turns spatial schema building into frantic visual search;
2. **Unlabelled spider-webs**, which fail to force pupils to articulate how two events relate;
3. **Decorative dual coding**, where quirky clipart illustrations trigger the coherence penalty (*d* = 1.66 loss);
4. **Prose-in-bubbles copying**, where pasting full sentences into boxes defeats chunking and invites passive transcription; and
5. **Content-free generic skill trees**, which divorce second-order labels from substantive historical context, reproducing the genericism criticised by Ofsted (2023).

---

## 3. Genre-Specific Topology Blueprint (GCSE Genres, KS3 & KS2)

UK history-education scholarship underscores that progression depends on the interplay between substantive fingertip knowledge, enduring conceptual residue, and explicit second-order disciplinary frameworks. Examiner reports from 2023–2025 across Pearson Edexcel (1HI0), AQA (8145), OCR Ancient History (J198), and OCR History A/B (J410/J411) expose systematic candidate bottlenecks that map directly onto the structural blind spots of a one-size-fits-all 5-ring tree.

### Comprehensive Genre-to-Topology Blueprint

| Unit Genre & Covered Specs | Disciplinary Mental Model (UK Scholarship) | 2023–2025 Examiner & Ofsted Bottlenecks | Optimal Spatial Topology & Primary Axes | Canonical Linking-Verb Taxonomy | Unit Decomposition (Digital & Print) |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **1. Thematic Studies**<br>Edexcel 1HI0 Paper 1B (Medicine, Crime, Migrants, Warfare); AQA 8145 2A (Health, Power, Migration); OCR J410/J411 Thematic | Longitudinal change, continuity, pace, extent, and turning points across ~800–1,000 years (Foster, 2021; Dawson: sense of period and chronological scale). | **AQA 2A (2025):** Level 4 requires developed links between factors woven throughout (e.g., government funding individuals while individuals supply evidence prompting legislation), not bolted-on conclusions; June 2025 exam analyses also flag topic drift (surgery vs. public health) and Level 3–4 caps if fewer than 2 of 4 specification parts are evidenced.<br>**Edexcel 1B (2024/25):** Q3 Similarity/Difference fails when only one period is evidenced (especially on similarity); Q5/Q6 require 3 distinct content aspects and sustained judgement, with fewer than 3 aspects noted as capping Paper 1/2B essays at 11/16. | **2D Era × Factor Swimlane Matrix** (horizontal axis = 4 specification eras with period-characteristic headers; vertical swimlanes = 4–5 recurring factors such as Government, Science/Tech, War, Religion/Attitudes, Individuals). | *accelerated, stalled, persisted despite, transformed, funded, legitimised, overturned, mirrored* | 1 Course Spine (4 Eras × Core Change Arc) + 4 Per-Era Maps (20–26 nodes each) + On-Demand Factor Strip (single factor across all 4 eras). |
| **2. Period Studies**<br>Edexcel 1HI0 Paper 2P (Cold War, American West, Middle East); AQA 8145 1A (Germany 1890–1945, America 1920–73); OCR J198 (Persia, Foundations of Rome) | Unfolding narrative of 50+ years uniting sequence, turning points, causation, consequence, and relative significance (Lee & Shemilt, 2009: breaking "one-way streets"). | **Edexcel P3/P4 (2023/24):** Q2 Narrative Account (8m) stalls in Level 2 when pupils list chronological events without analytical linkage language joining beginning → middle → end; Q3 Importance (2×8m) describes events instead of explaining what difference they made.<br>**AQA 1A (2023):** Chronological narration of 1919–23 Weimar instead of explaining how economic shocks created political instability.<br>**OCR J198 (2023/25):** Confusing battle/reign chronologies; dismissing Cambyses as "only conquering Egypt". | **Directed Causal-Narrative Spine** (left-to-right chronological backbone of 3–4 phase anchors, with domino causal arcs above the spine and paired Consequence / "What Difference Did It Make?" cards anchored directly beneath each turning point). | *triggered, provoked, escalated, led directly to, destabilised, reshaped relations, backfired by, paved the way for* | 1 Overarching Narrative Spine (3 Key Topics) + 3 Phase Chain Maps (18–24 nodes each, visually separating Causes → Event → 2 Distinct Consequences). |
| **3. British & Modern Depth Studies**<br>Edexcel 1HI0 Paper 2B (Elizabeth, Normans, Henry VIII, Richard & John) & Paper 3 (Weimar/Nazi, USA, Russia, Mao); AQA 1B & 2B; OCR J198 (Alexander, Cleopatra) | High-resolution concurrence across ~15–50 years: interlocking political, social, economic, and ideological causal webs (Chapman, 2003), plus evidential and historiographical debate. | **Edexcel Paper 3 (2023):** Q1 paraphrases or adds outside knowledge; Q2 wastes time prioritising (unrewarded) or drifts outside timeframe; Q3(a) isolates content/provenance/context; Q3(c) speculates on publication date instead of differing source selection; Q3(d) examines only one interpretation or treats historians as biased primary sources.<br>**AQA 1B/2B (2025):** Chronological conflation (Armada to enthrone Mary Queen of Scots); Iraq 2003 causes written instead of results; Q1 "omission fallacy" and author-bias critiques.<br>**OCR J198 (2024/25):** Sweeping "Augustan propaganda / Roman xenophobia" tropes; confusing archaeological and literary evidence. | **Convergent Causal Web + Dual-Track Interpretation Split** (central Enquiry/Crux node fed by 3–4 converging thematic clusters showing mutual reinforcement; dedicated lower Evidence & Debate Dock linking Interpretation 1 vs. Interpretation 2 directly to the specific nodes and sources each historian weights). | *enabled, compounded, entrenched, alienated, exploited, legitimised, challenged by, corroborated by* | 1 Depth Overview (4 Key Topics) + 4 Enquiry Web Maps (20–26 nodes each) + Source/Interpretation Bridge Cards attached directly to relevant nodes. |
| **4. Historic Environments**<br>Edexcel 1HI0 Paper 1A (Western Front, Whitechapel, Notting Hill, Blitz); AQA 8145 2B Q4 (e.g., Durham Cathedral, Hardwick Hall); OCR J411 History Around Us | Grounding national historical developments in specific physical fabric, location, design, function, people, and contemporary archival records. | **Edexcel 1A (2024):** Q1 loses marks when supporting detail mismatches the named feature; Q2(b) Follow-up fails to name a specific archive or link it to the enquiry question.<br>**AQA 2B Q4 (2025):** Generic site description; confusing Durham Cathedral's religious role with Durham Castle's military function; reducing Hardwick Hall to a mono-causal "need to impress" rather than contrasting factors.<br>**OCR J411 (2024):** Bleeding across wrong time periods when one phase is specified (zero credit). | **Site-Anchor Radial / Layered Map** (central physical site node with time-locked phase tabs; inner ring = concrete Physical Features [Location, Design, Structure, Function]; outer ring = Wider Historical Drivers and Linked Contemporary Source Archives with Follow-Up Enquiry paths). | *exemplifies, protected against, displayed, funded by, documented in, reveals, contrasts with* | 1 Single-Sheet Site Master Map (A3: 22–28 nodes) + 1 Source-to-Archive Follow-Up Matrix (A4: 12–16 source–question–archive triads). |
| **5. Key Stage 3 Enquiries**<br>(Ages 11–14, National Curriculum) | Building connected chronological frameworks, recurring substantive concepts (power, trade, empire, revolution), and authentic disciplinary enquiry—avoiding premature GCSE exam drilling (Ofsted, 2023; Fordham). | **Ofsted (2023):** Nearly half of schools asked pupils to evaluate sources or make complex judgements before securing substantive knowledge; pupils mistakenly thought historians' main job is spotting "bias" or labelling primary vs. secondary; assessment often checked isolated facts rather than connected schemas. | **Enquiry-Led Concept Hub** (single historical Enquiry Question at top; 3–4 thematic or chronological narrative clusters below; Substantive Concept Bridges tagging recurring phenomena like authority, migration, or trade across KS3 units). | *caused, changed, continued because, reveals, challenged, connected to* | 1 Single-Sheet Enquiry Map per unit (A4 or A3: 14–20 core nodes; clear separation of Core Knowledge from optional Hinterland drawer). |
| **6. Key Stage 2 Enquiries**<br>(Ages 7–11, Primary National Curriculum) | Concrete-to-abstract scaffolding: vivid stories, human decisions, artefacts, sense of period beyond mechanical timeline ordering, and guided partial-skeleton retrieval (Cooper, 1998; Ofsted, 2023; Karpicke et al., 2014). | **Ofsted (2023):** Overemphasis on basic timeline sequencing at the expense of sense of period and "big stories" (e.g., development of cities/trade); presentist questions ("Were Viking punishments fair?").<br>**Karpicke et al. (2014):** Unguided recall and open mapping fail sharply with children unless heavily scaffolded. | **Story-to-Concept Progressive Ladder** (left-to-right 3–4 step concrete human narrative or Life in Period pillars in 14pt BDA type, feeding upward into 2–3 simple recurring concept pills such as *settlement*, *rulers*, *trade*, *beliefs*). | *led to, helped, made, used for, changed how, stayed the same* | 1 Single-Sheet Story Map (A3 at 14pt BDA: 10–16 nodes max; zero exam tags; paired with wide-ruled 10mm guided blurt sheet). |

Two cross-specification architectural adaptations ensure complete multi-board fidelity without bloating the core topologies:
1. **OCR Ancient History (J198) Embedded Evidence Anchors:** For depth studies (*Alexander the Great*, *Cleopatra*), where candidates must integrate ancient literary authors (Arrian, Plutarch) and archaeological evidence directly inside 20-mark essays rather than answering separate AO3/AO4 sub-questions, the Depth Study topology supports an `evidenceAnchor` object on every substantive node explicitly tagged `ancient_literary` or `archaeological` alongside comparative author-perspective notes.
2. **Core Knowledge vs. Hinterland Drawer (Ofsted, 2023):** Only core nodes render on the primary SVG canvas and printed study maps, while rich biographical and period-colour hinterland narratives (supporting Foster's "compressing and rendering" approach) reside inside the collapsible Detail Drawer—protecting the 15–25-node working-memory cap without sanitising the past into dry bullet points.

---

## 4. Interactive Digital UX, Synoptic Cross-Links & Active-Recall Modes

### 4.1 Solving the Synoptic Cross-Link Problem Without Spaghetti Clutter

Helen Purchase's empirical graph-aesthetics research established that edge crossings degrade human graph comprehension more severely than any other layout flaw, compounded by edge bends and acute crossing angles; once a graph exceeds `3|V| - 6` edges, crossings become mathematically unavoidable. Although Danny Holten's (2006) Hierarchical Edge Bundles reduce visual clutter in dense hierarchies by routing adjacency links along shared B-splines, subsequent empirical and information-theoretic evaluations demonstrate that bundling introduces **illusion edges** and relational ambiguity—observers cannot reliably determine whether two nodes share a direct link or merely traverse a shared visual corridor. In GCSE History, an ambiguous bundled corridor linking Stresemann's Dawes Plan to Nazi electoral breakthroughs would actively seed historical misconceptions.

The engine resolves this trade-off through Ben Shneiderman's (1996) Visual Information-Seeking Mantra (*"Overview first, zoom and filter, then details-on-demand"*) operationalised as a **Clean Spine + Selective Analytical Lens** model:
- **Resting Overview:** Renders **zero** cross-link arcs, displaying only the genre's clean structural backbone (15–25 nodes) with compact node badges (`↗3`) signalling latent synoptic connections.
- **Single-Node Spotlight:** Clicking any individual node dims unrelated nodes to `18%` opacity and draws only that node's 1–4 cross-links as distinct cubic Bézier arcs routed through outer gutter channels (maximising intersection angles) with spatially contiguous Woodcock/Chapman verb pills directly on each curve.
- **Deterministic Lens Bar:** Above the canvas, offers 4–6 **Factor Lenses** (e.g., *Government*, *War*, *Science & Tech*) that illuminate every matching node across all eras alongside 2–6 curated cross-factor arcs—directly modelling AQA Paper 2A Level 4 factor interweaving—plus board-specific **Exam-Question Lenses** (*Edexcel 12m Causation Route*, *Edexcel 8m Narrative Chain*, *AQA 16m Factor Interplay*, *Edexcel Q3d Debate*) that spotlight a 3–5-node pathway with its AO1–AO4 checklist.

### 4.2 Five Deterministic Zero-LLM Active Generation & Exam-Transfer Modes

To displace passive branch-unfolding and promote genuine transfer into GCSE extended writing without any runtime AI grading, every unit JSON powers five deterministic interactive modes anchored in Fiorella & Mayer's Select–Organise–Integrate model and retrieval-based concept-mapping findings:

| Interactive Mode | Cognitive & Historical Mechanism | Deterministic Client-Side Mechanics (Zero LLM) | Target Exam Bottleneck Resolved |
| :--- | :--- | :--- | :--- |
| **1. Guided Retrieval Blurt → Prose Handoff** | Closed-book spatial retrieval before paragraph recall (Blunt & Karpicke, 2014; Lechuga et al., 2024 `CM → PW` advantage). | Masks selected branches/children into blank prompt cards. Pupil recalls key content (typed scratchpad or paper sheet), clicks Reveal & Self-Check using three calm states (*Recalled*, *Partially Recalled*, *Missed*—no punitive scoring), then immediately unlocks a **1-Paragraph Transfer Prompt** anchored to those retrieved nodes. | Breaks the open-book fluency illusion and directly channels spatial recall into AO1/AO2 extended writing. |
| **2. Causal-Bridge & Linking-Verb Repair** | Linguistic release of conceptual reasoning (Woodcock, 2005); propositional precision (Novak & Cañas, 2008). | Displays two linked nodes with a blanked connector pill. Pupil selects the most historically accurate linking verb from 4 deterministic options (e.g., *triggered* vs. *persisted despite* vs. *prevented* vs. *copied*) and reads pre-authored disciplinary feedback explaining why that verb fits. | Directly fixes Edexcel Q2 Narrative Account chronological listing and AQA Level 2–3 isolated factor paragraphs. |
| **3. Exam-Route Essay-Plan Builder** | Structural essay planning constrained by explicit exam-board mark-scheme mechanics. | Pupil picks an exam prompt preset, then taps canvas nodes to assemble a 3-Aspect Plan (or ≥2 Era Plan for AQA Thematic). Deterministic validation checks: (a) ≥3 distinct aspects / ≥2 eras, (b) ≥1 active cross-link joining factors, and (c) ≥1 counter-argument node. Exports a copyable/printable bulleted essay plan. | Prevents <3 aspect caps on Edexcel (11/16), single-period caps on AQA 2A, and descriptive narrative with bolted-on conclusions. |
| **4. "Prune to the 5 Decisive Nodes" & Counterfactual Test** | Causal prioritisation and counterfactual testing (Chapman, 2003; Lee & Shemilt, 2009). | Presents a 15–20-node causal web and asks the pupil to deactivate all but the 5 most decisive nodes for the Focus Question, then toggle any node "OFF" to inspect a pre-authored Counterfactual Cascade showing which downstream links weaken. Compares pupil's selection against an annotated Historian's Synthesis. | Elevates pupils from flat multi-causal lists to sustained Level 4 relative-importance judgements. |
| **5. Claim → Complicate & Evidence Anchor** | Evidential weighting and historiographical contestation (Counsell, 2011; Lee & Shemilt, 2004). | Presents a core historical claim or Interpretation A view and challenges the pupil to click 1–2 nodes or primary/ancient sources that corroborate and complicate it. Deterministic feedback explains how historians reach differing conclusions by weighting different evidence rather than generic "bias." | Directly targets Edexcel Paper 3 Q3(c)/(d), AQA 2B Q1 ("How convincing"), and OCR J198 source-embedded essays. |

### 4.3 Scaffold Fading, Multi-Surface Adaptation & Ethical Restraint

To respect Kalyuga's Expertise Reversal Effect, every active mode provides a non-stigmatising **Support Slider** (`Guided → Standard → Independent`) that systematically fades structural cues:
- **Guided (SEND / Foundation / KS2):** Leaves `60%` of anchor/parent nodes visible (implementing Karpicke et al.'s 2014 partially completed skeleton), narrows Linking-Verb Repair to 3 choices, defaults to `18px` BDA spacing with optional read-aloud audio, and keeps the Hinterland Drawer collapsed.
- **Standard (Core KS3 / Grade 4–6 GCSE):** Leaves `30%` spine anchors visible, enables 4-option Verb Repair, and displays live Essay-Route rubric prompts (e.g., *"Select one node from an earlier era"*).
- **Independent (Grade 7–9 GCSE):** Reveals only `10–15%` Focus-Question anchors, requires unprompted blurt + cross-link identification, defers Essay-Route checks until post-submission self-audit, and unlocks *Prune to 5* and *Claim → Complicate* presets.

Across the three required delivery surfaces, the deterministic renderer adapts geometry without altering curriculum truth:
- **Classroom Interactive Whiteboard (IWB Mode):** A single toggle strips chrome, scales typography to `24–32px` for back-of-room visibility, enables Step-by-Step Teacher Reveal (unveiling one branch or causal link per tap during live modelling), and adds a Blank-Verb Pause for whole-class cold-calling.
- **Desktop (`≥1024px`):** The full genre-specific SVG (15–25 nodes) sits beside a collapsible `320px` Evidence & Hinterland Drawer so spatial coordinates remain stationary while reading details.
- **390px Mobile (`390×844px` logical viewport):** Never shrinks a desktop SVG into an illegible pinch-zoom canvas; instead switches automatically to a **Focus+Context Vertical Rail**. A sticky `~156px` top header holds the Lens toggle and an Ancestry Breadcrumb Strip preserving global spatial orientation, while the `624px` usable canvas renders 4–6 vertically stacked sibling or causal-chain cards (`72px` height at `16px` BDA font, `≥48px` touch target) separated by `32px` inline verb connectors (`104px` per node–link pair = max 6 visible items, matching Cowan's 4±1 working-memory limit). Tapping a card's `↗n` badge slides up a bottom sheet listing its synoptic bridges with one-tap jump-and-return navigation.

**Mandatory Ethical Restraint Protocol (Sensitive & Atrocity Units):** Informed by the Historical Association's *T.E.A.C.H.* (2007) report, UCL Centre for Holocaust Education research (Foster et al., 2016), and scholarship critiquing Holocaust role-play and perpetrator-gaze atrocity imagery (Cowan & Maitles, 2023), every unit declares a deterministic `sensitivityTier` (`"standard"` | `"sensitive"` | `"atrocity"`) alongside explicit `policyFlags`. On any `"atrocity"` unit (the Holocaust/Shoah, transatlantic slave trade, massacres such as Sand Creek or Wounded Knee, Soviet terror/famine, Harrying of the North) or tagged sensitive Key Topic within a wider specification (e.g., Nazi persecution of minorities inside Edexcel 1HI0/31 or AQA Germany), the renderer programmatically strips all countdown timers, points, streaks, XP indicators, and celebratory animations. Active-recall exercises default exclusively to calm Reflective Self-Check, role-play or *"imagine you are..."* prompts are rejected at lint time, perpetrator-taken horror imagery is banned, and node taxonomies deliberately include resistance, victim agency, and documented testimony alongside structural state mechanisms.

---

## 5. Evidence-Based A3 & A4 Landscape Print & Blurt Architecture

### 5.1 Why Whole-Course 450–650 Node Prints Fail Mathematically

Physical reprographic geometry sets hard upper limits that no styling tweak can overcome. An ISO 216 A3 Landscape sheet (`420 × 297 mm`), after subtracting `15 mm` margins (safe for UK school photocopiers with `5–8 mm` non-printable borders plus hole-punch/clip clearance) and a `26 mm` title/legend strip, leaves exactly `390 × 241 mm = 93,990 mm²` of usable area. Packing 500 nodes onto that canvas yields just `188.0 mm²` per node (`~19 × 9.9 mm` including connector gaps), compressing text to an unreadable `3.5–4.5pt`—nearly one-third of BDA's `12–14pt` floor (and at 650 nodes, area shrinks further to `144.6 mm²/node`). Write-on blurt sheets are constrained even more sharply by UK school exercise-book rulings: `8 mm` feint-ruled spacing is the UK standard for Upper KS2, KS3, and GCSE extended writing, while `10–11 mm` wide-ruled spacing supports lower/mid KS2 handwriting stamina. At `8 mm` line height and `62–72 mm` box width (2–3 lines plus an `8–9 mm` prompt header), each blurt box occupies `1,736–2,664 mm²` before accounting for connector corridors and whitespace.

### 5.2 Modular Multi-Sheet Print Pack Standard & Monochrome Reprographic Rules

Every unit must replace single-poster exports with a deterministic **Modular Print Pack** defined by `printSheets[]` inside the unit JSON:
- **Sheet 0 — The 1-Page Course Spine (A4 or A3 Landscape):** Presents `12–18` anchor nodes capturing Dawson's big-picture chronological framework alongside `3–5` master cross-links—sized to glue inside exercise-book covers.
- **Sheets 1–4 — Per-Key-Topic / Per-Era Study & Blurt Pairs:** Pair each **Completed Study Map** (`27–32` concise 2-line nodes on A3 at `12pt` BDA, `16–20` on A4 at `12pt` BDA, or `19–23` on compact `10pt` secondary A4) with a matching **Monochrome Write-On Blurt Skeleton** (`19–24` 2-line boxes or `13–16` 3-line boxes on A3 GCSE; `10–12` on A4 GCSE; `13–16` on A3 KS2 or `5–7` on A4 KS2). Crucially, every blurt skeleton prints the Focus Question, era/factor anchors, and selectively blanked linking-verb ovals alongside ruled node boxes so pupils practise recalling both AO1 facts and AO2 analytical links.
- **Thematic Add-On — A4 Factor Tracker Strip:** Thematic units additionally generate an A4 Factor Tracker Strip (`12–16` nodes following one factor across all four eras) directly supporting 16-mark essays.

All vector PDF/SVG print exports must obey four hard reprographic and BDA (2023) rules:
1. **Safe Margins:** Enforce `12 mm` minimum margins on A4 Landscape and `15 mm` on A3 Landscape to protect against UK school photocopier edge cropping and ring-binder punching.
2. **BDA Typography:** Embed plain vector sans-serif fonts (`Open Sans` or `Arial`) at `12pt` standard (`14pt` KS2/SEND A3; absolute compact secondary floor `10pt` on A4), with headings `≥20%` larger (`14.5–17pt`), `1.4–1.5` line spacing, left-aligned box text, and zero italics, underlining, or full-block capitals.
3. **1-Bit Monochrome Photocopy Survival:** Because UK departmental reprographics overwhelmingly output black-and-white toner, ban dark-filled pills with white text (which smear or clog on photocopiers). Use white or ultra-light `5–10%` tint boxes with crisp `1.5–2pt` dark charcoal strokes, encode categories redundantly via distinct border + corner-shape signatures (`solid+circle`, `dashed+square`, `double-line+triangle`, `thick left-bar+diamond`), and print write-on blurt guidelines as `0.5pt` dashed light-grey lines so handwritten blue/black ink remains high-contrast.
4. **Paper Stock Recommendation:** Include a subtle teacher print note advising matt paper thick enough to prevent show-through (and cream/pastel tinted stock where available for dyslexic learners, per BDA 2023).

---

## 6. Universal Multi-Board Data Architecture & Automated Lint Gates

### 6.1 Deterministic JSON Schema Specification (`data/mindmaps/<unitId>.json`, v2.0)

One clean declarative JSON contract per unit powers all five genre topologies, selective cross-link lenses, five active-recall modes, multi-surface rendering, ethical safeguards, and modular A3/A4 print packs across all 52 units with zero runtime LLM calls:

```json
{
  "$schema": "https://historyrevisionhub.co.uk/schemas/mindmap-v2.schema.json",
  "schemaVersion": "2.0.0",
  "meta": {
    "unitId": "edexcel-1hi0-11-medicine",
    "title": "Medicine in Britain, c1250–present",
    "board": "Edexcel",
    "specCode": "1HI0/11",
    "keyStage": "KS4",
    "genreTopology": "thematic_matrix",
    "sensitivityTier": "standard",
    "policyFlags": {
      "gamificationEnabled": false,
      "timersAllowed": false,
      "rolePlayAllowed": false
    },
    "focusQuestion": "Why did medical understanding and treatment change unevenly between c1250 and the present?",
    "examFormatTags": ["Q3_similarity_difference", "Q4_explain_why_12m", "Q5_6_judgement_16m"]
  },
  "axes": {
    "primaryAxis": [
      { "id": "era-medieval", "label": "c1250–c1500 Medieval", "periodSense": "Church authority & humoral balance", "order": 1 },
      { "id": "era-renaissance", "label": "c1500–c1700 Renaissance", "periodSense": "Scientific questioning, slow clinical change", "order": 2 },
      { "id": "era-industrial", "label": "c1700–c1900 Industrial", "periodSense": "Germ theory, public health & surgery", "order": 3 },
      { "id": "era-modern", "label": "c1900–Present Modern", "periodSense": "State healthcare, genetics & high-tech medicine", "order": 4 }
    ],
    "secondaryAxis": [
      { "id": "fac-government", "label": "Government", "colorToken": "blue", "monoPattern": "solid-circle" },
      { "id": "fac-science", "label": "Science & Tech", "colorToken": "teal", "monoPattern": "dashed-square" },
      { "id": "fac-individuals", "label": "Individuals", "colorToken": "amber", "monoPattern": "double-triangle" },
      { "id": "fac-attitudes", "label": "Attitudes & Religion", "colorToken": "slate", "monoPattern": "leftbar-diamond" },
      { "id": "fac-war", "label": "War", "colorToken": "purple", "monoPattern": "dotted-hex" }
    ]
  },
  "nodes": [
    {
      "id": "n-snow-1854",
      "tier": "core",
      "role": "event_anchor",
      "parentId": "era-industrial",
      "primaryAxisId": "era-industrial",
      "secondaryAxisIds": ["fac-individuals", "fac-science"],
      "label": "John Snow maps Broad Street cholera",
      "mobileLabel": "John Snow cholera map",
      "dates": "1854",
      "specRef": "KT3.2",
      "aoTags": ["AO1", "AO2"],
      "detailDrawer": {
        "coreFacts": [
          "Spot-mapped 1854 Soho deaths around the Broad Street pump.",
          "Removed pump handle; proved waterborne spread before Germ Theory."
        ],
        "hinterland": "Snow's findings faced scepticism from the General Board of Health, which clung to miasma until Pasteur (1861) and the Great Stink (1858) shifted consensus.",
        "evidenceAnchor": {
          "type": "primary_source",
          "citation": "John Snow, On the Mode of Communication of Cholera (1855)",
          "analyticalUse": "Shows empirical observation challenged miasma even without microscopic proof."
        }
      },
      "blurtPrompt": "What did John Snow prove in 1854, and why was uptake slow?",
      "printSheetIds": ["sheet-spine", "sheet-kt3", "sheet-fac-gov"]
    }
  ],
  "structuralEdges": [
    {
      "id": "e-ind-snow",
      "from": "era-industrial",
      "to": "n-snow-1854",
      "linkingVerb": "challenged miasma through",
      "verbCategory": "change"
    }
  ],
  "crossLinks": [
    {
      "id": "xl-snow-pha1875",
      "from": "n-snow-1854",
      "to": "n-pha-1875",
      "linkType": "factor_interplay",
      "linkingVerb": "supplied evidence prompting",
      "verbCategory": "causation",
      "lensIds": ["lens-fac-government", "lens-exam-16m-factors"],
      "rationale": "Snow's mapping combined with Pasteur's 1861 Germ Theory removed the intellectual defence of laissez-faire, accelerating compulsory sanitation under the 1875 Public Health Act.",
      "repairDistractors": ["persisted despite", "prevented", "copied directly from"],
      "boardRelevance": ["Edexcel:Q4_12m", "Edexcel:Q5_16m", "AQA:Q4_16m_factors"]
    }
  ],
  "lenses": [
    {
      "id": "lens-fac-government",
      "type": "factor",
      "label": "Government Factor",
      "nodeIds": ["n-edward-iii-1349", "n-pha-1848", "n-snow-1854", "n-pha-1875", "n-nhs-1948"],
      "crossLinkIds": ["xl-snow-pha1875", "xl-pha1848-1875", "xl-ww2-nhs"],
      "examTip": "For Level 4, explain how government interacted with science and individuals rather than treating it in isolation."
    }
  ],
  "activeModes": {
    "decisiveFiveChallenges": [
      {
        "id": "d5-industrial",
        "scopeSheetId": "sheet-kt3",
        "question": "Select the 5 decisive nodes explaining why medicine transformed after 1860.",
        "expertReferenceIds": ["n-pasteur-1861", "n-koch-1882", "n-lister-1865", "n-pha-1875", "n-snow-1854"],
        "counterfactualNotes": {
          "n-pasteur-1861": "Without Germ Theory, Lister's antiseptics and Koch's targeted vaccines lacked an explanatory mechanism."
        }
      }
    ],
    "claimComplicatePairs": [
      {
        "id": "cc-renaissance",
        "claim": "The Renaissance transformed everyday medical treatment in Britain.",
        "corroboratingNodeIds": ["n-vesalius-1543", "n-harvey-1628"],
        "complicatingNodeIds": ["n-humours-continuity", "n-great-plague-1665"],
        "synthesisNote": "Anatomical understanding advanced sharply, yet everyday treatment remained overwhelmingly humoral."
      }
    ],
    "essayRouteTemplates": [
      {
        "id": "er-16m-gov",
        "question": "'Government action was the main factor improving public health c1800–present.' How far do you agree?",
        "minDistinctAspects": 3,
        "minDistinctPrimaryAxes": 2,
        "requiresCrossLink": true,
        "requiresCounterNode": true,
        "transferParagraphPrompt": "Using your 3 selected nodes and 1 cross-link, write one analytical paragraph explaining how two factors interacted."
      }
    ]
  },
  "printSheets": [
    {
      "id": "sheet-kt3",
      "title": "KT3: Industrial Medicine (c1700–c1900)",
      "paperDefault": "A3_landscape",
      "fontPt": 12,
      "nodeIds": ["n-snow-1854", "n-pasteur-1861", "n-pha-1875"],
      "visibleCrossLinkIds": ["xl-snow-pha1875"],
      "blurtConfig": {
        "rulingMm": 8,
        "linesPerBox": 2,
        "maskedNodeIds": ["n-snow-1854", "n-pha-1875"],
        "maskedVerbEdgeIds": ["xl-snow-pha1875"]
      }
    }
  ]
}
```

Note that `crossLinks[].linkType` supports `"factor_interplay" | "causal_chain" | "interpretation_bridge" | "source_followup"` and `detailDrawer.evidenceAnchor.type` supports `"primary_source" | "ancient_literary" | "archaeological" | "modern_interpretation"`, allowing Edexcel, AQA, OCR J198, KS3, and KS2 units to share a single validated engine without board-specific forks.

### 6.2 Ten Automated CI/CD Lint & Quality Gates

Running these ten deterministic lint gates in CI against every `data/mindmaps/<unitId>.json` mathematically blocks regression across all 52 curriculum units:

| Lint Gate ID | Automated Validation Rule / Threshold | Failure Prevented |
| :--- | :--- | :--- |
| **G01 — Focal Node Budget** | Every focal desktop view and `printSheet` must satisfy `10 ≤ coreNodes ≤ 32` (`10–16` for KS2; `16–20` for A4 BDA 12pt; `27–32` max for A3 BDA 12pt). | Blocks 450–650 node visual overload and illegible printouts. |
| **G02 — Branching Factor Ceiling** | No parent node may exceed `5` direct children (`≤3` for KS2; `≤4` target for KS3/GCSE). | Enforces Cowan's 4±1 working-memory limit. |
| **G03 — Label Conciseness & Zero Truncation** | `label.length ≤ 48` chars (`≤8` words); `mobileLabel.length ≤ 34` chars (`≤5` words); regex rejects trailing ellipses (`...`) and incomplete clipped phrases. | Eliminates prose-in-bubbles copying and SVG label truncation. |
| **G04 — Mandatory Propositional Verb** | Every `structuralEdge` and `crossLink` must include a non-empty `linkingVerb` (1–4 words) drawn from an approved disciplinary lexicon (rejects vague *"relates to"*, *"linked to"*, *"about"*). | Enforces Novak propositions and Woodcock causal precision. |
| **G05 — Cross-Link Richness & Clutter Cap** | Every GCSE unit must define `≥6` valid cross-branch `crossLinks`, and no single lens or `printSheet` may activate `>6` simultaneous cross-links. | Ensures synoptic synthesis while blocking edge-crossing spaghetti. |
| **G06 — Palette & Monochrome Accessibility** | Active categorical `colorToken` count per map `≤5`; red+green simultaneous pair forbidden; every `secondaryAxis` item must specify a unique `monoPattern`. | Enforces Ware hue cap, BDA colour-blindness rule, and WCAG 1.4.1. |
| **G07 — Print Blurt Geometry Check** | Validates `maskedNodeIds.length` against paper ruling caps: A4 GCSE (`8mm × 2`) `≤12`; A4 KS2 (`10mm × 2`) `≤7`; A3 GCSE (`8mm × 2`) `≤24` (`8mm × 3 ≤16`); A3 KS2 (`10mm × 2`) `≤16`. | Guarantees pupils have usable UK-ruled space to write legibly. |
| **G08 — Specification Coverage Audit** | Cross-checks all `specRef` codes against an authoritative per-unit manifest (`spec-manifests/<unitId>.json`); fails CI if any mandatory specification point lacks a core node. | Prevents exam-specification omissions (e.g., Edexcel Q1 features or AQA site aspects). |
| **G09 — Exam-Genre Integrity Check** | Thematic units must have `≥2` Factor Lenses spanning `≥4` eras; Depth units (Edexcel P3 / AQA 2B / OCR J198) must include `evidenceAnchor` + `claimComplicatePairs`; Historic Environments must include `linkType: "source_followup"` links. | Guarantees every map targets 2023–2025 examiner bottlenecks. |
| **G10 — Ethical Safeguard Lock** | Any unit matching the atrocity-registry must declare `sensitivityTier: "atrocity"`, set `meta.policyFlags.gamificationEnabled === false`, `timersAllowed === false`, and `rolePlayAllowed === false`, and pass a regex scan rejecting role-play/empathy-simulation phrasing in prompts. | Enforces HA *T.E.A.C.H.* and UCL Holocaust Education safeguards deterministically. |

---

## 7. Verified Academic & Examiner Reference List

### A. Peer-Reviewed Cognitive Science, Multimedia Learning & Information Visualization
- Blunt, J. R., & Karpicke, J. D. (2014). Learning with retrieval-based concept mapping. *Journal of Educational Psychology*, 106(3), 849–858.
- Caviglioli, O. (2019). *Dual Coding with Teachers*. Woodbridge: John Catt Educational.
- Cowan, N. (2001). The magical number 4 in short-term memory: A reconsideration of mental storage capacity. *Behavioral and Brain Sciences*, 24(1), 87–114.
- Cowan, N. (2010). The magical mystery four: How is working memory capacity limited, and why? *Current Directions in Psychological Science*, 19(1), 51–57.
- Education Endowment Foundation (EEF). (2021). *Cognitive Science Approaches in the Classroom: A Review of the Evidence*. London: EEF.
- Farrand, P., Hussain, F., & Hennessy, E. (2002). The efficacy of the 'mind map' study technique. *Medical Education*, 36(5), 426–431.
- Fiorella, L., & Mayer, R. E. (2015). *Learning as a Generative Activity: Eight Learning Strategies That Promote Understanding*. Cambridge University Press.
- Fiorella, L., & Mayer, R. E. (2016). Eight ways to promote generative learning.
- Holten, D. (2006). Hierarchical edge bundles: Visualization of adjacency relations in hierarchical data.
- Kalyuga, S., Ayres, P., Chandler, P., & Sweller, J. (2003). The expertise reversal effect. *Educational Psychologist*, 38(1), 23–31.
- Karpicke, J. D., & Blunt, J. R. (2011). Retrieval practice produces more learning than elaborative studying with concept mapping. *Science*, 331(6018), 772–775.
- Karpicke, J. D., Blunt, J. R., Smith, M. A., & Karpicke, S. S. (2014). Retrieval-based learning: The need for guided retrieval in elementary school children. *Journal of Applied Research in Memory and Cognition*, 3(3), 198–206.
- Lechuga, M. T., Ortega-Tudela, J. M., & Gómez-Ariza, C. J. (2024). Retrieval-based concept mapping makes a difference as a retrieval practice activity: A study with high school students. *Frontiers in Education* (DOI: 10.3389/feduc.2024.1287744).
- Levin, J. R., Anglin, G. J., & Carney, R. N. (1987). On empirically validating functions of pictures in prose (cited in Mayer multimedia instruction review).
- Mayer, R. E. (2020/2021). *Multimedia Learning* (3rd ed.). Cambridge University Press.
- Mintzes, J. J., Cañas, A., Coffey, J., Gorman, J., Gurley, L., Hoffman, R., et al. (2011). Comment on "Retrieval practice produces more learning than elaborative studying with concept mapping". *Science*, 334(6055), 453.
- Nesbit, J. C., & Adesope, O. O. (2006). Learning with concept and knowledge maps: A meta-analysis. *Review of Educational Research*, 76(3), 413–448.
- Novak, J. D., & Cañas, A. J. (2008). *The Theory Underlying Concept Maps and How to Construct and Use Them* (Technical Report IHMC CmapTools 2006-01 Rev 01-2008). Institute for Human and Machine Cognition.
- O'Day, G. M., & Karpicke, J. D. (2021). Comparing and combining retrieval practice and concept mapping. *Journal of Educational Psychology*, 113(5), 986–997.
- Ortega-Tudela, J. M., Lechuga, M. T., & Gómez-Ariza, C. J. (2019). A specific benefit of retrieval-based concept mapping to enhance learning from texts. *Instructional Science* (DOI: 10.1007/s11251-018-9476-y).
- Purchase, H. C. (1997/2002). Which aesthetic has the greatest effect on human understanding?
- Schroeder, N. L., Nesbit, J. C., Anguiano, C. J., & Adesope, O. O. (2018). Studying and constructing concept maps: A meta-analysis. *Educational Psychology Review*, 30(2), 431–455.
- Shneiderman, B. (1996). The eyes have it: A task by data type taxonomy for information visualizations. *Proceedings of the IEEE Symposium on Visual Languages*, 336–343.
- Ware, C. (2004/2020). *Information Visualization: Perception for Design* (2nd–4th eds.). Elsevier.
- Zorzi, M., et al. (2012). Extra-large letter spacing improves reading in dyslexia. *PNAS* (summarised in UK dyslexia typography guidance).

### B. UK History Education Scholarship, Ofsted & Accessibility Standards
- British Dyslexia Association (BDA). (2023). *Dyslexia Friendly Style Guide*.
- Chapman, A. (2003). Camels, diamonds and counterfactuals: A model for teaching causal reasoning. *Teaching History*, 112, 46–53.
- Cooper, H. (1995). *History in Primary Schools*; Hoodless, P. (Ed.) (1998). *History and English in the Primary School: Exploiting the Links*.
- Counsell, C. (2000). Historical knowledge and historical skills: A distracting dichotomy.
- Counsell, C. (2011). Disciplinary knowledge for all, the secondary history curriculum and history teachers' achievement. *The Curriculum Journal*, 22(2), 201–225.
- Cowan, P., & Maitles, H. (2023). 'Students are left with a skewed view of the Holocaust': Can role-play and simulation help in developing Holocaust learning and understanding?
- Dawson, I. (2004). Time for chronology? Ideas for developing chronological understanding. *Teaching History*, 117; Dawson, I. (2008) on thematic studies.
- Fordham, M. Knowledge and language: Being historical with substantive concepts. In *MasterClass in History Education* (pp. 43–58).
- Foster, R. Historical change: In search of argument. In *MasterClass in History Education* (pp. 5–22); Foster, R. (2021). Does it matter who Vesalius's favourite lecturer was? *Teaching History*, 182, 20–30; Foster, R. (2023). 'Compressing and rendering': Using biography to teach big stories. *Teaching History*, 190, 62–75.
- Foster, S., Pettigrew, A., Pearce, A., et al. (2016). *What Do Students Know and Understand About the Holocaust? Evidence from English Secondary Schools*. London: UCL Centre for Holocaust Education.
- Historical Association / DfES. (2007). *Teaching Emotive and Controversial History 3–19 (T.E.A.C.H.)*.
- Lee, P., & Shemilt, D. (2003). A scaffold not a cage: Progression and progression models in history. *Teaching History*, 113, 13–24.
- Lee, P., & Shemilt, D. (2004). 'I just wish we could go back into the past and find out what really happened': Progression in understanding about historical accounts. *Teaching History*, 117, 25–31.
- Lee, P., & Shemilt, D. (2009). Is any explanation better than none? Over-determined narratives, senseless agencies and one-way-streets in students' learning about cause and consequence in history. *Teaching History*, 137, 42–49.
- Nair, S. M., & Narayanasamy, M. (2017). Collaborative concept mapping in secondary history (Malaysia).
- Ofsted. (2021). *Research Review Series: History*.
- Ofsted. (2023). *Rich Encounters with the Past: History Subject Report*.
- Stoel, G. L., van Drie, J. P., & van Boxtel, C. (2017). Explicit causal reasoning and concept mapping in secondary history.
- Woodcock, J. (2005). Does the linguistic release the conceptual? Helping Year 10 to improve their causal reasoning. *Teaching History*, 119, 5–14.

### C. UK GCSE Examiner Reports (2023–2025)
- **AQA (8145):** Report on the Examination — GCSE History `8145/1A` (Period Studies, June 2023 & June 2025); `8145/1B` (Wider World Depth Studies, June 2025); `8145/2A` (Thematic Studies, June 2023, June 2024 & June 2025); `8145/2B` (British Depth Studies & Historic Environment, June 2024 & June 2025).
- **Pearson Edexcel (1HI0):** Examiners' Reports — `1HI0/10` (Crime & Whitechapel, June 2024); `1HI0/11` (Medicine & Western Front, June 2023 & June 2025); `1HI0/12` (Warfare & London WWII, June 2024); `1HI0/P3` (American West, June 2024); `1HI0/P4` (Superpower Relations & the Cold War, June 2023); `1HI0/31` (Weimar & Nazi Germany, June 2023); GCSE History Exam Insights Presentations (2023 & 2024); supplemented by June 2025 Edexcel/AQA 16-mark examiner-report technique synthesis.
- **OCR (J198, J410, J411):** Examiners' Reports — `J198/01` (Greece & Persia, Summer 2023 & Summer 2025); `J198/02` (Rome & its Neighbours, Summer 2024 & Summer 2025); `J410/09` (Power, Monarchy & Democracy, Summer 2024); `J411/11` (The People's Health & Norman Conquest, Summer 2023); `J411/21` (History Around Us, Summer 2024).

---

## 8. Platform Integration, Lean Scope & Single-Source-of-Truth Addendum

> **Added:** 2026-12-12 | **Purpose:** Translates the research blueprint above into a duplication-free, high-ROI product architecture calibrated specifically to The History Revision Hub's existing ecosystem.

### 8.1 Ecosystem Boundary: The Mind Map's Single Irreplaceable Job

Because The History Revision Hub already ships specialist engines for lesson-level dual coding (`visual_organiser_engine.js`), chronological causal sequencing (`universal_living_timeline.js` + `causal_bridge_modal.js`), atomic specification checklists & RAG micro-quizzing (`spec_explorer_mindmap.js`), primary-source/interpretation comparison (`cross_archive_modal.js` + `historians_cut_modal.js`), and timed exam writing (`gcse_exam_spec_hub.js` + `mobile_exam_trainer.js`), **the Mind Map Studio must NOT rebuild competing mini-games**.

Instead, the Mind Map Studio owns **four unique, high-value jobs** and deep-links cleanly to existing tools for everything else:

| Capability | Status in Hub v3 | Rationale |
| :--- | :--- | :--- |
| **1. Whole-Key-Topic & Cross-Era Spatial Synthesis (`15–25` nodes)** | **KEEP (Core)** | Only tool showing how lessons, factors, and centuries interlock on a single visual canvas. |
| **2. Selective Factor & Exam-Question Lenses (`2–6` active cross-links)** | **KEEP (Core)** | Models AQA Level 4 factor interweaving, Edexcel Q2 narrative chains, and Q3/16m synoptic routes on demand without spaghetti clutter. |
| **3. Live RAG Confidence Heat-Map (`spec_status_store.js`)** | **ADD (High-ROI)** | Projects each pupil's existing Red / Amber / Proven Green specification status directly onto map nodes, turning the diagram into a live Year 11 diagnostic radar. |
| **4. IWB Classroom Reveal, Clean Blur-Recall & Modular A3/A4 Blurt Prints** | **KEEP (Core)** | High commercial & classroom demand for Year 11 revision lessons (1-Page Course Spine + per-Key-Topic Completed A3 Poster & 1-Bit Monochrome A3/A4 Write-On Blurt Sheets). |
| **5. Exam-Route Essay-Plan Highlighting → Jump to Exam Trainer** | **KEEP (Lean)** | Highlights 3-aspect / ≥2-era essay routes on the map, then opens our existing `mobile_exam_trainer.js` WAGOLL/question drawer rather than duplicating a prose editor. |
| *Causal-Bridge Linking-Verb Quiz Mode* | **CUT → Deep-Link** | Already built and calibrated inside `Causal Bridge Lab` (`causal_bridge_modal.js`); link directly from Period/Causal edges. |
| *Claim → Complicate Evidence Mini-Game* | **CUT → Deep-Link** | Already built inside `Cross-Archive Explorer` and `Historian's Cut`; link directly from Depth/Interpretation nodes. |
| *Heavy 5-Mode Interactive Graph Studio for KS2 & KS3* | **DEFER / LEAN** | KS2/KS3 already have Workbooks (centrefold mind maps), 7-Layout Lesson Organisers, Story Timelines, and Literary Companions. Prioritise **GCSE units first**; retain a lean single-sheet Story/Enquiry Map + A3 Blurt export for KS3/KS2 later. |

### 8.2 Solving the 52-Unit Maintenance Trap (Thin Overlay Architecture)

The legacy audit exposed why monolithic, hand-authored mind-map JSONs degrade at scale: 6 hand-built units stayed high quality while 15 subsequent units suffered auto-truncation and drift. To prevent regression permanently:

1. **Zero Duplicate Fact Databases:** Core factual drawers, lesson links, dates, and specification anchor statements remain owned by canonical `data/<unit>.json`, `public/data/spec_trees/<unit>.json`, and `public/data/timelines/<unit>.json`.
2. **Thin Relational Mind-Map Overlay (`data/mindmaps/<unit>.json`, `v2.0-lean`):** Each unit's mind-map file stores *only* what canonical lesson JSON does not express:
   - `meta` (`genreTopology`, `sensitivityTier`, `focusQuestion`, `board`, `specCode`)
   - `axes` (eras/phases + ≤5 factors with `colorToken` & `monoPattern`)
   - Compact `nodes[]` referencing `specRef` + `lessonIndex`/`stageIndex` with concise `label` (`≤48` chars), `mobileLabel` (`≤34` chars), and `blurtPrompt`
   - `structuralEdges[]` & `crossLinks[]` with mandatory 1–4 word `linkingVerb` and 1-sentence `rationale`
   - `lenses[]` (Factor & Exam-Question spotlights) and `printSheets[]` (Sheet 0 Course Spine + per-KT Completed/Blurt pairings).
3. **CI Drift & Truncation Lock:** `scripts/lint_mindmaps_v2.cjs` enforces `G01–G10` AND cross-verifies every `lessonIndex`, `stageIndex`, and `specRef` against the live unit/spec files on every commit.

### 8.3 Deterministic Collision-Proof Geometry & Screen vs. Print Aesthetics

1. **Fixed Semantic Grid Templates (Zero Freeform Graph Physics):** Consolidate rendering onto **three collision-proof GCSE geometric templates** (plus one lean single-sheet KS2/KS3 template later) rather than unpredictable force-directed webs:
   - **Template A — Thematic Era × Factor Swimlane Grid** (`thematic_matrix`): Fixed 4-column era header × 4–5 horizontal factor lanes; cross-links route cleanly through dedicated horizontal/outer gutter tracks.
   - **Template B — Period Directed Causal Spine** (`period_spine`): Fixed left-to-right turning-point backbone; upper lane holds causal domino arcs (`linkingVerb` pills), lower lane holds paired Consequence / *"What Difference Did It Make?"* cards.
   - **Template C — Depth / Historic Environment Hub & Split** (`depth_causal_web` / `historic_environment_site`): Fixed central Enquiry/Site crux flanked by 3–4 structured thematic/feature zones, with a clean bottom dock for **Dual-Track Interpretations** (Edexcel P3 / AQA 2B), **Ancient Literary vs. Archaeological Anchors** (OCR J198), or **Source Follow-Up Archives** (Historic Environments).
2. **Editorial Warmth on Screen, 1-Bit Monochrome in Print:** Screen canvases pair BDA-friendly warm cream (`#FAF8F4`) and crisp `16–18px` sans-serif typography with rich Hub navy/jewel-tone branch hierarchy and live RAG status rings so teenagers want to use it; **A3/A4 print exports** switch cleanly to toner-safe white/5%-tint boxes, `1.5–2pt` dark strokes, distinct monochrome border+corner shapes, `12pt` vector sans-serif, and `8mm` (`10mm` KS2) dashed write-on lines.
3. **Mobile (`390px`) Differentiation:** Because `Spec Checklist` already sits immediately beside `Mind Map` as a vertical tap-to-expand list in `gcse_exam_spec_hub.js`, mobile Mind Map will **not** duplicate a vertical spec list. Instead, each Key Topic loads as a compact, touch-pannable `15–22` node spatial mini-map with one-tap **Factor Lens**, **RAG Heat-Map**, and **Blur Recall** pills (plus a one-tap jump back to Spec Checklist for rapid list study).

### 8.4 Priority Rollout Order (GCSE-First)

1. **Wave 0 (Engine + Pilot Trio):** Build the dual-schema router + 3 collision-proof GCSE templates + RAG heat-map + A3/A4 print pack + `lint_mindmaps_v2.cjs`, verified on **3 pilot units** (1 Thematic + Historic Environment, 1 Period, 1 Depth).
2. **Wave 1 (Heal the 15 Degraded GCSE Units Immediately):** Migrate the 13 auto-truncated GCSE units and 2 legacy comma-sliced Paper 3 units (`maos_china`, `russia_soviet_union`) straight onto `v2.0-lean`.
3. **Wave 2 (Remaining GCSE + OCR J198):** Upgrade the remaining GCSE units (retiring the legacy 5-ring GCSE renderer cleanly).
4. **Wave 3 (Optional Lean KS3/KS2 Print & Overview Pass):** Upgrade KS3/KS2 to clean single-sheet visual Story/Enquiry maps + A3 Blurt sheets without GCSE exam chrome.

