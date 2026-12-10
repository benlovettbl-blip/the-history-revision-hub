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
          Key Topic 2 Notes &amp; Examination Strategy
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

// ============================================================================
// 5 Dedicated Renaissance Enquiry Lesson Configurations (100% Black & White)
// ============================================================================
const renaissanceConfigs = [
  {
    lessonIndex: 5,
    lessonNum: 1,
    id: 'lesson_2_1',
    keyTopicBadge: 'KEY TOPIC 2.1',
    title: 'KT2.1: The New Spirit of Enquiry: Humanism, The Printing Press & The Royal Society',
    enquiryQuestion:
      'How did new technologies and scientific societies challenge traditional medical authority?',
    specAnchor:
      'Medical Renaissance: Humanism; the printing press (c1440); the Royal Society (1660); microscopes and scientific observation.',
    tariff: 'Question 4: Explain Why [12 marks &bull; 15 mins]',
    examStem:
      'Explain why new ideas in medicine were able to spread more rapidly in the period c1500–c1700. [12 marks]',
    stimulus: ['The invention of the printing press (c1440)', 'The Royal Society (1660)'],
    connectives:
      'One main reason was that... &bull; For example, ... &bull; This was important because... &bull; Another key factor was... &bull; In particular, ... &bull; Overall, the most decisive reason was... because...',
    wordBank:
      'Gutenberg press (c1440) &bull; William Caxton (1476) &bull; clerical monopoly &bull; vernacular translations &bull; Royal Society (1660) &bull; Royal Charter (1662) &bull; Nullius in Verba &bull; Philosophical Transactions (1665) &bull; peer review &bull; animalcules &bull; Robert Hooke (1665)',
    timelineMission:
      'Open the Consolidate Station in the app and branch out KT2.1 on Pages 2–3: map Gutenberg’s press and humanism (left) against the Royal Society’s peer review and Hooke’s Micrographia (right).',
    fourMark: {
      type: 'Similarity',
      question:
        'Explain one way in which ideas about the cause of disease in the Renaissance (c1500–c1700) were similar to ideas in the Medieval period (c1250–c1500). [4 marks]',
      hint: 'Focus on persistent beliefs in miasma, supernatural forces, and humoral imbalance despite new anatomical knowledge.',
      stems:
        'One way ideas were similar was... &bull; In the Medieval period... &bull; Similarly, in the Renaissance...',
    },
    leftPageQuip:
      'Gutenberg gave the world movable type; the Royal Society gave the world peer review. Neither cured a cold, but both destroyed ignorance.',
    rightPageQuip:
      'Nullius in Verba: "Take nobody’s word for it." A brilliant motto for science, and a great rule for evaluating historical sources.',
    linedLeftQuip:
      'The printing press ended the Church’s monopoly on text copying: for the first time, radical medical treatises could not simply be suppressed.',
    linedRightQuip:
      'Explain the mechanism: the Royal Society’s journal (Philosophical Transactions) allowed European scientists to confirm and repeat experiments.',
    stages: [
      {
        step: 1,
        dates: 'c1440–1476',
        title: 'The Movable Metal Printing Press',
        questionHeading: 'Why did printing break the clerical monopoly on medical learning?',
        paraBadge: '[1.1]',
        bullets: [
          'Gutenberg printing press',
          'Movable metal type',
          'Rapid book mass-production',
        ],
      },
      {
        step: 2,
        dates: 'c1500',
        title: 'Renaissance Humanism & Ancient Texts',
        questionHeading: 'How did humanism inspire physicians to challenge Galen?',
        paraBadge: '[1.2]',
        bullets: [
          'Humanism scholarly inquiry',
          'Original Greek translations',
          'Challenging Galenic dogma',
        ],
      },
      {
        step: 3,
        dates: '1660',
        title: 'Foundation of the Royal Society',
        questionHeading: 'Why was experimental observation central to the Royal Society?',
        paraBadge: '[1.3]',
        bullets: [
          'Royal Society founded (1660)',
          'Royal charter Charles II',
          '\'Nullius in Verba\' motto',
        ],
      },
      {
        step: 4,
        dates: '1665',
        title: 'Philosophical Transactions & Peer Review',
        questionHeading: 'How did scientific journals speed up the exchange of medical knowledge?',
        paraBadge: '[1.4]',
        bullets: [
          'Philosophical Transactions (1665)',
          'Scientific paper peer-sharing',
          'Empirical laboratory debates',
        ],
      },
      {
        step: 5,
        dates: '1665–1670s',
        title: 'Early Microscopes & Animalcules',
        questionHeading: 'Why did 17th-century microscopes fail to transform medical treatment?',
        paraBadge: '[1.5]',
        bullets: [
          'Compound light microscopes',
          'Robert Hooke Micrographia',
          'Leeuwenhoek \'animalcules\'',
        ],
      },
    ],
  },
  {
    lessonIndex: 6,
    lessonNum: 2,
    id: 'lesson_2_2',
    keyTopicBadge: 'KEY TOPIC 2.2',
    title: 'KT2.2: Thomas Sydenham & The Art of Bedside Observation',
    enquiryQuestion: 'Why was Thomas Sydenham known as the ‘English Hippocrates’?',
    specAnchor:
      'Thomas Sydenham (‘The English Hippocrates’); bedside observation; classification of diseases (Observationes Medicae, 1676); treatments.',
    tariff: 'Question 4: Explain Why [12 marks &bull; 15 mins]',
    examStem:
      'Explain why Thomas Sydenham was an important figure in the development of medicine in the seventeenth century. [12 marks]',
    stimulus: [
      'Observationes Medicae (1676)',
      'Treatments for smallpox and malaria (cinchona bark)',
    ],
    connectives:
      'One main reason was that... &bull; For example, ... &bull; This was important because... &bull; Another key factor was... &bull; In particular, ... &bull; Overall, the most decisive reason was... because...',
    wordBank:
      'Thomas Sydenham &bull; English Hippocrates &bull; bedside clinical observation &bull; Observationes Medicae (1676) &bull; species of disease &bull; scarlet fever vs. measles &bull; Cinchona bark (quinine) &bull; cool therapy for smallpox &bull; laudanum',
    timelineMission:
      'Open the Consolidate Station in the app and branch out KT2.2 on Pages 2–3: map Sydenham’s bedside symptom notes (left) against Observationes Medicae and Peruvian bark for malaria (right).',
    fourMark: {
      type: 'Difference',
      question:
        'Explain one way in which ideas about the treatment of disease in the Renaissance (c1500–c1700) were different from the Medieval period (c1250–c1500). [4 marks]',
      hint: 'Focus on Sydenham’s specific treatments (e.g. Peruvian bark for malaria) versus universal humoral purging.',
      stems:
        'One way treatments differed was... &bull; In the Medieval period... &bull; In contrast, in the Renaissance...',
    },
    leftPageQuip:
      'Sydenham told medical students: "Go to the bedside, there alone can you learn disease." Textbooks are great, but patients actually have the symptoms.',
    rightPageQuip:
      'Cool therapy for smallpox: opening windows and throwing off blankets. Radical in 1670, entirely sensible today.',
    linedLeftQuip:
      'Sydenham broke with tradition by treating diseases as specific external illnesses with unique characteristics, rather than unique personal humoral imbalances.',
    linedRightQuip:
      'Explain the impact: by proving cinchona bark cured only ague (malaria), Sydenham proved specific remedies could target specific diseases.',
    stages: [
      {
        step: 1,
        dates: '1660s',
        title: 'Rejecting Book Learning at the Bedside',
        questionHeading:
          'Why did Sydenham believe bedside observation surpassed textbook learning?',
        paraBadge: '[2.1]',
        bullets: [
          'Thomas Sydenham bedside',
          'Close clinical observation',
          'Detailed symptom logging',
        ],
      },
      {
        step: 2,
        dates: '1666–1670s',
        title: 'Quinine & Cinchona Bark for Malaria',
        questionHeading: 'Why did cinchona bark for malaria challenge traditional humoral balance?',
        paraBadge: '[2.2]',
        bullets: [
          'Cinchona bark (quinine)',
          'Specific cures ague',
          'Challenging humour balance',
        ],
      },
      {
        step: 3,
        dates: 'c1670s',
        title: 'Cool Therapy for Smallpox Fevers',
        questionHeading: 'Why did Sydenham’s cool treatment drastically cut smallpox deaths?',
        paraBadge: '[2.3]',
        bullets: [
          'Cool therapy treatment',
          'Fresh bedroom ventilation',
          'Discarding heavy blankets',
        ],
      },
      {
        step: 4,
        dates: '1676',
        title: 'Observationes Medicae & Disease Classification',
        questionHeading:
          'How did classifying diseases challenge traditional individual humoral theory?',
        paraBadge: '[2.4]',
        bullets: [
          'Medical botany taxonomy',
          'Differential disease diagnosis',
          'Observationes Medicae (1676)',
        ],
      },
      {
        step: 5,
        dates: '1680s',
        title: 'The Limits of Sydenham’s Legacy',
        questionHeading: 'Why did medical treatments remain mostly medieval despite Sydenham?',
        paraBadge: '[2.5]',
        bullets: [
          'Persistent miasma belief',
          'Pre-bacteriology limits',
          'Bleeding methods retained',
        ],
      },
    ],
  },
  {
    lessonIndex: 7,
    lessonNum: 3,
    id: 'lesson_2_3',
    keyTopicBadge: 'KEY TOPIC 2.3',
    title: 'KT2.3: Andreas Vesalius & The Anatomical Revolution',
    enquiryQuestion: 'How did Andreas Vesalius revolutionise the study of human anatomy?',
    specAnchor:
      'Andreas Vesalius; The Fabric of the Human Body (De Humani Corporis Fabrica, 1543); human dissection; correcting Galen’s errors.',
    tariff: 'Question 4: Explain Why [12 marks &bull; 15 mins]',
    examStem:
      'Explain why Vesalius made significant breakthroughs in the understanding of human anatomy in the period c1500–c1700. [12 marks]',
    stimulus: [
      'De Humani Corporis Fabrica (1543)',
      'Dissection of human corpses rather than animals',
    ],
    connectives:
      'One main reason was that... &bull; For example, ... &bull; This was important because... &bull; Another key factor was... &bull; In particular, ... &bull; Overall, the most decisive reason was... because...',
    wordBank:
      'Andreas Vesalius &bull; Padua University &bull; human dissection &bull; De Humani Corporis Fabrica (1543) &bull; anatomical woodcuts &bull; jawbone (mandible) &bull; breastbone segments &bull; Barbary apes vs. humans &bull; Thomas Geminus',
    timelineMission:
      'Open the Consolidate Station in the app and branch out KT2.3 on Pages 2–3: map Vesalius’s human dissections at Padua (left) against Galen’s corrected errors and practical treatment limits (right).',
    fourMark: {
      type: 'Similarity',
      question:
        'Explain one way in which methods of anatomical training in the Renaissance (c1500–c1700) were similar to anatomical training in the nineteenth century. [4 marks]',
      hint: 'Focus on direct physical dissection of human bodies as the foundation of surgical education.',
      stems:
        'One way anatomical training was similar was... &bull; In the Renaissance period... &bull; Similarly, in the nineteenth century...',
    },
    leftPageQuip:
      'Vesalius proved Galen had been dissecting pigs, dogs, and apes for 1,300 years. The human jawbone is one piece, not two. Awkward for Galenists!',
    rightPageQuip:
      'De Humani Corporis Fabrica was published in 1543—the exact same year Copernicus published that the earth revolved around the sun. A good year for science.',
    linedLeftQuip:
      'Vesalius insisted that medical professors perform dissections themselves, rather than sitting in high chairs while barbers hacked away below.',
    linedRightQuip:
      'Explain the limitation: while Vesalius proved Galen wrong on over 200 anatomical points, his discoveries did not immediately cure a single disease.',
    stages: [
      {
        step: 1,
        dates: '1537',
        title: 'Professor of Surgery at Padua University',
        questionHeading: 'Why was a professor dissecting human bodies revolutionary in 1537?',
        paraBadge: '[3.1]',
        bullets: [
          'Andreas Vesalius Padua',
          'Direct human dissection',
          'Scalpel in hand',
        ],
      },
      {
        step: 2,
        dates: '1540',
        title: 'Proving Galen Wrong on Human Anatomy',
        questionHeading: 'How did Vesalius prove Galen had made anatomical mistakes?',
        paraBadge: '[3.2]',
        bullets: [
          'Galenic errors corrected',
          'Single-bone human jaw',
          'Three-segment breastbone',
        ],
      },
      {
        step: 3,
        dates: '1543',
        title: 'Publication of De Humani Corporis Fabrica',
        questionHeading: 'Why was The Fabrica considered a masterpiece of Renaissance science?',
        paraBadge: '[3.3]',
        bullets: [
          'De Fabrica (1543)',
          'Master woodcut plates',
          'Johannes Oporinus printing',
        ],
      },
      {
        step: 4,
        dates: '1545–1553',
        title: 'Thomas Geminus & Dissemination in Britain',
        questionHeading: 'How did English translations spread Vesalius’s ideas to barber-surgeons?',
        paraBadge: '[3.4]',
        bullets: [
          'Thomas Geminus engravings',
          'English anatomy manual',
          'Barber-surgeon education',
        ],
      },
      {
        step: 5,
        dates: 'c1560',
        title: 'Fierce Opposition & Practical Limitations',
        questionHeading:
          'Why did Vesalius’s anatomical discoveries fail to save sick patients immediately?',
        paraBadge: '[3.5]',
        bullets: [
          'Conservative professor backlash',
          'Vesalius court resignation',
          'Empirical anatomy legacy',
        ],
      },
    ],
  },
  {
    lessonIndex: 8,
    lessonNum: 4,
    id: 'lesson_2_4',
    keyTopicBadge: 'KEY TOPIC 2.4',
    title: 'KT2.4: William Harvey & The Circulation of the Blood',
    enquiryQuestion:
      'How did William Harvey prove the circulation of the blood, and why was it resisted?',
    specAnchor:
      'William Harvey; circulation of the blood; De Motu Cordis (1628); the heart as a mechanical pump; veins and one-way valves; limitations.',
    tariff: 'Question 4: Explain Why [12 marks &bull; 15 mins]',
    examStem:
      'Explain why William Harvey’s discovery of the circulation of the blood was a major breakthrough in medicine in the seventeenth century. [12 marks]',
    stimulus: ['De Motu Cordis (1628)', 'Mechanical pump calculations and vein experiments'],
    connectives:
      'One main reason was that... &bull; For example, ... &bull; This was important because... &bull; Another key factor was... &bull; In particular, ... &bull; Overall, the most decisive reason was... because...',
    wordBank:
      'William Harvey &bull; De Motu Cordis (1628) &bull; circulation of the blood &bull; mechanical pump &bull; one-way pocket valves &bull; tied-arm ligature experiment &bull; quantitative calculation &bull; Marcello Malpighi (1661) &bull; capillaries',
    timelineMission:
      'Open the Consolidate Station in the app and branch out KT2.4 on Pages 2–3: map Harvey’s refutation of Galen’s liver theory (left) against his mechanical pump proof and Malpighi’s capillaries (right).',
    fourMark: {
      type: 'Difference',
      question:
        'Explain one way in which ideas about the human body in the Renaissance (c1500–c1700) were different from the Medieval period (c1250–c1500). [4 marks]',
      hint: 'Contrast Harvey’s dynamic mechanical circulation model with Galen’s belief that the liver manufactured fresh blood consumed by organs.',
      stems:
        'One way ideas differed was... &bull; In the Medieval period... &bull; In contrast, in the Renaissance...',
    },
    leftPageQuip:
      'Galen thought the liver made fresh blood like a factory; Harvey calculated you would need to produce 250 litres a day. Mathematics: the ultimate Galen-slayer.',
    rightPageQuip:
      'Harvey tied a bandage around an arm and watched the veins swell. Simple experiment, monumental consequence for human physiology.',
    linedLeftQuip:
      'Harvey treated the heart as a mechanical pump, reflecting the Scientific Revolution’s obsession with clockwork mechanisms and engineering.',
    linedRightQuip:
      'Explain the resistance: contemporary physicians mocked Harvey as "circulator" (charlatan) because admitting he was right meant Galen was fundamentally wrong.',
    stages: [
      {
        step: 1,
        dates: 'c1615',
        title: 'Dissecting Cold-Blooded Animals & Human Cadavers',
        questionHeading: 'Why did Harvey study cold-blooded animals to understand the human heart?',
        paraBadge: '[4.1]',
        bullets: [
          'Girolamo Fabricius valves',
          'One-way blood flow',
          'Cold frog dissections',
        ],
      },
      {
        step: 2,
        dates: '1620s',
        title: 'The Mechanical Pump & Quantitative Proof',
        questionHeading: 'How did mathematical calculations prove Galen’s theory impossible?',
        paraBadge: '[4.2]',
        bullets: [
          'Circulation mathematical proof',
          'Heart mechanical pump',
          'Galenic liver theory refuted',
        ],
      },
      {
        step: 3,
        dates: '1628',
        title: 'Publication of De Motu Cordis',
        questionHeading: 'Why did Harvey publish his research abroad rather than in England?',
        paraBadge: '[4.3]',
        bullets: [
          'De Motu Cordis (1628)',
          'Forearm tight-ligature test',
          'Venous valve demonstration',
        ],
      },
      {
        step: 4,
        dates: '1630s–1650s',
        title: 'Ridicule by ‘Galenists’ & Lost Patients',
        questionHeading: 'Why was Harvey’s discovery fiercely rejected by established doctors?',
        paraBadge: '[4.4]',
        bullets: [
          'Conservative medical opposition',
          'Losing private clients',
          'Slow university adoption',
        ],
      },
      {
        step: 5,
        dates: '1661',
        title: 'Marcello Malpighi Confirms Capillaries',
        questionHeading: 'Why was the discovery of capillaries the final proof Harvey was right?',
        paraBadge: '[4.5]',
        bullets: [
          'Marcello Malpighi (1661)',
          'Microscopic capillary vessels',
          'Circulatory proof complete',
        ],
      },
    ],
  },
  {
    lessonIndex: 9,
    lessonNum: 5,
    id: 'lesson_2_5',
    keyTopicBadge: 'KEY TOPIC 2.5',
    title: 'KT2.5: Continuity in Treatment & The Great Plague of London (1665)',
    enquiryQuestion:
      'Why did treatments during the Great Plague of 1665 show so much continuity with 1348?',
    specAnchor:
      'Continuity in treatment and prevention; the Great Plague of London (1665); comparison with the Black Death; plague orders; quarantine.',
    tariff: 'Question 5/6: Thematic Essay [16 marks + 4 marks SPaG &bull; 25 mins]',
    examStem:
      '‘Approaches to dealing with the Great Plague in 1665 were completely different from approaches to the Black Death in 1348.’ How far do you agree? Explain your answer. [16 marks + 4 marks SPaG]',
    stimulus: [
      'Mayor’s plague orders and quarantine (red crosses)',
      'Beliefs in miasma, astrology, and supernatural causes',
    ],
    connectives:
      'One main reason was that... &bull; For example, ... &bull; This was important because... &bull; Another key factor was... &bull; In particular, ... &bull; Overall, the most decisive reason was... because...',
    wordBank:
      'Great Plague of London (1665) &bull; Lord Mayor’s orders &bull; searchers of the dead &bull; red crosses &bull; "Lord have mercy upon us" &bull; quarantine &bull; pest houses &bull; slaughter of 40,000 dogs and cats &bull; smoking tar barrels &bull; dead carts',
    timelineMission:
      'Open the Consolidate Station in the app and branch out KT2.5 on Pages 2–3: map 1665 continuities with 1348 (left) against the Lord Mayor’s quarantine orders, pest houses, and watchmen (right).',
    fourMark: {
      type: 'Difference',
      question:
        'Explain one way in which government responses to the Great Plague of London (1665) were different from government responses to the Black Death (1348). [4 marks]',
      hint: 'Contrast systematic quarantine, red crosses, and pest houses in 1665 with rudimentary 1349 street cleaning.',
      stems:
        'One way government responses differed was... &bull; During the Black Death (1348)... &bull; In contrast, during the Great Plague (1665)...',
    },
    leftPageQuip:
      '1665: They killed 40,000 dogs and cats to stop the plague. The real culprits—the rat fleas—enjoyed a predator-free paradise.',
    rightPageQuip:
      'Red crosses on doors, armed watchmen, and smoking tar barrels. London in 1665 was a nightmare of disease, quarantine, and municipal panic.',
    linedLeftQuip:
      'Despite 150 years of Renaissance anatomy, when epidemic plague returned in 1665, treatments were virtually identical to 1348.',
    linedRightQuip:
      'Weigh continuity versus change: while government organisation improved (quarantine, pest houses), medical understanding of the cause remained 100% medieval.',
    stages: [
      {
        step: 1,
        dates: 'Spring 1665',
        title: 'The Outbreak in St Giles-in-the-Fields',
        questionHeading:
          'Why did the rich flee London while the poor suffered catastrophic mortality?',
        paraBadge: '[5.1]',
        bullets: [
          'Great Plague (1665)',
          'Charles II court flight',
          'St Giles parish outbreak',
        ],
      },
      {
        step: 2,
        dates: 'Summer 1665',
        title: 'Continuity of Humoral & Supernatural Beliefs',
        questionHeading: 'Why did people still use 14th-century remedies in 1665?',
        paraBadge: '[5.2]',
        bullets: [
          'Wrath of God & miasma',
          'Plague water & pomanders',
          'Pigeon bubo remedies',
        ],
      },
      {
        step: 3,
        dates: '1665',
        title: 'Mayor’s Orders & Pest Houses',
        questionHeading:
          'How did local government action in 1665 show greater organisation than 1348?',
        paraBadge: '[5.3]',
        bullets: [
          'Mayor quarantine orders',
          'Red cross marked doors',
          'Parish pest houses',
        ],
      },
      {
        step: 4,
        dates: '1665',
        title: 'Slaughter of Dogs & Smoking Tar Barrels',
        questionHeading: 'Why was slaughtering cats and dogs a tragic medical mistake?',
        paraBadge: '[5.4]',
        bullets: [
          'Culling dogs & cats',
          'Street barrel fires',
          'Tobacco smoke warding',
        ],
      },
      {
        step: 5,
        dates: 'Winter 1665',
        title: 'The Dead Carts & East Smithfield Pits',
        questionHeading: 'How devastating was the demographic impact of the 1665 epidemic?',
        paraBadge: '[5.5]',
        bullets: [
          'London dead carts',
          '100,000 plague deaths',
          'Bills of Mortality records',
        ],
      },
    ],
  },
];
require('./components/resolve_unit_enquiries.cjs').syncWorkbookEnquiryConfigs('edexcel_medicine', renaissanceConfigs, { slice: [5, 10] });

const { applyCanonicalStageOverrides } = require('./components/canonical_stage_loader.cjs');
applyCanonicalStageOverrides('edexcel_medicine', renaissanceConfigs);

function buildBookletConfig() {
  return {
    eraKey: 'renaissance',
    keyTopicNum: 2,
    dateRange: 'c1500–c1700',
    title: 'The Medical Renaissance in Britain, c1500–c1700',
    subtitle: 'c1500–c1700: Humanism, Anatomy, Circulation, Scientific Observation & The Great Plague',
    totalPages: 20,
    runningFooterLeft: 'Key Topic 2: The Medical Renaissance in Britain (c1500–c1700) • For Edexcel GCSE (1HI0/11)',
    runningFooterRight: 'The History Department • The History Revision Hub • Retain for GCSE Revision',
    cover: {
      imgRel: 'public/images/vesalius_fabrica_frontispiece.jpg',
      isLandscape: false,
      alt: 'Title Page Frontispiece of Andreas Vesalius, De Humani Corporis Fabrica (1543)',
      title: 'Title Page of De Humani Corporis Fabrica',
      creator: 'Jan Steven van Calcar / Andreas Vesalius',
      date: '1543',
      repository: 'The British Library (C.54.k.12)',
      heading: 'Humanism, Dissection & The Scientific Revolution',
      para1:
        'Humanist scholarship, Gutenberg’s movable-type printing press, and the Royal Society broke the Church’s control of medical books and championed direct observation over blind trust in Galen.',
      para2:
        'Vesalius’s anatomical dissections (1543), William Harvey’s proof of blood circulation (1628), and Thomas Sydenham’s bedside diagnosis transformed medical knowledge, even though responses to the 1665 Great Plague still relied on miasma and quarantine.',
      discussionPrompt:
        'Why did breakthroughs in anatomy and physiology between 1500 and 1700 take so long to improve everyday medical cures?',
    },
    spinePart1: {
      badge: 'CHRONOLOGY SPREAD • PART 1',
      periodTag: 'MEDICAL RENAISSANCE • SPECIFICATION ANCHORS (c1440–1660)',
      heading: 'New Spirit of Enquiry, Human Dissection & Blood Circulation',
      instruction:
        'At the end of each lesson, review your lesson notes and key terms to branch out your mind-map across the open page (Challenges to Tradition to the left • Breakthroughs & Limits to the right).',
      nodes: [
        {
          date: 'c.1440',
          title: 'Printing Press &amp; Humanist Enquiry',
          kt: 'KT 2.1',
          leftCue: '◂ Church Monopoly Broken',
          rightCue: 'Mass-Printed Medical Texts ▸',
        },
        {
          date: '1543',
          title: 'Andreas Vesalius: De Fabrica',
          kt: 'KT 2.3',
          leftCue: '◂ Human Dissection vs Galen',
          rightCue: '300+ Errors Corrected &amp; Limits ▸',
        },
        {
          date: '1628',
          title: 'William Harvey: Blood Circulation',
          kt: 'KT 2.4',
          leftCue: '◂ Galen’s Liver Myth Refuted',
          rightCue: 'Heart Pump &amp; One-Way Valves ▸',
        },
        {
          date: '1660',
          title: 'The Royal Society &amp; Nullius in Verba',
          kt: 'KT 2.1',
          leftCue: '◂ Charles II Royal Charter',
          rightCue: 'Peer Review &amp; Transactions ▸',
        },
      ],
    },
    spinePart2: {
      badge: 'CHRONOLOGY SPREAD • PART 2',
      periodTag: 'MEDICAL RENAISSANCE • SPECIFICATION ANCHORS (1661–1676)',
      heading: 'Optical Proof, Bedside Observation & The Great Plague of London (1665)',
      instruction:
        'At the end of each lesson, review your lesson notes and key terms to branch out your mind-map across the open page (Continuity in Ideas to the left • Change in Practice to the right).',
      nodes: [
        {
          date: '1661–65',
          title: 'Malpighi’s Capillaries &amp; Hooke',
          kt: 'KT 2.1 &bull; 2.4',
          leftCue: '◂ Early Compound Microscopes',
          rightCue: 'Capillaries &amp; Micrographia ▸',
        },
        {
          date: '1665',
          title: 'Great Plague: Continuity of Ideas',
          kt: 'KT 2.5',
          leftCue: '◂ Miasma, Sin &amp; Astrology',
          rightCue: 'Transference, Herbs &amp; Fires ▸',
        },
        {
          date: '1665',
          title: 'Lord Mayor’s Orders &amp; Quarantine',
          kt: 'KT 2.5',
          leftCue: '◂ Watchmen &amp; Red Cross Doors',
          rightCue: 'Pest Houses &amp; Animal Culls ▸',
        },
        {
          date: '1676',
          title: 'Thomas Sydenham: Observationes',
          kt: 'KT 2.2',
          leftCue: '◂ Clinical Bedside Symptoms',
          rightCue: 'Disease Species &amp; Quinine ▸',
        },
      ],
    },
    anchorDates: [
      { date: '1440s/76', event: 'Printing press spreads medical books to England' },
      { date: '1543', event: 'Vesalius publishes De Humani Corporis Fabrica' },
      { date: '1628', event: 'Harvey proves one-way circulation of blood' },
      { date: '1660', event: 'Royal Society founded in London' },
      { date: '1665', event: 'Great Plague of London & Mayor’s Orders' },
      { date: '1676', event: 'Sydenham publishes Observationes Medicae' },
    ],
    lessons: renaissanceConfigs,
  };
}

function buildRenaissanceTwoPageWorkbook() {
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
    console.error('❌ Error compiling Renaissance workbook:', err);
    process.exit(1);
  });
}

module.exports = {
  buildBookletConfig,
  buildRenaissanceTwoPageWorkbook,
  buildMedicineTwoPageWorkbook: buildRenaissanceTwoPageWorkbook,
  renaissanceConfigs,
};
