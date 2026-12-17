/**
 * scripts/render_aqa_migration_empires_workbook_markschemes.cjs
 *
 * Compiles 4 x 6-Page Page-Matched Teacher Mark Schemes for AQA GCSE (9–1) History
 * Paper 2 Section A Option AC (8145/2A/C): Britain: Migration, empires and the people: c790 to the present day.
 *
 * Outputs:
 *   - public/units/aqa_migration_empires/pupil_workbook_part1..4_markscheme.html
 *   - public/pdfs/aqa_migration_empires_pupil_workbook_part1..4_markscheme.pdf (6p each)
 */

const fs = require('fs');
const path = require('path');
const { pathToFileURL } = require('url');
const puppeteer = require('puppeteer');
const pdfParse = require('pdf-parse');
const { ERA_WORKBOOKS } = require('./render_aqa_migration_empires_workbooks.cjs');
const {
  cleanEsc,
  cleanStrip,
  highlightScanAnchors,
  getUnitStageAnswers,
  collectLessonTerms,
} = require('./components/gcse_markscheme_nqt_helpers.cjs');

const ROOT = path.resolve(__dirname, '..');
const UNIT_ID = 'aqa_migration_empires';
const TOTAL_PAGES = 6;
const UNIT_DATA = JSON.parse(fs.readFileSync(path.join(ROOT, 'data', `${UNIT_ID}.json`), 'utf8'));
const STAGE_ANSWERS = getUnitStageAnswers(UNIT_ID).lessons || {};

function tierText(t) {
  if (!t) return '';
  return cleanStrip(typeof t === 'string' ? t : t.text || '');
}

const CSS = `
  <style>
    *, *:before, *:after { box-sizing: border-box; }
    @page { size: A4 portrait; margin: 0; }
    body { margin: 0; padding: 0; font-family: 'Inter', sans-serif; color: #0f172a; background: #ffffff; -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }
    .ms-page {
      --s: 1;
      width: 210mm; height: 297mm; max-height: 297mm;
      overflow: hidden; page-break-after: always; break-after: page;
      padding: 8mm 10mm 7mm 10mm; display: flex; flex-direction: column; justify-content: flex-start;
      background: #ffffff;
    }
    .ms-page:last-of-type { page-break-after: avoid !important; break-after: avoid !important; }
    .ms-hdr { border-bottom: 2px solid #0f284e; padding-bottom: 4px; margin-bottom: 5px; display: flex; justify-content: space-between; align-items: baseline; }
    .ms-panel { border: 1.2px solid #cbd5e1; border-radius: 4px; overflow: hidden; margin-bottom: 5px; background: #ffffff; }
    .ms-bar { background: #0f284e; color: #ffffff; padding: calc(2.5px * var(--s)) 8px; font-size: calc(7.2pt * var(--s)); font-weight: 900; text-transform: uppercase; letter-spacing: 0.35px; display: flex; justify-content: space-between; }
    .ms-bar.red { background: #991b1b; }
    .ms-body { padding: calc(5px * var(--s)) 8px; font-size: calc(7.5pt * var(--s)); line-height: 1.3; color: #1e293b; }
    .ms-factor-table { width: 100%; border-collapse: collapse; font-size: calc(7.35pt * var(--s)); line-height: 1.28; }
    .ms-factor-table th, .ms-factor-table td { padding: calc(3.5px * var(--s)) 6px; border: 1px solid #cbd5e1; text-align: left; }
    .ms-stage-body { font-size: calc(7.25pt * var(--s)); line-height: 1.26; }
    .ms-exam-body { display: flex; flex-direction: column; gap: calc(4px * var(--s)); font-size: calc(7.25pt * var(--s)); line-height: 1.27; }
    .ms-p6-essay { font-size: calc(6.95pt * var(--s)); line-height: 1.24; }
    .ms-p6-recall { display: grid; grid-template-columns: 1fr 1fr; gap: calc(3px * var(--s)) 10px; font-size: calc(6.9pt * var(--s)); line-height: 1.22; }
    .ms-footer { margin-top: auto; border-top: 0.8px solid #cbd5e1; padding-top: 3px; display: flex; justify-content: space-between; font-size: 7.3pt; color: #475569; flex-shrink: 0; }
  </style>
`;

function renderFooter(pNum, era) {
  return `<div class="ms-footer"><span>HistoryStep &bull; Teacher Mark Scheme (AQA 8145/2A/C Part ${era.partNum}: ${cleanEsc(era.period)}) &bull; Not endorsed by AQA</span><span style="font-weight:900;color:#0f172a;">Page ${pNum} / ${TOTAL_PAGES}</span></div>`;
}

function renderPage1DiagnosticAndFactors(era) {
  const mapAnswers = [
    ['1. Push & Pull Geography', `Identify migration hubs and imperial chokepoints shown on the p. 3 D3-Geo Atlas across ${era.period} (e.g. sea lanes, river estuaries, ocean ports, and imperial borderlands).`],
    ['2. Cross-Border Contact', 'Credit paired locations noting trade commodities, treaties, coerced migration, or military campaigns linking peoples across Britain and wider empires.'],
    ['3. Early Judgement', 'Credit any justified site supported by concrete long-term demographic, legal, economic, or cultural change in Britain or colonised territories.'],
  ];

  const factorSecondExamples = {
    1: ['793 Lindisfarne & 878 Edington', 'Guthrum’s baptism & Church tax', '1086 Domesday & Watling Street', 'Gascon wine & Flemish weavers', 'Clinker longships & stone burhs', 'Dual English/Danish laws & Pale', 'King Alfred, Emma, Eleanor & Aoife'],
    2: ['1655 Jamaica & 1781 Yorktown siege', 'Huguenot flight & Ulster settlers', '1672 Royal African Co & Stamp Act', 'Cane sugar, Virginia leaf & tea', 'Navigational sextants & sea charts', 'Paine’s Common Sense & Equiano', 'Hawkins, Powhatan, Queen Nanny & Paine'],
    3: ['1857 Delhi siege & 1898 Omdurman', '1857 greased cartridges & missions', '1858 Raj Crown & Victoria Empress', 'Bengal deindustrialisation & cotton', 'Steamships, Suez, quinine & Maxim', 'Social Darwinism & Civilising Myth', 'Lakshmibai, Naoroji, Rhodes & Hobhouse'],
    4: ['303 Squadron & 1982 Falklands', 'Irish partition & Ugandan Expulsion', '1965–76 Race Relations & 1973 EEC', 'Post-war NHS/rail labour demand', 'SS Empire Windrush & jet travel', 'Notting Hill Carnival & Mangrove Nine', 'Gandhi, Nkrumah, Claudia Jones & Desai'],
  }[era.partNum];

  return `
  <div class="ms-page">
    <div style="flex:1;min-height:0;display:flex;flex-direction:column;">
      <div class="ms-hdr" data-department-name="The History Department">
        <div>
          <div style="font-size:7.6pt;font-weight:900;color:#b91c1c;text-transform:uppercase;"><span class="school-brand-target">The History Department</span> &bull; Teacher Mark Scheme &amp; Model Solutions &bull; Part ${era.partNum} (${cleanEsc(era.period)})</div>
          <h1 style="font-family:'Playfair Display',Georgia,serif;font-size:15pt;font-weight:900;color:#0f284e;margin:1px 0 0 0;">${cleanEsc(era.title)} — Workbook Answer Key</h1>
        </div>
        <span style="background:#0f284e;color:#fff;font-size:7.4pt;font-weight:900;padding:2px 8px;border-radius:3px;">Matches 16p Pupil Workbook</span>
      </div>

      <div class="ms-panel">
        <div class="ms-bar"><span>Pages 2–3 Answer Key &bull; Anchor Dates Self-Test &amp; Spatial Atlas Tasks</span><span>Pre-Unit &amp; D3-Geo</span></div>
        <div class="ms-body">
          <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:4px 10px;border-bottom:1px solid #cbd5e1;padding-bottom:5px;margin-bottom:5px;">
            ${era.anchorDates.map((d) => `<div><strong>${cleanEsc(d.date)}:</strong> ${cleanEsc(d.event)}</div>`).join('')}
          </div>
          ${mapAnswers.map(([k, v]) => `<div style="margin-bottom:3px;"><strong>${cleanEsc(k)}:</strong> ${cleanEsc(v)}</div>`).join('')}
        </div>
      </div>

      <div class="ms-panel" style="flex:1;">
        <div class="ms-bar red"><span>Page 12 Answer Key &bull; 7-Factor Thematic Workout Exemplar Responses</span><span>Model Factor Examples</span></div>
        <div class="ms-body">
          <table class="ms-factor-table">
            <thead>
              <tr style="background:#f1f5f9;">
                <th style="width:27mm;">Factor</th>
                <th>Core Part ${era.partNum} Focus</th>
                <th style="width:54mm;">Accepted Student Example (Col. 3)</th>
              </tr>
            </thead>
            <tbody>
              ${era.factorMatrix
                .map(
                  ([fac, note], idx) => `
                  <tr>
                    <td style="font-weight:800;color:#0f284e;">${cleanEsc(fac)}</td>
                    <td>${cleanEsc(note)}</td>
                    <td style="font-weight:700;">${cleanEsc(factorSecondExamples[idx] || '')}</td>
                  </tr>`,
                )
                .join('')}
            </tbody>
          </table>
          <div style="margin-top:6px;padding:5px 7px;background:#f8fafc;border-left:3px solid #0f284e;">
            <strong>Page 12 Priority Synthesis Guidance:</strong> Top answers distinguish a structural push/pull driver (economic opportunity, land hunger, or state policy) from an immediate trigger (war defeat, persecution, or imperial crisis) and show how two AQA factors interacted.
          </div>
        </div>
      </div>
    </div>
    ${renderFooter(1, era)}
  </div>`;
}

function renderLessonAnswerPage(era, lessonIdx, localIdx) {
  const pNum = 2 + localIdx;
  const wbPages = `${4 + localIdx * 2}–${5 + localIdx * 2}`;
  const lesson = UNIT_DATA.lessons[lessonIdx];
  const stages = lesson.workbook_stages || [];
  const saStages = STAGE_ANSWERS[lesson.id] || [];
  const extraTerms = collectLessonTerms(lesson);
  const cw = lesson.concept_widget || {};
  const dtPrompt = cleanStrip(cw.discussion_prompt || `Use Stages 1–5 to weigh key drivers in ${lesson.title}.`).replace(/^Class\s+Discussion:\s*/i, '');

  const epList = Array.isArray(lesson.exam_practice) ? lesson.exam_practice : lesson.exam_practice?.questions || [];
  const wbExam = epList[0] || {};
  const tiers = wbExam.model_tiers || {};
  const midStr = tierText(tiers.tier_5m || Object.values(tiers)[1]);
  const topStr = tierText(tiers.tier_8m || Object.values(tiers).slice(-1)[0]);

  return `
  <div class="ms-page">
    <div style="flex:1;min-height:0;display:flex;flex-direction:column;">
      <div class="ms-hdr">
        <div>
          <div style="font-size:7.4pt;font-weight:900;color:#b91c1c;text-transform:uppercase;">Workbook Pages ${wbPages} Mark Scheme &bull; ${cleanEsc(lesson.key_topic)}</div>
          <h2 style="font-family:'Playfair Display',Georgia,serif;font-size:13.2pt;font-weight:900;color:#0f284e;margin:1px 0 0 0;">${cleanEsc(lesson.title.replace(/^KT\s*\d+\.\d+:\s*/i, ''))}</h2>
        </div>
        <span style="font-size:7.6pt;font-weight:800;color:#0f284e;">8m Practice + Cornell Notes</span>
      </div>

      <div class="ms-panel">
        <div class="ms-bar"><span>Verso p. ${4 + localIdx * 2} Cornell Model Notes (Questions 1–5 Factual Cribs)</span><span>Check Student Shorthand</span></div>
        <div class="ms-body ms-stage-body">
          ${stages
            .map((s, si) => {
              const saLead = cleanStrip(saStages[si]?.passage?.[0]?.bullet || '');
              const noteText = saLead || cleanStrip((s.triggers || []).join(' • '));
              return `<div style="margin-bottom:2.2px;"><strong>Q${si + 1} (${cleanEsc(s.title)}):</strong> ${highlightScanAnchors(noteText, extraTerms, 2)} &mdash; <em>${cleanEsc(s.questionHeading || s.question)}</em></div>`;
            })
            .join('')}
        </div>
      </div>

      <div class="ms-panel">
        <div class="ms-bar"><span>Recto p. ${5 + localIdx * 2} Top Panel &bull; Topic-Led Deep Thinking Task Key</span><span>Organiser Synthesis</span></div>
        <div class="ms-body ms-stage-body">
          <div style="margin-bottom:2px;"><strong>Class Discussion Focus:</strong> ${cleanEsc(dtPrompt)}</div>
          <div><strong>Credit:</strong> Concrete causal link connecting the monochrome organiser elements to how migration, imperial rule, or British identity changed.</div>
        </div>
      </div>

      <div class="ms-panel" style="flex:1;display:flex;flex-direction:column;">
        <div class="ms-bar red"><span>Recto p. ${5 + localIdx * 2} Exam Task (${cleanEsc(wbExam.q_num || 'Q1')} &bull; ${cleanEsc(wbExam.marks || 8)} Marks) &bull; Calibrated Models</span><span>AQA AO1/AO2/AO3</span></div>
        <div class="ms-body ms-exam-body">
          <div style="font-weight:800;color:#0f284e;">Question: ${cleanEsc(wbExam.stem || wbExam.question || '')}</div>
          <div style="background:#f8fafc;border:1px solid #cbd5e1;padding:3px 6px;">
            <strong>Assessment Objective:</strong> ${cleanEsc(wbExam.ao || 'AO1/AO2/AO3 (8 Marks)')}
          </div>
          ${midStr ? `<div><strong>Mid-Band Benchmark (Level 3, 5/8):</strong> ${cleanEsc(midStr.slice(0, 480))}${midStr.length > 480 ? '&hellip;' : ''}</div>` : ''}
          <div style="border-left:3.5px solid #991b1b;padding:4px 7px;background:#fff7f7;">
            <strong>Top-Band WAGOLL (Level 4, 8/8):</strong> ${cleanEsc(topStr)}
          </div>
        </div>
      </div>
    </div>
    ${renderFooter(pNum, era)}
  </div>`;
}

function renderPage6Q4AndRecallKey(era) {
  const capLesson = UNIT_DATA.lessons[era.lessonIndices[3]];
  const capEpList = Array.isArray(capLesson.exam_practice) ? capLesson.exam_practice : capLesson.exam_practice?.questions || [];
  const q4 = capEpList.find((q) => (q.question_type || q.type) === 'aqa_factors_16_spag') || capEpList[0] || {};
  const q4Tiers = q4.model_tiers || {};
  const q4TopStr = tierText(q4Tiers.tier_16m || Object.values(q4Tiers).slice(-1)[0]);

  const recallItems = era.lessonIndices
    .flatMap((li) => {
      const l = UNIT_DATA.lessons[li];
      const picks = (l.quiz || []).filter((_, qi) => [1, 6, 12, 18].includes(qi)).slice(0, 4);
      return picks.map((q) => ({ code: l.key_topic, q: q.q || q.question, a: q.a || q.answer }));
    })
    .slice(0, 16);

  return `
  <div class="ms-page">
    <div style="flex:1;min-height:0;display:flex;flex-direction:column;">
      <div class="ms-hdr">
        <div>
          <div style="font-size:7.4pt;font-weight:900;color:#b91c1c;text-transform:uppercase;">Workbook Pages 13–15 Mark Scheme &bull; Extended Q4 Essay &amp; Rapid Recall</div>
          <h2 style="font-family:'Playfair Display',Georgia,serif;font-size:13.2pt;font-weight:900;color:#0f284e;margin:1px 0 0 0;">Part ${era.partNum} Q4 Essay (16m + 4 SPaG) &amp; 16-Question Key</h2>
        </div>
        <span style="font-size:7.6pt;font-weight:900;color:#0f284e;">AQA Paper 2A Level 4</span>
      </div>

      <div class="ms-panel">
        <div class="ms-bar red"><span>Pages 13–14 Question 4 Model Essay (Level 4: 16/16 + 4 SPaG)</span><span>Multi-Factor + Multi-Part</span></div>
        <div class="ms-body ms-p6-essay">
          <div style="font-weight:800;color:#0f284e;margin-bottom:3px;">Q4: ${cleanEsc(q4.stem || q4.question || '')}</div>
          <div>${cleanEsc(q4TopStr)}</div>
        </div>
      </div>

      <div class="ms-panel" style="flex:1;">
        <div class="ms-bar"><span>Page 15 Answer Key &bull; 16 Rapid Recall Check Answers</span><span>1 Mark Each</span></div>
        <div class="ms-body ms-p6-recall">
          ${recallItems
            .map(
              (item, idx) => `<div style="border-bottom:0.6px dotted #cbd5e1;padding-bottom:2px;">
                <strong>${idx + 1}. [${cleanEsc(item.code)}]:</strong> ${highlightScanAnchors(item.a, [], 2)}
              </div>`,
            )
            .join('')}
        </div>
      </div>
    </div>
    ${renderFooter(6, era)}
  </div>`;
}

function buildMsHtml(era) {
  const lessonPages = era.lessonIndices
    .map((li, i) => renderLessonAnswerPage(era, li, i))
    .join('\n');
  return `<!DOCTYPE html>
<html lang="en-GB">
<head>
  <meta charset="UTF-8">
  <title>Mark Scheme — Migration, Empires &amp; People Part ${era.partNum}: ${cleanEsc(era.title)}</title>
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;600;700;800;900&family=Playfair+Display:wght@700;900&display=swap" rel="stylesheet">
  ${CSS}
</head>
<body>
  ${renderPage1DiagnosticAndFactors(era)}
  ${lessonPages}
  ${renderPage6Q4AndRecallKey(era)}
</body>
</html>`;
}

async function main() {
  console.log('======================================================================');
  console.log('✅ COMPILING 4 x 6-PAGE TEACHER WORKBOOK MARK SCHEMES (AQA 8145/2A/C)');
  console.log('======================================================================\n');

  const pubDir = path.join(ROOT, 'public', 'units', UNIT_ID);
  const srcDir = path.join(ROOT, 'units', UNIT_ID);
  const pdfDir = path.join(ROOT, 'public', 'pdfs');

  const browser = await puppeteer.launch({
    headless: 'new',
    executablePath: 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
    args: ['--no-sandbox', '--disable-setuid-sandbox'],
  });

  try {
    for (const era of ERA_WORKBOOKS) {
      const html = buildMsHtml(era);
      const htmlName = `pupil_workbook_${era.slug}_markscheme.html`;
      const pubHtml = path.join(pubDir, htmlName);
      fs.writeFileSync(pubHtml, html, 'utf8');
      fs.writeFileSync(path.join(srcDir, htmlName), html, 'utf8');

      const page = await browser.newPage();
      await page.setViewport({ width: 794, height: 1123, deviceScaleFactor: 1 });
      await page.emulateMediaType('print');
      await page.goto(pathToFileURL(pubHtml).href, { waitUntil: 'networkidle0' });
      await page.evaluateHandle('document.fonts.ready');

      const over = await page.evaluate(() =>
        Array.from(document.querySelectorAll('.ms-page')).map((p, i) => {
          let chosen = 0.9;
          for (let s = 1.22; s >= 0.9; s -= 0.015) {
            p.style.setProperty('--s', s.toFixed(3));
            const pageFits = p.scrollHeight <= p.clientHeight;
            const inner = p.firstElementChild;
            const innerFits = !inner || inner.scrollHeight <= inner.clientHeight + 1;
            const panelsFit = Array.from(p.querySelectorAll('.ms-panel')).every(
              (el) => el.scrollHeight <= el.clientHeight + 1,
            );
            if (pageFits && innerFits && panelsFit) {
              chosen = s;
              break;
            }
          }
          p.style.setProperty('--s', chosen.toFixed(3));
          return {
            page: i + 1,
            scale: Number(chosen.toFixed(3)),
            vOver: Math.max(0, Math.round(p.scrollHeight - p.clientHeight)),
          };
        }),
      );
      const bad = over.filter((x) => x.vOver > 0);
      if (bad.length > 0) {
        throw new Error(`Overflow in markscheme_${era.slug}: ${JSON.stringify(bad)}`);
      }

      const pdfPath = path.join(pdfDir, `${UNIT_ID}_pupil_workbook_${era.slug}_markscheme.pdf`);
      await page.pdf({
        path: pdfPath,
        format: 'A4',
        printBackground: true,
        preferCSSPageSize: true,
        margin: { top: 0, right: 0, bottom: 0, left: 0 },
      });
      await page.close();

      const parsed = await pdfParse(fs.readFileSync(pdfPath));
      if (parsed.numpages !== TOTAL_PAGES) {
        throw new Error(`MS Skia page count mismatch on ${era.slug}: expected ${TOTAL_PAGES}, got ${parsed.numpages}`);
      }
      const mb = (fs.statSync(pdfPath).size / (1024 * 1024)).toFixed(2);
      console.log(`✅ Verified Mark Scheme [${era.slug}]: ${parsed.numpages}/${TOTAL_PAGES}p, 0px overflow (${mb} MB)`);
    }
  } finally {
    await browser.close();
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
