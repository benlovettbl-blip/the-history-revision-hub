import { cleanQuestionText } from '../../data_parser.js';
import { CATCH_THE_AI_LESSON_MAP } from '../../data/catch_the_ai_lesson_map.js';
import { findMasterpieceByImagePath } from '../../data/lesson_masterpiece_map.js';
import { getAssetUrl } from '../assets.js';
import { renderAudioPlaybackBar } from '../speech.js';
import { getSourceTourForAsset } from '../source_tour_engine.js';
import { highlightGlossaryInProse } from '../disciplinary_glossary.js';
import { translateKs2SourceBadge } from '../../utils/ks2_mode.js';
import { translateKs1SourceBadge } from '../../utils/ks1_mode.js';
import {
  LAZY_IMG_PLACEHOLDER,
  escHtmlSafe,
  escAttrSafe,
  isGCSEInteractiveUnit,
  formatBold,
} from './lesson_taxonomy.js';

export function formatKs2SourceProvenanceHtml(formattedHtml, isKs2Mode) {
  const str = String(formattedHtml || '').trim();
  if (!isKs2Mode || !str) return str;
  const creditMatch = str.match(
    /^(.*?)\s*\(([^()]{30,}(?:Museum|Wikimedia|Commons|CC\s*BY|Public Domain|Archive|Collection|Library|Photograph|Trust|Courtesy| accession)[^()]*)\)\.?$/i,
  );
  if (!creditMatch) return str;
  const mainClue = creditMatch[1].trim();
  const creditDetail = creditMatch[2].trim();
  if (!mainClue) return str;
  return `${mainClue} <details class="ks2-museum-credit-toggle"><summary>🏛️ Museum credit</summary><span>${creditDetail}</span></details>`;
}

/**
 * Detects if a source text and metadata represent poetry, verse, or lyrics.
 */
export function isPoetryOrVerse(text, source = {}) {
  if (!text) return false;
  const title = (source.title || '').toLowerCase();
  const format = (source.format || '').toLowerCase();
  const type = (source.type || '').toLowerCase();
  const caption = (source.caption || '').toLowerCase();
  const citation = (source.citation || '').toLowerCase();

  // Explicit type or format tags
  if (['verse', 'poem', 'poetry', 'rhyme', 'sonnet', 'ballad', 'hymn'].includes(format)) return true;
  if (['verse', 'poem', 'poetry'].includes(type)) return true;
  if (/(?:verse|poem|poetry|rhyme|ballad|sonnet|hymn)/i.test(title)) return true;
  if (/(?:recruitment poem|war poem|propaganda poem|propaganda verse|poetry extract)/i.test(caption)) return true;
  if (/(?:war poems|ballads|songbook|poems)/i.test(citation)) return true;

  // Content heuristic: multiple line-break slashes (e.g. 'line 1 / line 2 / line 3')
  const slashMatches = text.match(/\s\/\s/g);
  if (slashMatches && slashMatches.length >= 2) return true;

  return false;
}

/**
 * Parses poem text (whether separated by slashes or newlines) into structured stanzas and lines.
 */
export function parsePoetryStanzas(text) {
  if (!text) return { stanzas: [], openQuote: '', closeQuote: '' };
  let cleanText = text.trim();

  let openQuote = '';
  let closeQuote = '';
  if (
    (cleanText.startsWith('“') && cleanText.endsWith('”')) ||
    (cleanText.startsWith('"') && cleanText.endsWith('"'))
  ) {
    openQuote = '“';
    closeQuote = '”';
    cleanText = cleanText.slice(1, -1).trim();
  }

  let stanzas = [];

  if (/\n\s*\n/.test(cleanText)) {
    // Explicit blank lines separating stanzas
    const rawStanzas = cleanText.split(/\n\s*\n/);
    stanzas = rawStanzas
      .map((st) => {
        return st
          .split(/\n|\s*\/\s*/)
          .map((l) => l.trim().replace(/^“|”$/g, ''))
          .filter(Boolean);
      })
      .filter((st) => st.length > 0);
  } else if (cleanText.includes(' // ')) {
    // Double slash separating stanzas
    const rawStanzas = cleanText.split(/\s*\/\/\s*/);
    stanzas = rawStanzas
      .map((st) => {
        return st
          .split(/\s*\/\s*|\n/)
          .map((l) => l.trim().replace(/^“|”$/g, ''))
          .filter(Boolean);
      })
      .filter((st) => st.length > 0);
  } else if (cleanText.includes(' / ')) {
    // Single slash separating lines
    const lines = cleanText
      .split(/\s*\/\s*/)
      .map((l) => l.trim().replace(/^“|”$/g, ''))
      .filter(Boolean);
    if (lines.length >= 8 && lines.length % 4 === 0) {
      for (let i = 0; i < lines.length; i += 4) {
        stanzas.push(lines.slice(i, i + 4));
      }
    } else if (lines.length > 4) {
      const mid = Math.ceil(lines.length / 2);
      stanzas.push(lines.slice(0, mid));
      stanzas.push(lines.slice(mid));
    } else {
      stanzas.push(lines);
    }
  } else if (cleanText.includes('\n')) {
    const lines = cleanText
      .split('\n')
      .map((l) => l.trim().replace(/^“|”$/g, ''))
      .filter(Boolean);
    if (lines.length >= 8 && lines.length % 4 === 0) {
      for (let i = 0; i < lines.length; i += 4) {
        stanzas.push(lines.slice(i, i + 4));
      }
    } else {
      stanzas.push(lines);
    }
  } else {
    stanzas.push([cleanText.replace(/^“|”$/g, '')]);
  }

  return { stanzas, openQuote, closeQuote };
}

/**
 * Renders poetry extract in an authentic, high-impact literary verse container.
 */
export function renderArchivalVerseHtml(text, source = {}, options = {}) {
  const { stanzas, openQuote, closeQuote } = parsePoetryStanzas(text);
  const maxHeightStyle =
    options.maxHeight && options.maxHeight !== 'none'
      ? `max-height: ${options.maxHeight}; overflow-y: auto;`
      : '';

  let pillLabel = 'Primary Archival Verse';
  const title = (source.title || '').toLowerCase();
  const caption = (source.caption || '').toLowerCase();
  if (title.includes('propaganda verse') || title.includes('propaganda poem')) {
    pillLabel = 'Propaganda Verse';
  } else if (title.includes('recruitment poem') || caption.includes('recruitment poem')) {
    pillLabel = 'Recruitment Verse';
  } else if (title.includes('war poem') || title.includes('wartime')) {
    pillLabel = 'Wartime Verse';
  } else if (title.includes('imperial poetry') || title.includes('imperial')) {
    pillLabel = 'Imperial Verse';
  }

  const stanzasHtml = stanzas
    .map((stanza, sIdx) => {
      const isFirstStanza = sIdx === 0;
      const isLastStanza = sIdx === stanzas.length - 1;
      const linesHtml = stanza
        .map((line, lIdx) => {
          const isFirstLine = isFirstStanza && lIdx === 0;
          const isLastLine = isLastStanza && lIdx === stanza.length - 1;
          let displayLine = line;
          if (isFirstLine && openQuote) {
            displayLine = openQuote + displayLine;
          }
          if (isLastLine && closeQuote) {
            displayLine = displayLine + closeQuote;
          }
          return `<div class="archival-verse-line" style="font-family: var(--font-display, 'Outfit', 'Inter', sans-serif); font-size: 1.05rem; line-height: 1.82; color: #1e293b; font-style: italic; padding-left: 1.6em; text-indent: -1.6em; letter-spacing: 0.01em;">${displayLine}</div>`;
        })
        .join('\n');

      const isBottom = sIdx === stanzas.length - 1;
      return `<div class="archival-verse-stanza" style="margin-bottom: ${isBottom ? '0' : '15px'};">\n${linesHtml}\n</div>`;
    })
    .join('\n\n');

  return `
    <div class="archival-source-body archival-source-verse" style="width: 100%; ${maxHeightStyle} font-family: var(--font-display, 'Outfit', 'Inter', sans-serif); font-style: italic; font-size: 1.05rem; line-height: 1.75; color: #1e293b; background: linear-gradient(180deg, #fffdfa 0%, #fbf8f0 100%); border-left: 4px solid #b45309; border-top: 1px solid #f1e7d8; border-right: 1px solid #f1e7d8; border-bottom: 1px solid #f1e7d8; border-radius: 6px; padding: 16px 22px; margin-bottom: 12px; position: relative; box-shadow: 0 2px 8px rgba(180, 83, 9, 0.04);">
      <div class="archival-verse-header" style="display: flex; align-items: center; justify-content: space-between; gap: 8px; margin-bottom: 14px; padding-bottom: 8px; border-bottom: 1px dashed rgba(180, 83, 9, 0.22); user-select: none;">
        <span class="archival-verse-badge" style="display: inline-flex; align-items: center; gap: 6px; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; font-size: 0.70rem; font-weight: 800; text-transform: uppercase; letter-spacing: 0.08em; color: #92400e; background: #fef3c7; border: 1px solid #fde68a; padding: 3px 9px; border-radius: 999px;">
          <i class="fa-solid fa-feather-pointed" style="color: #b45309;"></i> ${pillLabel}
        </span>
        <span class="archival-verse-meter" style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; font-size: 0.72rem; color: #78716c; font-style: normal; font-weight: 600; text-transform: uppercase; letter-spacing: 0.05em;">
          <i class="fa-solid fa-scroll" style="margin-right: 4px; opacity: 0.7;"></i> Archival Poetic Extract
        </span>
      </div>
      <div class="archival-verse-stanzas" style="padding-left: 10px; border-left: 2px dashed rgba(180, 83, 9, 0.28); margin-left: 4px;">
        ${stanzasHtml}
      </div>
    </div>
  `;
}

/**
 * Master dispatcher for archival source text: renders authentic verse layout for poetry,
 * and high-legibility serif container with preserved line-breaks for prose.
 */
export function renderArchivalSourceBody(text, source = {}, options = {}) {
  if (!text || !String(text).trim()) return '';
  const clean = String(text)
    .trim()
    .replace(/\bArticle\s+(\d+)\s*\(([^)]{2,30})\)\s*:/g, '<strong style="font-style: normal; color: #0f172a;">Article $1 — $2:</strong>');

  if (isPoetryOrVerse(clean, source)) {
    return renderArchivalVerseHtml(clean, source, options);
  }

  const rawTextType = String((source && source.text_type) || '').trim().toLowerCase();
  const hasExplicitTextType = rawTextType === 'verbatim' || rawTextType === 'summary';
  const isSummaryText = rawTextType === 'summary';
  const textTypeBadgeHtml = hasExplicitTextType
    ? `<div class="source-text-type-row"><span class="perspective-type-badge ${isSummaryText ? 'is-summary' : 'is-verbatim'}">${isSummaryText ? 'Summary of stated position' : 'Extract'}</span></div>`
    : '';

  const maxHeightStyle =
    options.maxHeight && options.maxHeight !== 'none'
      ? `max-height: ${options.maxHeight}; overflow-y: auto;`
      : '';
  const borderColor = options.accentColor || '#1e3a8a';
  const padding = options.padding || '10px 14px';
  const fontSize = options.fontSize || '1.02rem';
  const lineHeight = options.lineHeight || '1.62';
  const marginBottom = options.marginBottom || '4px';
  const fontFamily = isSummaryText ? "'Inter', sans-serif" : "'Georgia', serif";
  const fontStyle = isSummaryText ? 'normal' : 'italic';
  const bgStyle = isSummaryText ? '#f8fafc' : '#fffdfa';

  // Channel 2 ONLY (Vocabulary Lens hover/tap underlines — zero bolding, zero dossier pills)
  // so pupils reading archaic or formal primary sources get plain-English word support without altering authenticity.
  const activeVocabDict =
    options.vocabDict || (typeof window !== 'undefined' ? window.__HH_ACTIVE_VOCAB_DICT__ : null);
  const annotatedClean =
    activeVocabDict && Object.keys(activeVocabDict).length > 0
      ? highlightGlossaryInProse(clean, activeVocabDict, { maxPerBlock: 3 })
      : clean;

  return `${textTypeBadgeHtml}<div class="archival-source-body${isSummaryText ? ' is-summary-position' : ''}" style="width: 100%; box-sizing: border-box; ${maxHeightStyle} font-family: ${fontFamily}; font-style: ${fontStyle}; font-size: ${fontSize}; line-height: ${lineHeight}; color: #1e293b; background: ${bgStyle}; padding: ${padding}; border-left: 4px solid ${borderColor}; border-radius: 4px; margin-bottom: ${marginBottom}; white-space: pre-line;">${annotatedClean}</div>`;
}

export function toggleThinkDiscuss(btn, targetId) {
  const panel = typeof targetId === 'string' ? document.getElementById(targetId) : targetId;
  if (!panel) return;
  const isHidden =
    window.getComputedStyle(panel).display === 'none' || panel.style.display === 'none';
  if (isHidden) {
    panel.style.display = 'block';
    panel.classList.add('revealed');
    if (btn) {
      const label = btn.querySelector('.toggle-label');
      if (label) label.textContent = label.dataset.hideText || 'Hide Examples';
      const icon = btn.querySelector('i');
      if (icon) icon.className = 'fa-solid fa-eye-slash';
      btn.style.background = 'linear-gradient(135deg, #64748b 0%, #475569 100%)';
    }
  } else {
    panel.style.display = 'none';
    panel.classList.remove('revealed');
    if (btn) {
      const label = btn.querySelector('.toggle-label');
      if (label) label.textContent = label.dataset.showText || 'Example Answers';
      const icon = btn.querySelector('i');
      if (icon) icon.className = 'fa-solid fa-lightbulb';
      btn.style.background = '';
    }
  }
}

export function jumpToNarrativeBlock(stageNum, targetPara = null) {
  let target = null;
  const num = parseInt(stageNum, 10) || 1;

  if (targetPara) {
    target =
      document.getElementById(`para-${targetPara.replace('.', '-')}`) ||
      document.querySelector(`[data-para="${targetPara}"]`);
  }

  if (!target) {
    target =
      document.getElementById(`para-${num}`) ||
      document.getElementById(`narrative-block-${num}`) ||
      document.querySelector(`[data-stage-num="${num}"]`) ||
      document.getElementById(`stage-banner-${num}`) ||
      document.getElementById(`para-l4-${num}`) ||
      document.querySelector(`.standard-narrative-container:nth-of-type(${num})`) ||
      document.querySelector(`.narrative-chunk:nth-of-type(${num})`) ||
      document.querySelectorAll('.narrative-chunk')[num - 1];
  }

  if (target) {
    const parentDetails = target.closest('details');
    if (parentDetails) parentDetails.open = true;

    target.scrollIntoView({ behavior: 'smooth', block: 'center' });
    target.style.transition = 'box-shadow 0.35s ease';
    target.style.borderRadius = '8px';
    target.style.boxShadow = '0 0 0 3px rgba(37, 99, 235, 0.45), 0 8px 24px rgba(37, 99, 235, 0.18)';
    setTimeout(() => {
      target.style.boxShadow = '';
    }, 2400);
    return true;
  }
  return false;
}

export function jumpToSpineCard(stageNum) {
  const spine = document.getElementById('lesson-chronology-spine');
  if (spine) {
    const card = spine.querySelector(`.cme-spine-card[data-stage="${stageNum}"]`);
    if (card) {
      card.scrollIntoView({ behavior: 'smooth', block: 'center' });
      card.style.transition = 'all 0.4s ease';
      card.style.boxShadow = '0 0 0 4px #0284c7, 0 8px 24px rgba(2, 132, 199, 0.35)';
      card.style.transform = 'translateY(-3px)';
      setTimeout(() => {
        card.style.boxShadow = '';
        card.style.transform = '';
      }, 2500);
    } else {
      spine.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }
}

export function jumpToSourceDrawer(letter) {
  const normLetter = (letter || '').toUpperCase();
  const card =
    document.getElementById(`source-card-${normLetter}`) ||
    document.querySelector(`[data-source-letter="${normLetter}"]`);
  if (card) {
    if (card.tagName && card.tagName.toLowerCase() === 'details') {
      card.open = true;
    } else {
      const innerDetails = card.querySelector('details');
      if (innerDetails) innerDetails.open = true;
    }
    card.scrollIntoView({ behavior: 'smooth', block: 'center' });
    card.classList.add('source-card-highlighted');
    card.style.transition = 'all 0.4s ease';
    card.style.boxShadow = '0 0 0 4px #0284c7, 0 8px 24px rgba(2, 132, 199, 0.35)';
    setTimeout(() => {
      card.classList.remove('source-card-highlighted');
      card.style.boxShadow = '';
    }, 2500);
  }
}

if (typeof window !== 'undefined') {
  window.toggleThinkDiscuss = toggleThinkDiscuss;
  window.jumpToNarrativeBlock = jumpToNarrativeBlock;
  window.jumpToSpineCard = jumpToSpineCard;
  window.jumpToSourceDrawer = jumpToSourceDrawer;
}

export function getFallbackDiscussionIdeas(qText, sourceObj = {}) {
  // Quality gate: keyword guessing is disabled to prevent generic, mismatched answers.
  // All exemplar answers must be bespoke and explicitly authored on source.discussion_ideas.
  return null;
}

export function getArchivalSourceDiscussionComponents(
  questionText,
  sourceObj = {},
  isKs2 = false,
  marginTop = '10px',
) {
  let effectiveQ = questionText;
  if (!effectiveQ && sourceObj) {
    effectiveQ = sourceObj.hinge_question || sourceObj.question || sourceObj.source_question;
    if (
      !effectiveQ &&
      sourceObj.source_context &&
      /\*{0,2}(?:Hinge Question|Discussion Prompt|Discussion Question|Question):\*{0,2}/i.test(
        sourceObj.source_context,
      )
    ) {
      const parts = sourceObj.source_context.split(
        /\*{0,2}(?:Hinge Question|Discussion Prompt|Discussion Question|Question):\*{0,2}/i,
      );
      if (parts[1]) effectiveQ = parts[1].trim();
    }
  }
  if (!effectiveQ) return { promptHtml: '', panelHtml: '', discussId: '' };
  const cleanQ = cleanQuestionText(effectiveQ);
  const formattedQ =
    typeof window !== 'undefined' && window.formatBold ? window.formatBold(cleanQ) : cleanQ;

  let ideas = sourceObj
    ? sourceObj.discussion_ideas ||
    sourceObj.example_answers ||
    sourceObj.exemplar_answers ||
    (sourceObj.model_answer
      ? Array.isArray(sourceObj.model_answer)
        ? sourceObj.model_answer
        : [sourceObj.model_answer]
      : null)
    : null;
  if (!ideas || !Array.isArray(ideas) || ideas.length === 0) {
    ideas = getFallbackDiscussionIdeas(cleanQ, sourceObj);
  }

  const hasIdeas = Array.isArray(ideas) && ideas.length > 0;
  const isSingle = hasIdeas && ideas.length === 1;
  const discussId = 'think-discuss-' + Math.random().toString(36).substring(2, 9);
  const isExamPrompt =
    /\[\s*\d+(?:\s*\+\s*\d+)?\s*marks?\s*\]/i.test(cleanQ) ||
    /^(?:Study Source|How useful is Source|Give two things you can infer)/i.test(cleanQ);

  const showBtnLabel = isSingle
    ? isExamPrompt
      ? 'Reveal Model Answer'
      : 'Historical Analysis'
    : 'Example Answers';
  const hideBtnLabel = isSingle
    ? isExamPrompt
      ? 'Hide Model Answer'
      : 'Hide Analysis'
    : 'Hide Examples';
  const panelHeader = isSingle
    ? isExamPrompt
      ? 'MODEL ANSWER:'
      : 'HISTORICAL ANALYSIS:'
    : 'Exemplar Discussion Points &amp; Angles:';
  const singleItemBadge = isExamPrompt ? 'Model Answer' : 'Analysis';

  const promptHtml = `
    <div class="archival-source-discussion-box" style="background: #eff6ff; border: 1.5px solid #bfdbfe; border-left: 5px solid #1e40af; padding: 12px 16px; border-radius: 6px; margin-top: ${marginTop}; box-shadow: 0 2px 5px rgba(30, 58, 138, 0.06); width: 100%; box-sizing: border-box;">
      <div style="display: flex; justify-content: space-between; align-items: flex-start; gap: 14px;">
        <div style="font-family: var(--font-display, 'Outfit', 'Inter', sans-serif); font-size: 1.02rem; color: #1e3a8a; line-height: 1.5; font-weight: 600; display: flex; align-items: flex-start; gap: 9px; flex: 1;">
          <span style="font-size: 1.15rem; line-height: 1.25; flex-shrink: 0;" title="Discussion Prompt">💭</span>
          <span>${formattedQ}</span>
        </div>
        ${hasIdeas
      ? `
          <button type="button" class="btn btn-pedagogy btn-pedagogy-sm btn-pedagogy-clue btn-think-discuss-toggle" data-action="toggle-think-discuss" data-target-id="${discussId}" onclick="if(window.toggleThinkDiscuss){window.toggleThinkDiscuss(this, '${discussId}');}event.stopPropagation();" title="Click to reveal exemplar discussion points for the class" style="padding: 5px 10px; font-size: 0.78rem; text-transform: none; border-radius: 5px; display: inline-flex; align-items: center; justify-content: center; min-width: 140px; gap: 6px; font-weight: 700; cursor: pointer; border: none; box-shadow: 0 1px 3px rgba(0,0,0,0.1); flex-shrink: 0; white-space: nowrap; margin-top: 1px; box-sizing: border-box;">
            <i class="fa-solid fa-lightbulb"></i> <span class="toggle-label" data-show-text="${showBtnLabel}" data-hide-text="${hideBtnLabel}">${showBtnLabel}</span>
          </button>
        `
      : ''
    }
      </div>
    </div>
  `;

  const panelHtml = hasIdeas
    ? `
    <div id="${discussId}" class="think-discuss-exemplar-panel" style="display: none; margin-top: 14px; padding: 14px 18px; background: #ffffff; border: 1.5px solid #bfdbfe; border-radius: 6px; box-shadow: 0 2px 8px rgba(30, 64, 175, 0.08); width: 100%; box-sizing: border-box;">
      <div style="font-size: 0.74rem; font-weight: 800; color: #1e40af; text-transform: uppercase; letter-spacing: 0.06em; margin-bottom: 10px; display: flex; align-items: center; gap: 6px; border-bottom: 1px solid #e0f2fe; padding-bottom: 6px;">
        <i class="fa-solid ${isExamPrompt ? 'fa-graduation-cap' : 'fa-magnifying-glass-chart'}" style="color: #2563eb; font-size: 0.85rem;"></i> ${panelHeader}
      </div>
      <div style="display: ${isSingle ? 'block' : 'grid'}; ${isSingle ? '' : 'grid-template-columns: repeat(auto-fit, minmax(320px, 1fr)); gap: 12px;'}">
        ${ideas
      .map(
        (idea, idx) => `
          <div style="display: flex; gap: 9px; align-items: flex-start; font-size: 0.90rem; color: #1e293b; line-height: 1.45; background: #f8fafc; padding: 10px 13px; border-radius: 5px; border-left: 3.5px solid #3b82f6;">
            <span style="font-weight: 800; color: #1d4ed8; font-size: 0.72rem; background: #dbeafe; padding: 2px 6px; border-radius: 3px; flex-shrink: 0; margin-top: 2px; text-transform: uppercase; letter-spacing: 0.03em;">${isSingle ? singleItemBadge : `Point ${idx + 1}`}</span>
            <span style="font-weight: 500;">${idea}</span>
          </div>
        `,
      )
      .join('')}
      </div>
    </div>
  `
    : '';

  return { promptHtml, panelHtml, discussId };
}

export function renderArchivalSourceDiscussionBox(
  questionText,
  sourceObj = {},
  isKs2 = false,
  marginTop = '14px',
) {
  const { promptHtml, panelHtml } = getArchivalSourceDiscussionComponents(
    questionText,
    sourceObj,
    isKs2,
    marginTop,
  );
  if (!promptHtml) return '';
  return `
    <div style="width: 100%; box-sizing: border-box;">
      ${promptHtml}
      ${panelHtml}
    </div>
  `;
}


/**
 * Pedagogical Visual Source Classifier:
 * Determines whether a historical source is an authentic historical painting/fine artwork
 * eligible for Art Spotlight interactive presentation, or a non-painting (e.g. map, photograph,
 * official treaty, clinical photo, cartoon, newspaper headline, propaganda poster).
 */
export function isPaintingSource(source, extraTitle = '') {
  if (!source) return false;
  if (typeof source.is_artwork === 'boolean') return source.is_artwork;
  if (typeof source.is_painting === 'boolean') return source.is_painting;

  const rawTitle = (source.title || '') + ' ' + (extraTitle || '');
  const rawCaption = source.caption || '';
  const rawCitation = source.citation || '';
  const rawMedium = source.medium || '';
  const rawType = source.type || '';
  const combinedText = [
    rawTitle,
    rawCaption,
    rawCitation,
    rawMedium,
    rawType,
    source.provenance || '',
  ]
    .join(' ')
    .toLowerCase();

  // Strong negative indicators - definitely NOT a painting (maps, photos, text documents, coins, prints)
  const strongNonArt =
    /\b(map|cartographic|cartography|chart|diagram|aerial|reconnaissance|photograph|photo\b|snapshot|medical photograph|clinical photograph|film still|press photo|document|treaty|telegram|dispatch|statute|census|record|letter|diary|oral testimony|speech|proclamation|edict|newspaper|headline|front page|broadside|notice|poster|ration book|medal|plaque|coin|graffiti|artefact|artifact|trench network|engraving|woodcut|copperplate|lithograph|etching)\b/i;

  // Explicit mediums indicating a painting
  if (
    rawMedium &&
    /\b(oil|canvas|panel|fresco|watercolor|watercolour|tempera|gouache|mural)\b/i.test(rawMedium)
  ) {
    return true;
  }

  // Explicit source type
  if (rawType === 'painting' || rawType === 'artwork') {
    return true;
  }

  // Strong painting indicators in text
  const strongPainting =
    /\b(oil on canvas|oil on panel|oil on wood|oil on copper|oil on board|fresco|watercolor|watercolour|tempera|gouache|mural|oil painting|altarpiece|triptych|masterpiece|armada portrait|painted by|court painter)\b/i;

  if (strongPainting.test(combinedText)) {
    // If it says "oil on canvas" / "oil painting" / "fresco", it's a painting
    if (/\b(oil on (canvas|panel|wood|board)|oil painting|fresco|tempera)\b/i.test(combinedText)) {
      return true;
    }
    // If the title itself designates a map, chart, or photo, reject
    if (strongNonArt.test(rawTitle)) {
      return false;
    }
    return true;
  }

  // Check if title explicitly describes it as a painting (e.g. "Primary Oil Painting", "Contemporary Painting")
  if (/\b(painting|painted)\b/i.test(rawTitle) && !strongNonArt.test(rawTitle)) {
    return true;
  }

  // Check if caption explicitly describes it as a painting (e.g. "West's painting", "famous painting", "iconic oil painting")
  if (
    /\b([a-z]+['’]s\s+painting|famous\s+painting|contemporary\s+painting|historical\s+painting|iconic\s+painting)\b/i.test(
      rawCaption,
    ) &&
    !strongNonArt.test(rawTitle)
  ) {
    return true;
  }

  // Famous Old Masters / painters explicitly named in citation or title
  if (
    /\b(holbein|cranach|van dyck|vel[aá]zquez|rembrandt|goya|vermeer|rubens|titian|michelangelo|raphael|brueghel|delacroix|werner|bettannier|orpen|turner|constable)\b/i.test(
      combinedText,
    )
  ) {
    if (!strongNonArt.test(rawTitle)) {
      return true;
    }
  }

  return false;
}
if (typeof window !== 'undefined') {
  window.isPaintingSource = isPaintingSource;
}


export function renderTextbookSpotlightDrawers(lesson) {
  if (!lesson || (!lesson.key_figure && !lesson.concept_spotlight && !lesson.archival_dispatch)) {
    return '';
  }

  const getMonogramInitials = (name) => {
    if (!name) return 'KF';
    const clean = name
      .replace(/^(Prince|Field Marshal|Kaiser|Archduke|Count|Lord|Sir|General|Colonel)\s+/i, '')
      .trim();
    const parts = clean.split(/\s+/).filter(Boolean);
    if (parts.length >= 2) return (parts[0][0] + parts[1][0]).toUpperCase();
    return clean.slice(0, 2).toUpperCase();
  };

  let html = `
    <div class="textbook-spotlight-deck" style="margin: 32px 0 24px 0; display: flex; flex-direction: column; gap: 12px;">
      <div style="display: flex; align-items: center; justify-content: space-between; border-bottom: 2px solid #e2e8f0; padding-bottom: 8px; margin-bottom: 4px;">
        <span style="font-size: 0.82rem; font-weight: 800; letter-spacing: 0.08em; text-transform: uppercase; color: #334155; display: inline-flex; align-items: center; gap: 6px;">
          <i class="fa-solid fa-book-bookmark" style="color: #2563eb;"></i> Textbook Spotlight &amp; Archival Dossiers
        </span>
        <span style="font-size: 0.76rem; color: #64748b; font-weight: 600;">
          Publisher Print Spread Alignment
        </span>
      </div>
  `;

  if (lesson.key_figure) {
    const kf = lesson.key_figure;
    const initials = getMonogramInitials(kf.name);
    html += `
      <details class="spotlight-drawer spotlight-drawer-figure archival-drawer" style="margin: 6px 0; border: 1px solid #cbd5e1; border-radius: 6px; background: #f8fafc; overflow: hidden; box-shadow: 0 1px 3px rgba(0,0,0,0.02); transition: all 0.25s ease;">
        <summary style="padding: 4px 10px; min-height: 26px; font-weight: 700; cursor: pointer; display: flex; align-items: center; justify-content: space-between; background: #f8fafc; color: #0f172a; list-style: none; user-select: none; transition: background 0.15s ease;">
          <div style="display: flex; align-items: center; gap: 8px; flex-wrap: wrap; min-width: 0; flex: 1; margin-right: 8px;">
            <span class="archival-meta-tag" style="background: #1d4ed8; color: #ffffff; padding: 2px 6px; border-radius: 3px; font-size: 0.62rem; font-weight: 800; letter-spacing: 0.4px; line-height: 1.2; white-space: nowrap; flex-shrink: 0;">
              <i class="fa-solid fa-user" style="margin-right: 3px;"></i>KEY FIGURE
            </span>
            <span class="archival-drawer-title" style="font-family: var(--font-display, 'Outfit', 'Inter', sans-serif); font-size: 0.84rem; color: #1e293b; font-weight: 700; line-height: 1.35; white-space: normal; overflow-wrap: break-word;">
              ${kf.name} ${kf.lifespan ? `(${kf.lifespan})` : ''}${kf.epithet ? ` &bull; ${kf.epithet}` : ''}
            </span>
          </div>
          <span class="drawer-toggle-indicator" style="font-size: 0.68rem; color: #64748b; display: inline-flex; align-items: center; gap: 4px; font-weight: 600; flex-shrink: 0; white-space: nowrap;">
            Figure Spotlight &bull; Expand <span class="drawer-caret">&#9660;</span>
          </span>
        </summary>
        <div style="padding: 16px 20px 20px 20px; border-top: 1px solid #f1f5f9; background: #f8fafc;">
          <div style="display: flex; gap: 16px; align-items: flex-start; margin-bottom: 12px;">
            <div style="width: 48px; height: 48px; border-radius: 50%; background: #1e3a8a; color: #ffffff; display: flex; align-items: center; justify-content: center; font-weight: 800; font-size: 1.05rem; flex-shrink: 0; box-shadow: 0 2px 6px rgba(30,58,138,0.25);">
              ${initials}
            </div>
            <div style="flex: 1;">
              ${kf.epithet ? `<div style="font-size: 0.88rem; font-weight: 700; color: #2563eb; margin-bottom: 4px;">${kf.epithet}</div>` : ''}
              <div style="font-size: 0.92rem; color: #334155; line-height: 1.5;">${kf.significance}</div>
            </div>
          </div>
          ${kf.quote
        ? `
            <blockquote style="margin: 0 0 12px 0; padding: 10px 14px; background: #ffffff; border-left: 3px solid #94a3b8; font-style: italic; color: #334155; font-size: 0.92rem; border-radius: 0 4px 4px 0; border-top: 1px solid #e2e8f0; border-right: 1px solid #e2e8f0; border-bottom: 1px solid #e2e8f0;">
              "${kf.quote.replace(/^["'“”]+|["'“”]+$/g, '')}"
            </blockquote>
          `
        : ''
      }
          ${kf.core_achievement
        ? `
            <div style="font-size: 0.9rem; line-height: 1.55; color: #1e293b; margin-bottom: 6px;">
              <strong style="color: #0f172a;">Core Historical Achievement:</strong> ${kf.core_achievement}
            </div>
          `
        : ''
      }
          ${kf.actions && Array.isArray(kf.actions) && kf.actions.length > 0
        ? `
            <div style="margin-top: 10px;">
              <strong style="font-size: 0.82rem; text-transform: uppercase; letter-spacing: 0.5px; color: #475569; display: block; margin-bottom: 4px;">Decisive Actions:</strong>
              <ul style="margin: 0; padding-left: 20px; font-size: 0.88rem; color: #334155; line-height: 1.5;">
                ${kf.actions.map((a) => `<li style="margin-bottom: 3px;">${a}</li>`).join('')}
              </ul>
            </div>
          `
        : ''
      }
        </div>
      </details>
    `;
  }

  if (lesson.concept_spotlight) {
    const cs = lesson.concept_spotlight;
    html += `
      <details class="spotlight-drawer spotlight-drawer-concept archival-drawer" style="margin: 6px 0; border: 1px solid #cbd5e1; border-radius: 6px; background: #f8fafc; overflow: hidden; box-shadow: 0 1px 3px rgba(0,0,0,0.02); transition: all 0.25s ease;">
        <summary style="padding: 4px 10px; min-height: 26px; font-weight: 700; cursor: pointer; display: flex; align-items: center; justify-content: space-between; background: #f8fafc; color: #0f172a; list-style: none; user-select: none; transition: background 0.15s ease;">
          <div style="display: flex; align-items: center; gap: 8px; flex-wrap: wrap; min-width: 0; flex: 1; margin-right: 8px;">
            <span class="archival-meta-tag" style="background: #b45309; color: #ffffff; padding: 2px 6px; border-radius: 3px; font-size: 0.62rem; font-weight: 800; letter-spacing: 0.4px; line-height: 1.2; white-space: nowrap; flex-shrink: 0;">
              <i class="fa-solid fa-lightbulb" style="margin-right: 3px;"></i>CONCEPT SPOTLIGHT
            </span>
            <span class="archival-drawer-title" style="font-family: var(--font-display, 'Outfit', 'Inter', sans-serif); font-size: 0.84rem; color: #1e293b; font-weight: 700; line-height: 1.35; white-space: normal; overflow-wrap: break-word;">
              ${cs.title}${cs.category ? ` &bull; ${cs.category}` : ''}
            </span>
          </div>
          <span class="drawer-toggle-indicator" style="font-size: 0.68rem; color: #64748b; display: inline-flex; align-items: center; gap: 4px; font-weight: 600; flex-shrink: 0; white-space: nowrap;">
            Core Concept &bull; Expand <span class="drawer-caret">&#9660;</span>
          </span>
        </summary>
        <div style="padding: 16px 20px 20px 20px; border-top: 1px solid #f1f5f9; background: #fdfcf9;">
          ${cs.category ? `<div style="font-size: 0.76rem; font-weight: 800; text-transform: uppercase; letter-spacing: 0.6px; color: #92400e; margin-bottom: 8px;">${cs.category}</div>` : ''}
          <div style="margin-bottom: 12px; font-size: 0.92rem; line-height: 1.55; color: #1e293b;">
            <strong style="color: #0f172a;">Core Definition:</strong> ${cs.definition || cs.body || ''}
          </div>
          ${cs.historical_case_study
        ? `
            <div style="margin-bottom: 12px; padding: 12px 14px; background: #ffffff; border: 1px solid #fed7aa; border-radius: 6px; font-size: 0.9rem; line-height: 1.55; color: #451a03;">
              <strong style="color: #92400e; display: block; margin-bottom: 4px; font-size: 0.8rem; text-transform: uppercase; letter-spacing: 0.5px;">Historical Case Study</strong>
              ${cs.historical_case_study}
            </div>
          `
        : ''
      }
          ${cs.analytical_takeaway || cs.takeaway
        ? `
            <div style="font-size: 0.9rem; line-height: 1.55; color: #1e293b;">
              <strong style="color: #0f172a;">Analytical Takeaway:</strong> ${cs.analytical_takeaway || cs.takeaway}
            </div>
          `
        : ''
      }
        </div>
      </details>
    `;
  }

  if (lesson.archival_dispatch) {
    const ad = lesson.archival_dispatch;
    html += `
      <details class="spotlight-drawer spotlight-drawer-dispatch archival-drawer" style="margin: 6px 0; border: 1px solid #cbd5e1; border-radius: 6px; background: #f8fafc; overflow: hidden; box-shadow: 0 1px 3px rgba(0,0,0,0.02); transition: all 0.25s ease;">
        <summary style="padding: 4px 10px; min-height: 26px; font-weight: 700; cursor: pointer; display: flex; align-items: center; justify-content: space-between; background: #f8fafc; color: #0f172a; list-style: none; user-select: none; transition: background 0.15s ease;">
          <div style="display: flex; align-items: center; gap: 8px; flex-wrap: wrap; min-width: 0; flex: 1; margin-right: 8px;">
            <span class="archival-meta-tag" style="background: #475569; color: #ffffff; padding: 2px 6px; border-radius: 3px; font-size: 0.62rem; font-weight: 800; letter-spacing: 0.4px; line-height: 1.2; white-space: nowrap; flex-shrink: 0;">
              <i class="fa-solid fa-scroll" style="margin-right: 3px;"></i>ARCHIVAL DISPATCH
            </span>
            <span class="archival-drawer-title" style="font-family: var(--font-display, 'Outfit', 'Inter', sans-serif); font-size: 0.84rem; color: #1e293b; font-weight: 700; line-height: 1.35; white-space: normal; overflow-wrap: break-word;">
              ${ad.title}${ad.origin_and_date ? ` &bull; ${ad.origin_and_date}` : ''}
            </span>
          </div>
          <span class="drawer-toggle-indicator" style="font-size: 0.68rem; color: #64748b; display: inline-flex; align-items: center; gap: 4px; font-weight: 600; flex-shrink: 0; white-space: nowrap;">
            Primary Dispatch &bull; Expand <span class="drawer-caret">&#9660;</span>
          </span>
        </summary>
        <div style="padding: 16px 20px 20px 20px; border-top: 1px solid #f1f5f9; background: #fafaf9;">
          ${ad.origin_and_date ? `<div style="font-size: 0.78rem; font-weight: 700; color: #475569; margin-bottom: 8px; text-transform: uppercase; letter-spacing: 0.5px;">${ad.origin_and_date}</div>` : ''}
          <div class="archival-source-box" style="margin: 8px 0 12px 0; background: #fffdfa; border: 1px solid #e2e8f0; border-radius: 6px; padding: 14px;">
            <div class="archival-source-body" style="font-family: 'Newsreader', Georgia, serif; font-size: 0.98rem; line-height: 1.65; color: #1e293b; font-style: italic;">
              "${(ad.excerpt || ad.body || '').replace(/^["'“”]+|["'“”]+$/g, '')}"
            </div>
          </div>
          ${ad.provenance_significance
        ? `
            <div style="margin-bottom: 8px; font-size: 0.88rem; line-height: 1.5; color: #334155;">
              <strong style="color: #0f172a;">Provenance &amp; Context:</strong> ${ad.provenance_significance}
            </div>
          `
        : ''
      }
          ${ad.enquiry_connection
        ? `
            <div style="font-size: 0.88rem; line-height: 1.5; color: #334155;">
              <strong style="color: #0f172a;">Enquiry Connection:</strong> ${ad.enquiry_connection}
            </div>
          `
        : ''
      }
        </div>
      </details>
    `;
  }

  html += `</div>`;
  return html;
}


/**
 * Automatically inject read-aloud audio buttons into all archival primary source boxes
 * containing readable excerpt text (.archival-source-body).
 */
export function injectArchivalAudioButtons(container = document) {
  if (!container || !container.querySelectorAll) return;
  const sourceBoxes = container.querySelectorAll('.archival-source-box');
  sourceBoxes.forEach((box) => {
    if (box.classList.contains('p3-pane-cell')) return;
    const body = box.querySelector('.archival-source-body');
    if (!body || !body.textContent.trim()) return;

    // Skip if button or playback bar is already present
    if (box.querySelector('[data-action="read-aloud"], .read-aloud-btn, .read-aloud-playback-bar'))
      return;

    const barWrap = document.createElement('div');
    barWrap.innerHTML = renderAudioPlaybackBar(
      'Read Aloud Primary Source Excerpt',
      'source-audio-bar',
    );
    const bar = barWrap.firstElementChild;

    const header = box.querySelector('.archival-source-header');
    const summaryEl = box.tagName === 'DETAILS' ? box.querySelector(':scope > summary') : null;
    if (summaryEl) {
      let rightGroup = summaryEl.querySelector(':scope > div:last-child');
      if (rightGroup && rightGroup !== summaryEl.querySelector(':scope > div:first-child')) {
        rightGroup.insertBefore(bar, rightGroup.firstChild);
      } else {
        summaryEl.insertBefore(bar, summaryEl.querySelector('.drawer-toggle-indicator') || null);
      }
    } else if (header) {
      // If header has a right-aligned container or stamp, append next to it, or append to header
      let rightContainer = header.querySelector('.archival-shelfmark-stamp')?.parentElement;
      if (
        rightContainer &&
        rightContainer !== header &&
        rightContainer.style.display?.includes('flex')
      ) {
        rightContainer.appendChild(bar);
      } else {
        const wrap = document.createElement('div');
        wrap.style.cssText = 'display: inline-flex; align-items: center; margin-left: auto;';
        wrap.appendChild(bar);
        header.appendChild(wrap);
      }
    } else {
      const topBar = document.createElement('div');
      topBar.className = 'archival-audio-bar no-print';
      topBar.style.cssText = 'display: flex; justify-content: flex-end; margin-bottom: 6px;';
      topBar.appendChild(bar);
      box.insertBefore(topBar, box.firstChild);
    }
  });

  // Global click-away handler to dismiss specification anchor popovers
  if (!window._specAnchorListenerBound) {
    window._specAnchorListenerBound = true;
    document.addEventListener('click', (e) => {
      if (!e.target.closest('.spec-anchor-popover')) {
        document.querySelectorAll('.spec-anchor-popover[open]').forEach((el) => {
          el.removeAttribute('open');
        });
      }
    });
  }
}


export function renderPoetryDossiersHTML(poetryDossiers) {
  if (!poetryDossiers || !Array.isArray(poetryDossiers) || poetryDossiers.length === 0) {
    return '';
  }

  let html = `
    <div class="phase-card poetry-dossiers-section" style="margin-top: 35px; border: 1px solid #e2e8f0; border-top: 4px solid #7f1d1d; border-radius: 10px; padding: 25px; background: #ffffff; box-shadow: 0 4px 15px rgba(0,0,0,0.04);">
      <div style="display: flex; justify-content: space-between; align-items: center; border-bottom: 2px solid #fecaca; padding-bottom: 12px; margin-bottom: 22px; flex-wrap: wrap; gap: 10px;">
        <div>
          <span style="font-size: 0.72rem; font-weight: 700; text-transform: uppercase; letter-spacing: 0.08em; background: #fee2e2; color: #991b1b; padding: 3px 10px; border-radius: 12px; display: inline-block; margin-bottom: 6px;">
            Field Poetry &amp; Eyewitness Voices
          </span>
          <h3 style="margin: 0; color: #7f1d1d; font-size: 1.45rem; font-family: var(--font-display, 'Outfit', 'Inter', sans-serif);">
            Voices of the Salient · On-Site Readings
          </h3>
        </div>
        <button class="btn btn-secondary" data-action="open-anthology-modal" style="font-size: 0.85rem; padding: 7px 14px; background: #fafafa; border: 1px solid #cbd5e1; font-weight: 600; color: #7f1d1d; display: inline-flex; align-items: center; gap: 6px; border-radius: 6px; cursor: pointer;">
          <i class="fa-solid fa-book-open"></i> Full 16-Poem Anthology
        </button>
      </div>
      <p style="color: #475569; font-size: 0.95rem; margin-top: 0; margin-bottom: 25px; line-height: 1.5;">
        At each battlefield stop, recite these frontline eyewitness verses. Where two poems are provided, select either voice using the tab switcher. Expand the teacher commentary for on-site speaking cues and the historical rationale for deeper class discussion.
      </p>
      <div style="display: flex; flex-direction: column; gap: 28px;">
  `;

  poetryDossiers.forEach((stop, sIdx) => {
    const hasMultiple = stop.poems && stop.poems.length > 1;
    html += `
      <div class="poetry-dossier-card" id="poetry-${stop.site_id}" style="background: #ffffff; border: 1px solid #e2e8f0; border-radius: 8px; padding: 22px; box-shadow: 0 2px 8px rgba(0,0,0,0.04);">
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 15px; border-bottom: 1px solid #f1f5f9; padding-bottom: 10px; flex-wrap: wrap; gap: 8px;">
          <div>
            <span style="font-size: 0.72rem; font-weight: 700; color: #991b1b; text-transform: uppercase; letter-spacing: 0.05em; display: block;">Stop ${sIdx + 1} Field Reading</span>
            <h4 style="margin: 2px 0 0 0; color: #0f172a; font-size: 1.2rem; font-family: var(--font-display, 'Outfit', 'Inter', sans-serif);">
              ${stop.site_name}
            </h4>
          </div>
          <span style="font-size: 0.78rem; font-weight: 700; background: #f1f5f9; color: #475569; padding: 4px 10px; border-radius: 14px; border: 1px solid #e2e8f0;">
            ${stop.stop_time}
          </span>
        </div>
    `;

    if (hasMultiple) {
      html += `
        <div style="display: flex; gap: 8px; margin-bottom: 18px; flex-wrap: wrap; align-items: center; background: #f8fafc; padding: 8px 12px; border-radius: 6px; border: 1px solid #e2e8f0;">
          <span style="font-size: 0.78rem; font-weight: 700; color: #64748b; margin-right: 4px;">Choose Voice:</span>
          ${stop.poems
          .map(
            (p, pIdx) => `
            <button class="btn poet-tab-btn" data-action="switch-poet-tab" data-target-poet="pane-${stop.site_id}-${p.id}" style="padding: 5px 12px; font-size: 0.82rem; border-radius: 16px; border: 1px solid ${pIdx === 0 ? '#7f1d1d' : '#cbd5e1'}; background: ${pIdx === 0 ? '#7f1d1d' : '#ffffff'}; color: ${pIdx === 0 ? '#ffffff' : '#475569'}; font-weight: ${pIdx === 0 ? '700' : '600'}; cursor: pointer; transition: all 0.2s;">
              <i class="fa-solid fa-feather-pointed" style="margin-right: 4px;"></i> ${p.poet.name.split(',')[0]}: <em>"${p.title}"</em>
            </button>
          `,
          )
          .join('')}
        </div>
      `;
    }

    stop.poems.forEach((poem, pIdx) => {
      const isVisible = pIdx === 0;
      html += `
        <div class="poet-view-pane" id="pane-${stop.site_id}-${poem.id}" style="display: ${isVisible ? 'block' : 'none'};">
          <!-- Poet Profile Header -->
          <div class="poet-profile-header" style="display: flex; flex-wrap: wrap; gap: 18px; align-items: flex-start; background: #faf8f5; border: 1px solid #e7dfd5; border-radius: 8px; padding: 18px; margin-bottom: 18px;">
            <div class="poet-portrait-col" style="flex: 0 0 115px; text-align: center;">
              <img src="${poem.poet.portrait}" alt="${poem.poet.name}" loading="lazy" decoding="async" style="width: 115px; height: 145px; object-fit: cover; border-radius: 6px; border: 1px solid #cbd5e1; box-shadow: 0 2px 6px rgba(0,0,0,0.12); cursor: zoom-in;" data-action="open-modal" data-src="${poem.poet.portrait}">
              <small style="display: block; margin-top: 5px; font-size: 0.75rem; color: #64748b; font-weight: 600;">${poem.poet.lifespan}</small>
            </div>
            <div class="poet-bio-col" style="flex: 1; min-width: 240px;">
              <div style="display: flex; justify-content: space-between; align-items: flex-start; gap: 10px; flex-wrap: wrap;">
                <div>
                  <h4 style="margin: 0; color: #1e293b; font-size: 1.25rem; font-family: var(--font-display, 'Outfit', 'Inter', sans-serif);">${poem.poet.name}</h4>
                  <div style="font-size: 0.85rem; color: #78350f; font-weight: 600; margin-top: 2px;">${poem.poet.role}</div>
                </div>
                <span style="font-size: 0.75rem; font-weight: 700; background: #fef3c7; color: #92400e; padding: 2px 8px; border-radius: 10px; border: 1px solid #fde68a;">${poem.year}</span>
              </div>
              <p style="margin: 10px 0 0 0; color: #334155; font-size: 0.92rem; line-height: 1.6;">${poem.bio}</p>
            </div>
          </div>

          <!-- Unabridged Poem Box -->
          <div class="poem-blockquote-box" style="background: #ffffff; border: 1px solid #e2e8f0; border-left: 4px solid #991b1b; border-radius: 6px; padding: 22px 26px; margin-bottom: 16px; box-shadow: 0 2px 5px rgba(0,0,0,0.03);">
            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 14px; border-bottom: 1px dashed #e2e8f0; padding-bottom: 8px;">
              <h5 style="margin: 0; font-size: 1.2rem; color: #1e3a8a; font-family: var(--font-display, 'Outfit', 'Inter', sans-serif); font-style: italic;">
                "${poem.title}"
              </h5>
              <span style="font-size: 0.78rem; color: #64748b;"><i class="fa-regular fa-calendar" style="margin-right: 4px;"></i>${poem.year}</span>
            </div>
            <div class="poem-text-content" style="font-family: 'Georgia', serif; font-size: 1.02rem; line-height: 1.85; color: #1e293b; white-space: pre-line; margin: 0; overflow-wrap: break-word; word-break: normal;">
${poem.poem_text}
            </div>
            <div style="text-align: right; margin-top: 14px; font-size: 0.85rem; color: #64748b; font-style: italic;">
              — ${poem.poet.name} (${poem.poet.lifespan})
            </div>
          </div>

          <!-- Collapsible Teacher Guide Drawer -->
          <details style="background: #eff6ff; border: 1px solid #bfdbfe; border-left: 4px solid #2563eb; border-radius: 6px; margin-bottom: 12px; overflow: hidden;">
            <summary style="padding: 10px 14px; cursor: pointer; font-weight: 700; color: #1d4ed8; font-size: 0.92rem; display: flex; align-items: center; justify-content: space-between; user-select: none;">
              <span><i class="fa-solid fa-bullhorn" style="margin-right: 8px; color: #2563eb;"></i> On-Site Teacher Guidance: What to Say Here</span>
              <i class="fa-solid fa-chevron-down" style="font-size: 0.8rem; color: #60a5fa;"></i>
            </summary>
            <div style="padding: 14px 18px; border-top: 1px solid #bfdbfe; font-size: 0.93rem; line-height: 1.6; color: #1e3a8a; background: #ffffff;">
              ${poem.teacher_commentary}
            </div>
          </details>

          <!-- Collapsible In-Depth Historical & Pedagogical Rationale Drawer -->
          <details style="background: #fdfaf6; border: 1px solid #fed7aa; border-left: 4px solid #ea580c; border-radius: 6px; margin-bottom: 8px; overflow: hidden;">
            <summary style="padding: 10px 14px; cursor: pointer; font-weight: 700; color: #9a3412; font-size: 0.92rem; display: flex; align-items: center; justify-content: space-between; user-select: none;">
              <span><i class="fa-solid fa-brain" style="margin-right: 8px; color: #ea580c;"></i> In-Depth Historical &amp; Pedagogical Rationale</span>
              <i class="fa-solid fa-chevron-down" style="font-size: 0.8rem; color: #fb923c;"></i>
            </summary>
            <div style="padding: 14px 18px; border-top: 1px solid #fed7aa; font-size: 0.93rem; line-height: 1.6; color: #334155; background: #ffffff;">
              <p style="margin: 0 0 12px 0;">${poem.pedagogical_rationale.context}</p>
              <div style="background: #fff7ed; border-left: 3px solid #ea580c; padding: 12px 14px; border-radius: 4px;">
                <strong style="color: #9a3412; display: block; margin-bottom: 4px; font-size: 0.88rem;"><i class="fa-solid fa-circle-question" style="margin-right: 5px;"></i> Discussion Prompt for Class:</strong>
                <span style="color: #431407; font-weight: 600; font-size: 0.95rem;">"${poem.pedagogical_rationale.hinge_question}"</span>
              </div>
            </div>
          </details>
        </div>
      `;
    });

    html += `</div>`;
  });

  if (isGCSEInteractiveUnit(window.currentUnitId || (typeof unitId !== 'undefined' ? unitId : null))) {
    html += `
      <style>
        @keyframes sourceHighlightGlow {
          0% { box-shadow: 0 0 0 0 rgba(59, 130, 246, 0.7); outline: 3px solid #3b82f6; transform: translateY(-2px); }
          50% { box-shadow: 0 0 0 10px rgba(59, 130, 246, 0.25); outline: 3px solid #2563eb; transform: translateY(-3px); }
          100% { box-shadow: 0 0 0 0 rgba(59, 130, 246, 0); outline: 3px solid #3b82f6; transform: translateY(-2px); }
        }
        .source-card-highlighted {
          animation: sourceHighlightGlow 1.5s infinite ease-in-out !important;
          border-color: #3b82f6 !important;
          transition: all 0.25s ease-in-out !important;
        }
        .source-inquiry-interactive {
          cursor: pointer;
          transition: all 0.2s ease;
        }
        .source-inquiry-interactive:hover {
          filter: brightness(0.97);
          box-shadow: 0 4px 12px rgba(59, 130, 246, 0.2) !important;
        }
      </style>
    `;
  }

  html += `
      </div>
    </div>
  `;
  return html;
}

if (typeof window !== 'undefined' && !window._cmeSourceHighlightBound) {
  window._cmeSourceHighlightBound = true;
  document.addEventListener('mouseover', (e) => {
    if (!isGCSEInteractiveUnit(window.currentUnitId)) return;
    const box = e.target.closest('[data-target-source]');
    if (box) {
      const letter = box.getAttribute('data-target-source');
      const card = document.getElementById(`source-card-${letter}`);
      if (card) card.classList.add('source-card-highlighted');
    }
    const interpBox = e.target.closest('[data-target-interpretation]');
    if (interpBox) {
      const num = interpBox.getAttribute('data-target-interpretation');
      const card = document.getElementById(`interpretation-card-${num}`);
      if (card) card.classList.add('source-card-highlighted');
    }
  });
  document.addEventListener('mouseout', (e) => {
    if (!isGCSEInteractiveUnit(window.currentUnitId)) return;
    const box = e.target.closest('[data-target-source]');
    if (box) {
      const letter = box.getAttribute('data-target-source');
      const card = document.getElementById(`source-card-${letter}`);
      if (card) card.classList.remove('source-card-highlighted');
    }
    const interpBox = e.target.closest('[data-target-interpretation]');
    if (interpBox) {
      const num = interpBox.getAttribute('data-target-interpretation');
      const card = document.getElementById(`interpretation-card-${num}`);
      if (card) card.classList.remove('source-card-highlighted');
    }
  });
  document.addEventListener('click', (e) => {
    if (!isGCSEInteractiveUnit(window.currentUnitId)) return;
    const box = e.target.closest('[data-target-source]');
    if (box) {
      const letter = box.getAttribute('data-target-source');
      const card = document.getElementById(`source-card-${letter}`);
      if (card) {
        if (card.tagName === 'DETAILS') card.open = true;
        card.scrollIntoView({ behavior: 'smooth', block: 'center' });
        card.classList.add('source-card-highlighted');
        setTimeout(() => card.classList.remove('source-card-highlighted'), 3000);
      }
    }
    const interpBox = e.target.closest('[data-target-interpretation]');
    if (interpBox) {
      const num = interpBox.getAttribute('data-target-interpretation');
      const card = document.getElementById(`interpretation-card-${num}`);
      if (card) {
        if (card.tagName === 'DETAILS') card.open = true;
        card.scrollIntoView({ behavior: 'smooth', block: 'center' });
        card.classList.add('source-card-highlighted');
        setTimeout(() => card.classList.remove('source-card-highlighted'), 3000);
      }
    }
  });

  // Global click-away handler to dismiss specification anchor popovers
  if (!window._specAnchorListenerBound) {
    window._specAnchorListenerBound = true;
    document.addEventListener('click', (e) => {
      if (!e.target.closest('.spec-anchor-popover')) {
        document.querySelectorAll('.spec-anchor-popover[open]').forEach((el) => {
          el.removeAttribute('open');
        });
      }
    });
  }
}


export function ensureSourceEnquiryGlobalsAndStyles() {
  if (typeof window === 'undefined') return;
    if (typeof document !== 'undefined' && !document.getElementById('source-enquiry-mode-styles')) {
      const modeStyleEl = document.createElement('style');
      modeStyleEl.id = 'source-enquiry-mode-styles';
      modeStyleEl.textContent = `
        /* Mode A: Competing Perspectives (Indigo / Slate) */
        details.source-enquiry-reveal.mode-perspectives {
          border: 1.5px solid #c7d2fe !important;
          box-shadow: 0 2px 6px rgba(79, 70, 229, 0.06) !important;
        }
        details.source-enquiry-reveal.mode-perspectives > summary {
          background: #eef2ff !important;
        }
        details.source-enquiry-reveal.mode-perspectives > summary:hover {
          background: #e0e7ff !important;
        }
        details.source-enquiry-reveal.mode-perspectives[open] > summary {
          background: #e0e7ff !important;
          border-bottom: 1px solid #c7d2fe !important;
        }
        details.source-enquiry-reveal.mode-perspectives .reveal-answer-pill {
          color: #3730a3 !important;
          background: #ffffff !important;
          border: 1.5px solid #a5b4fc !important;
        }
        details.source-enquiry-reveal.mode-perspectives > summary:hover .reveal-answer-pill {
          background: #4f46e5 !important;
          color: #ffffff !important;
          border-color: #4f46e5 !important;
        }
        details.source-enquiry-reveal.mode-perspectives > summary:hover .reveal-answer-pill i {
          color: #e0e7ff !important;
        }
        details.source-enquiry-reveal.mode-perspectives > summary .source-enquiry-prompt {
          color: #1e1b4b !important;
        }
        details.source-enquiry-reveal.mode-perspectives > .source-enquiry-answer-body {
          border-top: 1.5px solid #c7d2fe !important;
        }

        /* Mode C: Single-Source Historical Enquiry (Archival Teal / Slate) */
        details.source-enquiry-reveal.mode-analysis {
          border: 1.5px solid #99f6e4 !important;
          box-shadow: 0 2px 6px rgba(15, 118, 110, 0.06) !important;
        }
        details.source-enquiry-reveal.mode-analysis > summary {
          background: #f0fdfa !important;
        }
        details.source-enquiry-reveal.mode-analysis > summary:hover {
          background: #ccfbf1 !important;
        }
        details.source-enquiry-reveal.mode-analysis[open] > summary {
          background: #ccfbf1 !important;
          border-bottom: 1px solid #99f6e4 !important;
        }
        details.source-enquiry-reveal.mode-analysis .reveal-answer-pill {
          color: #0f766e !important;
          background: #ffffff !important;
          border: 1.5px solid #5eead4 !important;
        }
        details.source-enquiry-reveal.mode-analysis > summary:hover .reveal-answer-pill {
          background: #0f766e !important;
          color: #ffffff !important;
          border-color: #0f766e !important;
        }
        details.source-enquiry-reveal.mode-analysis > summary:hover .reveal-answer-pill i {
          color: #ccfbf1 !important;
        }
        details.source-enquiry-reveal.mode-analysis > summary .source-enquiry-prompt {
          color: #134e4a !important;
        }
        details.source-enquiry-reveal.mode-analysis > .source-enquiry-answer-body {
          border-top: 1.5px solid #99f6e4 !important;
        }

        /* Mode B: Explicit Exam-Practice Prompt (Emerald #10b981) */
        details.source-enquiry-reveal.mode-exam {
          border: 1.5px solid #6ee7b7 !important;
          box-shadow: 0 2px 6px rgba(16, 185, 129, 0.07) !important;
        }
        details.source-enquiry-reveal.mode-exam > summary {
          background: #f0fdf4 !important;
        }
        details.source-enquiry-reveal.mode-exam > summary:hover {
          background: #dcfce7 !important;
        }
        details.source-enquiry-reveal.mode-exam[open] > summary {
          background: #dcfce7 !important;
          border-bottom: 1px solid #86efac !important;
        }
        details.source-enquiry-reveal.mode-exam > summary:hover .reveal-answer-pill {
          background: #10b981 !important;
          color: #ffffff !important;
          border-color: #10b981 !important;
        }

        @media (max-width: 720px) {
          details.source-enquiry-reveal > summary,
          details.source-enquiry-reveal > summary.source-enquiry-single-row-summary {
            flex-direction: column !important;
            align-items: stretch !important;
            gap: 8px !important;
            padding: 10px 12px !important;
          }
          details.source-enquiry-reveal > summary .source-enquiry-left-wrap {
            flex-direction: column !important;
            align-items: flex-start !important;
            width: 100% !important;
            gap: 6px !important;
          }
          details.source-enquiry-reveal > summary .source-enquiry-mode-badge {
            white-space: normal !important;
            max-width: 100% !important;
          }
          details.source-enquiry-reveal > summary .source-enquiry-prompt {
            flex: 0 0 auto !important;
            width: 100% !important;
            min-width: 0 !important;
            word-break: normal !important;
            overflow-wrap: break-word !important;
            hyphens: none !important;
          }
          details.source-enquiry-reveal > summary .reveal-answer-pill {
            align-self: flex-start !important;
          }
        }
      `;
      document.head.appendChild(modeStyleEl);
    }

    window.syncSourceAnswerToggle = function (idx, isOpen) {
      if (typeof document === 'undefined') return;
      const btn = document.getElementById(`ans-btn-${idx}`);
      if (!btn) return;
      const openState = Boolean(isOpen);
      btn.setAttribute('aria-expanded', openState ? 'true' : 'false');
      btn.dataset.state = openState ? 'open' : 'closed';
      const closedSpan = btn.querySelector('.reveal-text-closed');
      const openSpan = btn.querySelector('.reveal-text-open');
      if (closedSpan && btn.dataset.closedLabel) {
        closedSpan.textContent = btn.dataset.closedLabel;
      }
      if (openSpan && btn.dataset.openLabel) {
        openSpan.textContent = btn.dataset.openLabel;
      }
    };

    window.toggleSourceAnswer = function (idx) {
      if (typeof document === 'undefined') return false;
      const det =
        idx && idx.tagName === 'DETAILS'
          ? idx
          : document.getElementById(`source-enquiry-det-${idx}`) ||
            document.getElementById(`ans-btn-${idx}`)?.closest('details');
      if (!det) return false;
      det.open = !det.open;
      const resolvedIdx =
        det.dataset?.enquiryIdx !== undefined ? det.dataset.enquiryIdx : idx;
      if (typeof window.syncSourceAnswerToggle === 'function') {
        window.syncSourceAnswerToggle(resolvedIdx, det.open);
      }
      return det.open;
    };

    if (!window._tpsTimerEnhanced) {
      window._tpsTimerEnhanced = true;
      window.startTPSTimer = function (btn, fallbackSeconds) {
        if (!btn) return;
        const hingeStrip = btn.closest ? btn.closest('.oral-hinge-strip') : null;
        const secs = Number(btn.dataset && btn.dataset.seconds) || Number(fallbackSeconds) || 60;
        if (btn.timerInterval) {
          clearInterval(btn.timerInterval);
          btn.timerInterval = null;
          btn.classList.remove('is-running', 'is-finished');
          if (hingeStrip) hingeStrip.classList.remove('is-counting-down');
          if (btn.originalHTML) btn.innerHTML = btn.originalHTML;
          if (btn.originalBg !== undefined) btn.style.background = btn.originalBg;
          return;
        }
        // Stop any sibling running timer inside the same Stop-the-Clock strip
        if (hingeStrip) {
          hingeStrip.querySelectorAll('.oral-hinge-timer-btn').forEach((otherBtn) => {
            if (otherBtn !== btn && otherBtn.timerInterval) {
              clearInterval(otherBtn.timerInterval);
              otherBtn.timerInterval = null;
              otherBtn.classList.remove('is-running', 'is-finished');
              if (otherBtn.originalHTML) otherBtn.innerHTML = otherBtn.originalHTML;
              if (otherBtn.originalBg !== undefined) otherBtn.style.background = otherBtn.originalBg;
            }
          });
          hingeStrip.classList.add('is-counting-down');
          hingeStrip.classList.remove('is-timer-finished');
        }
        btn.originalHTML = btn.innerHTML;
        btn.originalBg = btn.style.background || '';
        let timeLeft = secs;
        btn.classList.add('is-running');
        btn.classList.remove('is-finished');
        const fmtTime = (s) => {
          if (s >= 60) {
            const m = Math.floor(s / 60);
            const r = s % 60;
            return `${m}:${String(r).padStart(2, '0')}`;
          }
          return `${s}s`;
        };
        btn.innerHTML = `<i class="fa-regular fa-clock"></i> ${fmtTime(timeLeft)} · Stop`;
        btn.style.background = '#dc2626';
        btn.timerInterval = setInterval(() => {
          timeLeft -= 1;
          if (timeLeft <= 0) {
            clearInterval(btn.timerInterval);
            btn.timerInterval = null;
            btn.classList.remove('is-running');
            btn.classList.add('is-finished');
            if (hingeStrip) {
              hingeStrip.classList.remove('is-counting-down');
              if (!hingeStrip.classList.contains('is-revealed')) {
                hingeStrip.classList.add('is-timer-finished');
              }
            }
            btn.innerHTML = '<i class="fa-regular fa-bell"></i> Time!';
            btn.style.background = '#d97706';
            setTimeout(() => {
              if (!btn.timerInterval) {
                btn.classList.remove('is-finished');
                if (btn.originalHTML) btn.innerHTML = btn.originalHTML;
                btn.style.background = btn.originalBg || '';
              }
            }, 4000);
          } else {
            btn.innerHTML = `<i class="fa-regular fa-clock"></i> ${fmtTime(timeLeft)} · Stop`;
          }
        }, 1000);
      };
    }
}

export const resolveSourceEnquiryMode = (srcObj, promptText) => {
    const cleanPrompt = String(promptText || '')
      .replace(/<[^>]*>/g, '')
      .replace(/^\s*\*+\s*/, '')
      .trim();
    const hasPerspectivePair = Boolean(
      srcObj &&
        srcObj.perspective_pair &&
        typeof srcObj.perspective_pair === 'object',
    );
    const isExplicitExamPrompt =
      /\[\s*\d+(?:\s*\+\s*\d+)?\s*marks?\s*\]/i.test(cleanPrompt) ||
      /^(?:Study Source|How useful is Source|Give two things you can infer)/i.test(cleanPrompt);

    if (hasPerspectivePair) {
      return {
        mode: 'perspectives',
        detailsClass: 'mode-perspectives',
        closedLabel: 'Compare Both Perspectives \u25BC',
        openLabel: 'Hide Comparison \u25B2',
        heading: 'WEIGHING BOTH PERSPECTIVES:',
        iconClass: 'fa-scale-balanced',
        accent: '#4f46e5',
        softBg: '#eef2ff',
        border: '#c7d2fe',
        badgeBg: '#e0e7ff',
        badgeBorder: '#c7d2fe',
        badgeText: '#3730a3',
        promptColor: '#1e1b4b',
        headingColor: '#3730a3',
      };
    }

    if (isExplicitExamPrompt) {
      return {
        mode: 'exam',
        detailsClass: 'mode-exam',
        closedLabel: 'Reveal Model Answer \u25BC',
        openLabel: 'Hide Model Answer \u25B2',
        heading: 'MODEL ANSWER:',
        iconClass: 'fa-graduation-cap',
        accent: '#10b981',
        softBg: '#f0fdf4',
        border: '#86efac',
        badgeBg: '#dcfce7',
        badgeBorder: '#bbf7d0',
        badgeText: '#166534',
        promptColor: '#14532d',
        headingColor: '#065f46',
      };
    }

    return {
      mode: 'analysis',
      detailsClass: 'mode-analysis',
      closedLabel: 'View Historical Analysis \u25BC',
      openLabel: 'Hide Analysis \u25B2',
      heading: 'HISTORICAL ANALYSIS:',
      iconClass: 'fa-magnifying-glass-chart',
      accent: '#0f766e',
      softBg: '#f0fdfa',
      border: '#99f6e4',
      badgeBg: '#ccfbf1',
      badgeBorder: '#99f6e4',
      badgeText: '#115e59',
      promptColor: '#134e4a',
      headingColor: '#0f766e',
    };
  };



export const cleanArchivalDrawerTitle = (rawTitle, fallback = 'Archival Evidence') => {
    if (!rawTitle || !String(rawTitle).trim()) return fallback;
    let t = String(rawTitle)
      .trim()
      .replace(/^(?:Source|Map|Diagram)\s+[A-Z0-9]+\s*(?:\([^)]+\))?\s*[:–—-]*\s*/i, '')
      .replace(/^\([^)]{2,60}\)\s*[:–—-]+\s*/, '')
      .trim();
    // If 3+ parentheticals remain (e.g. "Articles 231 (War Guilt) & 232 (Reparations) (1919)"), unwrap inline glosses first
    if ((t.match(/\(/g) || []).length >= 3) {
      t = t.replace(/\s*\((War Guilt|Reparations)\)/gi, '');
    }
    // Convert back-to-back ") (1919)" or ") (June 1948)" into "), 1919"
    t = t.replace(
      /\)\s+\(((?:c\.\s*)?(?:[A-Z][a-z]+\s+|\d{1,2}\s+[A-Z][a-z]+\s+)?\d{4}(?:[–-]\d{2,4})?)\)\s*$/,
      '), $1',
    );
    return t.replace(/\s{2,}/g, ' ').trim() || fallback;
  };
export const shouldRenderVoicePill = (voiceLabel, cleanedTitle) => {
    if (!voiceLabel || !String(voiceLabel).trim()) return false;
    const stop = new Set(['the', 'and', 'for', 'from', 'with', 'art', 'articles', 'article', 'source']);
    const tok = (s) =>
      String(s || '')
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, ' ')
        .split(' ')
        .filter((w) => w.length >= 3 && !stop.has(w));
    const vTokens = tok(voiceLabel);
    if (vTokens.length === 0) return false;
    const tSet = new Set(tok(cleanedTitle));
    const overlap = vTokens.filter((w) => tSet.has(w)).length / vTokens.length;
    return overlap < 0.5;
  };
export const stripCatalogueShelfmarksForPupil = (rawStr) => {
    if (!rawStr) return '';
    return String(rawStr)
      .replace(/\bTreaty\s+Series\s+No\.\s*\d+\s*(?:\([^)]*\))?\s*\/\s*/gi, '')
      .replace(/\s*\((?:FO|WO|CAB|HO|CO|ADM|SP|PREM|AIR|KV|MEPO|LAB|BT|T|PRO)\s*[0-9A-Z/._\s-]+\)/g, '')
      .replace(/\s*\((?:IWM|NARA|USHMM|LoC|BL)\s+[0-9A-Z/._\s:-]+\)/gi, '')
      .replace(/\s*\((?:\d{4},\s*)?Cmd?\.?\s*\d+\)/gi, '')
      .replace(/\s+([.,;:])/g, '$1')
      .replace(/\s{2,}/g, ' ')
      .trim();
  };


export const getSourceMatchKeys = (src) => {
      if (!src) return [];
      const keys = [];
      if (src.id) keys.push(`id:${String(src.id).trim().toLowerCase()}`);
      if (src.letter) keys.push(`letter:${String(src.letter).trim().toUpperCase()}`);
      const tMatch = String(src.title || '').match(/(?:Source|Map|Diagram)\s+([A-Z0-9]+)/i);
      if (tMatch) keys.push(`letter:${tMatch[1].toUpperCase()}`);
      const imgKey = src.image || src.src || src.source;
      if (imgKey) keys.push(`img:${String(imgKey).split('/').pop().toLowerCase()}`);
      if (src.title) keys.push(`title:${String(src.title).trim().toLowerCase()}`);
      return keys;
    };


export function createLessonSourceEnquiryBoxRenderer({ unitId, isCme, isKs1, isKs2 }) {
  let sourceEnquiryCounter = 0;

  const resolveSourceEnquiryBadge = (srcObj, promptText) => {
    if (srcObj && srcObj.perspective_pair && typeof srcObj.perspective_pair === 'object') {
      const explicitPairBadge = String((srcObj && srcObj.question_badge) || '').trim();
      return explicitPairBadge && !/utility|inference|reliab/i.test(explicitPairBadge)
        ? explicitPairBadge
        : 'Competing Perspectives';
    }
    const isCmeUnit =
      isCme ||
      unitId === 'cme_new' ||
      (typeof window !== 'undefined' && window.currentUnitId === 'cme_new');
    if (isCmeUnit) {
      const explicitBadge = String((srcObj && srcObj.question_badge) || '').trim();
      if (explicitBadge && !/utility|inference|reliab/i.test(explicitBadge)) {
        return explicitBadge;
      }
      return 'Historical Insight';
    }
    return (
      (srcObj && (srcObj.question_badge || srcObj.question_type)) ||
      (() => {
        const p = String(promptText || '');
        if (/what can you infer|what does .* reveal|what does .* show/i.test(p))
          return 'Source Inference';
        if (/why was|why did|purpose|intended|motive|propaganda/i.test(p))
          return 'Author’s Purpose';
        if (/differ|support|challenge|corroborat|contrast|counter/i.test(p))
          return 'Cross-Referencing';
        if (/reliable|convincing|trustworthy|provenance|weight/i.test(p))
          return 'Reliability & Provenance';
        if (/how useful/i.test(p)) return 'Source Utility';
        if (/significance|commemorat|myth/i.test(p)) return 'Historical Significance';
        return 'Enquiry Question';
      })()
    );
  };

  const extractCrispModelAnswer = (srcObj, contextVal = '') => {
    if (!srcObj) return '';
    if (typeof srcObj.model_answer === 'string' && srcObj.model_answer.trim()) {
      return srcObj.model_answer.trim();
    }
    if (Array.isArray(srcObj.model_answer) && srcObj.model_answer.length > 0) {
      return srcObj.model_answer.slice(0, 2).join(' ').trim();
    }
    if (typeof srcObj.model === 'string' && srcObj.model.trim()) {
      return srcObj.model.trim();
    }
    const uObj = srcObj.utility_enquiry || srcObj.utilityEnquiry;
    if (uObj) {
      if (typeof uObj.answer === 'string' && uObj.answer.trim()) return uObj.answer.trim();
      const pts = uObj.bullet_points || uObj.key_points || uObj.model_answers || uObj.answers;
      if (Array.isArray(pts) && pts.length > 0) {
        const firstTwo = pts
          .slice(0, 2)
          .map((p) => (typeof p === 'string' ? p : p?.text || p?.content || p?.answer || ''))
          .map((s) => String(s).trim())
          .filter(Boolean);
        if (firstTwo.length > 0) return firstTwo.join(' ');
      }
      const inf = uObj.content_inferences || uObj.inferences || uObj.content || '';
      if (inf) return String(inf).trim();
    }
    if (Array.isArray(srcObj.discussion_ideas) && srcObj.discussion_ideas.length > 0) {
      return String(srcObj.discussion_ideas[0] || '').trim();
    }
    if (typeof srcObj.answer === 'string' && srcObj.answer.trim()) {
      return srcObj.answer.trim();
    }
    return String(contextVal || '').trim();
  };

  const renderSourceEnquiryBox = ({ srcObj, promptText, contextVal = '' }) => {
    if (!promptText || !String(promptText).trim()) return '';
    const enqIdx = sourceEnquiryCounter++;
    const rawBadge = resolveSourceEnquiryBadge(srcObj, promptText);
    const dynamicBadge = isKs1
      ? translateKs1SourceBadge(rawBadge)
      : isKs2
        ? translateKs2SourceBadge(rawBadge)
        : rawBadge;
    const modeCfg = resolveSourceEnquiryMode(srcObj, promptText);
    const fmt = (txt) =>
      typeof window !== 'undefined' && window.formatBold ? window.formatBold(txt) : txt;

    const crispAnswer = extractCrispModelAnswer(srcObj, contextVal);
    const answerBodyHtml = crispAnswer
      ? `
        <div style="background: ${modeCfg.softBg}; border-left: 3.5px solid ${modeCfg.accent}; padding: 9px 13px; border-radius: 0 4px 4px 0;">
          <div style="font-size: 0.91rem; color: #1e293b; line-height: 1.55;">${fmt(crispAnswer)}</div>
        </div>
      `
      : '';

    return `
      <details id="source-enquiry-det-${enqIdx}" class="source-enquiry-reveal ${modeCfg.detailsClass}" data-enquiry-idx="${enqIdx}" data-enquiry-mode="${modeCfg.mode}" ontoggle="if(window.syncSourceAnswerToggle){window.syncSourceAnswerToggle(${enqIdx}, this.open);}">
        <summary class="source-enquiry-single-row-summary" style="padding: 8px 12px; cursor: pointer; display: flex; justify-content: space-between; gap: 10px; list-style: none; user-select: none; background: ${modeCfg.softBg}; transition: background 0.15s ease; box-sizing: border-box; width: 100%;">
          <div class="source-enquiry-left-wrap" style="display: flex; align-items: center; gap: 9px; flex: 1 1 auto; min-width: 0; flex-wrap: wrap;">
            <span class="source-enquiry-mode-badge" style="font-size: 0.66rem; font-weight: 800; text-transform: uppercase; color: ${modeCfg.badgeText}; background: ${modeCfg.badgeBg}; border: 1px solid ${modeCfg.badgeBorder}; padding: 2px 7px; border-radius: 10px; letter-spacing: 0.45px; flex-shrink: 0; white-space: nowrap;">${dynamicBadge}</span>
            <div class="source-enquiry-prompt" style="font-family: var(--font-display, 'Outfit', 'Inter', sans-serif); font-size: 0.94rem; color: ${modeCfg.promptColor}; font-weight: 700; line-height: 1.38; flex: 1 1 220px; min-width: 0; white-space: normal; word-break: normal; overflow-wrap: break-word;">${fmt(promptText)}</div>
          </div>
          <span id="ans-btn-${enqIdx}" class="reveal-answer-pill" role="button" aria-expanded="false" data-enquiry-idx="${enqIdx}" data-enquiry-mode="${modeCfg.mode}" data-closed-label="Reveal Answer" data-open-label="Hide Answer" style="flex-shrink: 0;">
            <i class="fa-solid ${modeCfg.iconClass}" style="color: ${modeCfg.accent};"></i>
            <span class="reveal-text-closed">Reveal Answer</span>
            <span class="reveal-text-open">Hide Answer</span>
          </span>
        </summary>
        ${
          answerBodyHtml
            ? `<div class="source-enquiry-answer-body" style="padding: 10px 14px; background: #ffffff; border-top: 1.5px solid ${modeCfg.border};">${answerBodyHtml}</div>`
            : ''
        }
      </details>
    `;
  };

  return renderSourceEnquiryBox;
}

export function renderStandaloneLessonSourcesAndStarters({
  lesson,
  unitId,
  hasInlineNarrativeSources,
  isKs1,
  isKs2,
  isTrip,
  renderSourceEnquiryBox,
  formatQuestion,
}) {
  let htmlSources1 = '';
  let htmlPrimary = '';
  // Note: Teacher Guidance, Pedagogical Primers, and Hinge Questions
  // are routed to the Departmental Portal (?view=department-portal) for staff lesson planning.

  if (
    lesson.sources &&
    lesson.sources.length > 0 &&
    unitId !== 'cme_new' &&
    !hasInlineNarrativeSources
  ) {
    htmlSources1 += `<div class="sources-grid" style="margin-top: 20px;">`;
    lesson.sources.forEach((source, sIdx) => {
      const sLetterMatch = (source.title || '').match(/(?:Source|Map|Diagram)\s+([A-Z0-9]+)/i);
      const sLetter = sLetterMatch ? sLetterMatch[1].toUpperCase() : '';
      const isInteractiveSourceUnit = !isKs1 && !isKs2 && !isTrip;
      const cardIdAttr = sLetter
        ? `id="source-card-${sLetter}" data-source-letter="${sLetter}"`
        : '';
      const qClassAttr =
        sLetter && isInteractiveSourceUnit ? 'source-inquiry-box source-inquiry-interactive' : '';
      const qDataAttr =
        sLetter && isInteractiveSourceUnit
          ? `data-target-source="${sLetter}" title="Hover or click to highlight Source ${sLetter}"`
          : '';

      if (
        isGCSEInteractiveUnit(window.currentUnitId || unitId) ||
        unitId === 'monarchy_religion_power' ||
        window.currentUnitId === 'monarchy_religion_power' ||
        unitId === 'first_british_empire' ||
        window.currentUnitId === 'first_british_empire' ||
        unitId === 'medieval_england' ||
        window.currentUnitId === 'medieval_england' ||
        unitId === 'industrialisation_and_empire' ||
        window.currentUnitId === 'industrialisation_and_empire' ||
        unitId === 'great_war' ||
        window.currentUnitId === 'great_war' ||
        unitId === 'great_war_part2' ||
        window.currentUnitId === 'great_war_part2'
      ) {
        const displayTitle = cleanArchivalDrawerTitle(
          source.title,
          source.caption || 'Archival Evidence',
        );
        const rawSrc = source.image || source.src || source.source;
        const sourceImgUrl = rawSrc ? getAssetUrl(rawSrc) : '';
        const sourceText = (source.text || source.content || source.quote || '').trim();
        let contextText = source.source_context || source.context || '';
        let hingeText = source.hinge_question || source.question || '';
        if (
          /\*{0,2}(?:Hinge Question|Discussion Prompt|Discussion Question|Question):\*{0,2}/i.test(
            contextText,
          )
        ) {
          const parts = contextText.split(
            /\*{0,2}(?:Hinge Question|Discussion Prompt|Discussion Question|Question):\*{0,2}/i,
          );
          contextText = parts[0].trim();
          if (!hingeText && parts[1]) {
            hingeText = parts[1].trim();
          }
        }
        const citationText = source.citation || source.provenance || '';

        const sourceEnquiryHtml =
          source.question || source.enquiry_question || source.how_useful_question || source.prompt || (source.model_answer && source.hinge_question ? source.hinge_question : '')
            ? (() => {
              const qPrompt =
                source.question || source.enquiry_question || source.how_useful_question || source.prompt || source.hinge_question;
              return renderSourceEnquiryBox({
                srcObj: source,
                promptText: qPrompt,
                contextVal: contextText,
              });
            })()
            : '';

        const rawMatchedVoicedMp = findMasterpieceByImagePath(sourceImgUrl || source?.image || source?.src);
        const matchedVoicedMp =
          rawMatchedVoicedMp && (!isKs2 || rawMatchedVoicedMp.ks2Safe) ? rawMatchedVoicedMp : null;
        const isSourceArtwork = isPaintingSource(source, displayTitle);
        const sourceSpotlightBtn = matchedVoicedMp
          ? `
                    <button class="btn-source-spotlight-launch btn-art-spotlight-launch" data-action="open-masterpiece" data-source-id="${matchedVoicedMp.id}" title="Open Two-Voice Cinema Story (${matchedVoicedMp.shortTitle})" style="background: linear-gradient(135deg, #0f172a 0%, #1e293b 100%); color: #fef3c7; border: 1px solid rgba(251,191,36,0.55);">
                      <i class="fa-solid ${matchedVoicedMp.kind === 'cartoon' ? 'fa-newspaper' : matchedVoicedMp.kind === 'artefact' ? 'fa-landmark' : 'fa-palette'}" style="color: #fbbf24;"></i>
                      <span>Two-Voice Story (${matchedVoicedMp.duration})</span>
                    </button>
          `
          : isSourceArtwork
            ? `
                    <button class="btn-source-spotlight-launch btn-art-spotlight-launch" data-action="open-masterpiece" data-lesson-id="${lesson.id}" data-source-index="${sIdx}" title="Launch Art Spotlight">
                      <i class="fa-solid fa-palette" style="color: #fbbf24;"></i>
                      <span>Art Spotlight</span>
                    </button>
          `
            : '';

        const standaloneAudioHtml = sourceText
          ? renderAudioPlaybackBar('Read Aloud Primary Source Excerpt', 'source-audio-bar')
          : '';

        const standaloneStudioAttr = source.studio_audio
          ? ` data-studio-source-audio="${String(source.studio_audio).replace(/"/g, '&quot;')}" data-studio-voice-label="${String(source.studio_voice_label || 'Living Archive').replace(/"/g, '&quot;')}"`
          : '';
        const standaloneVoicePill =
          source.studio_audio && shouldRenderVoicePill(source.studio_voice_label, displayTitle)
            ? `<span class="living-archive-voice-pill" style="font-size: 0.67rem; font-weight: 700; color: #0f766e; background: #f0fdfa; border: 1px solid #99f6e4; padding: 2px 7px; border-radius: 999px; white-space: nowrap;">${String(source.studio_voice_label).replace(/</g, '&lt;')}</span>`
            : '';

        const rawDrawerTourLookup = getSourceTourForAsset(sourceImgUrl, source?.id);
        const drawerTourMatch =
          rawDrawerTourLookup &&
          !((rawDrawerTourLookup.mode === 'portrait_audio' || rawDrawerTourLookup.mode === 'cameo_intro') && matchedVoicedMp)
            ? rawDrawerTourLookup
            : null;
        const drawerTourSummaryPill = matchedVoicedMp
          ? `<button type="button" class="no-print" data-action="open-masterpiece" data-source-id="${matchedVoicedMp.id}" onclick="event.preventDefault();" style="font-size: 0.67rem; font-weight: 800; color: #fef3c7; background: #0f172a; border: 1px solid rgba(251,191,36,0.65); padding: 2px 9px; border-radius: 999px; white-space: nowrap; display: inline-flex; align-items: center; gap: 5px; cursor: pointer;"><i class="fa-solid ${matchedVoicedMp.kind === 'cartoon' ? 'fa-newspaper' : matchedVoicedMp.kind === 'artefact' ? 'fa-landmark' : 'fa-palette'}" style="color: #fbbf24; font-size: 0.62rem;"></i> Two-Voice Story (${matchedVoicedMp.duration})</button>`
          : drawerTourMatch
            ? drawerTourMatch.mode === 'written_utility_note'
              ? `<button type="button" class="no-print" onclick="event.preventDefault(); event.stopPropagation(); const det = this.closest('details'); if (det && !det.open) det.open = true; const innerBtn = det ? det.querySelector('.hrh-drawer-utility-btn') : null; window.playWrittenUtilityNote && window.playWrittenUtilityNote('${drawerTourMatch.id}', innerBtn || this);" style="font-size: 0.67rem; font-weight: 800; color: #92400e; background: #fffbeb; border: 1px solid #f59e0b; padding: 2px 8px; border-radius: 999px; white-space: nowrap; display: inline-flex; align-items: center; gap: 4px; cursor: pointer;"><i class="fas fa-headphones" style="font-size: 0.62rem;"></i> Examiner's Provenance Note</button>`
              : `<button type="button" class="no-print" onclick="event.preventDefault(); event.stopPropagation(); window.openSourceTour && window.openSourceTour('${drawerTourMatch.id}');" style="font-size: 0.67rem; font-weight: 800; color: #92400e; background: #fef3c7; border: 1px solid #f59e0b; padding: 2px 8px; border-radius: 999px; white-space: nowrap; display: inline-flex; align-items: center; gap: 4px; cursor: pointer;"><i class="fas fa-headphones" style="font-size: 0.62rem;"></i> Audio Tour</button>`
            : '';

        htmlSources1 += `
          <details class="cme-source-drawer eee-source-drawer archival-drawer gcse-source-container archival-source-box" ${cardIdAttr}${standaloneStudioAttr} style="margin: 6px 0; border: 1px solid #cbd5e1; border-radius: 6px; background: #f8fafc; overflow: hidden; box-shadow: 0 1px 3px rgba(0,0,0,0.02); transition: all 0.25s ease;">
            <summary style="padding: 4px 10px; min-height: 28px; font-weight: 700; cursor: pointer; display: flex; align-items: center; justify-content: space-between; background: #f8fafc; color: #0f172a; list-style: none; user-select: none; transition: background 0.15s ease;">
              <div style="display: flex; align-items: center; gap: 8px; flex-wrap: wrap; min-width: 0; flex: 1; margin-right: 8px;">
                <span class="archival-meta-tag" style="background: #1e40af; color: #ffffff; padding: 2px 6px; border-radius: 3px; font-size: 0.62rem; font-weight: 800; letter-spacing: 0.4px; line-height: 1.2; white-space: nowrap; flex-shrink: 0;">${sLetter ? `SOURCE ${sLetter}` : 'ARCHIVAL EVIDENCE'}</span>
                <span class="archival-drawer-title" style="font-family: var(--font-display, 'Outfit', 'Inter', sans-serif); font-size: 0.84rem; color: #1e293b; font-weight: 700; line-height: 1.35; white-space: normal; overflow-wrap: break-word;">${displayTitle}</span>
                ${standaloneVoicePill}
                ${drawerTourSummaryPill}
              </div>
              <div style="display: inline-flex; align-items: center; gap: 6px; flex-shrink: 0;">
                ${standaloneAudioHtml}
                <span class="drawer-toggle-indicator" style="font-size: 0.68rem; color: #64748b; display: inline-flex; align-items: center; gap: 4px; font-weight: 600; flex-shrink: 0; white-space: nowrap;">
                  <span class="drawer-state-expand">View Source</span><span class="drawer-state-collapse">Close</span> <span class="drawer-caret">&#9660;</span>
                </span>
              </div>
            </summary>
            <div class="eee-source-content" style="padding: 10px 14px; background: #ffffff; border-top: 1px solid #e2e8f0;">
              <div class="no-print hh-source-drawer-actions" style="display: flex; flex-wrap: wrap; align-items: center; justify-content: flex-end; gap: 8px; margin-bottom: 8px;">
                <button type="button" class="hh-src-project-btn" data-action="project-archival-source" title="Project this source full-screen on the whiteboard">
                  <i class="fa-solid fa-expand" aria-hidden="true"></i> <span>Project</span>
                </button>
              </div>
              ${(() => {
                const cleanCit = stripCatalogueShelfmarksForPupil(citationText);
                const cleanCtx = stripCatalogueShelfmarksForPupil(contextText);
                const provStr = String(
                  cleanCit && cleanCtx && !cleanCtx.toLowerCase().includes(cleanCit.toLowerCase())
                    ? `${cleanCit.replace(/[.]+$/, '')}. ${cleanCtx}`
                    : cleanCtx || cleanCit || displayTitle || '',
                ).trim();
                const shortProv = provStr
                  .split(/(?<=[.!?])\s+/)
                  .filter(Boolean)
                  .slice(0, 2)
                  .join(' ')
                  .trim();
                const formattedShortProv = formatKs2SourceProvenanceHtml(
                  typeof window !== 'undefined' && window.formatBold ? window.formatBold(shortProv) : shortProv,
                  isKs2,
                );
                return shortProv
                  ? `<div class="source-top-provenance-strip" style="background: #f8fafc; border: 1px solid #e2e8f0; border-left: 3.5px solid #1e40af; border-radius: 5px; padding: 7px 12px; margin-bottom: 10px; font-size: 0.86rem; color: #334155; line-height: 1.45;"><strong style="color: #0f172a;">${sLetter ? `Source ${sLetter}: ` : isKs2 ? 'Where this clue comes from: ' : 'Provenance: '}</strong>${formattedShortProv}</div>`
                  : '';
              })()}
              ${
                sourceImgUrl
                  ? (() => {
                      const rawSourceTourLookup = getSourceTourForAsset(sourceImgUrl, source?.id);
                      const sourceTour =
                        rawSourceTourLookup &&
                        !((rawSourceTourLookup.mode === 'portrait_audio' || rawSourceTourLookup.mode === 'cameo_intro') && matchedVoicedMp)
                          ? rawSourceTourLookup
                          : null;
                      const imgAction = sourceTour ? 'open-source-tour' : 'open-modal';
                      const tourAttr = sourceTour ? `data-tour-id="${sourceTour.id}"` : '';
                      const tourOverlay = '';
                      const isFuntleySourceC =
                        source?.id === 'iae_l1_src_c' ||
                        String(sourceImgUrl || '').includes('ind_l1_s2_reverberatory_puddling_furnace');
                      const funtleyBtn = isFuntleySourceC
                        ? `<button type="button" class="hh-funtley-cta-btn no-print" data-action="open-funtley-lab" data-tab="film" style="background: linear-gradient(135deg, #9a3412 0%, #d97706 100%); color: #fffbeb; border: 1px solid #fbbf24; border-radius: 999px; padding: 7px 16px; font-size: 0.82rem; font-weight: 700; cursor: pointer; display: inline-flex; align-items: center; gap: 7px; box-shadow: 0 2px 8px rgba(154,52,18,0.28);"><i class="fa-solid fa-fire-flame-curved"></i> Inside Funtley Ironworks, 1784 (Film &amp; Lab)</button>`
                        : '';
                      const tourCtaBtn =
                        sourceTour || funtleyBtn
                          ? `<div style="display: flex; flex-wrap: wrap; justify-content: center; gap: 8px; margin-top: 8px;">${
                              sourceTour
                                ? `<button type="button" class="hh-source-tour-btn-v2" data-action="open-source-tour" data-tour-id="${sourceTour.id}"><i class="fas fa-play-circle"></i> Watch Guided Source Tour (Audio &amp; Pan)</button>`
                                : ''
                            }${funtleyBtn}</div>`
                          : '';
                      return `
                <div style="background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 7px; padding: 10px; text-align: center;">
                  <div style="position: relative; width: 100%; display: flex; justify-content: center;">
                    <img src="${LAZY_IMG_PLACEHOLDER}" data-lazy-src="${sourceImgUrl}" alt="${displayTitle}" loading="lazy" fetchpriority="low" decoding="async" data-action="${imgAction}" ${tourAttr} data-src="${sourceImgUrl}" class="archival-image" style="cursor: ${sourceTour ? 'pointer' : 'zoom-in'}; width: auto; max-width: 100%; max-height: ${isKs2 ? '360px' : '350px'}; object-fit: contain; display: block; border-radius: 6px;">
                    ${tourOverlay}
                  </div>
                  ${tourCtaBtn}
                  ${sourceSpotlightBtn ? `<div style="display: flex; justify-content: center; margin-top: 8px;">${sourceSpotlightBtn}</div>` : ''}
                </div>
                ${
                  sourceText
                    ? `<div style="margin-top: 8px;">${renderArchivalSourceBody(sourceText, source, { maxHeight: '240px', fontSize: '0.94rem', lineHeight: '1.6', padding: '10px 14px', marginBottom: '4px', accentColor: '#1e3a8a' })}</div>`
                    : ''
                }
              `;
                    })()
                  : sourceText
                    ? `${
                        drawerTourMatch && drawerTourMatch.mode === 'written_utility_note'
                          ? (() => {
                              const cleanLbl = String(drawerTourMatch.ctaLabel || "Examiner's Provenance Note").replace(/\s*\(\d+:\d+\)\s*$/, '');
                              const durLbl = drawerTourMatch.durationSec
                                ? ` (${Math.floor(Math.round(drawerTourMatch.durationSec) / 60)}:${String(Math.round(drawerTourMatch.durationSec) % 60).padStart(2, '0')})`
                                : '';
                              return `<div class="p3-pane-header no-print" style="display: flex; justify-content: flex-end; margin-bottom: 8px; padding: 0; background: transparent; border: none;">
                                <button type="button" class="hrh-drawer-utility-btn" onclick="event.stopPropagation(); window.playWrittenUtilityNote && window.playWrittenUtilityNote('${drawerTourMatch.id}', this)" style="display: inline-flex; align-items: center; gap: 6px; padding: 5px 12px; border-radius: 999px; border: 1px solid #f59e0b; background: #fffbeb; color: #92400e; font-size: 0.78rem; font-weight: 700; cursor: pointer; box-shadow: 0 1px 3px rgba(0,0,0,0.06);">
                                  <i class="fa-solid fa-headphones"></i> ${cleanLbl}${durLbl}
                                </button>
                              </div>`;
                            })()
                          : ''
                      }${renderArchivalSourceBody(sourceText, source, { maxHeight: '350px', marginBottom: '4px', accentColor: '#1e3a8a' })}`
                    : ''
              }
              ${
                sourceEnquiryHtml
                  ? `<div class="archival-source-fullwidth-enquiry" style="width: 100%; margin-top: 10px;">${sourceEnquiryHtml}</div>`
                  : hingeText
                    ? `<div class="archival-source-fullwidth-enquiry" style="width: 100%; margin-top: 10px;">${renderSourceEnquiryBox({ srcObj: source, promptText: hingeText, contextVal: contextText })}</div>`
                    : ''
              }
              ${
                !isKs2 && unitId && !String(unitId).startsWith('ks2_') && sLetter
                  ? `<div class="no-print" style="display: flex; flex-wrap: wrap; align-items: center; justify-content: flex-end; gap: 8px; margin-top: 10px; padding-top: 8px; border-top: 1px dashed #e2e8f0;">
                      <button type="button" class="hh-find-similar-btn-v2" data-action="open-cross-archive" data-unit-id="${unitId}" data-source-uid="${unitId}::${Number(window.currentLessonIndex) || 0}::${sLetter}">
                        <i class="fa-solid fa-compass"></i> Find Similar Across History
                      </button>
                    </div>`
                  : ''
              }
            </div>
          </details>
        `;
        return;
      }

      if (unitId === 'edexcel_medicine') {
        const sLetterMatch = (source.title || '').match(/(?:Source|Map|Diagram)\s+([A-Z])/i);
        const sLetter = sLetterMatch ? sLetterMatch[1].toUpperCase() : '';
        const isMap = /map/i.test(source.title);
        const isDiagram = /diagram/i.test(source.title);
        const metaTag = isMap
          ? 'Cartographic Record'
          : isDiagram
            ? 'Historical Diagram'
            : 'Primary Source';
        const displayTitle = source.title
          ? source.title.includes(':')
            ? source.title.split(':').slice(1).join(':').trim()
            : source.title
          : 'Historical Document';
        const prefix = source.title
          ? source.title.split(':')[0].trim()
          : sLetter
            ? `Source ${sLetter}`
            : 'Document';

        htmlSources1 += `
          <div class="archival-source-box accent-amber" style="background: #fffdfa; border: 1px solid #cbd5e1; border-top: 3.5px solid ${isMap ? '#059669' : '#1e3a8a'}; border-radius: 8px; padding: 22px 26px; margin-bottom: 24px; text-align: left; box-shadow: 0 3px 10px rgba(0,0,0,0.04);">
            <div class="archival-source-header" style="display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 10px; padding-bottom: 12px; margin-bottom: 16px; border-bottom: 1px solid #e2e8f0;">
              <div>
                <h4 class="archival-source-title" style="font-family: var(--font-display, 'Outfit', 'Inter', sans-serif); font-size: 1.15rem; font-weight: 700; color: #0f172a; margin: 0; line-height: 1.35;">
                  ${source.title || displayTitle}
                </h4>
              </div>
            </div>
            ${source.image || source.src || source.source
            ? `
              <div class="archival-source-split-layout">
                <div class="archival-source-media-col${isKs2 ? ' ks2-source-media-col' : ''}">
                  <div style="position: relative; width: 100%; display: flex; justify-content: center;">
                    <img src="${getAssetUrl(source.image || source.src || source.source)}" alt="${source.title || 'Source Image'}" loading="lazy" fetchpriority="low" decoding="async" data-action="open-modal" data-src="${getAssetUrl(source.image || source.src || source.source)}" style="cursor: zoom-in; width: auto; max-width: 100%; max-height: ${isKs2 ? '380px' : '280px'}; object-fit: contain; display: block; border-radius: 6px;">
                  </div>
                </div>
                <div class="archival-source-details-col">
                  <div>
                    ${(source.text || source.content || source.quote)
              ? renderArchivalSourceBody((source.text || source.content || source.quote || '').trim(), source, { maxHeight: '280px', fontSize: '1.02rem', lineHeight: '1.65', padding: '12px 16px', marginBottom: '14px', accentColor: '#b45309' })
              : ''
            }
                    ${source.caption
              ? `
                      <div style="font-size: 0.95rem; color: #334155; margin-bottom: 12px; line-height: 1.6; font-style: italic; background: #f8fafc; padding: 12px 16px; border-left: 3px solid #64748b; border-radius: 0 4px 4px 0;">
                        ${source.caption}
                      </div>
                    `
              : ''
            }
                    ${source.context
              ? `
                      <div style="font-size: 0.95rem; color: #1e293b; margin-bottom: 12px; line-height: 1.65; background: rgba(2, 132, 199, 0.06); padding: 14px 18px; border-left: 4px solid #0284c7; border-radius: 0 6px 6px 0;">
                        <strong style="color: #0369a1; display: block; margin-bottom: 5px; font-size: 0.8rem; text-transform: uppercase; letter-spacing: 0.05em;"><span class="archival-meta-tag" style="color: #0284c7; margin-right: 6px;">HISTORICAL CONTEXT</span></strong>
                        ${typeof window !== 'undefined' && window.formatBold ? window.formatBold(source.context) : source.context}
                      </div>
                    `
              : ''
            }
                  </div>
                  ${source.citation || source.provenance
              ? `
                    <div class="archival-citation-footer" style="font-size: 0.8rem; color: #64748b; border-top: 1px solid #e2e8f0; padding-top: 10px; margin-top: auto;">
                      <strong>Provenance:</strong> ${source.citation || source.provenance}
                    </div>
                  `
              : ''
            }
                </div>
              </div>
            `
            : `
              ${(source.text || source.content || source.quote)
              ? renderArchivalSourceBody((source.text || source.content || source.quote || '').trim(), source, { maxHeight: '350px', fontSize: '1.05rem', lineHeight: '1.7', padding: '16px 20px', marginBottom: '14px', accentColor: '#b45309' })
              : ''
            }
              ${source.caption
              ? `
                <div style="font-size: 0.95rem; color: #334155; margin: 12px 0; line-height: 1.6; font-style: italic; background: #f8fafc; padding: 12px 16px; border-left: 3px solid #64748b; border-radius: 0 4px 4px 0;">
                  ${source.caption}
                </div>
              `
              : ''
            }
              ${source.context
              ? `
                <div style="font-size: 0.95rem; color: #1e293b; margin: 14px 0; line-height: 1.65; background: rgba(2, 132, 199, 0.06); padding: 14px 18px; border-left: 4px solid #0284c7; border-radius: 0 6px 6px 0;">
                  <strong style="color: #0369a1; display: block; margin-bottom: 5px; font-size: 0.8rem; text-transform: uppercase; letter-spacing: 0.05em;"><span class="archival-meta-tag" style="color: #0284c7; margin-right: 6px;">HISTORICAL CONTEXT</span></strong>
                  ${typeof window !== 'undefined' && window.formatBold ? window.formatBold(source.context) : source.context}
                </div>
              `
              : ''
            }
              ${source.citation || source.provenance
              ? `
                <div class="archival-citation-footer" style="font-size: 0.8rem; color: #64748b; border-top: 1px solid #e2e8f0; padding-top: 10px; margin-top: 12px;">
                  <strong>Provenance:</strong> ${source.citation || source.provenance}
                </div>
              `
              : ''
            }
            `
          }
            ${source.question || source.hinge_question
            ? `
              <div style="background: #eff6ff; border: 1.5px solid #bfdbfe; border-left: 5px solid #1e40af; padding: 14px 18px; border-radius: 4px; text-align: left; margin-top: 14px; box-shadow: 0 2px 5px rgba(30,58,138,0.06);">
                <p style="margin-bottom: 0; font-family: var(--font-display, 'Outfit', 'Inter', sans-serif); font-size: 1.02rem; color: #1e3a8a; line-height: 1.5; font-weight: 600;">
                  <strong>${source.qNum ? `Q${source.qNum}. ` : ''}${formatQuestion(cleanQuestionText(source.question || source.hinge_question), !source.qNum)}</strong>
                </p>
              </div>
            `
            : ''
          }
          </div>
        `;
        return;
      }

      htmlSources1 += `
            <div class="source-card" ${cardIdAttr} style="background: #ffffff; padding: 15px; border-radius: 8px; border: 1px solid #e2e8f0; margin-bottom: 20px; text-align: center; transition: all 0.3s ease;">
              ${source.title ? `<h4 style="color: var(--primary); margin-top: 0; text-align: left;">${source.title}</h4>` : ''}
              
              ${source.image || source.src || source.source
          ? `
                <div style="display: inline-flex; flex-direction: column; position: relative; max-width: 100%; text-align: left; margin: 15px 0;">
                  <div style="position: relative;">
                    <img src="${getAssetUrl(source.image || source.src || source.source)}" alt="Source Image" loading="lazy" decoding="async" style="max-width: 100%; max-height: 400px; border-radius: 8px; box-shadow: 0 4px 6px rgba(0,0,0,0.1); border: 1px solid #cbd5e1; cursor: zoom-in; display: block;" data-action="open-modal" data-src="${getAssetUrl(source.image || source.src || source.source)}">
                  </div>
                  ${source.caption
            ? `
                    <div class="source-info-panel" style="background: #f8fafc; border: 1px solid #cbd5e1; border-radius: 8px; padding: 15px; font-size: 0.95rem; color: #334155; margin-top: 8px; box-shadow: 0 4px 6px rgba(0,0,0,0.1); position: relative;">
                      <strong style="color: #0f172a; margin-bottom: 5px; display: block;">
                        <i class="fa-solid fa-circle-info" style="color: #10b981; margin-right: 5px;"></i>
                        About this source
                      </strong>
                      ${source.caption}
                    </div>
                  `
            : ''
          }
                </div>
              `
          : source.caption
            ? `
                <div style="text-align: left; margin-top: 15px; font-size: 1.05rem; color: #334155; line-height: 1.5; padding: 15px; background: #f8fafc; border-left: 4px solid #10b981; border-radius: 4px;">
                  ${source.caption}
                </div>
              `
            : ''
        }
              
              ${source.content ? `<div style="text-align: left; margin-top: 10px; font-style: italic; color: #334155; font-size: 1.05rem; line-height: 1.5;">${source.content}</div>` : ''}
              ${source.question
          ? `
                <div class="${qClassAttr}" ${qDataAttr} style="background: #ebf8ff; border-left: 4px solid #3182ce; padding: 15px; border-radius: 0 4px 4px 0; text-align: left; margin-top: 15px;">
                  <p style="margin-bottom: 0; font-size: 1.1rem; color: #1e3a8a;"><strong>${source.qNum ? `Q${source.qNum}. ` : ''}${formatQuestion(source.question, !source.qNum)}</strong></p>
                </div>
              `
          : ''
        }
            </div>
          `;
    });
    htmlSources1 += `</div>`;
  }

  // ==========================================
  // TAB 1: PREPARATION
  // ==========================================
  htmlSources1 += ``;

  if (lesson.primary_source) {
    let rawSrcs = lesson.primary_source.src || lesson.primary_source.image;
    let srcs = rawSrcs ? (Array.isArray(rawSrcs) ? rawSrcs.filter(Boolean) : [rawSrcs]) : [];
    if (unitId === 'great_war') {
      const pTitle = lesson.primary_source.title || 'Primary Archival Source';
      const displayTitle = pTitle.includes(':')
        ? pTitle.split(':').slice(1).join(':').trim()
        : pTitle;
      const prefix = pTitle.includes(':') ? pTitle.split(':')[0].trim() : 'Source A';

      htmlPrimary += `
        <div class="phase-card">
          <div class="archival-source-box accent-amber" style="background: #fffdfa; border: 1px solid #cbd5e1; border-top: 3.5px solid #1e3a8a; border-radius: 8px; padding: 22px 26px; margin-bottom: 24px; text-align: left; box-shadow: 0 3px 10px rgba(0,0,0,0.04);">
            <div class="archival-source-header" style="display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 10px; padding-bottom: 12px; margin-bottom: 16px; border-bottom: 1px solid #e2e8f0;">
              <div>
                <span class="archival-meta-tag" style="display: block; margin-bottom: 4px; color: #1e3a8a; font-size: 0.72rem; font-weight: 700; letter-spacing: 0.09em; text-transform: uppercase;">
                  Primary Archival Evidence · ${prefix}
                </span>
                <h4 class="archival-source-title" style="font-family: var(--font-display, 'Outfit', 'Inter', sans-serif); font-size: 1.2rem; font-weight: 700; color: #0f172a; margin: 0; line-height: 1.35;">
                  ${displayTitle}
                </h4>
              </div>
              <div style="display: flex; align-items: center; gap: 8px;">
                <span class="archival-shelfmark-stamp">${lesson.primary_source.shelfmark || 'IWM ARCHIVES / REF-GW-1914'}</span>
              </div>
            </div>
            ${srcs.length > 0
          ? `
              <div class="archival-source-split-layout">
                <div class="archival-source-media-col">
                  ${srcs.map((src) => `<img src="${getAssetUrl(src)}" alt="${lesson.primary_source.title}" data-action="open-modal" data-src="${getAssetUrl(src)}" style="cursor: zoom-in;">`).join('')}
                </div>
                <div class="archival-source-details-col">
                  <div>
                    ${lesson.primary_source.caption
            ? `
                      <div style="font-size: 0.95rem; color: #334155; margin-bottom: 12px; line-height: 1.6; font-style: italic; background: #f8fafc; padding: 12px 16px; border-left: 3px solid #64748b; border-radius: 0 4px 4px 0;">
                        ${lesson.primary_source.caption}
                      </div>
                    `
            : ''
          }
                    ${lesson.primary_source.context
            ? `
                      <div style="font-size: 0.95rem; color: #1e293b; margin-bottom: 12px; line-height: 1.65; background: rgba(2, 132, 199, 0.06); padding: 14px 18px; border-left: 4px solid #0284c7; border-radius: 0 6px 6px 0;">
                        <strong style="color: #0369a1; display: block; margin-bottom: 5px; font-size: 0.8rem; text-transform: uppercase; letter-spacing: 0.05em;"><span class="archival-meta-tag" style="color: #0284c7; margin-right: 6px;">HISTORICAL CONTEXT</span></strong>
                        ${typeof window !== 'undefined' && window.formatBold ? window.formatBold(lesson.primary_source.context) : lesson.primary_source.context}
                      </div>
                    `
            : ''
          }
                  </div>
                  ${lesson.primary_source.citation || lesson.primary_source.provenance
            ? `
                    <div class="archival-citation-footer" style="font-size: 0.8rem; color: #64748b; border-top: 1px solid #e2e8f0; padding-top: 10px; margin-top: auto;">
                      <strong>Provenance:</strong> ${lesson.primary_source.citation || lesson.primary_source.provenance}
                    </div>
                  `
            : ''
          }
                </div>
              </div>
            `
          : ''
        }
            ${lesson.primary_source.quote ? `<blockquote style="border-left: 4px solid #3b82f6; background: #f8fafc; padding: 14px 18px; margin: 15px 0; border-radius: 0 8px 8px 0; font-style: italic; color: #1e293b; text-align: left; font-size: 1rem; line-height: 1.6;">&ldquo;${lesson.primary_source.quote}&rdquo;</blockquote>` : ''}
            ${lesson.primary_source.citation || lesson.primary_source.provenance
          ? `
              <div class="archival-citation-footer" style="font-size: 0.8rem; color: #64748b; border-top: 1px solid #e2e8f0; padding-top: 10px; margin-top: 14px;">
                <strong>Provenance:</strong> ${lesson.primary_source.citation || lesson.primary_source.provenance}
              </div>
            `
          : ''
        }
            ${lesson.primary_source.question
          ? `
              <div style="background: #eff6ff; border-left: 4px solid #1e40af; padding: 16px 20px; border-radius: 0 6px 6px 0; text-align: left; margin-top: 20px; box-shadow: 0 2px 5px rgba(30,58,138,0.05);">
                <p style="margin-bottom: 0; font-size: 1.05rem; color: #1e3a8a; line-height: 1.5;"><strong>${lesson.primary_source.qNum ? `Q${lesson.primary_source.qNum}. ` : ''}${formatQuestion(lesson.primary_source.question, !lesson.primary_source.qNum)}</strong></p>
              </div>
            `
          : ''
        }
          </div>
        </div>
      `;
    } else {
      htmlPrimary += `
        <div class="phase-card">
          <div class="source-card" style="background: #ffffff; padding: 20px; border-radius: 8px; border: 1px solid #e2e8f0; margin-bottom: 20px; text-align: center;">
            ${srcs.length > 0
          ? `
            <div style="display: flex; flex-wrap: wrap; justify-content: center; gap: 20px; margin-bottom: 15px;">
              ${srcs.map((src) => `<img src="${getAssetUrl(src)}" alt="Source" style="max-height: 500px; max-width: ${srcs.length > 1 ? '45%' : '100%'}; object-fit: contain; border-radius: 4px; box-shadow: 0 4px 6px rgba(0,0,0,0.1);">`).join('')}
            </div>
            `
          : ''
        }
            <div style="font-weight: bold; margin-bottom: 10px; font-size: 1.1rem; color: var(--primary);">${lesson.primary_source.title}</div>
            ${lesson.primary_source.context ? `<div style="color: #64748b; margin-bottom: 12px; font-size: 0.9rem; text-align: left; font-style: italic;"><strong>Context:</strong> ${lesson.primary_source.context}</div>` : ''}
            ${lesson.primary_source.quote ? `<blockquote style="border-left: 4px solid #3b82f6; background: #f8fafc; padding: 14px 18px; margin: 15px 0; border-radius: 0 8px 8px 0; font-style: italic; color: #1e293b; text-align: left; font-size: 1rem; line-height: 1.6;">&ldquo;${lesson.primary_source.quote}&rdquo;</blockquote>` : ''}
            ${lesson.primary_source.caption ? `<div style="color: #475569; margin-bottom: 15px; font-size: 0.95rem; text-align: left;">${lesson.primary_source.caption}</div>` : ''}
            ${lesson.primary_source.question
          ? `
              <div style="background: #ebf8ff; border-left: 4px solid #3182ce; padding: 15px; border-radius: 0 4px 4px 0; text-align: left; margin-top: 20px;">
                <p style="margin-bottom: 0; font-size: 1.1rem; color: #1e3a8a;"><strong>${lesson.primary_source.qNum ? `Q${lesson.primary_source.qNum}. ` : ''}${formatQuestion(lesson.primary_source.question, !lesson.primary_source.qNum)}</strong></p>
              </div>
            `
          : ''
        }
          </div>
        </div>
      `;
    }
  }

  const isMedicineUnit =
    (typeof window !== 'undefined' &&
      (window.currentUnitId === 'edexcel_medicine' || window.currentUnitId === 'crime_punishment')) ||
    (lesson.id && /^lesson_[1-5]_\d+$/.test(lesson.id));
  if (
    !isMedicineUnit &&
    lesson.starters &&
    lesson.starters.length > 0 &&
    typeof lesson.starters[0] === 'object' &&
    lesson.starters[0].source
  ) {
    htmlPrimary += `
          <div style="background: #ffffff; border: 1.5px solid #e2e8f0; border-radius: 8px; margin-bottom: 20px; overflow: hidden; box-shadow: 0 2px 4px rgba(0,0,0,0.05);">
            <div style="padding: 15px 20px; background: linear-gradient(to right, #1e3a8a, #3b82f6); color: white; font-weight: bold; font-size: 1.2rem; display: flex; align-items: center;">
              <i class="fa-solid fa-image" style="margin-right: 10px;"></i> Historical Sources: Think & Wonder
            </div>
            <div style="padding: 20px; display: grid; grid-template-columns: 1fr 1fr; gap: 20px; align-items: start;">
        `;
    lesson.starters.forEach((starter, index) => {
      htmlPrimary += `
              <div style="display: flex; flex-direction: column; background: #f8fafc; border: 1px solid #cbd5e1; border-radius: 6px; padding: 15px; height: 100%;">
                <h4 style="margin: 0 0 15px 0; color: #0f172a; font-size: 1.1rem; border-bottom: 2px solid #3b82f6; padding-bottom: 5px;">Source ${String.fromCharCode(65 + index)}: ${starter.title}</h4>
                <div style="width: 100%; height: 250px; background-color: #000; border-radius: 4px; overflow: hidden; margin-bottom: 15px; display: flex; justify-content: center; align-items: center;">
                  <img src="${getAssetUrl(starter.source || starter.src || starter.image)}" style="max-width: 100%; max-height: 100%; object-fit: contain; cursor: zoom-in;" data-action="open-modal" data-src="${getAssetUrl(starter.source || starter.src || starter.image)}">
                </div>
                <div style="font-size: 0.95rem; color: #475569; margin-bottom: 15px; font-style: italic;">
                  ${starter.caption}
                </div>
                <div style="background: #eff6ff; border-left: 4px solid #3b82f6; padding: 12px; border-radius: 0 4px 4px 0; margin-top: auto;">
                  <div style="font-weight: 700; color: #1e40af; margin-bottom: 5px; font-size: 0.95rem;"><i class="fa-solid fa-lightbulb" style="color: #fbbf24; margin-right: 5px;"></i> Think & Wonder</div>
                  <div style="font-size: 0.95rem; color: #1e40af;">${starter.think_wonder}</div>
                </div>
              </div>
          `;
    });
    htmlPrimary += `
            </div>
          </div>
        `;
  }

  if (lesson.utility_starters && lesson.utility_starters.sources) {
    htmlPrimary += `
          <div style="background: #ffffff; border: 1.5px solid #e2e8f0; border-radius: 8px; margin-bottom: 20px; overflow: hidden; box-shadow: 0 2px 4px rgba(0,0,0,0.05);">
            <div style="padding: 15px 20px; background: linear-gradient(to right, #475569, #334155); color: white; font-weight: bold; font-size: 1.2rem; display: flex; align-items: center;">
              <i class="fa-solid fa-scale-balanced" style="margin-right: 10px;"></i> Historical Sources: Utility
            </div>
            <div class="utility-sources-grid">
        `;
    lesson.utility_starters.sources.forEach((source, index) => {
      let sourceContentHtml = '';
      if (source.type === 'written') {
        sourceContentHtml = `
               <div class="utility-source-written">
                 <i class="fa-solid fa-quote-left" style="color: #facc15; font-size: 1.5rem; margin-bottom: 10px; display: block;"></i>
                 ${source.content}
               </div>
             `;
      } else {
        const utilSourceSrc = getAssetUrl(source.image || source.source || source.src);
        sourceContentHtml = `
                <div class="utility-source-visual">
                  <img class="utility-source-img" src="${utilSourceSrc}" alt="${source.title || 'Historical Source'}" data-action="open-modal" data-src="${utilSourceSrc}">
                </div>
                ${source.caption ? `<div style="font-size: 0.95rem; color: #475569; margin-bottom: 15px; font-style: italic;">${source.caption}</div>` : ''}
             `;
      }

      htmlPrimary += `
              <div class="utility-source-card">
                <h4 class="utility-source-title">${source.title}</h4>
                ${sourceContentHtml}
                
                <details style="background: #f1f5f9; border-left: 4px solid #64748b; border-radius: 0 4px 4px 0; margin-top: auto; overflow: hidden;">
                  <summary style="padding: 12px; cursor: pointer; font-weight: 700; color: #334155; font-size: 0.95rem; list-style: none; display: flex; align-items: center;">
                    <i class="fa-solid fa-key" style="color: #fbbf24; margin-right: 8px;"></i> Reveal Provenance Clue
                  </summary>
                  <div style="padding: 0 12px 12px 12px; font-size: 0.95rem; color: #475569; border-top: 1px dashed #cbd5e1; margin-top: 4px; padding-top: 8px;">
                    ${source.provenance_clue}
                  </div>
                </details>
              </div>
          `;
    });
    htmlPrimary += `
            </div>
            <div style="padding: 15px 20px; background: #f8fafc; border-top: 1px solid #e2e8f0; text-align: center;">
              <h3 style="margin: 0; color: #0f172a; font-size: 1.15rem; font-family: var(--font-display, 'Outfit', 'Inter', sans-serif);">
                How useful are Sources A and B for an enquiry into ${lesson.utility_starters.enquiry}? (8 marks)
              </h3>
            </div>
          </div>
        `;
  }

  return { htmlSources1, htmlPrimary };
}

export function createLessonInlineSourceDrawerRenderer({
  lesson,
  unitId,
  isKs2,
  isKs3,
  renderSourceEnquiryBox,
}) {
  const renderedSourceKeys = new Set();
  let sequentialSourceCounter = 0;

  return function renderBlockArchivalSources(block, index, stageNum) {
      const renderSingleArchivalSource = (rawSource) => {
        if (!rawSource) return '';
        const rawImgSrc =
          (typeof rawSource.image === 'string' &&
            rawSource.image.trim() &&
            rawSource.image !== 'undefined'
            ? rawSource.image.trim()
            : '') ||
          (typeof rawSource.src === 'string' &&
            rawSource.src.trim() &&
            rawSource.src !== 'undefined'
            ? rawSource.src.trim()
            : '') ||
          (typeof rawSource.source === 'string' &&
            rawSource.source.trim() &&
            rawSource.source !== 'undefined'
            ? rawSource.source.trim()
            : '') ||
          '';

        const sourceText = (rawSource.content || rawSource.text || rawSource.quote || '').trim();
        const hasImage = Boolean(rawImgSrc);

        const isWrittenSource =
          rawSource.type === 'written' || rawSource.type === 'text' || (!hasImage && Boolean(sourceText)) || !hasImage;

        getSourceMatchKeys(rawSource).forEach((k) => renderedSourceKeys.add(k));
        const bLetterMatch = (rawSource.title || '').match(/(?:Source|Map|Diagram)\s+([A-Z0-9]+)/i);
        const autoLetter = String.fromCharCode(65 + sequentialSourceCounter);
        sequentialSourceCounter += 1;
        const bLetter = bLetterMatch
          ? bLetterMatch[1].toUpperCase()
          : rawSource.letter
            ? String(rawSource.letter).toUpperCase()
            : autoLetter;
        renderedSourceKeys.add(`letter:${bLetter}`);

        const isInteractiveSourceUnit =
          isGCSEInteractiveUnit(window.currentUnitId || unitId) || isKs3 || isKs2;
        const bCardIdAttr =
          bLetter && isInteractiveSourceUnit
            ? `id="source-card-${bLetter}" data-source-letter="${bLetter}"`
            : '';
        const bQClassAttr =
          bLetter && isInteractiveSourceUnit ? 'source-inquiry-box source-inquiry-interactive' : '';
        const bQDataAttr =
          bLetter && isInteractiveSourceUnit
            ? `data-target-source="${bLetter}" title="Hover or click to highlight Source ${bLetter}"`
            : '';

        const sourceTitle =
          rawSource.title ||
          rawSource.caption ||
          (bLetter ? `Source ${bLetter}: Archival Record` : '');
        const sourceAudioBtnHtml =
          Boolean(sourceText) && !(rawSource && rawSource.perspective_pair)
            ? renderAudioPlaybackBar('Read Aloud Primary Source Excerpt', 'source-audio-bar')
            : '';

        const sourceHeaderHtml = sourceTitle
          ? `
            <div class="archival-source-header" style="display: flex; justify-content: space-between; align-items: flex-start; gap: 8px; padding-bottom: 8px; margin-bottom: 12px; border-bottom: 1px solid #e2e8f0;">
              <h4 class="archival-source-title" style="margin: 0; font-family: var(--font-display, 'Outfit', 'Inter', sans-serif); font-size: 1.12rem; font-weight: 700; color: #0f172a;">${sourceTitle}</h4>
              ${sourceAudioBtnHtml}
            </div>
          `
          : isWrittenSource && sourceAudioBtnHtml
            ? `
            <div class="archival-source-header" style="display: flex; justify-content: flex-end;">
              ${sourceAudioBtnHtml}
            </div>
          `
            : '';

        let rawContextVal = rawSource.source_context || rawSource.context || '';
        let cleanContextVal = rawContextVal;
        if (
          /\*{0,2}(?:Hinge Question|Discussion Prompt|Discussion Question|Question):\*{0,2}/i.test(
            cleanContextVal,
          )
        ) {
          const parts = cleanContextVal.split(
            /\*{0,2}(?:Hinge Question|Discussion Prompt|Discussion Question|Question):\*{0,2}/i,
          );
          cleanContextVal = parts[0].trim();
          if (
            !rawSource.hinge_question &&
            !rawSource.question &&
            !rawSource.source_question &&
            parts[1]
          ) {
            rawSource.hinge_question = parts[1].trim();
          }
        }

        const displayTitleForStrip = cleanArchivalDrawerTitle(
          rawSource.title,
          rawSource.caption || 'Archival Primary Record',
        );

        // Build clean 1–2 sentence Edexcel-style Top Provenance & Context Strip (zero repeated titles or spoilers)
        const buildTopProvenanceStripHtml = () => {
          const provRaw = stripCatalogueShelfmarksForPupil(
            String(rawSource.provenance || rawSource.citation || rawSource.attribution || '').trim(),
          );
          const ctxRaw = stripCatalogueShelfmarksForPupil(
            String(cleanContextVal || rawSource.intro || rawSource.caption || '')
              .replace(/\s+/g, ' ')
              .trim(),
          );

          const takeTwoSentences = (s) => {
            if (!s) return '';
            return String(s)
              .trim()
              .split(/(?<=[.!?])\s+/)
              .filter(Boolean)
              .slice(0, 2)
              .join(' ')
              .trim();
          };

          const norm = (s) =>
            String(s || '')
              .toLowerCase()
              .replace(/[^a-z0-9]+/g, ' ')
              .trim();
          const titleNorm = norm(displayTitleForStrip);
          const provNorm = norm(provRaw);
          const ctxTwo = takeTwoSentences(ctxRaw);
          const ctxNorm = norm(ctxTwo);

          let combined = '';
          if (provRaw && provNorm !== titleNorm) {
            combined = provRaw.replace(/[.]+$/, '') + '.';
            if (
              ctxTwo &&
              ctxNorm !== titleNorm &&
              ctxNorm !== provNorm &&
              !ctxNorm.includes(provNorm) &&
              !provNorm.includes(ctxNorm)
            ) {
              const firstCtxSentence = (ctxTwo.split(/(?<=[.!?])\s+/).filter(Boolean)[0] || ctxTwo).trim();
              if (combined.length + firstCtxSentence.length <= 280) {
                combined = `${combined} ${firstCtxSentence}`;
              }
            }
          } else if (ctxTwo && ctxNorm !== titleNorm) {
            combined = ctxTwo;
          } else if (provRaw) {
            combined = provRaw;
          } else if (displayTitleForStrip) {
            combined = displayTitleForStrip;
          }

          if (!combined) return '';
          const fmtProv = formatKs2SourceProvenanceHtml(
            typeof window !== 'undefined' && window.formatBold
              ? window.formatBold(combined)
              : combined,
            isKs2,
          );
          return `
            <div class="source-top-provenance-strip" style="background: #f8fafc; border: 1px solid #e2e8f0; border-left: 3.5px solid #1e40af; border-radius: 5px; padding: 7px 12px; margin-bottom: 10px; font-size: 0.86rem; color: #334155; line-height: 1.45;">
              <strong style="color: #0f172a;">${bLetter ? `Source ${bLetter}: ` : isKs2 ? 'Where this clue comes from: ' : 'Provenance: '}</strong>${fmtProv}
            </div>
          `;
        };

        // Single Enquiry Question + Reveal Answer (1 natural 1–2 sentence answer across all 26 units)
        const utilityObj = rawSource.utility_enquiry || rawSource.utilityEnquiry;
        const resolvedSingleQuestion =
          rawSource.question ||
          rawSource.enquiry_question ||
          rawSource.how_useful_question ||
          (utilityObj && (utilityObj.question || utilityObj.prompt || utilityObj.enquiry)) ||
          rawSource.hinge_question ||
          rawSource.source_question ||
          '';

        const singleEnquiryHtml = resolvedSingleQuestion
          ? `<div class="archival-source-fullwidth-enquiry" style="width: 100%; margin-top: 10px;">${renderSourceEnquiryBox({
              srcObj: rawSource,
              promptText: resolvedSingleQuestion,
              contextVal: cleanContextVal,
            })}</div>`
          : '';

        const ppObj =
          rawSource &&
          rawSource.perspective_pair &&
          typeof rawSource.perspective_pair === 'object' &&
          rawSource.perspective_pair.side_a &&
          rawSource.perspective_pair.side_b
            ? rawSource.perspective_pair
            : null;
        const hasPerspectivePair = Boolean(ppObj);

        let sourceBodyHtml = '';
        if (hasPerspectivePair) {
          const cleanSideImg = (obj) => {
            if (!obj || typeof obj !== 'object') return '';
            const cand = obj.image || obj.src || '';
            return typeof cand === 'string' &&
              cand.trim() &&
              cand.trim() !== 'undefined' &&
              cand.trim() !== 'null'
              ? cand.trim()
              : '';
          };
          const sideARawImg = cleanSideImg(ppObj.side_a);
          const sideBRawImg = cleanSideImg(ppObj.side_b);
          const sideAImgUrl = sideARawImg ? getAssetUrl(sideARawImg) : '';
          const sideBImgUrl = sideBRawImg ? getAssetUrl(sideBRawImg) : '';
          const rawSourceImgUrl = rawImgSrc ? getAssetUrl(rawImgSrc) : '';
          const hasDistinctSharedImg = Boolean(
            rawSourceImgUrl &&
              rawSourceImgUrl !== sideAImgUrl &&
              rawSourceImgUrl !== sideBImgUrl,
          );

          const renderPerspectiveSideCard = (side, sideSlot) => {
            if (!side || typeof side !== 'object') return '';
            const actorBadge = side.actor_badge || side.actor || '';
            const sideDate = side.date || '';
            const sideTitle = side.title || '';
            const sideText = String(side.text || side.content || '').trim();
            const rawType = String(side.text_type || 'summary').trim().toLowerCase();
            const isVerbatim = rawType === 'verbatim' || rawType === 'primary_extract';
            const typeLabel = isVerbatim ? 'Extract' : 'Summary of stated position';
            const sideProv = side.provenance || side.citation || '';
            const sRawImg = cleanSideImg(side);
            const sImgUrl = sRawImg ? getAssetUrl(sRawImg) : '';
            const sAlt =
              side.image_alt || sideTitle || actorBadge || 'Historical perspective archive plate';

            return `
              <article class="perspective-pair-card perspective-${sideSlot}">
                <div class="perspective-card-meta-row">
                  <div class="perspective-card-meta-left">
                    ${actorBadge ? `<span class="perspective-actor-badge">${escHtmlSafe(actorBadge)}</span>` : ''}
                    ${sideDate ? `<span class="perspective-date-badge">${escHtmlSafe(sideDate)}</span>` : ''}
                  </div>
                  <span class="perspective-type-badge ${isVerbatim ? 'is-verbatim' : 'is-summary'}">${typeLabel}</span>
                </div>
                ${sideTitle ? `<h5 class="perspective-card-title">${escHtmlSafe(sideTitle)}</h5>` : ''}
                ${
                  sImgUrl
                    ? (() => {
                        const pSideTour = getSourceTourForAsset(sImgUrl, side.id || rawSource?.id);
                        return `
                  <div class="perspective-card-thumb-wrap" style="position: relative; display: flex; flex-direction: column; align-items: center;">
                    <img src="${sImgUrl}" alt="${escAttrSafe(sAlt)}" loading="lazy" fetchpriority="low" decoding="async" class="archival-image perspective-card-thumb" data-action="${pSideTour ? 'open-source-tour' : 'open-modal'}" ${pSideTour ? `data-tour-id="${pSideTour.id}"` : ''} data-src="${sImgUrl}" />
                    ${side.image_caption ? `<div class="perspective-card-thumb-cap" style="margin-top: 6px; font-size: 0.74rem; line-height: 1.35; color: #475569; text-align: center; font-style: italic;">${escHtmlSafe(side.image_caption)}</div>` : ''}
                    ${pSideTour ? `<div style="margin-top: 6px; text-align: center;"><button type="button" data-action="open-source-tour" data-tour-id="${pSideTour.id}" style="background: linear-gradient(135deg, #0f172a 0%, #1e3a8a 100%); color: #fef3c7; border: 1px solid #f59e0b; border-radius: 999px; padding: 5px 12px; font-size: 0.76rem; font-weight: 700; cursor: pointer; display: inline-flex; align-items: center; gap: 6px;"><i class="fas fa-headphones"></i> Guided Audio Tour</button></div>` : ''}
                  </div>
                `;
                      })()
                    : ''
                }
                ${
                  sideText
                    ? `<div class="perspective-card-text ${isVerbatim ? 'is-verbatim' : 'is-summary'}">${typeof formatBold === 'function' ? formatBold(escHtmlSafe(sideText)) : escHtmlSafe(sideText)}</div>`
                    : ''
                }
                ${
                  sideProv
                    ? `<div class="perspective-card-provenance"><span class="perspective-prov-label">Provenance:</span> ${escHtmlSafe(sideProv)}</div>`
                    : ''
                }
              </article>
            `;
          };

          const sharedMediaTour = hasDistinctSharedImg
            ? getSourceTourForAsset(rawSourceImgUrl, rawSource?.id)
            : null;
          const sharedMediaHtml = hasDistinctSharedImg
            ? `
              <div class="perspective-shared-media">
                <div class="perspective-shared-img-wrap">
                  <img src="${rawSourceImgUrl}" alt="${escAttrSafe(rawSource.image_alt || sourceTitle || 'Historical Source')}" loading="lazy" fetchpriority="low" decoding="async" class="archival-image perspective-shared-img" data-action="${sharedMediaTour ? 'open-source-tour' : 'open-modal'}" ${sharedMediaTour ? `data-tour-id="${sharedMediaTour.id}"` : ''} data-src="${rawSourceImgUrl}" />
                  ${sharedMediaTour ? `<button type="button" class="hh-source-tour-btn-v2 perspective-shared-tour-btn" data-action="open-source-tour" data-tour-id="${sharedMediaTour.id}"><i class="fas fa-headphones" aria-hidden="true"></i> <span>Watch Guided Source Tour</span></button>` : ''}
                </div>
              </div>
            `
            : '';

          const topFramingHtml = ppObj.framing_note
            ? `
              <div class="source-top-provenance-strip" style="background: #f8fafc; border: 1px solid #e2e8f0; border-left: 3.5px solid #1e40af; border-radius: 5px; padding: 7px 12px; margin-bottom: 10px; font-size: 0.86rem; color: #334155; line-height: 1.45;">
                <strong style="color: #0f172a;">${bLetter ? `Source ${bLetter}: ` : 'Historical Framing: '}</strong>${typeof formatBold === 'function' ? formatBold(escHtmlSafe(ppObj.framing_note)) : escHtmlSafe(ppObj.framing_note)}
              </div>
            `
            : buildTopProvenanceStripHtml();

          sourceBodyHtml = `
            <div class="perspective-pair-container">
              ${topFramingHtml}
              ${sharedMediaHtml}
              <div class="perspective-pair-grid">
                ${renderPerspectiveSideCard(ppObj.side_a, 'side-a')}
                ${renderPerspectiveSideCard(ppObj.side_b, 'side-b')}
              </div>
              ${singleEnquiryHtml}
            </div>
          `;
        } else if (isWrittenSource) {
          sourceBodyHtml = `
            ${buildTopProvenanceStripHtml()}
            ${
              sourceText
                ? renderArchivalSourceBody(sourceText, rawSource, {
                    maxHeight: '350px',
                    marginBottom: '4px',
                    accentColor: '#1e3a8a',
                  })
                : ''
            }
            ${singleEnquiryHtml}
          `;
        } else {
          const rawSourceImgUrl = getAssetUrl(rawImgSrc);
          const rawMatchedExamMp = findMasterpieceByImagePath(rawSourceImgUrl || rawSource?.image || rawSource?.src);
          const matchedExamMp =
            rawMatchedExamMp && (!isKs2 || rawMatchedExamMp.ks2Safe) ? rawMatchedExamMp : null;
          const isExamSrcArtwork = isPaintingSource(rawSource, sourceTitle);
          const rawSourceTourPrecheck = getSourceTourForAsset(rawSourceImgUrl, rawSource?.id);
          const hasBespokeSourceTour = Boolean(
            rawSourceTourPrecheck &&
            !((rawSourceTourPrecheck.mode === 'portrait_audio' || rawSourceTourPrecheck.mode === 'cameo_intro') && matchedExamMp),
          );
          const examSpotlightBtn = matchedExamMp
            ? `
                <div style="display: flex; justify-content: center; margin-top: 8px;">
                  <button class="btn-source-spotlight-launch btn-art-spotlight-launch" data-action="open-masterpiece" data-source-id="${matchedExamMp.id}" title="Open Two-Voice Cinema Story (${matchedExamMp.shortTitle})" style="background: linear-gradient(135deg, #0f172a 0%, #1e293b 100%); color: #fef3c7; border: 1px solid rgba(251,191,36,0.55);">
                    <i class="fa-solid ${matchedExamMp.kind === 'cartoon' ? 'fa-newspaper' : matchedExamMp.kind === 'artefact' ? 'fa-landmark' : 'fa-palette'}" style="color: #fbbf24;"></i>
                    <span>Two-Voice Story (${matchedExamMp.duration})</span>
                  </button>
                </div>
            `
            : isExamSrcArtwork && !hasBespokeSourceTour
              ? `
                <div style="display: flex; justify-content: center; margin-top: 8px;">
                  <button class="btn-source-spotlight-launch btn-art-spotlight-launch" data-action="open-masterpiece" data-src="${rawSourceImgUrl}" data-title="${sourceTitle || 'Historical Artwork'}" data-caption="${rawSource.caption || ''}" title="Launch Art Spotlight">
                    <i class="fa-solid fa-palette" style="color: #fbbf24;"></i>
                    <span>Art Spotlight</span>
                  </button>
                </div>
            `
              : '';

          let mediaCleanHtml = '';
          if (Array.isArray(rawSource.plates) && rawSource.plates.length > 0) {
            mediaCleanHtml = `
              <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(240px, 1fr)); gap: 12px; margin-bottom: 6px;">
                ${rawSource.plates
                  .map((plate, pIdx) => {
                    const plateImgUrl = getAssetUrl(plate.image || plate.src);
                    return `
                      <div class="archival-plate-card" style="background: #f8fafc; border: 1px solid #cbd5e1; border-radius: 6px; padding: 10px; text-align: center;">
                        <div style="font-size: 0.65rem; font-weight: 800; color: #1e40af; letter-spacing: 0.5px; margin-bottom: 6px; text-transform: uppercase;">
                          ${plate.label || `PLATE ${pIdx + 1}`}
                        </div>
                        <div style="display: flex; justify-content: center;">
                          <img src="${plateImgUrl}" alt="${plate.title || `Plate ${pIdx + 1}`}" loading="lazy" fetchpriority="low" decoding="async" data-action="open-modal" data-src="${plateImgUrl}" style="cursor: zoom-in; width: auto; max-width: 100%; max-height: 240px; object-fit: contain; display: block; border-radius: 4px;">
                        </div>
                      </div>
                    `;
                  })
                  .join('')}
              </div>
            `;
          } else {
            const rawSourceTourLookup = getSourceTourForAsset(rawSourceImgUrl, rawSource?.id);
            const rawSourceTour =
              rawSourceTourLookup &&
              !((rawSourceTourLookup.mode === 'portrait_audio' || rawSourceTourLookup.mode === 'cameo_intro') && matchedExamMp)
                ? rawSourceTourLookup
                : null;
            const rawImgAction = rawSourceTour ? 'open-source-tour' : 'open-modal';
            const rawTourAttr = rawSourceTour ? `data-tour-id="${rawSourceTour.id}"` : '';
            const rawTourOverlay = '';
            const isRawFuntleySourceC =
              rawSource?.id === 'iae_l1_src_c' ||
              String(rawSourceImgUrl || '').includes('ind_l1_s2_reverberatory_puddling_furnace');
            const rawFuntleyBtn = isRawFuntleySourceC
              ? `<button type="button" class="hh-funtley-cta-btn no-print" data-action="open-funtley-lab" data-tab="film" style="background: linear-gradient(135deg, #9a3412 0%, #d97706 100%); color: #fffbeb; border: 1px solid #fbbf24; border-radius: 999px; padding: 7px 16px; font-size: 0.82rem; font-weight: 700; cursor: pointer; display: inline-flex; align-items: center; gap: 7px; box-shadow: 0 2px 8px rgba(154,52,18,0.28);"><i class="fa-solid fa-fire-flame-curved"></i> Inside Funtley Ironworks, 1784 (Film &amp; Lab)</button>`
              : '';
            const rawTourCtaBtn =
              rawSourceTour || rawFuntleyBtn
                ? `<div style="display: flex; flex-wrap: wrap; justify-content: center; gap: 8px; margin-top: 8px;">${
                    rawSourceTour
                      ? `<button type="button" class="hh-source-tour-btn-v2" data-action="open-source-tour" data-tour-id="${rawSourceTour.id}"><i class="fas fa-play-circle"></i> Watch Guided Source Tour (Audio &amp; Pan)</button>`
                      : ''
                  }${rawFuntleyBtn}</div>`
                : '';
            mediaCleanHtml = `
              <div style="background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 7px; padding: 10px; text-align: center;">
                <div style="position: relative; width: 100%; display: flex; justify-content: center;">
                  <img src="${LAZY_IMG_PLACEHOLDER}" data-lazy-src="${rawSourceImgUrl}" alt="${sourceTitle || 'Source'}" loading="lazy" fetchpriority="low" decoding="async" data-action="${rawImgAction}" ${rawTourAttr} data-src="${rawSourceImgUrl}" ${rawSource.default_zoom || rawSource.defaultZoom || (rawSourceImgUrl && rawSourceImgUrl.includes('vesalius_fabrica_frontispiece')) ? `data-default-zoom="${rawSource.default_zoom || rawSource.defaultZoom || '2x'}"` : ''} class="archival-image" style="cursor: ${rawSourceTour ? 'pointer' : 'zoom-in'}; width: auto; max-width: 100%; max-height: ${isKs2 ? '360px' : '350px'}; object-fit: contain; display: block; border-radius: 6px;">
                  ${rawTourOverlay}
                </div>
                ${rawTourCtaBtn}
                ${examSpotlightBtn}
              </div>
            `;
          }

          const isMedPaper1ProvClue =
            (unitId === 'edexcel_medicine' ||
              window.currentUnitId === 'edexcel_medicine' ||
              unitId === 'crime_punishment' ||
              window.currentUnitId === 'crime_punishment') &&
            Boolean(rawSource.provenance_clue);

          sourceBodyHtml = `
            ${buildTopProvenanceStripHtml()}
            ${mediaCleanHtml}
            ${
              sourceText
                ? `<div style="margin-top: 8px;">${renderArchivalSourceBody(sourceText, rawSource, {
                    maxHeight: '240px',
                    fontSize: '0.94rem',
                    lineHeight: '1.6',
                    padding: '10px 14px',
                    marginBottom: '4px',
                    accentColor: '#1e3a8a',
                  })}</div>`
                : ''
            }
            ${
              isMedPaper1ProvClue
                ? `
              <div style="background: #f0fdf4; border: 1px solid #bbf7d0; border-radius: 6px; padding: 8px 12px; margin-top: 8px; font-size: 0.86rem; color: #15803d;">
                <strong style="color: #166534;">Provenance Clue:</strong> ${typeof window !== 'undefined' && window.formatBold ? window.formatBold(rawSource.provenance_clue) : rawSource.provenance_clue}
              </div>
            `
                : ''
            }
            ${singleEnquiryHtml}
          `;
        }

        const isAccordionUnit = true;

        if (isAccordionUnit) {
          const sLetter = bLetter;
          const displayTitle = cleanArchivalDrawerTitle(
            rawSource.title,
            rawSource.caption || 'Archival Primary Record',
          );

          const drawerPillLabel = hasPerspectivePair
            ? sLetter
              ? `SOURCE ${sLetter} \u00b7 COMPETING PERSPECTIVES`
              : 'COMPETING PERSPECTIVES'
            : sLetter
              ? `SOURCE ${sLetter}`
              : 'ARCHIVAL EVIDENCE';

          const studioSrcAudioAttr = rawSource.studio_audio
            ? ` data-studio-source-audio="${String(rawSource.studio_audio).replace(/"/g, '&quot;')}" data-studio-voice-label="${String(rawSource.studio_voice_label || 'Living Archive').replace(/"/g, '&quot;')}"`
            : '';
          const studioSrcVoicePill =
            rawSource.studio_audio && shouldRenderVoicePill(rawSource.studio_voice_label, displayTitle)
              ? `<span class="living-archive-voice-pill" style="font-size: 0.67rem; font-weight: 700; color: #0f766e; background: #f0fdfa; border: 1px solid #99f6e4; padding: 2px 7px; border-radius: 999px; white-space: nowrap;">${String(rawSource.studio_voice_label).replace(/</g, '&lt;')}</span>`
              : '';

          const rawDrawerMp = findMasterpieceByImagePath(rawSource?.image || rawSource?.src || '');
          const drawerMatchedMp = rawDrawerMp && (!isKs2 || rawDrawerMp.ks2Safe) ? rawDrawerMp : null;
          const rawDrawerTourLookup = getSourceTourForAsset(rawSource?.image || rawSource?.src || '', rawSource?.id);
          const rawDrawerTourMatch =
            rawDrawerTourLookup &&
            !((rawDrawerTourLookup.mode === 'portrait_audio' || rawDrawerTourLookup.mode === 'cameo_intro') && drawerMatchedMp)
              ? rawDrawerTourLookup
              : null;
          const rawDrawerTourPill = rawDrawerTourMatch
            ? `<button type="button" class="no-print hh-source-tour-pill-btn" data-action="open-source-tour" data-tour-id="${escAttrSafe(rawDrawerTourMatch.id)}" onclick="event.preventDefault();" title="Launch Guided Source Tour (Audio &amp; Pan)" style="font-size: 0.67rem; font-weight: 800; color: #92400e; background: #fef3c7; border: 1px solid #f59e0b; padding: 2px 8px; border-radius: 999px; white-space: nowrap; display: inline-flex; align-items: center; gap: 4px; cursor: pointer;"><i class="fas fa-headphones" style="font-size: 0.62rem;"></i> Audio Tour</button>`
            : '';
          const isSummaryFuntleyC =
            rawSource?.id === 'iae_l1_src_c' ||
            String(rawSource?.image || rawSource?.src || '').includes('ind_l1_s2_reverberatory_puddling_furnace');
          const rawDrawerFuntleyPill = isSummaryFuntleyC
            ? `<button type="button" class="no-print" data-action="open-funtley-lab" data-tab="film" onclick="event.preventDefault();" style="font-size: 0.67rem; font-weight: 800; color: #fffbeb; background: linear-gradient(135deg, #9a3412 0%, #d97706 100%); border: 1px solid #fbbf24; padding: 2px 8px; border-radius: 999px; white-space: nowrap; display: inline-flex; align-items: center; gap: 4px; cursor: pointer;"><i class="fa-solid fa-fire-flame-curved" style="font-size: 0.62rem;"></i> Film &amp; Lab</button>`
            : '';

          return `
            <details class="cme-source-drawer medicine-source-drawer eee-source-drawer weimar-source-drawer usa-source-drawer cold-war-source-drawer gcse-source-drawer archival-drawer gcse-source-container archival-source-box${hasPerspectivePair ? ' has-perspective-pair' : ''}" ${bCardIdAttr}${studioSrcAudioAttr} style="margin: 5px 0 0 0; border: 1px solid #cbd5e1; border-radius: 8px; background: #f8fafc; overflow: hidden; box-shadow: 0 1px 3px rgba(0,0,0,0.02); transition: box-shadow 0.2s ease, border-color 0.2s ease;">
              <summary style="padding: 5px 12px; min-height: 32px; font-weight: 700; cursor: pointer; display: flex; align-items: center; justify-content: space-between; background: #f1f5f9; color: #0f172a; list-style: none; user-select: none; transition: background 0.15s ease;">
                <div class="hh-source-summary-left" style="display: flex; align-items: flex-start; gap: 8px; flex: 1; min-width: 0; margin-right: 10px; flex-wrap: nowrap;">
                  <span class="archival-meta-tag${hasPerspectivePair ? ' is-competing-perspectives' : ''}" style="background: #1e40af; color: #ffffff; padding: 2px 7px; border-radius: 4px; font-size: 0.65rem; font-weight: 800; letter-spacing: 0.4px; line-height: 1.2; white-space: nowrap; flex-shrink: 0; margin-top: 2px;">${drawerPillLabel}</span>
                  <div class="hh-source-summary-body" style="display: flex; align-items: center; flex-wrap: wrap; gap: 3px 8px; flex: 1; min-width: 0;">
                    <span class="archival-drawer-title" style="font-family: var(--font-display, 'Outfit', 'Inter', sans-serif); font-size: 0.85rem; color: #1e293b; font-weight: 700; line-height: 1.35; white-space: normal; overflow-wrap: break-word;">${displayTitle}</span>
                    ${rawSource.evidential_move ? `<span class="hh-evidential-move-pill">${escHtmlSafe(rawSource.evidential_move)}</span>` : ''}
                    ${rawDrawerTourPill}
                  </div>
                </div>
                <div style="display: inline-flex; align-items: center; gap: 7px; flex-shrink: 0;">
                  ${studioSrcVoicePill}
                  <span class="drawer-toggle-indicator" style="cursor: pointer;">
                    <span class="drawer-state-expand">View Source</span><span class="drawer-state-collapse">Close</span> <span class="drawer-caret">&#9660;</span>
                  </span>
                </div>
              </summary>
              <div class="cme-source-content" style="padding: 10px 14px; background: #ffffff; border-top: 1px solid #e2e8f0;">
                <div class="no-print hh-source-drawer-actions" style="display: flex; flex-wrap: wrap; align-items: center; justify-content: flex-end; gap: 8px; margin-bottom: 8px;">${rawDrawerFuntleyPill}${sourceAudioBtnHtml}<button type="button" class="hh-src-project-btn" data-action="project-archival-source" title="Project this source full-screen on the whiteboard"><i class="fa-solid fa-expand" aria-hidden="true"></i> <span>Project</span></button></div>
                ${rawSource.story_bridge ? `<p class="hh-story-bridge-lead"><i class="fa-solid fa-link" aria-hidden="true"></i> ${escHtmlSafe(rawSource.story_bridge)}</p>` : ''}
                ${sourceBodyHtml}
                ${
                  !isKs2 && unitId && !String(unitId).startsWith('ks2_') && sLetter
                    ? `<div class="no-print" style="display: flex; flex-wrap: wrap; align-items: center; justify-content: flex-end; gap: 8px; margin-top: 10px; padding-top: 8px; border-top: 1px dashed #e2e8f0;">
                        <button type="button" class="hh-find-similar-btn-v2" data-action="open-cross-archive" data-unit-id="${unitId}" data-source-uid="${unitId}::${Number(window.currentLessonIndex) || 0}::${sLetter}">
                          <i class="fa-solid fa-compass"></i> Find Similar Across History
                        </button>
                      </div>`
                    : ''
                }
              </div>
            </details>
          `;
        } else {
          const studioSrcAudioAttr = rawSource.studio_audio
            ? ` data-studio-source-audio="${String(rawSource.studio_audio).replace(/"/g, '&quot;')}" data-studio-voice-label="${String(rawSource.studio_voice_label || 'Living Archive').replace(/"/g, '&quot;')}"`
            : '';
          return `
            <div class="gcse-source-container archival-source-box" ${bCardIdAttr}${studioSrcAudioAttr} style="text-align: left; transition: all 0.3s ease; margin: 20px 0;">
              ${sourceHeaderHtml}
              ${sourceBodyHtml}
            </div>
          `;
        }
      };

      const rawSourcesList = [];
      const stripBannedProvenanceClues = (obj) => {
        if (!obj || typeof obj !== 'object' || !('provenance_clues' in obj)) return obj;
        const cleaned = { ...obj };
        delete cleaned.provenance_clues;
        return cleaned;
      };
      const mergeWithLessonSource = (src) => {
        if (!src || !lesson || !Array.isArray(lesson.sources)) {
          return stripBannedProvenanceClues(src);
        }
        const matched = lesson.sources.find(
          (ls) => (src.id && ls.id === src.id) || (src.letter && ls.letter === src.letter)
        );
        if (!matched) return stripBannedProvenanceClues(src);
        const matchedHasOwnMedia = Boolean(
          matched.image ||
            matched.src ||
            matched.source ||
            (Array.isArray(matched.plates) && matched.plates.length > 0)
        );
        const clearLegacyMedia =
          matched.type === 'written' ||
          matched.type === 'text' ||
          (!matchedHasOwnMedia && Boolean(matched.text || matched.content || matched.quote));
        return {
          ...src,
          ...matched,
          ...(clearLegacyMedia
            ? { image: undefined, src: undefined, source: undefined, plates: undefined }
            : {}),
          text: matched.text || src.text || '',
          content: matched.content || src.content || '',
          quote: matched.quote || src.quote || '',
          caption: matched.caption || src.caption || '',
          attribution: matched.attribution || src.attribution || '',
          citation: matched.citation || src.citation || '',
          source_context: matched.source_context || src.source_context || '',
          evidential_move: matched.evidential_move || src.evidential_move || '',
          story_bridge: matched.story_bridge || src.story_bridge || '',
          target_stage: matched.target_stage ?? src.target_stage ?? null,
          text_type: matched.text_type || src.text_type || '',
          perspective_pair: matched.perspective_pair || src.perspective_pair || null,
          studio_audio: matched.studio_audio || src.studio_audio || '',
          studio_voice_label: matched.studio_voice_label || src.studio_voice_label || '',
          provenance_clues: undefined,
        };
      };

      const hasExplicitTargetStages =
        Array.isArray(lesson.sources) &&
        lesson.sources.some((s) => s && Number.isInteger(Number(s.target_stage)) && Number(s.target_stage) >= 1);
      const hasAnyBlockSources =
        Array.isArray(lesson.narrative_blocks) &&
        lesson.narrative_blocks.some((b) => b && Array.isArray(b.sources) && b.sources.length > 0);
      const isOptionAExplicitStage = Boolean(
        (Array.isArray(block.sources) && hasAnyBlockSources) || hasExplicitTargetStages,
      );

      if (Array.isArray(block.sources) && (block.sources.length > 0 || hasAnyBlockSources)) {
        rawSourcesList.push(...block.sources.map(mergeWithLessonSource));
      } else if (Array.isArray(block.source)) {
        rawSourcesList.push(...block.source.map(mergeWithLessonSource));
      } else if (block.source) {
        rawSourcesList.push(mergeWithLessonSource(block.source));
      } else if (block.archival_source) {
        rawSourcesList.push({
          type: 'written',
          title: block.archival_source.title,
          shelfmark: block.archival_source.shelfmark,
          content: block.archival_source.text || block.archival_source.content || block.archival_source.quote || '',
          citation: block.archival_source.citation || '',
          source_context:
            block.archival_source.source_context || block.archival_source.context || '',
          question: block.archival_source.question || '',
          qNum: block.archival_source.qNum || '',
        });
      } else if (
        window.currentUnitId === 'water_and_sanitation' &&
        block.source_letter &&
        block.image
      ) {
        rawSourcesList.push({
          type: 'visual',
          src: block.image,
          source: block.image,
          title: `Source ${block.source_letter}: ${block.image_alt || block.theme_heading || 'Primary Historical Evidence'}`,
          shelfmark: block.shelfmark || `SOURCE ${block.source_letter}`,
          caption: block.caption || block.image_caption || '',
          citation: block.citation || 'Archaeological / Primary Archive Evidence',
          source_context: block.image_context || '',
          question: block.source_question || '',
        });
      } else if (Array.isArray(lesson.sources) && lesson.sources.length > 0) {
        if (hasExplicitTargetStages) {
          rawSourcesList.push(
            ...lesson.sources.filter((s) => s && Number(s.target_stage) === index + 1),
          );
        } else {
          if (lesson.sources[index]) {
            rawSourcesList.push(lesson.sources[index]);
          }
          // If this is the final narrative block, append any extra sources so nothing is ever dropped
          if (
            index === lesson.narrative_blocks.length - 1 &&
            lesson.sources.length > lesson.narrative_blocks.length
          ) {
            for (let extra = lesson.narrative_blocks.length; extra < lesson.sources.length; extra++) {
              rawSourcesList.push(lesson.sources[extra]);
            }
          }
        }
      }

      let blockSourceHtml = '';
      if (rawSourcesList.length === 2) {
        const safePairLessonId = String((lesson && lesson.id) || 'lesson').replace(/[^a-zA-Z0-9_-]/g, '-');
        const pairGroupId = `hh-paired-sources-${safePairLessonId}-${index}`;
        const pairBridgeText = String(block.pair_bridge || '').trim();
        const hasWidePerspectiveSource = rawSourcesList.some(
          (s) =>
            s &&
            s.perspective_pair &&
            typeof s.perspective_pair === 'object' &&
            s.perspective_pair.side_a &&
            s.perspective_pair.side_b,
        );
        const widePerspectiveClass = hasWidePerspectiveSource ? ' has-wide-perspective-source' : '';
        const pairBtnIcon = hasWidePerspectiveSource ? 'fa-layer-group' : 'fa-table-columns';
        const pairBtnDesktopLabel = hasWidePerspectiveSource
          ? 'Open Both Sources'
          : 'Compare Side-by-Side';
        blockSourceHtml = `
          <div class="hh-paired-sources-group${widePerspectiveClass}" id="${pairGroupId}" data-source-count="2">
            <div class="hh-paired-sources-bar no-print">
              <div class="hh-paired-sources-bar-left">
                <span class="hh-paired-kicker"><i class="fa-solid fa-columns" aria-hidden="true"></i> 2 Sources on Stage ${stageNum}</span>
                ${pairBridgeText ? `<span class="hh-paired-bridge-text">${escHtmlSafe(pairBridgeText)}</span>` : ''}
              </div>
              <button type="button" class="hh-pair-compare-btn" aria-pressed="false">
                <i class="fa-solid ${pairBtnIcon}" aria-hidden="true"></i>
                <span class="hh-pair-btn-desktop">${pairBtnDesktopLabel}</span>
                <span class="hh-pair-btn-mobile">Open Both Sources</span>
              </button>
            </div>
            <div class="hh-paired-sources-grid${widePerspectiveClass}">
              ${rawSourcesList.map((s) => renderSingleArchivalSource(s)).join('')}
            </div>
          </div>
        `;
        window.postRenderHooks.push(() => {
          const group = document.getElementById(pairGroupId);
          if (!group || group.dataset.pairBound === '1') return;
          group.dataset.pairBound = '1';
          const grid = group.querySelector('.hh-paired-sources-grid');
          const btn = group.querySelector('.hh-pair-compare-btn');
          const btnDesktop = btn ? btn.querySelector('.hh-pair-btn-desktop') : null;
          const btnMobile = btn ? btn.querySelector('.hh-pair-btn-mobile') : null;
          const drawers = Array.from(group.querySelectorAll(':scope > .hh-paired-sources-grid > details.cme-source-drawer'));
          if (!grid || !btn) return;

          const syncPairState = (active) => {
            group.classList.toggle('is-side-by-side', active);
            grid.classList.toggle('is-side-by-side', active);
            btn.classList.toggle('is-active', active);
            btn.setAttribute('aria-pressed', active ? 'true' : 'false');
            if (btnDesktop) {
              btnDesktop.textContent = hasWidePerspectiveSource
                ? active
                  ? 'Close Both'
                  : 'Open Both Sources'
                : active
                  ? 'Close Comparison'
                  : 'Compare Side-by-Side';
            }
            if (btnMobile) {
              btnMobile.textContent = active ? 'Close Both' : 'Open Both Sources';
            }
          };

          btn.addEventListener('click', (e) => {
            e.stopPropagation();
            const nextSideBySide = !grid.classList.contains('is-side-by-side');
            drawers.forEach((d) => {
              d.open = nextSideBySide;
            });
            syncPairState(nextSideBySide);
          });

          drawers.forEach((d) => {
            d.addEventListener('toggle', () => {
              const openCount = drawers.filter((el) => el.open).length;
              syncPairState(openCount >= 2);
            });
          });
        });
      } else if (rawSourcesList.length >= 3) {
        blockSourceHtml = `<div class="hh-multi-sources-stack" data-source-count="${rawSourcesList.length}" style="display:flex;flex-direction:column;gap:8px;">${rawSourcesList.map((s) => renderSingleArchivalSource(s)).join('')}</div>`;
      } else {
        blockSourceHtml = rawSourcesList.map((s) => renderSingleArchivalSource(s)).join('');
      }

      // Ensure ALL lesson.sources are rendered (e.g. Sources D & E when blocks 0..2 rendered inline A, B, C)
      if (
        index === lesson.narrative_blocks.length - 1 &&
        Array.isArray(lesson.sources) &&
        lesson.sources.length > 0
      ) {
        const remainingLessonSources = lesson.sources.filter((ls) => {
          const keys = getSourceMatchKeys(ls);
          return keys.length > 0 && !keys.some((k) => renderedSourceKeys.has(k));
        });
        if (remainingLessonSources.length > 0) {
          const extraSourcesHtml = remainingLessonSources
            .map((s) => renderSingleArchivalSource(s))
            .join('');
          blockSourceHtml += `
            <div class="further-primary-sources-section" style="margin-top: 6px; display: flex; flex-direction: column; gap: 5px;">
              ${extraSourcesHtml}
            </div>
          `;
        }
      }

      // Data-driven "Catch the AI" (KS3/GCSE) & child-friendly "Clue Detective" (KS2) quick-launch strip (KS1 excluded)
      if (index === lesson.narrative_blocks.length - 1 && !String(unitId).startsWith('ks1_')) {
        const curLi = Number(window.currentLessonIndex);
        const pilotCase = CATCH_THE_AI_LESSON_MAP[`${unitId}::${curLi}`];
        if (pilotCase) {
          if (isKs2) {
            const ks2Label = pilotCase.label.replace(/^Evidence Audit:\s*/i, 'Clue Detective: ');
            blockSourceHtml += `
              <div class="hh-catch-ai-strip-v2 hh-clue-detective-strip no-print" style="background:#fffbeb;border:1.5px solid #fcd34d;">
                <div style="display: flex; align-items: center; gap: 9px; min-width: 0;">
                  <span style="background: #fef3c7; color: #92400e; border: 1px solid #f59e0b; font-size: 0.66rem; font-weight: 800; padding: 2px 8px; border-radius: 999px; white-space: nowrap;">CLUE DETECTIVE</span>
                  <span style="font-size: 0.86rem; font-weight: 700; color: #78350f;">${ks2Label}</span>
                </div>
                <button type="button" class="hh-catch-ai-btn" data-action="open-catch-ai-case" data-case-id="${pilotCase.id}" data-unit-id="${unitId}" style="background:#0f766e;color:#fff;border-color:#0d9488;">
                  <i class="fa-solid fa-magnifying-glass"></i> Spot the Robot&rsquo;s Mistakes &rarr;
                </button>
              </div>
            `;
          } else {
            blockSourceHtml += `
              <div class="hh-catch-ai-strip-v2 no-print">
                <div style="display: flex; align-items: center; gap: 9px; min-width: 0;">
                  <span style="background: #f5f3ff; color: #5b21b6; border: 1px solid #ddd6fe; font-size: 0.66rem; font-weight: 800; padding: 2px 8px; border-radius: 999px; white-space: nowrap;">RESEARCH LAB</span>
                  <span style="font-size: 0.84rem; font-weight: 700; color: #1e1b4b;">${pilotCase.label}</span>
                </div>
                <button type="button" class="hh-catch-ai-btn" data-action="open-catch-ai-case" data-case-id="${pilotCase.id}" data-unit-id="${unitId}">
                  <i class="fa-solid fa-scale-balanced"></i> Open Evidence Audit &rarr;
                </button>
              </div>
            `;
          }
        }
      }

    return { blockSourceHtml, isOptionAExplicitStage };
  };
}
