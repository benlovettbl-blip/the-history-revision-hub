/**
 * Generates the unified 3-Page A4 Portrait Master Document:
 *   "Key Stage 3 History — Curriculum Outline & Progress Categories (Years 7–9)"
 *
 * Outputs:
 *   - public/ks3_curriculum_and_progress_categories.html
 *   - public/pdfs/ks3_history_curriculum_outline_and_progress_categories.pdf
 *   - Syncs directly to Google Drive:
 *       1) 01_Curriculum_and_Key_Stages/KS3 (Years 7-9)/KS3 History Curriculum Outline & Progress Categories (Years 7-9).pdf
 *       2) 02_Department_Admin_and_Strategy/Department_Policies/KS3 History Curriculum Outline & Progress Categories (Years 7-9).pdf
 *
 * Enforces:
 *   - Exact 3-page A4 portrait geometry (Page 1: Year 7, Page 2: Year 8, Page 3: Year 9)
 *   - Year 7 teaching sequence: Autumn 1–2 Water & Sanitation Through Time -> Spring 1–Summer 2 Medieval England (1066–1485)
 *   - Official 5-band Progress Categories & GCSE Flight Paths (Emerging 1–3, Emerging+ 3–4, Expected 4–5, Expected+ 6–7, Greater depth 8–9)
 *   - 100% strict institutional neutrality ("The History Department" / "The History Revision Hub")
 */

const fs = require('fs');
const path = require('path');
const puppeteer = require('puppeteer');
const {
  startLocalStaticServer,
  getChromeExecutablePath,
  getDefaultSchoolName,
  escapeHtml,
  getDepartmentThemeCss,
  renderSchoolCustomizerScript,
  renderHtmlToVerifiedPdf,
} = require('./components/department_doc_theme.cjs');

const ROOT_DIR = path.resolve(__dirname, '..');
const PUBLIC_DIR = path.join(ROOT_DIR, 'public');
const HTML_OUT = path.join(PUBLIC_DIR, 'ks3_curriculum_and_progress_categories.html');
const PDF_OUT = path.join(
  PUBLIC_DIR,
  'pdfs',
  'ks3_history_curriculum_outline_and_progress_categories.pdf',
);
const SCREENSHOT_DIR = path.join(ROOT_DIR, 'temp_qa_screenshots', 'ks3_outline');
const DRIVE_DEP_DIR = 'G:\\My Drive\\AAMX\\Dep File';

const YEAR_PAGES = [
  {
    pageNum: 1,
    yearLabel: 'YEAR 7 HISTORY',
    subtitle: 'Public Health Through Time & Medieval Power (c. 43 AD – 1485)',
    overview:
      'In Year 7, pupils are introduced to the core methods of historical enquiry: establishing long-span chronological frameworks, analysing change and continuity across millennia, evaluating contemporary primary sources, and constructing substantiated PEEL paragraphs. Pupils begin in the Autumn Term with a thematic study of Water & Sanitation Through Time before investigating power, religion, and rebellion across Medieval England in the Spring and Summer Terms.',
    units: [
      {
        term: 'Autumn 1 & Autumn 2',
        title: '1. Water & Sanitation Through Time',
        enquiries:
          'Roman aqueducts, bathhouses, and civic engineering; medieval towns, cesspits, and miasma beliefs; Early Modern urban filth; Industrial urbanisation, cholera, laissez-faire attitudes, and the 1858 "Great Stink" (Bazalgette’s London sewers); Dr John Snow’s 1854 Broad Street investigation, Pasteur’s Germ Theory (1861), and the 1848 & 1875 Public Health Acts.',
        vocab: 'Aqueduct • Cesspit • Miasma • Cholera • Laissez-faire • Germ Theory • Public Health Act',
        skills: 'Change & Continuity • Causation • Primary Source Comprehension • PEEL Paragraphs',
      },
      {
        term: 'Spring 1 – Summer 2',
        title: '2. Medieval England (1066–1485)',
        enquiries:
          '1066 & why William of Normandy won at Hastings; Motte-and-bailey castles, the Harrying of the North, feudalism, and the 1086 Domesday Survey; Crown vs Church (Henry II & Thomas Becket); King John, Runnymede, and Magna Carta (1215); the Black Death (1348), Statute of Labourers (1351), and the 1381 Peasants’ Revolt.',
        vocab: 'Feudalism • Senlac Hill • Domesday Survey • Canon Law • Magna Carta • Clause 39 • Serfdom • Poll Tax',
        skills: 'Multi-Causal Explanation • Historical Significance • Contrasting Interpretations • Evaluative Essays',
      },
    ],
    criteria: [
      {
        cat: 'Emerging',
        nat: 'Working below average national expectations for their age.',
        flight: 'On track for GCSE grade 1–3',
        desc: 'Identifies key historical names, dates, and terms from Year 7 enquiries (such as Roman aqueducts, miasma, 1066, feudalism, or Magna Carta); describes what happened in the past using simple statements and structured writing frames.',
      },
      {
        cat: 'Emerging +',
        nat: 'Working below average national expectations for their age.',
        flight: 'On track for GCSE grade 3–4',
        desc: 'Describes clear reasons why public-health developments and medieval events occurred; begins to explain changes, causes, and consequences supported by basic historical facts and key vocabulary.',
      },
      {
        cat: 'Expected',
        nat: 'Working at average national expectations for their age.',
        flight: 'On track for GCSE grade 4–5',
        desc: 'Constructs structured PEEL paragraphs explaining multiple causes, changes, and consequences (for example, how public health improved in the 19th century or why William won at Hastings); substantiates arguments with precise dates, key terms, and named figures.',
      },
      {
        cat: 'Expected +',
        nat: 'Working at/above average national expectations for their age.',
        flight: 'On track for GCSE grade 6–7',
        desc: 'Weighs competing factors and historical perspectives; explains why certain causes or turning points were more decisive than others (such as science vs government intervention in sanitation, or plague vs political protest in 1381) using accurate evidence across the unit.',
      },
      {
        cat: 'Greater depth',
        nat: 'Working above average national expectations for their age.',
        flight: 'On track for GCSE grade 8–9',
        desc: 'Crafts sustained, analytically rigorous arguments reaching a substantiated historical judgement; synthesizes precise evidence and primary source detail across periods to evaluate non-linear progress, turning points, and long-term significance.',
      },
    ],
  },
  {
    pageNum: 2,
    yearLabel: 'YEAR 8 HISTORY',
    subtitle: 'Reformation, Revolution, Industry & Global Empire (1517–1914)',
    overview:
      'In Year 8, pupils investigate how religious upheaval, constitutional revolution, transatlantic trade, industrialisation, and imperial expansion reshaped Britain and the wider world between 1517 and 1914. Pupils develop increasing independence in evaluating primary source utility, contrasting historiographical interpretations, and weighing political, economic, and social factors.',
    units: [
      {
        term: 'Autumn 1',
        title: '1. Crown, Church, or Parliament? (1517–1689)',
        enquiries:
          'Luther, Henry VIII & the Break with Rome; Elizabeth I’s "Middle Way" & the 1588 Spanish Armada; English Civil War, trial & execution of Charles I, and the 1689 Bill of Rights.',
        vocab: 'Reformation • Supremacy • Armada • Divine Right • Regicide • Constitutional Monarchy',
        skills: 'Causation & Motivation • Source Utility • Turning Points',
      },
      {
        term: 'Autumn 2',
        title: '2. The First British Empire (1600–1838)',
        enquiries:
          'East India Company & Mughal Bengal; the Transatlantic Slave Trade & Middle Passage; plantation economies, Maroon resistance (Queen Nanny) & 1838 emancipation; the American Revolution (1776).',
        vocab: 'Charter • Diwani • Middle Passage • Chattel Slavery • Maroons • Black Loyalists',
        skills: 'Consequence • Source Provenance • Historical Agency',
      },
      {
        term: 'Spring 1',
        title: '3. Industrialisation, Power & Protest (1750–1872)',
        enquiries:
          'Coalbrookdale, steam power & British ironworking innovation; factory conditions & child labour; Peterloo (1819), Tolpuddle Martyrs & Chartism; parliamentary democracy & public health reform.',
        vocab: 'Puddling Process • Urbanisation • Peterloo • Chartism • Franchise',
        skills: 'Change & Continuity • Local-to-Global Significance',
      },
      {
        term: 'Spring 2',
        title: '4. The Second British Empire (1783–1914)',
        enquiries:
          'Royal Navy hegemony; de-industrialisation of India; the 1857 Indian Rebellion (Rani Lakshmibai) & Crown Raj; the Scramble for Africa.',
        vocab: 'Mercantilism • Sepoy • British Raj • Scramble for Africa • Imperialism',
        skills: 'Historiographical Interpretations • Comparative Judgement',
      },
      {
        term: 'Summer 1 & 2',
        title: '5. The History of Australia (1770–1901)',
        enquiries:
          'First Nations custodianship; Captain Cook, Tupaia & the myth of Terra Nullius; 1788 First Fleet penal colony; frontier warfare & Pemulwuy; 1851 Gold Rush & Eureka Stockade.',
        vocab: 'First Nations • Terra Nullius • Transportation • Frontier Wars • Eureka Stockade',
        skills: 'Source Perspective • Causation • Evaluative Statement Essays',
      },
    ],
    criteria: [
      {
        cat: 'Emerging',
        nat: 'Working below average national expectations for their age.',
        flight: 'On track for GCSE grade 1–3',
        desc: 'Identifies key names, dates, and terms across Early Modern, Industrial, and Imperial history; describes what happened using simple statements, chronological timelines, and structured writing frames.',
      },
      {
        cat: 'Emerging +',
        nat: 'Working below average national expectations for their age.',
        flight: 'On track for GCSE grade 3–4',
        desc: 'Describes reasons why major developments occurred (such as the Break with Rome, factory growth, or imperial expansion); begins to explain causes and consequences supported by relevant historical facts.',
      },
      {
        cat: 'Expected',
        nat: 'Working at average national expectations for their age.',
        flight: 'On track for GCSE grade 4–5',
        desc: 'Constructs well-organised paragraphs explaining multiple causes, consequences, and lived experiences; substantiates arguments with precise dates, specialist vocabulary, and named historical figures, and identifies clear differences between historical interpretations.',
      },
      {
        cat: 'Expected +',
        nat: 'Working at/above average national expectations for their age.',
        flight: 'On track for GCSE grade 6–7',
        desc: 'Weighs competing political, economic, religious, and social factors; explains why certain causes were more decisive than others and analyses why historians hold different interpretations using detailed evidence across the unit.',
      },
      {
        cat: 'Greater depth',
        nat: 'Working above average national expectations for their age.',
        flight: 'On track for GCSE grade 8–9',
        desc: 'Crafts sustained, analytically rigorous essays reaching a balanced and substantiated judgement; synthesizes evidence across Early Modern, Industrial, and Imperial enquiries to evaluate complex turning points, agency, and contested historical legacies.',
      },
    ],
  },
  {
    pageNum: 3,
    yearLabel: 'YEAR 9 HISTORY',
    subtitle: 'Total War, Ideology, Genocide & Modern Rights (1870–Present)',
    overview:
      'In Year 9, pupils examine the defining conflicts, ideological clashes, human rights struggles, and social transformations of the modern world. Enquiries build rigorous fluency in primary source utility, causal narrative analysis, and historiographical debate, providing an ambitious disciplinary bridge into Key Stage 4.',
    units: [
      {
        term: 'Autumn 1',
        title: '1. Causes of the Great War (1870–1914)',
        enquiries:
          'German unification & Bismarck; Scramble for Africa & Moroccan Crises; Anglo-German naval arms race (HMS Dreadnought); Triple Alliance vs Triple Entente; Balkan crises & the July 1914 Sarajevo assassination.',
        vocab: 'Militarism • Weltpolitik • Dreadnought • Encirclement • Blank Cheque • Schlieffen Plan',
        skills: 'Long- vs Short-Term Causation • Analytical Narrative',
      },
      {
        term: 'Autumn 2',
        title: '2. The Great War: Western Front & Aftermath (1914–1919)',
        enquiries:
          'Enlistment & conscription; trench warfare, the Somme (1916) & the Haig debate; Empire soldiers on global fronts; women & the Home Front; the 1919 Treaty of Versailles.',
        vocab: 'Attrition • Artillery Barrage • Western Front • Munitions • Armistice • Diktat',
        skills: 'Historiographical Debate • Primary Source Utility',
      },
      {
        term: 'Spring 1 & 2',
        title: '3. The Shoah & World War II (1933–1948)',
        enquiries:
          'Pre-war European Jewish life; Nazi persecution, Nuremberg Laws & Kristallnacht (1933–39); ghettoisation; Operation Barbarossa & the "Holocaust by Bullets"; Auschwitz-Birkenau, resistance, complicity, rescue & liberation.',
        vocab: 'Antisemitism • Nuremberg Laws • Kristallnacht • Ghetto • Einsatzgruppen • Upstander',
        skills: 'Evidential Empathy • Moral & Historical Significance',
      },
      {
        term: 'Summer 1',
        title: '4. The Cold War & Global Flashpoints (1945–1991)',
        enquiries:
          'Capitalism vs Communism; Yalta & Potsdam (1945); Iron Curtain & Berlin Blockade (1948–49); Cuban Missile Crisis (1962); proxy wars in Korea & Vietnam; fall of the Berlin Wall (1989).',
        vocab: 'Ideology • Containment • Blockade • Brinkmanship • Deterrence • Détente',
        skills: 'Consequence Analysis • Multi-Perspective Evaluation',
      },
      {
        term: 'Summer 2',
        title: '5. Rights, Protest & Post-War Britain (1900–Present)',
        enquiries:
          'Suffragists vs Suffragettes; 1945 reconstruction, Beveridge Report, Welfare State & NHS (1948); the Windrush generation; the 1963 Bristol Bus Boycott & British civil rights.',
        vocab: 'Franchise • Suffragette • Welfare State • Windrush • Boycott • Race Relations Act',
        skills: 'Thematic Change & Continuity • Substantiated Judgement',
      },
    ],
    criteria: [
      {
        cat: 'Emerging',
        nat: 'Working below average national expectations for their age.',
        flight: 'On track for GCSE grade 1–3',
        desc: 'Identifies key twentieth-century events, leaders, dates, and terms; describes key features of modern conflicts and social changes using simple statements and structured writing frames.',
      },
      {
        cat: 'Emerging +',
        nat: 'Working below average national expectations for their age.',
        flight: 'On track for GCSE grade 3–4',
        desc: 'Describes clear reasons why twentieth-century crises and social reforms occurred; begins to explain causes, consequences, and source details supported by accurate historical facts.',
      },
      {
        cat: 'Expected',
        nat: 'Working at average national expectations for their age.',
        flight: 'On track for GCSE grade 4–5',
        desc: 'Constructs structured analytical paragraphs explaining multiple causes, consequences, and narrative links (for example, the outbreak of war in 1914, Cold War flashpoints, or post-1945 social reform); supports arguments with precise dates, specialist terminology, and source/interpretative evidence.',
      },
      {
        cat: 'Expected +',
        nat: 'Working at/above average national expectations for their age.',
        flight: 'On track for GCSE grade 6–7',
        desc: 'Weighs competing long-term and short-term factors; evaluates the utility of primary sources and explains why historians reach contrasting interpretations (such as debates over 1914 responsibility, Haig’s command, or Cold War origins) using detailed evidence.',
      },
      {
        cat: 'Greater depth',
        nat: 'Working above average national expectations for their age.',
        flight: 'On track for GCSE grade 8–9',
        desc: 'Crafts sustained, conceptually sophisticated arguments reaching a nuanced historical verdict; synthesizes precise evidence across twentieth-century enquiries to evaluate complex ideological clashes, turning points, and historiographical debates.',
      },
    ],
  },
];

function renderChronologicalArcSvg(activeYearNum) {
  const nodes = [
    { yr: 7, label: 'YEAR 7 • AD 43–1485', sub: 'Sanitation & Medieval Power', x: 8 },
    { yr: 8, label: 'YEAR 8 • 1517–1914', sub: 'Crown, Empire & Industry', x: 242 },
    { yr: 9, label: 'YEAR 9 • 1870–PRESENT', sub: 'World Wars, Shoah & Rights', x: 476 },
  ];
  const boxes = nodes
    .map((n) => {
      const isActive = n.yr === activeYearNum;
      const fill = isActive ? '#0f2440' : '#faf8f5';
      const stroke = isActive ? '#c89b3c' : '#cbd5e1';
      const titleFill = isActive ? '#f3d078' : '#475569';
      const subFill = isActive ? '#ffffff' : '#64748b';
      return `
        <rect x="${n.x}" y="2" width="216" height="24" rx="3" fill="${fill}" stroke="${stroke}" stroke-width="${isActive ? '1.5' : '1'}" />
        <text x="${n.x + 108}" y="12.5" text-anchor="middle" fill="${titleFill}" font-family="Inter, sans-serif" font-size="7.1" font-weight="800" letter-spacing="0.5">${n.label}</text>
        <text x="${n.x + 108}" y="21.5" text-anchor="middle" fill="${subFill}" font-family="Inter, sans-serif" font-size="6.4" font-weight="600">${n.sub}</text>
      `;
    })
    .join('');

  return `
    <div style="margin-bottom: 5px;">
      <svg viewBox="0 0 700 28" width="100%" height="auto" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="KS3 3-Year Chronological Arc">
        <line x1="224" y1="14" x2="242" y2="14" stroke="#b45309" stroke-width="1.5" />
        <polygon points="239,11 243,14 239,17" fill="#b45309" />
        <line x1="458" y1="14" x2="476" y2="14" stroke="#b45309" stroke-width="1.5" />
        <polygon points="473,11 477,14 473,17" fill="#b45309" />
        ${boxes}
      </svg>
    </div>`;
}

const BAND_COLORS = ['#64748b', '#0284c7', '#0f766e', '#b45309', '#0f2440'];

function renderYearPage(yp, totalPages, defaultSchool) {
  const isDenseUnits = yp.units.length >= 5;
  const unitPad = isDenseUnits ? '3.5px 6px' : '6px 8px';
  const unitTitlePt = isDenseUnits ? '8.0pt' : '8.8pt';
  const unitBodyPt = isDenseUnits ? '6.9pt' : '7.5pt';
  const critPad = isDenseUnits ? '3.8px 6px' : '5px 7px';
  const critPt = isDenseUnits ? '6.9pt' : '7.3pt';
  const activeYearNum = yp.pageNum + 6;

  const unitsHtml = yp.units
    .map(
      (u) => `
      <tr style="border-bottom: 1px solid #e2e8f0;">
        <td style="width: 17%; padding: ${unitPad}; background: #faf8f5; border-right: 1px solid #cbd5e1; font-weight: 800; font-size: 7.0pt; color: #0f2440; vertical-align: top;">
          ${u.term}
        </td>
        <td style="padding: ${unitPad}; vertical-align: top;">
          <div style="font-family: 'Playfair Display', Georgia, serif; font-weight: 800; font-size: ${unitTitlePt}; color: #0f2440; margin-bottom: 1px;">
            ${u.title}
          </div>
          <div style="font-size: ${unitBodyPt}; color: #1e293b; line-height: 1.24; margin-bottom: 1.5px;">
            ${u.enquiries}
          </div>
          <div style="font-size: 6.6pt; color: #475569; line-height: 1.2;">
            <strong style="color: #0f2440;">Key Vocabulary:</strong> ${u.vocab} &nbsp;|&nbsp;
            <strong style="color: #b45309;">Disciplinary Focus:</strong> ${u.skills}
          </div>
        </td>
      </tr>`,
    )
    .join('');

  const criteriaHtml = yp.criteria
    .map((c, idx) => {
      const bandColor = BAND_COLORS[idx] || '#0f2440';
      return `
      <tr style="border-bottom: ${idx < yp.criteria.length - 1 ? '1px solid #e2e8f0' : 'none'}; background: ${idx % 2 === 1 ? '#f8fafc' : '#ffffff'};">
        <td style="width: 15%; padding: ${critPad}; border-right: 1px solid #e2e8f0; border-left: 3.5px solid ${bandColor}; vertical-align: middle;">
          <span style="display: inline-block; font-weight: 800; font-size: 7.2pt; color: ${bandColor}; text-transform: uppercase; letter-spacing: 0.03em;">${c.cat}</span>
        </td>
        <td style="width: 20%; padding: ${critPad}; border-right: 1px solid #e2e8f0; font-size: 6.8pt; color: #334155; line-height: 1.22; vertical-align: middle;">
          ${c.nat}
        </td>
        <td style="width: 17%; padding: ${critPad}; border-right: 1px solid #e2e8f0; font-weight: 800; font-size: 6.9pt; color: #0f2440; text-align: center; vertical-align: middle;">
          ${c.flight}
        </td>
        <td style="padding: ${critPad}; font-size: ${critPt}; color: #0f172a; line-height: 1.26; vertical-align: middle;">
          ${c.desc}
        </td>
      </tr>`;
    })
    .join('');

  return `
  <div class="ed-page" id="page-${yp.pageNum}" style="padding: 7.5mm 9.5mm 7mm 9.5mm;">
    <div class="ed-page-body">
      <div class="ed-masthead" data-department-name="${escapeHtml(defaultSchool)}">
        <span class="ed-masthead-brand">THE HISTORY REVISION HUB &bull; <span class="school-brand-target">${escapeHtml(defaultSchool)}</span></span>
        <span class="ed-masthead-meta">KS3 Curriculum Outline &amp; Progress Categories (Years 7–9)</span>
      </div>

      <div class="ed-hero" style="padding: 6.5px 11px; margin-bottom: 5px;">
        <div class="ed-hero-top" style="margin-bottom: 2px;">
          <span class="ed-hero-kicker">Parent &amp; Pupil Subject Guide &bull; Academic Year 2026–2027</span>
          <span class="ed-hero-pill">${yp.yearLabel} &bull; Page ${yp.pageNum} of ${totalPages}</span>
        </div>
        <h1 style="font-size: 14.5pt; margin-bottom: 1.5px;">${yp.yearLabel}: ${yp.subtitle}</h1>
      </div>

      ${renderChronologicalArcSvg(activeYearNum)}

      <div class="ed-callout" style="padding: 4.5px 9px; margin-bottom: 5px; font-size: 7.2pt; line-height: 1.28;">
        ${yp.overview}
      </div>

      <!-- Section 1: Termly Curriculum Sequence -->
      <div style="border: 1px solid #0f2440; border-radius: 3px; overflow: hidden; margin-bottom: 5.5px;">
        <div style="background: #0f2440; color: #ffffff; padding: 3.5px 8px; font-size: 7.3pt; font-weight: 800; text-transform: uppercase; letter-spacing: 0.05em; display: flex; justify-content: space-between; border-bottom: 2px solid #c89b3c;">
          <span>1. ${yp.yearLabel} Teaching Sequence &amp; Core Enquiries</span>
          <span style="color: #f3d078; font-size: 6.7pt;">Chronological Delivery Order</span>
        </div>
        <table style="width: 100%; border-collapse: collapse;">
          <tbody>
            ${unitsHtml}
          </tbody>
        </table>
      </div>

      <!-- Section 2: Progress Categories Table -->
      <div style="border: 1px solid #0f2440; border-radius: 3px; overflow: hidden; flex: 1; display: flex; flex-direction: column; min-height: 0;">
        <div style="background: #0f2440; color: #ffffff; padding: 3.5px 8px; font-size: 7.3pt; font-weight: 800; text-transform: uppercase; letter-spacing: 0.05em; display: flex; justify-content: space-between; border-bottom: 2px solid #c89b3c;">
          <span>2. ${yp.yearLabel} Progress Categories &amp; Flight-Path Criteria</span>
          <span style="color: #f3d078; font-size: 6.7pt;">Aligned with KS3 Pupil Workbooks &amp; Termly Reports</span>
        </div>
        <div style="padding: 3.5px 8px; background: #faf8f5; border-bottom: 1px solid #cbd5e1; font-size: 6.7pt; color: #334155; line-height: 1.24;">
          <strong>How Progress Categories Work:</strong> End-of-term Progress Categories are <em>‘on track for’</em> descriptors indicating expected progress across assessments, workbook enquiries, retrieval quizzes, homework, and approach to learning. Learning is not linear, and teachers use these descriptors to identify support or additional challenge so every pupil fulfils their potential.
        </div>
        <table style="width: 100%; border-collapse: collapse; flex: 1;">
          <thead>
            <tr style="background: #1e293b; color: #ffffff; font-size: 6.8pt; text-transform: uppercase; letter-spacing: 0.04em;">
              <th style="padding: 3.5px 6px; text-align: left; border-right: 1px solid #475569;">Progress Category</th>
              <th style="padding: 3.5px 6px; text-align: left; border-right: 1px solid #475569;">National Standard</th>
              <th style="padding: 3.5px 6px; text-align: center; border-right: 1px solid #475569;">Possible Flight Path</th>
              <th style="padding: 3.5px 6px; text-align: left;">What This Looks Like in ${yp.yearLabel.replace(' HISTORY', '')} History</th>
            </tr>
          </thead>
          <tbody>
            ${criteriaHtml}
          </tbody>
        </table>
      </div>
    </div>

    <div class="ed-footer" style="margin-top: 4px; padding-top: 3px;">
      <span>The History Revision Hub &bull; Key Stage 3 Curriculum &amp; Assessment Guide (Years 7–9)</span>
      <span>Strict Institutional Neutrality &bull; <span class="ed-page-pill">Page ${yp.pageNum} of ${totalPages}</span></span>
    </div>
  </div>`;
}

function buildFullHtml(defaultSchool) {
  const pagesHtml = YEAR_PAGES.map((yp) => renderYearPage(yp, YEAR_PAGES.length, defaultSchool)).join('\n');
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <title>KS3 History Curriculum Outline &amp; Progress Categories (Years 7–9)</title>
  <style>
    ${getDepartmentThemeCss({ pageSize: 'A4 portrait', margin: '0mm' })}
    tr { page-break-inside: avoid; break-inside: avoid; }
  </style>
</head>
<body class="ed-screen-preview">
${pagesHtml}
${renderSchoolCustomizerScript()}
</body>
</html>`;
}

async function main() {
  const defaultSchool = getDefaultSchoolName();
  const html = buildFullHtml(defaultSchool);
  const staticServer = await startLocalStaticServer(PUBLIC_DIR);
  const browser = await puppeteer.launch({
    headless: 'new',
    executablePath: getChromeExecutablePath(),
    args: ['--no-sandbox', '--disable-setuid-sandbox'],
  });

  try {
    const res = await renderHtmlToVerifiedPdf({
      browser,
      publicDir: PUBLIC_DIR,
      baseUrl: staticServer.baseUrl,
      html,
      htmlOutPath: HTML_OUT,
      pdfOutPath: PDF_OUT,
      expectedPages: 3,
      pageSelector: '.ed-page',
      screenshotDir: SCREENSHOT_DIR,
      screenshotPrefix: 'ks3_outline',
      screenshotPages: [1, 2, 3],
    });
    console.log(`[OK] Wrote HTML: ${HTML_OUT}`);
    console.log(`[PDF GATE PASS] ${PDF_OUT} -> ${res.numpages}/3 pages (${(res.bytes / 1024).toFixed(1)} KB, 0px overflow)`);
  } finally {
    await browser.close();
    await staticServer.close();
  }

  // Copy to Google Drive relevant folders if mounted
  if (fs.existsSync(DRIVE_DEP_DIR)) {
    const driveTargets = [
      path.join(
        DRIVE_DEP_DIR,
        '01_Curriculum_and_Key_Stages',
        'KS3 (Years 7-9)',
        'KS3 History Curriculum Outline & Progress Categories (Years 7-9).pdf',
      ),
      path.join(
        DRIVE_DEP_DIR,
        '02_Department_Admin_and_Strategy',
        'Department_Policies',
        'KS3 History Curriculum Outline & Progress Categories (Years 7-9).pdf',
      ),
    ];
    for (const dest of driveTargets) {
      fs.mkdirSync(path.dirname(dest), { recursive: true });
      fs.copyFileSync(PDF_OUT, dest);
      console.log(`[DRIVE SYNC OK] -> ${dest}`);
    }
  }
}

if (require.main === module) {
  main().catch((err) => {
    console.error('Fatal error:', err);
    process.exit(1);
  });
}
