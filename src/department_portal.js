/**
 * Department Portal & Disciplinary Operations Command Center
 * HistoryStep
 *
 * Houses:
 * 1. Masterplan & Unit Health Tracker Table (Visual Green/Amber/Red status)
 * 2. HistoryStep Field Manuals (Searchable SOPs with direct PDF links)
 * 3. Pedagogical Research & Evidence Hub (EEF, Ofsted, Ofqual & BDA 2023 Standards)
 * 4. Curriculum Sequences & Disciplinary Skills Progression Matrix
 * 5. Department Policies & SOWs (Marking, Feedback, Fieldwork)
 */

import { switchView } from './navigation.js';
import { DISCIPLINARY_STRANDS, YEAR_GROUPS_PROGRESSION } from './disciplinary_skills_data.js';
import { PEDAGOGY_RESEARCH_BANK } from './pedagogy_data.js';
import { SCHEMES_OF_WORK_DATA } from './scheme_of_work_data.js';
import { isVerifiedPdf } from './verified_pdf_manifest.js';
import { resolvePdfUrl } from './engine/assets.js';
import { UNIT_RESOURCES_CATALOG, isStaffModeActive } from './data/unit_resources_catalog.js';
import { getCanonicalUnitTitle } from './data/unit_titles.js';
import { SEO_UNIT_ROUTES } from './data/seo_routes.js';
import { renderSequenceView } from './curriculum_map.js';
import { getUnifiedTeacherClasses } from './engine/teacher_roster_sync.js';
import { resolvePostcardsForUnit } from './data/postcards_helper.js';

let activePortalTab = 'tracker';
let selectedSowUnit = 'medieval_england';
let guidanceSearchQuery = '';
let pedagogyCategoryFilter = 'all';
let pedagogySearchQuery = '';
let trackerStageFilter = 'all';
let trackerSearchQuery = '';

const FIELD_MANUALS = [
  {
    id: 'guide_01',
    num: '01',
    title: 'The 4-Tier Curricular Separation-of-Concerns Model',
    subtitle: 'Synchronized 1-to-1 Alignment Across Textbooks, Workbooks, Retrieval Companions & The Web App',
    category: 'Curriculum Architecture',
    badgeClass: 'badge-blue',
    summary:
      'Establishes how reusable Master Textbooks, Open-Cornell 8.5mm Pupil Workbooks, Gen-2 Slim Retrieval Companions, and the Interactive Web App work together 1-to-1 under SHA-1 prose-hash verification.',
    pdfUrl: '/history_revision_hub_guidance/Guide_01_The_Tripartite_Curriculum_Model.pdf',
    htmlUrl: '/history_revision_hub_guidance/Guide_01_The_Tripartite_Curriculum_Model.html',
    keyPoints: [
      'Master Textbooks: Pure 2-column Lora narrative anthologies (zero source boxes, vocab strips, or task clutter).',
      'Pupil Workbooks: Pure #000000 monochrome Open-Cornell 8.5mm interiors with bespoke Thinking Labs & Contrasting Artworks Centrefolds.',
      'Gen-2 Retrieval Companions & Digital Hub: Slim QR-linked recall booklets, 7-layout Visual Organisers, and Mock Exam Suites.',
    ],
  },
  {
    id: 'guide_02',
    num: '02',
    title: 'The Master Cover Engine & Commercial Customizer',
    subtitle: 'Dec 2026 Split-Column Covers, Cover Legibility Gate, Editorial Back Covers & Multi-School Hooks',
    category: 'Curriculum & Assessment',
    badgeClass: 'badge-purple',
    summary:
      'Specification for front and back workbook covers, enforcing uncropped commercial-cleared artwork, Cover Legibility Gates (>= 9.0pt Lora blurb, >= 7.5pt spec checklist), v2 GCSE / v3 KS3 Editorial Back Covers, and multi-school white-label branding.',
    pdfUrl: '/history_revision_hub_guidance/Guide_02_The_Master_Cover_Engine_and_Customizer.pdf',
    htmlUrl: '/history_revision_hub_guidance/Guide_02_The_Master_Cover_Engine_and_Customizer.html',
    keyPoints: [
      'Split-column archival covers with automated Cover Legibility Gate (check_overflows.cjs --strict).',
      'v2 GCSE Editorial Back Cover (WWW/EBI 8.5mm lines + 3-card Quick Guide) & v3 KS3 Home Read-Aloud Passport.',
      'White-label ?school=, ?logo=, and ?grading=5-band|9-1|mastery|blank customizer hooks.',
    ],
  },
  {
    id: 'guide_03',
    num: '03',
    title: 'Reprographics & Print Handbook',
    subtitle: 'Saddle-Stitch Imposition, Mirrored Margins & Pure #000000 Duplex Booklet Production',
    category: 'Print Production',
    badgeClass: 'badge-emerald',
    summary:
      'Operating instructions for school reprographics teams covering 2-up A3-to-A4 saddle-stitch imposition, single-layer mirrored margins (9mm spine / 6mm outer), pure #000000 interior ink, and exact sheet budgets across 4p–36p booklets.',
    pdfUrl: '/history_revision_hub_guidance/Guide_03_Reprographics_and_Print_Handbook.pdf',
    htmlUrl: '/history_revision_hub_guidance/Guide_03_Reprographics_and_Print_Handbook.html',
    keyPoints: [
      'Original size A4 Portrait printed 2-Up on A3 Landscape (Flip on Short Edge, 100% Actual Size).',
      'Exact multiples of 4 pages (4p–36p) with visual A3 Sheet 1–4 imposition diagram and zero blank waste pages.',
      '120–160gsm silk/matt card covers + 80–90gsm uncoated white interior stock.',
    ],
  },
  {
    id: 'guide_04',
    num: '04',
    title: 'Disciplinary Pedagogy & Research Evidence',
    subtitle: 'Institutional Foundations: EEF, Ofsted, Ofqual, DfE National Curriculum & BDA 2023',
    category: 'Evidence-Informed Pedagogy',
    badgeClass: 'badge-amber',
    summary:
      'The evidence-informed curriculum compendium grounding the platform: 5-stage enquiry narratives, explicit Tier-2/3 vocabulary instruction, zero-giveaway sentence scaffolds, Cognitive Load ergonomics, spaced retrieval isolation, and Causal Bridge Lab.',
    pdfUrl:
      '/history_revision_hub_guidance/Guide_04_Disciplinary_Pedagogy_and_Research_Evidence.pdf',
    htmlUrl:
      '/history_revision_hub_guidance/Guide_04_Disciplinary_Pedagogy_and_Research_Evidence.html',
    keyPoints: [
      'Story-first 5-stage narrative spine with Layers of Inference sources (A–E) and Class Discussion prompts.',
      'Tier-2/3 vocabulary popovers, Inline Dossiers, and Tap-Tile Summary Cloze consolidation.',
      'Zero-giveaway causal connectives + 7-Layout Visual Organiser drawers.',
      'Cognitive Load Theory & BDA 2023 ergonomics: 2-column Lora measure, Open-Cornell 8.5mm spreads, and 0px overflow gates.',
    ],
  },
  {
    id: 'guide_06',
    num: '06',
    title: 'Diagnostic Retrieval & Gen-2 QR Answer Key Engine',
    subtitle: 'Spaced Do Now 2.0, Micro-Context Deep-Links & Gen-2 Slim Retrieval Companions',
    category: 'Retrieval & Diagnostics',
    badgeClass: 'badge-blue',
    summary:
      'Architecture for spaced retrieval across screen and print: 3-mode prior-knowledge Do Now starters with non-destructive multi-tab paragraph deep-links plus Gen-2 Slim Retrieval Companions linked by per-lesson QR codes to Interactive Web Answer Keys.',
    pdfUrl:
      '/history_revision_hub_guidance/Guide_06_The_Hyperlinked_Diagnostic_Retrieval_Engine.pdf',
    htmlUrl:
      '/history_revision_hub_guidance/Guide_06_The_Hyperlinked_Diagnostic_Retrieval_Engine.html',
    keyPoints: [
      'Strict zero same-lesson recall rule across Last Lesson, Unit Interleave, and Synoptic modes.',
      'Per-lesson QR codes deep-link straight to #lesson-N on the BDA-cream Interactive Web Answer Key.',
      '28.2% paper reduction across 56 companions + separate >= 8pt printable staff Answer Key PDFs.',
    ],
  },
];

const DEPARTMENT_POLICIES = [
  {
    id: 'policy_01',
    num: '01',
    title: 'History Marking & Formative Feedback Policy (v2)',
    subtitle: 'Live Perimeter Coaching, QR Self-Scoring & Editorial Back-Cover WWW/EBI',
    category: 'Assessment & Feedback',
    badgeClass: 'badge-blue',
    summary:
      'Workload-efficient feedback routines replacing margin scribbling with live circulating coaching, Gen-2 QR Retrieval Companion self-scoring, Editorial Back-Cover WWW/EBI targets, and structured DIRT paragraph upgrades.',
    pdfUrl: '/pdfs/history_marking_and_feedback_policy_v2.pdf',
    keyPoints: [
      'Half-termly formal assessment logged cleanly on Editorial Back-Cover 8.5mm WWW/EBI lines.',
      'Live perimeter coaching + whole-school SPaG margin codes.',
      'Dedicated pupil DIRT (Dedicated Improvement & Reflection Time) with WAGOLL modelling.',
    ],
  },
  {
    id: 'policy_02',
    num: '02',
    title: 'Whole-School Curriculum Overview & Progression Map',
    subtitle: '5-Year Curriculum Sequence & Assessment Endpoints (Years 7–11)',
    category: 'Curriculum Planning',
    badgeClass: 'badge-emerald',
    summary:
      'Complete departmental curriculum narrative overview across Key Stage 3 and GCSE, mapping substantive concepts, enquiry questions, and disciplinary progression.',
    pdfUrl: '/pdfs/whole_school_curriculum_overview.pdf',
    keyPoints: [
      'Chronological coherence from AD 43 to the modern world across Key Stage 3.',
      'Deliberate conceptual bridging into GCSE Papers 1, 2, and 3.',
      'Printable single-document executive overview for curriculum review.',
    ],
  },
  {
    id: 'policy_03',
    num: '03',
    title: 'Tabular All-Through Curriculum Map (KS2–Y11)',
    subtitle: 'Term-by-Term Landscape Grid Across Objectives, Vocab, Skills, SMSC & Careers',
    category: 'Curriculum Planning',
    badgeClass: 'badge-purple',
    summary:
      'A4 landscape term-by-term tabular curriculum overview generated directly from curriculum_meta.json, mapping all 12 KS2 units, Years 7–9, and GCSE Years 10–11.',
    pdfUrl: '/pdfs/curriculum_overview_tabular.pdf',
    keyPoints: [
      'Single Source of Truth mapping directly from curriculum_meta.json.',
      'Explicit SMSC, Careers, Key Vocabulary, and Disciplinary Skills columns per unit.',
      'Clean 7-page Museum-Editorial landscape layout with 0px overflow.',
    ],
  },
  {
    id: 'policy_04',
    num: '04',
    title: 'KS3 Curriculum Outline & Progress Categories (Y7–9)',
    subtitle: 'Parent & Pupil Guide to Teaching Sequences & 5-Band Flight Paths',
    category: 'Parent & Pupil Guide',
    badgeClass: 'badge-amber',
    summary:
      '3-page A4 guide (one page per year group) setting out Year 7–9 enquiries, core vocabulary, and the five Progress Categories (Emerging to Greater Depth) aligned to GCSE flight paths.',
    pdfUrl: '/pdfs/ks3_history_curriculum_outline_and_progress_categories.pdf',
    keyPoints: [
      'Dedicated 1-page summaries for Year 7, Year 8, and Year 9 with 3-Year Chronological Arc.',
      'Transparent Progress Category criteria aligned with KS3 workbook back covers.',
      'Zero hardcoded school names for instant multi-school adoption.',
    ],
  },
  {
    id: 'policy_05',
    num: '05',
    title: 'Department Open Evening Showcase Board (A3)',
    subtitle: '4-Column Exhibition Poster with Live Mobile QR Codes',
    category: 'Public Showcase',
    badgeClass: 'badge-emerald',
    summary:
      'Museum-editorial A3 Landscape exhibition board presenting KS3, GCSE, Fieldwork & Careers, and interactive QR codes to HistoryStep across 50+ units.',
    pdfUrl: '/pdfs/history_department_open_evening_a3.pdf',
    keyPoints: [
      'Print-ready 420mm x 297mm A3 landscape exhibition poster.',
      'Live QR codes for smartphone exploration during open evenings.',
      'Multi-school ?school= white-label customizer support.',
    ],
  },
];

const UNIT_HEALTH_DATA = [
  {
    year: 'Key Stage 1',
    ks: 'Primary KS1 (Y1)',
    uid: 'ks1_toys_homes_seaside',
    name: 'Toys, Homes & Seaside Holidays (1900s–Today)',
    enquiries: '6 Lessons',
    hours: '6 Hours',
    workbookText: 'Floorbook Topic Pack',
    textbookText: '16-Page Reading-Corner Storybook',
    mapText: 'Home, Toy & Seaside Timeline',
    workbookPdf: '/pdfs/ks1_toys_homes_seaside/ks1_toys_homes_seaside_floorbook_topic_pack.pdf',
    textbookPdf: '/pdfs/ks1_toys_homes_seaside/ks1_toys_homes_seaside_storybook.pdf',
  },
  {
    year: 'Key Stage 1',
    ks: 'Primary KS1 (Y1)',
    uid: 'ks1_local_history_doorstep',
    name: 'History on Our Doorstep (1800s–Today)',
    enquiries: '6 Lessons',
    hours: '6 Hours',
    workbookText: 'Floorbook Topic Pack',
    textbookText: '16-Page Reading-Corner Storybook',
    mapText: 'Local Street, Postboxes & Maps',
    workbookPdf: '/pdfs/ks1_local_history_doorstep/ks1_local_history_doorstep_floorbook_topic_pack.pdf',
    textbookPdf: '/pdfs/ks1_local_history_doorstep/ks1_local_history_doorstep_storybook.pdf',
  },
  {
    year: 'Key Stage 1',
    ks: 'Primary KS1 (Y1)',
    uid: 'ks1_castles_and_monarchs',
    name: 'Castles, Kings & Queens (1066–Today)',
    enquiries: '6 Lessons',
    hours: '6 Hours',
    workbookText: 'Floorbook Topic Pack',
    textbookText: '16-Page Reading-Corner Storybook',
    mapText: 'Castles & Royal Palaces of Britain',
    workbookPdf: '/pdfs/ks1_castles_and_monarchs/ks1_castles_and_monarchs_floorbook_topic_pack.pdf',
    textbookPdf: '/pdfs/ks1_castles_and_monarchs/ks1_castles_and_monarchs_storybook.pdf',
  },
  {
    year: 'Key Stage 1',
    ks: 'Primary KS1 (Y2)',
    uid: 'ks1_great_fire_of_london',
    name: 'The Great Fire of London (1666)',
    enquiries: '6 Lessons',
    hours: '6 Hours',
    workbookText: 'Floorbook Topic Pack',
    textbookText: '16-Page Reading-Corner Storybook',
    mapText: 'Pudding Lane, Thames & 1666 London',
    workbookPdf: '/pdfs/ks1_great_fire_of_london/ks1_great_fire_of_london_floorbook_topic_pack.pdf',
    textbookPdf: '/pdfs/ks1_great_fire_of_london/ks1_great_fire_of_london_storybook.pdf',
  },
  {
    year: 'Key Stage 1',
    ks: 'Primary KS1 (Y2)',
    uid: 'ks1_nurses_who_changed_history',
    name: 'Nurses & Healers: Nightingale & Seacole (1854–1860)',
    enquiries: '6 Lessons',
    hours: '6 Hours',
    workbookText: 'Floorbook Topic Pack',
    textbookText: '16-Page Reading-Corner Storybook',
    mapText: 'Britain, Jamaica & Crimea Map',
    workbookPdf: '/pdfs/ks1_nurses_who_changed_history/ks1_nurses_who_changed_history_floorbook_topic_pack.pdf',
    textbookPdf: '/pdfs/ks1_nurses_who_changed_history/ks1_nurses_who_changed_history_storybook.pdf',
  },
  {
    year: 'Key Stage 1',
    ks: 'Primary KS1 (Y2)',
    uid: 'ks1_pioneers_flight_exploration',
    name: 'Pioneers of Flight & Exploration (1903–1969)',
    enquiries: '6 Lessons',
    hours: '6 Hours',
    workbookText: 'Floorbook Topic Pack',
    textbookText: '16-Page Reading-Corner Storybook',
    mapText: 'Kitty Hawk, Atlantic & Moon Flight Path',
    workbookPdf: '/pdfs/ks1_pioneers_flight_exploration/ks1_pioneers_flight_exploration_floorbook_topic_pack.pdf',
    textbookPdf: '/pdfs/ks1_pioneers_flight_exploration/ks1_pioneers_flight_exploration_storybook.pdf',
  },
  {
    year: 'Key Stage 2',
    ks: 'Primary KS2',
    uid: 'ks2_stone_to_iron_age',
    name: 'Stone Age to Iron Age (c. 800,000 BC–AD 43)',
    enquiries: '6 Enquiries',
    hours: '6–9 Hours',
    workbookText: '16-Page Pupil Workbook',
    textbookText: '16-Page Illustrated Textbook',
    mapText: 'Doggerland, Skara Brae, Stonehenge & Hillforts Map',
    workbookPdf: '/pdfs/ks2_stone_to_iron_age_pupil_workbook.pdf',
    textbookPdf: '/pdfs/ks2_stone_to_iron_age_textbook.pdf',
  },
  {
    year: 'Key Stage 2',
    ks: 'Primary KS2',
    uid: 'ks2_romans',
    name: 'The Romans in Britain (55 BC–AD 410)',
    enquiries: '6 Enquiries',
    hours: '6–9 Hours',
    workbookText: '16-Page Pupil Workbook',
    textbookText: '16-Page Illustrated Textbook',
    mapText: 'Roman Roads, Hadrian’s Wall & Tribes Map',
    workbookPdf: '/pdfs/ks2_romans_pupil_workbook.pdf',
    textbookPdf: '/pdfs/ks2_romans_textbook.pdf',
  },
  {
    year: 'Key Stage 2',
    ks: 'Primary KS2',
    uid: 'ks2_anglo_saxons_vikings',
    name: 'Anglo-Saxons & Vikings (AD 410–1066)',
    enquiries: '6 Enquiries',
    hours: '6–9 Hours',
    workbookText: '16-Page Pupil Workbook',
    textbookText: '16-Page Illustrated Textbook',
    mapText: 'Seven Kingdoms, Watling Street & Danelaw Map',
    workbookPdf: '/pdfs/ks2_anglo_saxons_vikings_pupil_workbook.pdf',
    textbookPdf: '/pdfs/ks2_anglo_saxons_vikings_textbook.pdf',
  },
  {
    year: 'Key Stage 2',
    ks: 'Primary KS2',
    uid: 'ks2_ww2',
    name: 'WWII & The Home Front (1933–1945)',
    enquiries: '11 Enquiries',
    hours: '11–16 Hours',
    workbookText: '28-Page Pupil Workbook',
    textbookText: '28-Page Illustrated Textbook',
    mapText: 'Evacuation, Kindertransport, Blitz, Atlantic & Windermere Maps',
    workbookPdf: '/pdfs/ks2_ww2_pupil_workbook.pdf',
    textbookPdf: '/pdfs/ks2_ww2_textbook.pdf',
  },
  {
    year: 'Key Stage 2',
    ks: 'Primary KS2',
    uid: 'ks2_ancient_egypt',
    name: 'Ancient Egypt (c. 3100–30 BC)',
    enquiries: '6 Enquiries',
    hours: '6–9 Hours',
    workbookText: '16-Page Pupil Workbook',
    textbookText: '16-Page Illustrated Textbook',
    mapText: 'Upper & Lower Egypt, River Nile & Giza Map',
    workbookPdf: '/pdfs/ks2_ancient_egypt_pupil_workbook.pdf',
    textbookPdf: '/pdfs/ks2_ancient_egypt_textbook.pdf',
  },
  {
    year: 'Key Stage 2',
    ks: 'Primary KS2',
    uid: 'ks2_ancient_greece',
    name: 'Ancient Greece (c. 800–146 BC)',
    enquiries: '6 Enquiries',
    hours: '6–9 Hours',
    workbookText: '16-Page Pupil Workbook',
    textbookText: '16-Page Illustrated Textbook',
    mapText: 'Aegean Sea, Poleis, Olympia & Persian Wars Map',
    workbookPdf: '/pdfs/ks2_ancient_greece_pupil_workbook.pdf',
    textbookPdf: '/pdfs/ks2_ancient_greece_textbook.pdf',
  },
  {
    year: 'Key Stage 2',
    ks: 'Primary KS2',
    uid: 'ks2_early_islamic_baghdad',
    name: 'Early Islamic Baghdad (c. AD 750–1258)',
    enquiries: '6 Enquiries',
    hours: '6–9 Hours',
    workbookText: '16-Page Pupil Workbook',
    textbookText: '16-Page Illustrated Textbook',
    mapText: 'Round City of Baghdad, Silk Roads & Viking Dirham Map',
    workbookPdf: '/pdfs/ks2_early_islamic_baghdad_pupil_workbook.pdf',
    textbookPdf: '/pdfs/ks2_early_islamic_baghdad_textbook.pdf',
  },
  {
    year: 'Key Stage 2',
    ks: 'Primary KS2',
    uid: 'ks2_maya_civilisation',
    name: 'The Ancient Maya (c. 2000 BC–AD 1500)',
    enquiries: '6 Enquiries',
    hours: '6–9 Hours',
    workbookText: '16-Page Pupil Workbook',
    textbookText: '16-Page Illustrated Textbook',
    mapText: 'Mesoamerica Cenotes, Rainforest Cities & Highlands Map',
    workbookPdf: '/pdfs/ks2_maya_civilisation_pupil_workbook.pdf',
    textbookPdf: '/pdfs/ks2_maya_civilisation_textbook.pdf',
  },
  {
    year: 'Key Stage 2',
    ks: 'Primary KS2',
    uid: 'ks2_crime_and_punishment',
    name: 'Crime & Punishment Through Time (AD 43–Present)',
    enquiries: '6 Enquiries',
    hours: '6–9 Hours',
    workbookText: '16-Page Pupil Workbook',
    textbookText: '16-Page Illustrated Textbook',
    mapText: 'Britain 7-Site Justice Map (Roman Bath to 1984 Leicester DNA)',
    workbookPdf: '/pdfs/ks2_crime_and_punishment_pupil_workbook.pdf',
    textbookPdf: '/pdfs/ks2_crime_and_punishment_textbook.pdf',
  },
  {
    year: 'Key Stage 2',
    ks: 'Primary KS2',
    uid: 'ks2_kingdom_of_benin',
    name: 'The Kingdom of Benin (c. AD 900–1897)',
    enquiries: '6 Enquiries',
    hours: '6–9 Hours',
    workbookText: '16-Page Pupil Workbook',
    textbookText: '16-Page Illustrated Textbook',
    mapText: 'Benin City (Edo), 16,000 km Iya Earthworks, Ife & Gwato Map',
    workbookPdf: '/pdfs/ks2_kingdom_of_benin_pupil_workbook.pdf',
    textbookPdf: '/pdfs/ks2_kingdom_of_benin_textbook.pdf',
  },
  {
    year: 'Key Stage 2',
    ks: 'Primary KS2',
    uid: 'ks2_victorian_britain',
    name: 'Victorian Britain (1837–1901)',
    enquiries: '6 Enquiries',
    hours: '6–9 Hours',
    workbookText: '16-Page Pupil Workbook',
    textbookText: '16-Page Illustrated Textbook',
    mapText: 'Britain Railways, Cotton Mills, Coal Valleys & Seaside Map',
    workbookPdf: '/pdfs/ks2_victorian_britain_pupil_workbook.pdf',
    textbookPdf: '/pdfs/ks2_victorian_britain_textbook.pdf',
  },
  {
    year: 'Key Stage 2',
    ks: 'Primary KS2',
    uid: 'ks2_local_history_detective',
    name: 'History on Our Doorstep: Local Detective Study',
    enquiries: '6 Enquiries',
    hours: '6–9 Hours',
    workbookText: '16-Page Pupil Workbook',
    textbookText: '16-Page Illustrated Textbook',
    mapText: 'Britain Place-Name Endings (-chester, -ton, -by) Detective Map',
    workbookPdf: '/pdfs/ks2_local_history_detective_pupil_workbook.pdf',
    textbookPdf: '/pdfs/ks2_local_history_detective_textbook.pdf',
  },
  {
    year: 'Key Stage 3',
    ks: 'KS3 Core',
    uid: 'water_and_sanitation',
    name: 'Water & Sanitation Through Time (c1250–Present)',
    enquiries: '7 Enquiries',
    hours: '14 Hours',
    workbookText: '28-Page Pupil Workbook',
    textbookText: '16-Page Master Textbook',
    mapText: 'Broad Street & Roman Aqueducts',
    workbookPdf: '/pdfs/water_and_sanitation_pupil_workbook.pdf',
    textbookPdf: '/pdfs/water_and_sanitation_textbook.pdf',
  },
  {
    year: 'Key Stage 3',
    ks: 'KS3 Core',
    uid: 'medieval_england',
    name: 'Medieval England (1066–1485)',
    enquiries: '8 Enquiries',
    hours: '16 Hours',
    workbookText: '16-Page Pupil Workbook',
    textbookText: '12-Page Master Textbook',
    mapText: 'Battle of Hastings & Norman Castles',
    workbookPdf: '/pdfs/medieval_england_pupil_workbook.pdf',
    textbookPdf: '/pdfs/medieval_england_textbook.pdf',
  },
  {
    year: 'Key Stage 3',
    ks: 'KS3 Core',
    uid: 'monarchy_religion_power',
    name: 'Crown, Church & Parliament (1509–1745)',
    enquiries: '8 Enquiries',
    hours: '16 Hours',
    workbookText: '16-Page Pupil Workbook',
    textbookText: '8-Page Master Textbook',
    mapText: 'Tudor Reformation & Civil War Campaigns',
    workbookPdf: '/pdfs/monarchy_religion_power_pupil_workbook.pdf',
    textbookPdf: '/pdfs/monarchy_religion_power_textbook.pdf',
  },
  {
    year: 'Key Stage 3',
    ks: 'KS3 Core',
    uid: 'first_british_empire',
    name: 'The First British Empire: Slavery, Resistance & Abolition (1600–1838)',
    enquiries: '7 Enquiries',
    hours: '14 Hours',
    workbookText: '20-Page Core KS3 Workbook',
    textbookText: '20-Page Master Textbook',
    mapText: 'Atlantic World, Bengal, Haiti & Jamaica',
    workbookPdf: '/pdfs/first_british_empire_pupil_workbook.pdf',
    textbookPdf: '/pdfs/first_british_empire_textbook.pdf',
  },
  {
    year: 'Key Stage 3',
    ks: 'KS3 Core',
    uid: 'industrialisation_and_empire',
    name: 'The Industrial Revolution (1750–1901)',
    enquiries: '8 Enquiries',
    hours: '16 Hours',
    workbookText: '28-Page Pupil Workbook',
    textbookText: '16-Page Master Textbook',
    mapText: 'Canals, Coalfields & Industrial Britain',
    workbookPdf: '/pdfs/industrialisation_and_empire_pupil_workbook.pdf',
    textbookPdf: '/pdfs/industrialisation_and_empire_textbook.pdf',
  },
  {
    year: 'Key Stage 3',
    ks: 'KS3 Core',
    uid: 'second_british_empire',
    name: 'The Second British Empire & Decolonisation (1783–1965)',
    enquiries: '6 Enquiries',
    hours: '12 Hours',
    workbookText: '20-Page Core KS3 Workbook',
    textbookText: '16-Page Master Textbook',
    mapText: 'Imperial Federation, Partition & Wind of Change',
    workbookPdf: '/pdfs/second_british_empire_pupil_workbook.pdf',
    textbookPdf: '/pdfs/second_british_empire_textbook.pdf',
  },
  {
    year: 'Key Stage 3',
    ks: 'KS3 Core',
    uid: 'australia',
    name: 'First Nations & Colonial Australia (1788–1901)',
    enquiries: '8 Enquiries',
    hours: '16 Hours',
    workbookText: '28-Page Pupil Workbook',
    textbookText: '16-Page Master Textbook',
    mapText: 'First Fleet & Indigenous Nations',
    workbookPdf: '/pdfs/australia_pupil_workbook.pdf',
    textbookPdf: '/pdfs/australia_textbook.pdf',
  },
  {
    year: 'Key Stage 3',
    ks: 'KS3 Core',
    uid: 'great_war',
    name: 'The Great War 1914–1918 (Part 1: Origins & Outbreak)',
    enquiries: '6 Enquiries',
    hours: '12 Hours',
    workbookText: '28-Page Pupil Workbook',
    textbookText: '16-Page Master Textbook',
    mapText: 'Western Front & Schlieffen Plan',
    workbookPdf: '/pdfs/great_war_pupil_workbook.pdf',
    textbookPdf: '/pdfs/great_war_textbook.pdf',
  },
  {
    year: 'Key Stage 3',
    ks: 'KS3 Core',
    uid: 'great_war_part2',
    name: 'The Course of the Great War (1914–1918)',
    enquiries: '5 Enquiries',
    hours: '10 Hours',
    workbookText: '16-Page Pupil Workbook',
    textbookText: '12-Page Master Textbook',
    mapText: 'Somme & Ypres Salient Battlefields',
    workbookPdf: '/pdfs/great_war_part2_pupil_workbook.pdf',
    textbookPdf: '/pdfs/great_war_part2_textbook.pdf',
    combinedPdf: '/pdfs/great_war_part2_combined_workbook.pdf',
  },
  {
    year: 'Key Stage 3',
    ks: 'KS3 Core',
    uid: 'interwar_ww2',
    name: 'Interwar Dictatorships & The Second World War (1919–1945)',
    enquiries: '6 Enquiries',
    hours: '12 Hours',
    workbookText: '32-Page Pupil Workbook',
    textbookText: '16-Page Master Textbook',
    mapText: 'Global Theatres & Commonwealth Forces (d3-geo)',
    workbookPdf: '/pdfs/interwar_ww2_pupil_workbook.pdf',
    textbookPdf: '/pdfs/interwar_ww2_textbook.pdf',
  },
  {
    year: 'Key Stage 3',
    ks: 'KS3 Core',
    uid: 'medieval_world_connected',
    name: 'The Medieval World Connected (c. 900–1500)',
    enquiries: '6 Enquiries',
    hours: '12 Hours',
    workbookText: '16-Page Core KS3 Workbook',
    textbookText: '16-Page Master Textbook',
    mapText: 'Afro-Eurasian Connected World (d3-geo)',
    workbookPdf: '/pdfs/medieval_world_connected_pupil_workbook.pdf',
    textbookPdf: '/pdfs/medieval_world_connected_textbook.pdf',
  },
  {
    year: 'Key Stage 3',
    ks: 'KS3 Core',
    uid: 'age_of_revolutions',
    name: 'Age of Revolutions & Votes for Women (1789–1928)',
    enquiries: '7 Enquiries',
    hours: '14 Hours',
    workbookText: '20-Page Core KS3 Workbook',
    textbookText: '20-Page Master Textbook',
    mapText: 'Napoleon 1812 & Revolution Era Atlas (d3-geo)',
    workbookPdf: '/pdfs/age_of_revolutions_pupil_workbook.pdf',
    textbookPdf: '/pdfs/age_of_revolutions_textbook.pdf',
  },
  {
    year: 'Key Stage 3',
    ks: 'KS3 Core',
    uid: 'the_shoah',
    name: 'The Shoah (1933–1948)',
    enquiries: '7 Enquiries',
    hours: '14 Hours',
    workbookText: '36-Page Pupil Workbook',
    textbookText: '20-Page Master Textbook',
    mapText: 'Camp Network & Underground Resistance',
    workbookPdf: '/pdfs/the_shoah_pupil_workbook.pdf',
    textbookPdf: '/pdfs/the_shoah_textbook.pdf',
  },
  {
    year: 'Key Stage 3',
    ks: 'KS3 Core',
    uid: 'post_war_britain',
    name: 'Post-War Britain: Windrush & Welfare State (1945–1979)',
    enquiries: '6 Enquiries',
    hours: '12 Hours',
    workbookText: '32-Page Pupil Workbook',
    textbookText: '16-Page Master Textbook',
    mapText: 'Windrush Routes & NHS Districts',
    workbookPdf: '/pdfs/post_war_britain_pupil_workbook.pdf',
    textbookPdf: '/pdfs/post_war_britain_textbook.pdf',
  },
  {
    year: 'Key Stage 3',
    ks: 'KS3 Core',
    uid: 'us_civil_rights',
    name: 'US Civil Rights & Global Protest (1954–1968)',
    enquiries: '7 Enquiries',
    hours: '14 Hours',
    workbookText: '20-Page Pupil Workbook',
    textbookText: '20-Page Master Textbook',
    mapText: 'US South Routes & Transatlantic Bristol Link',
    workbookPdf: '/pdfs/us_civil_rights_pupil_workbook.pdf',
    textbookPdf: '/pdfs/us_civil_rights_textbook.pdf',
  },
  {
    year: 'Key Stage 3',
    ks: 'KS3 Core',
    uid: 'cold_war',
    name: 'Superpower Relations & The Cold War (1945–1991)',
    enquiries: '7 Enquiries',
    hours: '14 Hours',
    workbookText: '16-Page Pupil Workbook',
    textbookText: '12-Page Master Textbook',
    mapText: 'Divided Berlin & NATO/Warsaw Blocs',
    workbookPdf: '/pdfs/cold_war_pupil_workbook.pdf',
    textbookPdf: '/pdfs/cold_war_textbook.pdf',
  },
  {
    year: 'GCSE (9–1)',
    ks: 'Edexcel Paper 1',
    uid: 'crime_punishment',
    name: 'Crime & Punishment in Britain (c1000–Present) & Whitechapel',
    enquiries: '20 Lessons',
    hours: '36 Hours',
    workbookText: 'Consumable Pupil Workbooks (KT1–5) + 80p Master',
    textbookText: '5-Era Textbooks (12p) + 28p Master',
    mapText: 'Whitechapel Street Explorer (GIS + Booth 1889)',
    workbookPdf: '/pdfs/crime_punishment_pupil_workbook_KT1.pdf',
    textbookPdf: '/pdfs/crime_punishment_textbook.pdf',
  },
  {
    year: 'GCSE (9–1)',
    ks: 'Edexcel Paper 1',
    uid: 'edexcel_medicine',
    name: 'Medicine in Britain (c1250–Present) & The Western Front',
    enquiries: '26 Lessons',
    hours: '36 Hours',
    workbookText: 'Consumable Pupil Workbook',
    textbookText: '5-Era Master Anthology',
    mapText: 'Western Front Casualty Evacuation Chain',
    workbookPdf: '/pdfs/edexcel_medicine_pupil_workbook_medieval.pdf',
    textbookPdf: '/pdfs/edexcel_medicine_textbook_medieval.pdf',
  },
  {
    year: 'GCSE (9–1)',
    ks: 'Edexcel Paper 2',
    uid: 'eee',
    name: 'Early Elizabethan England (1558–1588)',
    enquiries: '12 Lessons',
    hours: '24 Hours',
    workbookText: 'Consumable Pupil Workbooks (KT1–3)',
    textbookText: 'Key Topic Textbooks (KT1–3)',
    mapText: 'Spanish Armada Route & Circumnavigation',
    workbookPdf: '/pdfs/eee_pupil_workbook_KT1.pdf',
    textbookPdf: '/pdfs/eee_textbook_KT1.pdf',
  },
  {
    year: 'GCSE (9–1)',
    ks: 'AQA Paper 1A',
    uid: 'aqa_germany',
    name: 'Germany: Democracy & Dictatorship (1890–1945)',
    enquiries: '12 Lessons',
    hours: '24 Hours',
    workbookText: '32p Golden-Template Pupil Workbook + Mark Scheme',
    textbookText: '28p Master Textbook + 3 × 12p Part Textbooks',
    mapText: '3-Era Imperial, Weimar & Nazi Germany GIS Atlas',
    workbookPdf: '/pdfs/aqa_germany_pupil_workbook.pdf',
    textbookPdf: '/pdfs/aqa_germany_textbook.pdf',
  },
  {
    year: 'GCSE (9–1)',
    ks: 'AQA Paper 1A',
    uid: 'aqa_america_opportunity',
    name: 'America: Opportunity & Inequality (1920–1973)',
    enquiries: '12 Lessons',
    hours: '24 Hours',
    workbookText: '32p Golden-Template Pupil Workbook + Mark Scheme',
    textbookText: '28p Master Textbook + 3 × 12p Part Textbooks',
    mapText: '3-Era Boom, New Deal & Civil Rights GIS Atlas',
    workbookPdf: '/pdfs/aqa_america_opportunity_pupil_workbook.pdf',
    textbookPdf: '/pdfs/aqa_america_opportunity_textbook.pdf',
  },
  {
    year: 'GCSE (9–1)',
    ks: 'AQA Paper 1B',
    uid: 'aqa_conflict_ww1',
    name: 'Conflict & Tension: The First World War (1894–1918)',
    enquiries: '12 Lessons',
    hours: '24 Hours',
    workbookText: '32p Golden-Template Workbook + 21p Mark Scheme',
    textbookText: '28p Master Textbook + 3 × 12p Part Textbooks',
    mapText: '3-Era Alliances, Western Front & 1918 Armistice GIS Atlas',
    workbookPdf: '/pdfs/aqa_conflict_ww1_pupil_workbook.pdf',
    textbookPdf: '/pdfs/aqa_conflict_ww1_textbook.pdf',
  },
  {
    year: 'IGCSE (9–1 / A*–G)',
    ks: 'CIE 0470/0977',
    uid: 'cie_20c_core',
    name: '20th Century International Relations (1919–1989)',
    enquiries: '12 Lessons',
    hours: '24 Hours',
    workbookText: '32p Golden-Template Workbook + Mark Scheme',
    textbookText: '28p Master Textbook + 3 × 12p Part Textbooks',
    mapText: '3-Era Versailles, Cold War & Eastern Europe GIS Atlas',
    workbookPdf: '/pdfs/cie_20c_core_pupil_workbook.pdf',
    textbookPdf: '/pdfs/cie_20c_core_textbook.pdf',
  },
  {
    year: 'IGCSE (9–1)',
    ks: 'Edexcel 4HI1',
    uid: 'igcse_edexcel_germany',
    name: 'Germany: development of dictatorship, 1918–45 (Opt 3)',
    enquiries: '12 Lessons',
    hours: '24 Hours',
    workbookText: '32p Golden-Template Workbook + Mark Scheme',
    textbookText: '28p Master Textbook + 3 × 12p Part Textbooks',
    mapText: '3-Era Weimar, Dictatorship & WWII GIS Atlas',
    workbookPdf: '/pdfs/igcse_edexcel_germany_pupil_workbook.pdf',
    textbookPdf: '/pdfs/igcse_edexcel_germany_textbook.pdf',
  },
  {
    year: 'IGCSE (9–1)',
    ks: 'Edexcel 4HI1',
    uid: 'igcse_edexcel_cold_war',
    name: 'A world divided: superpower relations, 1943–72 (Opt 6)',
    enquiries: '12 Lessons',
    hours: '24 Hours',
    workbookText: '32p Golden-Template Workbook + Mark Scheme',
    textbookText: '28p Master Textbook + 3 × 12p Part Textbooks',
    mapText: '3-Era Post-War Europe, Alliances & Crises GIS Atlas',
    workbookPdf: '/pdfs/igcse_edexcel_cold_war_pupil_workbook.pdf',
    textbookPdf: '/pdfs/igcse_edexcel_cold_war_textbook.pdf',
  },
  {
    year: 'IGCSE (9–1)',
    ks: 'Edexcel 4HI1',
    uid: 'igcse_edexcel_ussr',
    name: 'Dictatorship and conflict in the USSR, 1924–53 (Opt 5)',
    enquiries: '12 Lessons',
    hours: '24 Hours',
    workbookText: '32p Golden-Template Workbook + Mark Scheme',
    textbookText: '28p Master Textbook + 3 × 12p Part Textbooks',
    mapText: '3-Era Leadership Struggle, Plans & Gulags/WWII GIS Atlas',
    workbookPdf: '/pdfs/igcse_edexcel_ussr_pupil_workbook.pdf',
    textbookPdf: '/pdfs/igcse_edexcel_ussr_textbook.pdf',
  },
  {
    year: 'IGCSE (9–1)',
    ks: 'Edexcel 4HI1',
    uid: 'igcse_edexcel_usa',
    name: 'The USA, 1918–41 (Opt A3)',
    enquiries: '12 Lessons',
    hours: '24 Hours',
    workbookText: '32p Golden-Template Workbook + Mark Scheme',
    textbookText: '28p Master Textbook + 3 × 12p Part Textbooks',
    mapText: '3-Era Roaring Twenties, Depression & New Deal GIS Atlas',
    workbookPdf: '/pdfs/igcse_edexcel_usa_pupil_workbook.pdf',
    textbookPdf: '/pdfs/igcse_edexcel_usa_textbook.pdf',
  },
  {
    year: 'IGCSE (9–1)',
    ks: 'Edexcel 4HI1',
    uid: 'igcse_edexcel_medicine',
    name: 'Changes in medicine, c1848–c1948 (Opt B2)',
    enquiries: '12 Lessons',
    hours: '24 Hours',
    workbookText: '32p Golden-Template Workbook + Mark Scheme',
    textbookText: '28p Master Textbook + 3 × 12p Part Textbooks',
    mapText: '3-Era Public Health, Labs & Wartime Surgery GIS Atlas',
    workbookPdf: '/pdfs/igcse_edexcel_medicine_pupil_workbook.pdf',
    textbookPdf: '/pdfs/igcse_edexcel_medicine_textbook.pdf',
  },
  {
    year: 'IGCSE (9–1)',
    ks: 'Edexcel 4HI1',
    uid: 'igcse_edexcel_ww1',
    name: 'First World War, 1905–18 (Opt A1)',
    enquiries: '12 Lessons',
    hours: '24 Hours',
    workbookText: '32p Golden-Template Workbook + Mark Scheme',
    textbookText: '28p Master Textbook + 3 × 12p Part Textbooks',
    mapText: '3-Era Western Front, War at Sea & 1918 GIS Atlas',
    workbookPdf: '/pdfs/igcse_edexcel_ww1_pupil_workbook.pdf',
    textbookPdf: '/pdfs/igcse_edexcel_ww1_textbook.pdf',
  },
  {
    year: 'IGCSE (9–1 / A*–G)',
    ks: 'CIE 0470/0977',
    uid: 'cie_germany',
    name: 'Germany, 1918–45 (Depth Study B)',
    enquiries: '12 Lessons',
    hours: '24 Hours',
    workbookText: '32p Golden-Template Workbook + Mark Scheme',
    textbookText: '28p Master Textbook + 3 × 12p Part Textbooks',
    mapText: '3-Era Weimar, Dictatorship & WWII GIS Atlas',
    workbookPdf: '/pdfs/cie_germany_pupil_workbook.pdf',
    textbookPdf: '/pdfs/cie_germany_textbook.pdf',
  },
  {
    year: 'IGCSE (9–1 / A*–G)',
    ks: 'CIE 0470/0977',
    uid: 'cie_russia',
    name: 'Russia, 1905–41 (Depth Study C)',
    enquiries: '12 Lessons',
    hours: '24 Hours',
    workbookText: '32p Golden-Template Workbook + Mark Scheme',
    textbookText: '28p Master Textbook + 3 × 12p Part Textbooks',
    mapText: '3-Era Tsarist, Civil War & Stalinist USSR GIS Atlas',
    workbookPdf: '/pdfs/cie_russia_pupil_workbook.pdf',
    textbookPdf: '/pdfs/cie_russia_textbook.pdf',
  },
  {
    year: 'IGCSE (9–1 / A*–G)',
    ks: 'CIE 0470/0977',
    uid: 'cie_usa',
    name: 'The United States, 1919–41 (Depth Study D)',
    enquiries: '12 Lessons',
    hours: '24 Hours',
    workbookText: '32p Golden-Template Workbook + Mark Scheme',
    textbookText: '28p Master Textbook + 3 × 12p Part Textbooks',
    mapText: '3-Era Boom, Depression & New Deal GIS Atlas',
    workbookPdf: '/pdfs/cie_usa_pupil_workbook.pdf',
    textbookPdf: '/pdfs/cie_usa_textbook.pdf',
  },
  {
    year: 'IGCSE (9–1 / A*–G)',
    ks: 'CIE 0470/0977',
    uid: 'cie_ww1',
    name: 'The First World War, 1914–18 (Depth Study A)',
    enquiries: '12 Lessons',
    hours: '24 Hours',
    workbookText: '32p Golden-Template Workbook + Mark Scheme',
    textbookText: '28p Master Textbook + 3 × 12p Part Textbooks',
    mapText: '3-Era Western, Global & 1918 Endgame GIS Atlas',
    workbookPdf: '/pdfs/cie_ww1_pupil_workbook.pdf',
    textbookPdf: '/pdfs/cie_ww1_textbook.pdf',
  },
  {
    year: 'GCSE (9–1)',
    ks: 'AQA Paper 1B',
    uid: 'aqa_conflict_interwar',
    name: 'Conflict & Tension: Inter-War Years (1918–1939)',
    enquiries: '12 Lessons',
    hours: '24 Hours',
    workbookText: '32p Golden-Template Workbook + 20p Mark Scheme',
    textbookText: '28p Master Textbook + 3 × 12p Part Textbooks',
    mapText: '3-Era Versailles, League & Road to WWII GIS Atlas',
    workbookPdf: '/pdfs/aqa_conflict_interwar_pupil_workbook.pdf',
    textbookPdf: '/pdfs/aqa_conflict_interwar_textbook.pdf',
  },
  {
    year: 'GCSE (9–1)',
    ks: 'AQA Paper 1B',
    uid: 'aqa_cold_war',
    name: 'Conflict & Tension: East & West (1945–1972)',
    enquiries: '12 Lessons',
    hours: '24 Hours',
    workbookText: '32p Golden-Template Workbook + 20p Mark Scheme',
    textbookText: '28p Master Textbook + 3 × 12p Part Textbooks',
    mapText: '3-Era Divided Europe, Asia & Cuba/Prague/SALT I GIS Atlas',
    workbookPdf: '/pdfs/aqa_cold_war_pupil_workbook.pdf',
    textbookPdf: '/pdfs/aqa_cold_war_textbook.pdf',
  },
  {
    year: 'GCSE (9–1)',
    ks: 'AQA Paper 1B',
    uid: 'aqa_conflict_asia',
    name: 'Conflict & Tension in Asia (1950–1975)',
    enquiries: '12 Lessons',
    hours: '24 Hours',
    workbookText: '32p Golden-Template Workbook + 23p Mark Scheme',
    textbookText: '28p Master Textbook + 3 × 12p Part Textbooks',
    mapText: '3-Era Korea 1950–53, Vietnam Escalation & Endgame GIS Atlas',
    workbookPdf: '/pdfs/aqa_conflict_asia_pupil_workbook.pdf',
    textbookPdf: '/pdfs/aqa_conflict_asia_textbook.pdf',
  },
  {
    year: 'GCSE (9–1)',
    ks: 'AQA Paper 2A',
    uid: 'aqa_health_people',
    name: 'Britain: Health & the People (c1000–Present)',
    enquiries: '16 Lessons',
    hours: '32 Hours',
    workbookText: '4 × 16p Era Workbooks + 4 Mark Schemes',
    textbookText: '4 × 12p Pure Narrative Era Textbooks',
    mapText: '4-Era British Health, Cholera & NHS GIS Atlas',
    workbookPdf: '/pdfs/aqa_health_people_pupil_workbook_medieval.pdf',
    textbookPdf: '/pdfs/aqa_health_people_textbook_medieval.pdf',
  },
  {
    year: 'GCSE (9–1)',
    ks: 'AQA Paper 2A',
    uid: 'aqa_power_people',
    name: 'Britain: Power & the People (c1170–Present)',
    enquiries: '16 Lessons',
    hours: '32 Hours',
    workbookText: '4 × 16p Era Workbooks + 4 Mark Schemes',
    textbookText: '4 × 12p Pure Narrative Era Textbooks',
    mapText: '4-Era Magna Carta, Reformers & Rights GIS Atlas',
    workbookPdf: '/pdfs/aqa_power_people_pupil_workbook_part1.pdf',
    textbookPdf: '/pdfs/aqa_power_people_textbook_part1.pdf',
  },
  {
    year: 'GCSE (9–1)',
    ks: 'AQA Paper 2A',
    uid: 'aqa_migration_empires',
    name: 'Britain: Migration, Empires & the People (c790–Present)',
    enquiries: '16 Lessons',
    hours: '32 Hours',
    workbookText: '4 × 16p Era Workbooks + 4 Mark Schemes',
    textbookText: '4 × 12p Pure Narrative Era Textbooks',
    mapText: '4-Era Viking, Atlantic, Imperial & Windrush GIS Atlas',
    workbookPdf: '/pdfs/aqa_migration_empires_pupil_workbook_part1.pdf',
    textbookPdf: '/pdfs/aqa_migration_empires_textbook_part1.pdf',
  },
  {
    year: 'GCSE (9–1)',
    ks: 'AQA Paper 2B',
    uid: 'aqa_elizabethan_england',
    name: 'Elizabethan England (c1568–1603)',
    enquiries: '13 Lessons',
    hours: '26 Hours',
    workbookText: '32p Gold-Standard Workbook + 3 × 8p Historic Environment Site Packs',
    textbookText: '28p Master Textbook + 3 × 12p Part Textbooks',
    mapText: '3-Era Court, Society & Armada GIS Atlas',
    workbookPdf: '/pdfs/aqa_elizabethan_england_pupil_workbook.pdf',
    textbookPdf: '/pdfs/aqa_elizabethan_england_textbook.pdf',
  },
  {
    year: 'GCSE (9–1)',
    ks: 'AQA Paper 2B',
    uid: 'aqa_norman_england',
    name: 'Norman England (c1066–c1100)',
    enquiries: '13 Lessons',
    hours: '26 Hours',
    workbookText: '32p Gold-Standard Workbook + 3 × 8p Historic Environment Site Packs',
    textbookText: '28p Master Textbook + 3 × 12p Part Textbooks',
    mapText: '3-Era Conquest, Domesday & Church GIS Atlas',
    workbookPdf: '/pdfs/aqa_norman_england_pupil_workbook.pdf',
    textbookPdf: '/pdfs/aqa_norman_england_textbook.pdf',
  },
  {
    year: 'GCSE (9–1)',
    ks: 'Edexcel Paper 1',
    uid: 'migrants_britain',
    name: 'Migrants in Britain (c800–Present & Notting Hill)',
    enquiries: '20 Lessons',
    hours: '40 Hours',
    workbookText: '5 × 16p Era Workbooks + 80p Master',
    textbookText: '5 × 12p Era Textbooks (Medieval to Notting Hill)',
    mapText: '4-Era Migration Routes & Local W11 Notting Hill Atlas',
    workbookPdf: '/pdfs/migrants_britain_pupil_workbook_medieval.pdf',
    textbookPdf: '/pdfs/migrants_britain_textbook_medieval.pdf',
  },
  {
    year: 'GCSE (9–1)',
    ks: 'Edexcel Paper 1',
    uid: 'warfare_british_society',
    name: 'Warfare and British society (c1250–Present & London WWII)',
    enquiries: '22 Lessons',
    hours: '44 Hours',
    workbookText: '4 × 16p Era + 28p London WWII Workbooks (92p Master)',
    textbookText: '28p Master + 5 KT Textbooks (Medieval to London WWII)',
    mapText: '3-Era Battlefield GIS Atlases & 1939–45 London Blitz Atlas',
    workbookPdf: '/pdfs/warfare_british_society_pupil_workbook_medieval.pdf',
    textbookPdf: '/pdfs/warfare_british_society_textbook_medieval.pdf',
  },
  {
    year: 'GCSE (9–1)',
    ks: 'Edexcel Paper 2',
    uid: 'richard_and_john',
    name: 'King Richard I and King John (1189–1216)',
    enquiries: '12 Lessons',
    hours: '24 Hours',
    workbookText: 'Consumable Pupil Workbooks (KT1–3) + 48p Master',
    textbookText: 'Key Topic Textbooks (KT1–3) + 28p Master',
    mapText: '3-Era Angevin England, Crusade & Barons’ War Atlas',
    workbookPdf: '/pdfs/richard_and_john_pupil_workbook_KT1.pdf',
    textbookPdf: '/pdfs/richard_and_john_textbook_KT1.pdf',
  },
  {
    year: 'GCSE (9–1)',
    ks: 'Edexcel Paper 2',
    uid: 'henry_viii_ministers',
    name: 'Henry VIII and his Ministers (1509–40)',
    enquiries: '12 Lessons',
    hours: '24 Hours',
    workbookText: 'Consumable Pupil Workbooks (KT1–3) + 48p Master',
    textbookText: 'Key Topic Textbooks (KT1–3) + 28p Master',
    mapText: '3-Era Wolsey Europe, Break with Rome & Pilgrimage Atlas',
    workbookPdf: '/pdfs/henry_viii_ministers_pupil_workbook_KT1.pdf',
    textbookPdf: '/pdfs/henry_viii_ministers_textbook_KT1.pdf',
  },
  {
    year: 'GCSE (9–1)',
    ks: 'Edexcel Paper 2',
    uid: 'anglo_saxon_norman',
    name: 'Anglo-Saxon and Norman England (c1060–88)',
    enquiries: '12 Lessons',
    hours: '24 Hours',
    workbookText: 'Consumable Pupil Workbooks (KT1–3) + 48p Master',
    textbookText: 'Key Topic Textbooks (KT1–3) + 28p Master',
    mapText: '3-Era 1066 Invasions, Harrying & Domesday Atlas',
    workbookPdf: '/pdfs/anglo_saxon_norman_pupil_workbook_KT1.pdf',
    textbookPdf: '/pdfs/anglo_saxon_norman_textbook_KT1.pdf',
  },
  {
    year: 'GCSE (9–1)',
    ks: 'Edexcel Paper 2',
    uid: 'spain_new_world',
    name: 'Spain and the ‘New World’ (c1490–c1555)',
    enquiries: '14 Lessons',
    hours: '28 Hours',
    workbookText: 'Consumable Pupil Workbooks (KT1–3)',
    textbookText: 'Key Topic Textbooks (KT1–3) + 32p Master',
    mapText: '8 Zoomed d3-geo Atlantic, Mexico & Andes Maps',
    workbookPdf: '/pdfs/spain_new_world_pupil_workbook_KT1.pdf',
    textbookPdf: '/pdfs/spain_new_world_textbook_KT1.pdf',
  },
  {
    year: 'GCSE (9–1)',
    ks: 'Edexcel Paper 2',
    uid: 'british_america',
    name: 'British America, 1713–83: empire and revolution',
    enquiries: '16 Lessons',
    hours: '32 Hours',
    workbookText: 'Consumable Pupil Workbooks (KT1–3, 64p Master)',
    textbookText: 'Key Topic Textbooks (KT1–3) + 36p Master',
    mapText: '8 Zoomed d3-geo Atlantic, Frontier & Exile Maps',
    workbookPdf: '/pdfs/british_america_pupil_workbook_KT1.pdf',
    textbookPdf: '/pdfs/british_america_textbook_KT1.pdf',
  },
  {
    year: 'GCSE (9–1)',
    ks: 'Edexcel Paper 2',
    uid: 'american_west',
    name: 'The American West (c1835–c1895)',
    enquiries: '12 Lessons',
    hours: '24 Hours',
    workbookText: 'Consumable Pupil Workbooks (KT1–3)',
    textbookText: 'Key Topic Textbooks (KT1–3) + 28p Master',
    mapText: '3-Era Chronological Frontier Atlas & Dual-Naming',
    workbookPdf: '/pdfs/american_west_pupil_workbook_KT1.pdf',
    textbookPdf: '/pdfs/american_west_textbook_KT1.pdf',
  },
  {
    year: 'GCSE (9–1)',
    ks: 'Edexcel Paper 2',
    uid: 'gcse_cold_war',
    name: 'Superpower Relations & the Cold War (1941–1991)',
    enquiries: '12 Lessons',
    hours: '24 Hours',
    workbookText: 'Consumable Pupil Workbooks (KT1–3)',
    textbookText: 'Key Topic Textbooks (KT1–3)',
    mapText: 'Iron Curtain, Divided Berlin & Cuban Range Arcs',
    workbookPdf: '/pdfs/gcse_cold_war_pupil_workbook_KT1.pdf',
    textbookPdf: '/pdfs/gcse_cold_war_textbook_KT1.pdf',
  },
  {
    year: 'GCSE (9–1)',
    ks: 'Edexcel Paper 2',
    uid: 'cme_new',
    name: 'Conflict in the Middle East (1945–1995)',
    enquiries: '12 Lessons',
    hours: '24 Hours',
    workbookText: 'Consumable Pupil Workbooks (KT1–3)',
    textbookText: 'Key Topic Textbooks (KT1–3)',
    mapText: '1949 Green Line, Sinai, Golan & West Bank',
    workbookPdf: '/pdfs/cme_new_pupil_workbook_KT1.pdf',
    textbookPdf: '/pdfs/cme_new_textbook_KT1.pdf',
  },
  {
    year: 'GCSE (9–1)',
    ks: 'Edexcel Paper 3',
    uid: 'russia_soviet_union',
    name: 'Russia & the Soviet Union (1917–1941)',
    enquiries: '16 Lessons',
    hours: '32 Hours',
    workbookText: 'Consumable Pupil Workbooks (KT1–4)',
    textbookText: 'Key Topic Textbooks (KT1–4)',
    mapText: '1917 Petrograd, Brest-Litovsk & Gulag Zones',
    workbookPdf: '/pdfs/russia_soviet_union_pupil_workbook_KT1.pdf',
    textbookPdf: '/pdfs/russia_soviet_union_textbook_KT1.pdf',
  },
  {
    year: 'GCSE (9–1)',
    ks: 'Edexcel Paper 3',
    uid: 'maos_china',
    name: 'Mao’s China (1945–1976)',
    enquiries: '16 Lessons',
    hours: '32 Hours',
    workbookText: 'Consumable Pupil Workbooks (KT1–4)',
    textbookText: 'Key Topic Textbooks (KT1–4)',
    mapText: 'Civil War Fronts, Great Leap, Red Guard Routes & Laogai',
    workbookPdf: '/pdfs/maos_china_pupil_workbook_KT1.pdf',
    textbookPdf: '/pdfs/maos_china_textbook_KT1.pdf',
  },
  {
    year: 'GCSE (9–1)',
    ks: 'Edexcel Paper 3',
    uid: 'weimar_nazi_germany',
    name: 'Weimar & Nazi Germany (1918–1939)',
    enquiries: '16 Lessons',
    hours: '28 Hours',
    workbookText: 'Consumable Pupil Workbooks (KT1–4)',
    textbookText: 'Key Topic Textbooks (KT1–4)',
    mapText: 'Weimar Border Plebiscites & Rhineland',
    workbookPdf: '/pdfs/weimar_nazi_germany_pupil_workbook_KT1.pdf',
    textbookPdf: '/pdfs/weimar_nazi_germany_textbook_KT1.pdf',
  },
  {
    year: 'GCSE (9–1)',
    ks: 'Edexcel Paper 3',
    uid: 'usa',
    name: 'USA: Conflict at Home & Abroad (1954–1975)',
    enquiries: '16 Lessons',
    hours: '28 Hours',
    workbookText: 'Consumable Pupil Workbooks (KT1–4)',
    textbookText: 'Key Topic Textbooks (KT1–4)',
    mapText: 'Civil Rights Movement & Vietnam Theatre',
    workbookPdf: '/pdfs/usa_pupil_workbook_KT1.pdf',
    textbookPdf: '/pdfs/usa_textbook_KT1.pdf',
  },
  {
    year: 'GCSE (9–1)',
    ks: 'OCR Ancient J198/01',
    uid: 'ocr_persian_empire',
    name: 'The Persian Empire (559–465 BC)',
    enquiries: '12 Lessons',
    hours: '24 Hours',
    workbookText: 'Key Topic Workbooks (KT1–4) + 48p Master',
    textbookText: '28p Master Classroom Textbook',
    mapText: 'Achaemenid Empire, Royal Road & Aegean Atlas',
    workbookPdf: '/pdfs/ocr_persian_empire_pupil_workbook_KT1.pdf',
    textbookPdf: '/pdfs/ocr_persian_empire_textbook.pdf',
  },
  {
    year: 'GCSE (9–1)',
    ks: 'OCR Ancient J198/01',
    uid: 'ocr_alexander',
    name: 'Alexander the Great (356–323 BC)',
    enquiries: '12 Lessons',
    hours: '24 Hours',
    workbookText: 'Key Topic Workbooks (KT1–4) + 48p Master',
    textbookText: '28p Master Classroom Textbook',
    mapText: 'Macedon to the Indus Campaign Atlas',
    workbookPdf: '/pdfs/ocr_alexander_pupil_workbook_KT1.pdf',
    textbookPdf: '/pdfs/ocr_alexander_textbook.pdf',
  },
  {
    year: 'GCSE (9–1)',
    ks: 'OCR Ancient J198/02',
    uid: 'ocr_foundations_of_rome',
    name: 'The Foundations of Rome (753–440 BC)',
    enquiries: '12 Lessons',
    hours: '24 Hours',
    workbookText: 'Key Topic Workbooks (KT1–4) + 48p Master',
    textbookText: '28p Master Classroom Textbook',
    mapText: 'Seven Hills, Tiber & Early Latium Atlas',
    workbookPdf: '/pdfs/ocr_foundations_of_rome_pupil_workbook_KT1.pdf',
    textbookPdf: '/pdfs/ocr_foundations_of_rome_textbook.pdf',
  },
  {
    year: 'GCSE (9–1)',
    ks: 'OCR Ancient J198/02',
    uid: 'ocr_cleopatra',
    name: 'Cleopatra: Rome and Egypt (69–30 BC)',
    enquiries: '12 Lessons',
    hours: '24 Hours',
    workbookText: 'Key Topic Workbooks (KT1–4) + 48p Master',
    textbookText: '28p Master Classroom Textbook',
    mapText: 'Alexandria, Rome, Tarsus & Actium Atlas',
    workbookPdf: '/pdfs/ocr_cleopatra_pupil_workbook_KT1.pdf',
    textbookPdf: '/pdfs/ocr_cleopatra_textbook.pdf',
  },
  {
    year: 'Year 7',
    ks: 'Key Stage 3',
    uid: 'pre_1066_britain',
    name: 'Before 1066: Thinking Like a Historian & Early Britain',
    enquiries: '5 Enquiries',
    hours: '8 Hours',
    workbookText: 'Consumable Pupil Workbook',
    textbookText: 'Classroom Textbook',
    mapText: 'Pre-1066 Britain Atlas',
  },
  {
    year: 'Year 7',
    ks: 'Key Stage 3',
    uid: 'medieval_lives_and_wars',
    name: 'Medieval Lives, Faith, Women & Divided Kingdoms (1100–1485)',
    enquiries: '5 Enquiries',
    hours: '8 Hours',
    workbookText: 'Consumable Pupil Workbook',
    textbookText: 'Classroom Textbook',
    mapText: 'Medieval Kingdoms Atlas',
  },
  {
    year: 'Year 7',
    ks: 'Key Stage 3',
    uid: 'ks3_migration_britain',
    name: 'Migration to Britain Through Time (c. AD 43–1905)',
    enquiries: '6 Enquiries',
    hours: '9 Hours',
    workbookText: 'Consumable Pupil Workbook',
    textbookText: 'Classroom Textbook',
    mapText: 'Migration Routes Atlas',
  },
  {
    year: 'Year 8',
    ks: 'Key Stage 3',
    uid: 'stuarts_civil_war',
    name: 'A World Turned Upside Down: Stuarts, Civil War, Witchcraft & 1689 (1603–1689)',
    enquiries: '6 Enquiries',
    hours: '9 Hours',
    workbookText: 'Consumable Pupil Workbook',
    textbookText: 'Classroom Textbook',
    mapText: 'Civil War Britain Atlas',
  },
  {
    year: 'Year 8',
    ks: 'Key Stage 3',
    uid: 'early_modern_empires',
    name: 'Gunpowder & Oceanic Empires (c. 1450–1750)',
    enquiries: '6 Enquiries',
    hours: '9 Hours',
    workbookText: 'Consumable Pupil Workbook',
    textbookText: 'Classroom Textbook',
    mapText: 'Global Empires Atlas',
  },
  {
    year: 'Years 7–9',
    ks: 'Key Stage 3',
    uid: 'ks3_local_history_detective',
    name: 'Local History Detective Toolkit: Landscapes, Archives & Public Memory',
    enquiries: '5 Enquiries',
    hours: '8 Hours',
    workbookText: 'Consumable Pupil Workbook',
    textbookText: 'Classroom Textbook',
    mapText: 'Local Archive Fieldwork Atlas',
  },
  {
    year: 'Year 9',
    ks: 'Key Stage 3',
    uid: 'russia_china_revolutions',
    name: 'Revolutions of the East: Russia & China (1900–1976)',
    enquiries: '6 Enquiries',
    hours: '9 Hours',
    workbookText: 'Consumable Pupil Workbook',
    textbookText: 'Classroom Textbook',
    mapText: 'Russia & China Atlas',
  },
].map((row) => ({ ...row, name: getCanonicalUnitTitle(row.uid, row.name) }));

export async function renderDepartmentPortal(targetTab = 'tracker') {
  if (!isStaffModeActive()) {
    switchView('dashboard');
    return;
  }
  if (targetTab === 'guidance' || targetTab === 'policies') {
    activePortalTab = 'governance';
  } else {
    activePortalTab = targetTab;
  }
  const container = document.getElementById('main-content');
  if (!container) return;

  container.innerHTML = `
    <style>
      .portal-nav-tab {
        display: inline-flex;
        align-items: center;
        gap: 8px;
        padding: 10px 18px;
        border-radius: 8px 8px 0 0;
        font-family: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif;
        font-size: 0.88rem;
        font-weight: 700;
        border: 1.5px solid transparent;
        border-bottom: none;
        background: transparent;
        color: #64748b;
        cursor: pointer;
        transition: all 0.15s ease;
        position: relative;
        bottom: -2px;
        white-space: nowrap;
      }
      .portal-nav-tab:hover {
        color: #1e3a8a;
        background: rgba(241, 245, 249, 0.8);
      }
      .portal-nav-tab.active {
        color: #1e3a8a;
        background: #ffffff;
        border-color: #cbd5e1;
        border-bottom: 2px solid #ffffff;
        box-shadow: 0 -2px 6px rgba(0,0,0,0.03);
      }
    </style>

    <div class="department-portal-wrapper" style="padding: 24px 32px; max-width: 1400px; margin: 0 auto;">
      
      <!-- Top Department Header -->
      <div style="display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 24px; flex-wrap: wrap; gap: 16px; border-bottom: 2px solid var(--border-color, #e2e8f0); padding-bottom: 18px;">
        <div>
          <div style="display: inline-flex; align-items: center; gap: 8px; background: rgba(30, 58, 138, 0.08); border: 1px solid rgba(30, 58, 138, 0.25); color: #1e3a8a; padding: 4px 12px; border-radius: 20px; font-size: 0.78rem; font-weight: 800; text-transform: uppercase; letter-spacing: 0.08em; margin-bottom: 8px;">
            <i class="fa-solid fa-landmark"></i> The History Department
          </div>
          <h1 style="font-family: var(--font-display, 'Outfit', 'Inter', sans-serif); font-size: 2.1rem; color: var(--text-primary, #0f172a); margin: 0 0 6px 0; font-weight: 800;">
            Department Handbook &amp; Curriculum Portal
          </h1>
          <p style="margin: 0; color: var(--text-muted, #64748b); font-size: 0.95rem; line-height: 1.5;">
            Whole-school curriculum intent, schemes of work, teaching routines, assessment policies, and pedagogical standards.
          </p>
        </div>

        <div style="display: flex; gap: 8px; align-items: center; flex-wrap: wrap;">
          <button type="button" onclick="window.switchPortalTab('sequence')" class="btn btn-outline-primary" style="display: inline-flex; align-items: center; gap: 6px; padding: 7px 14px; border-radius: 6px; font-size: 0.82rem; font-weight: 700; border: 1.5px solid #1e3a8a; color: #1e3a8a; background: #fff; cursor: pointer; transition: all 0.15s ease;" onmouseover="this.style.background='#eff6ff'" onmouseout="this.style.background='#fff'">
            <i class="fa-solid fa-table-columns"></i> All-Through Sequence (KS2–Y11)
          </button>
          <a href="${resolvePdfUrl('/pdfs/history_marking_and_feedback_policy_v2.pdf')}" target="_blank" class="btn btn-outline-primary" style="display: inline-flex; align-items: center; gap: 6px; padding: 7px 14px; border-radius: 6px; font-size: 0.82rem; font-weight: 700; text-decoration: none; border: 1.5px solid #0369a1; color: #0369a1; background: #fff; transition: all 0.15s ease;" onmouseover="this.style.background='#f0f9ff'" onmouseout="this.style.background='#fff'">
            <i class="fa-solid fa-file-signature"></i> Marking Policy (PDF)
          </a>
          <a href="/history_revision_hub_guidance/Guide_03_Reprographics_and_Print_Handbook.pdf" target="_blank" class="btn btn-outline-primary" style="display: inline-flex; align-items: center; gap: 6px; padding: 7px 14px; border-radius: 6px; font-size: 0.82rem; font-weight: 700; text-decoration: none; border: 1.5px solid #047857; color: #047857; background: #fff; transition: all 0.15s ease;" onmouseover="this.style.background='#ecfdf5'" onmouseout="this.style.background='#fff'">
            <i class="fa-solid fa-print"></i> Reprographics Guide (PDF)
          </a>
          <button type="button" onclick="window.openCoverStudio && window.openCoverStudio()" class="btn btn-primary" style="display: inline-flex; align-items: center; gap: 6px; padding: 7px 14px; border-radius: 6px; font-size: 0.82rem; font-weight: 700; background: #b45309; color: #fff; border: 1.5px solid #b45309; cursor: pointer; box-shadow: 0 2px 5px rgba(180, 83, 9, 0.25);">
            <i class="fa-solid fa-envelope-open-text"></i> Cover Studio
          </button>
        </div>
      </div>

      <!-- High-Level Department Pillars Metrics -->
      <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 16px; margin-bottom: 28px;">
        <div style="background: #ffffff; border: 1.5px solid #e2e8f0; border-radius: 12px; padding: 18px; box-shadow: 0 2px 6px rgba(0,0,0,0.03);">
          <div style="font-size: 0.75rem; font-weight: 800; color: #64748b; text-transform: uppercase; letter-spacing: 0.08em; margin-bottom: 6px;">
            Curriculum Scope
          </div>
          <div style="font-size: 1.85rem; font-weight: 900; color: #0f172a; font-family: 'Inter', sans-serif;">
            30 Units <span style="font-size: 0.88rem; font-weight: 600; color: #1e3a8a;">(KS2 &bull; KS3 &bull; GCSE)</span>
          </div>
          <div style="font-size: 0.82rem; color: #047857; margin-top: 4px; font-weight: 700;">
            <i class="fa-solid fa-check-circle"></i> Chronological Breadth Prehistory–Present
          </div>
        </div>

        <div style="background: #ffffff; border: 1.5px solid #e2e8f0; border-radius: 12px; padding: 18px; box-shadow: 0 2px 6px rgba(0,0,0,0.03);">
          <div style="font-size: 0.75rem; font-weight: 800; color: #64748b; text-transform: uppercase; letter-spacing: 0.08em; margin-bottom: 6px;">
            Published Enquiries
          </div>
          <div style="font-size: 1.85rem; font-weight: 900; color: #0f172a; font-family: 'Inter', sans-serif;">
            237 Enquiries
          </div>
          <div style="font-size: 0.82rem; color: #047857; margin-top: 4px; font-weight: 700;">
            <i class="fa-solid fa-check-circle"></i> Story-First Disciplinary Model
          </div>
        </div>

        <div style="background: #ffffff; border: 1.5px solid #e2e8f0; border-radius: 12px; padding: 18px; box-shadow: 0 2px 6px rgba(0,0,0,0.03);">
          <div style="font-size: 0.75rem; font-weight: 800; color: #64748b; text-transform: uppercase; letter-spacing: 0.08em; margin-bottom: 6px;">
            Disciplinary Vocabulary
          </div>
          <div style="font-size: 1.85rem; font-weight: 900; color: #0f172a; font-family: 'Inter', sans-serif;">
            1,380+ Terms
          </div>
          <div style="font-size: 0.82rem; color: #047857; margin-top: 4px; font-weight: 700;">
            <i class="fa-solid fa-spell-check"></i> Tier 2 &amp; Tier 3 Historical Lexicon
          </div>
        </div>

        <div style="background: #ffffff; border: 1.5px solid #e2e8f0; border-radius: 12px; padding: 18px; box-shadow: 0 2px 6px rgba(0,0,0,0.03);">
          <div style="font-size: 0.75rem; font-weight: 800; color: #64748b; text-transform: uppercase; letter-spacing: 0.08em; margin-bottom: 6px;">
            Learning Publications
          </div>
          <div style="font-size: 1.45rem; font-weight: 900; color: #047857; font-family: 'Inter', sans-serif; line-height: 1.25; margin-top: 4px;">
            Dual Anthologies
          </div>
          <div style="font-size: 0.82rem; color: #047857; margin-top: 4px; font-weight: 700;">
            <i class="fa-solid fa-book-bookmark"></i> Saddle-Stitch Workbooks &amp; Textbooks
          </div>
        </div>
      </div>

      <!-- Navigation Tabs Bar (Unified Single Staff Portal) -->
      <div style="display: flex; gap: 8px; border-bottom: 2px solid #cbd5e1; margin-bottom: 24px; overflow-x: auto; padding-bottom: 2px;">
        <button type="button" data-tab="tracker" class="portal-nav-tab ${activePortalTab === 'tracker' ? 'active' : ''}" onclick="window.switchPortalTab('tracker')">
          <i class="fa-solid fa-print"></i> 1. Print-Room &amp; All Booklets
        </button>
        <button type="button" data-tab="curriculum" class="portal-nav-tab ${activePortalTab === 'curriculum' ? 'active' : ''}" onclick="window.switchPortalTab('curriculum')">
          <i class="fa-solid fa-map-location-dot"></i> 2. Schemes of Work (KS2–GCSE)
        </button>
        <button type="button" data-tab="sequence" class="portal-nav-tab ${activePortalTab === 'sequence' ? 'active' : ''}" onclick="window.switchPortalTab('sequence')">
          <i class="fa-solid fa-table-columns"></i> 3. All-Through Sequence (KS2–Y11)
        </button>
        <button type="button" data-tab="pedagogy" class="portal-nav-tab ${activePortalTab === 'pedagogy' ? 'active' : ''}" onclick="window.switchPortalTab('pedagogy')">
          <i class="fa-solid fa-brain"></i> 4. Disciplinary Pedagogy
        </button>
        <button type="button" data-tab="governance" class="portal-nav-tab ${activePortalTab === 'governance' ? 'active' : ''}" onclick="window.switchPortalTab('governance')">
          <i class="fa-solid fa-file-shield"></i> 5. Policies &amp; Handbooks
        </button>
      </div>

      <!-- Tab Content Area -->
      <div id="portal-tab-content"></div>
    </div>
  `;

  renderActivePortalTab();
}

function renderActivePortalTab() {
  const contentEl = document.getElementById('portal-tab-content');
  if (!contentEl) return;

  if (activePortalTab === 'curriculum') {
    renderCurriculumTab(contentEl);
  } else if (activePortalTab === 'sequence') {
    renderSequenceView(contentEl);
  } else if (activePortalTab === 'pedagogy') {
    renderPedagogyTab(contentEl);
  } else if (activePortalTab === 'tracker') {
    renderTrackerTab(contentEl);
  } else if (
    activePortalTab === 'governance' ||
    activePortalTab === 'guidance' ||
    activePortalTab === 'policies'
  ) {
    renderGovernanceTab(contentEl);
  }
}

// -------------------------------------------------------------
// TAB 1: PRINT-ROOM & ALL BOOKLETS DIRECTORY (100% CATALOG DRIVEN)
// -------------------------------------------------------------
function renderTrackerTab(container) {
  const pillLink = (href, label, bg, color, border, title = '') => {
    if (!href) return '';
    const resolvedHref = /^\/?pdfs\//i.test(String(href).trim()) ? resolvePdfUrl(href) : href;
    const cleanTitle = String(title || label)
      .replace(/<[^>]+>/g, ' ')
      .replace(/\s+/g, ' ')
      .replace(/"/g, '&quot;')
      .trim();
    return `<a href="${resolvedHref}" target="_blank" title="${cleanTitle}" style="display:inline-flex;align-items:center;gap:4px;font-size:0.74rem;font-weight:700;padding:3px 8px;border-radius:5px;text-decoration:none;background:${bg};color:${color};border:1px solid ${border};white-space:nowrap;">${label}</a>`;
  };

  const classifyTrackerStage = (u) => {
    const uid = String(u.uid || '');
    const ks = String(u.ks || '');
    const yr = String(u.year || '');
    if (uid.startsWith('ks1_') || yr.includes('Key Stage 1') || ks.includes('KS1')) return 'ks1';
    if (uid.startsWith('ks2_') || yr.includes('Key Stage 2') || ks.includes('KS2')) return 'ks2';
    if (uid.startsWith('cie_') || uid.startsWith('igcse_')) return 'igcse';
    if (uid.startsWith('aqa_') || ks.includes('AQA')) return 'aqa';
    if (uid.startsWith('ocr_') || ks.includes('OCR')) return 'ocr';
    if (yr.includes('GCSE') || ks.includes('Edexcel')) return 'edexcel';
    return 'ks3';
  };

  const pinnedBookmarks = getUnifiedTeacherClasses();
  const pinnedUnitIds = new Set(pinnedBookmarks.map((b) => String(b.unitId || '').trim()).filter(Boolean));
  const myCount = UNIT_HEALTH_DATA.filter((u) => pinnedUnitIds.has(u.uid)).length;
  if (trackerStageFilter === 'my' && myCount === 0) trackerStageFilter = 'all';

  const getFilteredTrackerUnits = () => {
    const q = trackerSearchQuery.trim().toLowerCase();
    return UNIT_HEALTH_DATA.filter((u) => {
      if (trackerStageFilter === 'my' && !pinnedUnitIds.has(u.uid)) return false;
      if (trackerStageFilter !== 'all' && trackerStageFilter !== 'my' && classifyTrackerStage(u) !== trackerStageFilter) {
        return false;
      }
      if (!q) return true;
      const hay = `${u.name} ${u.uid} ${u.year} ${u.ks}`.toLowerCase();
      return q.split(/\s+/).filter(Boolean).every((tok) => hay.includes(tok));
    });
  };

  const buildRowsHtml = (rows) => {
    if (!rows.length) {
      return `<tr><td colspan="6" style="padding: 24px; text-align: center; color: #64748b; font-weight: 600;">No curriculum units match your current filter or search.</td></tr>`;
    }
    return rows.map((u, idx) => {
      const bg = idx % 2 === 0 ? '#ffffff' : '#f8fafc';
      const cat = UNIT_RESOURCES_CATALOG[u.uid] || {};

      const wbPills = [];
      if (cat.workbook && Array.isArray(cat.workbook.editions) && cat.workbook.editions.length > 0) {
        cat.workbook.editions.forEach((ed) => {
          const shortCode = ed.id === 'western_front' ? 'WF' : ed.id === '18th_19th' ? 'Era 3' : ed.id === 'medieval' ? 'Era 1' : ed.id === 'renaissance' ? 'Era 2' : ed.id === 'modern' ? 'Era 4' : ed.id;
          const href = ed.pdfUrl && isVerifiedPdf(ed.pdfUrl) ? ed.pdfUrl : ed.htmlUrl;
          wbPills.push(pillLink(href, `<i class="fa-solid fa-file-pen"></i> ${shortCode} WB`, '#eff6ff', '#1e3a8a', '#bfdbfe', ed.label));
          if (ed.msPdfUrl || ed.msHtmlUrl) {
            const msHref = ed.msPdfUrl && isVerifiedPdf(ed.msPdfUrl) ? ed.msPdfUrl : ed.msHtmlUrl;
            wbPills.push(pillLink(msHref, `<i class="fa-solid fa-key"></i> ${shortCode} MS`, '#ecfdf5', '#065f46', '#a7f3d0', `${ed.label} — Mark Scheme`));
          }
        });
      } else if (cat.workbook) {
        const href = cat.workbook.pdfUrl && isVerifiedPdf(cat.workbook.pdfUrl) ? cat.workbook.pdfUrl : cat.workbook.htmlUrl;
        wbPills.push(pillLink(href, `<i class="fa-solid fa-file-pen"></i> Workbook (${cat.workbook.pages || 'PDF'})`, '#eff6ff', '#1e3a8a', '#bfdbfe'));
        if (cat.workbook.markSchemePdfUrl || cat.workbook.markSchemeHtmlUrl) {
          const msHref = cat.workbook.markSchemePdfUrl && isVerifiedPdf(cat.workbook.markSchemePdfUrl) ? cat.workbook.markSchemePdfUrl : cat.workbook.markSchemeHtmlUrl;
          wbPills.push(pillLink(msHref, `<i class="fa-solid fa-key"></i> Mark Scheme`, '#ecfdf5', '#065f46', '#a7f3d0'));
        }
      }

      const tbPills = [];
      if (cat.textbook && Array.isArray(cat.textbook.editions) && cat.textbook.editions.length > 0) {
        const firstKt = cat.textbook.editions[0].id || 'KT1';
        tbPills.push(`<button type="button" onclick="if(window.openDigitalTextbookReader){window.openDigitalTextbookReader('${u.uid}', '${firstKt}', 0);}else if(window.switchView){window.switchView('reader', '${u.uid}:${firstKt}:0');}" title="Launch Interactive 2-Page Flipbook Reader" style="display: inline-flex; align-items: center; gap: 4px; padding: 4px 8px; border-radius: 5px; font-size: 0.72rem; font-weight: 800; background: #e0f2fe; color: #0369a1; border: 1px solid #7dd3fc; cursor: pointer; white-space: nowrap;"><i class="fa-solid fa-book-open-reader"></i> Flipbook</button>`);
        cat.textbook.editions.forEach((ed) => {
          const shortCode = ed.id === 'western_front' ? 'WF' : ed.id === '18th_19th' ? 'Era 3' : ed.id === 'medieval' ? 'Era 1' : ed.id === 'renaissance' ? 'Era 2' : ed.id === 'modern' ? 'Era 4' : ed.id;
          const href = ed.pdfUrl && isVerifiedPdf(ed.pdfUrl) ? ed.pdfUrl : ed.htmlUrl;
          tbPills.push(pillLink(href, `<i class="fa-solid fa-book-open"></i> ${shortCode}`, '#f8fafc', '#0f172a', '#cbd5e1', ed.label));
        });
      } else if (cat.textbook) {
        tbPills.push(`<button type="button" onclick="if(window.openDigitalTextbookReader){window.openDigitalTextbookReader('${u.uid}', 'MAIN', 0);}else if(window.switchView){window.switchView('reader', '${u.uid}:MAIN:0');}" title="Launch Interactive 2-Page Flipbook Reader" style="display: inline-flex; align-items: center; gap: 4px; padding: 4px 8px; border-radius: 5px; font-size: 0.72rem; font-weight: 800; background: #e0f2fe; color: #0369a1; border: 1px solid #7dd3fc; cursor: pointer; white-space: nowrap;"><i class="fa-solid fa-book-open-reader"></i> Flipbook</button>`);
        const href = cat.textbook.pdfUrl && isVerifiedPdf(cat.textbook.pdfUrl) ? cat.textbook.pdfUrl : cat.textbook.htmlUrl;
        tbPills.push(pillLink(href, `<i class="fa-solid fa-book-open"></i> Textbook (${cat.textbook.pages || 'PDF'})`, '#f8fafc', '#0f172a', '#cbd5e1'));
      }

      const extraPills = [];
      if (cat.retrieval && Array.isArray(cat.retrieval.editions) && cat.retrieval.editions.length > 0) {
        cat.retrieval.editions.forEach((ed) => {
          const rcHref = ed.pdfUrl && isVerifiedPdf(ed.pdfUrl) ? ed.pdfUrl : ed.htmlUrl;
          extraPills.push(pillLink(rcHref, `<i class="fa-solid fa-list-check"></i> ${ed.id === 'western_front' ? 'WF' : 'Thematic'} RC`, '#f5f3ff', '#5b21b6', '#ddd6fe', ed.label));
        });
      } else if (cat.retrieval) {
        const rcHref = cat.retrieval.pdfUrl && isVerifiedPdf(cat.retrieval.pdfUrl) ? cat.retrieval.pdfUrl : cat.retrieval.htmlUrl;
        extraPills.push(pillLink(rcHref, `<i class="fa-solid fa-list-check"></i> Retrieval (${cat.retrieval.pages || ''})`, '#f5f3ff', '#5b21b6', '#ddd6fe', cat.retrieval.title));
      }
      if (cat.revisionGuide) {
        const rgHref = cat.revisionGuide.pdfUrl && isVerifiedPdf(cat.revisionGuide.pdfUrl) ? cat.revisionGuide.pdfUrl : cat.revisionGuide.htmlUrl;
        extraPills.push(pillLink(rgHref, `<i class="fa-solid fa-bolt"></i> Revision Guide`, '#fffbeb', '#92400e', '#fde68a', cat.revisionGuide.title));
      }
      if (cat.schemeOfWork) {
        const sowHref = cat.schemeOfWork.pdfUrl && isVerifiedPdf(cat.schemeOfWork.pdfUrl) ? cat.schemeOfWork.pdfUrl : cat.schemeOfWork.htmlUrl;
        extraPills.push(pillLink(sowHref, `<i class="fa-solid fa-clipboard-list"></i> SOW`, '#f0fdfa', '#0f766e', '#99f6e4', cat.schemeOfWork.title));
      }
      const postcardPdf = `/pdfs/postcards/${u.uid}_praise_postcards.pdf`;
      if (isVerifiedPdf(postcardPdf)) {
        const pc = resolvePostcardsForUnit(u.uid);
        extraPills.push(
          pillLink(
            postcardPdf,
            `<i class="fa-solid fa-award"></i> Postcards (8)`,
            '#fffbeb',
            '#92400e',
            '#fcd34d',
            `${u.name} — 8-Card Unit Praise Postcards (4p A4 Duplex PDF)`
          )
        );
        extraPills.push(
          `<a href="${pc.studioUrl}" target="_blank" rel="noopener" title="Open ${u.name} in Praise Postcards Studio (Hand-Delivery, Mono &amp; Custom Header)" style="display:inline-flex;align-items:center;gap:4px;font-size:0.74rem;font-weight:700;padding:3px 8px;border-radius:5px;text-decoration:none;background:#ffffff;color:#92400e;border:1px solid #fcd34d;white-space:nowrap;">Studio</a>`
        );
      }

      return `
        <tr style="background: ${bg}; border-bottom: 1px solid #e2e8f0;">
          <td style="padding: 12px 14px; font-weight: 700; color: #1e3a8a; white-space: nowrap; vertical-align: top;">
            ${u.year}
            <span style="font-size: 0.72rem; font-weight: 600; color: #64748b; display: block;">${u.ks}</span>
          </td>
          <td style="padding: 12px 14px; vertical-align: top;">
            <div style="font-weight: 800; color: #0f172a;">${u.name}</div>
            <div style="font-size: 0.74rem; color: #64748b; margin-top: 2px;">${u.enquiries} &bull; ${u.hours}</div>
          </td>
          <td style="padding: 12px 14px; vertical-align: top;">
            <div style="display: flex; flex-wrap: wrap; gap: 5px;">${wbPills.join('')}</div>
          </td>
          <td style="padding: 12px 14px; vertical-align: top;">
            <div style="display: flex; flex-wrap: wrap; gap: 5px;">${tbPills.join('')}</div>
          </td>
          <td style="padding: 12px 14px; vertical-align: top;">
            <div style="display: flex; flex-wrap: wrap; gap: 5px;">${extraPills.join('')}</div>
          </td>
          <td style="padding: 12px 14px; text-align: right; white-space: nowrap; vertical-align: top;">
            <button type="button" onclick="window.switchView('lessons', '${u.uid}')" title="Open Unit Lessons" style="padding: 6px 10px; background: #047857; color: #fff; border: none; border-radius: 6px; cursor: pointer; font-size: 0.75rem; font-weight: 700;">
              <i class="fa-solid fa-play"></i> Open
            </button>
          </td>
        </tr>
      `;
    }).join('');
  };

  const stageFilterDefs = [
    { id: 'all', label: 'All Units', count: UNIT_HEALTH_DATA.length },
    ...(myCount > 0 ? [{ id: 'my', label: 'My Pinned Classes', count: myCount, isAmber: true }] : []),
    { id: 'ks1', label: 'KS1', count: UNIT_HEALTH_DATA.filter((u) => classifyTrackerStage(u) === 'ks1').length },
    { id: 'ks2', label: 'KS2', count: UNIT_HEALTH_DATA.filter((u) => classifyTrackerStage(u) === 'ks2').length },
    { id: 'ks3', label: 'KS3', count: UNIT_HEALTH_DATA.filter((u) => classifyTrackerStage(u) === 'ks3').length },
    { id: 'edexcel', label: 'Edexcel GCSE', count: UNIT_HEALTH_DATA.filter((u) => classifyTrackerStage(u) === 'edexcel').length },
    { id: 'aqa', label: 'AQA GCSE', count: UNIT_HEALTH_DATA.filter((u) => classifyTrackerStage(u) === 'aqa').length },
    { id: 'ocr', label: 'OCR Ancient', count: UNIT_HEALTH_DATA.filter((u) => classifyTrackerStage(u) === 'ocr').length },
    { id: 'igcse', label: 'IGCSE', count: UNIT_HEALTH_DATA.filter((u) => classifyTrackerStage(u) === 'igcse').length },
  ];

  const initialRows = getFilteredTrackerUnits();

  container.innerHTML = `
    <div style="background: #ffffff; border: 1.5px solid #e2e8f0; border-radius: 12px; overflow: hidden; box-shadow: 0 4px 12px rgba(0,0,0,0.04);">
      <div style="padding: 18px 24px; background: #f8fafc; border-bottom: 1.5px solid #e2e8f0; display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 12px;">
        <div>
          <h3 style="margin: 0; font-size: 1.25rem; font-weight: 800; color: #0f172a; font-family: var(--font-display, 'Outfit', 'Inter', sans-serif);">
            Print-Room Directory: Every Booklet, Mark Scheme &amp; Copy Spec (${UNIT_HEALTH_DATA.length} Courses)
          </h3>
          <p style="margin: 4px 0 0 0; font-size: 0.86rem; color: #64748b;">
            Default Print-Room Instruction for all Textbooks, Workbooks &amp; Retrieval Companions: <strong>A3 Landscape &bull; 2-Up Booklet &bull; Flip on Short Edge &bull; Saddle-Stitch</strong> (Revision Guides &amp; Mark Schemes: <strong>A4 Portrait &bull; Flip Long Edge</strong>).
          </p>
        </div>
      </div>

      <div style="padding: 12px 24px; background: #f0fdfa; border-bottom: 1.5px solid #99f6e4; display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 10px;">
        <div style="font-size: 0.83rem; color: #134e4a; line-height: 1.45;">
          <strong style="color: #0f766e;"><i class="fa-solid fa-compass"></i> DfE Statutory KS3 Local History Provision:</strong>
          Cross-listed <strong>KS2–KS3 Bridge Local History Detective Toolkit</strong> (6 enquiries: place-names, 1880s OS maps, High Street clues, 1881 Census, CWGC War Memorials &amp; oral history) + opt-in <strong>Regional Local History Packs</strong> (e.g. <em>Solent &amp; Hampshire</em> — toggleable per school in School Controls).
        </div>
        <div style="display: flex; flex-wrap: wrap; gap: 6px; align-items: center;">
          ${pillLink('/pdfs/ks2_local_history_detective_pupil_workbook.pdf', '<i class="fa-solid fa-file-pen"></i> Illustrated Local History Workbook (16p)', '#ffffff', '#0f766e', '#5eead4', 'Illustrated Primary Pupil Workbook (16p)')}
          ${pillLink('/pdfs/ks2_local_history_detective_textbook.pdf', '<i class="fa-solid fa-book-open"></i> Bridge Textbook (16p)', '#ffffff', '#0f766e', '#5eead4')}
          ${pillLink('/pdfs/fareham_red_brick_chimneys_local_study.pdf', '<i class="fa-solid fa-landmark"></i> Solent Regional Study (4p)', '#ffffff', '#1e3a8a', '#bfdbfe', 'Regional Local History Pack: Fareham Red Brick, Clay Pits & Tallboy Chimneys (1780–1914)')}
          <button type="button" onclick="window.openSchoolControlsModal && window.openSchoolControlsModal()" style="padding: 4px 10px; background: #0f766e; color: #ffffff; border: none; border-radius: 5px; font-size: 0.74rem; font-weight: 700; cursor: pointer;">
            <i class="fa-solid fa-sliders"></i> Regional Packs
          </button>
        </div>
      </div>

      <div style="padding: 12px 24px; background: #fffbeb; border-bottom: 1.5px solid #fde68a; display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 10px;">
        <div style="font-size: 0.83rem; color: #78350f; line-height: 1.45;">
          <strong style="color: #92400e;"><i class="fa-solid fa-award"></i> Free Classroom Praise Postcards (296 Pure PD/CC0 Plates):</strong>
          Series I (16 universal museum cards) + 35 KS1–GCSE curriculum packs with evergreen HistoryStep QR codes. Print <strong>A4 Landscape &bull; 100% Actual Size &bull; Flip Short Edge</strong>.
        </div>
        <div style="display: flex; flex-wrap: wrap; gap: 6px; align-items: center;">
          <a href="/praise-postcards/" target="_blank" rel="noopener" style="display:inline-flex;align-items:center;gap:5px;font-size:0.74rem;font-weight:800;padding:4px 10px;border-radius:5px;text-decoration:none;background:#b45309;color:#ffffff;border:1px solid #92400e;white-space:nowrap;"><i class="fa-solid fa-award"></i> Launch Postcards Studio</a>
          ${pillLink('/pdfs/history_praise_postcards_series1.pdf', '<i class="fa-solid fa-file-pdf"></i> Series I Deck (16 Cards)', '#ffffff', '#92400e', '#fcd34d', 'Series I: The Historian’s Collection — 16 Praise Postcards (8p A4 Duplex PDF)')}
          ${pillLink('/pdfs/history_praise_postcards_series1_guide.pdf', '<i class="fa-solid fa-scissors"></i> Print &amp; Cut Guide', '#ffffff', '#78350f', '#fde68a', '1-Page Reprographics & Guillotine Print Guide')}
        </div>
      </div>

      <search aria-label="Filter Print-Room Directory" style="display: block; padding: 12px 24px; background: #f8fafc; border-bottom: 1.5px solid #e2e8f0;">
        <div style="display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 10px;">
          <div style="display: flex; flex-wrap: wrap; gap: 6px; align-items: center;" role="group" aria-label="Filter units by stage or exam board">
            ${stageFilterDefs
              .map((f) => {
                const isAct = trackerStageFilter === f.id;
                const bg = isAct ? (f.isAmber ? '#b45309' : '#0f172a') : (f.isAmber ? '#fffbeb' : '#ffffff');
                const col = isAct ? '#ffffff' : (f.isAmber ? '#92400e' : '#334155');
                const brd = isAct ? (f.isAmber ? '#92400e' : '#0f172a') : (f.isAmber ? '#fcd34d' : '#cbd5e1');
                return `<button type="button" class="dp-stage-pill" data-dp-stage="${f.id}" aria-pressed="${isAct ? 'true' : 'false'}" style="padding: 4px 8.5px; border-radius: 999px; font-size: 0.72rem; font-weight: 700; cursor: pointer; border: 1px solid ${brd}; background: ${bg}; color: ${col}; white-space: nowrap;">${f.label} <span style="opacity:0.8;font-variant-numeric:tabular-nums;">(${f.count})</span></button>`;
              })
              .join('')}
          </div>
          <div style="display: flex; align-items: center; gap: 8px; flex: 0 1 280px; min-width: min(230px, 100%);">
            <label for="dp-tracker-search" style="position:absolute;clip-path:inset(50%);overflow:hidden;width:1px;height:1px;white-space:nowrap;">Search Print-Room units</label>
            <input type="search" id="dp-tracker-search" value="${String(trackerSearchQuery).replace(/"/g, '&quot;')}" placeholder="Search all ${UNIT_HEALTH_DATA.length} units..." autocomplete="off" style="width: 100%; padding: 7px 11px; border: 1.5px solid #cbd5e1; border-radius: 8px; font-size: max(1rem, 0.88rem); color: #0f172a; background: #ffffff;" />
          </div>
        </div>
        <div style="display: flex; align-items: center; justify-content: space-between; gap: 10px; flex-wrap: wrap; margin-top: 8px; font-size: 0.76rem; color: #475569; font-weight: 600;">
          <span id="dp-tracker-count">Showing ${initialRows.length} of ${UNIT_HEALTH_DATA.length} courses</span>
          ${myCount > 0 ? `<a href="/praise-postcards/#my-units" target="_blank" rel="noopener" style="color: #92400e; font-weight: 700; text-decoration: none;"><i class="fa-solid fa-award"></i> Open My Classes Postcards &rarr;</a>` : ''}
        </div>
      </search>

      <div style="overflow-x: auto;">
        <table style="width: 100%; border-collapse: collapse; text-align: left; font-size: 0.85rem;">
          <thead>
            <tr style="background: #0f172a; color: #ffffff; text-transform: uppercase; font-size: 0.7rem; letter-spacing: 0.07em;">
              <th style="padding: 11px 14px;">Stage</th>
              <th style="padding: 11px 14px;">Curriculum Unit</th>
              <th style="padding: 11px 14px;">Pupil Workbooks &amp; Mark Schemes</th>
              <th style="padding: 11px 14px;">Classroom Textbooks</th>
              <th style="padding: 11px 14px;">Retrieval, Guides &amp; SOW</th>
              <th style="padding: 11px 14px; text-align: right;">Unit</th>
            </tr>
          </thead>
          <tbody id="dp-tracker-tbody">
            ${buildRowsHtml(initialRows)}
          </tbody>
        </table>
      </div>
    </div>
  `;

  const syncTableOnly = () => {
    const rows = getFilteredTrackerUnits();
    const tbody = container.querySelector('#dp-tracker-tbody');
    if (tbody) tbody.innerHTML = buildRowsHtml(rows);
    const cnt = container.querySelector('#dp-tracker-count');
    if (cnt) cnt.textContent = `Showing ${rows.length} of ${UNIT_HEALTH_DATA.length} courses`;
  };

  container.querySelectorAll('[data-dp-stage]').forEach((btn) => {
    btn.addEventListener('click', () => {
      trackerStageFilter = btn.getAttribute('data-dp-stage') || 'all';
      renderTrackerTab(container);
    });
  });

  const searchInp = container.querySelector('#dp-tracker-search');
  if (searchInp) {
    searchInp.addEventListener('input', (e) => {
      trackerSearchQuery = e.target.value || '';
      syncTableOnly();
    });
  }
}

// -------------------------------------------------------------
// TAB 4: DEPARTMENT GOVERNANCE & FIELD MANUALS (SOPS + POLICIES)
// -------------------------------------------------------------
function renderGovernanceTab(container) {
  const query = guidanceSearchQuery.toLowerCase().trim();
  const filteredManuals = FIELD_MANUALS.filter((m) => {
    return (
      !query ||
      m.title.toLowerCase().includes(query) ||
      m.subtitle.toLowerCase().includes(query) ||
      m.summary.toLowerCase().includes(query) ||
      m.category.toLowerCase().includes(query) ||
      m.keyPoints.some((kp) => kp.toLowerCase().includes(query))
    );
  });

  const filteredPolicies = DEPARTMENT_POLICIES.filter((p) => {
    return (
      !query ||
      p.title.toLowerCase().includes(query) ||
      p.subtitle.toLowerCase().includes(query) ||
      p.summary.toLowerCase().includes(query) ||
      p.category.toLowerCase().includes(query) ||
      p.keyPoints.some((kp) => kp.toLowerCase().includes(query))
    );
  });

  container.innerHTML = `
    <!-- Search Bar & Header -->
    <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 24px; flex-wrap: wrap; gap: 14px;">
      <div style="position: relative; flex: 1; max-width: 500px;">
        <i class="fa-solid fa-magnifying-glass" style="position: absolute; left: 16px; top: 50%; transform: translateY(-50%); color: #94a3b8;"></i>
        <input type="text" id="guidance-search-input" value="${guidanceSearchQuery}" placeholder="Search SOPs and policies (e.g. 'marking', 'fieldwork', 'saddle stitch')..." 
               oninput="window.updateGuidanceSearch(this.value)"
               style="width: 100%; padding: 12px 16px 12px 44px; border-radius: 10px; border: 1.5px solid #cbd5e1; font-size: 0.95rem; outline: none; transition: border-color 0.2s;"
               onfocus="this.style.borderColor='#1e3a8a'" onblur="this.style.borderColor='#cbd5e1'">
      </div>
      <div style="font-size: 0.85rem; color: #64748b; font-weight: 600;">
        Showing ${filteredManuals.length + filteredPolicies.length} Governance &amp; Operational Documents
      </div>
    </div>

    <!-- Faculty Operations & Digital Studios Launchpad -->
    <div style="background: linear-gradient(135deg, #0f172a 0%, #1e293b 100%); border-radius: 14px; padding: 24px 28px; margin-bottom: 36px; color: #ffffff; border: 1.5px solid #334155; box-shadow: 0 4px 15px rgba(0,0,0,0.06);">
      <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 18px; flex-wrap: wrap; gap: 10px; border-bottom: 1px solid rgba(255,255,255,0.12); padding-bottom: 12px;">
        <div>
          <span style="font-size: 0.72rem; font-weight: 800; text-transform: uppercase; letter-spacing: 0.1em; color: #60a5fa; background: rgba(96,165,250,0.15); padding: 3px 10px; border-radius: 4px; border: 1px solid rgba(96,165,250,0.3);">
            Staff Handbooks &amp; Operations
          </span>
          <h3 style="margin: 6px 0 0 0; font-family: var(--font-display, 'Outfit', 'Inter', sans-serif); font-size: 1.35rem; color: #ffffff; font-weight: 800;">
            Department Policies, Operational Guides &amp; Handbooks
          </h3>
        </div>
        <div style="font-size: 0.82rem; color: #94a3b8;">
          Centralised access to curriculum architecture, assessment policies, reprographics guides, and emergency cover tools.
        </div>
      </div>

      <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 16px;">
        <!-- Card 1: Curriculum Map -->
        <div style="background: rgba(255,255,255,0.05); border: 1px solid rgba(255,255,255,0.12); border-radius: 10px; padding: 18px; display: flex; flex-direction: column; justify-content: space-between;">
          <div>
            <div style="display: flex; align-items: center; gap: 10px; margin-bottom: 10px;">
              <div style="width: 36px; height: 36px; border-radius: 8px; background: rgba(59,130,246,0.2); color: #60a5fa; display: flex; align-items: center; justify-content: center; font-size: 1.1rem;">
                <i class="fa-solid fa-table-columns"></i>
              </div>
              <h4 style="margin: 0; font-size: 0.95rem; font-weight: 800; color: #ffffff;">Curriculum Map</h4>
            </div>
            <p style="margin: 0 0 14px 0; font-size: 0.82rem; color: #cbd5e1; line-height: 1.45;">
              Interactive KS2 &amp; Years 7–11 progression matrix, 5-stage enquiry sequencing, and printable PDF overviews.
            </p>
          </div>
          <button type="button" onclick="window.switchPortalTab('sequence')" style="width: 100%; padding: 8px 12px; background: #2563eb; color: #ffffff; border: none; border-radius: 6px; font-size: 0.82rem; font-weight: 700; cursor: pointer; display: inline-flex; align-items: center; justify-content: center; gap: 6px;">
            <i class="fa-solid fa-arrow-right"></i> Open All-Through Sequence
          </button>
        </div>

        <!-- Card 2: Visual Source Studio -->
        <div style="background: rgba(255,255,255,0.05); border: 1px solid rgba(255,255,255,0.12); border-radius: 10px; padding: 18px; display: flex; flex-direction: column; justify-content: space-between;">
          <div>
            <div style="display: flex; align-items: center; gap: 10px; margin-bottom: 10px;">
              <div style="width: 36px; height: 36px; border-radius: 8px; background: rgba(14,165,233,0.2); color: #38bdf8; display: flex; align-items: center; justify-content: center; font-size: 1.1rem;">
                <i class="fa-solid fa-camera-retro"></i>
              </div>
              <h4 style="margin: 0; font-size: 0.95rem; font-weight: 800; color: #ffffff;">Visual Source Studio</h4>
            </div>
            <p style="margin: 0 0 14px 0; font-size: 0.82rem; color: #cbd5e1; line-height: 1.45;">
              Full-screen visual verification studio to audit authentic archival plates, image alt text, and captions.
            </p>
          </div>
          <a href="/source_visual_verification_gallery.html" target="_blank" style="width: 100%; padding: 8px 12px; background: #0369a1; color: #ffffff; text-decoration: none; border-radius: 6px; font-size: 0.82rem; font-weight: 700; display: inline-flex; align-items: center; justify-content: center; gap: 6px; box-sizing: border-box;">
            <i class="fa-solid fa-arrow-up-right-from-square"></i> Launch Visual Studio
          </a>
        </div>

        <!-- Card 3: Rights Register -->
        <div style="background: rgba(255,255,255,0.05); border: 1px solid rgba(255,255,255,0.12); border-radius: 10px; padding: 18px; display: flex; flex-direction: column; justify-content: space-between;">
          <div>
            <div style="display: flex; align-items: center; gap: 10px; margin-bottom: 10px;">
              <div style="width: 36px; height: 36px; border-radius: 8px; background: rgba(16,185,129,0.2); color: #34d399; display: flex; align-items: center; justify-content: center; font-size: 1.1rem;">
                <i class="fa-solid fa-scale-balanced"></i>
              </div>
              <h4 style="margin: 0; font-size: 0.95rem; font-weight: 800; color: #ffffff;">Rights Register</h4>
            </div>
            <p style="margin: 0 0 14px 0; font-size: 0.82rem; color: #cbd5e1; line-height: 1.45;">
              Master repository database linking archival accession numbers (IWM, Yad Vashem, TNA) and legal rights tiers.
            </p>
          </div>
          <a href="/master_rights_register.html" target="_blank" style="width: 100%; padding: 8px 12px; background: #047857; color: #ffffff; text-decoration: none; border-radius: 6px; font-size: 0.82rem; font-weight: 700; display: inline-flex; align-items: center; justify-content: center; gap: 6px; box-sizing: border-box;">
            <i class="fa-solid fa-arrow-up-right-from-square"></i> Open Rights Register
          </a>
        </div>

        <!-- Card 4: KS2 Primary Hub -->
        <div style="background: rgba(255,255,255,0.05); border: 1px solid rgba(255,255,255,0.12); border-radius: 10px; padding: 18px; display: flex; flex-direction: column; justify-content: space-between;">
          <div>
            <div style="display: flex; align-items: center; gap: 10px; margin-bottom: 10px;">
              <div style="width: 36px; height: 36px; border-radius: 8px; background: rgba(99,102,241,0.2); color: #818cf8; display: flex; align-items: center; justify-content: center; font-size: 1.1rem;">
                <i class="fa-solid fa-chalkboard-user"></i>
              </div>
              <h4 style="margin: 0; font-size: 0.95rem; font-weight: 800; color: #ffffff;">KS2 Teacher Hub</h4>
            </div>
            <p style="margin: 0 0 14px 0; font-size: 0.82rem; color: #cbd5e1; line-height: 1.45;">
              Primary phase companion hub: 12 complete Key Stage 2 courses (77 enquiries), Interactive Storybook Labs, and KS2 pupil workbooks.
            </p>
          </div>
          <a href="/ks2_portal.html" target="_blank" style="width: 100%; padding: 8px 12px; background: #4f46e5; color: #ffffff; text-decoration: none; border-radius: 6px; font-size: 0.82rem; font-weight: 700; display: inline-flex; align-items: center; justify-content: center; gap: 6px; box-sizing: border-box;">
            <i class="fa-solid fa-arrow-up-right-from-square"></i> Launch KS2 Hub
          </a>
        </div>

        <!-- Card 5: Cover Studio -->
        <div style="background: rgba(255,255,255,0.05); border: 1px solid rgba(255,255,255,0.12); border-radius: 10px; padding: 18px; display: flex; flex-direction: column; justify-content: space-between;">
          <div>
            <div style="display: flex; align-items: center; gap: 10px; margin-bottom: 10px;">
              <div style="width: 36px; height: 36px; border-radius: 8px; background: rgba(245,158,11,0.2); color: #fbbf24; display: flex; align-items: center; justify-content: center; font-size: 1.1rem;">
                <i class="fa-solid fa-envelope-open-text"></i>
              </div>
              <h4 style="margin: 0; font-size: 0.95rem; font-weight: 800; color: #ffffff;">Cover Studio</h4>
            </div>
            <p style="margin: 0 0 14px 0; font-size: 0.82rem; color: #cbd5e1; line-height: 1.45;">
              60-second cover builder generating Cover Manager emails, Pupil VLE posts, and printable A4 supply sheets with QR codes across all ${SEO_UNIT_ROUTES.length} courses.
            </p>
          </div>
          <button type="button" onclick="window.openCoverStudio && window.openCoverStudio()" style="width: 100%; padding: 8px 12px; background: #d97706; color: #ffffff; border: none; border-radius: 6px; font-size: 0.82rem; font-weight: 700; cursor: pointer; display: inline-flex; align-items: center; justify-content: center; gap: 6px;">
            <i class="fa-solid fa-bolt"></i> Open Cover Studio
          </button>
        </div>

        <!-- Card 6: Homework Studio & Diary -->
        <div style="background: rgba(255,255,255,0.05); border: 1px solid rgba(255,255,255,0.12); border-radius: 10px; padding: 18px; display: flex; flex-direction: column; justify-content: space-between;">
          <div>
            <div style="display: flex; align-items: center; gap: 10px; margin-bottom: 10px;">
              <div style="width: 36px; height: 36px; border-radius: 8px; background: rgba(59,130,246,0.22); color: #93c5fd; display: flex; align-items: center; justify-content: center; font-size: 1.1rem;">
                <i class="fa-solid fa-clipboard-list"></i>
              </div>
              <h4 style="margin: 0; font-size: 0.95rem; font-weight: 800; color: #ffffff;">Homework Studio &amp; Diary</h4>
            </div>
            <p style="margin: 0 0 14px 0; font-size: 0.82rem; color: #cbd5e1; line-height: 1.45;">
              Build hyperlinked lesson &amp; active-revision homeworks for Firefly, ClassCharts, Teams &amp; Google Classroom, with class diary &amp; spaced unit mixing.
            </p>
          </div>
          <button type="button" onclick="window.openHomeworkStudio && window.openHomeworkStudio()" style="width: 100%; padding: 8px 12px; background: #2563eb; color: #ffffff; border: none; border-radius: 6px; font-size: 0.82rem; font-weight: 700; cursor: pointer; display: inline-flex; align-items: center; justify-content: center; gap: 6px;">
            <i class="fa-solid fa-wand-magic-sparkles"></i> Open Homework Studio
          </button>
        </div>

        <!-- Card 7: Praise Postcards Studio -->
        <div style="background: rgba(255,255,255,0.05); border: 1px solid rgba(255,255,255,0.12); border-radius: 10px; padding: 18px; display: flex; flex-direction: column; justify-content: space-between;">
          <div>
            <div style="display: flex; align-items: center; gap: 10px; margin-bottom: 10px;">
              <div style="width: 36px; height: 36px; border-radius: 8px; background: rgba(217,119,6,0.22); color: #fcd34d; display: flex; align-items: center; justify-content: center; font-size: 1.1rem;">
                <i class="fa-solid fa-award"></i>
              </div>
              <h4 style="margin: 0; font-size: 0.95rem; font-weight: 800; color: #ffffff;">Praise Postcards Studio</h4>
            </div>
            <p style="margin: 0 0 14px 0; font-size: 0.82rem; color: #cbd5e1; line-height: 1.45;">
              296 free, pure Public Domain &amp; CC0 museum praise postcards (Series I + 35 KS1–GCSE packs) with evergreen HistoryStep QR codes and custom 4-card sheets.
            </p>
          </div>
          <a href="/postcards.html" target="_blank" rel="noopener" style="width: 100%; padding: 8px 12px; background: #b45309; color: #ffffff; text-decoration: none; text-align: center; border-radius: 6px; font-size: 0.82rem; font-weight: 700; display: inline-flex; align-items: center; justify-content: center; gap: 6px; box-sizing: border-box; white-space: nowrap;">
            <i class="fa-solid fa-arrow-up-right-from-square"></i> Open Postcards Studio
          </a>
        </div>
      </div>
    </div>

    <!-- Section 1: Standard Operating Procedures (SOPs) -->
    <div style="margin-bottom: 36px;">
      <div style="display: flex; align-items: center; gap: 10px; margin-bottom: 16px;">
        <span style="font-size: 0.78rem; font-weight: 800; text-transform: uppercase; letter-spacing: 0.08em; background: #0f172a; color: #ffffff; padding: 4px 10px; border-radius: 4px;">
          SOP Library
        </span>
        <h3 style="margin: 0; font-family: var(--font-display, 'Outfit', 'Inter', sans-serif); font-size: 1.3rem; color: #0f172a; font-weight: 800;">
          Revision Hub Field Manuals &amp; Operational SOPs
        </h3>
      </div>

      <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(380px, 1fr)); gap: 20px;">
        ${filteredManuals
          .map(
            (m) => `
          <div style="background: #ffffff; border: 1.5px solid #e2e8f0; border-radius: 12px; overflow: hidden; display: flex; flex-direction: column; justify-content: space-between; box-shadow: 0 4px 10px rgba(0,0,0,0.03); transition: transform 0.2s ease, box-shadow 0.2s ease;" onmouseover="this.style.transform='translateY(-2px)'; this.style.boxShadow='0 8px 20px rgba(0,0,0,0.08)';" onmouseout="this.style.transform='none'; this.style.boxShadow='0 4px 10px rgba(0,0,0,0.03)';">
            <div style="padding: 22px 24px;">
              <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 12px;">
                <span style="font-family: monospace; font-size: 0.8rem; font-weight: 800; background: #0f172a; color: #fff; padding: 2px 8px; border-radius: 4px;">
                  SOP-${m.num}
                </span>
                <span style="font-size: 0.72rem; font-weight: 800; text-transform: uppercase; letter-spacing: 0.08em; color: #1e3a8a; background: #eff6ff; padding: 2px 8px; border-radius: 12px; border: 1px solid #bfdbfe;">
                  ${m.category}
                </span>
              </div>

              <h4 style="margin: 0 0 6px 0; font-family: var(--font-display, 'Outfit', 'Inter', sans-serif); font-size: 1.25rem; font-weight: 700; color: #0f172a; line-height: 1.3;">
                ${m.title}
              </h4>
              <div style="font-size: 0.85rem; font-style: italic; color: #64748b; margin-bottom: 14px;">
                ${m.subtitle}
              </div>
              
              <p style="font-size: 0.88rem; color: #334155; line-height: 1.5; margin-bottom: 16px;">
                ${m.summary}
              </p>

              <div style="background: #f8fafc; border-left: 3px solid #1e3a8a; padding: 10px 14px; border-radius: 0 6px 6px 0; margin-bottom: 10px;">
                <strong style="display: block; font-size: 0.78rem; text-transform: uppercase; color: #1e3a8a; letter-spacing: 0.05em; margin-bottom: 4px;">Key Protocol Elements:</strong>
                <ul style="margin: 0; padding-left: 16px; font-size: 0.82rem; color: #475569; line-height: 1.45;">
                  ${m.keyPoints.map((kp) => `<li style="margin-bottom: 3px;">${kp}</li>`).join('')}
                </ul>
              </div>
            </div>

            <div style="padding: 14px 24px; background: #f8fafc; border-top: 1px solid #e2e8f0; display: flex; justify-content: space-between; align-items: center; gap: 10px;">
              <a href="${m.htmlUrl}" target="_blank" style="display: inline-flex; align-items: center; gap: 6px; font-size: 0.82rem; font-weight: 700; color: #475569; text-decoration: none; padding: 6px 12px; border-radius: 6px; border: 1px solid #cbd5e1; background: #fff;">
                <i class="fa-solid fa-desktop"></i> Read Web Version
              </a>
              <a href="${resolvePdfUrl(m.pdfUrl)}" target="_blank" style="display: inline-flex; align-items: center; gap: 6px; font-size: 0.82rem; font-weight: 700; color: #ffffff; text-decoration: none; padding: 6px 14px; border-radius: 6px; background: #1e3a8a; box-shadow: 0 2px 6px rgba(30,58,138,0.2);">
                <i class="fa-solid fa-file-pdf"></i> Download PDF
              </a>
            </div>
          </div>
        `,
          )
          .join('')}
      </div>
    </div>

    <!-- Section 2: Department Policies -->
    <div>
      <div style="display: flex; align-items: center; gap: 10px; margin-bottom: 16px;">
        <span style="font-size: 0.78rem; font-weight: 800; text-transform: uppercase; letter-spacing: 0.08em; background: #166534; color: #ffffff; padding: 4px 10px; border-radius: 4px;">
          Statutory Policies
        </span>
        <h3 style="margin: 0; font-family: var(--font-display, 'Outfit', 'Inter', sans-serif); font-size: 1.3rem; color: #0f172a; font-weight: 800;">
          Department Pedagogical &amp; Operational Policies
        </h3>
      </div>

      <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(380px, 1fr)); gap: 20px;">
        ${filteredPolicies
          .map(
            (p) => `
          <div style="background: #ffffff; border: 1.5px solid #e2e8f0; border-radius: 12px; overflow: hidden; display: flex; flex-direction: column; justify-content: space-between; box-shadow: 0 4px 10px rgba(0,0,0,0.03); transition: transform 0.2s ease, box-shadow 0.2s ease;" onmouseover="this.style.transform='translateY(-2px)'; this.style.boxShadow='0 8px 20px rgba(0,0,0,0.08)';" onmouseout="this.style.transform='none'; this.style.boxShadow='0 4px 10px rgba(0,0,0,0.03)';">
            <div style="padding: 22px 24px;">
              <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 12px;">
                <span style="font-family: monospace; font-size: 0.8rem; font-weight: 800; background: #166534; color: #fff; padding: 2px 8px; border-radius: 4px;">
                  POL-${p.num}
                </span>
                <span style="font-size: 0.72rem; font-weight: 800; text-transform: uppercase; letter-spacing: 0.08em; color: #065f46; background: #ecfdf5; padding: 2px 8px; border-radius: 12px; border: 1px solid #a7f3d0;">
                  ${p.category}
                </span>
              </div>

              <h4 style="margin: 0 0 6px 0; font-family: var(--font-display, 'Outfit', 'Inter', sans-serif); font-size: 1.25rem; font-weight: 700; color: #0f172a; line-height: 1.3;">
                ${p.title}
              </h4>
              <div style="font-size: 0.85rem; font-style: italic; color: #64748b; margin-bottom: 14px;">
                ${p.subtitle}
              </div>

              <p style="font-size: 0.88rem; color: #334155; line-height: 1.5; margin-bottom: 16px;">
                ${p.summary}
              </p>

              <div style="background: #f8fafc; border-left: 3px solid #166534; padding: 10px 14px; border-radius: 0 6px 6px 0; margin-bottom: 10px;">
                <strong style="display: block; font-size: 0.78rem; text-transform: uppercase; color: #166534; letter-spacing: 0.05em; margin-bottom: 4px;">Statutory Requirements:</strong>
                <ul style="margin: 0; padding-left: 16px; font-size: 0.82rem; color: #475569; line-height: 1.45;">
                  ${p.keyPoints.map((kp) => `<li style="margin-bottom: 3px;">${kp}</li>`).join('')}
                </ul>
              </div>
            </div>

            <div style="padding: 14px 24px; background: #f8fafc; border-top: 1px solid #e2e8f0; display: flex; justify-content: flex-end; align-items: center;">
              <a href="${resolvePdfUrl(p.pdfUrl)}" target="_blank" style="display: inline-flex; align-items: center; gap: 6px; font-size: 0.82rem; font-weight: 700; color: #ffffff; text-decoration: none; padding: 6px 14px; border-radius: 6px; background: #166534; box-shadow: 0 2px 6px rgba(22,101,52,0.2);">
                <i class="fa-solid fa-file-pdf"></i> Download Policy PDF
              </a>
            </div>
          </div>
        `,
          )
          .join('')}
      </div>
    </div>
  `;
}

function renderGuidanceTab(container) {
  renderGovernanceTab(container);
}

// -------------------------------------------------------------
// TAB 3: PEDAGOGICAL RESEARCH & EVIDENCE HUB (DYNAMIC RESEARCH BANK)
// -------------------------------------------------------------
function renderPedagogyTab(container) {
  const query = (pedagogySearchQuery || '').toLowerCase().trim();
  const selectedCat = pedagogyCategoryFilter || 'all';

  const categories = [
    { id: 'all', label: 'All Briefings', icon: 'fa-layer-group' },
    { id: 'Disciplinary History', label: 'Disciplinary History', icon: 'fa-landmark' },
    { id: 'Vocabulary & Literacy', label: 'Vocabulary & Literacy', icon: 'fa-spell-check' },
    { id: 'Syntactic Writing', label: 'Syntactic Writing', icon: 'fa-pen-nib' },
    { id: 'Cognitive Science', label: 'Cognitive Science', icon: 'fa-brain' },
    { id: 'SEND & Inclusion', label: 'SEND & Inclusion', icon: 'fa-universal-access' },
    { id: 'Retrieval & Instruction', label: 'Spaced Retrieval & Recall', icon: 'fa-arrows-rotate' },
    { id: 'Formative Assessment', label: 'Formative Assessment', icon: 'fa-clipboard-check' },
  ];

  const filtered = PEDAGOGY_RESEARCH_BANK.filter((item) => {
    const matchesCat =
      selectedCat === 'all' || item.category.toLowerCase() === selectedCat.toLowerCase();
    if (!matchesCat) return false;

    if (!query) return true;
    return (
      item.title.toLowerCase().includes(query) ||
      item.subtitle.toLowerCase().includes(query) ||
      item.author.toLowerCase().includes(query) ||
      item.affiliation.toLowerCase().includes(query) ||
      (item.overview && item.overview.toLowerCase().includes(query)) ||
      (item.analysisText && item.analysisText.toLowerCase().includes(query)) ||
      (item.evidenceText && item.evidenceText.toLowerCase().includes(query)) ||
      item.implementation.some((imp) => imp.toLowerCase().includes(query)) ||
      item.teacherProtocols.some((p) => p.toLowerCase().includes(query))
    );
  });

  container.innerHTML = `
    <div style="display: flex; flex-direction: column; gap: 24px;">
      
      <!-- Top Action & Intro Card -->
      <div style="background: linear-gradient(135deg, #1e3a8a 0%, #0f172a 100%); color: #ffffff; border-radius: 12px; padding: 26px 32px; box-shadow: 0 6px 18px rgba(15,23,42,0.18); display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 20px;">
        <div style="flex: 1; min-width: 320px;">
          <div style="display: inline-block; background: rgba(255,255,255,0.15); color: #93c5fd; font-size: 0.75rem; font-weight: 800; text-transform: uppercase; letter-spacing: 0.08em; padding: 3px 10px; border-radius: 20px; margin-bottom: 10px;">
            Evidence-Informed Practice &bull; Teacher Research Hub
          </div>
          <h2 style="font-family: var(--font-display, 'Outfit', 'Inter', sans-serif); font-size: 1.85rem; margin: 0 0 8px 0; font-weight: 800; line-height: 1.2;">
            The Pedagogical Research &amp; Disciplinary Evidence Hub
          </h2>
          <p style="margin: 0; max-width: 820px; font-size: 0.95rem; line-height: 1.6; color: #e2e8f0;">
            A pragmatic, growing resource bank synthesising cognitive science, disciplinary history, explicit literacy, and SEND accessibility. Designed for history departments, instructional coaching, and multi-school collaboration.
          </p>
        </div>
        <div>
          <a href="/history_revision_hub_guidance/Guide_04_Disciplinary_Pedagogy_and_Research_Evidence.pdf" target="_blank" 
             style="display: inline-flex; align-items: center; gap: 10px; padding: 12px 20px; background: #f59e0b; color: #0f172a; text-decoration: none; border-radius: 8px; font-weight: 800; font-size: 0.9rem; box-shadow: 0 4px 12px rgba(245,158,11,0.3); transition: transform 0.15s ease;"
             onmouseover="this.style.transform='translateY(-2px)'" onmouseout="this.style.transform='none'">
            <i class="fa-solid fa-file-pdf" style="font-size: 1.1rem;"></i>
            <span>Download Field Manual Guide 04 (PDF)</span>
          </a>
        </div>
      </div>

      <!-- Search & Category Filters Toolbar -->
      <div style="background: #ffffff; border: 1.5px solid #e2e8f0; border-radius: 12px; padding: 16px 20px; box-shadow: 0 2px 6px rgba(0,0,0,0.02); display: flex; flex-direction: column; gap: 14px;">
        
        <!-- Search Input Bar -->
        <div style="display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 12px;">
          <div style="position: relative; flex: 1; max-width: 520px;">
            <i class="fa-solid fa-magnifying-glass" style="position: absolute; left: 14px; top: 50%; transform: translateY(-50%); color: #94a3b8;"></i>
            <input type="text" id="pedagogy-search-input" value="${pedagogySearchQuery}" 
                   placeholder="Search pedagogy (e.g. 'SEND', 'vocabulary', 'smartboard', 'conjunctions', 'retrieval')..." 
                   oninput="window.updatePedagogySearch(this.value)"
                   style="width: 100%; padding: 10px 14px 10px 40px; border-radius: 8px; border: 1.5px solid #cbd5e1; font-size: 0.9rem; outline: none; transition: border-color 0.2s;"
                   onfocus="this.style.borderColor='#1e3a8a'" onblur="this.style.borderColor='#cbd5e1'">
          </div>
          <div style="font-size: 0.85rem; color: #64748b; font-weight: 600;">
            Showing <strong>${filtered.length}</strong> of <strong>${PEDAGOGY_RESEARCH_BANK.length}</strong> evidence briefings
          </div>
        </div>

        <!-- Filter Pills Bar -->
        <div style="display: flex; gap: 8px; flex-wrap: wrap; align-items: center;">
          <span style="font-size: 0.78rem; font-weight: 800; text-transform: uppercase; color: #64748b; margin-right: 4px;">
            Filter Strand:
          </span>
          ${categories
            .map((cat) => {
              const isActive = selectedCat === cat.id;
              return `
              <button type="button" onclick="window.setPedagogyCategoryFilter('${cat.id}')"
                      style="display: inline-flex; align-items: center; gap: 6px; padding: 6px 12px; border-radius: 20px; font-size: 0.8rem; font-weight: 700; cursor: pointer; border: 1.5px solid ${isActive ? '#1e3a8a' : '#e2e8f0'}; background: ${isActive ? '#eff6ff' : '#ffffff'}; color: ${isActive ? '#1e3a8a' : '#475569'}; transition: all 0.15s ease;">
                <i class="fa-solid ${cat.icon}"></i>
                <span>${cat.label}</span>
              </button>
            `;
            })
            .join('')}
        </div>
      </div>

      <!-- Research Cards Feed -->
      <div style="display: flex; flex-direction: column; gap: 24px;">
        ${
          filtered.length === 0
            ? `
          <div style="background: #ffffff; border: 1.5px dashed #cbd5e1; border-radius: 12px; padding: 40px; text-align: center; color: #64748b;">
            <i class="fa-solid fa-magnifying-glass" style="font-size: 2rem; color: #94a3b8; margin-bottom: 12px;"></i>
            <h4 style="margin: 0 0 6px 0; color: #1e293b; font-size: 1.1rem;">No matching pedagogy briefings found</h4>
            <p style="margin: 0; font-size: 0.9rem;">Try adjusting your search query or reset the strand filter to "All Briefings".</p>
          </div>
        `
            : filtered
                .map(
                  (b) => `
          <div style="background: #ffffff; border: 1.5px solid #e2e8f0; border-radius: 12px; overflow: hidden; box-shadow: 0 3px 10px rgba(0,0,0,0.03);">
            
            <!-- Card Header -->
            <div style="padding: 20px 26px; background: #f8fafc; border-bottom: 1px solid #e2e8f0; display: flex; justify-content: space-between; align-items: flex-start; flex-wrap: wrap; gap: 10px;">
              <div>
                <div style="display: flex; align-items: center; gap: 8px; margin-bottom: 6px;">
                  <span style="font-size: 0.72rem; font-weight: 800; text-transform: uppercase; letter-spacing: 0.08em; padding: 3px 8px; border-radius: 4px; background: #1e3a8a; color: #ffffff;">
                    ${b.category}
                  </span>
                  <span style="font-size: 0.82rem; font-weight: 700; color: #0f172a;">
                    ${b.author}
                  </span>
                  <span style="font-size: 0.78rem; color: #64748b;">
                    &bull; ${b.affiliation}
                  </span>
                </div>
                <h3 style="font-family: var(--font-display, 'Outfit', 'Inter', sans-serif); font-size: 1.35rem; font-weight: 800; color: #0f172a; margin: 0 0 4px 0; line-height: 1.3;">
                  ${b.title}
                </h3>
                <div style="font-size: 0.88rem; font-style: italic; color: #64748b;">
                  ${b.subtitle}
                </div>
              </div>
            </div>

            <!-- Card Body: Structured Diagnostic & Implementation Details -->
            <div style="padding: 24px; display: flex; flex-direction: column; gap: 18px;">
              
              <!-- Overview Narrative -->
              <div style="font-size: 0.9rem; line-height: 1.6; color: #334155; border-bottom: 1px solid #f1f5f9; padding-bottom: 14px;">
                ${b.overview}
              </div>

              <!-- Two-Column Context & Cognitive Grounding -->
              <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(320px, 1fr)); gap: 16px;">
                
                <!-- Pedagogical Challenge -->
                <div style="background: #fffbeb; border: 1px solid #fef3c7; border-left: 3.5px solid #d97706; border-radius: 6px; padding: 14px 16px;">
                  <strong style="display: block; font-size: 0.8rem; text-transform: uppercase; letter-spacing: 0.06em; color: #92400e; margin-bottom: 6px;">
                    ${b.analysisHeading || 'Curricular Challenge'}
                  </strong>
                  <p style="margin: 0; font-size: 0.86rem; color: #78350f; line-height: 1.5;">
                    ${b.analysisText || b.problem || ''}
                  </p>
                </div>

                <!-- Empirical / Disciplinary Evidence -->
                <div style="background: #eff6ff; border: 1px solid #dbeafe; border-left: 3.5px solid #2563eb; border-radius: 6px; padding: 14px 16px;">
                  <strong style="display: block; font-size: 0.8rem; text-transform: uppercase; letter-spacing: 0.06em; color: #1e40af; margin-bottom: 6px;">
                    ${b.evidenceHeading || 'Evidence & Cognitive Grounding'}
                  </strong>
                  <p style="margin: 0; font-size: 0.86rem; color: #1e3a8a; line-height: 1.5;">
                    ${b.evidenceText || b.evidence || ''}
                  </p>
                </div>

              </div>

              <!-- Platform Implementation -->
              <div style="background: #f0fdf4; border: 1px solid #bbf7d0; border-left: 3.5px solid #059669; border-radius: 6px; padding: 16px;">
                <strong style="display: block; font-size: 0.8rem; text-transform: uppercase; letter-spacing: 0.06em; color: #065f46; margin-bottom: 8px;">
                  ${b.applicationHeading || 'Departmental & Platform Implementation'}
                </strong>
                <ul style="margin: 0; padding-left: 18px; font-size: 0.85rem; color: #166534; line-height: 1.55;">
                  ${b.implementation.map((imp) => `<li style="margin-bottom: 4px;">${imp}</li>`).join('')}
                </ul>
              </div>

              <!-- Practical Classroom Protocol -->
              <div style="background: #f8fafc; border: 1px solid #cbd5e1; border-left: 3.5px solid #0f172a; border-radius: 6px; padding: 16px;">
                <strong style="display: block; font-size: 0.8rem; text-transform: uppercase; letter-spacing: 0.06em; color: #0f172a; margin-bottom: 8px;">
                  ${b.protocolHeading || 'Classroom Protocol for History Teachers'}
                </strong>
                <ul style="margin: 0; padding-left: 18px; font-size: 0.85rem; color: #334155; line-height: 1.55;">
                  ${b.teacherProtocols.map((p) => `<li style="margin-bottom: 4px;">${p}</li>`).join('')}
                </ul>
              </div>

              <!-- Academic Citations & Verified Web Links -->
              <div style="border-top: 1px dashed #cbd5e1; padding-top: 12px; display: flex; justify-content: space-between; align-items: flex-start; flex-wrap: wrap; gap: 12px; font-size: 0.82rem;">
                <div style="flex: 1; min-width: 280px;">
                  <span style="font-weight: 700; color: #64748b; display: block; margin-bottom: 2px;">Institutional &amp; Curriculum Standards:</span>
                  <ul style="margin: 0; padding-left: 16px; color: #475569; line-height: 1.4;">
                    ${b.citations.map((c) => `<li>${c}</li>`).join('')}
                  </ul>
                </div>
                <div>
                  <span style="font-weight: 700; color: #64748b; display: block; margin-bottom: 4px;">Official UK Guidance Links:</span>
                  <div style="display: flex; flex-direction: column; gap: 4px;">
                    ${b.links
                      .map(
                        (l) => `
                      <a href="${l.url}" target="_blank" style="color: #2563eb; text-decoration: none; font-weight: 700; display: inline-flex; align-items: center; gap: 6px;"
                         onmouseover="this.style.textDecoration='underline'" onmouseout="this.style.textDecoration='none'">
                        <span>${l.title}</span>
                        <span style="color: #94a3b8; font-weight: 400; font-size: 0.75rem;">(${l.displayText})</span>
                      </a>
                    `,
                      )
                      .join('')}
                  </div>
                </div>
              </div>

            </div>
          </div>
        `,
                )
                .join('')
        }
      </div>
    </div>
  `;
}

// -------------------------------------------------------------
// TAB 1: CURRICULUM INTENT & SCHEMES OF WORK (INTERACTIVE MATRIX)
// -------------------------------------------------------------
function renderCurriculumTab(container) {
  const availableUnits = Object.values(SCHEMES_OF_WORK_DATA);
  const currentUnit = SCHEMES_OF_WORK_DATA[selectedSowUnit] || availableUnits[0];
  const currentSlug = currentUnit.uid || currentUnit.unitId;
  const currentTitle = currentUnit.title || currentUnit.unitTitle || currentSlug;
  const currentSubtitle = currentUnit.subtitle || currentUnit.specCode || '';
  const enquiries = Array.isArray(currentUnit.enquiries) ? currentUnit.enquiries : [];

  container.innerHTML = `
    <div style="display: flex; flex-direction: column; gap: 24px;">
      
      <!-- Unit Selection Bar & Header Banner -->
      <div style="background: #ffffff; border: 1.5px solid #e2e8f0; border-radius: 12px; padding: 20px 24px; box-shadow: 0 4px 12px rgba(0,0,0,0.03);">
        <div style="display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 14px; margin-bottom: 18px; border-bottom: 1px solid #f1f5f9; padding-bottom: 14px;">
          <div>
            <span style="font-size: 0.75rem; font-weight: 800; text-transform: uppercase; letter-spacing: 0.08em; color: #1e3a8a; background: #eff6ff; padding: 3px 10px; border-radius: 4px; border: 1px solid #bfdbfe;">
              Interactive Syllabus Explorer
            </span>
            <h3 style="margin: 6px 0 2px 0; font-family: var(--font-display, 'Outfit', 'Inter', sans-serif); font-size: 1.4rem; color: #0f172a; font-weight: 800;">
              Disciplinary Schemes of Work Explorer (KS2 &amp; KS3)
            </h3>
            <p style="margin: 0; font-size: 0.88rem; color: #64748b;">
              Select a Key Stage 2 or Key Stage 3 unit to inspect the enquiry sequence, core disciplinary vocabulary, primary archival records, and authentic historical individuals.
            </p>
          </div>

          <!-- Unit Selector Switcher Buttons -->
          <div style="display: flex; gap: 8px; flex-wrap: wrap;">
            ${availableUnits
              .map((u) => {
                const isActive = u.unitId === currentUnit.unitId;
                const rawUnitTitle = String(u.title || u.unitTitle || u.unitId || 'Unit');
                return `
                <button type="button" 
                  onclick="window.selectSowUnit('${u.unitId}')"
                  style="display: inline-flex; align-items: center; gap: 8px; padding: 8px 16px; border-radius: 8px; font-size: 0.84rem; font-weight: 700; cursor: pointer; transition: all 0.15s ease; border: 1.5px solid ${isActive ? '#1e3a8a' : '#cbd5e1'}; background: ${isActive ? '#1e3a8a' : '#ffffff'}; color: ${isActive ? '#ffffff' : '#334155'}; box-shadow: ${isActive ? '0 2px 6px rgba(30,58,138,0.25)' : 'none'};">
                  <span>${u.keyStage ? u.keyStage + ': ' : ''}${rawUnitTitle.split('&')[0].trim()}</span>
                  ${isActive ? '<i class="fa-solid fa-circle-check" style="font-size: 0.75rem;"></i>' : ''}
                </button>
              `;
              })
              .join('')}
          </div>
        </div>

        <!-- Selected Unit Hero Details & Document Quick Access -->
        <div style="display: flex; justify-content: space-between; align-items: flex-start; flex-wrap: wrap; gap: 18px; background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 10px; padding: 18px 20px;">
          <div style="flex: 1; min-width: 300px;">
            <div style="display: flex; gap: 8px; align-items: center; margin-bottom: 6px;">
              <span style="font-size: 0.75rem; font-weight: 800; color: #059669; background: #ecfdf5; border: 1px solid #a7f3d0; padding: 2px 8px; border-radius: 4px;">
                ${currentUnit.keyStage || 'Key Stage 3'} &bull; Core Syllabus
              </span>
              <span style="font-size: 0.75rem; font-weight: 700; color: #64748b;">
                ${enquiries.length} Enquiries &bull; ${enquiries.length * 2} Hours Curriculum Time
              </span>
            </div>
            <h4 style="margin: 0 0 6px 0; font-family: var(--font-display, 'Outfit', 'Inter', sans-serif); font-size: 1.25rem; color: #0f172a; font-weight: 800;">
              ${currentTitle}
            </h4>
            ${currentSubtitle ? `<div style="font-size: 0.88rem; color: #475569; font-style: italic; margin-bottom: 8px;">${currentSubtitle}</div>` : ''}
            <div style="background: #ffffff; border-left: 3px solid #1e3a8a; padding: 8px 14px; border-radius: 0 6px 6px 0; font-size: 0.86rem; color: #1e3a8a; line-height: 1.45;">
              <strong>Overarching Historical Enquiry:</strong> &ldquo;${currentUnit.overarchingEnquiry}&rdquo;
            </div>
          </div>

          <div style="display: flex; flex-direction: column; gap: 8px; align-items: flex-end;">
            <a href="${isVerifiedPdf(currentUnit.textbookPdf) ? resolvePdfUrl(currentUnit.textbookPdf) : `/units/${currentSlug}/textbook.html`}" target="_blank" style="display: inline-flex; align-items: center; gap: 8px; padding: 8px 14px; background: #ffffff; border: 1.5px solid #1e3a8a; color: #1e3a8a; border-radius: 6px; font-size: 0.82rem; font-weight: 700; text-decoration: none; transition: background 0.15s ease;">
              <i class="fa-solid fa-book-open"></i> ${isVerifiedPdf(currentUnit.textbookPdf) ? 'Master Textbook (PDF)' : 'Master Textbook'}
            </a>
            <a href="${isVerifiedPdf(currentUnit.workbookPdf) ? resolvePdfUrl(currentUnit.workbookPdf) : `/units/${currentSlug}/pupil_workbook.html`}" target="_blank" style="display: inline-flex; align-items: center; gap: 8px; padding: 8px 14px; background: #1e3a8a; color: #ffffff; border: 1.5px solid #1e3a8a; border-radius: 6px; font-size: 0.82rem; font-weight: 700; text-decoration: none; box-shadow: 0 2px 6px rgba(30,58,138,0.2);">
              <i class="fa-solid fa-file-pen"></i> ${isVerifiedPdf(currentUnit.workbookPdf) ? 'Pupil Workbook (PDF)' : 'Pupil Workbook'}
            </a>
            ${currentUnit.combinedPdf ? `
            <a href="${isVerifiedPdf(currentUnit.combinedPdf) ? resolvePdfUrl(currentUnit.combinedPdf) : `/units/${currentSlug}/pupil_workbook.html`}" target="_blank" style="display: inline-flex; align-items: center; gap: 8px; padding: 8px 14px; background: #4f46e5; color: #ffffff; border: 1.5px solid #4f46e5; border-radius: 6px; font-size: 0.82rem; font-weight: 700; text-decoration: none; box-shadow: 0 2px 6px rgba(79,70,229,0.25);" title="Download 24-Page Combined Master Scholar Workbook">
              <i class="fa-solid fa-layer-group"></i> Combined Workbook (24p)
            </a>` : ''}
            <button type="button" onclick="window.switchPortalTab('sequence')" style="display: inline-flex; align-items: center; gap: 6px; padding: 6px 12px; background: #eff6ff; color: #1e40af; border: 1.5px solid #bfdbfe; border-radius: 6px; font-size: 0.78rem; font-weight: 700; cursor: pointer; transition: background 0.15s ease;">
              <i class="fa-solid fa-table-columns"></i> All-Through Sequence (KS2–Y11) &rarr;
            </button>
          </div>
        </div>
      </div>

      <!-- SOW Interactive 8-Enquiry Matrix Table -->
      <div style="background: #ffffff; border: 1.5px solid #e2e8f0; border-radius: 12px; overflow: hidden; box-shadow: 0 4px 12px rgba(0,0,0,0.03);">
        <div style="padding: 16px 20px; background: #0f172a; color: #ffffff; display: flex; justify-content: space-between; align-items: center;">
          <div style="font-weight: 800; font-size: 0.95rem; letter-spacing: 0.05em; text-transform: uppercase;">
            <i class="fa-solid fa-table-list" style="margin-right: 8px; color: #60a5fa;"></i>
            Enquiry Syllabus &amp; Disciplinary Architecture Matrix
          </div>
          <div style="font-size: 0.78rem; color: #94a3b8; font-weight: 600;">
            5-Stage Disciplinary Enquiry Framework
          </div>
        </div>

        <div style="overflow-x: auto;">
          <table style="width: 100%; border-collapse: collapse; text-align: left; font-size: 0.86rem;">
            <thead>
              <tr style="background: #f8fafc; border-bottom: 2px solid #e2e8f0; color: #475569; font-size: 0.72rem; text-transform: uppercase; letter-spacing: 0.07em;">
                <th style="padding: 12px 16px; width: 60px;">Enq</th>
                <th style="padding: 12px 16px; width: 220px;">Enquiry Title &amp; Question</th>
                <th style="padding: 12px 16px; width: 170px;">Disciplinary Focus</th>
                <th style="padding: 12px 16px; width: 230px;">Primary Archival Sources</th>
                <th style="padding: 12px 16px; width: 200px;">Authentic Key Figure</th>
                <th style="padding: 12px 16px;">Core Disciplinary Vocabulary</th>
              </tr>
            </thead>
            <tbody>
              ${enquiries
                .map((enq, idx) => {
                  const bg = idx % 2 === 0 ? '#ffffff' : '#f8fafc';
                  const focusLabel = enq.disciplinaryFocus || enq.keyTopic || 'Disciplinary Enquiry';
                  const sourcesHtml =
                    typeof enq.sources === 'string' && enq.sources.trim()
                      ? enq.sources
                          .split(';')
                          .filter((s) => s.trim())
                          .map(
                            (s) =>
                              `<div style="margin-bottom: 4px;"><i class="fa-solid fa-scroll" style="color: #94a3b8; font-size: 0.72rem; margin-right: 6px;"></i>${s.trim()}</div>`,
                          )
                          .join('')
                      : Array.isArray(enq.sources) && enq.sources.length > 0
                        ? enq.sources
                            .map(
                              (s) =>
                                `<div style="margin-bottom: 4px;"><i class="fa-solid fa-scroll" style="color: #94a3b8; font-size: 0.72rem; margin-right: 6px;"></i>${String(s).trim()}</div>`,
                            )
                            .join('')
                        : Array.isArray(enq.stages) && enq.stages.length > 0
                          ? enq.stages
                              .map(
                                (s) =>
                                  `<div style="margin-bottom: 4px;"><i class="fa-solid fa-list-ol" style="color: #94a3b8; font-size: 0.7rem; margin-right: 6px;"></i>${String(s).trim()}</div>`,
                              )
                              .join('')
                          : `<span style="color:#94a3b8;font-style:italic;">Integrated lesson sources</span>`;
                  const figureHtml = enq.keyFigure
                    ? `
                      <div style="display: inline-flex; align-items: center; gap: 4px; background: #0f172a; color: #ffffff; padding: 1px 6px; border-radius: 3px; font-size: 0.65rem; font-weight: 800; letter-spacing: 0.08em; text-transform: uppercase; margin-bottom: 4px;">
                        KEY FIGURE
                      </div>
                      <div style="font-weight: 800; color: #0f172a; font-size: 0.88rem;">
                        ${enq.keyFigure}
                      </div>
                      <div style="font-size: 0.75rem; color: #64748b; line-height: 1.35;">
                        ${enq.figureRole || ''}
                      </div>`
                    : enq.examFocus
                      ? `
                        <div style="display: inline-flex; align-items: center; gap: 4px; background: #1e3a8a; color: #ffffff; padding: 1px 6px; border-radius: 3px; font-size: 0.65rem; font-weight: 800; letter-spacing: 0.08em; text-transform: uppercase; margin-bottom: 4px;">
                          EXAM FOCUS
                        </div>
                        <div style="font-size: 0.76rem; color: #334155; line-height: 1.35;">
                          ${enq.examFocus}
                        </div>`
                      : `<span style="color:#94a3b8;font-style:italic;">Unit narrative figures</span>`;
                  const vocabHtml =
                    Array.isArray(enq.vocabulary) && enq.vocabulary.length > 0
                      ? enq.vocabulary
                          .map(
                            (v) => `
                          <span style="background: #f1f5f9; border: 1px solid #cbd5e1; color: #334155; font-size: 0.72rem; font-weight: 600; padding: 2px 7px; border-radius: 4px; white-space: nowrap;">
                            ${v}
                          </span>
                        `,
                          )
                          .join('')
                      : `<span style="color:#94a3b8;font-size:0.75rem;font-style:italic;">See unit glossary</span>`;
                  return `
                  <tr style="background: ${bg}; border-bottom: 1px solid #e2e8f0; vertical-align: top; transition: background 0.15s ease;" onmouseover="this.style.background='#f1f5f9'" onmouseout="this.style.background='${bg}'">
                    <td style="padding: 14px 16px; font-weight: 900; color: #1e3a8a; font-size: 1rem; text-align: center;">
                      ${enq.num}
                    </td>
                    <td style="padding: 14px 16px;">
                      <div style="font-weight: 800; color: #0f172a; margin-bottom: 4px; font-size: 0.92rem;">
                        ${enq.title}
                      </div>
                      <div style="font-size: 0.82rem; color: #475569; line-height: 1.4; font-style: italic; margin-bottom: 8px;">
                        &ldquo;${enq.enquiryQuestion}&rdquo;
                      </div>
                      <button type="button" class="btn-sow-guide-toggle" onclick="window.toggleSowEnquiryDetails('${currentUnit.unitId}', ${idx})" style="font-size: 0.74rem; font-weight: 700; padding: 4px 10px; border-radius: 4px; border: 1px solid #93c5fd; background: #eff6ff; color: #1e40af; cursor: pointer; display: inline-flex; align-items: center; gap: 5px; transition: all 0.15s ease;">
                        <i class="fa-solid fa-chalkboard-user"></i> <span id="sow-toggle-label-${idx}">Teacher Guidance &amp; Discussion Prompts</span>
                      </button>
                    </td>
                    <td style="padding: 14px 16px;">
                      <span style="display: inline-block; background: #eff6ff; color: #1e40af; border: 1px solid #bfdbfe; font-size: 0.75rem; font-weight: 700; padding: 4px 8px; border-radius: 6px; line-height: 1.3;">
                        ${focusLabel}
                      </span>
                    </td>
                    <td style="padding: 14px 16px; color: #334155; line-height: 1.45; font-size: 0.82rem;">
                      ${sourcesHtml}
                    </td>
                    <td style="padding: 14px 16px;">
                      ${figureHtml}
                    </td>
                    <td style="padding: 14px 16px;">
                      <div style="display: flex; flex-wrap: wrap; gap: 4px;">
                        ${vocabHtml}
                      </div>
                    </td>
                  </tr>
                  <tr id="sow-drawer-${idx}" style="display: none; background: #f8fafc;">
                    <td colspan="6" style="padding: 16px 20px; border-bottom: 2px solid #cbd5e1;">
                      <div id="sow-drawer-content-${idx}"></div>
                    </td>
                  </tr>
                `;
                })
                .join('')}
            </tbody>
          </table>
        </div>
      </div>

      <!-- Whole-School Schemes of Work Download Bar -->
      <div style="background: #ffffff; border: 1.5px solid #e2e8f0; border-radius: 12px; padding: 20px 24px; display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 14px; box-shadow: 0 2px 6px rgba(0,0,0,0.03);">
        <div>
          <h3 style="margin: 0 0 4px 0; font-size: 1.15rem; color: #0f172a; font-weight: 800;">
            Downloadable Schemes of Work &amp; Whole-School Overviews
          </h3>
          <p style="margin: 0; font-size: 0.85rem; color: #64748b;">
            Official curriculum documentation for department inspections, external verification, and curriculum leaders.
          </p>
        </div>
        <div style="display: flex; gap: 8px; flex-wrap: wrap;">
          <a href="${resolvePdfUrl('/pdfs/whole_school_curriculum_overview.pdf')}" target="_blank" class="btn btn-sm" style="padding: 7px 12px; background: #0f172a; color: #fff; border-radius: 6px; text-decoration: none; font-weight: 700; font-size: 0.78rem;">
            <i class="fa-solid fa-file-pdf"></i> Whole School Overview
          </a>
          <a href="${resolvePdfUrl('/pdfs/year_7_sow.pdf')}" target="_blank" class="btn btn-sm" style="padding: 7px 12px; background: #1b365d; color: #fff; border-radius: 6px; text-decoration: none; font-weight: 700; font-size: 0.78rem;">Year 7 SOW</a>
          <a href="${resolvePdfUrl('/pdfs/year_8_sow.pdf')}" target="_blank" class="btn btn-sm" style="padding: 7px 12px; background: #1b4332; color: #fff; border-radius: 6px; text-decoration: none; font-weight: 700; font-size: 0.78rem;">Year 8 SOW</a>
          <a href="${resolvePdfUrl('/pdfs/year_9_sow.pdf')}" target="_blank" class="btn btn-sm" style="padding: 7px 12px; background: #4c1d95; color: #fff; border-radius: 6px; text-decoration: none; font-weight: 700; font-size: 0.78rem;">Year 9 SOW</a>
          <a href="${resolvePdfUrl('/pdfs/year_10_sow.pdf')}" target="_blank" class="btn btn-sm" style="padding: 7px 12px; background: #7c2d12; color: #fff; border-radius: 6px; text-decoration: none; font-weight: 700; font-size: 0.78rem;">Year 10 SOW</a>
          <a href="${resolvePdfUrl('/pdfs/year_11_sow.pdf')}" target="_blank" class="btn btn-sm" style="padding: 7px 12px; background: #1e1b4b; color: #fff; border-radius: 6px; text-decoration: none; font-weight: 700; font-size: 0.78rem;">Year 11 SOW</a>
        </div>
      </div>

      <!-- Disciplinary Skills Progression Matrix -->
      <div style="background: #ffffff; border: 1.5px solid #e2e8f0; border-radius: 12px; padding: 24px; box-shadow: 0 2px 6px rgba(0,0,0,0.03);">
        <h3 style="margin: 0 0 4px 0; font-size: 1.25rem; font-weight: 800; color: #0f172a;">
          Disciplinary Skills Progression Matrix (Key Stage 2 &amp; Years 7–11)
        </h3>
        <p style="margin: 0 0 16px 0; font-size: 0.88rem; color: #64748b;">
          Vertical all-through disciplinary continuum mapping progression from Lower KS2 (Years 3–4) and Upper KS2 (Years 5–6) through Years 7–11.
        </p>
        <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(280px, 1fr)); gap: 16px;">
          ${DISCIPLINARY_STRANDS.map(
            (strand) => `
            <div style="border: 1px solid #cbd5e1; border-left: 4px solid ${strand.color || '#1e3a8a'}; border-radius: 8px; padding: 14px; background: #f8fafc;">
              <div style="font-weight: 800; font-size: 0.95rem; color: #0f172a; margin-bottom: 4px; display: flex; align-items: center; gap: 7px;">
                <i class="${strand.icon || 'fa-solid fa-stairs'}" style="color: ${strand.color || '#1e3a8a'};"></i>
                <span>${strand.title || strand.label || ''}</span>
              </div>
              <p style="margin: 0 0 8px 0; font-size: 0.82rem; color: #475569; line-height: 1.45;">
                ${strand.summary || strand.description || ''}
              </p>
              <div style="font-size: 0.74rem; color: #64748b; font-weight: 600;">
                Tracked across: ${strand.years ? Object.keys(strand.years).join(' &bull; ') : 'KS2–Y11'}
              </div>
            </div>
          `,
          ).join('')}
        </div>
      </div>

    </div>
  `;
}

function renderPoliciesTab(container) {
  renderGovernanceTab(container);
}

// Global window hooks for tab switching, unit selection & search
if (typeof window !== 'undefined') {
  window.switchPortalTab = function (tab) {
    if (tab === 'guidance' || tab === 'policies') {
      activePortalTab = 'governance';
    } else {
      activePortalTab = tab;
    }
    document.querySelectorAll('.portal-nav-tab').forEach((t) => {
      if (t.dataset.tab === activePortalTab) {
        t.classList.add('active');
      } else {
        t.classList.remove('active');
      }
    });
    renderActivePortalTab();
  };

  window.selectSowUnit = function (unitId) {
    selectedSowUnit = unitId;
    const contentEl = document.getElementById('portal-tab-content');
    if (contentEl && activePortalTab === 'curriculum') {
      renderCurriculumTab(contentEl);
    }
  };

  window.updateGuidanceSearch = function (q) {
    guidanceSearchQuery = q;
    const contentEl = document.getElementById('portal-tab-content');
    if (contentEl && (activePortalTab === 'governance' || activePortalTab === 'guidance')) {
      renderGovernanceTab(contentEl);
      const input = document.getElementById('guidance-search-input');
      if (input) {
        input.focus();
        input.setSelectionRange(input.value.length, input.value.length);
      }
    }
  };

  window.updatePedagogySearch = function (q) {
    pedagogySearchQuery = q;
    const contentEl = document.getElementById('portal-tab-content');
    if (contentEl && activePortalTab === 'pedagogy') {
      renderPedagogyTab(contentEl);
      const input = document.getElementById('pedagogy-search-input');
      if (input) {
        input.focus();
        input.setSelectionRange(input.value.length, input.value.length);
      }
    }
  };

  window.setPedagogyCategoryFilter = function (cat) {
    pedagogyCategoryFilter = cat;
    const contentEl = document.getElementById('portal-tab-content');
    if (contentEl && activePortalTab === 'pedagogy') {
      renderPedagogyTab(contentEl);
    }
  };

  window.toggleSowEnquiryDetails = function (unitId, lessonIndex) {
    const drawer = document.getElementById(`sow-drawer-${lessonIndex}`);
    const label = document.getElementById(`sow-toggle-label-${lessonIndex}`);
    if (!drawer) return;
    const isVisible = drawer.style.display !== 'none';
    if (isVisible) {
      drawer.style.display = 'none';
      if (label) label.textContent = 'Teacher Guidance & Discussion Prompts';
    } else {
      drawer.style.display = 'table-row';
      if (label) label.textContent = 'Hide Teacher Guidance';
      const content = document.getElementById(`sow-drawer-content-${lessonIndex}`);
      if (content) {
        renderSowEnquiryGuidance(content, unitId, lessonIndex);
      }
    }
  };
}

async function renderSowEnquiryGuidance(container, unitId, lessonIndex) {
  let db = (typeof window !== 'undefined' && window.db) || {};
  if ((!db[unitId] || db[unitId]._isIndexStub) && typeof window !== 'undefined' && typeof window.ensureUnitLoaded === 'function') {
    try {
      await window.ensureUnitLoaded(unitId);
      db = window.db || db;
    } catch (e) {
      console.warn('Failed to load unit dataset:', e);
    }
  }
  const unit = (db && db[unitId]) || {};
  const lessons = (unit.data && unit.data.lessons) || unit.lessons || [];
  const lesson = lessons[lessonIndex] || {};
  const tn = lesson.teacher_notes || {};

  let primerHtml = '';
  if (tn.primer) {
    primerHtml = `
      <div style="background: #ffffff; border: 1px solid #bfdbfe; border-left: 4px solid #1e3a8a; border-radius: 6px; padding: 14px 18px; margin-bottom: 14px;">
        <div style="font-weight: 800; font-size: 0.78rem; text-transform: uppercase; color: #1e3a8a; letter-spacing: 0.06em; margin-bottom: 6px; display: flex; align-items: center; gap: 6px;">
          <i class="fa-solid fa-graduation-cap"></i> Pedagogical Primer &amp; Disciplinary Intent
        </div>
        <div style="font-size: 0.88rem; color: #1e293b; line-height: 1.55;">
          ${tn.primer}
        </div>
      </div>
    `;
  }

  let impartialityHtml = '';
  if (tn.statutory_impartiality_guidance) {
    impartialityHtml = `
      <div style="background: #f8fafc; border: 1px solid #cbd5e1; border-left: 4px solid #0f766e; border-radius: 6px; padding: 12px 16px; margin-bottom: 14px;">
        <div style="font-weight: 800; font-size: 0.78rem; text-transform: uppercase; color: #0f766e; letter-spacing: 0.06em; margin-bottom: 4px; display: flex; align-items: center; gap: 6px;">
          <i class="fa-solid fa-scale-balanced"></i> Statutory Neutrality &amp; Sensitive Content Protocol (DfE Compliance)
        </div>
        <div style="font-size: 0.84rem; color: #334155; line-height: 1.5;">
          ${tn.statutory_impartiality_guidance}
        </div>
      </div>
    `;
  }

  let objectivesHtml = '';
  if (Array.isArray(tn.objectives) && tn.objectives.length > 0) {
    objectivesHtml = `
      <div style="margin-bottom: 14px;">
        <div style="font-weight: 800; font-size: 0.78rem; text-transform: uppercase; color: #475569; letter-spacing: 0.06em; margin-bottom: 8px;">
          Learning Objectives &amp; Discussion Prompts
        </div>
        <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(280px, 1fr)); gap: 12px;">
          ${tn.objectives
            .map(
              (obj, oIdx) => `
            <div style="background: #ffffff; border: 1px solid #e2e8f0; border-radius: 6px; padding: 12px 14px;">
              <div style="font-weight: 700; color: #0f172a; font-size: 0.86rem; margin-bottom: 4px;">
                <span style="background: #eff6ff; color: #1e40af; font-size: 0.72rem; font-weight: 800; padding: 2px 6px; border-radius: 4px; margin-right: 6px;">OBJ ${oIdx + 1}</span>
                ${obj.objective}
              </div>
              <div style="font-size: 0.8rem; color: #475569; line-height: 1.45; margin-bottom: 8px;">
                ${obj.primer || ''}
              </div>
              ${
                obj.question
                  ? `
                <div style="background: #f0fdf4; border: 1px solid #bbf7d0; border-radius: 4px; padding: 8px 10px; font-size: 0.82rem; color: #166534; font-weight: 600;">
                  <span style="font-weight: 800; text-transform: uppercase; font-size: 0.7rem; color: #059669; display: block; margin-bottom: 2px;">
                    <i class="fa-solid fa-comments"></i> Discussion Prompt:
                  </span>
                  ${obj.question}
                </div>
              `
                  : ''
              }
            </div>
          `,
            )
            .join('')}
        </div>
      </div>
    `;
  }

  let deliveryHtml = '';
  if (tn.delivery_plan && (tn.delivery_plan.lesson_1 || tn.delivery_plan.phases)) {
    const dp = tn.delivery_plan;
    const renderPhases = (lObj, label) => {
      if (!lObj || !lObj.phases) return '';
      const headingText = lObj.title || (lObj.focus ? `${label}: ${lObj.focus}` : label);
      return `
        <div style="background: #ffffff; border: 1px solid #e2e8f0; border-radius: 6px; padding: 12px; flex: 1; min-width: 260px;">
          <div style="font-weight: 800; color: #0284c7; font-size: 0.84rem; margin-bottom: 8px;">
            <i class="fa-regular fa-clock"></i> ${headingText}
          </div>
          ${(lObj.phases || [])
            .map((p) => {
              let timeBadge = p.time || '';
              let phaseLabel = p.label || p.phase || '';
              const phaseInstr = p.instruction || p.activity || '';
              if (!timeBadge && phaseLabel) {
                const tm = phaseLabel.match(/\(([^)]*(?:min|m)[^)]*)\)/i);
                if (tm) {
                  timeBadge = tm[1].replace(/\s*mins?\b/i, 'm');
                  phaseLabel = phaseLabel.replace(/\s*\([^)]*\)\s*/, '').replace(/^Phase\s+\d+:\s*/i, '').trim();
                }
              }
              return `
            <div style="display: flex; gap: 8px; font-size: 0.8rem; margin-bottom: 6px;">
              ${timeBadge ? `<span style="background: #e0f2fe; color: #0369a1; font-weight: 700; padding: 1px 6px; border-radius: 3px; font-family: monospace; white-space: nowrap; height: fit-content;">${timeBadge}</span>` : ''}
              <div>${phaseLabel ? `<strong>${phaseLabel}:</strong> ` : ''}<span style="color: #475569;">${phaseInstr}</span></div>
            </div>
          `;
            })
            .join('')}
        </div>
      `;
    };

    deliveryHtml = `
      <div style="margin-bottom: 14px;">
        <div style="font-weight: 800; font-size: 0.78rem; text-transform: uppercase; color: #475569; letter-spacing: 0.06em; margin-bottom: 8px;">
          Classroom Delivery Roadmap (${dp.format || 'Recommended Timing'})
        </div>
        <div style="display: flex; gap: 12px; flex-wrap: wrap;">
          ${dp.lesson_1 ? renderPhases(dp.lesson_1, 'Lesson 1') : ''}
          ${dp.lesson_2 ? renderPhases(dp.lesson_2, 'Lesson 2') : ''}
        </div>
      </div>
    `;
  }

  const fallbackNotice =
    !primerHtml && !objectivesHtml
      ? `<div style="font-size: 0.85rem; color: #64748b; font-style: italic;">Detailed pedagogical notes are loading from curriculum database.</div>`
      : '';

  container.innerHTML = `
    <div style="background: #ffffff; border: 1.5px solid #cbd5e1; border-radius: 8px; padding: 18px 20px; box-shadow: inset 0 2px 4px rgba(0,0,0,0.02);">
      ${primerHtml}
      ${impartialityHtml}
      ${objectivesHtml}
      ${deliveryHtml}
      ${fallbackNotice}
      <div style="display: flex; justify-content: flex-end; align-items: center; gap: 10px; margin-top: 12px; border-top: 1px solid #f1f5f9; padding-top: 10px;">
        <a href="/?view=lessons&unit=${unitId}&lesson=${lessonIndex + 1}" target="_blank" style="display: inline-flex; align-items: center; gap: 6px; font-size: 0.8rem; font-weight: 700; color: #1e3a8a; text-decoration: none; padding: 5px 12px; border: 1.5px solid #1e3a8a; border-radius: 6px; background: #fff;">
          <span>Open Lesson in Hub</span> <i class="fa-solid fa-arrow-up-right-from-square" style="font-size: 0.72rem;"></i>
        </a>
      </div>
    </div>
  `;
}
