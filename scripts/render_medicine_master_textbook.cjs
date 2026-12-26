/**
 * scripts/render_medicine_master_textbook.cjs
 *
 * UNIFIED PURE NARRATIVE CLASSROOM TEXTBOOK COMPILER FOR EDEXCEL GCSE MEDICINE (OPTION 11)
 * Paper 1: Medicine Through Time in Britain, c1250–present & The British Sector of the Western Front
 *
 * Conforms strictly to the Disciplinary History Classroom Textbook Standard & GCSE Master Engine:
 * - 100% Pure narrative text (zero primary sources, zero vocab boxes, zero key figures, zero exam rubrics)
 * - Exact 1:1 verbatim SSoT fidelity to units/edexcel_medicine/data.js narrative_blocks
 * - 5x Era Saddle-Stitch Booklets:
 *   * Medieval (c1250–c1500) — 12 Pages (3 folded A3 sheets)
 *   * Renaissance (c1500–c1700) — 12 Pages (3 folded A3 sheets)
 *   * 18th & 19th Century (c1700–c1900) — 12 Pages (3 folded A3 sheets)
 *   * Modern Britain (c1900–present) — 12 Pages (3 folded A3 sheets)
 *   * The Western Front (1914–1918) — 16 Pages (4 folded A3 sheets)
 * - 100% Institutional Neutrality (strictly "HistoryStep", zero school names)
 * - In-browser typography calibration engine (0px overflow, < 25px footer void, >= 95% utilization)
 *
 * Usage:
 *   node scripts/render_medicine_master_textbook.cjs medieval
 *   node scripts/render_medicine_master_textbook.cjs renaissance
 *   node scripts/render_medicine_master_textbook.cjs 18th_19th
 *   node scripts/render_medicine_master_textbook.cjs modern
 *   node scripts/render_medicine_master_textbook.cjs western_front
 *   node scripts/render_medicine_master_textbook.cjs all
 */

const fs = require('fs');
const path = require('path');
const puppeteer = require('puppeteer');
const pdfParse = require('pdf-parse');
const { auditPageBudget, printSpaceAuditReport } = require('./audit_page_budget.cjs');
const { MEDICINE_ERAS } = require('./components/medicine_textbook_metadata.cjs');

const ROOT_DIR = path.resolve(__dirname, '..');

// Helper to convert local image to Base64 data URI for zero-latency offline rendering
function getBase64Image(relativePath) {
  if (!relativePath) return '';
  try {
    const cleanPath = relativePath.startsWith('/') ? relativePath.slice(1) : relativePath;
    const candidates = [
      path.join(ROOT_DIR, 'public', cleanPath),
      path.join(ROOT_DIR, cleanPath),
      path.join(ROOT_DIR, 'public', 'images', path.basename(cleanPath)),
      path.join(ROOT_DIR, 'images', path.basename(cleanPath)),
      path.join(
        ROOT_DIR,
        'public',
        'units',
        'edexcel_medicine',
        'assets',
        path.basename(cleanPath),
      ),
      path.join(ROOT_DIR, 'units', 'edexcel_medicine', 'assets', path.basename(cleanPath)),
    ];
    for (const cand of candidates) {
      if (fs.existsSync(cand) && fs.statSync(cand).isFile()) {
        const ext = path.extname(cand).toLowerCase();
        const mime =
          ext === '.png'
            ? 'image/png'
            : ext === '.jpg' || ext === '.jpeg'
              ? 'image/jpeg'
              : ext === '.webp'
                ? 'image/webp'
                : ext === '.svg'
                  ? 'image/svg+xml'
                  : 'image/jpeg';
        const data = fs.readFileSync(cand).toString('base64');
        return `data:${mime};base64,${data}`;
      }
    }
    return relativePath;
  } catch (err) {
    return relativePath;
  }
}

// Clean in-prose paragraph ref pills (e.g. <span class="para-ref">[1.1]</span>) and bracketed tags
function cleanProse(text) {
  if (!text) return '';
  return text
    .replace(/<span\s+class=["']para-ref["']>[^<]*<\/span>\s*/gi, '')
    .replace(/\s*\(\s*<span\s+class=["']archival-meta-tag["']>[^<]*<\/span>\s*\)/gi, '')
    .replace(/<span\s+class=["']archival-meta-tag["']>[^<]*<\/span>\s*/gi, '')
    .replace(/<span\s+class=["']para-ref-pill["']>[^<]*<\/span>\s*/gi, '')
    .replace(/\[\d+\.\d+\]\s*/g, '')
    .replace(/\[Key Individual:\s*([^\]]+)\]/gi, '$1')
    .replace(/([a-zA-Z])"([a-zA-Z])/g, '$1" $2')
    .replace(/,\s*\)/g, ')')
    .replace(/\(\s*,\s*/g, '(')
    .replace(/\(\s*\)/g, '')
    .replace(/\s+([,.;—])/g, '$1')
    .replace(/\s{2,}/g, ' ')
    .trim();
}

// Markdown bold and italics parser for clean prose typography
function formatMarkdown(text) {
  if (!text) return '';
  return text.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>').replace(/\*(.*?)\*/g, '<em>$1</em>');
}

// Clean block section titles (removes "Act 1: ", etc.)
function cleanBlockTitle(title) {
  if (!title) return '';
  return title
    .replace(/^Act\s+\d+:\s*/i, '')
    .replace(/^Block\s+\d+:\s*/i, '')
    .trim();
}

// Clean lesson titles (removes "KT1.1: ", "L21: ", etc.)
function cleanLessonTitle(title) {
  if (!title) return '';
  return title
    .replace(/^KT\d+\.\d+:\s*/i, '')
    .replace(/^L\d+:\s*/i, '')
    .replace(/^Lesson\s+\d+:\s*/i, '')
    .trim();
}

// Load Medicine Unit Data from data/edexcel_medicine.json or units/edexcel_medicine/data.js
async function loadMedicineData() {
  const jsonPath = path.join(ROOT_DIR, 'data', 'edexcel_medicine.json');
  if (fs.existsSync(jsonPath)) {
    return JSON.parse(fs.readFileSync(jsonPath, 'utf8'));
  }
  const dataPath = path.join(ROOT_DIR, 'units', 'edexcel_medicine', 'data.js');
  let raw = fs.readFileSync(dataPath, 'utf8');
  raw = raw.replace(/^window\.unitData\s*=\s*/, '').replace(/;\s*$/, '');
  return JSON.parse(raw);
}

// Narrative Overview Synopses for each Era Cover
const ERA_SYNOPSES = {
  medieval: {
    period: 'c1250–c1500',
    caption:
      'The Church Monopoly & Galenic Orthodoxy (c1250–c1500): Monks in monastic scriptoria copying theological treatises and Galenic manuscripts by candlelight, British Library MS Sloane.',
    p1: 'In medieval Britain, illness was understood through Catholic theological dogma and ancient classical authority. The Church held an institutional monopoly over learning, scriptoria, and universities, declaring Claudius Galen infallible. Disease was interpreted as divine retribution for sin, celestial alignment, or humoural imbalance, while human dissection remained strictly prohibited and questioning doctrine was condemned as heresy.',
    p2: 'When the catastrophic Black Death struck in 1348, killing over a third of the population, a society bound to the Four Humours and miasma theory stood powerless. From flagellants in city streets to herbal remedies, prayer, and bloodletting, this volume charts an age where religious devotion and Galenic tradition defined the human struggle against disease.',
  },
  renaissance: {
    period: 'c1500–c1700',
    caption:
      'Vesalius Dissecting the Human Arm (1543): Andreas Vesalius demonstrating anatomical structures directly from the human cadaver, De Humani Corporis Fabrica, Basel.',
    p1: "The collapse of feudalism, the printing press, and Renaissance humanism dismantled the Church's monopoly over medical learning. Scholars began questioning ancient texts, insisting that knowledge must rest on direct anatomical dissection and observable evidence. In 1543, Andreas Vesalius published De Humani Corporis Fabrica, proving Galen had committed over two hundred anatomical errors.",
    p2: 'From William Harvey proving the mechanical circulation of blood in 1628 to Thomas Sydenham championing clinical bedside observation, the Scientific Revolution transformed medicine into an empirical science. Yet as the 1665 Great Plague demonstrated, revolutionary breakthroughs in anatomical understanding could not immediately overcome the ancient challenge of discovering effective medical cures.',
  },
  '18th_19th': {
    period: 'c1700–c1900',
    caption:
      'Edward Jenner Vaccinating James Phipps (1796): Jenner inoculating the boy with cowpox lymph from milkmaid Sarah Nelmes, Wellcome Collection, London.',
    p1: 'The Industrial Revolution created packed, unsewered urban slums where cholera, typhus, and tuberculosis raged. In 1796, Edward Jenner developed the first smallpox vaccine. In 1861, Louis Pasteur published Germ Theory, proving microscopic pathogens caused decay—a breakthrough weaponised by Robert Koch to isolate the specific bacterial microbes of anthrax, tuberculosis, and cholera.',
    p2: 'Simultaneously, surgical and hospital care underwent a revolution. James Simpson introduced chloroform anaesthesia in 1847, while Joseph Lister conquered sepsis with carbolic acid spray in 1865. Pioneered by Florence Nightingale, John Snow, and the compulsory 1875 Public Health Act, Victorian Britain transformed hospitals and forced the state to abandon laissez-faire fatalism.',
  },
  modern: {
    period: 'c1900–present',
    caption:
      "Alexander Fleming in His Laboratory (1928): Fleming examining culture plates of penicillium notatum mould at St Mary's Hospital, London, Imperial War Museum.",
    p1: 'The twentieth century witnessed an unprecedented acceleration of clinical capability. In 1928, Alexander Fleming discovered penicillin, transformed into mass-produced antibiotics by Florey and Chain during the Second World War. With the 1948 launch of the National Health Service by Aneurin Bevan, medical treatment in Britain became a universal human right, free at the point of delivery.',
    p2: 'From Crick and Watson unravelling the double helix of DNA in 1953 to robotic surgery, organ transplants, and public health drives combating smoking and cancer, medicine advanced from fighting microbes to mastering molecular genetics. This volume traces how state welfare and high-technology science radically extended modern life expectancy.',
  },
  western_front: {
    period: '1914–1918',
    caption:
      'Stretcher Bearers in the Mud of Passchendaele (1917): RAMC stretcher bearers carrying a wounded soldier through liquid mud along duckboard tracks, Imperial War Museum Q 5935.',
    p1: 'The industrial violence of the First World War turned the Western Front into an unprecedented trauma laboratory. In the waterlogged, manured clay of Flanders and the Somme, artillery shrapnel and machine-gun fire caused horrific lacerations contaminated with gas gangrene and tetanus. The RAMC and FANY faced the colossal task of treating casualties under continuous shellfire.',
    p2: "British military medicine responded with urgent innovation: the rapid evacuation chain from Regimental Aid Posts to Casualty Clearing Stations, the life-saving Thomas Splint, mobile X-rays, preserved blood transfusions at Cambrai, and Harold Gillies's pioneering plastic surgery. This volume explores how the trauma of trench warfare catalyzed modern emergency surgery.",
  },
};

// Generates HTML for an era textbook
function generateEraHtml(eraKey, unitData) {
  const eraMeta = MEDICINE_ERAS[eraKey];
  if (!eraMeta) throw new Error(`Unknown era key: ${eraKey}`);

  const synopsisData = ERA_SYNOPSES[eraKey];
  const lessons = unitData.lessons.slice(
    eraMeta.lessonStart,
    eraMeta.lessonStart + eraMeta.lessonCount,
  );
  const totalPages = eraKey === 'western_front' ? 16 : 12;

  const heroImageUri = getBase64Image(eraMeta.coverImage);

  // Build Enquiry Spreads HTML
  let spreadsHtml = '';
  lessons.forEach((lesson, lIdx) => {
    const globalLessonNum = eraMeta.lessonStart + lIdx + 1;
    const isWf = eraKey === 'western_front';
    const versoPageNum = isWf ? lIdx * 2 + 3 : lIdx * 2 + 2;
    const rectoPageNum = isWf ? lIdx * 2 + 4 : lIdx * 2 + 3;

    const fullTitle = cleanLessonTitle(lesson.title);
    const shortTitle = fullTitle.split('(')[0].split(':')[0].trim();
    const blocks = lesson.narrative_blocks || [];

    // Concept spotlight for Recto banner
    const cs = (eraMeta.conceptSpotlights && eraMeta.conceptSpotlights[lIdx]) || {
      title: 'Historical Causation & Decisive Breakthrough',
      takeaway: 'Key Causation: Fundamental transformation in clinical practice and understanding.',
    };
    const cleanTakeaway = cs.takeaway.replace(
      /^(Key Causation|Exam Distinction|Key Evidence|Core Specification Anchor|Historiographical Reality|Key Impact|Exam Anchor|Key Insight|Core Pedagogical Point|Specification Anchor|Key Scientific Shift|Historiographical Factor|Modern Public Health Principle|Historic Environment Anchor|Core Surgical Innovation):\s*/i,
      '',
    );

    // Format paragraphs cleanly without creating nested <p> tags
function formatBlockParas(block) {
  if (!block) return '';
  const raw = block.text || block.content || '';
  if (!raw) return '';
  const pMatches = raw.match(/<p[^>]*>([\s\S]*?)<\/p>/gi);
  if (pMatches && pMatches.length > 0) {
    return pMatches
      .map((m) => cleanProse(m.replace(/^<p[^>]*>/i, '').replace(/<\/p>$/i, '')))
      .filter(Boolean)
      .map((cleaned) => `<p class="prose-p">${formatMarkdown(cleaned)}</p>`)
      .join('');
  }
  const parts = raw.split(/<br\s*\/?>\s*<br\s*\/?>|\n\s*\n/).filter((p) => p.trim());
  return parts
    .map((p) => cleanProse(p))
    .filter(Boolean)
    .map((cleaned) => `<p class="prose-p">${formatMarkdown(cleaned)}</p>`)
    .join('');
}

function stripTrailingDate(title) {
  return String(title || '')
    .replace(/\s*\([^)]*\d{4}[^)]*\)\s*\.?\s*$/, '')
    .replace(/,\s*(?:c\.?\s*)?\d{4}(?:[–\-]\d{2,4}|[–\-]present)?\s*$/i, '')
    .replace(/\.$/, '')
    .trim();
}

function extractDateFromParen(title) {
  const m = String(title || '').match(/\(([^)]*\d{4}[^)]*)\)\s*\.?\s*$/);
  return m ? m[1].trim() : '';
}

    // Verso: Blocks 0 & 1 (Acts 1 & 2)
    const block1 = blocks[0] || {};
    const block2 = blocks[1] || {};

    // Recto: Blocks 2, 3, 4 (Acts 3, 4, 5)
    const block3 = blocks[2] || {};
    const block4 = blocks[3] || {};
    const block5 = blocks[4] || {};

    // Extract stage questions from causal domino spine
    const stages = (lesson.causal_domino_spine && lesson.causal_domino_spine.stages) || [];
    const getBlockQuestion = (b, bIdx) => {
      const st =
        stages[bIdx] || stages.find((s) => s.para_ref && s.para_ref.includes('.' + (bIdx + 1)));
      const rawQ = (st && (st.question || st.workbook_question)) || b.question || '';
      return rawQ ? rawQ.replace(/^["'“\s]+|["'”\s]+$/g, '').trim() : '';
    };

    const q1 = getBlockQuestion(block1, 0);
    const q2 = getBlockQuestion(block2, 1);
    const q3 = getBlockQuestion(block3, 2);
    const q4 = getBlockQuestion(block4, 3);
    const q5 = getBlockQuestion(block5, 4);

    const wbStages = Array.isArray(lesson.workbook_stages) ? lesson.workbook_stages : [];
    const flowCellsHtml = blocks
      .slice(0, 5)
      .map((b, bIdx) => {
        const stKicker =
          (wbStages[bIdx] && (wbStages[bIdx].theme || wbStages[bIdx].date || wbStages[bIdx].dates)) ||
          extractDateFromParen(b.title) ||
          `Stage ${bIdx + 1}`;
        const stTitle = stripTrailingDate(cleanBlockTitle(b.title || `Stage ${bIdx + 1}`));
        const isPart1 = bIdx < 2;
        return `
          <div class="flow-cell ${isPart1 ? 'flow-part1' : 'flow-part2'}">
            <div class="flow-kicker">${stKicker}</div>
            <div class="flow-title">${stTitle}</div>
          </div>`;
      })
      .join('');

    const rectoBridgeItems = [block3, block4, block5]
      .map((b, idx) =>
        b && b.title ? `<strong>Stage ${idx + 3}:</strong> ${stripTrailingDate(cleanBlockTitle(b.title))}` : '',
      )
      .filter(Boolean)
      .join(' &bull; ');

    // ----------------------------------------------------
    // VERSO PAGE (PART I)
    // ----------------------------------------------------
    spreadsHtml += `
    <!-- ENQUIRY ${lIdx + 1}: VERSO (PAGE ${versoPageNum}) -->
    <div class="page spread-page verso-page" id="page-${versoPageNum}" data-page="${versoPageNum}">
      <header class="running-header">
        <span class="header-unit">HistoryStep &bull; GCSE Master Series &bull; ${eraMeta.title}</span>
        <span class="header-enquiry">Enquiry 0${lIdx + 1} &bull; Part I</span>
      </header>

      <div class="spread-banner verso-banner">
        <div class="banner-top-row">
          <span class="enquiry-pill">ENQUIRY 0${lIdx + 1} &bull; PART I</span>
          <span class="spec-tag">Pearson Edexcel GCSE (9–1) History &bull; Paper 1 (1HI0/11)</span>
        </div>
        <h2 class="enquiry-title">${fullTitle}</h2>
        <div class="enquiry-question-box">
          <span class="eq-badge">KEY ENQUIRY QUESTION</span>
          <span class="eq-text"><em>${lesson.enquiry_question || 'How did medical understanding develop across this period?'}</em></span>
        </div>
      </div>

      ${flowCellsHtml ? `<div class="story-flow">${flowCellsHtml}</div>` : ''}

      <div class="spread-body">
        <div class="prose-columns">
          ${
            block1.title
              ? `
          <div class="block-section">
            <h3 class="block-header">Stage 1 &mdash; ${cleanBlockTitle(block1.title)}</h3>
            ${formatBlockParas(block1, 1)}
            ${q1 ? `<div class="block-workbook-question"><span class="bwq-kicker">Check</span><span class="bwq-text">${q1}</span></div>` : ''}
          </div>`
              : ''
          }

          ${
            block2.title
              ? `
          <div class="block-section">
            <h3 class="block-header">Stage 2 &mdash; ${cleanBlockTitle(block2.title)}</h3>
            ${formatBlockParas(block2, 2)}
            ${q2 ? `<div class="block-workbook-question"><span class="bwq-kicker">Check</span><span class="bwq-text">${q2}</span></div>` : ''}
          </div>`
              : ''
          }
        </div>
      </div>

      ${
        rectoBridgeItems
          ? `<div class="verso-bridge"><span class="bridge-pill">CONTINUES ON PAGE ${rectoPageNum} (PART II)</span><span class="bridge-text">${rectoBridgeItems}</span></div>`
          : ''
      }

      <footer class="page-footer">
        <span class="footer-left">Page ${versoPageNum} &bull; Enquiry 0${lIdx + 1}: ${shortTitle}</span>
        <span class="footer-mid">HistoryStep &bull; Medicine in Britain (c1250&ndash;Present)</span>
        <span class="footer-right">Paper 1 Option 11</span>
      </footer>
    </div>

    <!-- ENQUIRY ${lIdx + 1}: RECTO (PAGE ${rectoPageNum}) -->
    <div class="page spread-page recto-page" id="page-${rectoPageNum}" data-page="${rectoPageNum}">
      <header class="running-header">
        <span class="header-unit">HistoryStep &bull; GCSE Master Series &bull; ${eraMeta.title}</span>
        <span class="header-enquiry">Enquiry 0${lIdx + 1} &bull; Part II</span>
      </header>

      <div class="spread-banner recto-banner">
        <div class="banner-top-row">
          <span class="enquiry-pill" style="background: #1e3a8a;">ENQUIRY 0${lIdx + 1} &bull; PART II</span>
          <span class="spec-tag" style="color: #1e3a8a; font-weight: 700;">Continued (Stages 3&ndash;5)</span>
        </div>
        <h2 class="enquiry-title recto-title">${cs.title || 'Historical Significance &amp; Decisive Turning Points'}</h2>
        <div class="enquiry-question-box" style="border-left-color: #1e3a8a; background: #eff6ff;">
          <span class="eq-badge" style="background: #1e3a8a;">KEY IDEA</span>
          <span class="eq-text" style="color: #1e3a8a;">${cleanTakeaway}</span>
        </div>
      </div>

      <div class="spread-body">
        <div class="prose-columns">
          ${
            block3.title
              ? `
          <div class="block-section">
            <h3 class="block-header">Stage 3 &mdash; ${cleanBlockTitle(block3.title)}</h3>
            ${formatBlockParas(block3, 3)}
            ${q3 ? `<div class="block-workbook-question"><span class="bwq-kicker">Check</span><span class="bwq-text">${q3}</span></div>` : ''}
          </div>`
              : ''
          }

          ${
            block4.title
              ? `
          <div class="block-section">
            <h3 class="block-header">Stage 4 &mdash; ${cleanBlockTitle(block4.title)}</h3>
            ${formatBlockParas(block4, 4)}
            ${q4 ? `<div class="block-workbook-question"><span class="bwq-kicker">Check</span><span class="bwq-text">${q4}</span></div>` : ''}
          </div>`
              : ''
          }

          ${
            block5.title
              ? `
          <div class="block-section">
            <h3 class="block-header">Stage 5 &mdash; ${cleanBlockTitle(block5.title)}</h3>
            ${formatBlockParas(block5, 5)}
            ${q5 ? `<div class="block-workbook-question"><span class="bwq-kicker">Check</span><span class="bwq-text">${q5}</span></div>` : ''}
          </div>`
              : ''
          }
        </div>
      </div>

      <footer class="page-footer">
        <span class="footer-left">Page ${rectoPageNum} &bull; Enquiry 0${lIdx + 1}: Turning Points &amp; Outcomes</span>
        <span class="footer-mid">HistoryStep &bull; Medicine in Britain (c1250&ndash;Present)</span>
        <span class="footer-right">Paper 1 Option 11</span>
      </footer>
    </div>
    `;
  });

  // Build Western Front Middle Pages (Page 2 Milestone Spine & Page 15 Evacuation Atlas)
  let wfPage2Html = '';
  let wfPage15Html = '';

  if (eraKey === 'western_front') {
    const milestones = (eraMeta.timeline || []).slice(0, 12);
    const spineHtml = milestones
      .map(
        (m, idx) => `
      <div class="milestone-item">
        <div class="milestone-date-badge">${m.year}</div>
        <div class="milestone-connector">
          <div class="milestone-node"></div>
          ${idx < milestones.length - 1 ? '<div class="milestone-line"></div>' : ''}
        </div>
        <div class="milestone-content">
          <div class="milestone-header-row">
            <span class="milestone-title">${(m.event.split(':')[0] || m.event).split(';')[0].trim()}</span>
          </div>
          <p class="milestone-desc">${(m.event.includes(';') ? m.event.split(';').slice(1).join(';') : m.event.includes(':') ? m.event.split(':').slice(1).join(':') : m.event).trim()}</p>
        </div>
      </div>
    `,
      )
      .join('');

    wfPage2Html = `
    <!-- PAGE 2: MASTER CHRONOLOGICAL MILESTONE SPINE -->
    <div class="page spine-page" id="page-2" data-page="2">
      <header class="running-header">
        <span class="header-unit">HistoryStep &bull; GCSE Master Series &bull; ${eraMeta.title}</span>
        <span class="header-enquiry">Chronological Milestone Spine &bull; 1914–1918</span>
      </header>

      <div class="spine-intro-banner">
        <span class="spine-pill">CHRONOLOGY HIGHWAY &bull; 1914–1918</span>
        <h2 class="spine-title">Twelve Pivotal Turning Points of Western Front Trauma &amp; Surgery</h2>
        <p class="spine-subtitle">Follow the chronological spine of medical innovations, from early evacuation paralysis in 1914 to the institutionalised surgical triage of the Hundred Days.</p>
      </div>

      <div class="spine-list" id="spine-list">
        ${spineHtml}
      </div>

      <footer class="page-footer">
        <span class="footer-left">Page 2 &bull; Chronological Milestone Spine</span>
        <span class="footer-mid">HistoryStep &bull; Medicine in Britain (c1250&ndash;Present)</span>
        <span class="footer-right">1914–1918</span>
      </footer>
    </div>
    `;

    const trenchImgUri = getBase64Image('public/images/trench_construction_diagram_1914.png');
    const evacImgUri = getBase64Image('public/images/ramc_chain_of_evacuation.jpg');

    wfPage15Html = `
    <!-- PAGE 15: HISTORIC ENVIRONMENT ANATOMY & EVACUATION ATLAS -->
    <div class="page atlas-page" id="page-15" data-page="15">
      <header class="running-header">
        <span class="header-unit">HistoryStep &bull; GCSE Master Series &bull; ${eraMeta.title}</span>
        <span class="header-enquiry">Historic Environment Anatomy &bull; Evacuation &amp; Terrain</span>
      </header>

      <div class="spine-intro-banner">
        <span class="spine-pill">HISTORIC ENVIRONMENT ATLAS</span>
        <h2 class="spine-title">The Western Front Theatre &amp; The RAMC Chain of Evacuation</h2>
        <p class="spine-subtitle">Understanding how battlefield geography, trench architecture, and transport bottlenecks dictated surgical survival rates.</p>
      </div>

      <div class="atlas-main">
        <div class="atlas-dual-grid">
          <div class="atlas-card">
            <div class="atlas-img-frame">
              ${trenchImgUri ? `<img src="${trenchImgUri}" alt="Trench System Diagram">` : ''}
            </div>
            <div class="atlas-caption">
              <strong>Trench Anatomy:</strong> Frontline, support, and reserve lines connected by zigzag communications trenches to contain blast radius.
            </div>
          </div>
          <div class="atlas-card">
            <div class="atlas-img-frame">
              ${evacImgUri ? `<img src="${evacImgUri}" alt="RAMC Evacuation Chain">` : ''}
            </div>
            <div class="atlas-caption">
              <strong>Chain of Evacuation:</strong> Stretcher Bearers &rarr; Regimental Aid Post &rarr; Dressing Stations &rarr; Casualty Clearing Station &rarr; Base Hospitals.
            </div>
          </div>
        </div>

        <div class="flashpoints-grid">
          <div class="fp-card">
            <h4 class="fp-title">1. Manured Soil Ecology &amp; Gas Gangrene</h4>
            <p class="fp-body">Intensively farmed Flanders clay contained deadly bacteria from manured farmland soil, causing tetanus and gas gangrene. Shrapnel blasted dirty uniform cloth deep into jagged wounds, creating ideal conditions for deep tissue infection.</p>
          </div>
          <div class="fp-card">
            <h4 class="fp-title">2. Mud, Crater Fields &amp; Bearer Relays</h4>
            <p class="fp-body">Continuous artillery bombardments destroyed natural drainage canals. Carrying a single stretcher through Passchendaele mud required up to eight exhausted bearers over six agonising hours.</p>
          </div>
          <div class="fp-card">
            <h4 class="fp-title">3. Triage &amp; The Critical 12-Hour Window</h4>
            <p class="fp-body">Casualty Clearing Stations performed vital emergency surgery. Unless abdominal and chest trauma cases reached the surgeon’s table within 12 hours, peritonitis and irreversible shock proved fatal.</p>
          </div>
          <div class="fp-card">
            <h4 class="fp-title">4. Subterranean &amp; Mobile Infrastructure</h4>
            <p class="fp-body">At Arras, British engineers linked ancient limestone quarries into Thompson's Cave, a bombproof 700-bed hospital with electric lights, operating theatres, and piped water 20 metres underground.</p>
          </div>
        </div>
      </div>

      <footer class="page-footer">
        <span class="footer-left">Page 15 &bull; Historic Environment Anatomy &amp; Evacuation Atlas</span>
        <span class="footer-mid">HistoryStep &bull; Medicine in Britain (c1250&ndash;Present)</span>
        <span class="footer-right">The Western Front</span>
      </footer>
    </div>
    `;
  }

  // Build Back Cover Quiz Cards (pulling directly from each lesson's own retrieval quiz, never prior-lesson do_now)
  const getLessonRetrievalQuestions = (lesson) => {
    const raw = Array.isArray(lesson.quiz)
      ? lesson.quiz
      : (lesson.quiz && lesson.quiz.questions) ||
        (Array.isArray(lesson.quick_quiz) ? lesson.quick_quiz : []) ||
        (lesson.do_now && lesson.do_now.items) ||
        [];
    return raw.map((item) => (item && (item.question || item.q)) || '').filter(Boolean);
  };

  let quizCardsHtml = '';
  if (eraKey === 'western_front') {
    // 6 Cards x 6 Questions = 36 Questions
    quizCardsHtml = lessons
      .map((lesson, lIdx) => {
        const qItems = getLessonRetrievalQuestions(lesson);
        const questions = qItems
          .slice(0, 6)
          .map(
            (qText, qIdx) => `
        <li>
          <span class="q-num">${lIdx * 6 + qIdx + 1}.</span>
          <span class="q-txt">${qText}</span>
        </li>
      `,
          )
          .join('');

        return `
        <div class="quiz-card">
          <div class="quiz-card-header">
            <span class="quiz-card-topic">Enquiry 0${lIdx + 1}: ${cleanLessonTitle(lesson.title).split('(')[0].trim()}</span>
            <span class="quiz-card-loc">pp. ${lIdx * 2 + 3}–${lIdx * 2 + 4} &bull; Stages 1–5</span>
          </div>
          <ul class="quiz-card-list">
            ${questions}
          </ul>
        </div>
      `;
      })
      .join('');
  } else {
    // Eras 1–4: 5 Enquiry Cards + 1 Synoptic Card (6 Cards x 5 Questions = 30 Questions)
    const cards = lessons.map((lesson, lIdx) => {
      const qItems = getLessonRetrievalQuestions(lesson);
      const questions = qItems
        .slice(0, 5)
        .map(
          (qText, qIdx) => `
        <li>
          <span class="q-num">${lIdx * 5 + qIdx + 1}.</span>
          <span class="q-txt">${qText}</span>
        </li>
      `,
        )
        .join('');

      return `
        <div class="quiz-card">
          <div class="quiz-card-header">
            <span class="quiz-card-topic">Enquiry 0${lIdx + 1}: ${cleanLessonTitle(lesson.title).split('(')[0].trim()}</span>
            <span class="quiz-card-loc">pp. ${lIdx * 2 + 2}–${lIdx * 2 + 3} &bull; Stages 1–5</span>
          </div>
          <ul class="quiz-card-list">
            ${questions}
          </ul>
        </div>
      `;
    });

    // Card 6: Synoptic Retrieval & Causal Dominoes
    const synopticQuestions = [
      'Explain the single biggest obstacle to medical progress across this era.',
      'Which institution or technological breakthrough triggered the greatest shift in clinical practice?',
      'How did contemporary beliefs about the causes of disease influence the treatments administered?',
      'Assess the extent of continuity between the start and end of this chronological period.',
      'Identify one individual whose contributions laid the groundwork for subsequent breakthroughs.',
    ]
      .map(
        (q, idx) => `
      <li>
        <span class="q-num">${25 + idx + 1}.</span>
        <span class="q-txt"><strong>[Synoptic]</strong> ${q}</span>
      </li>
    `,
      )
      .join('');

    cards.push(`
      <div class="quiz-card" style="border-top-color: #1e3a8a;">
        <div class="quiz-card-header" style="background: #eff6ff;">
          <span class="quiz-card-topic" style="color: #1e3a8a;">Synoptic Synthesis &amp; Historical Causation</span>
          <span class="quiz-card-loc">pp. 2–11 &bull; Whole-Era Recall</span>
        </div>
        <ul class="quiz-card-list">
          ${synopticQuestions}
        </ul>
      </div>
    `);

    quizCardsHtml = cards.join('');
  }

  // Build Front Cover Specification Directory Cards (6 Enquiry Cards)
  const enquiryCards = eraMeta.enquiryCards || [];
  const cardsHtml = enquiryCards
    .map(
      (e) => `
    <div class="card-box">
      <div class="card-head">
        <span class="enquiry-tag">${e.num === '06' && eraKey !== 'western_front' ? 'THEMATIC MATRIX' : `ENQUIRY ${e.num}`}</span>
        <span class="page-locator">${e.pages}</span>
      </div>
      
      <h3 class="card-heading">${e.title}</h3>
      
      <div class="card-question">
        <span class="q-badge">KEY QUESTION:</span>
        <span class="q-quote">"${e.question}"</span>
      </div>

      <div class="card-points">
        <div class="pt-row"><span class="bullet-dot">▪</span><div class="pt-content">${e.b1}</div></div>
        <div class="pt-row"><span class="bullet-dot">▪</span><div class="pt-content">${e.b2}</div></div>
        <div class="pt-row"><span class="bullet-dot">▪</span><div class="pt-content">${e.b3}</div></div>
      </div>
    </div>
  `,
    )
    .join('');

  let examRibbonHtml = '';
  if (eraKey === 'western_front') {
    examRibbonHtml = `
      <div class="master-exam-ribbon">
        <div class="ribbon-cell">
          <div class="ribbon-cell-title">Specification Paper</div>
          <div class="ribbon-cell-content">Paper 1 Option 11 &bull; Historic Env.</div>
        </div>
        <div class="ribbon-cell">
          <div class="ribbon-cell-title">Section A Question Architecture</div>
          <div class="ribbon-cell-content">Q1 [4m] &bull; Q2(a) [8m] &bull; Q2(b) [4m]</div>
        </div>
        <div class="ribbon-cell">
          <div class="ribbon-cell-title">Assessment Weighting</div>
          <div class="ribbon-cell-content">16 Marks + 4 SPaG (30% Paper 1)</div>
        </div>
      </div>
    `;
  } else {
    examRibbonHtml = `
      <div class="master-exam-ribbon">
        <div class="ribbon-cell">
          <div class="ribbon-cell-title">Specification Paper</div>
          <div class="ribbon-cell-content">Paper 1 Option 11 &bull; Thematic</div>
        </div>
        <div class="ribbon-cell">
          <div class="ribbon-cell-title">Section B Question Architecture</div>
          <div class="ribbon-cell-content">Q3 [4m] &bull; Q4 [12m] &bull; Q5/6 [16m + 4 SPaG]</div>
        </div>
        <div class="ribbon-cell">
          <div class="ribbon-cell-title">Assessment Weighting</div>
          <div class="ribbon-cell-content">36 Marks + 4 SPaG (70% Paper 1)</div>
        </div>
      </div>
    `;
  }

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <title>HistoryStep &bull; ${eraMeta.title} (${eraMeta.period}) Master Textbook</title>
  <link rel="stylesheet" href="/fonts/editorial-fonts.css">
  <style>
    *, *:before, *:after { box-sizing: border-box; }

    @page {
      size: A4 portrait;
      margin: 0;
    }

    body {
      font-family: 'Lora', Georgia, serif;
      font-size: 11pt;
      line-height: 1.54;
      color: #1e293b;
      background: #ffffff;
      margin: 0;
      padding: 0;
      -webkit-print-color-adjust: exact !important;
      print-color-adjust: exact !important;
    }

    .page {
      width: 210mm;
      height: 297mm;
      max-height: 297mm;
      padding: 12mm 14mm 12mm 14mm;
      overflow: hidden;
      page-break-after: always;
      break-after: always;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      position: relative;
      background: #ffffff;
    }

    /* Common Running Header & Footer */
    .running-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      border-bottom: 1.5px solid #0f172a;
      padding-bottom: 2.5px;
      margin-bottom: 5px;
      font-family: 'Inter', sans-serif;
      font-size: 6.8pt;
      font-weight: 800;
      color: #1e3a8a;
      letter-spacing: 0.08em;
      text-transform: uppercase;
      flex-shrink: 0;
    }

    .page-footer {
      border-top: 1.2px solid #cbd5e1;
      padding-top: 4px;
      margin-top: 8px;
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 12px;
      font-family: 'Inter', sans-serif;
      font-size: 6.8pt;
      color: #64748b;
      flex-shrink: 0;
      white-space: nowrap;
    }

    .page-footer .footer-left {
      min-width: 0;
      overflow: hidden;
      text-overflow: ellipsis;
    }

    .page-footer .footer-mid,
    .page-footer .footer-right {
      flex-shrink: 0;
    }

    /* ==========================================================================
       PAGE 1: MASTER FRONT COVER
       ========================================================================== */
    .cover-page {
      padding: 12mm 14mm 12mm 14mm;
    }

    .cover-top-masthead {
      display: flex;
      justify-content: space-between;
      align-items: flex-end;
      border-bottom: 2px solid #0f172a;
      padding-bottom: 2px;
      margin-bottom: 3px;
      flex-shrink: 0;
    }

    .masthead-title {
      font-family: 'Cinzel', serif;
      font-size: 10.5pt;
      font-weight: 900;
      letter-spacing: 0.10em;
      color: #0f172a;
    }

    .masthead-badge {
      font-family: 'Inter', sans-serif;
      font-size: 7.6pt;
      font-weight: 800;
      background: #1e3a8a;
      color: #ffffff;
      padding: 1.5px 6.5px;
      border-radius: 2px;
      letter-spacing: 0.06em;
    }

    .cover-titles-wrap {
      text-align: center;
      margin-bottom: 3px;
      flex-shrink: 0;
    }

    .cover-spec-pill {
      font-family: 'Inter', sans-serif;
      font-size: 7.6pt;
      font-weight: 800;
      color: #1e3a8a;
      letter-spacing: 0.08em;
      text-transform: uppercase;
      margin-bottom: 1px;
      display: inline-block;
    }

    .cover-main-title {
      font-family: 'Cinzel', serif;
      font-size: ${eraKey === '18th_19th' ? '13.6pt' : eraKey === 'western_front' || eraKey === 'renaissance' ? '14.5pt' : '15.4pt'};
      font-weight: 900;
      letter-spacing: 0.015em;
      color: #0f172a;
      margin: 0 0 1px 0;
      line-height: 1.15;
      white-space: nowrap;
    }

    .cover-subtitle {
      font-family: 'Playfair Display', Georgia, serif;
      font-size: 9.5pt;
      font-style: italic;
      color: #475569;
      margin: 0;
    }

    /* Middle Row: Calibrated 55mm height */
    .cover-middle-row {
      display: grid;
      grid-template-columns: 80mm 1fr;
      gap: 9px;
      margin-bottom: 4px;
      height: 55mm;
      min-height: 0;
      overflow: hidden;
      flex-shrink: 0;
    }

    .cover-hero-col {
      border: 1px solid #cbd5e1;
      border-radius: 4px;
      padding: 3px;
      background: #fafaf9;
      display: flex;
      flex-direction: column;
      height: 100%;
      min-height: 0;
      overflow: hidden;
    }

    .cover-hero-artwork-frame {
      flex: 1;
      min-height: 0;
      overflow: hidden;
      border-radius: 3px;
      background: #0f172a;
      display: flex;
      align-items: center;
      justify-content: center;
    }

    .cover-hero-img {
      width: 100%;
      height: 100%;
      object-fit: contain;
      display: block;
    }

    .cover-hero-caption {
      font-family: 'Inter', sans-serif;
      font-size: 7.55pt;
      line-height: 1.18;
      color: #475569;
      margin-top: 2px;
      flex-shrink: 0;
    }

    .cover-synopsis-card {
      border: 1px solid #cbd5e1;
      border-left: 4px solid #1e3a8a;
      border-radius: 4px;
      padding: 6px 10px;
      background: #ffffff;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      height: 100%;
      min-height: 0;
      overflow: hidden;
    }

    .cover-synopsis-body {
      flex: 1;
      min-height: 0;
      display: flex;
      flex-direction: column;
      justify-content: flex-start;
    }

    .blurb-header {
      font-family: 'Inter', sans-serif;
      font-size: 7.8pt;
      font-weight: 900;
      letter-spacing: 0.1em;
      text-transform: uppercase;
      color: #1e3a8a;
      border-bottom: 1.5px solid #e2e8f0;
      padding-bottom: 2px;
      margin-bottom: 2px;
      flex-shrink: 0;
    }

    .cover-synopsis-quote {
      font-family: 'Lora', Georgia, serif;
      font-size: 7.9pt;
      line-height: 1.28;
      color: #1e293b;
      text-align: justify;
    }

    .cover-synopsis-quote p {
      margin: 0 0 3px 0;
    }

    .cover-synopsis-quote p:last-child {
      margin-bottom: 0;
    }

    .cover-overview-footer {
      font-family: 'Inter', sans-serif;
      font-size: 7.55pt;
      color: #64748b;
      border-top: 1px solid #e2e8f0;
      padding-top: 2px;
      display: flex;
      justify-content: space-between;
      font-weight: 700;
      flex-shrink: 0;
    }

    /* LOWER SECTION: SPECIFICATION DIRECTORY - CLEAN, ZERO FLUFF */
    .master-dossier {
      border: 2px solid #0f172a;
      border-radius: 4px;
      background: #ffffff;
      flex: 1;
      display: flex;
      flex-direction: column;
      overflow: hidden;
      margin-bottom: 3px;
      min-height: 0;
    }
    
    .dossier-header-bar {
      background: #0f172a;
      color: #ffffff;
      padding: 4px 10px;
      display: flex;
      justify-content: space-between;
      align-items: center;
      flex-shrink: 0;
    }

    .dossier-header-title {
      font-family: 'Inter', sans-serif;
      font-size: 8.0pt;
      font-weight: 900;
      letter-spacing: 0.08em;
      text-transform: uppercase;
      white-space: nowrap;
    }

    .dossier-header-badge {
      font-family: 'Inter', sans-serif;
      font-size: 7.55pt;
      font-weight: 800;
      color: #93c5fd;
      letter-spacing: 0.04em;
      white-space: nowrap;
    }

    .dossier-card-grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      grid-template-rows: 1fr 1fr 1fr;
      gap: 4px;
      padding: 4px;
      background: #f1f5f9;
      flex: 1;
      min-height: 0;
    }
    
    /* The Enquiry Card: Snug, Filled, Readable, Zero Ref Pills */
    .card-box {
      background: #ffffff;
      border: 1.2px solid #cbd5e1;
      border-top: 3.5px solid #1e3a8a;
      border-radius: 3px;
      padding: 4.5px 7px;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      box-shadow: 0 1px 2px rgba(0,0,0,0.04);
      min-width: 0;
    }
    
    .card-head {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 1px;
      flex-shrink: 0;
    }

    .enquiry-tag {
      font-family: 'Inter', sans-serif;
      font-size: 7.4pt;
      font-weight: 900;
      background: #1e3a8a;
      color: #ffffff;
      padding: 1px 5.5px;
      border-radius: 2px;
      letter-spacing: 0.04em;
    }

    .page-locator {
      font-family: 'Inter', sans-serif;
      font-size: 7.8pt;
      font-weight: 800;
      color: #1e3a8a;
    }

    .card-heading {
      font-family: 'Inter', sans-serif;
      font-size: 8.6pt;
      font-weight: 900;
      color: #0f172a;
      line-height: 1.15;
      margin: 0 0 2px 0;
    }

    .card-question {
      background: #eff6ff;
      border: 1px solid #bfdbfe;
      border-left: 3px solid #1e3a8a;
      border-radius: 2px;
      padding: 2px 5px;
      display: flex;
      align-items: baseline;
      gap: 4px;
      margin-bottom: 2px;
      flex-shrink: 0;
    }

    .q-badge {
      font-family: 'Inter', sans-serif;
      font-size: 6.6pt;
      font-weight: 900;
      color: #1e3a8a;
      letter-spacing: 0.04em;
      white-space: nowrap;
      flex-shrink: 0;
    }

    .q-quote {
      font-family: 'Lora', Georgia, serif;
      font-size: 7.8pt;
      font-style: italic;
      color: #1e3a8a;
      line-height: 1.18;
    }

    .card-points {
      display: flex;
      flex-direction: column;
      gap: 1.5px;
      border-top: 1px solid #e2e8f0;
      padding-top: 2px;
      flex: 1;
      justify-content: space-between;
    }

    .pt-row {
      display: flex;
      align-items: flex-start;
      gap: 4px;
      font-family: 'Inter', sans-serif;
      font-size: 7.55pt;
      line-height: 1.18;
      color: #334155;
    }

    .bullet-dot {
      color: #1e3a8a;
      font-size: 8.0pt;
      font-weight: 900;
      line-height: 1.0;
      flex-shrink: 0;
    }

    .pt-content {
      flex: 1;
    }

    .pt-content strong {
      color: #0f172a;
      font-weight: 800;
    }

    /* Bottom Exam Ribbon: Authentic Exam Specification & Weighting */
    .master-exam-ribbon {
      background: #0f172a;
      color: #ffffff;
      padding: 4px 10px;
      display: flex;
      justify-content: space-between;
      gap: 10px;
      border-top: 2px solid #1e3a8a;
      align-items: center;
      flex-shrink: 0;
    }

    .ribbon-cell {
      display: flex;
      flex-direction: column;
      justify-content: center;
      min-width: 0;
    }

    .ribbon-cell-title {
      font-family: 'Inter', sans-serif;
      font-size: 7.5pt;
      font-weight: 900;
      letter-spacing: 0.03em;
      text-transform: uppercase;
      color: #93c5fd;
      margin-bottom: 1px;
      white-space: nowrap;
    }

    .ribbon-cell-content {
      font-family: 'Inter', sans-serif;
      font-size: 7.55pt;
      font-weight: 700;
      color: #e2e8f0;
      line-height: 1.2;
      white-space: nowrap;
    }

    .cover-footer {
      border-top: 1px solid #cbd5e1;
      padding-top: 2px;
      display: flex;
      justify-content: space-between;
      font-family: 'Inter', sans-serif;
      font-size: 7.2pt;
      color: #64748b;
      flex-shrink: 0;
    }

    /* ==========================================================================
       SPREAD PAGES: DOUBLE-PAGE NARRATIVE
       ========================================================================== */
    .spread-page {
      padding: 12mm 18mm 12mm 18mm;
    }

    .spread-banner {
      border-bottom: 1.5px solid #0f172a;
      padding-bottom: 6px;
      margin-bottom: 8px;
      flex-shrink: 0;
    }

    .banner-top-row {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 3px;
    }

    .enquiry-pill {
      font-family: 'Inter', sans-serif;
      font-size: 7.0pt;
      font-weight: 800;
      letter-spacing: 0.12em;
      text-transform: uppercase;
      background: #0f172a;
      color: #ffffff;
      padding: 2px 7px;
      border-radius: 2px;
    }

    .spec-tag {
      font-family: 'Inter', sans-serif;
      font-size: 6.8pt;
      font-weight: 700;
      color: #64748b;
      letter-spacing: 0.06em;
      text-transform: uppercase;
    }

    .enquiry-title {
      font-family: 'Cinzel', serif;
      font-size: 13.5pt;
      font-weight: 800;
      color: #0f172a;
      margin: 0 0 4px 0;
      line-height: 1.15;
    }

    .enquiry-title.recto-title {
      font-size: 12.0pt;
    }

    .enquiry-question-box {
      background: #f1f5f9;
      border-left: 3.5px solid #0f172a;
      padding: 4.5px 9px;
      font-size: 8.6pt;
      display: flex;
      align-items: center;
      gap: 7px;
    }

    .eq-badge {
      font-family: 'Inter', sans-serif;
      font-size: 6.3pt;
      font-weight: 900;
      letter-spacing: 0.08em;
      text-transform: uppercase;
      background: #0f172a;
      color: #ffffff;
      padding: 1.5px 6px;
      border-radius: 2px;
      flex-shrink: 0;
    }

    .eq-text {
      font-family: 'Playfair Display', Georgia, serif;
      font-size: 8.8pt;
      line-height: 1.30;
      color: #1e293b;
    }

    /* 5-Stage Narrative Arc Flow Bar (Verso only) */
    .story-flow {
      display: grid;
      grid-template-columns: repeat(5, 1fr);
      border: 1px solid #cbd5e1;
      border-radius: 4px;
      overflow: hidden;
      margin-bottom: 9px;
      background: #ffffff;
      flex-shrink: 0;
    }

    .flow-cell {
      display: flex;
      flex-direction: column;
      border-right: 1px solid #cbd5e1;
      min-width: 0;
    }

    .flow-cell:last-child {
      border-right: none;
    }

    .flow-kicker {
      font-family: 'Inter', sans-serif;
      font-size: 6.3pt;
      font-weight: 800;
      letter-spacing: 0.03em;
      padding: 2.5px 5px;
      text-align: center;
      color: #ffffff;
      background: #334155;
      line-height: 1.18;
    }

    .flow-cell.flow-part1 .flow-kicker {
      background: #1e3a8a;
    }

    .flow-title {
      font-family: 'Inter', sans-serif;
      font-size: 6.8pt;
      font-weight: 700;
      line-height: 1.24;
      color: #0f172a;
      padding: 4px 5px;
      text-align: center;
      background: #f8fafc;
      flex: 1;
      display: flex;
      align-items: center;
      justify-content: center;
    }

    .flow-cell.flow-part1 .flow-title {
      background: #eff6ff;
      color: #1e3a8a;
    }

    /* Facing-Page Reading Bridge (Verso only) */
    .verso-bridge {
      border: 1px solid #cbd5e1;
      border-left: 3.5px solid #1e3a8a;
      background: #f8fafc;
      border-radius: 3px;
      padding: 5px 9px;
      margin-top: 8px;
      display: flex;
      align-items: center;
      gap: 8px;
      flex-shrink: 0;
    }

    .bridge-pill {
      font-family: 'Inter', sans-serif;
      font-size: 6.2pt;
      font-weight: 900;
      letter-spacing: 0.06em;
      text-transform: uppercase;
      background: #1e3a8a;
      color: #ffffff;
      padding: 2px 6px;
      border-radius: 2px;
      white-space: nowrap;
      flex-shrink: 0;
    }

    .bridge-text {
      font-family: 'Inter', sans-serif;
      font-size: 7.2pt;
      line-height: 1.28;
      color: #334155;
    }

    .bridge-text strong {
      color: #0f172a;
    }

    .spread-body {
      flex: 1;
      display: flex;
      flex-direction: column;
      min-height: 0;
      margin-bottom: 0;
    }

    .prose-columns {
      column-count: 2;
      column-gap: 8mm;
      column-fill: balance;
      text-align: justify;
      text-justify: inter-word;
      hyphens: auto;
    }

    .block-section {
      break-inside: auto;
      margin-bottom: 8px;
    }

    .block-section:last-child {
      margin-bottom: 0;
    }

    .block-header {
      break-after: avoid;
      break-inside: avoid;
      font-family: 'Inter', sans-serif;
      font-size: 9.4pt;
      font-weight: 800;
      color: #0f172a;
      margin: 0 0 4px 0;
      border-bottom: 1.2px solid #cbd5e1;
      padding-bottom: 2.5px;
      letter-spacing: 0.015em;
    }

    .block-workbook-question {
      break-inside: avoid;
      break-before: avoid;
      background: #f8fafc;
      border-left: 2.5px solid #1e3a8a;
      padding: 4px 7.5px;
      margin: 6px 0 0 0;
      border-radius: 0 3px 3px 0;
      line-height: 1.28;
      display: flex;
      align-items: baseline;
      gap: 5px;
    }

    .block-workbook-question .bwq-kicker {
      font-family: 'Inter', sans-serif;
      font-size: 6.3pt;
      font-weight: 900;
      letter-spacing: 0.06em;
      text-transform: uppercase;
      color: #1e3a8a;
      background: #dbeafe;
      padding: 1px 4.5px;
      border-radius: 2px;
      flex-shrink: 0;
    }

    .block-workbook-question .bwq-text {
      font-family: 'Inter', sans-serif;
      font-style: normal;
      font-weight: 700;
      font-size: 8.1pt;
      color: #1e3a8a;
      line-height: 1.28;
      display: block;
      text-align: left;
    }

    .prose-p {
      font-family: 'Lora', Georgia, serif;
      font-size: 11.5pt;
      line-height: 1.56;
      color: #1e293b;
      margin: 0 0 6px 0;
      text-indent: 0;
    }

    .prose-p:last-child {
      margin-bottom: 0;
    }

    /* ==========================================================================
       PAGE 15: HISTORIC ENVIRONMENT ANATOMY & EVACUATION ATLAS
       ========================================================================== */
    .atlas-main {
      flex: 1;
      min-height: 0;
      display: flex;
      flex-direction: column;
      justify-content: flex-start;
      gap: 10px;
    }

    .atlas-dual-grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 10px;
      flex-shrink: 0;
    }

    .atlas-card {
      border: 1px solid #cbd5e1;
      border-radius: 4px;
      padding: 6px;
      background: #fafaf9;
      display: flex;
      flex-direction: column;
    }

    .atlas-img-frame {
      height: 76mm;
      overflow: hidden;
      border-radius: 3px;
      background: #ffffff;
      border: 1px solid #e2e8f0;
      display: flex;
      align-items: center;
      justify-content: center;
    }

    .atlas-img-frame img {
      width: 100%;
      height: 100%;
      object-fit: contain;
      display: block;
    }

    .atlas-caption {
      font-family: 'Inter', sans-serif;
      font-size: 7.6pt;
      color: #334155;
      margin-top: 5px;
      line-height: 1.30;
    }

    .flashpoints-grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 9px;
      align-content: start;
    }

    .fp-card {
      border: 1px solid #cbd5e1;
      border-left: 4px solid #1e3a8a;
      border-radius: 4px;
      padding: 8px 11px;
      background: #ffffff;
    }

    .fp-title {
      font-family: 'Inter', sans-serif;
      font-size: 8.8pt;
      font-weight: 800;
      color: #0f172a;
      margin: 0 0 4px 0;
    }

    .fp-body {
      font-family: 'Lora', Georgia, serif;
      font-size: 8.4pt;
      color: #334155;
      line-height: 1.38;
      margin: 0;
    }

    /* ==========================================================================
       PAGE 2: CHRONOLOGICAL SPINE (WESTERN FRONT)
       ========================================================================== */
    .spine-intro-banner {
      border-bottom: 1.5px solid #0f172a;
      padding-bottom: 3.5px;
      margin-bottom: 5px;
      flex-shrink: 0;
    }

    .spine-pill {
      font-family: 'Inter', sans-serif;
      font-size: 6.8pt;
      font-weight: 800;
      letter-spacing: 0.12em;
      text-transform: uppercase;
      background: #0f172a;
      color: #ffffff;
      padding: 1.5px 6px;
      border-radius: 2px;
      display: inline-block;
      margin-bottom: 2px;
    }

    .spine-title {
      font-family: 'Cinzel', serif;
      font-size: 12pt;
      font-weight: 800;
      color: #0f172a;
      margin: 0 0 1px 0;
    }

    .spine-subtitle {
      font-family: 'Playfair Display', Georgia, serif;
      font-size: 7.5pt;
      font-style: italic;
      color: #475569;
      margin: 0;
    }

    .spine-list {
      display: flex;
      flex-direction: column;
      gap: 6.5px;
      flex: 1;
      justify-content: flex-start;
    }

    .milestone-item {
      display: flex;
      align-items: stretch;
      gap: 6px;
    }

    .milestone-date-badge {
      width: 25mm;
      flex-shrink: 0;
      font-family: 'Inter', sans-serif;
      font-size: 7.4pt;
      font-weight: 800;
      color: #1e3a8a;
      text-align: right;
      padding-top: 1px;
      white-space: nowrap;
    }

    .milestone-connector {
      display: flex;
      flex-direction: column;
      align-items: center;
      width: 10px;
      flex-shrink: 0;
    }

    .milestone-node {
      width: 7px;
      height: 7px;
      border-radius: 50%;
      background: #1e3a8a;
      border: 1.5px solid #ffffff;
      box-shadow: 0 0 0 1px #1e3a8a;
      margin-top: 2px;
    }

    .milestone-line {
      flex: 1;
      width: 1.5px;
      background: #cbd5e1;
      margin-top: 1px;
    }

    .milestone-content {
      flex: 1;
      background: #f8fafc;
      border: 1px solid #e2e8f0;
      border-left: 2.5px solid #1e3a8a;
      border-radius: 3px;
      padding: 3.5px 8px;
    }

    .milestone-header-row {
      display: flex;
      justify-content: space-between;
      align-items: baseline;
      margin-bottom: 1px;
    }

    .milestone-title {
      font-family: 'Inter', sans-serif;
      font-size: 8.2pt;
      font-weight: 800;
      color: #0f172a;
    }

    .milestone-desc {
      font-family: 'Lora', Georgia, serif;
      font-size: 7.4pt;
      line-height: 1.28;
      color: #334155;
      margin: 0;
    }

    /* ==========================================================================
       BACK COVER: MASTER KNOWLEDGE RETRIEVAL QUIZ
       ========================================================================== */
    .quiz-page {
      padding: 12mm 14mm 12mm 14mm;
    }

    .quiz-masthead {
      border-bottom: 2px solid #0f172a;
      padding-bottom: 2.5px;
      margin-bottom: 4px;
      display: flex;
      justify-content: space-between;
      align-items: baseline;
      flex-shrink: 0;
    }

    .quiz-titles {
      margin-bottom: 4px;
      text-align: center;
      flex-shrink: 0;
    }

    .quiz-main-title {
      font-family: 'Cinzel', serif;
      font-size: 15pt;
      font-weight: 900;
      color: #0f172a;
      margin: 0 0 1px 0;
      letter-spacing: 0.04em;
    }

    .quiz-subtitle {
      font-family: 'Playfair Display', Georgia, serif;
      font-size: 8.4pt;
      font-style: italic;
      color: #475569;
      margin: 0;
    }

    .quiz-protocol-banner {
      background: #f8fafc;
      border: 1px solid #cbd5e1;
      border-left: 3.5px solid #0f172a;
      border-radius: 3px;
      padding: 3.5px 8px;
      font-family: 'Inter', sans-serif;
      font-size: 7.6pt;
      line-height: 1.25;
      color: #334155;
      margin-bottom: 6px;
      flex-shrink: 0;
    }

    .quiz-grid {
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 6px;
      flex: 1;
    }

    .quiz-card {
      min-width: 0;
      border: 1px solid #cbd5e1;
      border-top: 3px solid #0f172a;
      border-radius: 3px;
      background: #ffffff;
      padding: 4.5px 6.5px;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
    }

    .quiz-card-header {
      display: flex;
      justify-content: space-between;
      align-items: baseline;
      border-bottom: 1px solid #e2e8f0;
      padding-bottom: 2px;
      margin-bottom: 3px;
    }

    .quiz-card-topic {
      font-family: 'Inter', sans-serif;
      font-size: 7.1pt;
      font-weight: 800;
      color: #0f172a;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
      max-width: 65%;
    }

    .quiz-card-loc {
      font-family: 'Inter', sans-serif;
      font-size: 5.8pt;
      font-weight: 700;
      color: #1e3a8a;
      white-space: nowrap;
    }

    .quiz-card-list {
      list-style: none;
      margin: 0;
      padding: 0;
      display: flex;
      flex-direction: column;
      justify-content: flex-start;
      flex: 1;
      gap: 4px;
    }

    .quiz-card-list li {
      display: flex;
      align-items: flex-start;
      gap: 4px;
      font-family: 'Lora', Georgia, serif;
      font-size: 7.4pt;
      line-height: 1.26;
      color: #1e293b;
    }

    .q-num {
      font-family: 'Inter', sans-serif;
      font-weight: 800;
      color: #0f172a;
      flex-shrink: 0;
      min-width: 14px;
    }

    .q-txt {
      flex: 1;
    }

    @media print {
      .page:last-of-type {
        page-break-after: avoid !important;
        break-after: avoid !important;
      }
    }
  </style>
</head>
<body>

  <!-- ==========================================
       PAGE 1: MASTER FRONT COVER
  =========================================== -->
  <div class="page cover-page" id="page-1" data-page="1">
    <div>
      <header class="cover-top-masthead">
        <span class="masthead-title">HistoryStep</span>
        <span class="masthead-badge">Master Curriculum Series &bull; KS4 GCSE</span>
      </header>

      <div class="cover-titles-wrap">
        <span class="cover-spec-pill">Pearson Edexcel GCSE (9–1) History &bull; Paper 1 Option 11</span>
        <h1 class="cover-main-title">${eraMeta.coverTitle}</h1>
        <p class="cover-subtitle">${eraMeta.coverSubtitle}</p>
      </div>

      <div class="cover-middle-row">
        <div class="cover-hero-col">
          <div class="cover-hero-artwork-frame">
            <img class="cover-hero-img" src="${heroImageUri}" alt="${eraMeta.title}">
          </div>
          <div class="cover-hero-caption">
            <strong>${eraMeta.title}:</strong> ${synopsisData.caption}
          </div>
        </div>

        <div class="cover-synopsis-card">
          <div class="cover-synopsis-body">
            <div class="blurb-header">HISTORICAL OVERVIEW &bull; ${eraMeta.period}</div>
            <div class="cover-synopsis-quote">
              <p>${synopsisData.p1}</p>
              <p>${synopsisData.p2}</p>
            </div>
          </div>
          <div class="cover-overview-footer">
            <span>Pearson Edexcel GCSE History</span>
            <span>Paper 1 Option 11</span>
          </div>
        </div>
      </div>
    </div>

    <!-- Clean, Zero-Fluff Specification Directory -->
    <div class="master-dossier">
      <div class="dossier-header-bar">
        <span class="dossier-header-title">SPECIFICATION &amp; ENQUIRY DIRECTORY</span>
        <span class="dossier-header-badge">Pearson Edexcel GCSE (9–1) History</span>
      </div>
      <div class="dossier-card-grid">
        ${cardsHtml}
      </div>
      ${examRibbonHtml}
    </div>

    <footer class="cover-footer">
      <span>Page 1 &bull; Course Specification &amp; Enquiry Directory</span>
      <span>HistoryStep &bull; GCSE Master Textbook Series</span>
      <span>${totalPages} Pages &bull; Saddle-Stitch</span>
    </footer>
  </div>

  ${wfPage2Html}

  ${spreadsHtml}

  ${wfPage15Html}

  <!-- ==========================================
       BACK COVER: MASTER KNOWLEDGE RETRIEVAL QUIZ
  =========================================== -->
  <div class="page quiz-page" id="page-${totalPages}" data-page="${totalPages}">
    <header class="quiz-masthead">
      <span class="masthead-title" style="font-size: 8.5pt;">HistoryStep</span>
      <span class="masthead-badge">Master Retrieval Engine</span>
    </header>

    <div class="quiz-titles">
      <h2 class="quiz-main-title">Master Knowledge Retrieval Quiz</h2>
      <p class="quiz-subtitle">${eraMeta.title} &bull; ${eraMeta.period} (${eraKey === 'western_front' ? '36' : '30'} Essential Recall Questions)</p>
    </div>

    <div class="quiz-protocol-banner">
      <strong>Standard Recall Protocol: Partner Quiz or Solo Practice.</strong> Test your rapid chronological, factual, and conceptual recall across all ${eraMeta.lessonCount} enquiries. All questions are cross-referenced directly to paragraph locations in this textbook; zero answers are printed to maintain active retrieval integrity.
    </div>

    <div class="quiz-grid">
      ${quizCardsHtml}
    </div>

    <footer class="page-footer">
      <span class="footer-left">Page ${totalPages} &bull; Master Knowledge Retrieval Quiz</span>
      <span class="footer-mid">HistoryStep &bull; Medicine in Britain (c1250&ndash;Present)</span>
      <span class="footer-right">Paper 1 Option 11</span>
    </footer>
  </div>

  <script>
    // Client-side auto-fit engines

    function autoFitCoverPage() {
      const cover = document.querySelector('.cover-page');
      if (!cover) return;
      const synCard = cover.querySelector('.cover-synopsis-card');
      const synBody = cover.querySelector('.cover-synopsis-body');
      const synQuote = cover.querySelector('.cover-synopsis-quote');
      const synPs = synQuote ? Array.from(synQuote.querySelectorAll('p')) : [];
      const synFtr = cover.querySelector('.cover-overview-footer');
      if (synCard && synBody && synQuote && synFtr && synPs.length) {
        const applySyn = (pt, lh, mb) => {
          synQuote.style.fontSize = pt.toFixed(2) + 'pt';
          synQuote.style.lineHeight = lh.toFixed(2);
          synPs.forEach((p, idx) => {
            p.style.marginBottom = idx < synPs.length - 1 ? mb.toFixed(1) + 'px' : '0px';
          });
        };
        let best = null;
        for (let step = 0; step <= 22; step++) {
          const t = step / 22;
          const pt = 7.55 + t * 1.65;
          const lh = 1.24 + t * 0.12;
          const mb = 3.0 + t * 2.0;
          applySyn(pt, lh, mb);
          const fTop = synFtr.getBoundingClientRect().top;
          const lastPBottom = synPs[synPs.length - 1].getBoundingClientRect().bottom;
          if (
            synCard.scrollHeight <= synCard.clientHeight &&
            synBody.scrollHeight <= synBody.clientHeight &&
            fTop - lastPBottom >= 10
          ) {
            best = { pt, lh, mb };
          }
        }
        if (best) {
          applySyn(best.pt, best.lh, best.mb);
        } else {
          applySyn(7.55, 1.20, 2.5);
        }
      }
    }

    function autoFitSpinePage() {
      const spinePage = document.querySelector('.spine-page');
      if (!spinePage) return;
      const list = spinePage.querySelector('.spine-list');
      const footer = spinePage.querySelector('.page-footer');
      const items = Array.from(spinePage.querySelectorAll('.milestone-item'));
      const titles = Array.from(spinePage.querySelectorAll('.milestone-title'));
      const descs = Array.from(spinePage.querySelectorAll('.milestone-desc'));
      const badges = Array.from(spinePage.querySelectorAll('.milestone-date-badge'));
      const contents = Array.from(spinePage.querySelectorAll('.milestone-content'));
      if (!list || !footer || !items.length) return;

      let best = null;
      for (let step = 0; step <= 30; step++) {
        const t = step / 30;
        const tFs = +(8.2 + t * 1.8).toFixed(2);
        const dFs = +(7.4 + t * 1.8).toFixed(2);
        const dLh = +(1.26 + t * 0.14).toFixed(2);
        const bFs = +(7.4 + t * 1.4).toFixed(2);
        const padV = +(3.5 + t * 4.0).toFixed(1);
        const gap = +(5.0 + t * 6.0).toFixed(1);

        list.style.gap = gap + 'px';
        titles.forEach(el => { el.style.fontSize = tFs + 'pt'; });
        descs.forEach(el => { el.style.fontSize = dFs + 'pt'; el.style.lineHeight = dLh; });
        badges.forEach(el => { el.style.fontSize = bFs + 'pt'; });
        contents.forEach(el => { el.style.padding = padV + 'px 9px'; });

        const fTop = footer.getBoundingClientRect().top;
        const lastBottom = items[items.length - 1].getBoundingClientRect().bottom;
        const clr = fTop - lastBottom;
        if (spinePage.scrollHeight <= spinePage.clientHeight + 1 && clr >= 10) {
          best = { tFs, dFs, dLh, bFs, padV, gap };
        }
      }
      if (best) {
        list.style.gap = best.gap + 'px';
        titles.forEach(el => { el.style.fontSize = best.tFs + 'pt'; });
        descs.forEach(el => { el.style.fontSize = best.dFs + 'pt'; el.style.lineHeight = best.dLh; });
        badges.forEach(el => { el.style.fontSize = best.bFs + 'pt'; });
        contents.forEach(el => { el.style.padding = best.padV + 'px 9px'; });
      }
    }

    function autoFitAtlasPage() {
      const atlasPage = document.querySelector('.atlas-page');
      if (!atlasPage) return;
      const main = atlasPage.querySelector('.atlas-main');
      const footer = atlasPage.querySelector('.page-footer');
      const frames = Array.from(atlasPage.querySelectorAll('.atlas-img-frame'));
      const caps = Array.from(atlasPage.querySelectorAll('.atlas-caption'));
      const fpGrid = atlasPage.querySelector('.flashpoints-grid');
      const fpCards = Array.from(atlasPage.querySelectorAll('.fp-card'));
      const fpTitles = Array.from(atlasPage.querySelectorAll('.fp-title'));
      const fpBodies = Array.from(atlasPage.querySelectorAll('.fp-body'));
      if (!main || !footer || !frames.length || !fpCards.length) return;

      let best = null;
      for (let step = 0; step <= 40; step++) {
        const t = step / 40;
        const imgMm = +(66 + t * 42).toFixed(1);
        const capFs = +(7.4 + t * 1.4).toFixed(2);
        const fpT = +(8.6 + t * 2.4).toFixed(2);
        const fpB = +(8.2 + t * 2.4).toFixed(2);
        const fpLh = +(1.36 + t * 0.18).toFixed(2);
        const padV = +(7 + t * 9).toFixed(1);
        const gap = +(8 + t * 10).toFixed(1);

        main.style.gap = gap + 'px';
        if (fpGrid) fpGrid.style.gap = gap + 'px';
        frames.forEach(f => { f.style.height = imgMm + 'mm'; });
        caps.forEach(c => { c.style.fontSize = capFs + 'pt'; });
        fpCards.forEach(c => { c.style.padding = padV + 'px 12px'; });
        fpTitles.forEach(el => { el.style.fontSize = fpT + 'pt'; });
        fpBodies.forEach(el => { el.style.fontSize = fpB + 'pt'; el.style.lineHeight = fpLh; });

        const fTop = footer.getBoundingClientRect().top;
        const lastCard = fpCards[fpCards.length - 1];
        const clr = fTop - lastCard.getBoundingClientRect().bottom;
        if (atlasPage.scrollHeight <= atlasPage.clientHeight + 1 && clr >= 12) {
          best = { imgMm, capFs, fpT, fpB, fpLh, padV, gap };
        }
      }
      if (best) {
        main.style.gap = best.gap + 'px';
        if (fpGrid) fpGrid.style.gap = best.gap + 'px';
        frames.forEach(f => { f.style.height = best.imgMm + 'mm'; });
        caps.forEach(c => { c.style.fontSize = best.capFs + 'pt'; });
        fpCards.forEach(c => { c.style.padding = best.padV + 'px 12px'; });
        fpTitles.forEach(el => { el.style.fontSize = best.fpT + 'pt'; });
        fpBodies.forEach(el => { el.style.fontSize = best.fpB + 'pt'; el.style.lineHeight = best.fpLh; });
      }
    }

    function autoFitSpreadTypography() {
      document.querySelectorAll('.spread-page').forEach(page => {
        const body = page.querySelector('.spread-body');
        const cols = page.querySelector('.prose-columns');
        const footer = page.querySelector('.page-footer');
        const bridge = page.querySelector('.verso-bridge');
        if (!body || !cols || !footer) return;

        const paras = Array.from(body.querySelectorAll('.prose-p'));
        const blocks = Array.from(body.querySelectorAll('.block-section'));
        const headers = Array.from(body.querySelectorAll('.block-header'));
        const qBoxes = Array.from(body.querySelectorAll('.block-workbook-question'));
        const qTexts = Array.from(body.querySelectorAll('.block-workbook-question .bwq-text'));
        if (!paras.length) return;

        const isRecto = page.classList.contains('recto-page');

        const getClearance = () => {
          const boundTop = bridge ? bridge.getBoundingClientRect().top : footer.getBoundingClientRect().top;
          let maxBottom = cols.getBoundingClientRect().bottom;
          const allElements = body.querySelectorAll('.prose-p, .block-header, .block-section, .block-workbook-question');
          allElements.forEach(el => {
            const rects = el.getClientRects();
            for (let i = 0; i < rects.length; i++) {
              if (rects[i].bottom > maxBottom) maxBottom = rects[i].bottom;
            }
          });
          return boundTop - maxBottom;
        };

        const applyParams = (pt, lh, pMb, sMb, hFs, qFs) => {
          paras.forEach(p => {
            p.style.fontSize = pt.toFixed(2) + 'pt';
            p.style.lineHeight = lh.toFixed(2);
            const nextIsQ = p.nextElementSibling && p.nextElementSibling.classList.contains('block-workbook-question');
            p.style.marginBottom = nextIsQ
              ? Math.max(4.5, pMb * 0.72).toFixed(1) + 'px'
              : p.nextElementSibling
                ? pMb.toFixed(1) + 'px'
                : '0px';
          });
          blocks.forEach((b, idx) => {
            b.style.marginBottom = idx < blocks.length - 1 ? sMb.toFixed(1) + 'px' : '0px';
          });
          headers.forEach(h => {
            h.style.fontSize = hFs.toFixed(2) + 'pt';
          });
          qTexts.forEach(qt => {
            qt.style.fontSize = qFs.toFixed(2) + 'pt';
          });
          qBoxes.forEach(q => {
            q.style.padding = isRecto ? '3.5px 7px' : '4.5px 8px';
            q.style.margin = '0';
          });
        };

        const minPt = isRecto ? 10.5 : 11.2;
        const maxPt = isRecto ? 13.4 : 13.2;
        let best = null;

        for (let pt = minPt; pt <= maxPt + 0.001; pt += 0.05) {
          const t = (pt - minPt) / Math.max(0.5, maxPt - minPt);
          const lh = isRecto ? 1.46 + t * 0.28 : 1.54 + t * 0.28;
          const pMb = isRecto ? 5.0 + t * 8.0 : 6.0 + t * 9.0;
          const sMb = isRecto ? 8.0 + t * 12.0 : 10.0 + t * 14.0;
          const hFs = isRecto ? 9.0 + t * 1.6 : 9.4 + t * 1.6;
          const qFs = isRecto ? 8.2 + t * 1.2 : 8.4 + t * 1.2;
          applyParams(pt, lh, pMb, sMb, hFs, qFs);

          const clr = getClearance();
          const pageOver = page.scrollHeight > page.clientHeight + 1;
          const colOver = cols.scrollWidth > cols.clientWidth + 2;
          if (!pageOver && !colOver && clr >= 10) {
            best = { pt, lh, pMb, sMb, hFs, qFs, clr };
          }
        }

        if (best) {
          // Micro-tune line-height and block spacing if 1-line wrap cliff left > 23px gap
          let cur = { ...best };
          for (let step = 0; step < 16 && cur.clr > 23; step++) {
            const next = {
              ...cur,
              lh: Math.min(1.88, cur.lh + 0.015),
              pMb: Math.min(18, cur.pMb + 0.8),
              sMb: Math.min(30, cur.sMb + 2.0),
            };
            applyParams(next.pt, next.lh, next.pMb, next.sMb, next.hFs, next.qFs);
            const clr = getClearance();
            const pageOver = page.scrollHeight > page.clientHeight + 1;
            const colOver = cols.scrollWidth > cols.clientWidth + 2;
            if (!pageOver && !colOver && clr >= 10) {
              cur = { ...next, clr };
            } else {
              break;
            }
          }
          applyParams(cur.pt, cur.lh, cur.pMb, cur.sMb, cur.hFs, cur.qFs);
        } else {
          // Emergency downward fallback only if even minPt overflows
          for (let pt = minPt - 0.1; pt >= 9.4; pt -= 0.1) {
            applyParams(pt, 1.38, 3.5, 5.5, 8.6, 7.8);
            const clr = getClearance();
            if (page.scrollHeight <= page.clientHeight + 1 && cols.scrollWidth <= cols.clientWidth + 2 && clr >= 12) {
              break;
            }
          }
        }
      });
    }

    function autoFitQuizPage() {
      const quizPage = document.querySelector('.quiz-page');
      if (!quizPage) return;
      const footer = quizPage.querySelector('.page-footer');
      const grid = quizPage.querySelector('.quiz-grid');
      const lists = Array.from(quizPage.querySelectorAll('.quiz-card-list'));
      const items = Array.from(quizPage.querySelectorAll('.quiz-card-list li'));
      const cards = Array.from(quizPage.querySelectorAll('.quiz-card'));
      const topics = Array.from(quizPage.querySelectorAll('.quiz-card-topic'));
      const locs = Array.from(quizPage.querySelectorAll('.quiz-card-loc'));
      if (!footer || !grid || !cards.length || !items.length) return;

      const applyQuizParams = (p) => {
        grid.style.gap = p.gridGap.toFixed(1) + 'px';
        lists.forEach(ul => { ul.style.gap = p.liGap.toFixed(1) + 'px'; });
        items.forEach(li => {
          li.style.fontSize = p.fs.toFixed(2) + 'pt';
          li.style.lineHeight = p.lh.toFixed(2);
        });
        cards.forEach(c => { c.style.padding = p.padV.toFixed(1) + 'px 8px'; });
        topics.forEach(el => { el.style.fontSize = p.topicFs.toFixed(2) + 'pt'; });
        locs.forEach(el => { el.style.fontSize = p.locFs.toFixed(2) + 'pt'; });
      };

      grid.style.flex = '0 0 auto';
      let best = null;
      for (let fs = 7.55; fs <= 10.4; fs += 0.05) {
        const t = (fs - 7.55) / (10.4 - 7.55);
        const params = {
          fs,
          lh: 1.20 + t * 0.22,
          liGap: 1.8 + t * 4.2,
          padV: 4.0 + t * 5.0,
          gridGap: 5.0 + t * 4.0,
          topicFs: 7.6 + t * 1.6,
          locFs: 6.4 + t * 1.1,
        };
        applyQuizParams(params);

        const fTop = footer.getBoundingClientRect().top;
        const maxCardBottom = Math.max(...cards.map(c => c.getBoundingClientRect().bottom));
        const anyCardClipped = cards.some(c => c.scrollHeight > c.clientHeight + 1);
        if (quizPage.scrollHeight <= quizPage.clientHeight + 1 && !anyCardClipped && fTop - maxCardBottom >= 6) {
          best = params;
        }
      }

      if (best) {
        applyQuizParams(best);
      } else {
        applyQuizParams({ fs: 7.55, lh: 1.18, liGap: 1.5, padV: 3.5, gridGap: 4.5, topicFs: 7.5, locFs: 6.2 });
      }
      grid.style.flex = '1';
    }

    window.addEventListener('load', () => {
      autoFitCoverPage();
      autoFitSpinePage();
      autoFitAtlasPage();
      autoFitSpreadTypography();
      autoFitQuizPage();
    });
  </script>
</body>
</html>`;
}

// Compile a single era textbook
async function renderEra(eraKey, unitData, browser) {
  const eraMeta = MEDICINE_ERAS[eraKey];
  console.log(`\n================================================================================`);
  console.log(`🏛️ RENDERING ERA: ${eraMeta.title.toUpperCase()} (${eraKey})`);
  console.log(`================================================================================`);

  const html = generateEraHtml(eraKey, unitData);

  // Write HTML outputs
  const pubHtmlPath = path.join(
    ROOT_DIR,
    'public',
    'units',
    'edexcel_medicine',
    `textbook_${eraKey}_PUBLISHER.html`,
  );
  const pubAltHtmlPath = path.join(
    ROOT_DIR,
    'public',
    'units',
    'edexcel_medicine',
    `textbook_${eraKey}.html`,
  );
  const rootHtmlPath = path.join(ROOT_DIR, 'units', 'edexcel_medicine', `textbook_${eraKey}.html`);

  fs.writeFileSync(pubHtmlPath, html, 'utf8');
  fs.writeFileSync(pubAltHtmlPath, html, 'utf8');
  fs.writeFileSync(rootHtmlPath, html, 'utf8');
  console.log(`[HTML] Written to:\n  - ${pubHtmlPath}\n  - ${pubAltHtmlPath}\n  - ${rootHtmlPath}`);

  // Launch page in browser
  const page = await browser.newPage();
  await page.setViewport({ width: 794, height: 1123, deviceScaleFactor: 2 });
  await page.emulateMediaType('print');
  await page.setContent(html, { waitUntil: 'domcontentloaded', timeout: 60000 });

  // Inject self-hosted fonts via local file:// URLs for Puppeteer rendering only
  const fontsCssPath = path.join(ROOT_DIR, 'public', 'fonts', 'editorial-fonts.css');
  if (fs.existsSync(fontsCssPath)) {
    const fontsDirUrl = 'file:///' + path.join(ROOT_DIR, 'public', 'fonts').replace(/\\/g, '/') + '/';
    const localFontsCss = fs.readFileSync(fontsCssPath, 'utf8').replace(/url\(\/fonts\//g, `url(${fontsDirUrl}`);
    await page.evaluate((cssText) => {
      const st = document.createElement('style');
      st.id = 'puppeteer-local-fonts-temp';
      st.textContent = cssText;
      document.head.appendChild(st);
    }, localFontsCss);
  }

  try {
    await Promise.race([
      page.evaluateHandle('document.fonts.ready'),
      new Promise((r) => setTimeout(r, 3000)),
    ]);
  } catch (e) {}

  // Evaluate auto-fit engines
  await page.evaluate(() => {
    if (typeof autoFitCoverPage === 'function') autoFitCoverPage();
    if (typeof autoFitSpinePage === 'function') autoFitSpinePage();
    if (typeof autoFitAtlasPage === 'function') autoFitAtlasPage();
    if (typeof autoFitSpreadTypography === 'function') autoFitSpreadTypography();
    if (typeof autoFitQuizPage === 'function') autoFitQuizPage();
  });
  await new Promise((r) => setTimeout(r, 600));

  // Run reprographic space audit
  const auditReport = await auditPageBudget(page);
  printSpaceAuditReport(auditReport);
  if (auditReport.hasErrors) {
    throw new Error(`Page budget audit failed with errors for ${eraKey}`);
  }

  // Bake Puppeteer-calibrated inline typography directly into the published HTML files
  // so the Digital Flipbook Reader renders 1:1 with the printed PDF (zero bottom voids)
  const calibratedHtml = await page.evaluate(() => {
    const tmp = document.getElementById('puppeteer-local-fonts-temp');
    const saved = tmp ? tmp.textContent : null;
    if (tmp) tmp.remove();
    const out = '<!DOCTYPE html>\n' + document.documentElement.outerHTML;
    if (saved !== null) {
      const re = document.createElement('style');
      re.id = 'puppeteer-local-fonts-temp';
      re.textContent = saved;
      document.head.appendChild(re);
    }
    return out;
  });
  if (!calibratedHtml.includes('file:///')) {
    fs.writeFileSync(pubHtmlPath, calibratedHtml, 'utf8');
    fs.writeFileSync(pubAltHtmlPath, calibratedHtml, 'utf8');
    fs.writeFileSync(rootHtmlPath, calibratedHtml, 'utf8');
    console.log(`[HTML] Baked calibrated spread typography into 3 HTML targets (0 file:/// leaks).`);
  }

  // Compile PDF (Canonical single-PDF standard)
  const canonicalPdfPath = path.join(
    ROOT_DIR,
    'public',
    'pdfs',
    `edexcel_medicine_textbook_${eraKey}.pdf`,
  );
  await page.pdf({
    path: canonicalPdfPath,
    format: 'A4',
    printBackground: true,
    preferCSSPageSize: true,
    margin: {
      top: '0mm',
      bottom: '0mm',
      left: '0mm',
      right: '0mm',
    },
  });

  // Sync *_PUBLISHER.pdf mirror if present
  const publisherPdfPath = canonicalPdfPath.replace(/\.pdf$/, '_PUBLISHER.pdf');
  if (fs.existsSync(publisherPdfPath)) {
    fs.copyFileSync(canonicalPdfPath, publisherPdfPath);
  }

  // Verify exact physical page count & 100% verbatim block sync via pdf-parse
  const expectedPages = eraKey === 'western_front' ? 16 : 12;
  const pdfBuf = fs.readFileSync(canonicalPdfPath);
  const parsedPdf = await pdfParse(pdfBuf);
  if (parsedPdf.numpages !== expectedPages) {
    throw new Error(
      `PDF page count mismatch for ${eraKey}: expected ${expectedPages}, got ${parsedPdf.numpages}`,
    );
  }

  const normStr = (s) =>
    String(s || '')
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/æ/gi, 'ae')
      .replace(/œ/gi, 'oe')
      .replace(/ø/gi, 'o')
      .replace(/ß/g, 'ss')
      .replace(/[^a-zA-Z0-9]/g, '')
      .toLowerCase();

  const normPdf = normStr(parsedPdf.text);
  const eraLessons = unitData.lessons.slice(eraMeta.lessonStart, eraMeta.lessonStart + eraMeta.lessonCount);
  let matchedBlocks = 0;
  let totalBlocks = 0;
  eraLessons.forEach((l) => {
    (l.narrative_blocks || []).forEach((b) => {
      totalBlocks++;
      const cleanTxt = normStr(
        cleanProse(b.text || b.content || '')
          .replace(/<[^>]+>/g, ' ')
          .replace(/\*\*|\*/g, ''),
      );
      const headProbe = cleanTxt.slice(0, 40);
      const tailProbe = cleanTxt.slice(-40);
      if (headProbe && tailProbe && normPdf.includes(headProbe) && normPdf.includes(tailProbe)) {
        matchedBlocks++;
      }
    });
  });

  const pdfStats = fs.statSync(canonicalPdfPath);
  console.log(
    `[PDF] Generated: ${canonicalPdfPath} (${(pdfStats.size / 1024).toFixed(1)} KB) | Pages: ${parsedPdf.numpages}/${expectedPages} | Verbatim Blocks: ${matchedBlocks}/${totalBlocks}`,
  );
  if (matchedBlocks !== totalBlocks) {
    throw new Error(`Verbatim block mismatch for ${eraKey}: ${matchedBlocks}/${totalBlocks}`);
  }

  await page.close();
  return { eraKey, pdfPath: canonicalPdfPath, auditReport };
}

async function main() {
  const targetEra = process.argv[2] || 'medieval';
  const unitData = await loadMedicineData();

  const chromePath =
    process.env.PUPPETEER_EXECUTABLE_PATH ||
    (fs.existsSync('C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe')
      ? 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe'
      : undefined);

  const browser = await puppeteer.launch({
    headless: 'new',
    executablePath: chromePath,
    args: ['--allow-file-access-from-files', '--disable-web-security', '--no-sandbox', '--disable-setuid-sandbox'],
  });

  try {
    if (targetEra === 'all') {
      const eras = ['medieval', 'renaissance', '18th_19th', 'modern', 'western_front'];
      for (const e of eras) {
        await renderEra(e, unitData, browser);
      }
    } else {
      await renderEra(targetEra, unitData, browser);
    }
    console.log(`\n🎉 All requested Medicine textbooks rendered successfully!`);
  } catch (err) {
    console.error('Rendering error:', err);
    process.exit(1);
  } finally {
    await browser.close();
  }
}

main();
