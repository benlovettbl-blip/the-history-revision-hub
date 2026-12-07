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
    spaceAfter = 50,
    line = 240,
    align = 'left',
    shading = '',
    bottomBorder = '',
    bottomBorderSize = 6,
    keepNext = false,
    pageBreakBefore = false,
  } = opts;
  const pBdr = bottomBorder
    ? `<w:pBdr><w:bottom w:val="single" w:sz="${bottomBorderSize}" w:space="3" w:color="${bottomBorder}"/></w:pBdr>`
    : '';
  const shd = shading ? `<w:shd w:val="clear" w:color="auto" w:fill="${shading}"/>` : '';
  const kn = keepNext ? '<w:keepNext/>' : '';
  const pb = pageBreakBefore ? '<w:pageBreakBefore/>' : '';
  return `<w:p><w:pPr>${pb}${kn}${pBdr}${shd}<w:spacing w:before="${spaceBefore}" w:after="${spaceAfter}" w:line="${line}" w:lineRule="auto"/><w:jc w:val="${align}"/></w:pPr>${runsXml}</w:p>`;
}

export function wCell(innerParagraphsXml, widthDxa, opts = {}) {
  const {
    shading = '',
    vAlign = 'top',
    padTop = 65,
    padBottom = 65,
    padLeft = 100,
    padRight = 100,
    colSpan = 1,
    leftBorder = '',
    leftBorderSize = 24,
    bottomBorder = '',
    bottomBorderSize = 4,
    topBorder = '',
    rightBorder = '',
  } = opts;
  const shd = shading ? `<w:shd w:val="clear" w:color="auto" w:fill="${shading}"/>` : '';
  const span = colSpan > 1 ? `<w:gridSpan w:val="${colSpan}"/>` : '';
  const bdrParts = [];
  if (topBorder) bdrParts.push(`<w:top w:val="single" w:sz="4" w:space="0" w:color="${topBorder}"/>`);
  if (leftBorder) bdrParts.push(`<w:left w:val="single" w:sz="${leftBorderSize}" w:space="0" w:color="${leftBorder}"/>`);
  if (bottomBorder) bdrParts.push(`<w:bottom w:val="single" w:sz="${bottomBorderSize}" w:space="0" w:color="${bottomBorder}"/>`);
  if (rightBorder) bdrParts.push(`<w:right w:val="single" w:sz="4" w:space="0" w:color="${rightBorder}"/>`);
  const tcBorders = bdrParts.length > 0 ? `<w:tcBorders>${bdrParts.join('')}</w:tcBorders>` : '';
  return `<w:tc><w:tcPr><w:tcW w:w="${widthDxa}" w:type="dxa"/>${span}${tcBorders}${shd}<w:tcMar><w:top w:w="${padTop}" w:type="dxa"/><w:bottom w:w="${padBottom}" w:type="dxa"/><w:left w:w="${padLeft}" w:type="dxa"/><w:right w:w="${padRight}" w:type="dxa"/></w:tcMar><w:vAlign w:val="${vAlign}"/></w:tcPr>${innerParagraphsXml}</w:tc>`;
}

export function wRow(cellsXml, opts = {}) {
  const { isHeader = false, cantSplit = true } = opts;
  const trPrParts = [];
  if (cantSplit) trPrParts.push('<w:cantSplit/>');
  if (isHeader) trPrParts.push('<w:tblHeader/>');
  const trPr = trPrParts.length > 0 ? `<w:trPr>${trPrParts.join('')}</w:trPr>` : '';
  return `<w:tr>${trPr}${cellsXml}</w:tr>`;
}

export function wTable(colWidthsDxa, rowsXml, opts = {}) {
  const { borderColor = 'E2E8F0', borderSize = 4, horizontalOnly = false, borderless = false } = opts;
  const gridCols = colWidthsDxa.map((w) => `<w:gridCol w:w="${w}"/>`).join('');
  const totalWidth = colWidthsDxa.reduce((s, w) => s + w, 0);
  let borders;
  if (borderless) {
    borders = `
    <w:tblBorders>
      <w:top w:val="none" w:sz="0" w:space="0" w:color="auto"/>
      <w:left w:val="none" w:sz="0" w:space="0" w:color="auto"/>
      <w:bottom w:val="none" w:sz="0" w:space="0" w:color="auto"/>
      <w:right w:val="none" w:sz="0" w:space="0" w:color="auto"/>
      <w:insideH w:val="none" w:sz="0" w:space="0" w:color="auto"/>
      <w:insideV w:val="none" w:sz="0" w:space="0" w:color="auto"/>
    </w:tblBorders>`;
  } else if (horizontalOnly) {
    borders = `
    <w:tblBorders>
      <w:top w:val="none" w:sz="0" w:space="0" w:color="auto"/>
      <w:left w:val="none" w:sz="0" w:space="0" w:color="auto"/>
      <w:bottom w:val="single" w:sz="${borderSize}" w:space="0" w:color="${borderColor}"/>
      <w:right w:val="none" w:sz="0" w:space="0" w:color="auto"/>
      <w:insideH w:val="single" w:sz="${borderSize}" w:space="0" w:color="${borderColor}"/>
      <w:insideV w:val="none" w:sz="0" w:space="0" w:color="auto"/>
    </w:tblBorders>`;
  } else {
    borders = `
    <w:tblBorders>
      <w:top w:val="single" w:sz="${borderSize}" w:space="0" w:color="${borderColor}"/>
      <w:left w:val="single" w:sz="${borderSize}" w:space="0" w:color="${borderColor}"/>
      <w:bottom w:val="single" w:sz="${borderSize}" w:space="0" w:color="${borderColor}"/>
      <w:right w:val="single" w:sz="${borderSize}" w:space="0" w:color="${borderColor}"/>
      <w:insideH w:val="single" w:sz="${borderSize}" w:space="0" w:color="${borderColor}"/>
      <w:insideV w:val="single" w:sz="${borderSize}" w:space="0" w:color="${borderColor}"/>
    </w:tblBorders>`;
  }
  return `<w:tbl><w:tblPr><w:tblW w:w="${totalWidth}" w:type="dxa"/>${borders}<w:tblLayout w:type="fixed"/></w:tblPr><w:tblGrid>${gridCols}</w:tblGrid>${rowsXml}</w:tbl>`;
}

function stripMarkdown(str) {
  return String(str ?? '')
    .replace(/\*\*([^*]+)\*\*/g, '$1')
    .replace(/\*([^*]+)\*/g, '$1')
    .trim();
}

function pluralMarks(n) {
  const num = Number(n || 0);
  return `${num} mark${num === 1 ? '' : 's'}`;
}

function shortPaperTag(paperShort) {
  const s = String(paperShort || '').trim();
  if (!s) return '';
  if (/Middle East/i.test(s)) return 'Middle East (P2)';
  if (/USA:/i.test(s) || /Conflict at Home/i.test(s)) return 'USA (P3)';
  if (/Weimar/i.test(s)) return 'Weimar & Nazi (P3)';
  if (/Medicine/i.test(s)) return 'Medicine (P1)';
  if (/Crime/i.test(s)) return 'Crime (P1)';
  if (/Warfare/i.test(s)) return 'Warfare (P1)';
  if (/Migrants/i.test(s)) return 'Migrants (P1)';
  if (/Elizabeth/i.test(s)) return 'Elizabeth (P2)';
  if (/Cold War|Superpower/i.test(s)) return 'Cold War (P2)';
  if (/American West/i.test(s)) return 'American West (P2)';
  if (/Henry VIII/i.test(s)) return 'Henry VIII (P2)';
  if (/Richard/i.test(s)) return 'Richard & John (P2)';
  if (/Anglo-Saxon/i.test(s)) return 'Anglo-Saxon (P2)';
  return s.replace(/^Paper \d(?: \(Booklet [BP]\))?\s*\(([^)]+)\)$/i, '$1');
}

function compactKeyTopic(rawTitle) {
  let s = stripMarkdown(rawTitle)
    .replace(/\s*\(Pick Key Topic or add 1-word clue\)\s*/gi, '')
    .replace(/^Key topic\s*(\d+):\s*/i, 'KT$1: ')
    .trim();
  const dashIdx = s.indexOf(' — “');
  if (dashIdx > 0) {
    s = s.slice(0, dashIdx).trim();
  }
  return s || 'General Topic Review';
}

function compactQuestionStem(stem, maxLen = 68) {
  const s = stripMarkdown(stem).replace(/^[“"]|[”"]$/g, '').trim();
  if (!s) return '';
  if (s.length <= maxLen) return s;
  const cut = s.slice(0, maxLen).replace(/\s+\S*$/, '');
  return `${cut || s.slice(0, maxLen - 1)}…`;
}

function shortenLinkLabel(label) {
  const s = stripMarkdown(label);
  if (/^Topic Quiz & Flashcards$/i.test(s)) return 'Quiz & Flashcards';
  if (/^Spec & Mind Map$/i.test(s)) return 'Spec & Mind Map';
  if (/^Grade 9 Model Answer$/i.test(s)) return 'Grade 9 Model';
  if (/^Revise Lessons & Audio$/i.test(s)) return 'Lessons & Audio';
  if (/^Open Hub Topic Quiz$/i.test(s)) return 'Hub Topic Quiz';
  if (/^(?:View|Practise)\s+(?:Grade 9\s+)?(.+?)\s+WAGOLLs$/i.test(s)) {
    const m = s.match(/^(?:View|Practise)\s+(?:Grade 9\s+)?(.+?)\s+WAGOLLs$/i);
    const core = m[1].replace(/\s*&\s*Grade 9/i, '').trim();
    return `${core.length > 22 ? core.slice(0, 21) + '…' : core} WAGOLLs`;
  }
  const cleanRead = s
    .replace(/^Read\s+/i, '')
    .replace(/^Revise\s+/i, '')
    .replace(/\s*\(\+ aftermath below\)/i, '')
    .trim();
  if (cleanRead.length <= 42) return cleanRead;
  const cut = cleanRead.slice(0, 42).replace(/\s+\S*$/, '').replace(/[\s,&:–-]+$/, '');
  return `${cut || cleanRead.slice(0, 40)}…`;
}

function shortenFixRule(rule, maxLen = 115) {
  const s = stripMarkdown(rule);
  if (/Protect ~34 mins at the end!.*Interpretation 2/i.test(s)) {
    return 'Protect ~34 mins: quote & weigh BOTH interpretations using own knowledge, then give a clear verdict.';
  }
  if (/Do not just describe X: prove WHY X mattered/i.test(s)) {
    return 'Do not just describe X: prove WHY X mattered for Y and end every paragraph with a mini-judgement.';
  }
  if (/Write 3 paragraphs \(2 stimulus \+ 1 own factor/i.test(s)) {
    return 'Write 3 paragraphs (2 stimulus + 1 own factor — 2 caps at 8/12) with a mini-judgement on each.';
  }
  if (/State one clear consequence, add specific aftermath/i.test(s)) {
    return 'State 1 clear consequence, add specific aftermath facts, and explain how the event caused it.';
  }
  if (/Show they gave weight to different sources/i.test(s)) {
    return 'Pair Interpretation 1 with Source B/C and Interpretation 2 with the other to prove different emphasis.';
  }
  if (/Evaluate Content \(inference\) \+ Provenance/i.test(s)) {
    return 'Weigh Content + Provenance (who/when/why) + Own Knowledge for BOTH Source B and C (never compare).';
  }
  if (/Pick ONLY 2 of 3 options, protect 55 mins/i.test(s)) {
    return 'Pick 2 of 3 options, guard 55 mins for this booklet, and prove why X mattered specifically for Y.';
  }
  if (/For 7–8\/8, sharpen the turning-point mechanism/i.test(s)) {
    return 'Prove WHY Stage 1 forced Stage 2 and Stage 3 (turning-point mechanism, not just “consequently”).';
  }
  if (/For 14–16\/16 \(\+4 SPaG\), interrogate each historian/i.test(s)) {
    return 'Interrogate each historian’s emphasis, framing, and evidence across BOTH views for a criteria-led verdict.';
  }
  if (/For 7–8\/8, show two distinct ways X shaped Y/i.test(s)) {
    return 'Show 2 distinct ways X shaped Y (short- vs longer-term) and tie every final line back to “for Y”.';
  }
  if (/For 11–12\/12, build explicit causal links/i.test(s)) {
    return 'Build explicit causal links between your 3 factors and weigh which was the main driver.';
  }
  if (s.length <= maxLen) return s;
  const cut = s.slice(0, maxLen).replace(/\s+\S*$/, '').replace(/[\s,&:–-]+$/, '');
  return `${cut || s.slice(0, maxLen - 1)}…`;
}

function shortenReasonLabel(label) {
  const s = stripMarkdown(label);
  if (/Didn[’']t know (?:the |enough )?(?:precise names, dates, or )?facts/i.test(s)) return 'Topic facts gap — needs revision';
  if (/Didn[’']t wrap up each paragraph with a mini-judgement/i.test(s)) return 'Missing mini-judgement back to question';
  if (/Stuck to the 2 bullet points/i.test(s)) return 'No 3rd own-knowledge point (capped at 8/12)';
  if (/Described X instead of proving WHY it mattered/i.test(s)) return 'Described event instead of proving importance for Y';
  if (/Described the event itself instead of what happened AFTER/i.test(s)) return 'Described event instead of its aftermath/consequence';
  if (/Wrote a plain story/i.test(s)) return 'Narrative lacked causal links (“consequently / triggered”)';
  if (/Didn[’']t go beyond the 2 stimulus bullets/i.test(s)) return 'Missing 3rd own-knowledge step';
  if (/Got events out of order/i.test(s)) return 'Chronology error / drifted outside dates';
  if (/normal own-knowledge essay without quoting/i.test(s)) return 'No quotes/evaluation of interpretations (AO4 cap)';
  if (/Quoted the interpretations, but lacked specific own knowledge/i.test(s)) return 'Quoted interpretations, lacked own knowledge to test them';
  if (/Weak or rushed final judgement/i.test(s)) return 'Weak or rushed final verdict';
  if (/Copied\/paraphrased Source A/i.test(s)) return 'Copied source instead of inferring';
  if (/Repeated the same inference twice/i.test(s)) return 'Repeated the same inference twice';
  if (/Didn[’']t know how to start \/ left blank/i.test(s)) return 'Left blank / unsure how to start';
  if (/Dismissed a source as “?biased”?/i.test(s)) return 'Dismissed source as “biased” instead of weighing utility';
  if (/own contextual knowledge to test the sources/i.test(s)) return 'Needed own knowledge to test source claims';
  if (/Provenance point was slightly generic/i.test(s)) return 'Provenance slightly generic — tie to enquiry focus';
  if (/link Interpretations 1 & 2 to Sources B & C/i.test(s)) return 'Did not link Interpretations 1 & 2 to Sources B & C';
  if (/Ran out of time \(spent over 55 mins/i.test(s)) return 'Ran out of time (over 55 mins on other booklet)';
  if (/Ran short of time/i.test(s)) return 'Ran short of time';
  return s.length > 72 ? `${s.slice(0, 70).replace(/\s+\S*$/, '')}…` : s;
}

function scoreColorHex(scoreTotal, maxTotal, entered) {
  if (!entered || !maxTotal) return '64748B';
  const ratio = scoreTotal / maxTotal;
  if (ratio >= 0.75) return '047857';
  if (ratio >= 0.5) return 'B45309';
  return 'B91C1C';
}

function shortenSessionTitle(rawTitle) {
  const s = stripMarkdown(rawTitle)
    .replace(/\s*\(Pick Key Topic or add 1-word clue\)\s*/gi, '')
    .replace(/Paper \d(?: \(Booklet [BP]\))?\s*\(([^)]+)\)/gi, (_, inner) => shortPaperTag(inner));
  const m = s.match(/^([^:]+:\s*)(.+)$/);
  if (!m) return compactKeyTopic(s);
  return `${m[1]}${compactKeyTopic(m[2])}`;
}

function cleanHabitTakeaway(revisionUpgrades = {}) {
  const rawHead = stripMarkdown(revisionUpgrades.headline || '');
  const firstTip = Array.isArray(revisionUpgrades.tips) ? revisionUpgrades.tips[0] : null;
  const cleanHead = rawHead.replace(/\s*\([^)]*\d{4}[^)]*\)/g, '').replace(/:$/, '.');
  if (firstTip) {
    const shortTitle = stripMarkdown(firstTip.title || '').replace(/\s*\([^)]*\)$/, '');
    if (/cram/i.test(cleanHead)) {
      return `Swap cramming for ${shortTitle} (3 × 20m spaced bursts).`;
    }
    if (/no revision|start small/i.test(cleanHead)) {
      return `Start small: 15 mins of ${shortTitle} beats re-reading.`;
    }
    return `Next upgrade: add ${shortTitle} to lock facts into memory.`;
  }
  return cleanHead || 'Use short, closed-book retrieval sessions spaced across the week.';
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

  const PAGE_W = 10540; // A4 (11906) - 2*683 margins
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

  const wHyperlink = (label, url, sizeHalfPts = 17) => {
    const cleanLabel = stripMarkdown(label);
    const rId = registerLink(url);
    if (!rId) return wRun(cleanLabel, { sizeHalfPts, color: '1D4ED8' });
    return `<w:hyperlink r:id="${rId}" w:history="1">${wRun(cleanLabel, {
      rStyle: 'Hyperlink',
      bold: true,
      underline: true,
      sizeHalfPts,
      color: '1D4ED8',
    })}</w:hyperlink>`;
  };

  const sectionHeading = (title, accentColor = '1E3A8A', opts = {}) =>
    wPara(
      wRun(title, { bold: true, sizeHalfPts: 19, color: accentColor }),
      {
        spaceBefore: opts.pageBreakBefore ? 0 : 120,
        spaceAfter: 55,
        bottomBorder: accentColor === '065F46' ? 'A7F3D0' : 'CBD5E1',
        bottomBorderSize: 6,
        keepNext: true,
        pageBreakBefore: Boolean(opts.pageBreakBefore),
      },
    );

  const dateLabel =
    reviewPayload.dateLabel ||
    new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
  const habitParts = Array.isArray(pupil.revisionHabits) ? [...pupil.revisionHabits] : [];
  if (pupil.revisionHabitOther) {
    habitParts.push(`Other: ${pupil.revisionHabitOther}`);
  }
  const habitsText = habitParts.length > 0 ? habitParts.join(' · ') : 'Not recorded';

  const bodyParts = [];

  // ── PAGE 1: VISUAL DASHBOARD & ACTION PLAN ─────────────────────────────────
  // Clean 2-cell Masthead Banner (Brand left, Subtitle right)
  const bannerRow = wRow(
    wCell(
      wPara(
        wRun('THE HISTORY REVISION HUB', { bold: true, sizeHalfPts: 22, color: 'FFFFFF' }),
        { spaceAfter: 0 },
      ),
      5640,
      { shading: '0F172A', vAlign: 'center', padTop: 95, padBottom: 95, padLeft: 140, padRight: 80 },
    ) +
      wCell(
        wPara(
          wRun('GCSE Edexcel (1HI0) · Mock Review & Action Plan', {
            sizeHalfPts: 18,
            color: 'CBD5E1',
          }),
          { align: 'right', spaceAfter: 0 },
        ),
        4900,
        { shading: '0F172A', vAlign: 'center', padTop: 95, padBottom: 95, padLeft: 80, padRight: 140 },
      ),
  );
  bodyParts.push(wTable([5640, 4900], bannerRow, { borderless: true }));

  // Compact Pupil Meta Strip (horizontal hairline only, clean scannable labels)
  const bandShort = coachingBand?.label
    ? coachingBand.label.replace(/\s+Playbook$/i, '')
    : '—';
  const metaRows = [
    wRow(
      wCell(
        wPara(
          wRun('Pupil  ', { bold: true, sizeHalfPts: 16, color: '64748B' }) +
            wRun(pupil.name || 'Not entered', { bold: true, sizeHalfPts: 18, color: '0F172A' }),
          { spaceAfter: 0 },
        ),
        2700,
        { shading: 'F8FAFC', padTop: 55, padBottom: 55 },
      ) +
        wCell(
          wPara(
            wRun('Class  ', { bold: true, sizeHalfPts: 16, color: '64748B' }) +
              wRun(pupil.className || '—', { bold: true, sizeHalfPts: 18, color: '0F172A' }),
            { spaceAfter: 0 },
          ),
          1640,
          { shading: 'F8FAFC', padTop: 55, padBottom: 55 },
        ) +
        wCell(
          wPara(
            wRun('Target  ', { bold: true, sizeHalfPts: 16, color: '64748B' }) +
              wRun(pupil.targetGrade ? `Grade ${pupil.targetGrade}` : '—', { bold: true, sizeHalfPts: 18, color: '0F172A' }),
            { spaceAfter: 0 },
          ),
          1660,
          { shading: 'F8FAFC', padTop: 55, padBottom: 55 },
        ) +
        wCell(
          wPara(
            wRun('Date  ', { bold: true, sizeHalfPts: 16, color: '64748B' }) +
              wRun(dateLabel, { sizeHalfPts: 17, color: '334155' }),
            { spaceAfter: 0 },
          ),
          1740,
          { shading: 'F8FAFC', padTop: 55, padBottom: 55 },
        ) +
        wCell(
          wPara(
            wRun(bandShort, { bold: true, sizeHalfPts: 16, color: '1E3A8A' }),
            { align: 'right', spaceAfter: 0 },
          ),
          2800,
          { shading: 'EFF6FF', padTop: 55, padBottom: 55 },
        ),
    ),
    wRow(
      wCell(
        wPara(
          wRun('How I Revised: ', { bold: true, sizeHalfPts: 16, color: '64748B' }) +
            wRun(habitsText, { sizeHalfPts: 16, color: '334155' }),
          { spaceAfter: 0 },
        ),
        PAGE_W,
        { colSpan: 5, shading: 'FFFFFF', padTop: 45, padBottom: 50 },
      ),
    ),
  ].join('');
  bodyParts.push(wTable([2700, 1640, 1660, 1740, 2800], metaRows, { horizontalOnly: true, borderColor: 'E2E8F0' }));

  // ── 1. SCORE & STRENGTHS SNAPSHOT ──────────────────────────────────────────
  bodyParts.push(sectionHeading('1. SCORE & STRENGTHS SNAPSHOT', '1E3A8A'));

  const summaryHeader = wRow(
    wCell(wPara(wRun('EXAM PAPER', { bold: true, sizeHalfPts: 15, color: '475569' }), { spaceAfter: 0 }), 7040, {
      shading: 'F1F5F9',
      padTop: 45,
      padBottom: 45,
    }) +
      wCell(wPara(wRun('SCORE', { bold: true, sizeHalfPts: 15, color: '475569' }), { align: 'center', spaceAfter: 0 }), 1750, {
        shading: 'F1F5F9',
        padTop: 45,
        padBottom: 45,
      }) +
      wCell(wPara(wRun('%', { bold: true, sizeHalfPts: 15, color: '475569' }), { align: 'center', spaceAfter: 0 }), 1750, {
        shading: 'F1F5F9',
        padTop: 45,
        padBottom: 45,
      }),
    { isHeader: true },
  );

  const paperRows = papers
    .map((p) => {
      const pctCol = scoreColorHex(p.score, p.maxMarks, true);
      return wRow(
        wCell(
          wPara(
            wRun(`${p.paperLabel} `, { bold: true, sizeHalfPts: 17, color: '0F172A' }) +
              wRun(`(${p.optionCode}) — ${p.shortTitle}`, { sizeHalfPts: 17, color: '334155' }),
            { spaceAfter: 0 },
          ),
          7040,
          { shading: 'FFFFFF', padTop: 50, padBottom: 50 },
        ) +
          wCell(
            wPara(wRun(`${p.score} / ${p.maxMarks}`, { bold: true, sizeHalfPts: 17, color: '0F172A' }), {
              align: 'center',
              spaceAfter: 0,
            }),
            1750,
            { shading: 'FFFFFF', padTop: 50, padBottom: 50 },
          ) +
          wCell(
            wPara(wRun(`${p.pct}%`, { bold: true, sizeHalfPts: 17, color: pctCol }), {
              align: 'center',
              spaceAfter: 0,
            }),
            1750,
            { shading: 'FFFFFF', padTop: 50, padBottom: 50 },
          ),
      );
    })
    .join('');

  const lowerGradeLine =
    summary.lowerGrade && summary.marksAboveLowerGrade > 0
      ? `  ·  ${pluralMarks(summary.marksAboveLowerGrade)} above Grade ${summary.lowerGrade}`
      : '';
  const nextGradeLine =
    (summary.marksToNextGrade
      ? `${pluralMarks(summary.marksToNextGrade)} to Grade ${summary.nextGrade}`
      : 'Top Grade 9 band') + lowerGradeLine;
  const deltaSuffix = summary.mockDelta
    ? `  ·  ${summary.mockDelta.diff >= 0 ? '+' : ''}${summary.mockDelta.diff} vs ${summary.mockDelta.prevDate}`
    : '';

  const summaryFooterRow = wRow(
    wCell(
      wPara(
        wRun('OVERALL  ', { bold: true, sizeHalfPts: 18, color: '0F172A' }) +
          wRun(`Indicative Grade ${summary.indicativeGrade ?? 'U'}  ·  ${nextGradeLine}${deltaSuffix}`, {
            bold: true,
            sizeHalfPts: 17,
            color: '1D4ED8',
          }),
        { spaceAfter: 0 },
      ),
      7040,
      { shading: 'EFF6FF', padTop: 60, padBottom: 60 },
    ) +
      wCell(
        wPara(wRun(`${summary.totalScore ?? 0} / ${summary.totalMax ?? 0}`, { bold: true, sizeHalfPts: 18, color: '0F172A' }), {
          align: 'center',
          spaceAfter: 0,
        }),
        1750,
        { shading: 'EFF6FF', padTop: 60, padBottom: 60 },
      ) +
      wCell(
        wPara(wRun(`${summary.overallPct ?? 0}%`, { bold: true, sizeHalfPts: 18, color: '1E3A8A' }), {
          align: 'center',
          spaceAfter: 0,
        }),
        1750,
        { shading: 'EFF6FF', padTop: 60, padBottom: 60 },
      ),
  );

  bodyParts.push(
    wTable([7040, 1750, 1750], summaryHeader + paperRows + summaryFooterRow, {
      horizontalOnly: true,
      borderColor: 'CBD5E1',
    }),
  );

  // Two Side-by-Side Callout Cards: Left = Banked Strengths | Right = Patterns & Habit Upgrade
  const pc = summary.patternCounts || { K: 0, T: 0, P: 0, flaggedQuestions: 0 };
  const leftCardParas = [
    wPara(wRun('WHAT YOU ALREADY BANKED', { bold: true, sizeHalfPts: 15, color: '047857' }), { spaceAfter: 35 }),
  ];
  if (strengths.length > 0) {
    strengths.slice(0, 4).forEach((s, i) => {
      leftCardParas.push(
        wPara(
          wRun(`✓ ${shortPaperTag(s.paperShort)} · ${s.qLabel}: `, { bold: true, sizeHalfPts: 16, color: '0F172A' }) +
            wRun(`${s.scoreLabel} (${s.pct}%)`, { bold: true, sizeHalfPts: 16, color: '047857' }),
          { spaceAfter: i === Math.min(strengths.length, 4) - 1 ? 0 : 20, line: 225 },
        ),
      );
    });
  } else {
    leftCardParas.push(
      wPara(wRun('Enter scores to highlight your strongest questions.', { italic: true, sizeHalfPts: 16, color: '64748B' }), {
        spaceAfter: 0,
      }),
    );
  }

  const qShort = (n) => `${n} Q${n === 1 ? '' : 's'}`;
  const habitSummaryLine = cleanHabitTakeaway(revisionUpgrades);
  const rightCardParas = [
    wPara(wRun('PATTERNS & REVISION FOCUS', { bold: true, sizeHalfPts: 15, color: '1E3A8A' }), { spaceAfter: 35 }),
    wPara(
      wRun('Flagged gaps: ', { bold: true, sizeHalfPts: 16, color: '475569' }) +
        wRun(
          pc.flaggedQuestions > 0
            ? `Facts (${qShort(pc.K)})  ·  Craft (${qShort(pc.T)})  ·  Timing (${qShort(pc.P)})`
            : 'No error tags ticked yet',
          { bold: true, sizeHalfPts: 16, color: '0F172A' },
        ),
      { spaceAfter: 30, line: 225 },
    ),
    wPara(
      wRun('Habit fix: ', { bold: true, sizeHalfPts: 16, color: '475569' }) +
        wRun(habitSummaryLine, { sizeHalfPts: 16, color: '334155' }),
      { spaceAfter: 0, line: 225 },
    ),
  ];

  bodyParts.push(wPara('', { spaceBefore: 0, spaceAfter: 40, line: 120 }));
  const cardsRow = wRow(
    wCell(leftCardParas.join(''), 5190, {
      shading: 'F0FDF4',
      leftBorder: '059669',
      leftBorderSize: 20,
      padTop: 65,
      padBottom: 65,
      padLeft: 120,
      padRight: 100,
    }) +
      wCell(wPara('', { spaceAfter: 0 }), 160, { padTop: 0, padBottom: 0, padLeft: 0, padRight: 0 }) +
      wCell(rightCardParas.join(''), 5190, {
        shading: 'F8FAFC',
        leftBorder: '1E3A8A',
        leftBorderSize: 20,
        padTop: 65,
        padBottom: 65,
        padLeft: 120,
        padRight: 100,
      }),
  );
  bodyParts.push(wTable([5190, 160, 5190], cardsRow, { borderless: true }));

  // ── 2. IMMEDIATE 15-MINUTE GREEN-PEN FIX ───────────────────────────────────
  if (greenPenFix.prompt) {
    const gp = greenPenFix.prompt;
    bodyParts.push(sectionHeading('2. IMMEDIATE 15-MINUTE GREEN-PEN FIX', '065F46'));

    const gpShortTitle = `${shortPaperTag(gp.paperShort || gp.title)} · ${gp.qLabel || ''}`.replace(/^\s*·\s*|\s*·\s*$/g, '');
    const gpLinkXml = gp.practiceUrl
      ? wRun('   →  ', { sizeHalfPts: 16, color: '64748B' }) +
        wHyperlink(shortenLinkLabel(gp.practiceLabel || 'Open Grade 9 WAGOLL'), gp.practiceUrl, 16)
      : '';
    const gpRespTrimmed = String(greenPenFix.response || '').trim();
    const gpStatusText = greenPenFix.completed ? '  [Completed ✓]' : '';
    const cleanInstruction = stripMarkdown(gp.instruction || '').replace(
      /Paper \d(?: \(Booklet [BP]\))?\s*\(([^)]+)\)/gi,
      (_, inner) => shortPaperTag(inner),
    );

    const gpInner = [
      wPara(
        wRun(`Target: ${gpShortTitle} (${gp.scoreLabel})${gpStatusText}`, {
          bold: true,
          sizeHalfPts: 17,
          color: '065F46',
        }) + gpLinkXml,
        { spaceAfter: 25 },
      ),
      wPara(wRun(cleanInstruction, { sizeHalfPts: 17, color: '0F172A' }), { spaceAfter: 45, line: 230 }),
    ];

    if (gpRespTrimmed) {
      gpInner.push(
        wPara(
          wRun('My Green-Pen Rewrite: ', { bold: true, sizeHalfPts: 16, color: '065F46' }) +
            wRun(gpRespTrimmed, { sizeHalfPts: 17, color: '1E293B' }),
          { spaceAfter: 0 },
        ),
      );
    } else {
      gpInner.push(
        wPara(wRun('My Green-Pen Rewrite:', { bold: true, sizeHalfPts: 16, color: '065F46' }), {
          spaceAfter: 20,
          bottomBorder: '94A3B8',
          bottomBorderSize: 4,
        }),
        wPara(wRun(' ', { sizeHalfPts: 16 }), {
          spaceBefore: 130,
          spaceAfter: 20,
          bottomBorder: '94A3B8',
          bottomBorderSize: 4,
        }),
        wPara(wRun(' ', { sizeHalfPts: 16 }), {
          spaceBefore: 130,
          spaceAfter: 0,
          bottomBorder: '94A3B8',
          bottomBorderSize: 4,
        }),
      );
    }

    bodyParts.push(
      wTable(
        [PAGE_W],
        wRow(
          wCell(gpInner.join(''), PAGE_W, {
            shading: 'ECFDF5',
            leftBorder: '059669',
            leftBorderSize: 24,
            padTop: 70,
            padBottom: 75,
            padLeft: 140,
            padRight: 120,
          }),
        ),
        { borderless: true },
      ),
    );
  }

  // ── 3. NEXT 3 × 20-MINUTE REVISION SESSIONS ────────────────────────────────
  if (revisionSessions.length > 0) {
    bodyParts.push(sectionHeading('3. YOUR NEXT 3 × 20-MINUTE REVISION SESSIONS', '1E3A8A'));

    const sessHeader = wRow(
      wCell(wPara(wRun('SESSION', { bold: true, sizeHalfPts: 15, color: '475569' }), { spaceAfter: 0 }), 1940, {
        shading: 'F1F5F9',
        padTop: 45,
        padBottom: 45,
      }) +
        wCell(wPara(wRun('FOCUS & 20-MINUTE ROUTINE', { bold: true, sizeHalfPts: 15, color: '475569' }), { spaceAfter: 0 }), 5700, {
          shading: 'F1F5F9',
          padTop: 45,
          padBottom: 45,
        }) +
        wCell(wPara(wRun('HUB LINKS', { bold: true, sizeHalfPts: 15, color: '475569' }), { spaceAfter: 0 }), 2900, {
          shading: 'F1F5F9',
          padTop: 45,
          padBottom: 45,
        }),
      { isHeader: true },
    );

    const sessRows = revisionSessions
      .map((sess, i) => {
        const bg = i % 2 === 0 ? 'FFFFFF' : 'F8FAFC';
        const isDone = Boolean(sessionChecks[i]);
        const badgeClean = String(sess.badge || `Session ${i + 1}`)
          .replace(/\s*•\s*20 mins/i, '')
          .trim();
        const linkParas = (sess.links || []).slice(0, 2).map((lnk, li, arr) =>
          wPara(wHyperlink(`${shortenLinkLabel(lnk.label)} →`, lnk.url, 15), {
            spaceAfter: li === arr.length - 1 ? 0 : 20,
            line: 220,
          }),
        );
        return wRow(
          wCell(
            wPara(
              wRun(`${isDone ? '☑ ' : '☐ '}${badgeClean}`, {
                bold: true,
                sizeHalfPts: 16,
                color: isDone ? '047857' : '0F172A',
              }),
              { spaceAfter: 15 },
            ) + wPara(wRun('20 mins', { sizeHalfPts: 15, color: '64748B' }), { spaceAfter: 0 }),
            1940,
            { shading: bg, padTop: 55, padBottom: 55 },
          ) +
            wCell(
              wPara(wRun(shortenSessionTitle(sess.title), { bold: true, sizeHalfPts: 16, color: '0F172A' }), {
                spaceAfter: 20,
                line: 225,
              }) +
                wPara(wRun(stripMarkdown(sess.steps), { sizeHalfPts: 15, color: '475569' }), {
                  spaceAfter: 0,
                  line: 220,
                }),
              5700,
              { shading: bg, padTop: 55, padBottom: 55 },
            ) +
            wCell(
              linkParas.join('') ||
                wPara(wRun('See targets below', { italic: true, sizeHalfPts: 15, color: '64748B' }), { spaceAfter: 0 }),
              2900,
              { shading: bg, padTop: 55, padBottom: 55 },
            ),
        );
      })
      .join('');

    bodyParts.push(
      wTable([1940, 5700, 2900], sessHeader + sessRows, { horizontalOnly: true, borderColor: 'E2E8F0' }),
    );
  }

  // ── 4. PRIORITY TARGETS & QUICK LINKS (COMPACT 2-COLUMN CHEAT-SHEET) ───────
  if (topTopics.length > 0 || topSkills.length > 0 || grade79Guidance.length > 0) {
    bodyParts.push(sectionHeading('4. PRIORITY TOPICS & EXAM-CRAFT QUICK LINKS', '1E3A8A'));

    const topicColParas = [
      wPara(wRun('TOP TOPICS TO KNOWLEDGE UP', { bold: true, sizeHalfPts: 15, color: '1E3A8A' }), { spaceAfter: 35 }),
    ];
    if (topTopics.length > 0) {
      topTopics.slice(0, 3).forEach((t, idx) => {
        const linksInline = (t.links || [])
          .slice(0, 2)
          .map((lnk) => wHyperlink(shortenLinkLabel(lnk.label), lnk.url, 15))
          .join(wRun('  ·  ', { sizeHalfPts: 15, color: '94A3B8' }));
        topicColParas.push(
          wPara(
            wRun(`${idx + 1}. ${shortPaperTag(t.paperShort)} · ${compactKeyTopic(t.keyTopicTitle)} `, {
              bold: true,
              sizeHalfPts: 16,
              color: '0F172A',
            }) + wRun(`(-${t.lostMarks}m)`, { bold: true, sizeHalfPts: 15, color: 'B91C1C' }),
            { spaceAfter: 15, line: 220 },
          ),
        );
        if (linksInline) {
          topicColParas.push(
            wPara(wRun('→ ', { sizeHalfPts: 15, color: '64748B' }) + linksInline, {
              spaceAfter: idx === Math.min(topTopics.length, 3) - 1 ? 0 : 40,
              line: 215,
            }),
          );
        }
      });
    } else {
      topicColParas.push(
        wPara(wRun('No major topic gaps flagged.', { italic: true, sizeHalfPts: 16, color: '64748B' }), { spaceAfter: 0 }),
      );
    }

    const skillColParas = [
      wPara(wRun('TOP EXAM-CRAFT RULES', { bold: true, sizeHalfPts: 15, color: 'B45309' }), { spaceAfter: 35 }),
    ];
    if (topSkills.length > 0) {
      topSkills.slice(0, 3).forEach((s, idx) => {
        const linkBit = s.practiceUrl
          ? wRun('  ', { sizeHalfPts: 15 }) + wHyperlink('WAGOLLs →', s.practiceUrl, 15)
          : '';
        skillColParas.push(
          wPara(
            wRun(`${idx + 1}. ${shortPaperTag(s.paperShort)} · ${s.qLabel} `, {
              bold: true,
              sizeHalfPts: 16,
              color: '0F172A',
            }) + wRun(`(-${s.lostMarks}m)`, { bold: true, sizeHalfPts: 15, color: 'B45309' }),
            { spaceAfter: 15, line: 220 },
          ),
          wPara(wRun(shortenFixRule(s.fixRule, 108), { sizeHalfPts: 15, color: '334155' }) + linkBit, {
            spaceAfter: idx === Math.min(topSkills.length, 3) - 1 ? 0 : 38,
            line: 215,
          }),
        );
      });
    } else {
      skillColParas.push(
        wPara(wRun('Strong technique across papers.', { italic: true, sizeHalfPts: 16, color: '64748B' }), { spaceAfter: 0 }),
      );
    }

    const targetsRow = wRow(
      wCell(topicColParas.join(''), 5190, {
        shading: 'F8FAFC',
        leftBorder: '1D4ED8',
        leftBorderSize: 16,
        padTop: 60,
        padBottom: 60,
        padLeft: 110,
        padRight: 95,
      }) +
        wCell(wPara('', { spaceAfter: 0 }), 160, { padTop: 0, padBottom: 0, padLeft: 0, padRight: 0 }) +
        wCell(skillColParas.join(''), 5190, {
          shading: 'FFFBEB',
          leftBorder: 'D97706',
          leftBorderSize: 16,
          padTop: 60,
          padBottom: 60,
          padLeft: 110,
          padRight: 95,
        }),
    );
    bodyParts.push(wTable([5190, 160, 5190], targetsRow, { borderless: true }));

    // Compact SPaG or Grade 7-9 Fine-Margin Strip (1 compact card only when relevant)
    if (spagGuidance) {
      bodyParts.push(wPara('', { spaceBefore: 0, spaceAfter: 35, line: 100 }));
      bodyParts.push(
        wTable(
          [PAGE_W],
          wRow(
            wCell(
              wPara(
                wRun(`SPaG Quick Gain (${spagGuidance.qLabel}): `, { bold: true, sizeHalfPts: 16, color: '5B21B6' }) +
                  wRun(stripMarkdown(spagGuidance.tip), { sizeHalfPts: 16, color: '334155' }),
                { spaceAfter: 0 },
              ),
              PAGE_W,
              { shading: 'F5F3FF', leftBorder: '7C3AED', leftBorderSize: 18, padTop: 50, padBottom: 50, padLeft: 110 },
            ),
          ),
          { borderless: true },
        ),
      );
    }

    if (grade79Guidance.length > 0) {
      bodyParts.push(wPara('', { spaceBefore: 0, spaceAfter: 35, line: 100 }));
      const g79Paras = [
        wPara(wRun('GRADE 7–9 FINE-MARGIN POLISH', { bold: true, sizeHalfPts: 15, color: '5B21B6' }), { spaceAfter: 25 }),
      ];
      grade79Guidance.slice(0, 2).forEach((g, idx) => {
        const wagollBit = g.wagollUrl
          ? wRun('  ', { sizeHalfPts: 15 }) + wHyperlink('Grade 9 WAGOLL →', g.wagollUrl, 15)
          : '';
        g79Paras.push(
          wPara(
            wRun(`${shortPaperTag(g.paperShort)} · ${g.qLabel} (${g.scoreLabel}): `, {
              bold: true,
              sizeHalfPts: 16,
              color: '0F172A',
            }) +
              wRun(shortenFixRule(g.tip, 130), { sizeHalfPts: 15, color: '334155' }) +
              wagollBit,
            { spaceAfter: idx === Math.min(grade79Guidance.length, 2) - 1 ? 0 : 25, line: 220 },
          ),
        );
      });
      bodyParts.push(
        wTable(
          [PAGE_W],
          wRow(
            wCell(g79Paras.join(''), PAGE_W, {
              shading: 'F5F3FF',
              leftBorder: '7C3AED',
              leftBorderSize: 18,
              padTop: 55,
              padBottom: 55,
              padLeft: 110,
            }),
          ),
          { borderless: true },
        ),
      );
    }
  }

  // ── PAGE 2: CLEAN QUESTION-BY-QUESTION BREAKDOWN ───────────────────────────
  bodyParts.push(sectionHeading('5. QUESTION-BY-QUESTION BREAKDOWN', '1E3A8A', { pageBreakBefore: true }));

  for (const paper of papers) {
    const pColor = scoreColorHex(paper.score, paper.maxMarks, true);
    const paperBanner = wRow(
      wCell(
        wPara(
          wRun(`${paper.paperLabel} (${paper.optionCode}) · ${paper.shortTitle}`, {
            bold: true,
            sizeHalfPts: 17,
            color: '0F172A',
          }),
          { spaceAfter: 0 },
        ),
        7840,
        { shading: 'F1F5F9', padTop: 50, padBottom: 50, padLeft: 100 },
      ) +
        wCell(
          wPara(
            wRun(`${paper.score} / ${paper.maxMarks}  (${paper.pct}%)`, {
              bold: true,
              sizeHalfPts: 17,
              color: pColor,
            }),
            { align: 'right', spaceAfter: 0 },
          ),
          2700,
          { shading: 'F1F5F9', padTop: 50, padBottom: 50, padRight: 100 },
        ),
    );
    bodyParts.push(wTable([7840, 2700], paperBanner, { borderless: true }));

    const qHeader = wRow(
      wCell(wPara(wRun('QUESTION', { bold: true, sizeHalfPts: 14, color: '64748B' }), { spaceAfter: 0 }), 1900, {
        shading: 'FFFFFF',
        bottomBorder: 'CBD5E1',
        bottomBorderSize: 6,
        padTop: 40,
        padBottom: 40,
      }) +
        wCell(wPara(wRun('MARK', { bold: true, sizeHalfPts: 14, color: '64748B' }), { align: 'center', spaceAfter: 0 }), 1140, {
          shading: 'FFFFFF',
          bottomBorder: 'CBD5E1',
          bottomBorderSize: 6,
          padTop: 40,
          padBottom: 40,
        }) +
        wCell(wPara(wRun('TOPIC', { bold: true, sizeHalfPts: 14, color: '64748B' }), { spaceAfter: 0 }), 2900, {
          shading: 'FFFFFF',
          bottomBorder: 'CBD5E1',
          bottomBorderSize: 6,
          padTop: 40,
          padBottom: 40,
        }) +
        wCell(wPara(wRun('KEY TAKEAWAY & NOTE', { bold: true, sizeHalfPts: 14, color: '64748B' }), { spaceAfter: 0 }), 4600, {
          shading: 'FFFFFF',
          bottomBorder: 'CBD5E1',
          bottomBorderSize: 6,
          padTop: 40,
          padBottom: 40,
        }),
      { isHeader: true },
    );

    const qRows = (paper.questions || [])
      .map((q, idx) => {
        const bg = idx % 2 === 0 ? 'FFFFFF' : 'F8FAFC';
        const catNames = { K: 'Facts', T: 'Craft', P: 'Timing' };
        const catColors = { K: 'B91C1C', T: 'B45309', P: '1D4ED8' };
        const reasonList = Array.isArray(q.selectedReasons) ? q.selectedReasons : [];
        const diagParagraphs = [];

        reasonList.forEach((r, ri) => {
          const catLabel = catNames[r.cat] || r.cat || 'Gap';
          const catCol = catColors[r.cat] || '475569';
          const isLast = ri === reasonList.length - 1 && !q.note;
          diagParagraphs.push(
            wPara(
              wRun(`${catLabel}: `, { bold: true, sizeHalfPts: 15, color: catCol }) +
                wRun(shortenReasonLabel(r.label), { sizeHalfPts: 15, color: '1E293B' }),
              { spaceAfter: isLast ? 0 : 18, line: 215 },
            ),
          );
        });

        if (q.note) {
          diagParagraphs.push(
            wPara(
              wRun('Note: ', { bold: true, italic: true, sizeHalfPts: 15, color: '475569' }) +
                wRun(stripMarkdown(q.note), { italic: true, sizeHalfPts: 15, color: '475569' }),
              { spaceAfter: 0, line: 215 },
            ),
          );
        }

        const fallbackDiag =
          diagParagraphs.join('') ||
          wPara(
            wRun(
              q.notAttempted
                ? 'Left blank (0)'
                : q.entered && q.lostMarks === 0
                  ? '✓ Full marks'
                  : q.entered
                    ? 'No gap tagged'
                    : 'Score not entered',
              {
                italic: !(q.entered && q.lostMarks === 0),
                bold: Boolean(q.entered && q.lostMarks === 0),
                sizeHalfPts: 15,
                color: q.entered && q.lostMarks === 0 ? '047857' : '94A3B8',
              },
            ),
            { spaceAfter: 0 },
          );

        const rowTotal = Number(q.score || 0) + (typeof q.spagScore === 'number' ? q.spagScore : 0);
        const rowMax = Number(q.maxMarks || 0) + Number(q.spagMax || 0);
        const mColor = scoreColorHex(rowTotal, rowMax, q.entered);

        const markParas = q.notAttempted
          ? [wPara(wRun(`0/${q.maxMarks}`, { bold: true, sizeHalfPts: 16, color: 'B91C1C' }), { align: 'center', spaceAfter: 0 })]
          : typeof q.spagScore === 'number'
            ? [
                wPara(wRun(`${q.score}/${q.maxMarks}`, { bold: true, sizeHalfPts: 16, color: mColor }), {
                  align: 'center',
                  spaceAfter: 10,
                }),
                wPara(wRun(`+${q.spagScore}/${q.spagMax} SPaG`, { sizeHalfPts: 13, color: '64748B' }), {
                  align: 'center',
                  spaceAfter: 0,
                }),
              ]
            : [
                wPara(wRun(`${q.score}/${q.maxMarks}`, { bold: true, sizeHalfPts: 16, color: mColor }), {
                  align: 'center',
                  spaceAfter: 0,
                }),
              ];

        const ktLabel = q.keyTopicTitle === 'Not selected' && q.topicClue
          ? q.topicClue
          : compactKeyTopic(q.keyTopicTitle || '—');
        const ktCellParts = [
          wPara(wRun(ktLabel, { bold: ktLabel !== '—' && ktLabel !== 'Not selected', sizeHalfPts: 15, color: '1E293B' }), {
            spaceAfter: q.questionStem ? 15 : 0,
            line: 215,
          }),
        ];
        if (q.questionStem) {
          ktCellParts.push(
            wPara(wRun(compactQuestionStem(q.questionStem, 66), { italic: true, sizeHalfPts: 14, color: '64748B' }), {
              spaceAfter: 0,
              line: 210,
            }),
          );
        }

        return wRow(
          wCell(wPara(wRun(q.label, { bold: true, sizeHalfPts: 16, color: '0F172A' }), { spaceAfter: 0 }), 1900, {
            shading: bg,
            padTop: 50,
            padBottom: 50,
          }) +
            wCell(markParas.join(''), 1140, { shading: bg, padTop: 50, padBottom: 50 }) +
            wCell(ktCellParts.join(''), 2900, { shading: bg, padTop: 50, padBottom: 50 }) +
            wCell(fallbackDiag, 4600, { shading: bg, padTop: 50, padBottom: 50 }),
        );
      })
      .join('');

    bodyParts.push(
      wTable([1900, 1140, 2900, 4600], qHeader + qRows, { horizontalOnly: true, borderColor: 'E2E8F0' }),
    );
    bodyParts.push(wPara('', { spaceBefore: 0, spaceAfter: 70, line: 120 }));
  }

  // Subtle footer line at bottom of Page 2
  bodyParts.push(
    wPara(
      wRun(
        'The History Revision Hub  ·  Open this file on your laptop or tablet to click any blue link directly to your Hub lessons, quizzes, and Grade 9 WAGOLLs.',
        { italic: true, sizeHalfPts: 15, color: '64748B' },
      ),
      { align: 'center', spaceBefore: 40, spaceAfter: 0 },
    ),
  );

  const documentXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">
  <w:body>
    ${bodyParts.join('\n    ')}
    <w:sectPr>
      <w:pgSz w:w="11906" w:h="16838"/>
      <w:pgMar w:top="620" w:right="683" w:bottom="600" w:left="683" w:header="360" w:footer="360" w:gutter="0"/>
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
