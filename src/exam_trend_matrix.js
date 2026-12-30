/**
 * exam_trend_matrix.js
 *
 * Facts-Only Syllabus Topic Frequency Heatmap & Overdue Topic Radar
 * for HistoryStep.
 *
 * Contains zero past-paper question wording, source extracts, or official mark schemes.
 */

const PEARSON_PAST_PAPERS_URL =
  'https://qualifications.pearson.com/en/support/support-topics/exams/past-papers.html';

const UNIT_CONFIGS = {
  edexcel_medicine: {
    id: 'edexcel_medicine',
    name: 'Paper 1: Medicine in Britain, c1250–present and The British sector of the Western Front, 1914–18',
    code: '1HI0/11',
    badge: 'Paper 1: Medicine & Western Front',
    label: '1HI0/11 Medicine',
    trendFile: '/data/edexcel_medicine_trend_analysis.json',
    primary: '#0f172a',
    light: '#f1f5f9',
  },
  eee: {
    id: 'eee',
    name: 'Paper 2: Early Elizabethan England, 1558–1588',
    code: '1HI0/B4',
    badge: 'Paper 2: Early Elizabethan England',
    label: '1HI0/B4 Elizabethan',
    trendFile: '/data/eee_trend_analysis.json',
    primary: '#0f172a',
    light: '#f1f5f9',
  },
  cme_new: {
    id: 'cme_new',
    name: 'Paper 2: Conflict in the Middle East, 1945–1995',
    code: '1HI0/P5',
    badge: 'Paper 2: Middle East 1945–95',
    label: '1HI0/P5 Middle East',
    trendFile: '/data/cme_new_trend_analysis.json',
    primary: '#0f172a',
    light: '#f1f5f9',
  },
  weimar_nazi_germany: {
    id: 'weimar_nazi_germany',
    name: 'Paper 3: Weimar and Nazi Germany, 1918–1939',
    code: '1HI0/31',
    badge: 'Paper 3: Weimar & Nazi Germany',
    label: '1HI0/31 Germany',
    trendFile: '/data/weimar_nazi_germany_trend_analysis.json',
    primary: '#0f172a',
    light: '#f1f5f9',
    boosterHtml: '/revision_sheets/year10_germany_overdue_booster.html',
  },
  usa: {
    id: 'usa',
    name: 'Paper 3: Conflict at Home and Abroad: the USA, 1954–75',
    code: '1HI0/33',
    badge: 'Paper 3: USA 1954–75',
    label: '1HI0/33 USA',
    trendFile: '/data/usa_trend_analysis.json',
    primary: '#0f172a',
    light: '#f1f5f9',
    boosterHtml: '/revision_sheets/year11_usa_overdue_booster.html',
  },
};

export function renderExamTrendMatrix(container, unitId = 'edexcel_medicine') {
  let activeUnit = unitId;
  if (!UNIT_CONFIGS[activeUnit]) {
    if (activeUnit && activeUnit.includes('cme')) activeUnit = 'cme_new';
    else if (activeUnit && (activeUnit.includes('eliz') || activeUnit === 'eee'))
      activeUnit = 'eee';
    else if (activeUnit && activeUnit.includes('germany')) activeUnit = 'weimar_nazi_germany';
    else if (activeUnit && activeUnit.includes('usa')) activeUnit = 'usa';
    else if (activeUnit && activeUnit.includes('med')) activeUnit = 'edexcel_medicine';
  }

  const cfg = UNIT_CONFIGS[activeUnit];
  if (!cfg) {
    container.innerHTML = `
      <div style="padding: 36px; text-align: center; background: #ffffff; border-radius: 12px; border: 1.5px solid #cbd5e1; margin: 20px auto; max-width: 780px;">
        <h2 style="color: #0f172a; margin: 0 0 10px 0; font-size: 1.25rem;">Topic Frequency Heatmap Unavailable for This Option</h2>
        <p style="color: #475569; margin: 0; line-height: 1.55;">Use the <strong>Mastery &amp; Mock Papers</strong> tab or the <strong>Official Past Papers Portal</strong> tab above to access original Hub practice papers, sources booklets, and mark schemes for this specification option.</p>
      </div>
    `;
    return;
  }

  container.innerHTML = `
    <div style="display: flex; justify-content: center; align-items: center; min-height: 360px; color: #64748b;">
      <i class="fa-solid fa-spinner fa-spin fa-2x" style="margin-right: 12px; color: ${cfg.primary};"></i>
      <span style="font-size: 1.05rem; font-weight: 600;">Loading Syllabus Topic Frequency Heatmap &amp; Overdue Radar...</span>
    </div>
  `;

  fetch(cfg.trendFile)
    .then((r) => (r.ok ? r.json() : null))
    .then((trendData) => {
      if (!trendData) {
        container.innerHTML = `
          <div style="padding: 40px; text-align: center; background: white; border-radius: 16px; border: 1px solid #e2e8f0; margin: 20px auto; max-width: 800px;">
            <i class="fa-solid fa-triangle-exclamation fa-3x" style="color: #f59e0b; margin-bottom: 15px;"></i>
            <h2 style="color: #0f172a; margin: 0 0 10px 0;">Data Not Available</h2>
            <p style="color: #64748b;">Unable to load syllabus topic frequency data for <code>${activeUnit}</code>.</p>
          </div>
        `;
        return;
      }
      buildTrendMatrixUI(container, trendData, activeUnit, cfg);
    })
    .catch((err) => {
      console.error('Failed to load syllabus topic frequency heatmap:', err);
      container.innerHTML = `
        <div style="padding: 40px; text-align: center; background: white; border-radius: 16px; border: 1px solid #fee2e2; margin: 20px auto; max-width: 800px;">
          <i class="fa-solid fa-circle-exclamation fa-3x" style="color: #ef4444; margin-bottom: 15px;"></i>
          <h2 style="color: #991b1b; margin: 0 0 10px 0;">Error Loading Topic Radar</h2>
          <p style="color: #64748b;">${err.message}</p>
        </div>
      `;
    });
}

const EDEXCEL_P1_UNITS = new Set([
  'edexcel_medicine',
  'crime_punishment',
  'migrants_britain',
  'warfare_british_society',
]);
const EDEXCEL_P2_PERIOD_UNITS = new Set([
  'cme_new',
  'spain_new_world',
  'british_america',
  'american_west',
  'gcse_cold_war',
]);
const EDEXCEL_P2_DEPTH_UNITS = new Set([
  'eee',
  'anglo_saxon_norman',
  'richard_and_john',
  'henry_viii_ministers',
]);
const EDEXCEL_P3_UNITS = new Set([
  'weimar_nazi_germany',
  'usa',
  'russia_soviet_union',
  'maos_china',
]);
const AQA_1A_UNITS = new Set(['aqa_germany', 'aqa_america_opportunity']);
const AQA_1B_UNITS = new Set([
  'aqa_conflict_ww1',
  'aqa_conflict_interwar',
  'aqa_cold_war',
  'aqa_conflict_asia',
]);
const AQA_2A_UNITS = new Set([
  'aqa_health_people',
  'aqa_power_people',
  'aqa_migration_empires',
]);
const AQA_2B_UNITS = new Set(['aqa_elizabethan_england', 'aqa_norman_england']);
const OCR_PERIOD_UNITS = new Set(['ocr_persian_empire', 'ocr_foundations_of_rome']);
const OCR_DEPTH_UNITS = new Set(['ocr_alexander', 'ocr_cleopatra']);

function getHighTariffGapLabel(unitId = '') {
  const uid = String(unitId || '');
  if (EDEXCEL_P2_PERIOD_UNITS.has(uid)) return '8-Mark High-Tariff Gaps';
  if (OCR_PERIOD_UNITS.has(uid) || OCR_DEPTH_UNITS.has(uid)) return '20-Mark High-Tariff Gaps';
  if (AQA_1A_UNITS.has(uid)) return '12-Mark High-Tariff Gaps';
  if (uid.startsWith('cie_')) return '10-Mark High-Tariff Gaps';
  return 'High-Tariff Essay Gaps';
}

function getBoardLabelForRadar(unitId = '') {
  const uid = String(unitId || '');
  if (uid.startsWith('aqa_')) return 'AQA 8145';
  if (uid.startsWith('ocr_')) return 'OCR J198';
  if (uid.startsWith('cie_')) return 'Cambridge IGCSE 0470';
  if (uid.startsWith('igcse_edexcel_')) return 'Edexcel IGCSE 4HI1';
  return 'Edexcel 1HI0';
}

/**
 * Constructs an original Hub exam-style practice question directly from a specification radar point.
 */
function constructRadarPracticeQuestion(params = {}) {
  const pointText = params.point_text || params.pointText || '';
  const topicTitle = params.topic_title || params.topicTitle || '';
  const secTitle = params.sec_title || params.secTitle || '';
  const lastExamined = params.last_examined || params.lastExamined || params.last || 'Never';
  const highTariffGap = Boolean(params.high_tariff_gap || params.highTariffGap);
  const teacherNote = params.teacher_note || params.teacherNote || '';
  const unitId = String(params.unitId || '');

  const cleanPoint = pointText.replace(/\*\*/g, '').replace(/:\s*$/, '').trim();
  const cleanTopic = topicTitle.replace(/^\d+\.?\s*/, '').trim();
  const cleanStemTarget = cleanPoint.replace(/\.$/, '');
  const pointLow = cleanPoint.toLowerCase();
  const secLow = secTitle.toLowerCase();

  let marks = 4;
  let type = 'consequence';
  let questionStem = '';

  if (EDEXCEL_P1_UNITS.has(unitId)) {
    const isHistoricEnv =
      secLow.includes('western front') ||
      secLow.includes('whitechapel') ||
      secLow.includes('notting hill') ||
      secLow.includes('historic environment') ||
      secLow.includes('london') ||
      secLow.includes('blitz');
    if (isHistoricEnv) {
      if (
        highTariffGap ||
        pointLow.includes('treatment') ||
        pointLow.includes('trench') ||
        pointLow.includes('injuries') ||
        pointLow.includes('police') ||
        pointLow.includes('housing') ||
        pointLow.includes('source')
      ) {
        marks = 8;
        type = 'utility';
        questionStem = `Assess how contemporary primary records could be used to investigate ${cleanStemTarget}.`;
      } else {
        marks = 4;
        type = 'features';
        questionStem = `Describe two features of ${cleanStemTarget}.`;
      }
    } else if (highTariffGap) {
      marks = 16;
      type = 'essay';
      questionStem = `‘${cleanStemTarget} was the main turning point.’ How far do you agree? Explain your answer.`;
    } else if (pointLow.includes('similar') || pointLow.includes('different') || pointLow.includes('continuity')) {
      marks = 4;
      type = 'comparison';
      questionStem = `Explain one way in which ${cleanStemTarget} showed continuity or change across two periods.`;
    } else {
      marks = 12;
      type = 'causation';
      questionStem = `Explain why there were changes in ${cleanStemTarget}.`;
    }
  } else if (EDEXCEL_P2_PERIOD_UNITS.has(unitId)) {
    if (
      highTariffGap ||
      pointLow.includes('war') ||
      pointLow.includes('accord') ||
      pointLow.includes('crisis') ||
      pointLow.includes('treaty') ||
      pointLow.includes('mandate')
    ) {
      marks = 8;
      type = 'importance';
      questionStem = `Explain the importance of ${cleanStemTarget} for developments in ${cleanTopic || 'this period'}.`;
    } else if (
      pointLow.includes('development') ||
      pointLow.includes('events') ||
      pointLow.includes('sequence') ||
      pointLow.includes('campaign')
    ) {
      marks = 8;
      type = 'narrative';
      questionStem = `Write a narrative account analysing the key events surrounding ${cleanStemTarget}.`;
    } else {
      marks = 4;
      type = 'consequence';
      questionStem = `Explain one consequence of ${cleanStemTarget}.`;
    }
  } else if (EDEXCEL_P2_DEPTH_UNITS.has(unitId)) {
    if (highTariffGap) {
      marks = 16;
      type = 'judgement-essay';
      questionStem = `‘${cleanStemTarget} was the greatest challenge of this period.’ How far do you agree? Explain your answer.`;
    } else if (
      pointLow.includes('features') ||
      pointLow.includes('plots') ||
      pointLow.includes('exploration') ||
      pointLow.includes('theatre') ||
      pointLow.includes('government')
    ) {
      marks = 4;
      type = 'features';
      questionStem = `Describe two features of ${cleanStemTarget}.`;
    } else {
      marks = 12;
      type = 'causation';
      questionStem = `Explain why ${cleanStemTarget} was significant in this period.`;
    }
  } else if (EDEXCEL_P3_UNITS.has(unitId)) {
    if (highTariffGap) {
      marks = 16;
      type = 'interpretation-evaluation';
      questionStem = `Evaluate the view that ${cleanStemTarget} was the decisive factor in this period. Explain your answer using your historical context.`;
    } else if (
      pointLow.includes('situation') ||
      pointLow.includes('reasons') ||
      pointLow.includes('challenges') ||
      pointLow.includes('growth') ||
      pointLow.includes('tactics') ||
      pointLow.includes('campaigns')
    ) {
      marks = 12;
      type = 'causation';
      questionStem = `Explain why ${cleanStemTarget} was significant.`;
    } else {
      marks = 4;
      type = 'inference';
      questionStem = `Identify two key historical inferences about ${cleanStemTarget} using contextual evidence.`;
    }
  } else if (AQA_1A_UNITS.has(unitId)) {
    if (highTariffGap) {
      marks = 12;
      type = 'aqa_two_bullets_12';
      questionStem = `Which of the following was the more important reason for developments in ${cleanTopic || 'this period'}: ${cleanStemTarget} or wider opposition/economic change? Explain your answer with reference to both.`;
    } else if (pointLow.includes('lives') || pointLow.includes('affected') || pointLow.includes('impact')) {
      marks = 8;
      type = 'aqa_in_what_ways_8';
      questionStem = `In what ways were people’s lives affected by ${cleanStemTarget}? Explain your answer.`;
    } else {
      marks = 4;
      type = 'aqa_describe_4';
      questionStem = `Describe two problems or features associated with ${cleanStemTarget}.`;
    }
  } else if (AQA_1B_UNITS.has(unitId)) {
    if (highTariffGap) {
      marks = 16;
      type = 'aqa_essay_16_spag';
      questionStem = `‘${cleanStemTarget} was the main reason for increasing tension in this period.’ How far do you agree with this statement? Explain your answer.`;
    } else if (pointLow.includes('crisis') || pointLow.includes('escalation') || pointLow.includes('events')) {
      marks = 8;
      type = 'aqa_account_8';
      questionStem = `Write an account of how ${cleanStemTarget} became a wider international crisis.`;
    } else if (pointLow.includes('source') || pointLow.includes('reaction') || pointLow.includes('propaganda')) {
      marks = 12;
      type = 'aqa_utility_12';
      questionStem = `How useful are contemporary sources to a historian studying ${cleanStemTarget}? Explain your answer.`;
    } else {
      marks = 4;
      type = 'aqa_source_know_4';
      questionStem = `Explain how contextual knowledge supports a contemporary source’s view of ${cleanStemTarget}.`;
    }
  } else if (AQA_2A_UNITS.has(unitId) || AQA_2B_UNITS.has(unitId)) {
    if (highTariffGap) {
      marks = 16;
      type = AQA_2B_UNITS.has(unitId) ? 'aqa_historic_env_16' : 'aqa_factors_16_spag';
      questionStem = `‘${cleanStemTarget} was the main factor explaining change in this period.’ How far do you agree? Explain your answer.`;
    } else {
      marks = 8;
      type = AQA_2B_UNITS.has(unitId) ? 'aqa_importance_8' : 'aqa_significance_8';
      questionStem = `Explain the significance of ${cleanStemTarget} for developments in ${cleanTopic || 'this period'}.`;
    }
  } else if (OCR_PERIOD_UNITS.has(unitId)) {
    if (highTariffGap) {
      marks = 20;
      type = 'ocr_period_essay_20';
      questionStem = `‘${cleanStemTarget} was the most important factor in shaping this period.’ How far do you agree with this view?`;
    } else if (pointLow.includes('source') || pointLow.includes('evidence') || pointLow.includes('account')) {
      marks = 15;
      type = 'ocr_passage_15';
      questionStem = `Using historical context and ancient sources, evaluate how far the evidence supports views of ${cleanStemTarget}.`;
    } else if (pointLow.includes('why') || pointLow.includes('impact') || pointLow.includes('consequence')) {
      marks = 10;
      type = 'ocr_passage_10';
      questionStem = `Using details from ancient accounts and your own knowledge, explain the impact of ${cleanStemTarget}.`;
    } else {
      marks = 6;
      type = 'ocr_outline_6';
      questionStem = `Outline the main features of ${cleanStemTarget}.`;
    }
  } else if (OCR_DEPTH_UNITS.has(unitId)) {
    if (highTariffGap) {
      marks = 20;
      type = 'ocr_depth_essay_20';
      questionStem = `‘${cleanStemTarget} was the decisive turning point of this depth study.’ How far do you agree?`;
    } else if (pointLow.includes('why') || pointLow.includes('significance') || pointLow.includes('impact')) {
      marks = 10;
      type = 'ocr_depth_explain_10';
      questionStem = `Explain the historical significance of ${cleanStemTarget} using ancient evidence and your own knowledge.`;
    } else {
      marks = 5;
      type = 'ocr_discrete_5';
      questionStem = `Explain what ancient sources reveal about ${cleanStemTarget}.`;
    }
  } else if (unitId.startsWith('cie_')) {
    if (highTariffGap) {
      marks = 10;
      type = 'cie_p1_agree_10';
      questionStem = `‘${cleanStemTarget} was the main reason for change in this period.’ How far do you agree? Explain your answer.`;
    } else if (pointLow.includes('why') || pointLow.includes('cause') || pointLow.includes('impact')) {
      marks = 6;
      type = 'cie_p1_explain_6';
      questionStem = `Why was ${cleanStemTarget} important in this period? Explain your answer.`;
    } else {
      marks = 4;
      type = 'cie_p1_describe_4';
      questionStem = `Describe the main features of ${cleanStemTarget}.`;
    }
  } else if (unitId.startsWith('igcse_edexcel_')) {
    if (highTariffGap) {
      marks = 16;
      type = 'igcse_edexcel_essay_16';
      questionStem = `‘${cleanStemTarget} was the main reason for change in this period.’ How far do you agree? Explain your answer.`;
    } else if (pointLow.includes('source') || pointLow.includes('impression') || pointLow.includes('extract')) {
      marks = 6;
      type = 'igcse_edexcel_impression_6';
      questionStem = `What impression does a contemporary extract give about ${cleanStemTarget}? Explain your answer.`;
    } else {
      marks = 8;
      type = 'igcse_edexcel_effects_8';
      questionStem = `Explain two effects of ${cleanStemTarget} on developments in this period.`;
    }
  } else {
    marks = highTariffGap ? 16 : 12;
    type = highTariffGap ? 'essay' : 'causation';
    questionStem = `Explain why ${cleanStemTarget} was historically significant.`;
  }

  return {
    year: '',
    blockTitle: 'Hub Overdue Syllabus Drill',
    q_number: `Hub Radar Practice (${marks}m)`,
    tariff: marks,
    marks: marks,
    type: type,
    question_text: questionStem,
    stimulus: `Specification Target: ${cleanPoint}\nSyllabus Topic: ${cleanTopic} (${secTitle})`,
    pitfall_warning: `RADAR PRIORITY: High-priority revision target based on historical topic coverage (${lastExamined === 'Never' ? 'Not yet examined 2018–2025' : 'Last covered in ' + lastExamined}).${teacherNote ? '\nRevision Note: ' + teacherNote : ''}`,
    indicative_content: [
      `Directly address the focus: ${cleanPoint}`,
      `Support with at least two precise, verified historical facts (exact dates, named individuals, key legislation/treaties, statistics).`,
      `Structure response using clear paragraphs (PEEL) with explicit causal or analytical connectives.`,
      `Demonstrate precise chronological understanding and specialist historical terminology.`,
    ],
    model_answer: [
      `HUB SPECIFICATION REVISION GUIDE:`,
      `• Specification Point: ${cleanPoint}`,
      `• Historical Context: Review relevant classroom notes and textbook coverage for ${cleanTopic}.`,
      `• Required Structure: Aligns with ${getBoardLabelForRadar(unitId)} marking criteria — refer to the Structure Strip Hint for the ${marks}-mark target.`,
    ],
    source_context: secTitle,
    provenance_clue:
      unitId === 'edexcel_medicine' && type === 'utility'
        ? 'Consider the author, audience, date, and motive of contemporary Western Front records (e.g. RAMC diaries vs published newspaper reports) when evaluating usefulness.'
        : null,
    unitId: unitId,
    fromRadar: true,
  };
}

function escapeHtml(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function buildTrendMatrixUI(container, trendData, unitId, cfg) {
  if (!cfg) cfg = UNIT_CONFIGS[unitId] || UNIT_CONFIGS.edexcel_medicine;

  const sections = trendData.sections || [];
  const totalSeries = trendData.total_series_analyzed || 7;
  const overdueCount = trendData.summary_stats ? trendData.summary_stats.overdue_topics_count : 0;
  const highTariffGaps = trendData.summary_stats
    ? trendData.summary_stats.high_tariff_gaps_count
    : 0;
  const totalPoints = trendData.summary_stats
    ? trendData.summary_stats.total_specification_points
    : 0;

  // Derive sorted unique years from factual years_appeared and matched_questions[].year
  const yearSet = new Set();
  sections.forEach((sec) => {
    (sec.topics || []).forEach((top) => {
      (top.points || []).forEach((pt) => {
        (pt.years_appeared || []).forEach((y) => {
          if (Number.isFinite(Number(y))) yearSet.add(Number(y));
        });
        (pt.matched_questions || []).forEach((mq) => {
          if (Number.isFinite(Number(mq.year))) yearSet.add(Number(mq.year));
        });
      });
    });
  });
  const years = [...yearSet].sort((a, b) => a - b);

  const html = `
    <style>
      .etm-container {
        max-width: 1440px;
        margin: 0 auto;
        padding: 5px 15px 40px 15px;
        font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;
      }
      .etm-hero {
        background: #ffffff;
        border: 1.5px solid #cbd5e1;
        border-top: 3px solid #0f172a;
        border-radius: 8px;
        padding: 16px 20px;
        color: #0f172a;
        margin-bottom: 16px;
        box-shadow: 0 2px 6px rgba(0,0,0,0.03);
      }
      .etm-tabs-bar {
        display: flex;
        gap: 6px;
        border-bottom: 2px solid #0f172a;
        margin-bottom: 14px;
        overflow-x: auto;
      }
      .etm-tab-btn {
        background: none;
        border: none;
        padding: 8px 16px;
        font-size: 0.88rem;
        font-weight: 700;
        color: #64748b;
        cursor: pointer;
        border-bottom: 3px solid transparent;
        margin-bottom: -2px;
        transition: all 0.15s;
        display: flex;
        align-items: center;
        gap: 6px;
        white-space: nowrap;
      }
      .etm-tab-btn:hover { color: #0f172a; }
      .etm-tab-btn.active {
        color: #0f172a;
        border-bottom-color: #0f172a;
      }
      .etm-table-wrap {
        overflow-x: auto;
        background: white;
        border-radius: 6px;
        border: 1.5px solid #0f172a;
        box-shadow: 0 2px 8px rgba(0,0,0,0.04);
      }
      .etm-table {
        width: 100%;
        border-collapse: collapse;
        text-align: left;
      }
      .etm-table th {
        background: #f8fafc;
        color: #0f172a;
        padding: 9px 8px;
        font-weight: 800;
        font-size: 0.76rem;
        border-bottom: 2px solid #0f172a;
        border-right: 1px solid #cbd5e1;
        position: sticky;
        top: 0;
        z-index: 2;
        text-transform: uppercase;
        letter-spacing: 0.4px;
      }
      .etm-table td {
        padding: 8px;
        border-bottom: 1px solid #e2e8f0;
        border-right: 1px solid #e2e8f0;
        vertical-align: middle;
        font-size: 0.8rem;
      }
      .etm-table tr:hover td { background-color: #fafbfc; }
      .etm-tariff-badge {
        font-size: 0.68rem;
        font-weight: 800;
        padding: 2px 5px;
        border-radius: 3px;
        font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
        border: 1px solid #cbd5e1;
        background: #f1f5f9;
        color: #0f172a;
        white-space: nowrap;
        display: inline-block;
        margin: 1px;
      }
      .etm-tariff-2m { background: #ffffff; color: #334155; border-color: #cbd5e1; }
      .etm-tariff-4m { background: #f8fafc; color: #0f172a; border-color: #94a3b8; }
      .etm-tariff-8m { background: #f1f5f9; color: #0f172a; border-color: #64748b; }
      .etm-tariff-12m { background: #e2e8f0; color: #0f172a; border-color: #334155; }
      .etm-tariff-16m { background: #0f172a; color: #ffffff; border-color: #0f172a; }
      .etm-badge-overdue-high {
        background: #fee2e2; color: #991b1b; border: 1px solid #fca5a5;
      }
      .etm-badge-overdue-med {
        background: #fef3c7; color: #92400e; border: 1px solid #fde68a;
      }
      .etm-badge-overdue-recent {
        background: #dcfce7; color: #166534; border: 1px solid #86efac;
      }
    </style>

    <div class="etm-container">
      <!-- HERO BANNER -->
      <div class="etm-hero">
        <div style="display: flex; justify-content: space-between; align-items: flex-start; flex-wrap: wrap; gap: 14px;">
          <div style="flex: 1; min-width: 280px;">
            <div style="font-size: 0.72rem; font-weight: 800; text-transform: uppercase; letter-spacing: 1.2px; color: #475569; margin-bottom: 4px;">
              HistoryStep &bull; Factual Syllabus Coverage Tracker (${cfg.code})
            </div>
            <h1 style="margin: 0; font-size: 1.55rem; font-weight: 800; line-height: 1.25; color: #0f172a; font-family: 'Outfit', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;">
              Syllabus Topic Frequency Heatmap &amp; Overdue Radar
            </h1>
            <p style="margin: 6px 0 0 0; font-size: 0.86rem; color: #475569; max-width: 860px; line-height: 1.45;">
              ${escapeHtml(cfg.name)} &mdash; Factual syllabus topic frequency tracker compiled by HistoryStep — zero past-paper questions, source extracts, or official mark schemes. Not affiliated with or endorsed by Pearson Education Ltd.
            </p>
            <div style="margin-top: 10px;">
              <a href="${PEARSON_PAST_PAPERS_URL}" target="_blank" rel="noopener noreferrer" style="display: inline-flex; align-items: center; gap: 6px; font-size: 0.78rem; font-weight: 800; color: #0f172a; background: #f8fafc; border: 1.5px solid #0f172a; border-radius: 5px; padding: 5px 11px; text-decoration: none;">
                <i class="fa-solid fa-arrow-up-right-from-square"></i> Official Past Papers on Pearson Portal
              </a>
            </div>
          </div>

          <div style="display: flex; flex-direction: column; align-items: flex-end; gap: 6px;">
            <div style="font-size: 0.68rem; font-weight: 800; text-transform: uppercase; letter-spacing: 0.8px; color: #64748b;">Switch GCSE Specification:</div>
            <div class="etm-unit-pills" style="display: flex; gap: 4px; flex-wrap: wrap; background: #f8fafc; padding: 3px; border-radius: 6px; border: 1px solid #cbd5e1;">
              ${Object.keys(UNIT_CONFIGS)
                .map((k) => {
                  const item = UNIT_CONFIGS[k];
                  const isActive = k === unitId;
                  return `
                  <button class="etm-unit-pill ${isActive ? 'active' : ''}" data-unit="${k}" style="background: ${isActive ? '#0f172a' : 'transparent'}; color: ${isActive ? '#ffffff' : '#334155'}; border: none; padding: 5px 9px; border-radius: 4px; font-size: 0.74rem; font-weight: ${isActive ? '800' : '600'}; cursor: pointer; transition: all 0.15s; font-family: ui-monospace, monospace;">
                    ${item.label}
                  </button>
                `;
                })
                .join('')}
            </div>
          </div>
        </div>

        <div style="display: flex; gap: 14px; flex-wrap: wrap; align-items: center; margin-top: 12px; padding-top: 10px; border-top: 1px solid #e2e8f0; font-size: 0.8rem; color: #475569;">
          <span><strong style="color: #0f172a; font-weight: 800;">${totalSeries}</strong> Public Series Mapped (${years.length ? `${years[0]}–${years[years.length - 1]}` : '2018–2025'})</span>
          <span style="color: #cbd5e1;">|</span>
          <span><strong style="color: #0f172a; font-weight: 800;">${overdueCount}</strong> Overdue Topics</span>
          <span style="color: #cbd5e1;">|</span>
          <span><strong style="color: #0f172a; font-weight: 800;">${highTariffGaps}</strong> ${getHighTariffGapLabel(unitId)}</span>
          <span style="color: #cbd5e1;">|</span>
          <span><strong style="color: #0f172a; font-weight: 800;">${totalPoints}</strong> Syllabus Points Mapped</span>
        </div>
      </div>

      <!-- TABS BAR -->
      <div class="etm-tabs-bar">
        <button class="etm-tab-btn active" data-tab="radar">
          <i class="fa-solid fa-bullseye"></i> Syllabus Overdue Radar &amp; Gap Heatmap
        </button>
        <button class="etm-tab-btn" data-tab="matrix">
          <i class="fa-solid fa-table-cells"></i> Topic &times; Year Frequency Heatmap (Facts Only)
        </button>
      </div>

      <!-- TAB 1: SPECIFICATION OVERDUE RADAR (DEFAULT ACTIVE) -->
      <div id="etm-view-radar" class="etm-tab-content">
        <div style="background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 16px; padding: 20px 25px; margin-bottom: 22px; display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 15px;">
          <div>
            <h3 style="margin: 0 0 6px 0; color: #0f172a;">Specification Overdue &amp; Frequency Filter</h3>
            <p style="margin: 0; color: #64748b; font-size: 0.92rem;">Spot syllabus topics by historical frequency and launch original Hub practice drills.</p>
          </div>
          <div style="display: flex; gap: 10px; align-items: center; flex-wrap: wrap;">
            ${
              cfg.boosterHtml
                ? `
              <a href="${cfg.boosterHtml}" target="_blank" style="background: linear-gradient(135deg, ${cfg.primary}, #0f172a); color: white; text-decoration: none; padding: 7px 16px; border-radius: 20px; font-size: 0.85rem; font-weight: 700; display: flex; align-items: center; gap: 7px; box-shadow: 0 4px 12px rgba(0,0,0,0.15);">
                <i class="fa-solid fa-file-pdf"></i> Print 2-Page Overdue Booster (GCSE)
              </a>
            `
                : ''
            }
            <div style="display: flex; gap: 8px; flex-wrap: wrap;" id="etm-radar-filters">
              <button class="etm-pill active" data-filter="all" style="padding: 7px 16px; border-radius: 20px; border: 1px solid #cbd5e1; background: #0f172a; color: white; cursor: pointer; font-weight: 600; font-size: 0.85rem;">All Topics (${totalPoints})</button>
              <button class="etm-pill" data-filter="high" style="padding: 7px 16px; border-radius: 20px; border: 1px solid #fca5a5; background: #fee2e2; color: #991b1b; cursor: pointer; font-weight: 700; font-size: 0.85rem;">🔴 Highly Overdue / Unexamined (${overdueCount})</button>
              <button class="etm-pill" data-filter="gaps" style="padding: 7px 16px; border-radius: 20px; border: 1px solid #fde68a; background: #fef3c7; color: #92400e; cursor: pointer; font-weight: 700; font-size: 0.85rem;">🎯 ${getHighTariffGapLabel(unitId)} (${highTariffGaps})</button>
            </div>
          </div>
        </div>

        <div id="etm-radar-list" style="display: flex; flex-direction: column; gap: 20px;">
          ${sections
            .map((sec) => {
              return `
                <div class="etm-sec-block" style="background: white; border: 1px solid #e2e8f0; border-radius: 16px; overflow: hidden; box-shadow: 0 4px 15px rgba(0,0,0,0.03);">
                  <div style="background: #f8fafc; padding: 16px 24px; border-bottom: 1px solid #e2e8f0;">
                    <h3 style="margin: 0; font-size: 1.12rem; color: #1e293b;">${escapeHtml(sec.title)}</h3>
                  </div>
                  <div style="padding: 20px 24px; display: flex; flex-direction: column; gap: 15px;">
                    ${(sec.topics || [])
                      .map((top) => {
                        return `
                          <div style="margin-bottom: 8px;">
                            <h4 style="margin: 0 0 12px 0; color: #334155; font-size: 1.02rem; border-left: 3px solid ${cfg.primary}; padding-left: 10px;">${escapeHtml(top.title)}</h4>
                            <div style="display: flex; flex-direction: column; gap: 10px;">
                              ${(top.points || [])
                                .map((pt) => {
                                  let badgeClass = 'etm-badge-overdue-recent';
                                  let badgeLabel = `Assessed in ${pt.last_examined}`;
                                  if (pt.overdue_status === 'high') {
                                    badgeClass = 'etm-badge-overdue-high';
                                    badgeLabel =
                                      pt.last_examined === 'Never'
                                        ? 'Never Examined (2018–2025)'
                                        : `Overdue: Last set in ${pt.last_examined}`;
                                  } else if (pt.overdue_status === 'medium') {
                                    badgeClass = 'etm-badge-overdue-med';
                                    badgeLabel = `Warm: Last set in ${pt.last_examined}`;
                                  }

                                  const mqs = pt.matched_questions || [];
                                  return `
                                    <div class="etm-radar-item" data-overdue="${escapeHtml(pt.overdue_status)}" data-gap="${pt.high_tariff_gap ? 'true' : 'false'}" style="background: #ffffff; border: 1px solid #e2e8f0; border-radius: 12px; padding: 16px;">
                                      <div style="display: flex; justify-content: space-between; align-items: flex-start; gap: 15px; flex-wrap: wrap;">
                                        <div style="flex: 1; font-size: 0.95rem; color: #1e293b; line-height: 1.5;">
                                          ${escapeHtml(pt.point_text).replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')}
                                        </div>
                                        <div style="display: flex; gap: 8px; align-items: center; flex-wrap: wrap;">
                                          <span style="font-size: 0.75rem; font-weight: 700; padding: 4px 10px; border-radius: 12px;" class="${badgeClass}">
                                            ${escapeHtml(badgeLabel)}
                                          </span>
                                          <span style="font-size: 0.75rem; font-weight: 700; background: #f1f5f9; color: #475569; padding: 4px 10px; border-radius: 12px;">
                                            ${Number(pt.exam_count) || 0}x in Public Series
                                          </span>
                                          <button class="etm-btn-drill-overdue etm-btn-quick-launch"
                                                  data-point="${encodeURIComponent(pt.point_text)}"
                                                  data-overdue="${escapeHtml(pt.overdue_status)}"
                                                  data-last="${escapeHtml(pt.last_examined)}"
                                                  data-gap="${pt.high_tariff_gap ? 'true' : 'false'}"
                                                  data-topic="${encodeURIComponent(top.title)}"
                                                  data-sec="${encodeURIComponent(sec.title)}"
                                                  data-note="${encodeURIComponent(pt.teacher_note || '')}"
                                                  style="background: ${pt.overdue_status === 'high' ? 'linear-gradient(135deg, #dc2626, #991b1b)' : 'linear-gradient(135deg, #2563eb, #1d4ed8)'}; color: white; border: none; padding: 6px 14px; border-radius: 8px; font-size: 0.78rem; font-weight: 800; cursor: pointer; display: inline-flex; align-items: center; gap: 6px;"
                                                  title="Launch an original Hub practice prompt for this syllabus topic">
                                            <i class="fa-solid fa-fire" style="color: #fbbf24;"></i> Drill Overdue Topic
                                          </button>
                                        </div>
                                      </div>

                                      ${
                                        pt.teacher_note
                                          ? `
                                        <div style="margin-top: 12px; background: #f8fafc; border-left: 3px solid ${pt.overdue_status === 'high' ? '#ef4444' : '#3b82f6'}; padding: 8px 12px; border-radius: 0 8px 8px 0; font-size: 0.85rem; color: #334155;">
                                          ${escapeHtml(pt.teacher_note)}
                                        </div>
                                      `
                                          : ''
                                      }

                                      ${
                                        mqs.length > 0
                                          ? `
                                          <div style="margin-top: 10px; display: flex; gap: 6px; flex-wrap: wrap; align-items: center;">
                                            <span style="font-size: 0.75rem; color: #64748b; font-weight: 600;">Recorded topic appearances:</span>
                                            ${mqs
                                              .map((mq) => {
                                                const qChipText = `${mq.year} ${mq.q_number} • ${mq.tariff}m`;
                                                return `
                                                  <span style="background: #f8fafc; border: 1px solid #cbd5e1; border-radius: 6px; padding: 2px 8px; font-size: 0.74rem; font-weight: 700; color: #334155;">
                                                    ${escapeHtml(qChipText)}
                                                  </span>
                                                `;
                                              })
                                              .join('')}
                                          </div>
                                        `
                                          : ''
                                      }
                                    </div>
                                  `;
                                })
                                .join('')}
                            </div>
                          </div>
                        `;
                      })
                      .join('')}
                  </div>
                </div>
              `;
            })
            .join('')}
        </div>
      </div>

      <!-- TAB 2: FACTS-ONLY TOPIC × YEAR FREQUENCY HEATMAP -->
      <div id="etm-view-matrix" class="etm-tab-content" style="display: none;">
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 12px; flex-wrap: wrap; gap: 10px;">
          <p style="margin: 0; color: #475569; font-size: 0.85rem;">
            Factual syllabus topic coverage grid showing which tariff(s) appeared per year. Click <strong>Practice</strong> to drill any topic with an original Hub question.
          </p>
          <div style="display: flex; gap: 4px; align-items: center; font-size: 0.75rem; font-weight: 600;">
            <span style="color: #64748b; margin-right: 2px;">Marks:</span>
            <span class="etm-tariff-badge etm-tariff-2m">2m</span>
            <span class="etm-tariff-badge etm-tariff-4m">4m</span>
            <span class="etm-tariff-badge etm-tariff-8m">8m</span>
            <span class="etm-tariff-badge etm-tariff-12m">12m</span>
            <span class="etm-tariff-badge etm-tariff-16m">16m</span>
          </div>
        </div>

        <div class="etm-table-wrap">
          <table class="etm-table">
            <thead>
              <tr>
                <th style="min-width: 260px; border-right: 2px solid #0f172a;">Syllabus Topic</th>
                ${years.map((y) => `<th style="text-align: center; min-width: 68px;">${y}</th>`).join('')}
                <th style="text-align: center; min-width: 96px; border-left: 2px solid #0f172a;">Action</th>
              </tr>
            </thead>
            <tbody>
              ${sections
                .map((sec) => {
                  const secHeader = `
                    <tr>
                      <td colspan="${years.length + 2}" style="background: #0f172a; color: #ffffff; font-weight: 800; font-size: 0.78rem; letter-spacing: 0.4px; text-transform: uppercase; padding: 7px 10px;">
                        ${escapeHtml(sec.title)}
                      </td>
                    </tr>
                  `;
                  const rows = (sec.topics || [])
                    .map((top) =>
                      (top.points || [])
                        .map((pt) => {
                          const cleanPt = String(pt.point_text || '').replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
                          const mqs = pt.matched_questions || [];
                          const yrSet = new Set((pt.years_appeared || []).map(Number));
                          const yearCells = years
                            .map((yr) => {
                              const hits = mqs.filter((mq) => Number(mq.year) === yr);
                              if (hits.length > 0) {
                                const badges = hits
                                  .map((mq) => {
                                    const tClass = `etm-tariff-${mq.tariff}m`;
                                    return `<span class="etm-tariff-badge ${tClass}">${mq.tariff}m</span>`;
                                  })
                                  .join('');
                                return `<td style="text-align: center;">${badges}</td>`;
                              }
                              if (yrSet.has(yr)) {
                                return `<td style="text-align: center;"><span class="etm-tariff-badge">Tested</span></td>`;
                              }
                              return `<td style="color: #cbd5e1; text-align: center; font-size: 0.75rem;">—</td>`;
                            })
                            .join('');

                          return `
                            <tr>
                              <td style="background: #f8fafc; border-right: 2px solid #0f172a;">
                                <div style="font-size: 0.7rem; font-weight: 800; color: #475569; text-transform: uppercase; margin-bottom: 2px;">${escapeHtml(top.title)}</div>
                                <div style="font-size: 0.78rem; color: #0f172a; line-height: 1.35;">${cleanPt}</div>
                              </td>
                              ${yearCells}
                              <td style="text-align: center; border-left: 2px solid #0f172a;">
                                <button class="etm-btn-quick-launch"
                                        data-point="${encodeURIComponent(pt.point_text)}"
                                        data-overdue="${escapeHtml(pt.overdue_status)}"
                                        data-last="${escapeHtml(pt.last_examined)}"
                                        data-gap="${pt.high_tariff_gap ? 'true' : 'false'}"
                                        data-topic="${encodeURIComponent(top.title)}"
                                        data-sec="${encodeURIComponent(sec.title)}"
                                        data-note="${encodeURIComponent(pt.teacher_note || '')}"
                                        style="background: #0f172a; color: #ffffff; border: none; padding: 5px 10px; border-radius: 5px; font-size: 0.74rem; font-weight: 700; cursor: pointer;">
                                  Practice
                                </button>
                              </td>
                            </tr>
                          `;
                        })
                        .join(''),
                    )
                    .join('');
                  return secHeader + rows;
                })
                .join('')}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  `;

  container.innerHTML = html;

  // Switch between GCSE units
  container.querySelectorAll('.etm-unit-pill').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      const targetUnit = btn.dataset.unit;
      if (targetUnit === unitId) return;
      if (window.switchView) {
        window.switchView('mock-exams', targetUnit);
      } else {
        renderExamTrendMatrix(container, targetUnit);
      }
    });
  });

  // Tab navigation
  const tabBtns = container.querySelectorAll('.etm-tab-btn');
  const tabContents = {
    radar: document.getElementById('etm-view-radar'),
    matrix: document.getElementById('etm-view-matrix'),
  };

  tabBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      tabBtns.forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      const target = btn.dataset.tab;
      Object.keys(tabContents).forEach((k) => {
        if (tabContents[k]) tabContents[k].style.display = k === target ? 'block' : 'none';
      });
    });
  });

  // Radar Filters
  const filterBtns = container.querySelectorAll('#etm-radar-filters .etm-pill');
  const radarItems = container.querySelectorAll('.etm-radar-item');

  filterBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      filterBtns.forEach((b) => {
        b.classList.remove('active');
        b.style.background = '#f1f5f9';
        b.style.color = '#334155';
        b.style.borderColor = '#cbd5e1';
      });
      btn.classList.add('active');
      btn.style.background = '#0f172a';
      btn.style.color = 'white';

      const filter = btn.dataset.filter;
      radarItems.forEach((item) => {
        if (filter === 'all') {
          item.style.display = 'block';
        } else if (filter === 'high') {
          item.style.display = item.dataset.overdue === 'high' ? 'block' : 'none';
        } else if (filter === 'gaps') {
          item.style.display = item.dataset.gap === 'true' ? 'block' : 'none';
        }
      });
    });
  });

  // Quick-Launch Original Hub Practice Question directly into Exam Practice Zone
  container.querySelectorAll('.etm-btn-quick-launch, .etm-btn-drill-overdue').forEach((btn) => {
    btn.addEventListener('click', async (e) => {
      e.stopPropagation();
      const pointText = decodeURIComponent(btn.dataset.point || '');
      const topicTitle = decodeURIComponent(btn.dataset.topic || '');
      const secTitle = decodeURIComponent(btn.dataset.sec || '');
      const teacherNote = decodeURIComponent(btn.dataset.note || '');
      const overdueStatus = btn.dataset.overdue || '';
      const lastExamined = btn.dataset.last || 'Never';
      const highTariffGap = btn.dataset.gap === 'true';

      const questionObj = constructRadarPracticeQuestion({
        point_text: pointText,
        overdue_status: overdueStatus,
        last_examined: lastExamined,
        high_tariff_gap: highTariffGap,
        teacher_note: teacherNote,
        topic_title: topicTitle,
        sec_title: secTitle,
        unitId: unitId,
      });

      const contentArea =
        document.getElementById('content-area') || document.getElementById('main-content');
      if (contentArea) {
        const { renderExamPracticeZone } = await import('./exam_practice_zone.js');
        const activeUnitData =
          (window.db && window.db[unitId] && (window.db[unitId].data || window.db[unitId])) ||
          window.currentUnitData ||
          {};
        renderExamPracticeZone(contentArea, activeUnitData, questionObj);
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    });
  });
}
