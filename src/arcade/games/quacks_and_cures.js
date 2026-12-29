/**
 * HistoryStep Archive Crisis Simulation: "Quacks & Cures: 800 Years on Call (c.1250–Present)"
 * Gold Standard v4 — Evidence-Grounded GCSE & KS3 Medicine Escape Investigation
 *
 * Spanning all 5 Medicine eras (Edexcel 1HI0 Medicine & AQA 8145 Health and the People):
 *   Shift 1: 1348 Medieval Apothecary (God, Astrology, Four Humours, Miasma -> 0/3 Saved)
 *   Shift 2: 1543–1685 Renaissance Medicine (Vesalius, Royal Society, Charles II, Sydenham -> 2/3 Saved)
 *   Shift 3: 1796–1875 Industrial Britain (John Snow, Lister, Jenner, 1875 Act -> 3/3 Saved)
 *   Shift 4: 1914–1918 RAMC Western Front (Tier 2 Sober Archivist Review: Chain of Evacuation -> 3/3 Saved)
 *   Shift 5: 1928–Present Modern NHS (Fleming, Florey & Chain, Bevan 1948, Resistance -> 3/3 Saved)
 *
 * v4 Upgrades:
 *   - Retired all v3 suspicion/penalty meters, harsh alerts, and legacy end-cards.
 *   - Zero browser Web Speech API calls; keeps Studio MP3 cinema clips (`quacks_pro_1..2`, `quacks_end_1..2`).
 *   - Compound verifiable reasoning (2.4x Clue -> Method -> Factor) + 6s diagnostic cooldown.
 *   - Non-punitive 3-tier Royal College Archivist hint ladder (zero penalties + Guided Unlock Bypass).
 *   - Soft count-up pacing timer, BDA Easy Read mode, Line Focus, Tier-3 inline glossary tooltips.
 *   - Session persistence (`hh_er_quacks_v4_state`) & embedded-arcade fullscreen suppression.
 *   - Mandatory 4-step Automated Self-Debrief with Patients Saved by Era visual chart & Unit Bridge.
 */

import { arcadeAudio, getArcadePersonalBest, saveArcadePersonalBest } from '../arcade_audio.js';
import { PeriodChamberMusic } from './period_chamber_music.js';
import { generateQuestionId, recordQuestionResult } from '../../storage.js';
import {
  renderEscapeBrandBarHTML,
  renderEscapeA11yToolbarHTML,
  bindEscapeA11yDelegation,
  renderGlossaryTermHTML,
  renderTaskDirectiveBannerHTML,
  renderHistoricalCaseFileHTML,
  renderAtmosphericCinemaHTML,
  createEscapeCinemaVoicePlayer,
  createSoftPacingTimer,
  renderSoftPacingClockHTML,
  createDiagnosticCooldown,
  renderDiagnosticCooldownHTML,
  createThreeTierHintController,
  renderThreeTierHintPanelHTML,
  renderAutomatedSelfDebriefHTML,
  bindAutomatedSelfDebrief,
} from '../../interactive_labs/escape_room_brand.js';

const STORAGE_KEY = 'hh_er_quacks_v4_state';
const VERIFICATION_PHRASE = 'GERM THEORY PENICILLIN AND NHS TRANSFORMED SURVIVAL';

const GLOSSARY = {
  fourHumours: ['Four Humours', 'The ancient Greek idea that health needed balanced blood, phlegm, yellow bile, and black bile.'],
  apothecary: ['Apothecary', 'A medieval shopkeeper who mixed and sold herbal, spice, and animal-based remedies.'],
  pestilence: ['Pestilence', 'A deadly, fast-spreading epidemic disease such as the Black Death.'],
  anatomy: ['Anatomy', 'The study of the structure of the human body, including bones, organs, and vessels.'],
  septum: ['Septum', 'The muscular wall dividing the left and right sides of the human heart.'],
  miasma: ['Miasma', 'Bad, foul-smelling air believed to carry disease before germs were discovered.'],
  phlebotomy: ['Phlebotomy', 'Bleeding a patient by cutting a vein or applying leeches to remove excess blood.'],
  spontaneousGen: ['Spontaneous Generation', 'The old mistaken belief that rotting matter created germs by itself.'],
  antiseptic: ['Antiseptic', 'Chemicals like carbolic acid used to kill germs on wounds, hands, and tools.'],
  aseptic: ['Aseptic', 'Keeping an operating room completely free of germs through heat, gowns, and sterile kit.'],
  triage: ['Triage', 'Sorting wounded patients into priority groups so the most urgent cases get help first.'],
  rap: ['Regimental Aid Post', 'A front-line dugout within 200m of the trenches for quick first aid and bandaging.'],
  ccs: ['Casualty Clearing Station', 'A larger surgical centre 7–10 miles behind the front, built near roads or railheads.'],
  debridement: ['Debridement', 'Cutting away dead or soil-infected tissue inside a deep wound to stop gangrene.'],
  variolation: ['Variolation', 'A risky early method that rubbed live smallpox matter into a cut to build immunity.'],
  laissezFaire: ['Laissez-faire', 'A hands-off belief that governments should not force councils to clean up towns.'],
  stewardship: ['Antibiotic Stewardship', 'Using antibiotics carefully so fewer bacteria survive and become drug-resistant.'],
};

function g(key) {
  const entry = GLOSSARY[key];
  if (!entry) return '';
  return renderGlossaryTermHTML(entry[0], entry[1]);
}

const QUACKS_PROLOGUE = [
  {
    voClip: 'quacks_pro_1',
    credit: 'HISTORYSTEP PRESENTS • LONDON, 1348',
    heading: 'Blind to the Invisible Enemy',
    img: '/images/medieval_physician_bedside.jpg',
    alt: 'Medieval woodcut showing three robed physicians checking a pulse and inspecting a glass urine flask',
    caption: 'Medieval Bedside Consultation • Physicians check pulse and urine under Galen’s Four Humours',
    vignette: 'crimson',
    narration:
      'London, 1348. The Black Death sweeps through crowded lanes. University doctors check star charts and urine flasks, blind to the bacteria killing half the city.',
  },
  {
    voClip: 'quacks_pro_2',
    credit: 'EIGHT HUNDRED YEARS ON CALL • c.1250 TO THE MODERN N.H.S.',
    heading: 'How Science Changed Human Survival',
    img: '/images/med_banner_kt3_1_pasteur_lab.jpg',
    alt: 'Nineteenth-century engraving of Louis Pasteur using a microscope with swan-neck flasks',
    caption: 'Louis Pasteur in His Laboratory (c.1885) • A key breakthrough that transformed ideas on causes of disease',
    vignette: 'emerald',
    narration:
      'Step across eight hundred years of medical records. Review cases from 1348 to 1948 and see how evidence slowly replaced tradition to save lives.',
  },
];

const QUACKS_EPILOGUE = [
  {
    voClip: 'quacks_end_1',
    credit: 'FINALE SCENE 1 OF 2 • THE SCIENTIFIC TURNING POINT (1854–1900)',
    heading: 'Five Centuries of Continuity Broken',
    img: '/images/lister_carbolic_spray.jpg',
    alt: '1882 surgical engraving of Joseph Lister’s carbolic acid steam spray over an operation',
    caption: 'Antiseptic Operating Theatre (1882) • Carbolic spray cut post-surgery deaths from 46% to 15%',
    vignette: 'emerald',
    narration:
      'For five hundred years, old ideas endured because germs stayed invisible. Once Pasteur, Koch, Snow, Nightingale, and Lister tested new evidence, survival jumped sharply.',
  },
  {
    voClip: 'quacks_end_2',
    credit: 'FINALE SCENE 2 OF 2 • 5 JULY 1948 TO MODERN MEDICINE',
    heading: 'Universal Care, Penicillin & Modern Science',
    img: '/images/bevan_first_day_nhs_1948.jpg',
    alt: 'Health Minister Aneurin Bevan greeting 13-year-old Sylvia Diggory at Park Hospital, Manchester on 5 July 1948',
    caption: 'Park Hospital, Manchester, 5 July 1948 • Bevan greets Sylvia Diggory on Day 1 of the NHS',
    vignette: 'gold',
    narration:
      'In the twentieth century, government funding, wartime teamwork, penicillin, DNA science, and the NHS built modern healthcare. Yet antibiotic resistance reminds us progress must be guarded.',
  },
];

const SHIFTS = [
  {
    id: 'medieval',
    shortTab: '1. Medieval (1348)',
    eraBadge: 'SHIFT 1 • MEDIEVAL ENGLAND (1348)',
    eraTitle: '1348 Apothecary & Humours Desk',
    inspectorTitle: 'Guild Examiner & Parish Priest',
    accent: '#d97706',
    bgGrad: 'linear-gradient(135deg, #271709 0%, #170f07 100%)',
    isSensitive: false,
    taskWhat:
      'Step 1: Zoom into the 2.4× source clue. Step 2: Match the authentic 1348 method. Step 3: Pick the historical reason why doctors believed it.',
    taskWhy:
      'From c.1250 to 1500, sickness swept through crowded towns with few surviving records of cures. Medieval communities tried their best using the books and tools available at the time.',
    caseRecordTitle: '1348 Continuity & Supernatural Belief',
    caseRecordSummary:
      'Prayer, astrology, urine flasks, bleeding, and sweet smoke dominated because bacteria were invisible.',
    aoTag: 'AO1 & AO2 • Continuity',
    substantive:
      'Medieval care blamed God, star alignments, miasma, and imbalanced humours. Treatments included bleeding, herbal pomanders, and prayer.',
    disciplinary:
      'Explain why an old method made sense to people at the time without calling them foolish.',
    cases: [
      {
        patient: 'Lord Percy of York (Black Death, 1348)',
        ailment: () => `Dark swellings in the armpits, high fever, and fear of foul ${g('miasma')} during the ${g('pestilence')}. Your ${g('apothecary')} checks herbs alongside the ${g('fourHumours')}.`,
        clueX: 50,
        clueY: 42,
        clueBtnLabel: 'Zoom Apothecary Shelf Jars (2.4×)',
        clueVisual: 'Wooden shelves hold herb and spice jars. There are no microscopes, lab flasks, or germ stains.',
        clueInsight: 'Without microscopes, doctors blamed God’s anger and the 1345 alignment of Mars, Jupiter, and Saturn.',
        prompt: 'Which cause and treatment match authentic 1348 belief?',
        options: [
          {
            label: 'Blame damp marsh mist alone and prescribe cooling cucumber broth',
            isOrthodox: false,
            survived: false,
            feedback: 'Cooling foods matched humoral fevers, but they were not the classic Black Death bubo remedy.',
            examNote: 'Medieval physicians blamed the Black Death on God, planet alignments, and miasma, often treating swellings directly.',
          },
          {
            label: 'Blame God’s anger & planet alignments; try a shaved live chicken on swellings',
            isOrthodox: true,
            survived: false,
            feedback: 'Historian match: That records genuine 1348 belief. Sadly, Lord Percy still died because the remedy could not stop plague bacteria.',
            examNote: 'Medieval physicians blamed God, the 1345 planetary alignment, and miasma, sometimes strapping a shaved chicken to swellings.',
          },
          {
            label: 'Advise long hot herbal baths to wash plague straight out through open pores',
            isOrthodox: false,
            survived: false,
            feedback: 'Medieval doctors feared hot baths during plague, warning that open pores let bad air inside the body.',
            examNote: 'Many medieval guides warned against public bathhouses during plague, preferring prayer, herbal smoke, or topical remedies on buboes.',
          },
        ],
        factorPrompt: 'Why did 1348 doctors accept this remedy?',
        factorOptions: [
          { label: 'Printed European anatomy books & hospital dissection', isCorrect: false },
          { label: 'Parish tax funding & national hospital testing', isCorrect: false },
          { label: 'Church authority & zero germ theory', isCorrect: true },
        ],
        wrongFactorFeedback: 'Re-check what shaped learning in 1348. Printed books and national hospitals arrived centuries later.',
        examNoteHTML: () =>
          `Medieval doctors blamed God, star charts, and ${g('miasma')}. Without microscopes, they relied on tradition and Church-approved texts.`,
        hints: {
          tier1: 'Focus on the shelf jars: ask what tools are missing from a 1348 workshop.',
          tier2: 'For example, a 1348 priest told parishes to pray and fast because science could not yet show tiny germs.',
          tier3: 'Select the 1348 belief (God and planets, shaved chicken) paired with “Church authority & zero germ theory”.',
        },
      },
      {
        patient: 'Dame Margery the Baker (High Fever, 1348)',
        ailment: () => `Flushed red cheeks, strong headache, and dark red urine beside your ${g('fourHumours')} chart.`,
        clueX: 38,
        clueY: 58,
        clueBtnLabel: 'Zoom Physician & Glass Flask (2.4×)',
        clueVisual: 'A robed physician inspects a tall glass urine flask and teaches from an old Galenic book.',
        clueInsight: 'Red urine signalled too much “hot, wet” blood under Galen’s system, so doctors timed bleeding by star charts.',
        prompt: 'Under Galen’s Four Humours, how do you balance Dame Margery?',
        options: [
          {
            label: 'Check the Zodiac Man chart, then bleed an arm vein into a bowl',
            isOrthodox: true,
            survived: false,
            feedback: 'Historian match: Checking the moon before bleeding fits Galen’s rules. Losing blood weakened Dame Margery, so she did not survive.',
            examNote: 'University doctors used urine charts and the Zodiac Man to time phlebotomy (bloodletting) and rebalance excess blood.',
          },
          {
            label: 'Give hot peppered meat and strong red wine to cool hot blood',
            isOrthodox: false,
            survived: false,
            feedback: 'Galen’s Theory of Opposites treated hot, wet illness with cold, dry items—not hot spices.',
            examNote: 'The Theory of Opposites balanced excess heat with cooling foods like cucumber, never hot spices.',
          },
          {
            label: 'Treat her with Peruvian cinchona bark brought across the Atlantic',
            isOrthodox: false,
            survived: false,
            feedback: 'Cinchona bark (quinine) reached Europe from South America during the 1600s, over 300 years after 1348.',
            examNote: 'New World plant remedies like cinchona bark belonged to Renaissance trade, not medieval Europe.',
          },
        ],
        factorPrompt: 'Which belief guided this balancing method?',
        factorOptions: [
          { label: 'Galen’s Theory of Opposites & astrology', isCorrect: true },
          { label: 'New World plant discoveries & overseas trade', isCorrect: false },
          { label: 'Sydenham’s bedside disease tables (1676)', isCorrect: false },
        ],
        wrongFactorFeedback: 'Check which ancient writer the physician is teaching from inside the manuscript.',
        examNoteHTML: () =>
          `Physicians studied urine charts alongside the ${g('fourHumours')}. They timed ${g('phlebotomy')} by checking the Zodiac Man chart.`,
        hints: {
          tier1: 'Look at the physician’s hand and book. What ancient Roman idea used four body liquids?',
          tier2: 'Think of Galen’s Opposites: if someone looked flushed and “hot”, doctors wanted to cool or drain blood.',
          tier3: 'Choose Zodiac Man + bleeding an arm vein, paired with “Galen’s Theory of Opposites & astrology”.',
        },
      },
      {
        patient: 'Alderman Giles of London (Prevention Advice, 1348)',
        ailment: () => `City cesspits and butcher lanes smell terrible. People fear breathing in ${g('miasma')} during the ${g('pestilence')}.`,
        clueX: 72,
        clueY: 59,
        clueBtnLabel: 'Zoom Herb Mortar on Right (2.4×)',
        clueVisual: 'An apprentice grinds sweet-smelling sage, rosemary, and rue beside the open apothecary desk.',
        clueInsight: 'Townspeople linked foul smells to disease. They burned tar and carried sweet herbs to drive away “bad air”.',
        prompt: 'What prevention advice matches King Edward III’s orders in 1348?',
        options: [
          {
            label: 'Seal infected houses with painted red crosses and armed watchmen',
            isOrthodox: false,
            survived: false,
            feedback: 'Strict red-cross house quarantine with armed watchmen was enforced in London’s 1665 Great Plague, not in 1348.',
            examNote: 'Do not confuse 1348 (prayer walks, tar barrels, street rakers) with 1665 government quarantine orders.',
          },
          {
            label: 'Carry herb pomanders, burn tar against bad air, and hold prayer walks',
            isOrthodox: true,
            survived: false,
            feedback: 'Historian match: Sweet herbs and smoke matched medieval miasma theory, though fleas still spread plague.',
            examNote: 'Prevention targeted miasma with pomanders, tar barrels, and street-cleaning orders alongside fasting and prayer.',
          },
          {
            label: 'Build underground brick sewers to carry waste past London’s pumps',
            isOrthodox: false,
            survived: false,
            feedback: 'Major underground intercepting sewers (Bazalgette) were built in the 1860s, over 500 years later.',
            examNote: 'Medieval towns hired rakers to clear smelly rubbish because of miasma, without modern sewer networks.',
          },
        ],
        factorPrompt: 'Why did towns order sweet smoke and cleaner lanes?',
        factorOptions: [
          { label: 'Proof that sewage polluted drinking water', isCorrect: false },
          { label: 'Fear of bad air (Miasma) & God’s wrath', isCorrect: true },
          { label: 'Royal Society experiments on plague fleas', isCorrect: false },
        ],
        wrongFactorFeedback: 'Notice what problem worried Londoners in the symptom box: the smell from cesspits.',
        examNoteHTML: () =>
          `Townspeople hoped sweet herbs and cleaner lanes would block ${g('miasma')} and calm God’s anger.`,
        hints: {
          tier1: 'Focus on the apprentice crushing sweet herbs. What invisible threat did smells represent?',
          tier2: 'In 1348, smelling rosemary was meant to shield people from foul air drifting off cesspits.',
          tier3: 'Select pomanders, tar smoke, and prayer walks, paired with “Fear of bad air (Miasma) & God’s wrath”.',
        },
      },
    ],
  },
  {
    id: 'renaissance',
    shortTab: '2. Renaissance (1665)',
    eraBadge: 'SHIFT 2 • MEDICAL RENAISSANCE (1543–1685)',
    eraTitle: 'Printing, Dissection & Royal Continuity',
    inspectorTitle: 'Royal Society Fellow',
    accent: '#a855f7',
    bgGrad: 'linear-gradient(135deg, #211336 0%, #110a1f 100%)',
    isSensitive: false,
    taskWhat:
      'Step 1: Zoom the highlighted detail on the period plate. Step 2: Select the historical finding or treatment. Step 3: Link it to change or continuity.',
    taskWhy: () =>
      `Between 1543 and 1685, scholars across Europe debated human ${g('anatomy')} while royal courts still faced deadly fevers. Compare new printed ideas with what happened at the patient’s bedside.`,
    caseRecordTitle: '1543–1685 Anatomy vs Bedside Continuity',
    caseRecordSummary:
      'Vesalius (1543) and Harvey (1628) fixed anatomy and Sydenham used quinine bark, yet Charles II was still bled in 1685.',
    aoTag: 'AO1 & AO2 • Change vs Continuity',
    substantive:
      'Vesalius overturned Galen’s animal anatomy, Harvey proved circulation (1628), and the Royal Society (1660) backed testing. Yet Charles II’s bleeding showed continuity.',
    disciplinary:
      'Separate new medical ideas in books from slow changes in real patient treatments.',
    cases: [
      {
        patient: 'Anatomy Student at Padua (1543)',
        ailment: () => `Dissecting a human body with Andreas Vesalius to check the jawbone and heart ${g('septum')}. Several ${g('anatomy')} details do not match Galen’s ancient books.`,
        plateImg: '/images/vesalius_fabrica_frontispiece.jpg',
        plateAlt: 'Title woodcut of Andreas Vesalius’s De Humani Corporis Fabrica (1543) showing Vesalius dissecting a human body before Padua students',
        plateCaption: 'Andreas Vesalius, De Humani Corporis Fabrica (1543) • Public human dissection in Padua',
        plateBannerTitle: 'Padua Anatomy Theatre (1543)',
        plateFxClass: '',
        clueX: 46,
        clueY: 60,
        clueBtnLabel: 'Zoom Dissection Table (2.4×)',
        clueVisual: 'Vesalius stands beside an open human body, surrounded by watching students and a skeleton rather than ancient scrolls alone.',
        clueInsight: 'Direct observation of a real human body let scholars spot mistakes in Galen’s animal-based textbooks.',
        prompt: 'What did Vesalius prove in “On the Fabric of the Human Body” (1543)?',
        options: [
          {
            label: 'Galen dissected animals: the human jaw has one bone and the heart septum is solid',
            isOrthodox: true,
            survived: true,
            feedback: 'Verified! Printing spread accurate drawings across Europe, changing how doctors learned anatomy.',
            examNote: 'Vesalius (1543) corrected over 300 of Galen’s errors, including the single human jawbone and solid heart septum.',
          },
          {
            label: 'Tie torn blood vessels with Ambroise Paré’s silk ligatures instead of cautery',
            isOrthodox: false,
            survived: false,
            feedback: 'Paré used silk ligatures in battlefield surgery (1552), whereas Vesalius mapped human anatomy inside Padua’s theatre.',
            examNote: 'Keep Renaissance figures distinct: Vesalius (anatomy, 1543), Paré (surgery, 1552), and Harvey (circulation, 1628).',
          },
          {
            label: 'Confirm Galen’s claim that the jawbone has two halves and blood seeps through the septum',
            isOrthodox: false,
            survived: false,
            feedback: 'Direct human dissection disproved those Galenic errors instead of confirming them.',
            examNote: 'Galen had dissected apes and pigs; Vesalius showed the human jaw is one bone and the septum has no holes.',
          },
        ],
        factorPrompt: 'Which pair helped Vesalius share this proof across Europe?',
        factorOptions: [
          { label: 'Harvey’s discovery of blood circulation (1628)', isCorrect: false },
          { label: 'Printing press & human dissection', isCorrect: true },
          { label: 'Paré’s ointment replacing boiling oil', isCorrect: false },
        ],
        wrongFactorFeedback: 'Think about how identical copies of Vesalius’s detailed woodcut drawings reached scholars across Europe after 1450.',
        examNoteHTML: () =>
          `Vesalius published <em>Fabrica</em> (1543). Later, William Harvey’s <em>De Motu Cordis</em> (1628) proved circulation, and the Royal Society (1660) pushed testing.`,
        hints: {
          tier1: 'Check how the broadsheet image was produced. Why did ideas travel faster after 1450?',
          tier2: 'Galen had dissected apes and pigs. Checking a real human body exposed his mistake on the jawbone and heart.',
          tier3: 'Choose the jawbone and solid septum answer, paired with “Printing press & human dissection”.',
        },
      },
      {
        patient: 'King Charles II (February 1685)',
        ailment: () => `The King collapsed while shaving at Whitehall Palace with a sudden seizure. Fourteen doctors debate ${g('phlebotomy')} and the ${g('fourHumours')}.`,
        clueX: 50,
        clueY: 20,
        clueBtnLabel: 'Zoom 1665 Watchmen & Coffins (2.4×)',
        clueVisual: 'Armed watchmen guard shut plague doors while coffins pass by—books still could not stop fatal illness.',
        clueInsight: 'Even in 1685, doctors had no Germ Theory. They fell back on bleeding, blisters, and alchemy.',
        prompt: 'Even after Harvey’s 1628 circulation book, how did 14 royal doctors treat Charles II?',
        options: [
          {
            label: 'Use Harvey’s circulation pump with stored Type-O blood',
            isOrthodox: false,
            survived: false,
            feedback: 'Harvey proved blood moves in a circle, yet safe blood typing (1901) and storage (1917) were centuries away.',
            examNote: 'New anatomy knowledge took centuries before it produced safe life-saving transfusions.',
          },
          {
            label: 'Drain 24 oz of blood and apply blister plasters, hot pans, and skull drops',
            isOrthodox: true,
            survived: false,
            feedback: 'Verified continuity. Even the King received old humoral bleeding in 1685 and did not survive.',
            examNote: 'Charles II’s treatment is key GCSE proof that practical cures barely changed in the Renaissance.',
          },
          {
            label: 'Give pure quinine bark tablets and leave him resting without bloodletting',
            isOrthodox: false,
            survived: false,
            feedback: 'Fourteen royal doctors tried aggressive humoral bleeding and purging—not calm rest or quinine.',
            examNote: 'Quinine helped malaria fevers, while royal physicians bled and purged Charles II because they lacked scientific alternatives.',
          },
        ],
        factorPrompt: 'What does Charles II’s case prove about c.1500–1700?',
        factorOptions: [
          { label: 'Harvey’s book ended bleeding across England immediately', isCorrect: false },
          { label: 'Sydenham’s bedside guide replaced Galenic care by 1680', isCorrect: false },
          { label: 'Bedside treatment changed slower than anatomy', isCorrect: true },
        ],
        wrongFactorFeedback: 'Compare Vesalius (1543) and Harvey (1628) against what still happened to Charles II in 1685.',
        examNoteHTML: () =>
          `Even after Harvey’s 1628 book, royal doctors used ${g('phlebotomy')} in 1685. Knowledge grew faster than real cures.`,
        hints: {
          tier1: 'Compare the dates: 1628 proved circulation, yet 1685 still saw bleeding. Is that change or continuity?',
          tier2: 'During the 1665 Great Plague, people still burned herbs and painted crosses—old habits lingered at the bedside.',
          tier3: 'Choose draining 24 oz of blood, paired with “Bedside treatment changed slower than anatomy”.',
        },
      },
      {
        patient: 'Merchant Samuel (Malaria Fever, 1676)',
        ailment: () => `Strong shivering bouts return every third day after ships arrive from the Americas. Traditional ${g('miasma')} cures have failed.`,
        clueX: 82,
        clueY: 20,
        clueBtnLabel: 'Zoom Thames Ships in Panel #3 (2.4×)',
        clueVisual: 'Crowded merchant vessels dock along the River Thames, linking London to overseas trade routes.',
        clueInsight: 'Thomas Sydenham studied symptoms at the bedside and used Peruvian cinchona bark (quinine) from overseas trade.',
        prompt: 'What genuinely useful remedy did Thomas Sydenham prescribe?',
        options: [
          {
            label: 'Lock him indoors with a red cross and burn tobacco smoke',
            isOrthodox: false,
            survived: false,
            feedback: 'That describes the 1665 plague quarantine order, not Sydenham’s bedside fever remedy.',
            examNote: 'Quarantine and watchmen were 1665 government controls; Sydenham focused on careful clinical observation.',
          },
          {
            label: 'Record bedside symptoms and prescribe Peruvian cinchona bark (quinine)',
            isOrthodox: true,
            survived: true,
            feedback: 'Verified! Overseas trade brought a real cure for malaria, showing early scientific progress.',
            examNote: 'Sydenham (1676) rejected astrology and grouped diseases by symptoms, spreading cinchona bark for malaria.',
          },
          {
            label: 'Apply Ambroise Paré’s egg-yolk ointment to stop the shivering bouts',
            isOrthodox: false,
            survived: false,
            feedback: 'Paré’s ointment dressed gunshot wounds in surgery; it did not treat recurring malaria fevers.',
            examNote: 'Separate Renaissance surgery (Paré) from bedside fever medicine (Sydenham and cinchona bark).',
          },
        ],
        factorPrompt: 'Which factor brought quinine bark into English medicine?',
        factorOptions: [
          { label: 'Overseas trade & bedside observation', isCorrect: true },
          { label: 'Galenic star charts & urine flasks', isCorrect: false },
          { label: 'Compulsory Royal Society quarantine laws', isCorrect: false },
        ],
        wrongFactorFeedback: 'Check the zoomed clue on the Thames: what connected London to Peru?',
        examNoteHTML: () =>
          `Sydenham worked like a careful scientist in the Royal Society age (founded 1660), matching real observation with overseas cinchona bark.`,
        hints: {
          tier1: 'Notice the ships on the Thames. Where did cinchona bark come from?',
          tier2: 'Instead of reading star charts, Sydenham watched how each fever behaved at the bedside.',
          tier3: 'Choose bedside symptoms + cinchona bark, paired with “Overseas trade & bedside observation”.',
        },
      },
    ],
  },
  {
    id: 'industrial',
    shortTab: '3. Industrial (1865)',
    eraBadge: 'SHIFT 3 • INDUSTRIAL BRITAIN (1796–1875)',
    eraTitle: 'Pumps, Vaccines & Carbolic Spray',
    inspectorTitle: 'Victorian Hospital Surgeon',
    accent: '#10b981',
    bgGrad: 'linear-gradient(135deg, #092622 0%, #071717 100%)',
    isSensitive: false,
    taskWhat:
      'Step 1: Zoom the highlighted tool in Lister’s 1882 engraving. Step 2: Pick the life-saving action. Step 3: Link it to the key scientific or political factor.',
    taskWhy:
      'Rapid industrial growth packed families into crowded cities where outbreaks spread fast. Compare older ideas about bad air with new evidence tested by doctors and Parliament.',
    caseRecordTitle: '1796–1875 Germ Theory, Snow, Jenner & Lister',
    caseRecordSummary:
      'Cowpox vaccination, Broad Street water evidence, Germ Theory, carbolic acid, and the 1875 Public Health Act transformed survival.',
    aoTag: 'AO1 & AO2 • Causation & Turning Points',
    substantive:
      'Jenner (1796), Snow (1854), Pasteur (1861), Koch’s staining work, Lister (1865–67), and the compulsory 1875 Public Health Act ended guesswork.',
    disciplinary:
      'Keep prevention (vaccines), pain relief (anaesthetics), and germ control (antiseptics) clearly separate.',
    cases: [
      {
        patient: 'Soho Residents, Broad Street (August 1854)',
        ailment: 'Over 500 neighbours die of sudden cholera within ten days near Golden Square.',
        clueX: 80,
        clueY: 52,
        clueBtnLabel: 'Zoom Clean Lotion Jars & Trough (2.4×)',
        clueVisual: 'Sealed glass jars and a clean trough separate pure liquid from dirty street waste.',
        clueInsight: 'Cholera spread in drinking water contaminated by sewage—not through smelly air.',
        prompt: 'John Snow maps deaths around one water pump. How do you stop the outbreak?',
        options: [
          {
            label: 'Flush raw sewage into the Thames to clear away bad smells',
            isOrthodox: false,
            survived: false,
            feedback: 'Edwin Chadwick’s earlier plan washed more sewage into drinking water intakes, worsening cholera.',
            examNote: 'Miasma thinkers flushed waste into the Thames before Bazalgette built London’s intercepting sewers.',
          },
          {
            label: 'Remove the Broad Street pump handle linked to a leaking cesspit',
            isOrthodox: true,
            survived: true,
            feedback: 'Verified! Cases fell sharply, proving dirty water—not air—spread cholera in Soho.',
            examNote: 'Snow (1854) linked water companies and the Broad Street pump to cholera, helping drive the 1875 Public Health Act.',
          },
          {
            label: 'Do nothing because ratepayers should not fund public waterworks',
            isOrthodox: false,
            survived: false,
            feedback: 'Hands-off government delayed clean water until science and voting reform forced action by 1875.',
            examNote: 'Strict laissez-faire ended with Disraeli’s compulsory 1875 Public Health Act after Pasteur’s 1861 proof.',
          },
        ],
        factorPrompt: 'Which shift finally forced compulsory clean-water laws in 1875?',
        factorOptions: [
          { label: 'Scientific proof & ending laissez-faire', isCorrect: true },
          { label: 'Chadwick’s miasma belief that drains stop bad air', isCorrect: false },
          { label: 'The 1848 optional Public Health Act alone', isCorrect: false },
        ],
        wrongFactorFeedback: 'Notice why Parliament moved from “do nothing” (1848) to compulsory action (1875).',
        examNoteHTML: () =>
          `Snow challenged ${g('miasma')} in 1854. Later, Germ Theory and ending ${g('laissezFaire')} drove the 1875 Public Health Act.`,
        hints: {
          tier1: 'Ask what all 500 Soho victims shared besides breathing the same London street air.',
          tier2: 'Workers at the nearby brewery drank beer instead of pump water and stayed healthy.',
          tier3: 'Choose removing the pump handle, paired with “Scientific proof & ending laissez-faire”.',
        },
      },
      {
        patient: 'Compound Leg Fracture, Glasgow (1867)',
        ailment: 'Chloroform stops pain, yet 46% of amputation patients still die from wound infection.',
        clueX: 29,
        clueY: 50,
        clueBtnLabel: 'Zoom Tripod Carbolic Sprayer (2.4×)',
        clueVisual: 'A steam sprayer on a wooden tripod mists carbolic acid across hands, tools, and the open cut.',
        clueInsight: 'Pain relief lets surgeons cut deeper, so killing microbes in the wound was essential.',
        prompt: 'Joseph Lister reads Pasteur’s 1861 Germ Theory. What stops lethal ward infection?',
        options: [
          {
            label: 'Wear a stiff unwashed coat and operate as quickly as Robert Liston',
            isOrthodox: false,
            survived: false,
            feedback: 'Dirty coats carried microbes straight into deep wounds, keeping death rates near 46%.',
            examNote: 'Between 1847 (chloroform) and 1865 (antiseptics), deeper surgery with dirty hands spiked infection deaths.',
          },
          {
            label: 'Soak tools, dressings, and the wound in carbolic acid mist',
            isOrthodox: true,
            survived: true,
            feedback: 'Verified! Lister’s carbolic method cut post-op deaths from 46% down to 15%.',
            examNote: 'Lister (1865–67) applied Germ Theory with carbolic acid, paving the way for fully aseptic theatres by 1900.',
          },
          {
            label: 'Give nitrous oxide gas so the patient sleeps and germs vanish',
            isOrthodox: false,
            survived: false,
            feedback: 'Gas blocks pain only—it never kills bacteria inside an open wound.',
            examNote: 'Never mix up anaesthetics (pain relief, e.g. Simpson 1847) with antiseptics (killing germs, Lister 1865).',
          },
        ],
        factorPrompt: 'Which 1861 breakthrough guided Lister’s carbolic spray?',
        factorOptions: [
          { label: 'Simpson’s pain-blocking chloroform gas', isCorrect: false },
          { label: 'Pasteur’s Germ Theory (replacing Spontaneous Generation)', isCorrect: true },
          { label: 'Nightingale’s clean-air ward rules alone', isCorrect: false },
        ],
        wrongFactorFeedback: 'Remember: Lister only knew what to kill after Pasteur proved microbes caused decay.',
        examNoteHTML: () =>
          `Pasteur disproved ${g('spontaneousGen')} (1861). Lister used ${g('antiseptic')} carbolic acid; by 1900 hospitals adopted ${g('aseptic')} theatres.`,
        hints: {
          tier1: 'Check the tripod sprayer in the engraving. Is it stopping pain or killing microbes?',
          tier2: 'Before 1861, many blamed rotting wounds on Spontaneous Generation instead of airborne germs.',
          tier3: 'Choose carbolic acid mist, paired with “Pasteur’s Germ Theory (replacing Spontaneous Generation)”.',
        },
      },
      {
        patient: 'James Phipps, Gloucestershire (1796)',
        ailment: 'Smallpox sweeps through villages, leaving survivors scarred and killing many children.',
        clueX: 50,
        clueY: 90,
        clueBtnLabel: 'Zoom Preventive Caption (2.4×)',
        clueVisual: 'The printed caption notes full precautions meant to stop deadly infection before it takes hold.',
        clueInsight: 'Harmless cowpox gave safe immunity without risking a live smallpox outbreak.',
        prompt: 'Doctor Edward Jenner sees milkmaids stay safe from smallpox. What does he test?',
        options: [
          {
            label: 'Use live-smallpox variolation, risking death and new outbreaks',
            isOrthodox: false,
            survived: false,
            feedback: 'Live variolation could still kill the patient or spark a village-wide smallpox outbreak.',
            examNote: 'Variolation used live smallpox matter and remained expensive, risky, and unpredictable.',
          },
          {
            label: 'Vaccinate with harmless cowpox, then check immunity six weeks later',
            isOrthodox: true,
            survived: true,
            feedback: 'Verified! Cowpox protected James Phipps safely. Parliament made vaccination compulsory in 1853.',
            examNote: 'Jenner (1796) proved vaccination worked, leading to the 1853 Vaccination Act even before Germ Theory explained why.',
          },
          {
            label: 'Boil clothes in carbolic acid spray to prevent smallpox indoors',
            isOrthodox: false,
            survived: false,
            feedback: 'Carbolic acid arrived in 1865 for surgical wounds, whereas vaccines prevent viral smallpox before illness starts.',
            examNote: 'Vaccines prevent viral diseases such as smallpox; antiseptics like carbolic acid kill germs on tools and surfaces.',
          },
        ],
        factorPrompt: 'Why did Parliament pass the 1853 Vaccination Act?',
        factorOptions: [
          { label: 'Germ Theory fully proved the smallpox virus in 1853', isCorrect: false },
          { label: 'Lister’s carbolic spray ended smallpox in hospitals', isCorrect: false },
          { label: 'Observation proved safer prevention than variolation', isCorrect: true },
        ],
        wrongFactorFeedback: 'Check what Jenner actually had in 1796: he saw results through testing, long before Germ Theory or carbolic spray.',
        examNoteHTML: () =>
          `Jenner replaced risky ${g('variolation')} with cowpox vaccination (1796). Koch’s later bacteriology helped explain how microbes work.`,
        hints: {
          tier1: 'Compare cowpox against live smallpox matter. Which stops infection more safely?',
          tier2: 'Remember the virus trap: vaccines prevent viral smallpox; antibiotics only fight bacteria.',
          tier3: 'Choose cowpox vaccination, paired with “Observation proved safer prevention than variolation”.',
        },
      },
    ],
  },
  {
    id: 'ramc',
    shortTab: '4. 1917 RAMC',
    eraBadge: 'SHIFT 4 • 1917 RAMC ARCHIVE REVIEW',
    eraTitle: 'Chain of Evacuation: Ypres & Cambrai',
    inspectorTitle: 'RAMC Medical Archivist',
    accent: '#eab308',
    bgGrad: 'linear-gradient(135deg, #262110 0%, #14120a 100%)',
    isEvacShift: true,
    isSensitive: true,
    taskWhat:
      'Step 1: Check the active evacuation station (RAP → ADS → CCS → Base) and zoom the 1917 CCS clue. Step 2: Select the verified protocol. Step 3: Pick the reason it saved lives.',
    taskWhy:
      'Role: Medical Archivist reviewing 1914–18 wartime records with care. Front-line conditions tested how armies moved casualties and treated severe injuries far from home.',
    caseRecordTitle: '1914–18 Western Front Chain of Evacuation',
    caseRecordSummary:
      'Thomas splints, mobile X-rays, debridement, stored blood at Cambrai (1917), plus Gillies’ facial work and Cushing’s brain surgery.',
    aoTag: 'AO1 & AO3 • Historic Environment',
    substantive:
      'Casualties moved from Stretcher Bearers → RAP → ADS → CCS → Base Hospital. Thomas splints, Carrel-Dakin tubes, and Robertson’s blood bank saved lives.',
    disciplinary:
      'Use historic environment records carefully, respecting wartime casualties with calm, factual analysis.',
    cases: [
      {
        patient: 'Archival Case File 4A: Compound Thigh Fracture',
        ailment: 'Record states shell shrapnel shattered the thigh bone in 1915, causing heavy blood loss if moved unsplinted.',
        clueX: 39,
        clueY: 24,
        clueBtnLabel: 'Zoom CCS Electric Lamp & Hut (2.4×)',
        clueVisual: 'A wired electric surgical lamp lights a clean timber hut set far back from flooded front-line trenches.',
        clueInsight: 'Front-line dugouts lacked clean space. Medics held the leg steady in traction before transport.',
        prompt: 'Which protocol raised compound thigh-fracture survival from around 20% to over 80%?',
        highlightNode: 1,
        options: [
          {
            label: 'Attempt major three-hour leg surgery inside the front-line RAP dugout',
            isOrthodox: false,
            survived: false,
            feedback: 'The RAP stood within 200m of shelling and only had bandages and morphine—never full theatre kit.',
            examNote: 'Regimental Aid Posts gave quick first aid and sent serious injuries straight back to dressing stations.',
          },
          {
            label: 'Stabilise with a Thomas splint in traction, then transport to the CCS',
            isOrthodox: true,
            survived: true,
            feedback: 'Record verified. Widespread Thomas splint training from late 1915 stopped jagged bone tearing vessels during transport.',
            examNote: 'Sir Robert Jones pushed Thomas splint use from December 1915, lifting femur-fracture survival from roughly 20% to 82%.',
          },
          {
            label: 'Transport the broken leg unsplinted on a jolting supply wagon',
            isOrthodox: false,
            survived: false,
            feedback: 'Movement ground broken bone against the main thigh artery, causing severe blood loss.',
            examNote: 'Motor ambulances and smooth ambulance trains moved splinted casualties along the evacuation chain.',
          },
        ],
        factorPrompt: 'Why did the Thomas splint lift survival so sharply?',
        factorOptions: [
          { label: 'Mobile X-rays sealed the bone without splinting', isCorrect: false },
          { label: 'It enabled major surgery inside front-line mud', isCorrect: false },
          { label: 'Traction stopped broken bone tearing vessels during transport', isCorrect: true },
        ],
        wrongFactorFeedback: 'Ask what mechanical job a padded iron ring and rigid side-bars did on a bumpy road.',
        examNoteHTML: () =>
          `Medics used ${g('triage')} at the ${g('rap')} before moving serious fractures back to the ${g('ccs')}.`,
        hints: {
          tier1: 'Check where the electric lamp sits. Why was major surgery kept away from the 200m RAP dugout?',
          tier2: 'Think of holding two broken ruler halves straight so they stop scraping while carried across rough ground.',
          tier3: 'Choose Thomas splint + transport to CCS, paired with “Traction stopped broken bone tearing vessels during transport”.',
        },
      },
      {
        patient: 'Archival Case File 4B: Deep Soil Shrapnel Wound',
        ailment: 'Record notes Belgian farmland soil packed inside a deep arm wound, risking rapid gas gangrene.',
        clueX: 46,
        clueY: 58,
        clueBtnLabel: 'Zoom CCS Surgical Team (2.4×)',
        clueVisual: 'Gowned surgeons and a nursing sister treat an open wound with sterilised dressing tubes inside the hut.',
        clueInsight: 'Surface sprays could not reach deep shrapnel. Surgeons needed X-rays, dead-tissue removal, and tube flushing.',
        prompt: 'Without antibiotics in 1917, which evacuation stage and treatment addressed deep gas gangrene?',
        highlightNode: 2,
        options: [
          {
            label: 'CCS: mobile X-ray, debridement, and Carrel-Dakin sterilised salt tubes',
            isOrthodox: true,
            survived: true,
            feedback: 'Record verified. Clearing soil and dead tissue quickly gave casualties their best chance against gas gangrene.',
            examNote: 'Casualty Clearing Stations (7–10 miles back) handled urgent X-rays, debridement, and Carrel-Dakin wound irrigation.',
          },
          {
            label: 'Bind mud tightly inside the dressing and wait five days to review',
            isOrthodox: false,
            survived: false,
            feedback: 'Gas gangrene bacteria thrive without oxygen. Sealing soil inside a wound sped up fatal infection.',
            examNote: 'Manured farmland soil held gas gangrene bacteria, so wounds had to be opened, cleaned, and irrigated fast.',
          },
          {
            label: 'Inject mass-produced penicillin at the Advanced Dressing Station',
            isOrthodox: false,
            survived: false,
            feedback: 'Mass-produced penicillin saved Allied troops in World War Two (1944), not in 1917.',
            examNote: 'Keep WWI and WWII separate: WWI used debridement and antiseptics, not penicillin.',
          },
        ],
        factorPrompt: 'Which evacuation setting handled X-rays and deep wound cleaning?',
        factorOptions: [
          { label: 'Casualty Clearing Station (7–10 miles back by rail)', isCorrect: true },
          { label: 'Regimental Aid Post (within 200m of shells)', isCorrect: false },
          { label: 'Coastal Base Hospital only (weeks later)', isCorrect: false },
        ],
        wrongFactorFeedback: 'Match the photo clue: sterile huts with electric lamps sat safely back near roads and rail.',
        examNoteHTML: () =>
          `The ${g('ccs')} became the key surgical hub for ${g('debridement')}. Later, Harold Gillies (facial repair) and Harvey Cushing (brain surgery) advanced specialist care.`,
        hints: {
          tier1: 'Check the active marker in the Chain of Evacuation strip. Which station had operating huts?',
          tier2: 'In 1917, penicillin did not exist yet—surgeons had to wash deep tracks using sterilised salt tubes.',
          tier3: 'Choose CCS X-ray, debridement, and Carrel-Dakin tubes, paired with “Casualty Clearing Station (7–10 miles back by rail)”.',
        },
      },
      {
        patient: 'Archival Case File 4C: Shock & Blood Loss (Cambrai, Nov 1917)',
        ailment: 'Record describes extreme shock before an ambulance train could reach the coastal Base Hospital.',
        clueX: 92,
        clueY: 53,
        clueBtnLabel: 'Zoom CCS Wall Solution Bottles (2.4×)',
        clueVisual: 'Rows of glass chemical bottles line the wooden wall shelf ready for urgent surgical use.',
        clueInsight: 'Adding sodium citrate stopped blood from clotting, letting doctors store chilled bottles before an attack.',
        prompt: 'How did Captain Oswald Robertson transform transfusions before Cambrai (November 1917)?',
        highlightNode: 2,
        options: [
          {
            label: 'Require a live donor beside every casualty during heavy shellfire',
            isOrthodox: false,
            survived: false,
            feedback: 'Direct donor-to-patient tubes could not keep up when hundreds of wounded arrived at once.',
            examNote: 'Early 1915 transfusions needed donors on the spot because blood clotted minutes after leaving a vein.',
          },
          {
            label: 'Use chilled Type-O bottled blood mixed with sodium citrate-glucose',
            isOrthodox: true,
            survived: true,
            feedback: 'Record verified. Stored Type-O blood kept red cells usable on ice for up to 26 days at the CCS.',
            examNote: 'Sodium citrate (Lewisohn, 1915), citrate-glucose (1916), and Robertson’s 1917 Cambrai Blood Depot made blood banks possible.',
          },
          {
            label: 'Use plain saline water with zero red blood cells for severe blood loss',
            isOrthodox: false,
            survived: false,
            feedback: 'Plain saline gave brief fluid volume, yet could not carry oxygen around the body like stored red blood cells.',
            examNote: 'Landsteiner’s 1901 blood groups plus citrated storage transformed treatment of severe shock.',
          },
        ],
        factorPrompt: 'Which scientific step made stored blood possible at Cambrai?',
        factorOptions: [
          { label: 'Tight bandages kept oxygen away from wounds', isCorrect: false },
          { label: 'Sodium citrate stopped clotting during chilled storage', isCorrect: true },
          { label: 'Direct brass tubes stored blood on ice for weeks', isCorrect: false },
        ],
        wrongFactorFeedback: 'Look at the glass bottles on the shelf: what chemical kept bottled blood liquid?',
        examNoteHTML: () =>
          `Stored Type-O blood at the ${g('ccs')} saved casualties before transport to the Base Hospital. This innovation later aided civilian blood banks.`,
        hints: {
          tier1: 'Why did 1915 doctors have to keep donors right beside the casualty?',
          tier2: 'Blood clots fast in a jar unless a safe chemical additive prevents clotting on ice.',
          tier3: 'Choose chilled Type-O bottled blood with sodium citrate-glucose, paired with “Sodium citrate stopped clotting during chilled storage”.',
        },
      },
    ],
  },
  {
    id: 'modern',
    shortTab: '5. NHS (1948+)',
    eraBadge: 'SHIFT 5 • MODERN NHS BRITAIN (1948–PRESENT)',
    eraTitle: 'Penicillin, NHS & Antibiotic Resistance',
    inspectorTitle: 'NHS Chief Medical Officer',
    accent: '#38bdf8',
    bgGrad: 'linear-gradient(135deg, #0b2239 0%, #071322 100%)',
    isSensitive: false,
    taskWhat:
      'Step 1: Zoom the highlighted detail in the 1948 NHS photo. Step 2: Pick the modern clinical action. Step 3: Link it to government, war, or stewardship.',
    taskWhy:
      'After 1945, Britain debated who should pay for healthcare and how hospitals should use powerful new medicines responsibly. Review each record with both benefits and future risks in mind.',
    caseRecordTitle: '1948–Present NHS, Penicillin & Stewardship',
    caseRecordSummary:
      'Bevan’s 1948 NHS, Florey & Chain’s mass penicillin, DNA/CT screening, smoking laws, and careful antibiotic use shaped modern Britain.',
    aoTag: 'AO1 & AO2 • Significance & Change',
    substantive:
      'Fleming (1928) found penicillin mould, Florey & Chain (1938–41) purified it with US funding, and Bevan launched the free NHS on 5 July 1948.',
    disciplinary:
      'Recognise that medical breakthroughs combine teamwork, funding, and ongoing risks like drug resistance.',
    cases: [
      {
        patient: 'Mother & Child, Park Hospital (5 July 1948)',
        ailment: 'Severe bacterial pneumonia. Before 1948, she could not afford doctor fees missed by the 1911 Insurance Act.',
        clueX: 15,
        clueY: 64,
        clueBtnLabel: 'Zoom Sylvia’s 1948 NHS Bed (2.4×)',
        clueVisual: 'Thirteen-year-old Sylvia Diggory rests in a crisp hospital bed with zero charge at the door.',
        clueInsight: 'The 1948 NHS covered women, children, and the elderly too, delivering new mass-produced penicillin.',
        prompt: 'Aneurin Bevan opens the NHS (5 July 1948). How is this patient treated?',
        options: [
          {
            label: 'Charge ten shillings at the door and sell an untested tonic',
            isOrthodox: false,
            survived: false,
            feedback: 'The NHS ended hospital door fees by funding healthcare through general taxation.',
            examNote: 'The 1911 National Insurance Act mostly covered working men. The 1948 NHS covered everyone free at the point of use.',
          },
          {
            label: 'Treat free on the NHS with mass-produced penicillin (Florey & Chain)',
            isOrthodox: true,
            survived: true,
            feedback: 'Verified! Free NHS access plus wartime mass-produced penicillin saved patients who once faced deadly pneumonia.',
            examNote: 'Fleming spotted mould (1928), Florey & Chain purified penicillin (1938–41), and US/UK wartime funding scaled production.',
          },
          {
            label: 'Open the chest blindly because scans do not exist',
            isOrthodox: false,
            survived: false,
            feedback: 'X-rays, stethoscopes, and later CT/MRI scans help doctors diagnose chest illness safely.',
            examNote: 'Modern imaging and lab tests diagnose disease without unnecessary exploratory surgery.',
          },
        ],
        factorPrompt: 'Which factors turned Fleming’s 1928 mould into mass medicine?',
        factorOptions: [
          { label: 'Private charity hospitals funding research alone', isCorrect: false },
          { label: 'WWII urgency, US government funding & NHS access', isCorrect: true },
          { label: 'The 1911 National Insurance Act covering children', isCorrect: false },
        ],
        wrongFactorFeedback: 'Remember why Fleming could not mass-produce penicillin alone in 1928: money and scale arrived in WWII.',
        examNoteHTML: () =>
          `Bevan launched the NHS on 5 July 1948, ending the ${g('laissezFaire')} era and delivering penicillin scaled with US wartime funds.`,
        hints: {
          tier1: 'Check Sylvia’s bed: what changed on 5 July 1948 for families who could not pay fees?',
          tier2: 'Fleming discovered mould in 1928, but Florey and Chain needed wartime government backing (1940–41) to make huge amounts.',
          tier3: 'Choose free NHS care + mass-produced penicillin, paired with “WWII urgency, US government funding & NHS access”.',
        },
      },
      {
        patient: '62-Year-Old Patient, Chest Shadow (Modern Oncology)',
        ailment: 'A persistent cough shows a suspected early lung tumour on initial screening.',
        clueX: 33,
        clueY: 38,
        clueBtnLabel: 'Zoom Health Minister Bevan (2.4×)',
        clueVisual: 'Minister Aneurin Bevan stands with hospital staff, highlighting the state’s central role in public health.',
        clueInsight: 'Modern care combines high-tech scans, targeted treatment, and laws aimed at stopping disease early.',
        prompt: 'How do modern NHS diagnosis, treatment, and prevention work together?',
        options: [
          {
            label: 'Confirm via CT/PET biopsy, use keyhole or radiotherapy, & enforce smoking bans',
            isOrthodox: true,
            survived: true,
            feedback: 'Verified! High-tech diagnosis, targeted care, and state laws all cut deaths from lung cancer.',
            examNote: 'Modern lung cancer care pairs CT/PET scans and keyhole/radiotherapy with smoking laws (1965 TV ad ban, 2007 indoor ban).',
          },
          {
            label: 'Give a two-week penicillin course to dissolve the tumour',
            isOrthodox: false,
            survived: false,
            feedback: 'Cancer grows from mutated human cells, not bacteria. Antibiotics do nothing against tumours.',
            examNote: 'DNA discoveries (1953) helped targeted cancer care. Antibiotics only treat bacterial infections.',
          },
          {
            label: 'Allow TV cigarette adverts claiming tobacco helps the throat',
            isOrthodox: false,
            survived: false,
            feedback: 'UK law banned TV cigarette adverts in 1965 and ended indoor smoking in public venues in 2007.',
            examNote: 'Clean Air Acts (1956), TV ad bans (1965), wider ad bans (2002), and indoor bans (2007) show active state prevention.',
          },
        ],
        factorPrompt: 'Which pair drives modern cancer survival and prevention?',
        factorOptions: [
          { label: 'High-dose oral penicillin tablets', isCorrect: false },
          { label: 'Early X-ray screening from 1895 alone', isCorrect: false },
          { label: 'High-tech scans/DNA & government smoking laws', isCorrect: true },
        ],
        wrongFactorFeedback: 'Check why Minister Bevan is highlighted: modern prevention relies on active government laws plus technology.',
        examNoteHTML: () =>
          `Modern care mixes ${g('aseptic')} surgical tools, DNA research (1953), imaging, and tough public-health laws.`,
        hints: {
          tier1: 'Ask whether cancer is caused by bacteria. Would penicillin help?',
          tier2: 'Compare early detection (CT scans) with laws like the 2007 indoor smoking ban.',
          tier3: 'Choose CT/PET biopsy + keyhole/radiotherapy + smoking bans, paired with “High-tech scans/DNA & government smoking laws”.',
        },
      },
      {
        patient: 'Final Case: MRSA Ward Outbreak & Viral Flu Demand',
        ailment: 'A patient with viral flu asks for penicillin, while another ward patient carries drug-resistant MRSA.',
        clueX: 88,
        clueY: 44,
        clueBtnLabel: 'Zoom Nurse’s Clean Uniform (2.4×)',
        clueVisual: 'An NHS nurse stands in a spotless ward with tidy instruments, showing daily infection control.',
        clueInsight: 'Over-using antibiotics lets resistant bacteria survive and multiply, creating dangerous superbugs.',
        prompt: 'How do modern hospitals tackle antibiotic resistance?',
        options: [
          {
            label: 'Give strong antibiotics for colds and flu and skip handwashing',
            isOrthodox: false,
            survived: false,
            feedback: 'Overuse speeds up resistance and never helps viral flu. Skipping hygiene spreads MRSA fast.',
            examNote: 'Alexander Fleming warned in 1945 that careless use of penicillin would breed resistant bacteria.',
          },
          {
            label: 'Refuse antibiotics for flu, isolate MRSA, keep hands clean & run lab tests',
            isOrthodox: true,
            survived: true,
            feedback: 'Verified! Careful antibiotic stewardship, strict hygiene, and targeted lab testing protect future patients.',
            examNote: 'Modern NHS wards fight superbugs like MRSA with hygiene rules, targeted testing, and fewer unnecessary prescriptions.',
          },
          {
            label: 'Rely on wider carbolic steam sprays instead of antibiotic controls',
            isOrthodox: false,
            survived: false,
            feedback: 'Surface antiseptics help clean rooms, yet do not replace targeted lab tests or careful prescribing.',
            examNote: 'Clinical trials, hand hygiene, isolation, and careful prescribing govern modern NHS infection-control rules.',
          },
        ],
        factorPrompt: 'Why must modern doctors limit antibiotic prescriptions?',
        factorOptions: [
          { label: 'Overuse breeds resistant bacteria; drugs fail on viruses', isCorrect: true },
          { label: 'Antibiotics kill viruses like colds and flu fastest', isCorrect: false },
          { label: 'NHS doctors stopped running lab checks after 1948', isCorrect: false },
        ],
        wrongFactorFeedback: 'Ask what happens to surviving bacteria when antibiotics are used unnecessarily.',
        examNoteHTML: () =>
          `Fleming warned about resistance in 1945. Strict ${g('stewardship')} and ${g('aseptic')} hygiene slow the rise of superbugs.`,
        hints: {
          tier1: 'Notice both parts of the crisis: flu is a virus, while MRSA is bacteria that resists old drugs.',
          tier2: 'Think of natural selection: when you overuse a medicine, the toughest germs survive to spread.',
          tier3: 'Choose refusing antibiotics for flu + isolating MRSA with hygiene & tests, paired with “Overuse breeds resistant bacteria; drugs fail on viruses”.',
        },
      },
    ],
  },
];

const ERA_DIORAMAS = {
  medieval: {
    img: '/images/theriac_compounding_apothecary.jpg',
    fxClass: 'diorama-candle-glow',
    caption: 'Medieval Apothecary Compounding Theriac • Herbal jars and Four Humours consultation',
  },
  renaissance: {
    img: '/images/med_banner_kt2_5_great_plague_1665.jpg',
    fxClass: 'diorama-candle-glow',
    caption: 'London’s Great Plague of 1665 • Sealed doors, herbs, and Thames merchant ships',
  },
  industrial: {
    img: '/images/lister_carbolic_spray.jpg',
    fxClass: 'diorama-mist-glow',
    caption: 'Joseph Lister’s Antiseptic Operating Theatre (1882) • Carbolic spray and soaked tray',
  },
  ramc: {
    img: '/images/edexcel_medicine/kt5/med_kt5_l55_banner_ccs_operating_theatre_l0030464.jpg',
    fxClass: '',
    caption: 'British Casualty Clearing Station, Western Front (1917) • RAMC surgical team',
  },
  modern: {
    img: '/images/bevan_first_day_nhs_1948.jpg',
    fxClass: '',
    caption: 'Park Hospital, Manchester, 5 July 1948 • Aneurin Bevan greets Sylvia Diggory',
  },
};

function caseKey(shiftIdx, caseIdx) {
  return `${shiftIdx}-${caseIdx}`;
}

function readStoredState() {
  try {
    if (typeof sessionStorage === 'undefined') return null;
    const raw = sessionStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch (_) {
    return null;
  }
}

function writeStoredState(payload) {
  try {
    if (typeof sessionStorage !== 'undefined') {
      sessionStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    }
  } catch (_) {}
}

function clearStoredState() {
  try {
    if (typeof sessionStorage !== 'undefined') {
      sessionStorage.removeItem(STORAGE_KEY);
    }
  } catch (_) {}
}

function readA11yFlag(key) {
  try {
    return typeof sessionStorage !== 'undefined' && sessionStorage.getItem(key) === '1';
  } catch (_) {
    return false;
  }
}

function ensureQuacksStyles() {
  if (typeof document === 'undefined' || document.getElementById('qac-scoped-styles')) return;
  const style = document.createElement('style');
  style.id = 'qac-scoped-styles';
  style.textContent = `
    .qac-shell, .qac-shell * { box-sizing: border-box; }
    .qac-shell {
      max-width: 1080px;
      width: 100%;
      margin: 0 auto;
      background: #070b14;
      border: 1.5px solid rgba(245, 158, 11, 0.42);
      border-radius: 16px;
      overflow: hidden;
      overflow-x: clip;
      color: #f8fafc;
      display: flex;
      flex-direction: column;
      min-height: 0;
      box-shadow: 0 20px 50px rgba(0, 0, 0, 0.65);
      font-family: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif;
    }
    .qac-shell.qac-is-fullscreen {
      position: fixed !important;
      inset: 0 !important;
      z-index: 99995 !important;
      max-width: none !important;
      width: 100vw !important;
      height: 100vh !important;
      height: 100dvh !important;
      border-radius: 0 !important;
      margin: 0 !important;
      overflow-y: auto !important;
      overflow-x: hidden !important;
    }
    .qac-topbar {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 6px;
      padding: 6px 10px;
      background: #0b1120;
      border-bottom: 1px solid rgba(148, 163, 184, 0.22);
      min-width: 0;
    }
    .qac-nav-pills {
      display: flex;
      align-items: center;
      gap: 4px;
      flex-wrap: nowrap;
      overflow-x: auto;
      scrollbar-width: none;
      -webkit-overflow-scrolling: touch;
      min-width: 0;
      flex: 1 1 auto;
      padding-bottom: 1px;
    }
    .qac-nav-pills::-webkit-scrollbar { display: none; }
    .qac-step-pill {
      appearance: none;
      flex: 0 0 auto;
      white-space: nowrap;
      border: 1px solid #334155;
      background: #111827;
      color: #cbd5e1;
      font-size: 0.7rem;
      font-weight: 800;
      padding: 5px 9px;
      border-radius: 999px;
      cursor: pointer;
      min-height: 32px;
    }
    .qac-step-pill.is-active {
      background: linear-gradient(135deg, #0284c7, #0369a1);
      border-color: #fde047;
      color: #ffffff;
    }
    .qac-step-pill.is-done:not(.is-active) {
      border-color: #10b981;
      color: #6ee7b7;
    }
    .qac-util-group {
      display: flex;
      align-items: center;
      gap: 5px;
      flex: 0 0 auto;
    }
    .qac-util-btn {
      appearance: none;
      border: 1px solid rgba(251, 191, 36, 0.45);
      background: rgba(15, 23, 42, 0.92);
      color: #fef3c7;
      font-size: 0.7rem;
      font-weight: 800;
      padding: 5px 9px;
      border-radius: 8px;
      cursor: pointer;
      white-space: nowrap;
      min-height: 32px;
    }
    .qac-music-pill {
      display: inline-flex;
      align-items: center;
      gap: 5px;
      padding: 3px 9px;
      border-radius: 999px;
      background: rgba(6, 78, 59, 0.45);
      border: 1px solid rgba(52, 211, 153, 0.48);
      color: #d1fae5;
      font-size: 0.68rem;
      font-weight: 800;
      white-space: nowrap;
    }
    .qac-saved-pill {
      display: inline-flex;
      align-items: center;
      gap: 5px;
      padding: 3px 9px;
      border-radius: 999px;
      background: rgba(15, 23, 42, 0.9);
      border: 1px solid #34d399;
      font-size: 0.69rem;
      font-weight: 800;
      color: #6ee7b7;
      white-space: nowrap;
    }
    .qac-shell .hh-er-loupe-lens {
      width: 106px !important;
      height: 106px !important;
    }
    .qac-body-slot {
      flex: 1;
      display: flex;
      flex-direction: column;
      min-width: 0;
    }
    .qac-cover-stage {
      flex: 1;
      display: grid;
      grid-template-columns: minmax(0, 0.98fr) minmax(0, 1.22fr);
      gap: 20px;
      align-items: center;
      padding: 18px 22px;
      background:
        radial-gradient(ellipse at 25% 35%, rgba(16, 185, 129, 0.14), transparent 60%),
        linear-gradient(180deg, #080d19 0%, #050811 100%);
    }
    .qac-cover-plate {
      background: #f8fafc;
      border: 1.5px solid rgba(245, 158, 11, 0.55);
      border-radius: 14px;
      overflow: hidden;
      box-shadow: 0 18px 44px rgba(0, 0, 0, 0.72);
    }
    .qac-cover-plate img {
      width: 100%;
      max-height: 235px;
      object-fit: contain;
      display: block;
    }
    .qac-cover-title {
      font-family: 'Playfair Display', Georgia, serif;
      font-size: clamp(1.45rem, 2.5vw, 2.05rem);
      margin: 0 0 8px 0;
      color: #fef3c7;
      line-height: 1.15;
    }
    .qac-cover-desc {
      color: #cbd5e1;
      font-size: 0.92rem;
      line-height: 1.56;
      margin: 0 0 14px 0;
    }
    .qac-cover-cta-primary {
      width: 100%;
      min-height: 44px;
      padding: 11px 16px;
      border-radius: 10px;
      border: 1.5px solid #fde047;
      background: linear-gradient(135deg, #059669 0%, #065f46 100%);
      color: #ffffff;
      font-size: 0.88rem;
      font-weight: 900;
      letter-spacing: 0.02em;
      cursor: pointer;
      box-shadow: 0 8px 24px rgba(5, 150, 105, 0.3);
      margin-bottom: 8px;
    }
    .qac-trail-strip {
      display: grid;
      grid-template-columns: repeat(5, minmax(0, 1fr));
      gap: 8px;
      padding: 8px 14px;
      background: #050811;
      border-top: 1px solid rgba(245, 158, 11, 0.28);
    }
    .qac-trail-node {
      background: rgba(15, 23, 42, 0.78);
      border: 1px solid #1e293b;
      border-radius: 8px;
      padding: 5px 8px;
      font-size: 0.69rem;
      color: #94a3b8;
      display: flex;
      flex-direction: column;
      gap: 2px;
      min-width: 0;
    }
    .qac-trail-node.is-solved {
      border-color: #10b981;
      color: #d1fae5;
      background: rgba(6, 78, 59, 0.25);
    }
    .qac-wrap {
      padding: 10px 14px 16px;
      width: 100%;
      flex: 1;
      min-width: 0;
      overflow-x: clip;
    }
    .qac-status-strip {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      flex-wrap: wrap;
      padding: 7px 12px;
      margin-top: 8px;
      background: #0b1120;
      border: 1px solid #1e293b;
      border-radius: 10px;
      font-size: 0.75rem;
      font-weight: 800;
    }
    .qac-status-metrics {
      display: flex;
      align-items: center;
      gap: 10px;
      flex-wrap: wrap;
    }
    .qac-ramc-bar {
      display: flex;
      gap: 5px;
      flex-wrap: wrap;
      margin-bottom: 8px;
    }
    .qac-ramc-node {
      flex: 1 1 82px;
      text-align: center;
      padding: 4px 6px;
      border-radius: 7px;
      font-size: 0.67rem;
      font-weight: 900;
      background: rgba(15, 23, 42, 0.9);
      color: #cbd5e1;
      border: 1.5px solid #475569;
    }
    .qac-ramc-node.is-active {
      background: rgba(234, 179, 8, 0.95);
      color: #0f172a;
      border-color: #fef08a;
    }
    .qac-main-split {
      display: grid;
      grid-template-columns: minmax(0, 0.96fr) minmax(0, 1.14fr);
      gap: 14px;
      align-items: start;
      margin-top: 10px;
    }
    .qac-stage-card {
      border-radius: 14px;
      padding: 12px;
      min-width: 0;
    }
    .qac-case-card {
      background: #111827;
      border: 1.5px solid #334155;
      border-radius: 14px;
      padding: 14px 15px;
      color: #f8fafc;
      min-width: 0;
    }
    .qac-sensitive-note {
      background: rgba(30, 58, 138, 0.28);
      border: 1px solid rgba(96, 165, 250, 0.45);
      border-radius: 9px;
      padding: 7px 10px;
      margin-bottom: 10px;
      font-size: 0.77rem;
      line-height: 1.44;
      color: #dbeafe;
    }
    .qac-symptom-box {
      background: #0b1120;
      border-left: 4px solid #f59e0b;
      border-radius: 8px;
      padding: 9px 11px;
      margin-bottom: 10px;
      color: #fef3c7;
      font-size: 0.87rem;
      line-height: 1.46;
    }
    .qac-clue-callout {
      margin-top: 8px;
      padding: 10px 12px;
      border-radius: 10px;
      background: linear-gradient(135deg, rgba(6, 78, 59, 0.45), rgba(15, 23, 42, 0.95));
      border: 1.5px solid #34d399;
      color: #ecfdf5;
      font-size: 0.82rem;
      line-height: 1.48;
    }
    .qac-clue-prompt {
      margin-top: 8px;
      padding: 9px 11px;
      border-radius: 9px;
      background: rgba(15, 23, 42, 0.88);
      border: 1px dashed rgba(251, 191, 36, 0.55);
      color: #fde68a;
      font-size: 0.8rem;
      line-height: 1.42;
    }
    .qac-step-label {
      font-size: 0.72rem;
      font-weight: 900;
      letter-spacing: 0.05em;
      text-transform: uppercase;
      color: #fbbf24;
      margin: 10px 0 6px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 6px;
    }
    .qac-step-chip {
      font-size: 0.67rem;
      padding: 2px 7px;
      border-radius: 999px;
      background: rgba(30, 41, 59, 0.9);
      border: 1px solid #475569;
      color: #cbd5e1;
      text-transform: none;
      letter-spacing: 0;
    }
    .qac-step-chip.is-ready {
      background: rgba(6, 78, 59, 0.55);
      border-color: #34d399;
      color: #d1fae5;
    }
    .qac-remedy-grid {
      display: flex;
      flex-direction: column;
      gap: 7px;
    }
    .qac-opt-btn {
      width: 100%;
      min-height: 44px;
      display: flex;
      align-items: flex-start;
      gap: 9px;
      text-align: left;
      padding: 9px 11px;
      border-radius: 10px;
      border: 1.5px solid #334155;
      background: #1e293b;
      color: #f8fafc;
      font-size: 0.86rem;
      line-height: 1.4;
      font-weight: 600;
      cursor: pointer;
      touch-action: manipulation;
      -webkit-tap-highlight-color: transparent;
    }
    .qac-opt-btn:hover:not(:disabled) { border-color: #fbbf24; background: #26354d; }
    .qac-opt-btn.is-selected {
      border-color: #38bdf8;
      background: rgba(14, 116, 144, 0.34);
      color: #f0f9ff;
    }
    .qac-opt-btn.is-right {
      border-color: #34d399;
      background: rgba(6, 78, 59, 0.45);
      color: #ecfdf5;
    }
    .qac-opt-btn.is-wrong {
      border-color: #f59e0b;
      background: rgba(120, 53, 15, 0.35);
      color: #fef3c7;
    }
    .qac-opt-btn:disabled { cursor: default; opacity: 0.86; }
    .qac-opt-key {
      flex: 0 0 22px;
      height: 22px;
      border-radius: 6px;
      background: #0f172a;
      border: 1px solid #475569;
      color: #fde68a;
      font-size: 0.74rem;
      font-weight: 900;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      margin-top: 1px;
    }
    .qac-factor-grid {
      display: grid;
      grid-template-columns: 1fr;
      gap: 6px;
    }
    .qac-factor-btn {
      width: 100%;
      min-height: 44px;
      display: flex;
      align-items: flex-start;
      gap: 9px;
      text-align: left;
      padding: 8px 11px;
      border-radius: 9px;
      border: 1.5px solid #475569;
      background: #0f172a;
      color: #e2e8f0;
      font-size: 0.84rem;
      font-weight: 700;
      line-height: 1.38;
      cursor: pointer;
      touch-action: manipulation;
    }
    .qac-factor-btn:hover:not(:disabled) { border-color: #fbbf24; }
    .qac-factor-btn.is-selected {
      border-color: #38bdf8;
      background: rgba(2, 132, 199, 0.28);
      color: #f0f9ff;
    }
    .qac-factor-btn.is-right {
      border-color: #34d399;
      background: rgba(6, 78, 59, 0.48);
      color: #ecfdf5;
    }
    .qac-factor-btn.is-wrong {
      border-color: #f59e0b;
      background: rgba(120, 53, 15, 0.35);
      color: #fef3c7;
    }
    .qac-submit-row {
      margin-top: 11px;
      display: flex;
      flex-direction: column;
      gap: 6px;
    }
    .qac-submit-btn {
      width: 100%;
      min-height: 44px;
      padding: 10px 14px;
      border-radius: 10px;
      border: 1.5px solid #fbbf24;
      background: linear-gradient(135deg, #d97706, #b45309);
      color: #ffffff;
      font-size: 0.86rem;
      font-weight: 900;
      cursor: pointer;
      touch-action: manipulation;
    }
    .qac-submit-btn:disabled {
      background: #1e293b;
      border-color: #475569;
      color: #94a3b8;
      cursor: not-allowed;
    }
    .qac-outcome-card {
      margin-top: 11px;
      background: rgba(6, 78, 59, 0.22);
      border: 1.5px solid #34d399;
      border-radius: 12px;
      padding: 12px 13px;
    }
    .qac-outcome-card.is-sober {
      background: rgba(30, 58, 138, 0.24);
      border-color: #60a5fa;
    }
    .qac-outcome-head {
      display: flex;
      justify-content: space-between;
      align-items: center;
      flex-wrap: wrap;
      gap: 6px;
      margin-bottom: 6px;
      font-size: 0.86rem;
      color: #a7f3d0;
    }
    .qac-outcome-card.is-sober .qac-outcome-head { color: #dbeafe; }
    .qac-outcome-pill {
      background: #0f172a;
      border: 1px solid #475569;
      padding: 3px 9px;
      border-radius: 999px;
      font-size: 0.72rem;
      font-weight: 800;
      color: #e2e8f0;
    }
    .qac-outcome-note {
      margin: 0 0 10px 0;
      font-size: 0.84rem;
      color: #e2e8f0;
      line-height: 1.5;
    }
    .qac-shell .arcade-btn-primary {
      min-height: 44px;
      touch-action: manipulation;
    }
    .qac-chart-card {
      background: #0f172a;
      border: 1.5px solid #334155;
      border-radius: 14px;
      padding: 15px 16px;
      margin-bottom: 14px;
      color: #f8fafc;
    }
    .qac-chart-title {
      font-size: 0.78rem;
      font-weight: 900;
      text-transform: uppercase;
      letter-spacing: 0.05em;
      color: #fde047;
      margin-bottom: 10px;
    }
    .qac-chart-row { margin-bottom: 8px; }
    .qac-chart-meta {
      display: flex;
      justify-content: space-between;
      gap: 8px;
      font-size: 0.82rem;
      color: #e2e8f0;
      margin-bottom: 3px;
      flex-wrap: wrap;
    }
    .qac-chart-track {
      height: 10px;
      background: #1e293b;
      border-radius: 999px;
      overflow: hidden;
    }
    .qac-chart-fill {
      height: 100%;
      border-radius: 999px;
    }
    .qac-timeup-banner {
      background: rgba(30, 58, 138, 0.34);
      border: 1.5px solid #60a5fa;
      border-radius: 11px;
      padding: 10px 13px;
      margin-bottom: 12px;
      font-size: 0.86rem;
      line-height: 1.5;
      color: #e0f2fe;
    }
    .qac-report-actions {
      display: flex;
      gap: 10px;
      justify-content: center;
      flex-wrap: wrap;
      margin-top: 14px;
    }
    .qac-report-actions button { min-height: 44px; }

    /* ---- BDA (2023) Easy Read Mode Overrides ---- */
    .qac-shell.hh-er-bda-mode {
      background: #fdfbf4 !important;
      color: #1e293b !important;
      border-color: #94a3b8 !important;
      font-family: 'Inter', Arial, Verdana, sans-serif !important;
      text-align: left !important;
    }
    .qac-shell.hh-er-bda-mode .hh-er-brand-bar,
    .qac-shell.hh-er-bda-mode .qac-topbar,
    .qac-shell.hh-er-bda-mode .qac-trail-strip,
    .qac-shell.hh-er-bda-mode .qac-cover-stage,
    .qac-shell.hh-er-bda-mode .qac-status-strip,
    .qac-shell.hh-er-bda-mode .qac-stage-card,
    .qac-shell.hh-er-bda-mode .qac-case-card,
    .qac-shell.hh-er-bda-mode .qac-symptom-box,
    .qac-shell.hh-er-bda-mode .qac-clue-prompt,
    .qac-shell.hh-er-bda-mode .qac-clue-callout,
    .qac-shell.hh-er-bda-mode .qac-outcome-card,
    .qac-shell.hh-er-bda-mode .qac-chart-card,
    .qac-shell.hh-er-bda-mode .qac-sensitive-note,
    .qac-shell.hh-er-bda-mode .qac-timeup-banner,
    .qac-shell.hh-er-bda-mode .qac-trail-node {
      background: #fdfbf4 !important;
      background-image: none !important;
      color: #1e293b !important;
      border-color: #94a3b8 !important;
    }
    .qac-shell.hh-er-bda-mode .qac-role-chip {
      color: #1e293b !important;
    }
    .qac-shell.hh-er-bda-mode .qac-cover-title,
    .qac-shell.hh-er-bda-mode .qac-cover-desc,
    .qac-shell.hh-er-bda-mode .qac-symptom-box,
    .qac-shell.hh-er-bda-mode .qac-clue-prompt,
    .qac-shell.hh-er-bda-mode .qac-clue-callout,
    .qac-shell.hh-er-bda-mode .qac-clue-callout div,
    .qac-shell.hh-er-bda-mode .qac-clue-callout strong,
    .qac-shell.hh-er-bda-mode .qac-outcome-head,
    .qac-shell.hh-er-bda-mode .qac-outcome-note,
    .qac-shell.hh-er-bda-mode .qac-chart-title,
    .qac-shell.hh-er-bda-mode .qac-chart-meta,
    .qac-shell.hh-er-bda-mode .qac-chart-meta span,
    .qac-shell.hh-er-bda-mode .qac-status-strip,
    .qac-shell.hh-er-bda-mode .qac-status-strip strong,
    .qac-shell.hh-er-bda-mode .qac-step-label,
    .qac-shell.hh-er-bda-mode .qac-case-card h3,
    .qac-shell.hh-er-bda-mode .qac-case-card p,
    .qac-shell.hh-er-bda-mode .hh-er-hub-name,
    .qac-shell.hh-er-bda-mode .hh-er-series-sub,
    .qac-shell.hh-er-bda-mode .hh-er-era-pill,
    .qac-shell.hh-er-bda-mode .hh-er-cinema-caption,
    .qac-shell.hh-er-bda-mode .qac-trail-node strong,
    .qac-shell.hh-er-bda-mode .qac-trail-node span {
      color: #1e293b !important;
      font-family: 'Inter', Arial, Verdana, sans-serif !important;
      text-align: left !important;
    }
    .qac-shell.hh-er-bda-mode p,
    .qac-shell.hh-er-bda-mode .qac-cover-desc,
    .qac-shell.hh-er-bda-mode .qac-symptom-box,
    .qac-shell.hh-er-bda-mode .qac-opt-btn,
    .qac-shell.hh-er-bda-mode .qac-factor-btn,
    .qac-shell.hh-er-bda-mode .qac-clue-callout,
    .qac-shell.hh-er-bda-mode .qac-outcome-note {
      font-size: max(16px, 1rem) !important;
      line-height: 1.58 !important;
      text-align: left !important;
    }
    .qac-shell.hh-er-bda-mode .qac-step-pill,
    .qac-shell.hh-er-bda-mode .qac-util-btn,
    .qac-shell.hh-er-bda-mode .qac-music-pill,
    .qac-shell.hh-er-bda-mode .qac-saved-pill,
    .qac-shell.hh-er-bda-mode .qac-opt-btn,
    .qac-shell.hh-er-bda-mode .qac-factor-btn,
    .qac-shell.hh-er-bda-mode .qac-step-chip,
    .qac-shell.hh-er-bda-mode .qac-ramc-node,
    .qac-shell.hh-er-bda-mode .qac-outcome-pill,
    .qac-shell.hh-er-bda-mode .qac-opt-key {
      background: #f1f5f9 !important;
      color: #0f172a !important;
      border-color: #64748b !important;
    }
    .qac-shell.hh-er-bda-mode .hh-er-lock-meter,
    .qac-shell.hh-er-bda-mode .hh-er-a11y-btn,
    .qac-shell.hh-er-bda-mode .hh-er-soft-clock,
    .qac-shell.hh-er-bda-mode .hh-er-soft-clock-btn {
      background: #f1f5f9 !important;
      color: #0f172a !important;
      border-color: #64748b !important;
    }
    .qac-shell.hh-er-bda-mode .hh-er-a11y-btn.is-active,
    .qac-shell.hh-er-bda-mode .hh-er-soft-clock-btn.is-active {
      background: #1e3a8a !important;
      color: #ffffff !important;
      border-color: #0f172a !important;
    }
    .qac-shell.hh-er-bda-mode .hh-er-lock-meter.is-complete {
      background: #d1fae5 !important;
      color: #064e3b !important;
      border-color: #047857 !important;
    }
    .qac-shell.hh-er-bda-mode .qac-step-pill.is-active,
    .qac-shell.hh-er-bda-mode .qac-ramc-node.is-active {
      background: #1e3a8a !important;
      color: #ffffff !important;
      border-color: #0f172a !important;
    }
    .qac-shell.hh-er-bda-mode .qac-opt-btn.is-selected,
    .qac-shell.hh-er-bda-mode .qac-factor-btn.is-selected {
      background: #dbeafe !important;
      color: #0f172a !important;
      border-color: #1d4ed8 !important;
    }
    .qac-shell.hh-er-bda-mode .qac-opt-btn.is-right,
    .qac-shell.hh-er-bda-mode .qac-factor-btn.is-right,
    .qac-shell.hh-er-bda-mode .qac-step-chip.is-ready {
      background: #d1fae5 !important;
      color: #064e3b !important;
      border-color: #047857 !important;
    }
    .qac-shell.hh-er-bda-mode .qac-opt-btn.is-wrong,
    .qac-shell.hh-er-bda-mode .qac-factor-btn.is-wrong {
      background: #fef3c7 !important;
      color: #78350f !important;
      border-color: #b45309 !important;
    }
    .qac-shell.hh-er-bda-mode .qac-submit-btn,
    .qac-shell.hh-er-bda-mode .qac-cover-cta-primary,
    .qac-shell.hh-er-bda-mode .arcade-btn-primary {
      background: #0f4c5c !important;
      color: #ffffff !important;
      border-color: #0f172a !important;
    }
    .qac-shell.hh-er-bda-mode .qac-submit-btn:disabled,
    .qac-shell.hh-er-bda-mode .qac-opt-btn:disabled,
    .qac-shell.hh-er-bda-mode .qac-factor-btn:disabled {
      opacity: 0.72 !important;
      background: #e2e8f0 !important;
      color: #334155 !important;
      border-color: #94a3b8 !important;
    }
    .qac-shell.hh-er-bda-mode .qac-chart-track { background: #cbd5e1 !important; }
    .qac-shell.hh-er-bda-mode .hh-er-cover-secondary-cta {
      background: #f1f5f9 !important;
      color: #0f172a !important;
      border-color: #64748b !important;
    }
    .qac-shell.hh-er-bda-mode .hh-er-loupe-toolbar {
      background: #f1f5f9 !important;
      border-top-color: #94a3b8 !important;
    }
    .qac-shell.hh-er-bda-mode .hh-er-loupe-btn {
      background: #e2e8f0 !important;
      color: #0f172a !important;
      border-color: #475569 !important;
    }

    /* ---- ADHD Line Focus Highlight ---- */
    .qac-shell.hh-er-line-focus .qac-symptom-box,
    .qac-shell.hh-er-line-focus .qac-clue-callout,
    .qac-shell.hh-er-line-focus .qac-opt-btn,
    .qac-shell.hh-er-line-focus .qac-factor-btn,
    .qac-shell.hh-er-line-focus .qac-chart-card,
    .qac-shell.hh-er-line-focus .qac-outcome-card {
      transition: opacity 0.18s ease, border-color 0.18s ease;
    }
    .qac-shell.hh-er-line-focus .qac-symptom-box:hover,
    .qac-shell.hh-er-line-focus .qac-clue-callout:hover,
    .qac-shell.hh-er-line-focus .qac-opt-btn:hover,
    .qac-shell.hh-er-line-focus .qac-factor-btn:hover,
    .qac-shell.hh-er-line-focus .qac-outcome-card:hover {
      border-left: 4px solid #f59e0b !important;
      opacity: 1 !important;
    }
    .qac-shell.hh-er-line-focus:has(.qac-opt-btn:hover) .qac-opt-btn:not(:hover) {
      opacity: 0.62;
    }

    .qac-shell .hh-er-task-banner {
      position: relative;
      z-index: 40;
    }
    .qac-shell .qac-status-strip {
      position: relative;
      z-index: 10;
    }
    .qac-shell .hh-er-glossary-wrap.is-open {
      position: relative;
      z-index: 900;
    }
    .qac-shell .hh-er-glossary-pop {
      z-index: 950 !important;
    }

    /* ---- Responsive / Mobile 390px Ergonomics ---- */
    @media (max-width: 896px) {
      .qac-cover-stage,
      .qac-main-split {
        grid-template-columns: 1fr;
        padding: 12px;
      }
      .qac-trail-strip {
        grid-template-columns: repeat(2, minmax(0, 1fr));
      }
    }
    @media (max-width: 640px) {
      .qac-shell { border-radius: 10px; }
      .qac-topbar { padding: 5px 8px; gap: 5px; }
      .qac-music-pill { display: none; }
      .qac-saved-pill { display: none; }
      .qac-wrap { padding: 8px 9px 14px; }
      .qac-case-card, .qac-stage-card { padding: 11px; }
      .qac-opt-btn, .qac-factor-btn, .qac-submit-btn { font-size: 0.85rem; }
      .qac-shell .hh-er-loupe-stage { min-height: 210px; }
      .qac-shell .hh-er-loupe-btn { min-height: 44px; width: 100%; }
      .qac-shell .hh-er-a11y-btn { padding: 2px 6px; font-size: 0.65rem; }
      .qac-util-btn { padding: 4px 7px; font-size: 0.67rem; }
      .qac-step-pill { padding: 4px 8px; font-size: 0.67rem; min-height: 30px; }
    }
  `;
  document.head.appendChild(style);
}

function computeContainedBox(stage, img) {
  const sRect = stage.getBoundingClientRect();
  const sw = sRect.width || 1;
  const sh = sRect.height || 1;
  const nw = img?.naturalWidth || sw;
  const nh = img?.naturalHeight || sh;
  const scale = Math.min(sw / nw, sh / nh);
  const rw = nw * scale;
  const rh = nh * scale;
  const ox = (sw - rw) / 2;
  const oy = (sh - rh) / 2;
  return { sw, sh, rw, rh, ox, oy };
}

function syncPinToContainedImage(wrap) {
  if (!wrap) return;
  const stage = wrap.querySelector('[data-loupe-stage]');
  const img = wrap.querySelector('[data-loupe-img]');
  const pin = wrap.querySelector('[data-loupe-pin]');
  if (!stage || !img || !pin) return;
  const cx = Number(wrap.getAttribute('data-clue-x')) || 50;
  const cy = Number(wrap.getAttribute('data-clue-y')) || 50;
  const apply = () => {
    const { sw, sh, rw, rh, ox, oy } = computeContainedBox(stage, img);
    pin.style.left = `${(((ox + (cx / 100) * rw) / sw) * 100).toFixed(2)}%`;
    pin.style.top = `${(((oy + (cy / 100) * rh) / sh) * 100).toFixed(2)}%`;
  };
  if (img.complete && img.naturalWidth > 0) apply();
  else img.addEventListener('load', apply, { once: true });
}

function bindQuacksLoupeControls(rootEl, onClueUnlocked) {
  if (!rootEl || rootEl.__qacLoupeBound) return;
  rootEl.__qacLoupeBound = true;

  const positionLensAtImagePct = (wrap, imgPctX, imgPctY) => {
    const stage = wrap.querySelector('[data-loupe-stage]');
    const lens = wrap.querySelector('[data-loupe-lens]');
    const img = wrap.querySelector('[data-loupe-img]');
    if (!stage || !lens || !img) return;
    const { sw, sh, rw, rh, ox, oy } = computeContainedBox(stage, img);
    if (sw <= 2 || sh <= 2) return;
    const clampedX = Math.max(3, Math.min(97, imgPctX));
    const clampedY = Math.max(3, Math.min(97, imgPctY));
    const stageX = ox + (clampedX / 100) * rw;
    const stageY = oy + (clampedY / 100) * rh;
    const zoom = 2.4;
    lens.style.left = `${stageX}px`;
    lens.style.top = `${stageY}px`;
    lens.style.backgroundRepeat = 'no-repeat';
    lens.style.backgroundColor = '#050811';
    lens.style.backgroundSize = `${rw * zoom}px ${rh * zoom}px`;
    lens.style.backgroundPosition = `${-(clampedX / 100) * rw * zoom + 53}px ${-(clampedY / 100) * rh * zoom + 53}px`;
    stage.classList.add('is-zooming');
  };

  rootEl.addEventListener('pointermove', (e) => {
    const stage = e.target.closest('[data-loupe-stage]');
    if (!stage) return;
    const wrap = stage.closest('[data-loupe-wrap]');
    const img = wrap?.querySelector('[data-loupe-img]');
    if (!wrap || !img) return;
    const rect = stage.getBoundingClientRect();
    const { rw, rh, ox, oy } = computeContainedBox(stage, img);
    const relX = ((e.clientX - rect.left - ox) / Math.max(1, rw)) * 100;
    const relY = ((e.clientY - rect.top - oy) / Math.max(1, rh)) * 100;
    positionLensAtImagePct(wrap, relX, relY);
  });

  rootEl.addEventListener(
    'pointerleave',
    (e) => {
      const stage = e.target.closest?.('[data-loupe-stage]');
      if (stage && !stage.dataset.pinnedZoom) stage.classList.remove('is-zooming');
    },
    true,
  );

  rootEl.addEventListener('click', (e) => {
    const spotBtn = e.target.closest('[data-loupe-spot]');
    const stageHit = !spotBtn ? e.target.closest('[data-loupe-stage]') : null;
    if (!spotBtn && !stageHit) return;
    const wrap = (spotBtn || stageHit).closest('[data-loupe-wrap]');
    if (!wrap) return;
    const loupeId = wrap.getAttribute('data-loupe-wrap');
    const cx = Number(wrap.getAttribute('data-clue-x')) || 50;
    const cy = Number(wrap.getAttribute('data-clue-y')) || 50;
    const stage = wrap.querySelector('[data-loupe-stage]');
    if (stage) {
      if (spotBtn && stage.dataset.pinnedZoom === '1') {
        delete stage.dataset.pinnedZoom;
        stage.classList.remove('is-zooming');
      } else {
        stage.dataset.pinnedZoom = '1';
        positionLensAtImagePct(wrap, cx, cy);
      }
    }
    if (typeof onClueUnlocked === 'function') onClueUnlocked(loupeId, wrap);
  });
}

function renderQuacksClueCalloutHTML(curCase, clueFound) {
  if (!clueFound) {
    return `
      <div class="qac-clue-prompt">
        <strong>Step 1 — Inspect the Source Clue:</strong> Hover or tap the glowing pin on the plate (or click <em>“${curCase.clueBtnLabel}”</em>) to log this clue.
      </div>
    `;
  }
  return `
    <div class="qac-clue-callout">
      <div style="font-size:0.7rem;font-weight:900;letter-spacing:0.06em;color:#6ee7b7;text-transform:uppercase;margin-bottom:3px;">
        ✓ 2.4× Archival Clue Logged
      </div>
      <div style="margin-bottom:3px;"><strong>Visible:</strong> ${curCase.clueVisual}</div>
      <div><strong>Historical Insight:</strong> ${curCase.clueInsight}</div>
    </div>
  `;
}

function renderEraSceneWithLoupe(shift, currentCase, loupeId, clueFound) {
  const baseDio = ERA_DIORAMAS[shift.id] || ERA_DIORAMAS.medieval;
  const dio = currentCase?.plateImg
    ? {
        img: currentCase.plateImg,
        alt: currentCase.plateAlt || shift.eraTitle,
        fxClass: currentCase.plateFxClass ?? '',
        caption: currentCase.plateCaption || baseDio.caption,
      }
    : { ...baseDio, alt: shift.eraTitle };
  const activeNode = currentCase?.highlightNode ?? 1;
  const cx = currentCase?.clueX ?? 50;
  const cy = currentCase?.clueY ?? 50;
  const btnLbl = currentCase?.clueBtnLabel || 'Zoom Source Clue (2.4×)';

  const ramcStrip =
    shift.id === 'ramc'
      ? `
      <div class="qac-ramc-bar" aria-label="1917 RAMC Chain of Evacuation">
        ${['1. Stretcher Bearers / RAP', '2. ADS (Triage)', '3. CCS (Surgery & Blood)', '4. Base Hospital']
          .map((lbl, i) => `<span class="qac-ramc-node ${i === activeNode ? 'is-active' : ''}">${lbl}</span>`)
          .join('')}
      </div>
    `
      : '';

  return `
    ${ramcStrip}
    <div class="hh-er-loupe-card" data-loupe-wrap="${loupeId}" data-clue-x="${cx}" data-clue-y="${cy}">
      <div class="diorama-viewport hh-er-loupe-stage" data-loupe-stage="${loupeId}">
        <img src="${dio.img}" alt="${dio.alt}" class="diorama-img" data-loupe-img="${loupeId}" style="object-fit:contain;" />
        <div class="diorama-vignette"></div>
        ${dio.fxClass ? `<div class="${dio.fxClass}"></div>` : ''}
        <button type="button"
                class="hh-er-loupe-target-pin ${clueFound ? 'is-found' : ''}"
                data-loupe-pin="${loupeId}"
                data-loupe-spot="${loupeId}"
                style="left:${cx}%;top:${cy}%;"
                aria-label="${btnLbl}"
                title="${btnLbl}">
          <i class="fa-solid ${clueFound ? 'fa-check' : 'fa-magnifying-glass'}"></i>
        </button>
        <div class="hh-er-loupe-lens" data-loupe-lens="${loupeId}" style="background-image:url('${dio.img}');"></div>
      </div>
      <div class="hh-er-loupe-toolbar">
        <button type="button" class="hh-er-loupe-btn ${clueFound ? 'is-active' : ''}" data-loupe-spot="${loupeId}">
          ${clueFound ? '✓ Clue Verified (Toggle Zoom)' : btnLbl}
        </button>
        <span style="font-size:0.68rem;color:#94a3b8;font-weight:700;">Hover or tap to magnify 2.4×</span>
      </div>
      <div class="hh-er-cinema-caption">${dio.caption}</div>
    </div>
    <div id="qac-clue-slot" aria-live="polite">
      ${renderQuacksClueCalloutHTML(currentCase, clueFound)}
    </div>
  `;
}

export function mountQuacksAndCures(stageEl, pools, ctx = {}) {
  ensureQuacksStyles();
  const embeddedInArcade = Boolean(ctx.embeddedInArcade);
  const unitId = ctx.unitId === 'aqa_health_people' ? 'aqa_health_people' : ctx.unitId || 'edexcel_medicine';
  const stageMode = ctx.stageMode === 'ks3' ? 'ks3' : 'gcse';
  const unitBridge =
    unitId === 'aqa_health_people'
      ? { unitId: 'aqa_health_people', unitLabel: 'AQA Health & the People', quizLabel: 'Play Unit Quiz' }
      : { unitId: 'edexcel_medicine', unitLabel: 'GCSE Medicine Through Time', quizLabel: 'Play Unit Quiz' };

  let mode = 'cover'; // 'cover' | 'prologue' | 'clinic' | 'epilogue' | 'report'
  let cinemaIdx = 0;
  let shiftIdx = 0;
  let caseIdx = 0;
  let score = 0;
  let firstTryHits = 0;
  let totalResolved = 0;
  let xpAwarded = false;
  let isFullscreen = false;
  let audioMuted = false;
  let timeUpNotice = false;
  let savedByShift = SHIFTS.map(() => 0);
  const completedShifts = new Set();
  const solvedCases = new Set();
  const missedCaseOnce = new Set();
  const inspectedLoupes = new Set();
  const selectedMethod = {};
  const selectedFactor = {};
  const guidedCases = new Set();
  let debriefResponse = '';
  let debriefChoice = '';
  let debriefSubmitted = false;
  let debriefSelfChecks = [false, false];
  let pb = getArcadePersonalBest(unitId, 'quacks', 'all');

  const cinemaVoice = createEscapeCinemaVoicePlayer();
  let shellEl = null;
  let destroyed = false;
  const periodMusic = new PeriodChamberMusic('med_medieval', () => !destroyed && Boolean(shellEl?.isConnected));

  const hintStagesCfg = {};
  SHIFTS.forEach((s) => {
    hintStagesCfg[s.id] = { label: s.shortTab };
  });
  const hintCtrl = createThreeTierHintController({
    stages: hintStagesCfg,
    waitGateSeconds: 45,
  });

  const cooldown = createDiagnosticCooldown({
    cooldownSeconds: 6,
    onTick: () => updateDynamicSlots(),
    onReady: () => updateDynamicSlots(),
  });

  const softTimer = createSoftPacingTimer({
    targetMinutes: 20,
    mode: 'countup',
    onTick: () => updateDynamicSlots(),
    onTargetReached: () => handleGracefulTimeUp(),
  });

  // Restore saved session state safely
  const saved = readStoredState();
  if (saved && typeof saved === 'object') {
    if (['cover', 'prologue', 'clinic', 'epilogue', 'report'].includes(saved.mode)) mode = saved.mode;
    if (Number.isInteger(saved.shiftIdx) && saved.shiftIdx >= 0 && saved.shiftIdx < SHIFTS.length) shiftIdx = saved.shiftIdx;
    if (Number.isInteger(saved.caseIdx) && saved.caseIdx >= 0 && saved.caseIdx < 3) caseIdx = saved.caseIdx;
    score = Number(saved.score) || 0;
    firstTryHits = Number(saved.firstTryHits) || 0;
    totalResolved = Number(saved.totalResolved) || 0;
    xpAwarded = Boolean(saved.xpAwarded);
    timeUpNotice = Boolean(saved.timeUpNotice);
    if (Array.isArray(saved.savedByShift) && saved.savedByShift.length === SHIFTS.length) {
      savedByShift = saved.savedByShift.map((n) => Math.max(0, Math.min(3, Number(n) || 0)));
    }
    (saved.completedShifts || []).forEach((id) => completedShifts.add(id));
    (saved.solvedCases || []).forEach((k) => solvedCases.add(k));
    (saved.missedCaseOnce || []).forEach((k) => missedCaseOnce.add(k));
    (saved.inspectedLoupes || []).forEach((k) => inspectedLoupes.add(k));
    (saved.guidedCases || []).forEach((k) => guidedCases.add(k));
    Object.assign(selectedMethod, saved.selectedMethod || {});
    Object.assign(selectedFactor, saved.selectedFactor || {});
    if (typeof saved.debriefResponse === 'string') debriefResponse = saved.debriefResponse;
    if (typeof saved.debriefChoice === 'string') debriefChoice = saved.debriefChoice;
    debriefSubmitted = Boolean(saved.debriefSubmitted);
    if (Array.isArray(saved.debriefSelfChecks) && saved.debriefSelfChecks.length === 2) {
      debriefSelfChecks = saved.debriefSelfChecks.map(Boolean);
    }
    if (saved.hintStages && typeof saved.hintStages === 'object') {
      Object.entries(saved.hintStages).forEach(([id, snap]) => hintCtrl.restoreStage(id, snap));
    }
  }

  function persistState() {
    const summary = hintCtrl.getTelemetrySummary();
    const hintStages = {};
    (summary.stages || []).forEach((s) => {
      hintStages[s.stageId] = {
        startedAt: s.startedAt,
        lastRevealAt: s.lastRevealAt,
        wrongAttempts: s.wrongAttempts,
        revealedTier: s.revealedTier,
        completed: s.completed,
        completionMode: s.completionMode,
        misconceptions: s.misconceptions,
      };
    });
    writeStoredState({
      mode,
      shiftIdx,
      caseIdx,
      score,
      firstTryHits,
      totalResolved,
      xpAwarded,
      timeUpNotice,
      savedByShift,
      completedShifts: [...completedShifts],
      solvedCases: [...solvedCases],
      missedCaseOnce: [...missedCaseOnce],
      inspectedLoupes: [...inspectedLoupes],
      guidedCases: [...guidedCases],
      selectedMethod,
      selectedFactor,
      debriefResponse,
      debriefChoice,
      debriefSubmitted,
      debriefSelfChecks,
      hintStages,
    });
  }

  function quacksMusicMode() {
    if (mode === 'epilogue' || mode === 'report') return 'med_nhs';
    if (mode === 'clinic') {
      const id = SHIFTS[shiftIdx]?.id;
      if (id === 'renaissance') return 'med_renaissance';
      if (id === 'industrial') return 'med_industrial';
      if (id === 'ramc') return 'med_ww1';
      if (id === 'modern') return 'med_nhs';
    }
    return 'med_medieval';
  }

  function wakeQuacksAudio() {
    if (audioMuted) return null;
    periodMusic.wake(quacksMusicMode());
    const aCtx = arcadeAudio.ensureContext();
    if (aCtx) window.__hhRegisterAudioCtx?.(aCtx);
    return aCtx;
  }

  function playQuacksClip(clipId) {
    if (audioMuted) return;
    periodMusic.setDucked(true);
    cinemaVoice.play(clipId, () => periodMusic.setDucked(false));
  }

  function playSfx(fn) {
    if (!audioMuted) fn?.();
  }

  function handleGracefulTimeUp() {
    if (destroyed || mode === 'report' || mode === 'cover') return;
    cinemaVoice.stop();
    periodMusic.setDucked(false);
    timeUpNotice = true;
    mode = 'report';
    persistState();
    render();
  }

  function toggleFullscreen(forceVal) {
    if (embeddedInArcade) return;
    isFullscreen = typeof forceVal === 'boolean' ? forceVal : !isFullscreen;
    if (typeof document !== 'undefined') {
      if (isFullscreen && document.documentElement.requestFullscreen && !document.fullscreenElement) {
        document.documentElement.requestFullscreen().catch(() => {});
      } else if (!isFullscreen && document.fullscreenElement && document.exitFullscreen) {
        document.exitFullscreen().catch(() => {});
      }
    }
    render();
  }

  const onFsChange = () => {
    if (!embeddedInArcade && typeof document !== 'undefined' && !document.fullscreenElement && isFullscreen) {
      isFullscreen = false;
      render();
    }
  };
  if (typeof document !== 'undefined') {
    document.addEventListener('fullscreenchange', onFsChange);
  }

  function startCinema(targetMode) {
    cinemaVoice.stop();
    cooldown.reset();
    wakeQuacksAudio();
    mode = targetMode;
    cinemaIdx = 0;
    persistState();
    render();
    playQuacksClip(`${targetMode === 'epilogue' ? 'quacks_end' : 'quacks_pro'}_1`);
  }

  function resetAll() {
    clearStoredState();
    cinemaVoice.stop();
    cooldown.reset();
    hintCtrl.reset();
    softTimer.reset();
    periodMusic.setDucked(false);
    shiftIdx = 0;
    caseIdx = 0;
    score = 0;
    firstTryHits = 0;
    totalResolved = 0;
    xpAwarded = false;
    timeUpNotice = false;
    savedByShift = SHIFTS.map(() => 0);
    completedShifts.clear();
    solvedCases.clear();
    missedCaseOnce.clear();
    inspectedLoupes.clear();
    guidedCases.clear();
    Object.keys(selectedMethod).forEach((k) => delete selectedMethod[k]);
    Object.keys(selectedFactor).forEach((k) => delete selectedFactor[k]);
    debriefResponse = '';
    debriefChoice = '';
    debriefSubmitted = false;
    debriefSelfChecks = [false, false];
    mode = 'cover';
    render();
    clearStoredState();
  }

  function markCaseSolved(sIdx, cIdx, { viaGuided = false } = {}) {
    const shift = SHIFTS[sIdx];
    const curCase = shift.cases[cIdx];
    const k = caseKey(sIdx, cIdx);
    const loupeId = `qac-loupe-${shift.id}-${cIdx}`;
    inspectedLoupes.add(loupeId);
    if (!solvedCases.has(k)) {
      solvedCases.add(k);
      totalResolved += 1;
      const rightOptIdx = curCase.options.findIndex((o) => o.isOrthodox);
      const rightFactorIdx = curCase.factorOptions.findIndex((f) => f.isCorrect);
      selectedMethod[k] = rightOptIdx;
      selectedFactor[k] = rightFactorIdx;
      if (curCase.options[rightOptIdx]?.survived) {
        savedByShift[sIdx] = Math.min(shift.cases.length, savedByShift[sIdx] + 1);
        score += 50;
      }
      if (!viaGuided && !missedCaseOnce.has(k)) {
        firstTryHits += 1;
        score += 200;
      } else if (!viaGuided) {
        score += 120;
      } else {
        guidedCases.add(k);
        score += 80;
      }
      const allShiftDone = shift.cases.every((_, idx) => solvedCases.has(caseKey(sIdx, idx)));
      if (allShiftDone) {
        completedShifts.add(shift.id);
        hintCtrl.markSolved(shift.id);
      }
    }
  }

  function submitCurrentCase() {
    if (cooldown.isCoolingDown()) return;
    const shift = SHIFTS[shiftIdx];
    const curCase = shift.cases[caseIdx];
    const k = caseKey(shiftIdx, caseIdx);
    if (solvedCases.has(k)) return;
    const loupeId = `qac-loupe-${shift.id}-${caseIdx}`;
    const clueFound = inspectedLoupes.has(loupeId);
    const mIdx = selectedMethod[k];
    const fIdx = selectedFactor[k];
    if (!clueFound || typeof mIdx !== 'number' || typeof fIdx !== 'number') return;

    wakeQuacksAudio();
    const chosenOpt = curCase.options[mIdx];
    const chosenFactor = curCase.factorOptions[fIdx];
    const qId = generateQuestionId(unitId, shift.eraBadge, curCase.prompt);

    if (chosenOpt?.isOrthodox && chosenFactor?.isCorrect) {
      cooldown.reset();
      markCaseSolved(shiftIdx, caseIdx, { viaGuided: false });
      playSfx(() => (shift.isSensitive ? null : arcadeAudio.correct()));
      recordQuestionResult(
        qId,
        true,
        {
          id: qId,
          q: `${shift.eraBadge}: ${curCase.prompt}`,
          a: chosenOpt.label,
          source: shift.eraTitle,
          explanation: chosenOpt.examNote,
        },
        unitId,
      );
      persistState();
      render();
      return;
    }

    // Wrong compound attempt: calm targeted feedback + 6s diagnostic cooldown (zero penalties!)
    missedCaseOnce.add(k);
    const rightOpt = curCase.options.find((o) => o.isOrthodox);
    let feedback = '';
    let misconception = '';
    if (!chosenOpt?.isOrthodox && !chosenFactor?.isCorrect) {
      feedback = `${chosenOpt?.feedback || 'Re-check your historical method.'} Also: ${curCase.wrongFactorFeedback}`;
      misconception = `${shift.shortTab}: review both the period method and its historical factor.`;
    } else if (!chosenOpt?.isOrthodox) {
      feedback = `Good link on the factor! Now re-check Step 2 (Method): ${chosenOpt?.feedback || 'Try matching the clue.'}`;
      misconception = `${shift.shortTab}: check which method genuinely belonged to this era.`;
    } else {
      feedback = `Solid period method! Now re-check Step 3 (Factor): ${curCase.wrongFactorFeedback}`;
      misconception = `${shift.shortTab}: link the correct method to its historical cause or factor.`;
    }

    hintCtrl.recordWrongAttempt(shift.id, misconception);
    playSfx(() => (shift.isSensitive ? null : arcadeAudio.wrong()));
    recordQuestionResult(
      qId,
      false,
      {
        id: qId,
        q: `${shift.eraBadge}: ${curCase.prompt}`,
        a: rightOpt ? rightOpt.label : '',
        source: shift.eraTitle,
        explanation: chosenOpt?.examNote || curCase.wrongFactorFeedback,
      },
      unitId,
    );
    cooldown.trigger(feedback);
    persistState();
    render();
  }

  function advanceNext() {
    cinemaVoice.stop();
    cooldown.reset();
    periodMusic.setDucked(false);
    wakeQuacksAudio();
    const shift = SHIFTS[shiftIdx];
    if (caseIdx + 1 < shift.cases.length) {
      caseIdx += 1;
      persistState();
      render();
    } else if (shiftIdx + 1 < SHIFTS.length) {
      shiftIdx += 1;
      caseIdx = 0;
      const nextShift = SHIFTS[shiftIdx];
      hintCtrl.enterStage(nextShift.id, nextShift.shortTab);
      if (!nextShift.isSensitive) playSfx(() => arcadeAudio.levelUp());
      persistState();
      render();
    } else {
      startCinema('epilogue');
    }
  }

  function getHintPanelHTML() {
    const shift = SHIFTS[shiftIdx];
    const curCase = shift.cases[caseIdx];
    const k = caseKey(shiftIdx, caseIdx);
    const stageState = {
      ...hintCtrl.getStageState(shift.id),
      completed: solvedCases.has(k),
    };
    return renderThreeTierHintPanelHTML({
      stageId: shift.id,
      npcName: 'Royal College Archivist',
      npcRole: 'Zero-Penalty Case Guide',
      stageState,
      tiers: curCase.hints,
      guidedActionLabel: 'Confirm Guided Link & Unlock Case',
      guidedBypassAttr: 'data-hh-guided-unlock',
    });
  }

  function updateDynamicSlots() {
    if (destroyed || !shellEl) return;
    const timerSlot = shellEl.querySelector('#qac-timer-slot');
    if (timerSlot) {
      timerSlot.innerHTML = renderSoftPacingClockHTML(softTimer.getSnapshot(), { allowExtraTimeToggle: true });
    }
    if (mode !== 'clinic') return;
    const cdSlot = shellEl.querySelector('#qac-cooldown-slot');
    if (cdSlot) {
      cdSlot.innerHTML = renderDiagnosticCooldownHTML({
        remainingSec: cooldown.getRemainingSeconds(),
        feedbackMessage: cooldown.getFeedback(),
        heading: 'Pause & Check the Historical Clue',
      });
    }
    const submitBtn = shellEl.querySelector('#qac-submit-btn');
    if (submitBtn) {
      const k = caseKey(shiftIdx, caseIdx);
      const shift = SHIFTS[shiftIdx];
      const clueFound = inspectedLoupes.has(`qac-loupe-${shift.id}-${caseIdx}`);
      const ready = clueFound && typeof selectedMethod[k] === 'number' && typeof selectedFactor[k] === 'number';
      const cooling = cooldown.isCoolingDown();
      submitBtn.disabled = !ready || cooling;
      if (cooling) {
        submitBtn.textContent = `Reviewing clue… retry in ${cooldown.getRemainingSeconds()}s`;
      } else if (ready) {
        submitBtn.textContent = 'Submit Clinical Review';
      } else {
        const missing = [];
        if (!clueFound) missing.push('Step 1: Zoom Clue');
        if (typeof selectedMethod[k] !== 'number') missing.push('Step 2: Pick Method');
        if (typeof selectedFactor[k] !== 'number') missing.push('Step 3: Pick Factor');
        submitBtn.textContent = `Complete ${missing.join(' • ')}`;
      }
    }
    const hintSlot = shellEl.querySelector('#qac-hint-slot');
    if (hintSlot) {
      hintSlot.innerHTML = getHintPanelHTML();
    }
  }

  function renderTrailStripHTML() {
    return `
      <div class="qac-trail-strip" aria-label="800-Year Medical Era Trail">
        ${SHIFTS.map((s, sIdx) => {
          const done = completedShifts.has(s.id);
          return `
            <div class="qac-trail-node ${done ? 'is-solved' : ''}">
              <strong style="color:${done ? '#6ee7b7' : '#fbbf24'};">${done ? '✓' : '•'} ${s.shortTab}</strong>
              <span>Saved: ${savedByShift[sIdx]}/${s.cases.length}</span>
            </div>
          `;
        }).join('')}
      </div>
    `;
  }

  function renderTopChromeHTML() {
    const totalSavedSoFar = savedByShift.reduce((a, b) => a + b, 0);
    const snap = softTimer.getSnapshot();
    const extraBadge = `
      <span class="qac-music-pill" title="Period soundtrack shifts across all 5 eras">♪ ${periodMusic.getTrackLabel()}</span>
      <span class="qac-saved-pill">Saved: ${totalSavedSoFar}/15</span>
    `;
    const timerHTML = `<span id="qac-timer-slot">${renderSoftPacingClockHTML(snap, { allowExtraTimeToggle: true })}</span>`;
    const a11yControlsHTML = renderEscapeA11yToolbarHTML({
      bdaMode: readA11yFlag('hh_er_bda_mode'),
      lineFocus: readA11yFlag('hh_er_line_focus'),
      timerHidden: snap.hidden,
      showTimerToggle: true,
    });
    return `
      ${renderEscapeBrandBarHTML({
        eraTag: 'MEDICINE (c.1250–PRESENT)',
        seriesLabel: 'GCSE Crisis Simulation',
        locksCracked: completedShifts.size,
        totalLocks: SHIFTS.length,
        extraBadge,
        timerHTML,
        a11yControlsHTML,
      })}
      <div class="qac-topbar">
        <div class="qac-nav-pills" role="tablist" aria-label="Simulation Shifts">
          <button type="button" class="qac-step-pill ${mode === 'cover' ? 'is-active' : ''}" data-qac-mode="cover">Cover</button>
          <button type="button" class="qac-step-pill ${mode === 'prologue' ? 'is-active' : ''}" data-qac-cinema="prologue">Opening</button>
          ${SHIFTS.map(
            (s, sIdx) => `
              <button type="button" class="qac-step-pill ${mode === 'clinic' && shiftIdx === sIdx ? 'is-active' : ''} ${completedShifts.has(s.id) ? 'is-done' : ''}" data-qac-shift="${sIdx}">
                ${completedShifts.has(s.id) ? '✓ ' : ''}${s.shortTab}
              </button>
            `,
          ).join('')}
          <button type="button" class="qac-step-pill ${mode === 'epilogue' ? 'is-active' : ''}" data-qac-cinema="epilogue">Finale</button>
          <button type="button" class="qac-step-pill ${mode === 'report' ? 'is-active' : ''}" data-qac-mode="report">Debrief</button>
        </div>
        <div class="qac-util-group">
          <button type="button" class="qac-util-btn" id="qac-audio-btn" aria-label="${audioMuted ? 'Turn audio on' : 'Turn audio off'}">
            ${audioMuted ? 'Muted' : 'Audio'}
          </button>
          <button type="button" class="qac-util-btn" id="qac-reset-btn" title="Reset progress and replay">Reset</button>
          ${
            !embeddedInArcade
              ? `<button type="button" class="qac-util-btn" id="qac-fs-btn">${isFullscreen ? 'Exit Full' : 'Full Screen'}</button>`
              : ''
          }
        </div>
      </div>
    `;
  }

  function renderCoverBodyHTML() {
    return `
      <div class="qac-cover-stage">
        <div class="qac-cover-plate">
          <img src="/images/med_banner_kt3_1_pasteur_lab.jpg" alt="Engraving of Louis Pasteur working with a microscope in his laboratory" />
          <div class="hh-er-cinema-caption">
            Louis Pasteur in His Laboratory (c.1885) • A key breakthrough that transformed ideas on causes of disease
          </div>
        </div>
        <div>
          <div style="font-size:0.72rem;font-weight:900;letter-spacing:0.1em;color:#34d399;text-transform:uppercase;margin-bottom:4px;">
            GCSE CRISIS SIMULATION • c.1250–PRESENT
          </div>
          <h2 class="qac-cover-title">Quacks &amp; Cures: 800 Years on Call</h2>
          <p class="qac-cover-desc">
            Review medical cases across five eras—from 1348 plague records and 1665 London to Lister’s carbolic spray,
            the 1917 Western Front, and the 1948 NHS. Magnify each historical plate, pick the period method, and link it to its historical factor.
          </p>
          <button type="button" class="qac-cover-cta-primary" data-qac-cinema="prologue">
            Watch Voiced Opening (2 Scenes) →
          </button>
          <button type="button" class="hh-er-cover-secondary-cta" style="min-height:44px;" data-qac-mode="clinic">
            Start Shift 1: Medieval 1348 →
          </button>
        </div>
      </div>
      ${renderTrailStripHTML()}
    `;
  }

  function renderCinemaBodyHTML(isEnding) {
    const slides = isEnding ? QUACKS_EPILOGUE : QUACKS_PROLOGUE;
    const s = slides[cinemaIdx] || slides[0];
    const isLast = cinemaIdx >= slides.length - 1;

    const actionsHTML = isEnding
      ? `
        ${
          !isLast
            ? `<button type="button" class="qac-cover-cta-primary" style="width:auto;margin:0;" id="qac-cinema-next-btn">Next Finale Scene (${cinemaIdx + 2}/${slides.length}) →</button>`
            : `<button type="button" class="qac-cover-cta-primary" style="width:auto;margin:0;" id="qac-open-report-btn">Open Historian’s Debrief →</button>`
        }
        <button type="button" class="qac-util-btn" style="min-height:44px;" id="qac-cinema-replay-btn">Replay Voiceover</button>
      `
      : `
        ${
          !isLast
            ? `<button type="button" class="qac-cover-cta-primary" style="width:auto;margin:0;" id="qac-cinema-next-btn">Next Scene (${cinemaIdx + 2}/${slides.length}) →</button>`
            : `<button type="button" class="qac-cover-cta-primary" style="width:auto;margin:0;" data-qac-mode="clinic">Start Shift 1: 1348 →</button>`
        }
        <button type="button" class="qac-util-btn" style="min-height:44px;" id="qac-cinema-replay-btn">Replay Voiceover</button>
        <button type="button" class="qac-util-btn" style="min-height:44px;" data-qac-mode="clinic">Skip Opening →</button>
      `;

    return renderAtmosphericCinemaHTML({
      topLeftLabel: isEnding ? 'HISTORYSTEP • FINALE CINEMA' : 'HISTORYSTEP • OPENING CINEMA (1348–1948)',
      topRightLabel: `SCENE ${cinemaIdx + 1} OF ${slides.length} • STUDIO VOICEOVER`,
      slideIndex: cinemaIdx,
      totalSlides: slides.length,
      vignetteTone: s.vignette,
      imgSrc: s.img,
      imgAlt: s.alt,
      caption: s.caption,
      credit: s.credit,
      heading: s.heading,
      narrationHTML: `<p style="margin:0;">${s.narration}</p>`,
      actionsHTML,
      dotAttr: 'data-qac-cdot',
      extraFooterHTML: renderTrailStripHTML(),
    });
  }

  function renderClinicBodyHTML() {
    const shift = SHIFTS[shiftIdx];
    const curCase = shift.cases[caseIdx];
    const k = caseKey(shiftIdx, caseIdx);
    const totalSavedSoFar = savedByShift.reduce((a, b) => a + b, 0);
    const shiftSaved = savedByShift[shiftIdx];
    const loupeId = `qac-loupe-${shift.id}-${caseIdx}`;
    const clueFound = inspectedLoupes.has(loupeId);
    const isSolved = solvedCases.has(k);
    const pickedMethod = selectedMethod[k];
    const pickedFactor = selectedFactor[k];
    const readyToSubmit = clueFound && typeof pickedMethod === 'number' && typeof pickedFactor === 'number';
    const cooling = cooldown.isCoolingDown();

    const caseItems = SHIFTS.map((s, sIdx) => ({
      collected: completedShifts.has(s.id),
      title: s.caseRecordTitle,
      summary: s.caseRecordSummary,
      lockedLabel: `Era Record #${sIdx + 1} (${s.shortTab.replace(/^\d+\.\s*/, '')})`,
      lockedHint: 'Complete all 3 cases in this shift to file its historical record.',
    }));

    return `
      <div class="qac-wrap">
        ${renderTaskDirectiveBannerHTML({
          kicker: `${shift.eraBadge} • CASE ${caseIdx + 1} OF ${shift.cases.length}`,
          whatToDo: shift.taskWhat,
          whyItMatters: typeof shift.taskWhy === 'function' ? shift.taskWhy() : shift.taskWhy,
          solved: isSolved,
        })}

        <div class="qac-status-strip" role="status" aria-label="Investigation Progress">
          <div class="qac-status-metrics">
            <span>Cases Filed: <strong style="color:#38bdf8;">${totalResolved}/15</strong></span>
            <span>First-Try Matches: <strong style="color:#fbbf24;">${firstTryHits}/15</strong></span>
            <span>Shift Saved: <strong style="color:${shiftSaved > 0 ? '#34d399' : '#cbd5e1'};">${shiftSaved}/${shift.cases.length}</strong></span>
            <span>Total Saved: <strong style="color:#34d399;">${totalSavedSoFar}/15</strong></span>
          </div>
          <span style="font-size:0.72rem;color:#94a3b8;">Best: <strong style="color:#f8fafc;">${Math.max(pb, score)}</strong></span>
        </div>

        <div class="qac-main-split">
          <div class="qac-stage-card" style="background:${shift.bgGrad};border:2px solid ${shift.accent};">
            <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:6px;margin-bottom:8px;">
              <span style="background:rgba(0,0,0,0.48);border:1px solid ${shift.accent};color:#fde047;padding:3px 9px;border-radius:999px;font-size:0.7rem;font-weight:900;">
                ${curCase.plateBannerTitle || shift.eraTitle}
              </span>
              <span class="qac-role-chip" style="font-size:0.7rem;color:#e2e8f0;font-weight:700;">Role: ${shift.inspectorTitle}</span>
            </div>
            ${renderEraSceneWithLoupe(shift, curCase, loupeId, clueFound)}
          </div>

          <div class="qac-case-card">
            ${
              shift.isSensitive
                ? `<div class="qac-sensitive-note"><strong>Archivist Role:</strong> You are reviewing 1917 RAMC medical records calmly as a historian. This section focuses on clinical progress and patient care.</div>`
                : ''
            }
            <div style="margin-bottom:8px;">
              <div style="font-size:0.7rem;font-weight:800;text-transform:uppercase;color:${shift.accent};">CASE ${caseIdx + 1} OF ${shift.cases.length}</div>
              <h3 style="margin:2px 0 0 0;font-size:1.1rem;color:#ffffff;">${curCase.patient}</h3>
            </div>

            <div class="qac-symptom-box">
              <strong>Case Note:</strong> ${typeof curCase.ailment === 'function' ? curCase.ailment() : curCase.ailment}
            </div>

            <div class="qac-step-label">
              <span>Step 2 — ${curCase.prompt}</span>
              <span class="qac-step-chip ${clueFound ? 'is-ready' : ''}" id="qac-clue-chip">${clueFound ? 'Step 1 ✓' : 'Zoom Clue First'}</span>
            </div>

            <div class="qac-remedy-grid">
              ${curCase.options
                .map((opt, oIdx) => {
                  let cls = '';
                  if (isSolved) {
                    if (opt.isOrthodox) cls = 'is-right';
                  } else if (pickedMethod === oIdx) {
                    cls = 'is-selected';
                  }
                  return `
                    <button type="button" class="qac-opt-btn ${cls}" data-qac-method="${oIdx}" ${isSolved ? 'disabled' : ''}>
                      <span class="qac-opt-key">${String.fromCharCode(65 + oIdx)}</span>
                      <span>${opt.label}</span>
                    </button>
                  `;
                })
                .join('')}
            </div>

            <div class="qac-step-label" style="margin-top:12px;">
              <span>Step 3 — ${curCase.factorPrompt}</span>
              <span class="qac-step-chip ${typeof pickedFactor === 'number' ? 'is-ready' : ''}" id="qac-factor-chip">${typeof pickedFactor === 'number' ? 'Selected ✓' : 'Pick 1'}</span>
            </div>

            <div class="qac-factor-grid">
              ${curCase.factorOptions
                .map((fac, fIdx) => {
                  let cls = '';
                  if (isSolved) {
                    if (fac.isCorrect) cls = 'is-right';
                  } else if (pickedFactor === fIdx) {
                    cls = 'is-selected';
                  }
                  return `
                    <button type="button" class="qac-factor-btn ${cls}" data-qac-factor="${fIdx}" ${isSolved ? 'disabled' : ''}>
                      <span class="qac-opt-key">${fIdx + 1}</span>
                      <span>${fac.label}</span>
                    </button>
                  `;
                })
                .join('')}
            </div>

            <div id="qac-cooldown-slot" aria-live="polite">
              ${
                !isSolved
                  ? renderDiagnosticCooldownHTML({
                      remainingSec: cooldown.getRemainingSeconds(),
                      feedbackMessage: cooldown.getFeedback(),
                      heading: 'Pause & Check the Historical Clue',
                    })
                  : ''
              }
            </div>

            ${
              !isSolved
                ? `
              <div class="qac-submit-row">
                <button type="button" class="qac-submit-btn" id="qac-submit-btn" ${!readyToSubmit || cooling ? 'disabled' : ''}>
                  ${
                    cooling
                      ? `Reviewing clue… retry in ${cooldown.getRemainingSeconds()}s`
                      : readyToSubmit
                        ? 'Submit Clinical Review'
                        : `Complete ${[
                            !clueFound ? 'Step 1: Zoom Clue' : '',
                            typeof pickedMethod !== 'number' ? 'Step 2: Pick Method' : '',
                            typeof pickedFactor !== 'number' ? 'Step 3: Pick Factor' : '',
                          ]
                            .filter(Boolean)
                            .join(' • ')}`
                  }
                </button>
              </div>
            `
                : `
              <div class="qac-outcome-card ${shift.isSensitive ? 'is-sober' : ''}">
                <div class="qac-outcome-head">
                  <strong>${guidedCases.has(k) ? 'Guided Link Confirmed' : 'Historical Review Verified'}</strong>
                  <span class="qac-outcome-pill">${curCase.options.find((o) => o.isOrthodox)?.survived ? 'Outcome: Survived' : 'Outcome: Historical Continuity (Did Not Survive)'}</span>
                </div>
                <p class="qac-outcome-note">${curCase.options.find((o) => o.isOrthodox)?.feedback || ''}</p>
                <p class="qac-outcome-note"><strong>Key Link:</strong> ${curCase.examNoteHTML()}</p>
                <button type="button" class="arcade-btn-primary" id="qac-next-btn" style="width:100%;">
                  ${
                    caseIdx + 1 < shift.cases.length
                      ? `Next Case (${caseIdx + 2}/${shift.cases.length}) →`
                      : shiftIdx + 1 < SHIFTS.length
                        ? `Move to ${SHIFTS[shiftIdx + 1].shortTab} →`
                        : 'Watch Finale Cinema (2 Scenes) →'
                  }
                </button>
              </div>
            `
            }

            <div id="qac-hint-slot">${getHintPanelHTML()}</div>
          </div>
        </div>
      </div>
      ${renderHistoricalCaseFileHTML({
        heading: 'HISTORICAL CASE FILE — 800 YEARS OF CHANGE & CONTINUITY',
        items: caseItems,
      })}
    `;
  }

  function renderPatientsSavedChartHTML() {
    return `
      <div class="qac-chart-card" aria-label="Patients Saved by Era Chart">
        <div class="qac-chart-title">Patients Saved by Era — Change &amp; Continuity (c.1250–Present)</div>
        ${SHIFTS.map((s, sIdx) => {
          const cnt = savedByShift[sIdx];
          const pct = Math.round((cnt / s.cases.length) * 100);
          return `
            <div class="qac-chart-row">
              <div class="qac-chart-meta">
                <span><strong>${s.shortTab}</strong></span>
                <span style="color:${cnt === 0 ? '#fca5a5' : '#6ee7b7'};font-weight:800;">
                  ${cnt}/${s.cases.length} Saved (${sIdx === 0 && cnt === 0 ? '0% — 1348 Reality' : `${pct}%`})
                </span>
              </div>
              <div class="qac-chart-track">
                <div class="qac-chart-fill" style="width:${Math.max(4, pct)}%;background:${s.accent};"></div>
              </div>
            </div>
          `;
        }).join('')}
      </div>
    `;
  }

  function renderCareerReportBodyHTML() {
    wakeQuacksAudio();
    if (!xpAwarded && totalResolved >= 3) {
      xpAwarded = true;
      window.hhAwardXp?.({ amount: 30, source: 'quacks_and_cures', unitId });
      persistState();
    }
    const { best } = saveArcadePersonalBest(unitId, 'quacks', 'all', score);
    pb = best;

    const evidenceLocker = SHIFTS.map((s) => ({
      stageLabel: s.shortTab,
      aoTag: s.aoTag,
      substantive: s.substantive,
      disciplinary: s.disciplinary,
    }));

    const coldTransfer =
      stageMode === 'ks3'
        ? {
            type: 'rank_justify',
            prompt: 'Which shift marks the biggest turning point in keeping patients alive, and why?',
            options: [
              { value: 'Renaissance (1543–1685)', label: 'Renaissance (1543–1685) — Printing & Vesalius' },
              { value: 'Industrial (1796–1875)', label: 'Industrial (1796–1875) — Germ Theory, Snow & Lister' },
              { value: 'Modern NHS (1948+)', label: 'Modern NHS (1948+) — Free Care & Penicillin' },
            ],
            sentenceStarters: ['I picked this era because...', 'Earlier medicine struggled because...'],
            modelAnswer:
              'Industrial Britain (1796–1875) was the key turning point because Pasteur’s 1861 Germ Theory proved what actually caused disease. That let Snow, Lister, and Parliament prevent infection instead of guessing.',
            selfCheckPrompts: [
              'Did you name one specific turning point (e.g. Germ Theory, clean water, or penicillin)?',
              'Did you explain how it changed patient survival compared with earlier centuries?',
            ],
          }
        : {
            type: 'text',
            prompt:
              'Explain how understanding of disease changed and stayed the same from c.1250 to the present. Write two clear sentences using specific dates or names.',
            sentenceStarters: [
              'From 1348 to 1685, treatment showed continuity because...',
              'After 1861, survival changed rapidly because...',
            ],
            modelAnswer:
              'From 1348 to 1685, bedside treatments stayed largely unchanged because nobody knew germs caused illness—even Charles II was bled in 1685. After Pasteur’s 1861 Germ Theory, Lister’s antiseptics, 1940s penicillin, and the 1948 NHS transformed survival.',
            selfCheckPrompts: [
              'Did you include both continuity (e.g. 1348–1685) and change (e.g. 1861–1948)?',
              'Did you back up your point with at least two dated examples or named individuals?',
            ],
          };

    return `
      <div class="qac-wrap" style="max-width:920px;margin:0 auto;">
        ${
          timeUpNotice
            ? `<div class="qac-timeup-banner"><strong>Target Window Reached:</strong> Your dossier has been saved here for reflection—there is zero penalty and no reset. Complete the review below or click Reset to play again.</div>`
            : ''
        }
        ${renderPatientsSavedChartHTML()}
        ${renderAutomatedSelfDebriefHTML({
          title: 'Filing the Medical Historian’s Report',
          stageMode,
          telemetry: hintCtrl.getTelemetrySummary(),
          evidenceLocker,
          beyondTheRoom:
            'Medical history is not a neat straight line from ignorance to success. Pasteur’s 1861 Germ Theory did not end deadly infections overnight, and antibiotic resistance now revives dangers doctors once thought beaten.',
          coldTransfer,
          revisionCard: {
            facts: [
              '1348: God, astrology, Four Humours, miasma, bleeding, and pomanders shaped care (0/3 survived).',
              '1543–1685: Vesalius (1543), Harvey (1628), and the Royal Society (1660) reshaped ideas, yet Charles II was still bled (1685).',
              '1796–1875: Jenner (1796, 1853 Act), Snow (1854), Pasteur (1861), Lister (1865–67), and the 1875 Act transformed survival.',
              '1914–1918: RAMC Chain of Evacuation, Thomas splint, debridement, and Cambrai blood bank (1917) saved casualties.',
              '1928–Present: Fleming, Florey & Chain (1938–41), Bevan’s NHS (5 July 1948), smoking laws, and antibiotic stewardship.',
            ],
            disciplinaryRule: 'Separate knowing the body (anatomy) from curing disease (germ theory and treatment).',
          },
          verificationPhrase: VERIFICATION_PHRASE,
          verificationSlotLabel: 'MEDICINE THROUGH TIME (c.1250–PRESENT)',
          unitBridge,
          savedResponse: debriefResponse,
          selectedChoice: debriefChoice,
          submitted: debriefSubmitted,
          selfChecks: debriefSelfChecks,
        })}
        <div class="qac-report-actions">
          <button type="button" class="qac-util-btn" data-qac-cinema="epilogue" style="padding:10px 16px;">
            Replay Finale Cinema
          </button>
          <button type="button" class="arcade-btn-primary" id="qac-replay-btn">
            <i class="fa-solid fa-rotate-right"></i> Reset &amp; Replay
          </button>
        </div>
      </div>
    `;
  }

  stageEl.innerHTML = `<div class="qac-shell" id="qac-root-shell"></div>`;
  shellEl = stageEl.querySelector('#qac-root-shell');
  cinemaVoice.bindHost(shellEl);

  // Bind shared v4 accessibility, timer extra-time, hints, and automated debrief delegation ONCE on shellEl
  bindEscapeA11yDelegation(shellEl, {
    onToggleTimer: (hidden) => {
      softTimer.setHidden(hidden);
      updateDynamicSlots();
    },
  });

  bindAutomatedSelfDebrief(shellEl, {
    onSubmitColdTransfer: ({ responseText, selectedChoice }) => {
      debriefResponse = responseText;
      debriefChoice = selectedChoice;
      debriefSubmitted = true;
      persistState();
      render();
    },
    onToggleSelfCheck: (idx, checked) => {
      debriefSelfChecks[idx] = Boolean(checked);
      persistState();
    },
    buildRevisionCardText: () => {
      const lines = [
        'HistoryStep — Quacks & Cures: 800 Years on Call (c.1250–Present)',
        `Patients Saved: ${savedByShift.map((n, i) => `${SHIFTS[i].shortTab}: ${n}/3`).join(' | ')}`,
        '1348: God, astrology, Four Humours, miasma, bleeding, pomanders.',
        '1543–1685: Vesalius (1543), Harvey (1628), Royal Society (1660), Charles II bleeding (1685), Sydenham quinine (1676).',
        '1796–1875: Jenner (1796, 1853 Act), Snow (1854), Pasteur (1861), Lister (1865–67), 1875 Public Health Act.',
        '1914–1918: RAMC Chain, Thomas splint, debridement, Cambrai blood bank (1917).',
        '1928–Present: Fleming, Florey & Chain (1938–41), NHS (5 July 1948), smoking bans, antibiotic stewardship.',
      ];
      if (debriefChoice || debriefResponse) {
        lines.push(`Takeaway: ${[debriefChoice, debriefResponse].filter(Boolean).join(' — ')}`);
      }
      lines.push(`Verification Code: ${VERIFICATION_PHRASE}`);
      return lines.join('\n');
    },
    buildPrintableHTML: () => {
      const rows = SHIFTS.map(
        (s, i) => `<li><strong>${s.shortTab}:</strong> ${savedByShift[i]}/3 saved — ${s.substantive}</li>`,
      ).join('');
      const takeaway = [debriefChoice, debriefResponse].filter(Boolean).join(' — ');
      return `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><title>HistoryStep — Quacks &amp; Cures Revision Card</title><style>body{font-family:Arial,sans-serif;color:#1e293b;padding:28px;line-height:1.55;}h1{font-size:20px;margin:0 0 10px;}li{margin-bottom:6px;}</style></head><body><h1>HistoryStep — Medicine Through Time (c.1250–Present)</h1><ul>${rows}</ul><p><strong>Key Historical Rule:</strong> Separate knowing the body (anatomy) from curing disease (germ theory and treatment).</p>${takeaway ? `<p><strong>Your Takeaway:</strong> ${takeaway.replace(/</g, '&lt;')}</p>` : ''}<p><strong>Verification Code:</strong> ${VERIFICATION_PHRASE}</p><script>window.print();</script></body></html>`;
    },
  });

  bindQuacksLoupeControls(shellEl, (loupeId, wrap) => {
    const shift = SHIFTS[shiftIdx];
    const curCase = shift?.cases?.[caseIdx];
    if (!shift || !curCase || loupeId !== `qac-loupe-${shift.id}-${caseIdx}`) return;
    if (!inspectedLoupes.has(loupeId)) {
      inspectedLoupes.add(loupeId);
      score += 20;
      wakeQuacksAudio();
      playSfx(() => arcadeAudio.zoom?.());
      const clueSlot = shellEl.querySelector('#qac-clue-slot');
      if (clueSlot) clueSlot.innerHTML = renderQuacksClueCalloutHTML(curCase, true);
      const pinEl = wrap?.querySelector('[data-loupe-pin]');
      if (pinEl) {
        pinEl.classList.add('is-found');
        pinEl.innerHTML = '<i class="fa-solid fa-check"></i>';
      }
      const btnEl = wrap?.querySelector('.hh-er-loupe-btn');
      if (btnEl) {
        btnEl.classList.add('is-active');
        btnEl.textContent = '✓ Clue Verified (Toggle Zoom)';
      }
      const chipEl = shellEl.querySelector('#qac-clue-chip');
      if (chipEl) {
        chipEl.classList.add('is-ready');
        chipEl.textContent = 'Step 1 ✓';
      }
      updateDynamicSlots();
      persistState();
    }
  });

  // Delegated click handler for timer extra time, 3-tier NPC hints, and Guided Unlock Bypass
  shellEl.addEventListener('click', (e) => {
    if (e.target.closest('[data-hh-timer-extra]')) {
      softTimer.toggleExtraTime();
      updateDynamicSlots();
      return;
    }
    const hintBtn = e.target.closest('[data-hh-hint-reveal]');
    if (hintBtn) {
      const sId = hintBtn.getAttribute('data-hh-hint-reveal');
      hintCtrl.revealNextTier(sId);
      persistState();
      updateDynamicSlots();
      return;
    }
    const guidedBtn = e.target.closest('[data-hh-guided-unlock]');
    if (guidedBtn) {
      cooldown.reset();
      markCaseSolved(shiftIdx, caseIdx, { viaGuided: true });
      persistState();
      render();
    }
  });

  function render() {
    if (destroyed || !shellEl) return;
    shellEl.classList.toggle('qac-is-fullscreen', !embeddedInArcade && isFullscreen);
    periodMusic.setMode(quacksMusicMode());
    if (mode === 'clinic') {
      hintCtrl.enterStage(SHIFTS[shiftIdx].id, SHIFTS[shiftIdx].shortTab);
    }

    let bodyHTML = '';
    if (mode === 'cover') bodyHTML = renderCoverBodyHTML();
    else if (mode === 'prologue') bodyHTML = renderCinemaBodyHTML(false);
    else if (mode === 'epilogue') bodyHTML = renderCinemaBodyHTML(true);
    else if (mode === 'report') bodyHTML = renderCareerReportBodyHTML();
    else bodyHTML = renderClinicBodyHTML();

    shellEl.innerHTML = `
      ${renderTopChromeHTML()}
      <div class="qac-body-slot">${bodyHTML}</div>
    `;

    // Re-sync BDA / Line Focus classes cleanly from sessionStorage
    shellEl.classList.toggle('hh-er-bda-mode', readA11yFlag('hh_er_bda_mode'));
    shellEl.classList.toggle('hh-er-line-focus', readA11yFlag('hh_er_line_focus'));

    syncPinToContainedImage(shellEl.querySelector('[data-loupe-wrap]'));

    shellEl.querySelector('#qac-audio-btn')?.addEventListener('click', () => {
      audioMuted = !audioMuted;
      cinemaVoice.setMuted(audioMuted);
      periodMusic.setMuted(audioMuted);
      if (audioMuted) periodMusic.setDucked(false);
      render();
    });

    shellEl.querySelector('#qac-reset-btn')?.addEventListener('click', resetAll);
    shellEl.querySelector('#qac-fs-btn')?.addEventListener('click', () => toggleFullscreen());

    shellEl.querySelectorAll('[data-qac-mode]').forEach((btn) => {
      btn.addEventListener('click', () => {
        cinemaVoice.stop();
        cooldown.reset();
        periodMusic.setDucked(false);
        mode = btn.getAttribute('data-qac-mode') || 'clinic';
        if (mode === 'clinic') hintCtrl.enterStage(SHIFTS[shiftIdx].id, SHIFTS[shiftIdx].shortTab);
        wakeQuacksAudio();
        persistState();
        render();
      });
    });

    shellEl.querySelectorAll('[data-qac-cinema]').forEach((btn) => {
      btn.addEventListener('click', () => startCinema(btn.getAttribute('data-qac-cinema')));
    });

    shellEl.querySelectorAll('[data-qac-shift]').forEach((btn) => {
      btn.addEventListener('click', () => {
        cinemaVoice.stop();
        cooldown.reset();
        periodMusic.setDucked(false);
        const nextShift = parseInt(btn.getAttribute('data-qac-shift'), 10);
        if (!Number.isNaN(nextShift)) {
          shiftIdx = nextShift;
          caseIdx = 0;
          mode = 'clinic';
          hintCtrl.enterStage(SHIFTS[shiftIdx].id, SHIFTS[shiftIdx].shortTab);
          wakeQuacksAudio();
          persistState();
          render();
        }
      });
    });

    shellEl.querySelector('#qac-cinema-next-btn')?.addEventListener('click', () => {
      const isEnd = mode === 'epilogue';
      const arr = isEnd ? QUACKS_EPILOGUE : QUACKS_PROLOGUE;
      cinemaIdx = Math.min(arr.length - 1, cinemaIdx + 1);
      render();
      playQuacksClip(`${isEnd ? 'quacks_end' : 'quacks_pro'}_${cinemaIdx + 1}`);
    });

    shellEl.querySelectorAll('[data-qac-cdot]').forEach((dot) => {
      dot.addEventListener('click', () => {
        cinemaIdx = parseInt(dot.getAttribute('data-qac-cdot'), 10) || 0;
        const isEnd = mode === 'epilogue';
        render();
        playQuacksClip(`${isEnd ? 'quacks_end' : 'quacks_pro'}_${cinemaIdx + 1}`);
      });
    });

    shellEl.querySelector('#qac-cinema-replay-btn')?.addEventListener('click', () => {
      const isEnd = mode === 'epilogue';
      playQuacksClip(`${isEnd ? 'quacks_end' : 'quacks_pro'}_${cinemaIdx + 1}`);
    });

    shellEl.querySelector('#qac-open-report-btn')?.addEventListener('click', () => {
      cinemaVoice.stop();
      periodMusic.setDucked(false);
      mode = 'report';
      persistState();
      render();
    });

    shellEl.querySelectorAll('[data-qac-method]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const k = caseKey(shiftIdx, caseIdx);
        if (solvedCases.has(k)) return;
        const idx = parseInt(btn.getAttribute('data-qac-method'), 10);
        selectedMethod[k] = idx;
        shellEl.querySelectorAll('[data-qac-method]').forEach((el) => {
          el.classList.toggle('is-selected', parseInt(el.getAttribute('data-qac-method'), 10) === idx);
        });
        updateDynamicSlots();
        persistState();
      });
    });

    shellEl.querySelectorAll('[data-qac-factor]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const k = caseKey(shiftIdx, caseIdx);
        if (solvedCases.has(k)) return;
        const idx = parseInt(btn.getAttribute('data-qac-factor'), 10);
        selectedFactor[k] = idx;
        shellEl.querySelectorAll('[data-qac-factor]').forEach((el) => {
          el.classList.toggle('is-selected', parseInt(el.getAttribute('data-qac-factor'), 10) === idx);
        });
        const fChip = shellEl.querySelector('#qac-factor-chip');
        if (fChip) {
          fChip.classList.add('is-ready');
          fChip.textContent = 'Selected ✓';
        }
        updateDynamicSlots();
        persistState();
      });
    });

    shellEl.querySelector('#qac-submit-btn')?.addEventListener('click', submitCurrentCase);
    shellEl.querySelector('#qac-next-btn')?.addEventListener('click', advanceNext);
    shellEl.querySelector('#qac-replay-btn')?.addEventListener('click', resetAll);
  }

  let disconnectObserver = null;
  function teardown() {
    if (destroyed) return;
    destroyed = true;
    if (disconnectObserver) {
      disconnectObserver.disconnect();
      disconnectObserver = null;
    }
    softTimer.destroy();
    cooldown.destroy();
    cinemaVoice.destroy();
    periodMusic.destroy();
    if (typeof document !== 'undefined') {
      document.removeEventListener('fullscreenchange', onFsChange);
      if (!embeddedInArcade && document.fullscreenElement && document.exitFullscreen) {
        document.exitFullscreen().catch(() => {});
      }
    }
  }

  if (typeof MutationObserver !== 'undefined' && typeof document !== 'undefined' && document.body) {
    disconnectObserver = new MutationObserver(() => {
      if (!shellEl?.isConnected) teardown();
    });
    disconnectObserver.observe(document.body, { childList: true, subtree: true });
  }

  softTimer.start();
  render();

  return teardown;
}
