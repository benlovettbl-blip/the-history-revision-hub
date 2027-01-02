/**
 * scripts/render_aqa_health_people_era_textbooks.cjs
 *
 * Compiles 4 x 12-Page Pure Narrative Era Classroom Textbooks for AQA GCSE 8145/2A/A:
 * Britain: Health and the People, c1000 to the Present Day
 *   1. public/pdfs/aqa_health_people_textbook_medieval.pdf     (Part 1: c1000–c1500, 12p)
 *   2. public/pdfs/aqa_health_people_textbook_renaissance.pdf  (Part 2: c1500–c1800, 12p)
 *   3. public/pdfs/aqa_health_people_textbook_nineteenth.pdf   (Part 3: c1800–c1900, 12p)
 *   4. public/pdfs/aqa_health_people_textbook_modern.pdf       (Part 4: c1900–Present, 12p)
 *
 * Uses `compile_master_textbook.cjs` (`12p_4spreads`) via in-memory registration ONLY
 * (ZERO edits to shared Hub files!). Strictly verifies 12/12 physical pages via `pdf-parse`.
 */
const fs = require('fs');
const path = require('path');
const puppeteer = require('puppeteer');
const pdfParse = require('pdf-parse');
const { TEXTBOOK_UNIT_REGISTRY } = require('./components/master_textbook_registry.cjs');
const { compileUnit } = require('./compile_master_textbook.cjs');

const ROOT_DIR = path.resolve(__dirname, '..');
const SCRATCH_PREVIEWS =
  'C:\\Users\\fives\\.gemini\\antigravity\\brain\\ea0aa66f-028e-4922-a94a-44855930614f\\scratch\\print_previews';

function loadUnitData() {
  return JSON.parse(fs.readFileSync(path.join(ROOT_DIR, 'data', 'aqa_health_people.json'), 'utf8'));
}

const ERA_CONFIGS = [
  {
    key: 'aqa_health_people_medieval',
    slug: 'medieval',
    partNum: 1,
    editionId: 'medieval',
    lessonIndices: [0, 1, 2, 3],
    period: 'c1000–c1500',
    accent: '#92400e',
    accentDark: '#78350f',
    accentSoft: '#fef3c7',
    accentTint: '#fffbeb',
    secondary: '#1e3a5f',
    coverTitle: 'Medicine Stands Still',
    coverSubtitle: 'Four Humours, Islamic Scholarship, Barber-Surgeons, Monastic Hygiene & the 1348 Black Death',
    heroImage: '/images/aqa_health_people/cover_era1_medieval.jpg',
    heroCaption: 'Medieval infirmary ward tended by religious sisters—capturing the medieval principle of "care, not cure" (Public Domain).',
    synopsis:
      'Explore why ancient Greek and Roman ideas—Hippocrates’s Four Humours and Galen’s Theory of Opposites—dominated medieval British medicine under Church authority, how Islamic scholars and John of Arderne advanced practical healing, why monasteries outstripped towns in hygiene, and how Britain faced the 1348 Black Death.',
    milestones: [
      { date: 'c1000–1500', stage: 'Enquiry 1', title: 'Supernatural Faith, Astrology & Four Humours', desc: 'Church teaching linked sin to illness while university physicians trusted Hippocrates, Galen, urine charts, and Zodiac Man diagrams.' },
      { date: 'c1025–1250', stage: 'Enquiry 2', title: 'Islamic Medicine & Surgical Scholarship', desc: 'Rhazes separated smallpox from measles, Avicenna wrote the Canon of Medicine, and Abulcasis illustrated 200 surgical tools and catgut.' },
      { date: '1123', stage: 'Enquiry 3', title: 'St Bartholomew’s & 1,100 Christian Hospitals', desc: 'Monks and nuns built over 1,100 English hospices offering clean beds, broth, and daily Mass—"care, not cure"—while isolating lepers.' },
      { date: 'c1165', stage: 'Enquiry 3', title: 'Canterbury Priory Monastic Waterworks Plan', desc: 'Wealthy abbeys engineered lead conduits, settling tanks, lavatorium washrooms, and flushing rere-dorters far cleaner than medieval towns.' },
      { date: 'c1260s', stage: 'Enquiry 3', title: 'Church Orthodoxy & Roger Bacon Imprisoned', desc: 'Because Galen fitted belief in one Creator, universities taught his anatomy unchallenged and jailed English friar Roger Bacon for urging experiments.' },
      { date: '1348–1350', stage: 'Enquiry 4', title: 'The Black Death Kills 30–40% of Britain', desc: 'Landing at Melcombe Regis in June 1348, bubonic and pneumonic plague sparked flagellants, posies, 40-day quarantine, and higher peasant wages.' },
      { date: '1376', stage: 'Enquiry 2', title: 'John of Arderne Publishes English Practica', desc: 'Hundred Years’ War surgeon John of Arderne brewed painkilling ointment, achieved 50%+ fistula survival, and co-founded the Guild of Surgeons.' },
      { date: '1388', stage: 'Enquiry 3', title: 'Parliament Passes the Statute of Cambridge', desc: 'Following Edward III’s 1349 writ, Parliament fined urban river polluters—yet weak local taxes and miasma beliefs limited lasting enforcement.' },
    ],
    figIdx: [0, 1, 2],
    extraFigures: [
      { name: 'John of Arderne (1307–1392)', role: 'English Medieval Surgeon', detail: 'Hundred Years’ War surgeon who wrote the Practica, brewed pain-relieving ointment, achieved 50%+ fistula survival, and co-founded the Guild of Surgeons.' },
      { name: 'Rhazes & Abulcasis', role: 'Islamic Medical Pioneers', detail: 'Baghdad clinician Rhazes distinguished smallpox from measles while Cordoba surgeon Abulcasis illustrated 200 surgical tools and introduced catgut stitches.' },
    ],
  },
  {
    key: 'aqa_health_people_renaissance',
    slug: 'renaissance',
    partNum: 2,
    editionId: 'renaissance',
    lessonIndices: [4, 5, 6, 7],
    period: 'c1500–c1800',
    accent: '#1d4ed8',
    accentDark: '#1e3a8a',
    accentSoft: '#dbeafe',
    accentTint: '#eff6ff',
    secondary: '#92400e',
    coverTitle: 'The Beginnings of Change',
    coverSubtitle: 'Vesalius, Paré, Harvey, the 1665 Great Plague, Voluntary Hospitals, John Hunter & Edward Jenner',
    heroImage: '/images/aqa_health_people/cover_unit_health_people.jpg',
    heroCaption: 'Rembrandt van Rijn, The Anatomy Lesson of Dr Nicolaes Tulp (1632)—emblem of Renaissance direct human observation (Public Domain).',
    synopsis:
      'Trace how Gutenberg’s printing press and the Royal Society enabled Vesalius, Ambroise Paré, and William Harvey to shatter Galenic authority; weigh 1665 Great Plague continuity against Enlightenment voluntary hospitals and John Hunter’s scientific surgery; and evaluate Edward Jenner’s 1796 smallpox vaccine.',
    milestones: [
      { date: '1536', stage: 'Enquiry 1', title: 'Ambroise Paré’s Battlefield Ointment & Ligatures', desc: 'Running out of boiling oil by chance at Turin, Paré improvised soothing rose-oil ointment, tied arteries with silk ligatures, and designed prosthetics.' },
      { date: '1543', stage: 'Enquiry 1', title: 'Andreas Vesalius Publishes Fabric of the Human Body', desc: 'Dissecting human corpses at Padua, Vesalius printed sharp Renaissance woodcuts exposing over 300 mistakes in Galen’s animal-based anatomy.' },
      { date: '1628', stage: 'Enquiry 1', title: 'William Harvey Proves Circulation of Blood', desc: 'Using vein-valve experiments and measurement in De Motu Cordis, Harvey proved the heart pumped one fixed blood supply in a closed loop.' },
      { date: '1660', stage: 'Enquiry 1', title: 'Founding of London’s Royal Society', desc: 'Chartered by Charles II under "Nullius in verba," the Royal Society published Philosophical Transactions and backed Hooke’s Micrographia.' },
      { date: '1665', stage: 'Enquiry 2', title: 'Great Plague of London & Lord Mayor’s Orders', desc: 'Killing up to 100,000, the 1665 plague showed miasma continuity (beak masks) alongside far stricter 40-day red-cross quarantine and crowd bans.' },
      { date: '1724–1741', stage: 'Enquiry 2', title: 'Voluntary Hospitals: Guy’s & Coram’s Foundling', desc: 'Philanthropic donors built Guy’s Hospital (1724) and Thomas Coram’s Foundling Hospital (1741), shifting care from prayer to cure and ward teaching.' },
      { date: '1745–1785', stage: 'Enquiry 3', title: 'Company of Surgeons & John Hunter’s 1785 Operation', desc: 'Surgeons split from barbers in 1745; John Hunter saved a coachman’s leg through animal-experiment logic, collected 14,000 specimens, and mentored Jenner.' },
      { date: '1796–1853', stage: 'Enquiry 4', title: 'Edward Jenner’s Cowpox Vaccine & Compulsory Law', desc: 'Replacing Montagu’s risky live inoculation, Jenner vaccinated James Phipps (1796); despite Gillray’s satire, Parliament made infant vaccination compulsory in 1853.' },
    ],
    figIdx: [3, 4, 5, 6, 7, 8],
  },
  {
    key: 'aqa_health_people_nineteenth',
    slug: 'nineteenth',
    partNum: 3,
    editionId: 'nineteenth',
    lessonIndices: [8, 9, 10, 11],
    period: 'c1800–c1900',
    accent: '#047857',
    accentDark: '#065f46',
    accentSoft: '#d1fae5',
    accentTint: '#ecfdf5',
    secondary: '#1e3a5f',
    coverTitle: 'A Revolution in Medicine',
    coverSubtitle: 'Simpson, Lister, Aseptic Theatres, Pasteur, Koch, Ehrlich, John Snow, Bazalgette & the 1875 Health Act',
    heroImage: '/images/aqa_health_people/cover_era3_nineteenth.jpg',
    heroCaption: 'Robert Liston performing Britain’s first public operation using ether anaesthetic in London, December 1846 (Wellcome Collection, CC BY 4.0).',
    synopsis:
      'Examine the nineteenth century’s triple medical revolution: James Simpson’s chloroform, Joseph Lister’s carbolic acid, and sterile aseptic theatres conquering surgical pain and sepsis; Pasteur, Koch, and Ehrlich proving Germ Theory; and Chadwick, John Snow, Bazalgette, and Disraeli ending laissez-faire by 1875.',
    milestones: [
      { date: '1831–1848', stage: 'Enquiry 3', title: 'Cholera, Chadwick’s 1842 Report & Voluntary 1848 Act', desc: 'Back-to-back industrial slums bred deadly cholera; Chadwick linked filth to poor rates, yet Dirty Party resistance closed his Board in 1854.' },
      { date: '1847–1853', stage: 'Enquiry 1', title: 'Simpson’s Chloroform, Snow’s Inhaler & Queen Victoria', desc: 'Chloroform conquered surgical pain after Queen Victoria’s 1853 endorsement, yet deeper cuts with dirty hands triggered the deadly Black Period.' },
      { date: 'Aug 1854', stage: 'Enquiry 3', title: 'Dr John Snow’s Broad Street Pump Spot Map', desc: 'Mapping 500 Soho cholera deaths and running his Grand Experiment, Snow proved cholera spread through sewage-fouled drinking water.' },
      { date: '1858–1865', stage: 'Enquiry 4', title: 'The Great Stink & Joseph Bazalgette’s London Sewers', desc: 'Baking Thames sewage choked Parliament; MPs voted £3 million for Bazalgette’s 83-mile brick interceptor sewers and pumping stations.' },
      { date: '1861', stage: 'Enquiry 2', title: 'Louis Pasteur Publishes Germ Theory', desc: 'Using curved swan-neck flasks, Pasteur proved airborne microbes caused decay—smashing spontaneous generation and inspiring human vaccines.' },
      { date: '1865–1890s', stage: 'Enquiry 1', title: 'Joseph Lister’s Carbolic Acid & Aseptic Theatres', desc: 'Applying Germ Theory cut Glasgow amputation deaths from 46% to 15%, evolving into Bergmann’s steam autoclaves (1886) and Halsted’s rubber gloves (1889).' },
      { date: '1875', stage: 'Enquiry 4', title: 'Compulsory 1875 Public Health Act Ends Laissez-Faire', desc: 'Armed with Germ Theory and 1867 urban working-class votes, Disraeli legally forced every council to supply clean water, sewers, and health officers.' },
      { date: '1876–1909', stage: 'Enquiry 2', title: 'Robert Koch’s Microbes & Paul Ehrlich’s Salvarsan 606', desc: 'Koch isolated anthrax, TB (1882), and cholera (1883) on agar plates; Ehrlich and Hata then crafted Salvarsan 606 (1909) to cure syphilis.' },
    ],
    figIdx: [9, 10, 12, 13, 15, 16],
  },
  {
    key: 'aqa_health_people_modern',
    slug: 'modern',
    partNum: 4,
    editionId: 'modern',
    lessonIndices: [12, 13, 14, 15],
    period: 'c1900–Present',
    accent: '#991b1b',
    accentDark: '#7f1d1d',
    accentSoft: '#fee2e2',
    accentTint: '#fef2f2',
    secondary: '#1e3a5f',
    coverTitle: 'Modern Medicine & the NHS',
    coverSubtitle: 'Penicillin, WWI/WWII Surgery, DNA & Scanners, Liberal Reforms, Beveridge, 1948 NHS & 7 AQA Factors',
    heroImage: '/images/aqa_health_people/cover_era4_modern.jpg',
    heroCaption: 'British wartime laboratory workers purifying penicillin bottles during the Second World War (1944; IWM Public Domain).',
    synopsis:
      'Follow twentieth- and twenty-first-century medicine from Fleming’s 1928 penicillin mould, Florey and Chain, and US wartime mass production through WWI/WWII blood banks and plastic surgery, DNA, CT/MRI scanners, and keyhole robotics—culminating in Liberal Reforms, the 1942 Beveridge Report, Bevan’s 1948 NHS, and modern health campaigns.',
    milestones: [
      { date: '1889–1911', stage: 'Enquiry 3', title: 'Booth, Rowntree, Boer War & Liberal Social Reforms', desc: 'Poverty surveys (28–30%) and 40% unfit Boer recruits prompted Free School Meals (1906), Old Age Pensions (1908), and 1911 National Insurance.' },
      { date: '1914–1918', stage: 'Enquiry 2', title: 'WWI Blood Banks, Mobile X-Rays & Harold Gillies', desc: 'Oswald Robertson chilled citrated blood at Cambrai (1917) while Harold Gillies invented tubed pedicle facial grafts at Sidcup and shell shock gained care.' },
      { date: '1928–1944', stage: 'Enquiry 1', title: 'Fleming, Florey, Chain & 2.3m D-Day Penicillin Doses', desc: 'Chance discovery (1928), Oxford purification (1940), and $80m US wartime loans mass-produced penicillin, launching modern antibiotics.' },
      { date: '1939–1945', stage: 'Enquiry 2', title: 'WWII Plastic Surgery (McIndoe) & Welfare Solidarity', desc: 'Archibald McIndoe rebuilt burned RAF airmen at East Grinstead (Guinea Pig Club) while evacuation, rationing, and free EMS hospitals reshaped welfare hopes.' },
      { date: 'Dec 1942', stage: 'Enquiry 3', title: 'Sir William Beveridge’s 1942 Five Giants Report', desc: 'Selling 600,000 copies, Beveridge declared war on Want, Disease, Ignorance, Squalor, and Idleness—proposing universal cradle-to-the-grave care.' },
      { date: '5 Jul 1948', stage: 'Enquiry 4', title: 'Aneurin Bevan Launches the National Health Service', desc: 'Overcoming 90% BMA doctors’ opposition with private-bed compromises, Bevan opened universal free healthcare—lifting UK life expectancy past 80.' },
      { date: '1953–1971', stage: 'Enquiry 2', title: 'DNA Double Helix (1953), Heart Transplant & CT Scanner', desc: 'Rosalind Franklin’s X-rays unlocked Crick & Watson’s DNA model; Barnard’s 1967 heart transplant, Hounsfield’s 1971 CT scanner, and keyhole robotics followed.' },
      { date: '1968–Present', stage: 'Enquiry 4', title: 'Medicines Safety, MRSA, Smoking Ban & Modern Epidemics', desc: 'After thalidomide forced the 1968 Medicines Act, modern Britain faces £180bn+ NHS costs, MRSA resistance, 2007 smoking bans, sugar tax, and epidemics.' },
    ],
    figIdx: [17, 18, 19],
    extraFigures: [
      { name: 'Sir William Beveridge (1879–1963)', role: 'Architect of Welfare State', detail: 'Author of the bestselling 1942 Beveridge Report identifying the Five Giants (Want, Disease, Ignorance, Squalor, Idleness) that inspired the 1948 NHS.' },
      { name: 'Harold Gillies & Archibald McIndoe', role: 'WWI & WWII Plastic Surgeons', detail: 'Reconstructed severely burned and wounded soldiers and RAF airmen using tubed pedicle skin grafts at Sidcup (WWI) and East Grinstead’s Guinea Pig Club (WWII).' },
    ],
  },
];

function registerEraTextbooksInMemory(unitData) {
  for (const ec of ERA_CONFIGS) {
    const terms = ec.lessonIndices
      .flatMap((li) => unitData.lessons[li].vocab.slice(0, 2))
      .map((v) => ({ term: v.term, def: v.definition }));
    const conciseRole = (raw) => {
      const r = String(raw || '').split(/&|,/)[0].trim();
      if (r.length <= 28) return r;
      const words = r.split(/\s+/);
      let out = '';
      for (const w of words) {
        if ((out + ' ' + w).trim().length > 28) break;
        out = (out + ' ' + w).trim();
      }
      return out || r.slice(0, 28).trim();
    };
    const figures = [
      ...ec.figIdx.map((fi) => {
        const f = unitData.key_individuals[fi];
        return { name: f.name, role: conciseRole(f.role), detail: f.significance };
      }),
      ...(ec.extraFigures || []),
    ].slice(0, 6);

    TEXTBOOK_UNIT_REGISTRY[ec.key] = {
      key: ec.key,
      unitId: 'aqa_health_people',
      editionId: ec.editionId,
      template: '12p_4spreads',
      lessonIndices: ec.lessonIndices,
      htmlNames: [`textbook_${ec.slug}_PUBLISHER.html`, `textbook_${ec.slug}.html`],
      pdfName: `aqa_health_people_textbook_${ec.slug}.pdf`,
      seriesKicker: `AQA GCSE (9–1) HISTORY · PAPER 2A (8145/2A/A) · PART ${ec.partNum}`,
      unitKicker: `BRITAIN: HEALTH & THE PEOPLE · PART ${ec.partNum} (${ec.period})`,
      coverTitle: ec.coverTitle,
      coverSubtitle: ec.coverSubtitle,
      period: ec.period,
      accent: ec.accent,
      accentDark: ec.accentDark,
      accentSoft: ec.accentSoft,
      accentTint: ec.accentTint,
      secondary: ec.secondary,
      heroImage: ec.heroImage,
      heroLayout: 'wide',
      heroFit: 'contain',
      heroBg: '#0f172a',
      heroCaption: ec.heroCaption,
      synopsis: ec.synopsis,
      driveTargets: [],
      desktopSandboxName: null,
      milestonesHeading: `Eight Defining Turning Points of Part ${ec.partNum} (${ec.period})`,
      milestonesSub: ec.coverSubtitle,
      milestones: ec.milestones,
      referencePage: {
        kicker: `SPECIFICATION DOSSIER · KEY INDIVIDUALS & CORE TERMINOLOGY (PART ${ec.partNum})`,
        heading: `Key Historical Figures & Core Concepts (${ec.period})`,
        figures,
        terms,
      },
    };
  }
}

async function main() {
  console.log('======================================================================');
  console.log('📚 COMPILING 4 x 12-PAGE PURE NARRATIVE ERA TEXTBOOKS (AQA 8145/2A/A)');
  console.log('======================================================================\n');

  const unitData = loadUnitData();
  registerEraTextbooksInMemory(unitData);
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
    for (const ec of ERA_CONFIGS) {
      await compileUnit(ec.key, browser);
      const pdfPath = path.join(ROOT_DIR, 'public', 'pdfs', `aqa_health_people_textbook_${ec.slug}.pdf`);
      const parsed = await pdfParse(fs.readFileSync(pdfPath));
      if (parsed.numpages !== 12) {
        throw new Error(`Skia page count mismatch on ${ec.slug} Era Textbook: expected 12, got ${parsed.numpages}`);
      }
      // Save cover + spread PNGs for visual inspection from qa_screenshots before deleting qa dir
      const qaDir = path.join(__dirname, 'qa_screenshots', ec.key);
      if (fs.existsSync(qaDir)) {
        for (const pFile of ['page_01.png', 'page_02.png', 'page_04.png']) {
          const srcPng = path.join(qaDir, pFile);
          if (fs.existsSync(srcPng)) {
            fs.copyFileSync(srcPng, path.join(SCRATCH_PREVIEWS, `tb_${ec.slug}_${pFile}`));
          }
        }
        fs.rmSync(qaDir, { recursive: true, force: true });
      }
      const mb = (fs.statSync(pdfPath).size / (1024 * 1024)).toFixed(2);
      console.log(`✅ Verified Era Textbook [${ec.slug}]: ${parsed.numpages}/12p (${mb} MB) -> ${pdfPath}`);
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

module.exports = { ERA_CONFIGS, main };
