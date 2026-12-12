/**
 * Master Deterministic Digital Unit Compiler for AQA GCSE (9–1) History
 * Paper 2 Section A Option AA (8145/2A/A):
 * Britain: Health and the People, c1000 to the Present Day (`aqa_health_people`)
 *
 * Writes ONLY `aqa_health_people`-scoped files:
 *  - data/aqa_health_people.json
 *  - public/data/aqa_health_people.json
 *  - units/aqa_health_people/data.js
 *  - data/rights/aqa_health_people_rights.json
 */

const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const { KT1_LESSONS } = require('./aqa_health_people_data_kt1.cjs');
const { KT2_LESSONS } = require('./aqa_health_people_data_kt2.cjs');
const { KT3_LESSONS } = require('./aqa_health_people_data_kt3.cjs');
const { KT4_LESSONS } = require('./aqa_health_people_data_kt4.cjs');

const ROOT = path.resolve(__dirname, '..');
const PROVENANCE_BY_ASSET = JSON.parse(
  fs.readFileSync(path.join(ROOT, 'scripts', 'aqa_health_people_provenance.json'), 'utf8'),
);

// Register the 4 deterministic d3-geo Natural Earth Era Atlases
const ATLAS_META = [
  ['aqa_health_people_era_1_medieval.svg', 'Reference Map: Islamic Scholarship, English Medicine & the Black Death (c1000–c1500)', 'c1000–c1500'],
  ['aqa_health_people_era_2_renaissance.svg', 'Reference Map: Renaissance Anatomy, Voluntary Hospitals & Jenner’s Vaccine (c1500–c1800)', 'c1500–c1800'],
  ['aqa_health_people_era_3_nineteenth.svg', 'Reference Map: Anaesthetics, Antiseptics, Cholera & Sanitary Reform in Britain (c1800–c1900)', 'c1800–c1900'],
  ['aqa_health_people_era_4_modern.svg', 'Reference Map: Penicillin, Wartime Surgery, Welfare Surveys & the NHS (c1900–Present)', 'c1900–Present'],
];
for (const [file, title, era] of ATLAS_META) {
  PROVENANCE_BY_ASSET[`/images/aqa_health_people/atlas/${file}`] = {
    artifact_title: title,
    date: `2026 (Historical Era: ${era})`,
    creator: 'The History Revision Hub Cartographic Studio (d3-geo / Natural Earth 1:10m Public Domain Vectors)',
    repository: 'The History Revision Hub Original IP',
    accession_id: file,
    rights_status: 'Original Hub Cartographic IP / Natural Earth Public Domain Vectors (Commercial Use Permitted)',
    source_url: 'https://www.naturalearthdata.com/about/terms-of-use/',
  };
}

function stripHtmlForHash(html) {
  return String(html || '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function computeProseHash(html) {
  return crypto.createHash('sha1').update(stripHtmlForHash(html), 'utf8').digest('hex').slice(0, 10);
}

function phoneticize(term) {
  const map = {
    Miasma: 'my-AZ-muh',
    Cauterisation: 'kaw-ter-eye-ZAY-shun',
    'Rere-dorter': 'REER-dor-ter',
    Lavatorium: 'lav-uh-TOR-ee-um',
    Buboes: 'BYOO-bohz',
    Flagellants: 'FLAJ-uh-lunts',
    'Ambroise Paré': 'ahm-BWAHZ pah-RAY',
    'Cinchona bark': 'sin-KOH-nuh bark',
    'Popliteal aneurysm': 'pop-LIT-ee-ul AN-yoo-riz-um',
    'Laissez-faire': 'LESS-ay FAIR',
    'Joseph Bazalgette': 'JOH-zef BAZ-ul-jet',
    'Aneurin Bevan': 'uh-NYE-rin BEV-un',
    Thalidomide: 'thuh-LID-oh-myde',
    Cyclosporine: 'sy-kloh-SPOR-een',
    Autoclave: 'AW-toh-klayv',
  };
  return map[term] || term;
}

// 20 Multi-Perspective Key Individuals (Islamic, Female, Working-Class Reform, Surgical & Public Health Pioneers)
const KEY_INDIVIDUALS = [
  {
    id: 'aqa_health_people_ki_hippocrates',
    name: 'Hippocrates of Kos',
    role: 'Ancient Greek Physician & Founder of Natural Clinical Medicine',
    lifespan: 'c460–c370 BC',
    entity_type: 'person',
    image: '/images/aqa_health_people/ki_hippocrates.jpg',
    achievements: [
      'Rejected supernatural myths about disease, proposing the natural theory of the Four Humours (blood, phlegm, yellow bile, black bile).',
      'Established bedside clinical observation, urging doctors to record symptoms daily and follow the ethical Hippocratic Oath.',
      'Inspired later clinical reformers including seventeenth-century London doctor Thomas Sydenham ("the English Hippocrates").',
    ],
    significance: 'Moved medicine from pure superstition towards natural observation, though his Four Humours endured long past their scientific usefulness.',
    exam_distinction: 'Separate Hippocrates’s lasting method (clinical observation) from his flawed medieval theory (Four Humours).',
  },
  {
    id: 'aqa_health_people_ki_galen',
    name: 'Claudius Galen of Pergamon',
    role: 'Roman Physician & Unchallenged Authority of Medieval Medicine',
    lifespan: 'AD 129–c216',
    entity_type: 'person',
    image: '/images/aqa_health_people/ki_galen.jpg',
    achievements: [
      'Expanded the Four Humours with the Theory of Opposites and wrote hundreds of influential medical treatises.',
      'Believed one Creator designed the human body, winning medieval Christian Church endorsement for over a thousand years.',
      'Dissected pigs and apes instead of humans, embedding major errors in jawbone, sternum, and heart anatomy until 1543.',
    ],
    significance: 'Gave medieval universities a coherent natural system, yet his Church-protected authority held back anatomical progress for centuries.',
    exam_distinction: 'Explain BOTH why medieval universities revered Galen AND how Vesalius (1543) and Harvey (1628) finally disproved him.',
  },
  {
    id: 'aqa_health_people_ki_avicenna',
    name: 'Avicenna (Ibn Sina)',
    role: 'Persian Polymath, Physician & Author of the Canon of Medicine',
    lifespan: '980–1037',
    entity_type: 'person',
    image: '/images/aqa_health_people/l02_b1_avicenna_ibn_sina.jpg',
    achievements: [
      'Compiled the million-word Canon of Medicine, synthesising Greek and Islamic clinical knowledge and cataloguing 760 drugs.',
      'Described clinical testing of medicines, contagious spread through water and soil, and conditions from diabetes to anorexia.',
      'Translated into Latin at Toledo and Salerno, becoming a core European university textbook at Oxford and Paris until the 1600s.',
    ],
    significance: 'Preserved classical learning while elevating Islamic clinical medicine far ahead of medieval Western Europe.',
    exam_distinction: 'Pair Avicenna with Rhazes (smallpox vs measles) and Abulcasis (200 surgical tools) to showcase Islamic contributions.',
  },
  {
    id: 'aqa_health_people_ki_vesalius',
    name: 'Andreas Vesalius',
    role: 'Renaissance Anatomist & Author of On the Fabric of the Human Body (1543)',
    lifespan: '1514–1564',
    entity_type: 'person',
    image: '/images/aqa_health_people/ki_vesalius.jpg',
    achievements: [
      'Performed hands-on human dissections of executed criminals at Padua rather than sitting aloof reading Galen aloud.',
      'Published On the Fabric of the Human Body (1543) with accurate woodcuts exposing over 300 errors in Galen’s animal-based anatomy.',
      'Proved the human jawbone was one bone, the breastbone had three parts, and the heart’s septum had no invisible holes.',
    ],
    significance: 'Shattered Galen’s anatomical monopoly and established direct human dissection as the foundation of medical training.',
    exam_distinction: 'Explain why Vesalius transformed anatomical knowledge immediately yet did not immediately improve everyday medical cures.',
  },
  {
    id: 'aqa_health_people_ki_pare',
    name: 'Ambroise Paré',
    role: 'French Renaissance Battlefield Surgeon & Surgical Innovator',
    lifespan: '1510–1590',
    entity_type: 'person',
    image: '/images/aqa_health_people/l05_b3_ambroise_pare.jpg',
    achievements: [
      'Ran out of boiling oil by chance at the 1536 Siege of Turin and proved a soothing ointment of egg yolk, rose oil, and turpentine healed wounds better.',
      'Replaced agonising red-hot iron cauterisation after amputations by tying severed arteries with silk ligatures.',
      'Designed spring-loaded prosthetic limbs and published Works on Surgery (1575), translated into English for British surgeons.',
    ],
    significance: 'Demonstrated how war, chance, and careful observation could reduce surgical agony—though dirty ligatures still risked infection.',
    exam_distinction: 'Use Paré in AQA Q4 factor essays to show War + Chance + Individual + Communication working together.',
  },
  {
    id: 'aqa_health_people_ki_harvey',
    name: 'William Harvey',
    role: 'English Royal Physician & Discoverer of Blood Circulation (1628)',
    lifespan: '1578–1657',
    entity_type: 'person',
    image: '/images/aqa_health_people/ki_harvey.jpg',
    achievements: [
      'Studied vein valves at Padua, dissected cold-blooded animals, and measured blood volume pumped by the heart.',
      'Published De Motu Cordis (1628), proving the heart pumps one fixed blood supply continuously in a closed loop.',
      'Overturned Galen’s claim that the liver constantly made fresh blood—despite facing initial ridicule and weak microscopes.',
    ],
    significance: 'Rebuilt human physiology through the scientific method and laid the essential basis for later blood transfusions and heart surgery.',
    exam_distinction: 'Always contrast Harvey’s slow short-term acceptance (bloodletting continued) with his revolutionary long-term significance.',
  },
  {
    id: 'aqa_health_people_ki_montagu',
    name: 'Lady Mary Wortley Montagu',
    role: 'British Aristocrat & Pioneer of Smallpox Inoculation in Britain (1721)',
    lifespan: '1689–1762',
    entity_type: 'person',
    image: '/images/aqa_health_people/l08_b1_lady_mary_montagu.jpg',
    achievements: [
      'Scarred by smallpox herself, observed Turkish women performing variolation (inoculation) in Constantinople in 1717.',
      'Had her own daughter inoculated before sceptical London royal physicians during the 1721 smallpox epidemic.',
      'Popularised smallpox inoculation across wealthy British households seventy-five years before Jenner’s vaccine.',
    ],
    significance: 'Brought Britain its first preventative defence against smallpox through cross-cultural observation and personal courage.',
    exam_distinction: 'Distinguish clearly between Montagu’s risky live-smallpox inoculation (1721) and Jenner’s safe cowpox vaccination (1796).',
  },
  {
    id: 'aqa_health_people_ki_hunter',
    name: 'John Hunter',
    role: 'Scottish Anatomist, Scientific Surgeon & Mentor of British Surgeons',
    lifespan: '1728–1793',
    entity_type: 'person',
    image: '/images/aqa_health_people/l07_b2_john_hunter_portrait.jpg',
    achievements: [
      'Pioneered scientific surgery—famously curing a coachman’s popliteal aneurysm in 1785 by tying the thigh artery instead of amputating.',
      'Built an extraordinary anatomical collection of nearly 14,000 human and animal specimens (today’s Hunterian Museum).',
      'Trained hundreds of British surgeons at St George’s Hospital—including Edward Jenner—under his motto "Don’t think, try."',
    ],
    significance: 'Elevated eighteenth-century surgery from a manual craft into an evidence-based scientific profession.',
    exam_distinction: 'Link John Hunter directly to Edward Jenner’s experimental mindset and the 1800 Royal College of Surgeons.',
  },
  {
    id: 'aqa_health_people_ki_jenner',
    name: 'Edward Jenner',
    role: 'Gloucestershire Doctor & Discoverer of Smallpox Vaccination (1796)',
    lifespan: '1749–1823',
    entity_type: 'person',
    image: '/images/aqa_health_people/ki_jenner.jpg',
    achievements: [
      'Tested country milkmaid folklore on 14 May 1796 by vaccinating eight-year-old James Phipps with Sarah Nelmes’s cowpox.',
      'Verified twenty-three further cases and self-published his 1798 Inquiry despite Royal Society scepticism and Gillray’s satire.',
      'Won £30,000 in Parliamentary grants, inspired the Royal Jennerian Society (1803), and launched the path to global eradication (1980).',
    ],
    significance: 'Created the world’s first safe vaccine, saving millions of lives even though immunity stayed scientifically unexplained until Pasteur.',
    exam_distinction: 'Explain why Jenner’s vaccine remained a one-off until Germ Theory and needed the 1853/1871 Acts to slash British deaths.',
  },
  {
    id: 'aqa_health_people_ki_simpson',
    name: 'Sir James Young Simpson',
    role: 'Edinburgh Professor of Midwifery & Discoverer of Chloroform (1847)',
    lifespan: '1811–1870',
    entity_type: 'person',
    image: '/images/aqa_health_people/ki_simpson.jpg',
    achievements: [
      'Discovered smooth, non-flammable chloroform anaesthesia with colleagues around his Edinburgh dining table in November 1847.',
      'Fought fiercely against religious and military critics who claimed surgical and childbirth pain was natural or necessary.',
      'Won social respectability once John Snow’s inhaler controlled doses and Queen Victoria endorsed chloroform in 1853.',
    ],
    significance: 'Conquered surgical agony—though painless deeper cuts temporarily worsened sepsis during the 1850s–1860s Black Period.',
    exam_distinction: 'Always link Simpson’s chloroform to the paradoxical "Black Period of Surgery" solved only by Lister’s 1865 antiseptics.',
  },
  {
    id: 'aqa_health_people_ki_lister',
    name: 'Joseph Lister',
    role: 'Glasgow Surgeon & Pioneer of Antiseptic Surgery (1865)',
    lifespan: '1827–1912',
    entity_type: 'person',
    image: '/images/aqa_health_people/ki_lister.jpg',
    achievements: [
      'Connected Louis Pasteur’s 1861 Germ Theory directly to rotting hospital wounds at Glasgow Royal Infirmary.',
      'Saved eleven-year-old Jamie Greenlees’s crushed leg using carbolic acid in August 1865 and slashed ward mortality from 46% to 15%.',
      'Overcame harsh 1870s surgical opposition, paving the way for germ-free aseptic operating theatres by 1900.',
    ],
    significance: 'Solved surgical infection by applying laboratory microbiology to operating theatres.',
    exam_distinction: 'Contrast Lister’s chemical antiseptics (killing germs during operations) with later 1890s aseptic theatres (keeping germs out completely).',
  },
  {
    id: 'aqa_health_people_ki_garrett_anderson',
    name: 'Dr Elizabeth Garrett Anderson',
    role: 'Britain’s First Qualified Female Doctor & Hospital Founder',
    lifespan: '1836–1917',
    entity_type: 'person',
    image: '/images/aqa_health_people/ki_elizabeth_garrett_anderson.jpg',
    achievements: [
      'Overcame male university bans by qualifying through the Society of Apothecaries in 1865 and earning an MD in Paris (1870).',
      'Founded London’s New Hospital for Women (1872), staffed entirely by female doctors to care for working-class women.',
      'Co-founded the London School of Medicine for Women (1874), helping secure the 1876 Enabling Act opening medical degrees to women.',
    ],
    significance: 'Shattered the gender barrier in British medicine, proving Victorian scientific progress still required social reform.',
    exam_distinction: 'Cite Elizabeth Garrett Anderson alongside Florence Nightingale to show women’s vital fight for professional medical status.',
  },
  {
    id: 'aqa_health_people_ki_pasteur',
    name: 'Louis Pasteur',
    role: 'French Chemist & Author of Germ Theory (1861)',
    lifespan: '1822–1895',
    entity_type: 'person',
    image: '/images/aqa_health_people/ki_pasteur.jpg',
    achievements: [
      'Used curved swan-neck flasks in 1861 to prove airborne microbes caused decay, smashing spontaneous generation and miasma.',
      'Discovered weakened-germ vaccination by chance in 1879 (chicken cholera), explaining how Jenner’s 1796 vaccine worked.',
      'Created life-saving vaccines against anthrax (1881) and human rabies (1885), transforming microbiology worldwide.',
    ],
    significance: 'Delivered the single greatest theoretical breakthrough in medical history, unlocking antiseptic surgery, vaccines, and modern public health.',
    exam_distinction: 'Always link Pasteur’s 1861 general Germ Theory to Koch’s identification of specific human disease bacteria.',
  },
  {
    id: 'aqa_health_people_ki_koch',
    name: 'Dr Robert Koch',
    role: 'German Bacteriologist & Pioneer of Microbe Hunting',
    lifespan: '1843–1910',
    entity_type: 'person',
    image: '/images/aqa_health_people/ki_koch.jpg',
    achievements: [
      'Invented solid agar Petri-dish cultures and industrial chemical dye staining to isolate and photograph pure bacteria.',
      'Identified exact killer bacteria causing anthrax (1876), wound sepsis (1878), tuberculosis (1882), and cholera (1883).',
      'Silenced British doubters of Germ Theory and Lister, and inspired colleague Paul Ehrlich’s 1909 Salvarsan 606.',
    ],
    significance: 'Turned Pasteur’s broad Germ Theory into precise human bacteriology capable of targeting individual killer diseases.',
    exam_distinction: 'Show how Franco-Prussian War rivalry and German state funding drove Koch’s race against Pasteur.',
  },
  {
    id: 'aqa_health_people_ki_chadwick',
    name: 'Edwin Chadwick',
    role: 'Victorian Civil Servant & Author of the 1842 Sanitary Report',
    lifespan: '1800–1890',
    entity_type: 'person',
    image: '/images/aqa_health_people/ki_chadwick.jpg',
    achievements: [
      'Published the bestselling 1842 Sanitary Report proving urban filth killed young fathers and raised poor rates for taxpayers.',
      'Advocated glazed sewer pipes, fresh piped water, and rubbish collection—helping trigger the 1848 Public Health Act.',
      'Fought stubborn "Dirty Party" laissez-faire resistance until sacked in 1854, setting the blueprint for 1875 compulsory reform.',
    ],
    significance: 'Put urban public health firmly onto Parliament’s agenda by framing clean towns as an economic investment.',
    exam_distinction: 'Note Chadwick’s irony: he wrongly believed in miasma rather than germs, yet recommended the right solution (sewers and clean water).',
  },
  {
    id: 'aqa_health_people_ki_john_snow',
    name: 'Dr John Snow',
    role: 'Victorian Anaesthetist & Father of Modern Epidemiology',
    lifespan: '1813–1858',
    entity_type: 'person',
    image: '/images/aqa_health_people/ki_john_snow.jpg',
    achievements: [
      'Designed a safe metered chloroform inhaler and administered chloroform to Queen Victoria in 1853 and 1857.',
      'Mapped over 500 Soho cholera deaths in 1854 around the Broad Street pump, removed the pump handle, and exposed a leaking cesspit.',
      'Ran his 1855 "Grand Experiment" comparing South London water companies—later vindicated by Pasteur (1861) and Koch (1883).',
    ],
    significance: 'Proved cholera was waterborne through pioneering epidemiology, despite Parliament rejecting his evidence before Germ Theory.',
    exam_distinction: 'Highlight John Snow’s double impact across BOTH Surgery (chloroform inhaler) and Public Health (1854 cholera proof).',
  },
  {
    id: 'aqa_health_people_ki_bazalgette',
    name: 'Sir Joseph Bazalgette',
    role: 'Chief Engineer of London’s Main Drainage Sewer Network',
    lifespan: '1819–1891',
    entity_type: 'person',
    image: '/images/aqa_health_people/ki_bazalgette.jpg',
    achievements: [
      'Designed 83 miles of oval brick interceptor sewers and 1,100 miles of street drains after the 1858 Great Stink (£3m grant).',
      'Built the Thames Embankments plus monumental steam pumping stations at Abbey Mills and Crossness to flush waste eastward.',
      'Engineered tunnels twice as wide as demanded, ending London cholera forever and still serving the capital today.',
    ],
    significance: 'Demonstrated how Victorian civil engineering and government funding could eliminate deadly waterborne epidemics.',
    exam_distinction: 'Pair Bazalgette (London, 1858–65) with Disraeli’s compulsory 1875 Public Health Act (rest of Britain).',
  },
  {
    id: 'aqa_health_people_ki_fleming',
    name: 'Sir Alexander Fleming, Howard Florey & Ernst Chain',
    role: 'Discoverer & Oxford Developers of Mass-Produced Penicillin',
    lifespan: '1881–1979',
    entity_type: 'person',
    image: '/images/aqa_health_people/ki_florey_chain.jpg',
    achievements: [
      'Fleming spotted Penicillium mould killing Staphylococcus by chance at St Mary’s Hospital in September 1928 and published in 1929.',
      'Florey, Chain, and Norman Heatley purified penicillin at Oxford, proving it cured infected mice (1940) and Albert Alexander (1941).',
      'Florey secured US wartime mass production delivering 2.3 million doses for D-Day (1944), earning the 1945 Nobel Prize.',
    ],
    significance: 'Launched the global antibiotic age—proving chance discovery required scientific teamwork, war urgency, and government funding.',
    exam_distinction: 'Never credit Fleming alone: explain why Florey, Chain, Heatley, and US WWII funding were equally indispensable.',
  },
  {
    id: 'aqa_health_people_ki_franklin',
    name: 'Rosalind Franklin',
    role: 'British Chemist & X-Ray Crystallographer Behind DNA’s Structure',
    lifespan: '1920–1958',
    entity_type: 'person',
    image: '/images/aqa_health_people/ki_rosalind_franklin.jpg',
    achievements: [
      'Captured razor-sharp X-ray diffraction images (Photograph 51) of DNA fibres at King’s College London in 1952.',
      'Provided essential geometric proof enabling Crick and Watson’s 1953 Cambridge double-helix model of human heredity.',
      'Died aged thirty-seven from ovarian cancer before the 1962 Nobel Prize, though modern science recognises her vital role.',
    ],
    significance: 'Helped unlock modern genetics, paving the way for the Human Genome Project (2003), BRCA screening, and gene therapies.',
    exam_distinction: 'Use Rosalind Franklin to show how technology (X-ray imaging) and overlooked women scientists shaped modern genetics.',
  },
  {
    id: 'aqa_health_people_ki_bevan',
    name: 'Aneurin "Nye" Bevan',
    role: 'Labour Minister of Health & Founder of the National Health Service (1948)',
    lifespan: '1897–1960',
    entity_type: 'person',
    image: '/images/aqa_health_people/ki_bevan.jpg',
    achievements: [
      'Inspired by the Tredegar miners’ aid society, drafted the 1946 NHS Act nationalising over 2,600 hospitals for free care.',
      'Overcame 90% BMA doctors’ opposition via shrewd concessions on private consultant pay-beds and independent GP contracts.',
      'Launched the NHS on 5 July 1948 at Park Hospital, Manchester—transforming healthcare for working-class women and families.',
    ],
    significance: 'Turned Beveridge’s 1942 vision into Britain’s enduring universal healthcare institution free at the point of use.',
    exam_distinction: 'Explain BOTH Bevan’s political willpower AND his pragmatic compromises ("stuffing their mouths with gold") to defeat BMA opposition.',
  },
];

function buildExamPracticeBlock(rawLesson, idx) {
  const ep = rawLesson.exam_practice || {};
  const questions = [];
  const srcByLetter = Object.fromEntries(rawLesson.sources.map((s) => [s.letter, s]));
  const partNum = rawLesson.ktNum;
  const lessonInPart = (idx % 4) + 1;
  const pageRecto = 5 + (lessonInPart - 1) * 2;

  // Q1: AQA 2A Q1 (8m) — How useful is Source A...?
  if (ep.q1) {
    const refSrc = srcByLetter[ep.q1.sourceRef];
    questions.push({
      id: `aqa_health_people_l${idx + 1}_q1`,
      tariff: '8 marks',
      type: 'aqa_utility_8',
      question_type: 'AQA Paper 2A Q1: Source Utility (8m)',
      marks: 8,
      spag_marks: 0,
      time_minutes: 10,
      paperCode: 'AQA Paper 2A (8145/2A/A)',
      inWorkbook: true,
      workbook_badge: `In Printed Era Workbook • Part ${partNum} (p. ${pageRecto})`,
      provenance_pill: idx % 2 === 0 ? '★ High-Yield Forecast' : 'AQA 8145/2A/A Style',
      question: `Q1. ${ep.q1.question}`,
      source_stimuli: refSrc
        ? [
            {
              label: `Source ${refSrc.letter}`,
              title: refSrc.title,
              provenance: refSrc.provenance,
              type: refSrc.type,
              image: refSrc.image || null,
              caption: refSrc.caption || null,
              quote: refSrc.quote || null,
            },
          ]
        : [],
      prompt: 'Evaluate Content + Own Contextual Knowledge + Provenance (purpose/audience at the exact date of the source) + overall verdict.',
      examiner_tip:
        'AQA Paper 2A Q1 (8m) Top Band (~230–275w): Anchor strictly at the source’s exact date, explain satirical motive (never take cartoons like Gillray 1802 or Beveridge 1942 literally or merely describe them), and weave in own knowledge!',
      model: ep.q1.tier_l4,
      scaffolding: {
        acronym: 'Content + Own Knowledge + Provenance (at Date) + Verdict • 10 mins',
        button_label: 'Starters & Connectives',
        sentence_starters: [
          'This source is highly useful for studying... because its content reveals...',
          'From my contextual knowledge of this period, this accurately reflects...',
          'Evaluating its provenance at its exact date, the author’s purpose was...',
        ],
        connectives_label: 'Analytical Connectives',
        connectives_bank: ['Specifically', 'From contextual knowledge', 'Regarding provenance', 'However, at its date', 'Overall'],
        vocab_bank: rawLesson.vocab.map((v) => v.term),
      },
      model_tiers: {
        tier_2m: {
          title: '2/8 Simple Description',
          score: '2 / 8 Marks',
          level: 'Level 1 (Basic Surface Detail)',
          text: `<p>${ep.q1.tier_l1}</p>`,
          verdict: 'Level 1 (2/8) — Describes basic details on the surface without linking provenance or detailed contextual knowledge.',
        },
        tier_5m: {
          title: '5/8 Developed Utility',
          score: '5 / 8 Marks',
          level: 'Level 3 (Developed Content & Context)',
          text: `<p>${ep.q1.tier_l2}</p>`,
          verdict: 'Level 3 (5/8) — Evaluates content with accurate own knowledge and touches provenance, needing sharper date-anchored judgement.',
        },
        tier_8m: {
          title: '8/8 Grade 9 Exam ★',
          score: '8 / 8 Marks',
          level: 'Level 4 (AQA 8/8 Benchmark)',
          badge: 'Printed Workbook WAGOLL',
          text: ep.q1.tier_l4,
          verdict: 'Level 4 (8/8) — Complex, date-anchored evaluation combining specific source content, rich own knowledge, nuanced provenance, and a sustained verdict.',
        },
      },
    });
  }

  // Q2: AQA 2A Q2 (8m) — Explain the significance of [individual / breakthrough]...
  if (ep.q2) {
    questions.push({
      id: `aqa_health_people_l${idx + 1}_q2`,
      tariff: '8 marks',
      type: 'aqa_significance_8',
      question_type: 'AQA Paper 2A Q2: Significance Over Time (8m)',
      marks: 8,
      spag_marks: 0,
      time_minutes: 10,
      paperCode: 'AQA Paper 2A (8145/2A/A)',
      inWorkbook: true,
      workbook_badge: `In Printed Era Workbook • Part ${partNum} (p. ${pageRecto})`,
      provenance_pill: '★ High-Yield Forecast',
      question: `Q2. ${ep.q2.question}`,
      prompt: 'Explain at least TWO aspects of significance: short-term impact at the time AND long-term impact across later centuries.',
      examiner_tip:
        'AQA Paper 2A Q2 (8m) Top Band (~240–280w): Significance is NOT biography—analyse both immediate short-term limits and long-term impact across later centuries!',
      model: ep.q2.tier_l4,
      scaffolding: {
        acronym: 'Short-Term Impact (At Time) + Long-Term Legacy (Later Centuries) • 10 mins',
        button_label: 'Starters & Connectives',
        sentence_starters: [
          'In the short term, this breakthrough was significant because...',
          'However, its immediate impact remained limited because...',
          'Over the longer term, its significance grew dramatically as...',
        ],
        connectives_label: 'Significance Connectives',
        connectives_bank: ['In the short term', 'Over later centuries', 'This unlocked', 'Consequently', 'Long-term legacy'],
        vocab_bank: rawLesson.vocab.map((v) => v.term),
      },
      model_tiers: {
        tier_2m: {
          title: '2/8 Basic Narrative',
          score: '2 / 8 Marks',
          level: 'Level 1 (Simple Assertion)',
          text: `<p>${ep.q2.tier_l1}</p>`,
          verdict: 'Level 1 (2/8) — Lists basic facts without analysing short-term vs long-term significance.',
        },
        tier_5m: {
          title: '5/8 Developed Significance',
          score: '5 / 8 Marks',
          level: 'Level 3 (Developed Explanation)',
          text: `<p>${ep.q2.tier_l2}</p>`,
          verdict: 'Level 3 (5/8) — Explains both short-term and long-term impact accurately, needing deeper connection across centuries.',
        },
        tier_8m: {
          title: '8/8 Grade 9 Exam ★',
          score: '8 / 8 Marks',
          level: 'Level 4 (AQA 8/8 Benchmark)',
          badge: 'Printed Workbook WAGOLL',
          text: ep.q2.tier_l4,
          verdict: 'Level 4 (8/8) — Complex analysis tracing both immediate impact/limits and long-term legacy across later medical eras.',
        },
      },
    });
  }

  // Q3: AQA 2A Q3 (8m) — Compare X and Y. In what ways were they similar?
  if (ep.q3) {
    questions.push({
      id: `aqa_health_people_l${idx + 1}_q3`,
      tariff: '8 marks',
      type: 'aqa_compare_8',
      question_type: 'AQA Paper 2A Q3: Cross-Period Comparison (8m)',
      marks: 8,
      spag_marks: 0,
      time_minutes: 10,
      paperCode: 'AQA Paper 2A (8145/2A/A)',
      inWorkbook: true,
      workbook_badge: `In Printed Era Workbook • Part ${partNum} (p. ${pageRecto})`,
      provenance_pill: 'AQA 8145/2A/A Style',
      question: `Q3. ${ep.q3.question}`,
      prompt: 'Develop TWO clear comparisons anchored in named evidence from BOTH eras and placed in wider historical context.',
      examiner_tip:
        'AQA Paper 2A Q3 (8m) Top Band (~230–270w): Compare BOTH periods side-by-side inside thematic paragraphs (causes, cures, government action, public reaction)—never write two chronological lists!',
      model: ep.q3.tier_l4,
      scaffolding: {
        acronym: '2 Developed Direct Comparisons • Named Evidence From Both Eras • 10 mins',
        button_label: 'Starters & Connectives',
        sentence_starters: [
          'One clear comparison between both periods lay in..., shown in the earlier era by...',
          'In the later period, similarly (or by contrast), evidence shows...',
          'In the broader historical context of both periods, this mattered because...',
        ],
        connectives_label: 'Comparison Connectives',
        connectives_bank: ['By contrast', 'Similarly', 'Whereas', 'In the wider context of', 'Both eras shared'],
        vocab_bank: rawLesson.vocab.map((v) => v.term),
      },
      model_tiers: {
        tier_2m: {
          title: '2/8 Simple Comparison',
          score: '2 / 8 Marks',
          level: 'Level 1 (Simple Comparison)',
          text: `<p>${ep.q3.tier_l1}</p>`,
          verdict: 'Level 1 (2/8) — Spots one simple surface comparison without specific historical detail or wider context.',
        },
        tier_5m: {
          title: '5/8 Developed Comparison',
          score: '5 / 8 Marks',
          level: 'Level 3 (Two Developed Comparisons)',
          text: `<p>${ep.q3.tier_l2}</p>`,
          verdict: 'Level 3 (5/8) — Develops two clear cross-period comparisons with named evidence, needing broader contextual framing.',
        },
        tier_8m: {
          title: '8/8 Grade 9 Exam ★',
          score: '8 / 8 Marks',
          level: 'Level 4 (AQA 8/8 Benchmark)',
          badge: 'Printed Workbook WAGOLL',
          text: ep.q3.tier_l4,
          verdict: 'Level 4 (8/8) — Two complex cross-period comparisons anchored in exact named evidence and broader historical context.',
        },
      },
    });
  }

  // Q4: AQA 2A Q4 (16m + 4 SPaG = 20m) — Factor evaluation essay across c1000–Present
  if (ep.q4) {
    questions.push({
      id: `aqa_health_people_l${idx + 1}_q4`,
      tariff: '16 marks + 4 SPaG',
      type: 'aqa_factors_16_spag',
      question_type: 'AQA Paper 2A Q4: Factor Evaluation Essay (16m + 4 SPaG)',
      marks: 16,
      spag_marks: 4,
      time_minutes: 25,
      paperCode: 'AQA Paper 2A (8145/2A/A)',
      inWorkbook: true,
      workbook_badge: `In Printed Era Workbook • Part ${partNum} (pp. 13–14 Dedicated Essay Spread)`,
      provenance_pill: '★ High-Yield Forecast',
      question: `Q4. ${ep.q4.question}`,
      prompt: 'Evaluate the named factor + alternative AQA factor(s) in depth across 2+ chronological eras (c1000–Present), showing how factors interacted + sustained verdict (+4 SPaG).',
      examiner_tip:
        'AQA Paper 2A Q4 (16+4m) Top Band (~460–560w): Keep public health essays strictly on public health (penicillin/plastic surgery score 0 marks there!), skip zero-mark introductions, span 2+ eras, and link factors directly!',
      model: ep.q4.tier_l4,
      scaffolding: {
        acronym: 'Named Factor + Alternative AQA Factor(s) • 2+ Eras • Factor Interaction + Verdict • 25 mins',
        button_label: 'Starters & Connectives',
        sentence_starters: [
          'The named factor played a major role across British medical history, seen clearly when...',
          'Crucially, however, this factor depended on [Science / Government / War / Individuals] to...',
          'In conclusion, while [Factor A] acted as a vital catalyst, [Factor B] proved the main factor overall because...',
        ],
        connectives_label: 'Evaluative Connectives',
        connectives_bank: ['Crucially, however', 'Interlocking with this', 'Across these eras', 'Without this foundation', 'In conclusion'],
        vocab_bank: rawLesson.vocab.map((v) => v.term),
      },
      model_tiers: {
        tier_4m: {
          title: '4/16 Basic Factor List',
          score: '4 / 16 + 1 SPaG',
          level: 'Level 1 (Simple Assertions)',
          text: `<p>${ep.q4.tier_l1}</p>`,
          verdict: 'Level 1 (4/16) — Mentions factors briefly without chronological depth, specific evidence, or factor interaction.',
        },
        tier_10m: {
          title: '10/16 Multi-Factor Analysis',
          score: '10 / 16 + 3 SPaG',
          level: 'Level 3 (Developed Evaluation)',
          text: `<p>${ep.q4.tier_l2}</p>`,
          verdict: 'Level 3 (10/16) — Evaluates multiple factors across eras with named evidence, needing sharper analysis of how factors enabled each other.',
        },
        tier_16m: {
          title: '16/16 + 4 SPaG Grade 9 ★',
          score: '16 / 16 + 4 SPaG',
          level: 'Level 4 (AQA 16+4 Benchmark)',
          badge: 'Printed Workbook WAGOLL',
          text: ep.q4.tier_l4,
          verdict: 'Level 4 (16/16 + 4 SPaG) — Complex, sustained evaluation across 2+ chronological eras demonstrating factor interaction and a decisive, precisely written verdict.',
        },
      },
    });
  }

  return {
    title: 'AQA GCSE (9–1) Paper 2A (8145/2A/A) Exam Practice',
    tariff: questions.map((q) => q.tariff || (q.marks ? `${q.marks}m` : '')).filter(Boolean).join(' + '),
    paper_code: '8145/2A/A',
    questions,
  };
}

const KT_NAMES = {
  1: 'Part 1 (KT1): Medicine Stands Still, c1000–c1500',
  2: 'Part 2 (KT2): The Beginnings of Change, c1500–c1800',
  3: 'Part 3 (KT3): A Revolution in Medicine, c1800–c1900',
  4: 'Part 4 (KT4): Modern Medicine, c1900–Present',
};

function buildLesson(rawLesson, idx) {
  const partNum = rawLesson.ktNum;
  const subNum = (idx % 4) + 1;
  const canonicalLessonId = `lesson_${idx + 1}`;

  const narrative_blocks = rawLesson.stages.map((st, sIdx) => {
    const html = st.paragraphs.map((p) => `<p>${p}</p>`).join('\n');
    const block = {
      id: `aqa_health_people_l${idx + 1}_b${sIdx + 1}`,
      stage: st.stage,
      heading: `${st.date}: ${st.title}`,
      date: st.date,
      title: st.title,
      text: html,
      prose_hash: computeProseHash(html),
    };
    if (st.image) {
      block.image = st.image;
      block.image_alt = st.image_alt;
      block.caption = st.caption;
    }
    if (st.concept_widget) {
      block.concept_widget = st.concept_widget;
    }
    return block;
  });

  const workbook_stages = rawLesson.stages.map((st, sIdx) => {
    if (st.question.length > 82) {
      // Auto-warn if any stage question exceeds 82 chars
      console.warn(`⚠️ Stage Q > 82 chars (${st.question.length}): L${idx + 1} S${sIdx + 1} "${st.question}"`);
    }
    return {
      step: st.stage,
      stage: st.stage,
      date: st.date,
      dates: st.date,
      title: st.title,
      question: st.question,
      questionHeading: st.question,
      paraRef: `[${st.stage}.1]–[${st.stage}.2]`,
      actor: st.actor,
      trigger: st.trigger,
      desc: st.desc,
      connective: st.connective,
      level_4: st.level_4,
      spec_focus: st.desc,
    };
  });

  const spine_stages = rawLesson.stages.map((st) => ({
    step: st.stage,
    date: st.date,
    title: st.title,
    tag: st.tag,
    question: st.question,
    trigger: st.trigger,
    desc: st.desc,
    summary: st.level_4,
    connective: st.connective,
    paraRef: `[${st.stage}.1]–[${st.stage}.2]`,
  }));

  // 6-card Quick Story (`caviglioli_svg` on 3–4 cards + 2 strongest iconic zero-crop photos)
  const vss_cards = rawLesson.stages.map((st, sIdx) => {
    const heading = (st.vss_heading || st.title).trim();
    if (heading.length > 36) {
      throw new Error(`Quick Story card heading > 36 chars (${heading.length}): "${heading}" in L${idx + 1} S${sIdx + 1}`);
    }
    const isSvg = st.vss_mode !== 'photo' || !st.image;
    const base = {
      id: `c${sIdx + 1}`,
      badge: `Stage ${st.stage}`,
      num: sIdx + 1,
      step: sIdx + 1,
      date: st.date,
      heading,
      img: st.image || rawLesson.banner_image,
      mode: isSvg ? 'caviglioli_svg' : 'contain',
      stat: st.vss_stat,
      html: st.vss_html,
      spoken: stripHtmlForHash(`${st.date}. ${heading}. ${st.vss_html}`),
      question: st.question,
    };
    if (isSvg) {
      base.svgConfig = st.svgConfig;
    } else {
      base.image = st.image;
      base.alt = st.image_alt;
      base.caption = st.caption;
    }
    return base;
  });

  // Card 6: AQA Paper 2A Exam & Factor Link Card
  const lastSt = rawLesson.stages[rawLesson.stages.length - 1];
  const ep = rawLesson.exam_practice || {};
  const qLabels = [
    ep.q1 ? 'Q1 Utility (8m)' : null,
    ep.q2 ? 'Q2 Significance (8m)' : null,
    ep.q3 ? 'Q3 Compare (8m)' : null,
    ep.q4 ? 'Q4 Factors (16+4)' : null,
  ].filter(Boolean);
  const c6Heading = 'AQA Paper 2A Exam & Factor Link';
  vss_cards.push({
    id: 'c6',
    badge: 'Stage 6',
    num: 6,
    step: 6,
    date: `AQA 8145/2A/A • ${rawLesson.prefix}`,
    heading: c6Heading,
    img: rawLesson.banner_image,
    mode: 'caviglioli_svg',
    isOutcome: true,
    svgConfig: {
      type: 'flow',
      kicker: 'AQA PAPER 2A (8145/2A/A) TARIFF LINK',
      steps: [
        { label: 'Q1 (8m)', sub1: 'Source utility', sub2: 'Content + Date' },
        { label: 'Q2 / Q3', sub1: 'Significance /', sub2: 'Compare 2 eras' },
        { label: 'Q4 (16+4)', sub1: '3+ AQA Factors', sub2: '3+ Eras Verdict' },
      ],
    },
    stat: `AQA 2A • ${qLabels.join(' + ')}`,
    html: `Link <strong>${rawLesson.stages[0].title}</strong> through to <strong>${lastSt.title}</strong> using AQA’s 7 factors and exact dates.`,
    spoken: `Exam Link for ${rawLesson.prefix}. Link ${rawLesson.stages[0].title} through to ${lastSt.title} using AQA's seven factors and exact dates.`,
  });

  const takeawayPlain = `Across ${rawLesson.datesBadge}, ${rawLesson.stages[0].title.toLowerCase()} connected directly to ${lastSt.title.toLowerCase()}—proving how science, individuals, government, and belief interacted in British health.`;

  const sources = rawLesson.sources.map((s) => {
    const srcObj = {
      id: `aqa_health_people_l${idx + 1}_source_${s.letter.toLowerCase()}`,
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

  const vocab = rawLesson.vocab.map((v, vIdx) => ({
    id: `aqa_health_people_l${idx + 1}_v${vIdx + 1}`,
    term: v.term,
    definition: v.definition,
    syllables: v.term,
    phonetic: phoneticize(v.term),
    pronunciation: phoneticize(v.term),
    tier: '3',
  }));

  const quiz = rawLesson.quiz.map((q, qIdx) => ({
    id: `aqa_health_people_l${idx + 1}_q${qIdx + 1}`,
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
    curriculum_link: `${rawLesson.specification_anchor} (AQA Paper 2 Sec A 8145/2A/A: Q1 Utility 8m, Q2 Significance 8m, Q3 Compare 8m, Q4 Factor Essay 16m + 4 SPaG).`,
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
            activity: 'Complete the spaced-retrieval Do Now on mini-whiteboards with immediate cold-call verification.',
            instruction: 'Complete the spaced-retrieval Do Now on mini-whiteboards with immediate cold-call verification.',
          },
          {
            phase: 'Phase 2: Teacher Exposition & Quick Story Dual-Coding (15 mins)',
            time: '15m',
            label: 'Exposition',
            activity: `Introduce ${rawLesson.prefix} using the 6-card Quick Story (Caviglioli SVGs + zero-crop archival plates), Era Atlas, and Concept Stepper.`,
            instruction: `Introduce ${rawLesson.prefix} using the 6-card Quick Story (Caviglioli SVGs + zero-crop archival plates), Era Atlas, and Concept Stepper.`,
          },
          {
            phase: 'Phase 3: Shared Reading & Verso Spine Stages 1–3 (17 mins)',
            time: '17m',
            label: 'Shared Reading',
            activity: 'Read Narrative Stages 1–3 aloud using paragraph refs [1.1]–[3.2] and complete open ruled notes on Workbook Verso.',
            instruction: 'Read Narrative Stages 1–3 aloud using paragraph refs [1.1]–[3.2] and complete open ruled notes on Workbook Verso.',
          },
          {
            phase: 'Phase 4: Class Discussion Source Check (10 mins)',
            time: '10m',
            label: 'Class Discussion',
            activity: 'Interrogate Sources A–C in pairs—testing provenance at exact source dates—and run the targeted Class Discussion check.',
            instruction: 'Interrogate Sources A–C in pairs—testing provenance at exact source dates—and run the targeted Class Discussion check.',
          },
        ],
      },
      lesson_2: {
        title: `Lesson 2: ${rawLesson.stages[3].title}, ${rawLesson.stages[4].title} & AQA 2A Exam Writing (Stages 4–5) (50 mins)`,
        focus: `${rawLesson.stages[3].title}, ${rawLesson.stages[4].title} & AQA Paper 2 Sec A Exam Practice`,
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
            activity: 'Read Stages 4–5 ([4.1]–[5.2]), inspect Sources D–E, and finish Verso notes + 10-term vocab checklist.',
            instruction: 'Read Stages 4–5 ([4.1]–[5.2]), inspect Sources D–E, and finish Verso notes + 10-term vocab checklist.',
          },
          {
            phase: 'Phase 3: AQA Paper 2 Sec A (8145/2A/A) Exam Practice (20 mins)',
            time: '20m',
            label: 'Exam Writing',
            activity: 'Complete the AQA Paper 2A Q1 Utility (8m), Q2 Significance (8m), Q3 Comparison (8m), or Q4 Factor Essay (16m+4 SPaG) on Workbook Recto.',
            instruction: 'Complete the AQA Paper 2A Q1 Utility (8m), Q2 Significance (8m), Q3 Comparison (8m), or Q4 Factor Essay (16m+4 SPaG) on Workbook Recto.',
          },
          {
            phase: 'Phase 4: Summary Cloze & Green-Pen DIRT (5 mins)',
            time: '5m',
            label: 'Consolidate & DIRT',
            activity: 'Complete the Tap-Tile Summary Cloze and benchmark extended writing against the Level 4 WAGOLL.',
            instruction: 'Complete the Tap-Tile Summary Cloze and benchmark extended writing against the Level 4 WAGOLL.',
          },
        ],
      },
    },
    misconceptions: [
      {
        misconception: 'Criticising a contemporary medical engraving or cartoon on AQA Q1 (8m) for omitting discoveries made *after* its date, or dismissing Punch satire as "just funny".',
        correction: 'Remind pupils to evaluate utility strictly at the source’s exact date and recognise serious social/political campaigning behind Victorian cartoons.',
      },
      {
        misconception: 'Writing a pure biography on AQA Q2 (8m) or listing isolated factors in silos on Q4 (16+4m) without linking how factors enabled one another.',
        correction: `Anchor ${rawLesson.datesBadge} firmly in short-term vs long-term significance and explicit factor interaction across Britain’s medical timeline.`,
      },
    ],
    send_adaptation:
      'Project the 6-card Quick Story Sheet (Caviglioli SVGs + zero-crop archival plates) alongside the Single-Card Concept Stepper. Guide pupils through the open ruled Verso canvas using Classroom Spotlight cues before writing.',
    stretch_challenge: `Evaluate how AQA’s seven factors interacted to drive or limit change in: ${rawLesson.enquiry}`,
    source_context: sourceContextMap,
  };

  return {
    id: canonicalLessonId,
    slug: `aqa_health_people_${canonicalLessonId}`,
    alias_ids: [`aqa_health_people_${canonicalLessonId}`, rawLesson.id],
    unitId: 'aqa_health_people',
    key_topic: KT_NAMES[partNum],
    key_topic_title: KT_NAMES[partNum].replace(/^Part\s*\d+\s*\(KT\d+\):\s*/i, ''),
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
      is_baseline: idx === 0,
      derived_from_prev: idx > 0,
      items: (rawLesson.do_now || []).map((d, dIdx) => ({
        id: `aqa_health_people_l${idx + 1}_dn${dIdx + 1}`,
        ...d,
      })),
    },
    quiz,
    exam_practice: buildExamPracticeBlock(rawLesson, idx),
    teacher_notes,
    visual_story_sheet: {
      id: `aqa_health_people_vss_${rawLesson.num}`,
      unitId: 'aqa_health_people',
      lessonNum: idx + 1,
      lessonCode: rawLesson.prefix,
      ktBadge: `Part ${partNum}.${subNum} • ${rawLesson.prefix}`,
      topicLabel: rawLesson.topicLabel,
      datesBadge: rawLesson.datesBadge,
      title: rawLesson.title.replace(/^KT\s*\d+\.\d+:\s*/, ''),
      spokenTitle: `${rawLesson.title}. ${rawLesson.enquiry}`,
      enquiry: rawLesson.enquiry,
      bridges: rawLesson.bridges,
      cards: vss_cards,
      takeaway: takeawayPlain,
      spokenTakeaway: takeawayPlain,
      vocab: rawLesson.vocab.slice(0, 6).map((v) => ({ term: v.term, def: v.definition })),
      audioEnabled: false,
      webSpeechFallback: 'en-GB',
      htmlUrl: `/units/aqa_health_people/visual_sheets/lesson_${rawLesson.num}_visual_story.html`,
    },
    four_corners: rawLesson.four_corners,
  };
}

function buildRightsSidecar(lessons) {
  const sourcesOut = [];
  const seen = new Set();

  const pushVisual = (lessonNum, lessonTitle, sourceId, assetPath, fallbackCaption) => {
    const m = PROVENANCE_BY_ASSET[assetPath];
    if (!m) {
      throw new Error(`Missing provenance entry for asset: ${assetPath}`);
    }
    const key = `${lessonNum}|${sourceId}|${assetPath}`;
    if (seen.has(key)) return;
    seen.add(key);
    sourcesOut.push({
      unit_id: 'aqa_health_people',
      lesson_num: lessonNum,
      lesson_title: lessonTitle,
      source_id: sourceId,
      image_path: assetPath,
      artifact_title: m.artifact_title || fallbackCaption || sourceId,
      date: m.date || 'Historical Era',
      creator: m.creator || 'Archival Creator',
      repository: m.repository || 'Wikimedia Commons / Wellcome Collection',
      accession_id: m.accession_id || path.basename(assetPath),
      rights_status: m.rights_status || 'Public Domain / CC BY 4.0 (Commercial Use Permitted)',
      commercial_use_permitted: true,
      source_url: m.source_url || 'https://commons.wikimedia.org/',
    });
  };

  pushVisual(0, 'Unit Cover: Britain: Health and the People, c1000–Present', 'Unit Cover Plate', '/images/aqa_health_people/cover_unit_health_people.jpg', 'The Anatomy Lesson of Dr Nicolaes Tulp');
  pushVisual(0, 'Era 1 Cover: Medicine Stands Still (c1000–c1500)', 'Era 1 Cover Plate', '/images/aqa_health_people/cover_era1_medieval.jpg', 'Medieval Infirmary Ward');
  pushVisual(0, 'Era 3 Cover: A Revolution in Medicine (c1800–c1900)', 'Era 3 Cover Plate', '/images/aqa_health_people/cover_era3_nineteenth.jpg', 'Robert Liston Ether Operation');
  pushVisual(0, 'Era 4 Cover: Modern Medicine (c1900–Present)', 'Era 4 Cover Plate', '/images/aqa_health_people/cover_era4_modern.jpg', 'Wartime Penicillin Purification');

  for (const [file, title] of ATLAS_META) {
    pushVisual(0, title, 'd3-geo Era Atlas', `/images/aqa_health_people/atlas/${file}`, title);
  }

  KEY_INDIVIDUALS.forEach((ki) => {
    if (ki.image) pushVisual(0, `Key Individual Dossier: ${ki.name}`, `Dossier Portrait (${ki.name})`, ki.image, ki.name);
  });

  lessons.forEach((l, idx) => {
    const lNum = idx + 1;
    if (l.banner_image) pushVisual(lNum, l.title, 'Lesson Banner', l.banner_image, l.banner?.caption);
    l.narrative_blocks.forEach((b, bIdx) => {
      if (b.image) pushVisual(lNum, l.title, `Layer 2 Plate ${lNum}.${bIdx + 1}`, b.image, b.caption);
    });
    l.sources.forEach((s) => {
      if (s.image) pushVisual(lNum, l.title, `Layer 3 Source ${s.letter}`, s.image, s.caption);
    });
  });

  return {
    unit_id: 'aqa_health_people',
    unit_title: 'Britain: Health and the People, c1000 to the Present Day (AQA GCSE 8145/2A/A)',
    compiled_date: '2026-12-01',
    commercial_clearance: '100% Commercial Use Permitted (Public Domain / CC0 / CC BY / CC BY-SA / OGL / Hub Original d3-geo Cartography — Zero AI Imagery)',
    total_sources: sourcesOut.length,
    sources: sourcesOut,
  };
}

function main() {
  const rawLessons = [...KT1_LESSONS, ...KT2_LESSONS, ...KT3_LESSONS, ...KT4_LESSONS];
  if (rawLessons.length !== 16) {
    throw new Error(`Expected 16 lessons, got ${rawLessons.length}`);
  }

  const lessons = rawLessons.map((raw, idx) => buildLesson(raw, idx));

  // Verify zero intra-lesson image duplication (Layer 2 vs Layer 3)
  lessons.forEach((l, idx) => {
    const l2 = new Set(l.narrative_blocks.map((b) => b.image).filter(Boolean));
    l.sources.forEach((s) => {
      if (s.image && l2.has(s.image)) {
        throw new Error(`Intra-lesson duplicate image in L${idx + 1} Source ${s.letter}: ${s.image}`);
      }
    });
  });

  const unitObj = {
    id: 'aqa_health_people',
    title: 'Britain: Health and the People, c1000 to the Present Day',
    subtitle: 'AQA GCSE (9–1) Paper 2 Section A • Thematic Study (8145/2A/A)',
    enquiry: 'How did medicine, surgery, and public health transform Britain from c1000 to today?',
    enquiry_question: 'How did medicine, surgery, and public health transform Britain from c1000 to today?',
    period: 'c1000–Present',
    edition: '2026 Gold Standard Edition',
    category: 'GCSE History • AQA Paper 2 Section A Thematic Study',
    keyStage: 'KS4',
    key_stage: 'GCSE',
    yearGroup: 'Years 10–11',
    year_group: 'Years 10–11',
    exam_board: 'AQA GCSE (9–1) History (8145/2A/A)',
    specification_file: 'aqa_8145_health_people.json',
    non_endorsement_notice:
      'AQA is a registered trademark of AQA Education. Independent commercial educational resource authored by The History Revision Hub — not endorsed by AQA.',
    desc: 'From medieval humours, Islamic scholarship, John of Arderne, and the Black Death to Vesalius, Paré, Harvey, Coram, Hunter, Jenner, Simpson, Lister, Pasteur, Koch, Snow, Bazalgette, Fleming, WWII surgery, Beveridge, and the NHS.',
    icon: 'fa-notes-medical',
    color: '#0f284e',
    bg: 'linear-gradient(135deg, #0f172a 0%, #0f284e 55%, #b91c1c 100%)',
    cover_image: '/images/aqa_health_people/cover_unit_health_people.jpg',
    cover_caption:
      'Rembrandt van Rijn, The Anatomy Lesson of Dr Nicolaes Tulp (1632) — capturing the Renaissance shift from blind dogma to direct scientific observation (Public Domain).',
    homepage_background: '/images/aqa_health_people/cover_unit_health_people.jpg',
    thematic_strands: [
      { id: 'disease_infection', label: 'Disease, Causes & Treatment (c1000–Present)', color: '#b91c1c' },
      { id: 'surgery_anatomy', label: 'Surgery & Anatomy (c1000–Present)', color: '#1d4ed8' },
      { id: 'public_health', label: 'Public Health & State Welfare (c1000–Present)', color: '#047857' },
      { id: 'aqa_factors', label: 'AQA’s Seven Factors of Change (c1000–Present)', color: '#b45309' },
    ],
    lesson_reflection: {
      prompt: 'Across a thousand years from c1000 to today, which of AQA’s seven factors proved the single biggest engine of medical progress in Britain?',
      criteria: [
        'Science & Technology (Germ Theory, DNA, Scanners)',
        'Government & War (1875 Act, Penicillin, 1948 NHS)',
        'Individuals, Communication, Chance & Religion',
      ],
    },
    groupings: [
      {
        id: 'kt1',
        title: 'Part 1 (KT1): Medicine Stands Still, c1000–c1500',
        subtitle: 'Four Humours, Galen, Islamic Medicine, John of Arderne, Monasteries vs Towns & Black Death',
        lesson_ids: ['lesson_1', 'lesson_2', 'lesson_3', 'lesson_4'],
      },
      {
        id: 'kt2',
        title: 'Part 2 (KT2): The Beginnings of Change, c1500–c1800',
        subtitle: 'Vesalius, Paré, Harvey, Great Plague 1665, Quackery, Foundling Hospital, John Hunter & Jenner',
        lesson_ids: ['lesson_5', 'lesson_6', 'lesson_7', 'lesson_8'],
      },
      {
        id: 'kt3',
        title: 'Part 3 (KT3): A Revolution in Medicine, c1800–c1900',
        subtitle: 'Simpson, Lister, Aseptic Surgery, Pasteur, Koch, Ehrlich, John Snow, Great Stink, Bazalgette & 1875 Act',
        lesson_ids: ['lesson_9', 'lesson_10', 'lesson_11', 'lesson_12'],
      },
      {
        id: 'kt4',
        title: 'Part 4 (KT4): Modern Medicine, c1900–Present',
        subtitle: 'Penicillin, WWI/WWII Surgery (Gillies, McIndoe), DNA, CT/MRI, Liberal Reforms, Beveridge & the NHS',
        lesson_ids: ['lesson_13', 'lesson_14', 'lesson_15', 'lesson_16'],
      },
    ],
    textbooks: [
      { id: 'aqa_hp_tb_medieval', title: 'Part 1 Era Textbook: Medicine Stands Still (12 Pages)', url: '/pdfs/aqa_health_people_textbook_medieval.pdf' },
      { id: 'aqa_hp_tb_renaissance', title: 'Part 2 Era Textbook: Beginnings of Change (12 Pages)', url: '/pdfs/aqa_health_people_textbook_renaissance.pdf' },
      { id: 'aqa_hp_tb_nineteenth', title: 'Part 3 Era Textbook: Revolution in Medicine (12 Pages)', url: '/pdfs/aqa_health_people_textbook_nineteenth.pdf' },
      { id: 'aqa_hp_tb_modern', title: 'Part 4 Era Textbook: Modern Medicine (12 Pages)', url: '/pdfs/aqa_health_people_textbook_modern.pdf' },
    ],
    workbooks: [
      { id: 'aqa_hp_wb_medieval', title: 'Part 1 Pupil Workbook: Medieval Medicine (16 Pages)', url: '/pdfs/aqa_health_people_pupil_workbook_medieval.pdf', markscheme_url: '/pdfs/aqa_health_people_pupil_workbook_medieval_markscheme.pdf' },
      { id: 'aqa_hp_wb_renaissance', title: 'Part 2 Pupil Workbook: Beginnings of Change (16 Pages)', url: '/pdfs/aqa_health_people_pupil_workbook_renaissance.pdf', markscheme_url: '/pdfs/aqa_health_people_pupil_workbook_renaissance_markscheme.pdf' },
      { id: 'aqa_hp_wb_nineteenth', title: 'Part 3 Pupil Workbook: Revolution in Medicine (16 Pages)', url: '/pdfs/aqa_health_people_pupil_workbook_nineteenth.pdf', markscheme_url: '/pdfs/aqa_health_people_pupil_workbook_nineteenth_markscheme.pdf' },
      { id: 'aqa_hp_wb_modern', title: 'Part 4 Pupil Workbook: Modern Medicine (16 Pages)', url: '/pdfs/aqa_health_people_pupil_workbook_modern.pdf', markscheme_url: '/pdfs/aqa_health_people_pupil_workbook_modern_markscheme.pdf' },
      { id: 'aqa_hp_quick_story_pack', title: 'Saddle-Stitch Guided Quick Story Revision Pack (20 Pages)', url: '/pdfs/aqa_health_people/aqa_health_people_Guided_Quick_Story_Pack.pdf' },
    ],
    mock_exams: [
      { id: 'aqa_hp_mastery_full', title: 'Mastery Exam Pack (3 × Full 44-Mark AQA 8145/2A/A Mocks + Mark Schemes & Level 4 WAGOLLs)', url: '/pdfs/aqa_health_people_mastery_pack_FULL.pdf' },
      { id: 'aqa_hp_mock_1', title: 'AQA Paper 2 Sec A (8145/2A/A) Summative Mock Paper 1 (40 + 4 SPaG)', url: '/pdfs/mocks/aqa_health_people/aqa_health_people_mock_1_paper.pdf', markscheme_url: '/pdfs/mocks/aqa_health_people/aqa_health_people_mock_1_markscheme.pdf' },
      { id: 'aqa_hp_mock_2', title: 'AQA Paper 2 Sec A (8145/2A/A) Summative Mock Paper 2 (40 + 4 SPaG)', url: '/pdfs/mocks/aqa_health_people/aqa_health_people_mock_2_paper.pdf', markscheme_url: '/pdfs/mocks/aqa_health_people/aqa_health_people_mock_2_markscheme.pdf' },
      { id: 'aqa_hp_mock_3', title: 'AQA Paper 2 Sec A (8145/2A/A) Summative Mock Paper 3 (40 + 4 SPaG)', url: '/pdfs/mocks/aqa_health_people/aqa_health_people_mock_3_paper.pdf', markscheme_url: '/pdfs/mocks/aqa_health_people/aqa_health_people_mock_3_markscheme.pdf' },
    ],
    retrieval_companion_pdf: '/pdfs/aqa_health_people_retrieval_companion.pdf',
    teacher_guide_pdf: '/pdfs/aqa_health_people_scheme_of_work.pdf',
    key_individuals: KEY_INDIVIDUALS,
    lessons,
  };

  const jsonText = JSON.stringify(unitObj, null, 2) + '\n';
  fs.mkdirSync(path.join(ROOT, 'data'), { recursive: true });
  fs.mkdirSync(path.join(ROOT, 'public', 'data'), { recursive: true });
  fs.mkdirSync(path.join(ROOT, 'units', 'aqa_health_people'), { recursive: true });
  fs.mkdirSync(path.join(ROOT, 'data', 'rights'), { recursive: true });

  fs.writeFileSync(path.join(ROOT, 'data', 'aqa_health_people.json'), jsonText, 'utf8');
  fs.writeFileSync(path.join(ROOT, 'public', 'data', 'aqa_health_people.json'), jsonText, 'utf8');

  const dataJs = `// Auto-generated from data/aqa_health_people.json — DO NOT EDIT MANUALLY\nconst unitData = ${jsonText};\nif (typeof window !== 'undefined') {\n  window.UNIT_DATA = unitData;\n}\nexport default unitData;\n`;
  fs.writeFileSync(path.join(ROOT, 'units', 'aqa_health_people', 'data.js'), dataJs, 'utf8');

  const rightsObj = buildRightsSidecar(lessons);
  fs.writeFileSync(
    path.join(ROOT, 'data', 'rights', 'aqa_health_people_rights.json'),
    JSON.stringify(rightsObj, null, 2) + '\n',
    'utf8',
  );

  const totalMcqs = lessons.reduce((acc, l) => acc + l.quiz.length, 0);
  const totalSources = lessons.reduce((acc, l) => acc + l.sources.length, 0);
  const totalExamQs = lessons.reduce(
    (acc, l) => acc + (Array.isArray(l.exam_practice) ? l.exam_practice.length : (l.exam_practice?.questions?.length || 0)),
    0,
  );
  console.log(`✅ Built aqa_health_people unit successfully!`);
  console.log(`   Lessons: ${lessons.length} | Stages: ${lessons.length * 5} | MCQs: ${totalMcqs} | Sources: ${totalSources} | Exam Qs: ${totalExamQs}`);
  console.log(`   Key Individuals: ${KEY_INDIVIDUALS.length} | Rights Sidecar Records: ${rightsObj.total_sources}`);
}

main();
