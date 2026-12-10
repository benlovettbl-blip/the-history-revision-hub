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

function renderFooterStrip(pageNum, quip, totalPages = 16) {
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

function renderNotesPage(pageNum, quip, totalPages = 16) {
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
          Key Topic 4 Notes &amp; Examination Strategy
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

// 5 Dedicated Modern Medicine Enquiry Configs with Chronological Inquiry Spines
const modernConfigs = [
  {
    lessonNum: 1,
    lessonIndex: 15,
    id: 'lesson_4_1',
    keyTopicBadge: 'KEY TOPIC 4.1',
    title: 'KT4.1: Ideas on Causes: Genetics, DNA & The Human Genome Project',
    enquiryQuestion:
      'Why did the discovery of DNA revolutionise understanding of disease causes, yet take decades to yield treatments?',
    specAnchor:
      'Genetics and DNA: Mendel; Rosalind Franklin (Photograph 51), Watson and Crick (double helix 1953); the Human Genome Project (1990–2003); genetic screening and hereditary disease.',
    tariff: 'Question 4: Explain Why [12 marks &bull; 15 mins]',
    examStem:
      'Explain why there was rapid progress in understanding the causes of disease in the period c1950 to the present. [12 marks]',
    stimulus: ["Rosalind Franklin's Photograph 51 (1952)", 'The Human Genome Project (1990–2003)'],
    connectives:
      'One main reason was that... &bull; For example, ... &bull; This was important because... &bull; Another key factor was... &bull; In particular, ... &bull; Overall, the most decisive reason was... because...',
    wordBank:
      'Gregor Mendel &bull; Rosalind Franklin &bull; Photograph 51 (1952) &bull; Watson & Crick &bull; double helix model &bull; Human Genome Project (1990–2003) &bull; gene screening &bull; hereditary disease',
    timelineMission:
      'Open the Consolidate Station in the app and branch out KT4.1 on Pages 2–3: map Franklin’s Photograph 51 and the double helix (left) against the Human Genome Project and hereditary gene screening (right).',
    fourMark: {
      type: 'Difference',
      question:
        'Explain one way in which scientific methods for investigating disease causes in the late twentieth century (c1950–c2000) were different from methods used in the late nineteenth century (c1870–c1900). [4 marks]',
      hint: 'Contrast computerized DNA sequencing with manual microscopic staining with chemical dyes.',
      stems:
        'One way methods differed was... &bull; In the late nineteenth century... &bull; In contrast, by the late twentieth century...',
    },
    leftPageQuip:
      'Franklin’s 62-hour X-ray exposure provided the decisive physical evidence that DNA was a double helix.',
    rightPageQuip:
      'Sequencing 3 billion base pairs in the human genome took 13 years; now geneticists can read our biological code.',
    linedLeftQuip:
      'X-ray crystallography transformed genetics from abstract heredity into precise molecular biology.',
    linedRightQuip:
      'Evaluate both breakthroughs: explain how Photograph 51 provided the structural foundation for the Human Genome Project.',
    stages: [
      {
        step: 1,
        dates: 'c1900–1940s',
        title: 'Mendel & Early Genetics',
        questionHeading: 'Why did early doctors struggle to explain hereditary traits?',
        paraBadge: '[1.1]',
        bullets: [
          'Gregor Mendel genetics',
          'Chromosomes observed',
          'Unknown hereditary mechanism',
        ],
      },
      {
        step: 2,
        dates: '1951–1952',
        title: 'Franklin & Photograph 51',
        questionHeading: 'How did Photograph 51 prove DNA’s helical structure?',
        paraBadge: '[1.2]',
        bullets: [
          'Rosalind Franklin',
          'X-ray crystallography',
          'Photograph 51 (1952)',
        ],
      },
      {
        step: 3,
        dates: '1953',
        title: 'Watson & Crick’s Model',
        questionHeading: 'How did base pairing explain hereditary replication?',
        paraBadge: '[1.3]',
        bullets: [
          'Watson & Crick model',
          'Double helix structure',
          'DNA base pairing',
        ],
      },
      {
        step: 4,
        dates: '1990–2003',
        title: 'Human Genome Project',
        questionHeading: 'Why was mapping 3 billion base pairs a medical milestone?',
        paraBadge: '[1.4]',
        bullets: [
          'Human Genome Project',
          'Mapped 3bn base pairs',
          'International teamwork',
        ],
      },
      {
        step: 5,
        dates: '2000s–Present',
        title: 'Screening & Treatment Gap',
        questionHeading: 'Why did understanding causes outpace finding cures?',
        paraBadge: '[1.5]',
        bullets: [
          'Genetic screening',
          'BRCA1/2 gene testing',
          'Gene therapy lag',
        ],
      },
    ],
  },
  {
    lessonNum: 2,
    lessonIndex: 16,
    id: 'lesson_4_2',
    keyTopicBadge: 'KEY TOPIC 4.2',
    title: 'KT4.2: Lifestyle Factors & The Technological Revolution in Diagnosis',
    enquiryQuestion:
      'Were high-tech diagnostic scanners more vital to modern health than state lifestyle campaigns?',
    specAnchor:
      'Lifestyle factors and diagnosis: shift from infectious to chronic disease; non-invasive diagnosis: Röntgen (X-rays), CT scanners (Hounsfield 1971), MRI; endoscopes, blood and ultrasound testing; lifestyle campaigns.',
    tariff: 'Question 5/6: Evaluative Essay [16+4 marks &bull; 20 mins]',
    examStem:
      '‘Advances in science and technology in diagnosis were more important than government lifestyle campaigns in improving health in Britain c1900–present.’ How far do you agree? [16+4 marks]',
    stimulus: ['Wilhelm Röntgen’s X-rays (1895)', 'The 2007 smoking ban in public places'],
    connectives:
      'On the one hand, high-tech diagnosis was vital because... &bull; For example, ... &bull; This was significant because... &bull; On the other hand, lifestyle campaigns mattered because... &bull; In particular, ... &bull; Overall, the most decisive factor was... because...',
    wordBank:
      'Wilhelm Röntgen (1895) &bull; X-rays &bull; CT scanner (1971) &bull; Godfrey Hounsfield &bull; MRI &bull; non-invasive imaging &bull; 2007 smoking ban &bull; Change4Life',
    timelineMission:
      'Open the Consolidate Station in the app and branch out KT4.2 on Pages 2–3: map Röntgen’s X-rays, Hounsfield’s CT, and MRI scans (left) against lifestyle campaigns and the 2007 smoking ban (right).',
    fourMark: {
      type: 'Difference',
      question:
        'Explain one way in which methods of diagnosing illness in the late twentieth century (c1970–present) were different from methods used in the nineteenth century (c1800–c1900). [4 marks]',
      hint: 'Contrast non-invasive 3D internal scanning and blood labs with external observation and exploratory surgery.',
      stems:
        'One way diagnosis differed was... &bull; In the nineteenth century... &bull; In contrast, by the late twentieth century...',
    },
    leftPageQuip:
      'Bertha Röntgen cried "I have seen my death!" upon seeing her bones; doctors saw the dawn of non-invasive diagnosis.',
    rightPageQuip:
      'Hounsfield’s CT scanner combined rotating X-rays with digital computers to slice through soft body tissue.',
    linedLeftQuip:
      'From Wilhelm Röntgen’s 1895 X-ray to Godfrey Hounsfield’s 1971 CT scanner: imaging banished exploratory surgery.',
    linedRightQuip:
      'Establish clear criteria: high-tech machines detect existing illness; public health campaigns prevent illness before it occurs.',
    stages: [
      {
        step: 1,
        dates: '1895–1918',
        title: 'Röntgen & Early X-Rays',
        questionHeading: 'How did X-rays transform surgical trauma diagnosis in WWI?',
        paraBadge: '[2.1]',
        bullets: [
          'Wilhelm Röntgen (1895)',
          'Marie Curie mobile vans',
          'Shrapnel detection',
        ],
      },
      {
        step: 2,
        dates: '1930s–1960s',
        title: 'Blood Labs & Endoscopy',
        questionHeading: 'Why was fiber-optic endoscopy superior to exploratory surgery?',
        paraBadge: '[2.2]',
        bullets: [
          'Blood tests & typing',
          'Centrifuges & biopsy',
          'Fiber-optic endoscopes',
        ],
      },
      {
        step: 3,
        dates: '1971–1980s',
        title: 'Hounsfield’s CT & MRI',
        questionHeading: 'Why did CT scans transform internal soft-tissue diagnosis?',
        paraBadge: '[2.3]',
        bullets: [
          'Godfrey Hounsfield (1971)',
          'EMI CT body scanning',
          'MRI magnetic imaging',
        ],
      },
      {
        step: 4,
        dates: 'c1950–1980s',
        title: 'Epidemiological Shift',
        questionHeading: 'What drove the shift from infectious to lifestyle diseases?',
        paraBadge: '[2.4]',
        bullets: [
          'Antibiotics curb fevers',
          'Higher life expectancy',
          'Cancers & heart disease',
        ],
      },
      {
        step: 5,
        dates: '1980s–Present',
        title: 'State Lifestyle Campaigns',
        questionHeading: 'Why do governments favour lifestyle prevention over treatment?',
        paraBadge: '[2.5]',
        bullets: [
          '1983 Seatbelt legislation',
          '2007 Public smoking ban',
          'Sugar tax & Change4Life',
        ],
      },
    ],
  },
  {
    lessonNum: 3,
    lessonIndex: 17,
    id: 'lesson_4_3',
    keyTopicBadge: 'KEY TOPIC 4.3',
    title: 'KT4.3: Magic Bullets, High-Tech Treatments & The Birth of the NHS',
    enquiryQuestion:
      'Was the establishment of the NHS in 1948 more transformative than the development of magic bullets?',
    specAnchor:
      'Magic bullets and healthcare: Ehrlich (Salvarsan 606), Domagk (Prontosil); high-tech treatments: dialysis, hip replacements; Beveridge Report (1942); Bevan and the foundation of the NHS (1948); universal healthcare.',
    tariff: 'Question 5/6: Evaluative Essay [16+4 marks &bull; 20 mins]',
    examStem:
      '‘The establishment of the NHS in 1948 was the most significant turning point in medical care in the period c1900–present.’ How far do you agree? [16+4 marks]',
    stimulus: ['The National Health Service (1948)', 'The discovery of Salvarsan 606 (1909)'],
    connectives:
      'On the one hand, the NHS was transformative because... &bull; For example, ... &bull; This was significant because... &bull; On the other hand, magic bullets were crucial because... &bull; In particular, ... &bull; Overall, the most decisive factor was... because...',
    wordBank:
      'Paul Ehrlich &bull; Salvarsan 606 (1909) &bull; Gerhard Domagk &bull; Prontosil (1932) &bull; William Beveridge (1942) &bull; Aneurin Bevan &bull; NHS (1948) &bull; free at point of delivery',
    timelineMission:
      'Open the Consolidate Station in the app and branch out KT4.3 on Pages 2–3: map Ehrlich’s Salvarsan 606 and Domagk’s Prontosil (left) against the Beveridge Report and Bevan’s 1948 NHS launch (right).',
    fourMark: {
      type: 'Difference',
      question:
        'Explain one way in which healthcare access in Britain after 1948 was different from healthcare access in the 1930s. [4 marks]',
      hint: 'Contrast free universal healthcare funded by taxation with private fees and voluntary charity hospitals.',
      stems:
        'One way healthcare access differed was... &bull; In the 1930s... &bull; In contrast, after 1948...',
    },
    leftPageQuip:
      'Ehrlich tested 605 failed arsenic compounds before compound 606 finally cured syphilis in 1909.',
    rightPageQuip:
      'Bevan overcame doctor opposition by "stuffing their mouths with gold," launching the NHS on 5 July 1948.',
    linedLeftQuip:
      'Salvarsan 606 and Prontosil proved chemicals could destroy specific internal microbes without destroying the patient.',
    linedRightQuip:
      'Weigh institutional reform against pharmacology: free healthcare means little without effective drugs to prescribe.',
    stages: [
      {
        step: 1,
        dates: '1906–1909',
        title: 'Ehrlich & Salvarsan 606',
        questionHeading: 'Why was Salvarsan 606 termed the first "magic bullet"?',
        paraBadge: '[3.1]',
        bullets: [
          'Paul Ehrlich research',
          'Magic bullet concept',
          'Salvarsan 606 (1909)',
        ],
      },
      {
        step: 2,
        dates: '1932–1935',
        title: 'Domagk & Prontosil',
        questionHeading: 'How did Prontosil prove synthetic drugs could kill microbes?',
        paraBadge: '[3.2]',
        bullets: [
          'Gerhard Domagk (1932)',
          'Prontosil red dye',
          'Sulfa drug revolution',
        ],
      },
      {
        step: 3,
        dates: '1942',
        title: 'The Beveridge Report',
        questionHeading: 'How did WWII unity create momentum for state healthcare?',
        paraBadge: '[3.3]',
        bullets: [
          '1942 Beveridge Report',
          'Five Giant Evils',
          'Post-war welfare state',
        ],
      },
      {
        step: 4,
        dates: '1945–1948',
        title: 'Bevan & Launch of the NHS',
        questionHeading: 'How did Bevan compromise to persuade resistant doctors?',
        paraBadge: '[3.4]',
        bullets: [
          'Aneurin Bevan (1948)',
          'BMA doctor compromise',
          'Free universal healthcare',
        ],
      },
      {
        step: 5,
        dates: '1950s–Present',
        title: 'High-Tech Care & Costs',
        questionHeading: 'Why has modern medical success created financial strain?',
        paraBadge: '[3.5]',
        bullets: [
          'Kidney dialysis units',
          'Hip replacement surgery',
          'Rising NHS cost pressures',
        ],
      },
    ],
  },
  {
    lessonNum: 4,
    lessonIndex: 18,
    id: 'lesson_4_4',
    keyTopicBadge: 'KEY TOPIC 4.4',
    title: 'KT4.4: Case Study 1: The Antibiotic Revolution: Fleming, Florey & Chain and Penicillin',
    enquiryQuestion:
      'Why did penicillin require a global war and American industrial might to become a mass-produced cure?',
    specAnchor:
      'Case study: The Antibiotic Revolution: Fleming’s discovery (1928); Florey and Chain (Oxford purification 1938–40); wartime need and US mass production (industrial deep-tank fermentation 1941–44); D-Day supply; antibiotic resistance.',
    tariff: 'Question 4: Explain Why [12 marks &bull; 15 mins]',
    examStem:
      'Explain why penicillin was successfully developed and mass-produced in the period 1928–1945. [12 marks]',
    stimulus: ['Alexander Fleming’s discovery (1928)', 'The impact of the Second World War'],
    connectives:
      'One main reason was that... &bull; For example, ... &bull; This was important because... &bull; Another key factor was... &bull; In particular, ... &bull; Overall, the most decisive reason was... because...',
    wordBank:
      'Alexander Fleming (1928) &bull; penicillin &bull; Howard Florey &bull; Ernst Chain &bull; Norman Heatley &bull; Albert Alexander (1941) &bull; deep-tank fermentation &bull; mass production (1944)',
    timelineMission:
      'Open the Consolidate Station in the app and branch out KT4.4 on Pages 2–3: map Fleming’s 1928 discovery and Oxford purification (left) against US deep-tank fermentation, D-Day doses, and superbugs (right).',
    fourMark: {
      type: 'Similarity',
      question:
        'Explain one way in which Fleming’s discovery of penicillin in 1928 was similar to Jenner’s development of vaccination in 1796. [4 marks]',
      hint: 'Focus on both breakthroughs relying on accidental observations of natural organisms protecting against disease.',
      stems:
        'One way both discoveries were similar was... &bull; In 1796, Jenner... &bull; Similarly, in 1928, Fleming...',
    },
    leftPageQuip:
      'Fleming almost washed his petri dish in Lysol, but noticed a clear halo where mould destroyed golden staphylococci.',
    rightPageQuip:
      'The Oxford team grew penicillin in bedpans; American factories brewed it in 10,000-gallon fermentation vats.',
    linedLeftQuip:
      'Fleming observed penicillin in 1928; Florey and Chain purified it in 1940; US wartime industry mass-produced it in 1944.',
    linedRightQuip:
      'Show how individual observation, scientific teamwork, wartime necessity, and US capital combined to create mass antibiotics.',
    stages: [
      {
        step: 1,
        dates: '1928–1929',
        title: 'Fleming’s Discovery',
        questionHeading: 'Why could Fleming not turn mould into a clinical medicine?',
        paraBadge: '[4.1]',
        bullets: [
          'Alexander Fleming (1928)',
          'Penicillium notatum mould',
          'Staphylococcus halo',
        ],
      },
      {
        step: 2,
        dates: '1938–1940',
        title: 'Florey & Chain at Oxford',
        questionHeading: 'How did Florey and Chain overcome the challenge of purifying penicillin?',
        paraBadge: '[4.2]',
        bullets: [
          'Florey & Chain (Oxford)',
          'Purifying active penicillin',
          'Norman Heatley apparatus',
        ],
      },
      {
        step: 3,
        dates: '1940–1941',
        title: 'Mice Trials & Albert Alexander',
        questionHeading: 'Why was Alexander’s trial both a success and a tragedy?',
        paraBadge: '[4.3]',
        bullets: [
          '1940 Lethal mice trial',
          'Albert Alexander (1941)',
          'Supply exhaustion death',
        ],
      },
      {
        step: 4,
        dates: '1941–1944',
        title: 'US Government & Mass Production',
        questionHeading: 'How did US industrial mass-production transform wartime supply?',
        paraBadge: '[4.4]',
        bullets: [
          'US government funding',
          'Deep fermentation tanks',
          '2.3m D-Day doses',
        ],
      },
      {
        step: 5,
        dates: '1944–Present',
        title: 'D-Day & Superbugs',
        questionHeading: 'Why did Fleming warn that antibiotic overuse causes resistance?',
        paraBadge: '[4.5]',
        bullets: [
          'Allied troop survival',
          '1945 Nobel Prize',
          'MRSA superbug threat',
        ],
      },
    ],
  },
  {
    lessonNum: 5,
    lessonIndex: 19,
    id: 'lesson_4_5',
    keyTopicBadge: 'KEY TOPIC 4.5',
    title: 'KT4.5: Case Study 2: The Fight Against Lung Cancer (21st Century)',
    enquiryQuestion:
      'How have modern science and government action combined to fight lung cancer?',
    specAnchor:
      'The fight against lung cancer in the twenty-first century: diagnostic science (chest X-rays vs high-resolution CT, PET-CT, bronchoscopy); surgical and clinical treatments (VATS keyhole lobectomy, CyberKnife radiotherapy, targeted immunotherapy); compulsory government prevention (Health Act 2006, 2007 public smoking ban, 2016 plain packaging, 2024 smoke-free generation).',
    tariff: 'Question 5/6: Evaluative Essay [16+4 marks &bull; 20 mins]',
    examStem:
      '‘Government action was the main reason for progress in combating lung cancer in the twenty-first century.’ How far do you agree? [16+4 marks]',
    stimulus: [
      'The Health Act 2006 (2007 public smoking ban)',
      'High-tech diagnostic scans and treatments',
    ],
    connectives:
      'On the one hand, government action was decisive because... &bull; For example, ... &bull; This was significant because... &bull; On the other hand, high-tech treatments mattered because... &bull; In particular, ... &bull; Overall, the most decisive factor was... because...',
    wordBank:
      'CT scans &bull; PET-CT &bull; bronchoscopy &bull; biopsy &bull; VATS keyhole surgery &bull; CyberKnife radiotherapy &bull; immunotherapy (pembrolizumab) &bull; 2007 public smoking ban &bull; plain packaging (2016) &bull; Pantone 448 C',
    timelineMission:
      'Open the Consolidate Station in the app and branch out KT4.5 on Pages 2–3: map PET-CT scans, VATS keyhole surgery, and immunotherapy (left) against the 2007 smoking ban and 2016 plain packs (right).',
    fourMark: {
      type: 'Difference',
      question:
        'Explain one way in which the diagnosis of lung cancer was different in the twenty-first century from diagnosis in the nineteenth century. [4 marks]',
      hint: 'Focus on nineteenth-century doctors relying on external stethoscopes and post-mortem autopsies, whereas twenty-first-century clinicians use high-resolution CT scans and bronchoscopy to detect living tumors.',
      stems:
        'One way diagnosis was different was... &bull; In the nineteenth century, ... &bull; In contrast, in the twenty-first century, ...',
    },
    leftPageQuip:
      'Despite high-tech oncology, 10-year lung cancer survival is only ~10%: statutory prevention remains far more powerful than clinical cure.',
    rightPageQuip:
      'From the 2007 indoor ban to 2016 olive-green plain packs: government compulsion plunged adult smoking from 65% in 1950 to under 13% today.',
    linedLeftQuip:
      'Early lung cancer is largely asymptomatic because lungs lack pain nerves: high-tech CT and PET scans are vital to spot minute nodules.',
    linedRightQuip:
      'Compare 1875 sewers with 2007 smoking bans: state compulsion consistently achieves greater public health impact than laissez-faire.',
    stages: [
      {
        step: 1,
        dates: '2000s–Present',
        title: 'The Diagnostic Challenge',
        questionHeading: 'Why is early lung cancer so difficult to detect?',
        paraBadge: '[5.1]',
        bullets: [
          'Few pain receptors',
          'Asymptomatic growth',
          'Late Stage 3/4 detection',
        ],
      },
      {
        step: 2,
        dates: '2000s–Present',
        title: 'High-Tech Diagnostic Scans',
        questionHeading: 'How do CT and PET scans improve cancer detection?',
        paraBadge: '[5.2]',
        bullets: [
          'High-resolution CT scans',
          'PET-CT tracer imaging',
          'Bronchoscopy & biopsy',
        ],
      },
      {
        step: 3,
        dates: '2000s–Present',
        title: 'Keyhole Surgery & CyberKnife',
        questionHeading: 'How has technology reduced treatment trauma?',
        paraBadge: '[5.3]',
        bullets: [
          'VATS keyhole lobectomy',
          'Chest cracking avoided',
          'CyberKnife pinpoint rays',
        ],
      },
      {
        step: 4,
        dates: '2000s–Present',
        title: 'Targeted Genetic Oncology',
        questionHeading: 'How does immunotherapy harness the immune system?',
        paraBadge: '[5.4]',
        bullets: [
          'Tumour DNA sequencing',
          'Targeted pharmacotherapy',
          'Targeted immunotherapy',
        ],
      },
      {
        step: 5,
        dates: '2006–Present',
        title: 'Government Statutory Action',
        questionHeading: 'Why has state legislation proved more effective than cure?',
        paraBadge: '[5.5]',
        bullets: [
          '2007 Public smoking ban',
          '2016 Plain packaging',
          'Smoke-free generation law',
        ],
      },
    ],
  },
];
require('./components/resolve_unit_enquiries.cjs').syncWorkbookEnquiryConfigs('edexcel_medicine', modernConfigs, { slice: [15, 20] });

const { applyCanonicalStageOverrides } = require('./components/canonical_stage_loader.cjs');
applyCanonicalStageOverrides('edexcel_medicine', modernConfigs);

function buildBookletConfig() {
  return {
    eraKey: 'modern',
    keyTopicNum: 4,
    dateRange: 'c1900–present',
    title: 'Medicine in Modern Britain, c1900–present',
    subtitle: 'c1900–present: Ideas on Causes, Diagnostic Technology, The NHS, Penicillin & Lung Cancer',
    totalPages: 20,
    runningFooterLeft: 'Key Topic 4: Medicine in Modern Britain (c1900–present) • For Edexcel GCSE (1HI0/11)',
    runningFooterRight: 'The History Department • The History Revision Hub • Retain for GCSE Revision',
    cover: {
      imgRel: 'public/images/bevan_first_day_nhs_1948.jpg',
      isLandscape: true,
      alt: 'Health Minister Aneurin Bevan visiting first NHS patient Sylvia Beckingham at Park Hospital, 5 July 1948',
      title: 'Aneurin Bevan with First NHS Patient Sylvia Beckingham, Park Hospital',
      creator: 'Central Office of Information',
      date: '5 July 1948',
      repository: 'The National Archives (INF 2/145)',
      heading: 'Magic Bullets, The NHS & High-Tech Science',
      para1:
        'From Ehrlich’s Salvarsan 606 and Fleming, Florey, and Chain’s penicillin to Franklin, Watson, and Crick’s 1953 DNA double helix and the Human Genome Project, laboratory science uncovered molecular and genetic causes of disease.',
      para2:
        'The launch of the National Health Service in July 1948 guaranteed universal free care, while CT and MRI scans, keyhole surgery, immunotherapy, and strict smoking laws reshaped twenty-first-century public health.',
      discussionPrompt:
        'Why has government action been just as important as high-tech science in improving British health since 1900?',
    },
    spinePart1: {
      badge: 'CHRONOLOGY SPREAD • PART 1',
      periodTag: 'MODERN BRITAIN • SPECIFICATION ANCHORS (1909–1948)',
      heading: 'Magic Bullets, Mass Antibiotics & Universal Healthcare',
      instruction:
        'At the end of each lesson, review your lesson notes and key terms to branch out your mind-map across the open page (Scientific & Wartime Drivers to the left • Clinical & State Impact to the right).',
      nodes: [
        {
          date: '1909–32',
          title: 'Magic Bullets: Salvarsan &amp; Prontosil',
          kt: 'KT 4.3',
          leftCue: '◂ Ehrlich 606 &amp; Domagk Dyes',
          rightCue: 'Targeted Chemical Cure Era ▸',
        },
        {
          date: '1928',
          title: 'Alexander Fleming Finds Penicillin',
          kt: 'KT 4.4',
          leftCue: '◂ Petri Dish Mould Discovery',
          rightCue: 'Purification &amp; Funding Limits ▸',
        },
        {
          date: '1940–44',
          title: 'Florey, Chain &amp; US Mass Production',
          kt: 'KT 4.4',
          leftCue: '◂ Oxford Trials &amp; US Deep Vats',
          rightCue: 'D-Day Supply &amp; Superbug Risk ▸',
        },
        {
          date: '1948',
          title: 'Aneurin Bevan &amp; Birth of the NHS',
          kt: 'KT 4.3',
          leftCue: '◂ Beveridge Report &amp; BMA Deal',
          rightCue: 'Free Universal Healthcare ▸',
        },
      ],
    },
    spinePart2: {
      badge: 'CHRONOLOGY SPREAD • PART 2',
      periodTag: 'MODERN BRITAIN • SPECIFICATION ANCHORS (1953–PRESENT)',
      heading: 'DNA Genetics, High-Tech Scanners & The Fight Against Lung Cancer',
      instruction:
        'At the end of each lesson, review your lesson notes and key terms to branch out your mind-map across the open page (Genetics & Scanners to the left • Treatments & Prevention Laws to the right).',
      nodes: [
        {
          date: '1953',
          title: 'Franklin, Watson &amp; Crick: DNA Helix',
          kt: 'KT 4.1',
          leftCue: '◂ X-Ray Photo 51 &amp; Base Pairs',
          rightCue: 'Hereditary Disease Explained ▸',
        },
        {
          date: '1971–90',
          title: 'CT, MRI Scanners &amp; Endoscopy',
          kt: 'KT 4.2',
          leftCue: '◂ Hounsfield CT &amp; Fiber-Optics',
          rightCue: 'Non-Invasive Soft-Tissue Scans ▸',
        },
        {
          date: '2003',
          title: 'The Human Genome Project Mapped',
          kt: 'KT 4.1',
          leftCue: '◂ 3 Billion Base Pairs Mapped',
          rightCue: 'Gene Screening vs Therapy Lag ▸',
        },
        {
          date: '2007–24',
          title: 'Lung Cancer: Oncology &amp; State Bans',
          kt: 'KT 4.5 &bull; 4.2',
          leftCue: '◂ PET-CT, VATS &amp; Immunotherapy',
          rightCue: '2007 Smoking Ban &amp; Plain Packs ▸',
        },
      ],
    },
    anchorDates: [
      { date: '1909', event: 'Paul Ehrlich develops Salvarsan 606' },
      { date: '1928', event: 'Alexander Fleming finds penicillin mould' },
      { date: '1941', event: 'Florey & Chain run first human trials' },
      { date: '1948', event: 'National Health Service launches (5 July)' },
      { date: '1953', event: 'Franklin, Watson & Crick solve DNA helix' },
      { date: '2007', event: 'Smoking banned in enclosed public spaces' },
    ],
    lessons: modernConfigs,
  };
}

function buildModernTwoPageWorkbook() {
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
    console.error('❌ Error compiling Modern Medicine workbook:', err);
    process.exit(1);
  });
}

module.exports = {
  buildBookletConfig,
  buildModernTwoPageWorkbook,
  modernConfigs,
};
