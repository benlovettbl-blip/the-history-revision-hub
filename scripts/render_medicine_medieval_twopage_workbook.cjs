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
          Key Topic 1 Notes &amp; Examination Strategy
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
// 5 Dedicated Medieval Enquiry Lesson Configurations (100% Black & White)
// ============================================================================
const medievalConfigs = [
  {
    lessonIndex: 0,
    lessonNum: 1,
    id: 'lesson_1_1',
    keyTopicBadge: 'KEY TOPIC 1.1',
    title: 'KT1.1: Supernatural & Religious Explanations of Disease',
    enquiryQuestion: 'Why did the Catholic Church dominate medieval explanations of disease?',
    specAnchor:
      'Supernatural & religious causes; Catholic Church influence; astrology & planetary conjunctions.',
    tariff: 'Question 5: Evaluative Essay [16 marks + 4 marks SPaG &bull; 25 mins]',
    examStem:
      '‘In the medieval period (c1250–c1500), ideas about the cause of illness were mainly based on religion.’ How far do you agree? Explain your answer. [16 marks + 4 marks SPaG]',
    stimulus: ['the Church', 'miasma'],
    connectives:
      'To a large extent, it can be argued that... &bull; On the one hand, a major religious belief was that... &bull; Furthermore, this meant that... &bull; On the other hand, an alternative rational explanation was... &bull; In conclusion, the decisive reason why...',
    wordBank:
      'divine punishment &bull; original sin &bull; flagellants &bull; tithes &bull; pilgrimage &bull; Canterbury &bull; Galen &bull; Theory of the Four Humours &bull; miasma &bull; foul vapours &bull; astrology &bull; 1345 planetary conjunction',
    timelineMission:
      'Open the Consolidate Station in the app and branch out KT1.1 on Pages 2–3: map Church manuscript control and Roger Bacon’s arrest (left) against pilgrimage and prayer (right).',
    fourMark: {
      type: 'Similarity',
      question:
        'Explain one way in which ideas about the cause of disease in the Medieval period (c1250–c1500) were similar to ideas in the Renaissance period (c1500–c1700). [4 marks]',
      hint: 'Identify 1 valid similarity, then explain with specific historical detail from both named eras.',
      stems:
        'One way ideas were similar was that... &bull; In the Medieval period... &bull; Similarly, in the Renaissance...',
    },
    leftPageQuip:
      'If you develop a fever in 1300, church logic dictates you definitely committed a sin last Tuesday. Time to buy a pilgrimage badge!',
    rightPageQuip:
      'Galen wrote it, monks copied it, nobody dared question it. Because questioning Galen wasn’t just bad science—it was a heresy trial.',
    linedLeftQuip:
      'Questioning Galen or Church doctrine in 1300 was not just bad science — it was an immediate charge of heresy.',
    linedRightQuip:
      'Explain the monopoly: monks hand-copied manuscripts in scriptoria, so Christian ideas of divine punishment went unchallenged.',
    stages: [
      {
        step: 1,
        dates: 'c1250',
        title: 'Divine Retribution & Original Sin',
        questionHeading: 'Why was disease believed to be a direct punishment sent by God?',
        paraBadge: '[1.1]',
        bullets: [
          'Divine punishment for sin',
          'Original sin & human fallen state',
          'Prayer & repentance as primary cure',
        ],
      },
      {
        step: 2,
        dates: 'c1280',
        title: 'Moral Taint: Leprosy & Social Stigma',
        questionHeading: 'Why was leprosy viewed as visible proof of divine judgment?',
        paraBadge: '[1.2]',
        bullets: [
          'Biblical leprosy moral stigma',
          'Exile to isolated Lazar houses',
          'Warning wooden clappers & bells',
        ],
      },
      {
        step: 3,
        dates: '1345',
        title: 'Astrological Influences & The Zodiac Man',
        questionHeading: 'How did the Church reconcile astrology with Christian doctrine?',
        paraBadge: '[1.3]',
        bullets: [
          'Zodiac Man parchment wheels',
          '1345 planetary conjunction',
          'Mars, Saturn & Jupiter alignment',
        ],
      },
      {
        step: 4,
        dates: 'c1350',
        title: 'Spiritual Intercession, Relics & Pilgrimage',
        questionHeading: 'Why did sick people turn to pilgrimage shrines rather than doctors?',
        paraBadge: '[1.4]',
        bullets: [
          'Arduous pilgrimage to Canterbury',
          'Kissing holy relics of saints',
          'Chantry masses & sale of indulgences',
        ],
      },
      {
        step: 5,
        dates: 'c1400',
        title: 'Monastic Scriptoria, Galen & Censorship',
        questionHeading: 'Why did church enforcement of Galen prevent medical progress?',
        paraBadge: '[1.5]',
        bullets: [
          'Monastic scriptoria Latin copying',
          'Galen purposeful creator dogma',
          'Roger Bacon imprisoned for heresy (1277)',
        ],
      },
    ],
  },
  {
    lessonIndex: 1,
    lessonNum: 2,
    id: 'lesson_1_2',
    keyTopicBadge: 'KEY TOPIC 1.2',
    title: 'KT1.2: Rational Explanations: Hippocrates, Galen & The Four Humours',
    enquiryQuestion:
      'Why did ancient ideas like the Four Humours and miasma dominate medieval medicine?',
    specAnchor:
      'Rational explanations: Four Humours (Hippocrates), Theory of Opposites (Galen), Miasma; diagnostic tools.',
    tariff: 'Question 4: Explain Why [12 marks &bull; 15 mins]',
    examStem:
      'Explain why there was little change in medicine in England during the medieval period (c1250–c1500). [12 marks]',
    stimulus: ['Galen', 'monastery hospitals'],
    connectives:
      'One main reason was that... &bull; For example, ... &bull; This was important because... &bull; Another key factor was... &bull; In particular, ... &bull; Overall, the most decisive reason was... because...',
    wordBank:
      'Theory of the Four Humours &bull; Theory of Opposites &bull; Claudius Galen &bull; Catholic Church &bull; papal authority &bull; heresy &bull; Roger Bacon &bull; monastery hospitals &bull; care not cure &bull; lack of dissection',
    timelineMission:
      'Open the Consolidate Station in the app and branch out KT1.2 on Pages 2–3: map humoral imbalance and miasma (left) against Galen’s Theory of Opposites and uroscopy charts (right).',
    fourMark: {
      type: 'Difference',
      question:
        'Explain one way in which ideas about the cause of disease in the Medieval period (c1250–c1500) were different from ideas in the Modern period (c1900–present). [4 marks]',
      hint: 'Identify 1 valid difference, then explain with specific historical detail from both named eras.',
      stems:
        'One way ideas differed was that... &bull; In the Medieval period... &bull; In contrast, in the Modern period...',
    },
    leftPageQuip:
      'Cold and wet? Have some hot dry pepper. Too much blood? Let’s slice your arm open. Galen’s logic was flawless, provided you survived the cure.',
    rightPageQuip:
      'Sniffing urine, tasting urine, holding urine up to the window. 14th-century diagnostics was 90% liquid inspection and 10% guessing.',
    linedLeftQuip:
      'Hippocrates separated medicine from religion; Galen created a complete logical system that answered every symptom without needing dissection.',
    linedRightQuip:
      'Explain the logic: the Theory of Opposites provided clear, practical action for every physician, even when the patient grew worse.',
    stages: [
      {
        step: 1,
        dates: 'c460 BC',
        title: 'Hippocrates & Natural Observation',
        questionHeading: 'How did Hippocrates separate medicine from superstition?',
        paraBadge: '[2.1]',
        bullets: [
          'Hippocratic clinical method',
          'Rejection of gods',
          'Hippocratic Oath ethics',
        ],
      },
      {
        step: 2,
        dates: 'c1250',
        title: 'The Four Bodily Humours',
        questionHeading: 'Why did humoral theory seem logical to medieval people?',
        paraBadge: '[2.2]',
        bullets: [
          'Four bodily humours',
          'Blood, phlegm & biles',
          'Seasonal balance system',
        ],
      },
      {
        step: 3,
        dates: 'c1280',
        title: 'Galen’s Theory of Opposites',
        questionHeading: 'How did the Theory of Opposites provide practical treatment rules?',
        paraBadge: '[2.3]',
        bullets: [
          'Galen Theory of Opposites',
          'Contraries cure contraries',
          'Animal dissection errors',
        ],
      },
      {
        step: 4,
        dates: 'c1300',
        title: 'The Matula & Diagnostic Uroscopy',
        questionHeading: 'Why did uroscopy give physicians great diagnostic authority?',
        paraBadge: '[2.4]',
        bullets: [
          'Uroscopy urine flask (matula)',
          'Urine diagnostic wheel',
          'Zodiac Man alignment',
        ],
      },
      {
        step: 5,
        dates: 'c1350',
        title: 'Miasma Theory & Foul Vapours',
        questionHeading: 'Why did rational physicians link bad smells directly to epidemics?',
        paraBadge: '[2.5]',
        bullets: [
          'Miasma theory (bad air)',
          'Cesspool stench fears',
          'Unbalanced bodily fluids',
        ],
      },
    ],
  },
  {
    lessonIndex: 2,
    lessonNum: 3,
    id: 'lesson_1_3',
    keyTopicBadge: 'KEY TOPIC 1.3',
    title: 'KT1.3: Approaches to Prevention & Treatment: Rituals, Bleeding & Purging',
    enquiryQuestion:
      'How did medieval people attempt to treat and prevent disease, and why did rational and religious methods coexist?',
    specAnchor:
      'Approaches to treatment and prevention; religious & supernatural treatments; humoral treatments (phlebotomy, purging); herbal remedies; regimens.',
    tariff: 'Question 5: Evaluative Essay [16 marks + 4 marks SPaG &bull; 25 mins]',
    examStem:
      '‘The main reason why medical care and treatment was ineffective during the medieval period, c1250–c1500, was because medical knowledge was based on Galen’s ideas.’ How far do you agree? Explain your answer. [16 marks + 4 marks SPaG]',
    stimulus: ['Theory of Opposites', 'hospitals'],
    connectives:
      'To a large extent, it can be argued that... &bull; On the one hand, a major reason treatment was ineffective was... &bull; For example, ... &bull; On the other hand, another decisive factor was... &bull; In conclusion, the main reason why...',
    wordBank:
      'Claudius Galen &bull; Theory of Opposites &bull; phlebotomy (bloodletting) &bull; fleam &bull; leeches &bull; purging &bull; emetics &bull; laxatives &bull; clysters &bull; monastic hospitals &bull; care not cure &bull; religious penance &bull; herbal theriac',
    timelineMission:
      'Open the Consolidate Station in the app and branch out KT1.3 on Pages 2–3: map Zodiac Man bloodletting and purging (left) against herbal theriac and Regimen Sanitatis rules (right).',
    fourMark: {
      type: 'Similarity',
      question:
        'Explain one way in which ideas about the prevention of illness in the medieval period (c1250–c1500) were similar to ideas about the prevention of illness in the Renaissance period (c1500–c1700). [4 marks]',
      hint: 'Identify 1 valid similarity, then explain with specific historical detail from both named eras.',
      stems:
        'One way prevention was similar was... &bull; In the Medieval period... &bull; Similarly, in the Renaissance period...',
    },
    leftPageQuip:
      'Bleeding, purging, boiling vinegar, and swallowing crushed emeralds. If the disease didn’t kill you, the apothecary’s bill definitely would.',
    rightPageQuip:
      'Flagellants marched from town to town whipping themselves bloody to appease God. The townspeople were suitably terrified, and the plague spread faster.',
    linedLeftQuip:
      'Phlebotomy was not random violence: physicians consulted the Zodiac Man to ensure the moon was in the correct astrological house before opening a vein.',
    linedRightQuip:
      'Explain the dual approach: medieval treatments treated the mortal body through purging humours and the immortal soul through fasting and penance.',
    stages: [
      {
        step: 1,
        dates: 'c1250',
        title: 'Religious Prayers, Fasting & Flagellation',
        questionHeading: 'Why did ordinary people consider prayer more vital than medicine?',
        paraBadge: '[3.1]',
        bullets: [
          'Penance & fasting',
          'Chanted Latin prayers',
          'Flagellant whipping processions',
        ],
      },
      {
        step: 2,
        dates: 'c1300',
        title: 'Humoral Phlebotomy (Bloodletting)',
        questionHeading: 'Why was bloodletting the most universal physical treatment?',
        paraBadge: '[3.2]',
        bullets: [
          'Phlebotomy vein incision',
          'Iron fleams & leeches',
          'Cupping & pewter bowls',
        ],
      },
      {
        step: 3,
        dates: 'c1320',
        title: 'Purging, Vomiting & Enemas',
        questionHeading: 'How was purging believed to restore bodily equilibrium?',
        paraBadge: '[3.3]',
        bullets: [
          'Emetics (black hellebore)',
          'Laxatives & clysters',
          'Humoural fluid evacuation',
        ],
      },
      {
        step: 4,
        dates: 'c1350',
        title: 'Herbal Apothecary Remedies & Theriac',
        questionHeading: 'Why did herbal recipes remain popular across all social classes?',
        paraBadge: '[3.4]',
        bullets: [
          'Herbal Materia Medica',
          'Theriac (70 ingredients)',
          'Local apothecaries remedies',
        ],
      },
      {
        step: 5,
        dates: 'c1400',
        title: 'The Regimen Sanitatis & Clean Air',
        questionHeading: 'How did wealthy barons attempt to prevent sickness before it struck?',
        paraBadge: '[3.5]',
        bullets: [
          'Regimen Sanitatis rules',
          'Sweet pomander scents',
          'Lavender & burning tar',
        ],
      },
    ],
  },
  {
    lessonIndex: 3,
    lessonNum: 4,
    id: 'lesson_1_4',
    keyTopicBadge: 'KEY TOPIC 1.4',
    title: 'KT1.4: Medical Care Providers & Monastic Hospitals: ‘Care Not Cure’',
    enquiryQuestion:
      'Who provided medical care in medieval England, and why did hospitals focus on care rather than cure?',
    specAnchor:
      'Medical care providers: physicians, apothecaries, barber-surgeons; women in the home; hospitals (monastic care, care not cure).',
    tariff: 'Question 4: Explain Why [12 marks &bull; 15 mins]',
    examStem:
      'Explain why hospital care in medieval England was based on the concept of ‘care rather than cure’ in the period c1250–c1500. [12 marks]',
    stimulus: [
      'the role of the Church',
      'lack of medical knowledge',
    ],
    connectives:
      'One main reason was that... &bull; For example, ... &bull; This was important because... &bull; Another key factor was... &bull; In particular, ... &bull; Overall, the most decisive reason was... because...',
    wordBank:
      'care not cure &bull; monastic hospitals &bull; St Bartholomew’s (1123) &bull; infirmarer &bull; prayer and salvation &bull; exclusion of infectious disease &bull; Lazar houses &bull; university physicians &bull; apothecaries &bull; barber-surgeons &bull; wise women',
    timelineMission:
      'Open the Consolidate Station in the app and branch out KT1.4 on Pages 2–3: map university physicians vs wise women and explain why monastic hospitals practiced ‘care not cure’.',
    fourMark: {
      type: 'Difference',
      question:
        'Explain one way in which the work of hospitals in the Medieval period (c1250–c1500) was different from hospitals in the nineteenth century. [4 marks]',
      hint: 'Identify 1 valid difference, then explain with specific historical detail from both named eras.',
      stems:
        'One way hospital care differed was... &bull; In the Medieval period... &bull; In contrast, in the nineteenth century...',
    },
    leftPageQuip:
      'Medieval hospitals: clean sheets, warm porridge, 24-hour prayer, and absolutely zero doctors. It was luxury hospitality, not clinical medicine.',
    rightPageQuip:
      'Barber-surgeons: short back and sides, pull out a molar, lance a boil, amputate a leg. Multi-tasking at its finest and bloodiest.',
    linedLeftQuip:
      'Over 1,200 medieval hospitals in England were run by religious orders: their goal was spiritual salvation of the soul, not medical recovery of the body.',
    linedRightQuip:
      'Explain the hierarchy: wealthy barons hired Oxford-trained physicians; town merchants visited guild apothecaries; ordinary peasants relied on wise women.',
    stages: [
      {
        step: 1,
        dates: 'c1250',
        title: 'University-Trained Physicians',
        questionHeading: 'Why were university physicians accessible only to the ultra-wealthy?',
        paraBadge: '[4.1]',
        bullets: [
          'University-trained physicians',
          'Latin texts & star charts',
          'High diagnostic fees',
        ],
      },
      {
        step: 2,
        dates: 'c1300',
        title: 'Guild Apothecaries & Spicers',
        questionHeading: 'How did apothecaries provide accessible medicines to townspeople?',
        paraBadge: '[4.2]',
        bullets: [
          'Apothecary guild trade',
          'Herbal preparations sold',
          'Cheaper urban access',
        ],
      },
      {
        step: 3,
        dates: 'c1320',
        title: 'Barber-Surgeons & Wound Care',
        questionHeading: 'Why were barber-surgeons viewed as lower-status craftsmen?',
        paraBadge: '[4.3]',
        bullets: [
          'Barber-surgeon guild',
          'Bloodletting & tooth pulling',
          'Cauterisation & amputation',
        ],
      },
      {
        step: 4,
        dates: 'c1350',
        title: 'Monastic Hospitals: Care Not Cure',
        questionHeading: 'Why did monastic hospitals deliberately avoid medical treatment?',
        paraBadge: '[4.4]',
        bullets: [
          'Monastic charity hospitals',
          'Care not cure philosophy',
          'Bed rest & prayer',
        ],
      },
      {
        step: 5,
        dates: 'c1400',
        title: 'Women Healers & Household Care',
        questionHeading: 'Why did the vast majority of sick people rely on female family members?',
        paraBadge: '[4.5]',
        bullets: [
          'Domestic women healers',
          'Local herb gardening',
          'Midwifery & home care',
        ],
      },
    ],
  },
  {
    lessonIndex: 4,
    lessonNum: 5,
    id: 'lesson_1_5',
    keyTopicBadge: 'KEY TOPIC 1.5',
    title: 'KT1.5: Case Study: Dealing with the Black Death (1348–1349)',
    enquiryQuestion:
      'Why did medieval society fail to halt the devastating mortality of the Black Death?',
    specAnchor:
      'Case study: The Black Death, 1348–49; beliefs about causes; approaches to treatment and prevention; local government action.',
    tariff: 'Question 5: Evaluative Essay [16 marks + 4 marks SPaG &bull; 25 mins]',
    examStem:
      '‘There was little progress in understanding the cause of disease in the years c1250–c1700.’ How far do you agree? Explain your answer. [16 marks + 4 marks SPaG]',
    stimulus: [
      'the Great Plague in London, 1665',
      'Thomas Sydenham',
    ],
    connectives:
      'To a large extent, it can be argued that... &bull; On the one hand, there was profound continuity because... &bull; For example, during the Great Plague of 1665... &bull; On the other hand, there were emerging challenges to tradition... &bull; In conclusion, the degree of progress was...',
    wordBank:
      'Black Death (1348) &bull; buboes &amp; bubonic plague &bull; divine punishment &bull; flagellants &bull; miasma &bull; sweet pomanders &bull; astrology (1345 conjunction) &bull; Four Humours &bull; fasting &amp; pilgrimages &bull; 1349 street-cleaning order &bull; Yersinia pestis',
    timelineMission:
      'Open the Consolidate Station in the app and branch out KT1.5 on Pages 2–3: map 1348 plague causes and symptoms (left) against flagellants, quarantine, and Edward III’s street-cleaning order (right).',
    fourMark: {
      type: 'Similarity',
      question:
        'Explain one way in which responses to the Black Death (1348–49) were similar to responses to the Great Plague of London (1665). [4 marks]',
      hint: 'Identify 1 valid similarity, then explain with specific historical detail from both named eras.',
      stems:
        'One way responses were similar was... &bull; During the Black Death... &bull; Similarly, during the Great Plague of 1665...',
    },
    leftPageQuip:
      'In 1348, people blamed God, the planets, bad smells, and foreigners. The actual culprits—fleas on black rats—went completely unnoticed.',
    rightPageQuip:
      'King Edward III ordered the streets cleaned because of bad smells. It smelled marginally better, but fleas don’t care about fresh air.',
    linedLeftQuip:
      'Between 30% and 50% of England’s population died in eighteen months: churchyards overflowed, fields went unharvested, and villages were abandoned.',
    linedRightQuip:
      'Weigh the factors: did mortality explode because of scientific ignorance, municipal filth, or the sheer biological ferocity of pneumonic infection?',
    stages: [
      {
        step: 1,
        dates: 'June 1348',
        title: 'Arrival at Melcombe Regis',
        questionHeading: 'How did trade routes unwittingly bring the plague to England?',
        paraBadge: '[5.1]',
        bullets: [
          'Melcombe Regis port (1348)',
          'Yersinia pestis bacteria',
          'Black rats & fleas',
        ],
      },
      {
        step: 2,
        dates: 'Autumn 1348',
        title: 'Buboes & Pneumonic Terror',
        questionHeading: 'Why was the pneumonic strain far deadlier than the bubonic form?',
        paraBadge: '[5.2]',
        bullets: [
          'Bubonic groin swellings (buboes)',
          'Pneumonic bloody coughing',
          'Mortality in three days',
        ],
      },
      {
        step: 3,
        dates: 'Winter 1348',
        title: 'Desperate Treatments & Strapped Chickens',
        questionHeading: 'Why were medical treatments completely useless against the plague?',
        paraBadge: '[5.3]',
        bullets: [
          'Divine wrath & miasma',
          'Lancing buboes & live hens',
          'Bleeding & crushed emeralds',
        ],
      },
      {
        step: 4,
        dates: '1349',
        title: 'King Edward III’s Cleanliness Order',
        questionHeading: 'How did belief in miasma shape royal prevention orders?',
        paraBadge: '[5.4]',
        bullets: [
          'Quarantine isolation rules',
          'Cleaning town butchery waste',
          'Street fire smoke barriers',
        ],
      },
      {
        step: 5,
        dates: '1349–1350',
        title: 'Mass Burial Pits & Demographic Collapse',
        questionHeading: 'Why did the Black Death trigger a long-term social and economic crisis?',
        paraBadge: '[5.5]',
        bullets: [
          'Mass burial trenches',
          'Third to half population lost',
          'Labour shortage & wage rises',
        ],
      },
    ],
  },
];
require('./components/resolve_unit_enquiries.cjs').syncWorkbookEnquiryConfigs('edexcel_medicine', medievalConfigs, { slice: [0, 5] });

const { applyCanonicalStageOverrides } = require('./components/canonical_stage_loader.cjs');
applyCanonicalStageOverrides('edexcel_medicine', medievalConfigs);

function buildBookletConfig() {
  return {
    eraKey: 'medieval',
    keyTopicNum: 1,
    dateRange: 'c1250–c1500',
    title: 'Medicine in Medieval Britain, c1250–c1500',
    subtitle: 'c1250–c1500: Ideas on Causes, Prevention, Treatment, Medical Care & The Black Death',
    totalPages: 20,
    runningFooterLeft: 'Key Topic 1: Medicine in Medieval Britain (c1250–c1500) • For Edexcel GCSE (1HI0/11)',
    runningFooterRight: 'The History Department • HistoryStep • Retain for GCSE Revision',
    cover: {
      imgRel: 'public/images/flagellants_doornik_1349.jpg',
      isLandscape: true,
      alt: 'The Flagellants at Tournai (1349) performing public penance during the Black Death',
      title: 'The Flagellants at Tournai (1349), Chroniques de Gilles Li Muisis',
      creator: 'Gilles Li Muisis, Abbot of Saint-Martin',
      date: 'c. 1353',
      repository: 'Bibliothèque Royale de Belgique (KBR MS 13076–77, f. 16v)',
      heading: 'Faith, Humours & Survival in Medieval Britain',
      para1:
        'Across medieval England, the Catholic Church guarded Latin manuscripts and taught that disease was sent by God as a punishment for sin, encouraging prayer, fasting, and pilgrimage.',
      para2:
        'University-trained physicians combined Christian belief with Galen’s Four Humours and miasma theory, while communities faced the catastrophic Black Death of 1348–49 through quarantine, flagellation, and herbal remedies.',
      discussionPrompt:
        'Why did supernatural and Galenic ideas about illness survive almost unchallenged across c1250–c1500?',
    },
    spinePart1: {
      badge: 'CHRONOLOGY SPREAD • PART 1',
      periodTag: 'MEDIEVAL BRITAIN • SPECIFICATION ANCHORS (c1250–c1340)',
      heading: 'Supernatural Dogma, Humoral Theory & Medieval Medical Care',
      instruction:
        'At the end of each lesson, review your lesson notes and key terms to branch out your mind-map across the open page (Continuity & Church Control to the left • Treatments & Care to the right).',
      nodes: [
        {
          date: 'c.1250',
          title: 'Church Control &amp; Galenic Dogma',
          kt: 'KT 1.1',
          leftCue: '◂ Sin, Astrology &amp; Censorship',
          rightCue: 'Pilgrimage, Prayer &amp; Galen ▸',
        },
        {
          date: 'c.1280',
          title: 'Four Humours &amp; Theory of Opposites',
          kt: 'KT 1.2',
          leftCue: '◂ Imbalance &amp; Bad Air (Miasma)',
          rightCue: 'Opposites &amp; Uroscopy Charts ▸',
        },
        {
          date: 'c.1300',
          title: 'Phlebotomy, Purging &amp; Regimens',
          kt: 'KT 1.3',
          leftCue: '◂ Zodiac Man &amp; Bloodletting',
          rightCue: 'Herbal Theriac &amp; Regimen Rules ▸',
        },
        {
          date: 'c.1320',
          title: 'Physicians, Apothecaries &amp; Barbers',
          kt: 'KT 1.4',
          leftCue: '◂ Elite University Physicians',
          rightCue: 'Barbers, Apothecaries &amp; Women ▸',
        },
      ],
    },
    spinePart2: {
      badge: 'CHRONOLOGY SPREAD • PART 2',
      periodTag: 'MEDIEVAL BRITAIN • SPECIFICATION ANCHORS (c1340–1350)',
      heading: '‘Care Not Cure’ Hospitals & The Black Death Crisis (1348–1349)',
      instruction:
        'At the end of each lesson, review your lesson notes and key terms to branch out your mind-map across the open page (Perceived Causes & Limits to the left • Responses & Action to the right).',
      nodes: [
        {
          date: 'c.1340',
          title: 'Monastic Hospitals: ‘Care Not Cure’',
          kt: 'KT 1.4',
          leftCue: '◂ Infectious Patients Excluded',
          rightCue: 'Hospitality, Warmth &amp; Prayer ▸',
        },
        {
          date: '1345',
          title: 'Planetary Alignment &amp; Miasma Fears',
          kt: 'KT 1.1 &bull; 1.5',
          leftCue: '◂ Mars, Jupiter &amp; Saturn Align',
          rightCue: 'Corrupted Air &amp; Divine Wrath ▸',
        },
        {
          date: '1348',
          title: 'The Black Death Hits England',
          kt: 'KT 1.5',
          leftCue: '◂ Bubonic &amp; Pneumonic Plague',
          rightCue: 'Flagellants, Lancing &amp; Herbs ▸',
        },
        {
          date: '1349',
          title: 'Edward III’s Cleanliness &amp; Quarantine',
          kt: 'KT 1.5',
          leftCue: '◂ Overflowing Burial Trenches',
          rightCue: 'Street Cleaning &amp; Quarantine ▸',
        },
      ],
    },
    anchorDates: [
      { date: 'c1250', event: 'Church controls learning & Galenic dogma' },
      { date: 'c1277', event: 'Roger Bacon imprisoned for questioning Galen' },
      { date: '1345', event: 'Planetary conjunction blamed for plague' },
      { date: '1348', event: 'Black Death reaches Melcombe Regis (Dorset)' },
      { date: '1349', event: 'Edward III issues London street-cleaning order' },
      { date: '1350', event: 'Post-plague demographic & labour crisis' },
    ],
    lessons: medievalConfigs,
  };
}

function buildMedievalTwoPageWorkbook() {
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
    console.error('❌ Error compiling Medieval workbook:', err);
    process.exit(1);
  });
}

module.exports = {
  buildBookletConfig,
  buildMedievalTwoPageWorkbook,
  medievalConfigs,
};
