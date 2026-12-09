// ── Gen-2 guard ─────────────────────────────────────────────────────────────
// Retired: every Master Knowledge Retrieval Companion is now built by the unified
// Gen-2 engine (scripts/lib/retrieval_companion_engine.cjs). Running this legacy
// builder would overwrite the Gen-2 PDF with an outdated edition.
if (require.main === module && !process.env.ALLOW_LEGACY_COMPANION) {
  console.error('⛔ Retired legacy companion builder. Run: node scripts/generate_retrieval_companion.cjs <unit> (or --all)');
  process.exit(1);
}

/**
 * scripts/generate_aqa_power_people_retrieval_companion.cjs
 *
 * Zero-Spillover 24-Page A5 Master Knowledge Retrieval Companion ("Quiz Pack")
 * for AQA GCSE (9–1) History 8145/2A/B: Britain: Power and the people, c1170–Present.
 *
 * Exact 24-Page Architecture:
 *   - Page 1: Master Retrieval Front Cover (Parts 1–4 Directory + 3-Tier Difficulty Key)
 *   - Pages 2–17: 16 Lesson Quiz Sheets (10 tiered recall Qs per lesson = 160 Qs!)
 *   - Pages 18–21: Self-Marking Answer Key Bank (Parts 1–4, 40 answers per page)
 *   - Pages 22–23: Cross-Era 7-Factor Rapid Comparison & Pupil Score Log
 *   - Page 24: Editorial Back Cover (Six Milestones Cold Test + Hub QR)
 */

const fs = require('fs');
const path = require('path');
const { pathToFileURL } = require('url');
const puppeteer = require('puppeteer');
const pdfParse = require('pdf-parse');
const QRCode = require('qrcode');

const ROOT = path.resolve(__dirname, '..');
const UNIT_ID = 'aqa_power_people';
const HUB_BASE = 'https://historyrevisionhub.co.uk';
const TARGET_PAGES = 24;
const UNIT_DATA = JSON.parse(fs.readFileSync(path.join(ROOT, 'data', `${UNIT_ID}.json`), 'utf8'));
const SCRATCH_PREVIEWS =
  'C:\\Users\\fives\\.gemini\\antigravity\\brain\\36c20233-117b-4fb5-9529-edc74c43b6e0\\scratch\\app_previews';

function esc(s) {
  return String(s ?? '')
    .replace(/&(?!(?:amp|lt|gt|quot|rsquo|ldquo|rdquo|lsquo|ndash|mdash|bull|#\d+);)/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function makeQrSvg(url) {
  const qr = QRCode.create(url, { margin: 0, errorCorrectionLevel: 'M' });
  const size = qr.modules.size;
  let d = '';
  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      if (qr.modules.data[r * size + c]) d += `M${c},${r}h1v1h-1z `;
    }
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${size} ${size}" shape-rendering="crispEdges" style="width:100%;height:100%;display:block;"><path fill="#fff" d="M0,0h${size}v${size}H0z"/><path fill="#0f284e" d="${d.trim()}"/></svg>`;
}

function pick10Questions(lesson) {
  const qList = lesson.quiz || [];
  const picked = [];
  for (let i = 0; i < qList.length && picked.length < 10; i++) {
    picked.push(qList[i]);
  }
  return picked;
}

const CSS = `
  <style>
    *, *:before, *:after { box-sizing: border-box; }
    @page { size: A5 portrait; margin: 0; }
    body { margin: 0; padding: 0; font-family: 'Inter', sans-serif; color: #0f172a; background: #ffffff; -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }
    .a5-page {
      width: 148mm; height: 210mm; max-height: 210mm;
      overflow: hidden; page-break-after: always; break-after: page;
      padding: 6mm 6.5mm 5.5mm 6.5mm; display: flex; flex-direction: column; justify-content: space-between;
      background: #ffffff;
    }
    .a5-page:last-of-type { page-break-after: avoid !important; break-after: avoid !important; }
    .rc-hdr { border-bottom: 1.8px solid #0f284e; padding-bottom: 3px; margin-bottom: 4px; display: flex; justify-content: space-between; align-items: flex-end; }
    .rc-footer { border-top: 0.7px solid #cbd5e1; padding-top: 2px; display: flex; justify-content: space-between; font-size: 6.4pt; color: #475569; flex-shrink: 0; }
    .q-row { border-bottom: 0.6px dotted #cbd5e1; padding: 2.2px 0; page-break-inside: avoid; break-inside: avoid; }
    .ans-card { border: 1px solid #cbd5e1; border-radius: 3px; padding: 2.8px 5px; margin-bottom: 3px; page-break-inside: avoid; break-inside: avoid; }
  </style>
`;

function rcFooter(pNum, rightTxt) {
  return `<div class="rc-footer"><span>The History Revision Hub &bull; AQA 8145/2A/B &bull; Not endorsed by AQA</span><span style="font-weight:900;color:#0f172a;">${esc(rightTxt)} &bull; p.${pNum}/${TARGET_PAGES}</span></div>`;
}

function renderCoverPage() {
  const qr = makeQrSvg(`${HUB_BASE}/?view=quiz&unit=${UNIT_ID}`);
  const parts = [
    ['Part 1 (c1170–1381)', 'Challenging Authority & Feudalism', 'pp. 2–5', 'Becket, King John, Magna Carta, Montfort & 1381'],
    ['Part 2 (c1500–c1800)', 'Challenging Royal Authority', 'pp. 6–9', 'Pilgrimage of Grace, Civil War, Putney & 1776'],
    ['Part 3 (1789–1900)', 'Reform and Reformers', 'pp. 10–13', 'Peterloo, 1832, Chartism, Abolition & New Unionism'],
    ['Part 4 (c1900–Present)', 'Equality and Rights', 'pp. 14–17', 'Suffrage, Equal Pay, General Strike & Scarman'],
  ];

  return `
  <div class="a5-page" id="rc-p1" data-department-name="The History Department">
    <div style="flex:1;display:flex;flex-direction:column;justify-content:space-between;">
      <div style="border-bottom:2px solid #0f284e;padding-bottom:3px;display:flex;justify-content:space-between;align-items:center;">
        <span style="font-size:7.6pt;font-weight:900;color:#0f284e;text-transform:uppercase;"><span class="school-brand-target">The History Department</span> &bull; Hub</span>
        <span style="background:#b91c1c;color:#fff;font-size:7.5pt;font-weight:900;padding:1.5px 6px;border-radius:2px;">160 Questions &bull; A5 Pocket Pack</span>
      </div>

      <div style="text-align:center;margin:4px 0;">
        <div style="font-size:7.6pt;font-weight:900;text-transform:uppercase;letter-spacing:0.8px;color:#b91c1c;">Master Knowledge Retrieval Companion</div>
        <h1 style="font-family:'Playfair Display',Georgia,serif;font-size:17.5pt;font-weight:900;color:#0f284e;margin:2px 0;">Britain: Power and the People</h1>
        <div style="font-size:8.6pt;font-style:italic;color:#334155;">c1170 to the Present Day &bull; AQA GCSE (8145/2A/B)</div>
      </div>

      <div style="border:1.3px solid #0f284e;border-radius:4px;padding:6px 8px;background:#f8fafc;">
        <div style="font-size:7.6pt;font-weight:900;text-transform:uppercase;color:#0f284e;margin-bottom:3px;">Three-Tier Retrieval Difficulty Pips</div>
        <div style="font-size:7.6pt;line-height:1.32;">
          <div><strong>&#9656; Core Fact (Q1–Q3):</strong> Essential dates, named leaders &amp; basic statutory definitions.</div>
          <div><strong>&#9656;&#9656; Cause &amp; Mechanism (Q4–Q7):</strong> Why events erupted, methods used &amp; state reaction.</div>
          <div><strong>&#9656;&#9656;&#9656; Impact &amp; Factor Link (Q8–Q10):</strong> Short- vs long-term significance &amp; comparisons.</div>
        </div>
      </div>

      <div>
        <div style="font-size:7.6pt;font-weight:900;text-transform:uppercase;color:#b91c1c;margin-bottom:3px;">16 Enquiry Sheets + Self-Marking Bank</div>
        ${parts
          .map(
            ([p, t, pg, sub]) => `
            <div style="border:1px solid #cbd5e1;border-left:3px solid #0f284e;border-radius:3px;padding:4px 7px;margin-bottom:4px;">
              <div style="display:flex;justify-content:space-between;font-size:7.7pt;font-weight:900;color:#0f284e;"><span>${p}: ${t}</span><span style="color:#b91c1c;">${pg}</span></div>
              <div style="font-size:7.5pt;color:#475569;">${sub}</div>
            </div>`,
          )
          .join('')}
      </div>

      <div style="border:1.2px solid #cbd5e1;border-radius:4px;padding:5px 8px;display:flex;align-items:center;gap:8px;">
        <div style="width:14mm;height:14mm;flex-shrink:0;">${qr}</div>
        <div style="font-size:7.5pt;line-height:1.26;">
          <strong>Look-Cover-Write-Check:</strong> Test all 10 questions on a clean sheet, then flip to the Self-Marking Answer Bank (pp. 18–21) or scan the QR code for interactive online spaced practice.
        </div>
      </div>
    </div>
    ${rcFooter(1, 'Retrieval Cover')}
  </div>`;
}

function renderLessonPage(lesson, idx) {
  const pageNum = idx + 2;
  const qs = pick10Questions(lesson);
  const ansPage = 18 + Math.floor(idx / 4);
  const cleanTitle = lesson.title.replace(/^KT\s*\d+\.\d+:\s*/i, '');

  const rows = qs
    .map((q, qi) => {
      const tier = qi < 3 ? '&#9656;' : qi < 7 ? '&#9656;&#9656;' : '&#9656;&#9656;&#9656;';
      return `
      <div class="q-row">
        <div style="font-size:7.2pt;line-height:1.24;font-weight:700;color:#0f172a;">
          <span style="color:#b91c1c;font-weight:900;">${qi + 1}. ${tier}</span> ${esc(q.question)}
        </div>
        <div style="border-bottom:0.8px solid #94a3b8;height:4.4mm;"></div>
      </div>`;
    })
    .join('\n');

  return `
  <div class="a5-page" id="rc-p${pageNum}">
    <div style="flex:1;min-height:0;display:flex;flex-direction:column;">
      <div class="rc-hdr">
        <div>
          <div style="font-size:6.8pt;font-weight:900;color:#b91c1c;text-transform:uppercase;">${esc(lesson.prefix)} &bull; 10-Question Recall Drill</div>
          <h2 style="font-family:'Playfair Display',Georgia,serif;font-size:11pt;font-weight:900;color:#0f284e;margin:1px 0 0 0;line-height:1.12;">${esc(cleanTitle)}</h2>
        </div>
        <span style="font-size:6.5pt;font-weight:800;color:#0f284e;white-space:nowrap;">Answers: p.${ansPage}</span>
      </div>
      <div style="flex:1;display:flex;flex-direction:column;justify-content:space-between;">
        ${rows}
      </div>
    </div>
    ${rcFooter(pageNum, `Lesson ${idx + 1}/16 Quiz`)}
  </div>`;
}

function renderAnswerBankPages() {
  return [0, 1, 2, 3]
    .map((partIdx) => {
      const pageNum = 18 + partIdx;
      const slice = UNIT_DATA.lessons.slice(partIdx * 4, partIdx * 4 + 4);
      return `
      <div class="a5-page" id="rc-p${pageNum}">
        <div style="flex:1;min-height:0;display:flex;flex-direction:column;">
          <div class="rc-hdr">
            <div>
              <div style="font-size:6.6pt;font-weight:900;color:#b91c1c;text-transform:uppercase;">Self-Marking Answer Bank &bull; Part ${partIdx + 1}</div>
              <h2 style="font-family:'Playfair Display',Georgia,serif;font-size:11.5pt;font-weight:900;color:#0f284e;margin:1px 0 0 0;">Lessons ${partIdx * 4 + 1}–${partIdx * 4 + 4} Marking Key (40 Qs)</h2>
            </div>
            <span style="font-size:6.5pt;font-weight:800;">Mark Out of 10</span>
          </div>
          <div style="display:flex;flex-direction:column;gap:2.5px;flex:1;min-height:0;">
            ${slice
              .map((l) => {
                const qs = pick10Questions(l);
                return `
                <div class="ans-card">
                  <div style="font-size:6.8pt;font-weight:900;color:#0f284e;border-bottom:0.7px solid #cbd5e1;padding-bottom:1px;margin-bottom:2px;">${esc(l.prefix)}: ${esc(l.title.replace(/^KT\s*\d+\.\d+:\s*/i, ''))}</div>
                  <div style="font-size:6.1pt;line-height:1.18;color:#1e293b;">
                    ${qs.map((q, qi) => `<strong>${qi + 1}.</strong> ${esc(q.answer)}`).join(' &bull; ')}
                  </div>
                </div>`;
              })
              .join('')}
          </div>
        </div>
        ${rcFooter(pageNum, `Part ${partIdx + 1} Answers`)}
      </div>`;
    })
    .join('\n');
}

function renderPages22To23FactorDrills() {
  const drills = [
    ['War & Defeat', '1204/1214 Bouvines -> Magna Carta; 1640–45 Civil War; 1776 US War -> reform call; WWI -> 1918 suffrage; WWII -> Windrush.'],
    ['Religion & Faith', '1170 Becket & Langton; 1381 John Ball; 1536 Pilgrimage of Grace; 1637 Laud & 1649 Puritans; Quakers & 1787 Abolition ethics.'],
    ['Government & Law', 'John’s scutages; Montfort’s 1265 House of Commons; 1537 216 hangings; Six Acts 1819; 1832–1928 Acts; 1927/1980s union laws; 1970/2010 Acts.'],
    ['The Economy', '11 royal scutages; 1381 Poll Tax; Ship Money (1637); Stamp/Tea taxes; 1815 Corn Laws; Tolpuddle 7s; 1888/89 strikes; 1926/1968/1984 strikes.'],
    ['Ideas', 'Lawful judgement (Clause 39); no tax without consent; Putney manhood suffrage; Paine’s Common Sense; People’s Charter; feminism; anti-racist civil rights.'],
    ['Communication', 'County Magna Carta readings; 1640s pamphlets; 1776 Common Sense; Equiano/Prince narratives; Northern Star; Penny Post; Besant’s exposé; 1968 TV news.'],
    ['Role of Individual', 'Langton, Montfort, Wat Tyler, Aske, Cromwell, Rainborough, Paine, Equiano, Mary Prince, Fawcett, Pankhursts, Rose Boland, Paul Stephenson, Desai.'],
  ];

  const p22 = `
  <div class="a5-page" id="rc-p22">
    <div style="flex:1;min-height:0;display:flex;flex-direction:column;">
      <div class="rc-hdr">
        <div>
          <div style="font-size:6.8pt;font-weight:900;color:#b91c1c;text-transform:uppercase;">Cross-Era Synoptic Bridge &bull; Question 4 Prep</div>
          <h2 style="font-family:'Playfair Display',Georgia,serif;font-size:11.5pt;font-weight:900;color:#0f284e;margin:1px 0 0 0;">Seven Factors Across 850 Years (c1170–Present)</h2>
        </div>
      </div>
      <div style="display:flex;flex-direction:column;gap:4px;flex:1;">
        ${drills
          .map(
            ([f, s]) => `
            <div style="border:1px solid #cbd5e1;border-left:3px solid #0f284e;border-radius:3px;padding:4px 6px;">
              <div style="font-size:7.3pt;font-weight:900;color:#0f284e;">${esc(f)}</div>
              <div style="font-size:6.8pt;line-height:1.25;color:#1e293b;">${esc(s)}</div>
            </div>`,
          )
          .join('')}
      </div>
    </div>
    ${rcFooter(22, '7-Factor Spine')}
  </div>`;

  const p23 = `
  <div class="a5-page" id="rc-p23">
    <div style="flex:1;min-height:0;display:flex;flex-direction:column;">
      <div class="rc-hdr">
        <div>
          <div style="font-size:6.8pt;font-weight:900;color:#b91c1c;text-transform:uppercase;">Personal Spaced-Retrieval Log</div>
          <h2 style="font-family:'Playfair Display',Georgia,serif;font-size:11.5pt;font-weight:900;color:#0f284e;margin:1px 0 0 0;">16-Lesson Score Tracker (/160 Total)</h2>
        </div>
      </div>
      <table style="width:100%;border-collapse:collapse;font-size:6.7pt;flex:1;">
        <thead>
          <tr style="background:#0f284e;color:#fff;">
            <th style="text-align:left;padding:2.5px 5px;border:1px solid #cbd5e1;">Lesson</th>
            <th style="padding:2.5px;border:1px solid #cbd5e1;width:16mm;">Try 1</th>
            <th style="padding:2.5px;border:1px solid #cbd5e1;width:16mm;">Try 2</th>
            <th style="text-align:left;padding:2.5px 5px;border:1px solid #cbd5e1;">Target Fact to Re-Test</th>
          </tr>
        </thead>
        <tbody>
          ${UNIT_DATA.lessons
            .map(
              (l) => `
              <tr>
                <td style="padding:2.2px 5px;border:1px solid #cbd5e1;font-weight:800;color:#0f284e;">${esc(l.prefix)}</td>
                <td style="text-align:center;border:1px solid #cbd5e1;">___ / 10</td>
                <td style="text-align:center;border:1px solid #cbd5e1;">___ / 10</td>
                <td style="border:1px solid #cbd5e1;"></td>
              </tr>`,
            )
            .join('')}
        </tbody>
      </table>
    </div>
    ${rcFooter(23, 'Score Log')}
  </div>`;

  return p22 + p23;
}

function renderBackCoverPage() {
  const milestones = [
    ['1215 / 1225', 'Magna Carta Clauses 39 & 40'],
    ['1265', 'Montfort calls knights & burgesses'],
    ['1381', 'Peasants’ Revolt & serfdom decline'],
    ['1536', 'Pilgrimage of Grace'],
    ['1647 / 1649', 'Putney Debates & Charles I trial'],
    ['1776 / 1783', 'US independence & representation'],
    ['1819 / 1832', 'Peterloo & Great Reform Act'],
    ['1838–1848', 'Chartism’s Six Points'],
    ['1833 / 1834', 'Abolition Act & Tolpuddle Martyrs'],
    ['1888 / 1889', 'Matchgirls & Dockers’ New Unionism'],
    ['1918 / 1928', 'Equal suffrage & 1926 Strike'],
    ['1963–1981', 'Bristol, Ford Equal Pay & Scarman'],
  ];

  return `
  <div class="a5-page" id="rc-p24" data-backcover-page>
    <div style="flex:1;min-height:0;display:flex;flex-direction:column;justify-content:space-between;">
      <div>
        <div class="rc-hdr">
          <div>
            <div style="font-size:7.6pt;font-weight:900;color:#b91c1c;text-transform:uppercase;">Outside Back Cover &bull; Anchor Timeline Check</div>
            <h2 style="font-family:'Playfair Display',Georgia,serif;font-size:13pt;font-weight:900;color:#0f284e;margin:1px 0 0 0;">Twelve Anchor Dates to Know Cold</h2>
          </div>
        </div>
        <div style="font-size:7.6pt;color:#334155;margin-bottom:5px;">Cover the right column with a ruler and recite the exact cause, event, and lasting impact aloud:</div>
        ${milestones
          .map(
            ([dt, ev]) => `
            <div style="display:flex;gap:8px;align-items:baseline;border-bottom:0.8px dotted #94a3b8;padding:3px 0;font-size:7.8pt;">
              <span style="min-width:22mm;font-weight:900;color:#b91c1c;">${esc(dt)}</span>
              <span style="font-weight:700;color:#0f172a;">${esc(ev)}</span>
            </div>`,
          )
          .join('')}
      </div>

      <div style="border:1.4px solid #0f284e;border-radius:4px;padding:7px 9px;background:#f8fafc;font-size:7.6pt;line-height:1.3;">
        <strong>Paper 2A Rapid Recall Rule:</strong> In Q2 Significance (8m), Q3 Compare (8m), and Q4 Essays (16m+4 SPaG), examiners reward precise dates, named laws/individuals, and multi-era reach above vague general statements.
      </div>
    </div>
    ${rcFooter(24, 'Complete 160 Qs')}
  </div>`;
}

async function main() {
  console.log('======================================================================');
  console.log('⚡ COMPILING 24-PAGE RETRIEVAL COMPANION (160 Qs • ZERO SPILLOVER)');
  console.log('======================================================================\n');

  fs.mkdirSync(SCRATCH_PREVIEWS, { recursive: true });
  const lessonPagesHtml = UNIT_DATA.lessons.map((l, idx) => renderLessonPage(l, idx)).join('\n');
  const html = `<!DOCTYPE html>
<html lang="en-GB">
<head>
  <meta charset="UTF-8">
  <title>Britain: Power and the People — Master Retrieval Companion (160 Qs)</title>
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;600;700;800;900&family=Playfair+Display:wght@700;900&display=swap" rel="stylesheet">
  ${CSS}
</head>
<body>
  ${renderCoverPage()}
  ${lessonPagesHtml}
  ${renderAnswerBankPages()}
  ${renderPages22To23FactorDrills()}
  ${renderBackCoverPage()}
</body>
</html>`;

  const htmlPath = path.join(ROOT, 'public', 'units', UNIT_ID, 'quiz_pack.html');
  const altHtmlPath = path.join(ROOT, 'public', 'units', UNIT_ID, 'retrieval_companion.html');
  const srcHtmlPath = path.join(ROOT, 'units', UNIT_ID, 'quiz_pack.html');
  fs.writeFileSync(htmlPath, html, 'utf8');
  fs.writeFileSync(altHtmlPath, html, 'utf8');
  fs.writeFileSync(srcHtmlPath, html, 'utf8');

  const pdfPath = path.join(ROOT, 'public', 'pdfs', `${UNIT_ID}_retrieval_companion.pdf`);
  const browser = await puppeteer.launch({
    headless: 'new',
    executablePath: 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
    args: ['--no-sandbox', '--disable-setuid-sandbox'],
  });

  try {
    const page = await browser.newPage();
    await page.setViewport({ width: 900, height: 1270, deviceScaleFactor: 2 });
    await page.goto(pathToFileURL(htmlPath).href, { waitUntil: 'networkidle0' });
    await page.evaluateHandle('document.fonts.ready');

    for (const p of [1, 2, 18]) {
      const el = await page.$('#rc-p' + p);
      if (el) {
        await el.screenshot({
          path: path.join(SCRATCH_PREVIEWS, `rc_p${String(p).padStart(2, '0')}.png`),
        });
      }
    }

    await page.pdf({
      path: pdfPath,
      width: '148mm',
      height: '210mm',
      printBackground: true,
      preferCSSPageSize: true,
      margin: { top: 0, right: 0, bottom: 0, left: 0 },
    });
    await page.close();
  } finally {
    await browser.close();
  }

  const parsed = await pdfParse(fs.readFileSync(pdfPath));
  if (parsed.numpages !== TARGET_PAGES) {
    throw new Error(`Skia Retrieval Companion spillover! Expected ${TARGET_PAGES} pages, got ${parsed.numpages}`);
  }
  const mb = (fs.statSync(pdfPath).size / (1024 * 1024)).toFixed(2);
  console.log(`✅ Verified Retrieval Companion: ${parsed.numpages}/${TARGET_PAGES}p (160 Qs, ${mb} MB)`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
