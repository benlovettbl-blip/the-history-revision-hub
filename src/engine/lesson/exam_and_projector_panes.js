import { cleanQuestionText } from '../../data_parser.js';
import { appStore } from '../store.js';
import { getAssetUrl } from '../assets.js';
import { renderAudioPlaybackBar } from '../speech.js';
import {
  getWorkbookTaskAnchorSync as getWorkbookTaskAnchor,
  getLessonTextbookLocatorSync as getLessonTextbookLocator,
  isStaffModeActive,
} from '../../data/unit_runtime_loader.js';
import { formatExamCopyForViewer } from '../../utils/pupil_exam_copy.js';
import {
  registerUnifiedExamQuestion,
  getCanonicalGcsePaperCode,
  renderInlineTaskTimerBarHTML,
} from '../lesson_exam_practice_panel.js';
import { formatMultiPartExamStemHtml } from '../exam_stem_formatter.js';
import { hasLessonExamPractice } from '../exam_practice_adapter.js';
import { getSourceTourForAsset } from '../source_tour_engine.js';
import { renderKs2WorkbookStationPlaceholder } from '../ks2_workbook_station.js';
import { renderKs3ThinkingLabWorkspaceHTML } from '../ks3_thinking_lab_preview.js';
import { renderLocalWorkbenchDrawerHtml } from '../local_history_customiser.js';
import {
  KS3_CANONICAL_UNITS,
  GCSE_CANONICAL_UNITS,
  isGCSEInteractiveUnit,
  checkIsKs2,
  checkIsKs3,
  checkIsGCSE,
  formatBold,
} from './lesson_taxonomy.js';
import { renderArchivalSourceBody } from './source_drawer_renderer.js';
import { renderSpeakableVocabChipHTML } from './lesson_launchpad_and_donow.js';

export function getWbThinStripStylesHTML() {
  return `
    <style id="wb-thin-strip-styles">
      .wb-unified-station {
        margin: 18px 0 !important;
        scroll-margin-top: 120px;
        border: 1.5px solid #cbd5e1 !important;
        border-radius: 12px !important;
        background: #ffffff !important;
        overflow: hidden !important;
        box-shadow: 0 2px 10px rgba(15, 23, 42, 0.04) !important;
        padding: 0 !important;
      }
      .wb-station-header {
        padding: 11px 18px;
        background: linear-gradient(135deg, #f8fafc 0%, #f1f5f9 100%);
        border-bottom: 1px solid #e2e8f0;
        display: flex;
        justify-content: space-between;
        align-items: center;
        flex-wrap: wrap;
        gap: 10px;
      }
      .wb-strips-stack {
        padding: 10px 14px;
        display: flex;
        flex-direction: column;
        gap: 7px;
        background: #f8fafc;
      }
      details.wb-question-strip,
      details.wb-thin-strip {
        border-radius: 8px;
        overflow: hidden;
        margin: 0;
        background: #ffffff;
        transition: box-shadow 0.15s ease, border-color 0.15s ease;
      }
      details.wb-question-strip > summary,
      details.wb-thin-strip > summary {
        list-style: none;
        cursor: pointer;
        user-select: none;
        padding: 9px 13px;
        min-height: 40px;
        display: flex;
        align-items: flex-start;
        justify-content: space-between;
        gap: 10px;
        outline: none;
        transition: background 0.15s ease;
      }
      details.wb-question-strip > summary::-webkit-details-marker,
      details.wb-thin-strip > summary::-webkit-details-marker {
        display: none;
      }
      details.wb-question-strip.wb-strip-green,
      details.wb-thin-strip.wb-strip-green {
        border: 1.5px solid #a7f3d0;
        border-left: 4.5px solid #10b981;
      }
      details.wb-question-strip.wb-strip-green > summary,
      details.wb-thin-strip.wb-strip-green > summary {
        background: #f0fdf4;
      }
      details.wb-question-strip.wb-strip-green > summary:hover,
      details.wb-thin-strip.wb-strip-green > summary:hover {
        background: #dcfce7;
      }
      details.wb-question-strip.wb-strip-green[open] > summary,
      details.wb-thin-strip.wb-strip-green[open] > summary {
        background: #ecfdf5;
        border-bottom: 1px solid #bbf7d0;
      }
      details.wb-question-strip.wb-strip-blue,
      details.wb-thin-strip.wb-strip-blue {
        border: 1.5px solid #bfdbfe;
        border-left: 4.5px solid #2563eb;
      }
      details.wb-question-strip.wb-strip-blue > summary,
      details.wb-thin-strip.wb-strip-blue > summary {
        background: #eff6ff;
      }
      details.wb-question-strip.wb-strip-blue > summary:hover,
      details.wb-thin-strip.wb-strip-blue > summary:hover {
        background: #dbeafe;
      }
      details.wb-question-strip.wb-strip-blue[open] > summary,
      details.wb-thin-strip.wb-strip-blue[open] > summary {
        background: #eff6ff;
        border-bottom: 1px solid #bfdbfe;
      }
      .wb-strip-left {
        display: flex;
        align-items: flex-start;
        gap: 8px;
        flex: 1 1 auto;
        min-width: 0;
      }
      .wb-origin-pill {
        flex-shrink: 0;
        display: inline-flex;
        align-items: center;
        gap: 5px;
        font-size: 0.7rem;
        font-weight: 800;
        text-transform: uppercase;
        letter-spacing: 0.35px;
        padding: 2.5px 8px;
        margin-top: 1px;
        border-radius: 9999px;
        white-space: nowrap;
      }
      .wb-origin-green {
        background: #d1fae5;
        color: #065f46;
        border: 1px solid #6ee7b7;
      }
      .wb-origin-blue {
        background: #dbeafe;
        color: #1e40af;
        border: 1px solid #93c5fd;
      }
      .wb-tariff-pill {
        flex-shrink: 0;
        background: #0f172a;
        color: #ffffff;
        font-size: 0.72rem;
        font-weight: 800;
        padding: 2.5px 8px;
        margin-top: 1px;
        border-radius: 5px;
        letter-spacing: 0.3px;
        white-space: nowrap;
      }
      .wb-stem-preview,
      .wb-strip-stem {
        flex: 1 1 auto;
        min-width: 0;
        white-space: normal;
        display: block;
        overflow: visible;
        font-size: 0.89rem;
        font-weight: 600;
        color: #0f172a;
        line-height: 1.4;
      }
      details.wb-question-strip[open] .wb-stem-preview,
      details.wb-question-strip[open] .wb-strip-stem,
      .wb-thin-strip[open] .wb-stem-preview,
      .wb-thin-strip[open] .wb-strip-stem {
        display: block;
        overflow: visible;
        font-size: 0.96rem;
        font-weight: 700;
        line-height: 1.44;
      }
      .wb-strip-right {
        flex-shrink: 0;
        display: flex;
        align-items: center;
        gap: 8px;
        padding-top: 1px;
      }
      .wb-mins-pill {
        display: inline-flex;
        align-items: center;
        gap: 4px;
        font-size: 0.73rem;
        font-weight: 700;
        color: #475569;
        background: #ffffff;
        border: 1px solid #cbd5e1;
        padding: 2px 7px;
        border-radius: 9999px;
        white-space: nowrap;
      }
      .wb-strip-toggle-txt {
        display: inline-flex;
        align-items: center;
        gap: 5px;
        font-size: 0.76rem;
        font-weight: 700;
        color: #334155;
        white-space: nowrap;
      }
      @media (max-width: 760px) {
        .wb-station-header {
          padding: 10px 12px;
        }
        .wb-strips-stack {
          padding: 8px 10px;
        }
        details.wb-question-strip > summary,
        details.wb-thin-strip > summary {
          flex-wrap: wrap !important;
          align-items: center !important;
          row-gap: 6px !important;
          column-gap: 6px !important;
          padding: 10px 11px !important;
        }
        details.wb-question-strip > summary > .wb-strip-left,
        details.wb-thin-strip > summary > .wb-strip-left {
          display: contents !important;
        }
        details.wb-question-strip > summary .wb-origin-pill,
        details.wb-thin-strip > summary .wb-origin-pill {
          order: 1;
          font-size: 0.66rem;
          padding: 2px 7px;
        }
        details.wb-question-strip > summary .wb-tariff-pill,
        details.wb-thin-strip > summary .wb-tariff-pill {
          order: 2;
          font-size: 0.68rem;
          padding: 2px 7px;
          white-space: normal;
          max-width: 100%;
        }
        details.wb-question-strip > summary > .wb-strip-right,
        details.wb-thin-strip > summary > .wb-strip-right {
          order: 3;
          margin-left: auto;
          gap: 6px;
        }
        details.wb-question-strip > summary .wb-stem-preview,
        details.wb-question-strip > summary .wb-strip-stem,
        details.wb-thin-strip > summary .wb-stem-preview,
        details.wb-thin-strip > summary .wb-strip-stem {
          order: 4;
          flex: 1 1 100% !important;
          width: 100% !important;
          min-width: 100% !important;
          margin-top: 2px;
          font-size: 0.88rem;
          line-height: 1.38;
          word-break: normal !important;
          overflow-wrap: break-word !important;
        }
        .wb-strip-body {
          padding: 10px 12px 12px 12px;
        }
      }
      .wb-strip-caret {
        font-size: 0.72rem;
        transition: transform 0.2s ease;
      }
      details.wb-question-strip .wb-lbl-open,
      details.wb-thin-strip .wb-lbl-open {
        display: none;
      }
      details.wb-question-strip[open] .wb-lbl-closed,
      details.wb-thin-strip[open] .wb-lbl-closed {
        display: none;
      }
      details.wb-question-strip[open] .wb-lbl-open,
      details.wb-thin-strip[open] .wb-lbl-open {
        display: inline;
      }
      details.wb-question-strip[open] .wb-strip-caret,
      details.wb-thin-strip[open] .wb-strip-caret {
        transform: rotate(180deg);
      }
      .wb-strip-body {
        padding: 12px 16px 14px 16px;
        background: #ffffff;
      }
      .exam-stimulus-single {
        margin: 4px 0 12px 0;
      }
      .wb-strip-body .p3-pane-cell {
        padding: 0 !important;
        margin: 0 !important;
        box-shadow: none !important;
        background: #ffffff !important;
        border: 1.5px solid #94a3b8;
        border-radius: 8px;
        overflow: hidden !important;
        display: flex !important;
        flex-direction: column !important;
        box-sizing: border-box !important;
        min-width: 0 !important;
      }
      .wb-strip-body .p3-adjoined-pair {
        border: 1.5px solid #94a3b8 !important;
        border-radius: 8px !important;
        overflow: hidden !important;
        margin: 4px 0 12px 0 !important;
        background: #ffffff !important;
        display: grid !important;
        grid-template-columns: 1fr !important;
        gap: 0 !important;
      }
      .wb-strip-body .p3-adjoined-pair > .p3-pane-cell {
        border: none !important;
        border-radius: 0 !important;
      }
      @media (max-width: 767px) {
        .wb-strip-body .p3-adjoined-pair > .p3-pane-cell + .p3-pane-cell {
          border-top: 1px solid #cbd5e1 !important;
        }
      }
      @media (min-width: 768px) {
        .wb-strip-body .p3-adjoined-pair {
          grid-template-columns: repeat(2, minmax(0, 1fr)) !important;
        }
        .wb-strip-body .p3-adjoined-pair > .p3-pane-cell:nth-child(odd):not(:last-child) {
          border-right: 1px solid #cbd5e1 !important;
        }
        .wb-strip-body .p3-adjoined-pair > .p3-pane-cell:nth-child(n + 3) {
          border-top: 1px solid #cbd5e1 !important;
        }
      }
      .wb-strip-body .p3-quad-matrix {
        border: 1.5px solid #94a3b8 !important;
        border-radius: 8px !important;
        overflow: hidden !important;
        margin: 4px 0 12px 0 !important;
        background: #ffffff !important;
      }
      .wb-strip-body .p3-quad-top-row,
      .wb-strip-body .p3-quad-bottom-row {
        display: grid !important;
        grid-template-columns: 1fr !important;
        gap: 0 !important;
        margin: 0 !important;
        padding: 0 !important;
      }
      .wb-strip-body .p3-quad-matrix .p3-pane-cell {
        border: none !important;
        border-radius: 0 !important;
      }
      @media (max-width: 767px) {
        .wb-strip-body .p3-quad-top-row > .p3-pane-cell + .p3-pane-cell,
        .wb-strip-body .p3-quad-bottom-row > .p3-pane-cell + .p3-pane-cell {
          border-top: 1px solid #cbd5e1 !important;
        }
      }
      @media (min-width: 768px) {
        .wb-strip-body .p3-quad-top-row,
        .wb-strip-body .p3-quad-bottom-row {
          grid-template-columns: repeat(2, minmax(0, 1fr)) !important;
        }
        .wb-strip-body .p3-quad-top-row > .p3-pane-cell:first-child:not(:last-child),
        .wb-strip-body .p3-quad-bottom-row > .p3-pane-cell:first-child:not(:last-child) {
          border-right: 1px solid #cbd5e1 !important;
        }
      }
      .wb-strip-body .p3-quad-seam {
        border-top: 1.5px solid #cbd5e1 !important;
        border-bottom: 1px solid #cbd5e1 !important;
        background: #eff6ff !important;
        padding: 3px 10px !important;
        min-height: 24px !important;
        display: flex !important;
        align-items: center !important;
        justify-content: space-between !important;
        flex-wrap: wrap !important;
        gap: 8px !important;
        font-size: 0.74rem !important;
        line-height: 1.25 !important;
        color: #1e3a8a !important;
      }
      .wb-strip-body .p3-quad-seam-text {
        font-weight: 600;
        min-width: 0;
        flex: 1 1 auto;
      }
      .wb-strip-body .p3-quad-seam-actions {
        display: inline-flex !important;
        align-items: center !important;
        gap: 6px !important;
        flex-shrink: 0 !important;
      }
      .wb-strip-body .p3-quad-matrix.p3-quad-bottom-hidden .p3-quad-seam {
        border-bottom: none !important;
      }
      .wb-strip-body .p3-quad-matrix.p3-quad-bottom-hidden .p3-quad-bottom-row {
        display: none !important;
      }
      .wb-strip-body .p3-seam-btn {
        background: #ffffff !important;
        color: #1e3a8a !important;
        border: 1px solid #93c5fd !important;
        border-radius: 4px !important;
        padding: 1.5px 7px !important;
        font-size: 0.7rem !important;
        font-weight: 700 !important;
        line-height: 1.25 !important;
        cursor: pointer !important;
        white-space: nowrap !important;
        transition: background 0.15s ease, border-color 0.15s ease !important;
      }
      .wb-strip-body .p3-seam-btn:hover {
        background: #dbeafe !important;
        border-color: #3b82f6 !important;
      }
      .wb-strip-body .p3-seam-btn.is-active {
        background: #1e3a8a !important;
        color: #ffffff !important;
        border-color: #1e3a8a !important;
      }
      .wb-strip-body .p3-pane-header {
        display: flex !important;
        flex-direction: row !important;
        flex-wrap: wrap !important;
        align-items: center !important;
        justify-content: space-between !important;
        padding: 7px 10px !important;
        margin: 0 !important;
        gap: 6px 10px !important;
        min-height: 28px !important;
        box-sizing: border-box !important;
      }
      .wb-strip-body .p3-pane-interp > .p3-pane-header {
        background: #fff7ed !important;
        border-bottom: 1px solid #fed7aa !important;
      }
      .wb-strip-body .p3-pane-source > .p3-pane-header {
        background: #f1f5f9 !important;
        border-bottom: 1px solid #e2e8f0 !important;
      }
      .wb-strip-body .p3-pane-header-left {
        display: flex !important;
        align-items: flex-start !important;
        gap: 7px !important;
        min-width: 200px !important;
        flex: 1 1 240px !important;
        overflow: visible !important;
      }
      .wb-strip-body .p3-pane-img-only {
        display: flex !important;
        flex-direction: column !important;
        align-items: center !important;
        justify-content: center !important;
        padding: 12px 14px !important;
        flex: 1 1 auto !important;
        background: #f8fafc !important;
      }
      .wb-strip-body .p3-pane-img-only img.archival-image {
        max-height: 260px !important;
        width: auto !important;
        max-width: 100% !important;
        object-fit: contain !important;
        border-radius: 6px !important;
        box-shadow: 0 2px 8px rgba(15, 23, 42, 0.08) !important;
      }
      .wb-strip-body .p3-pane-badge {
        color: #ffffff !important;
        padding: 2px 6px !important;
        margin-top: 1px !important;
        border-radius: 4px !important;
        font-size: 0.64rem !important;
        font-weight: 800 !important;
        letter-spacing: 0.35px !important;
        line-height: 1.15 !important;
        flex-shrink: 0 !important;
        white-space: nowrap !important;
        text-transform: uppercase !important;
      }
      .wb-strip-body .p3-pane-badge-interp {
        background: #9a3412 !important;
      }
      .wb-strip-body .p3-pane-badge-source {
        background: #1e40af !important;
      }
      .wb-strip-body .p3-pane-prov,
      .p3-pane-prov.archival-source-body {
        font-family: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif !important;
        font-size: 0.72rem !important;
        font-weight: 600 !important;
        line-height: 1.24 !important;
        color: #1e293b !important;
        white-space: normal !important;
        overflow: visible !important;
        margin: 0 !important;
        padding: 0 !important;
        background: transparent !important;
        border: none !important;
        border-radius: 0 !important;
        box-shadow: none !important;
      }
      .wb-strip-body .p3-pane-header-right {
        flex-shrink: 0 !important;
        display: inline-flex !important;
        align-items: center !important;
      }
      .flat-inline-audio {
        display: inline-flex !important;
        align-items: center !important;
        gap: 4px !important;
        margin: 0 !important;
        padding: 0 !important;
        flex-shrink: 0 !important;
      }
      .wb-strip-body .flat-inline-audio .read-aloud-btn,
      .wb-strip-body .flat-inline-audio .read-aloud-stop-btn,
      .flat-inline-audio .read-aloud-btn,
      .flat-inline-audio .read-aloud-stop-btn {
        height: 22px !important;
        min-height: 22px !important;
        padding: 2px 7px !important;
        font-size: 0.71rem !important;
        line-height: 1 !important;
        border-radius: 4px !important;
        margin: 0 !important;
      }
      .wb-strip-body .p3-pane-body {
        padding: 0 !important;
        margin: 0 !important;
        background: transparent !important;
        flex: 1 1 auto !important;
        display: flex !important;
        flex-direction: column !important;
        min-width: 0 !important;
      }
      .wb-strip-body .p3-pane-prose {
        padding: 8px 11px !important;
        margin: 0 !important;
        border: none !important;
        border-radius: 0 !important;
        background: transparent !important;
        box-shadow: none !important;
        font-family: 'Georgia', serif !important;
        font-style: italic !important;
        font-size: 0.855rem !important;
        line-height: 1.43 !important;
        color: #1e293b !important;
        max-height: none !important;
        overflow-y: visible !important;
        box-sizing: border-box !important;
        width: 100% !important;
        white-space: pre-line;
      }
      .wb-strip-body .p3-quad-matrix .p3-pane-prose {
        max-height: 215px !important;
        overflow-y: auto !important;
      }
      .wb-strip-body .p3-pane-interp-prose {
        white-space: normal;
      }
      .wb-strip-body .p3-pane-body.p3-pane-media-split {
        display: flex !important;
        flex-direction: row !important;
        align-items: flex-start !important;
        gap: 10px !important;
        padding: 8px 11px !important;
        max-height: none !important;
        overflow-y: visible !important;
        box-sizing: border-box !important;
      }
      .wb-strip-body .p3-quad-matrix .p3-pane-body.p3-pane-media-split {
        max-height: 215px !important;
        overflow-y: auto !important;
      }
      .wb-strip-body .p3-pane-thumb-side {
        width: 110px !important;
        flex-shrink: 0 !important;
        text-align: center !important;
        cursor: zoom-in !important;
      }
      .wb-strip-body .p3-pane-thumb-side img.archival-image {
        width: 110px !important;
        max-width: 110px !important;
        max-height: 115px !important;
        height: auto !important;
        object-fit: contain !important;
        display: block !important;
        margin: 0 auto !important;
        border: 1px solid #cbd5e1 !important;
        border-radius: 4px !important;
        background: #f8fafc !important;
        cursor: zoom-in !important;
      }
      .wb-strip-body .p3-pane-media-split .p3-pane-prose {
        padding: 0 !important;
        max-height: none !important;
        overflow: visible !important;
        flex: 1 1 auto !important;
        width: auto !important;
        min-width: 0 !important;
      }
      .wb-strip-body .p3-pane-body.p3-pane-img-only {
        padding: 6px 10px !important;
        align-items: center !important;
        justify-content: center !important;
        text-align: center !important;
        max-height: none !important;
        overflow: visible !important;
        cursor: zoom-in !important;
        box-sizing: border-box !important;
        flex: 1 1 auto !important;
      }
      .wb-strip-body .p3-quad-matrix .p3-pane-body.p3-pane-img-only {
        max-height: 215px !important;
        overflow: hidden !important;
      }
      .wb-strip-body .p3-pane-body.p3-pane-img-only img.archival-image {
        max-height: 190px !important;
        max-width: 100% !important;
        width: auto !important;
        height: auto !important;
        object-fit: contain !important;
        display: block !important;
        margin: 0 auto !important;
        border-radius: 4px !important;
        cursor: zoom-in !important;
      }
      .wb-strip-body .p3-quad-matrix .p3-pane-body.p3-pane-img-only img.archival-image {
        max-height: 135px !important;
      }
      .wb-strip-body .p3-pane-body.p3-pane-img-only.has-brief-caption img.archival-image {
        max-height: 114px !important;
      }
      .wb-strip-body .p3-zoom-hint {
        margin-top: 3px !important;
        font-size: 0.68rem !important;
        font-weight: 600 !important;
        line-height: 1.2 !important;
        color: #475569 !important;
      }
      .wb-strip-body .p3-pane-thumb-side:hover .p3-zoom-hint,
      .wb-strip-body .p3-pane-body.p3-pane-img-only:hover .p3-zoom-hint {
        color: #1d4ed8 !important;
      }
      .wb-strip-body .p3-img-caption-compact {
        margin-top: 2px !important;
        font-family: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif !important;
        font-style: normal !important;
        font-size: 0.72rem !important;
        line-height: 1.25 !important;
        color: #334155 !important;
        white-space: normal !important;
        overflow: visible !important;
        padding: 0 !important;
        max-height: none !important;
      }
      .wb-interactive-chip {
        cursor: pointer !important;
        user-select: none !important;
        transition: background-color 0.14s ease, border-color 0.14s ease, color 0.14s ease, opacity 0.14s ease !important;
        display: inline-block !important;
      }
      .wb-interactive-chip:hover {
        filter: brightness(0.96);
      }
      .wb-interactive-chip.is-struck {
        text-decoration-line: line-through !important;
        text-decoration-style: solid !important;
        text-decoration-color: #334155 !important;
        text-decoration-thickness: 1.5px !important;
        opacity: 0.68 !important;
        background: #f1f5f9 !important;
        color: #64748b !important;
        border-color: #cbd5e1 !important;
      }
      .laptop-only-response-box {
        display: none;
      }
      .laptop-mode-active .laptop-only-response-box {
        display: block;
      }
      @media (max-width: 680px) {
        .wb-mins-pill {
          display: none;
        }
      }

      /* === Stage 5 Unified Calm Museum UX (Edexcel, AQA & OCR J198) === */
      .hh-s5-station {
        --hh-s5-accent: #1e3a8a;
        --hh-s5-accent-soft: #eff6ff;
        --hh-s5-accent-border: #bfdbfe;
        border: 1.5px solid #cbd5e1 !important;
        border-radius: 14px !important;
        background: #ffffff !important;
        box-shadow: 0 4px 16px rgba(15, 23, 42, 0.04) !important;
      }
      .hh-s5-station .wb-station-header {
        background: #ffffff;
        border-bottom: 1.5px solid #e2e8f0;
        padding: 13px 18px;
      }
      .hh-s5-station-icon {
        width: 34px;
        height: 34px;
        border-radius: 9px;
        background: var(--hh-s5-accent, #1e3a8a);
        color: #ffffff;
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 0.96rem;
        flex-shrink: 0;
      }
      .hh-s5-station-title {
        margin: 0;
        font-family: var(--font-display, 'Outfit', 'Inter', sans-serif);
        font-size: 1.08rem;
        font-weight: 800;
        color: #0f172a;
        line-height: 1.22;
      }
      .hh-s5-station-sub {
        font-size: 0.74rem;
        color: #64748b;
        font-weight: 600;
        margin-top: 2px;
      }
      .hh-s5-count-badge {
        font-size: 0.72rem;
        font-weight: 700;
        color: #475569;
        background: #f1f5f9;
        border: 1px solid #cbd5e1;
        padding: 4px 9px;
        border-radius: 999px;
        white-space: nowrap;
      }
      .hh-s5-header-btn {
        background: #ffffff;
        color: #334155;
        border: 1px solid #cbd5e1;
        border-radius: 7px;
        padding: 5px 10px;
        font-size: 0.77rem;
        font-weight: 700;
        cursor: pointer;
        display: inline-flex;
        align-items: center;
        gap: 5px;
        transition: background 0.14s ease, border-color 0.14s ease;
      }
      .hh-s5-header-btn:hover {
        background: #f8fafc;
        border-color: #94a3b8;
      }
      .hh-s5-viva-btn {
        background: #eef2ff;
        color: #312e81;
        border-color: #a5b4fc;
      }
      .hh-s5-ocr-quote-key {
        background: #ecfdf5;
        color: #065f46;
        border: 1px solid #a7f3d0;
        font-size: 0.73rem;
        font-weight: 800;
        padding: 4px 9px;
        border-radius: 7px;
        white-space: nowrap;
      }
      .hh-s5-ocr-period-rule {
        display: flex;
        align-items: flex-start;
        gap: 9px;
        background: #f8fafc;
        border: 1px solid #cbd5e1;
        border-left: 3.5px solid #0d9488;
        border-radius: 8px;
        padding: 9px 13px;
        font-size: 0.84rem;
        line-height: 1.48;
        color: #0f172a;
        margin-bottom: 4px;
      }
      .hh-s5-ocr-period-rule > i {
        color: #0d9488;
        margin-top: 2px;
      }
      .hh-s5-station .wb-strips-stack {
        background: #f8fafc;
        padding: 12px 14px;
        gap: 9px;
      }
      /* Neutralise green/blue rainbow strip backgrounds into calm museum cards */
      details.hh-s5-strip.wb-strip-green,
      details.hh-s5-strip.wb-strip-blue {
        border: 1px solid #cbd5e1;
        border-left: 3.5px solid var(--hh-s5-accent, #1e3a8a);
        border-radius: 10px;
        background: #ffffff;
        box-shadow: 0 1px 3px rgba(15, 23, 42, 0.03);
      }
      details.hh-s5-strip.hh-s5-strip-extra {
        border-left-color: #64748b;
      }
      details.hh-s5-strip.wb-strip-green > summary,
      details.hh-s5-strip.wb-strip-blue > summary {
        background: #ffffff;
        padding: 11px 14px;
        align-items: flex-start;
      }
      details.hh-s5-strip.wb-strip-green > summary:hover,
      details.hh-s5-strip.wb-strip-blue > summary:hover {
        background: #f8fafc;
      }
      details.hh-s5-strip.wb-strip-green[open] > summary,
      details.hh-s5-strip.wb-strip-blue[open] > summary {
        background: #f8fafc;
        border-bottom: 1px solid #e2e8f0;
      }
      .hh-s5-summary-grid {
        display: flex;
        flex-direction: column;
        align-items: flex-start;
        gap: 6px;
        flex: 1 1 auto;
        min-width: 0;
      }
      .hh-s5-summary-meta {
        display: flex;
        align-items: center;
        flex-wrap: wrap;
        gap: 7px;
      }
      .hh-s5-chevron {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        width: 16px;
        height: 16px;
        font-size: 0.7rem;
        color: #475569;
        flex-shrink: 0;
      }
      @media (prefers-reduced-motion: no-preference) {
        .hh-s5-chevron {
          transition: transform 0.18s ease;
        }
      }
      details.hh-s5-strip[open] > summary .hh-s5-chevron {
        transform: rotate(90deg);
        color: var(--hh-s5-accent, #1e3a8a);
      }
      details.hh-s5-strip .wb-origin-pill.wb-origin-green,
      details.hh-s5-strip .wb-origin-pill.wb-origin-blue {
        background: transparent;
        color: #64748b;
        border: none;
        font-weight: 600;
        font-size: 0.74rem;
        text-transform: none;
        letter-spacing: 0;
        padding: 0;
        display: inline-flex;
        align-items: center;
        gap: 4px;
      }
      details.hh-s5-strip .hh-s5-summary-meta .hh-s5-chevron {
        order: 0;
      }
      details.hh-s5-strip .hh-s5-summary-meta .wb-tariff-pill {
        order: 1;
      }
      details.hh-s5-strip .hh-s5-summary-meta .wb-origin-pill {
        order: 2;
      }
      .hh-s5-meta-dot {
        opacity: 0.55;
        margin: 0 1px;
      }
      details.hh-s5-strip .wb-stem-preview,
      details.hh-s5-strip .wb-strip-stem {
        font-size: 0.94rem;
        font-weight: 650;
        color: #0f172a;
        line-height: 1.46;
        padding-left: 23px;
        width: 100%;
        box-sizing: border-box;
      }
      details.hh-s5-strip[open] .wb-stem-preview,
      details.hh-s5-strip[open] .wb-strip-stem {
        font-size: 0.97rem;
        font-weight: 700;
      }
      .hh-s5-bullet-box {
        background: #f8fafc;
        border: 1px solid #cbd5e1;
        border-left: 3.5px solid var(--hh-s5-accent, #1e3a8a);
        border-radius: 8px;
        padding: 10px 14px;
        margin: 4px 0 12px 0;
      }
      .hh-s5-bullet-head {
        font-size: 0.77rem;
        font-weight: 800;
        color: #334155;
        text-transform: uppercase;
        letter-spacing: 0.4px;
        margin-bottom: 5px;
      }
      .hh-s5-bullet-list {
        margin: 0;
        padding-left: 20px;
        font-size: 0.91rem;
        color: #0f172a;
        font-weight: 600;
        line-height: 1.48;
      }
      .hh-s5-bullet-foot {
        font-size: 0.79rem;
        color: #475569;
        font-style: italic;
        margin-top: 5px;
      }
      .hh-s5-toolbar {
        display: flex;
        align-items: center;
        justify-content: space-between;
        flex-wrap: wrap;
        gap: 8px;
        margin-top: 6px;
        padding-top: 4px;
      }
      .hh-s5-toolbar-group {
        display: flex;
        align-items: center;
        flex-wrap: wrap;
        gap: 6px;
      }
      .hh-s5-toolbar-right {
        margin-left: auto;
      }
      .hh-s5-pill-btn {
        background: #ffffff;
        color: #1e293b;
        border: 1px solid #cbd5e1;
        border-radius: 7px;
        padding: 5px 10px;
        font-size: 0.79rem;
        font-weight: 650;
        cursor: pointer;
        text-decoration: none;
        display: inline-flex;
        align-items: center;
        gap: 5px;
        white-space: nowrap;
        transition: background 0.14s ease, border-color 0.14s ease;
      }
      .hh-s5-pill-btn:hover {
        background: #f8fafc;
        border-color: #94a3b8;
      }
      .hh-s5-pill-btn .wb-dd-chevron {
        font-size: 0.63rem;
        opacity: 0.7;
      }
      .hh-s5-pill-btn-model {
        background: #f0fdf4;
        border-color: #86efac;
        color: #166534;
        font-weight: 700;
      }
      .hh-s5-pill-btn-model:hover {
        background: #dcfce7;
        border-color: #4ade80;
      }
      .hh-s5-ghost-btn {
        background: transparent;
        color: #475569;
        border: 1px solid transparent;
        border-radius: 7px;
        padding: 5px 8px;
        font-size: 0.78rem;
        font-weight: 650;
        cursor: pointer;
        text-decoration: none;
        display: inline-flex;
        align-items: center;
        gap: 5px;
        white-space: nowrap;
        transition: background 0.14s ease, border-color 0.14s ease, color 0.14s ease;
      }
      .hh-s5-ghost-btn:hover {
        background: #f1f5f9;
        border-color: #cbd5e1;
        color: #0f172a;
      }
      .hh-s5-icon-btn {
        padding: 5px 7px;
        min-width: 28px;
        justify-content: center;
      }
      .hh-s5-toolbar-sep {
        width: 1px;
        height: 18px;
        background: #e2e8f0;
        margin: 0 2px;
        flex-shrink: 0;
      }
      .hh-s5-help-section + .hh-s5-help-section {
        margin-top: 12px;
        padding-top: 12px;
        border-top: 1px solid #e2e8f0;
      }
      .hh-s5-panel {
        background: #f8fafc;
        border: 1px solid #cbd5e1;
        border-radius: 9px;
        padding: 12px 14px;
        margin-top: 10px;
      }
      .hh-s5-drawer-head {
        display: flex;
        align-items: center;
        justify-content: space-between;
        flex-wrap: wrap;
        gap: 8px;
        margin-bottom: 8px;
      }
      .hh-s5-drawer-kicker {
        font-size: 0.77rem;
        font-weight: 800;
        color: #1e293b;
        text-transform: uppercase;
        letter-spacing: 0.45px;
        display: inline-flex;
        align-items: center;
        gap: 6px;
      }
      .hh-s5-drawer-hint {
        font-size: 0.73rem;
        font-weight: 600;
        color: #64748b;
      }
      .hh-s5-chip-wrap {
        display: flex;
        flex-wrap: wrap;
        gap: 6px;
        align-items: center;
      }
      .hh-s5-conn-chip {
        background: #ffffff;
        border: 1px solid #cbd5e1;
        color: #1e293b;
        font-size: 0.79rem;
        font-weight: 600;
        padding: 2px 9px;
        border-radius: 999px;
      }
      .hh-s5-tip-callout {
        display: flex;
        align-items: flex-start;
        gap: 8px;
        background: #ffffff;
        border: 1px solid #cbd5e1;
        border-left: 3px solid var(--hh-s5-accent, #2563eb);
        border-radius: 7px;
        padding: 8px 12px;
        font-size: 0.85rem;
        line-height: 1.48;
        color: #1e293b;
        margin-bottom: 10px;
      }
      .hh-s5-tip-callout > i {
        color: var(--hh-s5-accent, #2563eb);
        margin-top: 2px;
      }
      .hh-s5-guidance-line {
        font-size: 0.85rem;
        color: #475569;
        margin: 0 0 10px 0;
        font-style: italic;
      }
      .hh-s5-steps-list {
        display: flex;
        flex-direction: column;
        gap: 7px;
      }
      .hh-s5-step-row {
        display: grid;
        grid-template-columns: auto 1fr;
        gap: 9px;
        align-items: start;
        background: #ffffff;
        border: 1px solid #e2e8f0;
        border-radius: 7px;
        padding: 8px 11px;
        font-size: 0.86rem;
        line-height: 1.46;
        color: #1e293b;
      }
      .hh-s5-step-tag {
        background: #0f172a;
        color: #ffffff;
        font-family: monospace;
        font-size: 0.74rem;
        font-weight: 800;
        padding: 2px 7px;
        border-radius: 4px;
      }
      .hh-s5-step-starter {
        margin-top: 4px;
        font-size: 0.82rem;
        color: #1e40af;
        font-style: italic;
      }
      .hh-s5-rule-note {
        margin-top: 8px;
        padding: 7px 11px;
        background: #ffffff;
        border: 1px solid #e2e8f0;
        border-left: 3px solid #64748b;
        border-radius: 6px;
        font-size: 0.81rem;
        color: #334155;
        line-height: 1.45;
      }
      .hh-s5-subblock {
        margin-top: 10px;
      }
      .hh-s5-subkicker {
        font-size: 0.76rem;
        font-weight: 800;
        color: #475569;
        text-transform: uppercase;
        letter-spacing: 0.4px;
        margin-bottom: 5px;
      }
      .hh-s5-starter-list {
        margin: 0;
        padding-left: 18px;
        font-size: 0.87rem;
        color: #334155;
        line-height: 1.48;
      }
      .hh-s5-alert-box {
        border-radius: 7px;
        padding: 8px 11px;
        margin-top: 10px;
        font-size: 0.83rem;
        line-height: 1.44;
      }
      .hh-s5-alert-box ul {
        margin: 5px 0 0 0;
        padding-left: 18px;
      }
      .hh-s5-alert-red {
        background: #fef2f2;
        border: 1px solid #fecaca;
        color: #991b1b;
      }
      .hh-s5-alert-green {
        background: #f0fdf4;
        border: 1px solid #bbf7d0;
        color: #166534;
      }
      .hh-s5-model-panel {
        margin-top: 12px;
        background: #ffffff;
        border: 1.5px solid #cbd5e1;
        border-top: 3px solid #10b981;
        border-radius: 10px;
        padding: 14px 16px;
      }
      .hh-s5-markscheme-band {
        background: #f8fafc;
        border: 1px solid #e2e8f0;
        border-left: 3px solid #475569;
        border-radius: 6px;
        padding: 8px 11px;
        margin-bottom: 11px;
        font-size: 0.82rem;
        line-height: 1.46;
        color: #334155;
      }
      .hh-s5-tier-tabs {
        display: flex;
        gap: 6px;
        flex-wrap: wrap;
        margin-bottom: 12px;
        background: #f8fafc;
        border: 1px solid #e2e8f0;
        padding: 5px;
        border-radius: 8px;
      }
      .hh-s5-model-prose {
        font-family: 'Lora', Georgia, serif;
        font-size: 0.96rem;
        line-height: 1.66;
        color: #0f172a;
      }
      .hh-s5-model-prose p {
        margin: 0 0 12px 0;
      }
      .hh-s5-model-prose p:last-child {
        margin-bottom: 0;
      }
      .hh-s5-wordcount-pill {
        font-size: 0.74rem;
        font-weight: 700;
        color: #475569;
        background: #f8fafc;
        padding: 2px 8px;
        border-radius: 999px;
        border: 1px solid #cbd5e1;
        white-space: nowrap;
      }
      .hh-s5-dual-options-grid {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(260px, 1fr));
        gap: 12px;
        margin-bottom: 8px;
      }
      .hh-s5-dual-option-card {
        background: #f8fafc;
        border: 1px solid #cbd5e1;
        border-top: 3px solid #10b981;
        border-radius: 8px;
        padding: 11px 13px;
      }
      .hh-s5-dual-option-head {
        display: flex;
        justify-content: space-between;
        align-items: center;
        gap: 6px;
        margin-bottom: 7px;
        padding-bottom: 5px;
        border-bottom: 1px solid #e2e8f0;
        font-size: 0.75rem;
        font-weight: 800;
        color: #065f46;
        text-transform: uppercase;
      }
      /* OCR Passage Card & Green Direct-Quote + AO1/AO2/AO3 Breakdown */
      .hh-s5-ocr-passage {
        background: #fffbeb;
        border: 1px solid #fcd34d;
        border-left: 3.5px solid #d97706;
        border-radius: 9px;
        padding: 12px 14px;
        margin: 2px 0 12px 0;
      }
      .hh-s5-ocr-passage-kicker {
        font-size: 0.73rem;
        font-weight: 800;
        color: #92400e;
        text-transform: uppercase;
        letter-spacing: 0.4px;
        margin-bottom: 3px;
      }
      .hh-s5-ocr-passage-prov {
        font-size: 0.81rem;
        color: #78350f;
        font-style: italic;
        margin-bottom: 7px;
      }
      .hh-s5-ocr-passage-img {
        max-height: 210px;
        object-fit: contain;
        border-radius: 7px;
        margin-bottom: 8px;
        display: block;
        background: #0f172a;
        padding: 6px;
        cursor: zoom-in;
      }
      .hh-s5-ocr-passage-prose {
        font-family: 'Lora', Georgia, serif;
        font-size: 0.95rem;
        line-height: 1.62;
        color: #1e293b;
      }
      mark.ocr-quote-green {
        background: #dcfce7;
        color: #065f46;
        border-bottom: 2px solid #22c55e;
        border-radius: 3px;
        padding: 0 3px;
        font-weight: 600;
      }
      .hh-s5-ao-legend {
        display: none;
        margin: 0 0 6px 0;
        padding: 8px 12px;
        background: #ffffff;
        border: 1px solid #cbd5e1;
        border-radius: 8px;
        font-size: 0.8rem;
        gap: 8px;
        flex-wrap: wrap;
        align-items: center;
      }
      .ocr-ao-mode-active .hh-s5-ao-legend {
        display: flex;
      }
      .ocr-ao-mode-active .ocr-ao1-span {
        background: #dbeafe;
        color: #1e3a8a;
        border-radius: 4px;
        padding: 1px 4px;
      }
      .ocr-ao-mode-active .ocr-ao2-span {
        background: #fef3c7;
        color: #92400e;
        border-radius: 4px;
        padding: 1px 4px;
      }
      .ocr-ao-mode-active .ocr-ao3-span {
        background: #f3e8ff;
        color: #6b21a8;
        border-radius: 4px;
        padding: 1px 4px;
      }
      /* Extra Unseen Exam Practice Divider & Stack */
      .hh-s5-extra-section {
        margin-top: 4px;
      }
      .hh-s5-extra-toggle {
        width: 100%;
        background: #ffffff;
        border: 1px dashed #94a3b8;
        border-radius: 9px;
        padding: 9px 14px;
        cursor: pointer;
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 10px;
        color: #334155;
        font-size: 0.82rem;
        font-weight: 700;
        transition: background 0.14s ease, border-color 0.14s ease;
      }
      .hh-s5-extra-toggle:hover {
        background: #f1f5f9;
        border-color: #64748b;
      }
      .hh-s5-extra-toggle-left {
        display: inline-flex;
        align-items: center;
        gap: 7px;
      }
      .hh-s5-extra-caret {
        font-size: 0.7rem;
        transition: transform 0.18s ease;
      }
      .hh-s5-extra-toggle[aria-expanded="true"] .hh-s5-extra-caret {
        transform: rotate(90deg);
      }
      .hh-s5-extra-toggle[aria-expanded="true"] .hh-s5-extra-toggle-hint {
        display: none;
      }
      .hh-s5-extra-toggle-hint {
        font-size: 0.74rem;
        font-weight: 600;
        color: #64748b;
      }
      .hh-s5-extra-stack {
        margin-top: 8px;
        display: flex;
        flex-direction: column;
        gap: 8px;
      }
      .hh-s5-extra-stack[hidden] {
        display: none !important;
      }
      @media (max-width: 760px) {
        details.hh-s5-strip .wb-stem-preview,
        details.hh-s5-strip .wb-strip-stem {
          padding-left: 0;
        }
        .hh-s5-toolbar {
          gap: 6px;
        }
        .hh-s5-toolbar-sep {
          display: none;
        }
        .hh-s5-toolbar-right {
          margin-left: auto;
        }
      }
    </style>
  `;
}

export function cleanStemForStripSummary(rawText) {
  return formatMultiPartExamStemHtml(rawText, { mode: 'strip' });
}

export function extractEmbeddedStimulusBullets(rawText) {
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

export function decodeBasicHtmlEntities(str) {
  return String(str || '')
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&ldquo;/g, '“')
    .replace(/&rdquo;/g, '”')
    .replace(/&lsquo;/g, '‘')
    .replace(/&rsquo;/g, '’')
    .replace(/&ndash;/g, '–')
    .replace(/&mdash;/g, '—')
    .replace(/&bull;/g, '•')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&');
}

export function parseMockSourceExtractToStimuli(rawExtract) {
  if (!rawExtract || !String(rawExtract).trim()) return [];
  const cleaned = String(rawExtract)
    .replace(/https?:\/\/localhost:\d+\/images\//gi, '/images/')
    .trim();

  // Split multi-item extracts across <hr>, dashed-border dividers, or sibling Source/Interpretation divs (Safari 14+ safe: no regex lookbehind)
  const rawSegments = cleaned
    .replace(
      /<\/div>\s*(?=<div[^>]*>\s*<div[^>]*>\s*(?:<strong>)?\s*(?:Source\s+[A-E]|Interpretation\s+[12])\b)/gi,
      '</div><!--HH_SEG_SPLIT-->',
    )
    .split(/<hr\b[^>]*>|<!--HH_SEG_SPLIT-->|(?=<div[^>]*border-top:\s*1px\s+dashed[^>]*>)/i)
    .map((seg) => seg.trim())
    .filter(Boolean);

  return rawSegments
    .map((seg, idx) => {
      let work = seg;
      let image = '';
      let imageAlt = '';
      const imgMatch = work.match(/<img\b[^>]*>/i);
      if (imgMatch) {
        const srcM = imgMatch[0].match(/\bsrc\s*=\s*["']([^"']+)["']/i);
        const altM = imgMatch[0].match(/\balt\s*=\s*["']([^"']+)["']/i);
        if (srcM) image = srcM[1].trim();
        if (altM) imageAlt = decodeBasicHtmlEntities(altM[1].trim());
        work = work.replace(/<img\b[^>]*>/gi, '\n');
      }

      // Extract trailing small-print journal/archive citation div if present (e.g. Medicine KT5)
      let trailingCitation = '';
      const smallCitMatch = work.match(
        /<div[^>]*font-size:\s*0\.8rem[^>]*>([\s\S]*?)<\/div>\s*(?:<\/div>\s*)?$/i,
      );
      if (smallCitMatch) {
        trailingCitation = decodeBasicHtmlEntities(
          smallCitMatch[1].replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim(),
        );
        work = work.replace(smallCitMatch[0], '</div>');
      }

      const plainLines = decodeBasicHtmlEntities(
        work
          .replace(/<br\s*\/?>/gi, '\n')
          .replace(/<\/(?:div|p|blockquote|li|h[1-6])>/gi, '\n')
          .replace(/<(?:div|p|blockquote|li|h[1-6])\b[^>]*>/gi, '\n')
          .replace(/<[^>]+>/g, '')
          .replace(/[ \t]+/g, ' '),
      )
        .split(/\n+/)
        .map((l) => l.trim())
        .filter(Boolean);

      if (plainLines.length === 0 && !image) return null;

      // Drop redundant bare first line like "Source A:" or "Interpretation 1" when more lines follow
      let headerLine = plainLines[0] || '';
      let restLines = plainLines.slice(1);

      const bareLabelRx = /^(?:Source\s+([A-E0-9]+)|Interpretation\s+([0-9]+))\s*[:.-]?\s*$/i;
      let explicitLetter = '';
      let explicitInterp = '';
      const bareM = headerLine.match(bareLabelRx);
      if (bareM) {
        if (bareM[1]) explicitLetter = bareM[1].toUpperCase();
        if (bareM[2]) explicitInterp = bareM[2];
        if (restLines.length > 0) {
          headerLine = restLines[0];
          restLines = restLines.slice(1);
        } else {
          headerLine = '';
        }
      }

      // Check prefix on headerLine (e.g. "Source B: From a confidential memo..." or "Interpretation 1: From...")
      const prefixM = headerLine.match(
        /^(?:Source\s+([A-E0-9]+)|Interpretation\s+([0-9]+))(?:\s*\(([^)]+)\))?\s*[:.-]?\s*(.*)$/i,
      );
      if (prefixM) {
        if (prefixM[1] && !explicitLetter) explicitLetter = prefixM[1].toUpperCase();
        if (prefixM[2] && !explicitInterp) explicitInterp = prefixM[2];
        const parenNote = prefixM[3] ? `${prefixM[3]}: ` : '';
        headerLine = `${parenNote}${prefixM[4] || ''}`.trim();
      }

      const isInterp = Boolean(explicitInterp);
      const interpNum = explicitInterp || `${idx + 1}`;
      const srcLetter = explicitLetter || String.fromCharCode(65 + idx);

      let provenance = '';
      let content = '';
      let caption = '';

      if (restLines.length > 0) {
        provenance = headerLine;
        content = restLines.join('\n\n');
      } else if (image) {
        // Single descriptive line accompanying an image
        if (headerLine.length > 140 || /["“”]/.test(headerLine)) {
          const firstDot = headerLine.indexOf('. ');
          if (firstDot > 15 && firstDot < 130) {
            provenance = headerLine.slice(0, firstDot + 1).trim();
            content = headerLine.slice(firstDot + 2).trim();
          } else {
            provenance = imageAlt || `Archival Visual Source`;
            caption = headerLine;
          }
        } else {
          provenance = headerLine || imageAlt || 'Archival Visual Source';
          caption = headerLine;
        }
      } else {
        // Only 1 text line and no image (e.g. Weimar adapted Q3a Source C or Q3d summary)
        provenance = isInterp ? 'Historical Interpretation' : 'Contemporary Primary Source';
        content = headerLine;
      }

      if (trailingCitation) {
        provenance = provenance ? `${provenance} (${trailingCitation})` : trailingCitation;
      }

      const labelPrefix = isInterp ? `Interpretation ${interpNum}` : `Source ${srcLetter}`;
      return {
        title: provenance ? `${labelPrefix}: ${provenance}` : labelPrefix,
        provenance,
        content,
        image,
        image_alt: imageAlt || provenance || labelPrefix,
        caption,
        isInterp,
        interpNum,
        letter: srcLetter,
      };
    })
    .filter(Boolean);
}

if (typeof window !== 'undefined') {
  window.toggleP3QuadSources = function (btn) {
    const matrix = btn ? btn.closest('.p3-quad-matrix') : null;
    if (!matrix) return;
    const hidden = matrix.classList.toggle('p3-quad-bottom-hidden');
    btn.textContent = hidden ? 'Show Sources B & C ▾' : 'Hide Sources B & C ▴';
    btn.setAttribute('aria-expanded', hidden ? 'false' : 'true');
  };
}

export function shortenWorkbookOriginLabel(label, inWorkbook = true) {
  if (!inWorkbook) return 'Extra Practice';
  if (!label) return 'Workbook';
  const pagesMatch = String(label).match(/Pages?\s+([0-9]+(?:[–-][0-9]+)?)/i);
  if (pagesMatch) {
    const pg = pagesMatch[1];
    return pg.includes('–') || pg.includes('-') ? `Workbook • pp. ${pg}` : `Workbook • p. ${pg}`;
  }
  return 'Workbook';
}

export function renderSourceUtilityTaskHTML(task, lessonIndex, tIdx, unitId, lessonObj = null) {
  const isKs3TaskUnit = KS3_CANONICAL_UNITS.includes(unitId);
  const taskId = task.id || `task-su-${lessonIndex}-${tIdx}`;
  const qNumPrefix = !isKs3TaskUnit && task.qNum ? `Q${task.qNum}. ` : '';
  const rawTitle = task.title || 'Dual-Source Utility & Provenance Investigation';
  const title = isKs3TaskUnit
    ? rawTitle
        .replace(/^Question\s*\d+(?:\([a-d]\))?\s*:\s*/i, '')
        .replace(/\s*\[\s*\d+[^\]]*\]\s*$/i, '')
        .trim() || 'Comparing Two Primary Sources'
    : rawTitle;
  const prompt =
    task.question ||
    task.text ||
    task.enquiryQuestion ||
    'How useful are Sources A and B for this enquiry?';
  const sourceA = task.source_a || task.sourceA || {};
  const sourceB = task.source_b || task.sourceB || {};
  const matrix = task.matrix ||
    task.structureStrip || [
      {
        col: '1. SOURCE 1 DUAL-ANCHOR (~90 words)',
        text: 'Quote 1 (Content) &rarr; Contextual Validation &rarr; Quote 2 + 1-Aspect NOP (Author/Purpose).',
      },
      {
        col: '2. SOURCE 2 DUAL-ANCHOR (~90 words)',
        text: 'Quote 1 (Content) &rarr; Contextual Validation &rarr; Quote 2 + 1-Aspect NOP (Author/Purpose).',
      },
      {
        col: '3. TIMING BUDGET (10–12 Mins)',
        text: 'Weave 3 strands together. Zero intro, zero comparison between sources, zero conclusion.',
      },
    ];
  let connectives = [];
  if (Array.isArray(task.connectives)) {
    connectives = task.connectives;
  } else if (typeof task.connectives === 'string') {
    connectives = task.connectives
      .split('•')
      .map((s) => s.trim())
      .filter(Boolean);
  } else {
    connectives = [
      'Source B is useful for investigating [enquiry] because it demonstrates that...',
      'This claim is corroborated by historical evidence, such as...',
      'The source\'s utility is enhanced/shaped by its provenance, as...',
      'Source C is equally useful because it reveals that...',
      'This confirms that...',
      'As an authentic [speech/report/circular] produced by [author], its purpose was...',
    ];
  }
  const modelAnswer = task.model_answer || task.model || '';

  const renderSourceCard = (srcObj, letter, borderCol, bgCol, textCol) => {
    const sTitle = srcObj.title || `Source ${letter}`;
    const sShelf = srcObj.shelfmark || srcObj.provenance || 'HISTORICAL ARCHIVE';
    const sText = srcObj.text || srcObj.quote || '';
    const sClue = srcObj.clue || srcObj.provenance_clue || '';
    const rawImg = srcObj.src || srcObj.image || '';
    const imgSrc = rawImg ? getAssetUrl(rawImg) : '';

    return `
      <div class="archival-source-box" style="background: ${bgCol}; border: 1.5px solid ${borderCol}; border-radius: 8px; padding: 14px; display: flex; flex-direction: column; justify-content: space-between;">
        <div>
          <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 8px; border-bottom: 1px solid ${borderCol}; padding-bottom: 6px; flex-wrap: wrap; gap: 6px;">
            <strong style="color: ${textCol}; font-size: 0.95rem; text-transform: uppercase; font-family: 'Inter', sans-serif;">
              <i class="fa-solid fa-file-lines" style="margin-right: 5px;"></i> ${sTitle}
            </strong>
            <span class="archival-shelfmark-stamp" style="font-family: monospace; font-size: 0.68rem; padding: 2px 6px; background: rgba(0,0,0,0.06); border-radius: 3px; color: #475569; border: 1px solid rgba(0,0,0,0.1);">
              ${sShelf}
            </span>
          </div>
          ${imgSrc
        ? `
            <div style="text-align: center; margin-bottom: 10px; background: #0f172a; border-radius: 6px; padding: 6px;">
              <img src="${imgSrc}" alt="${sTitle}" loading="lazy" decoding="async" style="max-height: 200px; max-width: 100%; object-fit: contain; border-radius: 4px; cursor: zoom-in;" data-action="open-modal" data-src="${imgSrc}" title="Click to zoom">
            </div>
          `
        : ''
      }
          <div class="archival-source-body" style="font-family: 'Georgia', serif; font-size: 0.92rem; line-height: 1.55; color: #1e293b; margin-bottom: 10px; font-style: italic;">
            ${sText ? `&ldquo;${sText.replace(/^“|”$/g, '')}&rdquo;` : ''}
          </div>
        </div>
        ${sClue
        ? `
          <div style="padding: 8px 10px; background: #ffffff; border-left: 3px solid ${textCol}; border-radius: 4px; font-size: 0.82rem; color: #334155; line-height: 1.4; margin-top: 6px;">
            <strong style="color: ${textCol};"><i class="fa-solid fa-lightbulb"></i> Provenance Clue:</strong> ${sClue}
          </div>
        `
        : ''
      }
      </div>
    `;
  };

  const suUid = String(taskId).replace(/[^a-zA-Z0-9_-]/g, '_');
  const suTargetMins = 12;
  const buildProjSourcePane = (srcObj, letter) => {
    const sTitle = srcObj.title || `Source ${letter}`;
    const sProv = srcObj.shelfmark || srcObj.provenance || '';
    const sText = srcObj.text || srcObj.quote || '';
    const rawImg = srcObj.src || srcObj.image || '';
    const imgSrc = rawImg ? getAssetUrl(rawImg) : '';
    return `
      <div class="proj-pane proj-pane-source">
        <div class="proj-pane-header">
          <span class="proj-badge proj-badge-source">Source ${letter}</span>
          <span class="proj-prov">${sTitle}${sProv && sProv !== sTitle ? ` &bull; ${sProv}` : ''}</span>
        </div>
        <div class="proj-pane-body${imgSrc ? ' proj-pane-media' : ''}">
          ${imgSrc ? `<img src="${imgSrc}" alt="${sTitle}" />` : ''}
          <div>${sText ? `&ldquo;${sText.replace(/^“|”$/g, '')}&rdquo;` : ''}</div>
        </div>
      </div>
    `;
  };
  registerUnifiedExamQuestion(suUid, {
    id: suUid,
    qCode: `Task ${tIdx + 1}`,
    type: isKs3TaskUnit ? 'Source Enquiry' : 'Source Utility',
    marks: 8,
    marksDisplay: isKs3TaskUnit ? 'Source Enquiry' : '8 Marks',
    targetMins: suTargetMins,
    inWorkbook: true,
    mockTitle: 'In Printed Workbook',
    questionText: prompt,
    stimulus: [],
    sourceExtract: `<div class="proj-pair-grid">${buildProjSourcePane(sourceA, 'A')}${buildProjSourcePane(sourceB, 'B')}</div>`,
    projectorFooter: isKs3TaskUnit
      ? 'Key Stage 3 History &bull; Primary Source Enquiry &bull; HistoryStep'
      : `Pearson Edexcel GCSE History &bull; ${getCanonicalGcsePaperCode(unitId)} &bull; HistoryStep`,
  });

  const suHasOuterStripStem = Boolean(task.question || task.stem || task.text || task.prompt);

  return `
    <div class="task-box source-utility-interactive" id="${taskId}" data-task-id="${taskId}" style="margin-bottom: 4px; background: #ffffff; padding: 4px 0 0 0;">
      ${
        !suHasOuterStripStem
          ? `<div style="font-size: 0.98rem; font-weight: 700; color: #0f172a; margin-bottom: 12px; line-height: 1.5; padding: 10px 14px; background: #eff6ff; border-left: 4px solid #1e3a8a; border-radius: 0 6px 6px 0;">
              <strong>Enquiry Question:</strong> ${prompt}
            </div>`
          : ''
      }

      <!-- Side-by-Side Primary Sources -->
      <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(320px, 1fr)); gap: 16px; margin-bottom: 14px;">
        ${renderSourceCard(sourceA, 'A', '#93c5fd', '#f8fafc', '#1e40af')}
        ${renderSourceCard(sourceB, 'B', '#cbd5e1', '#ffffff', '#334155')}
      </div>

      ${(() => {
        const rawWords =
          (Array.isArray(task?.scaffolding?.word_bank) && task.scaffolding.word_bank.length > 0
            ? task.scaffolding.word_bank
            : null) ||
          (Array.isArray(task?.word_bank) && task.word_bank.length > 0 ? task.word_bank : null) ||
          (Array.isArray(lessonObj?.vocab)
            ? lessonObj.vocab.map((v) => (typeof v === 'object' ? v.term : v)).filter(Boolean)
            : []);
        const wbBtnHtml =
          rawWords.length > 0
            ? `<button type="button" class="btn btn-pedagogy btn-pedagogy-sm" data-action="toggle-element" data-target-id="su-wb-${suUid}" style="background: #f0fdfa; color: #0f766e; border: 1px solid #99f6e4; font-weight: 700; display: inline-flex; align-items: center; gap: 6px;"><i class="fa-solid fa-tags" style="color: #0d9488;"></i> Word Bank <i class="fa-solid fa-chevron-down wb-dd-chevron" style="font-size: 0.68rem; opacity: 0.75;"></i></button>`
            : '';
        const scafBtnHtml = `<button type="button" class="btn btn-pedagogy btn-pedagogy-sm" data-action="toggle-element" data-target-id="su-scaf-${suUid}" style="background: #f1f5f9; color: #1e3a8a; border: 1px solid #cbd5e1; font-weight: 600; display: inline-flex; align-items: center; gap: 6px;"><i class="fa-solid fa-wand-magic-sparkles" style="color: #2563eb;"></i> Starters &amp; Plan <i class="fa-solid fa-chevron-down wb-dd-chevron" style="font-size: 0.68rem; opacity: 0.75;"></i></button>`;
        const wbDrawerHtml =
          rawWords.length > 0
            ? `<div id="su-wb-${suUid}" class="scaffold-box" style="display: none; background: #f8fafc; border: 1.5px solid #99f6e4; border-radius: 8px; padding: 11px 14px; margin-top: 8px;">
                <div style="display: flex; flex-wrap: wrap; gap: 6px; align-items: baseline; margin-bottom: 6px;">
                  <span style="font-size: 0.78rem; font-weight: 800; color: #0f766e; text-transform: uppercase;">Core Vocabulary Bank:</span>
                  <span style="font-size: 0.72rem; font-weight: 600; color: #64748b;">Tap word to cross off &bull; <i class="fa-solid fa-volume-high" style="color: #0d9488;"></i> to hear</span>
                </div>
                <div style="display: flex; flex-wrap: wrap; gap: 6px; align-items: center;">
                  ${rawWords.map((w) => renderSpeakableVocabChipHTML(w, lessonObj)).join('')}
                </div>
              </div>`
            : '';
        const scafDrawerHtml = `
          <div id="su-scaf-${suUid}" class="scaffold-box" style="display: none; background: #f8fafc; border: 1.5px solid #93c5fd; border-radius: 8px; padding: 12px 14px; margin-top: 8px;">
            <div style="font-weight: 700; font-size: 0.82rem; color: #1e3a8a; text-transform: uppercase; letter-spacing: 0.5px; margin-bottom: 8px; display: flex; align-items: center; gap: 6px;">
              <i class="fa-solid fa-table-columns"></i> 3-Step Utility Planning Matrix: Evidence &bull; Provenance &bull; Verdict
            </div>
            <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 10px; margin-bottom: 12px;">
              ${matrix
                .map(
                  (m, mIdx) => `
                <div style="background: #ffffff; border: 1px solid #e2e8f0; border-top: 3px solid ${mIdx === 0 ? '#3b82f6' : mIdx === 1 ? '#8b5cf6' : '#10b981'}; border-radius: 6px; padding: 10px;">
                  <strong style="display: block; font-size: 0.82rem; color: #1e293b; margin-bottom: 4px; text-transform: uppercase;">
                    ${m.col || m.title || `Phase ${mIdx + 1}`}
                  </strong>
                  <div style="font-size: 0.82rem; color: #475569; line-height: 1.4;">
                    ${m.text || m.prompt || ''}
                  </div>
                </div>
              `,
                )
                .join('')}
            </div>
            <div style="display: flex; flex-wrap: wrap; gap: 6px; align-items: center;">
              <span style="font-size: 0.78rem; font-weight: 700; color: #1e40af; text-transform: uppercase;">Sentence Starters &amp; Connectives:</span>
              ${connectives
                .map(
                  (c) => `
                <span class="wb-interactive-chip" data-action="toggle-wb-chip" role="button" tabindex="0" title="Tap to cross off once used" style="background: #ffffff; border: 1px solid #bfdbfe; color: #1e40af; padding: 3px 10px; border-radius: 12px; font-size: 0.8rem; font-weight: 600;">${c}</span>
              `,
                )
                .join('')}
            </div>
          </div>`;
        const modelBtnHtml = modelAnswer
          ? `<button type="button" class="btn btn-pedagogy btn-pedagogy-sm btn-pedagogy-model" data-action="toggle-element" data-target-id="su-model-${suUid}" title="Reveal Model Answer" style="background: #f0fdf4; color: #166534; border: 1.5px solid #86efac; font-weight: 700; display: inline-flex; align-items: center; gap: 6px;"><i class="fa-solid fa-eye" style="color: #16a34a;"></i> Reveal Answer</button>`
          : '';
        const timerProjBtnsHtml = `
          <button type="button" onclick="window.toggleExamCardTimer('${suUid}', ${suTargetMins})" style="background: #eff6ff; color: #1d4ed8; border: 1.5px solid #bfdbfe; padding: 5px 10px; border-radius: 7px; font-weight: 700; font-size: 0.8rem; cursor: pointer; display: inline-flex; align-items: center; gap: 5px;">
            <i class="fa-regular fa-clock" style="color: #2563eb;"></i> Timer (${suTargetMins}m)
          </button>
          <button type="button" onclick="window.openExamCardProjector('${suUid}')" style="background: #f8fafc; color: #0f172a; border: 1.5px solid #cbd5e1; padding: 5px 10px; border-radius: 7px; font-weight: 700; font-size: 0.8rem; cursor: pointer; display: inline-flex; align-items: center; gap: 5px;">
            <i class="fa-solid fa-expand" style="color: #475569;"></i> Projector
          </button>
        `;
        const modelDrawerHtml = modelAnswer
          ? `<div id="su-model-${suUid}" class="scaffold-box model-box" style="display: none; margin-top: 8px; padding: 12px 15px; background: #ffffff; border-left: 3px solid #2563eb; border-radius: 6px; font-size: 0.92rem; color: #1e293b; line-height: 1.6; border: 1px solid #bfdbfe;">${modelAnswer}</div>`
          : '';
        return `
          <div class="no-print">
            <div class="wb-unified-control-bar" style="display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 8px;">
              <div style="display: flex; align-items: center; flex-wrap: wrap; gap: 7px;">${wbBtnHtml}${scafBtnHtml}</div>
              <div style="display: flex; align-items: center; flex-wrap: wrap; gap: 7px; margin-left: auto;">${modelBtnHtml}${timerProjBtnsHtml}</div>
            </div>
            ${wbDrawerHtml}
            ${scafDrawerHtml}
            ${renderInlineTaskTimerBarHTML(suUid, suTargetMins)}
            ${modelDrawerHtml}
          </div>`;
      })()}
    </div>
  `;
}

export function renderHistoricalInterpretationsTaskHTML(
  task,
  lessonIndex,
  tIdx,
  unitId,
  lessonObj = null,
) {
  const isKs3TaskUnit = KS3_CANONICAL_UNITS.includes(unitId);
  const taskId = task.id || `task-hi-${lessonIndex}-${tIdx}`;
  const qNumPrefix = !isKs3TaskUnit && task.qNum ? `Q${task.qNum}. ` : '';
  const rawTitle = task.title || 'Historiographical Debate & Academic Interpretations';
  const title = isKs3TaskUnit
    ? rawTitle
        .replace(/^Question\s*\d+(?:\s*\([a-d]\)\s*(?:&|and)\s*\d*\([a-d]\))?\s*:\s*/i, '')
        .replace(/\s*\[\s*\d+[^\]]*\]\s*$/i, '')
        .trim() || 'Contrasting Historical Interpretations'
    : rawTitle;
  const prompt =
    task.question ||
    task.text ||
    task.enquiryQuestion ||
    'How far do you agree with Interpretation 1?';
  const interp1 = task.interp1 || task.interpretation_1 || task.interp_1 || {};
  const interp2 = task.interp2 || task.interpretation_2 || task.interp_2 || {};
  const sourceB = task.source_b || task.source1 || task.sourceB || null;
  const sourceC = task.source_c || task.source2 || task.sourceC || null;
  const matrix = task.matrix || [
    {
      col: '1. INTERPRETATION 1 CLAIMS',
      text: 'Explain the core thesis, supporting arguments, and evidence cited.',
    },
    {
      col: '2. INTERPRETATION 2 CRITIQUE',
      text: 'Evaluate how Interpretation 2 challenges or reframes this debate.',
    },
    {
      col: '3. HISTORIOGRAPHICAL VERDICT',
      text: 'Weigh both interpretations against factual evidence to reach an independent verdict.',
    },
  ];
  let connectives = [];
  if (Array.isArray(task.connectives)) {
    connectives = task.connectives;
  } else if (typeof task.connectives === 'string') {
    connectives = task.connectives
      .split('•')
      .map((s) => s.trim())
      .filter(Boolean);
  } else {
    connectives = [
      'Interpretation 1 contends that...',
      'Evidence supporting this critique includes...',
      'In sharp contrast, Interpretation 2 argues that...',
      'This revisionist perspective is corroborated by...',
      'Weighing both interpretations against historical evidence, I conclude that...',
    ];
  }
  let modelAnswer = task.model_answer || task.model || '';
  if (!modelAnswer) {
    const parts = [];
    if (task.sub_question_b) {
      const cleanSubPromptB = String(task.sub_question_b.prompt || '').replace(/\s*\[\s*\d+\s*marks?\s*\]/gi, '');
      const qPrompt = cleanSubPromptB
        ? `<strong style="color: #6d28d9; display: block; margin-bottom: 6px;">${isKs3TaskUnit ? `Step 1 (Main Difference): ${cleanSubPromptB}` : `Part (b) [4 marks]: ${cleanSubPromptB}`}</strong>`
        : `<strong style="color: #6d28d9; display: block; margin-bottom: 6px;">${isKs3TaskUnit ? 'Step 1 Model Paragraph (How They Differ):' : 'Part (b) Target Exemplar Model Answer [4 marks]:'}</strong>`;
      parts.push(`${qPrompt}<div style="line-height: 1.6;">${task.sub_question_b.model || task.sub_question_b.model_answer || ''}</div>`);
    } else if (task.model_answer_b) {
      parts.push(`<strong style="color: #6d28d9; display: block; margin-bottom: 6px;">${isKs3TaskUnit ? 'Step 1 Model Paragraph (How They Differ):' : 'Part (b) Target Exemplar Model Answer [4 marks]:'}</strong><div style="line-height: 1.6;">${task.model_answer_b}</div>`);
    }
    if (task.sub_question_c) {
      const cleanSubPromptC = String(task.sub_question_c.prompt || '').replace(/\s*\[\s*\d+\s*marks?\s*\]/gi, '');
      const qPrompt = cleanSubPromptC
        ? `<strong style="color: #6d28d9; display: block; margin-bottom: 6px;">${isKs3TaskUnit ? `Step 2 (Why Historians Differ): ${cleanSubPromptC}` : `Part (c) [4 marks]: ${cleanSubPromptC}`}</strong>`
        : `<strong style="color: #6d28d9; display: block; margin-bottom: 6px;">${isKs3TaskUnit ? 'Step 2 Model Paragraph (Why Historians Differ):' : 'Part (c) Target Exemplar Model Answer [4 marks]:'}</strong>`;
      parts.push(`${qPrompt}<div style="line-height: 1.6;">${task.sub_question_c.model || task.sub_question_c.model_answer || ''}</div>`);
    } else if (task.model_answer_c) {
      parts.push(`<strong style="color: #6d28d9; display: block; margin-bottom: 6px;">${isKs3TaskUnit ? 'Step 2 Model Paragraph (Why Historians Differ):' : 'Part (c) Target Exemplar Model Answer [4 marks]:'}</strong><div style="line-height: 1.6;">${task.model_answer_c}</div>`);
    }
    if (parts.length > 0) {
      modelAnswer = parts.join('<div style="margin: 14px 0; border-top: 1px dashed #ddd6fe;"></div>');
    }
  }

  const renderSourceCard = (srcObj, numOrLabel, borderCol, bgCol, textCol) => {
    if (!srcObj) return '';
    const sTitle = srcObj.title || srcObj.label || (typeof numOrLabel === 'string' ? numOrLabel : `Source ${numOrLabel}`);
    const sBadge = srcObj.badge || (numOrLabel === 'Source B' || numOrLabel === 1 ? 'Primary Source Evidence (Corroborates Interp 1)' : 'Primary Source Evidence (Corroborates Interp 2)');
    const sAuthor = srcObj.author || srcObj.provenance || srcObj.attribution || '';
    const sWork = srcObj.work || srcObj.source || srcObj.title_of_work || '';
    const sText =
      typeof srcObj === 'string'
        ? srcObj
        : srcObj.extract ||
          srcObj.text ||
          srcObj.quote ||
          srcObj.content ||
          srcObj.body ||
          srcObj.statement ||
          srcObj.excerpt ||
          '';

    const citation = [sAuthor, sWork ? `<em>${sWork}</em>` : ''].filter(Boolean).join(' &bull; ');

    return `
      <div style="background: ${bgCol}; border: 1.5px solid ${borderCol}; border-radius: 8px; padding: 14px; display: flex; flex-direction: column; justify-content: space-between;">
        <div>
          <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 8px; border-bottom: 1px solid ${borderCol}; padding-bottom: 6px; flex-wrap: wrap; gap: 6px;">
            <strong style="color: ${textCol}; font-size: 0.95rem; text-transform: uppercase; font-family: 'Inter', sans-serif;">
              <i class="fa-solid fa-scroll" style="margin-right: 5px;"></i> ${sTitle}
            </strong>
            <span style="font-size: 0.72rem; font-weight: 700; padding: 2px 7px; background: rgba(0,0,0,0.06); border-radius: 3px; color: ${textCol}; border: 1px solid rgba(0,0,0,0.1);">
              ${sBadge}
            </span>
          </div>
          <div class="archival-source-body" style="font-family: 'Georgia', serif; font-size: 0.93rem; line-height: 1.6; color: #1e293b; margin-bottom: 12px; font-style: italic; background: rgba(255,255,255,0.75); padding: 10px 12px; border-radius: 6px; border: 1px solid rgba(0,0,0,0.05);">
            ${sText ? `&ldquo;${sText.replace(/^“|”$/g, '')}&rdquo;` : '<span style="color: #94a3b8;">[Source extract text unavailable]</span>'}
          </div>
        </div>
        ${citation
        ? `
          <div style="padding: 6px 10px; background: #ffffff; border-left: 3px solid ${textCol}; border-radius: 4px; font-size: 0.8rem; color: #475569; font-weight: 600;">
            <i class="fa-solid fa-feather-pointed" style="color: ${textCol};"></i> ${citation}
          </div>
        `
        : ''
      }
      </div>
    `;
  };

  const renderInterpCard = (intObj, num, borderCol, bgCol, textCol) => {
    if (!intObj) return '';
    const iTitle = intObj.title || `Interpretation ${num}`;
    const iBadge =
      intObj.badge || (num === 1 ? 'Orthodox Historiography' : 'Revisionist Historiography');
    const iAuthor = intObj.author || intObj.provenance || intObj.attribution || '';
    const iWork = intObj.work || intObj.source || intObj.title_of_work || '';
    const iText =
      typeof intObj === 'string'
        ? intObj
        : intObj.extract ||
          intObj.text ||
          intObj.quote ||
          intObj.content ||
          intObj.interpretation ||
          intObj.body ||
          intObj.statement ||
          intObj.excerpt ||
          '';

    const citation = [iAuthor, iWork ? `<em>${iWork}</em>` : ''].filter(Boolean).join(' &bull; ');

    return `
      <div style="background: ${bgCol}; border: 1.5px solid ${borderCol}; border-radius: 8px; padding: 14px; display: flex; flex-direction: column; justify-content: space-between;">
        <div>
          <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 8px; border-bottom: 1px solid ${borderCol}; padding-bottom: 6px; flex-wrap: wrap; gap: 6px;">
            <strong style="color: ${textCol}; font-size: 0.95rem; text-transform: uppercase; font-family: 'Inter', sans-serif;">
              <i class="fa-solid fa-graduation-cap" style="margin-right: 5px;"></i> ${iTitle}
            </strong>
            <span style="font-size: 0.72rem; font-weight: 700; padding: 2px 7px; background: rgba(0,0,0,0.06); border-radius: 3px; color: ${textCol}; border: 1px solid rgba(0,0,0,0.1);">
              ${iBadge}
            </span>
          </div>
          <div class="archival-source-body" style="font-family: 'Georgia', serif; font-size: 0.95rem; line-height: 1.6; color: #1e293b; margin-bottom: 12px; font-style: italic; background: rgba(255,255,255,0.7); padding: 10px 12px; border-radius: 6px; border: 1px solid rgba(0,0,0,0.05);">
            ${iText ? `&ldquo;${iText.replace(/^“|”$/g, '')}&rdquo;` : '<span style="color: #94a3b8;">[Interpretation extract text unavailable]</span>'}
          </div>
        </div>
        ${citation
        ? `
          <div style="padding: 6px 10px; background: #ffffff; border-left: 3px solid ${textCol}; border-radius: 4px; font-size: 0.8rem; color: #475569; font-weight: 600;">
            <i class="fa-solid fa-user-pen" style="color: ${textCol};"></i> ${citation}
          </div>
        `
        : ''
      }
      </div>
    `;
  };

  const hiUid = String(taskId).replace(/[^a-zA-Z0-9_-]/g, '_');
  const hiTargetMins = 15;
  const extractInterpStr = (intObj) =>
    typeof intObj === 'string'
      ? intObj
      : intObj?.extract || intObj?.text || intObj?.quote || intObj?.content || intObj?.interpretation || intObj?.body || intObj?.statement || intObj?.excerpt || '';
  const buildProjInterpPane = (intObj, num) => {
    const iAuthor = intObj?.author || intObj?.provenance || intObj?.attribution || '';
    const iWork = intObj?.work || intObj?.source || intObj?.title_of_work || '';
    const iCit = [iAuthor, iWork].filter(Boolean).join(' • ') || `Interpretation ${num}`;
    const iTxt = extractInterpStr(intObj);
    return `
      <div class="proj-pane proj-pane-interp">
        <div class="proj-pane-header">
          <span class="proj-badge proj-badge-interp">Interpretation ${num}</span>
          <span class="proj-prov">${iCit}</span>
        </div>
        <div class="proj-pane-body">&ldquo;${String(iTxt).replace(/^“|”$/g, '')}&rdquo;</div>
      </div>
    `;
  };
  const buildProjMatchedSrcPane = (srcObj, lbl) => {
    if (!srcObj) return '';
    const sAuthor = srcObj?.author || srcObj?.provenance || srcObj?.attribution || srcObj?.title || lbl;
    const sTxt = extractInterpStr(srcObj);
    return `
      <div class="proj-pane proj-pane-source">
        <div class="proj-pane-header">
          <span class="proj-badge proj-badge-source">${lbl}</span>
          <span class="proj-prov">${sAuthor}</span>
        </div>
        <div class="proj-pane-body">&ldquo;${String(sTxt).replace(/^“|”$/g, '')}&rdquo;</div>
      </div>
    `;
  };
  const hiProjExtract =
    sourceB || sourceC
      ? `<div class="proj-quad-matrix"><div class="proj-quad-top">${buildProjInterpPane(interp1, 1)}${buildProjInterpPane(interp2, 2)}</div><div class="proj-quad-seam"><span>Matched Primary Evidence (Sources B &amp; C)</span><button type="button" onclick="window.toggleProjectorQuadSources(this)" style="background:#ffffff;border:1px solid #93c5fd;color:#1e40af;border-radius:5px;padding:2px 8px;font-size:0.75rem;font-weight:700;cursor:pointer;">Hide Sources B &amp; C ▴</button></div><div class="proj-quad-bottom">${buildProjMatchedSrcPane(sourceB, 'Source B')}${buildProjMatchedSrcPane(sourceC, 'Source C')}</div></div>`
      : `<div class="proj-pair-grid">${buildProjInterpPane(interp1, 1)}${buildProjInterpPane(interp2, 2)}</div>`;

  registerUnifiedExamQuestion(hiUid, {
    id: hiUid,
    qCode: `Task ${tIdx + 1}`,
    type: isKs3TaskUnit ? 'Historical Interpretations' : 'Historiographical Debate',
    marks: 16,
    marksDisplay: isKs3TaskUnit ? 'Historical Interpretations' : '16 Marks + 4 SPaG',
    targetMins: hiTargetMins,
    inWorkbook: true,
    mockTitle: 'In Printed Workbook',
    questionText: prompt,
    stimulus: [],
    sourceExtract: hiProjExtract,
    projectorFooter: isKs3TaskUnit
      ? 'Key Stage 3 History &bull; Historical Interpretations &bull; HistoryStep'
      : `Pearson Edexcel GCSE History &bull; ${getCanonicalGcsePaperCode(unitId)} &bull; HistoryStep`,
  });

  const hiHasOuterStripStem = Boolean(task.question || task.stem || task.text || task.prompt);

  return `
    <div class="task-box historical-interpretations-interactive" id="${taskId}" data-task-id="${taskId}" style="margin-bottom: 4px; background: #ffffff; padding: 4px 0 0 0;">
      ${
        !hiHasOuterStripStem
          ? `<div style="font-size: 0.98rem; font-weight: 700; color: #0f172a; margin-bottom: 12px; line-height: 1.5; padding: 10px 14px; background: #f5f3ff; border-left: 4px solid #7c3aed; border-radius: 0 6px 6px 0;">
              <strong>Debate Prompt:</strong> ${prompt}
            </div>`
          : ''
      }

      <!-- Disciplinary Technique Guide -->
      <div style="background: #f0fdf4; border: 1.5px solid #86efac; border-left: 4px solid #16a34a; border-radius: 6px; padding: 12px 14px; margin-bottom: 16px;">
        <div style="display: flex; align-items: center; justify-content: space-between; margin-bottom: 6px; flex-wrap: wrap; gap: 6px;">
          <strong style="color: #166534; font-size: 0.85rem; text-transform: uppercase; letter-spacing: 0.5px; display: flex; align-items: center; gap: 6px;">
            <i class="fa-solid fa-award"></i> ${isKs3TaskUnit ? 'How Historians Disagree • 2-Step Comparison Guide' : 'Pearson Edexcel GCSE Paper 3 Technique (Questions 3b &amp; 3c)'}
          </strong>
          <span style="font-size: 0.72rem; font-weight: 700; padding: 2px 7px; background: #dcfce7; border-radius: 3px; color: #15803d; border: 1px solid #bbf7d0;">
            ${isKs3TaskUnit ? 'KS3 Disciplinary Guide' : 'Level 2 / Full Marks Strategy'}
          </span>
        </div>
        <div style="font-size: 0.82rem; color: #14532d; line-height: 1.5;">
          ${
            isKs3TaskUnit
              ? `
            <div><strong>&bull; Paragraph 1 (What is the main difference?):</strong> State how the two historians' overall views differ, then support with one short quote from Interpretation 1 and one contrasting quote from Interpretation 2.</div>
            <div style="margin-top: 4px;"><strong>&bull; Paragraph 2 (Why do they differ?):</strong> Explain that historians reach different conclusions because they focus on different evidence or aspects of the past (linking Interpretation 1 and Interpretation 2 to the matched primary sources where provided).</div>
          `
              : `
            <div><strong>&bull; Question 3(b) [4 marks]:</strong> State the main difference in view/argument, then quote directly from Interpretation 1 and contrast with a direct quote from Interpretation 2.</div>
            <div style="margin-top: 4px;"><strong>&bull; Question 3(c) [4 marks]:</strong> Explain that the interpretations differ because the historians have used different sources of evidence. Link Interpretation 1 to evidence in Source B, and link Interpretation 2 to evidence in Source C.</div>
            <div style="margin-top: 4px; color: #dc2626; font-weight: 600;"><strong>&bull; Examiner Warning:</strong> Do NOT evaluate the provenance, bias, purpose, or dates of the interpretations. Edexcel awards 0 marks / caps provenance evaluation of interpretations!</div>
          `
          }
        </div>
      </div>

      ${(sourceB || sourceC)
      ? `
      <!-- Archival Primary Sources -->
      <div style="margin-bottom: 16px; background: #f8fafc; border: 1.5px solid #cbd5e1; border-radius: 8px; padding: 12px 14px;">
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 10px; flex-wrap: wrap; gap: 6px;">
          <strong style="color: #0f766e; font-size: 0.85rem; text-transform: uppercase; letter-spacing: 0.5px; display: flex; align-items: center; gap: 6px;">
            <i class="fa-solid fa-box-archive"></i> ${isKs3TaskUnit ? 'Archival Primary Sources &bull; Evidence Behind Each Historian&rsquo;s View' : 'Archival Primary Sources &bull; Study Source B &amp; Source C (For Question 3c Evidence Matching)'}
          </strong>
          <span style="font-size: 0.72rem; font-weight: 700; padding: 2px 8px; background: #ccfbf1; border-radius: 4px; color: #0f766e; border: 1px solid #99f6e4;">
            ${isKs3TaskUnit ? 'Matched Primary Evidence' : 'Official Paper 3 Matched Sources'}
          </span>
        </div>
        <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(320px, 1fr)); gap: 14px;">
          ${renderSourceCard(sourceB, 'Source B', '#99f6e4', '#f0fdfa', '#0f766e')}
          ${renderSourceCard(sourceC, 'Source C', '#fed7aa', '#fff7ed', '#c2410c')}
        </div>
      </div>
      `
      : ''
    }

      <!-- Side-by-Side Historical Interpretations -->
      <div style="margin-bottom: 14px;">
        <div style="font-weight: 700; font-size: 0.85rem; color: #6d28d9; text-transform: uppercase; letter-spacing: 0.5px; margin-bottom: 8px; display: flex; align-items: center; gap: 6px;">
          <i class="fa-solid fa-graduation-cap"></i> Secondary Historical Interpretations &bull; Study Interpretation 1 &amp; Interpretation 2
        </div>
        <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(320px, 1fr)); gap: 16px;">
          ${renderInterpCard(interp1, 1, '#c4b5fd', '#faf5ff', '#6d28d9')}
          ${renderInterpCard(interp2, 2, '#cbd5e1', '#ffffff', '#334155')}
        </div>
      </div>

      ${(() => {
        const rawWords =
          (Array.isArray(task?.scaffolding?.word_bank) && task.scaffolding.word_bank.length > 0
            ? task.scaffolding.word_bank
            : null) ||
          (Array.isArray(task?.word_bank) && task.word_bank.length > 0 ? task.word_bank : null) ||
          (Array.isArray(lessonObj?.vocab)
            ? lessonObj.vocab.map((v) => (typeof v === 'object' ? v.term : v)).filter(Boolean)
            : []);
        const wbBtnHtml =
          rawWords.length > 0
            ? `<button type="button" class="btn btn-pedagogy btn-pedagogy-sm" data-action="toggle-element" data-target-id="hi-wb-${hiUid}" style="background: #f0fdfa; color: #0f766e; border: 1px solid #99f6e4; font-weight: 700; display: inline-flex; align-items: center; gap: 6px;"><i class="fa-solid fa-tags" style="color: #0d9488;"></i> Word Bank <i class="fa-solid fa-chevron-down wb-dd-chevron" style="font-size: 0.68rem; opacity: 0.75;"></i></button>`
            : '';
        const scafBtnHtml = `<button type="button" class="btn btn-pedagogy btn-pedagogy-sm" data-action="toggle-element" data-target-id="hi-scaf-${hiUid}" style="background: #f1f5f9; color: #1e3a8a; border: 1px solid #cbd5e1; font-weight: 600; display: inline-flex; align-items: center; gap: 6px;"><i class="fa-solid fa-wand-magic-sparkles" style="color: #2563eb;"></i> Starters &amp; Plan <i class="fa-solid fa-chevron-down wb-dd-chevron" style="font-size: 0.68rem; opacity: 0.75;"></i></button>`;
        const wbDrawerHtml =
          rawWords.length > 0
            ? `<div id="hi-wb-${hiUid}" class="scaffold-box" style="display: none; background: #f8fafc; border: 1.5px solid #99f6e4; border-radius: 8px; padding: 11px 14px; margin-top: 8px;">
                <div style="display: flex; flex-wrap: wrap; gap: 6px; align-items: baseline; margin-bottom: 6px;">
                  <span style="font-size: 0.78rem; font-weight: 800; color: #0f766e; text-transform: uppercase;">Core Vocabulary Bank:</span>
                  <span style="font-size: 0.72rem; font-weight: 600; color: #64748b;">Tap word to cross off &bull; <i class="fa-solid fa-volume-high" style="color: #0d9488;"></i> to hear</span>
                </div>
                <div style="display: flex; flex-wrap: wrap; gap: 6px; align-items: center;">
                  ${rawWords.map((w) => renderSpeakableVocabChipHTML(w, lessonObj)).join('')}
                </div>
              </div>`
            : '';
        const scafDrawerHtml = `
          <div id="hi-scaf-${hiUid}" class="scaffold-box" style="display: none; background: #f8fafc; border: 1.5px solid #93c5fd; border-radius: 8px; padding: 12px 14px; margin-top: 8px;">
            <div style="font-weight: 700; font-size: 0.82rem; color: #6d28d9; text-transform: uppercase; letter-spacing: 0.5px; margin-bottom: 8px; display: flex; align-items: center; gap: 6px;">
              <i class="fa-solid fa-table-columns"></i> 3-Step Historiographical Matrix: Thesis &bull; Counter-Thesis &bull; Independent Synthesis
            </div>
            <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 10px; margin-bottom: 12px;">
              ${matrix
                .map(
                  (m, mIdx) => `
                <div style="background: #ffffff; border: 1px solid #e2e8f0; border-top: 3px solid ${mIdx === 0 ? '#8b5cf6' : mIdx === 1 ? '#ec4899' : '#059669'}; border-radius: 6px; padding: 10px;">
                  <strong style="display: block; font-size: 0.82rem; color: #1e293b; margin-bottom: 4px; text-transform: uppercase;">
                    ${m.col || m.title || `Step ${mIdx + 1}`}
                  </strong>
                  <div style="font-size: 0.82rem; color: #475569; line-height: 1.4;">
                    ${m.text || m.prompt || ''}
                  </div>
                </div>
              `,
                )
                .join('')}
            </div>
            <div style="display: flex; flex-wrap: wrap; gap: 6px; align-items: center;">
              <span style="font-size: 0.78rem; font-weight: 700; color: #6d28d9; text-transform: uppercase;">Sentence Starters &amp; Connectives:</span>
              ${connectives
                .map(
                  (c) => `
                <span class="wb-interactive-chip" data-action="toggle-wb-chip" role="button" tabindex="0" title="Tap to cross off once used" style="background: #ffffff; border: 1px solid #ddd6fe; color: #6d28d9; padding: 3px 10px; border-radius: 12px; font-size: 0.8rem; font-weight: 600;">${c}</span>
              `,
                )
                .join('')}
            </div>
          </div>`;
        const modelBtnHtml = modelAnswer
          ? `<button type="button" class="btn btn-pedagogy btn-pedagogy-sm btn-pedagogy-model" data-action="toggle-element" data-target-id="hi-model-${hiUid}" title="Reveal Model Answer" style="background: #f0fdf4; color: #166534; border: 1.5px solid #86efac; font-weight: 700; display: inline-flex; align-items: center; gap: 6px;"><i class="fa-solid fa-eye" style="color: #16a34a;"></i> Reveal Answer</button>`
          : '';
        const timerProjBtnsHtml = `
          <button type="button" onclick="window.toggleExamCardTimer('${hiUid}', ${hiTargetMins})" style="background: #eff6ff; color: #1d4ed8; border: 1.5px solid #bfdbfe; padding: 5px 10px; border-radius: 7px; font-weight: 700; font-size: 0.8rem; cursor: pointer; display: inline-flex; align-items: center; gap: 5px;">
            <i class="fa-regular fa-clock" style="color: #2563eb;"></i> Timer (${hiTargetMins}m)
          </button>
          <button type="button" onclick="window.openExamCardProjector('${hiUid}')" style="background: #f8fafc; color: #0f172a; border: 1.5px solid #cbd5e1; padding: 5px 10px; border-radius: 7px; font-weight: 700; font-size: 0.8rem; cursor: pointer; display: inline-flex; align-items: center; gap: 5px;">
            <i class="fa-solid fa-expand" style="color: #475569;"></i> Projector
          </button>
        `;
        const modelDrawerHtml = modelAnswer
          ? `<div id="hi-model-${hiUid}" class="scaffold-box model-box" style="display: none; margin-top: 8px; padding: 12px 15px; background: #ffffff; border-left: 3px solid #7c3aed; border-radius: 6px; font-size: 0.92rem; color: #1e293b; line-height: 1.6; border: 1px solid #ddd6fe;">${modelAnswer}</div>`
          : '';
        return `
          <div class="no-print">
            <div class="wb-unified-control-bar" style="display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 8px;">
              <div style="display: flex; align-items: center; flex-wrap: wrap; gap: 7px;">${wbBtnHtml}${scafBtnHtml}</div>
              <div style="display: flex; align-items: center; flex-wrap: wrap; gap: 7px; margin-left: auto;">${modelBtnHtml}${timerProjBtnsHtml}</div>
            </div>
            ${wbDrawerHtml}
            ${scafDrawerHtml}
            ${renderInlineTaskTimerBarHTML(hiUid, hiTargetMins)}
            ${modelDrawerHtml}
          </div>`;
      })()}
    </div>
  `;
}

export function renderBecauseButSoTaskHTML(task, lessonIndex, tIdx, unitId) {
  const taskId = task.id || `task-bbs-${lessonIndex}-${tIdx}`;
  const title = task.title || 'The "Because, But, So" Strategy • Sentence Expansion';
  const subtitle =
    task.subtitle ||
    'Analytical Sentence Craft • Rehearsing Causal, Complex & Consequential Syntax';
  const instruction =
    task.instruction ||
    'Complete each sentence using precise historical evidence to demonstrate causal reasoning, historical complexity, and long-term significance before tackling the exam questions.';
  const stem = task.stem || task.question || 'Historical Stem';

  const becauseObj = task.because || {};
  const becauseGuidance =
    becauseObj.guidance ||
    'Causal Explanation: Explain the precise historical cause, military necessity, or trigger mechanism.';
  const becausePlaceholder =
    becauseObj.placeholder ||
    '...BECAUSE... (Explain why this happened using precise historical evidence)';
  const becauseModel = becauseObj.model || becauseObj.model_answer || '';

  const butObj = task.but || {};
  const butGuidance =
    butObj.guidance ||
    'Nuance & Critical Limitation: Explain the severe battlefield flaws, combat failures, or untackled obstacles.';
  const butPlaceholder =
    butObj.placeholder || '...BUT... (Explain the limitations, complications, or contradictions)';
  const butModel = butObj.model || butObj.model_answer || '';

  const soObj = task.so || {};
  const soGuidance =
    soObj.guidance ||
    'Consequence & Lasting Significance: Explain the ripple effect on military medicine, surgical protocol, or survival rates.';
  const soPlaceholder =
    soObj.placeholder || '...SO... (Explain the lasting historical consequence or transformation)';
  const soModel = soObj.model || soObj.model_answer || '';

  return `
    <div class="task-box because-but-so-interactive" style="margin-bottom: 25px; background: #ffffff; padding: 22px; border-radius: 12px; border: 2px solid #4f46e5; box-shadow: 0 4px 16px rgba(79, 70, 229, 0.08);">
      <!-- Header -->
      <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 14px; border-bottom: 1.5px solid #e0e7ff; padding-bottom: 12px; flex-wrap: wrap; gap: 10px;">
        <div style="display: flex; align-items: center; gap: 12px;">
          <div style="width: 38px; height: 38px; border-radius: 8px; background: #4f46e5; color: #ffffff; display: flex; align-items: center; justify-content: center; font-size: 1.15rem; flex-shrink: 0; box-shadow: 0 2px 6px rgba(79, 70, 229, 0.3);">
            <i class="fa-solid fa-pen-ruler"></i>
          </div>
          <div>
            <h4 style="margin: 0; color: #312e81; font-size: 1.15rem; font-weight: 800; font-family: var(--font-display, 'Outfit', 'Inter', sans-serif);">${title}</h4>
            <div style="font-size: 0.8rem; color: #4338ca; font-weight: 600; margin-top: 1px;">${subtitle}</div>
          </div>
        </div>
        <div style="display: flex; align-items: center; gap: 8px; flex-wrap: wrap;">
          <button type="button" class="btn-reveal-all-bbs no-print" onclick="window.toggleBbsMask && window.toggleBbsMask(this)" style="background: #eef2ff; border: 1.5px solid #c7d2fe; color: #4338ca; font-size: 0.78rem; font-weight: 700; padding: 5px 12px; border-radius: 6px; cursor: pointer; display: inline-flex; align-items: center; gap: 6px; transition: all 0.2s ease;">
            <i class="fa-solid fa-chalkboard-user"></i> <span>Teacher Whiteboard Key</span>
          </button>
          <span style="background: #4f46e5; color: #ffffff; font-size: 0.75rem; font-weight: 700; padding: 5px 10px; border-radius: 6px; text-transform: uppercase; letter-spacing: 0.5px; display: inline-flex; align-items: center; gap: 5px;">
            <i class="fa-solid fa-feather-pointed" style="color: #a5b4fc;"></i> Sentence Craft
          </span>
        </div>
      </div>

      ${instruction ? `<p style="font-size: 0.95rem; color: #475569; font-style: italic; margin-top: 0; margin-bottom: 16px; line-height: 1.5;">${instruction}</p>` : ''}

      <!-- Historical Anchor Stem Callout -->
      <div style="background: linear-gradient(135deg, #eef2ff 0%, #f5f3ff 100%); border: 1.5px solid #c7d2fe; border-left: 5px solid #4f46e5; border-radius: 8px; padding: 14px 18px; margin-bottom: 20px; box-shadow: 0 1px 3px rgba(0,0,0,0.02);">
        <div style="font-size: 0.72rem; font-weight: 800; text-transform: uppercase; color: #4338ca; letter-spacing: 0.5px; margin-bottom: 4px; display: flex; align-items: center; gap: 6px;">
          <i class="fa-solid fa-anchor"></i> <span>Core Historical Stem:</span>
        </div>
        <div style="font-size: 1.05rem; font-weight: 700; color: #1e1b4b; line-height: 1.5; font-family: var(--font-display, 'Outfit', 'Inter', sans-serif);">&ldquo;${stem}&rdquo;</div>
      </div>

      <!-- 3 Conjunction Expansion Cards -->
      <div style="display: flex; flex-direction: column; gap: 16px;">
        <!-- Card 1: BECAUSE -->
        <div class="bbs-card" style="background: #f0fdf4; border: 1.5px solid #86efac; border-radius: 8px; padding: 14px; transition: all 0.2s ease;">
          <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 8px; flex-wrap: wrap; gap: 6px;">
            <div style="display: flex; align-items: center; gap: 8px;">
              <span style="background: #16a34a; color: #ffffff; font-weight: 900; font-size: 0.78rem; padding: 3px 8px; border-radius: 4px; letter-spacing: 0.5px;">BECAUSE</span>
              <strong style="color: #166534; font-size: 0.92rem;">${becauseGuidance}</strong>
            </div>
            ${becauseModel
      ? `
              <button type="button" class="btn-single-bbs-model no-print" onclick="window.toggleSingleBbsModel && window.toggleSingleBbsModel(this)" style="background: #ffffff; border: 1px solid #86efac; color: #166534; font-size: 0.76rem; font-weight: 700; padding: 3px 8px; border-radius: 4px; cursor: pointer; display: inline-flex; align-items: center; gap: 5px;">
                <i class="fa-solid fa-eye"></i> <span>Model Stem</span>
              </button>
            `
      : ''
    }
          </div>
          <div style="font-size: 0.88rem; color: #166534; font-style: italic; padding: 8px 10px; background: #ffffff; border: 1px dashed #86efac; border-radius: 6px;">${becausePlaceholder}</div>
          ${becauseModel
      ? `
            <div class="bbs-model-box" style="display: none; margin-top: 10px; padding: 12px 14px; background: #ffffff; border-left: 3.5px solid #16a34a; border-radius: 4px; font-size: 0.92rem; color: #14532d; line-height: 1.5; border: 1px solid #bbf7d0;">
              <strong>Exemplar Completion:</strong> ${becauseModel}
            </div>
          `
      : ''
    }
        </div>

        <!-- Card 2: BUT -->
        <div class="bbs-card" style="background: #fffbeb; border: 1.5px solid #fde68a; border-radius: 8px; padding: 14px; transition: all 0.2s ease;">
          <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 8px; flex-wrap: wrap; gap: 6px;">
            <div style="display: flex; align-items: center; gap: 8px;">
              <span style="background: #d97706; color: #ffffff; font-weight: 900; font-size: 0.78rem; padding: 3px 8px; border-radius: 4px; letter-spacing: 0.5px;">BUT</span>
              <strong style="color: #92400e; font-size: 0.92rem;">${butGuidance}</strong>
            </div>
            ${butModel
      ? `
              <button type="button" class="btn-single-bbs-model no-print" onclick="window.toggleSingleBbsModel && window.toggleSingleBbsModel(this)" style="background: #ffffff; border: 1px solid #fde68a; color: #92400e; font-size: 0.76rem; font-weight: 700; padding: 3px 8px; border-radius: 4px; cursor: pointer; display: inline-flex; align-items: center; gap: 5px;">
                <i class="fa-solid fa-eye"></i> <span>Model Stem</span>
              </button>
            `
      : ''
    }
          </div>
          <div style="font-size: 0.88rem; color: #92400e; font-style: italic; padding: 8px 10px; background: #ffffff; border: 1px dashed #fde68a; border-radius: 6px;">${butPlaceholder}</div>
          ${butModel
      ? `
            <div class="bbs-model-box" style="display: none; margin-top: 10px; padding: 12px 14px; background: #ffffff; border-left: 3.5px solid #d97706; border-radius: 4px; font-size: 0.92rem; color: #78350f; line-height: 1.5; border: 1px solid #fef3c7;">
              <strong>Exemplar Completion:</strong> ${butModel}
            </div>
          `
      : ''
    }
        </div>

        <!-- Card 3: SO -->
        <div class="bbs-card" style="background: #eff6ff; border: 1.5px solid #bfdbfe; border-radius: 8px; padding: 14px; transition: all 0.2s ease;">
          <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 8px; flex-wrap: wrap; gap: 6px;">
            <div style="display: flex; align-items: center; gap: 8px;">
              <span style="background: #2563eb; color: #ffffff; font-weight: 900; font-size: 0.78rem; padding: 3px 8px; border-radius: 4px; letter-spacing: 0.5px;">SO</span>
              <strong style="color: #1e40af; font-size: 0.92rem;">${soGuidance}</strong>
            </div>
            ${soModel
      ? `
              <button type="button" class="btn-single-bbs-model no-print" onclick="window.toggleSingleBbsModel && window.toggleSingleBbsModel(this)" style="background: #ffffff; border: 1px solid #bfdbfe; color: #1e40af; font-size: 0.76rem; font-weight: 700; padding: 3px 8px; border-radius: 4px; cursor: pointer; display: inline-flex; align-items: center; gap: 5px;">
                <i class="fa-solid fa-eye"></i> <span>Model Stem</span>
              </button>
            `
      : ''
    }
          </div>
          <div style="font-size: 0.88rem; color: #1e40af; font-style: italic; padding: 8px 10px; background: #ffffff; border: 1px dashed #bfdbfe; border-radius: 6px;">${soPlaceholder}</div>
          ${soModel
      ? `
            <div class="bbs-model-box" style="display: none; margin-top: 10px; padding: 12px 14px; background: #ffffff; border-left: 3.5px solid #2563eb; border-radius: 4px; font-size: 0.92rem; color: #1e3a8a; line-height: 1.5; border: 1px solid #dbeafe;">
              <strong>Exemplar Completion:</strong> ${soModel}
            </div>
          `
      : ''
    }
        </div>
      </div>
    </div>
  `;
}

export function cleanSpotLabel(raw) {
  return String(raw || '')
    .replace(/^\s*\d+[\.\):\-]\s+/, '')
    .replace(/\s*\[\s*-?\d+\.\d+°[^\]]*\]/g, '')
    .trim();
}

export function cleanSpotTitle(raw) {
  return String(raw || '')
    .replace(/\s*\[\s*-?\d+\.\d+°[^\]]*\]/g, '')
    .trim();
}

export function openHotspotWhiteboardModal(mapBlock, bridge = {}) {
  if (typeof document === 'undefined' || !mapBlock) return;
  if (!document.getElementById('crummack-interactive-styles')) {
    initCrummackInteractiveFeatures();
  }

  const escWbAttr = (v) =>
    String(v || '')
      .replace(/&/g, '&amp;')
      .replace(/"/g, '&quot;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');

  const rawSpots = Array.isArray(mapBlock.hotspots) ? mapBlock.hotspots : [];
  const hotspots = rawSpots.map((s, idx) => {
    const x = Number.isFinite(Number(s.x)) ? Number(s.x) : 50;
    const y = Number.isFinite(Number(s.y)) ? Number(s.y) : 50;
    const rawTitle = cleanSpotTitle(s.title || s.label || `Location ${idx + 1}`);
    const rawLabel = cleanSpotLabel(s.label || rawTitle.split(':')[0] || `Location ${idx + 1}`);
    return {
      ...s,
      id: String(s.id || `spot-${idx + 1}`),
      num: s.num || idx + 1,
      x,
      y,
      color: s.color || '#0284c7',
      label: rawLabel || `Location ${idx + 1}`,
      badge: s.badge || 'Historical Flashpoint',
      date: s.date || '',
      title: rawTitle || rawLabel || `Location ${idx + 1}`,
      details: s.details || s.description || s.summary || '',
      hinge: s.hinge || s.hinge_question || s.question || '',
      align: s.align || '',
    };
  });

  const mapImgUrl =
    mapBlock.imageUrl || getAssetUrl(mapBlock.image || mapBlock.src || mapBlock.image_url || '');

  if (window._activeWhiteboardKeyHandler) {
    document.removeEventListener('keydown', window._activeWhiteboardKeyHandler);
    window._activeWhiteboardKeyHandler = null;
  }

  const existing = document.getElementById('hotspot-whiteboard-lightbox');
  if (existing) {
    try {
      if (typeof existing.close === 'function' && existing.open) existing.close();
    } catch (_) {}
    existing.remove();
  }

  const modal = document.createElement('dialog');
  modal.id = 'hotspot-whiteboard-lightbox';
  modal.className = 'wb-map-dialog no-print';
  modal.setAttribute('closedby', 'any');
  modal.setAttribute('aria-labelledby', 'wb-dialog-title');

  const sharedExplored =
    bridge && typeof bridge.getExploredIds === 'function' && bridge.getExploredIds()
      ? bridge.getExploredIds()
      : new Set();

  let activeIdx = 0;
  const initialId =
    bridge && typeof bridge.getActiveSpotId === 'function' ? bridge.getActiveSpotId() : null;
  if (initialId) {
    const foundIdx = hotspots.findIndex((h) => h.id === initialId);
    if (foundIdx >= 0) activeIdx = foundIdx;
  }
  if (hotspots[activeIdx]) {
    sharedExplored.add(hotspots[activeIdx].id);
  }

  modal.innerHTML = `
    <div class="wb-lightbox-shell">
      <div class="wb-lightbox-header">
        <div class="wb-header-title-wrap">
          <h1 id="wb-dialog-title" class="wb-dialog-title">${mapBlock.title || 'Historical Map'}</h1>
        </div>

        <div class="wb-header-controls">
          <div id="wb-explored-counter" class="wb-explored-pill">
            <i class="fa-solid fa-location-dot" style="color: #38bdf8;" aria-hidden="true"></i>
            <span id="wb-explored-text">${sharedExplored.size} / ${hotspots.length} Explored</span>
          </div>

          <div class="wb-zoom-group" role="group" aria-label="Map Zoom Controls">
            <button type="button" class="wb-zoom-btn is-active" data-zoom="1" title="Fit Map to Screen (0)">Fit</button>
            <button type="button" class="wb-zoom-btn" data-zoom="1.5" title="Zoom 1.5x">1.5&times;</button>
            <button type="button" class="wb-zoom-btn" data-zoom="2" title="Zoom 2x">2&times;</button>
          </div>
        </div>

        <button type="button" id="wb-close-btn" class="wb-close-btn" aria-label="Close Interactive Map" title="Close Interactive Map (Esc)" autofocus>
          <span class="wb-close-esc-lbl">Esc</span>
          <span class="wb-close-x" aria-hidden="true">&times;</span>
        </button>
      </div>

      <div class="wb-lightbox-body">
        <div class="whiteboard-map-canvas" id="wb-map-canvas">
          <div class="whiteboard-map-stage" id="wb-map-stage">
            <img id="wb-map-img" src="${mapImgUrl}" alt="${escWbAttr(mapBlock.title || 'Historical Map')}" class="archival-image wb-stage-img" draggable="false" />
            ${hotspots
              .map((spot, sIdx) => {
                const isActive = sIdx === activeIdx;
                const isVisited = sharedExplored.has(spot.id);
                const isLeftAligned = spot.x > 58 || spot.align === 'left';
                const isBelowAligned = spot.y < 18;
                const isAboveAligned = spot.y > 82;
                const posClasses = [
                  isActive ? 'active-pin' : '',
                  isVisited ? 'is-visited' : '',
                  isLeftAligned ? 'pin-align-left' : '',
                  isBelowAligned ? 'pin-align-below' : '',
                  isAboveAligned ? 'pin-align-above' : '',
                ]
                  .filter(Boolean)
                  .join(' ');
                return `
              <button type="button" class="map-hotspot-pin numbered-hotspot-pin wb-hotspot-pin ${posClasses}" data-spot-index="${sIdx}" data-spot-id="${escWbAttr(spot.id)}" aria-label="Pin ${spot.num}: ${escWbAttr(spot.label)}" style="left: ${spot.x}%; top: ${spot.y}%;" title="${escWbAttr(spot.title)}">
                <span class="pin-pulse" style="background: ${spot.color};"></span>
                <span class="pin-marker" style="background: ${spot.color};">${spot.num}</span>
                <span class="pin-label">${spot.label}</span>
              </button>
              `;
              })
              .join('')}
          </div>
        </div>

        <div class="whiteboard-dispatch-panel">
          <div class="wb-pills-header" id="wb-quick-pills-wrap">
            <div class="wb-pills-eyebrow">Locations on This Map</div>
            <div id="wb-quick-pills" class="wb-quick-pills-list"></div>
          </div>

          <div class="wb-dispatch-scroll-wrap">
            <div id="wb-dispatch-card-body" class="wb-dispatch-card-body"></div>
            <div class="wb-scroll-more-cue" aria-hidden="true">
              <span>Scroll for more <i class="fa-solid fa-chevron-down"></i></span>
            </div>
          </div>

          <div class="wb-stepper-footer">
            <button type="button" id="wb-prev-pin-btn" class="wb-stepper-btn wb-stepper-prev">
              <span aria-hidden="true">&larr;</span> <span>Prev</span>
            </button>
            <span id="wb-pin-step-indicator" class="wb-step-indicator">
              ${hotspots.length ? `Pin ${activeIdx + 1} of ${hotspots.length}` : ''}
            </span>
            <button type="button" id="wb-next-pin-btn" class="wb-stepper-btn wb-stepper-next">
              <span>Next</span> <span aria-hidden="true">&rarr;</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  `;

  document.body.appendChild(modal);

  const wbImg = modal.querySelector('#wb-map-img');
  const wbCanvas = modal.querySelector('#wb-map-canvas');
  const wbStage = modal.querySelector('#wb-map-stage');
  const wbPins = modal.querySelectorAll('.wb-hotspot-pin');
  const dispatchScrollWrap = modal.querySelector('.wb-dispatch-scroll-wrap');
  const dispatchBody = modal.querySelector('#wb-dispatch-card-body');
  const updateDispatchScrollCue = () => {
    if (!dispatchScrollWrap || !dispatchBody) return;
    const hasMore = dispatchBody.scrollHeight - dispatchBody.scrollTop - dispatchBody.clientHeight > 12;
    dispatchScrollWrap.classList.toggle('has-scroll-more', hasMore);
  };
  if (dispatchBody) {
    dispatchBody.addEventListener('scroll', updateDispatchScrollCue, { passive: true });
  }
  const quickPillsWrap = modal.querySelector('#wb-quick-pills');
  const exploredTextEl = modal.querySelector('#wb-explored-text');
  const exploredCounterEl = modal.querySelector('#wb-explored-counter');
  const stepIndicatorEl = modal.querySelector('#wb-pin-step-indicator');
  const zoomBtns = modal.querySelectorAll('.wb-zoom-btn');
  const prevBtn = modal.querySelector('#wb-prev-pin-btn');
  const nextBtn = modal.querySelector('#wb-next-pin-btn');
  const closeBtn = modal.querySelector('#wb-close-btn');

  let currentZoom = 1;
  let stageResizeObserver = null;
  let recalcRafId = 0;
  let lastCanvasW = 0;
  let lastCanvasH = 0;
  const isTouchViewport =
    typeof window !== 'undefined' &&
    ((window.matchMedia && window.matchMedia('(pointer: coarse)').matches) ||
      window.innerWidth <= 900);

  const isStageOverflowing = () =>
    Boolean(
      wbCanvas &&
        wbStage &&
        (wbStage.offsetWidth > wbCanvas.clientWidth + 2 ||
          wbStage.offsetHeight > wbCanvas.clientHeight + 2),
    );

  const recalcStageSize = (force = false) => {
    if (!wbCanvas || !wbStage || !wbImg || !modal.isConnected) return;
    const cw = wbCanvas.clientWidth;
    const ch = wbCanvas.clientHeight;
    if (
      !force &&
      isTouchViewport &&
      lastCanvasW > 0 &&
      Math.abs(cw - lastCanvasW) < 4 &&
      Math.abs(ch - lastCanvasH) < 90
    ) {
      return;
    }
    lastCanvasW = cw;
    lastCanvasH = ch;
    const cs = window.getComputedStyle(wbCanvas);
    const padX = (parseFloat(cs.paddingLeft) || 0) + (parseFloat(cs.paddingRight) || 0);
    const padY = (parseFloat(cs.paddingTop) || 0) + (parseFloat(cs.paddingBottom) || 0);
    const availW = Math.max(180, cw - padX);
    const availH = Math.max(140, ch - padY);
    const natW = wbImg.naturalWidth || 1080;
    const natH = wbImg.naturalHeight || 740;
    const scale = Math.min(availW / natW, availH / natH);
    const fitW = Math.max(120, Math.floor(natW * scale));
    const fitH = Math.max(120, Math.floor(natH * scale));
    wbStage.style.width = `${Math.round(fitW * currentZoom)}px`;
    wbStage.style.height = `${Math.round(fitH * currentZoom)}px`;
    const overflowing = currentZoom > 1 || isStageOverflowing();
    wbCanvas.classList.toggle('is-zoomed', overflowing);
    wbCanvas.style.cursor = overflowing ? 'grab' : 'default';
  };

  const scheduleRecalcStageSize = (force = false) => {
    if (recalcRafId) cancelAnimationFrame(recalcRafId);
    recalcRafId = requestAnimationFrame(() => {
      recalcRafId = 0;
      recalcStageSize(force);
    });
  };

  const centerOnActivePin = () => {
    if (!wbCanvas || !wbStage || !hotspots[activeIdx]) return;
    if (currentZoom <= 1 && !isStageOverflowing()) return;
    const spot = hotspots[activeIdx];
    const targetLeft = (spot.x / 100) * wbStage.offsetWidth - wbCanvas.clientWidth / 2;
    const targetTop = (spot.y / 100) * wbStage.offsetHeight - wbCanvas.clientHeight / 2;
    wbCanvas.scrollTo({
      left: Math.max(0, targetLeft),
      top: Math.max(0, targetTop),
      behavior: isTouchViewport ? 'auto' : 'smooth',
    });
  };

  if (wbImg) {
    if (wbImg.complete && wbImg.naturalWidth > 0) {
      scheduleRecalcStageSize(true);
    }
    wbImg.addEventListener('load', () => {
      scheduleRecalcStageSize(true);
    });
  }

  if (typeof ResizeObserver !== 'undefined' && wbCanvas) {
    stageResizeObserver = new ResizeObserver(() => {
      scheduleRecalcStageSize(false);
    });
    stageResizeObserver.observe(wbCanvas);
  }

  const applyZoom = (zoomVal) => {
    currentZoom = zoomVal;
    zoomBtns.forEach((btn) => {
      const isAct = Number(btn.dataset.zoom) === zoomVal;
      btn.classList.toggle('is-active', isAct);
    });
    recalcStageSize(true);
    if (zoomVal > 1) {
      requestAnimationFrame(centerOnActivePin);
    } else if (wbCanvas) {
      wbCanvas.scrollTo({ left: 0, top: 0, behavior: isTouchViewport ? 'auto' : 'smooth' });
    }
  };

  const renderRightPanel = () => {
    const spot = hotspots[activeIdx];
    if (!spot) {
      if (dispatchBody) dispatchBody.innerHTML = '';
      return;
    }

    const cleanHinge = spot.hinge
      ? String(spot.hinge)
          .replace(/^(?:Hinge Question|Discussion Prompt|Discussion Question|Question):\s*/i, '')
          .trim()
      : '';

    const spotPhotoUrl = spot.photo ? getAssetUrl(spot.photo) : '';

    if (dispatchBody) {
      dispatchBody.innerHTML = `
        <div class="wb-card-meta-row">
          <span class="wb-card-pin-badge" style="background: ${spot.color};">
            Pin ${spot.num} &middot; ${spot.badge}
          </span>
          ${spot.date ? `<span class="wb-card-date-badge">${spot.date}</span>` : ''}
        </div>
        <h2 class="wb-card-title">${spot.title}</h2>
        ${
          spotPhotoUrl
            ? `
          <div class="wb-card-photo-wrap">
            <img src="${spotPhotoUrl}" alt="${escWbAttr(spot.title)}" style="width: 100%; height: 150px; object-fit: cover; object-position: ${spot.photo_pos || 'center 35%'}; display: block;" />
            ${spot.photo_caption ? `<div class="wb-card-photo-cap">${spot.photo_caption}</div>` : ''}
          </div>
        `
            : ''
        }
        <p class="wb-card-details">${spot.details}</p>
        ${
          cleanHinge
            ? `
          <div class="wb-hinge-prompt-box">
            <div class="wb-hinge-prompt-label">
              <i class="fa-solid fa-comments" aria-hidden="true"></i> Class Discussion Prompt
            </div>
            <div class="wb-hinge-prompt-text">${cleanHinge}</div>
          </div>
        `
            : ''
        }
      `;
      dispatchBody.scrollTop = 0;
      requestAnimationFrame(updateDispatchScrollCue);
    }

    if (quickPillsWrap) {
      quickPillsWrap.innerHTML = hotspots
        .map((s, idx) => {
          const isAct = idx === activeIdx;
          const isVisited = sharedExplored.has(s.id);
          return `
            <button type="button" class="wb-quick-pill-btn${isAct ? ' is-active' : ''}${isVisited ? ' is-visited' : ''}" data-spot-index="${idx}" style="--wb-pill-color: ${s.color};" title="${escWbAttr(s.title)}">
              <span class="wb-quick-pill-num" style="background: ${s.color};">${s.num}</span>
              <span class="wb-quick-pill-txt">${s.label}</span>
            </button>
          `;
        })
        .join('');

      quickPillsWrap.querySelectorAll('.wb-quick-pill-btn').forEach((pillBtn) => {
        pillBtn.addEventListener('click', () => {
          setActiveIndex(Number(pillBtn.dataset.spotIndex));
        });
      });

      const activePill = quickPillsWrap.querySelector('.wb-quick-pill-btn.is-active');
      if (activePill && typeof activePill.scrollIntoView === 'function') {
        activePill.scrollIntoView({ block: 'nearest', inline: 'nearest' });
      }
    }

    if (exploredTextEl) {
      exploredTextEl.textContent = `${sharedExplored.size} / ${hotspots.length} Explored`;
    }
    if (exploredCounterEl) {
      const allDone = hotspots.length > 0 && sharedExplored.size >= hotspots.length;
      exploredCounterEl.classList.toggle('is-complete', allDone);
    }
    if (stepIndicatorEl) {
      stepIndicatorEl.textContent = hotspots.length
        ? `Pin ${activeIdx + 1} of ${hotspots.length}`
        : '';
    }
  };

  const setActiveIndex = (nextIdx) => {
    if (!hotspots.length) return;
    activeIdx = (nextIdx + hotspots.length) % hotspots.length;
    const spot = hotspots[activeIdx];
    sharedExplored.add(spot.id);

    wbPins.forEach((p, pIdx) => {
      p.classList.toggle('active-pin', pIdx === activeIdx);
      const pId = p.dataset.spotId;
      if (pId && sharedExplored.has(pId)) {
        p.classList.add('is-visited');
      }
    });

    renderRightPanel();

    if (bridge && typeof bridge.onSelectSpot === 'function') {
      bridge.onSelectSpot(spot.id);
    }

    centerOnActivePin();
  };

  const closeWhiteboardModal = () => {
    try {
      if (modal.open) {
        modal.close();
      } else {
        modal.remove();
      }
    } catch (_) {
      modal.remove();
    }
  };

  modal.addEventListener('close', () => {
    if (recalcRafId) {
      cancelAnimationFrame(recalcRafId);
      recalcRafId = 0;
    }
    if (window._activeWhiteboardKeyHandler) {
      document.removeEventListener('keydown', window._activeWhiteboardKeyHandler);
      window._activeWhiteboardKeyHandler = null;
    }
    if (stageResizeObserver) {
      stageResizeObserver.disconnect();
      stageResizeObserver = null;
    }
    if (wbImg) {
      wbImg.removeAttribute('src');
    }
    modal.remove();
  });

  // Progressive enhancement fallback for browsers without native <dialog closedby="any">
  if (!('closedBy' in HTMLDialogElement.prototype)) {
    const isOutside = (e) => {
      const r = modal.getBoundingClientRect();
      return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
    };
    let pressedOutside = false;
    modal.addEventListener('pointerdown', (e) => {
      pressedOutside = isOutside(e);
    });
    modal.addEventListener('pointerup', (e) => {
      if (pressedOutside && isOutside(e)) {
        closeWhiteboardModal();
      }
      pressedOutside = false;
    });
  }

  wbPins.forEach((p) => {
    p.addEventListener('click', (e) => {
      e.stopPropagation();
      setActiveIndex(Number(p.dataset.spotIndex));
    });
  });

  zoomBtns.forEach((zBtn) => {
    zBtn.addEventListener('click', () => {
      applyZoom(Number(zBtn.dataset.zoom));
    });
  });

  if (prevBtn) {
    prevBtn.addEventListener('click', () => setActiveIndex(activeIdx - 1));
  }
  if (nextBtn) {
    nextBtn.addEventListener('click', () => setActiveIndex(activeIdx + 1));
  }
  if (closeBtn) {
    closeBtn.addEventListener('click', closeWhiteboardModal);
  }

  // Smooth mouse drag-to-pan on zoomed canvas (touch devices scroll natively)
  if (wbCanvas) {
    let isDragging = false;
    let startX = 0;
    let startY = 0;
    let scrollStartLeft = 0;
    let scrollStartTop = 0;

    wbCanvas.addEventListener('pointerdown', (e) => {
      if (e.pointerType !== 'mouse' || e.button !== 0) return;
      if (!isStageOverflowing() || e.target.closest('.map-hotspot-pin')) return;
      isDragging = true;
      startX = e.clientX;
      startY = e.clientY;
      scrollStartLeft = wbCanvas.scrollLeft;
      scrollStartTop = wbCanvas.scrollTop;
      wbCanvas.style.cursor = 'grabbing';
      wbCanvas.setPointerCapture?.(e.pointerId);
    });
    wbCanvas.addEventListener('pointermove', (e) => {
      if (!isDragging) return;
      wbCanvas.scrollLeft = scrollStartLeft - (e.clientX - startX);
      wbCanvas.scrollTop = scrollStartTop - (e.clientY - startY);
    });
    const endCanvasDrag = () => {
      if (!isDragging) return;
      isDragging = false;
      wbCanvas.style.cursor = isStageOverflowing() ? 'grab' : 'default';
    };
    wbCanvas.addEventListener('pointerup', endCanvasDrag);
    wbCanvas.addEventListener('pointercancel', endCanvasDrag);
  }

  window._activeWhiteboardKeyHandler = (e) => {
    if (!modal.isConnected || !modal.open) return;
    if (e.key === 'ArrowLeft') {
      e.preventDefault();
      setActiveIndex(activeIdx - 1);
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      setActiveIndex(activeIdx + 1);
    } else if (e.key === '+' || e.key === '=') {
      e.preventDefault();
      applyZoom(currentZoom === 1 ? 1.5 : 2);
    } else if (e.key === '-') {
      e.preventDefault();
      applyZoom(currentZoom === 2 ? 1.5 : 1);
    } else if (e.key === '0') {
      e.preventDefault();
      applyZoom(1);
    }
  };
  document.addEventListener('keydown', window._activeWhiteboardKeyHandler);

  renderRightPanel();
  if (typeof modal.showModal === 'function') {
    modal.showModal();
  } else {
    modal.setAttribute('open', 'open');
  }
  requestAnimationFrame(recalcStageSize);
}

if (typeof window !== 'undefined') {
  window.openHotspotWhiteboardModal = openHotspotWhiteboardModal;
}

export function initCrummackInteractiveFeatures() {
  if (!document.getElementById('crummack-interactive-styles')) {
    const styleEl = document.createElement('style');
    styleEl.id = 'crummack-interactive-styles';
    styleEl.textContent = `
      @keyframes radar-pulse-crimson {
        0% { transform: scale(1); opacity: 0.9; }
        70% { transform: scale(3.5); opacity: 0; }
        100% { transform: scale(3.5); opacity: 0; }
      }
      @keyframes radar-pulse-blue {
        0% { transform: scale(1); opacity: 0.9; }
        70% { transform: scale(3.5); opacity: 0; }
        100% { transform: scale(3.5); opacity: 0; }
      }
      @keyframes radar-pulse-green {
        0% { transform: scale(1); opacity: 0.9; }
        70% { transform: scale(3.5); opacity: 0; }
        100% { transform: scale(3.5); opacity: 0; }
      }
      @keyframes hotspot-numbered-pulse {
        0% { transform: scale(1); opacity: 0.65; }
        75% { transform: scale(2.15); opacity: 0; }
        100% { transform: scale(2.15); opacity: 0; }
      }

      .map-hotspot-pin {
        position: absolute !important;
        cursor: pointer !important;
        z-index: 10 !important;
        pointer-events: auto !important;
        transition: transform 0.25s cubic-bezier(0.175, 0.885, 0.32, 1.275) !important;
      }
      .map-hotspot-pin:hover,
      .map-hotspot-pin.active-pin {
        z-index: 30 !important;
      }
      .pin-pulse {
        position: absolute !important;
        left: 0;
        top: 0;
        transform: translate(-50%, -50%);
        width: 16px !important;
        height: 16px !important;
        border-radius: 50% !important;
        pointer-events: none !important;
        opacity: 0.35 !important;
      }
      .pin-pulse-crimson {
        background: rgba(185, 28, 28, 0.45) !important;
        animation: radar-pulse-crimson 2.2s infinite ease-out !important;
      }
      .pin-pulse-blue {
        background: rgba(29, 78, 216, 0.45) !important;
        animation: radar-pulse-blue 2.2s infinite ease-out !important;
      }
      .pin-pulse-green {
        background: rgba(4, 120, 87, 0.45) !important;
        animation: radar-pulse-green 2.2s infinite ease-out !important;
      }
      .pin-marker {
        position: absolute !important;
        left: 0;
        top: 0;
        transform: translate(-50%, -50%);
        width: 9px !important;
        height: 9px !important;
        border-radius: 50% !important;
        display: block !important;
        box-shadow: 0 1px 4px rgba(0,0,0,0.6) !important;
        z-index: 2 !important;
        border: 1.5px solid #ffffff !important;
        transition: all 0.2s cubic-bezier(0.175, 0.885, 0.32, 1.275) !important;
      }
      .pin-marker-crimson { background: #b91c1c !important; }
      .pin-marker-blue { background: #1d4ed8 !important; }
      .pin-marker-green { background: #047857 !important; }
      .pin-core {
        display: none !important;
      }
      .pin-label {
        display: none !important;
        position: absolute !important;
        left: 10px;
        top: 50%;
        transform: translateY(-50%);
        font-family: 'Inter', sans-serif !important;
        font-size: 0.70rem !important;
        font-weight: 700 !important;
        color: #ffffff !important;
        background: rgba(15, 23, 42, 0.94) !important;
        padding: 2px 7px !important;
        border-radius: 4px !important;
        box-shadow: 0 3px 8px rgba(0,0,0,0.45) !important;
        border: 1px solid rgba(255,255,255,0.25) !important;
        white-space: nowrap !important;
        pointer-events: none !important;
        backdrop-filter: blur(4px) !important;
        letter-spacing: 0.02em !important;
        z-index: 30 !important;
      }
      .map-hotspot-pin.pin-align-left .pin-label {
        left: auto !important;
        right: 10px !important;
      }
      .map-hotspot-pin:hover .pin-label {
        display: block !important;
      }
      .map-hotspot-pin:hover .pin-marker,
      .map-hotspot-pin.active-pin .pin-marker {
        width: 13px !important;
        height: 13px !important;
        border-color: #f59e0b !important;
        box-shadow: 0 0 10px rgba(245, 158, 11, 0.9) !important;
      }
      .map-hotspot-pin.active-pin .pin-label {
        border-color: #f59e0b !important;
        box-shadow: 0 0 12px rgba(245, 158, 11, 0.6) !important;
      }

      /* Numbered Hotspot Pin Badges (Whiteboard Mode & Inline Maps) */
      .map-hotspot-pin.numbered-hotspot-pin {
        width: 28px !important;
        height: 28px !important;
        transform: translate(-50%, -50%) !important;
        background: transparent !important;
        border: none !important;
        padding: 0 !important;
        margin: 0 !important;
        outline: none !important;
        z-index: 15 !important;
      }
      .map-hotspot-pin.numbered-hotspot-pin:hover,
      .map-hotspot-pin.numbered-hotspot-pin.active-pin {
        z-index: 35 !important;
      }
      .map-hotspot-pin.numbered-hotspot-pin .pin-pulse {
        left: 50% !important;
        top: 50% !important;
        width: 24px !important;
        height: 24px !important;
        transform: translate(-50%, -50%) scale(1) !important;
        transform-origin: center center !important;
        opacity: 0.42 !important;
        animation: hotspot-numbered-pulse 2.4s infinite ease-out !important;
      }
      .map-hotspot-pin.numbered-hotspot-pin .pin-marker {
        left: 50% !important;
        top: 50% !important;
        transform: translate(-50%, -50%) !important;
        width: 22px !important;
        height: 22px !important;
        border-radius: 50% !important;
        border: 2px solid #ffffff !important;
        color: #ffffff !important;
        font-family: 'Inter', sans-serif !important;
        font-size: 0.72rem !important;
        font-weight: 900 !important;
        line-height: 1 !important;
        display: flex !important;
        align-items: center !important;
        justify-content: center !important;
        overflow: hidden !important;
        box-shadow: 0 2px 6px rgba(0, 0, 0, 0.72) !important;
        box-sizing: border-box !important;
        text-shadow: 0 1px 2px rgba(0, 0, 0, 0.45) !important;
      }
      .map-hotspot-pin.numbered-hotspot-pin.is-visited:not(.active-pin) .pin-marker {
        box-shadow: 0 0 0 2px rgba(56, 189, 248, 0.75), 0 2px 6px rgba(0, 0, 0, 0.65) !important;
      }
      .map-hotspot-pin.numbered-hotspot-pin:hover .pin-marker,
      .map-hotspot-pin.numbered-hotspot-pin.active-pin .pin-marker {
        width: 24px !important;
        height: 24px !important;
        transform: translate(-50%, -50%) scale(1.16) !important;
        border-color: #fef3c7 !important;
        box-shadow: 0 0 0 4px rgba(251, 191, 36, 0.48), 0 3px 10px rgba(0, 0, 0, 0.8) !important;
      }
      .stage-hook-map-compact .map-hotspot-pin.numbered-hotspot-pin {
        width: 20px !important;
        height: 20px !important;
      }
      .stage-hook-map-compact .map-hotspot-pin.numbered-hotspot-pin .pin-pulse {
        width: 18px !important;
        height: 18px !important;
      }
      .stage-hook-map-compact .map-hotspot-pin.numbered-hotspot-pin .pin-marker {
        width: 18px !important;
        height: 18px !important;
        font-size: 0.62rem !important;
        border-width: 1.5px !important;
      }
      .stage-hook-map-compact .map-hotspot-pin.numbered-hotspot-pin:hover .pin-marker,
      .stage-hook-map-compact .map-hotspot-pin.numbered-hotspot-pin.active-pin .pin-marker {
        width: 19px !important;
        height: 19px !important;
      }
      .map-hotspot-pin.numbered-hotspot-pin .pin-label {
        left: 20px !important;
        right: auto !important;
        top: 50% !important;
        transform: translateY(-50%) !important;
        max-width: 210px !important;
        width: max-content !important;
        white-space: normal !important;
        line-height: 1.25 !important;
        text-align: left !important;
        padding: 4px 8px !important;
      }
      .map-hotspot-pin.numbered-hotspot-pin.pin-align-left .pin-label {
        left: auto !important;
        right: 20px !important;
        text-align: right !important;
      }
      .map-hotspot-pin.numbered-hotspot-pin.pin-align-below .pin-label {
        top: 18px !important;
        transform: none !important;
      }
      .map-hotspot-pin.numbered-hotspot-pin.pin-align-above .pin-label {
        top: auto !important;
        bottom: 18px !important;
        transform: none !important;
      }
      .map-hotspot-pin.numbered-hotspot-pin:hover .pin-label,
      .map-hotspot-pin.numbered-hotspot-pin:focus-visible .pin-label,
      .map-hotspot-pin.numbered-hotspot-pin.active-pin .pin-label {
        display: block !important;
      }

      @media (max-width: 640px) {
        .stage-hook-map-compact .map-hotspot-pin.numbered-hotspot-pin {
          pointer-events: none !important;
        }
        .stage-hook-map-compact .map-hotspot-pin.numbered-hotspot-pin .pin-marker {
          width: 15px !important;
          height: 15px !important;
          font-size: 0.56rem !important;
        }
        #hotspot-whiteboard-lightbox .wb-hotspot-pin {
          width: 24px !important;
          height: 24px !important;
        }
        #hotspot-whiteboard-lightbox .wb-hotspot-pin .pin-marker {
          width: 19px !important;
          height: 19px !important;
          font-size: 0.66rem !important;
          border-width: 1.5px !important;
        }
        #hotspot-whiteboard-lightbox .wb-hotspot-pin.active-pin .pin-marker {
          width: 21px !important;
          height: 21px !important;
          transform: translate(-50%, -50%) scale(1.08) !important;
          box-shadow: 0 0 0 2.5px rgba(251, 191, 36, 0.52), 0 2px 8px rgba(0, 0, 0, 0.78) !important;
        }
        #hotspot-whiteboard-lightbox .wb-hotspot-pin .pin-label {
          display: none !important;
        }
      }

      .scribal-box {
        position: absolute !important;
        border: 1.5px dashed #d97706 !important;
        background: rgba(217, 119, 6, 0.14) !important;
        border-radius: 3px !important;
        cursor: pointer !important;
        transition: all 0.25s cubic-bezier(0.175, 0.885, 0.32, 1.275) !important;
        z-index: 5 !important;
      }
      .scribal-box:hover {
        border-color: #b91c1c !important;
        background: rgba(185, 28, 28, 0.22) !important;
        transform: scale(1.02) !important;
      }
      .scribal-token {
        cursor: pointer !important;
        border-bottom: 2px solid #d97706 !important;
        background: rgba(254, 243, 199, 0.6) !important;
        padding: 1px 4px !important;
        border-radius: 3px !important;
        font-weight: 600 !important;
        color: #92400e !important;
        transition: all 0.2s ease !important;
        display: inline-block !important;
      }
      .scribal-token:hover {
        background: #fee2e2 !important;
        border-bottom-color: #b91c1c !important;
        color: #991b1b !important;
      }
    `;
    document.head.appendChild(styleEl);
  }

  const mapData = {
    1: {
      name: 'Sains-lez-Marquion · 2nd Lt Crummack MC Action',
      badge: 'Pin 1 · Primary Attack Axis',
      badgeColor: '#b91c1c',
      badgeBg: '#fee2e2',
      date: '27–29 September 1918',
      formations: '2/4th Battalion, York & Lancaster Regiment · 62nd (West Riding) Division',
      coords: 'British Trench Map 51B.N.W. · Square E.14.c (Sains-lez-Marquion)',
      summary:
        'Advancing east of the dry canal bed towards Sains-lez-Marquion, the 2/4th York & Lancasters were pinned down by severe, interlocking Maxim machine-gun fire from reinforced cellar positions and sunken road embankments. 2nd Lieutenant Crummack personally led a bombing dash through heavy machine-gun sweeps, killed the enemy crew, captured the gun, and enabled the entire brigade to break into the Hindenburg support trenches.',
      quote:
        '"When his company was held up by heavy machine-gun fire, 2nd Lt Crummack led a small party forward with the greatest dash and determination, captured the enemy gun, killed the crew, and enabled the company to advance." — London Gazette Official Citation',
      cardId: 'tactical-card-1',
      pinId: 'pin-sains',
    },
    2: {
      name: 'Lock 3 / Dry Canal Crossing · The Funnel Chokepoint',
      badge: 'Pin 2 · Engineering Obstacle',
      badgeColor: '#1d4ed8',
      badgeBg: '#dbeafe',
      date: '27 September 1918 (Zero Hour: 05:20)',
      formations: '4th British Division & 1st Canadian Division (General Sir Arthur Currie)',
      coords: 'Canal du Nord Excavation · Lock 3 (South of Sains-lez-Marquion)',
      summary:
        'The Canal du Nord was an unfinished 100-foot-wide excavation. While northern and southern stretches were deeply flooded marshes, a narrow 400-yard dry sector between Lock 3 and Mœuvres presented the only viable crossing. Allied commanders boldly funneled four complete infantry divisions through this narrow gap under creeping barrage cover, spreading fanwise across the eastern bank once across.',
      quote:
        '"The crossing of the dry Canal du Nord was an audacious tactical gamble. Had the German artillery found our funnel at Lock 3, the carnage would have been unthinkable; yet the speed and coordination of our advance completely broke the enemy center." — 4th Division War Diary',
      cardId: 'tactical-card-2',
      pinId: 'pin-lock3',
    },
    3: {
      name: 'Bourlon Wood Crest · Commanding Observation Post',
      badge: 'Pin 3 · Strategic Objective',
      badgeColor: '#047857',
      badgeBg: '#d1fae5',
      date: '27 September – 1 October 1918',
      formations: '4th Canadian Division & 62nd (West Riding) Division',
      coords: 'High Ground 120m Spot Height · Dominating Cambrai Plains',
      summary:
        'Bourlon Wood occupies the highest topographical ridge between Bapaume and Cambrai, offering panoramic observation across the entire German defensive zone. German defenders had fortified the dense woodland with concrete machine-gun pillboxes and tangled wire. Allied combined arms—supported by heavy tank battalions and relentless rolling artillery—swept through the wood on 27 September, depriving the German army of its master observation post.',
      quote:
        '"From Bourlon Wood crest, the entire Cambrai basin lay exposed beneath our eyes. Once the wood was taken, the Hindenburg Line was irrevocably cracked." — General Sir Julian Byng, Third Army Commander',
      cardId: 'tactical-card-3',
      pinId: 'pin-bourlon',
    },
  };

  const scribalData = {
    1: {
      line: 'Line 6',
      title: 'Pastoral English Radiance vs Frontline Mud',
      original: "Orange and red and all the eye's delight",
      revised: "Yellow and red and all the eye's delight",
      paleoAnalysis:
        'In his pocket notebook in July 1916, Sassoon opened the elegy with a sensory memory of English summertime. Why reject "Orange" for "Yellow"? Yellow evokes the piercing, crystalline sunlight of early morning England ("glittering brass / Of rays low on brown roofs"). In contrast to the filthy, stagnant gray-brown Picardy mud where his friend Marcus Goodall lay bleeding to death along Mill Road, the flash of yellow creates an unbearable emotional dissonance between home and slaughter.',
      hingeQuestion:
        'How does Sassoon\'s substitution of "Yellow" for "Orange" intensify the psychological shock of hearing that Marcus Goodall had fallen in Thiepval Wood?',
    },
    2: {
      line: 'Line 10',
      title: 'Kinetic Dissipation: Somme Smoke & Failing Consciousness',
      original: 'Following & a whirling & subsiding, — where?',
      revised: 'Thinning & whirling & subsiding, — where?',
      paleoAnalysis:
        'The original line ("Following") was passive and inert. By altering it to "Thinning & whirling & subsiding", Sassoon creates a cinematic, triple-part kinetic description. The line operates on two simultaneous planes: literally describing the acrid smoke of German high-explosive shells dispersing across Mill Road, and metaphorically tracking the racing thoughts of Goodall\'s dying mind thinning into nothingness.',
      hingeQuestion:
        'Why is "Thinning" far more effective than "Following" in portraying a young soldier losing consciousness on the battlefield?',
    },
    3: {
      line: 'Line 11',
      title: 'Rejection of Pity: Dignity in Frontline Sorrow',
      original: 'Poor victim, could you see your body thrown',
      revised: 'Sad victim, could you see your body thrown',
      paleoAnalysis:
        'This is Sassoon\'s most profound ethical revision in the manuscript. "Poor victim" carried overtones of helpless, patronizing pity—the sentimental language of civilians back in England. Sassoon forcefully struck out "Poor" and substituted "Sad". "Sad victim" restores moral dignity to Marcus Goodall. It acknowledges his tragic sacrifice without reducing a brave subaltern into a pitiable weakling, reflecting the fierce frontline pride of combat subalterns.',
      hingeQuestion:
        'Why did frontline combatants like Sassoon detest being pitied as "poor" soldiers by civilians back home?',
    },
    4: {
      line: 'Line 21',
      title: 'The Mud as a Mortal Grave: "Dead Clay"',
      original: "You'll no more need to cling to the wet clay",
      revised: "You'll no more need to cling to the dead clay",
      paleoAnalysis:
        'In the final stanza, Sassoon imagines Goodall escaping earthly suffering into heaven. The first draft described "wet clay"—a familiar physical annoyance of trench life. But Sassoon altered it to "dead clay". This single word transforms the Picardy soil: it is no longer merely wet earth, but a necrotic, grasping substance infused with the rot of corpses that clings to the living and dead alike.',
      hingeQuestion:
        'How does altering "wet clay" to "dead clay" strip away any lingering romantic illusions about death on the Somme?',
    },
  };

  window.selectMapPin = function (pinId) {
    const data = mapData[pinId];
    if (!data) return;

    // Update pin elements
    document
      .querySelectorAll('.map-hotspot-pin')
      .forEach((el) => el.classList.remove('active-pin'));
    const targetPin = document.getElementById(data.pinId);
    if (targetPin) targetPin.classList.add('active-pin');

    // Update tactical intel banner
    const banner = document.getElementById('tactical-intel-banner');
    if (banner) {
      banner.innerHTML = `
        <div style="display: flex; justify-content: space-between; align-items: flex-start; flex-wrap: wrap; gap: 10px; margin-bottom: 8px;">
          <div>
            <span style="font-family: 'Inter', sans-serif; font-size: 0.72rem; font-weight: 800; text-transform: uppercase; letter-spacing: 0.08em; background: ${data.badgeBg}; color: ${data.badgeColor}; padding: 2px 8px; border-radius: 4px;">
              ${data.badge}
            </span>
            <h4 style="margin: 4px 0 0 0; color: #ffffff; font-size: 1.15rem; font-family: var(--font-display, 'Outfit', 'Inter', sans-serif);">
              ${data.name}
            </h4>
          </div>
          <div style="text-align: right; font-family: 'Inter', sans-serif; font-size: 0.75rem; color: #94a3b8;">
            <strong style="color: #f59e0b;">${data.date}</strong><br>
            <span>${data.coords}</span>
          </div>
        </div>
        <p style="margin: 0 0 10px 0; font-size: 0.92rem; color: #cbd5e1; line-height: 1.55;">
          ${data.summary}
        </p>
        <div style="background: rgba(255,255,255,0.06); border-left: 3px solid ${data.badgeColor}; padding: 8px 12px; border-radius: 4px; font-style: italic; font-size: 0.85rem; color: #f1f5f9; line-height: 1.45;">
          ${data.quote}
        </div>
      `;
    }

    // Update bottom analysis cards
    document.querySelectorAll('.tactical-analysis-card').forEach((c) => {
      c.style.borderColor = '#cbd5e1';
      c.style.boxShadow = 'none';
      c.style.background = '#ffffff';
    });
    const activeCard = document.getElementById(data.cardId);
    if (activeCard) {
      activeCard.style.borderColor = data.badgeColor;
      activeCard.style.boxShadow = `0 4px 12px ${data.badgeColor}33`;
      activeCard.style.background = '#f8fafc';
    }
  };

  window.selectScribalHotspot = function (id) {
    const data = scribalData[id];
    if (!data) return;

    // Highlight manuscript bounding box
    document.querySelectorAll('.scribal-box').forEach((b) => {
      b.style.border = '1.5px dashed #d97706';
      b.style.background = 'rgba(217, 119, 6, 0.14)';
      b.style.transform = 'scale(1)';
      b.style.boxShadow = 'none';
    });
    const targetBox = document.getElementById(`scribal-box-${id}`);
    if (targetBox) {
      targetBox.style.border = '2.5px solid #b91c1c';
      targetBox.style.background = 'rgba(185, 28, 28, 0.28)';
      targetBox.style.transform = 'scale(1.03)';
      targetBox.style.boxShadow = '0 0 14px rgba(185, 28, 28, 0.6)';
    }

    // Highlight transcript tokens
    document.querySelectorAll('.scribal-token').forEach((t) => {
      t.style.background = 'rgba(254, 243, 199, 0.6)';
      t.style.borderColor = '#d97706';
      t.style.color = '#78350f';
      t.style.fontWeight = '600';
    });
    const targetToken = document.querySelector(`.scribal-token-${id}`);
    if (targetToken) {
      targetToken.style.background = '#fee2e2';
      targetToken.style.borderColor = '#b91c1c';
      targetToken.style.color = '#991b1b';
      targetToken.style.fontWeight = '700';
    }

    // Update buttons
    document.querySelectorAll('.paleo-nav-btn').forEach((btn) => {
      btn.style.background = '#ffffff';
      btn.style.color = '#475569';
      btn.style.borderColor = '#cbd5e1';
    });
    const activeBtn = document.getElementById(`paleo-btn-${id}`);
    if (activeBtn) {
      activeBtn.style.background = '#7f1d1d';
      activeBtn.style.color = '#ffffff';
      activeBtn.style.borderColor = '#7f1d1d';
    }

    // Update Inspector content
    const panel = document.getElementById('scribal-inspector-content');
    if (panel) {
      panel.innerHTML = `
        <div style="display: flex; justify-content: space-between; align-items: center; border-bottom: 1px solid #e2e8f0; padding-bottom: 8px; margin-bottom: 12px; flex-wrap: wrap; gap: 6px;">
          <div>
            <span style="font-family: 'Inter', sans-serif; font-size: 0.7rem; font-weight: 800; text-transform: uppercase; letter-spacing: 0.08em; background: #fee2e2; color: #991b1b; padding: 2px 7px; border-radius: 4px;">
              ${data.line} · Holograph Revision [${id}/4]
            </span>
            <h5 style="margin: 4px 0 0 0; color: #7f1d1d; font-size: 1.1rem; font-family: var(--font-display, 'Outfit', 'Inter', sans-serif);">
              ${data.title}
            </h5>
          </div>
        </div>

        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 10px; margin-bottom: 12px; font-size: 0.82rem;">
          <div style="background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 6px; padding: 8px 12px;">
            <strong style="color: #64748b; font-size: 0.72rem; text-transform: uppercase; display: block; margin-bottom: 2px;">Original Holograph Draft:</strong>
            <span style="text-decoration: line-through; color: #64748b; font-family: 'Georgia', serif; font-size: 0.95rem;">&ldquo;${data.original}&rdquo;</span>
          </div>
          <div style="background: #fef2f2; border: 1px solid #fecaca; border-radius: 6px; padding: 8px 12px;">
            <strong style="color: #991b1b; font-size: 0.72rem; text-transform: uppercase; display: block; margin-bottom: 2px;">Revised Autograph Text:</strong>
            <span style="font-weight: 700; color: #991b1b; font-family: 'Georgia', serif; font-size: 0.95rem;">&ldquo;${data.revised}&rdquo;</span>
          </div>
        </div>

        <div style="background: #ffffff; border: 1px solid #e2e8f0; border-left: 3.5px solid #d97706; padding: 10px 14px; border-radius: 4px; margin-bottom: 10px; font-size: 0.88rem; line-height: 1.55; color: #334155;">
          <strong style="color: #78350f; display: block; font-size: 0.78rem; text-transform: uppercase; letter-spacing: 0.05em; margin-bottom: 4px;">Forensic Paleographical Analysis:</strong>
          ${data.paleoAnalysis}
        </div>

        <div style="background: #eff6ff; border: 1px solid #bfdbfe; border-radius: 6px; padding: 10px 14px; font-size: 0.85rem; line-height: 1.5; color: #1e3a8a;">
          <strong style="display: block; font-size: 0.76rem; text-transform: uppercase; letter-spacing: 0.05em; margin-bottom: 3px; color: #1d4ed8;">Discussion Prompt for Class:</strong>
          ${data.hingeQuestion}
        </div>
      `;
    }
  };

  let allHotspotsVisible = true;
  window.toggleAllScribalHotspots = function () {
    allHotspotsVisible = !allHotspotsVisible;
    document.querySelectorAll('.scribal-box').forEach((b) => {
      b.style.opacity = allHotspotsVisible ? '1' : '0.15';
    });
    const toggleBtn = document.getElementById('toggle-hotspots-btn');
    if (toggleBtn) {
      toggleBtn.innerText = allHotspotsVisible ? 'Hide Overlays' : 'Show All Overlays';
    }
  };

  // Initial selection with a slight tick to allow DOM elements to paint
  setTimeout(() => {
    if (typeof window.selectMapPin === 'function') window.selectMapPin(1);
    if (typeof window.selectScribalHotspot === 'function') window.selectScribalHotspot(1);
  }, 50);
}

export function assignQuestionNumbers(lesson, targetUnitId) {
  const unit =
    targetUnitId ||
    (lesson && lesson.unitId) ||
    (typeof window !== 'undefined' && window.currentUnitId) ||
    (typeof appStore !== 'undefined' && appStore?.state?.selectedUnitId) ||
    (typeof appStore !== 'undefined' && appStore?.state?.activeUnitData?.id) ||
    (typeof window !== 'undefined' && window.location && window.location.search
      ? new URLSearchParams(window.location.search).get('id') ||
      new URLSearchParams(window.location.search).get('unit')
      : null);

  let globalQNum = 1;
  const isGCSE = ['cme_new', 'spain_new_world', 'british_america', 'american_west', 'anglo_saxon_norman', 'richard_and_john', 'henry_viii_ministers', 'migrants_britain', 'warfare_british_society', 'gcse_cold_war', 'crime_punishment', 'edexcel_medicine', 'eee', 'russia_soviet_union', 'maos_china', 'weimar_nazi_germany', 'usa'].includes(
    unit,
  );
  const isGreatWar = unit === 'great_war' || unit === 'great_war_part2';
  const hasNarrativeBlocks = Boolean(lesson.narrative_blocks && lesson.narrative_blocks.length > 0);

  // 1. Primary Source
  if (lesson.primary_source && lesson.primary_source.question) {
    lesson.primary_source.qNum = globalQNum++;
  }

  // 2. Sources (non-GCSE units)
  if (lesson.sources && lesson.sources.length > 0 && !isGCSE) {
    lesson.sources.forEach((source) => {
      if (source.question) source.qNum = globalQNum++;
    });
  }

  // 3. Narrative Blocks
  if (lesson.narrative_blocks) {
    lesson.narrative_blocks.forEach((block) => {
      if (block.source && block.source.question && !block.source.qNum)
        block.source.qNum = globalQNum++;
      if (Array.isArray(block.sources) && (!lesson.sources || lesson.sources.length === 0)) {
        block.sources.forEach((s) => {
          if (s && s.question && !s.qNum) s.qNum = globalQNum++;
        });
      }
      if (block.tasks) {
        block.tasks.forEach((task) => {
          if (
            typeof task === 'object' &&
            task !== null &&
            task.type !== 'vocab_match' &&
            task.type !== 'drag_drop_timeline'
          ) {
            task.qNum = globalQNum++;
          }
        });
      }
    });
  }

  // 4. Pair Share is an oral classroom hinge — excluded from written question numbering

  // 5. Standard Tasks
  if (lesson.tasks && !hasLessonExamPractice(lesson)) {
    lesson.tasks.forEach((task) => {
      if (typeof task === 'object' && task !== null) {
        if (
          task.type !== 'gcse_exam_practice' &&
          task.type !== 'exam_practice' &&
          task.type !== 'drawing' &&
          task.type !== 'draw'
        ) {
          task.qNum = globalQNum++;
        }
      }
    });
  }

  // 6. Historian's Corner
  if (lesson.historians_corner && !lesson.historians_corner.textbook_only) {
    if (lesson.historians_corner.stretch_question) {
      lesson.historians_corner.qNum = globalQNum++;
    }
  }

  // 7. Exam Practice Tasks
  if (lesson.tasks && !hasLessonExamPractice(lesson)) {
    lesson.tasks.forEach((task) => {
      if (typeof task === 'object' && task !== null) {
        if (task.type === 'gcse_exam_practice' || task.type === 'exam_practice') {
          task.qNum = globalQNum++;
        }
      }
    });
  }

  // 8. Extended Writing
  if (lesson.extended && lesson.extended.question) {
    lesson.extended.qNum = globalQNum++;
  }

  // 10. GCSE Task
  if (lesson.gcse_task) {
    if (lesson.gcse_task.tasks && Array.isArray(lesson.gcse_task.tasks)) {
      lesson.gcse_task.tasks.forEach((task) => {
        if (typeof task === 'object' && task !== null) {
          task.qNum = globalQNum++;
        }
      });
    } else {
      lesson.gcse_task.qNum = globalQNum++;
    }
  }
}

if (typeof window !== 'undefined') {
  window.assignQuestionNumbers = assignQuestionNumbers;
}

export function toggleAllAnswers(btnOrContainer) {
  let container;
  let btn;
  if (btnOrContainer instanceof HTMLElement) {
    if (
      btnOrContainer.tagName === 'BUTTON' ||
      btnOrContainer.dataset?.action === 'toggle-all-answers'
    ) {
      btn = btnOrContainer;
      container =
        btn.closest('details') ||
        btn.closest('.donow-panel-content') ||
        btn.closest('.launchpad-panel') ||
        btn.closest('.phase-card') ||
        btn.closest('.do-now-box') ||
        document;
    } else {
      container = btnOrContainer.closest?.('details') || btnOrContainer;
      btn = container?.querySelector?.('[data-action="toggle-all-answers"]');
    }
  } else {
    container = document.querySelector('details:has(.do-now-card)') || document;
    btn = container?.querySelector?.('[data-action="toggle-all-answers"]');
  }
  if (!container) return;
  if (container.tagName === 'DETAILS' && !container.open) container.open = true;
  const answers = container.querySelectorAll('.answer');
  if (!answers || answers.length === 0) return;
  const anyHidden = Array.from(answers).some((a) => {
    return window.getComputedStyle(a).display === 'none' || a.style.display === 'none';
  });
  answers.forEach((a) => {
    const parentCard = a.closest('.do-now-card');
    if (anyHidden) {
      a.style.display = 'block';
      a.classList.add('revealed');
      if (parentCard) parentCard.classList.add('revealed');
    } else {
      a.style.display = 'none';
      a.classList.remove('revealed');
      if (parentCard) parentCard.classList.remove('revealed');
    }
  });
  if (btn) {
    btn.innerHTML = anyHidden
      ? '<i class="fa-solid fa-eye-slash"></i> Hide All'
      : '<i class="fa-solid fa-eye"></i> Reveal All';
  }
}

if (typeof window !== 'undefined') {
  window.toggleAllAnswers = toggleAllAnswers;

  window.showLessonSpecModal = function (encodedSpec, badge, encodedTitle) {
    const existing = document.getElementById('lesson-spec-modal-overlay');
    if (existing) existing.remove();

    let specText = '';
    let lessonTitle = '';
    try {
      specText = encodedSpec ? decodeURIComponent(encodedSpec) : '';
    } catch (e) {
      specText = encodedSpec || '';
    }
    try {
      lessonTitle = encodedTitle ? decodeURIComponent(encodedTitle) : '';
    } catch (e) {
      lessonTitle = encodedTitle || '';
    }

    if (!specText) return;

    const overlay = document.createElement('div');
    overlay.id = 'lesson-spec-modal-overlay';
    overlay.style.cssText =
      'position: fixed; inset: 0; z-index: 999999; background: rgba(15, 23, 42, 0.75); backdrop-filter: blur(4px); display: flex; align-items: center; justify-content: center; padding: 20px; font-family: "Inter", sans-serif;';

    overlay.innerHTML = `
      <div style="background: #ffffff; color: #0f172a; width: 100%; max-width: 620px; border-radius: 12px; box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.35); border: 1.5px solid #cbd5e1; overflow: hidden; animation: specModalFadeIn 0.18s ease-out;">
        <!-- Header -->
        <div style="background: #0f172a; color: #ffffff; padding: 14px 20px; display: flex; justify-content: space-between; align-items: center; border-bottom: 2px solid #3b82f6;">
          <div style="display: flex; align-items: center; gap: 8px;">
            <i class="fa-solid fa-bookmark" style="color: #60a5fa;"></i>
            <span style="font-weight: 800; font-size: 0.85rem; letter-spacing: 0.5px; text-transform: uppercase;">${badge || 'Specification Topic Anchor'}</span>
          </div>
          <button type="button" onclick="window.closeLessonSpecModal()" style="background: none; border: none; color: #94a3b8; font-size: 1.25rem; cursor: pointer; padding: 0 4px; line-height: 1; transition: color 0.15s;" onmouseover="this.style.color='#ffffff'" onmouseout="this.style.color='#94a3b8'" title="Close (Esc)">
            <i class="fa-solid fa-xmark"></i>
          </button>
        </div>

        <!-- Body -->
        <div style="padding: 24px;">
          ${lessonTitle ? `<div style="font-family: var(--font-display, 'Outfit', 'Inter', sans-serif); font-size: 1.18rem; font-weight: 700; color: #0f172a; margin-bottom: 16px; border-bottom: 1px solid #f1f5f9; padding-bottom: 10px; line-height: 1.35;">${lessonTitle}</div>` : ''}
          <div style="background: #f8fafc; border-left: 4px solid #2563eb; border-radius: 6px; padding: 16px 20px; margin-bottom: 22px; font-size: 1rem; color: #1e293b; line-height: 1.6; box-shadow: inset 0 1px 3px rgba(0,0,0,0.02);">
            <div style="font-size: 0.75rem; font-weight: 800; color: #1e3a8a; text-transform: uppercase; letter-spacing: 0.5px; margin-bottom: 8px; display: flex; align-items: center; gap: 6px;">
              <i class="fa-solid fa-scroll" style="color: #3b82f6;"></i> Specification Topic Focus
            </div>
            &ldquo;${specText}&rdquo;
          </div>

          <div style="display: flex; justify-content: flex-end;">
            <button type="button" onclick="window.closeLessonSpecModal()" style="background: #0f172a; color: #ffffff; border: none; padding: 9px 22px; border-radius: 6px; font-weight: 600; font-size: 0.9rem; cursor: pointer; transition: background 0.15s;" onmouseover="this.style.background='#1e293b'" onmouseout="this.style.background='#0f172a'">
              Close (Esc)
            </button>
          </div>
        </div>
      </div>
    `;

    document.body.appendChild(overlay);

    overlay.addEventListener('click', (e) => {
      if (e.target === overlay) window.closeLessonSpecModal();
    });

    const escHandler = (e) => {
      if (e.key === 'Escape') {
        window.closeLessonSpecModal();
        window.removeEventListener('keydown', escHandler);
      }
    };
    window.addEventListener('keydown', escHandler);
  };

  window.closeLessonSpecModal = function () {
    const existing = document.getElementById('lesson-spec-modal-overlay');
    if (existing) existing.remove();
  };
}



// --- Extracted Lesson UI Controllers & Stimulus Builders ---
export function initLessonGlobalWindowControllers() {
  if (typeof window === 'undefined') return;
window.doNowTimers = window.doNowTimers || {};

window.setDoNowTimerPreset = function (timerId, seconds) {
  let timer = window.doNowTimers[timerId];
  if (!timer) {
    timer = {
      totalSeconds: seconds,
      initialSeconds: seconds,
      interval: null,
      isRunning: false,
      isSilent: true,
    };
    window.doNowTimers[timerId] = timer;
  } else {
    if (timer.interval) clearInterval(timer.interval);
    timer.interval = null;
    timer.isRunning = false;
    timer.totalSeconds = seconds;
    timer.initialSeconds = seconds;
  }

  // Update pills UI
  const presetsContainer = document.getElementById(`${timerId}-presets`);
  if (presetsContainer) {
    presetsContainer.querySelectorAll('.btn-timer-pill').forEach((pill) => {
      const sec = parseInt(pill.getAttribute('data-sec'), 10);
      if (sec === seconds) {
        pill.classList.add('active-preset');
        pill.style.border = '1.5px solid #0284c7';
        pill.style.background = '#e0f2fe';
        pill.style.color = '#0369a1';
      } else {
        pill.classList.remove('active-preset');
        pill.style.border = '1px solid #cbd5e1';
        pill.style.background = '#f8fafc';
        pill.style.color = '#334155';
      }
    });
  }

  // Update mode pill
  const modePill = document.getElementById(`${timerId}-mode-pill`);
  if (modePill) {
    const mins = Math.round(seconds / 60);
    modePill.textContent = `${mins} Mins`;
  }

  // Reset button state
  const startBtn = document.getElementById(`${timerId}-start-btn`);
  const pauseBtn = document.getElementById(`${timerId}-pause-btn`);
  if (startBtn) {
    startBtn.style.display = 'inline-flex';
    startBtn.innerHTML = '<i class="fa-solid fa-play"></i> Start';
  }
  if (pauseBtn) pauseBtn.style.display = 'none';

  // Update display
  const display = document.getElementById(`${timerId}-display`);
  const summaryBadge = document.getElementById(`${timerId}-summary-badge`);
  const progressBar = document.getElementById(`${timerId}-progress`);
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  const formatted = `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  if (display) {
    display.textContent = formatted;
    display.style.color = '#0f172a';
  }
  if (summaryBadge) {
    summaryBadge.textContent = formatted;
    summaryBadge.style.color = '#0369a1';
  }
  if (progressBar) {
    progressBar.style.width = '100%';
    progressBar.style.background = '#0284c7';
  }
};

window.toggleDoNowTimerSound = function (timerId) {
  let timer = window.doNowTimers[timerId];
  if (!timer) {
    timer = {
      totalSeconds: 300,
      initialSeconds: 300,
      interval: null,
      isRunning: false,
      isSilent: true,
    };
    window.doNowTimers[timerId] = timer;
  }
  timer.isSilent = !timer.isSilent;
  const icon = document.getElementById(`${timerId}-sound-icon`);
  const btn = document.getElementById(`${timerId}-sound-btn`);
  if (icon && btn) {
    if (timer.isSilent) {
      icon.className = 'fa-solid fa-bell-slash';
      icon.style.color = '#64748b';
      btn.title = 'Silent Mode Active (Click to unmute chime)';
    } else {
      icon.className = 'fa-solid fa-bell';
      icon.style.color = '#0284c7';
      btn.title = 'Audio Chime Active (Click to mute)';
    }
  }
};

window.toggleDoNowTimer = function (timerId, action) {
  let timer = window.doNowTimers[timerId];
  if (!timer) {
    timer = {
      totalSeconds: 300,
      initialSeconds: 300,
      interval: null,
      isRunning: false,
      isSilent: true,
    };
    window.doNowTimers[timerId] = timer;
  }

  const display = document.getElementById(`${timerId}-display`);
  const summaryBadge = document.getElementById(`${timerId}-summary-badge`);
  const startBtn = document.getElementById(`${timerId}-start-btn`);
  const pauseBtn = document.getElementById(`${timerId}-pause-btn`);
  const progressBar = document.getElementById(`${timerId}-progress`);

  const updateDisplay = () => {
    const mins = Math.floor(timer.totalSeconds / 60);
    const secs = timer.totalSeconds % 60;
    const formatted = `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
    if (display) {
      display.textContent = formatted;
      if (timer.totalSeconds === 0) {
        display.style.color = '#ef4444';
        display.textContent = "00:00 (Time's Up!)";
      } else if (timer.totalSeconds <= 30) {
        display.style.color = '#ef4444';
      } else {
        display.style.color = '#0f172a';
      }
    }
    if (summaryBadge) {
      summaryBadge.textContent = formatted;
      summaryBadge.style.color = timer.totalSeconds <= 30 ? '#ef4444' : '#0369a1';
    }
    if (progressBar) {
      const pct = Math.max(0, (timer.totalSeconds / (timer.initialSeconds || 300)) * 100);
      progressBar.style.width = pct + '%';
      if (timer.totalSeconds === 0) {
        progressBar.style.background = '#ef4444';
      } else if (timer.totalSeconds <= 30 || pct <= 20) {
        progressBar.style.background = '#f59e0b';
      } else {
        progressBar.style.background = '#0284c7';
      }
    }
  };

  const playChime = () => {
    if (timer.isSilent) return;
    try {
      const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(587.33, audioCtx.currentTime); // D5
      osc.frequency.setValueAtTime(880, audioCtx.currentTime + 0.15); // A5
      gain.gain.setValueAtTime(0.3, audioCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.8);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start();
      osc.stop(audioCtx.currentTime + 0.8);
    } catch (e) { }
  };

  if (action === 'start') {
    if (timer.isRunning) return;
    if (timer.totalSeconds === 0) timer.totalSeconds = timer.initialSeconds || 300;
    timer.isRunning = true;
    if (startBtn) startBtn.style.display = 'none';
    if (pauseBtn) pauseBtn.style.display = 'inline-flex';

    if (timer.interval) clearInterval(timer.interval);
    timer.interval = setInterval(() => {
      if (timer.totalSeconds > 0) {
        timer.totalSeconds--;
        updateDisplay();
        if (timer.totalSeconds === 0) {
          clearInterval(timer.interval);
          timer.interval = null;
          timer.isRunning = false;
          if (startBtn) {
            startBtn.style.display = 'inline-flex';
            startBtn.innerHTML = '<i class="fa-solid fa-rotate-right"></i> Restart';
          }
          if (pauseBtn) pauseBtn.style.display = 'none';
          playChime();
        }
      }
    }, 1000);
  } else if (action === 'pause') {
    if (!timer.isRunning) return;
    clearInterval(timer.interval);
    timer.interval = null;
    timer.isRunning = false;
    if (startBtn) {
      startBtn.style.display = 'inline-flex';
      startBtn.innerHTML = '<i class="fa-solid fa-play"></i> Resume';
    }
    if (pauseBtn) pauseBtn.style.display = 'none';
  } else if (action === 'reset') {
    if (timer.interval) clearInterval(timer.interval);
    timer.interval = null;
    timer.isRunning = false;
    timer.totalSeconds = timer.initialSeconds || 300;
    updateDisplay();
    if (startBtn) {
      startBtn.style.display = 'inline-flex';
      startBtn.innerHTML = '<i class="fa-solid fa-play"></i> Start';
    }
    if (pauseBtn) pauseBtn.style.display = 'none';
  } else if (action === 'add1') {
    timer.totalSeconds += 60;
    if (!timer.isRunning || timer.totalSeconds > timer.initialSeconds) {
      timer.initialSeconds = timer.totalSeconds;
    }
    const presetsContainer = document.getElementById(`${timerId}-presets`);
    if (presetsContainer) {
      presetsContainer.querySelectorAll('.btn-timer-pill').forEach((pill) => {
        const isMatch = parseInt(pill.getAttribute('data-sec'), 10) === timer.totalSeconds;
        pill.classList.toggle('active-preset', isMatch);
        pill.style.border = isMatch ? '1.5px solid #0284c7' : '1px solid #cbd5e1';
        pill.style.background = isMatch ? '#e0f2fe' : '#ffffff';
        pill.style.color = isMatch ? '#0369a1' : '#475569';
      });
    }
    updateDisplay();
  } else if (action === 'sub1') {
    if (timer.totalSeconds > 60) {
      timer.totalSeconds -= 60;
      if (!timer.isRunning) {
        timer.initialSeconds = timer.totalSeconds;
      }
      const presetsContainer = document.getElementById(`${timerId}-presets`);
      if (presetsContainer) {
        presetsContainer.querySelectorAll('.btn-timer-pill').forEach((pill) => {
          const isMatch = parseInt(pill.getAttribute('data-sec'), 10) === timer.totalSeconds;
          pill.classList.toggle('active-preset', isMatch);
          pill.style.border = isMatch ? '1.5px solid #0284c7' : '1px solid #cbd5e1';
          pill.style.background = isMatch ? '#e0f2fe' : '#ffffff';
          pill.style.color = isMatch ? '#0369a1' : '#475569';
        });
      }
      updateDisplay();
    }
  } else if (action === 'add5') {
    timer.totalSeconds += 300;
    if (timer.totalSeconds > timer.initialSeconds) timer.initialSeconds = timer.totalSeconds;
    updateDisplay();
  }
};

window.toggleLessonFullWidth = function (forceState) {
  if (typeof document === 'undefined' || !document.body) return;
  const isCurrentlyActive = document.body.classList.contains('lesson-full-width');
  const nextState = typeof forceState === 'boolean' ? forceState : !isCurrentlyActive;
  document.body.classList.toggle('lesson-full-width', nextState);
  try {
    if (nextState) {
      sessionStorage.setItem('hh_lesson_full_width', 'true');
    } else {
      sessionStorage.removeItem('hh_lesson_full_width');
    }
  } catch (e) { }
  if (typeof window.syncLessonFullWidthButtons === 'function') {
    window.syncLessonFullWidthButtons(nextState);
  }
};

window.syncLessonFullWidthButtons = function (isActive) {
  if (typeof document === 'undefined') return;
  const btns = document.querySelectorAll('.btn-fullwidth-toggle');
  btns.forEach((btn) => {
    btn.classList.toggle('active', Boolean(isActive));
    btn.innerHTML = isActive
      ? '<i class="fa-solid fa-compress"></i> <span class="fw-btn-label">Restore Sidebar</span>'
      : '<i class="fa-solid fa-expand"></i> <span class="fw-btn-label">Full-Width View</span>';
    btn.title = isActive
      ? 'Restore outer sidebar and top bar'
      : 'Hide outer sidebar and top bar for full-width classroom view';
  });
};

window.exitFullWidthToUnit = function () {
  if (typeof document !== 'undefined' && document.body) {
    document.body.classList.remove('lesson-full-width');
  }
  try {
    sessionStorage.removeItem('hh_lesson_full_width');
  } catch (e) { }
  const targetUnit =
    (appStore && appStore.state && appStore.state.selectedUnitId) ||
    (typeof window !== 'undefined' && window.currentUnitId);
  if (typeof window !== 'undefined' && typeof window.switchView === 'function' && targetUnit) {
    window.switchView('lessons', targetUnit);
  } else if (typeof window !== 'undefined' && typeof window.renderLessonsView === 'function') {
    window.renderLessonsView();
  }
};

window.toggleWhiteboardMode = function (forceState) {
  // If in chess view, delegate to chess projector/whiteboard mode
  if (
    document.getElementById('chess-hub-root') ||
    (window.state && window.state.currentView === 'chess') ||
    (typeof window.location !== 'undefined' && window.location.search.includes('view=chess'))
  ) {
    if (typeof window.toggleChessWhiteboardMode === 'function') {
      return window.toggleChessWhiteboardMode(forceState);
    }
  }

  const isCurrentlyActive = document.body.classList.contains('whiteboard-mode-active');
  const nextState = typeof forceState === 'boolean' ? forceState : !isCurrentlyActive;
  if (nextState) {
    document.body.classList.add('whiteboard-mode-active');
  } else {
    document.body.classList.remove('whiteboard-mode-active');
  }
  try {
    localStorage.setItem('whiteboardMode', nextState ? 'true' : 'false');
  } catch (e) { }
  window.syncWhiteboardButtons(nextState);
};

window.syncWhiteboardButtons = function (isActive) {
  const btns = document.querySelectorAll('.btn-whiteboard-toggle');
  btns.forEach((btn) => {
    if (isActive) {
      btn.classList.add('active');
      btn.innerHTML =
        '<i class="fa-solid fa-compress"></i> <span class="wb-btn-label">Standard View</span>';
      btn.title = 'Exit Whiteboard Presentation Mode (restore hero banner)';
    } else {
      btn.classList.remove('active');
      btn.innerHTML =
        '<i class="fa-solid fa-chalkboard"></i> <span class="wb-btn-label">Whiteboard View</span>';
      btn.title =
        'Toggle Whiteboard Presentation Mode (collapses hero banner for classroom projectors)';
    }
  });
  const wbTags = document.querySelectorAll('.wb-status-tag');
  wbTags.forEach((tag) => {
    tag.textContent = isActive ? 'ON' : 'OFF';
    tag.style.background = isActive ? '#dcfce7' : '#f1f5f9';
    tag.style.color = isActive ? '#15803d' : '#475569';
  });
  if (typeof window.updateClassroomToolsBadge === 'function') {
    window.updateClassroomToolsBadge();
  }
};

window.updateClassroomToolsBadge = function () { };
window.toggleLessonToolsMenu = function () { };
window.closeLessonToolsMenu = function () { };

// Register global switchVideoTab handler if in browser
if (typeof window !== 'undefined' && !window.switchVideoTab) {
  window.switchVideoTab = function (btn, sectionId, targetCardId) {
    const section = document.getElementById(sectionId);
    if (!section) return;
    // Hide all video cards in this section
    section.querySelectorAll('.archival-video-entry').forEach(function (card) {
      card.style.display = 'none';
    });
    // Show target card
    const targetCard = document.getElementById(targetCardId);
    if (targetCard) {
      targetCard.style.display = 'flex';
    }
    // Update button states
    const tabBtns = section.querySelectorAll('.video-pathway-tab-btn');
    tabBtns.forEach(function (b) {
      b.classList.remove('is-active');
      b.style.background = '#ffffff';
      b.style.color = '#334155';
      b.style.borderColor = '#cbd5e1';
      b.style.fontWeight = '600';
      b.style.boxShadow = '0 1px 2px rgba(0,0,0,0.03)';
      const liveBadge = b.querySelector('.tab-live-badge');
      if (liveBadge) liveBadge.style.display = 'none';
      const platformPill = b.querySelector('.tab-platform-pill');
      if (platformPill) {
        const isEra = platformPill.getAttribute('data-platform') === 'era';
        platformPill.style.background = isEra ? '#eff6ff' : '#fef2f2';
        platformPill.style.color = isEra ? '#1e40af' : '#dc2626';
      }
    });
    btn.classList.add('is-active');
    btn.style.background = '#0f172a';
    btn.style.color = '#ffffff';
    btn.style.borderColor = '#0f172a';
    btn.style.fontWeight = '700';
    btn.style.boxShadow = '0 3px 8px rgba(15,23,42,0.25)';
    const activeLiveBadge = btn.querySelector('.tab-live-badge');
    if (activeLiveBadge) activeLiveBadge.style.display = 'inline-flex';
    const activePill = btn.querySelector('.tab-platform-pill');
    if (activePill) {
      activePill.style.background = 'rgba(255,255,255,0.18)';
      activePill.style.color = '#ffffff';
    }
  };
}

// Register global toggleVideoTaskDrawer handler for 1-Horizontal-Line Video Shelf
if (typeof window !== 'undefined' && !window.toggleVideoTaskDrawer) {
  window.toggleVideoTaskDrawer = function (safeLessonId, idx, e) {
    if (e && e.stopPropagation) e.stopPropagation();
    const drawer = document.getElementById('video-task-drawer-' + safeLessonId);
    if (!drawer) return;
    const targetContent = document.getElementById('video-task-content-' + safeLessonId + '-' + idx);
    const isCurrentlyOpen =
      drawer.style.display !== 'none' && targetContent && targetContent.style.display !== 'none';

    if (isCurrentlyOpen) {
      drawer.style.display = 'none';
      if (targetContent) targetContent.style.display = 'none';
    } else {
      drawer.querySelectorAll('.video-task-item-content').forEach(function (el) {
        el.style.display = 'none';
      });
      if (targetContent) targetContent.style.display = 'block';
      drawer.style.display = 'block';
      drawer.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
  };
}

// Register global whiteboard reveal handlers for Task 3 & Task 4
if (typeof window !== 'undefined' && !window.toggleSingleEvidence) {
  window.toggleSingleEvidence = function (el) {
    const prompt = el.querySelector('.t3-evidence-prompt');
    const revealed = el.querySelector('.t3-evidence-revealed');
    if (revealed && prompt) {
      const isHidden = revealed.style.display === 'none' || !revealed.style.display;
      revealed.style.display = isHidden ? 'block' : 'none';
      prompt.style.display = isHidden ? 'none' : 'flex';
      el.style.borderColor = isHidden ? '#10b981' : '#86efac';
    }
  };

  window.toggleSingleStarter = function (el) {
    const prompt = el.querySelector('.t3-starter-prompt');
    const revealed = el.querySelector('.t3-starter-revealed');
    if (revealed && prompt) {
      const isHidden = revealed.style.display === 'none' || !revealed.style.display;
      revealed.style.display = isHidden ? 'inline' : 'none';
      prompt.style.display = isHidden ? 'none' : 'flex';
    }
  };

  window.toggleTask3Mask = function (btn) {
    const taskBox = btn.closest('.two-sided-argument-interactive');
    if (!taskBox) return;
    const isRevealing = !btn.classList.contains('is-all-revealed');
    const evidenceItems = taskBox.querySelectorAll('.t3-evidence-item');
    const starters = taskBox.querySelectorAll('.t3-starter-box');

    evidenceItems.forEach(function (el) {
      const prompt = el.querySelector('.t3-evidence-prompt');
      const revealed = el.querySelector('.t3-evidence-revealed');
      if (revealed && prompt) {
        revealed.style.display = isRevealing ? 'block' : 'none';
        prompt.style.display = isRevealing ? 'none' : 'flex';
      }
    });

    starters.forEach(function (el) {
      const prompt = el.querySelector('.t3-starter-prompt');
      const revealed = el.querySelector('.t3-starter-revealed');
      if (revealed && prompt) {
        revealed.style.display = isRevealing ? 'inline' : 'none';
        prompt.style.display = isRevealing ? 'none' : 'flex';
      }
    });

    if (isRevealing) {
      btn.classList.add('is-all-revealed');
      btn.innerHTML = '<i class="fa-solid fa-eye-slash"></i> <span>Mask Whiteboard Clues</span>';
      btn.style.background = '#fef2f2';
      btn.style.borderColor = '#fca5a5';
      btn.style.color = '#991b1b';
    } else {
      btn.classList.remove('is-all-revealed');
      btn.innerHTML =
        '<i class="fa-solid fa-chalkboard-user"></i> <span>Teacher Whiteboard Key</span>';
      btn.style.background = '#ecfdf5';
      btn.style.borderColor = '#6ee7b7';
      btn.style.color = '#065f46';
    }
  };

  window.toggleBbsMask = function (btn) {
    const taskBox = btn.closest('.because-but-so-interactive');
    if (!taskBox) return;
    const isRevealing = !btn.classList.contains('is-all-revealed');
    const models = taskBox.querySelectorAll('.bbs-model-box');

    models.forEach(function (el) {
      el.style.display = isRevealing ? 'block' : 'none';
    });

    const singleBtns = taskBox.querySelectorAll('.btn-single-bbs-model span');
    singleBtns.forEach(function (s) {
      s.textContent = isRevealing ? 'Hide Model' : 'Model Stem';
    });

    if (isRevealing) {
      btn.classList.add('is-all-revealed');
      btn.innerHTML = '<i class="fa-solid fa-eye-slash"></i> <span>Mask Whiteboard Models</span>';
      btn.style.background = '#fef2f2';
      btn.style.borderColor = '#fca5a5';
      btn.style.color = '#991b1b';
    } else {
      btn.classList.remove('is-all-revealed');
      btn.innerHTML =
        '<i class="fa-solid fa-chalkboard-user"></i> <span>Teacher Whiteboard Key</span>';
      btn.style.background = '#eef2ff';
      btn.style.borderColor = '#c7d2fe';
      btn.style.color = '#4338ca';
    }
  };

  window.toggleSingleBbsModel = function (btn) {
    const card = btn.closest('.bbs-card');
    if (!card) return;
    const model = card.querySelector('.bbs-model-box');
    if (!model) return;
    const isHidden = model.style.display === 'none' || !model.style.display;
    model.style.display = isHidden ? 'block' : 'none';
    const span = btn.querySelector('span');
    if (span) {
      span.textContent = isHidden ? 'Hide Model' : 'Model Stem';
    }
  };
}


}
initLessonGlobalWindowControllers();

export const WEIMAR_WORKBOOK_INTERPRETATIONS = {
        lesson_1_4: [
          {
            title: 'Interpretation 1 (The Social Liberation View):',
            content:
              'The Weimar era brought a profound, lasting social and political liberation for German women. The introduction of female suffrage in 1918 resulted in high female representation in the Reichstag, while economic recovery opened up millions of new white-collar job opportunities. This allowed a new generation of independent, financially self-sufficient women to confidently challenge traditional gender roles.',
          },
          {
            title: 'Interpretation 2 (The Traditionalist Backlash View):',
            content:
              "The concept of the liberated 'New Woman' was an urban myth that did not reflect the reality for the vast majority of German women. Most women remained trapped in low-paid, unskilled agricultural and domestic work, and the constitution's promises of equality were rarely enforced in the workplace. The visible changes in Berlin cabaret culture actually provoked a massive, hostile traditionalist backlash that weakened the Republic.",
          },
        ],
        lesson_2_4: [
          {
            title: 'Interpretation 1 (The Democratic Collapse View):',
            content:
              'Hitler’s rise to power was the inevitable result of the collapse of the Weimar democratic system. The Great Depression permanently paralysed the Reichstag, forcing a reliance on Article 48 presidential emergency decrees that destroyed democratic legitimacy. By 1932, democracy was already dead, and the conservative elites had to hand power to Hitler because his party was the largest in the parliament.',
          },
          {
            title: 'Interpretation 2 (The Political Intrigue View):',
            content:
              'Hitler’s appointment as Chancellor was not inevitable, but was the direct result of secret political scheming and backstairs intrigue. The Nazi vote was actually declining by late 1932, and the party was running out of money. Hitler was only rescued because Franz von Papen, President Hindenburg, and conservative landowners made the fatal, cynical miscalculation that they could use his mass popularity to serve their own authoritarian goals.',
          },
        ],
        lesson_3_4: [
          {
            title: 'Interpretation 1 (The Brave Resistance View):',
            content:
              "The Christian Churches in Germany were largely successful in resisting the Nazi regime's attempts to achieve total control over religious life. Despite intense pressure, both the Catholic and Protestant Churches prevented the total Nazification of their institutions. The creation of the Confessing Church by thousands of brave pastors successfully defended theological independence, proving that religious faith remained a powerful barrier to totalitarian control.",
          },
          {
            title: 'Interpretation 2 (The Limited Conformity View):',
            content:
              'Christian opposition to the Nazi regime was extremely limited, narrow, and ultimately failed to challenge the wider atrocities of the state. The vast majority of church leaders conformed because they shared Hitler’s hatred of communism and feared the destruction of their institutions. When pastors spoke out, their protests were strictly limited to defending church administration; they remained entirely silent during the persecution of minorities and the destruction of democracy.',
          },
        ],
        lesson_4_4: [
          {
            title: 'Interpretation 1 (The Planned State Pogrom View):',
            content:
              'The anti-Semitic violence of Kristallnacht was a highly coordinated, systematic operation planned and executed entirely from above by Joseph Goebbels and the paramilitary SA, aiming to force Jewish families into absolute economic and physical isolation.',
          },
          {
            title: 'Interpretation 2 (The Public Fear/Isolation View):',
            content:
              "While the state-controlled press portrayed the violence of Kristallnacht as a spontaneous outburst of public anger, many ordinary Germans watched the destruction with deep alarm, concern, and disapproval. However, they remained completely silent and conformed to the regime's actions solely out of terror of the Gestapo and fear of immediate arrest.",
          },
        ],
      };

export const buildUnifiedEdexcelSourceHeader = (stim, fallbackTitle = '') => {
        if (!stim || typeof stim !== 'object') {
          return String(fallbackTitle || 'Contemporary Primary Source').trim();
        }
        const stripSourceNoise = (val) =>
          String(val || '')
            .replace(
              /^(?:Source\s+[A-Z0-9]+|Interpretation\s+[0-9]+)\s*(?:\([^)]*\))?\s*[:.-]\s*/i,
              '',
            )
            .replace(/^source[_-\s]*[A-Z0-9]+[:\s-]*/i, '')
            .replace(/^(?:Clinical|Archival|Documentary)\s+Photograph\s*:\s*/i, '')
            .replace(/,?\s*\b(?:Art\.)?IWM\s+[A-Z0-9()/\s-]+?(?=[),.;]|$)/gi, '')
            .replace(/,?\s*\bBundesarchiv\s+(?:Bild|R)\s+[A-Z0-9()/\s-]+?(?=[),.;]|$)/gi, '')
            .replace(/,?\s*\bNLW\s*MS\s*[A-Z0-9-]+/gi, '')
            .replace(/,?\s*\bMS\s+(?:Lat\.?|Nouvelle\s+acquisition\s+latine)\s*[0-9/\s]+/gi, '')
            .replace(
              /\s*\((?:[^()]*(?:Imperial War Museum|Bundesarchiv|Wellcome|The National Archives|National Archives,\s*Kew|Public Domain|Crown Copyright|WO\s*\d+|National Library of Wales|British Library|Bibliothèque|Presidential Library)[^()]*)\)/gi,
              '',
            )
            .replace(
              /\s*\/\s*(?:Wellcome Collection|Public Domain|Crown Copyright|Imperial War Museum|[A-Z][A-Za-z\s]+Presidential Library(?:\s+and\s+Museum)?)/gi,
              '',
            )
            .replace(/\(\s*[,;/]?\s*\)/g, '')
            .replace(/\(\s*,\s*/g, '(')
            .replace(/,\s*\)/g, ')')
            .replace(/\s+/g, ' ')
            .trim();

        const isPureArchiveCredit = (s) =>
          /^(?:Bundesarchiv\b|Imperial War Museum\b|The National Archives\b|The Wellcome Collection\b|Münchner Stadtmuseum\b|Austrian National Library\b|Politisches Archiv\b|Library of Congress\b|National Archives\b|USHMM\b|Yad Vashem\b)/i.test(
            s,
          ) || /\bBundesarchiv\s+(?:Bild|R\s*\d)/i.test(s);

        const titleClean = stripSourceNoise(
          stim.title || stim.label || fallbackTitle || '',
        );
        let provClean = stripSourceNoise(
          stim.provenance || stim.attribution || stim.citation || '',
        );
        if (isPureArchiveCredit(provClean)) provClean = '';

        const rawCap = stripSourceNoise(stim.caption || '');
        let capSent = '';
        if (rawCap) {
          const sentMatch = rawCap.match(
            /^((?:.*?(?:Dr|Mr|Mrs|Ms|St|Gen|Col|Capt|Prof|Rev|Vol|No|c|p|pp|[A-Z])\.\s+)*?[^.!?]{35,}?[.!?])(?:\s+|$)/,
          );
          capSent = (sentMatch ? sentMatch[1] : rawCap).trim();
          if (capSent.length > 225) {
            capSent = capSent.replace(
              /,\s*(?:clearly revealing|with Middle Welsh|mapping dozens|illustrating specialized|classifying medicinal)[\s\S]*$/,
              '.',
            );
          }
        }

        const hasTxt = Boolean(String(stim.content || stim.text || stim.extract || stim.quote || '').trim());
        const hasImg = Boolean(stim.image || stim.src || stim.image_url || stim.asset_path);

        // Written extract accompanied by an author/subject portrait: keep the written document attribution
        if (
          hasTxt &&
          hasImg &&
          titleClean &&
          /\b(photograph|portrait|seated|standing|pictured|robes|booking|camera)\b/i.test(capSent) &&
          !/\b(photograph|photo|postcard|poster|cartoon)\b/i.test(titleClean)
        ) {
          return titleClean;
        }

        // Visual-only primary source: promote first sentence of historical caption directly into Edexcel header
        if (!hasTxt && hasImg) {
          return capSent || titleClean || provClean || 'Contemporary Visual Source';
        }

        // Written source where caption carries fuller Edexcel NOP attribution (author/venue/context)
        if (
          capSent &&
          capSent.length > titleClean.length + 12 &&
          (!/^From\b/i.test(titleClean) || /\bby\b/i.test(capSent))
        ) {
          const yrMatch = (titleClean + ' ' + provClean).match(/\b(1[0-9]{3}|20[0-2][0-9])\b/);
          if (yrMatch && !/\b(1[0-9]{3}|20[0-2][0-9])\b/.test(capSent)) {
            return capSent.replace(/\.?$/, ` (${yrMatch[1]}).`);
          }
          return capSent;
        }

        if (
          titleClean &&
          provClean &&
          provClean.length < 75 &&
          !/^from\b/i.test(provClean) &&
          !provClean.toLowerCase().includes(titleClean.toLowerCase().slice(0, 22)) &&
          !titleClean.toLowerCase().includes(provClean.toLowerCase().slice(0, 22))
        ) {
          return `${titleClean} (${provClean.replace(/\.$/, '')})`;
        }

        return titleClean || provClean || capSent || 'Contemporary Primary Source';
      };

export const isVocabTermPresentInStimulus = (term, stimHtmlBlob) => {
        if (!term || !stimHtmlBlob) return false;
        const norm = (str) =>
          String(str || '')
            .replace(/<[^>]+>/g, ' ')
            .toLowerCase()
            .replace(/[’‘]/g, "'")
            .replace(/\s+/g, ' ')
            .trim();
        const blob = norm(stimHtmlBlob);
        if (!blob) return false;

        // If term carries an explicit acronym in parentheses like "(DAP)" or "(SA)" or "(PLO)",
        // check if that exact acronym is absent while a longer compound (like NSDAP) is present.
        const parenMatch = String(term).match(/\(([A-Z]{2,6})\)/);
        const coreTerm = norm(String(term).replace(/\s*\([^)]*\)\s*/g, ' '));
        if (parenMatch) {
          const acr = parenMatch[1].toLowerCase();
          const acrRegex = new RegExp(`\\b${acr.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`, 'i');
          if (acrRegex.test(blob)) return true;
          // Guard against "German Workers' Party (DAP)" falsely matching "...National Socialist German Workers' Party (NSDAP)"
          if (acr === 'dap' && /\bnsdap\b/i.test(blob)) return false;
        }

        if (coreTerm.length >= 4 && blob.includes(coreTerm)) return true;

        // Check distinctive multi-character proper nouns (e.g. "Hofbräuhaus" in "Hofbräuhaus rally")
        const genericStop = new Set([
          'german',
          'germany',
          'british',
          'britain',
          'american',
          'america',
          'party',
          'workers',
          'national',
          'socialist',
          'treaty',
          'government',
          'minister',
          'president',
          'chancellor',
          'general',
          'rally',
          'march',
          'crisis',
          'policy',
          'programme',
          'program',
          'act',
          'law',
          'plan',
          'doctrine',
          'munich',
          'berlin',
          'london',
          'washington',
          'soviet',
          'western',
          'front',
          'medical',
          'battle',
          'public',
          'church',
          'league',
          'council',
          'committee',
        ]);
        const tokens = coreTerm
          .split(/[\s/-]+/)
          .map((t) => t.replace(/^[^a-z0-9äöüß]+|[^a-z0-9äöüß]+$/gi, ''))
          .filter((t) => t.length >= 6 && !genericStop.has(t));

        if (tokens.length > 0 && tokens.every((tok) => blob.includes(tok))) {
          return true;
        }
        return false;
      };
export const escStimAttr = (val) =>
        String(val || '')
          .replace(/&/g, '&amp;')
          .replace(/"/g, '&quot;')
          .replace(/</g, '&lt;')
          .replace(/>/g, '&gt;');

export const renderSingleStimulus = (stim, sIdx, uidSuffix = '') => {
        let stimTitle = '';
        let stimContent = '';
        if (typeof stim === 'string') {
          const parts = stim.split('**:');
          if (parts.length > 1) {
            stimTitle = parts[0].replace(/\*\*/g, '').trim();
            stimContent = parts.slice(1).join('**:').trim();
          } else {
            stimTitle = `Interpretation ${sIdx + 1}`;
            stimContent = stim;
          }
        } else if (stim && typeof stim === 'object') {
          stimTitle =
            stim.title || stim.label || stim.id || `Source ${String.fromCharCode(65 + sIdx)}`;
          stimContent = stim.content || stim.text || stim.extract || stim.quote || '';
        }

        const isInterp = Boolean(
          (typeof stim === 'object' && (stim?.isInterp || stim?.type === 'interpretation')) ||
            /Interpretation\s+([0-9A-D]+)/i.test(stimTitle) ||
            (typeof stim === 'object' && /^interp[_-\s]*[0-9A-D]+$/i.test(String(stim?.id || ''))),
        );
        const interpMatch =
          stimTitle.match(/Interpretation\s+([0-9A-D]+)/i) ||
          String((typeof stim === 'object' && stim?.id) || '').match(/interp[_-\s]*([0-9A-D]+)/i);
        const interpNum =
          (typeof stim === 'object' && stim?.interpNum) ||
          (interpMatch ? interpMatch[1].toUpperCase() : `${sIdx + 1}`);

        const srcMatch =
          stimTitle.match(/(?:Source|Passage)\s+([A-Z0-9]+)/i) ||
          String((typeof stim === 'object' && stim?.id) || '').match(/^(?:source|passage)[_-\s]*([A-Z0-9]+)$/i);
        const srcLetter =
          (typeof stim === 'object' && stim?.letter
            ? String(stim.letter).trim().toUpperCase()
            : '') || (srcMatch ? srcMatch[1].toUpperCase() : String.fromCharCode(65 + sIdx));

        if (isInterp) {
          const cleanInterpTitle = stimTitle
            .replace(/^Interpretation\s+[0-9A-D]+[:\s-]*/i, '')
            .replace(/^interp[_-\s]*[0-9A-D]+[:\s-]*/i, '')
            .replace(/^\(([^)]+)\)[:\s-]*/i, '$1')
            .replace(/:$/, '')
            .trim();
          const rawInterpProv =
            typeof stim === 'object' && stim !== null
              ? String(stim.provenance || stim.attribution || stim.citation || '')
                  .replace(/^Interpretation\s+[0-9A-D]+[:\s-]*/i, '')
                  .trim()
              : '';
          const interpHeaderText =
            rawInterpProv && cleanInterpTitle
              ? rawInterpProv.toLowerCase().includes(cleanInterpTitle.toLowerCase())
                ? rawInterpProv
                : cleanInterpTitle.toLowerCase().includes(rawInterpProv.toLowerCase())
                  ? cleanInterpTitle
                  : `${cleanInterpTitle} — ${rawInterpProv}`
              : rawInterpProv || cleanInterpTitle || 'Historical Interpretation';

          const interpCardId = uidSuffix
            ? `interpretation-card-${interpNum}-${uidSuffix}`
            : `interpretation-card-${interpNum}`;
          const hasReadableInterp = Boolean(String(stimContent || '').trim());
          const inlineAudioHtml = hasReadableInterp
            ? renderAudioPlaybackBar('Listen', 'source-audio-bar flat-inline-audio')
            : '';

          const interpStudioAttr =
            typeof stim === 'object' && stim?.studio_audio
              ? ` data-studio-source-audio="${escStimAttr(stim.studio_audio)}" data-studio-voice-label="${escStimAttr(stim.studio_voice_label || 'Studio Historian')}"`
              : '';
          const interpVoicePill =
            typeof stim === 'object' && stim?.studio_audio && stim?.studio_voice_label
              ? `<span class="living-archive-voice-pill" style="font-size: 0.64rem; font-weight: 700; color: #0f766e; background: #f0fdfa; border: 1px solid #99f6e4; padding: 1px 6px; border-radius: 999px; white-space: nowrap; margin-left: 6px;">${escStimAttr(stim.studio_voice_label)}</span>`
              : '';

          const customInterpBadge =
            typeof stim === 'object' && stim?.badgeLabel
              ? escStimAttr(stim.badgeLabel)
              : `INTERP ${interpNum}`;
          return `
            <div class="archival-source-box flat-stimulus-card p3-pane-cell p3-pane-interp" id="${interpCardId}" data-interpretation-num="${interpNum}"${interpStudioAttr}>
              <div class="flat-stimulus-header p3-pane-header">
                <div class="p3-pane-header-left">
                  <span class="p3-pane-badge p3-pane-badge-interp">${customInterpBadge}</span>
                  <span class="p3-pane-prov" title="${escStimAttr(interpHeaderText)}">${interpHeaderText}</span>${interpVoicePill}
                </div>
                ${inlineAudioHtml ? `<div class="p3-pane-header-right">${inlineAudioHtml}</div>` : ''}
              </div>
              <div class="p3-pane-body">
                <div class="archival-source-body p3-pane-prose p3-pane-interp-prose">${typeof formatBold !== 'undefined' ? formatBold(stimContent) : stimContent}</div>
              </div>
            </div>
          `;
        } else {
          const cleanSourceTitle = stimTitle
            .replace(/^Source\s+[A-Z0-9]+[:\s-]*/i, '')
            .replace(/^source[_-\s]*[A-Z0-9]+[:\s-]*/i, '')
            .trim();
          const sourceCardId = uidSuffix
            ? `exam-source-card-${srcLetter}-${uidSuffix}`
            : `exam-source-card-${srcLetter}`;
          const stimImg =
            typeof stim === 'object' && stim !== null
              ? stim.image || stim.src || stim.image_url || stim.asset_path || ''
              : '';
          const stimImgUrl = stimImg ? getAssetUrl(stimImg) : '';
          const rawZoomCaption =
            typeof stim === 'object' && stim !== null
              ? String(stim.caption || '')
                  .replace(/^(?:Source\s+[A-Z0-9]+|Interpretation\s+[0-9]+)\s*[:.-]\s*/i, '')
                  .trim()
              : '';
          const stimHeaderText = buildUnifiedEdexcelSourceHeader(stim, cleanSourceTitle);

          const hasWrittenBody = Boolean(String(stimContent || '').trim());
          const hasReadableSource = hasWrittenBody || Boolean(stimHeaderText);
          const inlineAudioHtml = hasReadableSource
            ? renderAudioPlaybackBar('Listen', 'source-audio-bar flat-inline-audio')
            : '';

          const imgAltText =
            (typeof stim === 'object' && stim?.image_alt) ||
            cleanSourceTitle ||
            stimHeaderText ||
            `Source ${srcLetter}`;
          const modalCaption = rawZoomCaption || stimHeaderText || `Source ${srcLetter}`;
          const formattedBodyHtml = hasWrittenBody
            ? typeof formatBold !== 'undefined'
              ? formatBold(stimContent)
              : stimContent
            : '';

          const LAZY_STIM_GIF = 'data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7';
          let paneBodyHtml = '';
          if (stimImgUrl && hasWrittenBody) {
            paneBodyHtml = `
              <div class="p3-pane-body p3-pane-media-split">
                <div class="p3-pane-thumb-side" data-action="open-modal" data-src="${stimImgUrl}" data-caption="${escStimAttr(modalCaption)}">
                  <img src="${LAZY_STIM_GIF}" data-lazy-src="${stimImgUrl}" alt="${escStimAttr(imgAltText)}" loading="lazy" fetchpriority="low" decoding="async" class="archival-image" data-action="open-modal" data-src="${stimImgUrl}" data-caption="${escStimAttr(modalCaption)}">
                  <div class="p3-zoom-hint no-print">🔍 Click to enlarge</div>
                </div>
                <div class="archival-source-body p3-pane-prose">${formattedBodyHtml}</div>
              </div>
            `;
          } else if (stimImgUrl) {
            paneBodyHtml = `
              <div class="p3-pane-body p3-pane-img-only" data-action="open-modal" data-src="${stimImgUrl}" data-caption="${escStimAttr(modalCaption)}">
                <img src="${LAZY_STIM_GIF}" data-lazy-src="${stimImgUrl}" alt="${escStimAttr(imgAltText)}" loading="lazy" fetchpriority="low" decoding="async" class="archival-image" data-action="open-modal" data-src="${stimImgUrl}" data-caption="${escStimAttr(modalCaption)}">
                <div class="p3-zoom-hint no-print">🔍 Click to enlarge</div>
              </div>
            `;
          } else {
            paneBodyHtml = `
              <div class="p3-pane-body">
                <div class="archival-source-body p3-pane-prose">${formattedBodyHtml}</div>
              </div>
            `;
          }

          const provSpeechClass = !hasWrittenBody ? ' archival-source-body' : '';
          const paneStudioAttr =
            typeof stim === 'object' && stim?.studio_audio
              ? ` data-studio-source-audio="${escStimAttr(stim.studio_audio)}" data-studio-voice-label="${escStimAttr(stim.studio_voice_label || 'Living Archive')}"`
              : '';
          const stimTourMatch = getSourceTourForAsset(
            stimImgUrl || stimImg || '',
            typeof stim === 'object' && stim?.id ? stim.id : '',
          );
          const paneVoicePill =
            !stimTourMatch && typeof stim === 'object' && stim?.studio_audio && stim?.studio_voice_label
              ? `<span class="living-archive-voice-pill" style="font-size: 0.64rem; font-weight: 700; color: #0f766e; background: #f0fdfa; border: 1px solid #99f6e4; padding: 1px 6px; border-radius: 999px; white-space: nowrap; margin-left: 6px;">${escStimAttr(stim.studio_voice_label)}</span>`
              : '';
          const fmtTourDur = (sec) => {
            const n = Math.max(0, Math.round(Number(sec) || 0));
            if (!n) return '';
            const m = Math.floor(n / 60);
            const r = n % 60;
            return ` (${m}:${r < 10 ? '0' : ''}${r})`;
          };
          const examTourBtnHtml = stimTourMatch
            ? stimTourMatch.mode === 'written_utility_note'
              ? `<button type="button" class="no-print" onclick="event.stopPropagation(); window.playWrittenUtilityNote && window.playWrittenUtilityNote('${escStimAttr(stimTourMatch.id)}', this)" style="display:inline-flex;align-items:center;gap:5px;padding:4px 10px;border-radius:999px;border:1px solid #f59e0b;background:#fffbeb;color:#92400e;font-size:0.74rem;font-weight:700;cursor:pointer;white-space:nowrap;box-shadow:0 1px 2px rgba(0,0,0,0.06);" title="Listen to the Examiner's Provenance Note for this source"><i class="fa-solid fa-headphones"></i> ${escStimAttr((stimTourMatch.ctaLabel || "Examiner's Provenance Note").replace(/\s*\(\d+:\d+\)\s*$/, ''))}${fmtTourDur(stimTourMatch.durationSec)}</button>`
              : `<button type="button" class="no-print" onclick="event.stopPropagation(); window.openSourceTour && window.openSourceTour('${escStimAttr(stimTourMatch.id)}')" style="display:inline-flex;align-items:center;gap:5px;padding:4px 10px;border-radius:999px;border:1px solid #6366f1;background:#eef2ff;color:#3730a3;font-size:0.74rem;font-weight:700;cursor:pointer;white-space:nowrap;box-shadow:0 1px 2px rgba(0,0,0,0.06);" title="Launch Guided Source Tour"><i class="fa-solid fa-compass"></i> ${escStimAttr((stimTourMatch.ctaLabel || 'Audio Tour').replace(/\s*\(\d+:\d+\)\s*$/, ''))}${fmtTourDur(stimTourMatch.durationSec)}</button>`
            : '';
          const customSourceBadge =
            typeof stim === 'object' && stim?.badgeLabel
              ? escStimAttr(stim.badgeLabel)
              : `SOURCE ${srcLetter}`;
          return `
            <div class="archival-source-box flat-stimulus-card p3-pane-cell p3-pane-source" id="${sourceCardId}" data-source-letter="${srcLetter}"${paneStudioAttr}>
              <div class="flat-stimulus-header p3-pane-header">
                <div class="p3-pane-header-left">
                  <span class="p3-pane-badge p3-pane-badge-source">${customSourceBadge}</span>
                  <span class="p3-pane-prov${provSpeechClass}" title="${escStimAttr(stimHeaderText)}">${stimHeaderText}</span>${paneVoicePill}
                </div>
                ${inlineAudioHtml || examTourBtnHtml ? `<div class="p3-pane-header-right" style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;">${examTourBtnHtml}${inlineAudioHtml}</div>` : ''}
              </div>
              ${paneBodyHtml}
            </div>
          `;
        }
      };


export const renderProjectorPane = (stim, idx) => {
        let stimTitle = '';
        let stimContent = '';
        if (typeof stim === 'string') {
          const parts = stim.split('**:');
          if (parts.length > 1) {
            stimTitle = parts[0].replace(/\*\*/g, '').trim();
            stimContent = parts.slice(1).join('**:').trim();
          } else {
            stimTitle = `Interpretation ${idx + 1}`;
            stimContent = stim;
          }
        } else if (stim && typeof stim === 'object') {
          stimTitle =
            stim.title || stim.label || stim.id || `Source ${String.fromCharCode(65 + idx)}`;
          stimContent = stim.content || stim.text || stim.extract || stim.quote || '';
        }

        const isInterp = Boolean(
          (typeof stim === 'object' && (stim?.isInterp || stim?.type === 'interpretation')) ||
            /Interpretation\s+([0-9A-D]+)/i.test(stimTitle) ||
            (typeof stim === 'object' && /^interp[_-\s]*[0-9A-D]+$/i.test(String(stim?.id || ''))),
        );
        const interpMatch =
          stimTitle.match(/Interpretation\s+([0-9A-D]+)/i) ||
          String((typeof stim === 'object' && stim?.id) || '').match(/interp[_-\s]*([0-9A-D]+)/i);
        const interpNum =
          (typeof stim === 'object' && stim?.interpNum) ||
          (interpMatch ? interpMatch[1].toUpperCase() : `${idx + 1}`);

        const srcMatch =
          stimTitle.match(/(?:Source|Passage)\s+([A-Z0-9]+)/i) ||
          String((typeof stim === 'object' && stim?.id) || '').match(/^(?:source|passage)[_-\s]*([A-Z0-9]+)$/i);
        const srcLetter =
          (typeof stim === 'object' && stim?.letter
            ? String(stim.letter).trim().toUpperCase()
            : '') || (srcMatch ? srcMatch[1].toUpperCase() : String.fromCharCode(65 + idx));

        if (isInterp) {
          const cleanInterpTitle = stimTitle
            .replace(/^Interpretation\s+[0-9A-D]+[:\s-]*/i, '')
            .replace(/^interp[_-\s]*[0-9A-D]+[:\s-]*/i, '')
            .replace(/^\(([^)]+)\)[:\s-]*/i, '$1')
            .replace(/:$/, '')
            .trim();
          const rawInterpProv =
            typeof stim === 'object' && stim !== null
              ? String(stim.provenance || stim.attribution || stim.citation || '')
                  .replace(/^Interpretation\s+[0-9A-D]+[:\s-]*/i, '')
                  .trim()
              : '';
          const interpHeaderText =
            rawInterpProv && cleanInterpTitle
              ? rawInterpProv.toLowerCase().includes(cleanInterpTitle.toLowerCase())
                ? rawInterpProv
                : cleanInterpTitle.toLowerCase().includes(rawInterpProv.toLowerCase())
                  ? cleanInterpTitle
                  : `${cleanInterpTitle} — ${rawInterpProv}`
              : rawInterpProv || cleanInterpTitle || 'Historical Interpretation';

          const bodyHtml = typeof formatBold !== 'undefined' ? formatBold(stimContent) : stimContent;
          return `
            <div class="proj-pane proj-pane-interp">
              <div class="proj-pane-header">
                <span class="proj-badge proj-badge-interp">INTERP ${interpNum}</span>
                <span class="proj-prov">${interpHeaderText}</span>
              </div>
              <div class="proj-pane-body">${bodyHtml}</div>
            </div>
          `;
        }

        const cleanSourceTitle = stimTitle
          .replace(/^Source\s+[A-Z0-9]+[:\s-]*/i, '')
          .replace(/^source[_-\s]*[A-Z0-9]+[:\s-]*/i, '')
          .trim();
        const stimHeaderText = buildUnifiedEdexcelSourceHeader(stim, cleanSourceTitle);

        const imgRaw =
          typeof stim === 'object' && stim !== null
            ? stim.image || stim.src || stim.image_url || stim.asset_path || ''
            : '';
        const imgUrl = imgRaw ? getAssetUrl(imgRaw) : '';
        const hasProse = Boolean(String(stimContent || '').trim());
        const proseText = hasProse
          ? typeof formatBold !== 'undefined'
            ? formatBold(stimContent)
            : stimContent
          : '';

        let bodyInner = '';
        if (imgUrl && proseText) {
          bodyInner = `
            <div class="proj-pane-media">
              <img src="${imgUrl}" alt="${escStimAttr(stimHeaderText)}">
              <div>${proseText}</div>
            </div>
          `;
        } else if (imgUrl) {
          bodyInner = `
            <div style="text-align: center;">
              <img src="${imgUrl}" alt="${escStimAttr(stimHeaderText)}" style="max-height: 190px; max-width: 100%; object-fit: contain; border-radius: 6px; border: 1px solid #cbd5e1;">
            </div>
          `;
        } else {
          bodyInner = proseText;
        }

        const projTourMatch = getSourceTourForAsset(
          imgUrl || imgRaw || '',
          typeof stim === 'object' && stim?.id ? stim.id : '',
        );
        const projTourBtnHtml = projTourMatch
          ? projTourMatch.mode === 'written_utility_note'
            ? `<button type="button" onclick="event.stopPropagation(); window.playWrittenUtilityNote && window.playWrittenUtilityNote('${escStimAttr(projTourMatch.id)}', this)" style="margin-left:auto;display:inline-flex;align-items:center;gap:5px;padding:3px 10px;border-radius:999px;border:1px solid #f59e0b;background:#fffbeb;color:#92400e;font-size:0.75rem;font-weight:700;cursor:pointer;white-space:nowrap;"><i class="fa-solid fa-headphones"></i> ${escStimAttr((projTourMatch.ctaLabel || "Examiner's Provenance Note").replace(/\s*\(\d+:\d+\)\s*$/, ''))}</button>`
            : `<button type="button" onclick="event.stopPropagation(); window.openSourceTour && window.openSourceTour('${escStimAttr(projTourMatch.id)}')" style="margin-left:auto;display:inline-flex;align-items:center;gap:5px;padding:3px 10px;border-radius:999px;border:1px solid #6366f1;background:#eef2ff;color:#3730a3;font-size:0.75rem;font-weight:700;cursor:pointer;white-space:nowrap;"><i class="fa-solid fa-compass"></i> ${escStimAttr((projTourMatch.ctaLabel || 'Audio Tour').replace(/\s*\(\d+:\d+\)\s*$/, ''))}</button>`
          : '';

        return `
          <div class="proj-pane proj-pane-source">
            <div class="proj-pane-header" style="display:flex;align-items:center;gap:8px;">
              <span class="proj-badge proj-badge-source">SOURCE ${srcLetter}</span>
              <span class="proj-prov">${stimHeaderText}</span>
              ${projTourBtnHtml}
            </div>
            <div class="proj-pane-body">${bodyInner}</div>
          </div>
        `;
      };


export function buildFollowUpExamLayoutHTML(q, qUid, modelAns) {
  const fuSrcMatch = String(q.question || '').match(/follow\s+up\s+(Source\s+[A-E])/i);
  const fuSrcLabel = fuSrcMatch ? fuSrcMatch[1] : 'the Source';
  const stripHtmlTags = (str) =>
    String(str || '')
      .replace(/<br\s*\/?>/gi, '\n')
      .replace(/<[^>]+>/g, '')
      .replace(/&quot;/g, '"')
      .replace(/&#39;|&apos;/g, "'")
      .replace(/&amp;/g, '&')
      .replace(/&bull;/g, '•')
      .replace(/\*\*/g, '')
      .trim();
  const rawFuModel = stripHtmlTags(modelAns);
  const extractField = (startRe, endRe) => {
    const m = rawFuModel.match(new RegExp(startRe + '[\\s:–-]*([\\s\\S]*?)(?=' + endRe + '|$)', 'i'));
    return m ? m[1].trim().replace(/^\n+|\n+$/g, '').replace(/\s+/g, ' ') : '';
  };
  const fuModelParts = [
    extractField('(?:1\\.\\s*)?Detail\\s+in\\s+Source[^:\\n]*:', '(?:2\\.\\s*)?Question\\s+I\\s+would\\s+ask'),
    extractField('(?:2\\.\\s*)?Question\\s+I\\s+would\\s+ask[^:\\n]*:', '(?:3\\.\\s*)?(?:What\\s+)?type\\s+of\\s+source'),
    extractField('(?:3\\.\\s*)?(?:What\\s+)?type\\s+of\\s+source[^:\\n]*:', '(?:4\\.\\s*)?How\\s+this\\s+(?:might|would)\\s+help'),
    extractField('(?:4\\.\\s*)?How\\s+this\\s+(?:might|would)\\s+help[^:\\n]*:', '$^'),
  ];
  const hasParsedFu = fuModelParts.some((p) => p.length > 0);

  if (typeof window !== 'undefined' && !window.toggleFollowUpSingleRow) {
    window.toggleFollowUpSingleRow = function (rowEl) {
      if (!rowEl) return;
      const isOpen = rowEl.dataset.revealed === 'true';
      const dotsEl = rowEl.querySelector('.hrh-fu-dots');
      const ansEl = rowEl.querySelector('.hrh-fu-ans');
      const pillEl = rowEl.querySelector('.hrh-fu-tap-pill');
      if (isOpen) {
        rowEl.dataset.revealed = 'false';
        rowEl.style.background = '#ffffff';
        rowEl.style.borderColor = '#e2e8f0';
        if (dotsEl) dotsEl.style.display = 'block';
        if (ansEl) ansEl.style.display = 'none';
        if (pillEl) {
          pillEl.innerHTML = '<i class="fa-regular fa-hand-pointer"></i> Tap to reveal';
          pillEl.style.background = '#f0fdf4';
          pillEl.style.color = '#15803d';
          pillEl.style.borderColor = '#bbf7d0';
        }
      } else {
        rowEl.dataset.revealed = 'true';
        rowEl.style.background = '#f0fdf4';
        rowEl.style.borderColor = '#86efac';
        if (dotsEl) dotsEl.style.display = 'none';
        if (ansEl) ansEl.style.display = 'block';
        if (pillEl) {
          pillEl.innerHTML = '<i class="fa-regular fa-eye-slash"></i> Hide';
          pillEl.style.background = '#ffffff';
          pillEl.style.color = '#475569';
          pillEl.style.borderColor = '#cbd5e1';
        }
      }
      const sheet = rowEl.closest('.hrh-edexcel-followup-sheet');
      if (sheet) {
        const allBtn = sheet.querySelector('.hrh-fu-toggle-all-btn');
        const rows = Array.from(sheet.querySelectorAll('.hrh-fu-tap-row'));
        const anyOpen = rows.some((r) => r.dataset.revealed === 'true');
        const allOpen = rows.every((r) => r.dataset.revealed === 'true');
        if (allBtn) {
          allBtn.innerHTML = allOpen
            ? '<i class="fa-solid fa-rotate-left"></i> Reset All'
            : anyOpen
              ? '<i class="fa-regular fa-eye"></i> Reveal Remaining'
              : '<i class="fa-regular fa-eye"></i> Reveal All 4';
        }
      }
    };
    window.toggleAllFollowUpRows = function (sheetId) {
      const sheet = document.getElementById(sheetId);
      if (!sheet) return;
      const rows = Array.from(sheet.querySelectorAll('.hrh-fu-tap-row'));
      const allOpen = rows.every((r) => r.dataset.revealed === 'true');
      rows.forEach((r) => {
        const isOpen = r.dataset.revealed === 'true';
        if (allOpen && isOpen) window.toggleFollowUpSingleRow(r);
        else if (!allOpen && !isOpen) window.toggleFollowUpSingleRow(r);
      });
    };
  }

  const fuRows = [
    `Detail in ${fuSrcLabel} that I would follow up:`,
    'Question I would ask:',
    'What type of source I could use:',
    'How this might help answer my question:',
  ];

  const html = `
    <div id="fu-template-${qUid}" class="hrh-edexcel-followup-sheet" style="margin: 10px 0 12px 0; border: 1.5px solid #94a3b8; border-radius: 10px; overflow: hidden; background: #ffffff; box-shadow: 0 2px 6px rgba(15, 23, 42, 0.04);">
      <div style="display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 8px; padding: 8px 14px; background: #f8fafc; border-bottom: 1.5px solid #cbd5e1;">
        <span style="font-size: 0.76rem; font-weight: 800; text-transform: uppercase; letter-spacing: 0.04em; color: #0f172a; display: inline-flex; align-items: center; gap: 6px;">
          <i class="fa-solid fa-file-pen" style="color: #0d9488;"></i> Edexcel Q2(b) Exam Layout &bull; Tap Any Prompt to Reveal Just That Step
        </span>
        ${
          hasParsedFu
            ? `<button type="button" class="hrh-fu-toggle-all-btn no-print" onclick="window.toggleAllFollowUpRows('fu-template-${qUid}', this)" style="background: #ffffff; color: #0f766e; border: 1px solid #99f6e4; border-radius: 6px; padding: 3px 10px; font-size: 0.74rem; font-weight: 700; cursor: pointer; display: inline-flex; align-items: center; gap: 5px;"><i class="fa-regular fa-eye"></i> Reveal All 4</button>`
            : ''
        }
      </div>
      <div style="padding: 10px 12px; display: flex; flex-direction: column; gap: 8px;">
        ${fuRows
          .map((label, rIdx) => {
            const ansText = fuModelParts[rIdx] || '';
            const canTap = Boolean(ansText);
            return `<div class="hrh-fu-tap-row" data-revealed="false" ${canTap ? `role="button" tabindex="0" onclick="window.toggleFollowUpSingleRow(this)" onkeydown="if(event.key==='Enter'||event.key===' '){event.preventDefault();window.toggleFollowUpSingleRow(this);}"` : ''} style="padding: 10px 12px; border: 1.5px solid #e2e8f0; border-radius: 8px; background: #ffffff; cursor: ${canTap ? 'pointer' : 'default'}; transition: all 0.15s ease; user-select: none;">
              <div style="display: flex; align-items: center; justify-content: space-between; gap: 8px; flex-wrap: wrap;">
                <span style="font-size: 0.9rem; font-weight: 700; color: #0f172a;">${label}</span>
                <div style="display: inline-flex; align-items: center; gap: 6px; flex-shrink: 0;">
                  ${canTap ? `<span class="hrh-fu-tap-pill no-print" style="font-size: 0.71rem; font-weight: 700; color: #15803d; background: #f0fdf4; border: 1px solid #bbf7d0; padding: 2px 8px; border-radius: 999px; display: inline-flex; align-items: center; gap: 4px;"><i class="fa-regular fa-hand-pointer"></i> Tap to reveal</span>` : ''}
                  <span style="font-size: 0.72rem; font-weight: 700; color: #64748b;">(1)</span>
                </div>
              </div>
              <div class="hrh-fu-dots" style="margin-top: 8px;"><div style="border-bottom: 1.5px dotted #94a3b8; height: 14px;"></div><div style="border-bottom: 1.5px dotted #94a3b8; height: 18px;"></div></div>
              ${canTap ? `<div class="hrh-fu-ans" style="display: none; margin-top: 7px; padding-top: 6px; border-top: 1px dashed #86efac; font-size: 0.92rem; line-height: 1.5; color: #14532d; font-weight: 600; user-select: text;">${ansText}</div>` : ''}
            </div>`;
          })
          .join('')}
      </div>
    </div>
  `;
  return { html, parts: hasParsedFu ? fuModelParts : null };
}

export function buildAqaPeelStampHTML(unitId, qType, q) {
  const aqaSpec = (() => {
    if (qType.includes('aqa_interp_diff_4')) {
      return {
        title: 'AQA 4-Mark ‘How Do Interpretations Differ?’ Structure Strip (Paper 1A Q1)',
        badge: '4 marks • 5 mins • Content ONLY',
        rows: [
          ['A', '<strong>Interpretation A View [1–2m]:</strong> State what Interpretation A says about the topic, supported with a short direct quote.'],
          ['B', '<strong>Contrast with Interpretation B [3–4m]:</strong> Explicitly contrast what Interpretation B says instead (<em>"Whereas Interpretation A argues..., Interpretation B disagrees by claiming..."</em>).'],
        ],
        tip: 'Compare CONTENT ONLY (what the two extracts actually say). Zero marks for provenance, author background, or own knowledge on Q1 — save those for Q2 and Q3!',
      };
    }
    if (qType.includes('aqa_interp_why_4')) {
      return {
        title: 'AQA 4-Mark ‘Why Might Authors Differ?’ Structure Strip (Paper 1A Q2)',
        badge: '4 marks • 5 mins • Provenance ONLY',
        rows: [
          ['P1', '<strong>Author &amp; Context of Interpretation A:</strong> Explain how Author A’s background, date, audience, or purpose shaped their view.'],
          ['P2', '<strong>Contrast with Author B’s Provenance:</strong> Contrast directly with Author B’s different position, time period, or motive to explain why their accounts diverge (Level 2: 3–4m).'],
        ],
        tip: 'Focus strictly on PROVENANCE (who wrote each extract, when, and why). Do not simply repeat what they say from Q1.',
      };
    }
    if (qType.includes('aqa_interp_convincing_8') || qType.includes('aqa_interpretation_8')) {
      const isPaper2B = String(unitId || '').includes('elizabethan') || String(unitId || '').includes('norman');
      return {
        title: isPaper2B
          ? 'AQA 8-Mark ‘How Convincing Is Interpretation A?’ Structure Strip (Paper 2B Q1)'
          : 'AQA 8-Mark ‘Which Interpretation Is More Convincing?’ Structure Strip (Paper 1A Q3)',
        badge: '8 marks • 10 mins • Own Knowledge (AO4)',
        rows: isPaper2B
          ? [
              ['C1', '<strong>Convincing Claims:</strong> Pick specific claims in Interpretation A and test them against precise own contextual knowledge that confirms them.'],
              ['C2', '<strong>Limits &amp; Overall Verdict:</strong> Explain what Interpretation A exaggerates or omits using own knowledge, then finish with a clear judgement on how convincing it is overall (Level 4: 7–8m).'],
            ]
          : [
              ['A', '<strong>Test Interpretation A:</strong> Measure specific claims in Interpretation A against accurate own contextual knowledge (what it gets right and what it leaves out).'],
              ['B', '<strong>Test Interpretation B:</strong> Measure Interpretation B against precise own knowledge in the same way (omitting own knowledge caps at Level 2, max 4/8).'],
              ['V', '<strong>Decisive Verdict:</strong> State clearly which interpretation is more convincing overall and explain why (Level 4: 7–8m).'],
            ],
        tip: 'Test historical accuracy using OWN CONTEXTUAL KNOWLEDGE — zero marks for author provenance or bias on this question!',
      };
    }
    if (qType.includes('aqa_describe_4')) {
      return {
        title: 'AQA 4-Mark ‘Describe Two Problems / Features’ Structure Strip (Paper 1A Q4)',
        badge: '4 marks • 5 mins • 2 × 2m',
        rows: [
          ['P1', '<strong>Point 1 [2 Marks]:</strong> Identify one distinct problem, feature, or consequence [1m] + add a crisp sentence of specific factual detail (names, dates, figures, or laws) [1m].'],
          ['P2', '<strong>Point 2 [2 Marks]:</strong> Identify a second distinct point [1m] + develop it with accurate historical evidence [1m].'],
        ],
        tip: 'Keep it crisp and factual: two short, separate paragraphs with concrete names and dates earn full 4/4 marks in 5 minutes.',
      };
    }
    if (qType.includes('aqa_in_what_ways_8')) {
      return {
        title: 'AQA 8-Mark ‘In What Ways Were Lives Affected?’ Structure Strip (Paper 1A Q5)',
        badge: '8 marks (LoR) • 10 mins • Complexity (AO1+AO2)',
        rows: [
          ['G1', '<strong>Effect / Group 1:</strong> Explain one major way lives changed (impact/consequence, NOT just causes!) backed by concrete historical evidence.'],
          ['G2', '<strong>Effect / Group 2:</strong> Explain a second distinct effect or a contrasting group (e.g. workers vs middle classes, or urban vs rural).'],
          ['L4', '<strong>Level 4 Complexity Link (7–8m):</strong> Show how impact changed over time (early vs late) or affected contrasting social groups differently.'],
        ],
        tip: 'Answer strictly on EFFECTS/IMPACTS ("in what ways affected", zero marks for causes alone); Level 4 (7–8m) rewards comparing contrasting groups or change across time.',
      };
    }
    if (qType.includes('aqa_two_bullets_12')) {
      return {
        title: 'AQA 12-Mark Two-Bullet Essay Structure Strip (Paper 1A Q6 • 0 SPaG)',
        badge: '12 marks (LoR) • 15 mins • Both Bullets + Verdict',
        rows: [
          ['B1', '<strong>Bullet Point 1:</strong> Explain how the first printed bullet point shaped the outcome using precise dates, events, and causal links.'],
          ['B2', '<strong>Bullet Point 2:</strong> Analyse the second printed bullet point in equal depth (omitting either bullet caps at Level 2, max 6/12).'],
          ['V', '<strong>Interaction &amp; Verdict (Level 4: 10–12m):</strong> Explain how the two bullets interacted and deliver a sustained comparative judgement (0 SPaG).'],
        ],
        tip: 'Substantiate BOTH printed bullet points in depth (ignoring one caps at max 6/12) and link them cleanly for Level 4 (10–12m, 0 SPaG).',
      };
    }
    if (qType.includes('aqa_source_know_4')) {
      return {
        title: 'AQA 4-Mark ‘Source A Supports / Opposes — How Do You Know?’ Strip (Paper 1B Q1)',
        badge: '4 marks • 5 mins • Detail + Context',
        rows: [
          ['S', '<strong>Source Detail [2m]:</strong> Pick 1–2 concrete visual or written details directly from Source A showing its attitude.'],
          ['K', '<strong>Contextual Knowledge [2m]:</strong> Explain what those details refer to using precise historical knowledge from the period.'],
        ],
        tip: 'Always pair what you literally SEE/READ in Source A with your own historical knowledge of that event.',
      };
    }
    if (qType.includes('aqa_utility_12') || qType.includes('aqa_utility_8')) {
      const is12 = qType.includes('12');
      return {
        title: is12
          ? 'AQA 12-Mark Two-Source Utility Structure Strip (Paper 1B Q2)'
          : 'AQA 8-Mark Source Utility Structure Strip (Paper 2A Q1)',
        badge: is12 ? '12 marks • 15 mins • Sources B & C (LoR: L1 1–3, L2 4–6, L3 7–9, L4 10–12)' : '8 marks • 10 mins • Source A',
        rows: is12
          ? [
              ['B', '<strong>Source B (Content + Provenance + Context):</strong> Evaluate what Source B reveals, check against own knowledge, and judge author, date, and purpose (omitting provenance caps answers at Level 2: 4–6m).'],
              ['C', '<strong>Source C + Combined Verdict:</strong> Evaluate Source C in depth, then deliver a sustained comparative judgement on both sources together to reach Level 4 (10–12m).'],
            ]
          : [
              ['C', '<strong>Content + Own Knowledge [4m]:</strong> Explain what Source A shows and verify it against your contextual knowledge.'],
              ['P', '<strong>Provenance (Author, Date &amp; Purpose) [4m]:</strong> Evaluate how the origin and purpose affect usefulness and finish with an overall verdict.'],
            ],
        tip: 'Top-band utility answers combine what the source says (Content), who made it and why (Provenance), and accurate own knowledge.',
      };
    }
    if (qType.includes('aqa_account_8')) {
      return {
        title: 'AQA 8-Mark ‘Write an Account’ Structure Strip (Paper 1B Q3 / Paper 2B Q3)',
        badge: '8 marks • 10 mins • Analytical Narrative',
        rows: [
          ['1', '<strong>Catalyst / Cause [2–3m]:</strong> Explain how the event or crisis began with precise factual detail.'],
          ['2', '<strong>Turning Point &amp; Escalation [3m]:</strong> Sequence key developments chronologically while showing <em>how and why</em> each triggered the next.'],
          ['3', '<strong>Wider Consequence [2–3m]:</strong> Link the outcome directly to wider international tension or national change.'],
        ],
        tip: 'Never just tell a story — explain CAUSATION and wider historical consequence at every step.',
      };
    }
    if (qType.includes('aqa_significance_8') || qType.includes('aqa_importance_8') || qType.includes('aqa_compare_8')) {
      const label = qType.includes('significance')
        ? 'AQA 8-Mark Significance Structure Strip (Paper 2A Q2)'
        : qType.includes('compare')
          ? 'AQA 8-Mark Similarity Structure Strip (Paper 2A Q3)'
          : 'AQA 8-Mark ‘Explain What Was Important’ Structure Strip (Paper 2B Q2)';
      return {
        title: label,
        badge: '8 marks • 10 mins • 2 Developed Paragraphs',
        rows: [
          ['P1', '<strong>Developed Point 1 [4m]:</strong> Explain your first major point/comparison (or short-term impact) with precise named evidence.'],
          ['P2', '<strong>Developed Point 2 [4m]:</strong> Develop a second distinct point/comparison (or long-term impact across time) to reach Level 4.'],
        ],
        tip: 'Two sharply explained, evidence-rich paragraphs showing change or significance across time earn Level 4 (7–8m).',
      };
    }
    if (qType.includes('aqa_historic_env_16')) {
      return {
        title: 'AQA 16-Mark Historic Environment Essay Structure Strip (Paper 2B Q4 • 0 SPaG)',
        badge: '16 marks • 25 mins • Site + Wider Context',
        rows: [
          ['S1', '<strong>Named Factor (Physical Feature &rarr; Wider Context) [5m]:</strong> Use 2–3 concrete physical details of the site to prove the named factor in the statement.'],
          ['S2', '<strong>Alternative Factors Shown by Site [7m]:</strong> Analyse 2 other factors revealed by the site’s design, location, function, or key people.'],
          ['V', '<strong>Sustained Level 4 Verdict [4m]:</strong> Weigh how far the site supports the statement overall.'],
        ],
        tip: 'Avoid the Tour-Guide Trap: every physical feature of the site MUST be linked directly to wider historical context!',
      };
    }
    return {
      title: 'AQA 16-Mark (+4 SPaG) Extended Essay Structure Strip (Paper 1B Q4 / Paper 2A Q4)',
      badge: '16 marks (LoR) + 4 SPaG • 25 mins',
      rows: [
        ['F1', '<strong>Named Factor (AO1 + AO2):</strong> Evaluate the factor named in the statement with rich factual evidence and direct causal links to the question.'],
        ['F2', '<strong>Alternative Factor(s) &amp; Links:</strong> Analyse alternative factor(s) in depth (no fixed 3-factor quota; span 2+ chronological eras on Health &amp; the People) and explain interactions.'],
        ['V', '<strong>Sustained Judgement (+ 4 SPaG Separate):</strong> Deliver a decisive overall judgement across the whole essay, marked separately for up to 4 SPaG marks.'],
      ],
      tip: 'Score Level 4 (13–16m) through sustained evaluation and links between factors, plus up to 4 separate SPaG marks for accurate specialist terminology!',
    };
  })();

  return `
    <div class="aqa-peel-stamp" style="margin: 10px 0 16px 0; border: 2px solid #5b21b6; border-radius: 8px; background: #faf5ff; padding: 12px 16px;">
      <div style="display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 6px; margin-bottom: 8px; border-bottom: 1.5px solid #ddd6fe; padding-bottom: 6px;">
        <span style="font-weight: 800; font-size: 0.9rem; color: #4c1d95; text-transform: uppercase; letter-spacing: 0.4px;"><i class="fa-solid fa-graduation-cap" style="margin-right: 6px;"></i> ${aqaSpec.title}</span>
        <span style="background: #5b21b6; color: white; font-size: 0.76rem; font-weight: 700; padding: 2px 9px; border-radius: 12px;">[${formatExamCopyForViewer(aqaSpec.badge)}]</span>
      </div>
      <div style="display: grid; grid-template-columns: auto 1fr; gap: 8px 12px; font-size: 0.88rem; line-height: 1.42; color: #0f172a;">
        ${aqaSpec.rows.map(([code, body]) => `<span style="background: #5b21b6; color: white; font-weight: 800; padding: 2px 8px; border-radius: 4px; font-family: monospace; text-align: center; height: fit-content;">${code}</span><div>${formatExamCopyForViewer(body)}</div>`).join('')}
        <div style="grid-column: 1 / -1; margin-top: 6px; padding: 7px 10px; background: #ede9fe; border-left: 3px solid #5b21b6; border-radius: 4px; font-size: 0.81rem; color: #4c1d95; font-weight: 600;">
          <i class="fa-solid fa-lightbulb"></i> <strong>AQA Strategy Tip:</strong> ${formatExamCopyForViewer(aqaSpec.tip)}
        </div>
        ${q.examiner_tip ? `<div style="grid-column: 1 / -1; margin-top: 4px; padding: 6px 10px; background: #fff1f2; border-left: 3px solid #e11d48; border-radius: 4px; font-size: 0.8rem; color: #9f1239; font-weight: 600;"><i class="fa-solid fa-triangle-exclamation"></i> <strong>Topic Trap Alert:</strong> ${formatExamCopyForViewer(q.examiner_tip)}</div>` : ''}
      </div>
    </div>
  `;
}

export function initLessonTripMap() {
  // Retired legacy Leaflet/OpenStreetMap hook — all maps are now 100% self-hosted offline SVGs.
}


export function renderLessonWorkbookTasksAndEssaySection({
  lesson,
  activeUnit,
  unitId,
  currentIndex,
  isKs2,
  isKs3,
  isGCSE,
  isTrip,
  exerciseBookOn,
  emitWbStylesOnce,
}) {
  let htmlTasks = '';
  let htmlHistorian = '';
    if (!isTrip) {
      if (isKs2) {
        htmlTasks = renderKs2WorkbookStationPlaceholder(unitId, lesson, currentIndex, emitWbStylesOnce);
      } else if (lesson.tasks && lesson.tasks.length > 0 && !(isGCSE && hasLessonExamPractice(lesson))) {
        const hasModels = lesson.tasks.some(
          (t) =>
            !!(
              t.model ||
              t.model_answer ||
              t.answer ||
              (t.feature_1 && t.feature_1.model) ||
              (t.because && t.because.model)
            ),
        );

        const revealBtn = hasModels
          ? `<button type="button" class="btn btn-pedagogy btn-pedagogy-sm btn-pedagogy-model" data-action="reveal-all-models" style="padding: 5px 10px; font-size: 0.78rem;"><i class="fa-solid fa-magnifying-glass"></i> Reveal Models</button>`
          : '';

        const isWorkbookTask =
          !lesson.exam_practice &&
          (isKs2 ||
            isKs3 ||
            (!isGCSE &&
              lesson.tasks.some(
                (t) =>
                  t.type === 'extended_writing' ||
                  (t.topic && (t.topic.includes('Marks') || t.topic.includes('Disciplinary'))) ||
                  (t.question && t.question.includes('Explain why')),
              )));

        const buildKs3ModelBoxHtml = (boxId, taskObj, fallbackModel, isLocalKs3Flag) => {
          const tiers = taskObj?.model_tiers;
          if (isLocalKs3Flag && tiers && typeof tiers === 'object' && Object.keys(tiers).length >= 2) {
            const orderRank = (k) =>
              k === 'tier_building' ? 1 : k === 'tier_developing' ? 2 : k === 'tier_top' ? 3 : 9;
            const tierKeys = Object.keys(tiers).sort((a, b) => orderRank(a) - orderRank(b));
            const defaultKey = tiers.tier_top ? 'tier_top' : tierKeys[tierKeys.length - 1];
            const tabsHtml = tierKeys
              .map((key, idx) => {
                const t = tiers[key] || {};
                const isActive = key === defaultKey;
                const isTop = key === defaultKey;
                const isMid = !isTop && idx > 0 && idx < tierKeys.length - 1;
                const btnBg = isActive ? '#0f172a' : '#ffffff';
                const btnColor = isActive ? '#ffffff' : '#334155';
                const btnBorder = isActive ? '#0f172a' : '#cbd5e1';
                const btnWeight = isActive ? '700' : '600';
                const icon = isTop ? 'fa-star' : isMid ? 'fa-list-check' : 'fa-pen-to-square';
                return `<button type="button" class="btn model-tier-tab-btn ${isActive ? 'active' : ''}" data-action="switch-model-tier" data-target-tier="ks3-tier-${key}-${boxId}" style="padding: 5px 11px; font-size: 0.78rem; font-weight: ${btnWeight}; border-radius: 6px; border: 1.5px solid ${btnBorder}; background: ${btnBg}; color: ${btnColor}; cursor: pointer; display: inline-flex; align-items: center; gap: 5px;"><i class="fa-solid ${icon}"></i> ${t.title || key}</button>`;
              })
              .join('');
            const panesHtml = tierKeys
              .map((key, idx) => {
                const t = tiers[key] || {};
                const isActive = key === defaultKey;
                const isTop = key === defaultKey;
                const isMid = !isTop && idx > 0;
                const rawText = String(t.text || '');
                const plainWc = rawText.replace(/<[^>]+>/g, ' ').trim().split(/\s+/).filter(Boolean).length;
                const bodyHtml = rawText.includes('\n\n')
                  ? rawText
                      .split(/\n\s*\n/)
                      .map((p) => `<p style="margin: 0 0 10px 0; line-height: 1.65;">${formatBold ? formatBold(p) : p}</p>`)
                      .join('')
                  : formatBold
                    ? formatBold(rawText)
                    : rawText;
                const badgeBg = isTop ? '#dcfce7' : isMid ? '#e0f2fe' : '#ffedd5';
                const badgeColor = isTop ? '#15803d' : isMid ? '#0369a1' : '#c2410c';
                const vBorder = isTop ? '#10b981' : isMid ? '#0284c7' : '#f97316';
                const vBg = isTop ? '#f0fdf4' : isMid ? '#f0f9ff' : '#fffaf5';
                const vColor = isTop ? '#065f46' : isMid ? '#075985' : '#9a3412';
                return `
                  <div id="ks3-tier-${key}-${boxId}" class="model-tier-pane" style="display: ${isActive ? 'block' : 'none'};">
                    <div style="display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 6px; margin-bottom: 8px; padding-bottom: 6px; border-bottom: 1px solid #e2e8f0;">
                      <div style="display: flex; align-items: center; gap: 8px;">
                        <span style="background: ${badgeBg}; color: ${badgeColor}; font-weight: 800; font-size: 0.74rem; padding: 2px 8px; border-radius: 4px; text-transform: uppercase;">${t.title || key}</span>
                        ${t.level ? `<span style="font-size: 0.78rem; font-weight: 600; color: #64748b;">${t.level}</span>` : ''}
                      </div>
                      <span style="font-size: 0.75rem; font-weight: 700; color: #64748b; background: #f8fafc; padding: 2px 8px; border-radius: 12px; border: 1px solid #e2e8f0;">${plainWc} words</span>
                    </div>
                    <div style="font-family: 'Georgia', serif; font-size: 0.95rem; line-height: 1.65; color: #1e293b; margin-bottom: ${t.verdict ? '10px' : '0'};">${bodyHtml}</div>
                    ${
                      t.verdict
                        ? `<div style="background: ${vBg}; border-left: 3.5px solid ${vBorder}; padding: 8px 12px; border-radius: 0 6px 6px 0; font-size: 0.83rem; line-height: 1.5; color: ${vColor};"><strong style="display: inline-flex; align-items: center; gap: 5px; margin-right: 6px;"><i class="fa-solid fa-pen-fancy"></i> Green-Pen Feedback:</strong>${formatBold ? formatBold(t.verdict) : t.verdict}</div>`
                        : ''
                    }
                  </div>
                `;
              })
              .join('');
            return `
              <div id="${boxId}" class="scaffold-box model-box model-tier-container" style="display: none; margin-top: 8px; padding: 14px 16px; background: #ffffff; border: 1.5px solid #16a34a; border-radius: 8px;">
                <div style="display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 8px; margin-bottom: 10px;">
                  <span style="font-family: 'Inter', sans-serif; font-size: 0.74rem; font-weight: 800; text-transform: uppercase; letter-spacing: 0.4px; color: #15803d; display: inline-flex; align-items: center; gap: 6px;"><i class="fa-solid fa-circle-check"></i> Model Ladder &bull; For Green-Pen Review After Writing</span>
                  <div style="display: flex; flex-wrap: wrap; gap: 6px;">${tabsHtml}</div>
                </div>
                ${panesHtml}
              </div>
            `;
          }
          return fallbackModel
            ? `<div id="${boxId}" class="scaffold-box model-box" style="display: none; margin-top: 8px; padding: 14px 16px; background: #f8fafc; border-left: 4px solid #16a34a; border-radius: 6px; font-size: 0.95rem; color: #1e293b; line-height: 1.65; border: 1px solid #bbf7d0; font-family: 'Georgia', serif;">
                ${isLocalKs3Flag ? `<div style="font-family: 'Inter', sans-serif; font-size: 0.72rem; font-weight: 800; text-transform: uppercase; letter-spacing: 0.5px; color: #15803d; background: #f0fdf4; border: 1px solid #bbf7d0; border-radius: 4px; padding: 4px 10px; margin-bottom: 10px; display: inline-flex; align-items: center; gap: 6px;"><i class="fa-solid fa-circle-check"></i> Model Answer (WAGOLL) &bull; For Green-Pen Review After Writing</div>` : ''}
                ${fallbackModel.includes('\n\n')
                  ? fallbackModel
                      .split(/\n\s*\n/)
                      .map((p) => `<p style="margin: 0 0 10px 0; line-height: 1.65;">${formatBold ? formatBold(p) : p}</p>`)
                      .join('')
                  : formatBold
                    ? formatBold(fallbackModel)
                    : fallbackModel
                }
              </div>`
            : '';
        };

        const stationTitle = isKs2
          ? 'Historian Writing Challenges &bull; Key Stage 2'
          : isKs3
            ? 'Pupil Workbook Activities &bull; Key Stage 3'
            : 'Pupil Workbook Activities';

        const taskAnchor = getWorkbookTaskAnchor(unitId, lesson, currentIndex);
        const wbPageNum = taskAnchor
          ? taskAnchor.writingPage
          : isKs2
            ? 3 + currentIndex * 2
            : isKs3
              ? (currentIndex < 4 ? 3 + currentIndex * 2 : 5 + currentIndex * 2)
              : null;
        const stationSpreadBadge = taskAnchor
          ? taskAnchor.endPage - taskAnchor.page === 3
            ? `Workbook ${taskAnchor.taskSpread}`
            : `Workbook ${taskAnchor.taskSpread}`
          : '';
        const stationNotesHint =
          taskAnchor && taskAnchor.endPage - taskAnchor.page === 3
            ? ` &bull; Cornell Notes: ${taskAnchor.notesPages}`
            : '';

        const isCoreV2Fluid = Boolean(
          lesson.workbook_recto &&
            Array.isArray(lesson.tasks) &&
            lesson.tasks.length > 0 &&
            lesson.tasks.every((t) => t.inWorkbook === false),
        );
        const tbLocForStation = getLessonTextbookLocator(unitId, Math.max(0, Number(currentIndex) || 0), lesson);
        const v2HeaderTitle = exerciseBookOn
          ? 'Main Lesson Activity &bull; Deep Thinking &amp; Writing'
          : 'Pupil Workbook &bull; Right-Hand Page Activity';
        const v2HeaderSub = exerciseBookOn
          ? `Project on your board or complete in exercise books${tbLocForStation ? ` alongside Textbook ${tbLocForStation.pageLabel}` : ''}`
          : `Printed on Workbook p. ${taskAnchor ? taskAnchor.taskPage : ''}${taskAnchor?.notesPages ? ` &bull; Lesson Notes: ${taskAnchor.notesPages}` : ''} &bull; Optional extended write-up &amp; models below`;

        htmlTasks += `
          ${emitWbStylesOnce()}
          <div class="wb-unified-station phase-card">
            <div class="wb-station-header">
              <div style="display: flex; align-items: center; gap: 10px; min-width: 0; flex: 1 1 auto;">
                <div style="width: 34px; height: 34px; border-radius: 8px; background: #10b981; color: #ffffff; display: flex; align-items: center; justify-content: center; font-size: 0.98rem; flex-shrink: 0; box-shadow: 0 2px 5px rgba(16, 185, 129, 0.25);">
                  <i class="fa-solid fa-book-open"></i>
                </div>
                <div style="min-width: 0;">
                  <div style="font-family: var(--font-display, 'Outfit', 'Inter', sans-serif); font-size: 1.05rem; font-weight: 800; color: #0f172a; line-height: 1.2;">${exerciseBookOn ? (isCoreV2Fluid ? v2HeaderTitle : lesson.workbook_recto ? 'Main Lesson Activity &bull; Deep Thinking &amp; Judgement' : stationTitle.replace(/Pupil Workbook/gi, 'Main Lesson Activity')) : isCoreV2Fluid ? v2HeaderTitle : lesson.workbook_recto ? 'Pupil Workbook &bull; Deep Thinking &amp; Extended Judgement' : stationTitle}</div>
                  <div style="font-size: 0.73rem; color: #64748b; font-weight: 600;">${isKs2 ? 'Select any Historian Challenge below to view word banks, starters, timers &amp; model answers' : exerciseBookOn ? v2HeaderSub : isCoreV2Fluid ? v2HeaderSub : lesson.workbook_recto ? `Part 1 Thinking Lab &amp; Part 2 Extended Judgement${stationNotesHint}` : 'Select any workbook task strip below to view scaffolding, timers &amp; model answers'}</div>
                </div>
              </div>
              <div class="wb-station-actions" style="display: flex; align-items: center; gap: 8px; flex-wrap: wrap; flex-shrink: 1; min-width: 0; max-width: 100%;">
                <span class="wb-origin-pill wb-origin-green">
                  <i class="fa-solid fa-book-open"></i> ${isKs2 ? `${lesson.tasks.length} Writing Challenges` : exerciseBookOn ? 'Exercise Book Task' : stationSpreadBadge ? stationSpreadBadge : `${lesson.tasks.length} in Workbook`}
                </span>
                ${revealBtn}
                <button type="button" onclick="window.toggleAllWorkbookStrips && window.toggleAllWorkbookStrips(this)" style="background: #ffffff; color: #334155; border: 1px solid #cbd5e1; border-radius: 6px; padding: 5px 10px; font-size: 0.78rem; font-weight: 700; cursor: pointer; display: inline-flex; align-items: center; gap: 5px;">
                  <i class="fa-solid fa-expand"></i> Expand All
                </button>
              </div>
            </div>
            <div class="wb-strips-stack">
              ${lesson.workbook_recto ? renderKs3ThinkingLabWorkspaceHTML(lesson, unitId, currentIndex, taskAnchor, isStaffModeActive()) : ''}
              ${lesson.local_workbench ? renderLocalWorkbenchDrawerHtml(lesson) : ''}
        `;

        const renderSingleKs3TaskBody = (task, tIdx) => {
          let htmlTasks = '';
          (() => {
          if (task.type === 'because_but_so' || task.type === 'sentence_expansion') {
            htmlTasks += renderBecauseButSoTaskHTML(task, currentIndex, tIdx, unitId);
            return;
          }
          if (task.type === 'source_utility' || task.taskType === 'source_utility') {
            htmlTasks += renderSourceUtilityTaskHTML(task, currentIndex, tIdx, unitId, lesson);
            return;
          }
          if (
            !lesson.workbook_recto &&
            (task.type === 'historical_interpretations' ||
              task.taskType === 'historical_interpretations')
          ) {
            htmlTasks += renderHistoricalInterpretationsTaskHTML(
              task,
              currentIndex,
              tIdx,
              unitId,
              lesson,
            );
            return;
          }
          if (task.type === 'drag_drop_timeline') {
            const timelineId = `dd-timeline-lesson-${tIdx}`;
            htmlTasks += `<div id="${timelineId}" style="margin-bottom: 20px;"></div>`;
            window.postRenderHooks.push(() => {
              import('../../drag_drop_timeline.js').then((mod) => {
                mod.initDragDropTimeline(document.getElementById(timelineId), task);
              });
            });
            return;
          }
          if (task.type === 'interactive_map') {
            const mapId = `interactive-map-lesson-${tIdx}`;
            htmlTasks += `<div id="${mapId}" style="margin-bottom: 20px;"></div>`;
            window.postRenderHooks.push(() => {
              import('../../interactive_map.js').then((mod) => {
                mod.initInteractiveMap(document.getElementById(mapId), task);
              });
            });
            return;
          }
          if (task.type === 'two_sided_argument') {
            const hasTaskPrefix = task.topic && /^Task\s*\d+/i.test(task.topic);
            const isLocalKs2 = checkIsKs2(unitId, activeUnit);
            const isLocalKs3 = checkIsKs3(unitId, activeUnit);
            const qNumPrefix =
              task.qNum && !hasTaskPrefix && !isLocalKs3 && !isLocalKs2 ? `Q${task.qNum}. ` : '';
            const adv = task.advancement || {};
            const lim = task.limitations || {};
            const advTitle =
              adv.title ||
              (isLocalKs2 ? 'Successes & Advances' : 'Advancement & Progress (Change)');
            const limTitle =
              lim.title ||
              (isLocalKs2
                ? 'Challenges & Obstacles'
                : 'Critical Limitations & Stagnation (Continuity)');
            const advPoints = adv.points || [];
            const limPoints = lim.points || [];
            const advStarter = adv.starter || adv.sentence_starter || '';
            const limStarter = lim.starter || lim.sentence_starter || '';
            const synthesisPrompt =
              task.synthesis_prompt ||
              task.question ||
              (isLocalKs2
                ? 'Write your historian answer weighing up both sides.'
                : 'Write a balanced analytical paragraph evaluating both sides.');
            const connectives =
              task.synthesis_connectives ||
              (isLocalKs2
                ? [
                  'On the one hand...',
                  'For example...',
                  'On the other hand...',
                  'This was important because...',
                  'Overall, I think that...',
                ]
                : [
                  'On the one hand...',
                  'For example...',
                  'On the other hand...',
                  'Consequently...',
                  'Overall, while...',
                ]);
            const modelAnswer =
              task.model_answer || task.model || task.exemplar || task.wagoll || task.answer || '';
            const targetBadge = isLocalKs2
              ? `<span style="background: #1e3a8a; color: #ffffff; font-size: 0.75rem; font-weight: 700; padding: 4px 10px; border-radius: 4px; text-transform: uppercase; letter-spacing: 0.5px; display: inline-flex; align-items: center; gap: 6px;"><i class="fa-solid fa-award" style="color: #93c5fd;"></i> Key Stage 2 Historian Investigation</span>`
              : isLocalKs3
                ? `<span style="background: #0f766e; color: #ffffff; font-size: 0.75rem; font-weight: 700; padding: 4px 10px; border-radius: 4px; text-transform: uppercase; letter-spacing: 0.5px; display: inline-flex; align-items: center; gap: 6px;"><i class="fa-solid fa-bridge" style="color: #5eead4;"></i> Planning Bridge &bull; Evidence Extraction</span>`
                : `<span style="background: #0f766e; color: #ffffff; font-size: 0.75rem; font-weight: 700; padding: 4px 10px; border-radius: 4px; text-transform: uppercase; letter-spacing: 0.5px; display: inline-flex; align-items: center; gap: 6px;"><i class="fa-solid fa-bullseye" style="color: #5eead4;"></i> Target: Paper 1 Q5/Q6 Evaluative Essay [16+4 Marks]</span>`;
            const synthesisTitle = isLocalKs2
              ? `<i class="fa-solid fa-pen-nib"></i> Paragraph Builder: Historian Writing`
              : isLocalKs3
                ? `<i class="fa-solid fa-pen-nib"></i> Paragraph Builder &bull; Evaluative Synthesis`
                : `<i class="fa-solid fa-pen-nib"></i> GCSE Paragraph Builder: Evaluative Synthesis`;
            const placeholderText = isLocalKs2
              ? 'Use the clues and evidence above to write your historian explanation...'
              : isLocalKs3
                ? 'Combine the evidence and counter-evidence above to write your complex, balanced analytical paragraph...'
                : 'Combine the evidence and counter-evidence above to write your complex, balanced GCSE exam paragraph...';

            const tsaUid = `tsa_${String(lesson.id || currentIndex).replace(/[^a-zA-Z0-9_-]/g, '_')}_${tIdx}`;
            const tsaMins = 12;
            registerUnifiedExamQuestion(tsaUid, {
              id: tsaUid,
              qCode: `Task ${tIdx + 1}`,
              type: 'Two-Sided Evaluation',
              marks: 12,
              marksDisplay: isLocalKs2 ? 'Historian Investigation' : 'Two-Sided Evaluation',
              targetMins: tsaMins,
              inWorkbook: true,
              mockTitle: exerciseBookOn ? 'Exercise Book Task' : 'In Printed Workbook',
              questionText: synthesisPrompt,
              stimulus: [advTitle, limTitle].filter(Boolean),
              sourceExtract: '',
              projectorFooter: isLocalKs2
                ? 'Key Stage 2 History &bull; Historian Writing Challenge &bull; HistoryStep'
                : 'Key Stage 3 History &bull; Evaluative Writing &bull; HistoryStep',
            });

            const hasDistinctTsaSubPrompt =
              Boolean(task.synthesis_prompt) &&
              Boolean(task.question || task.stem || task.text) &&
              cleanStemForStripSummary(task.synthesis_prompt) !==
                cleanStemForStripSummary(task.question || task.stem || task.text);

            htmlTasks += `
              <div class="task-box two-sided-argument-interactive" style="margin-bottom: 4px; background: #ffffff; padding: 4px 0 0 0;">
                <div style="display: flex; justify-content: ${hasDistinctTsaSubPrompt ? 'space-between' : 'flex-end'}; align-items: center; margin-bottom: 10px; flex-wrap: wrap; gap: 8px;">
                  ${hasDistinctTsaSubPrompt ? `<div style="font-size: 0.94rem; font-weight: 700; color: #0f172a; line-height: 1.45; flex: 1 1 260px;">${synthesisPrompt}</div>` : ''}
                  <div class="no-print" style="display: flex; align-items: center; gap: 7px; flex-wrap: wrap;">
                    <button type="button" class="btn-reveal-all-t3" onclick="window.toggleTask3Mask && window.toggleTask3Mask(this)" style="background: #ecfdf5; border: 1.5px solid #6ee7b7; color: #065f46; font-size: 0.78rem; font-weight: 700; padding: 5px 10px; border-radius: 6px; cursor: pointer; display: inline-flex; align-items: center; gap: 6px; transition: all 0.2s ease;">
                      <i class="fa-solid fa-chalkboard-user"></i> <span>Teacher Whiteboard Key</span>
                    </button>
                    <button type="button" onclick="window.toggleExamCardTimer('${tsaUid}', ${tsaMins})" style="background: #eff6ff; color: #1d4ed8; border: 1.5px solid #bfdbfe; padding: 5px 10px; border-radius: 7px; font-weight: 700; font-size: 0.8rem; cursor: pointer; display: inline-flex; align-items: center; gap: 5px;">
                      <i class="fa-regular fa-clock" style="color: #2563eb;"></i> Timer (${tsaMins}m)
                    </button>
                    <button type="button" onclick="window.openExamCardProjector('${tsaUid}')" style="background: #f8fafc; color: #0f172a; border: 1.5px solid #cbd5e1; padding: 5px 10px; border-radius: 7px; font-weight: 700; font-size: 0.8rem; cursor: pointer; display: inline-flex; align-items: center; gap: 5px;">
                      <i class="fa-solid fa-expand" style="color: #475569;"></i> Projector
                    </button>
                  </div>
                </div>
                ${task.instruction ? `<p style="font-size: 0.92rem; color: #475569; font-style: italic; margin-top: 0; margin-bottom: 12px;">${task.instruction}</p>` : ''}
                
                <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(300px, 1fr)); gap: 16px; margin-bottom: 14px;">
                  <!-- Side 1: Advancement / Progress -->
                  <div style="background: #f0fdf4; border: 1.5px solid #86efac; border-radius: 8px; padding: 14px;">
                    <div style="display: flex; justify-content: space-between; align-items: center; border-bottom: 2px solid #86efac; padding-bottom: 6px; margin-bottom: 10px;">
                      <h5 style="margin: 0; color: #166534; font-size: 1rem; display: flex; align-items: center; gap: 6px;">
                        <i class="fa-solid fa-arrow-trend-up"></i> ${advTitle}
                      </h5>
                      <span style="font-size: 0.72rem; color: #15803d; font-weight: 700; text-transform: uppercase;">Tap to Reveal</span>
                    </div>
                    <ul style="margin: 0 0 12px 0; padding: 0; list-style: none;">
                      ${advPoints
                .map(
                  (pt, pIdx) => `
                        <li class="t3-evidence-item" onclick="window.toggleSingleEvidence && window.toggleSingleEvidence(this)" style="margin-bottom: 8px; cursor: pointer; transition: all 0.15s ease;">
                          <div style="background: #ffffff; border: 1.5px dashed #86efac; border-radius: 6px; padding: 8px 10px; display: flex; align-items: flex-start; gap: 8px;">
                            <span style="background: #dcfce7; color: #166534; font-size: 0.75rem; font-weight: 800; width: 20px; height: 20px; border-radius: 50%; display: inline-flex; align-items: center; justify-content: center; flex-shrink: 0;">${pIdx + 1}</span>
                            <div style="flex: 1;">
                              <span class="t3-evidence-prompt" style="font-size: 0.85rem; font-weight: 700; color: #15803d; display: flex; align-items: center; justify-content: space-between;">
                                <span>Evidence Point ${pIdx + 1} &bull; Click to Reveal</span>
                                <i class="fa-solid fa-eye" style="font-size: 0.8rem; opacity: 0.7;"></i>
                              </span>
                              <div class="t3-evidence-revealed" style="display: none; font-size: 0.9rem; color: #1e293b; line-height: 1.45;">
                                ${pt}
                              </div>
                            </div>
                          </div>
                        </li>
                      `,
                )
                .join('')}
                    </ul>
                    ${advStarter
                ? `
                      <div class="t3-starter-box" onclick="window.toggleSingleStarter && window.toggleSingleStarter(this)" style="cursor: pointer; padding: 8px 10px; background: #ffffff; border-left: 3px solid #22c55e; border-radius: 4px; font-size: 0.85rem; color: #15803d; font-style: italic; box-shadow: 0 1px 2px rgba(0,0,0,0.03);">
                        <span class="t3-starter-prompt" style="font-weight: 700; display: flex; align-items: center; justify-content: space-between;">
                          <span><i class="fa-solid fa-pen"></i> Evidence Sentence Stem (Click to Reveal)</span>
                          <i class="fa-solid fa-eye" style="font-size: 0.8rem;"></i>
                        </span>
                        <span class="t3-starter-revealed" style="display: none;"><strong>Evidence Stem:</strong> &ldquo;${advStarter}&rdquo;</span>
                      </div>
                    `
                : ''
              }
                  </div>

                  <!-- Side 2: Limitations / Continuity -->
                  <div style="background: #fff1f2; border: 1.5px solid #fecdd3; border-radius: 8px; padding: 14px;">
                    <div style="display: flex; justify-content: space-between; align-items: center; border-bottom: 2px solid #fecdd3; padding-bottom: 6px; margin-bottom: 10px;">
                      <h5 style="margin: 0; color: #9f1239; font-size: 1rem; display: flex; align-items: center; gap: 6px;">
                        <i class="fa-solid fa-hand"></i> ${limTitle}
                      </h5>
                      <span style="font-size: 0.72rem; color: #be123c; font-weight: 700; text-transform: uppercase;">Tap to Reveal</span>
                    </div>
                    <ul style="margin: 0 0 12px 0; padding: 0; list-style: none;">
                      ${limPoints
                .map(
                  (pt, pIdx) => `
                        <li class="t3-evidence-item" onclick="window.toggleSingleEvidence && window.toggleSingleEvidence(this)" style="margin-bottom: 8px; cursor: pointer; transition: all 0.15s ease;">
                          <div style="background: #ffffff; border: 1.5px dashed #fecdd3; border-radius: 6px; padding: 8px 10px; display: flex; align-items: flex-start; gap: 8px;">
                            <span style="background: #ffe4e6; color: #9f1239; font-size: 0.75rem; font-weight: 800; width: 20px; height: 20px; border-radius: 50%; display: inline-flex; align-items: center; justify-content: center; flex-shrink: 0;">${pIdx + 1}</span>
                            <div style="flex: 1;">
                              <span class="t3-evidence-prompt" style="font-size: 0.85rem; font-weight: 700; color: #be123c; display: flex; align-items: center; justify-content: space-between;">
                                <span>Counter-Evidence ${pIdx + 1} &bull; Click to Reveal</span>
                                <i class="fa-solid fa-eye" style="font-size: 0.8rem; opacity: 0.7;"></i>
                              </span>
                              <div class="t3-evidence-revealed" style="display: none; font-size: 0.9rem; color: #1e293b; line-height: 1.45;">
                                ${pt}
                              </div>
                            </div>
                          </div>
                        </li>
                      `,
                )
                .join('')}
                    </ul>
                    ${limStarter
                ? `
                      <div class="t3-starter-box" onclick="window.toggleSingleStarter && window.toggleSingleStarter(this)" style="cursor: pointer; padding: 8px 10px; background: #ffffff; border-left: 3px solid #f43f5e; border-radius: 4px; font-size: 0.85rem; color: #be123c; font-style: italic; box-shadow: 0 1px 2px rgba(0,0,0,0.03);">
                        <span class="t3-starter-prompt" style="font-weight: 700; display: flex; align-items: center; justify-content: space-between;">
                          <span><i class="fa-solid fa-pen"></i> Counter-Sentence Stem (Click to Reveal)</span>
                          <i class="fa-solid fa-eye" style="font-size: 0.8rem;"></i>
                        </span>
                        <span class="t3-starter-revealed" style="display: none;"><strong>Counter-Stem:</strong> &ldquo;${limStarter}&rdquo;</span>
                      </div>
                    `
                : ''
              }
                  </div>
                </div>

                ${renderInlineTaskTimerBarHTML(tsaUid, tsaMins)}

                <!-- Synthesis: Starters & Model -->
                <div style="background: #fffbeb; border: 1.5px solid #fcd34d; border-radius: 8px; padding: 12px 14px; margin-top: 10px;">
                  <details class="support-connectives-drawer no-print" style="background: #ffffff; border: 1px solid #fde68a; border-radius: 6px; padding: 6px 12px;" closed>
                    <summary style="cursor: pointer; font-size: 0.8rem; font-weight: 700; color: #92400e; display: flex; align-items: center; justify-content: space-between; user-select: none;">
                      <span><i class="fa-solid fa-lightbulb"></i> Analytical Connectives (Tap to Expand)</span>
                      <span style="font-size: 0.72rem; color: #b45309;"><i class="fa-solid fa-chevron-down"></i> Expand</span>
                    </summary>
                    <div style="display: flex; flex-wrap: wrap; gap: 6px; margin-top: 8px;">
                      ${connectives.map((c) => `<span class="wb-interactive-chip" data-action="toggle-wb-chip" role="button" tabindex="0" style="background: #fffbeb; border: 1px solid #fde68a; color: #b45309; padding: 3px 10px; border-radius: 12px; font-size: 0.8rem; font-weight: 600;">${c}</span>`).join('')}
                    </div>
                  </details>

                  ${modelAnswer
                ? `
                    <details class="model-paragraph-reveal" style="margin-top: 10px; border: 1px dashed #d97706; border-radius: 6px; padding: 8px 12px; background: #fffbeb;">
                      <summary style="cursor: pointer; color: #b45309; font-weight: 700; font-size: 0.88rem; outline: none; display: flex; align-items: center; gap: 6px;"><i class="fa-solid fa-eye"></i> ${isLocalKs2 ? 'Reveal Model Historian Answer' : isLocalKs3 ? 'Reveal Model Analytical Response' : 'Reveal Examiner-Grade Model Paragraph'}</summary>
                      <div class="scaffold-box model-box" style="margin-top: 10px; padding: 12px 15px; background: #ffffff; border-left: 3px solid #f59e0b; border-radius: 4px; font-size: 0.92rem; color: #78350f; line-height: 1.6; border: 1px solid #fde68a;">
                        ${modelAnswer}
                      </div>
                    </details>
                  `
                : ''
              }
                </div>
              </div>
            `;
            return;
          }
          if (task.type === 'two_features') {
            const taskTitle =
              task.tariff ||
              task.title ||
              task.topic ||
              'Short Historical Focus • Two Key Features (2 Sentences • 5 mins)';
            const f1 = task.feature_1 || {
              prompt:
                'Feature 1: Identify one key feature and provide supporting historical detail.',
              starter: 'One key feature was... Specifically, this involved...',
              model: '',
            };
            const f2 = task.feature_2 || {
              prompt:
                'Feature 2: Identify a second key feature and provide supporting historical detail.',
              starter: 'A second key feature was... For example, this meant that...',
              model: '',
            };
            const tfUid = `tf_${String(lesson.id || currentIndex).replace(/[^a-zA-Z0-9_-]/g, '_')}_${tIdx}`;
            const tfMins = 5;
            const tfStem = task.question || task.text || taskTitle;
            const tfWords = Array.isArray(task?.word_bank) && task.word_bank.length > 0
              ? task.word_bank
              : Array.isArray(lesson?.vocab)
                ? lesson.vocab.map((v) => (typeof v === 'object' ? v.term : v)).filter(Boolean)
                : [];
            const tfStarterHtml = [f1.starter, f2.starter]
              .filter(Boolean)
              .map((s, i) => `<div><strong>Feature ${i + 1} Starter:</strong> &ldquo;${formatBold ? formatBold(s) : s}&rdquo;</div>`)
              .join('');
            const tfModelHtml = [f1.model, f2.model]
              .filter(Boolean)
              .map((m, i) => `<p style="margin: 0 0 8px 0;"><strong>Feature ${i + 1}:</strong> ${formatBold ? formatBold(m) : m}</p>`)
              .join('');
            registerUnifiedExamQuestion(tfUid, {
              id: tfUid,
              qCode: `Task ${tIdx + 1}`,
              type: 'Two Key Features',
              marks: 4,
              marksDisplay: 'Two Key Features',
              targetMins: tfMins,
              inWorkbook: true,
              mockTitle: exerciseBookOn ? 'Exercise Book Task' : 'In Printed Workbook',
              questionText: tfStem,
              stimulus: [f1.prompt, f2.prompt].filter(Boolean),
              starterHtml: tfStarterHtml,
              wordBank: tfWords,
              modelAnswerHtml: tfModelHtml,
              sourceExtract: '',
              projectorFooter: 'Key Stage 3 History &bull; Two Key Features &bull; HistoryStep',
            });

            htmlTasks += `
              <div class="task-box two-features-task-card" style="margin-bottom: 4px; background: #ffffff;">
                <!-- Feature 1 -->
                <div style="background: #f8fafc; border: 1.5px solid #cbd5e1; border-radius: 8px; padding: 12px 14px; margin-bottom: 12px;">
                  <div style="font-weight: 800; color: #0369a1; font-size: 0.92rem; margin-bottom: 6px; display: flex; align-items: center; gap: 6px;">
                    <span style="background: #0284c7; color: #fff; width: 20px; height: 20px; border-radius: 50%; display: inline-flex; align-items: center; justify-content: center; font-size: 0.75rem;">1</span>
                    ${f1.prompt || 'Feature 1: Identify one key feature and provide supporting historical detail.'}
                  </div>
                  ${f1.starter ? `<div style="font-size: 0.84rem; color: #475569; font-style: italic;"><strong>Starter:</strong> &ldquo;${f1.starter}&rdquo;</div>` : ''}
                  ${f1.model
                ? `
                    <details class="two-features-model" style="margin-top: 8px;">
                      <summary style="cursor: pointer; color: #0369a1; font-weight: 700; font-size: 0.82rem;"><i class="fa-solid fa-eye"></i> Reveal Feature 1 Model</summary>
                      <div class="model-box" style="margin-top: 6px; padding: 10px; background: #ffffff; border-left: 3px solid #0284c7; border-radius: 4px; font-size: 0.88rem; color: #1e293b; line-height: 1.5;">${formatBold ? formatBold(f1.model) : f1.model}</div>
                    </details>
                  `
                : ''
              }
                </div>

                <!-- Feature 2 -->
                <div style="background: #f8fafc; border: 1.5px solid #cbd5e1; border-radius: 8px; padding: 12px 14px; margin-bottom: 10px;">
                  <div style="font-weight: 800; color: #0369a1; font-size: 0.92rem; margin-bottom: 6px; display: flex; align-items: center; gap: 6px;">
                    <span style="background: #0284c7; color: #fff; width: 20px; height: 20px; border-radius: 50%; display: inline-flex; align-items: center; justify-content: center; font-size: 0.75rem;">2</span>
                    ${f2.prompt || 'Feature 2: Identify a second key feature and provide supporting historical detail.'}
                  </div>
                  ${f2.starter ? `<div style="font-size: 0.84rem; color: #475569; font-style: italic;"><strong>Starter:</strong> &ldquo;${f2.starter}&rdquo;</div>` : ''}
                  ${f2.model
                ? `
                    <details class="two-features-model" style="margin-top: 8px;">
                      <summary style="cursor: pointer; color: #0369a1; font-weight: 700; font-size: 0.82rem;"><i class="fa-solid fa-eye"></i> Reveal Feature 2 Model</summary>
                      <div class="model-box" style="margin-top: 6px; padding: 10px; background: #ffffff; border-left: 3px solid #0284c7; border-radius: 4px; font-size: 0.88rem; color: #1e293b; line-height: 1.5;">${formatBold ? formatBold(f2.model) : f2.model}</div>
                    </details>
                  `
                : ''
              }
                </div>

                <div class="wb-unified-control-bar no-print" style="display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 8px;">
                  <div>
                    ${tfWords.length > 0 ? `<button type="button" class="btn btn-pedagogy btn-pedagogy-sm" data-action="toggle-element" data-target-id="tf-wb-${tfUid}" style="background: #f0fdfa; color: #0f766e; border: 1px solid #99f6e4; font-weight: 700; display: inline-flex; align-items: center; gap: 6px;"><i class="fa-solid fa-tags" style="color: #0d9488;"></i> Word Bank <i class="fa-solid fa-chevron-down wb-dd-chevron" style="font-size: 0.68rem; opacity: 0.75;"></i></button>` : ''}
                  </div>
                  <div style="display: flex; align-items: center; gap: 7px; margin-left: auto;">
                    <button type="button" onclick="window.toggleExamCardTimer('${tfUid}', ${tfMins})" style="background: #eff6ff; color: #1d4ed8; border: 1.5px solid #bfdbfe; padding: 5px 10px; border-radius: 7px; font-weight: 700; font-size: 0.8rem; cursor: pointer; display: inline-flex; align-items: center; gap: 5px;">
                      <i class="fa-regular fa-clock" style="color: #2563eb;"></i> Timer (${tfMins}m)
                    </button>
                    <button type="button" onclick="window.openExamCardProjector('${tfUid}')" style="background: #f8fafc; color: #0f172a; border: 1.5px solid #cbd5e1; padding: 5px 10px; border-radius: 7px; font-weight: 700; font-size: 0.8rem; cursor: pointer; display: inline-flex; align-items: center; gap: 5px;">
                      <i class="fa-solid fa-expand" style="color: #475569;"></i> Projector
                    </button>
                  </div>
                </div>
                ${tfWords.length > 0 ? `<div id="tf-wb-${tfUid}" class="scaffold-box" style="display: none; background: #f8fafc; border: 1.5px solid #99f6e4; border-radius: 8px; padding: 11px 14px; margin-top: 8px;"><div style="display: flex; flex-wrap: wrap; gap: 6px; align-items: center;">${tfWords.map((w) => renderSpeakableVocabChipHTML(w, lesson)).join('')}</div></div>` : ''}
                ${renderInlineTaskTimerBarHTML(tfUid, tfMins)}
              </div>
            `;
            return;
          }
          if (
            isKs2 ||
            task.type === 'extended_writing' ||
            task.type === 'narrative_account' ||
            task.type === 'narrative_account_8m' ||
            task.type === 'causation_12m' ||
            task.type === 'consequence_4m' ||
            task.type === 'evaluative_essay' ||
            task.type === 'evaluative_essay_12m' ||
            task.type === 'source_utility' ||
            task.type === 'historical_interpretations' ||
            task.type === 'interpretations_diff_4m' ||
            task.type === 'interpretations_reason_4m' ||
            task.type === 'explain_importance_8m' ||
            task.type === 'explain_difference_4m' ||
            task.type === 'source_clues' ||
            task.type === 'historical_explanation' ||
            task.type === 'living_history' ||
            task.type === 'big_question'
          ) {
            const hasTaskPrefix = task.topic && /^Task\s*\d+/i.test(task.topic);
            const isLocalKs2 = checkIsKs2(unitId, activeUnit);
            const isLocalKs3 = checkIsKs3(unitId, activeUnit);
            const qNumPrefix =
              task.qNum && !hasTaskPrefix && !isLocalKs3 && !isLocalKs2 ? `Q${task.qNum}. ` : '';
            const taskTitle =
              task.tariff ||
              task.title ||
              task.topic ||
              (isLocalKs2
                ? 'Historian Writing Challenge'
                : isLocalKs3
                  ? 'Enquiry Writing Task'
                  : 'Task 4: Analytical Synthesis & Historical Essay');
            const isEvaluativeKs3 = /how\s+far|to\s+what\s+extent|agree|evaluative|capstone\s+verdict/i.test(
              `${task.type || ''} ${task.title || ''} ${task.topic || ''} ${task.question || ''}`,
            );
            const isShortSingleParaKs3 =
              !isEvaluativeKs3 &&
              /explain\s+one\s+(?:consequence|way|difference|similarity)|1\s*paragraph|short\s+historical\s+explanation/i.test(
                `${task.type || ''} ${task.tariff || ''} ${task.title || ''} ${task.topic || ''} ${task.question || ''}`,
              );
            const badgeText =
              task.badge ||
              (isLocalKs2
                ? 'Key Stage 2 Historian Challenge'
                : isLocalKs3
                  ? task.type === 'narrative_account' || task.type === 'narrative_account_8m'
                    ? 'KS3 CHRONOLOGICAL NARRATIVE &bull; 3 STEPS'
                    : isEvaluativeKs3
                      ? 'KS3 JUDGEMENT ESSAY &bull; BALANCED + VERDICT'
                      : isShortSingleParaKs3
                        ? 'KS3 SHORT EXPLANATION &bull; 1 ANALYTICAL PARAGRAPH'
                        : 'KS3 ENQUIRY WRITING &bull; 2 ANALYTICAL PARAGRAPHS'
                  : 'GCSE Analytical Masterclass');
            const questionPrompt = task.question || task.text || task.prompt || '';
            const hints = Array.isArray(task.hints) ? task.hints : [];
            const modelAnswer =
              task.model_answer || task.model || task.exemplar || task.wagoll || task.answer || '';
            const ks2Connectives = [
              'In the beginning, ...',
              'This was important because ...',
              'The evidence shows that ...',
              'Another reason was ...',
              'Overall, I think that ...',
            ];
            const essayConnectives =
              (task.scaffolding && task.scaffolding.connective_bank) ||
              (isKs2
                ? ks2Connectives
                : isEvaluativeKs3
                  ? [
                      'On the one hand...',
                      'For example...',
                      'This meant that...',
                      'On the other hand...',
                      'Overall, I mostly...',
                    ]
                  : [
                      'For example...',
                      'This meant that...',
                      'As a result...',
                      'Furthermore...',
                      'Therefore...',
                    ]);

            const taskScaf = task.scaffolding || {};
            const structureStrip = Array.isArray(taskScaf.structure_strip) ? taskScaf.structure_strip : [];
            const sentenceStarters =
              Array.isArray(taskScaf.sentence_starters) && taskScaf.sentence_starters.length > 0
                ? taskScaf.sentence_starters
                : Array.isArray(task.sentence_starters) && task.sentence_starters.length > 0
                  ? task.sentence_starters
                  : typeof task.starter === 'string' && task.starter.trim()
                    ? [task.starter.trim()]
                    : [];
            const wordBank =
              Array.isArray(taskScaf.word_bank) && taskScaf.word_bank.length > 0
                ? taskScaf.word_bank
                : Array.isArray(taskScaf.vocab_bank) && taskScaf.vocab_bank.length > 0
                  ? taskScaf.vocab_bank
                  : Array.isArray(task.word_bank) && task.word_bank.length > 0
                    ? task.word_bank
                    : Array.isArray(task.key_terms) && task.key_terms.length > 0
                      ? task.key_terms
                      : Array.isArray(lesson?.vocab) && lesson.vocab.length > 0
                        ? lesson.vocab
                            .map((v) => (typeof v === 'object' ? v.term : v))
                            .filter(Boolean)
                        : [];
            const criteria = Array.isArray(taskScaf.evaluative_criteria) ? taskScaf.evaluative_criteria : [];
            const stimulusList =
              Array.isArray(task.stimulus) && task.stimulus.length > 0
                ? task.stimulus
                : extractEmbeddedStimulusBullets(questionPrompt) || [];

            let stimulusHtml = '';
            if (stimulusList.length > 0 && !lesson.workbook_recto) {
              const isInterpStimulus = stimulusList.some((st) => /^Interpretation\s*[12]\b/i.test(String(st).trim()));
              const isSourceStimulus = !isInterpStimulus && stimulusList.some((st) => /^Source\s*[A-E]\b/i.test(String(st).trim()));
              const isPureInterpDiff =
                isInterpStimulus &&
                /\bdiffer\b/i.test(questionPrompt) &&
                !/\bwhy\b|\breason\b/i.test(questionPrompt);
              const stimHeader = isInterpStimulus
                ? 'Historical Interpretations for This Enquiry:'
                : isSourceStimulus
                  ? 'Primary Sources for This Enquiry:'
                  : isLocalKs3 || isLocalKs2
                    ? 'Suggested Ideas from This Enquiry:'
                    : 'You may use the following in your answer:';
              const stimFooter = isPureInterpDiff
                ? 'Support your comparison with specific details from both interpretations.'
                : isInterpStimulus
                  ? 'Support your answer using details from both interpretations and your own knowledge from the lesson.'
                  : isSourceStimulus
                    ? 'Support your answer using details from the sources and your own knowledge from the lesson.'
                    : isLocalKs3 || isLocalKs2
                      ? 'Use these ideas alongside specific evidence from the lesson.'
                      : 'You must also use information of your own.';
              if (isLocalKs3 && !isInterpStimulus && !isSourceStimulus) {
                stimulusHtml = `
                  <details class="ks3-factor-ideas-drawer" style="background: #f8fafc; border: 1px solid #cbd5e1; border-left: 3.5px solid #0284c7; border-radius: 6px; padding: 7px 12px; margin: 0 0 10px 0; font-size: 0.85rem; color: #0c4a6e;">
                    <summary style="cursor: pointer; font-weight: 700; color: #0369a1; font-size: 0.8rem; display: flex; align-items: center; gap: 6px; user-select: none;">
                      <i class="fa-regular fa-lightbulb" style="color: #0284c7;"></i>
                      <span>Need Factor Ideas? <span style="font-weight: 500; color: #64748b;">(Optional — choose any factors from your lesson notes)</span></span>
                    </summary>
                    <ul style="margin: 8px 0 2px 0; padding-left: 20px; line-height: 1.5; color: #1e293b;">
                      ${stimulusList.map((st) => `<li style="margin-bottom: 3px;">${formatBold ? formatBold(st) : st}</li>`).join('')}
                    </ul>
                  </details>
                `;
              } else {
                stimulusHtml = `
                  <div class="edexcel-stimulus-bullet-box" style="background: #f8fafc; border: 1.5px solid #cbd5e1; border-left: 4px solid #0284c7; border-radius: 6px; padding: 10px 14px; margin: 0 0 12px 0; font-size: 0.88rem; color: #0c4a6e;">
                    <strong style="text-transform: uppercase; font-size: 0.74rem; letter-spacing: 0.5px; color: #0284c7; display: block; margin-bottom: 5px;"><i class="fa-solid ${isInterpStimulus || isSourceStimulus ? 'fa-scroll' : 'fa-list-check'}" style="margin-right: 5px;"></i> ${stimHeader}</strong>
                    <ul style="margin: 0; padding-left: 20px; line-height: 1.5;">
                      ${stimulusList.map((st) => `<li style="margin-bottom: ${isInterpStimulus || isSourceStimulus ? '6px' : '2px'};">${formatBold ? formatBold(st) : st}</li>`).join('')}
                    </ul>
                    <span style="display: block; font-size: 0.78rem; font-style: italic; color: #64748b; margin-top: 4px;">${stimFooter}</span>
                  </div>
                `;
              }
            }

            let peelHtml = '';
            if (hints.length > 0) {
              const isNarrative = task.type === 'narrative_account';
              const ks2Colors = [
                { letter: '1', label: 'Clue 1', bg: '#eff6ff', border: '#93c5fd', text: '#1e40af' },
                { letter: '2', label: 'Clue 2', bg: '#f0fdf4', border: '#86efac', text: '#166534' },
                { letter: '3', label: 'Clue 3', bg: '#fefce8', border: '#fde047', text: '#854d0e' },
                { letter: '4', label: 'Clue 4', bg: '#faf5ff', border: '#d8b4fe', text: '#6b21a8' },
              ];
              const peelColors = [
                { letter: 'P', label: 'Point', bg: '#eff6ff', border: '#93c5fd', text: '#1e40af' },
                {
                  letter: 'E',
                  label: 'Evidence',
                  bg: '#f0fdf4',
                  border: '#86efac',
                  text: '#166534',
                },
                {
                  letter: 'E',
                  label: 'Explanation',
                  bg: '#fefce8',
                  border: '#fde047',
                  text: '#854d0e',
                },
                { letter: 'L', label: 'Link', bg: '#faf5ff', border: '#d8b4fe', text: '#6b21a8' },
              ];
              const narrativeColors = [
                {
                  letter: '1',
                  label: 'Beginning (Trigger)',
                  bg: '#eff6ff',
                  border: '#93c5fd',
                  text: '#1e40af',
                },
                {
                  letter: '2',
                  label: 'Middle (Development)',
                  bg: '#fffbeb',
                  border: '#fcd34d',
                  text: '#b45309',
                },
                {
                  letter: '3',
                  label: 'End (Outcome)',
                  bg: '#f0fdf4',
                  border: '#86efac',
                  text: '#166534',
                },
              ];
              const cfgList = isKs2 ? ks2Colors : isNarrative ? narrativeColors : peelColors;
              peelHtml = `
                <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(260px, 1fr)); gap: 10px;">
                  ${hints
                  .map((hint, hIdx) => {
                    const cfg = cfgList[hIdx % cfgList.length];
                    let cleanHint =
                      typeof hint === 'string'
                        ? hint
                        : hint.prompt || hint.text || hint.desc || '';
                    let label = typeof hint === 'object' && hint.label ? hint.label : cfg.label;
                    if (typeof hint === 'string' && typeof hint.match === 'function') {
                      const splitMatch = hint.match(
                        /^(Point|Evidence|Explanation|Link|Beginning|Middle|End)(?:\s*\([^)]*\))?:\s*(.*)/i,
                      );
                      if (splitMatch) {
                        label = isNarrative ? cfg.label : splitMatch[1];
                        cleanHint = splitMatch[2];
                      }
                    }
                    const spanFull = hints.length === 3 && hIdx === 2 ? ' grid-column: 1 / -1;' : '';
                    return `
                      <div style="background: ${cfg.bg}; border: 1.5px solid ${cfg.border}; border-radius: 6px; padding: 10px 12px; display: flex; flex-direction: column; gap: 4px;${spanFull}">
                        <div style="display: flex; align-items: center; gap: 6px; font-weight: 800; font-size: 0.82rem; color: ${cfg.text}; text-transform: uppercase;">
                          <span style="background: ${cfg.text}; color: #ffffff; width: 18px; height: 18px; border-radius: 4px; display: inline-flex; align-items: center; justify-content: center; font-size: 0.72rem;">${cfg.letter}</span>
                          ${label}
                        </div>
                        <div style="font-size: 0.88rem; color: #1e293b; line-height: 1.45;">
                          ${cleanHint}
                        </div>
                      </div>
                    `;
                  })
                  .join('')}
                </div>
              `;
            }

            let scaffoldingItemsHtml = '';

            // 1. KS3 Writing Target Banner & Partner Talk (Oracy Rehearsal)
            if (isLocalKs3 && structureStrip.length > 0) {
              const isNarrativeKs3 = task.type === 'narrative_account' || task.type === 'narrative_account_8m';
              const targetSummary = isEvaluativeKs3 && structureStrip.length === 3
                ? '<strong>Writing Target:</strong> Write <strong>1 Supporting Argument</strong> + <strong>1 Counter-Argument</strong> + a <strong>2–3 sentence Final Verdict</strong> (weigh both sides — no introduction needed).'
                : isNarrativeKs3
                  ? '<strong>Writing Target:</strong> Write <strong>3 short chronological paragraphs</strong> (Beginning &rarr; Turning Point &rarr; Outcome) using clear causal links.'
                  : isShortSingleParaKs3
                    ? '<strong>Writing Target:</strong> Write <strong>1 crisp analytical paragraph</strong> (Claim &rarr; Selected Evidence &rarr; Analytical Link).'
                    : structureStrip.length === 2
                      ? '<strong>Writing Target:</strong> Write <strong>2 analytical paragraphs</strong> (Claim &rarr; Selected Evidence &rarr; Analytical Link — no intro or conclusion).'
                      : '<strong>Writing Target:</strong> Structure your answer cleanly using specific evidence from the lesson.';
              scaffoldingItemsHtml += `
                <div style="background: #f0f9ff; border: 1px solid #bae6fd; border-left: 4px solid #0284c7; border-radius: 6px; padding: 8px 12px; font-size: 0.85rem; color: #0c4a6e; line-height: 1.45;">
                  <i class="fa-solid fa-bullseye" style="color: #0284c7; margin-right: 6px;"></i> ${targetSummary}
                </div>
              `;
            }

            // 2. Sentence Starters (Content-Neutral Analytical Stems — Visible First)
            if (sentenceStarters.length > 0) {
              scaffoldingItemsHtml += `
                <div style="background: #eff6ff; border: 1px solid #bfdbfe; border-radius: 6px; padding: 10px 14px;">
                  <strong style="display: block; font-size: 0.78rem; text-transform: uppercase; color: #1d4ed8; letter-spacing: 0.5px; margin-bottom: 6px;">
                    <i class="fa-solid fa-pen-fancy" style="margin-right: 6px;"></i> ${sentenceStarters.length === 1 ? 'Sentence Starter' : 'Sentence Starters'}
                  </strong>
                  <ul style="margin: 0; padding-left: 18px; font-size: 0.86rem; color: #1e40af; line-height: 1.55;">
                    ${sentenceStarters.map((s) => `<li style="margin-bottom: 4px;">${formatBold ? formatBold(s) : s}</li>`).join('')}
                  </ul>
                </div>
              `;
            }

            // 3. Analytical Connectives Bank (Tap to Cross Off)
            if (essayConnectives.length > 0 && !(isKs2 && sentenceStarters.length > 0)) {
              scaffoldingItemsHtml += `
                <div style="background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 6px; padding: 10px 14px;">
                  <div style="font-size: 0.78rem; font-weight: 700; color: #0369a1; text-transform: uppercase; margin-bottom: 8px; display: flex; align-items: center; gap: 6px;">
                    <i class="fa-solid fa-arrow-right-arrow-left"></i> ${isKs2 ? 'Helpful Sentence Starters:' : task.type === 'narrative_account' ? 'Chronological &amp; Causal Connectives:' : 'Analytical Connectives:'}
                  </div>
                  <div style="display: flex; flex-wrap: wrap; gap: 6px;">
                    ${essayConnectives.map((c) => `<span class="wb-interactive-chip" data-action="toggle-wb-chip" role="button" tabindex="0" title="Tap to cross off once used" style="background: #ffffff; border: 1px solid #bfdbfe; color: #1e40af; padding: 3px 10px; border-radius: 12px; font-size: 0.8rem; font-weight: 600;">${c}</span>`).join('')}
                  </div>
                </div>
              `;
            }

            // 4. Optional Auto-Collapsed Paragraph Clue Drawers (We Do -> You Do: Teacher/Pupil Unpacks One Only)
            if (structureStrip.length > 0) {
              const stripHeading = isLocalKs2
                ? 'Historian Paragraph Plan'
                : 'Optional Paragraph Clues <span style="font-weight: 500; text-transform: none; letter-spacing: 0; color: #64748b;">(Collapsed by default &mdash; click one to unpack if needed)</span>';
              scaffoldingItemsHtml += `
                <div>
                  <div style="font-size: 0.78rem; font-weight: 800; text-transform: uppercase; color: #0284c7; letter-spacing: 0.5px; margin-bottom: 8px; display: flex; align-items: center; gap: 6px; flex-wrap: wrap;">
                    <i class="fa-solid fa-layer-group"></i> <span>${stripHeading}</span>
                  </div>
                  <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 9px; align-items: start;">
                    ${structureStrip
                  .map((step, sIdx) => {
                    let colLabel = '';
                    let bodyText = '';
                    let stepStarter = '';
                    if (typeof step === 'object' && step !== null) {
                      colLabel = String(step.col || step.label || step.step || '').replace(/^\*\*|\*\*$/g, '').trim();
                      bodyText = String(step.prompt || step.text || '').trim();
                      stepStarter = String(step.starter || '').trim();
                    } else {
                      const rawStr = String(step || '').trim();
                      const boldLead = rawStr.match(/^\*\*([^*]+)\*\*\s*(?:[:—–-]\s*)?([\s\S]*)$/);
                      const colonLead = !boldLead ? rawStr.match(/^([^:]{3,65}):\s+([\s\S]+)$/) : null;
                      const dashLead = !boldLead && !colonLead ? rawStr.match(/^([^—–]{3,65})\s+[—–]\s+([\s\S]+)$/) : null;
                      const m = boldLead || colonLead || dashLead;
                      if (m) {
                        colLabel = m[1].trim();
                        bodyText = m[2].trim();
                      } else {
                        colLabel = `Step ${sIdx + 1}`;
                        bodyText = rawStr;
                      }
                    }
                    const isVerdictStep = /verdict|judg(?:e)?ment|conclusion/i.test(colLabel);
                    const isDisagreeStep = /disagree|against|counter|other\s+hand|view\s*2|interpretation\s*2|source\s*[bd]/i.test(colLabel);
                    const accentColor = isVerdictStep
                      ? '#7c3aed'
                      : isDisagreeStep
                        ? '#d97706'
                        : sIdx === 0
                          ? '#0284c7'
                          : sIdx === 1
                            ? '#059669'
                            : '#0284c7';
                    const bgTint = isVerdictStep ? '#faf5ff' : '#ffffff';
                    if (isLocalKs3) {
                      return `
                        <details class="ks3-clue-step-drawer" style="background: ${bgTint}; border: 1px solid #cbd5e1; border-left: 4px solid ${accentColor}; border-radius: 6px; padding: 8px 11px; font-size: 0.85rem; color: #1e293b; line-height: 1.5;">
                          <summary style="cursor: pointer; font-size: 0.76rem; font-weight: 800; text-transform: uppercase; color: ${accentColor}; letter-spacing: 0.3px; user-select: none; list-style: none; display: flex; align-items: center; justify-content: space-between; gap: 6px;">
                            <span>${formatBold ? formatBold(colLabel) : colLabel}</span>
                            <span style="font-size: 0.7rem; font-weight: 600; text-transform: none; color: #64748b; white-space: nowrap;">Unpack &#9662;</span>
                          </summary>
                          <div style="margin-top: 8px; padding-top: 7px; border-top: 1px dashed #e2e8f0; color: #334155;">
                            ${formatBold ? formatBold(bodyText) : bodyText}
                          </div>
                          ${stepStarter ? `<div style="font-size: 0.79rem; font-style: italic; color: #475569; border-top: 1px dashed #cbd5e1; padding-top: 5px; margin-top: 6px;">&ldquo;${formatBold ? formatBold(stepStarter) : stepStarter}&rdquo;</div>` : ''}
                        </details>
                      `;
                    }
                    return `
                        <div style="background: ${bgTint}; border: 1px solid #cbd5e1; border-left: 4px solid ${accentColor}; border-radius: 6px; padding: 10px 12px; font-size: 0.86rem; color: #1e293b; line-height: 1.5; display: flex; flex-direction: column; justify-content: space-between; gap: 5px;">
                          <div>
                            ${colLabel ? `<div style="font-size: 0.75rem; font-weight: 800; text-transform: uppercase; color: ${accentColor}; letter-spacing: 0.3px; margin-bottom: 4px;">${formatBold ? formatBold(colLabel) : colLabel}</div>` : ''}
                            <div>${formatBold ? formatBold(bodyText) : bodyText}</div>
                          </div>
                          ${stepStarter ? `<div style="font-size: 0.79rem; font-style: italic; color: #475569; border-top: 1px dashed #cbd5e1; padding-top: 5px; margin-top: 2px;">&ldquo;${formatBold ? formatBold(stepStarter) : stepStarter}&rdquo;</div>` : ''}
                        </div>
                      `;
                  })
                  .join('')}
                  </div>
                </div>
              `;
            } else if (peelHtml) {
              scaffoldingItemsHtml += `
                <div>
                  <div style="font-size: 0.78rem; font-weight: 800; text-transform: uppercase; color: #0284c7; letter-spacing: 0.5px; margin-bottom: 8px; display: flex; align-items: center; gap: 6px;">
                    <i class="fa-solid fa-layer-group"></i> ${isKs2 ? 'Historian Writing Scaffolds' : task.type === 'narrative_account' ? 'Chronological Narrative Sequence (Beginning, Middle, End)' : isLocalKs3 ? 'Analytical Writing Steps' : 'PEEL Analytical Writing Steps'}
                  </div>
                  ${peelHtml}
                </div>
              `;
            }

            // 5. Evaluative Criteria & Evidence Checklist (if present)
            if (criteria.length > 0) {
              scaffoldingItemsHtml += `
                <div style="background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 6px; padding: 10px 14px;">
                  <strong style="display: block; font-size: 0.78rem; text-transform: uppercase; color: #475569; letter-spacing: 0.5px; margin-bottom: 6px;">
                    <i class="fa-solid fa-scale-balanced" style="color: #0284c7; margin-right: 6px;"></i> Evaluative Criteria &amp; Evidence Checklist
                  </strong>
                  <ul style="margin: 0; padding-left: 18px; font-size: 0.85rem; color: #334155; line-height: 1.5;">
                    ${criteria.map((c) => `<li style="margin-bottom: 4px;">${formatBold ? formatBold(c) : c}</li>`).join('')}
                  </ul>
                </div>
              `;
            }

            const ks3TaskUid = `ks3_ext_${String(lesson.id || currentIndex).replace(/[^a-zA-Z0-9_-]/g, '_')}_${tIdx}`;
            const rawTaskHdr = String(task.tariff || task.title || task.topic || '');
            const parsedTaskMinsMatch = rawTaskHdr.match(/(\d+)\s*mins?/i);
            const ks3TaskTargetMins = Number(task.mins) > 0
              ? Number(task.mins)
              : parsedTaskMinsMatch
                ? Math.max(1, parseInt(parsedTaskMinsMatch[1], 10))
                : isKs2
                  ? 6
                  : task.type === 'narrative_account' || task.type === 'narrative_account_8m'
                    ? 12
                    : /consequence|short|1\s*paragraph/i.test(rawTaskHdr)
                      ? 5
                      : 12;

            let rectoProjectorExtract = '';
            if (lesson.workbook_recto) {
              const wr = lesson.workbook_recto;
              if (wr.sourceTask?.extract) {
                rectoProjectorExtract = `<div class="proj-pane proj-pane-source"><div class="proj-pane-header"><span class="proj-badge proj-badge-source">${wr.sourceTask.badge || 'Primary Record'}</span><span class="proj-prov">${wr.sourceTask.attribution || ''}</span></div><div class="proj-pane-body">${wr.sourceTask.extract}</div></div>`;
              } else if (wr.interp1 && wr.interp2) {
                rectoProjectorExtract = `<div class="proj-pair-grid"><div class="proj-pane proj-pane-interp"><div class="proj-pane-header"><span class="proj-badge proj-badge-interp">${wr.interp1.label || 'Interpretation 1'}</span><span class="proj-prov">${wr.interp1.author || ''}</span></div><div class="proj-pane-body">${wr.interp1.extract || ''}</div></div><div class="proj-pane proj-pane-interp"><div class="proj-pane-header"><span class="proj-badge proj-badge-interp">${wr.interp2.label || 'Interpretation 2'}</span><span class="proj-prov">${wr.interp2.author || ''}</span></div><div class="proj-pane-body">${wr.interp2.extract || ''}</div></div></div>`;
              }
            }

            const projOracyHtml =
              isLocalKs3 && taskScaf.oracy_prompt
                ? (() => {
                    const rawOracy = String(taskScaf.oracy_prompt || '').trim();
                    const om = rawOracy.match(/^Partner\s+Talk\s*(?:\(([^)]+)\))?\s*[:—–-]\s*([\s\S]+)$/i);
                    const oLabel = om && om[1] ? `Partner Talk (${om[1].trim()}) — Rehearse Aloud:` : 'Partner Talk (Rehearse Aloud):';
                    const oBody = om ? om[2].trim() : rawOracy;
                    return `<div style="background: #f0fdf4; border: 1px solid #bbf7d0; border-left: 4px solid #15803d; border-radius: 6px; padding: 8px 12px; font-size: 0.94rem; color: #14532d; line-height: 1.45; display: flex; align-items: flex-start; gap: 8px;"><i class="fa-solid fa-comments" style="color: #15803d; margin-top: 3px; flex-shrink: 0;"></i><div><strong>${oLabel}</strong> ${formatBold ? formatBold(oBody) : oBody}</div></div>`;
                  })()
                : '';
            const projStarterHtml = `${projOracyHtml}${scaffoldingItemsHtml}`;
            const rawProjModelBox = buildKs3ModelBoxHtml(
              `ks3-proj-model-${ks3TaskUid}`,
              task,
              modelAnswer,
              isLocalKs3,
            );
            const projModelHtml = rawProjModelBox
              ? rawProjModelBox.replace('display: none; margin-top: 8px;', 'display: block; margin-top: 0; border: none; padding: 0; background: transparent;')
              : '';

            registerUnifiedExamQuestion(ks3TaskUid, {
              id: ks3TaskUid,
              qCode: `Task ${tIdx + 1}`,
              type: taskTitle,
              marks: 8,
              marksDisplay: isKs2 ? 'Historian Challenge' : badgeText.replace(/&bull;/g, '•'),
              targetMins: ks3TaskTargetMins,
              inWorkbook: true,
              mockTitle: exerciseBookOn ? 'Exercise Book Task' : (isKs2 ? 'In Pupil Workbook' : 'In Printed Workbook'),
              questionText: questionPrompt || taskTitle,
              stimulus: stimulusList || [],
              starterHtml: projStarterHtml,
              wordBank: wordBank || [],
              modelAnswerHtml: projModelHtml,
              sourceExtract: rectoProjectorExtract,
              projectorFooter: isKs2
                ? 'Key Stage 2 History &bull; Historian Writing Challenge &bull; HistoryStep'
                : 'Key Stage 3 History &bull; Enquiry Writing &bull; HistoryStep',
            });

            const wbTitleLabel = isKs2
              ? 'Historian Word Bank'
              : isLocalKs3
                ? 'Core Disciplinary Vocabulary Bank'
                : 'GCSE Key Vocabulary Bank';
            const ks3WbBtnHtml =
              wordBank.length > 0
                ? `<button type="button" class="btn btn-pedagogy btn-pedagogy-sm" data-action="toggle-element" data-target-id="ks3-wb-${ks3TaskUid}" style="background: #f0fdfa; color: #0f766e; border: 1px solid #99f6e4; font-weight: 700; display: inline-flex; align-items: center; gap: 6px;"><i class="fa-solid fa-tags" style="color: #0d9488;"></i> Word Bank <i class="fa-solid fa-chevron-down wb-dd-chevron" style="font-size: 0.68rem; opacity: 0.75;"></i></button>`
                : '';
            const ks3ScafBtnLabel = isKs2 ? 'Starter &amp; Clues' : 'Starters &amp; Plan';
            const ks3ScafBtnHtml = scaffoldingItemsHtml
              ? `<button type="button" class="btn btn-pedagogy btn-pedagogy-sm" data-action="toggle-element" data-target-id="ks3-scaf-${ks3TaskUid}" style="background: #f1f5f9; color: #1e3a8a; border: 1px solid #cbd5e1; font-weight: 600; display: inline-flex; align-items: center; gap: 6px;"><i class="fa-solid fa-wand-magic-sparkles" style="color: #2563eb;"></i> ${ks3ScafBtnLabel} <i class="fa-solid fa-chevron-down wb-dd-chevron" style="font-size: 0.68rem; opacity: 0.75;"></i></button>`
              : '';

            const ks3WbDrawerHtml =
              wordBank.length > 0
                ? `<div id="ks3-wb-${ks3TaskUid}" class="scaffold-box" style="display: none; background: #f8fafc; border: 1.5px solid #99f6e4; border-radius: 8px; padding: 11px 14px; margin-top: 8px;">
                    <div style="display: flex; flex-wrap: wrap; gap: 6px; align-items: baseline; margin-bottom: 6px;">
                      <span style="font-size: 0.78rem; font-weight: 800; color: #0f766e; text-transform: uppercase;">${wbTitleLabel}:</span>
                      <span style="font-size: 0.72rem; font-weight: 600; color: #64748b;">Tap word to cross off &bull; <i class="fa-solid fa-volume-high" style="color: #0d9488;"></i> to hear</span>
                    </div>
                    <div style="display: flex; flex-wrap: wrap; gap: 6px; align-items: center;">
                      ${wordBank.map((w) => renderSpeakableVocabChipHTML(w, lesson)).join('')}
                    </div>
                  </div>`
                : '';

            const ks3ScafDrawerHtml = scaffoldingItemsHtml
              ? `<div id="ks3-scaf-${ks3TaskUid}" class="scaffold-box" style="display: none; background: #f8fafc; border: 1.5px solid #93c5fd; border-radius: 8px; padding: 14px; margin-top: 8px;">
                  <div style="display: flex; flex-direction: column; gap: 12px;">
                    ${scaffoldingItemsHtml}
                  </div>
                </div>`
              : '';

            const ks3ModelBtnLabel = 'Reveal Answer';

            const ks3ModelBtnHtml = modelAnswer
              ? `<button type="button" class="btn btn-pedagogy btn-pedagogy-sm btn-pedagogy-model" data-action="toggle-element" data-target-id="ks3-model-${ks3TaskUid}" title="Reveal Model Answer" style="background: #f0fdf4; color: #166534; border: 1.5px solid #86efac; font-weight: 700; display: inline-flex; align-items: center; gap: 6px;"><i class="fa-solid fa-eye" style="color: #16a34a;"></i> ${ks3ModelBtnLabel}</button>`
              : '';

            const ks3TimerProjBtnsHtml = `
              <button type="button" onclick="window.toggleExamCardTimer('${ks3TaskUid}', ${ks3TaskTargetMins})" style="background: #eff6ff; color: #1d4ed8; border: 1.5px solid #bfdbfe; padding: 5px 10px; border-radius: 7px; font-weight: 700; font-size: 0.8rem; cursor: pointer; display: inline-flex; align-items: center; gap: 5px;">
                <i class="fa-regular fa-clock" style="color: #2563eb;"></i> Timer (${ks3TaskTargetMins}m)
              </button>
              <button type="button" onclick="window.openExamCardProjector('${ks3TaskUid}')" style="background: #f8fafc; color: #0f172a; border: 1.5px solid #cbd5e1; padding: 5px 10px; border-radius: 7px; font-weight: 700; font-size: 0.8rem; cursor: pointer; display: inline-flex; align-items: center; gap: 5px;">
                <i class="fa-solid fa-expand" style="color: #475569;"></i> Projector
              </button>
            `;

            const ks3ModelDrawerHtml = buildKs3ModelBoxHtml(`ks3-model-${ks3TaskUid}`, task, modelAnswer, isLocalKs3);

            const ks3OracyBarHtml =
              isLocalKs3 && taskScaf.oracy_prompt
                ? (() => {
                    const rawOracy = String(taskScaf.oracy_prompt || '').trim();
                    const om = rawOracy.match(/^Partner\s+Talk\s*(?:\(([^)]+)\))?\s*[:—–-]\s*([\s\S]+)$/i);
                    const oLabel = om && om[1] ? `Partner Talk (${om[1].trim()}) — Rehearse Aloud:` : 'Partner Talk (Rehearse Aloud):';
                    const oBody = om ? om[2].trim() : rawOracy;
                    return `<div class="ks3-oracy-rehearsal-bar" style="background: #f0fdf4; border: 1px solid #bbf7d0; border-left: 4px solid #15803d; border-radius: 6px; padding: 8px 12px; margin-bottom: 10px; font-size: 0.85rem; color: #14532d; line-height: 1.45; display: flex; align-items: flex-start; gap: 8px;">
                    <i class="fa-solid fa-comments" style="color: #15803d; margin-top: 2px; flex-shrink: 0;"></i>
                    <div><strong>${oLabel}</strong> ${formatBold ? formatBold(oBody) : oBody}</div>
                  </div>`;
                  })()
                : '';

            htmlTasks += `
              <div class="task-box extended-writing-task-card" style="margin-bottom: 2px; background: #ffffff;">
                ${stimulusHtml}

                <div class="peel-scaffolding-drawer no-print">
                  ${ks3OracyBarHtml}
                  <div class="wb-unified-control-bar" style="display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 8px; padding-top: 2px;">
                    <div style="display: flex; align-items: center; flex-wrap: wrap; gap: 7px;">
                      ${ks3WbBtnHtml}
                      ${ks3ScafBtnHtml}
                    </div>
                    <div style="display: flex; align-items: center; flex-wrap: wrap; gap: 7px; margin-left: auto;">
                      ${ks3ModelBtnHtml}
                      ${ks3TimerProjBtnsHtml}
                    </div>
                  </div>
                  ${ks3WbDrawerHtml}
                  ${ks3ScafDrawerHtml}
                  ${renderInlineTaskTimerBarHTML(ks3TaskUid, ks3TaskTargetMins)}
                  ${ks3ModelDrawerHtml}
                </div>
              </div>
            `;
            return;
          }
          let rawQText = typeof task === 'string' ? task : task.question || task.text || '';
          let cleaned = rawQText.replace(/^(Enquiry:|Q\d+:|Task \d+:|Question \d+[a-z]?:)\s*/i, '');
          let qText = typeof formatBold !== 'undefined' ? formatBold(cleaned) : cleaned;
          let clueParaMatch = qText.match(/\((P|Para\s*)(\d+)\)$/i);
          let clueBtn = '';
          if (clueParaMatch) {
            clueBtn = `<button class="btn btn-pedagogy btn-pedagogy-sm btn-pedagogy-clue" title="Find Evidence" data-action="scroll-to-para" data-target="para-${clueParaMatch[2]}"><i class="fa-solid fa-magnifying-glass"></i> Find Evidence</button>`;
          }
          const fallbackUid = `fb_task_${String(lesson.id || currentIndex).replace(/[^a-zA-Z0-9_-]/g, '_')}_${tIdx}`;
          const fallbackMins = 5;
          const fbStarterParts = [
            task.starter ? `<div><strong>Sentence Starter:</strong> &ldquo;${formatBold ? formatBold(task.starter) : task.starter}&rdquo;</div>` : '',
            task.clue ? `<div><strong>Clue:</strong> ${formatBold ? formatBold(task.clue) : task.clue}</div>` : '',
          ].filter(Boolean).join('');
          const fbRawModel = task.model || task.model_answer || task.answer || '';
          const fbProjModelBox = fbRawModel
            ? buildKs3ModelBoxHtml(`fb-proj-model-${fallbackUid}`, task, fbRawModel, isKs3).replace(
                'display: none; margin-top: 8px;',
                'display: block; margin-top: 0; border: none; padding: 0; background: transparent;',
              )
            : '';
          registerUnifiedExamQuestion(fallbackUid, {
            id: fallbackUid,
            qCode: `Task ${tIdx + 1}`,
            type: 'Enquiry Question',
            marks: 4,
            marksDisplay: exerciseBookOn ? 'Exercise Book Task' : 'Workbook Task',
            targetMins: fallbackMins,
            inWorkbook: true,
            mockTitle: exerciseBookOn ? 'Exercise Book Task' : 'In Printed Workbook',
            questionText: cleaned || `Task ${tIdx + 1}`,
            stimulus: [],
            starterHtml: fbStarterParts,
            modelAnswerHtml: fbProjModelBox,
            sourceExtract: '',
            projectorFooter: isKs2
              ? 'Key Stage 2 History &bull; Historian Task &bull; HistoryStep'
              : exerciseBookOn
                ? 'Key Stage 3 History &bull; Exercise Book Task &bull; HistoryStep'
                : 'Key Stage 3 History &bull; Workbook Task &bull; HistoryStep',
          });

          htmlTasks += `
            <div class="do-now-card" style="background: #ffffff; border: none; padding: 0; margin: 0;">
              <div class="wb-unified-control-bar no-print" style="display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 6px;">
                <div style="display: flex; align-items: center; flex-wrap: wrap; gap: 6px;">
                  ${clueBtn}
                  ${task.starter ? `<button class="btn btn-pedagogy btn-pedagogy-sm btn-pedagogy-starter" title="Sentence Starter" data-action="toggle-element" data-target-id="starter-${tIdx}"><i class="fa-solid fa-pen"></i> Sentence Starter</button>` : ''}
                  ${task.clue ? `<button class="btn btn-pedagogy btn-pedagogy-sm btn-pedagogy-clue" title="Clue" data-action="toggle-element" data-target-id="clue-${tIdx}"><i class="fa-solid fa-lightbulb"></i> Clue</button>` : ''}
                </div>
                <div style="display: flex; align-items: center; flex-wrap: wrap; gap: 6px; margin-left: auto;">
                  ${task.model || task.model_answer || task.answer ? `<button class="btn btn-pedagogy btn-pedagogy-sm btn-pedagogy-model" title="Reveal Answer" data-action="toggle-element" data-target-id="model-${tIdx}"><i class="fa-solid fa-eye"></i> Reveal Answer</button>` : ''}
                  <button type="button" onclick="window.toggleExamCardTimer('${fallbackUid}', ${fallbackMins})" style="background: #eff6ff; color: #1d4ed8; border: 1.5px solid #bfdbfe; padding: 5px 10px; border-radius: 7px; font-weight: 700; font-size: 0.8rem; cursor: pointer; display: inline-flex; align-items: center; gap: 5px;">
                    <i class="fa-regular fa-clock" style="color: #2563eb;"></i> Timer (${fallbackMins}m)
                  </button>
                  <button type="button" onclick="window.openExamCardProjector('${fallbackUid}')" style="background: #f8fafc; color: #0f172a; border: 1.5px solid #cbd5e1; padding: 5px 10px; border-radius: 7px; font-weight: 700; font-size: 0.8rem; cursor: pointer; display: inline-flex; align-items: center; gap: 5px;">
                    <i class="fa-solid fa-expand" style="color: #475569;"></i> Projector
                  </button>
                </div>
              </div>
              ${task.starter ? `<div id="starter-${tIdx}" class="scaffold-box starter-box" style="display:none; margin-top: 8px;"><strong>Sentence Starter:</strong> ${task.starter}</div>` : ''}
              ${task.clue ? `<div id="clue-${tIdx}" class="scaffold-box clue-box" style="display:none; margin-top: 8px;"><strong>Clue Hint:</strong> ${task.clue}</div>` : ''}
              ${renderInlineTaskTimerBarHTML(fallbackUid, fallbackMins)}
              ${task.model || task.model_answer || task.answer ? buildKs3ModelBoxHtml(`model-${tIdx}`, task, task.model || task.model_answer || task.answer, isKs3) : ''}
            </div>
          `;
          })();
          return htmlTasks;
        };

        lesson.tasks.forEach((task, tIdx) => {
          const bodyHtml = renderSingleKs3TaskBody(task, tIdx);
          const rawHeader = String(task.tariff || task.title || task.topic || '');
          const marksMatch =
            rawHeader.match(/(\d+)\s*marks?/i) ||
            String(task.question || task.text || '').match(/\[\s*(\d+)\s*marks?\s*\]/i);
          const minsMatch = rawHeader.match(/(\d+)\s*mins?/i);
          const resolvedMins = Number(task.mins) > 0 ? Number(task.mins) : minsMatch ? minsMatch[1] : null;
          const rawQLower = `${rawHeader} ${task.type || ''} ${task.question || task.text || ''}`.toLowerCase();
          const ks3SkillLabel =
            /describe\s+one\s+(?:key\s+)?feature/.test(rawQLower)
              ? 'Key Feature'
              : task.type === 'two_features' || /describe\s+two\s+(?:key\s+)?features?/.test(rawQLower)
                ? 'Two Key Features'
                : task.type === 'historical_interpretations' || /interpretations?\s*1\s*and\s*2|historiograph|clash\s+of\s+historians/.test(rawQLower)
                  ? 'Interpretations'
                  : /explain\s+one\s+way\s+in\s+which|different\s+from|similar\s+to/.test(rawQLower)
                    ? 'Historical Comparison'
                    : task.type === 'narrative_account' ||
                        task.type === 'narrative_account_8m' ||
                        /narrative\s+account/.test(rawQLower)
                      ? 'Narrative Account'
                : /how\s+far\s+do\s+you\s+agree|evaluative|capstone\s+verdict/.test(rawQLower)
                  ? 'Evaluative Judgement'
                  : /explain\s+the\s+importance|significance/.test(rawQLower)
                    ? 'Historical Importance'
                    : /explain\s+(?:one|two)\s+consequences?|consequence/.test(rawQLower)
                      ? 'Consequence'
                      : /useful|source\s+[a-z]|inference|forensic\s+source/.test(rawQLower)
                        ? 'Source Enquiry'
                        : task.type === 'two_sided_argument'
                          ? 'Evidence Balance'
                          : /explain\s+why|causation/.test(rawQLower)
                            ? 'Causal Explanation'
                            : 'Enquiry Writing';
          const isOptionalV2WriteUp = task.inWorkbook === false;
          const tariffTag = isKs2
            ? `Task ${tIdx + 1}`
            : isOptionalV2WriteUp
              ? `Optional Write-Up • ${ks3SkillLabel}`
              : lesson.workbook_recto
                ? `Part 2 • Extended Judgement`
                : isKs3 || !isGCSE
                  ? `Task ${tIdx + 1} • ${ks3SkillLabel}`
                  : marksMatch
                    ? `Task ${tIdx + 1} • ${marksMatch[1]}m`
                    : `Task ${tIdx + 1}`;
          const minsPillHtml = resolvedMins
            ? `<span class="wb-mins-pill"><i class="fa-regular fa-clock"></i> ${resolvedMins}m</span>`
            : '';
          const isBackOpenWritingPage = Boolean(
            taskAnchor &&
              wbPageNum &&
              taskAnchor.endPage &&
              Number(wbPageNum) > Number(taskAnchor.endPage),
          );
          const originShort = isKs2
            ? `Enquiry ${currentIndex + 1}${wbPageNum ? ` • p. ${wbPageNum}` : ''}`
            : exerciseBookOn
              ? isOptionalV2WriteUp
                ? 'Optional Write-Up'
                : 'Exercise Book'
              : isOptionalV2WriteUp
                ? `Optional Write-Up${wbPageNum ? ` • Open Notes p. ${wbPageNum}` : ''}`
                : isBackOpenWritingPage
                  ? `Open Page • p. ${wbPageNum}`
                  : wbPageNum
                    ? `Workbook • p. ${wbPageNum}`
                    : 'Workbook';
          const stemPreview = cleanStemForStripSummary(
            task.question ||
              task.stem ||
              task.text ||
              task.prompt ||
              task.synthesis_prompt ||
              task.title ||
              task.topic ||
              `Workbook Activity ${tIdx + 1}`,
          );
          const openAttr = lesson.workbook_recto && lesson.tasks.length === 1 && !isOptionalV2WriteUp ? ' open' : '';

          htmlTasks += `
            <details class="wb-question-strip wb-thin-strip wb-strip-green"${openAttr}>
              <summary>
                <div class="wb-strip-left">
                  <span class="wb-origin-pill wb-origin-green" title="${exerciseBookOn ? 'Complete in exercise book' : isBackOpenWritingPage ? `Write on Open Response Page ${wbPageNum} at the back of the Pupil Workbook (or in your exercise book)` : isWorkbookTask ? 'Printed in Pupil Workbook' : 'Workbook Activity'}">
                    <i class="fa-solid fa-book-open"></i> ${originShort}
                  </span>
                  <span class="wb-tariff-pill">${tariffTag}</span>
                  <span class="wb-stem-preview wb-strip-stem">${stemPreview}</span>
                </div>
                <div class="wb-strip-right">
                  ${minsPillHtml}
                  <span class="wb-strip-toggle-txt">
                    <span class="wb-lbl-closed">Open</span><span class="wb-lbl-open">Close</span>
                    <i class="fa-solid fa-chevron-down wb-strip-caret"></i>
                  </span>
                </div>
              </summary>
              <div class="wb-strip-body">
                ${bodyHtml}
              </div>
            </details>
          `;
        });

        htmlTasks += `</div></div>`;
      }
    }

    if (lesson.essay_planning) {
      const ep = lesson.essay_planning;
      const epTaskAnchor = getWorkbookTaskAnchor(unitId, lesson, currentIndex);
      const epSubtitle = isKs3
        ? ep.subtitle ||
          (exerciseBookOn
            ? 'Key Stage 3 History &bull; Balanced Historical Judgement'
            : epTaskAnchor
              ? `Key Stage 3 History &bull; Workbook ${epTaskAnchor.taskSpread} &bull; Balanced Historical Judgement`
              : 'Key Stage 3 History &bull; Balanced Evaluative Essay Scaffold')
        : String(unitId || '').startsWith('aqa_')
          ? `${getCanonicalGcsePaperCode(unitId)} &bull; ${ep.marks || '16 Marks + 4 SPaG'}`
          : `Edexcel Paper 1 &bull; Section B (Q5/Q6) &bull; ${ep.marks || '16 Marks + 4 SPaG'}`;
      htmlHistorian += `
        <div class="phase-card essay-planning-card" style="margin-top: 30px; border: 2px solid #2563eb; border-radius: 10px; background: #ffffff; overflow: hidden; box-shadow: 0 4px 12px rgba(37, 99, 235, 0.08);">
          <div style="background: linear-gradient(135deg, #1e3a8a 0%, #1e40af 100%); color: #ffffff; padding: 14px 20px; display: flex; justify-content: space-between; align-items: center;">
            <div style="display: flex; align-items: center; gap: 10px;">
              <span style="font-size: 1.25rem;">⚖️</span>
              <div>
                <h3 style="margin: 0; font-size: 1.15rem; font-family: var(--font-display, 'Outfit', 'Inter', sans-serif); color: #ffffff;">${isKs3 ? (ep.heading || 'Milestone Essay Planning Matrix (Agree vs Counter-Arguments)') : '16-Mark Essay Planning Matrix (2&times;2)'}</h3>
                <span style="font-size: 0.75rem; color: #bfdbfe; text-transform: uppercase; font-weight: 700; letter-spacing: 0.5px;">${epSubtitle}</span>
              </div>
            </div>
            <span style="background: rgba(255, 255, 255, 0.2); color: #ffffff; font-size: 0.78rem; font-weight: 800; padding: 4px 10px; border-radius: 20px;">${isKs3 ? (ep.target_badge || 'Target: Greater Depth Judgement') : 'Target: Level 4 (13–16 Marks)'}</span>
          </div>

          <div style="padding: 20px;">
            <div style="background: #f8fafc; border-left: 4px solid #2563eb; border-radius: 0 6px 6px 0; padding: 12px 16px; margin-bottom: 18px;">
              <div style="font-size: 0.75rem; font-weight: 800; color: #64748b; text-transform: uppercase; letter-spacing: 0.5px; margin-bottom: 4px;">Statement to Evaluate:</div>
              <div style="font-size: 1.05rem; font-weight: 700; color: #0f172a; line-height: 1.4;">${ep.statement}</div>
              ${ep.stimulus && ep.stimulus.length > 0 ? `<div style="font-size: 0.85rem; color: #475569; margin-top: 6px;"><strong>Stimulus points provided:</strong> ${ep.stimulus.join(' &bull; ')} <em>(You must also use information of your own)</em></div>` : ''}
            </div>

            <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 16px; margin-bottom: 18px;">
              <div style="background: #f0fdf4; border: 1.5px solid #86efac; border-radius: 8px; padding: 16px;">
                <div style="display: flex; align-items: center; gap: 8px; margin-bottom: 10px; border-bottom: 1.5px solid #bbf7d0; padding-bottom: 8px;">
                  <span style="background: #16a34a; color: white; width: 22px; height: 22px; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-size: 0.75rem; font-weight: 900;">✓</span>
                  <strong style="color: #166534; font-size: 0.92rem; text-transform: uppercase; letter-spacing: 0.5px;">Factors Supporting Statement (Agree)</strong>
                </div>
                <ul style="margin: 0; padding-left: 18px; color: #14532d; font-size: 0.9rem; line-height: 1.55;">
                  ${(ep.supporting_factors || []).map((f) => `<li style="margin-bottom: 8px;">${formatBold(f)}</li>`).join('')}
                </ul>
              </div>

              <div style="background: #eff6ff; border: 1.5px solid #93c5fd; border-radius: 8px; padding: 16px;">
                <div style="display: flex; align-items: center; gap: 8px; margin-bottom: 10px; border-bottom: 1.5px solid #bfdbfe; padding-bottom: 8px;">
                  <span style="background: #2563eb; color: white; width: 22px; height: 22px; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-size: 0.75rem; font-weight: 900;">⇄</span>
                  <strong style="color: #1e40af; font-size: 0.92rem; text-transform: uppercase; letter-spacing: 0.5px;">Counter-Factors / Other Factors (Disagree)</strong>
                </div>
                <ul style="margin: 0; padding-left: 18px; color: #1e3a8a; font-size: 0.9rem; line-height: 1.55;">
                  ${(ep.counter_factors || []).map((f) => `<li style="margin-bottom: 8px;">${formatBold(f)}</li>`).join('')}
                </ul>
              </div>
            </div>

            ${ep.criteria_prompt
          ? `
            <div style="background: #fffbeb; border: 1.5px solid #fde68a; border-radius: 8px; padding: 12px 16px; margin-bottom: 16px;">
              <div style="display: flex; align-items: center; gap: 8px; margin-bottom: 4px;">
                <span style="color: #b45309; font-weight: bold;">⚖️</span>
                <strong style="color: #92400e; font-size: 0.88rem; text-transform: uppercase; letter-spacing: 0.5px;">${isKs3 ? 'Greater Depth Judgement Criteria:' : 'Level 4 Evaluative Judgment Criteria:'}</strong>
              </div>
              <p style="margin: 0; font-size: 0.9rem; color: #78350f; line-height: 1.5; font-style: italic;">
                ${formatBold(ep.criteria_prompt)}
              </p>
            </div>`
          : ''
        }

            <div class="laptop-only-response-box">
              <label style="display: block; font-size: 0.85rem; font-weight: 700; color: #475569; margin-bottom: 6px;">
                <i class="fa-solid fa-pen-to-square"></i> Student Planning Scratchpad (Prioritise your factor hierarchy &amp; concluding judgement):
              </label>
              <textarea class="student-answer-input" placeholder="Jot down your 3 paragraph themes (1 agree, 2 other factors) and your overall criteria-based verdict here..." style="min-height: 80px; width: 100%; box-sizing: border-box;"></textarea>
            </div>
          </div>
        </div>
      `;
    }
  return { htmlTasks, htmlHistorian };
}
