/**
 * src/engine/exam_practice_adapter.js
 *
 * Canonical runtime normaliser for Stage-5 Written & GCSE Exam Practice tasks.
 *
 * Bridges the raw `ARRAY` (5 units) vs `OBJECT` (23 units) schema split in `data/*.json`
 * WITHOUT mutating raw curriculum JSON files (preserving 100% compatibility with all
 * CLI audit and PDF reprographic compilers).
 *
 * Normalises all 45 wrapper & question field variants across:
 *  - Pearson Edexcel GCSE (9–1) History (1HI0) — Papers 1, 2B, 2P, 3 (15 units)
 *  - AQA GCSE History (8145) — Papers 1A, 1B, 2A, 2B (9 units)
 *  - Cambridge OCR GCSE (9–1) Ancient History (J198) — Period & Depth Studies (4 units)
 *  - Key Stage 2 / Key Stage 3 fallback tasks where `exam_practice` is read
 */

import {
  getWorkbookUnitMapSync,
  getWorkbookPageAnchorSync as getWorkbookPageAnchor,
} from '../data/unit_runtime_loader.js';
import {
  getCanonicalGcsePaperCode,
  getRecommendedExamMins,
  getNonDuplicateExtraMockQuestions,
} from './lesson_exam_practice_panel.js';

const PAPER_3_UNITS = new Set([
  'weimar_nazi_germany',
  'russia_soviet_union',
  'maos_china',
  'usa',
]);

const EDEXCEL_SPAG_16_UNITS = new Set([
  'crime_punishment',
  'edexcel_medicine',
  'migrants_britain',
  'warfare_british_society',
  'russia_soviet_union',
  'maos_china',
  'weimar_nazi_germany',
  'usa',
]);

const AQA_SPAG_16_UNITS = new Set([
  'aqa_conflict_ww1',
  'aqa_conflict_interwar',
  'aqa_cold_war',
  'aqa_conflict_asia',
  'aqa_health_people',
  'aqa_power_people',
  'aqa_migration_empires',
]);

const OCR_PERIOD_STUDY_UNITS = new Set([
  'ocr_persian_empire',
  'ocr_foundations_of_rome',
]);

const UNITS_WITH_COMPANION_WORKBOOKS = new Set([
  'cold_war',
  'medieval_england',
  'great_war',
  'great_war_part2',
  'industrialisation_and_empire',
  'the_shoah',
  'monarchy_religion_power',
  'first_british_empire',
  'second_british_empire',
  'water_and_sanitation',
  'australia',
  'ks2_romans',
  'ks2_ww2',
]);

export function detectExamBoardId(unitId = '', unitData = null) {
  const uid = String(unitId || unitData?.id || '').trim();
  if (uid.startsWith('cie_') || /cambridge\s+igcse|0470|0977/i.test(String(unitData?.exam_board || ''))) {
    return 'CIE_0470';
  }
  if (uid.startsWith('igcse_edexcel_') || /4hi1|international\s+gcse/i.test(String(unitData?.exam_board || ''))) {
    return 'EDEXCEL_4HI1';
  }
  if (uid.startsWith('ocr_') || unitData?.exam_board === 'OCR_J198' || unitData?.is_ocr_ancient) {
    return 'OCR_J198';
  }
  if (uid.startsWith('aqa_') || String(unitData?.exam_board || '').startsWith('AQA')) {
    return 'AQA_8145';
  }
  if (uid.startsWith('ks2_') || unitData?.is_ks2) {
    return 'KS2';
  }
  if (UNITS_WITH_COMPANION_WORKBOOKS.has(uid) || unitData?.is_ks3) {
    return 'KS3';
  }
  return 'EDEXCEL_1HI0';
}

export function isNonExaminedBackgroundLesson(unitId, lesson, lessonIndex = -1) {
  return (
    unitId === 'cme_new' &&
    (lessonIndex === 0 ||
      lesson?.id === 'lesson_0' ||
      /^KT\s*1\.0\b/i.test(String(lesson?.title || '')))
  );
}

export function hasLessonExamPractice(lesson) {
  const ep = lesson?.exam_practice;
  if (!ep) return false;
  if (Array.isArray(ep)) return ep.length > 0;
  if (typeof ep === 'object') {
    if (Array.isArray(ep.questions) && ep.questions.length > 0) return true;
    if (Array.isArray(ep.stimulus) && ep.stimulus.length > 0) return true;
    if (ep.question || ep.questionText || ep.text) return true;
  }
  return false;
}

export function extractInlineStimulusBullets(rawText) {
  if (!rawText) return null;
  const match = String(rawText).match(
    /You may use the following(?:\s+in\s+your\s+answer)?\s*:\s*([\s\S]*?)(?:You must also use information of your own\.?|$)/i,
  );
  if (!match || !match[1]) return null;
  const items = match[1]
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<\/li>/gi, '\n')
    .replace(/<[^>]+>/g, ' ')
    .split(/(?:[•\u2022]|\r?\n\s*[-*•\u2022]?)+/)
    .map((x) => x.replace(/\s+/g, ' ').replace(/^[\s\-–—:.,]+|[\s.]+$/g, '').trim())
    .filter((x) => x.length > 1 && !/^you must also use/i.test(x));
  return items.length > 0 ? items : null;
}

export function formatShortWorkbookOrigin(label, inWorkbook = true, isExtraMock = false, mockTitle = '') {
  if (!inWorkbook) {
    if (isExtraMock) {
      const m = String(mockTitle || label || '').match(/\bMock(?:\s+Paper)?\s+(\d+)\b/i);
      return m ? `Unseen Mock ${m[1]}` : 'Unseen Mock';
    }
    return 'Digital Practice';
  }
  const raw = String(label || '');
  const ktMatch = raw.match(/Key Topic\s+(\d+)/i);
  const pagesMatch = raw.match(/Pages?\s+([0-9]+(?:[–-][0-9]+)?)/i);
  if (pagesMatch) {
    const pg = pagesMatch[1];
    const pgStr = pg.includes('–') || pg.includes('-') ? `pp. ${pg}` : `p. ${pg}`;
    return ktMatch ? `KT ${ktMatch[1]} • ${pgStr}` : `Workbook • ${pgStr}`;
  }
  return 'Workbook';
}

export function resolveWorkbookTaskMeta(unitId, lessonId, qObj, qText, qIdx, lesson = null) {
  if (qObj?._isExtraMock) {
    return {
      inWorkbook: false,
      label: `Extra Exam Practice • ${qObj.mockTitle || 'Unseen Mock Bank'}`,
      note: qObj.workbook_note || '',
    };
  }
  if (qObj && qObj.inWorkbook === true && qObj.workbook_badge) {
    return {
      inWorkbook: true,
      label: qObj.workbook_badge,
      note: qObj.workbook_note || '',
    };
  }
  if (qObj && qObj.inWorkbook === false) {
    return {
      inWorkbook: false,
      label: qObj.workbook_badge || 'Digital Interactive Extension • Not in Printed Workbook',
      note: qObj.workbook_note || '',
    };
  }
  if (qObj?.workbook_badge && typeof qObj.workbook_badge === 'string' && qObj.workbook_badge.trim()) {
    return {
      inWorkbook: true,
      label: qObj.workbook_badge.trim(),
      note: qObj.workbook_note || '',
    };
  }

  const type = String(qObj?.type || qObj?.question_type || '').toLowerCase();
  const text = String(qText || '').toLowerCase();
  const tariff = String(qObj?.tariff || '').toLowerCase();

  const idMatch = String(lessonId || '').match(/lesson_([0-9]+)_([0-9]+)/i);
  const singleMatch = !idMatch ? String(lessonId || '').match(/(?:lesson_|_l)0*([0-9]+)$/i) : null;
  const ktNum = idMatch ? parseInt(idMatch[1], 10) : 1;
  const lNum = idMatch
    ? parseInt(idMatch[2], 10)
    : singleMatch
      ? parseInt(singleMatch[1], 10)
      : 1;

  if (unitId === 'edexcel_medicine') {
    if (ktNum === 5) {
      const startPg = 4 + (lNum - 1) * 4;
      const endPg = startPg + 3;
      if (type.includes('features') || text.includes('describe one feature')) {
        return { inWorkbook: true, label: `In Printed Workbook • Page ${startPg + 2}` };
      }
      if (type.includes('utility') || text.includes('how useful are sources') || text.includes('how useful is source')) {
        return { inWorkbook: true, label: `In Printed Workbook • Pages ${startPg + 1}–${startPg + 2}` };
      }
      if (type.includes('follow_up') || type.includes('followup') || text.includes('follow up source')) {
        return { inWorkbook: true, label: `In Printed Workbook • Page ${endPg}` };
      }
      return { inWorkbook: true, label: `In Printed Workbook • Pages ${startPg}–${endPg}` };
    }
    if (ktNum >= 1 && ktNum <= 4) {
      const part1Pg = 4 + (lNum - 1) * 3 + 1;
      const part2Pg = part1Pg + 1;
      if (type.includes('similarity') || type.includes('difference') || tariff.includes('4 mark') || type.includes('4m')) {
        return { inWorkbook: true, label: `In Printed Workbook • Page ${part2Pg}` };
      }
      return { inWorkbook: true, label: `In Printed Workbook • Pages ${part1Pg}–${part2Pg}` };
    }
  }

  if (unitId === 'eee') {
    if (qObj?.workbook_badge) {
      return { inWorkbook: true, label: qObj.workbook_badge };
    }
    const eeeWb = getWorkbookUnitMapSync('eee');
    const mapEntry =
      eeeWb?.[lessonId] ||
      eeeWb?.[`lesson_${ktNum}_${lNum}`];
    const examPg = mapEntry?.endPage || (lNum === 4 ? 11 : 1 + lNum * 2);
    const booklet = mapEntry?.booklet || `Key Topic ${ktNum} Booklet (16p)`;
    if (qIdx === 1 && (type.includes('feature') || type.includes('2m') || tariff.includes('2 mark'))) {
      return { inWorkbook: true, label: `In Printed Workbook • Page 13 (${booklet})` };
    }
    return { inWorkbook: true, label: `In Printed Workbook • Page ${examPg} (${booklet})` };
  }

  if (unitId === 'weimar_nazi_germany' || unitId === 'russia_soviet_union' || unitId === 'maos_china') {
    const p3Wb = getWorkbookUnitMapSync(unitId);
    const mapEntry =
      p3Wb?.[lessonId] ||
      p3Wb?.[`lesson_${ktNum}_${lNum}`];
    const startPg = mapEntry?.page ? mapEntry.page + 1 : 2 + lNum * 3;
    const endPg = mapEntry?.endPage || startPg + 1;
    const booklet = mapEntry?.booklet ? ` (${mapEntry.booklet})` : '';

    if (type.includes('inference') || text.includes('two things you can infer')) {
      return { inWorkbook: true, label: `In Printed Workbook • Page ${endPg}${booklet}` };
    }
    if (type.includes('causation') || type.includes('explain_why') || tariff.includes('12 mark') || type.includes('12m')) {
      return { inWorkbook: true, label: `In Printed Workbook • Pages ${startPg}–${endPg}${booklet}` };
    }
    const isUtility = type.includes('utility') || text.includes('how useful') || /\b3\s*\(\s*a\s*\)/i.test(text);
    if (isUtility) {
      const isPrintedQ3a =
        qObj?.inWorkbook === true ||
        (ktNum === 1 && lNum === 2) ||
        (ktNum === 2 && lNum === 3) ||
        (ktNum === 3 && lNum === 3) ||
        (ktNum === 4 && lNum === 3);
      if (isPrintedQ3a) {
        return {
          inWorkbook: true,
          label: qObj?.workbook_badge || 'In Printed Workbook • Pages 16–17',
        };
      }
      return {
        inWorkbook: false,
        label: qObj?.workbook_badge || 'Digital Interactive Extension • Not in Printed Workbook',
        note:
          qObj?.workbook_note ||
          'In the printed pupil workbook, Question 2 (12 marks) is the core causation essay. This 8-mark source utility enquiry is provided as an interactive digital extension.',
      };
    }
    if (type.includes('verdict') || tariff.includes('16 mark') || type.includes('16m')) {
      return { inWorkbook: true, label: `In Printed Workbook • Pages ${startPg}–${endPg}` };
    }
    if (tariff.includes('4 mark') || type.includes('4m') || type.includes('interp')) {
      return { inWorkbook: true, label: `In Printed Workbook • Page ${endPg}` };
    }
    return { inWorkbook: true, label: `In Printed Workbook • Pages ${startPg}–${endPg}` };
  }

  if (unitId === 'cme_new') {
    const cmeWb = getWorkbookUnitMapSync('cme_new');
    const mapEntry =
      cmeWb?.[lessonId] ||
      cmeWb?.[`lesson_${lNum}`] ||
      cmeWb?.[`lesson_${ktNum}_${lNum}`];
    const examStartPg =
      mapEntry?.examPage || mapEntry?.endPage || (mapEntry?.page ? mapEntry.page + 1 : 3);
    const booklet = mapEntry?.booklet || 'Key Topic Booklet';
    if (mapEntry?.examEndPage && mapEntry.examEndPage > examStartPg) {
      return {
        inWorkbook: true,
        label: `In Printed Workbook • Pages ${examStartPg}–${mapEntry.examEndPage} (${booklet})`,
      };
    }
    return { inWorkbook: true, label: `In Printed Workbook • Page ${examStartPg} (${booklet})` };
  }

  if (unitId === 'usa') {
    const usaWb = getWorkbookUnitMapSync('usa');
    const mapEntry =
      usaWb?.[lessonId] ||
      usaWb?.[`lesson_${ktNum}_${lNum}`];
    const startPg = mapEntry?.page ? mapEntry.page + 1 : 2 + lNum * 3;
    const endPg = mapEntry?.endPage || startPg + 1;
    const booklet = mapEntry?.booklet ? ` (${mapEntry.booklet})` : '';
    const isUsaUtility = type.includes('utility') || text.includes('how useful') || /\b3\s*\(\s*a\s*\)/i.test(text);
    if (isUsaUtility) {
      const isPrintedUsaQ3a =
        qObj?.inWorkbook === true ||
        (ktNum === 1 && lNum === 3) ||
        (ktNum === 2 && lNum === 4) ||
        (ktNum === 3 && lNum === 3) ||
        (ktNum === 4 && lNum === 1);
      if (isPrintedUsaQ3a) {
        return { inWorkbook: true, label: qObj?.workbook_badge || `In Printed Workbook • Pages 16–17${booklet}` };
      }
      return {
        inWorkbook: false,
        label: qObj?.workbook_badge || 'Digital Interactive Extension • Not in Printed Workbook',
        note:
          qObj?.workbook_note ||
          'This 8-mark source utility enquiry is provided as an interactive digital extension alongside the printed Key Topic workbook.',
      };
    }
    if (type.includes('interp_diff') || text.includes('give different views') || /\b3\s*\(\s*b\s*\)/i.test(text)) {
      return { inWorkbook: true, label: qObj?.workbook_badge || `In Printed Workbook • Page 17${booklet}` };
    }
    if (type.includes('interp_why') || text.includes('suggest one reason') || /\b3\s*\(\s*c\s*\)/i.test(text)) {
      return { inWorkbook: true, label: qObj?.workbook_badge || `In Printed Workbook • Page 18${booklet}` };
    }
    if (type.includes('verdict') || tariff.includes('16 mark') || text.includes('how far do you agree') || /\b3\s*\(\s*d\s*\)/i.test(text)) {
      return { inWorkbook: true, label: qObj?.workbook_badge || `In Printed Workbook • Page 19${booklet}` };
    }
    if (tariff.includes('4 mark') || type.includes('inference_4m')) {
      return { inWorkbook: true, label: `In Printed Workbook • Page ${endPg}${booklet}` };
    }
    return { inWorkbook: true, label: `In Printed Workbook • Pages ${startPg}–${endPg}${booklet}` };
  }

  if (unitId === 'cold_war') {
    const cwWb = getWorkbookUnitMapSync('cold_war');
    const mapEntry =
      cwWb?.[lessonId] ||
      cwWb?.[`lesson_${lNum}`];
    if (mapEntry?.page) {
      const booklet = mapEntry.booklet || 'Pupil Workbook';
      return { inWorkbook: true, label: `In Printed Workbook • Page ${mapEntry.page + 1} (${booklet})` };
    }
  }

  if (String(unitId || '').startsWith('ocr_')) {
    const isPeriod = OCR_PERIOD_STUDY_UNITS.has(unitId);
    const posInKt = Math.max(0, (lNum - 1) % 3);
    const qi = typeof qIdx === 'number' ? qIdx : 0;
    let page = null;
    if (isPeriod) {
      if (posInKt === 0 && (qi === 0 || qi === 1)) page = 3;
      else if (posInKt === 1 && qi === 2) page = 5;
      else if (posInKt === 2 && qi === 3) page = 9;
      else if (posInKt === 2 && qi === 4) page = 11;
    } else {
      if (posInKt === 0 && (qi === 0 || qi === 3)) page = 3;
      else if (posInKt === 1 && (qi === 1 || qi === 2)) page = 5;
      else if (posInKt === 2 && (qi === 2 || qi === 3)) page = 9;
      else if (posInKt === 2 && qi === 4) page = 11;
    }
    if (page !== null) {
      return {
        inWorkbook: true,
        label: `In Printed Workbook • Page ${page} (Key Topic ${ktNum} Booklet)`,
      };
    }
    return {
      inWorkbook: false,
      label: 'Digital Interactive Extension • Not in Printed Workbook',
    };
  }

  const unitWbMap = getWorkbookUnitMapSync(unitId);
  if (unitWbMap || UNITS_WITH_COMPANION_WORKBOOKS.has(unitId)) {
    const mapEntry = unitWbMap
      ? unitWbMap[lessonId] ||
        unitWbMap[`lesson_${ktNum}_${lNum}`] ||
        unitWbMap[`lesson_${lNum}`] ||
        (lesson?.id ? unitWbMap[lesson.id] : null)
      : null;
    if (mapEntry) {
      const startPg = mapEntry.examPage || mapEntry.page;
      const endPg = mapEntry.examEndPage || mapEntry.endPage || startPg;
      const booklet = mapEntry.booklet ? ` (${mapEntry.booklet})` : '';
      if (startPg && endPg && endPg > startPg) {
        return {
          inWorkbook: true,
          label: `In Printed Workbook • Pages ${startPg}–${endPg}${booklet}`,
        };
      }
      if (startPg) {
        return {
          inWorkbook: true,
          label: `In Printed Workbook • Page ${startPg}${booklet}`,
        };
      }
    }
    const anchor = getWorkbookPageAnchor(unitId, lesson || lessonId, Math.max(0, lNum - 1));
    if (anchor?.label) {
      return { inWorkbook: true, label: `In Printed Workbook • ${anchor.label}` };
    }
    return { inWorkbook: true, label: 'In Printed Workbook • Companion Spread' };
  }

  if (qObj && qObj.inWorkbook === true) {
    return {
      inWorkbook: true,
      label: qObj.workbook_badge || 'In Printed Workbook',
      note: qObj.workbook_note || '',
    };
  }

  return null;
}

export function inferNormalizedMarksAndCode(q, qIdx, unitId = '') {
  const uid = String(unitId || '').trim();
  const isOcr = uid.startsWith('ocr_');
  const isOcrPeriod = OCR_PERIOD_STUDY_UNITS.has(uid);
  const isPaper3Unit = PAPER_3_UNITS.has(uid);

  const qRaw = String(q?.question || q?.questionText || q?.text || q?.prompt || '');
  const qTariff = String(q?.tariff || q?.q_type_badge || '');
  const qType = String(q?.type || q?.question_type || '');
  const combined = `${qTariff} ${qType} ${qRaw}`;

  let rawMarks = parseInt(q?.marks, 10) || 0;
  if (!rawMarks) {
    if (isOcr && /20\s*marks?|20m/i.test(combined)) rawMarks = 20;
    else if (isOcr && /15\s*marks?|15m/i.test(combined)) rawMarks = 15;
    else if (isOcr && /10\s*marks?|10m/i.test(combined)) rawMarks = 10;
    else if (isOcr && /6\s*marks?|6m/i.test(combined)) rawMarks = 6;
    else if (isOcr && /5\s*marks?|5m/i.test(combined)) rawMarks = 5;
    else if (/16\s*(?:\+|\(\+)\s*4|verdict_16m|16\s*marks?/i.test(combined)) rawMarks = 16;
    else if (/12\s*marks?|12m|causation|explain\s+why/i.test(combined)) rawMarks = 12;
    else if (/8\s*marks?|8m|utility|narrative\s+account|importance\s+of|explain\s+two\s+consequences/i.test(combined)) rawMarks = 8;
    else if (/^2\s*marks?$|feature_2m/i.test(qTariff) || qType === 'feature_2m') rawMarks = 2;
    else rawMarks = isOcr ? 5 : 4;
  }

  // OCR genuinely has 20-mark essays; Edexcel/AQA occasionally stored 16+4 SPaG as marks: 20
  const cleanMarks = !isOcr && rawMarks === 20 ? 16 : rawMarks;

  let spagMarks = 0;
  if (typeof q?.spag_marks === 'number') {
    spagMarks = q.spag_marks;
  } else if (typeof q?.spag === 'number') {
    spagMarks = q.spag;
  } else if (isOcr) {
    if (isOcrPeriod && cleanMarks === 20) spagMarks = 5;
  } else if (
    (EDEXCEL_SPAG_16_UNITS.has(uid) || AQA_SPAG_16_UNITS.has(uid)) &&
    (/16\s*(?:\+|\(\+)\s*4|verdict_16m/i.test(combined) || rawMarks === 16 || rawMarks === 20)
  ) {
    spagMarks = 4;
  }

  const isSplitThreePartFeatures =
    !isOcr &&
    /\(a\)\s*describe\s+one\s+feature/i.test(qRaw) &&
    /\(b\)\s*describe\s+one\s+feature/i.test(qRaw) &&
    /\(c\)\s*describe\s+one\s+feature/i.test(qRaw);
  const isSplitTwoPartFeatures =
    !isOcr &&
    !isSplitThreePartFeatures &&
    /\(a\)\s*describe\s+one\s+feature/i.test(qRaw) &&
    /\(b\)\s*describe\s+one\s+feature/i.test(qRaw);

  const marksDisplay =
    spagMarks > 0
      ? `${cleanMarks}+${spagMarks}m`
      : isSplitThreePartFeatures
        ? '2+2+2m'
        : isSplitTwoPartFeatures
          ? '2+2m'
          : `${cleanMarks}m`;

  const projectorMarksLabel =
    spagMarks > 0
      ? `${cleanMarks} Marks + ${spagMarks} SPaG`
      : isSplitThreePartFeatures
        ? '2 + 2 + 2 Marks (6m Total)'
        : isSplitTwoPartFeatures
          ? '2 + 2 Marks (4m Total)'
          : `${cleanMarks} Marks`;

  let rawCode = String(q?.qCode || q?.q_number || q?.q_label || '').trim();
  rawCode = rawCode.replace(/^(?:Question|Q)\s*/i, '').trim();

  let qCode = rawCode;
  if (isSplitThreePartFeatures && (!qCode || qCode === '1')) {
    qCode = '1(a)–(c)';
  } else if (isSplitTwoPartFeatures && (!qCode || qCode === '1')) {
    qCode = '1(a) & 1(b)';
  } else if (/^3([a-d])$/i.test(qCode)) {
    qCode = `3(${qCode[1].toLowerCase()})`;
  } else if (/^2([a-b])$/i.test(qCode)) {
    qCode = `2(${qCode[1].toLowerCase()})`;
  } else if (/^1([a-b])$/i.test(qCode)) {
    qCode = `1(${qCode[1].toLowerCase()})`;
  }

  if (!qCode) {
    const m3 = qRaw.match(/^(?:(?:Question|Q)\s*)?(?:\d+[\.:\s]+)*(3\s*\([a-d]\))/i);
    const m2 = qRaw.match(/^(?:(?:Question|Q)\s*)?(?:\d+[\.:\s]+)*(2\s*\([a-b]\))/i);
    const m1 = qRaw.match(/^(?:(?:Question|Q)\s*)?(?:\d+[\.:\s]+)*(1\s*\([a-b]\))/i);
    const mQ = qRaw.match(/^(?:Question|Q)\s*(\d+(?:\([a-d]\)(?:[–-]\([a-d]\))?)?)/i);
    const mLeadNum = qRaw.match(/^(\d+(?:\([a-d]\))?)\.\s+/i);
    const mTariffQ = qTariff.match(/(?:Question|Q)\s*(\d+(?:\([a-d]\))?)/i);
    if (m3) qCode = m3[1].replace(/\s+/g, '');
    else if (m2) qCode = m2[1].replace(/\s+/g, '');
    else if (m1) qCode = m1[1].replace(/\s+/g, '');
    else if (mQ) qCode = mQ[1];
    else if (mLeadNum) qCode = mLeadNum[1];
    else if (mTariffQ) qCode = mTariffQ[1];
    else if (isPaper3Unit) {
      if (/main\s+difference\s+between\s+(?:these\s+|the\s+)?views/i.test(qRaw) || /3b|diff_views|interp_diff/i.test(qType)) qCode = '3(b)';
      else if (/suggest\s+one\s+reason\s+why\s+interpretations/i.test(qRaw) || /why\s+interpretations\s+1\s+and\s+2\s+give\s+different/i.test(qRaw) || /3c|why_differ|interp_why/i.test(qType)) qCode = '3(c)';
      else if (/how\s+far\s+do\s+you\s+agree\s+with\s+interpretation/i.test(qRaw) || /3d|verdict/i.test(qType)) qCode = '3(d)';
      else if (/how\s+useful\s+are\s+sources/i.test(qRaw) || /utility/i.test(qType)) qCode = '3(a)';
      else if (/give\s+two\s+things\s+you\s+can\s+infer/i.test(qRaw) || /inference/i.test(qType)) qCode = '1';
      else if (/explain\s+why/i.test(qRaw) || /causation/i.test(qType)) qCode = '2';
      else if (!q?._isExtraMock) qCode = `${qIdx + 1}`;
    } else if (uid === 'edexcel_medicine' || uid === 'crime_punishment') {
      if (/describe\s+(?:two|one)\s+features?/i.test(qRaw) || /features/i.test(qType)) qCode = '1';
      else if (/how\s+useful/i.test(qRaw) || /utility/i.test(qType)) qCode = '2(a)';
      else if (/follow\s+up/i.test(qRaw) || /follow_up/i.test(qType)) qCode = '2(b)';
      else if (/explain\s+one\s+way\s+in\s+which/i.test(qRaw) || /similarity|difference/i.test(qType)) qCode = '3';
      else if (/explain\s+why/i.test(qRaw) || cleanMarks === 12) qCode = '4';
      else if (/how\s+far\s+do\s+you\s+agree/i.test(qRaw) || cleanMarks >= 16) qCode = '5';
      else if (!q?._isExtraMock) qCode = `${qIdx + 1}`;
    } else if (uid === 'cme_new') {
      if (/narrative\s+account/i.test(qRaw) || /narrative/i.test(qType)) qCode = '2';
      else if (/explain\s+the\s+importance/i.test(qRaw) || /importance/i.test(qType)) qCode = '3';
      else if (/consequence/i.test(qRaw) || /consequence/i.test(qType)) qCode = '1';
      else if (!q?._isExtraMock) qCode = `${qIdx + 1}`;
    } else if (uid === 'eee') {
      if (/describe\s+(?:one|two)\s+features?/i.test(qRaw) || /feature/i.test(qType)) qCode = '1';
      else if (/explain\s+why/i.test(qRaw) || cleanMarks === 12) qCode = '2';
      else if (/how\s+far\s+do\s+you\s+agree/i.test(qRaw) || cleanMarks >= 16) qCode = '3';
      else if (!q?._isExtraMock) qCode = `${qIdx + 1}`;
    } else if (!q?._isExtraMock) {
      qCode = `${qIdx + 1}`;
    }
  }

  if (
    uid === 'cme_new' &&
    /^3\([ab]\)$/i.test(qCode) &&
    (/explain\s+the\s+importance/i.test(qRaw) || /importance/i.test(qType))
  ) {
    qCode = '3';
  }

  const pillLabel = qCode ? `Q${qCode} • ${marksDisplay}` : marksDisplay;
  return {
    marks: cleanMarks,
    spagMarks,
    marksDisplay,
    projectorMarksLabel,
    qCode,
    pillLabel,
  };
}

function normalizeStimulusObject(item, idx = 0) {
  if (!item) return null;
  if (typeof item === 'string') return item;
  const labelOrTitle = String(item.label || item.title || item.id || '').trim();
  const isInterp = Boolean(
    item.isInterp ||
      String(item.type || '').toLowerCase() === 'interpretation' ||
      /^Interpretation\s+([0-9A-D])\b/i.test(labelOrTitle) ||
      /^interp[_-\s]*([0-9A-D])$/i.test(String(item.id || '')),
  );
  const interpMatch =
    labelOrTitle.match(/Interpretation\s+([0-9A-D])/i) ||
    String(item.id || '').match(/interp[_-\s]*([0-9A-D])/i);
  const srcMatch =
    labelOrTitle.match(/(?:Source|Passage)\s+([A-Z0-9]+)/i) ||
    String(item.id || '').match(/^(?:source|passage)[_-\s]*([A-Z0-9]+)$/i);
  const isPassage = /^Passage\b/i.test(labelOrTitle);

  return {
    ...item,
    isInterp,
    isPassage,
    interpNum: isInterp
      ? String(item.interpNum || (interpMatch ? interpMatch[1].toUpperCase() : idx + 1))
      : undefined,
    letter: !isInterp
      ? String(
          item.letter ||
            (srcMatch ? srcMatch[1].toUpperCase() : String.fromCharCode(65 + idx)),
        ).toUpperCase()
      : undefined,
    title:
      item.title && item.label && !String(item.title).startsWith(item.label)
        ? `${item.label}: ${item.title}`
        : item.title || item.label || (isInterp ? `Interpretation ${idx + 1}` : `Source ${String.fromCharCode(65 + idx)}`),
    content: item.content || item.text || item.extract || item.quote || '',
    provenance: item.provenance || item.attribution || item.citation || '',
  };
}

function resolveTopTierText(modelTiers) {
  if (!modelTiers || typeof modelTiers !== 'object') return '';
  const preferredKeys = [
    'tier_25m',
    'tier_20m',
    'tier_16m',
    'tier_15m',
    'tier_12m',
    'tier_10m',
    'tier_9m',
    'tier_8m',
    'tier_7m',
    'tier_6m',
    'tier_5m',
    'tier_4m',
    'tier_2m',
  ];
  for (const k of preferredKeys) {
    const entry = modelTiers[k];
    if (!entry) continue;
    if (typeof entry === 'string') return entry;
    if (entry.text) return entry.text;
    if (Array.isArray(entry.options) && entry.options[0]?.text) return entry.options[0].text;
  }
  const keys = Object.keys(modelTiers);
  if (!keys.length) return '';
  const last = modelTiers[keys[keys.length - 1]];
  return typeof last === 'string' ? last : last?.text || '';
}

export function normalizeSingleExamQuestion(rawQ, qIdx = 0, ctx = {}) {
  if (!rawQ || typeof rawQ !== 'object') return null;
  const {
    unitId = '',
    lesson = null,
    wrapper = {},
    isExtraMock = Boolean(rawQ._isExtraMock),
  } = ctx;

  const lessonId = lesson?.id || 'l1';
  const questionText = String(
    rawQ.question || rawQ.questionText || rawQ.text || rawQ.prompt || '',
  ).trim();
  if (!questionText) return null;

  const guidancePrompt =
    rawQ.question || rawQ.questionText || rawQ.text
      ? String(rawQ.prompt || '').trim()
      : '';

  const { marks, spagMarks, marksDisplay, projectorMarksLabel, qCode, pillLabel } =
    inferNormalizedMarksAndCode({ ...rawQ, _isExtraMock: isExtraMock, question: questionText }, qIdx, unitId);

  const targetMins =
    parseInt(rawQ.time_minutes || rawQ.targetMins, 10) ||
    getRecommendedExamMins(marks, unitId);

  const paperCode =
    rawQ.paperCode ||
    wrapper.paperCode ||
    getCanonicalGcsePaperCode(unitId);

  const wbMeta = resolveWorkbookTaskMeta(
    unitId,
    lessonId,
    { ...rawQ, _isExtraMock: isExtraMock },
    questionText,
    qIdx,
    lesson,
  );
  const inWorkbook = isExtraMock ? false : !wbMeta || wbMeta.inWorkbook !== false;
  const workbookBadge = wbMeta?.label || rawQ.workbook_badge || '';
  const workbookNote = wbMeta?.note || rawQ.workbook_note || '';
  const originShort = formatShortWorkbookOrigin(
    workbookBadge,
    inWorkbook,
    isExtraMock,
    rawQ.mockTitle,
  );

  // Merge source_stimuli cleanly into sources / interpretations so ARRAY units render stimuli everywhere
  const rawStimuliItems = Array.isArray(rawQ.source_stimuli)
    ? rawQ.source_stimuli.map(normalizeStimulusObject).filter(Boolean)
    : [];
  const stimuliSources = rawStimuliItems.filter((it) => typeof it === 'object' && !it.isInterp);
  const stimuliInterps = rawStimuliItems.filter((it) => typeof it === 'object' && it.isInterp);

  const explicitSources = Array.isArray(rawQ.sources)
    ? rawQ.sources.map(normalizeStimulusObject).filter(Boolean)
    : [];
  const mergedSources = explicitSources.length > 0 ? explicitSources : stimuliSources;

  const explicitInterps = Array.isArray(rawQ.interpretations)
    ? rawQ.interpretations.map(normalizeStimulusObject).filter(Boolean)
    : [];
  const mergedInterps =
    explicitInterps.length > 0
      ? explicitInterps
      : stimuliInterps.length > 0
        ? stimuliInterps
        : wrapper.interpretations || [];

  const mergedSupportingSources =
    Array.isArray(rawQ.supporting_sources) && rawQ.supporting_sources.length > 0
      ? rawQ.supporting_sources.map(normalizeStimulusObject).filter(Boolean)
      : wrapper.supportingSources || [];

  const mergedStimulus =
    Array.isArray(rawQ.stimulus) && rawQ.stimulus.length > 0
      ? rawQ.stimulus
      : wrapper.stimulus || [];

  // Normalize scaffolding + top-level wordBank alias
  let scaffolding = null;
  if (Array.isArray(rawQ.scaffolding)) {
    const items = rawQ.scaffolding.filter(
      (s) => s !== null && s !== undefined && String(s).trim().length > 0,
    );
    if (items.length > 0) {
      scaffolding = {
        steps: items.map((item, idx) => {
          if (typeof item === 'object' && item !== null) {
            return {
              letter: item.letter || String(idx + 1),
              name: item.name || `Step ${idx + 1}`,
              prompt: item.prompt || item.text || '',
              ...(item.starter ? { starter: item.starter } : {}),
            };
          }
          const str = String(item).trim();
          const splitMatch = str.match(/^([^:]{2,55}):\s+(.+)$/);
          if (splitMatch) {
            return {
              letter: String(idx + 1),
              name: splitMatch[1].trim(),
              prompt: splitMatch[2].trim(),
            };
          }
          return {
            letter: String(idx + 1),
            name: `Step ${idx + 1}`,
            prompt: str,
          };
        }),
      };
    }
  } else if (rawQ.scaffolding && typeof rawQ.scaffolding === 'object') {
    scaffolding = { ...rawQ.scaffolding };
  }
  if (Array.isArray(rawQ.wordBank) && rawQ.wordBank.length > 0) {
    if (!scaffolding) scaffolding = {};
    if (!Array.isArray(scaffolding.vocab_bank) && !Array.isArray(scaffolding.word_bank)) {
      scaffolding.vocab_bank = rawQ.wordBank;
    }
  }

  const rawTips = Array.isArray(rawQ.tips) ? rawQ.tips.filter(Boolean).join(' ') : rawQ.tips;
  const examinerTip = String(
    rawQ.examiner_tip || rawQ.exam_tip || rawTips || wrapper.examinerTip || '',
  ).trim();

  const provenanceClue = String(
    rawQ.provenance_clue || rawQ.provenanceClue || wrapper.provenanceClue || '',
  ).trim();

  const modelTiers =
    rawQ.model_tiers && typeof rawQ.model_tiers === 'object' && Object.keys(rawQ.model_tiers).length > 0
      ? rawQ.model_tiers
      : null;

  const model = String(
    rawQ.model ||
      rawQ.model_answer ||
      rawQ.wagoll ||
      rawQ.modelAnswer ||
      resolveTopTierText(modelTiers) ||
      '',
  ).trim();

  const isPaper3InterpVerdict =
    /how far do you agree with interpretation/i.test(questionText) ||
    (PAPER_3_UNITS.has(unitId) && marks >= 16);

  const bulletPoints =
    Array.isArray(rawQ.bullet_points) && rawQ.bullet_points.length > 0
      ? rawQ.bullet_points
      : !isPaper3InterpVerdict &&
          Array.isArray(rawQ.stimulus) &&
          rawQ.stimulus.length > 0 &&
          rawQ.stimulus.every(
            (s) =>
              typeof s === 'string' &&
              s.length < 120 &&
              !/^(?:\*\*)?(?:Source|Interpretation|Passage)\b/i.test(s.trim()),
          )
        ? rawQ.stimulus
        : !isPaper3InterpVerdict
          ? extractInlineStimulusBullets(questionText)
          : null;

  const safeLessonSlug = String(lessonId).replace(/[^a-zA-Z0-9_-]/g, '_');
  const qUid = isExtraMock
    ? String(rawQ.id || `extra_${safeLessonSlug}_${qIdx}`).replace(/[^a-zA-Z0-9_-]/g, '_')
    : `ep_${safeLessonSlug}_${qIdx}`;

  return {
    ...rawQ,
    _isExtraMock: isExtraMock,
    _sourceOrigin: isExtraMock ? 'mock_bank' : 'canonical',
    qUid,
    id: rawQ.id || qUid,
    question: questionText,
    prompt: guidancePrompt,
    type: String(rawQ.type || rawQ.question_type || '').trim(),
    tariff:
      rawQ.tariff ||
      rawQ.q_type_badge ||
      (rawQ.type ? `${rawQ.type} [${marks} marks]` : `${marks} marks`),
    qCode,
    pillLabel,
    marks,
    spag_marks: spagMarks,
    spagMarks,
    marksDisplay,
    projectorMarksLabel,
    targetMins,
    time_minutes: targetMins,
    paperCode,
    inWorkbook,
    workbook_badge: workbookBadge,
    workbook_note: workbookNote,
    wbMeta: wbMeta || { inWorkbook, label: workbookBadge, note: workbookNote },
    originShort,
    sources: mergedSources,
    supporting_sources: mergedSupportingSources,
    interpretations: mergedInterps,
    stimulus: mergedStimulus,
    bullet_points: bulletPoints,
    sourceExtract:
      rawQ.source_extract && typeof rawQ.source_extract === 'object'
        ? String(rawQ.source_extract.text || rawQ.source_extract.content || '').trim()
        : String(rawQ.sourceExtract || rawQ.source_extract || rawQ.passage_extract || '').trim(),
    source_extract: rawQ.source_extract || null,
    passage_extract: String(rawQ.passage_extract || '').trim(),
    passage_label: String(rawQ.passage_label || '').trim(),
    examiner_tip: examinerTip,
    provenance_clue: provenanceClue,
    scaffolding,
    model,
    model_answer: rawQ.model_answer || model,
    model_tiers: modelTiers,
    mark_scheme: rawQ.mark_scheme || null,
    golden_quotes: Array.isArray(rawQ.golden_quotes) ? rawQ.golden_quotes : null,
  };
}

function filterValidWrapperStimulus(rawList) {
  if (!Array.isArray(rawList)) return [];
  return rawList
    .filter((s) => {
      if (!s) return false;
      const txt = typeof s === 'string' ? s : s.content || s.text || s.extract || s.quote || '';
      const hasImg = typeof s === 'object' && !!(s.image || s.src || s.image_url || s.asset_path);
      if (/^contemporary archival extract\.?$/i.test(String(txt).trim())) return false;
      return Boolean(String(txt).trim() || hasImg);
    })
    .map(normalizeStimulusObject)
    .filter(Boolean);
}

/**
 * Normalises `lesson.exam_practice` across ARRAY and OBJECT schemas without mutating `lesson`.
 */
export function normalizeLessonExamPractice(lesson, unitId = '', options = {}) {
  const {
    unitData = null,
    lessonIndex = -1,
    includeExtraMocks = false,
    preFetchedExtraMocks = null,
    excludeNonExaminedBackground = false,
    dedupeCanonicalStems = false,
  } = options;

  const board = detectExamBoardId(unitId, unitData);

  if (excludeNonExaminedBackground && isNonExaminedBackgroundLesson(unitId, lesson, lessonIndex)) {
    return {
      rawShape: 'empty',
      board,
      title: '',
      type: '',
      tariff: '',
      paperCode: getCanonicalGcsePaperCode(unitId),
      examinerTip: '',
      provenanceClue: '',
      stimulus: [],
      sources: [],
      supportingSources: [],
      interpretations: [],
      questions: [],
      extraMocks: [],
      allQuestions: [],
      hasQuestions: false,
    };
  }

  const ep = lesson?.exam_practice;
  let rawShape = 'empty';
  let rawQuestions = [];
  let wrapperMeta = {
    title: '',
    type: '',
    tariff: '',
    paperCode: getCanonicalGcsePaperCode(unitId),
    examinerTip: '',
    provenanceClue: '',
    stimulus: [],
    sources: [],
    supportingSources: [],
    interpretations: [],
  };

  if (Array.isArray(ep)) {
    rawShape = 'array';
    rawQuestions = ep;
  } else if (ep && typeof ep === 'object') {
    rawShape = 'object';
    rawQuestions = Array.isArray(ep.questions)
      ? ep.questions
      : ep.question || ep.questionText || ep.text
        ? [ep]
        : [];
    wrapperMeta = {
      title: String(ep.title || '').trim(),
      type: String(ep.type || '').trim(),
      tariff: String(ep.tariff || ep.tariff_summary || '').trim(),
      paperCode: String(ep.paper_code || ep.paperCode || getCanonicalGcsePaperCode(unitId)).trim(),
      examinerTip: String(ep.examiner_tip || '').trim(),
      provenanceClue: String(ep.provenance_clue || '').trim(),
      stimulus: filterValidWrapperStimulus(ep.stimulus),
      sources: Array.isArray(ep.sources)
        ? ep.sources.map(normalizeStimulusObject).filter(Boolean)
        : [],
      supportingSources: Array.isArray(ep.supporting_sources)
        ? ep.supporting_sources.map(normalizeStimulusObject).filter(Boolean)
        : [],
      interpretations: Array.isArray(ep.interpretations)
        ? ep.interpretations.map(normalizeStimulusObject).filter(Boolean)
        : [],
    };
  }

  const seenCanonicalStems = new Set();
  const questions = [];

  rawQuestions.forEach((rq, idx) => {
    const norm = normalizeSingleExamQuestion(rq, idx, {
      unitId,
      lesson,
      wrapper: wrapperMeta,
      isExtraMock: false,
    });
    if (!norm) return;

    if (dedupeCanonicalStems) {
      const isStimulusBased =
        /\b(?:Sources?\s+[A-E]|Passage\s+[A-E]|Interpretations?\s*(?:[12]|[AB])|infer|how\s+useful|follow\s+up)\b/i.test(
          norm.question,
        );
      const stemKey = norm.question
        .replace(/^(?:q(?:uestion)?\s*)?\d+\s*(?:\([a-d]\))?[\.:\s-]*/i, '')
        .replace(/\[\s*\d+[^\]]*\]|\(\s*\d+\s*marks?\s*\)/gi, '')
        .replace(/[^a-z0-9]+/gi, ' ')
        .trim()
        .toLowerCase();
      if (!isStimulusBased && stemKey.length >= 12) {
        if (seenCanonicalStems.has(stemKey)) return;
        seenCanonicalStems.add(stemKey);
      }
    }

    questions.push(norm);
  });

  let extraMocks = [];
  if (includeExtraMocks || Array.isArray(preFetchedExtraMocks)) {
    const rawExtra = Array.isArray(preFetchedExtraMocks)
      ? preFetchedExtraMocks
      : getNonDuplicateExtraMockQuestions(unitId, lesson, questions) || [];
    extraMocks = rawExtra
      .map((mq, mIdx) =>
        normalizeSingleExamQuestion(mq, questions.length + mIdx, {
          unitId,
          lesson,
          wrapper: wrapperMeta,
          isExtraMock: true,
        }),
      )
      .filter(Boolean);
  }

  const allQuestions = [...questions, ...extraMocks];

  return {
    rawShape,
    board,
    ...wrapperMeta,
    questions,
    extraMocks,
    allQuestions,
    hasQuestions: allQuestions.length > 0,
  };
}

/**
 * Convenience helper returning the flat array of normalised questions for a lesson.
 */
export function getNormalizedExamQuestions(lesson, unitId = '', options = {}) {
  const res = normalizeLessonExamPractice(lesson, unitId, options);
  return options.includeExtraMocks || Array.isArray(options.preFetchedExtraMocks)
    ? res.allQuestions
    : res.questions;
}
