/**
 * Pure-JS Client-Side Office Open XML (.docx) Generator
 * Zero external dependencies, 100% browser-side, zero server upload (UK-GDPR clean).
 *
 * Generates a valid ZIP (Method 0 STORED + CRC-32) containing:
 *  - [Content_Types].xml
 *  - _rels/.rels
 *  - word/_rels/document.xml.rels (external clickable Hub revision hyperlinks)
 *  - word/document.xml (clean 2-page GCSE Mock Review & Revision Plan)
 *  - docProps/core.xml
 *  - docProps/custom.xml (embedded HH_MOCK_REVIEW_JSON property)
 *  - customXml/item1.xml (mirrored <hhMockReview version="1"> JSON backup)
 */

const textEncoder = new TextEncoder();

const CRC_TABLE = (() => {
  const table = new Uint32Array(256);
  for (let i = 0; i < 256; i++) {
    let c = i;
    for (let k = 0; k < 8; k++) {
      c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    }
    table[i] = c >>> 0;
  }
  return table;
})();

function crc32(bytes) {
  let crc = 0xffffffff;
  for (let i = 0; i < bytes.length; i++) {
    crc = CRC_TABLE[(crc ^ bytes[i]) & 0xff] ^ (crc >>> 8);
  }
  return (crc ^ 0xffffffff) >>> 0;
}

function getDosDateTime(date = new Date()) {
  const year = Math.max(1980, date.getFullYear());
  const dosTime =
    ((date.getHours() & 0x1f) << 11) |
    ((date.getMinutes() & 0x3f) << 5) |
    ((date.getSeconds() >> 1) & 0x1f);
  const dosDate =
    (((year - 1980) & 0x7f) << 9) |
    (((date.getMonth() + 1) & 0x0f) << 5) |
    (date.getDate() & 0x1f);
  return { dosTime, dosDate };
}

export function createStoredZip(entries) {
  const now = new Date();
  const { dosTime, dosDate } = getDosDateTime(now);
  const localParts = [];
  const centralParts = [];
  let offset = 0;

  for (const entry of entries) {
    const nameBytes = textEncoder.encode(entry.name);
    const dataBytes =
      entry.data instanceof Uint8Array ? entry.data : textEncoder.encode(String(entry.data || ''));
    const crc = crc32(dataBytes);
    const size = dataBytes.length;

    // Local File Header (30 bytes + filename)
    const lfh = new Uint8Array(30 + nameBytes.length);
    const ldv = new DataView(lfh.buffer);
    ldv.setUint32(0, 0x04034b50, true);
    ldv.setUint16(4, 20, true); // version needed
    ldv.setUint16(6, 0, true); // pure ASCII OOXML entry paths
    ldv.setUint16(8, 0, true); // compression 0 = STORED
    ldv.setUint16(10, dosTime, true);
    ldv.setUint16(12, dosDate, true);
    ldv.setUint32(14, crc, true);
    ldv.setUint32(18, size, true);
    ldv.setUint32(22, size, true);
    ldv.setUint16(26, nameBytes.length, true);
    ldv.setUint16(28, 0, true);
    lfh.set(nameBytes, 30);

    localParts.push(lfh, dataBytes);

    // Central Directory Header (46 bytes + filename)
    const cdh = new Uint8Array(46 + nameBytes.length);
    const cdv = new DataView(cdh.buffer);
    cdv.setUint32(0, 0x02014b50, true);
    cdv.setUint16(4, 20, true);
    cdv.setUint16(6, 20, true);
    cdv.setUint16(8, 0, true);
    cdv.setUint16(10, 0, true);
    cdv.setUint16(12, dosTime, true);
    cdv.setUint16(14, dosDate, true);
    cdv.setUint32(16, crc, true);
    cdv.setUint32(20, size, true);
    cdv.setUint32(24, size, true);
    cdv.setUint16(28, nameBytes.length, true);
    cdv.setUint16(30, 0, true);
    cdv.setUint16(32, 0, true);
    cdv.setUint16(34, 0, true);
    cdv.setUint16(36, 0, true);
    cdv.setUint32(38, 0, true);
    cdv.setUint32(42, offset, true);
    cdh.set(nameBytes, 46);

    centralParts.push(cdh);
    offset += lfh.length + size;
  }

  const centralSize = centralParts.reduce((sum, p) => sum + p.length, 0);
  const eocd = new Uint8Array(22);
  const edv = new DataView(eocd.buffer);
  edv.setUint32(0, 0x06054b50, true);
  edv.setUint16(4, 0, true);
  edv.setUint16(6, 0, true);
  edv.setUint16(8, entries.length, true);
  edv.setUint16(10, entries.length, true);
  edv.setUint32(12, centralSize, true);
  edv.setUint32(16, offset, true);
  edv.setUint16(20, 0, true);

  const totalSize = offset + centralSize + eocd.length;
  const out = new Uint8Array(totalSize);
  let pos = 0;
  for (const part of localParts) {
    out.set(part, pos);
    pos += part.length;
  }
  for (const part of centralParts) {
    out.set(part, pos);
    pos += part.length;
  }
  out.set(eocd, pos);
  return out;
}

export function escapeXml(str) {
  return String(str ?? '')
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

export function wRun(text, opts = {}) {
  const {
    bold = false,
    italic = false,
    sizeHalfPts = 19, // 9.5pt
    color = '0F172A',
    underline = false,
    rStyle = '',
  } = opts;
  const rPr = [
    rStyle ? `<w:rStyle w:val="${rStyle}"/>` : '',
    '<w:rFonts w:ascii="Calibri" w:hAnsi="Calibri" w:cs="Calibri"/>',
    bold ? '<w:b/>' : '',
    italic ? '<w:i/>' : '',
    `<w:color w:val="${color}"/>`,
    `<w:sz w:val="${sizeHalfPts}"/><w:szCs w:val="${sizeHalfPts}"/>`,
    underline ? '<w:u w:val="single"/>' : '',
  ]
    .filter(Boolean)
    .join('');
  return `<w:r><w:rPr>${rPr}</w:rPr><w:t xml:space="preserve">${escapeXml(text)}</w:t></w:r>`;
}

export function wPara(runsXml, opts = {}) {
  const {
    spaceBefore = 0,
    spaceAfter = 60,
    line = 250,
    align = 'left',
    shading = '',
    bottomBorder = '',
    keepNext = false,
  } = opts;
  const pBdr = bottomBorder
    ? `<w:pBdr><w:bottom w:val="single" w:sz="6" w:space="4" w:color="${bottomBorder}"/></w:pBdr>`
    : '';
  const shd = shading ? `<w:shd w:val="clear" w:color="auto" w:fill="${shading}"/>` : '';
  const kn = keepNext ? '<w:keepNext/>' : '';
  return `<w:p><w:pPr>${kn}${pBdr}${shd}<w:spacing w:before="${spaceBefore}" w:after="${spaceAfter}" w:line="${line}" w:lineRule="auto"/><w:jc w:val="${align}"/></w:pPr>${runsXml}</w:p>`;
}

export function wCell(innerParagraphsXml, widthDxa, opts = {}) {
  const {
    shading = '',
    vAlign = 'top',
    padTop = 70,
    padBottom = 70,
    padLeft = 100,
    padRight = 100,
    colSpan = 1,
  } = opts;
  const shd = shading ? `<w:shd w:val="clear" w:color="auto" w:fill="${shading}"/>` : '';
  const span = colSpan > 1 ? `<w:gridSpan w:val="${colSpan}"/>` : '';
  return `<w:tc><w:tcPr><w:tcW w:w="${widthDxa}" w:type="dxa"/>${span}${shd}<w:tcMar><w:top w:w="${padTop}" w:type="dxa"/><w:bottom w:w="${padBottom}" w:type="dxa"/><w:left w:w="${padLeft}" w:type="dxa"/><w:right w:w="${padRight}" w:type="dxa"/></w:tcMar><w:vAlign w:val="${vAlign}"/></w:tcPr>${innerParagraphsXml}</w:tc>`;
}

export function wTable(colWidthsDxa, rowsXml, opts = {}) {
  const { borderColor = 'CBD5E1', borderSize = 4 } = opts;
  const gridCols = colWidthsDxa.map((w) => `<w:gridCol w:w="${w}"/>`).join('');
  const totalWidth = colWidthsDxa.reduce((s, w) => s + w, 0);
  const borders = `
    <w:tblBorders>
      <w:top w:val="single" w:sz="${borderSize}" w:space="0" w:color="${borderColor}"/>
      <w:left w:val="single" w:sz="${borderSize}" w:space="0" w:color="${borderColor}"/>
      <w:bottom w:val="single" w:sz="${borderSize}" w:space="0" w:color="${borderColor}"/>
      <w:right w:val="single" w:sz="${borderSize}" w:space="0" w:color="${borderColor}"/>
      <w:insideH w:val="single" w:sz="${borderSize}" w:space="0" w:color="${borderColor}"/>
      <w:insideV w:val="single" w:sz="${borderSize}" w:space="0" w:color="${borderColor}"/>
    </w:tblBorders>
  `;
  return `<w:tbl><w:tblPr><w:tblW w:w="${totalWidth}" w:type="dxa"/>${borders}<w:tblLayout w:type="fixed"/></w:tblPr><w:tblGrid>${gridCols}</w:tblGrid>${rowsXml}</w:tbl>`;
}

export function buildMockReviewDocxBytes(reviewPayload = {}) {
  const pupil = reviewPayload.pupil || {};
  const summary = reviewPayload.summary || {};
  const papers = Array.isArray(reviewPayload.papers) ? reviewPayload.papers : [];
  const topTopics = Array.isArray(reviewPayload.topWeakTopics) ? reviewPayload.topWeakTopics : [];
  const topSkills = Array.isArray(reviewPayload.topSkillFixes) ? reviewPayload.topSkillFixes : [];
  const grade79Guidance = Array.isArray(reviewPayload.grade79Guidance) ? reviewPayload.grade79Guidance : [];
  const revisionUpgrades = summary.revisionUpgrades || { headline: '', tips: [] };
  const coachingBand = summary.coachingBand || null;
  const strengths = Array.isArray(summary.strengths) ? summary.strengths : [];
  const spagGuidance = summary.spagGuidance || null;
  const greenPenFix = reviewPayload.greenPenFix || {};
  const revisionSessions = Array.isArray(reviewPayload.revisionSessions) ? reviewPayload.revisionSessions : [];
  const sessionChecks = Array.isArray(reviewPayload.sessionChecks) ? reviewPayload.sessionChecks : [false, false, false];

  const hyperlinks = [];
  const registerLink = (url) => {
    const clean = String(url || '').trim();
    if (!clean) return null;
    const existing = hyperlinks.find((h) => h.url === clean);
    if (existing) return existing.rId;
    // rId1 = styles.xml, rId2 = ../customXml/item1.xml
    const rId = `rId${hyperlinks.length + 3}`;
    hyperlinks.push({ rId, url: clean });
    return rId;
  };

  const wHyperlink = (label, url, sizeHalfPts = 18) => {
    const rId = registerLink(url);
    if (!rId) return wRun(label, { sizeHalfPts, color: '1D4ED8' });
    return `<w:hyperlink r:id="${rId}" w:history="1">${wRun(label, {
      rStyle: 'Hyperlink',
      bold: true,
      underline: true,
      sizeHalfPts,
      color: '1D4ED8',
    })}</w:hyperlink>`;
  };

  const dateLabel =
    reviewPayload.dateLabel ||
    new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
  const habitParts = Array.isArray(pupil.revisionHabits) ? [...pupil.revisionHabits] : [];
  if (pupil.revisionHabitOther) {
    habitParts.push(`Other: ${pupil.revisionHabitOther}`);
  }
  const habitsText = habitParts.length > 0 ? habitParts.join(' · ') : 'Not recorded';

  const bodyParts = [];

  // Masthead banner (1-cell full-width dark-navy table for crisp padding in MS Word)
  const bannerRow = `<w:tr>${wCell(
    wPara(
      wRun('THE HISTORY REVISION HUB  •  GCSE EDEXCEL (1HI0) MOCK REVIEW & REVISION PLAN', {
        bold: true,
        sizeHalfPts: 23,
        color: 'FFFFFF',
      }),
      { spaceBefore: 0, spaceAfter: 0 },
    ),
    10460,
    { shading: '0F172A', padTop: 100, padBottom: 100, padLeft: 140, padRight: 140 },
  )}</w:tr>`;
  bodyParts.push(wTable([10460], bannerRow, { borderColor: '0F172A', borderSize: 6 }));
  bodyParts.push(wPara('', { spaceBefore: 0, spaceAfter: 60 }));

  // Pupil & Setup Meta Table (10460 dxa total)
  const metaRows = [
    `<w:tr>${wCell(
      wPara(
        wRun('Pupil: ', { bold: true, sizeHalfPts: 18, color: '475569' }) +
          wRun(pupil.name || 'Not entered', { bold: true, sizeHalfPts: 19 }),
        { spaceAfter: 0 },
      ),
      3560,
      { shading: 'F8FAFC' },
    )}${wCell(
      wPara(
        wRun('Class: ', { bold: true, sizeHalfPts: 18, color: '475569' }) +
          wRun(pupil.className || '—', { sizeHalfPts: 19 }),
        { spaceAfter: 0 },
      ),
      2200,
      { shading: 'F8FAFC' },
    )}${wCell(
      wPara(
        wRun('Target: ', { bold: true, sizeHalfPts: 18, color: '475569' }) +
          wRun(pupil.targetGrade ? `Grade ${pupil.targetGrade}` : 'Not set', {
            bold: true,
            sizeHalfPts: 19,
          }),
        { spaceAfter: 0 },
      ),
      2100,
      { shading: 'F8FAFC' },
    )}${wCell(
      wPara(
        wRun('Date: ', { bold: true, sizeHalfPts: 18, color: '475569' }) +
          wRun(dateLabel, { sizeHalfPts: 19 }),
        { spaceAfter: 0 },
      ),
      2600,
      { shading: 'F8FAFC' },
    )}</w:tr>`,
    `<w:tr>${wCell(
      wPara(
        wRun('How I Revised: ', { bold: true, sizeHalfPts: 18, color: '475569' }) +
          wRun(habitsText, { sizeHalfPts: 18 }) +
          (coachingBand?.label
            ? wRun('   •   Coaching Band: ', { bold: true, sizeHalfPts: 18, color: '475569' }) +
              wRun(coachingBand.label, { bold: true, sizeHalfPts: 18, color: '1E3A8A' })
            : ''),
        { spaceAfter: 0 },
      ),
      10460,
      { colSpan: 4, shading: 'FFFFFF' },
    )}</w:tr>`,
  ].join('');
  bodyParts.push(wTable([3560, 2200, 2100, 2600], metaRows));

  // Score Summary Section
  bodyParts.push(
    wPara(
      wRun('1. SCORE & GRADE SNAPSHOT', {
        bold: true,
        sizeHalfPts: 21,
        color: '1E3A8A',
      }),
      { spaceBefore: 140, spaceAfter: 50, bottomBorder: 'CBD5E1', keepNext: true },
    ),
  );

  const paperRows = papers
    .map((p, idx) => {
      const bg = idx % 2 === 0 ? 'FFFFFF' : 'F8FAFC';
      return `<w:tr>${wCell(
        wPara(
          wRun(`${p.paperLabel}: `, { bold: true, sizeHalfPts: 18 }) +
            wRun(`${p.optionCode} — ${p.shortTitle}`, { sizeHalfPts: 18 }),
          { spaceAfter: 0 },
        ),
        6260,
        { shading: bg },
      )}${wCell(
        wPara(wRun(`${p.score} / ${p.maxMarks}`, { bold: true, sizeHalfPts: 18 }), {
          align: 'center',
          spaceAfter: 0,
        }),
        2100,
        { shading: bg },
      )}${wCell(
        wPara(wRun(`${p.pct}%`, { bold: true, sizeHalfPts: 18, color: '1E3A8A' }), {
          align: 'center',
          spaceAfter: 0,
        }),
        2100,
        { shading: bg },
      )}</w:tr>`;
    })
    .join('');

  const nextGradeLine = summary.marksToNextGrade
    ? `${summary.marksToNextGrade} mark${summary.marksToNextGrade === 1 ? '' : 's'} to Grade ${summary.nextGrade}`
    : 'Top Grade 9 band';
  const summaryFooterRow = `<w:tr>${wCell(
    wPara(
      wRun('OVERALL MOCK SCORE  ', { bold: true, sizeHalfPts: 19, color: '0F172A' }) +
        wRun(`(Indicative Edexcel Grade ${summary.indicativeGrade ?? 'U'} • ${nextGradeLine})`, {
          bold: true,
          sizeHalfPts: 18,
          color: '1D4ED8',
        }),
      { spaceAfter: 0 },
    ),
    6260,
    { shading: 'EFF6FF' },
  )}${wCell(
    wPara(wRun(`${summary.totalScore ?? 0} / ${summary.totalMax ?? 0}`, { bold: true, sizeHalfPts: 19 }), {
      align: 'center',
      spaceAfter: 0,
    }),
    2100,
    { shading: 'EFF6FF' },
  )}${wCell(
    wPara(wRun(`${summary.overallPct ?? 0}%`, { bold: true, sizeHalfPts: 19, color: '1E3A8A' }), {
      align: 'center',
      spaceAfter: 0,
    }),
    2100,
    { shading: 'EFF6FF' },
  )}</w:tr>`;

  const summaryHeader = `<w:tr>${wCell(
    wPara(wRun('Exam Paper', { bold: true, sizeHalfPts: 18, color: 'FFFFFF' }), { spaceAfter: 0 }),
    6260,
    { shading: '1E293B' },
  )}${wCell(
    wPara(wRun('Score', { bold: true, sizeHalfPts: 18, color: 'FFFFFF' }), {
      align: 'center',
      spaceAfter: 0,
    }),
    2100,
    { shading: '1E293B' },
  )}${wCell(
    wPara(wRun('Percentage', { bold: true, sizeHalfPts: 18, color: 'FFFFFF' }), {
      align: 'center',
      spaceAfter: 0,
    }),
    2100,
    { shading: '1E293B' },
  )}</w:tr>`;

  bodyParts.push(wTable([6260, 2100, 2100], summaryHeader + paperRows + summaryFooterRow));

  if (summary.mockDelta) {
    const sign = summary.mockDelta.diff >= 0 ? '+' : '';
    bodyParts.push(
      wPara(
        wRun('Mock Progress: ', { bold: true, sizeHalfPts: 18, color: '1E3A8A' }) +
          wRun(
            `${sign}${summary.mockDelta.diff} mark${Math.abs(summary.mockDelta.diff) === 1 ? '' : 's'} compared with ${summary.mockDelta.prevDate} (${summary.mockDelta.prevScore}, Grade ${summary.mockDelta.prevGrade})`,
            { bold: true, sizeHalfPts: 18, color: '0F172A' },
          ),
        { spaceBefore: 60, spaceAfter: 30, shading: 'EFF6FF' },
      ),
    );
  }

  if (strengths.length > 0) {
    const strText = strengths.map((s) => `${s.paperShort} ${s.qLabel}: ${s.scoreLabel} (${s.pct}%)`).join('   •   ');
    bodyParts.push(
      wPara(
        wRun('What You Already Banked: ', { bold: true, sizeHalfPts: 18, color: '166534' }) +
          wRun(strText, { bold: true, sizeHalfPts: 18, color: '0F172A' }),
        { spaceBefore: 60, spaceAfter: 40, shading: 'F0FDF4' },
      ),
    );
  }

  const pc = summary.patternCounts || { K: 0, T: 0, P: 0, flaggedQuestions: 0 };
  if (pc.flaggedQuestions > 0) {
    const qWord = (n) => `${n} question${n === 1 ? '' : 's'}`;
    bodyParts.push(
      wPara(
        wRun('Patterns You Flagged: ', {
          bold: true,
          sizeHalfPts: 18,
          color: '334155',
        }) +
          wRun(
            `Topic Facts: ${qWord(pc.K)}   •   How You Answered: ${qWord(pc.T)}   •   Timing & Pacing: ${qWord(pc.P)}`,
            { bold: true, sizeHalfPts: 18, color: '0F172A' },
          ),
        { spaceBefore: 50, spaceAfter: 60, shading: 'F8FAFC' },
      ),
    );
  }

  // Section 2: Immediate 15-Minute Green-Pen Fix
  if (greenPenFix.prompt) {
    const gp = greenPenFix.prompt;
    bodyParts.push(
      wPara(
        wRun('2. IMMEDIATE 15-MINUTE GREEN-PEN FIX', {
          bold: true,
          sizeHalfPts: 21,
          color: '065F46',
        }),
        { spaceBefore: 100, spaceAfter: 45, bottomBorder: 'A7F3D0', keepNext: true },
      ),
    );
    const gpLinkXml = gp.practiceUrl
      ? wRun('  →  ', { sizeHalfPts: 17, color: '475569' }) +
        wHyperlink(gp.practiceLabel || 'Open Model Answer / Trainer', gp.practiceUrl, 17)
      : '';
    const gpRespTrimmed = String(greenPenFix.response || '').trim();
    const gpStatusText = greenPenFix.completed ? ' [Completed ✓]' : '';
    const gpInner = [
      wPara(
        wRun(`${gp.title} (${gp.scoreLabel})${gpStatusText}`, { bold: true, sizeHalfPts: 18, color: '065F46' }) +
          gpLinkXml,
        { spaceAfter: 30 },
      ),
      wPara(wRun(gp.instruction, { sizeHalfPts: 18, color: '0F172A' }), { spaceAfter: 40 }),
      gpRespTrimmed
        ? wPara(
            wRun('My Green-Pen Rewrite: ', { bold: true, sizeHalfPts: 18, color: '065F46' }) +
              wRun(gpRespTrimmed, { sizeHalfPts: 18, color: '1E293B' }),
            { spaceAfter: 0 },
          )
        : wPara(
            wRun(
              'My Green-Pen Rewrite: ____________________________________________________________________________\n___________________________________________________________________________________________________',
              { italic: true, sizeHalfPts: 17, color: '64748B' },
            ),
            { spaceAfter: 0 },
          ),
    ].join('');
    bodyParts.push(
      wTable(
        [10460],
        `<w:tr>${wCell(gpInner, 10460, { shading: 'ECFDF5', padTop: 80, padBottom: 80 })}</w:tr>`,
        { borderColor: '6EE7B7', borderSize: 6 },
      ),
    );
  }

  // Section 3: Next 3 x 20-Minute Revision Sessions
  if (revisionSessions.length > 0) {
    bodyParts.push(
      wPara(
        wRun('3. YOUR NEXT 3 × 20-MINUTE REVISION SESSIONS', {
          bold: true,
          sizeHalfPts: 21,
          color: '1E3A8A',
        }),
        { spaceBefore: 110, spaceAfter: 45, bottomBorder: 'CBD5E1', keepNext: true },
      ),
    );
    const sessHeader = `<w:tr>${wCell(
      wPara(wRun('Session', { bold: true, sizeHalfPts: 17, color: 'FFFFFF' }), { spaceAfter: 0 }),
      2100,
      { shading: '1E293B' },
    )}${wCell(
      wPara(wRun('Focus & 20-Minute Plan', { bold: true, sizeHalfPts: 17, color: 'FFFFFF' }), { spaceAfter: 0 }),
      5460,
      { shading: '1E293B' },
    )}${wCell(
      wPara(wRun('Direct Hub Links', { bold: true, sizeHalfPts: 17, color: 'FFFFFF' }), { spaceAfter: 0 }),
      2900,
      { shading: '1E293B' },
    )}</w:tr>`;

    const sessRows = revisionSessions
      .map((sess, i) => {
        const bg = i % 2 === 0 ? 'FFFFFF' : 'F8FAFC';
        const isDone = Boolean(sessionChecks[i]);
        const linkRuns = (sess.links || [])
          .map((lnk) => wHyperlink(lnk.label, lnk.url, 16))
          .join(wRun('  |  ', { sizeHalfPts: 16, color: '94A3B8' }));
        return `<w:tr>${wCell(
          wPara(
            wRun(`${isDone ? '[✓] ' : '[ ] '}${sess.badge}`, {
              bold: true,
              sizeHalfPts: 17,
              color: isDone ? '166534' : '0F172A',
            }),
            { spaceAfter: 0 },
          ),
          2100,
          { shading: bg },
        )}${wCell(
          wPara(wRun(sess.title, { bold: true, sizeHalfPts: 17, color: '0F172A' }), { spaceAfter: 25 }) +
            wPara(wRun(sess.steps, { sizeHalfPts: 17, color: '334155' }), { spaceAfter: 0 }),
          5460,
          { shading: bg },
        )}${wCell(
          wPara(linkRuns || wRun('Use links below', { italic: true, sizeHalfPts: 16, color: '64748B' }), {
            spaceAfter: 0,
          }),
          2900,
          { shading: bg },
        )}</w:tr>`;
      })
      .join('');
    bodyParts.push(wTable([2100, 5460, 2900], sessHeader + sessRows));
  }

  // Personalised Revision Plan (Real clickable hyperlinks)
  bodyParts.push(
    wPara(
      wRun('4. TARGETED TOPICS, EXAM CRAFT & REVISION HABITS (CLICKABLE HUB LINKS)', {
        bold: true,
        sizeHalfPts: 21,
        color: '1E3A8A',
      }),
      { spaceBefore: 110, spaceAfter: 50, bottomBorder: 'CBD5E1', keepNext: true },
    ),
  );

  if (topTopics.length === 0 && topSkills.length === 0) {
    bodyParts.push(
      wPara(
        wRun(
          'Enter scores and tick reasons on questions where marks were dropped to generate targeted topic and skill links.',
          { italic: true, sizeHalfPts: 18, color: '475569' },
        ),
      ),
    );
  } else {
    if (topTopics.length > 0) {
      bodyParts.push(
        wPara(
          wRun('Top Topics to "Knowledge Up":', { bold: true, sizeHalfPts: 19, color: '0F172A' }),
          { spaceBefore: 40, spaceAfter: 30, keepNext: true },
        ),
      );
      topTopics.forEach((t, idx) => {
        const linkRuns = (t.links || [])
          .map((lnk) => wHyperlink(lnk.label, lnk.url, 17))
          .join(wRun('   |   ', { sizeHalfPts: 17, color: '94A3B8' }));
        bodyParts.push(
          wPara(
            wRun(`${idx + 1}. ${t.paperShort} — ${t.keyTopicTitle} `, {
              bold: true,
              sizeHalfPts: 18,
              color: '0F172A',
            }) +
              wRun(`(${t.lostMarks} marks dropped)  `, { sizeHalfPts: 17, color: 'B91C1C' }) +
              (linkRuns ? wRun('→  ', { sizeHalfPts: 17, color: '475569' }) + linkRuns : ''),
            { spaceBefore: 20, spaceAfter: 40 },
          ),
        );
      });
    }

    if (topSkills.length > 0) {
      bodyParts.push(
        wPara(
          wRun('Top Question Skills to Fix ("Exam Craft"):', {
            bold: true,
            sizeHalfPts: 19,
            color: '0F172A',
          }),
          { spaceBefore: 60, spaceAfter: 30, keepNext: true },
        ),
      );
      topSkills.forEach((s, idx) => {
        const linkXml = s.practiceUrl
          ? wRun('  →  ', { sizeHalfPts: 17, color: '475569' }) +
            wHyperlink(s.practiceLabel || 'Practise Question & WAGOLLs', s.practiceUrl, 17)
          : '';
        bodyParts.push(
          wPara(
            wRun(`${idx + 1}. ${s.paperShort} ${s.qLabel} `, {
              bold: true,
              sizeHalfPts: 18,
              color: '0F172A',
            }) +
              wRun(`(${s.lostMarks} marks dropped): `, { sizeHalfPts: 17, color: 'B45309' }) +
              wRun(s.fixRule, { sizeHalfPts: 18, color: '334155' }) +
              linkXml,
            { spaceBefore: 20, spaceAfter: 40 },
          ),
        );
      });
    }
    if (spagGuidance) {
      bodyParts.push(
        wPara(
          wRun(`SPaG Quick Gain (${spagGuidance.qLabel}): `, {
            bold: true,
            sizeHalfPts: 18,
            color: '5B21B6',
          }) + wRun(spagGuidance.tip, { sizeHalfPts: 18, color: '334155' }),
          { spaceBefore: 25, spaceAfter: 40 },
        ),
      );
    }
  }

  if (grade79Guidance.length > 0) {
    bodyParts.push(
      wPara(
        wRun('Sustaining & Pushing Grade 7–9 (Fine-Margin Targets):', {
          bold: true,
          sizeHalfPts: 19,
          color: '5B21B6',
        }),
        { spaceBefore: 60, spaceAfter: 30, keepNext: true },
      ),
    );
    grade79Guidance.forEach((g, idx) => {
      const wagollXml = g.wagollUrl
        ? wRun('  →  ', { sizeHalfPts: 17, color: '475569' }) +
          wHyperlink(g.wagollLabel || 'View Grade 9 WAGOLL', g.wagollUrl, 17)
        : '';
      bodyParts.push(
        wPara(
          wRun(`${idx + 1}. ${g.paperShort} • ${g.qLabel} (${g.scoreLabel}): `, {
            bold: true,
            sizeHalfPts: 18,
            color: '0F172A',
          }) +
            wRun(g.tip, { sizeHalfPts: 18, color: '334155' }) +
            wagollXml,
          { spaceBefore: 20, spaceAfter: 40 },
        ),
      );
    });
  }

  if (Array.isArray(revisionUpgrades.tips) && revisionUpgrades.tips.length > 0) {
    bodyParts.push(
      wPara(
        wRun('Upgrade How You Revise (Evidence-Based Next Steps):', {
          bold: true,
          sizeHalfPts: 19,
          color: '065F46',
        }),
        { spaceBefore: 60, spaceAfter: 25, keepNext: true },
      ),
    );
    if (revisionUpgrades.headline) {
      bodyParts.push(
        wPara(wRun(revisionUpgrades.headline, { italic: true, sizeHalfPts: 17, color: '334155' }), {
          spaceBefore: 0,
          spaceAfter: 30,
          keepNext: true,
        }),
      );
    }
    revisionUpgrades.tips.forEach((tip, idx) => {
      const linkXml = tip.linkUrl
        ? wRun('  →  ', { sizeHalfPts: 17, color: '475569' }) +
          wHyperlink(tip.linkLabel || 'Open Hub Practice', tip.linkUrl, 17)
        : '';
      bodyParts.push(
        wPara(
          wRun(`${idx + 1}. ${tip.title}: `, { bold: true, sizeHalfPts: 18, color: '0F172A' }) +
            wRun(`${tip.how} `, { sizeHalfPts: 18, color: '1E293B' }) +
            wRun(`(${tip.why})`, { italic: true, sizeHalfPts: 17, color: '475569' }) +
            linkXml,
          { spaceBefore: 15, spaceAfter: 35 },
        ),
      );
    });
  }

  // Question-by-Question Breakdown per paper
  bodyParts.push(
    wPara(
      wRun('5. QUESTION-BY-QUESTION BREAKDOWN', {
        bold: true,
        sizeHalfPts: 21,
        color: '1E3A8A',
      }),
      { spaceBefore: 120, spaceAfter: 50, bottomBorder: 'CBD5E1', keepNext: true },
    ),
  );

  for (const paper of papers) {
    bodyParts.push(
      wPara(
        wRun(`${paper.paperLabel}: ${paper.optionCode} — ${paper.title} (${paper.score}/${paper.maxMarks})`, {
          bold: true,
          sizeHalfPts: 19,
          color: '0F172A',
        }),
        { spaceBefore: 80, spaceAfter: 40, keepNext: true },
      ),
    );

    const qHeader = `<w:tr>${wCell(
      wPara(wRun('Question', { bold: true, sizeHalfPts: 17, color: 'FFFFFF' }), { spaceAfter: 0 }),
      1760,
      { shading: '334155' },
    )}${wCell(
      wPara(wRun('Mark', { bold: true, sizeHalfPts: 17, color: 'FFFFFF' }), {
        align: 'center',
        spaceAfter: 0,
      }),
      900,
      { shading: '334155' },
    )}${wCell(
      wPara(wRun('Key Topic', { bold: true, sizeHalfPts: 17, color: 'FFFFFF' }), { spaceAfter: 0 }),
      2300,
      { shading: '334155' },
    )}${wCell(
      wPara(wRun('Ticked Reasons & Pupil Note', { bold: true, sizeHalfPts: 17, color: 'FFFFFF' }), {
        spaceAfter: 0,
      }),
      5500,
      { shading: '334155' },
    )}</w:tr>`;

    const qRows = (paper.questions || [])
      .map((q, idx) => {
        const bg = idx % 2 === 0 ? 'FFFFFF' : 'F8FAFC';
        const catNames = { K: 'Facts', T: 'Answer Craft', P: 'Timing' };
        const reasonTexts = (q.selectedReasons || []).map((r) => `[${catNames[r.cat] || r.cat}] ${r.label}`);
        const noteText = q.note ? `Note: ${q.note}` : '';
        const clueText = q.topicClue ? `Topic clue: ${q.topicClue}` : '';
        const diagParagraphs = [
          reasonTexts.length > 0
            ? wPara(wRun(reasonTexts.join(' • '), { sizeHalfPts: 17, color: '1E293B' }), {
                spaceAfter: noteText || clueText ? 30 : 0,
              })
            : '',
          clueText
            ? wPara(wRun(clueText, { sizeHalfPts: 16, color: '1E40AF' }), {
                spaceAfter: noteText ? 25 : 0,
              })
            : '',
          noteText
            ? wPara(wRun(noteText, { italic: true, sizeHalfPts: 17, color: '475569' }), {
                spaceAfter: 0,
              })
            : '',
        ]
          .filter(Boolean)
          .join('');
        const fallbackDiag =
          diagParagraphs ||
          wPara(
            wRun(
              q.notAttempted
                ? 'Left blank (0)'
                : q.entered && q.lostMarks === 0
                  ? 'Full marks (100%)'
                  : q.entered
                    ? 'No reason ticked'
                    : 'Score not entered',
              {
                italic: true,
                sizeHalfPts: 17,
                color: q.entered && q.lostMarks === 0 ? '166534' : '64748B',
              },
            ),
            { spaceAfter: 0 },
          );

        const markDisplay = q.notAttempted
          ? `0/${q.maxMarks} (Blank)`
          : typeof q.spagScore === 'number'
            ? `${q.score}/${q.maxMarks} (+${q.spagScore}/${q.spagMax} SPaG)`
            : `${q.score}/${q.maxMarks}`;

        const ktCellParts = [
          wPara(wRun(q.keyTopicTitle || '—', { sizeHalfPts: 17, color: '334155' }), {
            spaceAfter: q.questionStem ? 20 : 0,
          }),
        ];
        if (q.questionStem) {
          const shortStem = q.questionStem.length > 88 ? `${q.questionStem.slice(0, 85)}…` : q.questionStem;
          ktCellParts.push(
            wPara(wRun(`Q: ${shortStem}`, { italic: true, sizeHalfPts: 15, color: '64748B' }), {
              spaceAfter: 0,
            }),
          );
        }

        return `<w:tr>${wCell(
          wPara(wRun(q.label, { bold: true, sizeHalfPts: 17 }), { spaceAfter: 0 }),
          1760,
          { shading: bg },
        )}${wCell(
          wPara(wRun(markDisplay, { bold: true, sizeHalfPts: 17 }), {
            align: 'center',
            spaceAfter: 0,
          }),
          900,
          { shading: bg },
        )}${wCell(ktCellParts.join(''), 2300, { shading: bg })}${wCell(fallbackDiag, 5500, { shading: bg })}</w:tr>`;
      })
      .join('');

    bodyParts.push(wTable([1760, 900, 2300, 5500], qHeader + qRows));
  }

  // OOXML requires a paragraph after a final table before sectPr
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
  <w:style w:type="character" w:styleId="Hyperlink">
    <w:name w:val="Hyperlink"/>
    <w:basedOn w:val="DefaultParagraphFont"/>
    <w:rPr>
      <w:color w:val="1D4ED8"/>
      <w:u w:val="single"/>
    </w:rPr>
  </w:style>
</w:styles>`;

  const docRelsXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/>
  <Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/customXml" Target="../customXml/item1.xml"/>
${hyperlinks
  .map(
    (h) =>
      `  <Relationship Id="${h.rId}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/hyperlink" Target="${escapeXml(h.url)}" TargetMode="External"/>`,
  )
  .join('\n')}
</Relationships>`;

  const rootRelsXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/>
  <Relationship Id="rId2" Type="http://schemas.openxmlformats.org/package/2006/relationships/metadata/core-properties" Target="docProps/core.xml"/>
  <Relationship Id="rId3" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/extended-properties" Target="docProps/app.xml"/>
</Relationships>`;

  const contentTypesXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">
  <Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>
  <Default Extension="xml" ContentType="application/xml"/>
  <Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/>
  <Override PartName="/docProps/core.xml" ContentType="application/vnd.openxmlformats-package.core-properties+xml"/>
  <Override PartName="/word/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.styles+xml"/>
  <Override PartName="/docProps/app.xml" ContentType="application/vnd.openxmlformats-officedocument.extended-properties+xml"/>
  <Override PartName="/customXml/itemProps1.xml" ContentType="application/vnd.openxmlformats-officedocument.customXmlProperties+xml"/>
</Types>`;

  const nowIso = new Date().toISOString().replace(/\.\d{3}Z$/, 'Z');
  const coreXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<cp:coreProperties xmlns:cp="http://schemas.openxmlformats.org/package/2006/metadata/core-properties" xmlns:dc="http://purl.org/dc/elements/1.1/" xmlns:dcterms="http://purl.org/dc/terms/" xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance">
  <dc:title>GCSE Edexcel History Mock Review</dc:title>
  <dc:creator>The History Revision Hub</dc:creator>
  <dcterms:created xsi:type="dcterms:W3CDTF">${nowIso}</dcterms:created>
  <dcterms:modified xsi:type="dcterms:W3CDTF">${nowIso}</dcterms:modified>
</cp:coreProperties>`;

  const appXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Properties xmlns="http://schemas.openxmlformats.org/officeDocument/2006/extended-properties">
  <Application>The History Revision Hub</Application>
</Properties>`;

  const compactPayload = {
    schema: 'hh-gcse-mock-review-v1',
    exportedAt: nowIso,
    ...reviewPayload,
  };
  const jsonEscaped = escapeXml(JSON.stringify(compactPayload));

  const customItemXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<hhMockReview xmlns="urn:historyrevisionhub:mock-review:v1" version="1">${jsonEscaped}</hhMockReview>`;

  const customItemPropsXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<ds:datastoreItem ds:itemID="{A1B2C3D4-E5F6-4789-ABCD-1234567890AB}" xmlns:ds="http://schemas.openxmlformats.org/officeDocument/2006/customXml">
  <ds:schemaRefs>
    <ds:schemaRef ds:uri="urn:historyrevisionhub:mock-review:v1"/>
  </ds:schemaRefs>
</ds:datastoreItem>`;

  const customItemRelsXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/customXmlProps" Target="itemProps1.xml"/>
</Relationships>`;

  return createStoredZip([
    { name: '[Content_Types].xml', data: contentTypesXml },
    { name: '_rels/.rels', data: rootRelsXml },
    { name: 'word/_rels/document.xml.rels', data: docRelsXml },
    { name: 'word/document.xml', data: documentXml },
    { name: 'word/styles.xml', data: stylesXml },
    { name: 'docProps/core.xml', data: coreXml },
    { name: 'docProps/app.xml', data: appXml },
    { name: 'customXml/item1.xml', data: customItemXml },
    { name: 'customXml/itemProps1.xml', data: customItemPropsXml },
    { name: 'customXml/_rels/item1.xml.rels', data: customItemRelsXml },
  ]);
}

export function buildMockReviewDocxBlob(reviewPayload = {}) {
  const bytes = buildMockReviewDocxBytes(reviewPayload);
  return new Blob([bytes], {
    type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  });
}
