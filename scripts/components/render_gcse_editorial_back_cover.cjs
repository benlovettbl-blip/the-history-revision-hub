/**
 * scripts/components/render_gcse_editorial_back_cover.cjs
 *
 * CANONICAL SHARED GCSE EDITORIAL OUTSIDE BACK COVER ENGINE (Commercial v2 Standard)
 *
 * Designed for high pedagogical impact, minimal teacher workload, and universal commercial adoption
 * (EEF Teacher Feedback Guidance 2021 • DfE Marking Workload Review 2016 • Ofsted History 2023):
 *  1. Separates pupil self-tracking (Do Now & Home Quiz scores, QRs) from optional teacher use
 *     (open blank Exam Mark cell — works for raw marks, grades, ticks, or self-marking).
 *  2. One clean, policy-agnostic Teacher Feedback & Next Step checkpoint (Strengths / What Went Well
 *     & Priority Target / Next Step) with auto-filled 8.5mm lines (no Task/Page or pen-colour lock-in).
 *  3. Compact 3-card Exam Paper Quick-Guide displaying paper-specific question types, mark tariffs,
 *     and timings right above the Six Anchor Dates & Full Topic Hub QR band.
 *  4. Commercial white-label customizer (`?school=`, `?logo=`) + >= 7.5pt Cover Legibility Gate parity.
 */

const QRCode = require('qrcode');

const HUB_BASE = 'https://historystep.co.uk';

const GCSE_EXAM_GUIDES = {
  cie_0470_core: {
    label: 'Cambridge IGCSE (0470/0977) &bull; Core Option B',
    items: [
      {
        q: 'P1 (a)',
        tariff: '4 marks &bull; 5 mins',
        title: 'Recall &amp; Describe',
        tip: 'Give four clear, accurate factual points or two well-developed points with exact details.',
      },
      {
        q: 'P1 (b)',
        tariff: '6 marks &bull; 10 mins',
        title: 'Explain Why',
        tip: 'Write two separate paragraphs explaining two distinct reasons with clear causal links.',
      },
      {
        q: 'P1 (c)',
        tariff: '10 marks &bull; 18 mins',
        title: 'How Far Do You Agree?',
        tip: 'Explain both sides using precise evidence, then reach a supported judgement.',
      },
    ],
  },
  cie_0470_depth_a: {
    label: 'Cambridge IGCSE (0470/0977) &bull; Depth Study A (First World War, 1914&ndash;18)',
    items: [
      {
        q: 'P1 (a)/(b)',
        tariff: '4m + 6m &bull; 15 mins',
        title: 'Describe &amp; Explain Why',
        tip: 'Give four clear points for (a), then explain two linked causes in separate paragraphs for (b).',
      },
      {
        q: 'P1 (c)',
        tariff: '10 marks &bull; 14 mins',
        title: 'How Far Do You Agree?',
        tip: 'Weigh both sides with precise evidence and finish with a direct supported judgement.',
      },
      {
        q: 'Paper 4',
        tariff: '15m + 25m &bull; 60 mins',
        title: 'Account &amp; Discuss Extent',
        tip: 'P4(a) sequenced AO1 account; P4(b) multi-faceted discussion with verdict (Zero SPaG).',
      },
    ],
  },
  cie_0470_depth_b: {
    label: 'Cambridge IGCSE (0470/0977) &bull; Depth Study B (Germany, 1918&ndash;45)',
    items: [
      {
        q: 'P1 (a)/(b)',
        tariff: '4m + 6m &bull; 15 mins',
        title: 'Describe &amp; Explain Why',
        tip: 'Give four clear points for (a), then explain two linked causes in separate paragraphs for (b).',
      },
      {
        q: 'P1 (c)',
        tariff: '10 marks &bull; 14 mins',
        title: 'How Far Do You Agree?',
        tip: 'Weigh both sides with precise evidence and finish with a direct supported judgement.',
      },
      {
        q: 'Paper 4',
        tariff: '15m + 25m &bull; 60 mins',
        title: 'Account &amp; Discuss Extent',
        tip: 'P4(a) sequenced AO1 account; P4(b) multi-faceted discussion with verdict (Zero SPaG).',
      },
    ],
  },
  cie_0470_depth_c: {
    label: 'Cambridge IGCSE (0470/0977) &bull; Depth Study C (Russia, 1905&ndash;41)',
    items: [
      {
        q: 'P1 (a)/(b)',
        tariff: '4m + 6m &bull; 15 mins',
        title: 'Describe &amp; Explain Why',
        tip: 'Give four clear points for (a), then explain two linked causes in separate paragraphs for (b).',
      },
      {
        q: 'P1 (c)',
        tariff: '10 marks &bull; 14 mins',
        title: 'How Far Do You Agree?',
        tip: 'Weigh both sides with precise evidence and finish with a direct supported judgement.',
      },
      {
        q: 'Paper 4',
        tariff: '15m + 25m &bull; 60 mins',
        title: 'Account &amp; Discuss Extent',
        tip: 'P4(a) sequenced AO1 account; P4(b) multi-faceted discussion with verdict (Zero SPaG).',
      },
    ],
  },
  cie_0470_depth_d: {
    label: 'Cambridge IGCSE (0470/0977) &bull; Depth Study D (The USA, 1919&ndash;41)',
    items: [
      {
        q: 'P1 (a)/(b)',
        tariff: '4m + 6m &bull; 15 mins',
        title: 'Describe &amp; Explain Why',
        tip: 'Give four clear points for (a), then explain two linked causes in separate paragraphs for (b).',
      },
      {
        q: 'P1 (c)',
        tariff: '10 marks &bull; 14 mins',
        title: 'How Far Do You Agree?',
        tip: 'Weigh both sides with precise evidence and finish with a direct supported judgement.',
      },
      {
        q: 'Paper 4',
        tariff: '15m + 25m &bull; 60 mins',
        title: 'Account &amp; Discuss Extent',
        tip: 'P4(a) sequenced AO1 account; P4(b) multi-faceted discussion with verdict (Zero SPaG).',
      },
    ],
  },
  edexcel_4hi1_p1: {
    label: 'Pearson Edexcel 4HI1/01 &bull; Paper 1 Depth Study (Zero SPaG)',
    items: [
      {
        q: 'Q(a)',
        tariff: '6 marks &bull; 8 mins',
        title: 'Extract Impression',
        tip: 'State the overall impression, then analyse language, tone, and content selection.',
      },
      {
        q: 'Q(b)',
        tariff: '8 marks &bull; 11 mins',
        title: 'Explain Two Effects',
        tip: 'Write two developed paragraphs explaining distinct historical effects with detail.',
      },
      {
        q: 'Q(c)',
        tariff: '16 marks &bull; 24 mins',
        title: 'How Far Do You Agree?',
        tip: 'Cover 3 aspects (2 stimulus + 1 own) and finish with a criteria-led verdict.',
      },
    ],
  },
  edexcel_4hi1_p2a: {
    label: 'Pearson Edexcel 4HI1/02A &bull; Historical Investigation (Zero SPaG)',
    items: [
      {
        q: 'Q(a)',
        tariff: '6 marks &bull; 8 mins',
        title: 'Describe Two Features',
        tip: 'Describe two distinct historical features with precise supporting detail (AO1).',
      },
      {
        q: 'Q(b)',
        tariff: '8 marks &bull; 12 mins',
        title: 'Cross-Reference Sources',
        tip: 'Compare Sources A and B for agreement, difference, and overall extent of support.',
      },
      {
        q: 'Q(c)',
        tariff: '16 marks &bull; 25 mins',
        title: 'Evaluate Interpretation',
        tip: 'Weigh Extract C using Sources A &amp; B plus own knowledge to reach a clear verdict.',
      },
    ],
  },
  edexcel_4hi1_p2b: {
    label: 'Pearson Edexcel 4HI1/02B &bull; Breadth Study in Change (Zero SPaG)',
    items: [
      {
        q: 'Q(a)',
        tariff: '6 marks &bull; 8 mins',
        title: 'Compare Two Periods',
        tip: 'Explain two explicit similarities or differences using facts from both periods.',
      },
      {
        q: 'Q(b)',
        tariff: '8 marks &bull; 11 mins',
        title: 'Explain Two Causes',
        tip: 'Write two developed paragraphs explaining distinct causes of change over time.',
      },
      {
        q: 'Q(c)',
        tariff: '16 marks &bull; 24 mins',
        title: 'How Far / Main Factor',
        tip: 'Weigh 3 aspects (2 stimulus + 1 own) across the period and give a clear judgement.',
      },
    ],
  },
  edexcel_p1_secB: {
    label: 'Edexcel Paper 1 &bull; Section B: Thematic Study',
    items: [
      {
        q: 'Q3',
        tariff: '4 marks &bull; 5 mins',
        title: 'Similarity or Difference',
        tip: 'Explain one similarity or difference using specific evidence from both eras.',
      },
      {
        q: 'Q4',
        tariff: '12 marks &bull; 18 mins',
        title: 'Explain Why&hellip; (3 PEELs)',
        tip: 'Write three analytical paragraphs using both stimulus points plus own knowledge.',
      },
      {
        q: 'Q5 / Q6',
        tariff: '16 + 4 SPaG &bull; 30 mins',
        title: 'How Far Do You Agree?',
        tip: 'Weigh both sides using own knowledge beyond stimuli, then reach a judgement.',
      },
    ],
  },
  edexcel_p1_secA: {
    label: 'Edexcel Paper 1 &bull; Section A: Historic Environment',
    items: [
      {
        q: 'Q1',
        tariff: '4 marks &bull; 5 mins',
        title: 'Describe Two Features',
        tip: 'State two distinct historical features, each backed by specific supporting detail.',
      },
      {
        q: 'Q2(a)',
        tariff: '8 marks &bull; 12 mins',
        title: 'Utility of Sources A &amp; B',
        tip: 'Judge both sources using content, provenance (NOP), and contextual knowledge.',
      },
      {
        q: 'Q2(b)',
        tariff: '4 marks &bull; 8 mins',
        title: 'Enquiry Follow-Up',
        tip: 'Quote a detail, frame a question, name a specific archive source, and explain why.',
      },
    ],
  },
  edexcel_p2_period: {
    label: 'Edexcel Paper 2 &bull; Period Study',
    items: [
      {
        q: 'Q1(a)/(b)',
        tariff: '8 marks (2&times;4m) &bull; 10 mins',
        title: 'Explain One Consequence (&times;2)',
        tip: 'Give two separate 4-mark consequences, each developed with specific historical detail.',
      },
      {
        q: 'Q2',
        tariff: '8 marks &bull; 15 mins',
        title: 'Analytical Narrative',
        tip: 'Link events chronologically showing how each step caused the next.',
      },
      {
        q: 'Q3',
        tariff: '16 marks (2&times;8m) &bull; 25 mins',
        title: 'Importance of Events',
        tip: 'Choose two options and explain why each mattered using precise factual evidence.',
      },
    ],
  },
  edexcel_p2_british: {
    label: 'Edexcel Paper 2 &bull; British Depth Study',
    items: [
      {
        q: 'Q1(a)/(b)',
        tariff: '4 marks (2&times;2m) &bull; 5 mins',
        title: 'Describe One Feature (&times;2)',
        tip: 'Answer two separate 2-mark features (1a &amp; 1b), each backed by specific supporting detail.',
      },
      {
        q: 'Q2',
        tariff: '12 marks &bull; 18 mins',
        title: 'Explain Why&hellip; (3 PEELs)',
        tip: 'Write three analytical paragraphs using both stimulus points plus own knowledge.',
      },
      {
        q: 'Q3(i)/(ii)',
        tariff: '16 marks &bull; 24 mins',
        title: 'How Far Do You Agree?',
        tip: 'Weigh both sides using own knowledge beyond stimuli, then reach a judgement (0 SPaG).',
      },
    ],
  },
  edexcel_p2_b4: {
    label: 'Edexcel Paper 2 &bull; Option B4 (1HI0/B4)',
    items: [
      {
        q: 'Q1(a)/(b)',
        tariff: '4 marks (2&times;2m) &bull; 5 mins',
        title: 'Describe One Feature (&times;2)',
        tip: 'Answer two separate 2-mark features (1a &amp; 1b), each backed by specific supporting detail.',
      },
      {
        q: 'Q2',
        tariff: '12 marks &bull; 18 mins',
        title: 'Explain Why&hellip; (3 Factors)',
        tip: 'Write three linked causal paragraphs using both stimulus points plus own knowledge.',
      },
      {
        q: 'Q3(i)/(ii)',
        tariff: '16 marks &bull; 24 mins',
        title: 'How Far Do You Agree? (0 SPaG)',
        tip: 'Weigh both sides with own knowledge beyond stimuli and reach a criteria-led verdict.',
      },
    ],
  },
  edexcel_p3: {
    label: 'Edexcel Paper 3 &bull; Modern Depth Study',
    items: [
      {
        q: 'Q1 &amp; Q2',
        tariff: '4m + 12m &bull; 23 mins',
        title: 'Source Inference &amp; Explain',
        tip: 'Support two inferences from Source A, then write three linked causal paragraphs.',
      },
      {
        q: 'Q3(a)',
        tariff: '8 marks &bull; 15 mins',
        title: 'Utility of Sources B &amp; C',
        tip: 'Weigh content, provenance (NOP), and contextual knowledge for both sources.',
      },
      {
        q: 'Q3(b&ndash;d)',
        tariff: '4 + 4 + 16+4 &bull; 52 mins',
        title: 'Historical Interpretations',
        tip: 'Identify the main difference, explain why views differ, then evaluate using knowledge.',
      },
    ],
  },
  aqa_p1a: {
    label: 'AQA Paper 1 &bull; Section A: Period Study',
    items: [
      {
        q: 'Q1&ndash;Q3',
        tariff: '4+4+8m &bull; 20 mins',
        title: 'Interpretations A &amp; B',
        tip: 'Compare how and why interpretations differ, then evaluate which is more convincing.',
      },
      {
        q: 'Q4 &amp; Q5',
        tariff: '4+8m &bull; 15 mins',
        title: 'Describe &amp; Change Over Time',
        tip: 'Describe two features cleanly (Q4), then explain two ways groups/lives changed (Q5).',
      },
      {
        q: 'Q6',
        tariff: '12 marks &bull; 15 mins',
        title: 'Which Factor Was More Important?',
        tip: 'Analyse both bullet factors with own knowledge and reach a clear relative judgement.',
      },
    ],
  },
  aqa_p1b: {
    label: 'AQA Paper 1 &bull; Section B: Wider World Depth',
    items: [
      {
        q: 'Q1 &amp; Q2',
        tariff: '4+12m &bull; 20 mins',
        title: 'Source Supports/Opposes &amp; Utility',
        tip: 'Prove source provenance/content for Q1, then weigh usefulness of both sources for Q2.',
      },
      {
        q: 'Q3',
        tariff: '8 marks &bull; 10 mins',
        title: 'Write an Account',
        tip: 'Write a structured causal narrative showing how events escalated step by step.',
      },
      {
        q: 'Q4',
        tariff: '16 + 4 SPaG &bull; 20 mins',
        title: 'How Far Do You Agree?',
        tip: 'Weigh the named factor against alternative causes and sustain a clear judgement.',
      },
    ],
  },
  aqa_p2a: {
    label: 'AQA Paper 2 &bull; Section A: Thematic Study',
    items: [
      {
        q: 'Q1 &amp; Q2',
        tariff: '8m + 8m &bull; 20 mins',
        title: 'Source Utility &amp; Significance',
        tip: 'Analyse source content/provenance for Q1, then explain short- and long-term significance.',
      },
      {
        q: 'Q3',
        tariff: '8 marks &bull; 10 mins',
        title: 'Compare Similarity / Difference',
        tip: 'Compare two periods directly using two explained points of similarity or difference.',
      },
      {
        q: 'Q4',
        tariff: '16 + 4 SPaG &bull; 20 mins',
        title: 'Main Factor Essay',
        tip: 'Weigh the named factor against two other factors, reaching a sustained judgement.',
      },
    ],
  },
  aqa_p2b: {
    label: 'AQA Paper 2 &bull; Section B: British Depth Study',
    items: [
      {
        q: 'Q1',
        tariff: '8 marks &bull; 10 mins',
        title: 'How Convincing Is Interpretation A?',
        tip: 'Test the interpretation’s claims directly against your own historical knowledge.',
      },
      {
        q: 'Q2 &amp; Q3',
        tariff: '8m + 8m &bull; 20 mins',
        title: 'Explain Importance &amp; Narrative',
        tip: 'Explain two reasons for importance (Q2), then trace cause and change over time (Q3).',
      },
      {
        q: 'Q4',
        tariff: '16 marks &bull; 20 mins',
        title: 'Historic Environment Essay',
        tip: 'Evaluate how far the named factor explains the site, weighing other factors cleanly.',
      },
    ],
  },
  ocr_j198: {
    label: 'OCR Ancient History &bull; J198 Depth &amp; Period',
    items: [
      {
        q: 'Recall &amp; Outline',
        tariff: 'Section A &amp; B Short Qs',
        title: 'Core Knowledge &amp; Causation',
        tip: 'Answer concisely with named individuals, dates, and explained second-order causes.',
      },
      {
        q: 'Set Sources',
        tariff: 'Utility &amp; Reliability',
        title: 'Prescribed Ancient Historians',
        tip: 'Evaluate usefulness and reliability using source details, author context, and purpose.',
      },
      {
        q: 'Essay Q',
        tariff: 'Extended Judgement',
        title: 'Balanced Evaluation',
        tip: 'Compare ancient sources with archaeological evidence to reach a reasoned judgement.',
      },
    ],
  },
};

function esc(s) {
  return String(s ?? '')
    .replace(/&(?!(?:amp|lt|gt|quot|rsquo|ldquo|rdquo|lsquo|ndash|mdash|bull|#\d+);)/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function generateNavyQrSvg(url) {
  const qr = QRCode.create(url, { margin: 0, errorCorrectionLevel: 'M' });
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
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${size} ${size}" shape-rendering="crispEdges" style="width:100%;height:100%;display:block;"><path fill="#ffffff" d="M0,0h${size}v${size}H0z"/><path fill="#0f284e" d="${pathD.trim()}"/></svg>`;
}

function getGcseBackCoverCss() {
  return `
    /* =====================================================================
       SHARED GCSE EDITORIAL OUTSIDE BACK COVER (PUBLISHER STANDARD)
       ===================================================================== */
    .gbc-page {
      width: 210mm;
      height: 297mm;
      max-height: 297mm;
      box-sizing: border-box;
      overflow: hidden;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
      color: #0f172a;
      background: #ffffff;
    }
    .page.gbc-page.verso-page {
      padding: 7mm 9mm 7mm 6mm !important;
    }
    .page.gbc-page.recto-page {
      padding: 7mm 6mm 7mm 9mm !important;
    }
    .page.gbc-page.gbc-margin-box {
      width: 100%;
      height: 272mm;
      max-height: 272mm;
      padding: 4mm 6mm !important;
    }
    .gbc-inner {
      flex: 1;
      min-height: 0;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      height: 100%;
      gap: 3.2mm;
    }
    /* Band 1: Double-Rule Editorial Masthead & Open Pupil Strip */
    .gbc-masthead {
      display: flex;
      justify-content: space-between;
      align-items: flex-end;
      gap: 6mm;
      padding-bottom: 2.2mm;
      border-bottom: 2.2px solid #0f284e;
      position: relative;
    }
    .gbc-masthead::after {
      content: '';
      position: absolute;
      left: 0;
      right: 0;
      bottom: -4.2px;
      height: 0.8px;
      background: #94a3b8;
    }
    .gbc-kicker {
      font-size: 7.6pt;
      font-weight: 900;
      letter-spacing: 0.85px;
      text-transform: uppercase;
      color: #b91c1c;
      margin-bottom: 1mm;
    }
    .gbc-title {
      font-family: 'Playfair Display', Georgia, serif;
      font-size: 15.2pt;
      font-weight: 900;
      color: #0f284e;
      margin: 0;
      line-height: 1.06;
    }
    .gbc-dept-block {
      display: flex;
      align-items: center;
      gap: 2.5mm;
      text-align: right;
      flex-shrink: 0;
    }
    .gbc-dept-logo {
      display: none;
      max-height: 11mm;
      max-width: 14mm;
      object-fit: contain;
    }
    .gbc-dept-name {
      font-size: 9.8pt;
      font-weight: 900;
      letter-spacing: 0.65px;
      text-transform: uppercase;
      color: #0f284e;
      line-height: 1.1;
    }
    .gbc-dept-sub {
      font-size: 7.6pt;
      font-weight: 600;
      color: #475569;
      margin-top: 0.5mm;
    }
    .gbc-identity-strip {
      display: grid;
      grid-template-columns: 2.3fr 1fr 0.9fr;
      gap: 5mm;
      padding: 2.2mm 0 0.5mm 0;
    }
    .gbc-id-field {
      display: flex;
      align-items: baseline;
      gap: 2mm;
      font-size: 8.1pt;
      font-weight: 800;
      text-transform: uppercase;
      letter-spacing: 0.35px;
      color: #0f284e;
    }
    .gbc-id-line {
      flex: 1;
      border-bottom: 1.1px solid #475569;
      height: 3.4mm;
    }

    /* Section Header Bar */
    .gbc-sec-head {
      display: flex;
      justify-content: space-between;
      align-items: baseline;
      margin-bottom: 1.4mm;
      gap: 3mm;
    }
    .gbc-sec-title {
      font-size: 8.4pt;
      font-weight: 900;
      text-transform: uppercase;
      letter-spacing: 0.5px;
      color: #0f284e;
      margin: 0;
    }
    .gbc-sec-hint {
      font-size: 7.55pt;
      font-weight: 600;
      color: #475569;
    }

    /* Band 2: Clean Hairline Pupil Self-Check & Home Quiz Table */
    .gbc-tracker-wrap {
      border: 1.3px solid #0f284e;
      border-radius: 4px;
      overflow: hidden;
      background: #ffffff;
    }
    .gbc-tracker-table {
      width: 100%;
      border-collapse: collapse;
      font-family: 'Inter', sans-serif;
    }
    .gbc-tracker-table thead th {
      background: #0f284e;
      color: #ffffff;
      font-size: 7.5pt;
      font-weight: 800;
      text-transform: uppercase;
      letter-spacing: 0.4px;
      padding: 1.45mm 2.2mm;
      text-align: center;
    }
    .gbc-tracker-table thead th:first-child {
      text-align: left;
      padding-left: 3mm;
    }
    .gbc-tracker-table tbody tr {
      border-top: 0.85px solid #cbd5e1;
      background: #ffffff;
    }
    .gbc-tracker-table tbody tr:nth-child(even) {
      background: #f8fafc;
    }
    .gbc-tracker-table tbody td {
      padding: 1.45mm 2.0mm;
      vertical-align: middle;
    }
    .gbc-tracker-table tbody td:first-child {
      padding-left: 3mm;
    }
    .gbc-enq-top {
      display: flex;
      align-items: center;
      gap: 2mm;
    }
    .gbc-code-pill {
      background: #0f284e;
      color: #ffffff;
      font-size: 7.5pt;
      font-weight: 900;
      padding: 0.4mm 1.7mm;
      border-radius: 2px;
      letter-spacing: 0.25px;
      flex-shrink: 0;
    }
    .gbc-enq-title {
      font-size: 8.5pt;
      font-weight: 800;
      color: #0f172a;
      line-height: 1.15;
    }
    .gbc-page-pill {
      font-size: 7.5pt;
      font-weight: 700;
      color: #334155;
      background: #e2e8f0;
      padding: 0.25mm 1.4mm;
      border-radius: 2px;
      white-space: nowrap;
      flex-shrink: 0;
    }
    .gbc-enq-q {
      font-family: 'Lora', Georgia, serif;
      font-style: italic;
      font-size: 7.8pt;
      color: #475569;
      line-height: 1.18;
      margin-top: 0.5mm;
    }
    .gbc-score-cell {
      text-align: center;
      font-size: 8.1pt;
      font-weight: 800;
      color: #0f172a;
      white-space: nowrap;
    }
    .gbc-score-line {
      display: inline-block;
      width: 8mm;
      border-bottom: 1.0px solid #64748b;
      height: 2.8mm;
      margin-right: 0.8mm;
    }
    .gbc-mark-cell {
      border-left: 0.85px solid #e2e8f0;
      border-right: 0.85px solid #e2e8f0;
      background: rgba(248, 250, 252, 0.55);
    }
    .gbc-qr-cell {
      text-align: center;
      width: 14.5mm;
      padding: 1.05mm 1.4mm !important;
    }
    .gbc-qr-box {
      width: 11.2mm;
      height: 11.2mm;
      padding: 0.5mm;
      border: 1px solid #0f284e;
      border-radius: 1.5px;
      background: #ffffff;
      margin: 0 auto;
    }
    .gbc-qr-lbl {
      font-size: 5.8pt;
      font-weight: 900;
      letter-spacing: 0.3px;
      color: #0f284e;
      margin-top: 0.4mm;
      text-transform: uppercase;
    }

    /* Compact modifier for 6-lesson booklets (e.g. KT5 Western Front) */
    .gbc-page.gbc-compact .gbc-inner {
      gap: 2.3mm;
    }
    .gbc-page.gbc-compact .gbc-identity-strip {
      padding: 1.4mm 0 0.3mm 0;
    }
    .gbc-page.gbc-compact .gbc-sec-head {
      margin-bottom: 1.0mm;
    }
    .gbc-page.gbc-compact .gbc-tracker-table thead th {
      padding: 1.15mm 1.8mm;
    }
    .gbc-page.gbc-compact .gbc-tracker-table tbody td {
      padding: 1.05mm 1.8mm;
    }
    .gbc-page.gbc-compact .gbc-enq-title {
      font-size: 8.1pt;
    }
    .gbc-page.gbc-compact .gbc-enq-q {
      font-size: 7.55pt;
      line-height: 1.14;
    }
    .gbc-page.gbc-compact .gbc-qr-cell {
      padding: 0.85mm 1.2mm !important;
    }
    .gbc-page.gbc-compact .gbc-qr-box {
      width: 10.4mm;
      height: 10.4mm;
    }

    /* Dense modifier for 9-13 lesson single-volume booklets (e.g. AQA 32p) */
    .gbc-page.gbc-dense .gbc-inner {
      gap: 2.1mm;
    }
    .gbc-page.gbc-dense .gbc-masthead {
      padding-bottom: 1.7mm;
    }
    .gbc-page.gbc-dense .gbc-identity-strip {
      padding: 1.2mm 0 0.2mm 0;
    }
    .gbc-page.gbc-dense .gbc-sec-head {
      margin-bottom: 0.9mm;
    }
    .gbc-page.gbc-dense .gbc-tracker-table thead th {
      padding: 1.05mm 1.5mm;
      font-size: 7.5pt;
    }
    .gbc-page.gbc-dense .gbc-tracker-table tbody td {
      padding: 0.88mm 1.5mm;
    }
    .gbc-page.gbc-dense .gbc-tracker-table tbody td:first-child {
      padding-left: 2.2mm;
    }
    .gbc-page.gbc-dense .gbc-dense-title {
      font-size: 7.4pt;
      font-weight: 700;
      color: #0f172a;
      line-height: 1.12;
      white-space: normal;
      max-width: 108mm;
      display: block;
    }
    .gbc-page.gbc-dense .gbc-dense-pages {
      font-size: 7.5pt;
      font-weight: 700;
      color: #334155;
      text-align: center;
      white-space: nowrap;
    }
    .gbc-page.gbc-dense .gbc-score-cell {
      font-size: 7.55pt;
    }
    .gbc-page.gbc-dense .gbc-score-line {
      width: 6.5mm;
      height: 2.4mm;
    }

    /* Band 3: Policy-Agnostic Teacher Feedback & Next Step Checkpoint */
    .gbc-cp-card {
      flex: 1;
      min-height: 0;
      border: 1.35px solid #0f284e;
      border-radius: 4px;
      overflow: hidden;
      background: #ffffff;
      display: flex;
      flex-direction: column;
    }
    .gbc-cp-head {
      background: #0f284e;
      color: #ffffff;
      padding: 1.55mm 3mm;
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 4mm;
      flex-shrink: 0;
    }
    .gbc-cp-title {
      font-size: 8.2pt;
      font-weight: 900;
      letter-spacing: 0.45px;
      text-transform: uppercase;
    }
    .gbc-cp-body {
      flex: 1;
      min-height: 0;
      padding: 2.0mm 3mm 1.6mm 3mm;
      display: flex;
      flex-direction: column;
      gap: 1.8mm;
    }
    .gbc-fb-cols {
      flex: 1;
      min-height: 0;
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 5mm;
    }
    .gbc-fb-col {
      display: flex;
      flex-direction: column;
      min-height: 0;
    }
    .gbc-fb-col-left {
      border-right: 0.9px solid #e2e8f0;
      padding-right: 4mm;
    }
    .gbc-fb-hdr {
      font-size: 7.7pt;
      font-weight: 900;
      text-transform: uppercase;
      letter-spacing: 0.3px;
      color: #0f284e;
      padding-left: 2mm;
      border-left: 3px solid #0f284e;
      margin-bottom: 0.8mm;
      flex-shrink: 0;
    }
    .gbc-fb-hdr.target {
      color: #b91c1c;
      border-left-color: #b91c1c;
    }
    .gbc-sign-bar {
      display: flex;
      justify-content: space-between;
      align-items: baseline;
      gap: 5mm;
      padding-top: 1.4mm;
      border-top: 0.9px solid #cbd5e1;
      font-size: 7.7pt;
      font-weight: 800;
      text-transform: uppercase;
      color: #334155;
      flex-shrink: 0;
    }
    .gbc-sign-line {
      display: inline-block;
      width: 28mm;
      border-bottom: 1px solid #64748b;
      margin-left: 1.5mm;
    }

    /* Band 4: Exam Paper Quick-Guide (Question Types, Tariffs & Timing) */
    .gbc-eg-wrap {
      flex-shrink: 0;
    }
    .gbc-eg-grid {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 2.4mm;
    }
    .gbc-eg-card {
      border: 1.1px solid #cbd5e1;
      border-top: 2.2px solid #0f284e;
      border-radius: 3.5px;
      padding: 1.6mm 2.2mm;
      background: #ffffff;
    }
    .gbc-eg-top {
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 1.5mm;
      margin-bottom: 0.7mm;
    }
    .gbc-eg-q {
      background: #0f284e;
      color: #ffffff;
      font-size: 7.5pt;
      font-weight: 900;
      padding: 0.25mm 1.6mm;
      border-radius: 2px;
      white-space: nowrap;
    }
    .gbc-eg-tariff {
      font-size: 7.5pt;
      font-weight: 800;
      color: #b91c1c;
      white-space: nowrap;
    }
    .gbc-eg-title {
      font-size: 8.0pt;
      font-weight: 800;
      color: #0f172a;
      line-height: 1.15;
      margin-bottom: 0.5mm;
    }
    .gbc-eg-tip {
      font-size: 7.55pt;
      line-height: 1.2;
      color: #334155;
      font-weight: 500;
    }

    /* Band 4: Unified Bottom Anchor Dates & Full Topic Hub QR */
    .gbc-bottom-band {
      display: grid;
      grid-template-columns: 1fr 50mm;
      border: 1.2px solid #cbd5e1;
      border-top: 2.3px solid #0f284e;
      border-radius: 4px;
      background: #f8fafc;
      overflow: hidden;
      flex-shrink: 0;
    }
    .gbc-dates-pane {
      padding: 1.9mm 2.8mm;
    }
    .gbc-dates-grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 1.0mm 3.0mm;
      margin-top: 1.2mm;
    }
    .gbc-date-item {
      display: flex;
      align-items: baseline;
      gap: 1.8mm;
      font-size: 7.7pt;
      line-height: 1.22;
      color: #1e293b;
      font-weight: 600;
    }
    .gbc-date-pill {
      background: #ffffff;
      border: 1.0px solid #0f284e;
      color: #0f284e;
      font-weight: 900;
      font-size: 7.5pt;
      padding: 0.2mm 1.5mm;
      border-radius: 2px;
      white-space: nowrap;
      flex-shrink: 0;
    }
    .gbc-hub-pane {
      background: #ffffff;
      border-left: 1px solid #cbd5e1;
      padding: 1.8mm 2.4mm;
      display: flex;
      align-items: center;
      justify-content: flex-start;
      gap: 2.0mm;
    }
    .gbc-hub-qr {
      width: 13.5mm;
      height: 13.5mm;
      padding: 0.5mm;
      border: 1.1px solid #0f284e;
      border-radius: 2px;
      background: #ffffff;
      flex-shrink: 0;
    }
    .gbc-hub-copy {
      font-size: 7.5pt;
      line-height: 1.22;
      color: #0f284e;
      min-width: 0;
    }
    .gbc-hub-copy strong {
      display: block;
      font-size: 7.7pt;
      font-weight: 900;
      text-transform: uppercase;
      margin-bottom: 0.35mm;
    }
    .gbc-hub-url {
      font-size: 6.2pt;
      font-weight: 700;
      color: #475569;
      letter-spacing: -0.1px;
      white-space: nowrap;
    }
    .gbc-trademark-notice {
      font-family: 'Inter', sans-serif;
      font-size: 6.3pt;
      line-height: 1.15;
      color: #475569;
      text-align: center;
      margin: 0 0 1.2mm 0;
      flex-shrink: 0;
    }
  `;
}

function getGcseBackCoverCustomizerScript() {
  return `
    (function applyGcseBackCoverRuntime() {
      function fillGcseLines() {
        document.querySelectorAll('[data-gbc-auto-lines]').forEach(function (el) {
          el.innerHTML = '';
          var availablePx = el.clientHeight;
          var lineHMm = parseFloat(el.dataset.lineHeight || '8.5');
          var lineHPx = lineHMm * (96 / 25.4);
          var count = Math.max(2, Math.floor(availablePx / lineHPx));
          var lineColor = el.dataset.lineColor || '#64748b';
          var rows = [];
          for (var i = 0; i < count; i++) {
            rows.push(
              '<div style="height: ' + lineHMm + 'mm; flex: none; border-bottom: 0.9px solid ' + lineColor + '; box-sizing: border-box;"></div>'
            );
          }
          el.innerHTML = rows.join('');
        });
      }
      window.fillGcseBackCoverLines = fillGcseLines;
      fillGcseLines();
      if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', fillGcseLines);
      }
      if (document.fonts && document.fonts.ready) {
        document.fonts.ready.then(fillGcseLines);
      }
      try {
        var params = new URLSearchParams(window.location.search || '');
        var schoolName = params.get('school');
        if (schoolName && schoolName.trim()) {
          document.querySelectorAll('.school-brand-target').forEach(function (el) {
            el.textContent = schoolName.trim();
          });
        }
        var logoUrl = params.get('logo');
        if (logoUrl && /^https?:\\/\\//i.test(logoUrl.trim())) {
          document.querySelectorAll('.gbc-dept-logo').forEach(function (img) {
            img.src = logoUrl.trim();
            img.style.display = 'block';
          });
        }
      } catch (_e) {}
    })();
  `;
}

function renderGcseEditorialBackCover(opts) {
  const {
    unitId,
    examCode = 'Edexcel GCSE (1HI0/11)',
    keyTopicNum = 1,
    title,
    kicker,
    datesTitle,
    hubLabel,
    hubUrl,
    pageParityClass = 'verso-page',
    marginBox = false,
    lessons = [],
    anchorDates = [],
    examGuideKey = 'edexcel_p1_secB',
    examGuide = null,
    totalPages = 20,
    footerHtml = '',
  } = opts;

  const isDense = lessons.length >= 9;
  const isCompact = !isDense && lessons.length >= 6;
  const firstLessonId = lessons[0] ? (lessons[0].id || lessons[0].appLessonId || '') : '';
  const resolvedHubUrl =
    hubUrl ||
    `${HUB_BASE}/?view=lessons&unit=${unitId}${firstLessonId ? `&lesson=${firstLessonId}` : ''}`;
  const unitHubQrSvg = generateNavyQrSvg(resolvedHubUrl);
  const schoolBrand = process.env.SCHOOL_NAME ? esc(process.env.SCHOOL_NAME) : 'The History Department';
  const resolvedGuide = examGuide || GCSE_EXAM_GUIDES[examGuideKey] || GCSE_EXAM_GUIDES.edexcel_p1_secB;
  const resolvedKicker =
    kicker || `Key Topic ${keyTopicNum} &bull; Progress, Feedback &amp; Revision Record`;
  const resolvedDatesTitle =
    datesTitle || `Key Topic ${keyTopicNum} &bull; Six Anchor Dates to Know Cold`;
  const resolvedHubLabel = hubLabel || `Full KT${keyTopicNum} Hub`;
  const boardOwner =
    /cambridge|\b0470\b|\b0977\b|\bcie\b/i.test(examCode) || /^cie_/i.test(examGuideKey)
      ? 'Cambridge International Education'
      : /aqa/i.test(examCode) || /^aqa_/i.test(examGuideKey)
        ? 'AQA'
        : /ocr/i.test(examCode) || /^ocr_/i.test(examGuideKey)
          ? 'OCR (Oxford Cambridge and RSA)'
          : 'Pearson Education Limited';
  const examCodeDisplay =
    /^(?:Pearson\s+)?(?:Edexcel|AQA|OCR)\b/i.test(examCode) && !/^For\s+/i.test(examCode)
      ? `For ${examCode}`
      : examCode;

  const rowsHtml = isDense
    ? lessons
        .map((cfg, idx) => {
          const code = cfg.code || (cfg.lessonNum ? `L${cfg.lessonNum}` : `E${idx + 1}`);
          const subTitle = String(cfg.subTitle || cfg.cleanTitle || cfg.title || '')
            .replace(/^(?:KT\d+\.\d+|E\d+|Lesson\s*\d+|L\d+)[:\s]+/i, '');
          const pStart = cfg.startPage || cfg.leftPage || 4 + idx * 2;
          const pEnd = cfg.endPage || cfg.rightPage || pStart + 1;
          const pageLabel = cfg.pages || `pp. ${pStart}&ndash;${pEnd}`;
          return `
        <tr>
          <td style="text-align: center;"><span class="gbc-code-pill">${esc(code)}</span></td>
          <td><span class="gbc-dense-title">${esc(subTitle)}</span></td>
          <td class="gbc-dense-pages">${pageLabel}</td>
          <td class="gbc-score-cell"><span class="gbc-score-line"></span>/ 10</td>
          <td class="gbc-score-cell"><span class="gbc-score-line"></span>/ 10</td>
          <td class="gbc-mark-cell"></td>
        </tr>`;
        })
        .join('\n')
    : lessons
        .map((cfg, idx) => {
          const code = cfg.code || `KT${keyTopicNum}.${cfg.lessonNum || idx + 1}`;
          const subTitle = String(cfg.subTitle || cfg.cleanTitle || cfg.title || '')
            .replace(/^KT\s*\d+\.\d+:\s*/i, '');
          const pStart = cfg.startPage || 4 + idx * 3;
          const pEnd = cfg.endPage || pStart + 2;
          const pageLabel = cfg.pages || `pp. ${pStart}&ndash;${pEnd}`;
          const lessonKey = cfg.id || cfg.appLessonId || cfg.lessonSlug || '';
          const qrSvg = generateNavyQrSvg(
            `${HUB_BASE}/?view=quiz&unit=${unitId}${lessonKey ? `&lesson=${lessonKey}` : ''}`,
          );
          return `
        <tr>
          <td>
            <div class="gbc-enq-top">
              <span class="gbc-code-pill">${esc(code)}</span>
              <span class="gbc-enq-title">${esc(subTitle)}</span>
              <span class="gbc-page-pill">${pageLabel}</span>
            </div>
            ${cfg.enquiryQuestion ? `<div class="gbc-enq-q">${esc(cfg.enquiryQuestion)}</div>` : ''}
          </td>
          <td class="gbc-score-cell"><span class="gbc-score-line"></span>/ 10</td>
          <td class="gbc-score-cell"><span class="gbc-score-line"></span>/ 10</td>
          <td class="gbc-mark-cell"></td>
          <td class="gbc-qr-cell">
            <div class="gbc-qr-box">${qrSvg}</div>
            <div class="gbc-qr-lbl" data-qr-caption>10-Q QUIZ</div>
          </td>
        </tr>`;
        })
        .join('\n');

  const datesHtml = (anchorDates || [])
    .slice(0, 6)
    .map(
      (d) => `
      <div class="gbc-date-item">
        <span class="gbc-date-pill">${esc(d.date)}</span>
        <span>${esc(d.event)}</span>
      </div>`,
    )
    .join('\n');

  const guideCardsHtml = (resolvedGuide.items || [])
    .slice(0, 3)
    .map(
      (item) => `
      <div class="gbc-eg-card">
        <div class="gbc-eg-top">
          <span class="gbc-eg-q">${item.q}</span>
          <span class="gbc-eg-tariff">${item.tariff}</span>
        </div>
        <div class="gbc-eg-title">${item.title}</div>
        <div class="gbc-eg-tip">${item.tip}</div>
      </div>`,
    )
    .join('\n');

  const modClass =
    (isDense ? ' gbc-dense' : isCompact ? ' gbc-compact' : '') +
    (marginBox ? ' gbc-margin-box' : '');
  const tableHeadHtml = isDense
    ? `<tr>
                <th style="width: 10%; text-align: center;">Code</th>
                <th style="width: 48%;">Enquiry</th>
                <th style="width: 11%;">Pages</th>
                <th style="width: 11%;">Do Now</th>
                <th style="width: 11%;">Home Quiz</th>
                <th style="width: 9%;">Exam Mark</th>
              </tr>`
    : `<tr>
                <th style="width: 55%;">Enquiry &amp; Pages</th>
                <th style="width: 11%;">Do Now</th>
                <th style="width: 12%;">Home Quiz</th>
                <th style="width: 12%;">Exam Mark</th>
                <th style="width: 10%;">10-Q Quiz</th>
              </tr>`;

  return `
  <!-- ====================================================================
       PAGE ${totalPages} (OUTSIDE BACK COVER / VERSO): EDITORIAL GCSE REVISION RECORD
       ==================================================================== -->
  <div class="page page-container ${pageParityClass} gbc-page${modClass}" id="page-${totalPages}" data-backcover-page data-department-name="The History Department">
    <div class="gbc-inner">

      <!-- Band 1: Double-Rule Editorial Masthead & Open Pupil Strip -->
      <div>
        <div class="gbc-masthead">
          <div>
            <div class="gbc-kicker">${resolvedKicker}</div>
            <h1 class="gbc-title">${esc(title)}</h1>
          </div>
          <div class="gbc-dept-block" data-department-name="The History Department">
            <img class="gbc-dept-logo" alt="School Crest" />
            <div>
              <div class="gbc-dept-name"><span class="school-brand-target">${schoolBrand}</span></div>
              <div class="gbc-dept-sub">HistoryStep &bull; ${esc(examCodeDisplay)}</div>
            </div>
          </div>
        </div>
        <div class="gbc-identity-strip">
          <div class="gbc-id-field"><span>Pupil Name:</span><span class="gbc-id-line"></span></div>
          <div class="gbc-id-field"><span>Class:</span><span class="gbc-id-line"></span></div>
          <div class="gbc-id-field"><span>Target:</span><span class="gbc-id-line"></span></div>
        </div>
      </div>

      <!-- Band 2: Clean Hairline Pupil Self-Check & Optional Exam Mark Table -->
      <div>
        <div class="gbc-sec-head">
          <h2 class="gbc-sec-title">Pupil Self-Check &amp; Home Revision Tracker</h2>
          <span class="gbc-sec-hint">${isDense ? 'Log Do Now &amp; Home Quiz scores &bull; Optional teacher Exam Mark &bull; Scan Hub QR below' : 'Log retrieval scores &bull; Optional teacher Exam Mark &bull; Scan QR for 10-Q Quiz'}</span>
        </div>
        <div class="gbc-tracker-wrap">
          <table class="gbc-tracker-table">
            <thead>
              ${tableHeadHtml}
            </thead>
            <tbody>
              ${rowsHtml}
            </tbody>
          </table>
        </div>
      </div>

      <!-- Band 3: Policy-Agnostic Teacher Feedback & Next Step Checkpoint -->
      <div class="gbc-cp-card">
        <div class="gbc-cp-head">
          <span class="gbc-cp-title">Teacher Feedback &amp; Next Step</span>
        </div>
        <div class="gbc-cp-body">
          <div class="gbc-fb-cols">
            <div class="gbc-fb-col gbc-fb-col-left">
              <div class="gbc-fb-hdr">Strengths / What Went Well</div>
              <div data-gbc-auto-lines data-line-height="8.5" data-line-color="#64748b" style="flex: 1; min-height: 0; display: flex; flex-direction: column;"></div>
            </div>
            <div class="gbc-fb-col">
              <div class="gbc-fb-hdr target">Priority Target / Next Step</div>
              <div data-gbc-auto-lines data-line-height="8.5" data-line-color="#64748b" style="flex: 1; min-height: 0; display: flex; flex-direction: column;"></div>
            </div>
          </div>

          <div class="gbc-sign-bar">
            <span>Date:<span class="gbc-sign-line" style="width: 28mm;"></span></span>
            <span>Teacher:<span class="gbc-sign-line" style="width: 44mm;"></span></span>
          </div>
        </div>
      </div>

      <!-- Band 4: Exam Paper Quick-Guide -->
      <div class="gbc-eg-wrap">
        <div class="gbc-sec-head" style="margin-bottom: 1.1mm;">
          <h2 class="gbc-sec-title" style="font-size: 8.0pt;">Exam Paper Quick-Guide</h2>
          <span class="gbc-sec-hint">${resolvedGuide.label}</span>
        </div>
        <div class="gbc-eg-grid">
          ${guideCardsHtml}
        </div>
      </div>

      <!-- Band 5: Unified Six Anchor Dates + Full Topic Hub QR + Footer -->
      <div>
        <div class="gbc-bottom-band" style="margin-bottom: 2.0mm;">
          <div class="gbc-dates-pane">
            <div class="gbc-sec-head" style="margin-bottom: 0;">
              <span class="gbc-sec-title" style="font-size: 8.0pt;">${resolvedDatesTitle}</span>
              <span class="gbc-sec-hint">Cover events to self-test</span>
            </div>
            <div class="gbc-dates-grid">
              ${datesHtml}
            </div>
          </div>
          <div class="gbc-hub-pane">
            <div class="gbc-hub-qr">${unitHubQrSvg}</div>
            <div class="gbc-hub-copy">
              <strong>${resolvedHubLabel}</strong>
              Audio &bull; Maps &bull; Quiz
              <div class="gbc-hub-url" data-qr-caption>historystep.co.uk</div>
            </div>
          </div>
        </div>

        <footer class="gbc-trademark-notice">Independent educational resource by HistoryStep &mdash; not affiliated with, endorsed by, or approved by ${boardOwner}.</footer>
        ${footerHtml}
      </div>

    </div>
  </div>`;
}

module.exports = {
  GCSE_EXAM_GUIDES,
  renderGcseEditorialBackCover,
  getGcseBackCoverCss,
  getGcseBackCoverCustomizerScript,
};
