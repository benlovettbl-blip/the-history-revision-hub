/**
 * Pure-JS Client-Side Essay Plan (.docx + Print + Scratchpad Text) Builder
 * Reuses zero-dependency OOXML & Stored-ZIP primitives from `client_docx_builder.js`.
 * 100% browser-side, zero server upload (UK-GDPR clean).
 */

import {
  createStoredZip,
  escapeXml,
  wRun,
  wPara,
  wCell,
  wTable,
} from './client_docx_builder.js';

function escHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function getSessionPupilMeta() {
  try {
    const raw = sessionStorage.getItem('hh_laptop_pupil_meta_v1');
    const parsed = raw ? JSON.parse(raw) : {};
    return {
      name: String(parsed?.name || '').trim(),
      className: String(parsed?.className || '').trim(),
    };
  } catch (_) {
    return { name: '', className: '' };
  }
}

export function normalizePlanPayload(raw = {}) {
  const plan = raw.essayPlan && typeof raw.essayPlan === 'object' ? raw.essayPlan : raw;
  const meta = getSessionPupilMeta();
  const paragraphs = Array.isArray(plan.paragraphs)
    ? plan.paragraphs.slice(0, 4).map((p, idx) => ({
        theme: String(p?.theme || `Paragraph ${idx + 1}`).trim(),
        pupilPoints: Array.isArray(p?.pupilPoints)
          ? p.pupilPoints.map((pt) => String(pt || '').trim()).filter(Boolean)
          : [],
        sourcesToCite: Array.isArray(p?.sourcesToCite)
          ? p.sourcesToCite.map((s) => String(s || '').trim()).filter(Boolean)
          : [],
      }))
    : [];

  return {
    unitTitle: String(raw.unitTitle || 'History Revision Hub').trim(),
    lessonTitle: String(raw.lessonTitle || 'Lesson Enquiry').trim(),
    questionText: String(raw.questionText || 'Essay Question').trim(),
    tariff: String(raw.tariff || '').trim(),
    pupilName: String(raw.pupilName || meta.name || '').trim(),
    pupilClass: String(raw.pupilClass || meta.className || '').trim(),
    dateLabel:
      raw.dateLabel ||
      new Date().toLocaleDateString('en-GB', {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
      }),
    thesisStatement: String(plan.thesisStatement || '').trim(),
    paragraphs,
    sourceChallengeHandled: String(plan.sourceChallengeHandled || '').trim(),
    keyTermsUsed: Array.isArray(plan.keyTermsUsed)
      ? plan.keyTermsUsed.map((t) => String(t || '').trim()).filter(Boolean)
      : [],
    nextLessonChecklist: Array.isArray(plan.nextLessonChecklist)
      ? plan.nextLessonChecklist.map((c) => String(c || '').trim()).filter(Boolean)
      : [],
  };
}

export function formatVivaPlanForScratchpad(raw = {}) {
  const p = normalizePlanPayload(raw);
  const lines = [];
  if (p.thesisStatement) {
    lines.push(`LINE OF JUDGEMENT: ${p.thesisStatement}`);
    lines.push('');
  }
  p.paragraphs.forEach((para, idx) => {
    lines.push(`PARAGRAPH ${idx + 1} — ${para.theme}`);
    para.pupilPoints.forEach((pt) => lines.push(`  • ${pt}`));
    if (para.sourcesToCite.length > 0) {
      lines.push(`  • Evidence / Sources: ${para.sourcesToCite.join('; ')}`);
    }
    lines.push('');
  });
  if (p.sourceChallengeHandled) {
    lines.push(`SOURCE CHALLENGE CHECK: ${p.sourceChallengeHandled}`);
  }
  if (p.keyTermsUsed.length > 0) {
    lines.push(`KEY TERMS: ${p.keyTermsUsed.join(', ')}`);
  }
  return lines.join('\n').trim();
}

export function buildVivaEssayPlanDocxBytes(rawPayload = {}) {
  const p = normalizePlanPayload(rawPayload);
  const bodyParts = [];

  // Masthead
  bodyParts.push(
    wPara(
      wRun("THE HISTORY REVISION HUB  •  90-SECOND HISTORIAN'S VIVA ESSAY PLAN", {
        bold: true,
        sizeHalfPts: 16,
        color: '4338CA',
      }),
      { spaceAfter: 30 },
    ),
  );
  bodyParts.push(
    wPara(wRun(p.lessonTitle, { bold: true, sizeHalfPts: 28, color: '0F172A' }), {
      spaceAfter: 40,
      bottomBorder: '1E3A8A',
    }),
  );
  bodyParts.push(
    wPara(
      wRun(`Name: ${p.pupilName || '____________________'}    |    Class: ${p.pupilClass || '__________'}    |    Date: ${p.dateLabel}`, {
        sizeHalfPts: 18,
        color: '334155',
      }),
      { spaceBefore: 40, spaceAfter: 100 },
    ),
  );

  // Target Question Box
  const qRows = `<w:tr>${wCell(
    [
      wPara(
        wRun(`ESSAY / ENQUIRY QUESTION${p.tariff ? ` (${p.tariff.toUpperCase()})` : ''}`, {
          bold: true,
          sizeHalfPts: 16,
          color: '1E3A8A',
        }),
        { spaceAfter: 30 },
      ),
      wPara(wRun(p.questionText, { bold: true, sizeHalfPts: 21, color: '0F172A' }), {
        spaceAfter: 0,
      }),
    ].join(''),
    10460,
    { shading: 'EFF6FF', padTop: 90, padBottom: 90, padLeft: 130, padRight: 130 },
  )}</w:tr>`;
  bodyParts.push(wTable([10460], qRows, { borderColor: '93C5FD', borderSize: 8 }));

  // 1. Spoken Thesis
  bodyParts.push(
    wPara(wRun('1. YOUR SPOKEN ARGUMENT (LINE OF JUDGEMENT)', { bold: true, sizeHalfPts: 20, color: '1E3A8A' }), {
      spaceBefore: 140,
      spaceAfter: 40,
      keepNext: true,
    }),
  );
  bodyParts.push(
    wPara(
      wRun(p.thesisStatement || 'State your clear judgement directly answering the question.', {
        sizeHalfPts: 20,
        color: '0F172A',
      }),
      { spaceAfter: 100, shading: 'F8FAFC' },
    ),
  );

  // 2. Paragraph Plan Table
  bodyParts.push(
    wPara(
      wRun('2. PARAGRAPH PLAN (BULLET PROMPTS ONLY — WRITE IN FULL NEXT LESSON)', {
        bold: true,
        sizeHalfPts: 20,
        color: '1E3A8A',
      }),
      { spaceBefore: 80, spaceAfter: 50, keepNext: true },
    ),
  );

  const pHeader = `<w:tr>${wCell(
    wPara(wRun('Paragraph Theme', { bold: true, sizeHalfPts: 18, color: 'FFFFFF' }), { spaceAfter: 0 }),
    2800,
    { shading: '1E3A8A' },
  )}${wCell(
    wPara(wRun('Your Spoken Points to Develop', { bold: true, sizeHalfPts: 18, color: 'FFFFFF' }), { spaceAfter: 0 }),
    4860,
    { shading: '1E3A8A' },
  )}${wCell(
    wPara(wRun('Sources & Dates to Cite', { bold: true, sizeHalfPts: 18, color: 'FFFFFF' }), { spaceAfter: 0 }),
    2800,
    { shading: '1E3A8A' },
  )}</w:tr>`;

  const pRows = p.paragraphs
    .map((para, idx) => {
      const bg = idx % 2 === 1 ? 'F8FAFC' : 'FFFFFF';
      const ptsXml =
        para.pupilPoints.length > 0
          ? para.pupilPoints
              .map((pt) => wPara(wRun(`• ${pt}`, { sizeHalfPts: 18, color: '0F172A' }), { spaceAfter: 30 }))
              .join('')
          : wPara(wRun('• Add your key explanation here.', { sizeHalfPts: 18, color: '64748B', italic: true }), {
              spaceAfter: 0,
            });
      const srcXml =
        para.sourcesToCite.length > 0
          ? para.sourcesToCite
              .map((s) => wPara(wRun(`• ${s}`, { sizeHalfPts: 17, color: '1E40AF' }), { spaceAfter: 25 }))
              .join('')
          : wPara(wRun('• Check lesson sources', { sizeHalfPts: 17, color: '64748B', italic: true }), {
              spaceAfter: 0,
            });
      return `<w:tr>${wCell(
        wPara(wRun(`${idx + 1}. ${para.theme}`, { bold: true, sizeHalfPts: 18, color: '0F172A' }), {
          spaceAfter: 0,
        }),
        2800,
        { shading: bg },
      )}${wCell(ptsXml, 4860, { shading: bg })}${wCell(srcXml, 2800, { shading: bg })}</w:tr>`;
    })
    .join('');

  if (p.paragraphs.length > 0) {
    bodyParts.push(wTable([2800, 4860, 2800], pHeader + pRows));
  }

  // 3. Source Pushback & Key Terms
  bodyParts.push(
    wPara(wRun('3. SOURCE CHALLENGE & EVIDENCE CHECK', { bold: true, sizeHalfPts: 20, color: '1E3A8A' }), {
      spaceBefore: 140,
      spaceAfter: 40,
      keepNext: true,
    }),
  );
  bodyParts.push(
    wPara(
      wRun(
        p.sourceChallengeHandled ||
          'Review the Sources A–E drawer in class so your essay weighs both supporting and challenging evidence.',
        { sizeHalfPts: 19, color: '0F172A' },
      ),
      { spaceAfter: 80 },
    ),
  );

  if (p.keyTermsUsed.length > 0) {
    bodyParts.push(
      wPara(
        wRun('4. KEY HISTORICAL TERMS TO INCLUDE: ', { bold: true, sizeHalfPts: 18, color: '0F766E' }) +
          wRun(p.keyTermsUsed.join('  •  '), { bold: true, sizeHalfPts: 18, color: '0F172A' }),
        { spaceBefore: 40, spaceAfter: 80, shading: 'F0FDFA' },
      ),
    );
  }

  if (p.nextLessonChecklist.length > 0) {
    bodyParts.push(
      wPara(wRun('NEXT-LESSON WRITE-UP CHECKLIST', { bold: true, sizeHalfPts: 18, color: '334155' }), {
        spaceBefore: 60,
        spaceAfter: 30,
        keepNext: true,
      }),
    );
    p.nextLessonChecklist.forEach((item) => {
      bodyParts.push(
        wPara(wRun(`[  ]  ${item}`, { sizeHalfPts: 18, color: '334155' }), { spaceAfter: 25 }),
      );
    });
  }

  bodyParts.push(
    wPara(
      wRun(
        "Prepared in The History Revision Hub 90-Second Historian's Viva • Bring this plan to your next lesson.",
        { italic: true, sizeHalfPts: 16, color: '64748B' },
      ),
      { spaceBefore: 120, spaceAfter: 0 },
    ),
  );
  bodyParts.push('<w:p/>');

  const documentXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">
  <w:body>
    ${bodyParts.join('\n    ')}
    <w:sectPr>
      <w:pgSz w:w="11906" w:h="16838"/>
      <w:pgMar w:top="720" w:right="720" w:bottom="720" w:left="720" w:header="400" w:footer="400" w:gutter="0"/>
    </w:sectPr>
  </w:body>
</w:document>`;

  const stylesXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:styles xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">
  <w:docDefaults>
    <w:rPrDefault>
      <w:rPr>
        <w:rFonts w:ascii="Calibri" w:hAnsi="Calibri" w:cs="Calibri"/>
        <w:sz w:val="20"/>
        <w:szCs w:val="20"/>
      </w:rPr>
    </w:rPrDefault>
  </w:docDefaults>
  <w:style w:type="paragraph" w:default="1" w:styleId="Normal">
    <w:name w:val="Normal"/>
    <w:qFormat/>
  </w:style>
</w:styles>`;

  const docRelsXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/>
</Relationships>`;

  const rootRelsXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/>
  <Relationship Id="rId2" Type="http://schemas.openxmlformats.org/package/2006/relationships/metadata/core-properties" Target="docProps/core.xml"/>
  <Relationship Id="rId3" Type="http://schemas.openxmlformats.org/package/2006/relationships/extended-properties" Target="docProps/app.xml"/>
</Relationships>`;

  const contentTypesXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">
  <Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>
  <Default Extension="xml" ContentType="application/xml"/>
  <Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/>
  <Override PartName="/docProps/core.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.core-properties+xml"/>
  <Override PartName="/word/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.styles+xml"/>
  <Override PartName="/docProps/app.xml" ContentType="application/vnd.openxmlformats-officedocument.extended-properties+xml"/>
</Types>`;

  const nowIso = new Date().toISOString().replace(/\.\d{3}Z$/, 'Z');
  const coreXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<cp:coreProperties xmlns:cp="http://schemas.openxmlformats.org/package/2006/metadata/core-properties" xmlns:dc="http://purl.org/dc/elements/1.1/" xmlns:dcterms="http://purl.org/dc/terms/" xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance">
  <dc:title>${escapeXml(p.lessonTitle)} — Historian&apos;s Viva Essay Plan</dc:title>
  <dc:creator>The History Revision Hub</dc:creator>
  <dcterms:created xsi:type="dcterms:W3CDTF">${nowIso}</dcterms:created>
  <dcterms:modified xsi:type="dcterms:W3CDTF">${nowIso}</dcterms:modified>
</cp:coreProperties>`;

  const appXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Properties xmlns="http://schemas.openxmlformats.org/officeDocument/2006/extended-properties">
  <Application>The History Revision Hub</Application>
</Properties>`;

  return createStoredZip([
    { name: '[Content_Types].xml', data: contentTypesXml },
    { name: '_rels/.rels', data: rootRelsXml },
    { name: 'word/_rels/document.xml.rels', data: docRelsXml },
    { name: 'word/document.xml', data: documentXml },
    { name: 'word/styles.xml', data: stylesXml },
    { name: 'docProps/core.xml', data: coreXml },
    { name: 'docProps/app.xml', data: appXml },
  ]);
}

export function buildVivaEssayPlanDocxBlob(planPayload = {}) {
  const bytes = buildVivaEssayPlanDocxBytes(planPayload);
  return new Blob([bytes], {
    type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  });
}

export function buildVivaEssayPlanPrintHtml(rawPayload = {}) {
  const p = normalizePlanPayload(rawPayload);
  const paraCardsHtml = p.paragraphs
    .map(
      (para, idx) => `
      <div class="plan-card">
        <div class="plan-card-head">Paragraph ${idx + 1}: ${escHtml(para.theme)}</div>
        <div class="plan-card-grid">
          <div>
            <div class="sub-lbl">Your Spoken Points</div>
            <ul>${para.pupilPoints.map((pt) => `<li>${escHtml(pt)}</li>`).join('') || '<li>Develop key explanation</li>'}</ul>
          </div>
          <div>
            <div class="sub-lbl">Sources &amp; Dates to Cite</div>
            <ul>${para.sourcesToCite.map((s) => `<li>${escHtml(s)}</li>`).join('') || '<li>Check lesson sources</li>'}</ul>
          </div>
        </div>
      </div>
    `,
    )
    .join('');

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <title>${escHtml(p.lessonTitle)} — Historian's Viva Essay Plan</title>
  <style>
    @page { size: A4; margin: 12mm; }
    body { font-family: 'Inter', 'Segoe UI', Arial, sans-serif; color: #000000; background: #ffffff; margin: 0; font-size: 10.5pt; line-height: 1.45; }
    .sheet { max-width: 760px; margin: 0 auto; border: 1.5px dashed #64748b; padding: 14px 18px; }
    .cut-note { text-align: right; font-size: 8pt; text-transform: uppercase; letter-spacing: 0.05em; color: #475569; margin-bottom: 4px; }
    .brand { font-size: 8pt; font-weight: 800; letter-spacing: 0.06em; text-transform: uppercase; color: #334155; }
    h1 { font-size: 14pt; margin: 2px 0 6px 0; border-bottom: 2px solid #000000; padding-bottom: 6px; }
    .meta { font-size: 9.5pt; margin-bottom: 10px; }
    .meta span { margin-right: 16px; }
    .q-box { border: 1.5px solid #000000; background: #f8fafc; padding: 8px 11px; margin-bottom: 10px; }
    .q-lbl { font-size: 8pt; font-weight: 800; text-transform: uppercase; letter-spacing: 0.05em; color: #334155; }
    .q-txt { font-weight: 700; font-size: 10.8pt; margin-top: 2px; }
    h2 { font-size: 10pt; text-transform: uppercase; letter-spacing: 0.04em; margin: 11px 0 5px 0; border-bottom: 1px solid #94a3b8; padding-bottom: 2px; }
    .thesis { border-left: 3px solid #000000; padding: 5px 10px; background: #f8fafc; margin-bottom: 8px; }
    .plan-card { border: 1px solid #334155; margin-bottom: 7px; page-break-inside: avoid; }
    .plan-card-head { background: #f1f5f9; font-weight: 800; font-size: 9.8pt; padding: 4px 9px; border-bottom: 1px solid #cbd5e1; }
    .plan-card-grid { display: grid; grid-template-columns: 1.4fr 1fr; gap: 10px; padding: 6px 9px; }
    .sub-lbl { font-size: 8pt; font-weight: 800; text-transform: uppercase; color: #475569; margin-bottom: 2px; }
    ul { margin: 0; padding-left: 16px; font-size: 9.5pt; }
    li { margin-bottom: 2px; }
    .terms { font-size: 9.5pt; padding: 6px 9px; border: 1px solid #cbd5e1; background: #f8fafc; }
    .foot { margin-top: 10px; font-size: 8.2pt; color: #475569; border-top: 1px solid #cbd5e1; padding-top: 5px; }
    @media print { .sheet { border: none; padding: 0; } }
  </style>
</head>
<body>
  <div class="sheet">
    <div class="cut-note">Cut &amp; Stick in Exercise Book / Bring to Next Lesson</div>
    <div class="brand">The History Revision Hub &bull; 90-Second Historian&rsquo;s Viva Essay Plan</div>
    <h1>${escHtml(p.lessonTitle)}</h1>
    <div class="meta">
      <span><strong>Name:</strong> ${escHtml(p.pupilName || '______________________')}</span>
      <span><strong>Class:</strong> ${escHtml(p.pupilClass || '__________')}</span>
      <span><strong>Date:</strong> ${escHtml(p.dateLabel)}</span>
    </div>
    <div class="q-box">
      <div class="q-lbl">Essay / Enquiry Question${p.tariff ? ` &bull; ${escHtml(p.tariff)}` : ''}</div>
      <div class="q-txt">${escHtml(p.questionText)}</div>
    </div>
    <h2>1. Your Spoken Argument (Line of Judgement)</h2>
    <div class="thesis">${escHtml(p.thesisStatement)}</div>
    <h2>2. Paragraph Plan (Bullet Prompts Only)</h2>
    ${paraCardsHtml}
    <h2>3. Source Challenge &amp; Evidence Check</h2>
    <div>${escHtml(p.sourceChallengeHandled)}</div>
    ${p.keyTermsUsed.length > 0 ? `<h2>4. Key Terms to Include</h2><div class="terms">${escHtml(p.keyTermsUsed.join('  •  '))}</div>` : ''}
    ${p.nextLessonChecklist.length > 0 ? `<h2>Next-Lesson Write-Up Checklist</h2><ul>${p.nextLessonChecklist.map((c) => `<li>[ &nbsp; ] ${escHtml(c)}</li>`).join('')}</ul>` : ''}
    <div class="foot">Built from your own spoken ideas in The History Revision Hub &bull; Write up in full in your next lesson.</div>
  </div>
</body>
</html>`;
}
