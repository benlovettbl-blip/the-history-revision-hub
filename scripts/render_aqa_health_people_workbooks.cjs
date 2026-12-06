/**
 * scripts/render_aqa_health_people_workbooks.cjs
 *
 * Compiles 4 x 16-Page (4 folded A3 sheets each) Dec 2026 Gold-Standard Pupil Workbooks
 * for AQA GCSE (9–1) History Paper 2 Section A (8145/2A/A):
 * Britain: Health and the People, c1000 to the Present Day
 *
 * Clones the Dec 2026 Western Front Gold Standard (`render_medicine_western_front_twopage_workbook.cjs`):
 *  - Single-layer mirrored narrow margins (`@page { margin: 0 }`, 6mm outer / 9mm spine / 7mm top-bottom)
 *  - Page 1: Full-colour split-column cover (94mm plate left + 2-para Overview & crimson Key Question right,
 *            zero letterbox sidebars, 4-card AQA 2A Guide Strip, 4-row Per-Enquiry PLC Table)
 *  - Pages 2–3: Open Center-Spine Master Revision Mind-Map Canvas (#000000 monochrome)
 *  - Pages 4–11: 4 Double-Page Enquiry Spreads:
 *      * Verso (pp. 4, 6, 8, 10): Borderless Open Exercise-Book Canvas (16mm left cue margin, uniform 8.5mm pitch
 *        via data-auto-lines, Stage 1 worked Cornell shorthand on Medieval P4 ONLY, 2x5 vocab checklist, 13mm Lesson QR)
 *      * Recto (pp. 5, 7, 9, 11): AQA Paper 2A Q1/Q2/Q3 Exam Practice (real local monochrome-safe engravings/cartoons
 *        on Q1 pages, unboxed `Mark: ___ / 8` labels, neutral connectives, borderless open ruled lines at 8.5mm)
 *  - Page 12: Era Chronology (8 events) & AQA 7-Factor Causal Matrix Workout
 *  - Pages 13–14: Dedicated 2-Page Spread for 16-Mark + 4 SPaG Q4 Factor Evaluation Essay (3-Era x 3-Factor Matrix + open lines)
 *  - Page 15: Closed-Book Cross-Era Q3 Comparison (8m) Consolidation
 *  - Page 16: Dec 2026 Editorial Back Cover (Navy/Crimson masthead, 4 horizontal Lesson Progress Cards + 10-Q Quiz QR,
 *             Single Whole-Topic DIRT Panel, Six Anchor Dates to Know Cold, Calm Parent Footer + AQA Non-Endorsement)
 *
 * Outputs:
 *   - public/pdfs/aqa_health_people_pupil_workbook_{medieval,renaissance,nineteenth,modern}.pdf (each strictly 16/16p)
 *   - HTML mirrors in public/units/aqa_health_people/ & units/aqa_health_people/
 */
const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');
const puppeteer = require('puppeteer');
const pdfParse = require('pdf-parse');
const { renderVersoLessonQr, generateQrSvg } = require('./components/render_standard_cover.cjs');

const ROOT = path.resolve(__dirname, '..');
const HUB_BASE = 'https://historyrevisionhub.co.uk';
const TOTAL_PAGES = 16;
const SCRATCH_PREVIEWS =
  'C:\\Users\\fives\\.gemini\\antigravity\\brain\\ea0aa66f-028e-4922-a94a-44855930614f\\scratch\\print_previews';

const UNIT_DATA = JSON.parse(fs.readFileSync(path.join(ROOT, 'data', 'aqa_health_people.json'), 'utf8'));

function esc(s) {
  return String(s ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function getBase64Image(relativePath) {
  if (!relativePath) return '';
  const cleanPath = relativePath.startsWith('/') ? relativePath.slice(1) : relativePath;
  const cand = path.join(ROOT, 'public', cleanPath);
  if (fs.existsSync(cand) && fs.statSync(cand).isFile()) {
    const ext = path.extname(cand).toLowerCase();
    const mime = ext === '.png' ? 'image/png' : ext === '.svg' ? 'image/svg+xml' : 'image/jpeg';
    return 'data:' + mime + ';base64,' + fs.readFileSync(cand).toString('base64');
  }
  return '';
}

function cleanQuestionStem(q) {
  return String(q || '')
    .replace(/^Q\d+\.\s*/i, '')
    .replace(/\s*\[\d+\s*marks?(?:\s*\+\s*\d+\s*SPaG)?\]\s*$/i, '')
    .trim();
}

const SHUFFLE_ORDER = [5, 1, 8, 3, 0, 9, 4, 2, 7, 6];
const LESSON_VOCAB_10 = {
  0: ['Four Humours', 'Hippocrates', 'Claudius Galen', 'Theory of Opposites', 'Miasma', 'Astrology', 'Zodiac Man', 'Urine Chart', 'Bloodletting', 'Purging & Theriac'],
  1: ['Islamic Medicine', 'Bimaristans', 'Rhazes (Al-Razi)', 'Avicenna Canon', 'Abulcasis', 'Barber-Surgeons', 'Wound Men', 'Cauterisation', 'John of Arderne', 'Wise Women'],
  2: ['Christian Hospitals', 'Care Not Cure', 'Roger Bacon', 'Leper Houses', 'Monastic Hygiene', 'Canterbury 1165', 'Lavatorium', 'Rere-dorters', 'Cesspits & Rakers', '1388 Statute'],
  3: ['Black Death 1348', 'Melcombe Regis', 'Buboes', 'Pneumonic Plague', 'Flagellants', 'Herbal Posies', '40-Day Quarantine', '30–40% Mortality', 'Statute of Labourers', 'Peasants’ Revolt'],
  4: ['Renaissance', 'Printing Press', 'Royal Society 1660', 'Scientific Method', 'Andreas Vesalius', 'Human Dissection', 'Ambroise Paré', 'Silk Ligatures', 'William Harvey', 'Capillaries 1661'],
  5: ['Cinchona Bark', 'Thomas Sydenham', 'Quackery', 'Patent Medicines', 'Great Plague 1665', 'Bills of Mortality', 'Plague Doctors', 'Lord Mayor Orders', 'Voluntary Hospitals', 'Foundling Hospital'],
  6: ['Company of Surgeons', 'Royal College 1800', 'Ward Teaching', 'John Hunter', 'Scientific Surgery', '1785 Aneurysm', '14,000 Specimens', 'Resurrection Men', '1832 Anatomy Act', 'Female Midwives'],
  7: ['Smallpox (30%)', 'Lady Mary Montagu', 'Inoculation 1721', 'Edward Jenner 1796', 'Sarah Nelmes', 'James Phipps', 'Gillray Cartoon', 'Royal Jennerian Soc.', '1840 Free Act', '1853 Compulsory Act'],
  8: ['Robert Liston', 'Ether (1846)', 'James Simpson', 'Chloroform (1847)', 'John Snow Inhaler', 'Queen Victoria 1853', 'Black Period', 'Joseph Lister 1865', 'Carbolic Acid', 'Aseptic Theatres'],
  9: ['Germ Theory 1861', 'Louis Pasteur', 'Swan-Neck Flask', 'Spontaneous Gen.', 'Robert Koch', 'Agar & Dyes', 'Anthrax, TB, Cholera', 'Rabies Vaccine', 'Paul Ehrlich', 'Salvarsan 606'],
  10: ['Industrial Slums', 'Back-to-Back Homes', 'Cholera (1831–54)', 'Laissez-Faire', 'Edwin Chadwick 1842', 'Poor Rates Link', '1848 Health Act', 'The Dirty Party', 'John Snow 1854', 'Broad Street Pump'],
  11: ['Great Stink 1858', 'Father Thames', 'Joseph Bazalgette', 'Interceptor Sewers', 'Abbey Mills', 'Crossness Pumps', '1867 Reform Act', 'Benjamin Disraeli', '1875 Health Act', 'End of Laissez-Faire'],
  12: ['Alexander Fleming', 'Penicillin (1928)', 'Howard Florey', 'Ernst Chain', 'Albert Alexander', 'US Mass Production', '2.3m D-Day Doses', 'Prontosil (1932)', 'Thalidomide & 1968', 'MRSA Resistance'],
  13: ['Mobile X-Rays', 'ABO Blood Groups', '1917 Blood Bank', 'Shell Shock Care', 'Harold Gillies', 'Archibald McIndoe', 'DNA Helix (1953)', 'Rosalind Franklin', 'CT/MRI Scanners', 'Keyhole Robotics'],
  14: ['Charles Booth', 'Seebohm Rowntree', 'Boer War Fitness', 'Liberal Reforms', 'Free School Meals', '1908 Pensions', '1911 Nat. Insurance', 'WWII Evacuation', 'Beveridge Report', 'Five Giants (1942)'],
  15: ['Aneurin Bevan', 'BMA Opposition', '5 July 1948 NHS', 'Windrush Nurses', '1951 Charges', 'Ageing Population', 'Rising NHS Costs', '2007 Smoking Ban', '2018 Sugar Tax', 'Seven AQA Factors'],
};

function getShuffledVocab10(lessonIdx) {
  const raw = LESSON_VOCAB_10[lessonIdx] || [];
  return SHUFFLE_ORDER.map((i) => raw[i]).filter(Boolean);
}

const ERA_WORKBOOKS = [
  {
    slug: 'medieval',
    partNum: 1,
    period: 'c1000–c1500',
    title: 'Medicine Stands Still',
    subtitle: 'Medieval Beliefs, Islamic Scholarship, Surgery, Public Health & the Black Death',
    lessonIndices: [0, 1, 2, 3],
    coverImg: '/images/aqa_health_people/cover_era1_medieval.jpg',
    coverCaption: 'Medieval infirmary hall tended by religious sisters — "care, not cure"',
    coverArchive: 'Public Domain Archival Plate',
    overviewHeading: 'Faith, Humours & Survival in Medieval Britain',
    overviewP1:
      'Between c1000 and c1500, British healthcare rested on ancient Greek and Roman ideas backed by the Christian Church. Physicians trained on Latin books by Hippocrates and Galen, prescribing bloodletting, purging, and prayer while Islamic scholars and battlefield surgeons preserved vital practical skills.',
    overviewP2:
      'While wealthy monasteries built lead water pipes and flushing drains, crowded English towns battled leaking cesspits and limited tax budgets—before the catastrophic 1348 Black Death killed over a third of Britain without shaking humoral theory.',
    keyQuestion:
      'Why did ancient medical beliefs stand still for five centuries while practical healers and monasteries adapted to everyday need?',
    rectoPick: ['q1', 'q2', 'q1', 'q1'], // L1 Q1(Vein Man), L2 Q2(Islamic/Arderne), L3 Q1(Edward III), L4 Q1(Knighton)
    mindmapNodes: [
      { code: 'KT1.1', date: 'c1000–1500', title: 'Four Humours & Galen', c1: 'God, sin & Zodiac Man', c2: 'Hippocrates, Galen & bleeding' },
      { code: 'KT1.2', date: 'c1025–1392', title: 'Islam & Medieval Surgery', c1: 'Rhazes, Avicenna & Abulcasis', c2: 'Barber-surgeons & Arderne' },
      { code: 'KT1.3', date: '1123–1480', title: 'Monasteries vs Towns', c1: '1,100 hospitals & Canterbury pipes', c2: 'Cesspits, rakers & 1388 law' },
      { code: 'KT1.4', date: '1348–1381', title: 'The Black Death', c1: 'Flagellants, posies & quarantine', c2: '30–40% dead & wage revolt' },
    ],
    chronology: [
      { letter: 'A', event: 'Parliament passes the Statute of Cambridge fining urban river polluters', year: '1388', order: 7 },
      { letter: 'B', event: 'St Bartholomew’s Hospital is founded in London by the Christian Church', year: '1123', order: 2 },
      { letter: 'C', event: 'The Black Death lands at Melcombe Regis in Dorset via trading ships', year: 'Jun 1348', order: 5 },
      { letter: 'D', event: 'Persian physician Avicenna completes his million-word Canon of Medicine', year: 'c1025', order: 1 },
      { letter: 'E', event: 'English surgeon John of Arderne writes his illustrated manual Practica', year: '1376', order: 6 },
      { letter: 'F', event: 'Christ Church Priory in Canterbury draws its lead-pipe waterworks plan', year: 'c1165', order: 3 },
      { letter: 'G', event: 'Anger over frozen post-plague wages helps ignite the Peasants’ Revolt', year: '1381', order: 8 },
      { letter: 'H', event: 'Church authorities imprison English friar Roger Bacon for urging experiments', year: 'c1260s', order: 4 },
    ],
    factorRows: [
      { factor: 'Superstition & Religion', prompt: 'How did Christianity BOTH help (hospitals, libraries) and hinder (Galen, Bacon) medieval medicine?' },
      { factor: 'Communication & Trade', prompt: 'How did trade, Spain, and the Crusades carry Rhazes, Avicenna, and Abulcasis into Oxford?' },
      { factor: 'War', prompt: 'How did the Hundred Years’ War shape barber-surgeons and John of Arderne’s Practica (1376)?' },
      { factor: 'Government', prompt: 'Why did Edward III’s 1349 writ and the 1388 Statute of Cambridge achieve only patchy urban hygiene?' },
    ],
    q4Question: 'Has religion been the main factor in the development of medicine in Britain since c1000? Explain your answer with reference to religion and other factors.',
    q4NamedFactor: 'Superstition & Religion',
    q4Other1: 'Science & Technology',
    q4Other2: 'Government / Individuals',
    q4SourceLessonIdx: 3,
    q3CloseQuestion: 'Explain two ways in which public health in medieval monasteries and medieval towns were different.',
    q3SourceLessonIdx: 2,
    anchorDates: [
      { date: 'c1025', event: 'Avicenna’s Canon of Medicine compiled; later used at Oxford' },
      { date: '1123', event: 'St Bartholomew’s Hospital founded in London ("care, not cure")' },
      { date: 'c1165', event: 'Canterbury Priory lead waterworks & flushing rere-dorters plan' },
      { date: 'Jun 1348', event: 'Black Death lands at Melcombe Regis; kills around 40% of Britain' },
      { date: '1376', event: 'John of Arderne writes English surgical manual Practica (50%+ survival)' },
      { date: '1388', event: 'Statute of Cambridge fines river dumping; weak local enforcement' },
    ],
    quipFooter: 'Part 1 Complete: Four Humours balanced, Canterbury pipes flowing, and zero bloodletting required.',
  },
  {
    slug: 'renaissance',
    partNum: 2,
    period: 'c1500–c1800',
    title: 'The Beginnings of Change',
    subtitle: 'Vesalius, Paré, Harvey, the 1665 Great Plague, Voluntary Hospitals, Hunter & Jenner',
    lessonIndices: [4, 5, 6, 7],
    coverImg: '/images/aqa_health_people/cover_unit_health_people.jpg',
    coverCaption: 'Rembrandt, The Anatomy Lesson of Dr Nicolaes Tulp (1632) — Direct Observation',
    coverArchive: 'Mauritshuis / Public Domain',
    overviewHeading: 'Shattering Galen & Launching Scientific Observation',
    overviewP1:
      'From c1500, Gutenberg’s printing press and London’s Royal Society empowered Andreas Vesalius, Ambroise Paré, and William Harvey to test ancient authority through human dissection, battlefield trials, and repeatable experiments—breaking Galen’s fourteen-century grip on anatomy and physiology.',
    overviewP2:
      'Although the 1665 Great Plague and booming quackery exposed how slowly everyday cures changed, Enlightenment Britain built voluntary curing hospitals, elevated surgery through John Hunter, and achieved humanity’s first safe vaccine through Edward Jenner in 1796.',
    keyQuestion:
      'Why did Renaissance and Enlightenment pioneers transform medical knowledge and prevention faster than everyday hospital cures?',
    rectoPick: ['q2', 'q1', 'q1', 'q1'], // L5 Q2(Harvey), L6 Q1(1665 Broadside), L7 Q1(Hunter letter), L8 Q1(1808 Anti-Vax print)
    mindmapNodes: [
      { code: 'KT2.1', date: '1536–1660', title: 'Vesalius, Paré & Harvey', c1: 'Print press, 1543 anatomy & 1536 oil', c2: '1628 circulation & Royal Society' },
      { code: 'KT2.2', date: '1650–1750', title: 'Plague, Quacks & Hospitals', c1: 'Quackery & 1665 Mayor Orders', c2: 'Guy’s (1724) & Coram (1741)' },
      { code: 'KT2.3', date: '1745–1800', title: 'John Hunter’s Surgery', c1: '1745 split & 1785 aneurysm', c2: '14,000 specimens & limits' },
      { code: 'KT2.4', date: '1717–1853', title: 'Jenner & Vaccination', c1: 'Montagu (1721) vs Jenner (1796)', c2: 'Gillray backlash & 1853 Act' },
    ],
    chronology: [
      { letter: 'A', event: 'Edward Jenner tests cowpox vaccination on eight-year-old James Phipps', year: '14 May 1796', order: 7 },
      { letter: 'B', event: 'Ambroise Paré runs out of boiling oil at Turin and invents soothing ointment', year: '1536', order: 1 },
      { letter: 'C', event: 'London surgeons split from barbers to form the Company of Surgeons', year: '1745', order: 5 },
      { letter: 'D', event: 'William Harvey publishes De Motu Cordis proving blood circulates', year: '1628', order: 3 },
      { letter: 'E', event: 'Parliament passes the compulsory Vaccination Act for all British infants', year: '1853', order: 8 },
      { letter: 'F', event: 'Andreas Vesalius publishes On the Fabric of the Human Body', year: '1543', order: 2 },
      { letter: 'G', event: 'John Hunter saves a coachman’s leg from a knee aneurysm without amputation', year: '1785', order: 6 },
      { letter: 'H', event: 'The Great Plague kills up to 100,000 Londoners under strict Mayor Orders', year: '1665', order: 4 },
    ],
    factorRows: [
      { factor: 'Communication', prompt: 'How did the printing press, Royal Society journals, and Gillray’s 1802 cartoons shape change?' },
      { factor: 'Role of the Individual', prompt: 'Compare how Vesalius, Harvey, John Hunter, and Edward Jenner challenged accepted habits.' },
      { factor: 'War & Chance', prompt: 'How did battlefield pressure and luck spark Ambroise Paré’s 1536 wound-care breakthrough?' },
      { factor: 'Government', prompt: 'Contrast 1665 Lord Mayor’s Orders with Parliament’s £30,000 Jenner grants and 1853 Vaccination Act.' },
    ],
    q4Question: 'Has the role of the individual been the main factor in the development of medicine in Britain since c1000? Explain your answer with reference to the role of the individual and other factors.',
    q4NamedFactor: 'Role of the Individual',
    q4Other1: 'Science & Technology',
    q4Other2: 'Government / Communication',
    q4SourceLessonIdx: 7,
    q3CloseQuestion: 'Compare reactions to the Black Death (1348) and the Great Plague of London (1665). In what ways were they similar?',
    q3SourceLessonIdx: 5,
    anchorDates: [
      { date: '1543', event: 'Vesalius’s Fabric of the Human Body exposes 300+ Galenic errors' },
      { date: '1628', event: 'William Harvey’s De Motu Cordis proves one-way blood circulation' },
      { date: '1660', event: 'Royal Society founded in London (motto: Nullius in verba)' },
      { date: '1665', event: 'Great Plague of London: red-cross quarantine & Bills of Mortality' },
      { date: '1745 & 1785', event: 'Company of Surgeons formed; John Hunter saves coachman’s leg' },
      { date: '1796 & 1853', event: 'Jenner’s cowpox vaccination leads to 1853 compulsory Vaccination Act' },
    ],
    quipFooter: 'Part 2 Complete: Galen overturned, circulation proven, and zero miniature cows sprouting from arms.',
  },
  {
    slug: 'nineteenth',
    partNum: 3,
    period: 'c1800–c1900',
    title: 'A Revolution in Medicine',
    subtitle: 'Simpson, Lister, Asepsis, Pasteur, Koch, Ehrlich, John Snow, Bazalgette & the 1875 Act',
    lessonIndices: [8, 9, 10, 11],
    coverImg: '/images/aqa_health_people/cover_era3_nineteenth.jpg',
    coverCaption: 'Robert Liston performing Britain’s first public ether operation in London (1846)',
    coverArchive: 'Wellcome Collection (CC BY 4.0)',
    overviewHeading: 'Microbes, Sterile Theatres & Clean Victorian Cities',
    overviewP1:
      'The nineteenth century witnessed the fastest medical revolution in British history. James Simpson’s chloroform (1847) ended surgical agony before Joseph Lister’s carbolic acid (1865) and steam-sterilised aseptic theatres conquered deadly hospital gangrene—powered by Louis Pasteur’s 1861 Germ Theory and Robert Koch’s microbe hunting.',
    overviewP2:
      'Meanwhile, horrifying industrial slums and cholera waves prompted Edwin Chadwick’s 1842 Report, Dr John Snow’s 1854 Broad Street spot map, Joseph Bazalgette’s London sewers after the 1858 Great Stink, and Disraeli’s compulsory 1875 Public Health Act—ending laissez-faire permanently.',
    keyQuestion:
      'How did Germ Theory, pioneering individuals, and political reform combine to transform Victorian surgery and public health?',
    rectoPick: ['q1', 'q2', 'q1', 'q1'], // L9 Q1(Lister Lancet), L10 Q2(Pasteur/Koch), L11 Q1(Snow table), L12 Q1(Faraday Thames)
    mindmapNodes: [
      { code: 'KT3.1', date: '1846–1900', title: 'Pain & Infection Conquered', c1: 'Simpson chloroform & Black Period', c2: 'Lister (1865) & aseptic theatres' },
      { code: 'KT3.2', date: '1861–1909', title: 'Germ Theory Revolution', c1: 'Pasteur (1861) & Koch microbes', c2: 'Vaccines & Ehrlich Salvarsan 606' },
      { code: 'KT3.3', date: '1831–1854', title: 'Cholera, Chadwick & Snow', c1: 'Slums, laissez-faire & 1848 Act', c2: 'Snow’s 1854 Broad Street pump' },
      { code: 'KT3.4', date: '1858–1875', title: 'Great Stink & 1875 Act', c1: '1858 Stink & Bazalgette sewers', c2: '1867 vote & compulsory 1875 Act' },
    ],
    chronology: [
      { letter: 'A', event: 'Conservative PM Benjamin Disraeli passes the compulsory Public Health Act', year: '1875', order: 7 },
      { letter: 'B', event: 'James Simpson discovers smooth chloroform anaesthesia in Edinburgh', year: 'Nov 1847', order: 2 },
      { letter: 'C', event: 'Louis Pasteur publishes Germ Theory using curved swan-neck flasks', year: '1861', order: 5 },
      { letter: 'D', event: 'Edwin Chadwick publishes his bestselling Sanitary Condition Report', year: '1842', order: 1 },
      { letter: 'E', event: 'Paul Ehrlich and Sahachiro Hata create Salvarsan 606 for syphilis', year: '1909', order: 8 },
      { letter: 'F', event: 'Dr John Snow maps 500 Soho cholera deaths to the Broad Street pump', year: 'Aug 1854', order: 3 },
      { letter: 'G', event: 'Joseph Lister uses carbolic acid to save Jamie Greenlees in Glasgow', year: 'Aug 1865', order: 6 },
      { letter: 'H', event: 'The Great Stink chokes Parliament into approving £3m for London sewers', year: 'Jul 1858', order: 4 },
    ],
    factorRows: [
      { factor: 'Science & Technology', prompt: 'How did microscopes, Pasteur’s 1861 Germ Theory, and Koch’s agar dyes unlock surgery and clean water?' },
      { factor: 'Role of the Individual', prompt: 'Explain how Simpson, Lister, John Snow, and Joseph Bazalgette overcame fierce Victorian opposition.' },
      { factor: 'Communication', prompt: 'How did Chadwick’s Report, The Lancet (1867), and Punch cartoons accelerate Victorian reform?' },
      { factor: 'Government', prompt: 'Why did Parliament move from 1848 voluntary laissez-faire to the compulsory 1875 Public Health Act?' },
    ],
    q4Question: 'Has Science and Technology been the main factor in the development of medicine in Britain since c1000? Explain your answer with reference to Science and Technology and other factors.',
    q4NamedFactor: 'Science & Technology',
    q4Other1: 'Role of the Individual',
    q4Other2: 'Government / War',
    q4SourceLessonIdx: 11,
    q3CloseQuestion: 'Compare medieval urban public health and industrial nineteenth-century public health before 1875. In what ways were they similar?',
    q3SourceLessonIdx: 9,
    anchorDates: [
      { date: '1842 & 1848', event: 'Chadwick’s Sanitary Report leads to Britain’s voluntary 1848 Health Act' },
      { date: '1847 & 1853', event: 'Simpson discovers chloroform; Snow’s inhaler & Queen Victoria win trust' },
      { date: 'Aug 1854', event: 'John Snow maps Soho cholera deaths to the Broad Street water pump' },
      { date: '1858–1865', event: 'Great Stink forces £3m for Joseph Bazalgette’s London sewer network' },
      { date: '1861 & 1865', event: 'Pasteur proves Germ Theory; Lister’s carbolic acid slashes ward deaths' },
      { date: '1875 & 1882', event: 'Compulsory 1875 Public Health Act ends laissez-faire; Koch isolates TB' },
    ],
    quipFooter: 'Part 3 Complete: Miasma demolished, sewers built double-width, and operating theatres tiled gleaming white.',
  },
  {
    slug: 'modern',
    partNum: 4,
    period: 'c1900–Present',
    title: 'Modern Medicine & the NHS',
    subtitle: 'Penicillin, WWI/WWII Surgery, DNA & Scanners, Welfare State, 1948 NHS & 7 AQA Factors',
    lessonIndices: [12, 13, 14, 15],
    coverImg: '/images/aqa_health_people/cover_era4_modern.jpg',
    coverCaption: 'Wartime penicillin fermentation flasks and glass laboratory apparatus (1944)',
    coverArchive: 'Imperial War Museum (Public Domain)',
    overviewHeading: 'Antibiotics, High-Tech Surgery & Universal Care',
    overviewP1:
      'In the twentieth century, chance, Oxford biochemistry, and $80 million in US wartime loans transformed Alexander Fleming’s 1928 mould into mass-produced penicillin—while two world wars scaled chilled blood banks, mobile X-rays, and plastic surgery under Harold Gillies and Archibald McIndoe, followed by DNA (1953), CT/MRI scanners (1971), and robotic keyhole surgery.',
    overviewP2:
      'At home, Booth and Rowntree’s poverty surveys, the 1906–11 Liberal Reforms, WWII social solidarity, and the 1942 Beveridge Report culminated in Aneurin Bevan’s universal National Health Service (5 July 1948)—now tackling rising costs, MRSA resistance, lifestyle campaigns, and modern epidemics.',
    keyQuestion:
      'How did two world wars, modern science, and active government combine to deliver universal healthcare across Britain?',
    rectoPick: ['q1', 'q1', 'q1', 'q1'], // L13 Q1(Oxford lab), L14 Q1(McIndoe painting), L15 Q1(1913 NI poster), L16 Q1(1948 Camel ad)
    mindmapNodes: [
      { code: 'KT4.1', date: '1928–Present', title: 'Penicillin & Pharma', c1: 'Fleming, Florey, Chain & D-Day', c2: 'Thalidomide 1968 & MRSA' },
      { code: 'KT4.2', date: '1914–Present', title: 'War, DNA & Keyhole', c1: 'WWI blood, Gillies & McIndoe', c2: '1953 DNA, 1971 CT & robotics' },
      { code: 'KT4.3', date: '1889–1945', title: 'Liberals & Beveridge', c1: 'Booth, Rowntree & 1906–11 laws', c2: 'WWII & 1942 Five Giants' },
      { code: 'KT4.4', date: '1948–Present', title: 'NHS & Modern Health', c1: 'Bevan, BMA & 5 July 1948', c2: 'Costs, smoking ban & 7 Factors' },
    ],
    chronology: [
      { letter: 'A', event: 'Aneurin Bevan launches the free National Health Service at Park Hospital', year: '5 Jul 1948', order: 6 },
      { letter: 'B', event: 'Alexander Fleming spots Penicillium mould dissolving bacteria by chance', year: 'Sep 1928', order: 3 },
      { letter: 'C', event: 'Sir Godfrey Hounsfield builds the world’s first clinical CT brain scanner', year: '1971', order: 8 },
      { letter: 'D', event: 'Liberal government introduces Old Age Pensions and 1911 National Insurance', year: '1908–11', order: 1 },
      { letter: 'E', event: 'Sir William Beveridge publishes his bestselling Five Giants welfare report', year: 'Dec 1942', order: 4 },
      { letter: 'F', event: 'Captain Oswald Robertson creates the first chilled WWI blood bank at Cambrai', year: '1917', order: 2 },
      { letter: 'G', event: 'Crick, Watson, and Rosalind Franklin unlock the DNA double helix', year: '1953', order: 7 },
      { letter: 'H', event: 'US wartime deep-tank plants deliver 2.3 million penicillin doses for D-Day', year: 'Jun 1944', order: 5 },
    ],
    factorRows: [
      { factor: 'War', prompt: 'How did WWI and WWII accelerate blood banks, plastic surgery, penicillin, and support for the NHS?' },
      { factor: 'Chance & Teamwork', prompt: 'Why was Alexander Fleming’s 1928 luck useless without Florey, Chain, Heatley, and US factories?' },
      { factor: 'Science & Technology', prompt: 'How did DNA (1953), CT/MRI scanners (1971), and keyhole robotics transform diagnosis and care?' },
      { factor: 'Government', prompt: 'Trace state growth from 1906 School Meals and the 1948 NHS to the 2007 smoking ban and 2018 sugar tax.' },
    ],
    q4Question: 'Has Government been the main factor in improving public health and healthcare in Britain since c1000? Explain your answer with reference to Government and other factors.',
    q4NamedFactor: 'Government',
    q4Other1: 'Science & Technology',
    q4Other2: 'War / Individuals',
    q4SourceLessonIdx: 15,
    q3CloseQuestion: 'Explain two ways in which the 1911 National Insurance Act and the 1948 National Health Service were different.',
    q3SourceLessonIdx: 14,
    anchorDates: [
      { date: '1906–1911', event: 'Liberal Social Reforms: School Meals, 1908 Pensions & 1911 National Insurance' },
      { date: '1917', event: 'Oswald Robertson’s Cambrai blood bank & Harold Gillies’s Sidcup clinic' },
      { date: '1928 & 1944', event: 'Fleming finds penicillin; Florey, Chain & US loans ship 2.3m D-Day doses' },
      { date: 'Dec 1942', event: 'Beveridge Report sells 600,000 copies attacking the Five Giants' },
      { date: '5 Jul 1948', event: 'Aneurin Bevan launches the universal free National Health Service (NHS)' },
      { date: '1953 & 2007', event: 'DNA double helix discovered; 2007 indoor smoking ban slashes lung cancer' },
    ],
    quipFooter: 'Part 4 Complete: 1,000 years mastered across all seven AQA factors—ready for Grade 9 on Paper 2A.',
  },
];

// ============================================================================
// SHARED CSS — CLONED FROM DEC 2026 WESTERN FRONT GOLD STANDARD
// ============================================================================
const WORKBOOK_CSS = `
  <style>
    *, *:before, *:after { box-sizing: border-box; }
    /* Single-Layer Mirrored Narrow Margins (6mm Outer / 9mm Spine Gutter / 7mm Top-Bottom) */
    @page {
      size: A4 portrait;
      margin: 0;
    }
    body {
      font-family: 'Georgia', 'Garamond', serif;
      font-size: 8.5pt;
      line-height: 1.32;
      color: #000000;
      margin: 0;
      padding: 0;
      background: #ffffff;
      -webkit-print-color-adjust: exact !important;
      print-color-adjust: exact !important;
    }
    h1, h2, h3, h4, h5, h6, strong, th, .sans {
      font-family: 'Inter', -apple-system, sans-serif;
    }
    .page, .page-container {
      width: 210mm;
      height: 297mm;
      max-height: 297mm;
      overflow: hidden;
      box-sizing: border-box;
      position: relative;
      page-break-after: always;
      break-after: page;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      padding: 7mm 7.5mm;
      background: #ffffff;
    }
    .page.verso-page {
      padding: 7mm 9mm 7mm 6mm !important;
    }
    .page.recto-page {
      padding: 7mm 6mm 7mm 9mm !important;
    }
    .page:last-of-type, .page-container:last-of-type {
      page-break-after: avoid !important;
      break-after: avoid !important;
    }
    .page-body-full {
      flex: 1;
      min-height: 0;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
    }
    .page-footer-strip {
      display: flex;
      justify-content: space-between;
      align-items: center;
      border-top: 0.5px solid #cbd5e1;
      padding-top: 2px;
      margin-top: 2px;
      font-family: 'Inter', sans-serif;
      font-size: 6.3pt;
      line-height: 1.15;
      color: #475569;
      flex-shrink: 0;
    }
    .footer-quip {
      font-style: italic;
      color: #475569;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }
    .footer-page-num {
      font-family: 'Inter', sans-serif;
      font-weight: 800;
      white-space: nowrap;
      color: #000000;
      font-size: 6.8pt;
    }
    .stage-heading-left {
      text-align: left !important;
    }
    .mono-source-img {
      filter: grayscale(100%) contrast(1.06);
      object-fit: contain;
      display: block;
    }
  </style>
`;

function renderFooterStrip(pageNum, text, isColourCover = false) {
  const isEven = pageNum % 2 === 0;
  const col = isColourCover ? '#334155' : '#000000';
  if (isEven) {
    return `
      <div class="page-footer-strip" style="color: ${col};">
        <span class="footer-page-num" style="margin-right: 8px; color: ${col};">${pageNum}/${TOTAL_PAGES}</span>
        <span class="footer-quip" style="text-align: right; flex: 1; color: ${col};"><em>${text}</em></span>
      </div>`;
  }
  return `
    <div class="page-footer-strip" style="color: ${col};">
      <span class="footer-quip" style="text-align: left; flex: 1; margin-right: 8px; color: ${col};"><em>${text}</em></span>
      <span class="footer-page-num" style="color: ${col};">${pageNum}/${TOTAL_PAGES}</span>
    </div>`;
}

// ============================================================================
// PAGE 1: SPLIT-COLUMN COLOUR COVER (DEC 2026 WESTERN FRONT GOLD STANDARD)
// ============================================================================
function renderPage1Cover(era) {
  const coverB64 = getBase64Image(era.coverImg);
  const plcRows = era.lessonIndices
    .map((li, i) => {
      const l = UNIT_DATA.lessons[li];
      const cleanTitle = l.title.replace(/^KT\s*\d+\.\d+:\s*/i, '');
      const spreadStart = 4 + i * 2;
      return `
      <tr style="border-bottom: ${i < 3 ? '1px solid #cbd5e1' : 'none'}; background: ${i % 2 === 0 ? '#ffffff' : '#f8fafc'};">
        <td style="padding: 7.5px 9px; border-right: 1px solid #cbd5e1;">
          <div style="display: flex; align-items: baseline; gap: 6px;">
            <span style="background: #0f284e; color: #ffffff; font-size: 7.1pt; font-weight: 900; padding: 1.5px 6px; border-radius: 2px; flex-shrink: 0;">${esc(l.prefix)}</span>
            <span style="font-size: 8.3pt; font-weight: 800; color: #0f172a; line-height: 1.24;">${esc(cleanTitle)}</span>
            <span style="margin-left: auto; font-size: 7.0pt; font-weight: 700; color: #475569; white-space: nowrap;">pp. ${spreadStart}&ndash;${spreadStart + 1}</span>
          </div>
        </td>
        <td style="padding: 5px; text-align: center; border-right: 1px solid #cbd5e1;">
          <div style="width: 14px; height: 14px; border: 1.5px solid #0f284e; border-radius: 2px; margin: 0 auto; background: #ffffff;"></div>
        </td>
        <td style="padding: 5px; text-align: center;">
          <div style="width: 14px; height: 14px; border: 1.5px solid #0f284e; border-radius: 2px; margin: 0 auto; background: #ffffff;"></div>
        </td>
      </tr>`;
    })
    .join('\n');

  return `
  <div class="page page-container recto-page" id="page-1" data-department-name="The History Department">
    <div class="page-body-full">
      <!-- Top Masthead -->
      <div style="display: flex; justify-content: space-between; align-items: center; border-bottom: 2px solid #0f284e; padding-bottom: 3.5px; margin-bottom: 5px;">
        <span data-department-name="The History Department" style="font-family: 'Inter', sans-serif; font-size: 8.3pt; font-weight: 900; letter-spacing: 0.45px; text-transform: uppercase; color: #0f284e;">
          <span class="school-brand-target">The History Department</span> &bull; The History Revision Hub
        </span>
        <span style="font-family: 'Inter', sans-serif; font-size: 8.1pt; font-weight: 800; text-transform: uppercase; color: #0f284e;">
          AQA GCSE (9&ndash;1) History &bull; Paper 2A (8145/2A/A)
        </span>
      </div>

      <!-- Open Pupil Identity Strip (Zero Outer Box) -->
      <div style="padding: 2px 0 5px 0; margin-bottom: 2px;">
        <div style="display: grid; grid-template-columns: 2.2fr 1.1fr 1.3fr; gap: 16px; font-family: 'Inter', sans-serif; font-size: 8.0pt;">
          <div style="display: flex; align-items: baseline;">
            <strong style="text-transform: uppercase; width: 44px; font-size: 7.6pt; color: #0f284e; font-weight: 800; letter-spacing: 0.4px;">Name:</strong>
            <div style="flex: 1; border-bottom: 1.2px solid #0f284e; height: 13px;"></div>
          </div>
          <div style="display: flex; align-items: baseline;">
            <strong style="text-transform: uppercase; width: 42px; font-size: 7.6pt; color: #0f284e; font-weight: 800; letter-spacing: 0.4px;">Class:</strong>
            <div style="flex: 1; border-bottom: 1.2px solid #0f284e; height: 13px;"></div>
          </div>
          <div style="display: flex; align-items: baseline;">
            <strong style="text-transform: uppercase; width: 58px; font-size: 7.6pt; color: #0f284e; font-weight: 800; letter-spacing: 0.4px;">Teacher:</strong>
            <div style="flex: 1; border-bottom: 1.2px solid #0f284e; height: 13px;"></div>
          </div>
        </div>
      </div>

      <!-- Main Title Block -->
      <div style="text-align: center; margin: 1px 0 4px 0;">
        <div style="color: #b91c1c; font-family: 'Inter', sans-serif; font-size: 7.9pt; font-weight: 900; text-transform: uppercase; letter-spacing: 1.1px; margin-bottom: 1.5px;">
          Britain: Health &amp; the People &bull; Part ${era.partNum} (${esc(era.period)}) &bull; Pupil Workbook
        </div>
        <h1 style="font-family: 'Playfair Display', serif; font-size: 19.5pt; line-height: 1.1; color: #0f284e; margin: 0 0 2px 0; font-weight: 900;">
          ${esc(era.title)}
        </h1>
        <div style="font-family: 'Georgia', serif; font-size: 9.0pt; color: #334155; font-style: italic; font-weight: 600;">
          ${esc(era.subtitle)}
        </div>
      </div>

      <!-- Split-Column Master Plate + Historical Overview (94mm Left Plate, Zero Black Sidebars) -->
      <div style="margin: 2px 0 4px 0; border: 1.5px solid #0f284e; border-radius: 4px; overflow: hidden; background: #ffffff; flex: 1; min-height: 0; display: flex; flex-direction: column;">
        <div style="display: grid; grid-template-columns: 94mm 1fr; flex: 1; min-height: 0; background: #ffffff;">
          <div style="background: #ffffff; border-right: 1.4px solid #0f284e; display: flex; justify-content: center; align-items: center; overflow: hidden;">
            <img src="${coverB64}" alt="${esc(era.coverCaption)}" style="width: 100%; height: 100%; object-fit: cover; object-position: center center; display: block;">
          </div>
          <div style="padding: 13px 14px; display: flex; flex-direction: column; justify-content: space-between; background: #ffffff;">
            <div>
              <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 6px;">
                <span style="font-family: 'Inter', sans-serif; font-size: 7.5pt; font-weight: 900; letter-spacing: 0.7px; text-transform: uppercase; color: #0f284e;">Era Overview</span>
                <span style="font-family: 'Inter', sans-serif; font-size: 7.2pt; font-weight: 800; color: #0f284e; background: #f1f5f9; padding: 1.5px 7px; border-radius: 2px;">${esc(era.period)}</span>
              </div>
              <h2 style="font-family: 'Playfair Display', Georgia, serif; font-size: 13.4pt; font-weight: 900; color: #0f284e; margin: 0 0 8px 0; line-height: 1.15;">
                ${esc(era.overviewHeading)}
              </h2>
              <p style="font-family: 'Georgia', serif; font-size: 9.4pt; line-height: 1.48; color: #1e293b; margin: 0 0 9px 0;">
                ${esc(era.overviewP1)}
              </p>
              <p style="font-family: 'Georgia', serif; font-size: 9.4pt; line-height: 1.48; color: #1e293b; margin: 0;">
                ${esc(era.overviewP2)}
              </p>
            </div>
            <div style="border-left: 3.5px solid #b91c1c; background: #f8fafc; padding: 7px 10px; font-family: 'Inter', sans-serif; font-size: 8.2pt; line-height: 1.38; color: #0f172a;">
              <strong style="color: #b91c1c; text-transform: uppercase;">Key Question:</strong> <em>${esc(era.keyQuestion)}</em>
            </div>
          </div>
        </div>
        <div style="display: flex; justify-content: space-between; align-items: center; font-family: 'Inter', sans-serif; font-size: 7.5pt; color: #0f284e; padding: 2px 8px; border-top: 1.4px solid #0f284e; background: #ffffff;">
          <span><em>${esc(era.coverCaption)}</em></span>
          <span style="font-weight: 700; color: #475569;">${esc(era.coverArchive)}</span>
        </div>
      </div>

      <!-- 4-Card AQA Paper 2A Exam Guide Strip -->
      <div style="border: 1.4px solid #0f284e; border-radius: 4px; overflow: hidden; background: #ffffff; margin: 2px 0 3px 0;">
        <div style="background: #0f284e; color: #ffffff; padding: 3.5px 9px; display: flex; justify-content: space-between; align-items: center;">
          <span style="font-family: 'Inter', sans-serif; font-size: 7.9pt; font-weight: 900; text-transform: uppercase; letter-spacing: 0.45px;">
            AQA Paper 2 Section A Exam Guide &bull; 40 Marks + 4 SPaG &bull; 60 Mins
          </span>
          <span style="font-family: 'Inter', sans-serif; font-size: 7.2pt; font-weight: 700; color: #cbd5e1; text-transform: uppercase;">
            AQA 8145/2A/A
          </span>
        </div>
        <div style="padding: 5px 6px; display: grid; grid-template-columns: repeat(4, 1fr); gap: 5px; background: #f8fafc;">
          <div style="background: #ffffff; border: 1.1px solid #cbd5e1; border-top: 2.5px solid #0284c7; border-radius: 3px; padding: 5px 6px;">
            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 3px;">
              <span style="background: #0f172a; color: #38bdf8; font-family: 'Inter', sans-serif; font-size: 7.0pt; font-weight: 900; padding: 1px 4.5px; border-radius: 2px;">Q1 &bull; 8M</span>
              <span style="font-family: 'Inter', sans-serif; font-size: 6.6pt; font-weight: 800; color: #0369a1;">10m</span>
            </div>
            <div style="font-family: 'Playfair Display', Georgia, serif; font-size: 8.6pt; font-weight: 900; color: #0f172a; line-height: 1.12; margin-bottom: 2.5px;">Source Utility</div>
            <div style="font-family: 'Inter', sans-serif; font-size: 7.5pt; line-height: 1.24; color: #1e293b;">Content, exact-date provenance &amp; own knowledge.</div>
          </div>
          <div style="background: #ffffff; border: 1.1px solid #cbd5e1; border-top: 2.5px solid #2563eb; border-radius: 3px; padding: 5px 6px;">
            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 3px;">
              <span style="background: #0f172a; color: #60a5fa; font-family: 'Inter', sans-serif; font-size: 7.0pt; font-weight: 900; padding: 1px 4.5px; border-radius: 2px;">Q2 &bull; 8M</span>
              <span style="font-family: 'Inter', sans-serif; font-size: 6.6pt; font-weight: 800; color: #1d4ed8;">10m</span>
            </div>
            <div style="font-family: 'Playfair Display', Georgia, serif; font-size: 8.6pt; font-weight: 900; color: #0f172a; line-height: 1.12; margin-bottom: 2.5px;">Significance</div>
            <div style="font-family: 'Inter', sans-serif; font-size: 7.5pt; line-height: 1.24; color: #1e293b;">Weigh short-term &amp; long-term impact across time.</div>
          </div>
          <div style="background: #ffffff; border: 1.1px solid #cbd5e1; border-top: 2.5px solid #d97706; border-radius: 3px; padding: 5px 6px;">
            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 3px;">
              <span style="background: #0f172a; color: #fbbf24; font-family: 'Inter', sans-serif; font-size: 7.0pt; font-weight: 900; padding: 1px 4.5px; border-radius: 2px;">Q3 &bull; 8M</span>
              <span style="font-family: 'Inter', sans-serif; font-size: 6.6pt; font-weight: 800; color: #b45309;">10m</span>
            </div>
            <div style="font-family: 'Playfair Display', Georgia, serif; font-size: 8.6pt; font-weight: 900; color: #0f172a; line-height: 1.12; margin-bottom: 2.5px;">Compare Eras</div>
            <div style="font-family: 'Inter', sans-serif; font-size: 7.5pt; line-height: 1.24; color: #1e293b;">Two explicit links grounded in wider context.</div>
          </div>
          <div style="background: #ffffff; border: 1.1px solid #cbd5e1; border-top: 2.5px solid #b91c1c; border-radius: 3px; padding: 5px 6px;">
            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 3px;">
              <span style="background: #0f172a; color: #fca5a5; font-family: 'Inter', sans-serif; font-size: 7.0pt; font-weight: 900; padding: 1px 4.5px; border-radius: 2px;">Q4 &bull; 16+4</span>
              <span style="font-family: 'Inter', sans-serif; font-size: 6.6pt; font-weight: 800; color: #b91c1c;">25m</span>
            </div>
            <div style="font-family: 'Playfair Display', Georgia, serif; font-size: 8.6pt; font-weight: 900; color: #0f172a; line-height: 1.12; margin-bottom: 2.5px;">7-Factor Essay</div>
            <div style="font-family: 'Inter', sans-serif; font-size: 7.5pt; line-height: 1.24; color: #1e293b;">Named + alternative factor(s) across 2+ eras + verdict.</div>
          </div>
        </div>
      </div>

      <!-- 4-Row Per-Enquiry Specification PLC Table -->
      <div style="border: 1.4px solid #0f284e; border-radius: 4px; overflow: hidden; margin: 2px 0 2px 0;">
        <table style="width: 100%; border-collapse: collapse; font-family: 'Inter', sans-serif;">
          <thead>
            <tr style="border-bottom: 1.4px solid #0f284e; background: #0f284e; color: #ffffff;">
              <th style="padding: 5px 8px; text-align: left; font-size: 7.6pt; font-weight: 900; text-transform: uppercase; letter-spacing: 0.45px; border-right: 1px solid rgba(255,255,255,0.25);">
                Part ${era.partNum} Specification Enquiries (${esc(era.period)}) &bull; Personal Learning Checklist
              </th>
              <th style="padding: 4px; width: 58px; text-align: center; font-size: 7.2pt; font-weight: 900; text-transform: uppercase; border-right: 1px solid rgba(255,255,255,0.25);">Learnt</th>
              <th style="padding: 4px; width: 58px; text-align: center; font-size: 7.2pt; font-weight: 900; text-transform: uppercase;">Revised</th>
            </tr>
          </thead>
          <tbody>
            ${plcRows}
          </tbody>
        </table>
      </div>

      ${renderFooterStrip(1, 'The History Revision Hub • Independent Publication aligned to AQA 8145/2A/A (Not endorsed by AQA)', true)}
    </div>
  </div>`;
}

// ============================================================================
// PAGES 2–3: OPEN CENTER-SPINE REVISION MIND-MAP CANVAS (#000000 MONOCHROME)
// ============================================================================
function renderMindmapSpread(era) {
  const leftTwo = era.mindmapNodes.slice(0, 2);
  const rightTwo = era.mindmapNodes.slice(2, 4);

  const renderHalf = (pageNum, isVerso, nodes, sideTitle, factorHint) => {
    const cardsHtml = nodes
      .map(
        (n) => `
      <div style="flex: 1; display: flex; flex-direction: column; justify-content: space-between; border-top: 1.8px solid #000000; padding: 6px 0 8px 0;">
        <div style="display: flex; align-items: baseline; gap: 7px; margin-bottom: 4px;">
          <span style="background: #000000; color: #ffffff; font-family: 'Inter', sans-serif; font-size: 7.4pt; font-weight: 900; padding: 1.5px 6px; border-radius: 2px;">${esc(n.code)}</span>
          <span style="font-family: 'Inter', sans-serif; font-size: 7.6pt; font-weight: 800; color: #000000;">${esc(n.date)}</span>
          <span style="font-family: 'Playfair Display', Georgia, serif; font-size: 11.4pt; font-weight: 900; color: #000000;">${esc(n.title)}</span>
        </div>
        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 14px; flex: 1; min-height: 0;">
          <div style="display: flex; flex-direction: column;">
            <div style="font-family: 'Inter', sans-serif; font-size: 7.2pt; font-weight: 900; text-transform: uppercase; letter-spacing: 0.35px; border-bottom: 1.2px solid #000000; padding-bottom: 2px; margin-bottom: 2px;">
              &rarr; Branch A: ${esc(n.c1)}
            </div>
            <div data-auto-lines data-line-height="8.5" style="flex: 1; min-height: 0; display: flex; flex-direction: column;"></div>
          </div>
          <div style="display: flex; flex-direction: column;">
            <div style="font-family: 'Inter', sans-serif; font-size: 7.2pt; font-weight: 900; text-transform: uppercase; letter-spacing: 0.35px; border-bottom: 1.2px solid #000000; padding-bottom: 2px; margin-bottom: 2px;">
              &rarr; Branch B: ${esc(n.c2)}
            </div>
            <div data-auto-lines data-line-height="8.5" style="flex: 1; min-height: 0; display: flex; flex-direction: column;"></div>
          </div>
        </div>
      </div>`,
      )
      .join('\n');

    return `
    <div class="page page-container ${isVerso ? 'verso-page' : 'recto-page'}" id="page-${pageNum}">
      <div class="page-body-full" style="display: flex; flex-direction: column; height: 100%;">
        <div style="border-bottom: 2px solid #000000; padding-bottom: 3.5px; margin-bottom: 6px; flex-shrink: 0;">
          <div style="display: flex; justify-content: space-between; align-items: baseline;">
            <span style="font-family: 'Inter', sans-serif; font-size: 7.2pt; font-weight: 900; text-transform: uppercase; letter-spacing: 0.5px; background: #000000; color: #ffffff; padding: 1px 6px; border-radius: 2px;">
              Part ${era.partNum} Master Revision Map &bull; ${sideTitle}
            </span>
            <span style="font-family: 'Inter', sans-serif; font-size: 7.1pt; font-weight: 700; color: #000000;">
              ${esc(era.period)} &bull; Add dates, names &amp; AQA 7-factor arrows
            </span>
          </div>
          <h2 style="font-family: 'Playfair Display', Georgia, serif; font-size: 13.0pt; font-weight: 900; color: #000000; margin: 3px 0 1px 0; line-height: 1.12;">
            ${esc(era.title)} &mdash; Living Revision Canvas
          </h2>
        </div>

        <div style="flex: 1; min-height: 0; display: flex; flex-direction: column; gap: 6px;">
          ${cardsHtml}
        </div>

        <div style="border-top: 1.6px solid #000000; padding-top: 4px; margin-top: 4px; font-family: 'Inter', sans-serif; font-size: 7.2pt; font-weight: 700; color: #000000; flex-shrink: 0;">
          <strong>AQA 7-Factor Tagging Key:</strong> ${factorHint}
        </div>

        ${renderFooterStrip(pageNum, `Part ${era.partNum} Revision Canvas (${era.period}) • Open notes for active recall`)}
      </div>
    </div>`;
  };

  return (
    renderHalf(2, true, leftTwo, 'Left Spread (Enquiries 1–2)', '[W] War • [R] Superstition & Religion • [C] Chance • [G] Government') +
    renderHalf(3, false, rightTwo, 'Right Spread (Enquiries 3–4)', '[CM] Communication • [S] Science & Technology • [I] Role of the Individual')
  );
}

// ============================================================================
// PAGES 4, 6, 8, 10 (VERSO): DEC 2026 BORDERLESS OPEN EXERCISE-BOOK CANVAS
// ============================================================================
function renderEnquiryVerso(era, lessonIdx, localIdx, pageNum) {
  const lesson = UNIT_DATA.lessons[lessonIdx];
  const subTitleClean = lesson.title.replace(/^KT\s*\d+\.\d+:\s*/i, '');

  const roadmapRowsHtml = lesson.workbook_stages
    .map((st, sIdx) => {
      return `
      <div style="display: flex; align-items: baseline; gap: 6px; font-family: 'Inter', sans-serif; font-size: 8.0pt; line-height: 1.24; border-bottom: ${sIdx < 4 ? '0.65px dotted #71717a' : 'none'}; padding-bottom: ${sIdx < 4 ? '1.8px' : '0'};">
        <span style="font-weight: 900; font-size: 7.6pt; min-width: 18px; color: #000000;">Q${sIdx + 1}.</span>
        <span style="font-weight: 800; font-size: 7.3pt; min-width: 64px; color: #000000; white-space: nowrap;">${esc(st.date)}</span>
        <span class="stage-heading-left" style="font-weight: 700; color: #000000; flex: 1; text-align: left !important;">${esc(st.question)}</span>
      </div>`;
    })
    .join('\n');

  // Worked Cornell shorthand STRICTLY on Medieval Workbook Page 4 ONLY!
  const workedAttr =
    era.slug === 'medieval' && pageNum === 4
      ? `data-worked-cue="Q1. c1000" data-worked-note="[MODELLED Q1 NOTE] Church taught God sent disease for sin &rarr; pilgrims prayed; doctors checked Zodiac Man star charts"`
      : '';

  const vocabTerms = getShuffledVocab10(lessonIdx);
  const vocabItemsHtml = vocabTerms
    .map(
      (term) => `
      <div style="display: flex; align-items: center; gap: 3.5px; font-family: 'Inter', sans-serif; font-size: 6.2pt; font-weight: 700; color: #000000; line-height: 1.15; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;">
        <span style="display: inline-block; width: 8.5px; height: 8.5px; border: 1.2px solid #000000; border-radius: 1px; flex-shrink: 0; background: #ffffff;"></span>
        <span style="overflow: hidden; text-overflow: ellipsis;">${esc(term)}</span>
      </div>`,
    )
    .join('\n');

  return `
  <div class="page page-container verso-page" id="page-${pageNum}">
    <div class="page-body-full" style="display: flex; flex-direction: column; height: 100%;">
      <!-- Verso Header with 13mm Verified Lesson QR -->
      <div style="display: flex; justify-content: space-between; align-items: flex-start; gap: 8px; border-bottom: 2px solid #000000; padding-bottom: 2.5px; margin-bottom: 3.5px; flex-shrink: 0;">
        <div style="flex: 1; min-width: 0;">
          <div style="display: flex; align-items: center; gap: 6px; margin-bottom: 2px; flex-wrap: wrap;">
            <span style="font-family: 'Inter', sans-serif; font-size: 7.0pt; font-weight: 900; letter-spacing: 0.45px; text-transform: uppercase; background: #000000; color: #ffffff; padding: 1px 6px; border-radius: 2px;">
              ${esc(lesson.prefix)} &bull; Start Here
            </span>
            <span style="font-family: 'Inter', sans-serif; font-size: 6.8pt; font-weight: 800; text-transform: uppercase; color: #000000;">
              AQA GCSE (9&ndash;1) &bull; Paper 2 Section A
            </span>
          </div>
          <h2 class="stage-heading-left" style="font-family: 'Playfair Display', Georgia, serif; font-size: 11.0pt; color: #000000; margin: 0 0 1px 0; font-weight: 900; line-height: 1.14; text-align: left !important;">
            ${esc(lesson.enquiry)}
          </h2>
          <div style="font-family: 'Inter', sans-serif; font-size: 6.9pt; font-weight: 600; color: #000000; line-height: 1.15;">
            ${esc(subTitleClean)}
          </div>
        </div>
        <div style="flex-shrink: 0;">
          ${renderVersoLessonQr({ unitId: 'aqa_health_people', lessonId: lesson.id, label: 'Story &bull; Quiz', sizeMm: 13.0 })}
        </div>
      </div>

      <!-- Top Narrative Questions 1-5 Roadmap Box -->
      <div style="border: 1.4px solid #000000; border-radius: 3px; margin-bottom: 3.5px; background: #ffffff; overflow: hidden; flex-shrink: 0;">
        <div style="background: #000000; color: #ffffff; padding: 2.5px 7px; display: flex; justify-content: space-between; align-items: center; font-family: 'Inter', sans-serif; font-size: 6.6pt; font-weight: 900; text-transform: uppercase; letter-spacing: 0.35px;">
          <span>Narrative Questions 1&ndash;5</span>
          <span>Jot Q1&ndash;Q5 &amp; Dates in Margin &bull; Write Notes Below</span>
        </div>
        <div style="padding: 3.5px 7px; display: flex; flex-direction: column; gap: 2px;">
          ${roadmapRowsHtml}
        </div>
      </div>

      <!-- Borderless Open Exercise-Book Ruled Note-Taking Canvas (Uniform 8.5mm Pitch) -->
      <div style="flex: 1; min-height: 0; background: #ffffff; display: flex; flex-direction: column; overflow: hidden; margin-bottom: 4px; position: relative;">
        <div style="position: absolute; top: 0; bottom: 0; left: 16mm; width: 1.2px; background: #000000; pointer-events: none; z-index: 2;"></div>
        <div data-auto-lines data-line-height="8.5" ${workedAttr} style="flex: 1; min-height: 0; display: flex; flex-direction: column;"></div>
      </div>

      <!-- 2x5 Specification Vocabulary Checklist -->
      <div style="border: 1.3px solid #000000; border-radius: 2.5px; background: #ffffff; overflow: hidden; flex-shrink: 0; margin-bottom: 2px;">
        <div style="background: #000000; color: #ffffff; padding: 1.5px 6px; font-family: 'Inter', sans-serif; font-size: 6.1pt; font-weight: 900; text-transform: uppercase; letter-spacing: 0.4px; display: flex; justify-content: space-between;">
          <span>Key Specification Terms &bull; Tick Each Term Used in Your Notes</span>
          <span>10 Core Terms</span>
        </div>
        <div style="padding: 3px 6px; display: grid; grid-template-columns: repeat(5, 1fr); gap: 2.5px 6px;">
          ${vocabItemsHtml}
        </div>
      </div>

      ${renderFooterStrip(pageNum, `${lesson.prefix} Structured Notes • Use Textbook paragraphs [1.1]–[5.2]`)}
    </div>
  </div>`;
}

// ============================================================================
// PAGES 5, 7, 9, 11 (RECTO): AQA PAPER 2A Q1 / Q2 / Q3 EXAM PRACTICE
// ============================================================================
function renderEnquiryRecto(era, lessonIdx, localIdx, pageNum) {
  const lesson = UNIT_DATA.lessons[lessonIdx];
  const desired = era.rectoPick[localIdx] || 'q1';
  const epList = lesson.exam_practice || [];
  let qObj =
    epList.find((q) => (desired === 'q1' ? /^Q1\./i.test(q.question) : desired === 'q2' ? /^Q2\./i.test(q.question) : /^Q3\./i.test(q.question))) ||
    epList[0];

  const isQ1 = /^Q1\./i.test(qObj.question);
  const isQ2 = /^Q2\./i.test(qObj.question);
  const qBadge = isQ1 ? 'AQA Paper 2A • Q1 Source Utility (8 Marks)' : isQ2 ? 'AQA Paper 2A • Q2 Significance (8 Marks)' : 'AQA Paper 2A • Q3 Compare Two Periods (8 Marks)';
  const neutralConnectives = isQ1
    ? 'Content &amp; details &bull; Provenance &amp; exact date &bull; Purpose &amp; audience &bull; Contextual knowledge &bull; Overall utility'
    : isQ2
      ? 'Initially / In the short term &bull; Consequently &bull; At the time, limitations were &bull; Over the long term &bull; Overall significance'
      : 'One key similarity/difference &bull; By contrast / Similarly &bull; In the wider context of &bull; A second clear link &bull; Overall';

  let stimulusHtml = '';
  const sourceLetter =
    qObj.source_ref ||
    ((qObj.source_stimuli && qObj.source_stimuli[0] && (qObj.source_stimuli[0].letter || qObj.source_stimuli[0].label)) || '')
      .replace(/^Source\s*/i, '')
      .trim() ||
    ((qObj.question || '').match(/Source\s+([A-E])\b/i) || [])[1] ||
    '';
  if (isQ1 && sourceLetter) {
    const src = (lesson.sources || []).find((s) => s.letter === sourceLetter) || lesson.sources[0];
    if (src) {
      if (src.image) {
        const b64 = getBase64Image(src.image);
        stimulusHtml = `
        <div style="border: 1.3px solid #000000; border-radius: 3px; overflow: hidden; background: #ffffff; margin-bottom: 5px; flex-shrink: 0;">
          <div style="background: #000000; color: #ffffff; padding: 2px 7px; display: flex; justify-content: space-between; font-family: 'Inter', sans-serif; font-size: 6.7pt; font-weight: 900; text-transform: uppercase;">
            <span>Source ${esc(src.letter)} &bull; ${esc(src.title)}</span>
            <span>Primary Visual Evidence</span>
          </div>
          <div style="display: grid; grid-template-columns: 78mm 1fr; gap: 8px; padding: 5px 7px; align-items: center;">
            <div style="height: 54mm; border: 1px solid #000000; background: #ffffff; display: flex; justify-content: center; align-items: center; overflow: hidden; padding: 2px;">
              <img src="${b64}" alt="${esc(src.image_alt || src.title)}" class="mono-source-img" style="max-width: 100%; max-height: 100%;">
            </div>
            <div style="font-family: 'Inter', sans-serif; font-size: 7.4pt; line-height: 1.34; color: #000000;">
              <div style="font-weight: 800; text-transform: uppercase; font-size: 6.6pt; letter-spacing: 0.4px; margin-bottom: 3px;">Provenance &amp; Context</div>
              <p style="margin: 0 0 5px 0; font-family: 'Georgia', serif; font-size: 7.9pt; line-height: 1.35;">${esc(src.provenance)}</p>
              <div style="border-top: 0.8px dashed #000000; padding-top: 4px; font-size: 7.1pt; font-weight: 600;">
                <strong>Examine closely:</strong> Inspect visual details, symbols, and creator purpose strictly at the source&rsquo;s exact date.
              </div>
            </div>
          </div>
        </div>`;
      } else {
        stimulusHtml = `
        <div style="border: 1.3px solid #000000; border-radius: 3px; overflow: hidden; background: #ffffff; margin-bottom: 5px; flex-shrink: 0;">
          <div style="background: #000000; color: #ffffff; padding: 2px 7px; display: flex; justify-content: space-between; font-family: 'Inter', sans-serif; font-size: 6.7pt; font-weight: 900; text-transform: uppercase;">
            <span>Source ${esc(src.letter)} &bull; ${esc(src.title)}</span>
            <span>Primary Written Evidence</span>
          </div>
          <div style="padding: 6px 9px;">
            <p style="font-family: 'Georgia', serif; font-size: 8.6pt; line-height: 1.4; font-style: italic; margin: 0 0 4px 0; color: #000000;">&ldquo;${esc(src.quote)}&rdquo;</p>
            <div style="font-family: 'Inter', sans-serif; font-size: 7.1pt; font-weight: 700; color: #000000; border-top: 0.8px dashed #000000; padding-top: 3px;">
              <strong>Provenance:</strong> ${esc(src.provenance)}
            </div>
          </div>
        </div>`;
      }
    }
  } else {
    // Q2 / Q3 clean analytical reminder strip (no content giveaways!)
    stimulusHtml = `
    <div style="border-top: 1.2px solid #000000; border-bottom: 1.2px solid #000000; padding: 4px 2px; margin-bottom: 5px; font-family: 'Inter', sans-serif; font-size: 7.4pt; line-height: 1.32; color: #000000; flex-shrink: 0;">
      <strong>Exam Strategy (${isQ2 ? 'Q2 Significance' : 'Q3 Comparison'} &bull; 10 Mins):</strong>
      ${
        isQ2
          ? 'Write two focused paragraphs weighing <em>short-term impact at the time</em> against <em>longer-term significance across later centuries</em> using precise dates and names.'
          : 'Write two developed comparison paragraphs identifying explicit similarities or differences and grounding both points in their <em>broader historical context</em>.'
      }
    </div>`;
  }

  return `
  <div class="page page-container recto-page" id="page-${pageNum}">
    <div class="page-body-full" style="display: flex; flex-direction: column; height: 100%;">
      <!-- Recto Exam Header -->
      <div style="display: flex; justify-content: space-between; align-items: baseline; border-bottom: 2px solid #000000; padding-bottom: 3px; margin-bottom: 4.5px; flex-shrink: 0;">
        <div style="display: flex; align-items: center; gap: 6px;">
          <span style="background: #000000; color: #ffffff; font-family: 'Inter', sans-serif; font-size: 7.0pt; font-weight: 900; padding: 1.5px 6px; border-radius: 2px; text-transform: uppercase;">${esc(lesson.prefix)} Exam Practice</span>
          <span style="font-family: 'Inter', sans-serif; font-size: 7.2pt; font-weight: 800; color: #000000; text-transform: uppercase;">${qBadge}</span>
        </div>
        <span style="font-family: 'Inter', sans-serif; font-size: 8.2pt; font-weight: 900; color: #000000; white-space: nowrap;">
          Mark: <span style="display: inline-block; width: 9mm; border-bottom: 1.2px solid #000000;"></span> / 8
        </span>
      </div>

      ${stimulusHtml}

      <!-- Question Stem -->
      <div style="margin-bottom: 3px; flex-shrink: 0;">
        <div style="font-family: 'Inter', sans-serif; font-size: 8.8pt; font-weight: 900; line-height: 1.3; color: #000000;">
          ${esc(cleanQuestionStem(qObj.question))} <span style="white-space: nowrap;">[8 marks]</span>
        </div>
        <div style="font-family: 'Inter', sans-serif; font-size: 6.9pt; font-style: italic; color: #000000; margin-top: 2px;">
          <strong>Connectives:</strong> ${neutralConnectives}
        </div>
      </div>

      <!-- Borderless Open Ruled Writing Lines (Uniform 8.5mm Pitch) -->
      <div data-auto-lines data-line-height="8.5" style="flex: 1; min-height: 0; display: flex; flex-direction: column; margin-bottom: 3px;"></div>

      <!-- Compact Self-Check Footer Strip -->
      <div style="display: flex; justify-content: space-between; align-items: center; border-top: 1px dashed #000000; padding-top: 2.5px; font-family: 'Inter', sans-serif; font-size: 6.6pt; font-weight: 700; color: #000000; flex-shrink: 0;">
        <span>&#9744; Precise names &amp; dates &nbsp;&nbsp; &#9744; ${isQ1 ? 'Provenance judged at exact date' : isQ2 ? 'Short-term + long-term impact' : '2 explicit contextual links'} &nbsp;&nbsp; &#9744; Clear conclusion</span>
        <span>Target: 10 mins</span>
      </div>

      ${renderFooterStrip(pageNum, `${lesson.prefix} AQA Paper 2A Practice • Mark schemes in companion Teacher Mark Scheme`)}
    </div>
  </div>`;
}

// ============================================================================
// PAGE 12 (VERSO): ERA CHRONOLOGY & AQA 7-FACTOR CAUSAL MATRIX WORKOUT
// ============================================================================
function renderPage12Workout(era) {
  const chronoRows = era.chronology
    .map(
      (c, i) => `
      <tr style="border-bottom: ${i < 7 ? '0.9px solid #000000' : 'none'};">
        <td style="padding: 3.5px 5px; font-weight: 900; width: 22px; text-align: center; border-right: 0.9px solid #000000;">${c.letter}</td>
        <td style="padding: 3.5px 7px; font-size: 7.7pt; line-height: 1.24; border-right: 0.9px solid #000000;">${esc(c.event)}</td>
        <td style="padding: 3.5px 5px; width: 24mm; text-align: center; border-right: 0.9px solid #000000;"></td>
        <td style="padding: 3.5px 5px; width: 14mm; text-align: center;"></td>
      </tr>`,
    )
    .join('\n');

  const factorHtml = era.factorRows
    .map(
      (f, idx) => `
      <div style="flex: 1; min-height: 0; display: flex; flex-direction: column; border-top: 1.2px solid #000000; padding-top: 3px;">
        <div style="display: flex; justify-content: space-between; align-items: baseline; gap: 8px; margin-bottom: 1.5px;">
          <span style="font-family: 'Inter', sans-serif; font-size: 7.6pt; font-weight: 900; text-transform: uppercase; color: #000000;">${idx + 1}. ${esc(f.factor)}</span>
          <span style="font-family: 'Inter', sans-serif; font-size: 7.1pt; font-weight: 600; color: #000000; flex: 1; text-align: right;">${esc(f.prompt)}</span>
        </div>
        <div data-auto-lines data-line-height="8.5" style="flex: 1; min-height: 0; display: flex; flex-direction: column;"></div>
      </div>`,
    )
    .join('\n');

  return `
  <div class="page page-container verso-page" id="page-12">
    <div class="page-body-full" style="display: flex; flex-direction: column; height: 100%;">
      <div style="display: flex; justify-content: space-between; align-items: baseline; border-bottom: 2px solid #000000; padding-bottom: 3px; margin-bottom: 5px; flex-shrink: 0;">
        <div>
          <span style="background: #000000; color: #ffffff; font-family: 'Inter', sans-serif; font-size: 7.0pt; font-weight: 900; padding: 1px 6px; border-radius: 2px; text-transform: uppercase;">Part ${era.partNum} Consolidation Workout</span>
          <h2 style="font-family: 'Playfair Display', Georgia, serif; font-size: 12.2pt; font-weight: 900; margin: 2.5px 0 0 0; color: #000000;">Chronology &amp; AQA 7-Factor Causal Matrix (${esc(era.period)})</h2>
        </div>
        <span style="font-family: 'Inter', sans-serif; font-size: 8.0pt; font-weight: 900; white-space: nowrap;">Score: <span style="display: inline-block; width: 8mm; border-bottom: 1.2px solid #000000;"></span> / 16</span>
      </div>

      <!-- Task 1: 8-Event Chronology Table -->
      <div style="margin-bottom: 6px; flex-shrink: 0;">
        <div style="font-family: 'Inter', sans-serif; font-size: 7.6pt; font-weight: 900; text-transform: uppercase; margin-bottom: 3px;">
          Task 1: Recall the exact year/date and number these eight turning points from 1 (earliest) to 8 (latest)
        </div>
        <table style="width: 100%; border-collapse: collapse; border: 1.3px solid #000000; font-family: 'Inter', sans-serif;">
          <thead>
            <tr style="background: #000000; color: #ffffff; font-size: 6.8pt; text-transform: uppercase;">
              <th style="padding: 3px; text-align: center; border-right: 1px solid #444;">Ref</th>
              <th style="padding: 3px 7px; text-align: left; border-right: 1px solid #444;">Key Medical or Public Health Milestone</th>
              <th style="padding: 3px; text-align: center; border-right: 1px solid #444;">Date / Year</th>
              <th style="padding: 3px; text-align: center;">Order (1&ndash;8)</th>
            </tr>
          </thead>
          <tbody>
            ${chronoRows}
          </tbody>
        </table>
      </div>

      <!-- Task 2: 4-Factor Causal Explanation Rows -->
      <div style="font-family: 'Inter', sans-serif; font-size: 7.6pt; font-weight: 900; text-transform: uppercase; margin-bottom: 3px; flex-shrink: 0;">
        Task 2: AQA Factor Analysis &mdash; Explain how each factor helped or hindered medical progress in ${esc(era.period)}
      </div>
      <div style="flex: 1; min-height: 0; display: flex; flex-direction: column; gap: 4px; margin-bottom: 2px;">
        ${factorHtml}
      </div>

      ${renderFooterStrip(12, `Part ${era.partNum} Chronology & Factor Matrix • Builds straight into your Q4 Essay on pp. 13–14`)}
    </div>
  </div>`;
}

// ============================================================================
// PAGES 13–14 (DEDICATED 2-PAGE SPREAD FOR 16-MARK + 4 SPaG Q4 FACTOR ESSAY)
// ============================================================================
function renderPages13To14Q4Spread(era) {
  const p13 = `
  <div class="page page-container recto-page" id="page-13">
    <div class="page-body-full" style="display: flex; flex-direction: column; height: 100%;">
      <div style="display: flex; justify-content: space-between; align-items: baseline; border-bottom: 2px solid #000000; padding-bottom: 3px; margin-bottom: 5px; flex-shrink: 0;">
        <div style="display: flex; align-items: center; gap: 6px;">
          <span style="background: #000000; color: #ffffff; font-family: 'Inter', sans-serif; font-size: 7.0pt; font-weight: 900; padding: 1.5px 6px; border-radius: 2px; text-transform: uppercase;">Q4 Extended Essay (Part 1 of 2)</span>
          <span style="font-family: 'Inter', sans-serif; font-size: 7.2pt; font-weight: 800; text-transform: uppercase;">AQA Paper 2A &bull; 16 Marks + 4 SPaG (25 Mins)</span>
        </div>
        <span style="font-family: 'Inter', sans-serif; font-size: 7.8pt; font-weight: 900; white-space: nowrap;">
          Mark: <span style="display: inline-block; width: 8mm; border-bottom: 1.2px solid #000000;"></span> / 16 &nbsp; SPaG: <span style="display: inline-block; width: 6mm; border-bottom: 1.2px solid #000000;"></span> / 4
        </span>
      </div>

      <!-- Q4 Prompt -->
      <div style="border-left: 3.5px solid #000000; padding: 3px 9px; margin-bottom: 5px; flex-shrink: 0;">
        <div style="font-family: 'Inter', sans-serif; font-size: 9.0pt; font-weight: 900; line-height: 1.3; color: #000000;">
          Q4. ${esc(era.q4Question)} <span style="white-space: nowrap;">[16 marks + 4 SPaG]</span>
        </div>
      </div>

      <!-- Compact 3-Era x 3-Factor Planning Matrix (Zero Content Giveaways) -->
      <div style="margin-bottom: 5px; flex-shrink: 0;">
        <div style="font-family: 'Inter', sans-serif; font-size: 7.0pt; font-weight: 900; text-transform: uppercase; margin-bottom: 2px;">
          3-Minute Essay Plan: Map evidence across 2+ eras &amp; link how factors enabled one another
        </div>
        <table style="width: 100%; border-collapse: collapse; border: 1.2px solid #000000; font-family: 'Inter', sans-serif; font-size: 7.0pt;">
          <thead>
            <tr style="background: #000000; color: #ffffff; text-transform: uppercase; font-size: 6.5pt;">
              <th style="padding: 3px 5px; width: 28mm; text-align: left; border-right: 1px solid #444;">AQA Factor</th>
              <th style="padding: 3px 5px; text-align: left; border-right: 1px solid #444;">Medieval / Renaissance (c1000–c1800)</th>
              <th style="padding: 3px 5px; text-align: left; border-right: 1px solid #444;">19th-Century Revolution (c1800–c1900)</th>
              <th style="padding: 3px 5px; text-align: left;">Modern Era (c1900–Present)</th>
            </tr>
          </thead>
          <tbody>
            <tr style="border-bottom: 0.9px solid #000000; height: 11.5mm;">
              <td style="padding: 3px 5px; font-weight: 900; border-right: 0.9px solid #000000;">1. ${esc(era.q4NamedFactor)}</td>
              <td style="border-right: 0.9px solid #000000;"></td><td style="border-right: 0.9px solid #000000;"></td><td></td>
            </tr>
            <tr style="border-bottom: 0.9px solid #000000; height: 11.5mm;">
              <td style="padding: 3px 5px; font-weight: 900; border-right: 0.9px solid #000000;">2. ${esc(era.q4Other1)}</td>
              <td style="border-right: 0.9px solid #000000;"></td><td style="border-right: 0.9px solid #000000;"></td><td></td>
            </tr>
            <tr style="height: 11.5mm;">
              <td style="padding: 3px 5px; font-weight: 900; border-right: 0.9px solid #000000;">3. ${esc(era.q4Other2)}</td>
              <td style="border-right: 0.9px solid #000000;"></td><td style="border-right: 0.9px solid #000000;"></td><td></td>
            </tr>
          </tbody>
        </table>
      </div>

      <div style="font-family: 'Inter', sans-serif; font-size: 6.9pt; font-style: italic; color: #000000; margin-bottom: 2px; flex-shrink: 0;">
        <strong>Evaluative Connectives:</strong> Fundamentally &bull; Crucially, however &bull; Interlocking with this &bull; Without this foundation &bull; Weighing all factors across three eras
      </div>

      <!-- Borderless Open Ruled Essay Lines (Page 13) -->
      <div data-auto-lines data-line-height="8.5" style="flex: 1; min-height: 0; display: flex; flex-direction: column; margin-bottom: 2px;"></div>

      ${renderFooterStrip(13, 'Q4 Factor Evaluation Essay (continued on Page 14) • Aim for ~450–550 words across 4 paragraphs')}
    </div>
  </div>`;

  const p14 = `
  <div class="page page-container verso-page" id="page-14">
    <div class="page-body-full" style="display: flex; flex-direction: column; height: 100%;">
      <div style="display: flex; justify-content: space-between; align-items: baseline; border-bottom: 2px solid #000000; padding-bottom: 3px; margin-bottom: 4px; flex-shrink: 0;">
        <span style="font-family: 'Inter', sans-serif; font-size: 7.4pt; font-weight: 900; text-transform: uppercase; letter-spacing: 0.4px;">
          Q4 Extended Essay (Continuation &amp; Final Sustained Judgement)
        </span>
        <span style="font-family: 'Inter', sans-serif; font-size: 7.0pt; font-weight: 700;">
          Link factors explicitly &bull; Check spelling, punctuation &amp; specialist vocabulary (+4 SPaG)
        </span>
      </div>

      <!-- Full-Page Borderless Open Ruled Continuation Lines -->
      <div data-auto-lines data-line-height="8.5" style="flex: 1; min-height: 0; display: flex; flex-direction: column; margin-bottom: 4px;"></div>

      <!-- Concise SPaG & Verdict Checklist -->
      <div style="border-top: 1.3px solid #000000; padding-top: 3px; font-family: 'Inter', sans-serif; font-size: 6.8pt; font-weight: 700; display: flex; justify-content: space-between; flex-shrink: 0;">
        <span>&#9744; Named factor + alternative AQA factor(s) &nbsp; &#9744; 2+ eras covered &nbsp; &#9744; Factors linked directly &nbsp; &#9744; Clear final verdict &nbsp; &#9744; SPaG proofread</span>
        <span>Total: ___ / 20</span>
      </div>

      ${renderFooterStrip(14, `Part ${era.partNum} Q4 Essay Spread Complete • Benchmark against Level 4 WAGOLL in Teacher Mark Scheme`)}
    </div>
  </div>`;

  return p13 + p14;
}

// ============================================================================
// PAGE 15 (RECTO): CLOSED-BOOK CROSS-ERA Q3 CONSOLIDATION CHECK
// ============================================================================
function renderPage15CloseCheck(era) {
  return `
  <div class="page page-container recto-page" id="page-15">
    <div class="page-body-full" style="display: flex; flex-direction: column; height: 100%;">
      <div style="display: flex; justify-content: space-between; align-items: baseline; border-bottom: 2px solid #000000; padding-bottom: 3px; margin-bottom: 5px; flex-shrink: 0;">
        <div>
          <span style="background: #000000; color: #ffffff; font-family: 'Inter', sans-serif; font-size: 7.0pt; font-weight: 900; padding: 1.5px 6px; border-radius: 2px; text-transform: uppercase;">Closed-Book Topic Check</span>
          <span style="font-family: 'Inter', sans-serif; font-size: 7.2pt; font-weight: 800; text-transform: uppercase; margin-left: 6px;">AQA Paper 2A &bull; Q3 Cross-Era Comparison (8 Marks)</span>
        </div>
        <span style="font-family: 'Inter', sans-serif; font-size: 8.2pt; font-weight: 900; white-space: nowrap;">
          Mark: <span style="display: inline-block; width: 9mm; border-bottom: 1.2px solid #000000;"></span> / 8
        </span>
      </div>

      <div style="border-left: 3.5px solid #000000; padding: 3px 9px; margin-bottom: 5px; flex-shrink: 0;">
        <div style="font-family: 'Inter', sans-serif; font-size: 9.0pt; font-weight: 900; line-height: 1.3; color: #000000;">
          Q3. ${esc(era.q3CloseQuestion)} <span style="white-space: nowrap;">[8 marks]</span>
        </div>
        <div style="font-family: 'Inter', sans-serif; font-size: 7.0pt; font-style: italic; margin-top: 2px;">
          Closed-book conditions (10 minutes): Identify two explicit comparisons and anchor each in the wider historical context of both periods.
        </div>
      </div>

      <!-- Borderless Open Ruled Lines -->
      <div data-auto-lines data-line-height="8.5" style="flex: 1; min-height: 0; display: flex; flex-direction: column; margin-bottom: 5px;"></div>

      <!-- Green-Pen Improvement Box -->
      <div style="border-top: 1.5px solid #000000; padding-top: 4px; flex-shrink: 0;">
        <div style="font-family: 'Inter', sans-serif; font-size: 7.4pt; font-weight: 900; text-transform: uppercase; margin-bottom: 2px;">
          Green-Pen Upgrade (DIRT): Rewrite one sentence below adding a sharper date, name, or contextual link
        </div>
        <div style="height: 8.5mm; border-bottom: 0.9px solid #000000;"></div>
        <div style="height: 8.5mm; border-bottom: 0.9px solid #000000;"></div>
        <div style="height: 8.5mm; border-bottom: 0.9px solid #000000;"></div>
      </div>

      ${renderFooterStrip(15, `Part ${era.partNum} Closed-Book Consolidation • Record scores on Back Cover (Page 16)`)}
    </div>
  </div>`;
}

// ============================================================================
// PAGE 16 (VERSO): DEC 2026 EDITORIAL BACK COVER (CLONED FROM WESTERN FRONT P28)
// ============================================================================
function renderPage16BackCover(era) {
  const unitHubQr = generateQrSvg(`${HUB_BASE}/?view=lessons&unit=aqa_health_people`);

  const lessonCardsHtml = era.lessonIndices
    .map((li, i) => {
      const l = UNIT_DATA.lessons[li];
      const cleanTitle = l.title.replace(/^KT\s*\d+\.\d+:\s*/i, '');
      const spreadStart = 4 + i * 2;
      const qrSvg = generateQrSvg(`${HUB_BASE}/?unit=aqa_health_people&lesson=${l.id}&quiz=true&count=10`);
      const qLabel = era.rectoPick[i] === 'q1' ? 'Q1 Utility' : era.rectoPick[i] === 'q2' ? 'Q2 Signif.' : 'Q3 Compare';

      return `
      <div style="display: flex; align-items: center; gap: 9px; border: 1.2px solid #cbd5e1; border-left: 3.5px solid #0f284e; border-radius: 3.5px; padding: 5px 8px; background: #ffffff;">
        <div style="flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 3px;">
          <div style="display: flex; justify-content: space-between; align-items: center; gap: 6px;">
            <div style="display: flex; align-items: center; gap: 5px; min-width: 0;">
              <span style="background: #0f284e; color: #ffffff; font-family: 'Inter', sans-serif; font-size: 7.2pt; font-weight: 900; padding: 1px 6px; border-radius: 2px; flex-shrink: 0;">${esc(l.prefix)}</span>
              <span style="font-family: 'Inter', sans-serif; font-size: 8.5pt; font-weight: 800; color: #0f172a; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;">${esc(cleanTitle)}</span>
              <span style="font-family: 'Inter', sans-serif; font-size: 6.9pt; font-weight: 700; color: #475569; background: #f1f5f9; padding: 1px 5px; border-radius: 2px; flex-shrink: 0;">pp. ${spreadStart}&ndash;${spreadStart + 1}</span>
            </div>
            <div style="display: flex; gap: 8px; font-family: 'Inter', sans-serif; font-size: 7.0pt; font-weight: 700; color: #334155; flex-shrink: 0;">
              <span>Set: <span style="display: inline-block; width: 12mm; border-bottom: 0.9px solid #64748b; height: 8px;"></span></span>
              <span>Due: <span style="display: inline-block; width: 12mm; border-bottom: 0.9px solid #64748b; height: 8px;"></span></span>
            </div>
          </div>
          <div style="display: flex; align-items: center; justify-content: space-between; background: #f8fafc; border-top: 0.9px solid #cbd5e1; border-bottom: 0.9px solid #cbd5e1; padding: 3.5px 8px; font-family: 'Inter', sans-serif;">
            <div style="display: flex; align-items: baseline; gap: 4px; font-size: 7.1pt;"><span style="font-weight: 800; text-transform: uppercase; color: #0f284e; font-size: 6.5pt;">Do Now</span><span style="font-weight: 800; color: #0f172a; min-width: 9mm; text-align: right;">/ 10</span></div>
            <div style="width: 1px; height: 10px; background: #cbd5e1;"></div>
            <div style="display: flex; align-items: baseline; gap: 4px; font-size: 7.1pt;"><span style="font-weight: 800; text-transform: uppercase; color: #0f284e; font-size: 6.5pt;">${qLabel}</span><span style="font-weight: 800; color: #0f172a; min-width: 8mm; text-align: right;">/ 8</span></div>
            <div style="width: 1px; height: 10px; background: #cbd5e1;"></div>
            <div style="display: flex; align-items: baseline; gap: 4px; font-size: 7.1pt;"><span style="font-weight: 800; text-transform: uppercase; color: #0f284e; font-size: 6.5pt;">Vocab</span><span style="font-weight: 800; color: #0f172a; min-width: 9mm; text-align: right;">/ 10</span></div>
            <div style="width: 1px; height: 10px; background: #cbd5e1;"></div>
            <div style="display: flex; align-items: baseline; gap: 4px; font-size: 7.1pt;"><span style="font-weight: 800; text-transform: uppercase; color: #b91c1c; font-size: 6.5pt;">10-Q Quiz</span><span style="font-weight: 800; color: #0f172a; min-width: 9mm; text-align: right;">/ 10</span></div>
          </div>
        </div>
        <div style="width: 15.5mm; flex-shrink: 0; display: flex; flex-direction: column; align-items: center; justify-content: center; border-left: 1px dashed #cbd5e1; padding-left: 6px;">
          <div style="width: 12.5mm; height: 12.5mm; padding: 1px; border: 1px solid #0f284e; background: #ffffff;">${qrSvg}</div>
          <div style="font-family: 'Inter', sans-serif; font-size: 5.2pt; font-weight: 900; letter-spacing: 0.3px; color: #0f284e; margin-top: 1.5px; text-align: center;">10-Q QUIZ</div>
        </div>
      </div>`;
    })
    .join('\n');

  const anchorDatesHtml = era.anchorDates
    .map(
      (d) => `
      <div style="display: flex; align-items: baseline; gap: 6px; font-family: 'Inter', sans-serif; font-size: 7.5pt; line-height: 1.22;">
        <span style="background: #f1f5f9; border: 0.9px solid #0f284e; color: #0f284e; font-weight: 900; font-size: 6.7pt; padding: 0.5px 5px; border-radius: 2px; white-space: nowrap; flex-shrink: 0;">${esc(d.date)}</span>
        <span style="color: #1e293b; font-weight: 600;">${esc(d.event)}</span>
      </div>`,
    )
    .join('\n');

  const openLines = (n) =>
    Array.from({ length: n })
      .map(() => `<div style="height: 8.0mm; border-bottom: 0.85px solid #475569;"></div>`)
      .join('');

  return `
  <div class="page page-container verso-page" id="page-16" data-department-name="The History Department">
    <div class="page-body-full" style="display: flex; flex-direction: column; justify-content: space-between; height: 100%; font-family: 'Inter', sans-serif; color: #0f172a;">
      <div>
        <!-- Editorial Header Masthead -->
        <div style="display: flex; justify-content: space-between; align-items: flex-end; border-bottom: 2.5px solid #0f284e; padding-bottom: 4px; margin-bottom: 6px;">
          <div>
            <div style="font-size: 7.5pt; font-weight: 800; letter-spacing: 0.9px; text-transform: uppercase; color: #b91c1c; margin-bottom: 1.5px;">
              Part ${era.partNum} (${esc(era.period)}) &bull; Progress, Homework &amp; Home Revision
            </div>
            <h1 style="font-family: 'Playfair Display', Georgia, serif; font-size: 15.5pt; font-weight: 900; color: #0f284e; margin: 0; line-height: 1.06;">
              ${esc(era.title)}
            </h1>
          </div>
          <div style="text-align: right;">
            <div style="font-size: 9.8pt; font-weight: 900; letter-spacing: 0.8px; text-transform: uppercase; color: #0f284e;">
              <span class="school-brand-target">The History Department</span>
            </div>
            <div style="font-size: 7.5pt; font-weight: 600; color: #475569;">
              The History Revision Hub &bull; AQA GCSE (8145/2A/A)
            </div>
          </div>
        </div>

        <!-- Pupil Identity Strip (Clean Open Layout — Zero Outer Box) -->
        <div style="display: grid; grid-template-columns: 2.2fr 1fr 0.9fr 0.9fr; gap: 12px; padding: 4px 0 6px 0; margin-bottom: 6px;">
          <div style="display: flex; align-items: baseline; gap: 6px; font-size: 8.0pt; font-weight: 800; text-transform: uppercase; color: #0f284e;"><span>Name:</span><span style="flex: 1; border-bottom: 1px solid #64748b; height: 11px;"></span></div>
          <div style="display: flex; align-items: baseline; gap: 6px; font-size: 8.0pt; font-weight: 800; text-transform: uppercase; color: #0f284e;"><span>Class:</span><span style="flex: 1; border-bottom: 1px solid #64748b; height: 11px;"></span></div>
          <div style="display: flex; align-items: baseline; gap: 6px; font-size: 8.0pt; font-weight: 800; text-transform: uppercase; color: #0f284e;"><span>Target:</span><span style="flex: 1; border-bottom: 1px solid #64748b; height: 11px;"></span></div>
          <div style="display: flex; align-items: baseline; gap: 6px; font-size: 8.0pt; font-weight: 800; text-transform: uppercase; color: #0f284e;"><span>CWA:</span><span style="flex: 1; border-bottom: 1px solid #64748b; height: 11px;"></span></div>
        </div>

        <!-- Section 1: 4 Lesson Progress Cards -->
        <div style="display: flex; justify-content: space-between; align-items: baseline; margin-bottom: 4px;">
          <h2 style="font-size: 8.6pt; font-weight: 900; text-transform: uppercase; letter-spacing: 0.55px; color: #0f284e; margin: 0;">
            Lesson Progress &amp; Home Quiz Tracker
          </h2>
          <span style="font-size: 7.5pt; font-weight: 600; color: #475569;">
            Scan any QR on a phone for a 2-minute 10-question quiz &amp; Quick Story
          </span>
        </div>
        <div style="display: flex; flex-direction: column; gap: 6px; margin-bottom: 8px;">
          ${lessonCardsHtml}
        </div>
      </div>

      <!-- Section 2: Whole-Topic Teacher Feedback & Green-Pen Action (DIRT) -->
      <div style="border: 1.3px solid #0f284e; border-radius: 4px; overflow: hidden; margin-bottom: 8px; flex: 1; min-height: 0; display: flex; flex-direction: column;">
        <div style="background: #0f284e; color: #ffffff; padding: 4.5px 10px; display: flex; justify-content: space-between; align-items: center; flex-shrink: 0;">
          <span style="font-size: 8.0pt; font-weight: 900; letter-spacing: 0.5px; text-transform: uppercase;">
            Whole-Topic Teacher Feedback &amp; Green-Pen Action (DIRT)
          </span>
          <div style="display: flex; gap: 14px; font-size: 7.5pt; font-weight: 800;">
            <span>Q4 Essay: <span style="display: inline-block; width: 10mm; border-bottom: 1px solid rgba(255,255,255,0.85); margin-left: 3px;"></span> / 20</span>
            <span>Q3 Check: <span style="display: inline-block; width: 8mm; border-bottom: 1px solid rgba(255,255,255,0.85); margin-left: 3px;"></span> / 8</span>
            <span>Grade: <span style="display: inline-block; width: 10mm; border-bottom: 1px solid rgba(255,255,255,0.85); margin-left: 3px;"></span></span>
          </div>
        </div>
        <div style="padding: 6px 10px; display: flex; flex-direction: column; justify-content: flex-start; gap: 6px; flex: 1; min-height: 0;">
          <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 14px;">
            <div>
              <div style="font-size: 7.5pt; font-weight: 900; text-transform: uppercase; color: #0f284e; margin-bottom: 1px;">What Went Well (WWW)</div>
              ${openLines(3)}
            </div>
            <div>
              <div style="font-size: 7.5pt; font-weight: 900; text-transform: uppercase; color: #b91c1c; margin-bottom: 1px;">Priority Next Step (EBI)</div>
              ${openLines(3)}
            </div>
          </div>
          <div>
            <div style="font-size: 7.5pt; font-weight: 900; text-transform: uppercase; color: #0f284e; margin-bottom: 1px;">Pupil Green-Pen Response (How I will sharpen my next AQA Paper 2A answer)</div>
            ${openLines(4)}
          </div>
          <div style="display: grid; grid-template-columns: 1.2fr 1.2fr 0.7fr; gap: 12px; margin-top: auto; padding-top: 4px; border-top: 1px dashed #cbd5e1; font-size: 7.5pt; font-weight: 800; color: #334155; text-transform: uppercase;">
            <div style="display: flex; align-items: baseline; gap: 5px;"><span>Teacher:</span><span style="flex: 1; border-bottom: 1px solid #475569; height: 10px;"></span></div>
            <div style="display: flex; align-items: baseline; gap: 5px;"><span>Parent / Carer Sign:</span><span style="flex: 1; border-bottom: 1px solid #475569; height: 10px;"></span></div>
            <div style="display: flex; align-items: baseline; gap: 5px;"><span>Date:</span><span style="flex: 1; border-bottom: 1px solid #475569; height: 10px;"></span></div>
          </div>
        </div>
      </div>

      <div>
        <!-- Section 3: Six Anchor Dates to Know Cold -->
        <div style="border-top: 1.8px solid #0f284e; padding: 5px 0 4px 0; margin-bottom: 6px;">
          <div style="font-size: 7.6pt; font-weight: 900; text-transform: uppercase; letter-spacing: 0.5px; color: #0f284e; margin-bottom: 4.5px; display: flex; justify-content: space-between; align-items: baseline;">
            <span>Part ${era.partNum} (${esc(era.period)}) &bull; Six Anchor Dates to Know Cold</span>
            <span style="font-weight: 600; text-transform: none; letter-spacing: 0; color: #64748b; font-size: 7.5pt;">Cover the events and test yourself from the dates</span>
          </div>
          <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 4px 12px;">
            ${anchorDatesHtml}
          </div>
        </div>

        <!-- Section 4: Calm Parent & Home Revision Banner + AQA Non-Endorsement Notice -->
        <div style="display: flex; align-items: center; justify-content: space-between; gap: 10px; background: #f8fafc; border: 1.2px solid #0f284e; border-left: 4px solid #b91c1c; border-radius: 3.5px; padding: 5.5px 10px; margin-bottom: 4px;">
          <div style="flex: 1;">
            <div style="font-size: 7.6pt; font-weight: 900; text-transform: uppercase; color: #0f284e; margin-bottom: 1.5px;">How Parents &amp; Carers Can Help in 5 Minutes a Week</div>
            <p style="font-size: 7.5pt; line-height: 1.26; color: #334155; margin: 0;">Point any phone camera at a lesson QR above to open a <strong>10-question retrieval quiz</strong>, <strong>Quick Story sheet</strong>, and <strong>key-term flashcards</strong> &mdash; no login needed. Independent resource aligned to AQA 8145/2A/A &bull; <strong>Not endorsed by AQA</strong>.</p>
          </div>
          <div style="display: flex; align-items: center; gap: 7px; flex-shrink: 0; padding-left: 10px; border-left: 1px solid #cbd5e1;">
            <div style="text-align: right; font-size: 7.5pt; line-height: 1.2; color: #0f284e;">
              <strong style="display: block; font-size: 7.5pt; text-transform: uppercase;">Full Course Hub</strong>
              Stories &bull; Sources &bull; Quizzes<br/>
              historyrevisionhub.co.uk
            </div>
            <div style="width: 14.5mm; height: 14.5mm; border: 1px solid #0f284e; padding: 1.5px; background: #ffffff;">${unitHubQr}</div>
          </div>
        </div>

        ${renderFooterStrip(16, `${era.quipFooter} • Not endorsed by AQA`, true)}
      </div>
    </div>
  </div>`;
}

function buildEraWorkbookHtml(era) {
  let spreadsHtml = '';
  era.lessonIndices.forEach((li, localIdx) => {
    const versoPage = 4 + localIdx * 2;
    const rectoPage = versoPage + 1;
    spreadsHtml += renderEnquiryVerso(era, li, localIdx, versoPage);
    spreadsHtml += renderEnquiryRecto(era, li, localIdx, rectoPage);
  });

  return `<!DOCTYPE html>
<html lang="en-GB">
<head>
  <meta charset="UTF-8">
  <title>Britain: Health &amp; the People — Part ${era.partNum}: ${esc(era.title)} | Pupil Workbook</title>
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;600;700;800;900&family=Playfair+Display:ital,wght@0,700;0,900;1,700&display=swap" rel="stylesheet">
  ${WORKBOOK_CSS}
</head>
<body>
  ${renderPage1Cover(era)}
  ${renderMindmapSpread(era)}
  ${spreadsHtml}
  ${renderPage12Workout(era)}
  ${renderPages13To14Q4Spread(era)}
  ${renderPage15CloseCheck(era)}
  ${renderPage16BackCover(era)}

  <script>
    function autoFillWritingLines() {
      document.querySelectorAll('[data-auto-lines]').forEach(function (el) {
        el.innerHTML = '';
        var availablePx = el.clientHeight;
        var lineHMm = parseFloat(el.dataset.lineHeight || '8.5');
        var lineHPx = lineHMm * (96 / 25.4);
        var count = Math.max(2, Math.floor(availablePx / lineHPx));
        var workedCue = el.dataset.workedCue || '';
        var workedNote = el.dataset.workedNote || '';
        var rows = [];
        for (var i = 0; i < count; i++) {
          if (i === 0 && workedNote) {
            rows.push(
              '<div class="task-line" style="flex: 1; min-height: 0; border-bottom: 1.0px solid #000000; box-sizing: border-box; display: flex; align-items: flex-end; padding-bottom: 2px; font-family: Inter, sans-serif; font-style: italic; color: #404040;">' +
                '<span style="width: 16mm; flex-shrink: 0; padding: 0 2.5px 0 0; font-size: 6.0pt; font-weight: 800; color: #000000; white-space: nowrap; overflow: hidden;">' +
                workedCue +
                '</span>' +
                '<span style="flex: 1; padding: 0 6px; font-size: 7.0pt; font-weight: 600; white-space: nowrap; overflow: hidden;">' +
                workedNote +
                '</span></div>',
            );
          } else {
            rows.push(
              '<div class="task-line" style="flex: 1; min-height: 0; border-bottom: 1.0px solid #000000; box-sizing: border-box;"></div>',
            );
          }
        }
        el.innerHTML = rows.join('');
      });
    }
    window.addEventListener('DOMContentLoaded', autoFillWritingLines);
    if (document.readyState !== 'loading') autoFillWritingLines();
  </script>
</body>
</html>`;
}

async function main() {
  console.log('======================================================================');
  console.log('📘 COMPILING 4 x 16-PAGE DEC 2026 GOLD-STANDARD ERA WORKBOOKS (8145/2A/A)');
  console.log('======================================================================\n');

  const pubUnitDir = path.join(ROOT, 'public', 'units', 'aqa_health_people');
  const rootUnitDir = path.join(ROOT, 'units', 'aqa_health_people');
  const pdfDir = path.join(ROOT, 'public', 'pdfs');
  fs.mkdirSync(pubUnitDir, { recursive: true });
  fs.mkdirSync(rootUnitDir, { recursive: true });
  fs.mkdirSync(pdfDir, { recursive: true });
  fs.mkdirSync(SCRATCH_PREVIEWS, { recursive: true });

  const chromePath =
    process.env.PUPPETEER_EXECUTABLE_PATH ||
    (fs.existsSync('C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe')
      ? 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe'
      : undefined);

  const browser = await puppeteer.launch({
    headless: true,
    executablePath: chromePath,
    args: ['--no-sandbox', '--disable-setuid-sandbox', '--allow-file-access-from-files', '--font-render-hinting=none'],
  });

  try {
    for (const era of ERA_WORKBOOKS) {
      const html = buildEraWorkbookHtml(era);
      const htmlFile = `pupil_workbook_${era.slug}.html`;
      const pubHtmlPath = path.join(pubUnitDir, htmlFile);
      const rootHtmlPath = path.join(rootUnitDir, htmlFile);
      fs.writeFileSync(pubHtmlPath, html, 'utf8');
      fs.writeFileSync(rootHtmlPath, html, 'utf8');

      const page = await browser.newPage();
      await page.setViewport({ width: 1200, height: 1697, deviceScaleFactor: 2 });
      await page.goto('file://' + pubHtmlPath.replace(/\\/g, '/'), { waitUntil: ['load', 'networkidle0'] });
      await page.evaluateHandle('document.fonts.ready');
      await page.evaluate(() => {
        if (typeof autoFillWritingLines === 'function') autoFillWritingLines();
      });
      await new Promise((r) => setTimeout(r, 400));

      // Verify 0px overflow on every single page in DOM
      const overflowReport = await page.evaluate(() => {
        const pages = Array.from(document.querySelectorAll('.page'));
        return pages.map((p, idx) => ({
          page: idx + 1,
          vOver: Math.max(0, Math.round(p.scrollHeight - p.clientHeight)),
          hOver: Math.max(0, Math.round(p.scrollWidth - p.clientWidth)),
        }));
      });
      const bad = overflowReport.filter((r) => r.vOver > 0 || r.hOver > 0);
      if (bad.length > 0) {
        throw new Error(`Overflow detected in ${era.slug} workbook: ${JSON.stringify(bad)}`);
      }

      // Save key page PNGs for visual screenshot inspection
      const previewPages = era.slug === 'medieval' ? [1, 4, 5, 13, 16] : [1, 5, 16];
      for (const pNum of previewPages) {
        const el = await page.$('#page-' + pNum);
        if (el) {
          await el.screenshot({
            path: path.join(SCRATCH_PREVIEWS, `wb_${era.slug}_p${String(pNum).padStart(2, '0')}.png`),
          });
        }
      }

      const pdfPath = path.join(pdfDir, `aqa_health_people_pupil_workbook_${era.slug}.pdf`);
      await page.pdf({
        path: pdfPath,
        format: 'A4',
        printBackground: true,
        preferCSSPageSize: true,
        margin: { top: 0, right: 0, bottom: 0, left: 0 },
      });
      await page.close();

      // Strict Skia pdf-parse page count gate
      const parsed = await pdfParse(fs.readFileSync(pdfPath));
      if (parsed.numpages !== TOTAL_PAGES) {
        throw new Error(`Skia page count mismatch on ${era.slug} workbook: expected ${TOTAL_PAGES}, got ${parsed.numpages}`);
      }

      // Run repo strict overflow checker
      execSync(`node scripts/check_overflows.cjs "${pubHtmlPath}" --strict`, { cwd: ROOT, stdio: 'pipe' });

      const mb = (fs.statSync(pdfPath).size / (1024 * 1024)).toFixed(2);
      console.log(`✅ Verified Era Workbook [${era.slug}]: ${parsed.numpages}/${TOTAL_PAGES}p, 0px overflow (${mb} MB) -> ${pdfPath}`);
    }
  } finally {
    await browser.close();
  }
}

if (require.main === module) {
  main().catch((err) => {
    console.error(err);
    process.exit(1);
  });
}

module.exports = { ERA_WORKBOOKS, main };
