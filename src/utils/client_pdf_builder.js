/**
 * Pure-JS Client-Side Executive PDF ("Careers Dossier") Generator
 * Built with pdf-lib — 100% browser-side & Node-compatible, zero server upload (UK-GDPR clean).
 *
 * Option A Architecture:
 *  - Page 1: Executive Mock Profile, Visual 1–9 Grade Ladder, Paper Progress Bars,
 *            Strengths vs Patterns/Habit Switch, 3 × 20-Min Session Roadmap & Key Exam-Craft Rules
 *  - Pages 2..N: One Dedicated Full Page Per Exam Paper (Question Mastery Bar Chart,
 *            Spacious Question Audit, Paper-Specific Hub Links & 4-Line Green-Pen Upgrade Box)
 *
 * Embeds the compact hh-gcse-mock-review-v1 JSON payload inside an uncompressed PDF catalog
 * stream (`HH_MOCK_REVIEW_B64:<base64>:END_HH`) so `scripts/parse_mock_reviews.cjs` extracts
 * whole-class therapy analytics with zero external dependencies.
 */

import { PDFDocument, StandardFonts, rgb, PDFName, PDFString } from 'pdf-lib';

const PAGE_W = 595.28; // A4 portrait width (pt)
const PAGE_H = 841.89; // A4 portrait height (pt)
const MX = 36;
const CW = PAGE_W - MX * 2; // 523.28 pt
const SITE_ORIGIN_FALLBACK = 'https://historyrevisionhub.co.uk';

// Palette (RGB 0..1)
const C = {
  navy: rgb(15 / 255, 23 / 255, 42 / 255), // #0F172A
  navyMid: rgb(30 / 255, 41 / 255, 59 / 255), // #1E293B
  slate900: rgb(15 / 255, 23 / 255, 42 / 255),
  slate700: rgb(51 / 255, 65 / 255, 85 / 255),
  slate600: rgb(71 / 255, 85 / 255, 105 / 255),
  slate500: rgb(100 / 255, 116 / 255, 139 / 255),
  slate400: rgb(148 / 255, 163 / 255, 184 / 255),
  slate300: rgb(203 / 255, 213 / 255, 225 / 255),
  slate200: rgb(226 / 255, 232 / 255, 240 / 255),
  slate100: rgb(241 / 255, 245 / 255, 249 / 255),
  slate50: rgb(248 / 255, 250 / 255, 252 / 255),
  white: rgb(1, 1, 1),

  cobalt: rgb(29 / 255, 78 / 255, 216 / 255), // #1D4ED8
  cobaltDark: rgb(30 / 255, 58 / 255, 138 / 255), // #1E3A8A
  sky: rgb(147 / 255, 197 / 255, 253 / 255), // #93C5FD
  blueTint: rgb(239 / 255, 246 / 255, 255 / 255), // #EFF6FF
  blueBorder: rgb(191 / 255, 219 / 255, 254 / 255), // #BFDBFE

  emerald: rgb(5 / 255, 150 / 255, 105 / 255), // #059669
  emeraldDark: rgb(6 / 255, 95 / 255, 70 / 255), // #065F46
  emeraldTint: rgb(236 / 255, 253 / 255, 245 / 255), // #ECFDF5
  emeraldBorder: rgb(167 / 255, 243 / 255, 208 / 255), // #A7F3D0
  emeraldStrongBorder: rgb(110 / 255, 231 / 255, 183 / 255), // #6EE7B7

  amber: rgb(217 / 255, 119 / 255, 6 / 255), // #D97706
  amberDark: rgb(146 / 255, 64 / 255, 14 / 255), // #92400E
  amberTint: rgb(255 / 255, 251 / 255, 235 / 255), // #FFFBEB
  amberBorder: rgb(253 / 255, 230 / 255, 138 / 255), // #FDE68A

  crimson: rgb(220 / 255, 38 / 255, 38 / 255), // #DC2626
  crimsonDark: rgb(153 / 255, 27 / 255, 27 / 255), // #991B1B
  crimsonTint: rgb(254 / 255, 242 / 255, 242 / 255), // #FEF2F2
  crimsonBorder: rgb(254 / 255, 202 / 255, 202 / 255), // #FECACA

  purple: rgb(124 / 255, 58 / 255, 237 / 255), // #7C3AED
  purpleDark: rgb(91 / 255, 33 / 255, 182 / 255), // #5B21B6
  purpleTint: rgb(245 / 255, 243 / 255, 255 / 255), // #F5F3FF
  purpleBorder: rgb(221 / 255, 214 / 255, 254 / 255), // #DDD6FE
};

// CP1252 extras allowed in WinAnsiEncoding (beyond 0x20-0x7E & 0xA0-0xFF)
const WINANSI_CP1252_EXTRAS = new Set([
  0x20ac, 0x201a, 0x0192, 0x201e, 0x2026, 0x2020, 0x2021, 0x02c6, 0x2030, 0x0160, 0x2039, 0x0152,
  0x017d, 0x2018, 0x2019, 0x201c, 0x201d, 0x2022, 0x2013, 0x2014, 0x02dc, 0x2122, 0x0161, 0x203a,
  0x0153, 0x017e, 0x0178,
]);

export function sanitizeWinAnsi(str) {
  const cleaned = String(str ?? '')
    .replace(/\*\*([^*]+)\*\*/g, '$1')
    .replace(/\*([^*]+)\*/g, '$1')
    .replace(/[\u00A0\u2000-\u200B\u202F\u205F\u3000]/g, ' ')
    .replace(/[\u2192\u2794]/g, '->')
    .replace(/\u2190/g, '<-')
    .replace(/[\u2713\u2714\u2705]/g, '')
    .replace(/[\u2610\u2611\u2612]/g, '')
    .replace(/\u2265/g, '>=')
    .replace(/\u2264/g, '<=')
    .replace(/\u00D7/g, 'x')
    .replace(/[\r\n\t]+/g, ' ')
    .replace(/\s{2,}/g, ' ')
    .trim();

  let out = '';
  for (let i = 0; i < cleaned.length; i++) {
    const code = cleaned.charCodeAt(i);
    if ((code >= 0x20 && code <= 0x7e) || (code >= 0xa0 && code <= 0xff) || WINANSI_CP1252_EXTRAS.has(code)) {
      out += cleaned[i];
    } else {
      const folded = cleaned[i]
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .replace(/\u0142/g, 'l')
        .replace(/\u0141/g, 'L')
        .replace(/\u0111/g, 'd')
        .replace(/\u0110/g, 'D')
        .replace(/\u00f8/g, 'o')
        .replace(/\u00d8/g, 'O');
      for (let j = 0; j < folded.length; j++) {
        const fc = folded.charCodeAt(j);
        if ((fc >= 0x20 && fc <= 0x7e) || (fc >= 0xa0 && fc <= 0xff) || WINANSI_CP1252_EXTRAS.has(fc)) {
          out += folded[j];
        }
      }
    }
  }
  return out;
}

function toBase64Utf8(str) {
  const bytes = new TextEncoder().encode(String(str ?? ''));
  if (typeof Buffer !== 'undefined') {
    return Buffer.from(bytes).toString('base64');
  }
  let bin = '';
  const chunk = 0x8000;
  for (let i = 0; i < bytes.length; i += chunk) {
    bin += String.fromCharCode(...bytes.subarray(i, i + chunk));
  }
  return btoa(bin);
}

function roundedRectPath(w, h, r) {
  const rr = Math.max(0, Math.min(r, w / 2, h / 2));
  return `M ${rr} 0 L ${w - rr} 0 Q ${w} 0 ${w} ${rr} L ${w} ${h - rr} Q ${w} ${h} ${w - rr} ${h} L ${rr} ${h} Q 0 ${h} 0 ${h - rr} L 0 ${rr} Q 0 0 ${rr} 0 Z`;
}

function drawRoundedCard(page, x, topY, w, h, r, opts = {}) {
  const { fill = null, borderColor = null, borderWidth = 0.75 } = opts;
  const pathOpts = { x, y: PAGE_H - topY };
  if (fill) pathOpts.color = fill;
  if (borderColor) {
    pathOpts.borderColor = borderColor;
    pathOpts.borderWidth = borderWidth;
  }
  page.drawSvgPath(roundedRectPath(w, h, r), pathOpts);
}

function drawLeftAccentStrip(page, x, topY, h, color, width = 3.5) {
  page.drawRectangle({
    x,
    y: PAGE_H - (topY + h - 4),
    width,
    height: Math.max(4, h - 8),
    color,
  });
}

function drawCheckCircle(page, cx, topCy, radius, fillColor) {
  const py = PAGE_H - topCy;
  page.drawCircle({ x: cx, y: py, size: radius, color: fillColor });
  page.drawLine({
    start: { x: cx - radius * 0.42, y: py - radius * 0.05 },
    end: { x: cx - radius * 0.1, y: py - radius * 0.38 },
    thickness: 1.35,
    color: C.white,
  });
  page.drawLine({
    start: { x: cx - radius * 0.1, y: py - radius * 0.38 },
    end: { x: cx + radius * 0.48, y: py + radius * 0.35 },
    thickness: 1.35,
    color: C.white,
  });
}

function drawCheckbox(page, x, topY, size, checked) {
  drawRoundedCard(page, x, topY, size, size, 2.5, {
    fill: checked ? C.emeraldTint : C.white,
    borderColor: checked ? C.emerald : C.slate400,
    borderWidth: 1,
  });
  if (checked) {
    const cx = x + size / 2;
    const py = PAGE_H - (topY + size / 2);
    page.drawLine({
      start: { x: cx - size * 0.28, y: py },
      end: { x: cx - size * 0.05, y: py - size * 0.24 },
      thickness: 1.4,
      color: C.emeraldDark,
    });
    page.drawLine({
      start: { x: cx - size * 0.05, y: py - size * 0.24 },
      end: { x: cx + size * 0.3, y: py + size * 0.24 },
      thickness: 1.4,
      color: C.emeraldDark,
    });
  }
}

function drawProgressBar(page, x, topY, w, h, ratio, fillColor, trackColor = C.slate200) {
  const r = h / 2;
  drawRoundedCard(page, x, topY, w, h, r, { fill: trackColor });
  const clamped = Math.max(0, Math.min(1, Number.isFinite(ratio) ? ratio : 0));
  if (clamped > 0.005) {
    const fillW = Math.max(h, w * clamped);
    drawRoundedCard(page, x, topY, fillW, h, r, { fill: fillColor });
  }
}

function addLinkAnnotation(pdfDoc, page, leftX, topY, w, h, url) {
  const cleanUrl = String(url || '').trim();
  if (!cleanUrl) return;
  const annot = pdfDoc.context.obj({
    Type: 'Annot',
    Subtype: 'Link',
    Rect: [leftX, PAGE_H - (topY + h), leftX + w, PAGE_H - topY],
    Border: [0, 0, 0],
    A: {
      Type: 'Action',
      S: 'URI',
      URI: PDFString.of(cleanUrl),
    },
  });
  const ref = pdfDoc.context.register(annot);
  const existing = page.node.lookup(PDFName.of('Annots'));
  if (existing && typeof existing.push === 'function') {
    existing.push(ref);
  } else {
    page.node.set(PDFName.of('Annots'), pdfDoc.context.obj([ref]));
  }
}

function drawTextTop(page, text, x, baselineTopY, font, size, color = C.slate900) {
  const safe = sanitizeWinAnsi(text);
  if (!safe) return 0;
  page.drawText(safe, {
    x,
    y: PAGE_H - baselineTopY,
    size,
    font,
    color,
  });
  return font.widthOfTextAtSize(safe, size);
}

function drawRightTextTop(page, text, rightX, baselineTopY, font, size, color = C.slate900) {
  const safe = sanitizeWinAnsi(text);
  if (!safe) return 0;
  const w = font.widthOfTextAtSize(safe, size);
  page.drawText(safe, {
    x: rightX - w,
    y: PAGE_H - baselineTopY,
    size,
    font,
    color,
  });
  return w;
}

function fitSingleLine(text, font, size, maxWidth) {
  const safe = sanitizeWinAnsi(text);
  if (!safe) return '';
  if (font.widthOfTextAtSize(safe, size) <= maxWidth) return safe;
  let cut = safe;
  while (cut.length > 1 && font.widthOfTextAtSize(`${cut}...`, size) > maxWidth) {
    cut = cut.slice(0, -1);
  }
  const cleanCut = cut.replace(/[\s,;:\-–—]+$/, '');
  return `${cleanCut || cut}...`;
}

function wrapText(text, font, size, maxWidth, maxLines = 3) {
  const safe = sanitizeWinAnsi(text);
  if (!safe) return [];
  const words = safe.split(' ').filter(Boolean);
  const lines = [];
  let cur = '';
  for (let i = 0; i < words.length; i++) {
    const w = words[i];
    const candidate = cur ? `${cur} ${w}` : w;
    if (font.widthOfTextAtSize(candidate, size) <= maxWidth) {
      cur = candidate;
    } else {
      if (cur) {
        lines.push(cur);
        cur = w;
      } else {
        lines.push(fitSingleLine(w, font, size, maxWidth));
        cur = '';
      }
      if (lines.length === maxLines) {
        const rest = [cur, ...words.slice(i + 1)].filter(Boolean).join(' ');
        if (rest) {
          lines[maxLines - 1] = fitSingleLine(`${lines[maxLines - 1]} ${rest}`, font, size, maxWidth);
        }
        return lines;
      }
    }
  }
  if (cur && lines.length < maxLines) {
    lines.push(cur);
  }
  return lines;
}

function fitLineAutoSize(text, font, startSize, minSize, maxWidth) {
  const safe = sanitizeWinAnsi(text);
  if (!safe) return { text: '', fontSize: startSize };
  for (let sz = startSize; sz >= minSize - 0.01; sz -= 0.25) {
    const s = Math.max(minSize, sz);
    if (font.widthOfTextAtSize(safe, s) <= maxWidth) {
      return { text: safe, fontSize: s };
    }
  }
  return { text: fitSingleLine(safe, font, minSize, maxWidth), fontSize: minSize };
}

function wrapTextNoTruncate(text, font, startSize, minSize, maxWidth, maxLines = 3) {
  const safe = sanitizeWinAnsi(text);
  if (!safe) return { lines: [], fontSize: startSize };
  const words = safe.split(' ').filter(Boolean);

  for (let sz = startSize; sz >= minSize - 0.01; sz -= 0.25) {
    const s = Math.max(minSize, sz);
    const lines = [];
    let cur = '';
    let fitsAll = true;
    for (let i = 0; i < words.length; i++) {
      const w = words[i];
      if (font.widthOfTextAtSize(w, s) > maxWidth) {
        fitsAll = false;
        break;
      }
      const candidate = cur ? `${cur} ${w}` : w;
      if (font.widthOfTextAtSize(candidate, s) <= maxWidth) {
        cur = candidate;
      } else {
        lines.push(cur);
        cur = w;
        if (lines.length >= maxLines) {
          fitsAll = false;
          break;
        }
      }
    }
    if (fitsAll) {
      if (cur) lines.push(cur);
      if (lines.length <= maxLines) {
        return { lines, fontSize: s };
      }
    }
  }

  return { lines: wrapText(safe, font, minSize, maxWidth, maxLines), fontSize: minSize };
}

function drawPillButton(pdfDoc, page, fonts, label, url, x, topY, opts = {}) {
  const {
    fontSize = 8.4,
    padX = 8,
    height = 17,
    maxWidth = 140,
    fill = C.blueTint,
    borderColor = C.blueBorder,
    textColor = C.cobalt,
  } = opts;
  const safe = fitSingleLine(label, fonts.bold, fontSize, maxWidth - padX * 2);
  const textW = fonts.bold.widthOfTextAtSize(safe, fontSize);
  const w = Math.min(maxWidth, textW + padX * 2);
  drawRoundedCard(page, x, topY, w, height, height / 2, {
    fill,
    borderColor,
    borderWidth: 0.75,
  });
  drawTextTop(page, safe, x + (w - textW) / 2, topY + height * 0.69, fonts.bold, fontSize, textColor);
  if (url) {
    addLinkAnnotation(pdfDoc, page, x, topY, w, height, url);
  }
  return w;
}

function tierColors(ratio) {
  if (ratio >= 0.75) {
    return { fg: C.emeraldDark, fill: C.emerald, tint: C.emeraldTint, border: C.emeraldBorder };
  }
  if (ratio >= 0.5) {
    return { fg: C.amberDark, fill: C.amber, tint: C.amberTint, border: C.amberBorder };
  }
  return { fg: C.crimsonDark, fill: C.crimson, tint: C.crimsonTint, border: C.crimsonBorder };
}

function pluralMarks(n) {
  const num = Number(n || 0);
  return `${num} mark${num === 1 ? '' : 's'}`;
}

function shortPaperTag(paperShort) {
  const s = sanitizeWinAnsi(paperShort);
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
  let s = sanitizeWinAnsi(rawTitle)
    .replace(/\s*\(Pick Key Topic or add 1-word clue\)\s*/gi, '')
    .replace(/^Key topic\s*(\d+):\s*/i, 'KT$1: ')
    .trim();
  const dashIdx = s.indexOf(' — "');
  const dashIdxCurly = s.indexOf(' — “');
  const cutIdx = dashIdx > 0 ? dashIdx : dashIdxCurly;
  if (cutIdx > 0) s = s.slice(0, cutIdx).trim();
  if (!s || /^Not selected$/i.test(s)) return 'Topic not logged';
  return s;
}

function cleanQuestionLabel(label) {
  return sanitizeWinAnsi(label).replace(/[….]+$/g, '').trim();
}

function compactQuestionLabel(label) {
  const s = cleanQuestionLabel(label);
  if (/^Q1\(a\)\s*Consequence\s*1$/i.test(s)) return 'Q1(a) Consequence 1';
  if (/^Q1\(b\)\s*Consequence\s*2$/i.test(s)) return 'Q1(b) Consequence 2';
  if (/^Q2\s*Narrative\s*Account$/i.test(s)) return 'Q2 Narrative';
  if (/^Q3\s*Choice\s*1\s*\(Importance\)$/i.test(s)) return 'Q3 Choice 1 (8m)';
  if (/^Q3\s*Choice\s*2\s*\(Importance\)$/i.test(s)) return 'Q3 Choice 2 (8m)';
  if (/^Q1\s*Source\s*Inference$/i.test(s)) return 'Q1 Inference';
  if (/^Q2\s*Explain\s*why$/i.test(s)) return 'Q2 Explain why';
  if (/^Q3\(a\)\s*Source\s*Utility$/i.test(s)) return 'Q3(a) Utility';
  if (/^Q3\(b\)\s*Interp\s*Difference$/i.test(s)) return 'Q3(b) Interp Diff';
  if (/^Q3\(c\)\s*Why\s*Interps\s*Differ$/i.test(s)) return 'Q3(c) Why Differ';
  if (/^Q3\(d\)\s*Interp\s*Judgement$/i.test(s)) return 'Q3(d) Judgement';
  return s.replace(/\s*\(Importance\)/i, ' (8m)');
}

function formatActionPillLabel(label) {
  const s = sanitizeWinAnsi(label).replace(/\s*->\s*$/, '').trim();
  const blockMatch = s.match(/^(?:Read|Revise)\s+(KT\s*\d+\.\d+)\s*[·•-]\s*Block\s*(\d+)/i);
  if (blockMatch) {
    return `Open ${blockMatch[1]} (Block ${blockMatch[2]}) ->`;
  }
  const ktLessonMatch = s.match(/^(?:Read|Revise)\s+(KT\s*\d+\.\d+)\s*:/i);
  if (ktLessonMatch) {
    return `Open Lesson ${ktLessonMatch[1]} ->`;
  }
  const wagollQMatch = s.match(/^(?:View|Practise|Compare)(?:\s+with)?(?:\s+Grade\s*9)?\s+(Q\d+(?:\([a-d]\))?)/i);
  if (wagollQMatch && /WAGOLL|Model/i.test(s)) {
    return `${wagollQMatch[1]} Grade 9 Model ->`;
  }
  if (/Grade\s*9.*(?:WAGOLL|Model)/i.test(s)) return 'View Grade 9 Model ->';
  if (/Topic Quiz & Flashcards|Open Hub Topic Quiz/i.test(s)) return 'Quiz & Flashcards ->';
  if (/Spec & Mind Map|View Official Spec/i.test(s)) return 'Spec & Mind Map ->';
  if (/Revise Lessons & Audio|Lessons & Audio/i.test(s)) return 'Lessons & Audio ->';
  if (/Exam WAGOLLs/i.test(s)) return 'Exam WAGOLLs ->';
  if (/WAGOLLs/i.test(s)) return 'View WAGOLLs ->';
  return s.length <= 24 ? `${s} ->` : 'Open Hub Resource ->';
}

function shortenLinkLabel(label) {
  return formatActionPillLabel(label);
}

function shortenFixRule(rule) {
  const s = sanitizeWinAnsi(rule);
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
    return 'Prove WHY Stage 1 forced Stage 2 and Stage 3 (turning-point mechanism, not just "consequently").';
  }
  if (/For 14–16\/16 \(\+4 SPaG\), interrogate each historian/i.test(s)) {
    return 'Interrogate each historian’s emphasis, framing, and evidence across BOTH views for a criteria-led verdict.';
  }
  if (/For 7–8\/8, show two distinct ways X shaped Y/i.test(s)) {
    return 'Show 2 distinct ways X shaped Y (short- vs longer-term) and tie every final line back to "for Y".';
  }
  if (/For 11–12\/12, build explicit causal links/i.test(s)) {
    return 'Build explicit causal links between your 3 factors and weigh which was the main driver.';
  }
  return s;
}

function shortenReasonLabel(label) {
  const s = sanitizeWinAnsi(label);
  if (/Didn[’']t know (?:the |enough )?(?:precise names, dates, or )?facts/i.test(s)) {
    return 'Topic facts gap — needs revision';
  }
  if (/Didn[’']t wrap up each paragraph with a mini-judgement/i.test(s)) {
    return 'Missing mini-judgement back to question';
  }
  if (/Stuck to the 2 bullet points/i.test(s)) {
    return 'No 3rd own-knowledge point (capped at 8/12)';
  }
  if (/Described X instead of proving WHY it mattered/i.test(s)) {
    return 'Described event instead of proving importance for Y';
  }
  if (/Described the event itself instead of what happened AFTER/i.test(s)) {
    return 'Described event instead of its aftermath/consequence';
  }
  if (/Wrote a plain story/i.test(s)) {
    return 'Narrative lacked causal links ("consequently / triggered")';
  }
  if (/Didn[’']t go beyond the 2 stimulus bullets/i.test(s)) {
    return 'Missing 3rd own-knowledge step';
  }
  if (/Got events out of order/i.test(s)) {
    return 'Chronology error / drifted outside dates';
  }
  if (/normal own-knowledge essay without quoting/i.test(s)) {
    return 'No quotes/evaluation of interpretations (AO4 cap)';
  }
  if (/Quoted the interpretations, but lacked specific own knowledge/i.test(s)) {
    return 'Quoted interpretations, lacked own knowledge to test them';
  }
  if (/Weak or rushed final judgement/i.test(s)) {
    return 'Weak or rushed final verdict';
  }
  if (/Copied\/paraphrased Source A/i.test(s)) {
    return 'Copied source instead of inferring';
  }
  if (/Repeated the same inference twice/i.test(s)) {
    return 'Repeated the same inference twice';
  }
  if (/Didn[’']t know how to start \/ left blank/i.test(s)) {
    return 'Left blank / unsure how to start';
  }
  if (/Dismissed a source as [“"]?biased[”"]?/i.test(s)) {
    return 'Dismissed source as "biased" instead of weighing utility';
  }
  if (/own contextual knowledge to test the sources/i.test(s)) {
    return 'Needed own knowledge to test source claims';
  }
  if (/Provenance point was slightly generic/i.test(s)) {
    return 'Provenance slightly generic — tie to enquiry focus';
  }
  if (/link Interpretations 1 & 2 to Sources B & C/i.test(s)) {
    return 'Did not link Interpretations 1 & 2 to Sources B & C';
  }
  if (/Ran out of time \(spent over 55 mins/i.test(s)) {
    return 'Ran out of time (over 55 mins on other booklet)';
  }
  if (/Ran short of time/i.test(s)) {
    return 'Ran short of time';
  }
  return s;
}

function shortenSessionTitle(rawTitle) {
  const s = sanitizeWinAnsi(rawTitle)
    .replace(/\s*\(Pick Key Topic or add 1-word clue\)\s*/gi, '')
    .replace(/^Close #1 Topic Gap:\s*/i, '#1 Topic Gap: ')
    .replace(/^Fix #1 Question Skill:\s*/i, '#1 Technique Fix: ')
    .replace(/^Spaced Re-Test \+ #2 Gap:\s*/i, 'Day-5 Re-Test + #2 Gap: ')
    .replace(/^Spaced Re-Test \+\s*/i, 'Day-5 Re-Test + ')
    .replace(/Paper \d(?: \(Booklet [BP]\))?\s*\(([^)]+)\)/gi, (_, inner) => shortPaperTag(inner));
  const m = s.match(/^([^:]+:\s*)(.+)$/);
  if (!m) return cleanQuestionLabel(compactKeyTopic(s));
  return `${m[1]}${cleanQuestionLabel(compactKeyTopic(m[2]))}`;
}

function buildUntaggedQuestionAdvice(q, ratio) {
  if (q.notAttempted) {
    return 'Left blank (0) — use the Grade 9 model below to practise opening sentence 1.';
  }
  if (q.entered && q.lostMarks === 0) {
    return 'Full marks banked — keep this exact standard.';
  }
  if (!q.entered) {
    return 'Score not entered.';
  }
  const sk = inferSkillKeyFromQuestion(q);
  if (ratio >= 0.75) {
    switch (sk) {
      case 'consequence_4':
        return 'Near-full mark — add 1 precise aftermath date or fact to clinch 4/4.';
      case 'narrative_8':
        return 'Strong narrative — sharpen how each stage directly triggered the next for 8/8.';
      case 'importance_8':
        return 'Strong explanation — tie your final sentence directly to the second half of the prompt.';
      case 'explain_why_12':
        return 'Strong causation — link every paragraph’s final sentence directly back to the question.';
      case 'utility_8':
        return 'Strong evaluation — tie provenance (who/when/why) tightly to the exact enquiry.';
      case 'interp_why_4':
        return 'Near-full 3/4 — pair both interpretations explicitly with Sources B and C for 4/4.';
      case 'interp_verdict_16':
      case 'essay_16':
        return 'Strong essay — weigh why one view is more convincing using clear criteria.';
      default:
        return 'Strong answer — compare with the Grade 9 model to clinch the final mark.';
    }
  }
  switch (sk) {
    case 'inference_4':
      return 'Target +2m: give 2 distinct inferences, each backed by a short quote (do not copy).';
    case 'interp_diff_4':
      return 'Target 4/4: contrast Interp 1 + quote against Interp 2 + quote ("However...").';
    case 'interp_why_4':
      return 'Target 4/4: pair Interp 1 with Source B/C and Interp 2 with the other source.';
    case 'consequence_4':
      return 'Focus strictly on what changed AFTER the event, backed by 1-2 aftermath facts.';
    case 'narrative_8':
      return 'Sequence 3 clear stages in date order linked by "Consequently / This triggered...".';
    case 'importance_8':
      return 'Do not just describe the event — prove WHY it mattered for the second half of the prompt.';
    case 'explain_why_12':
      return 'Write 3 paragraphs (add a 3rd own-knowledge point beyond the 2 bullets) + mini-judgements.';
    case 'utility_8':
      return 'Evaluate Content + Provenance (who/when/why) + Own Knowledge for BOTH sources.';
    case 'interp_verdict_16':
      return 'Quote and test BOTH interpretations with own knowledge, then give a clear verdict.';
    case 'essay_16':
      return 'Test the named factor against 2 others with specific facts and a sustained verdict.';
    default:
      return 'Compare your answer with the Grade 9 model to spot the missing step.';
  }
}

function cleanHabitTakeaway(revisionUpgrades = {}, coachingBandId = 'cap_breaker') {
  const rawHead = sanitizeWinAnsi(revisionUpgrades.headline || '');
  const firstTip = Array.isArray(revisionUpgrades.tips) ? revisionUpgrades.tips[0] : null;
  const cleanHead = rawHead.replace(/\s*\([^)]*\d{4}[^)]*\)/g, '').replace(/:$/, '.');
  if (firstTip) {
    const shortTitle = sanitizeWinAnsi(firstTip.title || '').replace(/\s*\([^)]*\)$/, '');
    if (/cram/i.test(cleanHead)) {
      return `Swap cramming for ${shortTitle} across 3 x 20m spaced bursts.`;
    }
    if (/no revision|start small/i.test(cleanHead)) {
      return `Start small: 15 mins of ${shortTitle} beats re-reading notes.`;
    }
    if (/illusion of knowing/i.test(cleanHead)) {
      return `Swap half your re-reading for ${shortTitle} (active recall).`;
    }
    return `Next upgrade: add ${shortTitle} to lock key facts into long-term memory.`;
  }
  if (coachingBandId === 'grade79') {
    return 'Protect 15-min closed-book Blurt checks before writing timed Level 4 paragraphs.';
  }
  return cleanHead || 'Use short, closed-book retrieval sessions spaced across the week.';
}

function inferSkillKeyFromQuestion(q) {
  if (q.skillKey) return q.skillKey;
  const id = String(q.id || '');
  const lbl = String(q.label || '');
  if (id === 'p3_q1' || /Inference/i.test(lbl)) return 'inference_4';
  if (id === 'p3_q3b' || /Interp Difference/i.test(lbl)) return 'interp_diff_4';
  if (id === 'p3_q3c' || /Why Interps Differ/i.test(lbl)) return 'interp_why_4';
  if (id === 'p3_q3d' || /Interp Judgement/i.test(lbl)) return 'interp_verdict_16';
  if (id === 'p3_q3a' || id === 'p1_q2a' || /Source Utility/i.test(lbl)) return 'utility_8';
  if (id === 'p1_q2b' || /Follow-up/i.test(lbl)) return 'followup_4';
  if (id === 'p1_q3' || /Compare/i.test(lbl)) return 'comparison_4';
  if (id === 'p1_q1a' || id === 'p1_q1b' || id.startsWith('p2b_q1') || /Feature/i.test(lbl)) return 'features_2';
  if (id.startsWith('p2p_q1') || /Consequence/i.test(lbl)) return 'consequence_4';
  if (id === 'p2p_q2' || /Narrative/i.test(lbl)) return 'narrative_8';
  if (id.startsWith('p2p_q3') || /Importance/i.test(lbl)) return 'importance_8';
  if (id.endsWith('_q2') || id === 'p1_q4' || /Explain why/i.test(lbl)) return 'explain_why_12';
  if (id === 'p1_q56' || id === 'p2b_q34' || /Essay/i.test(lbl)) return 'essay_16';
  return 'general';
}

function getSkillSlotForPaperQuestion(unitId, qId) {
  if (!unitId) return '';
  if (unitId === 'cme_new' || qId.startsWith('p2p_')) {
    if (qId.startsWith('p2p_q1')) return 'p2p_q1';
    if (qId === 'p2p_q2') return 'p2p_q2';
    if (qId.startsWith('p2p_q3')) return 'p2p_q3';
  }
  if (qId.startsWith('p3_')) {
    if (qId === 'p3_q1') return `${unitId}_q1`;
    if (qId === 'p3_q2') return `${unitId}_q2`;
    if (qId === 'p3_q3a') return `${unitId}_q3a`;
    if (qId === 'p3_q3b') return `${unitId}_q3b`;
    if (qId === 'p3_q3c') return `${unitId}_q3c`;
    if (qId === 'p3_q3d') return `${unitId}_q3d`;
  }
  return '';
}

export function buildPerPaperGreenPenPrompt(paper, coachingBandId = 'cap_breaker', origin = SITE_ORIGIN_FALLBACK) {
  const qs = Array.isArray(paper?.questions) ? paper.questions : [];
  const scored = qs.map((q) => {
    const rowMax = Number(q.maxMarks || 0) + Number(q.spagMax || 0);
    const total = Number(q.score || 0) + Number(q.spagScore || 0);
    const lost = q.entered ? Math.max(0, rowMax - total) : 0;
    return {
      ...q,
      rowMax,
      total,
      lost,
      skillKey: inferSkillKeyFromQuestion(q),
    };
  });

  const dropped = scored.filter((q) => q.entered && q.lost > 0);
  const paperName = shortPaperTag(paper?.shortTitle || paper?.paperLabel || '');
  const unitId = paper?.unitId || '';
  const hasFullUnit = Boolean(unitId);

  if (dropped.length === 0) {
    const fallbackUrl = hasFullUnit
      ? `${origin}/?view=mock-exams&unit=${encodeURIComponent(unitId)}&tab=questions`
      : `${origin}/?view=mock-review&spec=${encodeURIComponent(paper?.specId || '')}`;
    return {
      targetQId: qs[qs.length - 1]?.id || '',
      title: `${paperName} • Full-Marks Retention Drill`,
      scoreLabel: `${paper?.score ?? 0}/${paper?.maxMarks ?? 0}`,
      instruction: `You hit full marks across ${paperName}. Pick an unseen Grade 9 WAGOLL and write a 60-second bullet plan under exam timing to lock in consistency.`,
      practiceLabel: hasFullUnit ? 'Open Grade 9 WAGOLLs' : 'View Spec Sheet',
      practiceUrl: fallbackUrl,
    };
  }

  const rescueOrder = [
    'inference_4',
    'interp_diff_4',
    'interp_why_4',
    'features_2',
    'consequence_4',
    'comparison_4',
    'followup_4',
    'explain_why_12',
    'utility_8',
    'narrative_8',
    'importance_8',
    'essay_16',
    'interp_verdict_16',
  ];

  dropped.sort((a, b) => {
    if (coachingBandId === 'rescue') {
      const ia = rescueOrder.indexOf(a.skillKey);
      const ib = rescueOrder.indexOf(b.skillKey);
      if (ia !== ib) return (ia === -1 ? 99 : ia) - (ib === -1 ? 99 : ib);
    }
    return b.lost - a.lost || b.rowMax - a.rowMax;
  });

  const c = dropped[0];
  let instruction = '';
  switch (c.skillKey) {
    case 'inference_4':
      instruction = `Rewrite TWO crisp inference pairs for ${c.label} ("What I can infer..." + exact short quote) without copying or adding own knowledge.`;
      break;
    case 'interp_diff_4':
      instruction = `Write a 4-sentence contrast for ${c.label}: state Interpretation 1's view + quote, then "However..." for Interpretation 2 + quote.`;
      break;
    case 'interp_why_4':
      instruction = `Write 3-4 sentences for ${c.label} pairing Interpretation 1 with Source B/C and Interpretation 2 with the other to prove different emphasis.`;
      break;
    case 'features_2':
      instruction = `Write 4 crisp sentences for ${c.label}: 2 distinct features, each backed by 1 exact historical fact or site detail.`;
      break;
    case 'consequence_4':
      instruction = `Write ONE 3-4 sentence paragraph for ${c.label} focusing strictly on what changed AFTER the event, backed by 2 aftermath facts.`;
      break;
    case 'utility_8':
      instruction = `Upgrade ONE source paragraph from ${c.label}: combine Content inference + Contextualised Provenance (who/when/why) + Own Knowledge.`;
      break;
    case 'narrative_8':
      instruction = `Write ONE missing chronological stage + causal link for ${c.label} using "Consequently / This triggered..." and 2 exact dates or names.`;
      break;
    case 'importance_8':
      instruction = `Write ONE 4-5 sentence paragraph for ${c.label} proving WHY the event mattered specifically for the second half of the question ("for Y").`;
      break;
    case 'explain_why_12':
      instruction = `Write ONE missing 3rd own-knowledge factor paragraph (4-5 sentences) for ${c.label} that is NOT on the 2 stimulus bullets, ending with a mini-judgement.`;
      break;
    case 'interp_verdict_16':
    case 'essay_16':
      if (coachingBandId === 'rescue') {
        instruction = `Build a starter 4-5 sentence paragraph for ${c.label}: state your side directly, name/quote the main view, and prove it with 2 real facts.`;
      } else if (coachingBandId === 'grade79') {
        instruction = `Upgrade ONE paragraph + your verdict for ${c.label} using explicit evaluative criteria (why one historian or factor is more convincing).`;
      } else {
        instruction = `Write ONE balanced counter-paragraph + a 3-sentence verdict for ${c.label}, testing the interpretation with 2 precise own-knowledge facts.`;
      }
      break;
    default:
      instruction = `Write ONE improved 4-sentence paragraph for ${c.label} with 2 specific historical facts and a direct link back to the question.`;
  }

  const slotId = c.slotId || getSkillSlotForPaperQuestion(unitId, c.id);
  const practiceUrl =
    c.wagollUrl ||
    (hasFullUnit
      ? `${origin}/?view=mock-exams&unit=${encodeURIComponent(unitId)}&tab=questions${
          slotId ? `&slot=${encodeURIComponent(slotId)}` : ''
        }`
      : `${origin}/?view=mock-review&spec=${encodeURIComponent(paper?.specId || '')}`);

  return {
    targetQId: c.id,
    title: cleanQuestionLabel(c.label),
    scoreLabel: `${c.total}/${c.rowMax}`,
    instruction,
    practiceLabel: hasFullUnit ? `Grade 9 ${cleanQuestionLabel(c.label).replace(/\s*\([^)]+\)/, '')} WAGOLL` : 'View Official Spec',
    practiceUrl,
  };
}

function drawFooter(page, fonts, pageNum, totalPages) {
  const yRule = PAGE_H - 36;
  page.drawLine({
    start: { x: MX, y: PAGE_H - yRule },
    end: { x: PAGE_W - MX, y: PAGE_H - yRule },
    thickness: 0.6,
    color: C.slate200,
  });
  drawTextTop(
    page,
    'The History Revision Hub  •  Click any lesson row or button on laptop or tablet to jump straight to that Hub lesson, quiz, or Grade 9 model.',
    MX,
    yRule + 14,
    fonts.italic,
    7.6,
    C.slate500,
  );
  drawRightTextTop(page, `Page ${pageNum} of ${totalPages}`, PAGE_W - MX, yRule + 14, fonts.bold, 8.2, C.slate600);
}

function renderExecutiveSummaryPage(pdfDoc, page, fonts, reviewPayload, totalPages) {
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
  const revisionSessions = Array.isArray(reviewPayload.revisionSessions) ? reviewPayload.revisionSessions : [];
  const sessionChecks = Array.isArray(reviewPayload.sessionChecks) ? reviewPayload.sessionChecks : [false, false, false];
  const dateLabel =
    reviewPayload.dateLabel ||
    new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });

  // ── 1. Executive Header Card (top=26, h=70) ────────────────────────────────
  const bandLabel = (coachingBand?.label || 'Personalised Revision Plan')
    .replace(/\s*\([^)]+\)/g, '')
    .toUpperCase();
  const pillW = Math.min(206, fonts.bold.widthOfTextAtSize(sanitizeWinAnsi(bandLabel), 8) + 20);
  const headerEyebrowMaxW = CW - 38 - pillW;

  drawRoundedCard(page, MX, 26, CW, 70, 9, { fill: C.navy });
  drawTextTop(
    page,
    fitSingleLine('THE HISTORY REVISION HUB  •  GCSE HISTORY (1HI0) MOCK PROFILE', fonts.bold, 8.2, headerEyebrowMaxW),
    MX + 16,
    46,
    fonts.bold,
    8.2,
    C.sky,
  );
  drawTextTop(page, pupil.name || 'Pupil Mock Profile', MX + 16, 74, fonts.bold, 18.5, C.white);

  drawRoundedCard(page, PAGE_W - MX - 16 - pillW, 38, pillW, 20, 10, {
    fill: C.cobaltDark,
    borderColor: C.sky,
    borderWidth: 0.7,
  });
  const bandTextW = fonts.bold.widthOfTextAtSize(sanitizeWinAnsi(bandLabel), 8);
  drawTextTop(
    page,
    bandLabel,
    PAGE_W - MX - 16 - pillW + (pillW - bandTextW) / 2,
    51,
    fonts.bold,
    8,
    C.white,
  );

  const classNice = pupil.className
    ? String(pupil.className).replace(/^year\b/i, 'Year')
    : '';
  const metaSub = [classNice ? `Class ${classNice}` : '', dateLabel].filter(Boolean).join('   •   ');
  drawRightTextTop(page, metaSub, PAGE_W - MX - 16, 78, fonts.regular, 9.2, C.slate300);

  // ── 2. Hero Grade & Paper Performance Band (top=108, h=132) ────────────────
  const gradeCardW = 212;
  const gap = 12;
  const paperCardW = CW - gradeCardW - gap; // 299.28

  // Left Card: Overall Grade + Visual 1-9 Ladder
  drawRoundedCard(page, MX, 108, gradeCardW, 132, 8, {
    fill: C.slate50,
    borderColor: C.slate200,
    borderWidth: 0.8,
  });
  drawTextTop(page, 'OVERALL MOCK RESULT', MX + 14, 123, fonts.bold, 7.8, C.slate500);

  const gStr = String(summary.indicativeGrade ?? 'U');
  const gNum = /^\d+$/.test(gStr) ? Number(gStr) : 0;
  const overallRatio = summary.totalMax ? (summary.totalScore || 0) / summary.totalMax : 0;
  const gradeAccent = gNum >= 7 ? C.emerald : gNum >= 4 ? C.cobalt : C.amber;

  // Grade badge tile
  drawRoundedCard(page, MX + 14, 131, 62, 54, 7, { fill: gradeAccent });
  drawTextTop(page, 'GRADE', MX + 29, 145, fonts.bold, 7.2, C.white);
  const gw = fonts.bold.widthOfTextAtSize(gStr, 23);
  drawTextTop(page, gStr, MX + 14 + (62 - gw) / 2, 173, fonts.bold, 23, C.white);

  // Score + Target + Dual Grade Margins next to tile
  drawTextTop(
    page,
    `${summary.totalScore ?? 0} / ${summary.totalMax ?? 0}`,
    MX + 86,
    146,
    fonts.bold,
    15.8,
    C.slate900,
  );
  const pctTargetLine = [
    `${summary.overallPct ?? 0}%`,
    pupil.targetGrade ? `Target: G${pupil.targetGrade}` : '',
  ]
    .filter(Boolean)
    .join('  •  ');
  drawTextTop(page, pctTargetLine, MX + 86, 160.5, fonts.bold, 9.2, C.slate600);

  const nextGradeMsg = summary.marksToNextGrade
    ? `${pluralMarks(summary.marksToNextGrade)} to Grade ${summary.nextGrade}`
    : 'Top Grade 9 band achieved';
  const nextFit = fitLineAutoSize(nextGradeMsg, fonts.bold, 8.3, 7.2, gradeCardW - 96);
  drawTextTop(page, nextFit.text, MX + 86, 173.5, fonts.bold, nextFit.fontSize, C.cobalt);

  if (summary.lowerGrade && summary.marksAboveLowerGrade > 0) {
    const lowerGradeMsg = `${pluralMarks(summary.marksAboveLowerGrade)} above Grade ${summary.lowerGrade}`;
    const lowerFit = fitLineAutoSize(lowerGradeMsg, fonts.bold, 8.0, 7.1, gradeCardW - 96);
    const lowerColor = summary.marksAboveLowerGrade <= 2 ? C.amberDark : C.slate500;
    drawTextTop(page, lowerFit.text, MX + 86, 185, fonts.bold, lowerFit.fontSize, lowerColor);
  }

  // 1-9 Grade Ladder Strip
  drawTextTop(page, 'GCSE 1–9 GRADE LADDER', MX + 14, 204, fonts.bold, 7.2, C.slate500);
  const segW = (gradeCardW - 28 - 16) / 9; // 8 x 2pt gaps
  for (let g = 1; g <= 9; g++) {
    const sx = MX + 14 + (g - 1) * (segW + 2);
    const isHit = g === gNum;
    const isBelow = gNum > 0 && g < gNum;
    const fill = isHit ? gradeAccent : isBelow ? C.blueBorder : C.slate200;
    drawRoundedCard(page, sx, 210, segW, 14, 3, { fill });
    const numStr = String(g);
    const nw = fonts.bold.widthOfTextAtSize(numStr, 7.8);
    drawTextTop(
      page,
      numStr,
      sx + (segW - nw) / 2,
      220,
      fonts.bold,
      7.8,
      isHit ? C.white : isBelow ? C.cobaltDark : C.slate500,
    );
  }
  if (summary.mockDelta) {
    const dSign = summary.mockDelta.diff >= 0 ? '+' : '';
    drawTextTop(
      page,
      `${dSign}${summary.mockDelta.diff} marks vs ${summary.mockDelta.prevDate}`,
      MX + 14,
      235,
      fonts.bold,
      7.8,
      summary.mockDelta.diff >= 0 ? C.emeraldDark : C.crimsonDark,
    );
  }

  // Right Card: Performance By Paper
  const pCardX = MX + gradeCardW + gap;
  drawRoundedCard(page, pCardX, 108, paperCardW, 132, 8, {
    fill: C.white,
    borderColor: C.slate200,
    borderWidth: 0.8,
  });
  drawTextTop(page, 'PERFORMANCE BY EXAM PAPER', pCardX + 14, 125, fonts.bold, 7.8, C.slate500);
  drawRightTextTop(
    page,
    papers.length > 1 ? `Full breakdown on Pages 2–${1 + papers.length}` : 'Full breakdown on Page 2',
    pCardX + paperCardW - 14,
    125,
    fonts.italic,
    7.5,
    C.cobalt,
  );

  const paperCount = Math.max(1, papers.length);
  const rowStep = paperCount <= 2 ? 45 : paperCount === 3 ? 31 : 24;
  papers.slice(0, 4).forEach((p, idx) => {
    const py = 143 + idx * rowStep;
    const ratio = p.maxMarks ? p.score / p.maxMarks : 0;
    const tier = tierColors(ratio);
    const compactPapLabel = String(p.paperLabel || '').replace(/\s*\(Booklet ([BP])\)/i, '');
    const codeShort = String(p.optionCode || '').replace(/^1HI0\//i, '');
    const fullPaperTitle = `${compactPapLabel} (${codeShort}): ${p.shortTitle} [p.${idx + 2}]`;
    const scoreStr = `${p.score}/${p.maxMarks} (${p.pct}%)`;
    const scoreW = fonts.bold.widthOfTextAtSize(scoreStr, 9.2);
    const maxTitleW = paperCardW - 36 - scoreW;
    let titleFontSize = 9.0;
    while (titleFontSize > 7.8 && fonts.bold.widthOfTextAtSize(sanitizeWinAnsi(fullPaperTitle), titleFontSize) > maxTitleW) {
      titleFontSize -= 0.25;
    }
    drawTextTop(page, fullPaperTitle, pCardX + 14, py, fonts.bold, titleFontSize, C.slate900);
    drawRightTextTop(page, scoreStr, pCardX + paperCardW - 14, py, fonts.bold, 9.2, tier.fg);
    drawProgressBar(page, pCardX + 14, py + 7, paperCardW - 28, 9.5, ratio, tier.fill);
  });

  // ── 3. Diagnostic Profile: 2 Side-by-Side Cards (top=250, h=138) ─────────────
  const halfW = (CW - gap) / 2; // 255.64
  const diagTop = 250;
  const diagH = 138;

  // Left: Strengths Already Banked (positive foundation even for lower grades)
  drawRoundedCard(page, MX, diagTop, halfW, diagH, 8, {
    fill: C.emeraldTint,
    borderColor: C.emeraldBorder,
    borderWidth: 0.85,
  });
  drawLeftAccentStrip(page, MX, diagTop, diagH, C.emerald, 3.5);

  let displayStrengths = strengths.slice(0, 4);
  let strengthHeading = 'STRENGTHS ALREADY BANKED';
  if (displayStrengths.length === 0) {
    // Fallback to highest-scoring questions across papers so lower-band pupils see positive footholds
    const allQs = papers.flatMap((pp) =>
      (pp.questions || [])
        .filter((q) => q.entered && Number(q.score || 0) > 0)
        .map((q) => ({
          paperShort: pp.shortTitle,
          qLabel: q.label,
          scoreLabel: `${q.score}/${q.maxMarks}`,
          pct: Math.round((Number(q.score || 0) / Math.max(1, Number(q.maxMarks || 1))) * 100),
        })),
    );
    allQs.sort((a, b) => b.pct - a.pct);
    displayStrengths = allQs.slice(0, 4);
    strengthHeading = 'BEST MARKS TO BUILD ON';
  }
  drawTextTop(page, strengthHeading, MX + 14, diagTop + 18, fonts.bold, 8, C.emeraldDark);

  if (displayStrengths.length > 0) {
    displayStrengths.forEach((s, idx) => {
      const sy = diagTop + 37 + idx * 23.5;
      drawCheckCircle(page, MX + 20, sy - 3, 5.5, C.emerald);
      const lineTxt = `${shortPaperTag(s.paperShort)} · ${compactQuestionLabel(s.qLabel)}`;
      let sSize = 9.0;
      const maxSW = halfW - 104;
      while (sSize > 7.8 && fonts.bold.widthOfTextAtSize(sanitizeWinAnsi(lineTxt), sSize) > maxSW) {
        sSize -= 0.25;
      }
      drawTextTop(page, lineTxt, MX + 31, sy, fonts.bold, sSize, C.slate900);
      drawRightTextTop(page, `${s.scoreLabel} (${s.pct}%)`, MX + halfW - 12, sy, fonts.bold, 8.9, C.emeraldDark);
    });
  } else {
    const emptyLines = wrapText(
      'Every paper has fast-gain 4-mark questions ready to unlock in Session 1 below.',
      fonts.regular,
      9.6,
      halfW - 28,
      3,
    );
    emptyLines.forEach((ln, idx) => {
      drawTextTop(page, ln, MX + 14, diagTop + 42 + idx * 14, fonts.regular, 9.6, C.slate700);
    });
  }

  // Right: Self-Explanatory Diagnostic Bars & Revision Habit Switch
  const rCardX = MX + halfW + gap;
  drawRoundedCard(page, rCardX, diagTop, halfW, diagH, 8, {
    fill: C.slate50,
    borderColor: C.slate200,
    borderWidth: 0.85,
  });
  drawLeftAccentStrip(page, rCardX, diagTop, diagH, C.cobalt, 3.5);
  drawTextTop(page, 'WHY MARKS WERE DROPPED (SELF-REVIEW)', rCardX + 14, diagTop + 17, fonts.bold, 7.8, C.cobaltDark);

  const pc = summary.patternCounts || { K: 0, T: 0, P: 0, flaggedQuestions: 0 };
  const totalQCount = Math.max(1, summary.totalQuestionsCount || 11);
  if (pc.flaggedQuestions > 0) {
    drawTextTop(
      page,
      `Ticked out of ${totalQCount} Qs (facts, structure, timing):`,
      rCardX + 14,
      diagTop + 29,
      fonts.regular,
      7.6,
      C.slate600,
    );
    const patRows = [
      { label: 'Topic Knowledge', count: pc.K, color: C.crimson },
      { label: 'Question Technique', count: pc.T, color: C.amber },
      { label: 'Exam Timing', count: pc.P, color: C.cobalt },
    ];
    patRows.forEach((pr, idx) => {
      const py = diagTop + 45 + idx * 15.5;
      drawTextTop(page, pr.label, rCardX + 14, py, fonts.bold, 8.4, C.slate700);
      drawProgressBar(page, rCardX + 105, py - 6.5, 92, 6.5, Math.min(1, pr.count / totalQCount), pr.color);
      drawRightTextTop(
        page,
        `${pr.count}/${totalQCount} Qs`,
        rCardX + halfW - 12,
        py,
        fonts.bold,
        8.3,
        C.slate900,
      );
    });
  } else {
    const noFlagLines = wrapText(
      'No self-review checkboxes were ticked on your form — see Pages 2–3 for question-by-question feedback.',
      fonts.regular,
      8.8,
      halfW - 26,
      3,
    );
    noFlagLines.forEach((ln, idx) => {
      drawTextTop(page, ln, rCardX + 14, diagTop + 37 + idx * 12.5, fonts.regular, 8.8, C.slate700);
    });
  }

  // Divider inside right card
  page.drawLine({
    start: { x: rCardX + 14, y: PAGE_H - (diagTop + 88) },
    end: { x: rCardX + halfW - 12, y: PAGE_H - (diagTop + 88) },
    thickness: 0.6,
    color: C.slate200,
  });

  const hasRecordedHabits = (pupil.revisionHabits || []).length > 0 || Boolean(pupil.revisionHabitOther);
  const habitPrefix = hasRecordedHabits ? 'HABIT UPGRADE:' : 'RECOMMENDED ROUTINE:';
  drawTextTop(page, habitPrefix, rCardX + 14, diagTop + 100, fonts.bold, 7.6, C.cobalt);
  const habitText = cleanHabitTakeaway(revisionUpgrades, coachingBand?.id);
  const habitLines = wrapText(habitText, fonts.regular, 9.1, halfW - 26, 2);
  habitLines.forEach((ln, idx) => {
    drawTextTop(page, ln, rCardX + 14, diagTop + 113 + idx * 12.2, fonts.regular, 9.1, C.slate900);
  });

  // ── 4. Your Next 3 x 20-Minute Revision Roadmap (top=400..640) ─────────────
  const sessHeadingY = 408;
  drawTextTop(page, 'YOUR NEXT 3 x 20-MINUTE REVISION SESSIONS', MX, sessHeadingY, fonts.bold, 11.2, C.slate900);
  drawRightTextTop(page, 'Short spaced bursts beat cramming', PAGE_W - MX, sessHeadingY, fonts.italic, 8.6, C.slate500);

  const dayHints = ['Session 1 · Day 1', 'Session 2 · Day 2', 'Session 3 · Day 5'];
  const sessionsToRender = revisionSessions.slice(0, 3);
  sessionsToRender.forEach((sess, idx) => {
    const cardTop = 418 + idx * 75;
    const cardH = 68;
    const isDone = Boolean(sessionChecks[idx]);
    const accent = idx === 0 ? C.cobalt : idx === 1 ? C.amber : C.emerald;

    drawRoundedCard(page, MX, cardTop, CW, cardH, 8, {
      fill: C.white,
      borderColor: C.slate300,
      borderWidth: 0.75,
    });
    drawLeftAccentStrip(page, MX, cardTop, cardH, accent, 3.5);

    // Left badge column
    drawCheckbox(page, MX + 12, cardTop + 14, 12, isDone);
    drawTextTop(page, dayHints[idx] || `Session ${idx + 1}`, MX + 29, cardTop + 23, fonts.bold, 8.6, C.slate900);
    drawTextTop(page, '20 mins', MX + 29, cardTop + 37, fonts.bold, 8.1, accent);

    // Vertical subtle divider
    page.drawLine({
      start: { x: MX + 110, y: PAGE_H - (cardTop + 10) },
      end: { x: MX + 110, y: PAGE_H - (cardTop + cardH - 10) },
      thickness: 0.6,
      color: C.slate200,
    });

    // Centre target (up to 2 lines, 0 ellipsis) + 20-min routine
    const titleLines = wrapText(shortenSessionTitle(sess.title), fonts.bold, 9.4, 250, 2);
    titleLines.forEach((ln, li) => {
      drawTextTop(page, ln, MX + 119, cardTop + 18 + li * 11.2, fonts.bold, 9.4, C.slate900);
    });
    const stepsStartY = cardTop + 19 + titleLines.length * 11.2 + 2;
    const stepLines = wrapText(sanitizeWinAnsi(sess.steps || ''), fonts.regular, 8.6, 250, 2);
    stepLines.forEach((ln, li) => {
      drawTextTop(page, ln, MX + 119, stepsStartY + li * 10.8, fonts.regular, 8.6, C.slate600);
    });

    // Right clickable pills
    const links = Array.isArray(sess.links) ? sess.links.slice(0, 2) : [];
    const pillAreaX = MX + 375;
    links.forEach((lnk, li) => {
      const py = links.length === 1 ? cardTop + 25 : cardTop + 12 + li * 23;
      drawPillButton(pdfDoc, page, fonts, formatActionPillLabel(lnk.label), lnk.url, pillAreaX, py, {
        maxWidth: 138,
        height: 18.5,
        fontSize: 7.9,
      });
    });
  });

  // ── 5. Bottom High-Impact Takeaway Card (top=648, h=146) ───────────────────
  const botTop = 648;
  const botH = 146;
  const useGrade79 = coachingBand?.id === 'grade79' && grade79Guidance.length > 0;

  if (useGrade79) {
    drawRoundedCard(page, MX, botTop, CW, botH, 8, {
      fill: C.purpleTint,
      borderColor: C.purpleBorder,
      borderWidth: 0.85,
    });
    drawLeftAccentStrip(page, MX, botTop, botH, C.purple, 3.5);
    drawTextTop(page, 'GRADE 7–9 FINE-MARGIN EXAMINER POLISH', MX + 14, botTop + 19, fonts.bold, 8.6, C.purpleDark);

    grade79Guidance.slice(0, 2).forEach((g, idx) => {
      const gy = botTop + 39 + idx * 48;
      const head = `${shortPaperTag(g.paperShort)} · ${cleanQuestionLabel(g.qLabel)} (${g.scoreLabel})`;
      drawTextTop(page, head, MX + 14, gy, fonts.bold, 9.5, C.slate900);
      if (g.wagollUrl) {
        drawPillButton(pdfDoc, page, fonts, 'View Grade 9 Model ->', g.wagollUrl, PAGE_W - MX - 128, gy - 11, {
          maxWidth: 116,
          height: 16.5,
          fontSize: 7.8,
          fill: C.white,
          borderColor: C.purpleBorder,
          textColor: C.purpleDark,
        });
      }
      const tipLines = wrapText(shortenFixRule(g.tip), fonts.regular, 9.1, CW - 28, 2);
      tipLines.forEach((ln, li) => {
        drawTextTop(page, ln, MX + 14, gy + 14 + li * 12, fonts.regular, 9.1, C.slate700);
      });
    });
  } else {
    drawRoundedCard(page, MX, botTop, CW, botH, 8, {
      fill: C.amberTint,
      borderColor: C.amberBorder,
      borderWidth: 0.85,
    });
    drawLeftAccentStrip(page, MX, botTop, botH, C.amber, 3.5);
    drawTextTop(page, 'KEY QUESTION-TECHNIQUE RULES TO LOCK IN', MX + 14, botTop + 19, fonts.bold, 8.6, C.amberDark);

    const skillItems = topSkills.slice(0, 2);
    if (skillItems.length > 0) {
      skillItems.forEach((s, idx) => {
        const sy = botTop + 37 + idx * 43;
        const head = `${idx + 1}. ${shortPaperTag(s.paperShort)} · ${cleanQuestionLabel(s.qLabel)} (-${pluralMarks(s.lostMarks)})`;
        drawTextTop(page, head, MX + 14, sy, fonts.bold, 9.4, C.slate900);
        if (s.practiceUrl) {
          drawPillButton(pdfDoc, page, fonts, 'View WAGOLLs ->', s.practiceUrl, PAGE_W - MX - 104, sy - 11, {
            maxWidth: 92,
            height: 16.5,
            fontSize: 7.8,
            fill: C.white,
            borderColor: C.amberBorder,
            textColor: C.amberDark,
          });
        }
        const rLines = wrapText(shortenFixRule(s.fixRule), fonts.regular, 9.0, CW - 28, 2);
        rLines.forEach((ln, li) => {
          drawTextTop(page, ln, MX + 14, sy + 13.5 + li * 12, fonts.regular, 9.0, C.slate700);
        });
      });
    } else {
      drawTextTop(
        page,
        'Strong technique across papers — focus on exact dates and named examples from your paper breakdown pages.',
        MX + 14,
        botTop + 44,
        fonts.regular,
        9.6,
        C.slate700,
      );
    }

    if (spagGuidance) {
      const spagQShort = String(spagGuidance.qLabel || '')
        .replace(/Paper \d(?: \(Booklet [BP]\))?\s*/i, 'P3 ')
        .replace(/\s*Interp Judgement/i, '');
      const cleanSpagTip = String(spagGuidance.tip || '')
        .replace(/focus on needed more /i, 'add ')
        .replace(/SPaG \(\d+\/\d+\):\s*/i, '');
      const spagLine = `SPaG Quick Gain (${spagQShort} — ${spagGuidance.spagScore}/${spagGuidance.spagMax}): ${cleanSpagTip}`;
      const spagWrapped = wrapText(spagLine, fonts.bold, 8.2, CW - 28, 2);
      spagWrapped.forEach((ln, li) => {
        drawTextTop(page, ln, MX + 14, botTop + 125 + li * 10, fonts.bold, 8.2, C.purpleDark);
      });
    }
  }

  drawFooter(page, fonts, 1, totalPages);
}

function buildPaperSpecificLinks(paper, topWeakTopics, origin) {
  const unitId = paper?.unitId || '';
  const specId = paper?.specId || '';
  const hasFullUnit = Boolean(unitId);
  const matchingTopics = (topWeakTopics || []).filter(
    (t) => t.paperSlot === paper.slot || (unitId && t.unitId === unitId),
  );

  const seenUrls = new Set();
  const links = [];
  const pushLink = (label, url) => {
    if (!url || seenUrls.has(url)) return;
    seenUrls.add(url);
    links.push({ label: shortenLinkLabel(label), url });
  };

  for (const t of matchingTopics) {
    for (const lnk of t.links || []) {
      pushLink(lnk.label, lnk.url);
      if (links.length >= 4) break;
    }
    if (links.length >= 4) break;
  }

  if (hasFullUnit) {
    if (links.length < 3) pushLink('Lessons & Audio', `${origin}/?view=lessons&unit=${encodeURIComponent(unitId)}`);
    if (links.length < 4) pushLink('Topic Quiz & Flashcards', `${origin}/?view=quiz&unit=${encodeURIComponent(unitId)}`);
    if (links.length < 4) pushLink('Exam WAGOLLs', `${origin}/?view=mock-exams&unit=${encodeURIComponent(unitId)}&tab=questions`);
    if (links.length < 4) pushLink('Spec & Mind Map', `${origin}/?view=mock-exams&unit=${encodeURIComponent(unitId)}&tab=spec`);
  } else if (specId) {
    pushLink(`Open ${paper.code || ''} Spec Sheet`, `${origin}/?view=mock-review&spec=${encodeURIComponent(specId)}`);
  }

  const weakSummary =
    matchingTopics.length > 0
      ? matchingTopics
          .slice(0, 2)
          .map((t) => `${cleanQuestionLabel(compactKeyTopic(t.keyTopicTitle))} (-${t.lostMarks}m)`)
          .join('   •   ')
      : Number(paper.pct || 0) >= 85
        ? 'High mastery achieved — sharpen fine-margin Level 4 criteria & unseen timed mock questions:'
        : 'Jump directly to your lessons, flashcards, and Grade 9 WAGOLL models for this paper:';

  return { weakSummary, links: links.slice(0, 4) };
}

function ktStatusStyle(status) {
  switch (status) {
    case 'priority':
      return {
        border: C.crimsonBorder,
        hdrFill: C.crimsonTint,
        badgeFill: C.crimson,
        badgeText: C.white,
        rowFill: C.crimsonTint,
        rowBorder: C.crimsonBorder,
        textColor: C.crimsonDark,
        boxBorder: C.crimson,
      };
    case 'developing':
      return {
        border: C.amberBorder,
        hdrFill: C.amberTint,
        badgeFill: C.amber,
        badgeText: C.white,
        rowFill: C.amberTint,
        rowBorder: C.amberBorder,
        textColor: C.amberDark,
        boxBorder: C.amber,
      };
    case 'strong':
      return {
        border: C.emeraldBorder,
        hdrFill: C.emeraldTint,
        badgeFill: C.emerald,
        badgeText: C.white,
        rowFill: C.emeraldTint,
        rowBorder: C.emeraldBorder,
        textColor: C.emeraldDark,
        boxBorder: C.emerald,
      };
    default:
      return {
        border: C.slate300,
        hdrFill: C.slate100,
        badgeFill: C.slate500,
        badgeText: C.white,
        rowFill: C.slate50,
        rowBorder: C.slate200,
        textColor: C.slate700,
        boxBorder: C.slate400,
      };
  }
}

function drawLessonCheckRow(pdfDoc, page, fonts, lesson, groupStatus, rowX, rowTop, rowW, rowH, opts = {}) {
  const {
    startFontSize = 7.3,
    minFontSize = 6.2,
    maxLines = 2,
    boxSize = 7.2,
    padX = 5.5,
    showDivider = false,
  } = opts;

  const isHighGap = lesson.isPriority && (groupStatus === 'priority' || Number(lesson.lostMarks || 0) >= 3);
  const st = lesson.isPriority
    ? ktStatusStyle(isHighGap ? 'priority' : 'developing')
    : { rowFill: C.white, rowBorder: C.slate200, textColor: C.cobaltDark, boxBorder: C.slate400 };

  if (lesson.isPriority) {
    drawRoundedCard(page, rowX + 2.5, rowTop + 1, rowW - 5, Math.max(8, rowH - 2), 3.5, {
      fill: st.rowFill,
      borderColor: st.rowBorder,
      borderWidth: 0.55,
    });
  } else if (showDivider) {
    page.drawLine({
      start: { x: rowX + padX, y: PAGE_H - rowTop },
      end: { x: rowX + rowW - padX, y: PAGE_H - rowTop },
      thickness: 0.45,
      color: C.slate100,
    });
  }

  const labelFont = lesson.isPriority ? fonts.bold : fonts.regular;
  const textX = rowX + padX + boxSize + 4.5;
  const maxTextW = rowW - (textX - rowX) - 5;
  const fullLabel = `${lesson.code}: ${lesson.title}`;
  const { lines, fontSize } = wrapTextNoTruncate(fullLabel, labelFont, startFontSize, minFontSize, maxTextW, maxLines);
  const lineStep = fontSize * 1.15;
  const blockH = Math.max(fontSize, (lines.length - 1) * lineStep + fontSize * 0.78);
  const firstBaseline = rowTop + (rowH - blockH) / 2 + fontSize * 0.76;

  // Align mini print-revision checkbox with the top line of text
  const boxTop = Math.max(rowTop + 2.5, firstBaseline - boxSize * 0.88);
  drawRoundedCard(page, rowX + padX, boxTop, boxSize, boxSize, 1.6, {
    fill: C.white,
    borderColor: lesson.isPriority ? st.boxBorder : C.slate400,
    borderWidth: lesson.isPriority ? 0.85 : 0.7,
  });

  lines.forEach((ln, li) => {
    drawTextTop(page, ln, textX, firstBaseline + li * lineStep, labelFont, fontSize, st.textColor);
  });

  if (lesson.url) {
    addLinkAnnotation(pdfDoc, page, rowX + 2, rowTop + 0.5, rowW - 4, Math.max(8, rowH - 1), lesson.url);
  }
}

function drawLegendItem(page, fonts, rightEdgeX, topY, kind, color, label) {
  const lblW = fonts.regular.widthOfTextAtSize(label, 6.8);
  const textX = rightEdgeX - lblW;
  drawTextTop(page, label, textX, topY + 14.0, fonts.regular, 6.8, C.slate600);
  if (kind === 'box') {
    drawRoundedCard(page, textX - 9, topY + 8.3, 6, 6, 1.3, {
      fill: C.white,
      borderColor: C.slate400,
      borderWidth: 0.7,
    });
    return textX - 18;
  }
  page.drawCircle({ x: textX - 5.5, y: PAGE_H - (topY + 11.3), size: 2.8, color });
  return textX - 16;
}

function renderPaperLessonLaunchpad(pdfDoc, page, fonts, paper, reviewPayload, origin, topY, boxH) {
  drawRoundedCard(page, MX, topY, CW, boxH, 8, {
    fill: C.slate50,
    borderColor: C.slate300,
    borderWidth: 0.85,
  });
  drawLeftAccentStrip(page, MX, topY, boxH, C.cobalt, 3.5);

  // Right-aligned RAG + print-checkbox legend (measure left boundary first so title never collides)
  let cursorRight = PAGE_W - MX - 11;
  cursorRight = drawLegendItem(page, fonts, cursorRight, topY, 'box', C.slate400, 'Untested (Still Revise)');
  cursorRight = drawLegendItem(page, fonts, cursorRight, topY, 'dot', C.emerald, 'Strong');
  cursorRight = drawLegendItem(page, fonts, cursorRight, topY, 'dot', C.amber, 'Polish');
  const legendLeftX = drawLegendItem(page, fonts, cursorRight, topY, 'dot', C.crimson, 'Mock Gap');

  const paperShortUpper = shortPaperTag(paper.shortTitle).toUpperCase();
  const hdrMaxW = Math.max(120, legendLeftX - (MX + 13) - 6);
  const hdrFit = fitLineAutoSize(
    `COMPLETE ${paperShortUpper} LESSON LAUNCHPAD`,
    fonts.bold,
    8.0,
    6.8,
    hdrMaxW,
  );
  drawTextTop(
    page,
    hdrFit.text,
    MX + 13,
    topY + 14.5,
    fonts.bold,
    hdrFit.fontSize,
    C.cobaltDark,
  );

  const groups = Array.isArray(paper.ktLessonGroups) ? paper.ktLessonGroups : [];
  const gridX = MX + 9;
  const gridTop = topY + 21.5;
  const gridW = CW - 18; // 505.28 pt
  const gridH = boxH - 44.5; // leaves 23pt at bottom for the Whole-Unit Study Strip

  if (groups.length === 0) {
    // Graceful fallback if rendering an older cached JSON payload without ktLessonGroups
    const { weakSummary, links } = buildPaperSpecificLinks(paper, reviewPayload.topWeakTopics, origin);
    const wLines = wrapText(weakSummary, fonts.regular, 9.0, CW - 28, 3);
    wLines.forEach((ln, li) => {
      drawTextTop(page, ln, MX + 14, gridTop + 20 + li * 12, fonts.regular, 9.0, C.slate700);
    });
    let px = MX + 14;
    links.forEach((lnk) => {
      const remW = PAGE_W - MX - 14 - px;
      if (remW < 75) return;
      const w = drawPillButton(pdfDoc, page, fonts, formatActionPillLabel(lnk.label), lnk.url, px, gridTop + 72, {
        maxWidth: Math.min(142, remW),
        height: 19,
        fontSize: 8.0,
        fill: C.white,
        borderColor: C.blueBorder,
        textColor: C.cobalt,
      });
      px += w + 8;
    });
  } else if (groups.length <= 3) {
    // Mode 1: 3 side-by-side Key Topic columns (e.g. CME / Cold War / Elizabeth / American West)
    const cols = groups.length;
    const colGap = 7;
    const cardW = (gridW - colGap * (cols - 1)) / cols;
    const cardH = gridH;

    groups.forEach((grp, gIdx) => {
      const cx = gridX + gIdx * (cardW + colGap);
      const cy = gridTop;
      const st = ktStatusStyle(grp.status);

      drawRoundedCard(page, cx, cy, cardW, cardH, 6, {
        fill: C.white,
        borderColor: st.border,
        borderWidth: 0.85,
      });
      const hdrH = 26;
      drawRoundedCard(page, cx + 0.6, cy + 0.6, cardW - 1.2, hdrH, 5.2, {
        fill: st.hdrFill,
      });

      drawTextTop(page, grp.ktBadge, cx + 6, cy + 10.6, fonts.bold, 7.9, C.slate900);
      const statusTxt = sanitizeWinAnsi(grp.statusLabel || 'NOT IN MOCK');
      const statusW = Math.max(36, fonts.bold.widthOfTextAtSize(statusTxt, 6.2) + 9);
      drawRoundedCard(page, cx + cardW - statusW - 5, cy + 3.2, statusW, 10.5, 3, { fill: st.badgeFill });
      drawTextTop(page, statusTxt, cx + cardW - statusW - 0.5, cy + 10.4, fonts.bold, 6.2, st.badgeText);

      const ktFit = fitLineAutoSize(grp.ktTitle, fonts.bold, 7.0, 5.9, cardW - 12);
      drawTextTop(page, ktFit.text, cx + 6, cy + 21.5, fonts.bold, ktFit.fontSize, C.slate700);

      const lessons = Array.isArray(grp.lessons) ? grp.lessons : [];
      const lessonsTop = cy + hdrH + 2;
      const availH = cardH - hdrH - 4;
      const rowH = availH / Math.max(1, lessons.length);

      lessons.forEach((lsn, lIdx) => {
        drawLessonCheckRow(pdfDoc, page, fonts, lsn, grp.status, cx, lessonsTop + lIdx * rowH, cardW, rowH, {
          startFontSize: 7.3,
          minFontSize: 6.1,
          maxLines: 3,
          boxSize: 7.3,
          padX: 5.5,
          showDivider: lIdx > 0,
        });
      });
    });
  } else if (groups.length === 4) {
    // Mode 2: Spacious 2x2 Key Topic Grid (e.g. USA 1954-75, Weimar, Russia — zero title truncation)
    const colGap = 8;
    const rowGap = 5.5;
    const cardW = (gridW - colGap) / 2; // 248.64 pt
    const cardH = (gridH - rowGap) / 2; // ~101.75 pt

    groups.forEach((grp, gIdx) => {
      const col = gIdx % 2;
      const row = Math.floor(gIdx / 2);
      const cx = gridX + col * (cardW + colGap);
      const cy = gridTop + row * (cardH + rowGap);
      const st = ktStatusStyle(grp.status);

      drawRoundedCard(page, cx, cy, cardW, cardH, 6, {
        fill: C.white,
        borderColor: st.border,
        borderWidth: 0.85,
      });
      const hdrH = 17.5;
      drawRoundedCard(page, cx + 0.6, cy + 0.6, cardW - 1.2, hdrH, 5.2, {
        fill: st.hdrFill,
      });

      const statusTxt = sanitizeWinAnsi(grp.statusLabel || 'NOT IN MOCK');
      const statusW = Math.max(38, fonts.bold.widthOfTextAtSize(statusTxt, 6.2) + 9);
      drawRoundedCard(page, cx + cardW - statusW - 5, cy + 3.6, statusW, 10.5, 3, { fill: st.badgeFill });
      drawTextTop(page, statusTxt, cx + cardW - statusW - 0.5, cy + 10.9, fonts.bold, 6.2, st.badgeText);

      const headerLabel = `${grp.ktBadge}: ${grp.ktTitle}`;
      const ktFit = fitLineAutoSize(headerLabel, fonts.bold, 7.4, 6.0, cardW - statusW - 15);
      drawTextTop(page, ktFit.text, cx + 6, cy + 12.1, fonts.bold, ktFit.fontSize, C.slate900);

      const lessons = Array.isArray(grp.lessons) ? grp.lessons : [];
      const lessonsTop = cy + hdrH + 1.5;
      const availH = cardH - hdrH - 3;
      const rowH = availH / Math.max(1, lessons.length);

      lessons.forEach((lsn, lIdx) => {
        drawLessonCheckRow(pdfDoc, page, fonts, lsn, grp.status, cx, lessonsTop + lIdx * rowH, cardW, rowH, {
          startFontSize: 7.3,
          minFontSize: 6.2,
          maxLines: 2,
          boxSize: 7.0,
          padX: 5.5,
          showDivider: lIdx > 0,
        });
      });
    });
  } else {
    // Mode 3: 5-column Thematic Eras + Historic Environment (Paper 1: Medicine, Crime, Warfare, Migrants)
    const cols = groups.length;
    const colGap = 4.5;
    const cardW = (gridW - colGap * (cols - 1)) / cols;
    const cardH = gridH;

    groups.forEach((grp, gIdx) => {
      const cx = gridX + gIdx * (cardW + colGap);
      const cy = gridTop;
      const st = ktStatusStyle(grp.status);

      drawRoundedCard(page, cx, cy, cardW, cardH, 5.5, {
        fill: C.white,
        borderColor: st.border,
        borderWidth: 0.8,
      });
      const hdrH = 22.5;
      drawRoundedCard(page, cx + 0.5, cy + 0.5, cardW - 1.0, hdrH, 4.8, {
        fill: st.hdrFill,
      });

      drawTextTop(page, grp.ktBadge, cx + 4.5, cy + 9.5, fonts.bold, 7.0, C.slate900);
      const compactBadge =
        grp.status === 'priority' || grp.status === 'developing'
          ? `-${grp.lostMarks}m`
          : grp.status === 'strong'
            ? 'OK'
            : 'REV';
      const statusW = Math.max(20, fonts.bold.widthOfTextAtSize(compactBadge, 5.7) + 6);
      drawRoundedCard(page, cx + cardW - statusW - 4, cy + 2.8, statusW, 9.2, 2.5, { fill: st.badgeFill });
      drawTextTop(page, compactBadge, cx + cardW - statusW - 1, cy + 9.2, fonts.bold, 5.7, st.badgeText);

      const ktFit = fitLineAutoSize(grp.ktTitle, fonts.regular, 6.2, 5.3, cardW - 9);
      drawTextTop(page, ktFit.text, cx + 4.5, cy + 19.0, fonts.regular, ktFit.fontSize, C.slate700);

      const lessons = Array.isArray(grp.lessons) ? grp.lessons : [];
      const lessonsTop = cy + hdrH + 1.5;
      const availH = cardH - hdrH - 3;
      const rowH = availH / Math.max(1, lessons.length);

      lessons.forEach((lsn, lIdx) => {
        drawLessonCheckRow(pdfDoc, page, fonts, lsn, grp.status, cx, lessonsTop + lIdx * rowH, cardW, rowH, {
          startFontSize: 6.2,
          minFontSize: 5.2,
          maxLines: 4,
          boxSize: 5.8,
          padX: 3.8,
          showDivider: lIdx > 0,
        });
      });
    });
  }

  // Bottom 3-Button Whole-Unit Study Strip
  const stripTop = topY + boxH - 20.5;
  drawTextTop(page, 'Whole-Unit Practice:', MX + 11, stripTop + 10.8, fonts.bold, 7.4, C.slate600);

  let btnX = MX + 98;
  const unitId = paper?.unitId || '';
  const hasFullUnit = Boolean(unitId) && paper?.hasFullUnit !== false;
  if (hasFullUnit && unitId) {
    const unitButtons = [
      {
        label: 'Topic Quiz & Flashcards ->',
        url: `${origin}/?view=quiz&unit=${encodeURIComponent(unitId)}`,
      },
      {
        label: 'All Grade 9 WAGOLLs ->',
        url: `${origin}/?view=mock-exams&unit=${encodeURIComponent(unitId)}&tab=questions`,
      },
      {
        label: 'Official Spec & Mind Map ->',
        url: `${origin}/?view=mock-exams&unit=${encodeURIComponent(unitId)}&tab=spec`,
      },
    ];
    unitButtons.forEach((b) => {
      const remW = PAGE_W - MX - 10 - btnX;
      if (remW < 85) return;
      const w = drawPillButton(pdfDoc, page, fonts, b.label, b.url, btnX, stripTop, {
        maxWidth: Math.min(144, remW),
        height: 15.5,
        fontSize: 7.4,
        padX: 9,
        fill: C.white,
        borderColor: C.blueBorder,
        textColor: C.cobalt,
      });
      btnX += w + 8;
    });
  } else if (paper?.specId) {
    drawPillButton(
      pdfDoc,
      page,
      fonts,
      `Open Official ${paper.code || ''} Specification ->`,
      `${origin}/?view=mock-review&spec=${encodeURIComponent(paper.specId)}`,
      btnX,
      stripTop,
      {
        maxWidth: 220,
        height: 15.5,
        fontSize: 7.4,
        padX: 10,
        fill: C.white,
        borderColor: C.blueBorder,
        textColor: C.cobalt,
      },
    );
  }
}

function renderPaperDeepDivePage(pdfDoc, page, fonts, paper, paperIdx, reviewPayload, totalPages) {
  const origin = SITE_ORIGIN_FALLBACK;
  const greenPenFix = reviewPayload.greenPenFix || {};
  const paperRatio = paper.maxMarks ? paper.score / paper.maxMarks : 0;
  const paperTier = tierColors(paperRatio);

  // ── 1. Paper Hero Header (top=26, h=62) ────────────────────────────────────
  drawRoundedCard(page, MX, 26, CW, 62, 9, { fill: C.navy });
  drawTextTop(
    page,
    `EXAM PAPER ${paperIdx + 1} DEEP-DIVE  •  ${paper.optionCode || paper.paperLabel}`,
    MX + 16,
    45,
    fonts.bold,
    8.2,
    C.sky,
  );
  const paperTitleRaw = `${paper.paperLabel}: ${paper.shortTitle}`;
  let pTitleSize = 15.0;
  while (pTitleSize > 11.5 && fonts.bold.widthOfTextAtSize(sanitizeWinAnsi(paperTitleRaw), pTitleSize) > 350) {
    pTitleSize -= 0.4;
  }
  drawTextTop(page, paperTitleRaw, MX + 16, 70, fonts.bold, pTitleSize, C.white);

  const badgeW = 114;
  drawRoundedCard(page, PAGE_W - MX - 14 - badgeW, 36, badgeW, 42, 7, { fill: paperTier.fill });
  const scoreBadgeTxt = `${paper.score} / ${paper.maxMarks}`;
  const sbw = fonts.bold.widthOfTextAtSize(scoreBadgeTxt, 14.5);
  drawTextTop(page, scoreBadgeTxt, PAGE_W - MX - 14 - badgeW + (badgeW - sbw) / 2, 56, fonts.bold, 14.5, C.white);
  const pctBadgeTxt = `${paper.pct}%`;
  const pbw = fonts.bold.widthOfTextAtSize(pctBadgeTxt, 9.5);
  drawTextTop(page, pctBadgeTxt, PAGE_W - MX - 14 - badgeW + (badgeW - pbw) / 2, 71, fonts.bold, 9.5, C.white);

  // ── 2. Question Mastery Bar Chart (top=96, h=122) ──────────────────────────
  const qs = Array.isArray(paper.questions) ? paper.questions : [];
  const chartTop = 96;
  const chartH = 122;
  drawRoundedCard(page, MX, chartTop, CW, chartH, 8, {
    fill: C.white,
    borderColor: C.slate200,
    borderWidth: 0.85,
  });
  drawTextTop(page, 'QUESTION MASTERY PROFILE', MX + 14, chartTop + 18, fonts.bold, 8, C.slate500);

  // Legend top-right
  const legendItems = [
    { label: 'Strong (>=75%)', color: C.emerald, x: PAGE_W - MX - 246 },
    { label: 'Developing (50-74%)', color: C.amber, x: PAGE_W - MX - 168 },
    { label: 'Priority (<50%)', color: C.crimson, x: PAGE_W - MX - 78 },
  ];
  legendItems.forEach((lg) => {
    page.drawCircle({ x: lg.x, y: PAGE_H - (chartTop + 15), size: 3.2, color: lg.color });
    drawTextTop(page, lg.label, lg.x + 6, chartTop + 17.5, fonts.regular, 7.4, C.slate600);
  });

  const barRowPitch = qs.length <= 5 ? 17.2 : qs.length === 6 ? 14.8 : 12.6;
  const barStartY = chartTop + 34;
  qs.slice(0, 7).forEach((q, idx) => {
    const ry = barStartY + idx * barRowPitch;
    const rowMax = Number(q.maxMarks || 0) + Number(q.spagMax || 0);
    const rowTotal = Number(q.score || 0) + Number(q.spagScore || 0);
    const ratio = rowMax > 0 ? rowTotal / rowMax : 0;
    const tier = q.entered ? tierColors(ratio) : { fg: C.slate400, fill: C.slate300 };
    const qLbl = cleanQuestionLabel(q.label);
    drawTextTop(page, qLbl, MX + 14, ry, fonts.bold, 8.7, C.slate900);
    drawProgressBar(page, MX + 148, ry - 7.5, 266, 8.5, q.entered ? ratio : 0, tier.fill);
    const scoreTxt = q.notAttempted
      ? `0/${q.maxMarks} (Blank)`
      : typeof q.spagScore === 'number'
        ? `${q.score}/${q.maxMarks} (+${q.spagScore} SPaG)`
        : `${q.score}/${q.maxMarks} (${Math.round(ratio * 100)}%)`;
    drawRightTextTop(page, scoreTxt, PAGE_W - MX - 14, ry, fonts.bold, 8.5, tier.fg);
  });

  // ── 3. Dynamic-Height Question-by-Question Audit (top=240, h=298) ──────────
  drawTextTop(page, 'QUESTION-BY-QUESTION DIAGNOSTIC AUDIT', MX, 234, fonts.bold, 10.5, C.slate900);
  const auditTop = 242;
  const auditH = 296;
  drawRoundedCard(page, MX, auditTop, CW, auditH, 8, {
    fill: C.white,
    borderColor: C.slate200,
    borderWidth: 0.85,
  });

  // Header strip inside audit card
  drawRoundedCard(page, MX + 1, auditTop + 1, CW - 2, 20, 7, { fill: C.slate100 });
  drawTextTop(page, 'QUESTION & MARK', MX + 12, auditTop + 14, fonts.bold, 7.6, C.slate600);
  drawTextTop(page, 'SPEC TOPIC & QUESTION FOCUS', MX + 136, auditTop + 14, fonts.bold, 7.6, C.slate600);
  drawTextTop(page, 'KEY TAKEAWAY & YOUR NOTE', MX + 318, auditTop + 14, fonts.bold, 7.6, C.slate600);

  const catNames = { K: 'Facts', T: 'Technique', P: 'Timing' };
  const minAuditRowH = qs.length >= 7 ? 31 : 36;
  const preparedRows = qs.slice(0, 7).map((q) => {
    const rowMax = Number(q.maxMarks || 0) + Number(q.spagMax || 0);
    const rowTotal = Number(q.score || 0) + Number(q.spagScore || 0);
    const ratio = rowMax > 0 ? rowTotal / rowMax : 0;
    const tier = q.entered ? tierColors(ratio) : { fg: C.slate500, tint: C.slate100, border: C.slate300 };

    const qClean = cleanQuestionLabel(q.label);
    const col1HasSub = /\(Importance\)/i.test(qClean);
    const col1Main = col1HasSub ? qClean.replace(/\s*\(Importance\)/i, '') : qClean;

    const ktLabel =
      (q.keyTopicTitle === 'Not selected' || !q.keyTopicTitle) && q.topicClue
        ? q.topicClue
        : compactKeyTopic(q.keyTopicTitle || 'Topic not logged');
    const ktLines = wrapText(ktLabel, fonts.bold, 8.4, 172, 3);
    const stemLines = q.questionStem ? wrapText(q.questionStem, fonts.italic, 7.7, 172, 3) : [];

    const reasonList = Array.isArray(q.selectedReasons) ? q.selectedReasons : [];
    const diagLines = [];
    if (reasonList.length > 0) {
      const merged = reasonList
        .slice(0, 2)
        .map((r) => `${catNames[r.cat] || r.cat}: ${shortenReasonLabel(r.label)}`)
        .join('  •  ');
      wrapText(merged, fonts.regular, 8.3, 193, 3).forEach((t) =>
        diagLines.push({ t, italic: false, color: C.slate900 }),
      );
    }
    if (q.note) {
      wrapText(`Note: "${q.note}"`, fonts.italic, 8.1, 193, 4).forEach((t) =>
        diagLines.push({ t, italic: true, color: C.slate600 }),
      );
    }
    if (diagLines.length === 0) {
      const advice = buildUntaggedQuestionAdvice(q, ratio);
      const isStrongMsg = q.entered && q.lostMarks === 0;
      wrapText(advice, fonts.regular, 8.3, 193, 3).forEach((t) => {
        diagLines.push({
          t,
          italic: false,
          color: isStrongMsg ? C.emeraldDark : C.slate700,
        });
      });
    }

    const col1H = (col1HasSub ? 22 : 14) + 18;
    const col2H = ktLines.length * 10.6 + (stemLines.length ? 2 + stemLines.length * 9.8 : 0);
    const col3H = diagLines.length * 10.6;
    const neededH = Math.max(minAuditRowH, 12 + Math.max(col1H, col2H, col3H));
    return { q, rowMax, rowTotal, ratio, tier, col1Main, col1HasSub, ktLines, stemLines, diagLines, neededH };
  });

  const availAuditH = auditH - 22;
  const totalNeeded = Math.max(1, preparedRows.reduce((s, r) => s + r.neededH, 0));
  let curTop = auditTop + 22;

  preparedRows.forEach((pr, idx) => {
    const rowH =
      idx === preparedRows.length - 1
        ? auditTop + auditH - curTop
        : Math.max(minAuditRowH, Math.round((availAuditH * pr.neededH) / totalNeeded));
    const rTop = curTop;
    curTop += rowH;

    if (idx % 2 === 1) {
      page.drawRectangle({
        x: MX + 1,
        y: PAGE_H - (rTop + rowH - 1),
        width: CW - 2,
        height: rowH - 1,
        color: C.slate50,
      });
    }
    if (idx > 0) {
      page.drawLine({
        start: { x: MX + 8, y: PAGE_H - rTop },
        end: { x: PAGE_W - MX - 8, y: PAGE_H - rTop },
        thickness: 0.5,
        color: C.slate200,
      });
    }

    // Col 1: Label + optional (Importance) + score pill
    drawTextTop(page, pr.col1Main, MX + 12, rTop + 13, fonts.bold, 9.1, C.slate900);
    let pillTop = rTop + 19;
    if (pr.col1HasSub) {
      drawTextTop(page, 'Importance (8m)', MX + 12, rTop + 23, fonts.regular, 7.9, C.slate600);
      pillTop = rTop + 28;
    }
    const { q, tier } = pr;
    const mLabel = q.notAttempted
      ? `0/${q.maxMarks} Blank`
      : typeof q.spagScore === 'number'
        ? `${q.score}/${q.maxMarks} (+${q.spagScore} SPaG)`
        : `${q.score}/${q.maxMarks}`;
    const mw = Math.min(102, fonts.bold.widthOfTextAtSize(mLabel, 8.0) + 12);
    drawRoundedCard(page, MX + 12, pillTop, mw, 14.5, 4, {
      fill: tier.tint,
      borderColor: tier.border,
      borderWidth: 0.6,
    });
    drawTextTop(page, mLabel, MX + 18, pillTop + 10.2, fonts.bold, 8.0, tier.fg);

    // Col 2: Topic & full question stem (no truncation)
    let c2y = rTop + 13;
    pr.ktLines.forEach((ln) => {
      drawTextTop(page, ln, MX + 136, c2y, fonts.bold, 8.4, C.slate900);
      c2y += 10.6;
    });
    if (pr.stemLines.length > 0) {
      c2y += 1.5;
      pr.stemLines.forEach((ln) => {
        drawTextTop(page, ln, MX + 136, c2y, fonts.italic, 7.7, C.slate500);
        c2y += 9.8;
      });
    }

    // Col 3: Diagnostic takeaways / Smart score advice / Full pupil note
    let c3y = rTop + 13;
    pr.diagLines.forEach((dl) => {
      drawTextTop(
        page,
        dl.t,
        MX + 318,
        c3y,
        dl.italic ? fonts.italic : fonts.regular,
        8.2,
        dl.color,
      );
      c3y += 10.6;
    });
  });

  // ── 4. Complete Unit Lesson Launchpad (replaces blank Green-Pen box) ─────────
  const gpText = String(greenPenFix.response || '').trim();
  const typedMatchesPaper =
    Boolean(gpText) &&
    qs.some((q) => q.id === (greenPenFix.prompt?.targetQId || greenPenFix.targetQId));

  let launchpadTop = 544;
  let launchpadH = 254;

  if (typedMatchesPaper) {
    const gpBannerTop = 543;
    const gpBannerH = 31;
    drawRoundedCard(page, MX, gpBannerTop, CW, gpBannerH, 6, {
      fill: C.emeraldTint,
      borderColor: C.emeraldBorder,
      borderWidth: 0.75,
    });
    drawLeftAccentStrip(page, MX, gpBannerTop, gpBannerH, C.emerald, 3);
    drawTextTop(page, 'SAVED GREEN-PEN REWRITE:', MX + 12, gpBannerTop + 10.5, fonts.bold, 7.2, C.emeraldDark);
    const respLines = wrapText(gpText, fonts.regular, 7.7, CW - 140, 2);
    respLines.forEach((ln, li) => {
      drawTextTop(page, ln, MX + 128, gpBannerTop + 10.5 + li * 10.0, fonts.regular, 7.7, C.slate900);
    });
    launchpadTop = 578;
    launchpadH = 220;
  }

  renderPaperLessonLaunchpad(pdfDoc, page, fonts, paper, reviewPayload, origin, launchpadTop, launchpadH);

  drawFooter(page, fonts, paperIdx + 2, totalPages);
}

export async function buildMockReviewPdfBytes(reviewPayload = {}) {
  const pdfDoc = await PDFDocument.create();
  const regular = await pdfDoc.embedFont(StandardFonts.Helvetica);
  const bold = await pdfDoc.embedFont(StandardFonts.HelveticaBold);
  const italic = await pdfDoc.embedFont(StandardFonts.HelveticaOblique);
  const fonts = { regular, bold, italic };

  const pupil = reviewPayload.pupil || {};
  const papers = Array.isArray(reviewPayload.papers) ? reviewPayload.papers : [];
  const totalPages = 1 + papers.length;

  pdfDoc.setTitle(sanitizeWinAnsi(`GCSE History Mock Review — ${pupil.name || 'Pupil'}`));
  pdfDoc.setAuthor('The History Revision Hub');
  pdfDoc.setSubject('GCSE Edexcel (1HI0) Mock Review & Personalised Revision Dossier');
  pdfDoc.setCreator('The History Revision Hub');

  const p1 = pdfDoc.addPage([PAGE_W, PAGE_H]);
  renderExecutiveSummaryPage(pdfDoc, p1, fonts, reviewPayload, totalPages);

  papers.forEach((paper, idx) => {
    const pPage = pdfDoc.addPage([PAGE_W, PAGE_H]);
    renderPaperDeepDivePage(pdfDoc, pPage, fonts, paper, idx, reviewPayload, totalPages);
  });

  const compactPayload = {
    schema: 'hh-gcse-mock-review-v1',
    exportedAt: new Date().toISOString().replace(/\.\d{3}Z$/, 'Z'),
    ...reviewPayload,
  };
  const b64 = toBase64Utf8(JSON.stringify(compactPayload));
  const rawStream = pdfDoc.context.stream(`HH_MOCK_REVIEW_B64:${b64}:END_HH`);
  pdfDoc.catalog.set(PDFName.of('HHMockReview'), pdfDoc.context.register(rawStream));

  return pdfDoc.save({ useObjectStreams: false });
}

export async function buildMockReviewPdfBlob(reviewPayload = {}) {
  const bytes = await buildMockReviewPdfBytes(reviewPayload);
  return new Blob([bytes], { type: 'application/pdf' });
}
