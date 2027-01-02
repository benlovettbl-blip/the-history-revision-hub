const fs = require('fs');
const path = require('path');
const {
  buildMedicineThematicWorkbook,
  compileMedicineThematicWorkbook,
} = require('./components/render_medicine_thematic_gold.cjs');

const ROOT_DIR = path.resolve(__dirname, '..');

function esc(s) {
  return String(s ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function getBase64Image(relPath) {
  if (!relPath) return null;
  const clean = relPath.replace(/^\//, '');
  const candidates = [
    path.join(ROOT_DIR, 'public', clean),
    path.join(ROOT_DIR, clean),
    path.join(ROOT_DIR, 'public', 'images', path.basename(clean)),
    path.join(ROOT_DIR, 'images', path.basename(clean)),
    path.join(ROOT_DIR, 'units', 'edexcel_medicine', 'assets', path.basename(clean)),
    path.join(ROOT_DIR, 'public', 'units', 'edexcel_medicine', 'assets', path.basename(clean)),
  ];

  for (const cand of candidates) {
    if (fs.existsSync(cand) && fs.statSync(cand).isFile()) {
      const ext = path.extname(cand).toLowerCase();
      let mime = 'image/jpeg';
      if (ext === '.png') mime = 'image/png';
      else if (ext === '.webp') mime = 'image/webp';
      else if (ext === '.svg') mime = 'image/svg+xml';
      const buf = fs.readFileSync(cand);
      return `data:${mime};base64,${buf.toString('base64')}`;
    }
  }
  return null;
}

function generateQrSvg(url) {
  const qr = QRCode.create(url, { margin: 1 });
  const size = qr.modules.size;
  const data = qr.modules.data;
  let pathD = '';
  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      if (data[r * size + c]) {
        pathD += `M${c},${r}h1v1h-1z `;
      }
    }
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${size} ${size}" shape-rendering="crispEdges" style="width: 100%; height: 100%;"><path fill="#ffffff" d="M0,0h${size}v${size}H0z"/><path fill="#000000" d="${pathD.trim()}"/></svg>`;
}

function renderFooterStrip(pageNum, quip, totalPages = 20) {
  const isEven = pageNum % 2 === 0;
  if (isEven) {
    return `
      <div class="page-footer-strip">
        <span class="footer-page-num" style="margin-right: 8px;">${pageNum}/${totalPages}</span>
        <span class="footer-quip" style="text-align: right; flex: 1;">${quip}</span>
      </div>`;
  } else {
    return `
      <div class="page-footer-strip">
        <span class="footer-quip" style="text-align: left; flex: 1; margin-right: 8px;">${quip}</span>
        <span class="footer-page-num">${pageNum}/${totalPages}</span>
      </div>`;
  }
}

function renderNotesPage(pageNum, quip, totalPages = 20) {
  const isEven = pageNum % 2 === 0;
  const pageClass = isEven ? 'verso-page' : 'recto-page';
  const numLines = 32;
  let linesHtml = '';
  for (let i = 0; i < numLines; i++) {
    linesHtml += `          <div class="note-line" style="flex: 1; min-height: 0; border-bottom: 1.2px solid #000000; box-sizing: border-box; margin: 0;"></div>\n`;
  }

  return `
  <!-- PAGE ${pageNum}: DEDICATED BRITISH EXERCISE NOTES PAGE -->
  <div class="page page-container ${pageClass}" id="page-${pageNum}" style="padding: 4mm 6mm;">
    <div class="page-body-full">
      <div style="border-bottom: 2px solid #000000; padding-bottom: 3px; margin-bottom: 5px;">
        <h2 style="margin: 0; font-family: 'Inter', sans-serif; font-size: 12pt; color: #000000; text-transform: uppercase; font-weight: 900; letter-spacing: 0.5px;">
          Key Topic 3 Notes &amp; Examination Strategy
        </h2>
      </div>

      <div style="flex: 1; display: flex; flex-direction: column; justify-content: space-between; min-height: 0; position: relative; border-top: 1.2px solid #000000; margin-bottom: 4px;">
        <!-- Vertical Margin Line (26mm from left edge of lines) - British Exercise Book Standard Margin -->
        <div style="position: absolute; top: 0; bottom: 0; left: 26mm; width: 1.5px; background: #000000; z-index: 2;"></div>
        
        <!-- Ruled Horizontal Lines (Standard ~8mm school pitch, flex-filled) -->
        <div style="flex: 1; display: flex; flex-direction: column; justify-content: space-between; min-height: 0;">
${linesHtml}        </div>
      </div>

      ${renderFooterStrip(pageNum, quip, totalPages)}
    </div>
  </div>`;
}

// 5 Enquiry configs with Chronological Inquiry Spines
const eighteenthNineteenthConfigs = [
  {
    lessonNum: 1,
    lessonIndex: 10,
    id: 'lesson_3_1',
    keyTopicBadge: 'KEY TOPIC 3.1',
    title: 'KT3.1: Ideas on Causes: Pasteur’s Germ Theory & Koch’s Bacteriology',
    enquiryQuestion:
      'Why did it take 30 years for Germ Theory to transform medical understanding in Britain?',
    specAnchor:
      'Germ Theory (1861); Louis Pasteur; Robert Koch; bacteriology; agar cultures, chemical dyes, and microscopes; impact on Britain.',
    tariff: 'Question 4: Explain Why [12 marks &bull; 15 mins]',
    examStem:
      'Explain why there was rapid progress in understanding the causes of disease in the period c1860–c1890. [12 marks]',
    stimulus: ["Louis Pasteur's Germ Theory (1861)", "Robert Koch's work on bacteria"],
    connectives:
      'One main reason was that... &bull; For example, ... &bull; This was important because... &bull; Another key factor was... &bull; In particular, ... &bull; Overall, the most decisive reason was... because...',
    wordBank:
      'swan-neck flask &bull; Germ Theory (1861) &bull; spontaneous generation &bull; Robert Koch &bull; agar jelly &bull; methyl violet dye &bull; tuberculosis (1882) &bull; microphotography',
    timelineMission:
      'Open the Consolidate Station in the app and branch out KT3.1 on Pages 2–3: map spontaneous generation and British scepticism (left) against Pasteur’s Germ Theory and Koch’s staining methods (right).',
    fourMark: {
      type: 'Difference',
      question:
        'Explain one way in which ideas about the cause of disease in the late nineteenth century (c1860–c1890) were different from ideas in the Renaissance (c1500–c1700). [4 marks]',
      hint: 'Contrast laboratory discoveries of specific microbes with earlier beliefs in miasma and spontaneous generation.',
      stems:
        'One way ideas about causes differed was... &bull; In the Renaissance period... &bull; In contrast, in the late nineteenth century...',
    },
    leftPageQuip:
      'Pasteur proved that rotting soup doesn’t spontaneously create germs; Koch proved which specific germs caused tuberculosis.',
    rightPageQuip:
      'Robert Koch photographed bacteria so clearly that British doctors could no longer blame bad smells for tuberculosis.',
    linedLeftQuip:
      'Pasteur proved microbes cause decay (1861); Koch proved specific bacteria cause specific diseases (1876–83).',
    linedRightQuip:
      'Structure your causal argument: demonstrate how Koch built directly upon Pasteur’s Germ Theory to revolutionise diagnosis.',
    stages: [
      {
        step: 1,
        dates: 'c1700–1850s',
        title: 'Spontaneous Generation & Miasma',
        questionHeading: 'Why did doctors believe disease created germs, rather than vice versa?',
        paraBadge: '[1.1]',
        bullets: [
          'Spontaneous generation theory',
          'Miasma stench blamed',
          'Pre-bacteriology limits',
        ],
      },
      {
        step: 2,
        dates: '1861',
        title: 'Louis Pasteur & Germ Theory',
        questionHeading: 'How did the swan-neck flask disprove spontaneous generation?',
        paraBadge: '[1.2]',
        bullets: [
          'Louis Pasteur (1861)',
          'Swan-neck flask test',
          'Airborne microbes proved',
        ],
      },
      {
        step: 3,
        dates: '1867–1876',
        title: 'British Scepticism & John Tyndall',
        questionHeading: 'Why did British doctors refuse to believe germs caused human illness?',
        paraBadge: '[1.3]',
        bullets: [
          'British medical scepticism',
          'John Tyndall experiments',
          'Charlton Bastian opposition',
        ],
      },
      {
        step: 4,
        dates: '1876–1882',
        title: 'Robert Koch & Specific Bacteria',
        questionHeading: 'How did Koch’s staining and culture methods prove specificity?',
        paraBadge: '[1.4]',
        bullets: [
          'Robert Koch bacteriology',
          'Agar jelly plates',
          'Methyl violet stains',
        ],
      },
      {
        step: 5,
        dates: '1882–1884',
        title: 'Postulates & Microphotography',
        questionHeading: 'Why was photomicrography crucial in winning British doctors over?',
        paraBadge: '[1.5]',
        bullets: [
          'Tuberculosis bacteria (1882)',
          'Cholera microbe (1883)',
          'High-resolution microphotography',
        ],
      },
    ],
  },
  {
    lessonNum: 2,
    lessonIndex: 11,
    id: 'lesson_3_2',
    keyTopicBadge: 'KEY TOPIC 3.2',
    title: 'KT3.2: Approaches to Prevention: Edward Jenner & The Smallpox Vaccine',
    enquiryQuestion:
      'Why did Edward Jenner face fierce resistance despite discovering the smallpox vaccine?',
    specAnchor:
      'Edward Jenner; development of smallpox vaccination (1796); opposition from doctors, church, and variolators; government funding and compulsory vaccination (1853).',
    tariff: 'Question 5/6: Evaluative Essay [16+4 marks &bull; 20 mins]',
    examStem:
      '‘Jenner’s development of vaccination was the most significant breakthrough in the prevention of disease in the period c1700–c1900.’ How far do you agree? [16+4 marks]',
    stimulus: ['Inoculation', 'The Public Health Act (1875)'],
    connectives:
      'On the one hand, a major breakthrough was... &bull; For example, ... &bull; This was significant because... &bull; On the other hand, an alternative factor was... &bull; In particular, ... &bull; Overall, the most decisive factor was... because...',
    wordBank:
      'Edward Jenner (1796) &bull; cowpox &bull; James Phipps &bull; smallpox &bull; variolation &bull; inoculation &bull; compulsory vaccination (1853) &bull; Anti-Vaccination League',
    timelineMission:
      'Open the Consolidate Station in the app and branch out KT3.2 on Pages 2–3: map variolation risks and anti-vaccine opposition (left) against Jenner’s 1796 cowpox trial and 1853 compulsory vaccination (right).',
    fourMark: {
      type: 'Difference',
      question:
        'Explain one way in which methods of preventing smallpox in the late eighteenth century were different from methods used in the seventeenth century. [4 marks]',
      hint: 'Contrast safe cowpox vaccination with earlier reliance on prayer, quarantine, and risky variolation.',
      stems:
        'One way prevention of smallpox differed was... &bull; In the seventeenth century... &bull; In contrast, in the late eighteenth century...',
    },
    leftPageQuip:
      'Cartoons showed vaccinated people growing cow heads and horns: proof that anti-vax memes existed long before social media.',
    rightPageQuip:
      'Jenner saved millions with cowpox, yet died before anyone could explain what a virus actually was.',
    linedLeftQuip:
      'Contrast Jenner’s empirical cowpox observation with Pasteur and Koch’s laboratory bacteriology a century later.',
    linedRightQuip:
      'Balance Jenner’s individual genius against state legislation: vaccination only conquered smallpox when made compulsory in 1853.',
    stages: [
      {
        step: 1,
        dates: '1721–1795',
        title: 'Smallpox & Inoculation',
        questionHeading: 'Why was inoculation dangerous for poor urban communities?',
        paraBadge: '[2.1]',
        bullets: [
          'Smallpox variolation inoculation',
          'Suttonian method fees',
          'Infection risk remains',
        ],
      },
      {
        step: 2,
        dates: '1796–1798',
        title: 'Edward Jenner & The Cowpox Vaccine',
        questionHeading: 'How did Jenner use scientific experimentation to test folklore?',
        paraBadge: '[2.2]',
        bullets: [
          'Edward Jenner (1796)',
          'James Phipps vaccination',
          'Cowpox blister pus',
        ],
      },
      {
        step: 3,
        dates: '1798–1810s',
        title: 'Medical & Religious Opposition',
        questionHeading: 'Why did London doctors and church leaders resist vaccination?',
        paraBadge: '[2.3]',
        bullets: [
          'Royal Society scepticism',
          'Anti-vaccine cartoon satire',
          'Cowpox contamination fears',
        ],
      },
      {
        step: 4,
        dates: '1802–1840',
        title: 'Parliamentary Funding & Adoption',
        questionHeading: 'Why did the British government abandon laissez-faire for vaccination?',
        paraBadge: '[2.4]',
        bullets: [
          'Parliamentary grants (£30,000)',
          '1840 Vaccination Act',
          'Inoculation banned legally',
        ],
      },
      {
        step: 5,
        dates: '1853–1871',
        title: 'Compulsory Acts & Anti-Vaccine League',
        questionHeading: 'Why did making vaccination compulsory spark fierce public protests?',
        paraBadge: '[2.5]',
        bullets: [
          'Compulsory Vaccination (1853)',
          '1871 Enforcement Act',
          'Dramatic smallpox eradication',
        ],
      },
    ],
  },
  {
    lessonNum: 3,
    lessonIndex: 12,
    id: 'lesson_3_3',
    keyTopicBadge: 'KEY TOPIC 3.3',
    title: 'KT3.3: Improvements in Hospital Care: Florence Nightingale & Professional Nursing',
    enquiryQuestion:
      'How did nursing pioneers and sanitary reform transform 19th-century hospital care?',
    specAnchor:
      'Florence Nightingale; hospital conditions at Scutari (1854–56); Notes on Hospitals and Notes on Nursing (1859); pavilion hospital plan; professional nursing training.',
    tariff: 'Question 4: Explain Why [12 marks &bull; 15 mins]',
    examStem:
      'Explain why the standard of hospital care and nursing improved so significantly in the second half of the nineteenth century. [12 marks]',
    stimulus: ["Florence Nightingale's work in the Crimea (1854–56)", 'The pavilion hospital plan'],
    connectives:
      'One main reason was that... &bull; For example, ... &bull; This was important because... &bull; Another key factor was... &bull; In particular, ... &bull; Overall, the most decisive reason was... because...',
    wordBank:
      "Florence Nightingale &bull; Scutari (1854) &bull; Notes on Nursing (1859) &bull; pavilion plan &bull; cross-ventilation &bull; St Thomas' Hospital &bull; trained nurses &bull; sanitation",
    timelineMission:
      'Open the Consolidate Station in the app and branch out KT3.3 on Pages 2–3: map Scutari squalor and septic wards (left) against Nightingale’s pavilion wards and St Thomas’ training school (right).',
    fourMark: {
      type: 'Difference',
      question:
        'Explain one way in which hospital care in the late nineteenth century was different from hospital care in the Medieval period. [4 marks]',
      hint: 'Contrast modern sanitary pavilion wards and trained medical care with medieval monastic care.',
      stems:
        'One way hospital care differed was... &bull; In the Medieval period... &bull; In contrast, in the late nineteenth century...',
    },
    leftPageQuip:
      'Nightingale believed miasma caused disease, yet her obsession with fresh air, scrubbing, and clean drains saved thousands of lives.',
    rightPageQuip:
      'Florence Nightingale proved that clean sheets, fresh soup, and opening windows were deadlier to infection than any Victorian medicine.',
    linedLeftQuip:
      'Nightingale transformed nursing from low-status domestic drudgery into a disciplined, respected medical profession.',
    linedRightQuip:
      'Explain how architectural design (pavilion wards) worked in tandem with trained matrons to drive down hospital mortality.',
    stages: [
      {
        step: 1,
        dates: 'c1700–1850',
        title: 'Voluntary Hospitals & Pre-Modern Nursing',
        questionHeading: 'Why were early Victorian hospital wards notorious death traps?',
        paraBadge: '[3.1]',
        bullets: [
          'Pauper hospital squalor',
          'Untrained nurse reputation',
          'Cross-infection septic wards',
        ],
      },
      {
        step: 2,
        dates: '1854–1856',
        title: 'Scutari & The Crimean War',
        questionHeading: 'How did Nightingale’s sanitary reforms drastically cut the death rate?',
        paraBadge: '[3.2]',
        bullets: [
          'Crimean War (1854)',
          'Scutari hospital sanitation',
          'Death rate plummeted (42% to 2%)',
        ],
      },
      {
        step: 3,
        dates: '1859',
        title: 'Notes on Nursing & Sanitary Science',
        questionHeading: 'Why did Nightingale’s belief in miasma still produce effective hygiene?',
        paraBadge: '[3.3]',
        bullets: [
          'Notes on Nursing (1859)',
          'Sanitary statistical charts',
          'Pavilion hospital architecture',
        ],
      },
      {
        step: 4,
        dates: '1860s',
        title: 'The Pavilion Plan Hospital Design',
        questionHeading: 'How did the pavilion plan prevent cross-infection between wards?',
        paraBadge: '[3.4]',
        bullets: [
          'Separate pavilion wards',
          'Cross-ventilation high windows',
          'Tiled washable surfaces',
        ],
      },
      {
        step: 5,
        dates: '1860–1890s',
        title: 'Professional Nurse Training & Asepsis',
        questionHeading: 'How did nurse training permanently raise the standard of hospital care?',
        paraBadge: '[3.5]',
        bullets: [
          'St Thomas\' Training School',
          'Nightingale Fund (£44,000)',
          'Professional disciplined matrons',
        ],
      },
    ],
  },
  {
    lessonNum: 4,
    lessonIndex: 13,
    id: 'lesson_3_4',
    keyTopicBadge: 'KEY TOPIC 3.4',
    title: 'KT3.4: The Surgical Revolution: Simpson’s Chloroform & Lister’s Antiseptics',
    enquiryQuestion:
      'How did 19th-century surgeons overcome the twin killers of pain and infection?',
    specAnchor:
      'Surgical breakthroughs: pain (anaesthetics: nitrous oxide, ether, James Simpson and chloroform); infection (Joseph Lister and carbolic acid; asepsis); bleeding.',
    tariff: 'Question 4: Explain Why [12 marks &bull; 15 mins]',
    examStem:
      'Explain why surgery became significantly safer in the period c1840–c1900. [12 marks]',
    stimulus: [
      "James Simpson's discovery of chloroform (1847)",
      "Joseph Lister's use of carbolic acid (1865)",
    ],
    connectives:
      'One main reason was that... &bull; For example, ... &bull; This was important because... &bull; Another key factor was... &bull; In particular, ... &bull; Overall, the most decisive reason was... because...',
    wordBank:
      'James Simpson &bull; chloroform (1847) &bull; Black Period &bull; Joseph Lister &bull; carbolic acid spray (1865) &bull; antiseptics &bull; steam sterilisation &bull; aseptic surgery',
    timelineMission:
      'Open the Consolidate Station in the app and branch out KT3.4 on Pages 2–3: map the surgical ‘Black Period’ and sepsis (left) against Simpson’s chloroform, Lister’s carbolic spray, and aseptic theatres (right).',
    fourMark: {
      type: 'Similarity',
      question:
        'Explain one way in which surgical operations in the early nineteenth century (before 1846) were similar to surgery in the Medieval period. [4 marks]',
      hint: 'Focus on raw surgical speed and physical restraint before effective chemical anaesthetics were discovered.',
      stems:
        'One way surgical operations were similar was... &bull; In the Medieval period... &bull; Similarly, in the early nineteenth century before 1846...',
    },
    leftPageQuip:
      'Chloroform conquered pain, but Lister conquered the invisible enemy: the rotting microbes thriving on surgeons’ unwashed hands.',
    rightPageQuip:
      'Surgeons used to take pride in blood-caked frock coats; Lister forced them to wash their hands and operate in carbolic acid mist.',
    linedLeftQuip:
      'The "Black Period" of surgery proved that removing pain alone was dangerous until antisepsis solved internal infection.',
    linedRightQuip:
      'Trace the surgical progression: from Liston’s raw speed, to Simpson’s chloroform, to Lister’s carbolic spray, to Koch’s steam sterilisation.',
    stages: [
      {
        step: 1,
        dates: 'c1700–1846',
        title: 'Pre-Anaesthetic Surgery: Speed & Shock',
        questionHeading: 'Why was surgical speed essential before the discovery of anaesthetics?',
        paraBadge: '[4.1]',
        bullets: [
          'Speed-focused surgery pain',
          'Surgical shock mortality',
          'Ether & nitrous oxide',
        ],
      },
      {
        step: 2,
        dates: '1847–1853',
        title: 'James Simpson & Chloroform',
        questionHeading: 'Why did the death of Hannah Greener cause panic among surgeons?',
        paraBadge: '[4.2]',
        bullets: [
          'James Simpson (1847)',
          'Chloroform anaesthetic vapour',
          'Queen Victoria childbirth (1853)',
        ],
      },
      {
        step: 3,
        dates: '1847–1865',
        title: 'The "Black Period" of Surgery',
        questionHeading: 'Why did conquering surgical pain lead to higher patient death rates?',
        paraBadge: '[4.3]',
        bullets: [
          '\'Black Period\' surgery',
          'Deeper invasive operations',
          'Hospital gangrene surge',
        ],
      },
      {
        step: 4,
        dates: '1865–1870s',
        title: 'Joseph Lister & Carbolic Acid Spray',
        questionHeading: 'How did Lister apply Germ Theory to solve hospital gangrene?',
        paraBadge: '[4.4]',
        bullets: [
          'Joseph Lister (1865)',
          'Carbolic acid spray',
          'Open-fracture antisepsis',
        ],
      },
      {
        step: 5,
        dates: '1880s–1890s',
        title: 'From Antiseptic to Aseptic Surgery',
        questionHeading: 'What is the crucial difference between antiseptic and aseptic surgery?',
        paraBadge: '[4.5]',
        bullets: [
          'Aseptic surgical theatre',
          'Steam-heated surgical sterilisers',
          'Sterile gloves & masks',
        ],
      },
    ],
  },
  {
    lessonNum: 5,
    lessonIndex: 14,
    id: 'lesson_3_5',
    keyTopicBadge: 'KEY TOPIC 3.5',
    title: 'KT3.5: Public Health & Cholera: John Snow & The 1875 Public Health Act',
    enquiryQuestion:
      'Why did it take 20 years for John Snow’s cholera discovery to change government policy?',
    specAnchor:
      'Public health: cholera epidemics; John Snow and Broad Street pump (1854); public health acts (1848 permissive vs 1875 compulsory); Bazalgette and London sewers.',
    tariff: 'Question 5/6: Evaluative Essay [16+4 marks &bull; 20 mins]',
    examStem:
      '‘The work of Snow was the main reason for improvements in public health in the period c1700–c1900.’ How far do you agree? [16+4 marks]',
    stimulus: ['Edwin Chadwick’s 1842 Report', 'The Public Health Act (1875)'],
    connectives:
      'On the one hand, a major breakthrough was... &bull; For example, ... &bull; This was significant because... &bull; On the other hand, an alternative factor was... &bull; In particular, ... &bull; Overall, the most decisive factor was... because...',
    wordBank:
      'John Snow (1854) &bull; Broad Street pump &bull; waterborne cholera &bull; Edwin Chadwick (1842) &bull; Great Stink (1858) &bull; Joseph Bazalgette &bull; Public Health Act (1875) &bull; laissez-faire',
    timelineMission:
      'Open the Consolidate Station in the app and branch out KT3.5 on Pages 2–3: map laissez-faire and the 1848 Act’s limits (left) against Snow’s 1854 Broad Street proof, Bazalgette’s sewers, and the 1875 Act (right).',
    fourMark: {
      type: 'Difference',
      question:
        'Explain one way in which government action on public health in the late nineteenth century was different from government action in the Renaissance. [4 marks]',
      hint: 'Contrast compulsory public health legislation with earlier temporary emergency measures.',
      stems:
        'One way government action differed was... &bull; In the Renaissance period... &bull; In contrast, under the 1875 Public Health Act...',
    },
    leftPageQuip:
      'Snow removed the Broad Street pump handle in 1854, proving cholera was water-borne seven years before Germ Theory.',
    rightPageQuip:
      'John Snow solved cholera with a street map and a wrench, proving forensic detective work is as powerful as a microscope.',
    linedLeftQuip:
      'Snow established waterborne transmission in 1854, but it took the Great Stink of 1858 and the 1867 Reform Act to compel government action.',
    linedRightQuip:
      'Weigh Snow’s epidemiological genius against Chadwick’s sanitary report, Bazalgette’s sewers, and the compulsory 1875 Public Health Act.',
    stages: [
      {
        step: 1,
        dates: '1831–1848',
        title: 'Epidemic Terror & Edwin Chadwick',
        questionHeading: 'Why did towns refuse to set up health boards under the 1848 Act?',
        paraBadge: '[5.1]',
        bullets: [
          'Cholera epidemics (1831–1854)',
          'Laissez-faire government policy',
          'Permissive 1848 Health Act',
        ],
      },
      {
        step: 2,
        dates: '1854',
        title: 'John Snow & The Broad Street Pump',
        questionHeading: 'How did Snow use epidemiological mapping to prove water transmission?',
        paraBadge: '[5.2]',
        bullets: [
          'John Snow Soho (1854)',
          'Broad Street spot map',
          'Pump handle removed',
        ],
      },
      {
        step: 3,
        dates: '1854–1858',
        title: 'Board of Health & Miasma Orthodoxy',
        questionHeading: 'Why did the medical establishment refuse to accept Snow’s water theory?',
        paraBadge: '[5.3]',
        bullets: [
          'Water company comparison',
          'Southwark vs Lambeth',
          'Waterborne transmission proved',
        ],
      },
      {
        step: 4,
        dates: '1858–1865',
        title: 'The Great Stink & Bazalgette’s Sewers',
        questionHeading: 'Why did fear of miasma paradoxically save thousands from cholera?',
        paraBadge: '[5.4]',
        bullets: [
          'Great Stink (1858)',
          'Joseph Bazalgette sewers',
          'Underground London interceptors',
        ],
      },
      {
        step: 5,
        dates: '1875',
        title: 'The 1875 Public Health Act: End of Laissez-Faire',
        questionHeading: 'Why was the 1875 Act the definitive death blow to laissez-faire?',
        paraBadge: '[5.5]',
        bullets: [
          '1875 Public Health Act',
          'Compulsory town sewers',
          'End of laissez-faire',
        ],
      },
    ],
  },
];
require('./components/resolve_unit_enquiries.cjs').syncWorkbookEnquiryConfigs('edexcel_medicine', eighteenthNineteenthConfigs, { slice: [10, 15] });

const { applyCanonicalStageOverrides } = require('./components/canonical_stage_loader.cjs');
applyCanonicalStageOverrides('edexcel_medicine', eighteenthNineteenthConfigs);

function buildBookletConfig() {
  return {
    eraKey: '18th_19th',
    keyTopicNum: 3,
    dateRange: 'c1700–c1900',
    title: 'Medicine in 18th & 19th Century Britain',
    subtitle: 'c1700–c1900: Ideas on Causes, Prevention, Hospital Care, Surgery & Public Health',
    totalPages: 20,
    runningFooterLeft: 'Key Topic 3: Medicine in 18th & 19th Century Britain (c1700–c1900) • For Edexcel GCSE (1HI0/11)',
    runningFooterRight: 'The History Department • HistoryStep • Retain for GCSE Revision',
    cover: {
      imgRel: 'units/edexcel_medicine/assets/authentic_18th_19th.jpg',
      isLandscape: true,
      alt: 'James Gillray, The Cow-Pock—or—the Wonderful Effects of the New Inoculation! (1802)',
      title: 'The Cow-Pock—or—the Wonderful Effects of the New Inoculation!',
      creator: 'James Gillray (pub. Hannah Humphrey)',
      date: '12 June 1802',
      repository: 'The British Museum (BM 1868,0808.7042)',
      heading: 'From Georgian Satire to Germ Theory & Public Health',
      para1:
        'In 1796, Edward Jenner proved cowpox prevented deadly smallpox—sparking fierce Georgian opposition lampooned in Gillray’s 1802 satire—while John Snow mapped Soho’s 1854 cholera outbreak back to the Broad Street pump.',
      para2:
        'Simpson’s chloroform (1847) and Nightingale’s hospital sanitation (1854–60) curbed pain and filth before Pasteur’s Germ Theory (1861) and Koch’s bacteriology (1876–83) shattered miasma—fuelling Lister’s antiseptics and supporting the compulsory 1875 Public Health Act.',
      discussionPrompt:
        'How did science, individual genius, and government compulsion combine to transform medicine between 1700 and 1900?',
    },
    spinePart1: {
      badge: 'CHRONOLOGY SPREAD • PART 1',
      periodTag: '18TH & 19TH CENTURY • SPECIFICATION ANCHORS (1796–1854)',
      heading: 'Vaccination, Anaesthetics & Early Public Health Battles',
      instruction:
        'At the end of each lesson, review your lesson notes and key terms to branch out your mind-map across the open page (Problems & Opposition to the left • Breakthroughs & Impact to the right).',
      nodes: [
        {
          date: '1796',
          title: 'Edward Jenner &amp; Smallpox Vaccine',
          kt: 'KT 3.2',
          leftCue: '◂ Variolation Risk &amp; Opposition',
          rightCue: 'Cowpox Trial &amp; 1853 Law ▸',
        },
        {
          date: '1847',
          title: 'James Simpson &amp; Chloroform',
          kt: 'KT 3.4',
          leftCue: '◂ Dosage Fear &amp; Black Period',
          rightCue: 'Pain-Free Invasive Surgery ▸',
        },
        {
          date: '1848',
          title: 'First Public Health Act (Permissive)',
          kt: 'KT 3.5',
          leftCue: '◂ Laissez-Faire &amp; Ratepayers',
          rightCue: 'Chadwick Report &amp; Voluntary Act ▸',
        },
        {
          date: '1854',
          title: 'John Snow &amp; Broad Street Pump',
          kt: 'KT 3.5',
          leftCue: '◂ Soho Cholera &amp; Miasma Doubt',
          rightCue: 'Spot Map &amp; Pump Handle Proof ▸',
        },
      ],
    },
    spinePart2: {
      badge: 'CHRONOLOGY SPREAD • PART 2',
      periodTag: '18TH & 19TH CENTURY • SPECIFICATION ANCHORS (1854–1882)',
      heading: 'Hospital Reform, Bacteriology, Antisepsis & Compulsory Public Health',
      instruction:
        'At the end of each lesson, review your lesson notes and key terms to branch out your mind-map across the open page (Scientific Discovery to the left • Clinical & State Reform to the right).',
      nodes: [
        {
          date: '1854–59',
          title: 'Florence Nightingale &amp; Nursing',
          kt: 'KT 3.3',
          leftCue: '◂ Scutari Squalor &amp; Mortality',
          rightCue: 'Pavilion Wards &amp; Nurse School ▸',
        },
        {
          date: '1861',
          title: 'Louis Pasteur’s Germ Theory',
          kt: 'KT 3.1',
          leftCue: '◂ Spontaneous Generation Myth',
          rightCue: 'Swan-Neck Flasks &amp; Microbes ▸',
        },
        {
          date: '1865',
          title: 'Joseph Lister &amp; Carbolic Spray',
          kt: 'KT 3.4',
          leftCue: '◂ Sepsis &amp; Surgeon Resistance',
          rightCue: 'Antiseptics to Aseptic Theatre ▸',
        },
        {
          date: '1875–82',
          title: '1875 Health Act &amp; Robert Koch',
          kt: 'KT 3.5 &bull; 3.1',
          leftCue: '◂ Koch Stains Specific Bacteria',
          rightCue: 'Compulsory Sewers &amp; Clean Water ▸',
        },
      ],
    },
    anchorDates: [
      { date: '1796', event: 'Edward Jenner vaccinates James Phipps' },
      { date: '1847', event: 'James Simpson discovers chloroform' },
      { date: '1854', event: 'Snow’s cholera map; Nightingale at Scutari' },
      { date: '1861', event: 'Louis Pasteur publishes Germ Theory' },
      { date: '1865', event: 'Joseph Lister pioneers carbolic spray' },
      { date: '1875', event: 'Compulsory Second Public Health Act' },
    ],
    lessons: eighteenthNineteenthConfigs,
  };
}

function build18th19thTwoPageWorkbook() {
  const booklet = buildBookletConfig();
  const imgBuf = fs.readFileSync(path.join(ROOT_DIR, booklet.cover.imgRel));
  const coverB64 = `data:image/jpeg;base64,${imgBuf.toString('base64')}`;
  return buildMedicineThematicWorkbook(booklet, coverB64);
}

async function main() {
  const booklet = buildBookletConfig();
  await compileMedicineThematicWorkbook(booklet);
}

if (require.main === module) {
  main().catch((err) => {
    console.error('❌ Error compiling 18th-19th Century workbook:', err);
    process.exit(1);
  });
}

module.exports = {
  buildBookletConfig,
  build18th19thTwoPageWorkbook,
  eighteenthNineteenthConfigs,
};
