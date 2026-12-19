/**
 * src/engine/stage5_stimulus_resolver.js
 *
 * Unified stimulus resolver for Stage-5 Written & Exam Practice across all 28 GCSE units:
 *  - Edexcel Paper 3 Q3(b) 1×2 Interpretations Pair & Q3(c)/Q3(d) 2×2 Quad Matrix
 *  - Edexcel Paper 1 & AQA Single / Dual Primary Sources & Interpretations (`source_stimuli`)
 *  - OCR J198 Passage A / Classical Set-Source Extract & Archaeological Image Plates
 *    with Green Direct-Quote Highlighting (`highlightGreenQuotesHtml`)
 *  - Unseen Mock Question HTML `sourceExtract` parsing
 *  - Parallel Projector Mode HTML generation for Front-of-Class display
 */

import { getAssetUrl } from './assets.js';
import { getLessonMockQuestions } from './mock_exam_bank_data.js';
import { highlightGreenQuotesHtml } from '../ocr_prescribed_sources_vault.js';
import {
  WEIMAR_WORKBOOK_INTERPRETATIONS,
  escStimAttr,
  parseMockSourceExtractToStimuli,
  renderProjectorPane,
  renderSingleStimulus,
} from './lesson_renderer_helpers.js';

const PAPER_3_UNITS = new Set([
  'weimar_nazi_germany',
  'russia_soviet_union',
  'maos_china',
  'usa',
]);

function escHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function ensureInterpItem(item, idx) {
  if (!item) return null;
  if (typeof item === 'string') {
    return /Interpretation\s+[0-9A-D]+/i.test(item)
      ? item
      : `**Interpretation ${idx + 1}**: ${item}`;
  }
  const m = String(item.title || item.label || item.id || '').match(
    /(?:Interpretation|interp[_-\s]*)\s*([0-9A-D]+)/i,
  );
  return {
    ...item,
    isInterp: true,
    interpNum: String(item.interpNum || (m ? m[1].toUpperCase() : `${idx + 1}`)),
    content: item.content || item.text || item.extract || item.quote || '',
  };
}

function ensureSupportSourceItem(item, idx) {
  if (!item) return null;
  const defaultLtr = idx === 0 ? 'B' : idx === 1 ? 'C' : String.fromCharCode(66 + idx);
  if (typeof item === 'string') {
    return /^Source\s+[A-Z]/i.test(item.replace(/^\*\*/, '').trim())
      ? item
      : `**Source ${defaultLtr}**: ${item}`;
  }
  const m = String(item.title || item.label || item.id || '').match(
    /(?:^Source\s+|^source[_-\s]*)([A-E])\b/i,
  );
  const ltr =
    (item.letter ? String(item.letter).trim().toUpperCase() : '') ||
    (m ? m[1].toUpperCase() : defaultLtr);
  return {
    ...item,
    isInterp: false,
    letter: ltr,
    content: item.content || item.text || item.extract || item.quote || '',
  };
}

function formatStimulusForProjector(stimList, opts = {}) {
  if (opts && Array.isArray(opts.quadSources) && opts.quadSources.length > 0) {
    const topInterps = (stimList || []).slice(0, 2).map(ensureInterpItem).filter(Boolean);
    const botSources = opts.quadSources
      .slice(0, 2)
      .map(ensureSupportSourceItem)
      .filter(Boolean);
    const seamLabel =
      opts.seamMode === 'q3c'
        ? '🔗 Evidence Pairing: Left = Interp 1 ↔ Source B  •  Right = Interp 2 ↔ Source C'
        : '📎 Supporting Enquiry Booklet: Left = Interp 1 ↔ Source B  •  Right = Interp 2 ↔ Source C';
    return `
      <div class="proj-quad-matrix">
        <div class="proj-quad-top">
          ${topInterps.map((st, idx) => renderProjectorPane(st, idx)).join('')}
        </div>
        <div class="proj-quad-seam">
          <span>${seamLabel}</span>
          <button type="button" onclick="window.toggleProjectorQuadSources && window.toggleProjectorQuadSources(this)" style="background: #ffffff; color: #1e3a8a; border: 1px solid #93c5fd; border-radius: 5px; padding: 2px 9px; font-size: 0.76rem; font-weight: 700; cursor: pointer;">Hide Sources B &amp; C ▴</button>
        </div>
        <div class="proj-quad-bottom">
          ${botSources.map((st, idx) => renderProjectorPane(st, idx)).join('')}
        </div>
      </div>
    `;
  }
  if (!Array.isArray(stimList) || stimList.length === 0) return '';
  if (stimList.length >= 2) {
    return `<div class="proj-pair-grid">${stimList
      .map((st, idx) => renderProjectorPane(st, idx))
      .join('')}</div>`;
  }
  return `<div class="proj-single-card">${renderProjectorPane(stimList[0], 0)}</div>`;
}

function renderStimulusCollection(items, uid) {
  if (!Array.isArray(items) || items.length === 0) return '';
  const gridClass = items.length >= 2 ? 'p3-adjoined-pair' : 'exam-stimulus-single';
  return `<div class="${gridClass}">${items
    .map((st, sIdx) => renderSingleStimulus(st, sIdx, uid))
    .join('')}</div>`;
}

function renderQuadMatrix(interps, supportSources, seamMode, uid) {
  const normInterps = (interps || []).slice(0, 2).map(ensureInterpItem).filter(Boolean);
  const normSources = (supportSources || [])
    .slice(0, 2)
    .map(ensureSupportSourceItem)
    .filter(Boolean);
  if (normInterps.length === 0 && normSources.length === 0) return '';
  if (normSources.length === 0) {
    return renderStimulusCollection(normInterps, `${uid}_interp`);
  }
  const seamText =
    seamMode === 'q3c'
      ? '🔗 Evidence Pairing: Left = Interp 1 ↔ Source B  •  Right = Interp 2 ↔ Source C'
      : '📎 Supporting Enquiry Booklet: Left = Interp 1 ↔ Source B  •  Right = Interp 2 ↔ Source C (Contextual support — evaluate Interps 1 &amp; 2 + Own Knowledge)';
  return `
    <div class="p3-quad-matrix" data-seam-mode="${seamMode}">
      <div class="p3-quad-top-row">
        ${normInterps.map((st, sIdx) => renderSingleStimulus(st, sIdx, `${uid}_i${sIdx + 1}`)).join('')}
      </div>
      <div class="p3-quad-seam no-print">
        <span class="p3-quad-seam-text">${seamText}</span>
        <div class="p3-quad-seam-actions">
          <button type="button" class="p3-seam-btn" aria-expanded="true" onclick="window.toggleP3QuadSources && window.toggleP3QuadSources(this)">Hide Sources B &amp; C ▴</button>
        </div>
      </div>
      <div class="p3-quad-bottom-row">
        ${normSources.map((st, sIdx) => renderSingleStimulus(st, sIdx, `${uid}_s${sIdx + 1}`)).join('')}
      </div>
    </div>
  `;
}

function extractRequestedSourceLetters(rawStr) {
  const letters = [];
  const add = (ch) => {
    const up = String(ch || '').trim().toUpperCase();
    if (up && !letters.includes(up)) letters.push(up);
  };
  const text = String(rawStr || '');
  for (const m of text.matchAll(/\b(?:Sources|Passages)\s+([A-E])\s+(?:and|&)\s+([A-E])\b/gi)) {
    add(m[1]);
    add(m[2]);
  }
  for (const m of text.matchAll(/\b(?:Source|Passage)\s+([A-E])\b/gi)) {
    add(m[1]);
  }
  return letters;
}

/**
 * Renders an OCR Passage / Classical Artefact stimulus block with Green Direct-Quote highlighting,
 * plus a clean Projector Mode card so OCR questions support full-screen Projector display.
 */
function renderOcrStimulusPair(q, unitId) {
  const firstSrc = Array.isArray(q.sources) && q.sources[0] ? q.sources[0] : null;
  const passageText =
    q.passage_extract ||
    firstSrc?.content ||
    firstSrc?.extract ||
    firstSrc?.text ||
    firstSrc?.quote ||
    (!q._isExtraMock ? q.sourceExtract : '') ||
    '';
  const rawImg = firstSrc?.image || firstSrc?.src || '';
  const passageImg = rawImg ? getAssetUrl(rawImg, unitId) : '';
  const passageLabel =
    q.passage_label ||
    firstSrc?.title ||
    firstSrc?.label ||
    (/Passage\s+A/i.test(q.question || '') ? 'Passage A' : 'Prescribed Ancient Source');
  const provenance = firstSrc?.provenance || firstSrc?.attribution || firstSrc?.caption || '';

  if (!passageText && !passageImg) {
    if (q._isExtraMock && q.sourceExtract) {
      const parsed = parseMockSourceExtractToStimuli(q.sourceExtract);
      if (parsed.length > 0) {
        const p0 = parsed[0];
        const pImg = p0.image ? getAssetUrl(p0.image, unitId) : '';
        const html = `
          <div class="hh-s5-ocr-passage">
            <div class="hh-s5-ocr-passage-kicker">${escHtml(p0.title || 'Unseen Ancient Passage')}</div>
            ${p0.provenance ? `<div class="hh-s5-ocr-passage-prov">${escHtml(p0.provenance)}</div>` : ''}
            ${pImg ? `<img src="${escStimAttr(pImg)}" alt="${escStimAttr(p0.image_alt || p0.title || 'Ancient Source')}" class="archival-image hh-s5-ocr-passage-img" data-action="open-modal" data-src="${escStimAttr(pImg)}" data-caption="${escStimAttr(p0.provenance || p0.title || '')}" />` : ''}
            ${p0.content ? `<div class="hh-s5-ocr-passage-prose">${highlightGreenQuotesHtml(escHtml(p0.content), q.golden_quotes)}</div>` : ''}
          </div>
        `;
        return {
          html,
          projectorHtml: formatStimulusForProjector(parsed),
        };
      }
    }
    return null;
  }

  const html = `
    <div class="hh-s5-ocr-passage">
      <div class="hh-s5-ocr-passage-kicker">${escHtml(passageLabel)}</div>
      ${provenance ? `<div class="hh-s5-ocr-passage-prov">${escHtml(provenance)}</div>` : ''}
      ${passageImg ? `<img src="${escStimAttr(passageImg)}" alt="${escStimAttr(passageLabel)}" class="archival-image hh-s5-ocr-passage-img" data-action="open-modal" data-src="${escStimAttr(passageImg)}" data-caption="${escStimAttr(provenance || passageLabel)}" />` : ''}
      ${passageText ? `<div class="hh-s5-ocr-passage-prose">${highlightGreenQuotesHtml(escHtml(passageText), q.golden_quotes)}</div>` : ''}
    </div>
  `;

  const projStimObj = {
    isInterp: false,
    letter: 'A',
    title: provenance ? `${passageLabel}: ${provenance}` : passageLabel,
    provenance,
    content: passageText,
    image: rawImg,
    image_alt: passageLabel,
  };

  return {
    html,
    projectorHtml: formatStimulusForProjector([projStimObj]),
  };
}

export function resolveStage5QuestionStimulus({
  q,
  qIdx = 0,
  qUid = '',
  unitId = '',
  lesson = null,
  normalizedEp = null,
  boardConfig = null,
}) {
  const validEpStimulus = normalizedEp?.stimulus || [];
  const epQuestions = normalizedEp?.questions || [];

  // OCR J198 Passage A / Prescribed Source Stimulus with Green Quote Highlighting
  if (boardConfig?.isOcr) {
    const ocrBuilt = renderOcrStimulusPair(q, unitId);
    if (ocrBuilt) return ocrBuilt;
  }

  // Pearson Edexcel 4HI1 Extract A (Paper 1 Q1) & Extract C + Sources A/B (Paper 2A Q3)
  if (
    q?.source_extract &&
    typeof q.source_extract === 'object' &&
    String(q.source_extract.text || q.source_extract.content || '').trim()
  ) {
    const extLabel = String(q.source_extract.label || 'Extract A').trim();
    const extText = String(q.source_extract.text || q.source_extract.content || '').trim();
    const isExtractC = /\bExtract\s+C\b/i.test(extLabel) || String(q?.type || '').toLowerCase().includes('interp');
    const extLetterMatch = extLabel.match(/\bExtract\s+([A-Z])\b/i);
    const extItem = {
      isInterp: isExtractC,
      interpNum: extLetterMatch ? extLetterMatch[1].toUpperCase() : 'C',
      letter: extLetterMatch ? extLetterMatch[1].toUpperCase() : 'A',
      badgeLabel: extLabel.toUpperCase(),
      title: isExtractC ? 'Historical Interpretation' : 'Historical Extract',
      provenance: isExtractC ? 'Historical Interpretation' : 'Historical Extract',
      content: extText,
    };

    const reqSrcLetters = extractRequestedSourceLetters(q?.question || '');
    const resolvedSupporting = reqSrcLetters
      .map((ltr) => {
        const lSrcs = Array.isArray(lesson?.sources) ? lesson.sources : [];
        const idx = ltr.charCodeAt(0) - 65;
        const cand =
          lSrcs.find((s) =>
            new RegExp(`^(?:\\*\\*)?Source\\s+${ltr}\\b`, 'i').test(
              String(s?.title || s?.label || s?.id || '').trim(),
            ),
          ) || (idx >= 0 && idx < lSrcs.length ? lSrcs[idx] : null);
        if (!cand) return null;
        const rawT = String(cand.title || cand.label || '').trim();
        return {
          ...cand,
          isInterp: false,
          letter: ltr,
          title: /^Source\s+/i.test(rawT) ? rawT : `Source ${ltr}: ${rawT}`,
          content: cand.content || cand.text || cand.extract || cand.quote || '',
          provenance: cand.provenance || cand.attribution || cand.citation || '',
        };
      })
      .filter(Boolean);

    if (resolvedSupporting.length > 0) {
      const topHtml = renderStimulusCollection([extItem], `${qUid}_ext`);
      const botHtml = renderStimulusCollection(resolvedSupporting, `${qUid}_srcs`);
      return {
        html: `${topHtml}${botHtml}`,
        projectorHtml: formatStimulusForProjector([extItem, ...resolvedSupporting]),
      };
    }

    return {
      html: renderStimulusCollection([extItem], `${qUid}_ext`),
      projectorHtml: formatStimulusForProjector([extItem]),
    };
  }

  const findSourceItemByLetter = (letter, { preferLessonSources = false, qObj = null } = {}) => {
    const L = String(letter || '').trim().toUpperCase();
    if (!L) return null;

    const matchesLetter = (s) => {
      if (!s) return false;
      if (typeof s === 'object') {
        if (s.isInterp) return false;
        if (s.letter && String(s.letter).trim().toUpperCase() === L) return true;
        const rawId = String(s.id || '').trim();
        if (rawId.toUpperCase() === L || new RegExp(`^(?:source|passage)[_\\-\\s]*${L}$`, 'i').test(rawId)) {
          return true;
        }
      }
      const t = typeof s === 'string' ? s : s.title || s.label || s.id || '';
      return new RegExp(`^(?:\\*\\*)?(?:Source|Passage)\\s+${L}\\b`, 'i').test(String(t).trim());
    };

    const normalizeSource = (s) => {
      if (!s) return null;
      if (typeof s === 'string') return s;
      const rawTitle = String(s.title || s.label || s.id || '').trim();
      const normalizedTitle = rawTitle
        ? /^(?:Source|Passage)\s+/i.test(rawTitle)
          ? rawTitle
          : `Source ${L}: ${rawTitle}`
        : `Source ${L}`;
      return {
        ...s,
        isInterp: false,
        letter: L,
        title: normalizedTitle,
        content: s.content || s.text || s.extract || s.quote || '',
        provenance: s.provenance || s.attribution || s.citation || '',
      };
    };

    if (qObj && typeof qObj === 'object') {
      if (Array.isArray(qObj.sources)) {
        const hit = qObj.sources.find(matchesLetter);
        if (hit) return normalizeSource(hit);
      }
      if (Array.isArray(qObj.supporting_sources)) {
        const hit = qObj.supporting_sources.find(matchesLetter);
        if (hit) return normalizeSource(hit);
      }
      if (Array.isArray(qObj.stimulus)) {
        const hit = qObj.stimulus.find(matchesLetter);
        if (hit) return normalizeSource(hit);
      }
    }

    const epSrcList = normalizedEp?.sources || [];
    const fromEpSrcs = epSrcList.find(matchesLetter);
    if (fromEpSrcs) return normalizeSource(fromEpSrcs);

    const epSupList = normalizedEp?.supportingSources || [];
    const fromEpSup = epSupList.find(matchesLetter);
    if (fromEpSup) return normalizeSource(fromEpSup);

    const lookupInLessonSources = () => {
      const lSrcs = Array.isArray(lesson?.sources) ? lesson.sources : [];
      const byMatch = lSrcs.find(matchesLetter);
      if (byMatch) return normalizeSource(byMatch);

      const posIdx = L.charCodeAt(0) - 65;
      if (posIdx >= 0 && posIdx < lSrcs.length) {
        const candidate = lSrcs[posIdx];
        const candLetter = String(candidate?.letter || '').trim().toUpperCase();
        const candTitle = String(candidate?.title || candidate?.label || '').trim();
        const hasConflictingLetter =
          (candLetter && candLetter !== L) ||
          (/^Source\s+[A-Z]\b/i.test(candTitle) &&
            !new RegExp(`^Source\\s+${L}\\b`, 'i').test(candTitle));
        if (!hasConflictingLetter) {
          return normalizeSource(candidate);
        }
      }
      return null;
    };

    const lookupInEpStimulus = () => {
      const fromEp = validEpStimulus.find(matchesLetter);
      return fromEp ? normalizeSource(fromEp) : null;
    };

    if (preferLessonSources) {
      return lookupInLessonSources() || lookupInEpStimulus();
    }
    return lookupInEpStimulus() || lookupInLessonSources();
  };

  const resolveLessonInterpretations = (qObj) => {
    const epCanonicalInterps = normalizedEp?.interpretations || [];
    const enrichWithCanonicalAudio = (list) =>
      list.map((it, idx) => {
        if (!it || typeof it !== 'object' || it.studio_audio) return it;
        const num = String(it.interpNum || idx + 1);
        const match = epCanonicalInterps.find(
          (c, cIdx) => String(c?.interpNum || cIdx + 1) === num && c?.studio_audio,
        );
        return match
          ? {
              ...it,
              studio_audio: match.studio_audio,
              studio_voice_label: match.studio_voice_label || 'Studio Historian',
            }
          : it;
      });

    if (Array.isArray(qObj?.interpretations) && qObj.interpretations.length > 0) {
      return enrichWithCanonicalAudio(qObj.interpretations.map(ensureInterpItem).filter(Boolean));
    }
    if (
      Array.isArray(qObj?.stimulus) &&
      qObj.stimulus.some((s) =>
        /interpretation/i.test(typeof s === 'string' ? s : s.title || s.label || s.id || ''),
      )
    ) {
      return qObj.stimulus
        .filter((s) =>
          /interpretation/i.test(typeof s === 'string' ? s : s.title || s.label || s.id || ''),
        )
        .map(ensureInterpItem)
        .filter(Boolean);
    }
    if (epCanonicalInterps.length > 0) {
      return epCanonicalInterps.map(ensureInterpItem).filter(Boolean);
    }
    const epInterps = validEpStimulus.filter((s) =>
      /interpretation/i.test(typeof s === 'string' ? s : s.title || s.label || s.id || ''),
    );
    if (epInterps.length > 0) return epInterps.map(ensureInterpItem).filter(Boolean);
    if (Array.isArray(lesson?.interpretations) && lesson.interpretations.length > 0) {
      return lesson.interpretations.map(ensureInterpItem).filter(Boolean);
    }
    if (
      unitId === 'weimar_nazi_germany' &&
      lesson?.id &&
      WEIMAR_WORKBOOK_INTERPRETATIONS[lesson.id]
    ) {
      return WEIMAR_WORKBOOK_INTERPRETATIONS[lesson.id].map(ensureInterpItem).filter(Boolean);
    }
    return [];
  };

  const resolvePaper3Q3dSupportingSources = (qObj, inlineParsedSources = []) => {
    if (inlineParsedSources.length >= 2) {
      return inlineParsedSources.slice(0, 2).map(ensureSupportSourceItem).filter(Boolean);
    }
    if (Array.isArray(qObj?.supporting_sources) && qObj.supporting_sources.length > 0) {
      return qObj.supporting_sources.slice(0, 2).map(ensureSupportSourceItem).filter(Boolean);
    }
    if (Array.isArray(qObj?.sources) && qObj.sources.length > 0) {
      return qObj.sources.slice(0, 2).map(ensureSupportSourceItem).filter(Boolean);
    }
    if (qObj?._isExtraMock) {
      const allLessonMocks = getLessonMockQuestions(unitId, lesson?.id) || [];
      const idPrefix = String(qObj.id || '').replace(/_q3[a-d]$/i, '');
      const isQ3aSibling = (m) =>
        m &&
        m.id !== qObj.id &&
        m.sourceExtract &&
        (/q3a$/i.test(String(m.id || '')) ||
          /3\s*\(\s*a\s*\)/i.test(String(m.qCode || '')) ||
          /how useful are sources/i.test(String(m.questionText || '')) ||
          /utility/i.test(String(m.type || '')));
      const samePaperSibling = qObj.mockId
        ? allLessonMocks.find((m) => m.mockId === qObj.mockId && isQ3aSibling(m))
        : idPrefix
          ? allLessonMocks.find((m) => String(m.id || '').startsWith(idPrefix) && isQ3aSibling(m))
          : allLessonMocks.find(isQ3aSibling);
      if (samePaperSibling) {
        const sibParsed = parseMockSourceExtractToStimuli(samePaperSibling.sourceExtract).filter(
          (it) => !it.isInterp,
        );
        if (sibParsed.length > 0) {
          return sibParsed.slice(0, 2).map(ensureSupportSourceItem).filter(Boolean);
        }
      }
    }
    if (!qObj?._isExtraMock) {
      const siblingQ3a = epQuestions.find((cand) => {
        if (!cand || cand === qObj) return false;
        const cStr = `${cand.qCode || ''} ${cand.type || ''} ${cand.question || ''}`;
        return /\b3\s*\(\s*a\s*\)/i.test(cStr) || /how\s+useful\s+are\s+sources/i.test(cStr);
      });
      if (siblingQ3a) {
        const sibArr =
          (Array.isArray(siblingQ3a.supporting_sources) &&
            siblingQ3a.supporting_sources.length > 0 &&
            siblingQ3a.supporting_sources) ||
          (Array.isArray(siblingQ3a.sources) &&
            siblingQ3a.sources.length > 0 &&
            siblingQ3a.sources) ||
          null;
        if (sibArr) {
          return sibArr.slice(0, 2).map(ensureSupportSourceItem).filter(Boolean);
        }
      }
      if ((normalizedEp?.supportingSources || []).length > 0) {
        return normalizedEp.supportingSources
          .slice(0, 2)
          .map(ensureSupportSourceItem)
          .filter(Boolean);
      }
      if ((normalizedEp?.sources || []).length >= 2) {
        const bcFromEp = ['B', 'C']
          .map((ltr) => findSourceItemByLetter(ltr, { preferLessonSources: false, qObj }))
          .filter(Boolean);
        if (bcFromEp.length >= 2) return bcFromEp;
      }
    }
    if (inlineParsedSources.length === 1) {
      const singleSrc = ensureSupportSourceItem(inlineParsedSources[0], 0);
      const missingLtr = singleSrc?.letter === 'B' ? 'C' : 'B';
      const fallbackOther = findSourceItemByLetter(missingLtr, {
        preferLessonSources: true,
        qObj,
      });
      return fallbackOther
        ? singleSrc?.letter === 'B'
          ? [singleSrc, fallbackOther]
          : [fallbackOther, singleSrc]
        : [singleSrc];
    }
    return ['B', 'C']
      .map((ltr) => findSourceItemByLetter(ltr, { preferLessonSources: true, qObj }))
      .filter(Boolean);
  };

  const qRaw = String(q?.question || '');
  const qLower = qRaw.toLowerCase();
  const qTypeLower = String(q?.type || '').toLowerCase();
  const codeAndText = `${q?.qCode || ''} ${qRaw}`;
  const isPaper3Unit = PAPER_3_UNITS.has(unitId);

  const isPaper3Q3b =
    isPaper3Unit &&
    (/main\s+difference\s+between\s+(?:these\s+|the\s+)?views/i.test(qRaw) ||
      /\b3\s*\(\s*b\s*\)/i.test(codeAndText) ||
      qTypeLower.includes('3b') ||
      qTypeLower.includes('diff_views') ||
      qTypeLower.includes('interp_diff'));

  const isPaper3Q3c =
    isPaper3Unit &&
    (/suggest\s+one\s+reason\s+why\s+interpretations/i.test(qRaw) ||
      /why\s+interpretations\s+1\s+and\s+2\s+give\s+different/i.test(qRaw) ||
      /\b3\s*\(\s*c\s*\)/i.test(codeAndText) ||
      qTypeLower.includes('3c') ||
      qTypeLower.includes('why_differ') ||
      qTypeLower.includes('interp_why'));

  const isPaper3Q3d =
    isPaper3Unit &&
    (/how\s+far\s+do\s+you\s+agree\s+with\s+interpretation/i.test(qRaw) ||
      /\b3\s*\(\s*d\s*\)/i.test(codeAndText) ||
      qTypeLower.includes('3d') ||
      qTypeLower.includes('verdict') ||
      ((parseInt(q?.marks, 10) || 0) >= 16 &&
        (qTypeLower.includes('interp') || qLower.includes('interpretation'))));

  // 1. Edexcel Paper 3 Q3(c) & Q3(d): 2 × 2 Quad-Pane Matrix
  if (isPaper3Q3c || isPaper3Q3d) {
    let interps = [];
    let inlineSources = [];

    const applyMockInterpAudio = (list) => {
      if (!q?.interpretations_audio || !Array.isArray(list)) return list;
      return list.map((it, idx) => {
        const numKey = String(it?.interpNum || idx + 1);
        const meta = q.interpretations_audio[numKey];
        if (!meta || !meta.studio_audio) return it;
        return {
          ...it,
          studio_audio: meta.studio_audio,
          studio_voice_label: meta.studio_voice_label || 'Studio Historian',
        };
      });
    };

    if (q._isExtraMock && q.sourceExtract && String(q.sourceExtract).trim()) {
      const parsed = parseMockSourceExtractToStimuli(q.sourceExtract);
      interps = parsed.filter((it) => it.isInterp);
      inlineSources = parsed.filter((it) => !it.isInterp);
      if (interps.length === 0 && parsed.length >= 2) {
        interps = parsed.slice(0, 2).map((it, idx) => ({
          ...it,
          isInterp: true,
          interpNum: `${idx + 1}`,
        }));
        inlineSources = parsed.slice(2);
      }
      interps = applyMockInterpAudio(interps);
    }
    if (interps.length === 0) {
      interps = resolveLessonInterpretations(q);
    }

    const supportSources = resolvePaper3Q3dSupportingSources(q, inlineSources);
    const seamMode = isPaper3Q3c ? 'q3c' : 'q3d';

    return {
      html: renderQuadMatrix(interps, supportSources, seamMode, qUid),
      projectorHtml: formatStimulusForProjector(interps, {
        quadSources: supportSources,
        seamMode,
      }),
    };
  }

  // 2. Edexcel Paper 3 Q3(b): 1 × 2 Pair of Interpretations 1 & 2
  if (isPaper3Q3b) {
    let interps = [];
    if (q._isExtraMock && q.sourceExtract && String(q.sourceExtract).trim()) {
      const parsed = parseMockSourceExtractToStimuli(q.sourceExtract);
      interps = parsed.filter((it) => it.isInterp);
      if (interps.length === 0 && parsed.length >= 2) {
        interps = parsed.slice(0, 2).map((it, idx) => ({
          ...it,
          isInterp: true,
          interpNum: `${idx + 1}`,
        }));
      }
      if (q.interpretations_audio) {
        interps = interps.map((it, idx) => {
          const numKey = String(it?.interpNum || idx + 1);
          const meta = q.interpretations_audio[numKey];
          if (!meta || !meta.studio_audio) return it;
          return {
            ...it,
            studio_audio: meta.studio_audio,
            studio_voice_label: meta.studio_voice_label || 'Studio Historian',
          };
        });
      }
    }
    if (interps.length === 0) {
      interps = resolveLessonInterpretations(q);
    }
    if (interps.length > 0) {
      return {
        html: renderStimulusCollection(interps.slice(0, 2), qUid),
        projectorHtml: formatStimulusForProjector(interps.slice(0, 2)),
      };
    }
  }

  // 3. Extra Mock Question with HTML sourceExtract
  const isMockStimulusQuestion =
    /\b(?:Sources?|Passages?)\s+[A-E]\b/i.test(qRaw) ||
    /\bInterpretations?\b/i.test(qRaw) ||
    /\binfer\b|how\s+useful|follow\s+up|how\s+do\s+you\s+know|how\s+convincing/i.test(qRaw) ||
    /inference|utility|follow[-_\s]?up|interp|source/i.test(qTypeLower);
  if (q._isExtraMock && isMockStimulusQuestion && q.sourceExtract && String(q.sourceExtract).trim()) {
    let parsedItems = parseMockSourceExtractToStimuli(q.sourceExtract);
    const reqLetters = extractRequestedSourceLetters(qRaw);
    if (
      reqLetters.length === 1 &&
      parsedItems.length === 1 &&
      !parsedItems[0].isInterp &&
      parsedItems[0].letter !== reqLetters[0]
    ) {
      parsedItems[0] = {
        ...parsedItems[0],
        letter: reqLetters[0],
        title: String(parsedItems[0].title || '').replace(
          /^Source\s+[A-Z0-9]+/i,
          `Source ${reqLetters[0]}`,
        ),
      };
    } else if (
      reqLetters.length >= 2 &&
      parsedItems.filter((it) => !it.isInterp).length < reqLetters.length
    ) {
      const existingLetters = new Set(
        parsedItems
          .filter((it) => !it.isInterp)
          .map((it) => String(it.letter || '').toUpperCase()),
      );
      reqLetters.forEach((ltr) => {
        if (!existingLetters.has(ltr)) {
          const fallbackSrc = findSourceItemByLetter(ltr, {
            preferLessonSources: true,
            qObj: q,
          });
          if (fallbackSrc) parsedItems.push(fallbackSrc);
        }
      });
    }
    if (parsedItems.length > 0) {
      return {
        html: renderStimulusCollection(parsedItems, qUid),
        projectorHtml: formatStimulusForProjector(parsedItems),
      };
    }
  }

  // 4. AQA & Other Interpretation Questions (Interpretation A / B / 1 / 2)
  const needsInterps =
    /\binterpretation[s]?\s*(?:[12]|[ab])\b/i.test(qRaw) || qTypeLower.includes('interp');
  if (needsInterps) {
    const interps = resolveLessonInterpretations(q);
    if (interps.length > 0) {
      return {
        html: renderStimulusCollection(interps, qUid),
        projectorHtml: formatStimulusForProjector(interps),
      };
    }
  }

  // 5. Primary Source Questions (Source A–E)
  const requestedLetters = extractRequestedSourceLetters(qRaw);
  if (requestedLetters.length > 0) {
    const preferLesson =
      requestedLetters.length >= 2 ||
      qTypeLower.includes('utility') ||
      qLower.includes('how useful');
    const resolvedSrcs = requestedLetters
      .map((ltr) => findSourceItemByLetter(ltr, { preferLessonSources: preferLesson, qObj: q }))
      .filter(Boolean);
    if (resolvedSrcs.length > 0) {
      return {
        html: renderStimulusCollection(resolvedSrcs, qUid),
        projectorHtml: formatStimulusForProjector(resolvedSrcs),
      };
    }
    if (Array.isArray(q.sources) && q.sources.length > 0) {
      return {
        html: renderStimulusCollection(q.sources, qUid),
        projectorHtml: formatStimulusForProjector(q.sources),
      };
    }
    if (Array.isArray(q.supporting_sources) && q.supporting_sources.length > 0) {
      return {
        html: renderStimulusCollection(q.supporting_sources, qUid),
        projectorHtml: formatStimulusForProjector(q.supporting_sources),
      };
    }
  }

  // 6. Fallback when explicit q.sources or source stimulus is present
  const isUnnamedSourceQuestion =
    qTypeLower.includes('inference') ||
    qTypeLower.includes('utility') ||
    qTypeLower.includes('follow_up') ||
    qTypeLower.includes('source') ||
    qLower.includes('how useful') ||
    qLower.includes('follow up') ||
    qLower.includes('how do you know');
  if (isUnnamedSourceQuestion) {
    if (Array.isArray(q.sources) && q.sources.length > 0) {
      return {
        html: renderStimulusCollection(q.sources, qUid),
        projectorHtml: formatStimulusForProjector(q.sources),
      };
    }
    if (
      Array.isArray(q.stimulus) &&
      q.stimulus.length > 0 &&
      q.stimulus.some(
        (s) => typeof s === 'object' || /^(?:\*\*)?Source\b/i.test(String(s).trim()),
      )
    ) {
      return {
        html: renderStimulusCollection(q.stimulus, qUid),
        projectorHtml: formatStimulusForProjector(q.stimulus),
      };
    }
    if (validEpStimulus.length > 0) {
      return {
        html: renderStimulusCollection(validEpStimulus, qUid),
        projectorHtml: formatStimulusForProjector(validEpStimulus),
      };
    }
  }

  return { html: '', projectorHtml: '' };
}
