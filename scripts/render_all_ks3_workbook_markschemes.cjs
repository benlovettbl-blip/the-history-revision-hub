/**
 * scripts/render_all_ks3_workbook_markschemes.cjs
 *
 * Compiles Page-Matched Teacher Copies, Stage Factual Cribs, Thinking Lab Guides,
 * and Tiered Multi-Paragraph WAGOLLs across all 12 KS3 Units (12 PDFs + 12 HTMLs).
 *
 * Outputs per unit:
 *  - HTML: public/units/<unit>/workbook_markscheme.html & units/<unit>/workbook_markscheme.html
 *  - PDF:  public/pdfs/<unit>_pupil_workbook_markscheme.pdf
 *
 * Usage:
 *   node scripts/render_all_ks3_workbook_markschemes.cjs                        # All 12 KS3 units
 *   node scripts/render_all_ks3_workbook_markschemes.cjs first_british_empire   # Single unit(s)
 */

const fs = require('fs');
const path = require('path');
const vm = require('vm');
const puppeteer = require('puppeteer');

const ROOT_DIR = path.resolve(__dirname, '..');
const PDFS_DIR = path.join(ROOT_DIR, 'public', 'pdfs');

function loadWorkbookPageMap() {
  const code = fs
    .readFileSync(path.join(ROOT_DIR, 'src', 'engine', 'workbook_page_map.js'), 'utf8')
    .replace(/export const /g, 'var ')
    .replace(/export function /g, 'function ');
  const ctx = {};
  vm.runInNewContext(code, ctx);
  return ctx.WORKBOOK_PAGE_MAP || {};
}

const WORKBOOK_PAGE_MAP = loadWorkbookPageMap();

const ALL_KS3_UNITS = [
  { id: 'pre_1066_britain', year: 'Year 7', accent: '#7c2d12', light: '#fff7ed', border: '#fed7aa', label: 'Before 1066: Thinking Like a Historian & Early Britain (c. 400 BC–Jan 1066)' },
  { id: 'water_and_sanitation', year: 'Year 7', accent: '#0369a1', light: '#f0f9ff', border: '#bae6fd', label: 'Water & Sanitation Through Time' },
  { id: 'medieval_england', year: 'Year 7', accent: '#7c2d12', light: '#fff7ed', border: '#fed7aa', label: 'Medieval England, 1066–1485' },
  { id: 'medieval_lives_and_wars', year: 'Year 7', accent: '#7f1d1d', light: '#fef2f2', border: '#fecaca', label: 'Medieval Lives, Faith, Women & Divided Kingdoms (1100–1485)' },
  { id: 'medieval_world_connected', year: 'KS3', accent: '#163a5f', light: '#f8fafc', border: '#cbd5e1', label: 'The Medieval World Connected (c. 900–1500)' },
  { id: 'ks3_migration_britain', year: 'Year 7', accent: '#1e3a5f', light: '#f8fafc', border: '#cbd5e1', label: 'Migration to Britain Through Time (c. AD 43–1905)' },
  { id: 'monarchy_religion_power', year: 'Year 8', accent: '#6d28d9', light: '#f5f3ff', border: '#ddd6fe', label: 'Crown, Church, or Parliament?' },
  { id: 'stuarts_civil_war', year: 'Year 8', accent: '#7f1d1d', light: '#fef2f2', border: '#fecaca', label: 'A World Turned Upside Down: Stuarts, Civil War, Witchcraft & 1689 (1603–1689)' },
  { id: 'early_modern_empires', year: 'Year 8', accent: '#9a3412', light: '#fff7ed', border: '#fed7aa', label: 'Gunpowder & Oceanic Empires (c. 1450–1750)' },
  { id: 'ks3_local_history_detective', year: 'KS3 (Y7–9)', accent: '#0369a1', light: '#f0f9ff', border: '#bae6fd', label: 'Local History Detective Toolkit (AD 43–Present)' },
  { id: 'first_british_empire', year: 'Year 8', accent: '#991b1b', light: '#fef2f2', border: '#fecaca', label: 'The First British Empire (1600–1838)' },
  { id: 'industrialisation_and_empire', year: 'Year 8', accent: '#b45309', light: '#fffbeb', border: '#fde68a', label: 'The Industrial Revolution (1750–1872)' },
  { id: 'age_of_revolutions', year: 'Year 8/9', accent: '#1e3a8a', light: '#eff6ff', border: '#bfdbfe', label: 'Age of Revolutions & Votes for Women (1789–1928)' },
  { id: 'second_british_empire', year: 'Year 8', accent: '#9a3412', light: '#fff7ed', border: '#fed7aa', label: 'The Second British Empire & Decolonisation (1783–1965)' },
  { id: 'australia', year: 'Year 8', accent: '#047857', light: '#ecfdf5', border: '#a7f3d0', label: 'The History of Australia (1770–1901)' },
  { id: 'great_war', year: 'Year 9', accent: '#475569', light: '#f8fafc', border: '#cbd5e1', label: 'Causes of the Great War (1871–1914)' },
  { id: 'great_war_part2', year: 'Year 9', accent: '#334155', light: '#f8fafc', border: '#cbd5e1', label: 'The Great War: Western Front & Aftermath' },
  { id: 'interwar_ww2', year: 'Year 9', accent: '#1e3a5f', light: '#f8fafc', border: '#cbd5e1', label: 'Interwar Dictatorships & The Second World War (1919–1945)' },
  { id: 'the_shoah', year: 'Year 9', accent: '#1e293b', light: '#f8fafc', border: '#cbd5e1', label: 'The Shoah (1933–1948)', solemn: true },
  { id: 'post_war_britain', year: 'Year 9', accent: '#1d4ed8', light: '#eff6ff', border: '#bfdbfe', label: 'Rights, Protest & Post-War Britain' },
  { id: 'us_civil_rights', year: 'Year 9', accent: '#1d4ed8', light: '#eff6ff', border: '#bfdbfe', label: 'US Civil Rights & Global Protest (1954–1968)' },
  { id: 'russia_china_revolutions', year: 'Year 9', accent: '#991b1b', light: '#fef2f2', border: '#fecaca', label: 'Revolutions of the East: Russia & China (1900–1976)' },
  { id: 'cold_war', year: 'Year 9', accent: '#0f766e', light: '#f0fdfa', border: '#99f6e4', label: 'The Cold War & Global Flashpoints' },
];

function esc(s) {
  return String(s ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function decodeHtmlEntities(s) {
  return String(s ?? '')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&bull;/gi, '•')
    .replace(/&amp;/gi, '&')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&quot;/gi, '"')
    .replace(/&apos;|&#39;/gi, "'")
    .replace(/&rsquo;/gi, '’')
    .replace(/&lsquo;/gi, '‘')
    .replace(/&rdquo;/gi, '”')
    .replace(/&ldquo;/gi, '“')
    .replace(/&ndash;/gi, '–')
    .replace(/&mdash;/gi, '—')
    .replace(/&larr;/gi, '←')
    .replace(/&rarr;/gi, '→');
}

function stripTags(s) {
  return decodeHtmlEntities(String(s ?? '').replace(/<[^>]+>/g, ' '))
    .replace(/\s+/g, ' ')
    .trim();
}

function stripTariffs(s) {
  return String(s ?? '')
    .replace(/\s*\[\s*\d+\s*(?:–|-)?\s*\d*\s*marks?[^\]]*\]/gi, '')
    .replace(/\s*\(\s*\d+\s*marks?\s*\)/gi, '')
    .replace(/\s*[•·]\s*\d+\s*marks?\b/gi, '')
    .replace(/\s{2,}/g, ' ')
    .trim();
}

function sanitizeInlineModelHtml(html) {
  let s = decodeHtmlEntities(String(html || '').trim());
  if (!s) return '';
  const tokens = [];
  const keepTag = (tag) => {
    const idx = tokens.length;
    tokens.push(tag);
    return `__SAFE_TAG_${idx}__`;
  };
  s = s.replace(/<\/?(strong|em|b|i)\s*>/gi, (m) => keepTag(m.toLowerCase()));
  s = s.replace(/<br\s*\/?>/gi, () => keepTag('<br>'));
  s = s.replace(/<[^>]+>/g, ' ');
  s = s.replace(/\s+/g, ' ').trim();
  s = s.replace(/\s+([.,;:!?])/g, '$1');
  s = esc(s);
  s = s.replace(/__SAFE_TAG_(\d+)__/g, (_, i) => tokens[Number(i)] || '');
  return s.replace(/(?:\s*<br>\s*){3,}/g, '<br><br>').trim();
}

function splitLongSingleParagraph(text) {
  const clean = stripTags(text);
  if (!clean) return [];
  const protectedTxt = clean
    .replace(/\b(c|St|Mr|Mrs|Ms|Dr|Prof|Rev|vs)\./gi, '$1__DOT__')
    .replace(/\b(e\.g|i\.e)\./gi, (m) => m.replace(/\./g, '__DOT__'));
  const sentences = protectedTxt
    .split(/(?<=[.!?])\s+(?=[A-Z“"‘'\d])/)
    .map((s) => s.replace(/__DOT__/g, '.').trim())
    .filter(Boolean);
  if (sentences.length >= 6) {
    const third = Math.ceil(sentences.length / 3);
    return [
      sentences.slice(0, third).join(' '),
      sentences.slice(third, third * 2).join(' '),
      sentences.slice(third * 2).join(' '),
    ].filter(Boolean);
  }
  if (sentences.length >= 3) {
    const mid = Math.ceil(sentences.length / 2);
    return [sentences.slice(0, mid).join(' '), sentences.slice(mid).join(' ')];
  }
  return [clean];
}

function formatModelParagraphCards(rawText, highlightTerms = []) {
  const raw = String(rawText || '').trim();
  if (!raw) return '';
  let paras = [];
  if (/<p\b/i.test(raw)) {
    const matches = [...raw.matchAll(/<p\b[^>]*>([\s\S]*?)<\/p>/gi)].map((m) => m[1]);
    paras = matches.length ? matches : raw.split(/(?:<br\s*\/?>\s*){2,}|\n\s*\n/i);
  } else {
    paras = raw.split(/(?:<br\s*\/?>\s*){2,}|\n\s*\n/i);
  }

  let cleanParas = paras.map(sanitizeInlineModelHtml).filter(Boolean);
  if (cleanParas.length === 1 && stripTags(cleanParas[0]).split(/\s+/).length >= 55) {
    cleanParas = splitLongSingleParagraph(cleanParas[0]).map((p) => esc(p));
  }
  if (!cleanParas.length) return '';

  // Highlight up to 3 key terms per model if no <strong> already exists
  const hasStrong = cleanParas.some((p) => /<strong>/i.test(p));
  if (!hasStrong && Array.isArray(highlightTerms) && highlightTerms.length) {
    const terms = [...new Set(highlightTerms.map((t) => stripTags(t).replace(/\s*\([^)]*\)\s*/g, '').trim()))]
      .filter((t) => t.length >= 4)
      .sort((a, b) => b.length - a.length)
      .slice(0, 6);
    cleanParas = cleanParas.map((p) => {
      let out = p;
      let count = 0;
      for (const term of terms) {
        if (count >= 2) break;
        const re = new RegExp(`(?![^<]*>)\\b(${esc(term).replace(/[.*+?^${}()|[\]\\]/g, '\\$&')})\\b`, 'i');
        if (re.test(out)) {
          out = out.replace(re, '<strong>$1</strong>');
          count++;
        }
      }
      return out;
    });
  }

  if (cleanParas.length === 1) {
    return `<p class="wagoll-single-p">${cleanParas[0]}</p>`;
  }

  const getLabel = (idx, total) => {
    if (total === 2) {
      return idx === 0 ? 'Paragraph 1 — Key Argument & Evidence' : 'Paragraph 2 — Deeper Explanation & Verdict';
    }
    if (total === 3) {
      return idx === 0
        ? 'Paragraph 1 — First Factor / Point'
        : idx === 1
          ? 'Paragraph 2 — Second Factor / Counter-Point'
          : 'Paragraph 3 — Substantiated Verdict';
    }
    if (idx === 0) return 'Introduction — Line of Argument';
    if (idx === total - 1) return 'Conclusion — Overall Judgement';
    return `Paragraph ${idx} — Analytical Point`;
  };

  return cleanParas
    .map(
      (p, idx) => `
      <div class="wagoll-para">
        <div class="wagoll-para-tag">${esc(getLabel(idx, cleanParas.length))}</div>
        <p>${p}</p>
      </div>`,
    )
    .join('\n');
}

function collectLessonTerms(lesson) {
  const raw = [
    ...((lesson.vocab || []).map((v) => (typeof v === 'string' ? v : v.term || v.word || ''))),
    ...((lesson.workbook_recto && lesson.workbook_recto.wordBank) || []),
    ...((lesson.tasks || []).flatMap((t) => t.key_terms || [])),
  ];
  return [...new Set(raw.map((t) => stripTags(t).replace(/\s*\([^)]*\)\s*/g, '').trim()))]
    .filter((t) => t.length >= 5)
    .sort((a, b) => b.length - a.length)
    .slice(0, 12);
}

function highlightScanAnchors(rawText, extraTerms = [], maxAnchors = 3) {
  const clean = stripTags(rawText).replace(/\s+([,.;:!?])/g, '$1');
  if (!clean) return '';

  const spans = [];
  const overlaps = (s, e) => spans.some((x) => s < x.e && e > x.s);
  const addMatches = (re) => {
    let m;
    while ((m = re.exec(clean)) !== null) {
      if (spans.length >= maxAnchors) break;
      const s = m.index;
      const e = s + m[0].length;
      if (!overlaps(s, e)) spans.push({ s, e });
    }
  };

  // Pass 1: Key dates/years and quantitative figures
  const dateRe = /\b(?:\d{1,2}\s+(?:January|February|March|April|May|June|July|August|September|October|November|December)\s+\d{4}|(?:January|February|March|April|May|June|July|August|September|October|November|December)\s+\d{4}|\d{4}\s*[–-]\s*\d{2,4}|1[5-9]\d{2}|20\d{2})\b/g;
  const qtyRe = /(?:£[\d,]+(?:\.\d+)?(?:\s*(?:million|billion|m|bn))?|\b\d{1,3}(?:,\d{3})+\b|\b\d+\s+of\s+(?:the\s+)?\d+\b|\b\d+\s+(?:warships|troops|soldiers|chests|petitions|signatures|settlers|houses|acres|miles|estates|bills|men)\b|\bhalf\s+a\s+million\b)/gi;
  addMatches(dateRe);
  if (spans.length < maxAnchors) addMatches(qtyRe);

  // Pass 2: Up to 1-2 lesson key terms
  if (spans.length < maxAnchors && Array.isArray(extraTerms)) {
    let termHits = 0;
    for (const term of extraTerms) {
      if (spans.length >= maxAnchors || termHits >= 2) break;
      const escapedTerm = term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const re = new RegExp(`\\b${escapedTerm}\\b`, 'i');
      const m = re.exec(clean);
      if (m) {
        const s = m.index;
        const e = s + m[0].length;
        if (!overlaps(s, e)) {
          spans.push({ s, e });
          termHits++;
        }
      }
    }
  }

  if (!spans.length) return esc(clean);
  spans.sort((a, b) => a.s - b.s);

  let out = '';
  let cursor = 0;
  for (const { s, e } of spans) {
    if (s > cursor) out += esc(clean.slice(cursor, s));
    out += `<strong>${esc(clean.slice(s, e))}</strong>`;
    cursor = e;
  }
  if (cursor < clean.length) out += esc(clean.slice(cursor));
  return out;
}

function renderStageCribTable(lesson, stageAnswers, pVerso) {
  const saArr = (stageAnswers.lessons && stageAnswers.lessons[lesson.id]) || [];
  const wbStages = lesson.workbook_stages || [];
  const isThematic = lesson.spine_mode === 'thematic';
  const extraTerms = collectLessonTerms(lesson);

  const rowsHtml = wbStages
    .map((st, idx) => {
      const cribObj = saArr[idx] || {};
      const bullets = (cribObj.passage || [])
        .map((p) => `<li>${highlightScanAnchors(p.bullet, extraTerms)}</li>`)
        .join('');
      const badge = isThematic
        ? st.theme || st.date || st.dates || ''
        : st.date || st.dates || st.theme || '';
      const qText = st.questionHeading || st.question || st.title || '';
      return `
        <tr>
          <td style="width: 90px; font-weight: 800;">Stage ${idx + 1}<div style="font-size: 0.72rem; color: #475569; font-weight: 600;">${esc(stripTags(badge))}</div></td>
          <td style="width: 33%; font-weight: 700;">${esc(stripTags(qText))}</td>
          <td><ul style="margin: 0; padding-left: 15px;">${bullets}</ul></td>
        </tr>`;
    })
    .join('\n');

  return `
    <div class="sub-q-block" style="margin-top: 0;">
      <div class="sub-q-head-wrap">
        <div class="sub-q-header">
          <span>${pVerso ? `Page ${pVerso} &bull; ` : ''}5-Stage Spine — Teacher Factual Crib</span>
          <span class="tariff-chip">1-to-1 Stage Notes Key</span>
        </div>
      </div>
      <table class="level-table">
        <thead>
          <tr>
            <th>Stage</th>
            <th>Printed Stage Question</th>
            <th>Expected Pupil Shorthand Facts &amp; Mechanisms</th>
          </tr>
        </thead>
        <tbody>${rowsHtml}</tbody>
      </table>
    </div>`;
}

function loadRectoTeacherKeys(unitId) {
  const keyPath = path.join(ROOT_DIR, 'data', 'workbook_markscheme_keys', `${unitId}.json`);
  if (!fs.existsSync(keyPath)) return {};
  try {
    const parsed = JSON.parse(fs.readFileSync(keyPath, 'utf8'));
    return parsed.lessons || {};
  } catch (err) {
    console.warn(`⚠️ Failed to parse ${keyPath}: ${err.message}`);
    return {};
  }
}

function renderRectoGuide(lesson, unitMeta, rectoPageLabel, rectoKey = null) {
  const r = lesson.workbook_recto;
  if (!r) return '';

  const isSolemn = Boolean(unitMeta.solemn || r.archetype === 'solemn_witness');
  const sectionHeader = isSolemn
    ? `Solemn Witness &amp; Primary Testimony Guide`
    : `Right-Page Enquiry Task Guide &bull; ${esc(stripTags(r.title || r.kicker || 'Enquiry Task'))}`;
  const chipLabel = isSolemn
    ? stripTags(r.phaseLabel || 'Primary Testimony')
    : stripTags(String(r.kicker || r.archetype || 'Enquiry Task').replace(/_/g, ' ').toUpperCase());

  if (rectoKey && (Array.isArray(rectoKey.tableRows) || Array.isArray(rectoKey.questions))) {
    const extraTerms = collectLessonTerms(lesson);
    const cols = Array.isArray(rectoKey.tableCols) ? rectoKey.tableCols : ['Task Part', 'Expected Teacher Answer Key'];
    const tableHtml =
      Array.isArray(rectoKey.tableRows) && rectoKey.tableRows.length
        ? `
      ${rectoKey.step1Heading ? `<div class="step1-caption">${esc(stripTags(rectoKey.step1Heading))}</div>` : ''}
      <table class="level-table" style="margin-top: 2px; margin-bottom: 7px;">
        <thead><tr>${cols.map((c, cIdx) => `<th${cIdx === 0 ? ' style="width: 23%;"' : ''}>${esc(stripTags(c))}</th>`).join('')}</tr></thead>
        <tbody>
          ${rectoKey.tableRows
            .map(
              (row) =>
                `<tr>${row
                  .map((cell, cIdx) =>
                    cIdx === 0
                      ? `<td style="font-weight: 700;">${esc(stripTags(cell))}</td>`
                      : `<td>${highlightScanAnchors(cell, extraTerms)}</td>`,
                  )
                  .join('')}</tr>`,
            )
            .join('\n')}
        </tbody>
      </table>`
        : '';

    const questionsHtml =
      Array.isArray(rectoKey.questions) && rectoKey.questions.length
        ? rectoKey.questions
            .map(
              (q) => `
      <div class="recto-q-answer">
        <div class="recto-q-head">
          ${q.code ? `<span class="recto-q-code">${esc(stripTags(q.code))}</span>` : ''}
          <strong>${esc(stripTags(q.label || ''))}</strong>
          ${q.prompt ? `<span class="recto-q-prompt">&mdash; ${esc(stripTags(q.prompt))}</span>` : ''}
        </div>
        <div class="recto-q-body"><span class="key-ans-tag">Key Answer</span>${highlightScanAnchors(q.answer || '', extraTerms)}</div>
      </div>`,
            )
            .join('\n')
        : '';

    return `
    <div class="sub-q-block">
      <div class="sub-q-head-wrap">
        <div class="sub-q-header">
          <span>${rectoPageLabel ? `${esc(rectoPageLabel)} &bull; ` : ''}Right-Page Answer Key</span>
          <span class="tariff-chip">${esc(chipLabel)}</span>
        </div>
        <div class="stem-line">${esc(stripTags(r.question || r.cornellBridge || r.title || ''))}</div>
      </div>
      ${tableHtml}
      ${questionsHtml}
    </div>`;
  }

  let detailHtml = '';
  const a = r.archetype;

  if (a === 'causal_pie' && Array.isArray(r.factors)) {
    const rows = r.factors
      .map(
        (f) => `<tr><td style="width: 48px; font-weight: 800; text-align: center;">${esc(stripTags(f.code || ''))}</td><td style="width: 38%; font-weight: 700;">${esc(stripTags(f.label || ''))}</td><td>${esc(stripTags(f.hint || ''))}</td></tr>`,
      )
      .join('\n');
    detailHtml = `
      <div class="stem-line">${esc(stripTags(r.question || r.verdictPrompt || ''))}</div>
      <table class="level-table"><thead><tr><th>Slice</th><th>Causal Factor</th><th>Expected Evidence Cues</th></tr></thead><tbody>${rows}</tbody></table>`;
  } else if (a === 'historiography_spectrum') {
    const i1 = r.interp1 || {};
    const i2 = r.interp2 || {};
    detailHtml = `
      <div class="stem-line">${esc(stripTags(r.spectrumPrompt || r.question || ''))}</div>
      <table class="level-table">
        <thead><tr><th>Pole</th><th>Historian / Interpretation</th><th>Core Claim</th></tr></thead>
        <tbody>
          <tr><td style="width: 22%; font-weight: 800;">${esc(stripTags(r.leftPole || 'View 1'))}</td><td style="width: 32%; font-weight: 700;">${esc(stripTags(i1.author || i1.label || ''))}</td><td>${esc(stripTags(i1.extract || ''))}</td></tr>
          <tr><td style="font-weight: 800;">${esc(stripTags(r.rightPole || 'View 2'))}</td><td style="font-weight: 700;">${esc(stripTags(i2.author || i2.label || ''))}</td><td>${esc(stripTags(i2.extract || ''))}</td></tr>
        </tbody>
      </table>`;
  } else if (a === 'map_and_source') {
    const boxes = (r.mapTask && r.mapTask.boxes) || [];
    const boxRows = boxes
      .map((b) => `<tr><td style="width: 38%; font-weight: 700;">${esc(stripTags(b.leg || b.label || ''))}</td><td>${esc(stripTags(b.placeholder || b.hint || ''))}</td></tr>`)
      .join('\n');
    const st = r.sourceTask || {};
    detailHtml = `
      ${r.mapTask ? `<div class="stem-line">${esc(stripTags(r.mapTask.prompt || ''))}</div>` : ''}
      ${boxRows ? `<table class="level-table" style="margin-bottom: 8px;"><thead><tr><th>Map Callout</th><th>Pupil Focus</th></tr></thead><tbody>${boxRows}</tbody></table>` : ''}
      ${st.question ? `<div class="clue-box" style="margin-bottom: 0;"><strong>${esc(stripTags(st.badge || 'Primary Record'))}:</strong> ${esc(stripTags(st.question))}</div>` : ''}
      ${!st.question && Array.isArray(st.lines) ? `<div class="clue-box" style="margin-bottom: 0;"><strong>${esc(stripTags(st.badge || 'Primary Record'))}:</strong> ${esc(stripTags(st.marginPrompt || 'Annotate dehumanising phrases across lines 1–4.'))}<div style="font-style: italic; margin-top: 3px;">${esc(stripTags(st.lines.map((ln) => `[${ln.num}] ${ln.text}`).join(' ')))}</div></div>` : ''}`;
  } else if (a === 'living_graph' && Array.isArray(r.events)) {
    const rows = r.events
      .map((ev) => `<tr><td style="width: 24%; font-weight: 800;">${esc(stripTags(ev.stage || ''))}</td><td>${esc(stripTags(ev.label || ''))}</td></tr>`)
      .join('\n');
    detailHtml = `
      <div class="stem-line">${esc(stripTags(r.verdictPrompt || r.question || ''))}</div>
      <table class="level-table"><thead><tr><th>Stage Anchor</th><th>Living Graph Turning Point (${esc(stripTags(r.yAxisTitle || 'Tension / Risk'))})</th></tr></thead><tbody>${rows}</tbody></table>`;
  } else if (a === 'weighing_pyramid' && Array.isArray(r.cards)) {
    const list = r.cards.map((c) => `<li>${esc(stripTags(typeof c === 'string' ? c : c.label || c.title || ''))}</li>`).join('');
    detailHtml = `
      <div class="stem-line">${esc(stripTags(r.question || ''))}</div>
      <div class="clue-box" style="margin-bottom: 0;"><strong>Printed Priority Cards:</strong><ul style="margin: 4px 0 0 0; padding-left: 18px;">${list}</ul></div>`;
  } else if (a === 'paradox_milestone_essay' && r.paradoxBox) {
    const pb = r.paradoxBox;
    detailHtml = `
      <div class="stem-line">${esc(stripTags(r.question || ''))}</div>
      <table class="level-table">
        <thead><tr><th>${esc(stripTags(pb.leftLabel || 'Contrast A'))}</th><th>${esc(stripTags(pb.rightLabel || 'Contrast B'))}</th></tr></thead>
        <tbody><tr><td>${esc(stripTags(pb.leftPrompt || ''))}</td><td>${esc(stripTags(pb.rightPrompt || ''))}</td></tr></tbody>
      </table>`;
  } else if (a === 'myth_reality_capstone' && Array.isArray(r.myths)) {
    const rows = r.myths
      .map((m) => `<tr><td style="width: 44%; font-weight: 700;">${esc(stripTags(m.myth || ''))}</td><td>${esc(stripTags(m.cue || ''))}</td></tr>`)
      .join('\n');
    detailHtml = `
      <div class="stem-line">${esc(stripTags(r.question || ''))}</div>
      <table class="level-table"><thead><tr><th>Common Myth</th><th>Archival Reality &amp; Proof Key</th></tr></thead><tbody>${rows}</tbody></table>`;
  } else if (a === 'summit_shift_matrix' && Array.isArray(r.items)) {
    const rows = r.items
      .map(
        (it) => `<tr><td style="width: 24%; font-weight: 700;">${esc(stripTags(it.label || ''))}</td><td style="width: 38%;">${esc(stripTags(it.yalta || ''))}</td><td>${esc(stripTags(it.potsdam || ''))}</td></tr>`,
      )
      .join('\n');
    detailHtml = `
      <div class="stem-line">${esc(stripTags(r.question || r.title || ''))}</div>
      <table class="level-table"><thead><tr><th>Dimension</th><th>Earlier Position (Yalta)</th><th>Later Shift (Potsdam)</th></tr></thead><tbody>${rows}</tbody></table>`;
  } else if (a === 'regime_comparison_matrix' && Array.isArray(r.rows)) {
    const cols = Array.isArray(r.columns) ? r.columns : ['Dimension', 'Regime 1', 'Regime 2', 'Regime 3'];
    const rows = r.rows
      .map(
        (row) => `<tr><td style="font-weight: 700;">${esc(stripTags(row.label || ''))}</td><td>${esc(stripTags(row.c1 || 'Pupil completes from notes'))}</td><td>${esc(stripTags(row.c2 || 'Pupil completes from notes'))}</td><td>${esc(stripTags(row.c3 || 'Pupil completes from notes'))}</td></tr>`,
      )
      .join('\n');
    detailHtml = `
      <div class="stem-line">${esc(stripTags(r.question || r.title || ''))}</div>
      <table class="level-table"><thead><tr>${cols.map((c) => `<th>${esc(stripTags(c))}</th>`).join('')}</tr></thead><tbody>${rows}</tbody></table>`;
  } else if (a === 'historian_extract_audit' && Array.isArray(r.extracts)) {
    const rows = r.extracts
      .map(
        (ex) => `<tr><td style="width: 30%; font-weight: 700;">${esc(stripTags(ex.label || ''))}<div style="font-weight: 600; color: #475569; margin-top: 2px;">${esc(stripTags(ex.author || ''))}</div></td><td>${esc(stripTags(ex.quote || ex.text || ''))}</td></tr>`,
      )
      .join('\n');
    detailHtml = `
      <div class="stem-line">${esc(stripTags(r.question || r.title || ''))}</div>
      <table class="level-table"><thead><tr><th>Historical Interpretation</th><th>Audit Passage (Claim, Tone &amp; Omissions)</th></tr></thead><tbody>${rows}</tbody></table>`;
  } else if (a === 'primary_extract_margin_audit' && Array.isArray(r.extracts)) {
    const rows = r.extracts
      .map(
        (ex) => `<tr><td style="width: 32%; font-weight: 700;">${esc(stripTags(ex.label || ''))}</td><td>${esc(stripTags(ex.marginPrompt || ''))}<div style="font-style: italic; color: #334155; margin-top: 3px;">${esc(stripTags((ex.lines || [ex.caption || '']).join(' ')))}</div></td></tr>`,
      )
      .join('\n');
    detailHtml = `
      <div class="stem-line">${esc(stripTags(r.question || r.title || ''))}</div>
      <table class="level-table"><thead><tr><th>Primary Source Extract</th><th>Wide-Margin Teacher Focus</th></tr></thead><tbody>${rows}</tbody></table>`;
  } else if (a === 'chronological_causal_web' && (Array.isArray(r.timeBands) || Array.isArray(r.bands) || Array.isArray(r.milestones))) {
    const rows = Array.isArray(r.timeBands)
      ? r.timeBands
          .map(
            (tb) => `<tr><td style="width: 28%; font-weight: 800;">${esc(stripTags(tb.period || ''))}</td><td>${(tb.boxes || []).map((b) => `<strong>${esc(stripTags(b))}</strong>`).join(' &bull; ')}</td></tr>`,
          )
          .join('\n')
      : Array.isArray(r.milestones)
        ? r.milestones
            .map(
              (ms, mIdx) => `<tr><td style="width: 34%; font-weight: 800;">Turning Point ${mIdx + 1}</td><td>${esc(stripTags(ms))}</td></tr>`,
            )
            .join('\n')
        : r.bands
            .map(
              (b) => `<tr><td style="width: 34%; font-weight: 800;">${esc(stripTags(b.band || ''))}</td><td>${esc(stripTags(b.prompt || ''))}</td></tr>`,
            )
            .join('\n');
    const cf = r.counterfactualPrompt || r.counterfactual || '';
    detailHtml = `
      <div class="stem-line">${esc(stripTags(r.question || r.title || ''))}</div>
      <table class="level-table" style="margin-bottom: 6px;"><thead><tr><th>Chronological Band</th><th>Key Turning-Point Focus</th></tr></thead><tbody>${rows}</tbody></table>
      ${cf ? `<div class="clue-box" style="margin-bottom: 0;">${esc(stripTags(cf))}</div>` : ''}`;
  } else if (a === 'centrepiece_source_halo') {
    const cues = (r.annotateCues || []).map((c) => `<li><strong>${esc(stripTags(c.label || ''))}:</strong> ${esc(stripTags(c.hint || c.detail || ''))}</li>`).join('');
    const paired = r.pairedExtract || {};
    detailHtml = `
      <div class="stem-line">${esc(stripTags(r.closingQuestion || r.question || r.title || ''))}</div>
      <div class="clue-box" style="margin-bottom: 6px;">
        <strong>Centrepiece Source:</strong> ${esc(stripTags(r.caption || r.imageAlt || ''))}
        ${cues ? `<ul style="margin: 4px 0 0 0; padding-left: 18px;">${cues}</ul>` : ''}
      </div>
      ${paired.text ? `<div class="clue-box" style="margin-bottom: 0;"><strong>${esc(stripTags(paired.heading || 'Paired Extract'))}:</strong> <em>${esc(stripTags(paired.text))}</em></div>` : ''}`;
  } else if (a === 'd3_geo_significance_matrix' && (Array.isArray(r.significanceRows) || Array.isArray(r.splitColumns))) {
    const rows = Array.isArray(r.significanceRows) && r.significanceRows.length
      ? r.significanceRows
          .map((sr) => `<tr><td style="width: 26%; font-weight: 800;">${esc(stripTags(sr.criterion || ''))}</td><td>${esc(stripTags(sr.prompt || ''))}</td></tr>`)
          .join('\n')
      : (r.splitColumns || [])
          .map((sc) => `<tr><td style="width: 34%; font-weight: 800;">${esc(stripTags(sc.heading || ''))}</td><td>${esc(stripTags(sc.prompt || ''))}</td></tr>`)
          .join('\n');
    detailHtml = `
      <div class="stem-line">${esc(stripTags(r.question || r.title || ''))}</div>
      <table class="level-table"><thead><tr><th>Analytical Focus</th><th>Regional &amp; Evidence Proof Focus</th></tr></thead><tbody>${rows}</tbody></table>`;
  } else if (a === 'consequence_shockwave_audit' && Array.isArray(r.rings)) {
    const rows = r.rings
      .map((rg) => `<tr><td style="width: 34%; font-weight: 800;">${esc(stripTags(rg.ring || ''))}</td><td>${esc(stripTags(rg.prompt || ''))}</td></tr>`)
      .join('\n');
    detailHtml = `
      <div class="stem-line">${esc(stripTags(r.question || r.title || ''))}</div>
      <table class="level-table"><thead><tr><th>Concentric Ring</th><th>Expected Historical Fallout</th></tr></thead><tbody>${rows}</tbody></table>`;
  } else if (a === 'dual_track_living_graph' && Array.isArray(r.events)) {
    const rows = r.events
      .map((ev) => `<tr><td style="width: 24%; font-weight: 800;">${esc(stripTags(ev.stage || ''))}</td><td>${esc(stripTags(String(ev.label || '').replace(/\n/g, ' ')))}</td></tr>`)
      .join('\n');
    const cp = (r.contrastPoints || []).map((c) => `<li><strong>${esc(stripTags(c.label || ''))}</strong> ${esc(stripTags(c.prompt || ''))}</li>`).join('');
    detailHtml = `
      <div class="stem-line">${esc(stripTags(r.question || r.title || ''))}</div>
      <table class="level-table" style="margin-bottom: 6px;"><thead><tr><th>Stage Anchor</th><th>Dual-Track Turning Point (Control vs Defiance)</th></tr></thead><tbody>${rows}</tbody></table>
      ${cp ? `<div class="clue-box" style="margin-bottom: 0;"><ul style="margin: 2px 0 0 0; padding-left: 18px;">${cp}</ul></div>` : ''}`;
  } else if (a === 'paradox_comparison_matrix' && Array.isArray(r.rows)) {
    const cols = Array.isArray(r.columns) ? r.columns : ['Group', 'Claimed Principle', 'Lived Reality'];
    const rows = r.rows
      .map((rw) => `<tr><td style="font-weight: 700;">${esc(stripTags(rw.label || ''))}</td><td>${esc(stripTags(rw.c1 || 'Pupil completes from notes'))}</td><td>${esc(stripTags(rw.c2 || 'Pupil completes from notes'))}</td></tr>`)
      .join('\n');
    detailHtml = `
      <div class="stem-line">${esc(stripTags(r.question || r.title || ''))}</div>
      <table class="level-table"><thead><tr>${cols.map((c) => `<th>${esc(stripTags(c))}</th>`).join('')}</tr></thead><tbody>${rows}</tbody></table>`;
  } else if (a === 'three_arena_interaction_map' && Array.isArray(r.arenaRows)) {
    const rows = r.arenaRows
      .map((rw) => `<tr><td style="width: 30%; font-weight: 800;">${esc(stripTags(rw.label || ''))}</td><td>${esc(stripTags(rw.prompt || ''))}</td></tr>`)
      .join('\n');
    detailHtml = `
      <div class="stem-line">${esc(stripTags(r.question || r.title || ''))}</div>
      <table class="level-table"><thead><tr><th>Arena</th><th>Causal Interaction With 1807 Act</th></tr></thead><tbody>${rows}</tbody></table>`;
  } else if (a === 'myth_reality_sort' && Array.isArray(r.myths)) {
    const rows = r.myths
      .map((m) => `<tr><td style="width: 52%; font-weight: 700;">${esc(stripTags(m.myth || ''))}</td><td>${esc(stripTags(m.cue || 'Pupil refutes from Lesson Notes [7.1–7.5]'))}</td></tr>`)
      .join('\n');
    detailHtml = `
      <div class="stem-line">${esc(stripTags(r.question || r.title || ''))}</div>
      <table class="level-table"><thead><tr><th>Public Myth</th><th>Open Evidence Refutation Focus</th></tr></thead><tbody>${rows}</tbody></table>`;
  } else if (isSolemn) {
    const exRows = (r.primaryExtracts || [])
      .map(
        (ex) => `<tr><td style="width: 28%; font-weight: 700;">${esc(stripTags(ex.badge || ex.label || 'Testimony'))}</td><td><strong>${esc(stripTags(ex.attribution || ''))}</strong><div style="font-style: italic; color: #334155; margin-top: 2px;">${esc(stripTags(ex.text || '').slice(0, 220))}${stripTags(ex.text || '').length > 220 ? '…' : ''}</div></td></tr>`,
      )
      .join('\n');
    const euphRows = (r.euphemismTable || [])
      .map((ep) => `<tr><td style="width: 38%; font-weight: 700;">${esc(stripTags(ep.term || ''))}</td><td>${esc(stripTags(ep.reality || ''))}</td></tr>`)
      .join('\n');
    const checks = (r.masteryChecks || []).map((c) => `<li>${esc(stripTags(c))}</li>`).join('');
    detailHtml = `
      ${r.cornellBridge ? `<div style="font-size: 0.80rem; color: #334155; margin-bottom: 7px;"><strong>Historical Bridge:</strong> ${esc(stripTags(r.cornellBridge))}</div>` : ''}
      ${exRows ? `<table class="level-table" style="margin-bottom: 8px;"><thead><tr><th>Primary Voice</th><th>Testimony Focus</th></tr></thead><tbody>${exRows}</tbody></table>` : ''}
      ${euphRows ? `<table class="level-table" style="margin-bottom: 8px;"><thead><tr><th>Perpetrator Euphemism</th><th>Historical Reality (Teacher Decoding Key)</th></tr></thead><tbody>${euphRows}</tbody></table>` : ''}
      ${checks ? `<div class="clue-box" style="margin-bottom: 0;"><strong>Key Understanding Checks:</strong><ul style="margin: 4px 0 0 0; padding-left: 18px;">${checks}</ul></div>` : ''}`;
  } else {
    detailHtml = `<div class="stem-line">${esc(stripTags(r.question || r.cornellBridge || r.title || ''))}</div>`;
  }

  const bottomSrcHtml = r.bottomSource
    ? typeof r.bottomSource === 'string'
      ? `<div class="clue-box" style="margin-top: 7px; margin-bottom: 0;"><strong>Step 2 Task Prompt:</strong> ${esc(stripTags(r.bottomSource))}</div>`
      : `<div class="clue-box" style="margin-top: 7px; margin-bottom: 0;"><strong>${esc(stripTags(r.bottomSource.heading || 'Primary Source Focus'))}:</strong> ${esc(stripTags(r.bottomSource.caption || r.bottomSource.extract || ''))}${r.bottomSource.prompt ? `<div style="margin-top: 3px; font-weight: 700;">Prompt: ${esc(stripTags(r.bottomSource.prompt))}</div>` : ''}</div>`
    : '';

  const bridgeHtml = (r.evidentialFilter || r.verdictPrompt)
    ? `<div style="margin-top: 7px; font-size: 0.78rem; color: #334155;">${r.evidentialFilter ? `<div><strong>${esc(stripTags(r.evidentialFilter))}</strong></div>` : ''}${r.verdictPrompt ? `<div style="margin-top: 3px;">${esc(stripTags(r.verdictPrompt))}</div>` : ''}</div>`
    : '';

  return `
    <div class="sub-q-block">
      <div class="sub-q-header">
        <span>${rectoPageLabel ? `${esc(rectoPageLabel)} &bull; ` : ''}${sectionHeader}</span>
        <span class="tariff-chip">${esc(chipLabel)}</span>
      </div>
      ${detailHtml}
      ${bottomSrcHtml}
      ${bridgeHtml}
    </div>`;
}

function renderTaskAndWazolls(lesson, unitMeta, taskPageLabel) {
  const tasks = lesson.tasks || [];
  if (!tasks.length) return '';
  const isSolemn = Boolean(unitMeta.solemn);

  return tasks
    .map((task, idx) => {
      const rawTitle = task.title || `Written Enquiry Task ${idx + 1}`;
      const cleanTitle = isSolemn ? stripTariffs(stripTags(rawTitle)) : stripTags(rawTitle);
      const cleanQuestion = isSolemn ? stripTariffs(stripTags(task.question || '')) : stripTags(task.question || '');
      const tiers = task.model_tiers || {};
      const topText = (tiers.tier_top && tiers.tier_top.text) || task.model_answer || task.model || '';
      const hlTerms = [
        ...(task.key_terms || []),
        ...((lesson.workbook_recto && lesson.workbook_recto.wordBank) || []),
      ];

      const tierGrid =
        tiers.tier_building || tiers.tier_developing || tiers.tier_top
          ? `
        <table class="level-table" style="margin-top: 8px;">
          <thead>
            <tr>
              <th style="width: 33%;">Building (${esc(stripTags(tiers.tier_building?.level || 'Partial'))})</th>
              <th style="width: 33%;">Developing (${esc(stripTags(tiers.tier_developing?.level || 'Clear'))})</th>
              <th style="width: 34%;">Mastery (${esc(stripTags(tiers.tier_top?.level || 'Exemplar'))})</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>${esc(stripTags(tiers.tier_building?.verdict || ''))}</td>
              <td>${esc(stripTags(tiers.tier_developing?.verdict || ''))}</td>
              <td><strong>${esc(stripTags(tiers.tier_top?.verdict || ''))}</strong></td>
            </tr>
          </tbody>
        </table>`
          : '';

      return `
      <div class="sub-q-block">
        <div class="sub-q-head-wrap">
          <div class="sub-q-header">
            <span>${taskPageLabel ? `${esc(taskPageLabel)} &bull; ` : ''}${esc(cleanTitle)}</span>
            <span class="tariff-chip">${isSolemn ? 'Non-Tariff Disciplinary Writing' : esc(stripTags(task.badge || 'Tiered KS3 Model'))}</span>
          </div>
          <div class="stem-line">${esc(cleanQuestion)}</div>
        </div>
        <div class="model-box">
          <div class="wagoll-label">${isSolemn ? 'Exemplar Disciplinary Response (Top Band):' : 'Top-Band / Mastery Model Answer (WAGOLL):'}</div>
          ${formatModelParagraphCards(topText, hlTerms)}
        </div>
        ${tierGrid}
      </div>`;
    })
    .join('\n');
}

function extractCentrefoldKeyRows(unitId, lessons) {
  const wbHtml = fs.readFileSync(path.join(ROOT_DIR, 'public', 'units', unitId, 'pupil_workbook.html'), 'utf8');
  const pages = wbHtml.split(/(?=<div[^>]*class="[^"]*\b(?:page-container|a4-page)\b[^"]*"[^>]*>)/i).slice(1);
  const cfItems = [];
  pages.forEach((p, idx) => {
    const pNum = idx + 1;
    if (pNum <= 1 || pNum >= pages.length) return;
    if (/Look\s*(?:&rarr;|→)\s*Listen|Six Lives|Dual-Pathway/i.test(p)) {
      const h = [...p.matchAll(/<h[12][^>]*>([\s\S]*?)<\/h[12]>/gi)]
        .map((m) => stripTags(m[1]))
        .filter(Boolean);
      if (h[0]) cfItems.push({ page: `p. ${pNum}`, heading: h[0] });
    }
  });
  return cfItems;
}

function buildUnitTeacherHtml(unitMeta, unitData, stageAnswers, rectoTeacherKeys = {}) {
  const unitTitle = unitData.title || unitMeta.label;
  const lessons = unitData.lessons || [];
  const pm = WORKBOOK_PAGE_MAP[unitMeta.id] || {};
  const cfItems = extractCentrefoldKeyRows(unitMeta.id, lessons);
  const isSolemn = Boolean(unitMeta.solemn);

  const timelineRows = lessons
    .map((l, idx) => {
      const pInfo = pm[l.id] || Object.values(pm).find((e) => e.lessonIndex === idx) || {};
      const saArr = (stageAnswers.lessons && stageAnswers.lessons[l.id]) || [];
      const anchor = stripTags(saArr[0]?.passage?.[0]?.bullet || '');
      const extraTerms = collectLessonTerms(l);
      return `
        <tr>
          <td style="width: 78px; font-weight: 800; white-space: nowrap;">${esc(pInfo.spread || `Enq ${idx + 1}`)}</td>
          <td style="width: 34%; font-weight: 700;">${esc(stripTags(l.title || ''))}</td>
          <td>${highlightScanAnchors(anchor, extraTerms)}</td>
        </tr>`;
    })
    .join('\n');

  const cfSummaryHtml = cfItems.length
    ? `<div class="clue-box cf-compact-box" style="margin-bottom: calc(8px * var(--p1-s, 1));"><strong>Printed Centrefold / Visual Spreads:</strong> ${cfItems
        .slice(0, 8)
        .map((c) => `<strong>${esc(c.page)}</strong> ${esc(c.heading)}`)
        .join(' &bull; ')}</div>`
    : '';

  let body = `
    <div class="p1-cover-wrap">
      <div class="banner">
        <div class="banner-eyebrow">
          HistoryStep &bull; Page-Matched ${esc(unitMeta.year)} Teacher Copy &amp; Tiered WAGOLLs
        </div>
        <h1>
          ${esc(stripTags(unitTitle))} — ${isSolemn ? 'Solemn Witness Teacher Copy' : 'Pupil Workbook Teacher Copy'}
        </h1>
        <div class="banner-sub">
          Matches Printed Key Stage 3 Pupil Workbook Page-for-Page &bull; 5-Stage Chronological Cribs, ${isSolemn ? 'Primary Testimony Keys' : 'Enquiry Task Guides'} &amp; Tiered Models
        </div>
      </div>

      <div class="q-card overview-map-card">
        <div class="page-pill-row">
          <span class="page-pill" style="background: #334155;">Teacher Overview &amp; Whole-Unit At-a-Glance Map</span>
          <span class="spec-pill">${esc(unitMeta.year)} &bull; ${lessons.length} Enquiries</span>
        </div>
        <div class="overview-intro">
          <strong>How to Use This Teacher Copy:</strong> Each enquiry starts on a clean page and matches the printed pupil workbook spread numbers, giving you <strong>bolded 2-second scan anchors</strong> across the 5-Stage Crib, Right-Page Answer Key, and multi-paragraph Top-Band WAGOLL.
        </div>
        <table class="level-table" style="margin-top: 0;">
          <thead><tr><th>Spread</th><th>Enquiry Title</th><th>Core Anchor Fact (Stage 1 Lead)</th></tr></thead>
          <tbody>${timelineRows}</tbody>
        </table>
      </div>

      <div class="q-card p1-progression-card" style="border-color: #0284c7;">
        <div class="page-pill-row">
          <span class="page-pill" style="background: #0284c7;">KS3 5-Band Progression &amp; Marking Key</span>
          <span class="spec-pill">Back Cover &amp; Live Marking Reference</span>
        </div>
        <div class="q-title" style="margin-bottom: calc(5px * var(--p1-s, 1));">5-Band Progression Descriptors &amp; Centrefold Map</div>
        ${cfSummaryHtml}
        <table class="level-table">
          <thead><tr><th style="width: 19%;">Band</th><th>What to Look For When Marking Enquiry Writing</th></tr></thead>
          <tbody>
            <tr><td><strong>Emerging</strong></td><td>Identifies basic historical facts and names using starter stems with simple descriptive sentences.</td></tr>
            <tr><td><strong>Developing</strong></td><td>Describes key events accurately using chronological dates and relevant factual details from the 5-Stage Spine.</td></tr>
            <tr><td><strong>Secure</strong></td><td>Explains causes, consequences, or change over time clearly in structured analytical paragraphs with accurate evidence.</td></tr>
            <tr><td><strong>Advancing</strong></td><td>Compares factors or differing historical viewpoints analytically, linking evidence smoothly across paragraphs.</td></tr>
            <tr><td><strong>Mastery</strong></td><td>Sustains a well-supported historical judgement weighing factor significance and primary source limitations.</td></tr>
          </tbody>
        </table>
      </div>

      <div class="p1-footer">
        HistoryStep &bull; ${esc(unitMeta.label)} Teacher Copy &bull; Independent Key Stage 3 Curriculum Resource
      </div>
    </div>`;

  for (let idx = 0; idx < lessons.length; idx++) {
    const lesson = lessons[idx];
    const pInfo = pm[lesson.id] || Object.values(pm).find((e) => e.lessonIndex === idx) || {};
    const spreadText = pInfo.spread || `Enquiry ${idx + 1}`;
    const pStart = pInfo.page || null;
    const pEnd = pInfo.endPage || null;
    const isFourPageSpread = pStart && pEnd && pEnd - pStart >= 3;
    const rectoPageLabel = pEnd ? (isFourPageSpread ? `Pages ${pStart + 2}–${pEnd}` : `Page ${pEnd}`) : '';
    const taskPageLabel = pInfo.writingPage
      ? (pInfo.lessonPageCount === 2 && (!pInfo.unitPageCount || pInfo.writingPage + 1 < pInfo.unitPageCount) ? `Pages ${pInfo.writingPage}–${pInfo.writingPage + 1}` : `Page ${pInfo.writingPage}`)
      : (pEnd ? `Page ${pEnd}` : '');

    const subTitle = stripTags(lesson.title || '').replace(/^Enquiry\s+\d+\s*[:–-]\s*/i, '');
    const eq = stripTags(lesson.enquiry_question || lesson.enquiryQuestion || '');
    const rawClassDisc =
      (lesson.teacher_notes && lesson.teacher_notes.objectives && lesson.teacher_notes.objectives[0]?.question) ||
      `What evidence from ${subTitle} best supports your conclusion?`;
    const classDisc = stripTags(rawClassDisc).replace(/^(?:Hinge\s+Question|Class\s+Discussion)\s*:\s*/i, '');

    body += `
    <div class="q-card enquiry-card">
      <div class="page-pill-row">
        <span class="page-pill">Printed Workbook ${esc(spreadText)}</span>
        <span class="spec-pill">Enquiry ${idx + 1} of ${lessons.length} &bull; ${esc(unitMeta.year)}</span>
      </div>
      <div class="q-title">Enquiry ${idx + 1}: ${esc(subTitle)}</div>
      <div style="font-size: 0.88rem; color: #334155; margin-bottom: 8px;">
        <strong>Big Enquiry Question:</strong> ${esc(eq)}
      </div>

      ${renderStageCribTable(lesson, stageAnswers, pStart)}
      ${renderRectoGuide(lesson, unitMeta, rectoPageLabel, rectoTeacherKeys[lesson.id] || null)}
      ${renderTaskAndWazolls(lesson, unitMeta, taskPageLabel)}

      <div class="disc-box"><strong>Class Discussion:</strong> ${esc(stripTags(classDisc))}</div>
    </div>`;
  }

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${esc(`Teacher Copy — ${stripTags(unitTitle)}`)}</title>
  <style>
    @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;600;700;800&display=swap');
    * { box-sizing: border-box; font-family: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif; }
    body { margin: 0 auto; padding: 22px; background: #f8fafc; color: #0f172a; max-width: 940px; }
    .p1-cover-wrap { --p1-s: 1; display: flex; flex-direction: column; }
    .p1-cover-wrap .banner { background: linear-gradient(135deg, ${unitMeta.accent} 0%, #0f172a 100%); color: #ffffff; padding: calc(14px * var(--p1-s)) calc(18px * var(--p1-s)); border-radius: 9px; margin-bottom: calc(10px * var(--p1-s)); }
    .p1-cover-wrap .banner-eyebrow { font-size: calc(8.0pt * var(--p1-s)); text-transform: uppercase; letter-spacing: 0.08em; color: #e2e8f0; font-weight: 800; }
    .p1-cover-wrap .banner h1 { margin: calc(4px * var(--p1-s)) 0 calc(3px * var(--p1-s)) 0; font-size: calc(15.2pt * var(--p1-s)); line-height: 1.22; }
    .p1-cover-wrap .banner-sub { font-size: calc(9.2pt * var(--p1-s)); color: #f8fafc; line-height: 1.34; }
    .overview-map-card { padding: calc(10px * var(--p1-s)) calc(14px * var(--p1-s)); margin-bottom: calc(10px * var(--p1-s)); }
    .overview-intro { font-size: calc(9.1pt * var(--p1-s)); line-height: 1.38; color: #334155; margin-bottom: calc(7px * var(--p1-s)); }
    .p1-progression-card { padding: calc(10px * var(--p1-s)) calc(14px * var(--p1-s)); margin-bottom: calc(6px * var(--p1-s)); }
    .p1-cover-wrap .page-pill-row { margin-bottom: calc(4px * var(--p1-s)); }
    .p1-cover-wrap .page-pill { font-size: calc(7.6pt * var(--p1-s)); padding: calc(2px * var(--p1-s)) calc(8px * var(--p1-s)); }
    .p1-cover-wrap .spec-pill { font-size: calc(7.6pt * var(--p1-s)); padding: calc(2px * var(--p1-s)) calc(8px * var(--p1-s)); }
    .p1-cover-wrap .q-title { font-size: calc(11.0pt * var(--p1-s)); }
    .p1-cover-wrap .cf-compact-box { font-size: calc(8.4pt * var(--p1-s)); line-height: 1.32; padding: calc(5px * var(--p1-s)) calc(8px * var(--p1-s)); }
    .p1-cover-wrap .level-table { font-size: calc(8.8pt * var(--p1-s)); line-height: 1.32; }
    .p1-cover-wrap .level-table th, .p1-cover-wrap .level-table td { padding: calc(3.6px * var(--p1-s)) calc(6px * var(--p1-s)); }
    .p1-footer { margin-top: calc(4px * var(--p1-s)); padding-top: calc(5px * var(--p1-s)); border-top: 1px solid #cbd5e1; font-size: calc(7.8pt * var(--p1-s)); color: #64748b; text-align: center; line-height: 1.3; }
    .q-card { background: #ffffff; border: 1.5px solid #cbd5e1; border-radius: 8px; padding: 14px 16px; margin-bottom: 16px; }
    .page-pill-row { display: flex; justify-content: space-between; align-items: center; gap: 8px; flex-wrap: wrap; margin-bottom: 4px; }
    .page-pill { background: #0f172a; color: #ffffff; font-size: 0.72rem; font-weight: 800; text-transform: uppercase; letter-spacing: 0.04em; padding: 2px 8px; border-radius: 4px; }
    .spec-pill { background: #f1f5f9; color: #334155; border: 1px solid #cbd5e1; font-size: 0.72rem; font-weight: 700; padding: 2px 8px; border-radius: 4px; }
    .q-title { font-weight: 800; font-size: 1.08rem; color: #0f172a; margin-bottom: 3px; }
    .sub-q-block { border-top: 1px solid #e2e8f0; padding-top: 6px; margin-top: 6px; }
    .sub-q-head-wrap { break-inside: avoid; page-break-inside: avoid; break-after: avoid; page-break-after: avoid; }
    .sub-q-header { display: flex; justify-content: space-between; align-items: center; font-size: 0.79rem; font-weight: 800; color: ${unitMeta.accent}; text-transform: uppercase; margin-bottom: 2px; gap: 8px; flex-wrap: wrap; }
    .tariff-chip { background: ${unitMeta.light}; color: ${unitMeta.accent}; border: 1px solid ${unitMeta.border}; padding: 1px 6px; border-radius: 4px; font-size: 0.70rem; font-weight: 700; text-transform: none; }
    .stem-line { font-weight: 700; font-size: 9.4pt; color: #0f172a; margin-bottom: 4px; line-height: 1.32; }
    .step1-caption { font-size: 0.75rem; font-weight: 800; color: #334155; text-transform: uppercase; letter-spacing: 0.03em; margin: 2px 0 2px 0; break-after: avoid; page-break-after: avoid; }
    .clue-box { background: #fffbeb; border-left: 4px solid #b45309; padding: 6px 9px; border-radius: 4px; font-size: 9.0pt; line-height: 1.36; margin-bottom: 5px; color: #1e293b; }
    .recto-q-answer { background: #f8fafc; border: 1px solid #cbd5e1; border-left: 4px solid ${unitMeta.accent}; border-radius: 5px; padding: 5px 8px; margin-bottom: 4px; font-size: 9.0pt; line-height: 1.34; break-inside: avoid; page-break-inside: avoid; }
    .recto-q-answer:last-child { margin-bottom: 0; }
    .recto-q-head { margin-bottom: 2px; color: #0f172a; }
    .recto-q-code { display: inline-block; background: #0f172a; color: #ffffff; font-size: 0.68rem; font-weight: 800; padding: 1px 5px; border-radius: 3px; margin-right: 5px; vertical-align: 1px; }
    .recto-q-prompt { color: #475569; font-weight: 600; }
    .recto-q-body { color: #1e293b; }
    .key-ans-tag { display: inline-block; background: ${unitMeta.light}; color: ${unitMeta.accent}; border: 1px solid ${unitMeta.border}; font-size: 0.68rem; font-weight: 800; padding: 0 5px; border-radius: 3px; margin-right: 5px; text-transform: uppercase; letter-spacing: 0.02em; }
    .disc-box { background: #f0fdf4; border-left: 4px solid #047857; padding: 5px 9px; border-radius: 4px; font-size: 9.0pt; line-height: 1.34; margin-top: 6px; color: #064e3b; }
    .model-box { background: #f8fafc; border: 1px solid #cbd5e1; padding: 7px 10px; border-radius: 7px; font-size: 9.05pt; line-height: 1.38; color: #0f172a; break-inside: avoid; page-break-inside: avoid; }
    .wagoll-label { font-size: 0.72rem; font-weight: 800; text-transform: uppercase; color: ${unitMeta.accent}; margin-bottom: 5px; padding-bottom: 3px; border-bottom: 1px solid #e2e8f0; letter-spacing: 0.03em; break-after: avoid; page-break-after: avoid; }
    .wagoll-para { background: #ffffff; border: 1px solid #e2e8f0; border-left: 3.5px solid ${unitMeta.accent}; border-radius: 5px; padding: 5px 8px; margin: 0 0 5px 0; break-inside: avoid; page-break-inside: avoid; }
    .wagoll-para:last-child { margin-bottom: 0; }
    .wagoll-para-tag { font-size: 0.66rem; font-weight: 800; text-transform: uppercase; letter-spacing: 0.04em; color: ${unitMeta.accent}; margin-bottom: 2px; }
    .wagoll-para p, .wagoll-single-p { margin: 0; line-height: 1.38; }
    .level-table { width: 100%; border-collapse: collapse; margin-top: 3px; font-size: 9.0pt; line-height: 1.32; }
    .level-table th, .level-table td { border: 1px solid #cbd5e1; padding: 3.5px 6px; text-align: left; vertical-align: top; }
    .level-table th { background: #f1f5f9; color: #0f172a; font-weight: 800; }
    .print-btn { background: ${unitMeta.accent}; color: #ffffff; border: none; padding: 8px 16px; border-radius: 6px; cursor: pointer; font-weight: 700; font-size: 0.85rem; }
    @page { size: A4 portrait; margin: 9mm 10mm; }
    @media print {
      .no-print { display: none !important; }
      body { padding: 0; background: #ffffff; max-width: none; }
      .p1-cover-wrap { page-break-after: avoid; break-after: avoid; }
      .enquiry-card { break-before: page; page-break-before: always; border: none; padding: 0; margin: 0; border-radius: 0; }
      .overview-map-card, .p1-progression-card { break-inside: avoid; page-break-inside: avoid; }
      .banner, .clue-box, .disc-box, .wagoll-para, .recto-q-answer, tr, .level-table thead { break-inside: avoid; page-break-inside: avoid; }
      .sub-q-header, .stem-line, .sub-q-head-wrap, .step1-caption { break-after: avoid; page-break-after: avoid; }
    }
  </style>
</head>
<body>
  <div class="no-print" style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 14px;">
    <a href="/?unit=${esc(unitMeta.id)}&view=lessons" style="color: ${unitMeta.accent}; text-decoration: none; font-weight: 700; font-size: 0.9rem;">&larr; Back to ${esc(unitMeta.label)} Hub</a>
    <button class="print-btn" onclick="window.print()">Print Teacher Copy &amp; Tiered Models</button>
  </div>
  ${body}
  <script>
    window.__autoFitPage1 = function () {
      var wrap = document.querySelector('.p1-cover-wrap');
      if (!wrap) return { p1Scale: 1, p1Height: 0 };
      var chosen = 0.74;
      for (var s = 1.18; s >= 0.74; s -= 0.015) {
        wrap.style.setProperty('--p1-s', s.toFixed(3));
        var h = wrap.getBoundingClientRect().height;
        if (h <= 1010) {
          chosen = s;
          break;
        }
      }
      wrap.style.setProperty('--p1-s', chosen.toFixed(3));
      var finalH = Math.round(wrap.getBoundingClientRect().height);
      wrap.dataset.p1Scale = chosen.toFixed(3);
      wrap.dataset.p1Height = String(finalH);
      return { p1Scale: Number(chosen.toFixed(3)), p1Height: finalH };
    };
    window.addEventListener('beforeprint', window.__autoFitPage1);
  </script>
</body>
</html>`;
}

async function compilePdf(browser, htmlPath, pdfPath, label) {
  const page = await browser.newPage();
  await page.goto('file:///' + htmlPath.replace(/\\/g, '/'), { waitUntil: 'networkidle0', timeout: 60000 });
  await page.evaluateHandle('document.fonts.ready');
  await page.setViewport({ width: 718, height: 1055, deviceScaleFactor: 1 });
  await page.emulateMediaType('print');
  const fitStats = await page.evaluate(() => {
    return typeof window.__autoFitPage1 === 'function' ? window.__autoFitPage1() : null;
  });
  const pdfBuf = await page.pdf({
    format: 'A4',
    printBackground: true,
    preferCSSPageSize: true,
    timeout: 120000,
  });
  await page.close();

  const tmpPdf = `${pdfPath}.tmp.${process.pid}`;
  fs.writeFileSync(tmpPdf, pdfBuf);
  try { fs.unlinkSync(pdfPath); } catch (_) {}
  fs.renameSync(tmpPdf, pdfPath);

  const szMiB = fs.statSync(pdfPath).size / (1024 * 1024);
  if (szMiB >= 18) {
    throw new Error(`❌ ${label} PDF exceeded 18 MiB (${szMiB.toFixed(2)} MiB)!`);
  }
  const fitTag = fitStats ? ` | P1 scale=${fitStats.p1Scale}, h=${fitStats.p1Height}px` : '';
  console.log(`✅ Compiled ${label} (${szMiB.toFixed(2)} MiB${fitTag}) -> ${pdfPath}`);
}

async function run() {
  const argFilters = process.argv.slice(2).filter(Boolean);
  const targetUnits = argFilters.length
    ? ALL_KS3_UNITS.filter((u) => argFilters.includes(u.id))
    : ALL_KS3_UNITS;

  if (!targetUnits.length) {
    throw new Error(`No matching KS3 units for args: ${argFilters.join(', ')}`);
  }

  fs.mkdirSync(PDFS_DIR, { recursive: true });

  const chromePath =
    process.env.PUPPETEER_EXECUTABLE_PATH ||
    (fs.existsSync('C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe')
      ? 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe'
      : undefined);

  const browser = await puppeteer.launch({
    headless: 'new',
    executablePath: chromePath,
    args: ['--no-sandbox', '--disable-setuid-sandbox'],
  });

  try {
    for (const unitMeta of targetUnits) {
      const unitData = JSON.parse(fs.readFileSync(path.join(ROOT_DIR, 'data', `${unitMeta.id}.json`), 'utf8'));
      const stageAnswers = JSON.parse(
        fs.readFileSync(path.join(ROOT_DIR, 'public', 'data', 'stage_answers', `${unitMeta.id}.json`), 'utf8'),
      );

      const pubDir = path.join(ROOT_DIR, 'public', 'units', unitMeta.id);
      const unitDir = path.join(ROOT_DIR, 'units', unitMeta.id);
      fs.mkdirSync(pubDir, { recursive: true });
      fs.mkdirSync(unitDir, { recursive: true });

      const rectoTeacherKeys = loadRectoTeacherKeys(unitMeta.id);
      const html = buildUnitTeacherHtml(unitMeta, unitData, stageAnswers, rectoTeacherKeys);
      const pubHtml = path.join(pubDir, 'workbook_markscheme.html');
      const unitHtml = path.join(unitDir, 'workbook_markscheme.html');
      const pdfPath = path.join(PDFS_DIR, `${unitMeta.id}_pupil_workbook_markscheme.pdf`);

      fs.writeFileSync(pubHtml, html, 'utf8');
      fs.writeFileSync(unitHtml, html, 'utf8');

      await compilePdf(browser, pubHtml, pdfPath, `${unitMeta.id} KS3 Teacher Copy`);
    }
  } finally {
    await browser.close();
  }
}

if (require.main === module) {
  run().catch((err) => {
    console.error('❌ Fatal error in render_all_ks3_workbook_markschemes:', err);
    process.exit(1);
  });
}

module.exports = { run };
