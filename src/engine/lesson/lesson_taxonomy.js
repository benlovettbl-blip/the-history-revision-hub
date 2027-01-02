// Canonical Key Stage Taxonomy Constants & Pure Formatting Primitives

export const LAZY_IMG_PLACEHOLDER =
  'data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7';

export function escSpineHtml(v) {
  return String(v ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function escHtmlSafe(v) {
  return String(v || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

export function escAttrSafe(v) {
  return escHtmlSafe(v).replace(/"/g, '&quot;');
}

export const KS2_CANONICAL_UNITS = [
  'ks2_stone_to_iron_age',
  'ks2_romans',
  'ks2_anglo_saxons_vikings',
  'ks2_ww2',
  'ks2_ancient_egypt',
  'ks2_ancient_greece',
  'ks2_early_islamic_baghdad',
  'ks2_maya_civilisation',
  'ks2_kingdom_of_benin',
  'ks2_victorian_britain',
  'ks2_crime_and_punishment',
  'ks2_local_history_detective',
];

export const KS3_CANONICAL_UNITS = [
  'medieval_england',
  'monarchy_religion_power',
  'first_british_empire',
  'second_british_empire',
  'industrialisation_and_empire',
  'great_war',
  'great_war_part2',
  'australia',
  'post_war_britain',
  'the_shoah',
  'water_and_sanitation',
  'cold_war',
];

export const GCSE_CANONICAL_UNITS = [
  'cme_new',
  'spain_new_world',
  'british_america',
  'american_west',
  'anglo_saxon_norman',
  'richard_and_john',
  'henry_viii_ministers',
  'migrants_britain',
  'warfare_british_society',
  'gcse_cold_war',
  'crime_punishment',
  'edexcel_medicine',
  'eee',
  'russia_soviet_union',
  'maos_china',
  'weimar_nazi_germany',
  'usa',
];

export const OCR_GCSE_CANONICAL_UNITS = [
  'ocr_persian_empire',
  'ocr_alexander',
  'ocr_foundations_of_rome',
  'ocr_cleopatra',
];

export const AQA_GCSE_CANONICAL_UNITS = [
  'aqa_germany',
  'aqa_america_opportunity',
  'aqa_conflict_ww1',
  'aqa_conflict_interwar',
  'aqa_cold_war',
  'aqa_conflict_asia',
  'aqa_health_people',
  'aqa_power_people',
  'aqa_migration_empires',
  'aqa_elizabethan_england',
  'aqa_norman_england',
];

export const CIE_IGCSE_CANONICAL_UNITS = [
  'cie_20c_core',
  'cie_germany',
  'cie_russia',
  'cie_usa',
  'cie_ww1',
];

export const EDEXCEL_IGCSE_CANONICAL_UNITS = [
  'igcse_edexcel_germany',
  'igcse_edexcel_cold_war',
  'igcse_edexcel_ussr',
  'igcse_edexcel_usa',
  'igcse_edexcel_medicine',
  'igcse_edexcel_ww1',
];

export const isGCSEInteractiveUnit = (uId) =>
  GCSE_CANONICAL_UNITS.includes(uId) ||
  OCR_GCSE_CANONICAL_UNITS.includes(uId) ||
  AQA_GCSE_CANONICAL_UNITS.includes(uId) ||
  CIE_IGCSE_CANONICAL_UNITS.includes(uId) ||
  EDEXCEL_IGCSE_CANONICAL_UNITS.includes(uId) ||
  String(uId || '').startsWith('aqa_') ||
  String(uId || '').startsWith('cie_') ||
  String(uId || '').startsWith('igcse_edexcel_');

export function checkIsKs2(unitId, unitObj) {
  if (unitId === 'ks2_ww2' || (typeof unitId === 'string' && unitId.startsWith('ks2_')))
    return true;
  if (unitObj && (unitObj.is_ks2 || (unitObj.year_group && unitObj.year_group.includes('KS2'))))
    return true;
  if (
    typeof window !== 'undefined' &&
    window.currentUnitId &&
    window.currentUnitId.startsWith('ks2_')
  )
    return true;
  return false;
}

export function checkIsKs3(unitId, unitObj) {
  if (checkIsKs2(unitId, unitObj)) return false;
  const rawId = unitId || (typeof window !== 'undefined' ? window.currentUnitId : null);
  if (rawId && KS3_CANONICAL_UNITS.includes(rawId)) return true;
  if (
    unitObj &&
    (unitObj.is_ks3 || (unitObj.year_group && /KS3|Key Stage 3|Year\s*[789]/i.test(unitObj.year_group)))
  )
    return true;
  if (rawId && GCSE_CANONICAL_UNITS.includes(rawId)) return false;
  if (unitObj && (unitObj.isGCSE || unitObj.is_gcse)) return false;
  return false;
}

export function checkIsGCSE(unitId, unitObj) {
  if (checkIsKs2(unitId, unitObj) || checkIsKs3(unitId, unitObj)) return false;
  const rawId = unitId || (typeof window !== 'undefined' ? window.currentUnitId : null);
  if (rawId && GCSE_CANONICAL_UNITS.includes(rawId)) return true;
  if (
    unitObj &&
    (unitObj.isGCSE ||
      unitObj.is_gcse ||
      (unitObj.year_group && /GCSE|Year\s*1[01]/i.test(unitObj.year_group)))
  )
    return true;
  return true;
}

function formatBoldImpl(text) {
  if (!text) return '';
  if (typeof text !== 'string') {
    if (typeof text === 'object') {
      if (text.stem) {
        return (
          (text.tier ? '<strong>' + text.tier + ':</strong> ' : '') +
          formatBold(text.stem) +
          (text.pupil_focus
            ? ' <span style="display:block; font-size:0.85em; opacity:0.85; margin-top:2px;">(' +
              text.pupil_focus +
              ')</span>'
            : '')
        );
      }
      return '';
    }
    text = String(text);
  }
  let parsed = text.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');

  // Handle blockquotes
  parsed = parsed.replace(
    /(^|\n)> (.*?)(?=\n|$)/g,
    '$1<blockquote style="border-left: 4px solid #cbd5e1; padding-left: 15px; margin-left: 0; color: #475569; font-style: italic; background: rgba(248, 250, 252, 0.5); padding-top: 5px; padding-bottom: 5px; border-radius: 0 4px 4px 0;">$2</blockquote>',
  );
  // Handle headers
  parsed = parsed.replace(
    /(^|\n)### (.*?)(?=\n|$)/g,
    '$1<h4 style="color: #1e3a8a; margin-top: 15px; margin-bottom: 5px;">$2</h4>',
  );
  parsed = parsed.replace(
    /(^|\n)## (.*?)(?=\n|$)/g,
    '$1<h3 style="color: #1e3a8a; margin-top: 15px; margin-bottom: 5px;">$2</h3>',
  );

  parsed = parsed.replace(/\\n/g, '\n');

  // Handle lists
  if (parsed.match(/(^|\n)[\*\-]\s/)) {
    parsed = parsed.replace(/(^|\n)[\*\-]\s+(.*)/g, '$1<li>$2</li>');
    parsed = parsed.replace(
      /(<li>.*<\/li>(?:\n<li>.*<\/li>)*)/g,
      '<ul style="margin-top: 5px; margin-bottom: 5px; padding-left: 20px;">\n$1\n</ul>',
    );
  }

  // Handle italics (after lists so we don't conflict with bullet points)
  parsed = parsed.replace(/\*([^\*]+)\*/g, '<i>$1</i>');

  // Isolate table newline stripping to cme_new to prevent large whitespace before tables
  if (typeof window !== 'undefined' && window.currentUnitId === 'cme_new') {
    parsed = parsed.replace(/<table[\s\S]*?<\/table>/gi, (tableHtml) =>
      tableHtml.replace(/\r?\n\s*/g, ' '),
    );
  }

  if (!parsed.trim().startsWith('<table') && !parsed.trim().startsWith('<div')) {
    parsed = parsed.replace(/\n/g, '<br>');
  }
  // Clean up <br> around elements
  if (typeof window !== 'undefined' && window.currentUnitId === 'cme_new') {
    parsed = parsed
      .replace(/(?:<br\s*\/?>\s*)+(<table)/gi, '$1')
      .replace(/(<\/table>)(?:\s*<br\s*\/?>)+/gi, '$1');
  }
  parsed = parsed
    .replace(/<br><ul/g, '<ul')
    .replace(/<\/ul><br>/g, '</ul>')
    .replace(/<br><li>/g, '<li>')
    .replace(/<\/li><br>/g, '</li>');
  parsed = parsed
    .replace(/<br><blockquote/g, '<blockquote')
    .replace(/<\/blockquote><br>/g, '</blockquote>');
  parsed = parsed
    .replace(/<br><h/g, '<h')
    .replace(/<\/h4><br>/g, '</h4>')
    .replace(/<\/h3><br>/g, '</h3>');
  parsed = parsed
    .replace(/<\/p>(?:\s*<br\s*\/?>)+/gi, '</p>')
    .replace(/(?:<br\s*\/?>\s*)+(<p(?:\s|>))/gi, '$1');

  return parsed;
}

if (typeof window !== 'undefined') {
  window.formatBold = formatBoldImpl;
}

export function formatBold(text) {
  if (typeof window !== 'undefined' && window.formatBold) {
    return window.formatBold(text);
  }
  return formatBoldImpl(text);
}
