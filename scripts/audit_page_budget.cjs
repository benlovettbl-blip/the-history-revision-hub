/**
 * audit_page_budget.cjs
 *
 * Universal Page Budget, Space Utilization & Cognitive Clutter Audit engine.
 * Inspects any loaded Puppeteer page and audits:
 * 1. Cognitive Clutter: Enforces 0 banned teacher-jargon / fake-badge strings
 * 2. Overflows: Content spilling outside container boundaries (scrollH > clientH or element.bottom > page.bottom)
 * 3. Void Gaps Above Footer: Enforces max 25px gap between content and footer
 * 4. Inter-Task Voids: Enforces max 35px gap between adjacent task blocks
 * 5. Space Utilization %: Precise metric of page budget consumption
 *
 * Compatible with:
 * - A5 Saddle-Stitch Booklets (.a5-page)
 * - A4 Pupil Workbooks & Worksheets (.page, .a4-page)
 * - Landscape Spread Guides (.page-landscape)
 */

const fs = require('fs');
const path = require('path');

const BANNED_PUPIL_FLUFF = [
  { regex: /BA-KOBLENZ/i, label: 'BA-KOBLENZ fake archive code' },
  { regex: /ACCESSION\s+RECORD/i, label: 'ACCESSION RECORD fake accession stamp' },
  { regex: /BA\s*183-RECORD/i, label: 'BA 183-RECORD fake shelfmark' },
  { regex: /GStA-RECORD/i, label: 'GStA-RECORD fake shelfmark' },
  { regex: /textbook-cite(-badge)?/i, label: 'textbook-cite badge or class' },
  { regex: /\([Pp][0-9]+([.–\-–][0-9]+)?\)/, label: 'cryptic paragraph reference (e.g. (P1-P3))' },
  { regex: /\[[Pp][0-9]+([.–\-–][0-9]+)?\]/, label: 'cryptic paragraph reference (e.g. [P1.2])' },
  { regex: /Analytical\s+Distinction/i, label: 'Analytical Distinction teacher taxonomy label' },
  { regex: /Vocabulary\s+Mapping/i, label: 'Vocabulary Mapping teacher taxonomy label' },
  { regex: /EXAM\s+MASTERY/i, label: 'EXAM MASTERY teacher taxonomy label' },
  { regex: /HISTORICAL\s+CAUSALITY/i, label: 'HISTORICAL CAUSALITY teacher taxonomy label' },
  { regex: /Forensic\s+Causation/i, label: 'Forensic Causation teacher taxonomy label' },
];

/**
 * Fast static scanner for cognitive clutter strings in HTML/text
 * @param {string} content - Raw HTML or file content
 * @returns {{ clean: boolean, violations: string[] }}
 */
function lintCognitiveClutter(content) {
  const violations = [];
  // Strip <script> and <style> tags to avoid false positives on CSS/JS definitions
  const stripped = content
    .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '')
    .replace(/<style\b[^<]*(?:(?!<\/style>)<[^<]*)*<\/style>/gi, '');

  for (const item of BANNED_PUPIL_FLUFF) {
    if (item.regex.test(stripped)) {
      violations.push(item.label);
    }
  }

  return {
    clean: violations.length === 0,
    violations,
  };
}

/**
 * Audits bold term density in narrative blocks of a unit or lesson.
 * Enforces a healthy pedagogical density of 1 to 4 bold Tier 3 terms per narrative block
 * (avoiding 0-bold voids or excessive over-bolding that causes visual fatigue).
 * @param {Array<{ text?: string, content?: string }>} blocks
 * @returns {{ clean: boolean, warnings: string[], results: Array<{ blockIndex: number, boldCount: number, status: string, terms: string[] }> }}
 */
function auditNarrativeBoldDensity(blocks) {
  if (!Array.isArray(blocks) || blocks.length === 0) {
    return { clean: true, warnings: [], results: [] };
  }

  const warnings = [];
  const results = [];

  blocks.forEach((block, idx) => {
    const text = block.text || block.content || '';
    const bolds = (text.match(/\*\*([^*]+)\*\*/g) || []).concat(
      text.match(/<strong(?:\s+[^>]*)?>([\s\S]*?)<\/strong>/gi) || [],
    );
    const count = bolds.length;

    let status = 'OPTIMAL';
    if (count === 0) {
      status = 'EMPTY';
      warnings.push(
        `Block [${idx + 1}] has 0 bold terms (under-enriched; recommend 2-3 Tier 3 anchors).`,
      );
    } else if (count > 5) {
      status = 'DENSE';
      warnings.push(
        `Block [${idx + 1}] has ${count} bold terms (risk of cognitive clutter; recommend <= 4).`,
      );
    }

    results.push({
      blockIndex: idx + 1,
      boldCount: count,
      status,
      terms: bolds.map((b) => b.replace(/<[^>]+>|\*\*/g, '').trim()),
    });
  });

  return {
    clean: warnings.length === 0,
    warnings,
    results,
  };
}

/**
 * Executes DOM budget & clutter audit inside a Puppeteer page
 * @param {import('puppeteer').Page} page
 * @param {Object} options
 * @returns {Promise<{ totalPages: number, hasErrors: boolean, hasWarnings: boolean, results: Array }>}
 */
async function auditPageBudget(page, options = {}) {
  const {
    underflowThresholdPx = 40,
    minUtilizationPct = 80,
    maxGapAboveFooterPx = 25,
    maxInterTaskGapPx = 35,
    enforceCoverLegibility = true,
    pageSelector = '.a5-page, .page, .page-landscape, .a4-page, .textbook-page',
  } = options;

  // Pass serialization-safe pattern definitions
  const bannedList = BANNED_PUPIL_FLUFF.map((b) => ({
    source: b.regex.source,
    flags: b.regex.flags,
    label: b.label,
  }));

  return await page.evaluate(
    ({
      pageSelector,
      underflowThresholdPx,
      minUtilizationPct,
      maxGapAboveFooterPx,
      maxInterTaskGapPx,
      enforceCoverLegibility,
      bannedList,
    }) => {
      const pageNodes = document.querySelectorAll(pageSelector);
      const results = [];
      let hasErrors = false;
      let hasWarnings = false;

      const compiledPatterns = bannedList.map((b) => ({
        regex: new RegExp(b.source, b.flags),
        label: b.label,
      }));

      if (pageNodes.length > 0) {
        pageNodes.forEach((p, idx) => {
          const pageNum = idx + 1;
          const clientH = p.clientHeight || Math.round(p.getBoundingClientRect().height);
          const scrollH = p.scrollHeight;
          const pRect = p.getBoundingClientRect();

          // 1. Cognitive Clutter Audit
          const clutterViolations = [];
          // Inspect page HTML excluding scripts and styles
          const clone = p.cloneNode(true);
          clone.querySelectorAll('script, style, link').forEach((el) => el.remove());
          const pageHtml = clone.innerHTML;
          for (const item of compiledPatterns) {
            if (item.regex.test(pageHtml)) {
              clutterViolations.push(item.label);
            }
          }

          // 2. Physical Overflow Audit
          let overflow = scrollH > clientH + 4 ? scrollH - clientH : 0;
          let maxChildBottom = pRect.top;
          let childOverflow = 0;
          let horizontalSpillPx = 0;
          let spillElementDesc = '';
          const children = p.querySelectorAll('*');
          children.forEach((el) => {
            if (
              el.style.display === 'none' ||
              el.tagName === 'SCRIPT' ||
              el.tagName === 'STYLE' ||
              el.tagName === 'LINK'
            ) {
              return;
            }
            const r = el.getBoundingClientRect();
            if (r.width > 0 && r.height > 0) {
              if (r.bottom > pRect.bottom + 4) {
                childOverflow = Math.max(childOverflow, Math.round(r.bottom - pRect.bottom));
              }
              if (r.right > pRect.right + 4) {
                const spill = Math.round(r.right - pRect.right);
                if (spill > horizontalSpillPx) {
                  horizontalSpillPx = spill;
                  const clsStr = typeof el.className === 'string' ? el.className : (el.className && typeof el.className.baseVal === 'string' ? el.className.baseVal : '');
                  spillElementDesc = `${el.tagName.toLowerCase()}${clsStr ? `.${clsStr.split(' ').filter(Boolean).join('.')}` : ''}`;
                }
              }
              if (r.bottom <= pRect.bottom + 2 && r.bottom > maxChildBottom) {
                maxChildBottom = r.bottom;
              }
            }
          });
          const isPhantomColumnSpill = horizontalSpillPx > 0;
          const totalOverflow = Math.max(overflow, childOverflow, horizontalSpillPx);

          // 2b. Internal Container Text Clipping & Truncation Audit
          // Inspects all cards, boxes, and sub-elements with overflow: hidden or restricted height
          const clippedElements = [];
          children.forEach((el) => {
            if (
              el.style.display === 'none' ||
              el.tagName === 'SCRIPT' ||
              el.tagName === 'STYLE' ||
              el.tagName === 'LINK'
            ) {
              return;
            }
            if (
              el.matches(
                '.page, .a5-page, .page-landscape, .a4-page, .sheet-page, .textbook-page, .page-container',
              )
            ) {
              return;
            }

            const style = window.getComputedStyle(el);
            const isHiddenY = style.overflowY === 'hidden' || style.overflow === 'hidden';
            if (isHiddenY) {
              const diff = el.scrollHeight - el.clientHeight;
              // Tolerance of 2px accounts for sub-pixel anti-aliasing / border rasterization
              if (diff > 2 && el.clientHeight > 0) {
                const text = (el.innerText || el.textContent || '')
                  .replace(/\s+/g, ' ')
                  .trim()
                  .slice(0, 45);
                const clsStr = typeof el.className === 'string' ? el.className : (el.className && typeof el.className.baseVal === 'string' ? el.className.baseVal : '');
                clippedElements.push({
                  tag: el.tagName.toLowerCase(),
                  className: clsStr ? `.${clsStr.split(' ').filter(Boolean).join('.')}` : '',
                  clippedPx: Math.round(diff),
                  textSnippet: text,
                });
              }
            }
          });
          const isTextClipped = clippedElements.length > 0;

          // 2c. Primary Visual Source Framing Audit (.archival-image object-fit: cover check)
          const croppedSources = [];
          const archivalImgs = p.querySelectorAll('.archival-image');
          archivalImgs.forEach((img) => {
            const style = window.getComputedStyle(img);
            if (style.objectFit === 'cover') {
              const src = img.getAttribute('src') || '';
              const alt = img.getAttribute('alt') || '';
              croppedSources.push({
                alt,
                src: src.slice(0, 45),
              });
            }
          });
          const isCroppedSource = croppedSources.length > 0;

          // 3. Gap Above Footer & Page Bottom Underflow Audit
          const footer =
            p.querySelector('.page-footer-strip') ||
            p.querySelector('.page-footer') ||
            p.querySelector('.footer-strip') ||
            p.querySelector('.grading-footer') ||
            p.querySelector('.cover-footer') ||
            p.querySelector('footer.ftr') ||
            p.querySelector(
              '.footer, [class*="footer"]:not(.archival-footer):not(.bqr-footer):not(.source-footer)',
            ) ||
            p.querySelector(':scope > footer');
          let unusedBottom = 0;
          let gapAboveFooter = 0;
          let footerCollisionPx = 0;
          let collidingElementDesc = '';

          if (footer) {
            const fRect = footer.getBoundingClientRect();
            unusedBottom = Math.max(0, Math.round(pRect.bottom - fRect.bottom));

            // Inspect all content elements for footer collision or overlap
            const allContentElements = Array.from(p.querySelectorAll('*')).filter((el) => {
              if (el === footer || footer.contains(el)) return false;
              if (el.contains(footer)) return false;
              if (['SCRIPT', 'STYLE', 'LINK'].includes(el.tagName)) return false;
              if (el.style.display === 'none') return false;
              if (
                el.matches(
                  '.page, .page-container, .a4-page, .a5-page, .page-landscape, .sheet-page, .textbook-page, .back-body-content, .back-container, .page-inner, .page-body-full, .page-flex-full, .page-body-stretch, .spread-body, .two-column-prose, .prose-two-column, .page-prose-body, .narrative-block',
                )
              ) {
                return false;
              }
              const r = el.getBoundingClientRect();
              return r.width > 0 && r.height > 0;
            });

            allContentElements.forEach((el) => {
              const r = el.getBoundingClientRect();
              if (r.bottom > fRect.top + 1.5) {
                const diff = Math.round(r.bottom - fRect.top);
                if (diff > footerCollisionPx) {
                  footerCollisionPx = diff;
                  const clsStr = typeof el.className === 'string' ? el.className : (el.className && typeof el.className.baseVal === 'string' ? el.className.baseVal : '');
                  collidingElementDesc = `<${el.tagName.toLowerCase()}${clsStr ? '.' + clsStr.split(' ').filter(Boolean).join('.') : ''}> "${(el.textContent || '').trim().slice(0, 35)}"`;
                }
              }
            });

            // Measure gap between footer top and the lowest content element above it
            const contentElementsAboveFooter = allContentElements.filter((el) => {
              const r = el.getBoundingClientRect();
              return r.bottom <= fRect.top + 2;
            });

            if (contentElementsAboveFooter.length > 0) {
              const maxContentBottomAboveFooter = Math.max(
                ...contentElementsAboveFooter.map((el) => el.getBoundingClientRect().bottom),
              );
              gapAboveFooter = Math.max(0, Math.round(fRect.top - maxContentBottomAboveFooter));
            }
          } else if (maxChildBottom > pRect.top) {
            unusedBottom = Math.max(0, Math.round(pRect.bottom - maxChildBottom));
            gapAboveFooter = unusedBottom;
          }

          // 4. Inter-Task Void Audit (Measure vertical distance between consecutive task blocks)
          const isCoreV2 = p.getAttribute('data-core-ks3-engine') === 'v2';
          let maxInterTaskGap = 0;
          const isCover =
            p.classList.contains('cover-page') ||
            p.querySelector('.cover-footer') ||
            p.querySelector('.cover-container') ||
            p.querySelector('[data-department-name]') ||
            p.querySelector('.cover-banner');

          if (!isCover) {
            const bodyContainer =
              p.querySelector(
                '.page-body-full, .page-flex-full, .page-body-stretch, .page-inner, .back-body-content',
              ) || p;
            const directChildren = Array.from(bodyContainer.children).filter((el) => {
              if (['SCRIPT', 'STYLE', 'LINK'].includes(el.tagName)) return false;
              if (el.style.display === 'none') return false;
              const r = el.getBoundingClientRect();
              return r.width > 0 && r.height > 0;
            });

            for (let i = 0; i < directChildren.length - 1; i++) {
              const current = directChildren[i];
              const next = directChildren[i + 1];
              // If next element is the footer, it is handled by gapAboveFooter
              if (next === footer || (footer && footer.contains(next))) continue;

              const rCurrent = current.getBoundingClientRect();
              const rNext = next.getBoundingClientRect();
              const vGap = Math.max(0, Math.round(rNext.top - rCurrent.bottom));
              maxInterTaskGap = Math.max(maxInterTaskGap, vGap);
            }

            if (isCoreV2) {
              const rectoBody = p.querySelector('[data-recto-body]');
              if (rectoBody) {
                const rectoKids = Array.from(rectoBody.children).filter((el) => {
                  if (['SCRIPT', 'STYLE', 'LINK'].includes(el.tagName)) return false;
                  const r = el.getBoundingClientRect();
                  return r.width > 0 && r.height > 0;
                });
                for (let i = 0; i < rectoKids.length - 1; i++) {
                  const rCur = rectoKids[i].getBoundingClientRect();
                  const rNxt = rectoKids[i + 1].getBoundingClientRect();
                  const vGap = Math.max(0, Math.round(rNxt.top - rCur.bottom));
                  maxInterTaskGap = Math.max(maxInterTaskGap, vGap);
                }
              }
            }
          }

          // 5. Internal Multi-Column Prose Void Audit
          let internalProseGap = 0;
          const prose = p.querySelector(
            '.two-column-prose, .two-column-prose-grid, .prose-two-column, .prose-columns',
          );
          if (prose) {
            const proseRect = prose.getBoundingClientRect();
            const nextSection = prose.nextElementSibling;
            const leaves = Array.from(
              prose.querySelectorAll('.prose-p, .block-header, .block-hdr, .spread-stage-q, p, h1, h2, h3, h4, li, *'),
            ).filter(
              (el) =>
                !['SCRIPT', 'STYLE', 'LINK'].includes(el.tagName) &&
                el.style.display !== 'none' &&
                (el.matches('.prose-p, .block-header, .block-hdr, .spread-stage-q, p, h1, h2, h3, h4, li') ||
                  el.children.length === 0) &&
                el.getBoundingClientRect().height > 0,
            );
            if (leaves.length > 0) {
              const maxLeafBottom = Math.max(
                ...leaves.map((el) => el.getBoundingClientRect().bottom),
              );
              const nextTop = nextSection
                ? nextSection.getBoundingClientRect().top
                : proseRect.bottom;
              const gapToNext = Math.max(0, Math.round(nextTop - maxLeafBottom));
              internalProseGap = Math.max(internalProseGap, gapToNext);
            }

            // For discrete multi-column grids (.col-side), audit column-to-column height imbalance and gaps
            const cols = prose.querySelectorAll('.col-side');
            if (cols.length >= 2) {
              const getColMaxBottom = (col) => {
                const colElements = Array.from(col.querySelectorAll('*')).filter(
                  (el) =>
                    !['SCRIPT', 'STYLE', 'LINK'].includes(el.tagName) &&
                    el.style.display !== 'none' &&
                    el.getBoundingClientRect().height > 0 &&
                    el.getBoundingClientRect().width > 0,
                );
                return colElements.length > 0
                  ? Math.max(...colElements.map((el) => el.getBoundingClientRect().bottom))
                  : col.getBoundingClientRect().top;
              };
              const b0 = getColMaxBottom(cols[0]);
              const b1 = getColMaxBottom(cols[1]);
              const colDiff = Math.abs(Math.round(b0 - b1));
              if (colDiff > 35) {
                internalProseGap = Math.max(internalProseGap, colDiff);
              }
              const nextTop = nextSection
                ? nextSection.getBoundingClientRect().top
                : proseRect.bottom;
              const gap0 = Math.max(0, Math.round(nextTop - b0));
              const gap1 = Math.max(0, Math.round(nextTop - b1));
              internalProseGap = Math.max(internalProseGap, gap0, gap1);
            }
          }

          // 6. Back Cover Inter-Section Gap & Bottom Void Audit
          let maxSectionGap = 0;
          let backCoverBottomVoid = 0;
          const backSections = Array.from(p.querySelectorAll('.back-body-content > div'));
          if (backSections.length > 1) {
            for (let s = 0; s < backSections.length - 1; s++) {
              const r1 = backSections[s].getBoundingClientRect();
              const r2 = backSections[s + 1].getBoundingClientRect();
              const sGap = Math.max(0, Math.round(r2.top - r1.bottom));
              maxSectionGap = Math.max(maxSectionGap, sGap);
            }
          }
          if (backSections.length > 0 && footer) {
            const lastSection = backSections[backSections.length - 1];
            const rLast = lastSection.getBoundingClientRect();
            const rFooter = footer.getBoundingClientRect();
            backCoverBottomVoid = Math.max(0, Math.round(rFooter.top - rLast.bottom));
          }

          // 7. Ruled Line Pitch & Handwriting Spacing Consistency Audit
          const taskLines = Array.from(p.querySelectorAll('.task-line'));
          let isLinePitchDistorted = false;
          let isLinePitchMismatched = false;
          let linePitchErrorMsg = '';
          let maxLineHeightMm = 0;
          let minLineHeightMm = 0;
          let linePitchVarianceMm = 0;

          if (taskLines.length > 0) {
            const lineHeightsMm = taskLines.map((l) => l.getBoundingClientRect().height / 3.7795);
            maxLineHeightMm = Math.max(...lineHeightsMm);
            minLineHeightMm = Math.min(...lineHeightsMm);
            linePitchVarianceMm = maxLineHeightMm - minLineHeightMm;

            const is16PageGoldStandard =
              pageNodes.length === 16 &&
              (p.classList.contains('verso-page') ||
                p.classList.contains('recto-page') ||
                p.querySelector('.page-body-full') !== null);

            if (is16PageGoldStandard) {
              if (maxLineHeightMm > 10.5) {
                isLinePitchDistorted = true;
                linePitchErrorMsg = `Max line pitch (${maxLineHeightMm.toFixed(1)}mm) exceeds 10.5mm threshold`;
              } else if (taskLines.length >= 8 && linePitchVarianceMm > 3.0) {
                isLinePitchMismatched = true;
                linePitchErrorMsg = `Line pitch mismatch (${linePitchVarianceMm.toFixed(1)}mm: min ${minLineHeightMm.toFixed(1)}mm vs max ${maxLineHeightMm.toFixed(1)}mm)`;
              }
            } else if (maxLineHeightMm > 13.0) {
              isLinePitchDistorted = true;
              linePitchErrorMsg = `Max line pitch (${maxLineHeightMm.toFixed(1)}mm) exceeds 13.0mm threshold`;
            }
          }

          // 8. Front & Back Cover Legibility, Blurb-Void & Checklist Truncation Gate
          const isFrontCover = pageNum === 1 && pageNodes.length >= 4;
          const isBackCover = pageNum === pageNodes.length && pageNodes.length >= 4 && !p.classList.contains('marking-bank-page');
          const smallCoverFonts = [];
          const truncatedChecklistItems = [];
          let coverBlurbVoidPx = 0;

          if (isFrontCover || isBackCover) {
            // 8a. Checklist Truncation Check (Front Cover)
            if (isFrontCover) {
              const chkCells = Array.from(
                p.querySelectorAll('[data-cover-checklist-box] td, table tbody td'),
              );
              chkCells.forEach((td) => {
                const txt = (td.innerText || td.textContent || '').replace(/\s+/g, ' ').trim();
                if (txt.length >= 20 && (txt.endsWith('…') || txt.endsWith('...'))) {
                  truncatedChecklistItems.push({ text: txt.slice(0, 60) });
                }
              });
            }

            // 8b. Blurb paragraph font size floor (>= 9.0pt / 12.0px) + Blurb dead-void check
            const blurbBox = p.querySelector('[data-cover-blurb-box]');
            const blurbParas = Array.from(
              p.querySelectorAll('[data-cover-blurb-box] p, .cover-blurb-p'),
            );
            let minBlurbPt = 99;
            blurbParas.forEach((bp) => {
              const txt = (bp.innerText || bp.textContent || '').replace(/\s+/g, ' ').trim();
              if (!txt) return;
              const px = parseFloat(window.getComputedStyle(bp).fontSize) || 0;
              const pt = px * 0.75;
              if (pt < minBlurbPt) minBlurbPt = pt;
              if (pt < 8.95) {
                smallCoverFonts.push({
                  role: 'cover-blurb',
                  pt: Number(pt.toFixed(2)),
                  minPt: 9.0,
                  text: txt.slice(0, 45),
                });
              }
            });

            if (blurbBox && blurbParas.length > 0) {
              const lastP = blurbParas[blurbParas.length - 1];
              const lastPBottom = lastP.getBoundingClientRect().bottom;
              const keyQEl = blurbBox.parentElement
                ? blurbBox.parentElement.querySelector('[data-cover-key-question]')
                : null;
              const nextTop = keyQEl
                ? keyQEl.getBoundingClientRect().top
                : blurbBox.getBoundingClientRect().bottom;
              const gap = Math.round(nextTop - lastPBottom);
              if (gap > 52 && minBlurbPt < 10.8) {
                coverBlurbVoidPx = gap;
              }
            }

            // 8c. Spec Checklist item font size floor (8.8pt for <= 7 items, 7.8pt for >= 8 items)
            const checklistBox = p.querySelector('[data-cover-checklist-box]');
            if (checklistBox) {
              const specTds = Array.from(
                checklistBox.querySelectorAll('td.spec-chk-item, tbody td'),
              ).filter((td) => {
                if (td.classList.contains('spec-chk-subhdr')) return false;
                const txt = (td.innerText || td.textContent || '').replace(/\s+/g, ' ').trim();
                return txt.length >= 15;
              });
              const checklistRowCount = specTds.length;
              const reqMinPt = checklistRowCount <= 7 ? 8.8 : 7.8;
              specTds.forEach((td) => {
                if (smallCoverFonts.length >= 8) return;
                const txt = (td.innerText || td.textContent || '').replace(/\s+/g, ' ').trim();
                const px = parseFloat(window.getComputedStyle(td).fontSize) || 0;
                const pt = px * 0.75;
                if (pt < reqMinPt - 0.05) {
                  smallCoverFonts.push({
                    role: 'spec-checklist',
                    pt: Number(pt.toFixed(2)),
                    minPt: reqMinPt,
                    text: txt.slice(0, 45),
                  });
                }
              });
            }

            // 8d. General Readable Cover / Back-Cover Body Copy (>= 7.5pt / 10.0px)
            const bodyCandidates = Array.from(
              p.querySelectorAll('[data-cover-readable], [data-backcover-readable], p, td, div, span'),
            );
            const seenTexts = new Set();
            for (const el of bodyCandidates) {
              if (smallCoverFonts.length >= 8) break;
              if (
                el.closest('.page-footer-strip, footer, [data-qr-caption], svg') ||
                el.tagName === 'SVG' ||
                el.style.display === 'none'
              ) {
                continue;
              }
              if (el.closest('[data-cover-checklist-box]')) continue;
              if (el.matches('[data-cover-blurb-box] p, .cover-blurb-p')) continue;
              const hasBlockChild = Array.from(el.children).some(
                (ch) => !['STRONG', 'EM', 'SPAN', 'B', 'I'].includes(ch.tagName),
              );
              if (hasBlockChild) continue;
              const txt = (el.innerText || el.textContent || '').replace(/\s+/g, ' ').trim();
              if (txt.length < 28 || seenTexts.has(txt)) continue;
              seenTexts.add(txt);
              const px = parseFloat(window.getComputedStyle(el).fontSize) || 0;
              const pt = px * 0.75;
              if (pt < 7.45) {
                smallCoverFonts.push({
                  role: isFrontCover ? 'front-cover-text' : 'back-cover-text',
                  pt: Number(pt.toFixed(2)),
                  minPt: 7.5,
                  text: txt.slice(0, 45),
                });
              }
            }
          }

          const isCoverFontTooSmall = smallCoverFonts.length > 0;
          const isCoverBlurbVoid = coverBlurbVoidPx > 52;
          const isChecklistTruncated = truncatedChecklistItems.length > 0;

          // 9. Internal Bordered Card Voids (e.g. stretched space-between source cards)
          const cardInternalVoids = [];
          Array.from(p.querySelectorAll('div')).forEach((el) => {
            const cs = window.getComputedStyle(el);
            if (
              cs.display === 'flex' &&
              cs.flexDirection === 'column' &&
              cs.justifyContent === 'space-between' &&
              parseFloat(cs.borderTopWidth) > 0
            ) {
              if (el.hasAttribute('data-auto-lines') || el.querySelector('[data-auto-lines]')) return;
              const kids = Array.from(el.children).filter(
                (c) => c.getBoundingClientRect().height > 0,
              );
              for (let i = 0; i < kids.length - 1; i++) {
                const gap =
                  kids[i + 1].getBoundingClientRect().top -
                  kids[i].getBoundingClientRect().bottom;
                if (gap > 45) {
                  const head = (el.innerText || '').trim().split('\n')[0].slice(0, 40);
                  cardInternalVoids.push({ gapPx: Math.round(gap), label: head });
                }
              }
            }
          });
          const isVoidCardInternal = cardInternalVoids.length > 0;

          // 10. Printed Copy Hygiene (banned app/scaffold jargon in print booklets)
          const pageVisibleText = p.innerText || '';
          const jargonPatterns = [
            /Digital Hub Reference/i,
            /Digital Audio Tour Available/i,
            /COPE Triangle/i,
            /\bHinge Question\b/i,
          ];
          const printedJargonHits = [];
          for (const rx of jargonPatterns) {
            const m = pageVisibleText.match(rx);
            if (m) printedJargonHits.push(m[0]);
          }
          const hasPrintedJargon = printedJargonHits.length > 0;

          // 11. Core KS3 v2 Automated Craft Gates (only on pages tagged data-core-ks3-engine="v2")
          const coreSmallFonts = [];
          const coreCraftViolations = [];
          const isBackCoverV2 =
            Boolean(p.querySelector('.back-body-content')) ||
            Boolean(p.querySelector('[data-backcover-readable]'));
          if (isCoreV2 && !isCover && !isBackCoverV2) {
            // 11a. Interior pupil text >= 9.0pt
            const pEls = Array.from(
              p.querySelectorAll('[data-pupil-text], .recto-task-stem, .kew-connectives, .kew-selfcheck, .core-table td, .core-table th'),
            );
            for (const el of pEls) {
              if (coreSmallFonts.length >= 6) break;
              if (el.closest('.page-footer-strip, svg, [data-caption]')) continue;
              const txt = (el.innerText || el.textContent || '').replace(/\s+/g, ' ').trim();
              if (txt.length < 18) continue;
              const pt = (parseFloat(window.getComputedStyle(el).fontSize) || 0) * 0.75;
              if (pt < 8.95) {
                coreSmallFonts.push({ pt: Number(pt.toFixed(2)), text: txt.slice(0, 40) });
              }
            }

            // 11b. Zero outer borders on <svg> elements
            Array.from(p.querySelectorAll('svg')).forEach((svgEl) => {
              const cs = window.getComputedStyle(svgEl);
              if (parseFloat(cs.borderTopWidth) > 0 || parseFloat(cs.borderLeftWidth) > 0) {
                if (!coreCraftViolations.includes('svg-outer-box')) {
                  coreCraftViolations.push('svg-outer-box');
                }
              }
            });

            // 11c. Zero dangling vertical table dividers (final row missing bottom rule)
            Array.from(p.querySelectorAll('table')).forEach((tbl) => {
              const lastTr = tbl.querySelector('tbody tr:last-child');
              if (!lastTr) return;
              const trCs = window.getComputedStyle(lastTr);
              const hasRightDivider = Array.from(lastTr.querySelectorAll('td')).some(
                (td) => parseFloat(window.getComputedStyle(td).borderRightWidth) > 0.3,
              );
              if (hasRightDivider && parseFloat(trCs.borderBottomWidth) < 0.5) {
                if (!coreCraftViolations.includes('dangling-table-border')) {
                  coreCraftViolations.push('dangling-table-border');
                }
              }
            });

            // 11d. Zero spoiler subheadings on Recto pages
            const spoilerPatterns = [
              /\bCausal Verb\s*\(/i,
              /\bCargo shipped south\b/i,
              /\bCaptives\s*&\s*conditions\b/i,
              /\bPlantation cargo home\b/i,
              /\bRefute using\b/i,
              /\bList Demerara\b/i,
              /\bList 1832 Reform\b/i,
            ];
            for (const srx of spoilerPatterns) {
              const sm = pageVisibleText.match(srx);
              if (sm) {
                coreCraftViolations.push(`spoiler-prompt:"${sm[0]}"`);
              }
            }
          }
          const isCoreFontTooSmall = coreSmallFonts.length > 0;
          const hasCoreCraftViolation = coreCraftViolations.length > 0;

          const utilizationPct =
            clientH > 0
              ? Math.min(100, Math.max(0, Math.round(((clientH - unusedBottom) / clientH) * 100)))
              : 100;

          const isFooterCollision = footerCollisionPx > 0;
          const isOverflow = totalOverflow > 0 || isFooterCollision || isPhantomColumnSpill;
          const isUnderflow =
            !isOverflow &&
            unusedBottom > underflowThresholdPx &&
            utilizationPct < minUtilizationPct;
          const isVoidFooter = gapAboveFooter > maxGapAboveFooterPx;
          const isVoidInterTask = maxInterTaskGap > maxInterTaskGapPx;
          const isVoidInternalProse = internalProseGap > 35;
          const isVoidSection = maxSectionGap > 25;
          const isVoidBackCover = backCoverBottomVoid > 35;
          const isClutterError = clutterViolations.length > 0;

          if (
            isOverflow ||
            isFooterCollision ||
            isClutterError ||
            isVoidFooter ||
            isVoidInterTask ||
            isVoidInternalProse ||
            isVoidSection ||
            isVoidCardInternal ||
            hasPrintedJargon ||
            isCoreFontTooSmall ||
            hasCoreCraftViolation ||
            isVoidBackCover ||
            isTextClipped ||
            isCroppedSource ||
            isLinePitchDistorted ||
            isLinePitchMismatched ||
            (enforceCoverLegibility &&
              (isCoverFontTooSmall || isCoverBlurbVoid || isChecklistTruncated))
          ) {
            hasErrors = true;
          }
          if (isUnderflow) {
            hasWarnings = true;
          }

          const hasArchivalImage = p.querySelector('.archival-image') !== null;

          results.push({
            pageNum,
            clientH,
            scrollH,
            overflow: Math.max(totalOverflow, footerCollisionPx),
            horizontalSpillPx,
            isPhantomColumnSpill,
            spillElementDesc,
            footerCollisionPx,
            collidingElementDesc,
            isFooterCollision,
            unusedBottom,
            gapAboveFooter,
            maxInterTaskGap,
            internalProseGap,
            hasArchivalImage,
            maxSectionGap,
            backCoverBottomVoid,
            utilizationPct,
            isOverflow,
            isUnderflow,
            isVoidFooter,
            isVoidInterTask,
            isVoidInternalProse,
            isVoidSection,
            isVoidCardInternal,
            cardInternalVoids,
            hasPrintedJargon,
            printedJargonHits,
            isVoidBackCover,
            isClutterError,
            clutterViolations,
            isTextClipped,
            clippedElements,
            isCroppedSource,
            croppedSources,
            isLinePitchDistorted,
            isLinePitchMismatched,
            linePitchErrorMsg,
            maxLineHeightMm,
            minLineHeightMm,
            linePitchVarianceMm,
            isCoverFontTooSmall,
            smallCoverFonts,
            isCoverBlurbVoid,
            coverBlurbVoidPx,
            isChecklistTruncated,
            truncatedChecklistItems,
            isCoreFontTooSmall,
            coreSmallFonts,
            hasCoreCraftViolation,
            coreCraftViolations,
            pageId: p.id || `Page ${pageNum}`,
          });
        });
      } else {
        // Fallback for continuous flowing documents
        const bodyH = document.body.scrollHeight;
        const viewportH = window.innerHeight || 842;
        const estPages = Math.ceil(bodyH / viewportH) || 1;
        results.push({
          pageNum: 1,
          clientH: viewportH,
          scrollH: bodyH,
          overflow: 0,
          unusedBottom: 0,
          gapAboveFooter: 0,
          maxInterTaskGap: 0,
          utilizationPct: 100,
          isOverflow: false,
          isUnderflow: false,
          isVoidFooter: false,
          isVoidInterTask: false,
          isLinePitchDistorted: false,
          isLinePitchMismatched: false,
          linePitchErrorMsg: '',
          isClutterError: false,
          clutterViolations: [],
          pageId: `Continuous (${estPages} estimated pages)`,
        });
      }

      return {
        totalPages: results.length,
        hasErrors,
        hasWarnings,
        results,
      };
    },
    {
      pageSelector,
      underflowThresholdPx,
      minUtilizationPct,
      maxGapAboveFooterPx,
      maxInterTaskGapPx,
      enforceCoverLegibility,
      bannedList,
    },
  );
}

/**
 * Prints a formatted space and clutter audit report to console
 * @param {{ totalPages: number, hasErrors: boolean, hasWarnings: boolean, results: Array }} audit
 * @param {string} title
 */
function printSpaceAuditReport(audit, title = 'DOCUMENT') {
  console.log('\n=============================================================');
  console.log(`📐 AUTOMATED PAGE BUDGET & COGNITIVE CLUTTER AUDIT: ${title}`);
  console.log('=============================================================');

  audit.results.forEach((res) => {
    const issues = [];
    if (res.isClutterError) {
      issues.push(`❌ CLUTTER [${res.clutterViolations.join(', ')}]`);
    }
    if (res.isLinePitchDistorted) {
      issues.push(`❌ LINE PITCH DISTORTED (${res.linePitchErrorMsg})`);
    } else if (res.isLinePitchMismatched) {
      issues.push(`❌ LINE PITCH MISMATCHED (${res.linePitchErrorMsg})`);
    }
    if (res.isFooterCollision) {
      issues.push(
        `❌ FOOTER COLLISION (+${res.footerCollisionPx}px into footer by ${res.collidingElementDesc})`,
      );
    } else if (res.isPhantomColumnSpill) {
      issues.push(
        `❌ PHANTOM COLUMN OVERFLOW (+${res.horizontalSpillPx}px right spill: ${res.spillElementDesc})`,
      );
    } else if (res.isOverflow) {
      issues.push(`❌ OVERFLOW (+${res.overflow}px)`);
    }
    if (res.isTextClipped) {
      const snippets = res.clippedElements
        .map((c) => `"${c.textSnippet}" (-${c.clippedPx}px)`)
        .join(', ');
      issues.push(`❌ TEXT CLIPPED [${snippets}]`);
    }
    if (res.isCroppedSource) {
      const srcList = res.croppedSources.map((c) => `"${c.alt || c.src}"`).join(', ');
      issues.push(
        `❌ CROPPED SOURCE [${srcList}] (.archival-image object-fit: cover prohibited; use contain)`,
      );
    }
    if (res.isVoidFooter) {
      issues.push(`❌ VOID FOOTER (${res.gapAboveFooter}px > 25px max)`);
    }
    if (res.isVoidInterTask) {
      issues.push(`❌ INTER-TASK VOID (${res.maxInterTaskGap}px > 35px max)`);
    }
    if (res.isVoidInternalProse) {
      let voidMsg = `❌ INTERNAL PROSE VOID (${res.internalProseGap}px > 35px max)`;
      if (res.hasArchivalImage && res.internalProseGap >= 40 && res.internalProseGap <= 80) {
        voidMsg += ` | 💡 Hint: Consider adding expand: 'md' or 'lg' to the enquiry's visual source to absorb this ${res.internalProseGap}px void.`;
      }
      issues.push(voidMsg);
    }
    if (res.isVoidSection) {
      issues.push(`❌ SECTION GAP (${res.maxSectionGap}px > 25px max)`);
    }
    if (res.isVoidCardInternal) {
      const cardList = (res.cardInternalVoids || [])
        .map((c) => `${c.gapPx}px in "${c.label}"`)
        .join(', ');
      issues.push(`❌ INTERNAL CARD VOID [${cardList}]`);
    }
    if (res.hasPrintedJargon) {
      issues.push(`❌ PRINTED JARGON [${(res.printedJargonHits || []).join(', ')}]`);
    }
    if (res.isCoreFontTooSmall) {
      const fSample = (res.coreSmallFonts || []).slice(0, 2).map((f) => `${f.pt}pt "${f.text}"`).join('; ');
      issues.push(`❌ CORE TEXT <9pt [${fSample}]`);
    }
    if (res.hasCoreCraftViolation) {
      issues.push(`❌ CORE CRAFT [${(res.coreCraftViolations || []).join(', ')}]`);
    }
    if (res.isVoidBackCover) {
      issues.push(`❌ BACK COVER BOTTOM VOID (${res.backCoverBottomVoid}px > 35px max)`);
    }
    if (res.isCoverFontTooSmall) {
      const sample = (res.smallCoverFonts || [])
        .slice(0, 3)
        .map((s) => `${s.role} ${s.pt}pt<${s.minPt}pt "${s.text}"`)
        .join('; ');
      issues.push(`❌ COVER FONT TOO SMALL [${sample}]`);
    }
    if (res.isCoverBlurbVoid) {
      issues.push(`❌ COVER BLURB VOID (${res.coverBlurbVoidPx}px dead space above Key Question)`);
    }
    if (res.isChecklistTruncated) {
      issues.push(
        `❌ CHECKLIST TRUNCATED (${(res.truncatedChecklistItems || []).length} item(s) end with ellipsis)`,
      );
    }
    if (res.isUnderflow && !res.isVoidFooter) {
      issues.push(`⚠️ UNDERFLOW (${res.utilizationPct}% utilized, ${res.unusedBottom}px gap)`);
    }

    let status =
      issues.length > 0
        ? issues.join(' | ')
        : `✅ OPTIMAL (${res.utilizationPct}% utilized, footer gap: ${res.gapAboveFooter}px, max task void: ${res.maxInterTaskGap}px)`;

    const label = String(res.pageId).startsWith('Page')
      ? res.pageId
      : `Page ${String(res.pageNum).padStart(2, ' ')} (${res.pageId})`;
    console.log(`${label.padEnd(26, ' ')}: ${status}`);
  });

  console.log('=============================================================');
  if (audit.hasErrors) {
    console.warn(`❌ Audit Failed: Critical errors / cognitive clutter detected in ${title}!`);
  } else if (audit.hasWarnings) {
    console.log(`ℹ️ Audit Passed with minor underflow notes in ${title}.`);
  } else {
    console.log(`✅ Audit Passed: 100% clean across all ${audit.totalPages} pages in ${title}!`);
  }
  console.log('=============================================================\n');
}

// ============================================================================
// CLI RUNNER
// ============================================================================
if (require.main === module) {
  const args = process.argv.slice(2);
  const isClutterOnly = args.includes('--clutter-only');
  const isStrict = args.includes('--strict');
  const pathArgs = args.filter((a) => !a.startsWith('--'));

  if (pathArgs.length === 0 && !isClutterOnly) {
    console.log(
      'Usage: node scripts/audit_page_budget.cjs <html-file-or-dir>... [--clutter-only] [--strict]',
    );
    process.exit(0);
  }

  // Default target for --clutter-only if none specified
  const targets =
    pathArgs.length > 0
      ? pathArgs
      : [
          path.join(__dirname, '..', 'public', 'units', 'weimar_nazi_germany'),
          path.join(__dirname, '..', 'public', 'units', 'eee'),
          path.join(__dirname, '..', 'public', 'units', 'cme_new'),
        ];

  if (isClutterOnly) {
    // Fast static scan mode for pre-commit
    let totalFiles = 0;
    let totalViolations = 0;

    function scanFile(filePath) {
      if (!filePath.endsWith('.html')) return;
      totalFiles++;
      const content = fs.readFileSync(filePath, 'utf8');
      const lint = lintCognitiveClutter(content);
      if (!lint.clean) {
        totalViolations += lint.violations.length;
        console.error(`❌ Cognitive Clutter Found in ${path.relative(process.cwd(), filePath)}:`);
        lint.violations.forEach((v) => console.error(`   - ${v}`));
      }
    }

    function scanDir(dirPath) {
      if (!fs.existsSync(dirPath)) return;
      const items = fs.readdirSync(dirPath);
      for (const item of items) {
        const full = path.join(dirPath, item);
        const stat = fs.statSync(full);
        if (stat.isDirectory()) {
          scanDir(full);
        } else if (stat.isFile() && item.includes('pupil_workbook') && item.endsWith('.html')) {
          scanFile(full);
        }
      }
    }

    for (const t of targets) {
      const resolved = path.resolve(t);
      if (!fs.existsSync(resolved)) continue;
      const stat = fs.statSync(resolved);
      if (stat.isDirectory()) {
        scanDir(resolved);
      } else if (stat.isFile()) {
        scanFile(resolved);
      }
    }

    if (totalViolations > 0) {
      console.error(
        `\n❌ Cognitive Clutter Audit Failed: ${totalViolations} violations in ${totalFiles} scanned files.`,
      );
      process.exit(1);
    } else {
      console.log(
        `✅ Cognitive Clutter Audit Passed: 0 violations across all ${totalFiles} scanned workbooks.`,
      );
      process.exit(0);
    }
  } else {
    // Single file Puppeteer audit (legacy/individual)
    const targetPath = targets[0];
    const resolved = path.resolve(targetPath);
    if (fs.existsSync(resolved) && fs.statSync(resolved).isFile()) {
      const content = fs.readFileSync(resolved, 'utf8');
      const lint = lintCognitiveClutter(content);
      if (!lint.clean) {
        console.error(`❌ Cognitive Clutter Found in ${path.basename(resolved)}:`);
        lint.violations.forEach((v) => console.error(`   - ${v}`));
        process.exit(1);
      } else {
        console.log(`✅ Clean: 0 cognitive clutter violations in ${path.basename(resolved)}.`);
        process.exit(0);
      }
    }
  }
}

module.exports = {
  BANNED_PUPIL_FLUFF,
  lintCognitiveClutter,
  auditNarrativeBoldDensity,
  auditPageBudget,
  printSpaceAuditReport,
};
