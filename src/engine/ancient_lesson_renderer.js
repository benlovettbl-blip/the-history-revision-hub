/**
 * src/engine/ancient_lesson_renderer.js
 *
 * Dedicated Classical Lesson Engine for Cambridge OCR GCSE (9–1) Ancient History (J198).
 *
 * Keeps 100% single-source-of-truth backend compatibility with Hub Studio Audio, Classroom Spotlight,
 * Living Timelines, 5-Ring Mind Maps, Vocab/Quiz Consolidate Station, and Printable Workbooks/Textbooks,
 * while liberating the Ancient History classroom experience from Edexcel's layout constraints:
 *  - Interleaved "Story Beat ↔ Inline Ancient Witness / Prescribed Set Source" stations (zero bottom-pile duplication)
 *  - Anti-Scroll-Fatigue 100–160w Modern-English Exam-Cut Extracts + Scene-Tabbed Full Set Text Modal
 *  - Interactive 3D Flip Coin (Obverse ↔ Reverse) & Relief Hotspot Lab with "Test Me Cold" exam drill
 *  - Tap-to-Hear Classical Pronunciation Bar + 60-Second 5-Mark SPaG Spelling Sprint
 *  - "Myth vs The Archaeologist's Spade" & "Hollywood vs History" dual-lens cards
 *  - OCR J198 Exam Station with Green-Only "Direct Quote" WAGOLL Highlighting (+ optional AO1/AO2/AO3 toggle)
 *    and Live Examiner Reductive-Trap Detector ("wasn't there", "bestseller", "armchair historian", "gaslighter").
 */

import { getAssetUrl } from './assets.js';
import { renderAudioPlaybackBar } from './speech.js';
import { renderColdOpenLede } from './cold_open_engine.js';
// Classroom Spotlight modal removed; Desk-Locator remains in Hero/Resources.
import { renderGcseDoNowPanelHTML, initGcseDoNowEngine } from './gcse_donow_engine.js';
import { renderConsolidateStationHTML, initConsolidateStation } from './lesson_consolidate_station.js';
import { isStaffModeActive } from '../data/unit_resources_catalog.js';
import { openUnifiedTeacherGuidance } from './teacher_guidance_modal.js';
import {
  openPrescribedSourcesVaultModal,
  highlightGreenQuotesHtml,
} from '../ocr_prescribed_sources_vault.js';
import { openOcrAncientAtlasModal } from '../ocr_ancient_atlas.js';
import { initLaptopModeForLesson } from './laptop_mode.js';
import './lesson_chrome_v2.css';
import { initLessonChromeV2 } from './lesson_chrome_v2.js';
import { getIconicLessonVisuals } from '../data/iconic_lesson_visuals.js';
import {
  getSourceTourForAsset,
  isSolemnTour,
  isUnitSourceToursLoaded,
  preloadUnitSourceTours,
  openSourceTour,
} from './source_tour_engine.js';
import {
  renderVisualOrganiserDrawerHTML,
  bindVisualOrganiser,
} from './visual_organiser_engine.js';
import { initLessonExamPractice } from './lesson_exam_practice_panel.js';
import { ensureOcrMockBank, isOcrMockBankLoaded } from './mock_exam_bank_data.js';
import { renderStage5ExamSection } from './stage5_exam_renderer.js';
import { findMuseumExhibitByImage } from '../data/unit_relics.js';
import { renderLessonMuseumFieldFindHTML } from './museum_archive.js';

export const OCR_GCSE_CANONICAL_UNITS = [
  'ocr_persian_empire',
  'ocr_alexander',
  'ocr_foundations_of_rome',
  'ocr_cleopatra',
];

export function isOcrAncientUnit(unitId, unitData = null) {
  const id = String(unitId || unitData?.id || '').trim();
  if (OCR_GCSE_CANONICAL_UNITS.includes(id) || id.startsWith('ocr_')) return true;
  return Boolean(unitData?.exam_board === 'OCR_J198' || unitData?.is_ocr_ancient);
}

function esc(str) {
  if (str == null) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function formatNarrativeProseHtml(rawText, vocabList = []) {
  if (!rawText) return '';
  const paragraphs = String(rawText)
    .replace(/<\/p>\s*<p[^>]*>/gi, '\n\n')
    .split(/\n\s*\n/)
    .map((p) => p.replace(/<\/?p[^>]*>/gi, '').trim())
    .filter(Boolean);

  return paragraphs
    .map((p, idx) => {
      // Strip pre-baked <span class="para-ref">[1.1]</span> wrappers and any outer <p> tags cleanly before escaping so raw tags never leak
      const cleanedP = p
        .replace(/<\/?p[^>]*>/gi, '')
        .replace(/<span\s+class=["']para-ref["'][^>]*>\s*(\[\d+\.\d+\])\s*<\/span>/gi, '$1')
        .replace(/`([^`]+)`/g, '$1');
      let html = esc(cleanedP)
        .replace(/\[(\d+\.\d+)\]/g, '<span class="ocr-para-pill">[$1]</span>')
        .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
        .replace(/\*([^*]+)\*/g, '<em>$1</em>');

      // Wrap matching vocab terms with subtle tap-to-hear pronunciation tooltip on first occurrence
      if (Array.isArray(vocabList)) {
        for (const v of vocabList) {
          const term = String(v?.term || '').trim();
          if (term.length < 4) continue;
          const escapedTerm = term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
          const rx = new RegExp(`(<[^>]+>)|\\b(${escapedTerm})\\b`, 'gi');
          let replacedOnce = false;
          html = html.replace(rx, (full, tagMatch, wordMatch) => {
            if (tagMatch || replacedOnce || !wordMatch) return full;
            replacedOnce = true;
            const safeSpeak = term.replace(/'/g, "\\'");
            const pron = v.pronunciation || v.phonetic || '';
            const tip = esc(`${pron ? `[${pron}] ` : ''}${v.definition || ''}`);
            return `<span class="ocr-inline-term" tabindex="0" title="${tip}" onclick="window.ocrSpeakTerm && window.ocrSpeakTerm('${safeSpeak}')">${wordMatch}<i class="fa-solid fa-volume-high ocr-term-audio-ico"></i></span>`;
          });
        }
      }
      return `<p class="ocr-beat-para" data-para-idx="${idx}">${html}</p>`;
    })
    .join('');
}

function ensureAncientLessonStyles() {
  if (typeof document === 'undefined' || document.getElementById('ocr-ancient-lesson-styles')) return;
  const st = document.createElement('style');
  st.id = 'ocr-ancient-lesson-styles';
  st.textContent = `
    .ocr-ancient-shell {
      max-width: 1120px;
      margin: 0 auto;
      padding: 16px 20px 96px 20px;
      box-sizing: border-box;
      font-family: 'Inter', system-ui, -apple-system, sans-serif;
      color: #0f172a;
    }
    .ocr-hero-card {
      background: linear-gradient(135deg, #2b0f06 0%, #5c1d0c 52%, #9a3412 100%);
      border-radius: 16px;
      padding: 22px 24px 18px 24px;
      color: #ffffff;
      box-shadow: 0 12px 28px rgba(67, 20, 7, 0.22);
      border: 1px solid rgba(253, 186, 116, 0.32);
      margin-bottom: 14px;
      position: relative;
      overflow: hidden;
    }
    .ocr-sticky-dock {
      position: sticky;
      top: 8px;
      z-index: 45;
      background: rgba(255, 255, 255, 0.96);
      backdrop-filter: blur(10px);
      border: 1.5px solid #fed7aa;
      border-radius: 12px;
      padding: 9px 14px;
      margin-bottom: 18px;
      box-shadow: 0 6px 18px rgba(15, 23, 42, 0.08);
      display: flex;
      align-items: center;
      justify-content: space-between;
      flex-wrap: wrap;
      gap: 8px;
    }
    .ocr-dock-btn {
      background: #fff7ed;
      color: #9a3412;
      border: 1px solid #fdba74;
      border-radius: 8px;
      padding: 6px 11px;
      font-size: 0.77rem;
      font-weight: 800;
      cursor: pointer;
      display: inline-flex;
      align-items: center;
      gap: 6px;
      transition: all 0.15s ease;
    }
    .ocr-dock-btn:hover {
      background: #ffedd5;
      border-color: #ea580c;
    }
    .ocr-dock-btn-primary {
      background: #9a3412;
      color: #ffffff;
      border-color: #7c2d12;
    }
    .ocr-dock-btn-primary:hover {
      background: #7c2d12;
    }
    .ocr-beat-station {
      background: #ffffff;
      border: 1.5px solid #e2e8f0;
      border-radius: 16px;
      padding: 20px 22px;
      margin-bottom: 20px;
      box-shadow: 0 4px 16px rgba(15, 23, 42, 0.04);
      scroll-margin-top: 78px;
    }
    .ocr-beat-grid {
      display: grid;
      grid-template-columns: minmax(0, 1.18fr) minmax(300px, 1fr);
      gap: 22px;
      align-items: start;
    }
    .ocr-beat-grid.is-reversed {
      grid-template-columns: minmax(300px, 1fr) minmax(0, 1.18fr);
    }
    .ocr-beat-grid.is-full-width {
      grid-template-columns: minmax(0, 1fr);
    }
    .ocr-beat-para {
      font-family: 'Lora', Georgia, serif;
      font-size: 1.04rem;
      line-height: 1.68;
      color: #1e293b;
      margin: 0 0 12px 0;
      hyphens: none;
    }
    .ocr-para-pill {
      font-family: 'Inter', sans-serif;
      font-size: 0.72rem;
      font-weight: 800;
      color: #9a3412;
      background: #fff7ed;
      border: 1px solid #fed7aa;
      border-radius: 5px;
      padding: 1px 6px;
      margin-right: 5px;
      vertical-align: baseline;
    }
    .ocr-inline-term {
      border-bottom: 1.5px dashed #d97706;
      cursor: pointer;
      color: #0f172a;
      font-weight: 600;
      padding: 0 1px;
    }
    .ocr-term-audio-ico {
      font-size: 0.65rem;
      color: #d97706;
      margin-left: 3px;
      vertical-align: super;
    }
    .ocr-witness-card {
      margin-top: 16px;
      background: linear-gradient(180deg, #fffbeb 0%, #ffffff 100%);
      border: 2px solid #f59e0b;
      border-left: 6px solid #b45309;
      border-radius: 14px;
      padding: 16px 18px;
      box-shadow: 0 6px 18px rgba(180, 83, 9, 0.08);
    }
    mark.ocr-quote-green {
      background: #dcfce7;
      color: #065f46;
      border: 1px solid #86efac;
      border-radius: 5px;
      padding: 1px 5px;
      font-weight: 700;
    }
    .ocr-wagoll-prose p {
      margin: 0 0 14px 0;
    }
    .ocr-wagoll-prose p:last-child {
      margin-bottom: 0;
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
    .ocr-ao-legend {
      display: none;
      margin: 0 0 12px 0;
      padding: 9px 13px;
      background: #f8fafc;
      border: 1px solid #cbd5e1;
      border-radius: 9px;
      font-size: 0.84rem;
      gap: 10px;
      flex-wrap: wrap;
      align-items: center;
    }
    .ocr-ao-mode-active .ocr-ao-legend {
      display: flex;
    }
    .ocr-passage-split {
      display: grid;
      grid-template-columns: minmax(0, 1fr) minmax(0, 1.12fr);
      gap: 16px;
      align-items: start;
    }
    .ocr-passage-sticky {
      position: sticky;
      top: 74px;
    }
    /* 3D Coin Flip & Hotspot Lab (1:1 Square Mobile-Safe Stage) */
    .ocr-coin-stage {
      perspective: 1100px;
      width: 100%;
      max-width: 340px;
      aspect-ratio: 1 / 1;
      margin: 0 auto;
    }
    .ocr-coin-inner {
      position: relative;
      width: 100%;
      height: 100%;
      transition: transform 0.6s cubic-bezier(0.4, 0, 0.2, 1);
      transform-style: preserve-3d;
    }
    .ocr-coin-inner.is-flipped {
      transform: rotateY(180deg);
    }
    .ocr-coin-face {
      position: absolute;
      inset: 0;
      backface-visibility: hidden;
      -webkit-backface-visibility: hidden;
      background: #0f172a;
      border-radius: 14px;
      overflow: hidden;
      display: flex;
      align-items: center;
      justify-content: center;
      border: 2px solid #fbbf24;
    }
    .ocr-coin-face.ocr-coin-reverse {
      transform: rotateY(180deg);
    }
    .ocr-hotspot-pin {
      position: absolute;
      width: 9px;
      height: 9px;
      padding: 0;
      border-radius: 50%;
      background: rgba(255, 255, 255, 0.88);
      border: 1.5px solid rgba(15, 23, 42, 0.85);
      font-size: 0;
      color: transparent;
      cursor: pointer;
      box-shadow: 0 1px 4px rgba(0,0,0,0.55);
      transform: translate(-50%, -50%);
      z-index: 6;
      transition: transform 0.15s ease, background 0.15s ease, box-shadow 0.15s ease, opacity 0.15s ease;
    }
    .ocr-hotspot-pin::after {
      content: '';
      position: absolute;
      inset: -8px;
      border-radius: 50%;
    }
    .ocr-hotspot-pin:hover,
    .ocr-hotspot-pin.is-active {
      transform: translate(-50%, -50%) scale(1.28);
      background: #10b981;
      border-color: #ffffff;
      box-shadow: 0 0 0 4px rgba(16, 185, 129, 0.35), 0 1px 5px rgba(0,0,0,0.5);
    }
    .ocr-artefact-grid {
      display: grid;
      grid-template-columns: minmax(240px, 360px) minmax(0, 1fr);
      gap: 16px;
      align-items: start;
    }
    .ocr-collapsible-summary {
      display: flex;
      align-items: flex-start;
      justify-content: space-between;
      gap: 10px;
      cursor: pointer;
      list-style: none;
    }
    .ocr-collapsible-summary::-webkit-details-marker {
      display: none;
    }
    .ocr-summary-question {
      flex: 1 1 220px;
      min-width: 0;
      line-height: 1.48;
      overflow-wrap: break-word;
    }
    .ocr-summary-cta {
      flex: 0 0 auto;
      white-space: nowrap;
      align-self: center;
      font-size: 0.76rem;
      font-weight: 800;
    }
    .ocr-q-badge-pill {
      display: inline-block;
      vertical-align: middle;
      background: #ecfdf5;
      color: #047857;
      border: 1px solid #6ee7b7;
      font-size: 0.68rem;
      font-weight: 800;
      padding: 2px 8px;
      border-radius: 999px;
      margin-right: 7px;
      margin-bottom: 2px;
      text-transform: uppercase;
      letter-spacing: 0.02em;
    }
    .ocr-artefact-lab.ocr-pins-hidden .ocr-hotspot-pin {
      opacity: 0;
      pointer-events: none;
    }
    @media (max-width: 820px) {
      .ocr-ancient-shell {
        padding: 10px 12px 108px 12px;
      }
      .ocr-beat-station {
        padding: 14px 14px;
      }
      .ocr-witness-card {
        padding: 13px 13px;
      }
      .ocr-artefact-lab {
        padding: 11px !important;
      }
      .ocr-beat-grid,
      .ocr-beat-grid.is-reversed,
      .ocr-artefact-grid,
      .ocr-passage-split {
        grid-template-columns: minmax(0, 1fr);
        gap: 14px;
      }
      .ocr-passage-sticky {
        position: static;
      }
      .ocr-coin-stage {
        max-width: 280px;
      }
      .ocr-beat-para {
        font-size: 1rem;
        line-height: 1.62;
      }
    }
    @media (max-width: 640px) {
      .ocr-collapsible-summary {
        flex-direction: column;
        align-items: stretch;
        gap: 6px;
      }
      .ocr-summary-question {
        flex: 1 1 auto;
      }
      .ocr-summary-cta {
        align-self: flex-end;
      }
    }
  `;
  document.head.appendChild(st);
}

function deriveOcrAtlasEra(lesson, lessonId = '') {
  const kt = String(lesson?.key_topic || lesson?.keyTopic || '').trim().toUpperCase();
  if (/^KT[1-4]$/.test(kt)) return kt;
  const m = String(lessonId || lesson?.id || '').match(/lesson_([1-4])_/i);
  return m ? `KT${m[1]}` : 'all';
}

function renderOcrMuseumPlateBtn(imgPath, unitId) {
  const exhibit = findMuseumExhibitByImage(imgPath, unitId);
  if (!exhibit || !exhibit.id) return '';
  const safeId = String(exhibit.id).replace(/[^a-zA-Z0-9_-]/g, '');
  const safeUnit = String(unitId || exhibit.unitId || '').replace(/[^a-zA-Z0-9_-]/g, '');
  const isSolemn = exhibit.tone === 'solemn';
  const label = isSolemn ? 'Archival Witness &middot; Listen' : 'Open in Museum &middot; Listen';
  return `<button type="button" class="hh-plate-museum-btn${isSolemn ? ' is-solemn' : ''}" data-museum-exhibit-id="${safeId}" onclick="window.hhOpenMuseumExhibit && window.hhOpenMuseumExhibit({ exhibitId: '${safeId}', unitId: '${safeUnit}', autoPlayAudio: true });"><i class="fa-solid fa-landmark" aria-hidden="true"></i><span>${label}</span><span class="hh-sr-only"> to ${esc(exhibit.name || 'this museum object')}</span></button>`;
}

function renderVisualAnchorHtml(block, unitId, beatIdx, lessonId = '', atlasEra = 'all') {
  const widgetSvg = !block.concept_widget ? (block.concept_widget_svg || '') : '';
  if (widgetSvg) {
    const widgetBadge =
      block.widget_badge || block.concept_widget?.eyebrow || 'Classical Schematic & Mechanism';
    const widgetTitle = block.concept_widget?.title || '';
    const widgetCap = block.caption || block.concept_widget?.caption || '';
    const diagId = `ocr-svg-diag-${beatIdx}`;
    const isMapWidget = /geography|map|frontier|campaign/i.test(`${widgetBadge} ${widgetTitle}`);
    return `
      <div style="background:#f8fafc;border:1.5px solid #cbd5e1;border-radius:12px;padding:14px;box-shadow:0 2px 8px rgba(0,0,0,0.03);">
        <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:5px;flex-wrap:wrap;">
          <span style="font-size:0.74rem;font-weight:800;text-transform:uppercase;letter-spacing:0.05em;color:#9a3412;">
            <i class="fa-solid fa-compass-drafting"></i> ${esc(widgetBadge)}
          </span>
          <div style="display:flex;gap:6px;">
            ${
              isMapWidget
                ? `<button type="button" onclick="window.openOcrAncientAtlas && window.openOcrAncientAtlas('${esc(unitId)}', '${esc(atlasEra)}', '${esc(lessonId)}')" style="background:#0284c7;border:none;color:#ffffff;border-radius:6px;padding:3px 9px;font-size:0.74rem;font-weight:800;cursor:pointer;">
                    <i class="fa-solid fa-map-location-dot"></i> Live Atlas ↗
                  </button>`
                : ''
            }
            <button type="button" onclick="window.ocrExpandDiagram && window.ocrExpandDiagram('${diagId}', '${esc(widgetTitle || widgetBadge).replace(/'/g, "\\'")}')" style="background:#ffffff;border:1px solid #cbd5e1;color:#334155;border-radius:6px;padding:3px 8px;font-size:0.74rem;font-weight:700;cursor:pointer;">
              <i class="fa-solid fa-magnifying-glass-plus"></i> Zoom
            </button>
          </div>
        </div>
        ${widgetTitle ? `<div style="font-size:0.95rem;font-weight:800;color:#0f172a;margin-bottom:8px;line-height:1.3;">${esc(widgetTitle)}</div>` : ''}
        <div id="${diagId}" onclick="window.ocrExpandDiagram && window.ocrExpandDiagram('${diagId}', '${esc(widgetTitle || widgetBadge).replace(/'/g, "\\'")}')" style="width:100%;overflow:hidden;border-radius:8px;background:#ffffff;cursor:zoom-in;" title="Click to enlarge diagram">${widgetSvg}</div>
        ${widgetCap ? `<div style="margin-top:9px;font-size:0.88rem;line-height:1.5;color:#334155;">${esc(widgetCap)}</div>` : ''}
      </div>
    `;
  }

  const plateTabs = Array.isArray(block.plate_tabs)
    ? block.plate_tabs.filter((t) => t && typeof t.image === 'string' && t.image.trim())
    : [];
  if (plateTabs.length > 0) {
    const tabsId = `ocr-plate-tabs-${String(lessonId || 'lesson').replace(/[^a-zA-Z0-9_-]/g, '-')}-${beatIdx}`;
    const tabBtnsHtml = plateTabs
      .map((tab, tIdx) => {
        const isMuseum = Boolean(findMuseumExhibitByImage(tab.image.trim(), unitId));
        const tabLabel = String(tab.label || `Plate ${tIdx + 1}`).trim();
        return `<button type="button" class="stage-hook-mode-btn hh-plate-tab-btn${tIdx === 0 ? ' is-active' : ''}${isMuseum ? ' is-museum-tab' : ''}" role="tab" id="${tabsId}-tab-${tIdx}" aria-selected="${tIdx === 0 ? 'true' : 'false'}" aria-controls="${tabsId}-pane-${tIdx}" tabindex="${tIdx === 0 ? '0' : '-1'}" data-plate-tab-idx="${tIdx}">${isMuseum ? '<span class="hh-plate-tab-museum-dot" aria-hidden="true"></span>' : ''}${esc(tabLabel)}</button>`;
      })
      .join('');
    const tabPanesHtml = plateTabs
      .map((tab, tIdx) => {
        const tabImg = tab.image.trim();
        const imgUrl = getAssetUrl(tabImg, unitId);
        const tabCap = tab.caption || (tIdx === 0 ? block.caption || '' : '');
        const tabAlt = tab.alt || tabCap || block.image_alt || block.title || `Visual plate ${beatIdx + 1}`;
        const plateSlotId = `${unitId}_${lessonId || 'lesson'}_plate_${beatIdx + 1}_tab_${tIdx + 1}`;
        const tabTour = getSourceTourForAsset(tabImg, plateSlotId) || getSourceTourForAsset(imgUrl, plateSlotId);
        const tabMuseumBtn = renderOcrMuseumPlateBtn(tabImg, unitId);
        return `
          <div class="hh-plate-tab-pane${tIdx === 0 ? '' : ' is-hidden'}" id="${tabsId}-pane-${tIdx}" role="tabpanel" aria-labelledby="${tabsId}-tab-${tIdx}" data-plate-tab-pane="${tIdx}"${tIdx === 0 ? '' : ' hidden="hidden"'}>
            <div style="background:#0f172a;display:flex;align-items:center;justify-content:center;max-height:290px;padding:8px;position:relative;">
              <img src="${esc(imgUrl)}" alt="${esc(tabAlt)}" class="archival-image" loading="${beatIdx === 0 && tIdx === 0 ? 'eager' : 'lazy'}" style="width:100%;max-height:274px;object-fit:contain;display:block;cursor:${tabTour ? 'pointer' : 'zoom-in'};" data-action="${tabTour ? 'open-source-tour' : 'open-modal'}" ${tabTour ? `data-tour-id="${esc(tabTour.id)}"` : ''} data-src="${esc(imgUrl)}" data-caption="${esc(tabCap)}" />
            </div>
            <figcaption style="background:#f8fafc;padding:10px 13px;font-size:0.88rem;line-height:1.5;color:#334155;border-top:1px solid #e2e8f0;">
              <div style="margin-bottom:${tabCap ? '6px' : '0'};display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;">
                <span style="display:inline-block;background:#e2e8f0;color:#475569;font-size:0.68rem;font-weight:800;text-transform:uppercase;letter-spacing:0.04em;padding:2px 7px;border-radius:4px;">${findMuseumExhibitByImage(tabImg, unitId) ? 'Museum Object' : 'Context Image'}</span>
                <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;">
                  ${tabTour ? `<button type="button" data-action="open-source-tour" data-tour-id="${esc(tabTour.id)}" onclick="window.openSourceTour && window.openSourceTour('${esc(tabTour.id)}')" style="background:linear-gradient(135deg,#0f172a 0%,#1e3a8a 100%);color:#fef3c7;border:1.5px solid #f59e0b;border-radius:999px;padding:4px 11px;font-size:0.74rem;font-weight:800;cursor:pointer;display:inline-flex;align-items:center;gap:5px;"><i class="fa-solid fa-headphones" style="color:#fbbf24;"></i> Guided Source Tour</button>` : ''}
                  ${tabMuseumBtn}
                </div>
              </div>
              ${tabCap ? esc(tabCap) : ''}
            </figcaption>
          </div>
        `;
      })
      .join('');
    return `
      <figure class="has-plate-tabs ocr-plate-tabs" id="${tabsId}" style="margin:0;background:#0f172a;border-radius:12px;overflow:hidden;border:1.5px solid #cbd5e1;box-shadow:0 4px 12px rgba(15,23,42,0.08);">
        <div class="stage-hook-mode-bar hh-plate-tabs-bar no-print" role="tablist" aria-label="Archival visual plates" style="background:#f1f5f9;border-bottom:1px solid #cbd5e1;border-radius:0;padding:4px 6px;">
          ${tabBtnsHtml}
        </div>
        ${tabPanesHtml}
      </figure>
    `;
  }

  const rawImg = block.image || '';
  if (!rawImg) return '';
  const imgUrl = getAssetUrl(rawImg, unitId);
  const plateSlotId = `${unitId}_${lessonId || 'lesson'}_plate_${beatIdx + 1}`;
  const plateTour = getSourceTourForAsset(rawImg, plateSlotId) || getSourceTourForAsset(imgUrl, plateSlotId);
  const museumBtnHtml = renderOcrMuseumPlateBtn(rawImg, unitId);
  return `
    <figure style="margin:0;background:#0f172a;border-radius:12px;overflow:hidden;border:1.5px solid #cbd5e1;box-shadow:0 4px 12px rgba(15,23,42,0.08);">
      <div style="background:#0f172a;display:flex;align-items:center;justify-content:center;max-height:290px;padding:8px;position:relative;">
        <img src="${esc(imgUrl)}" alt="${esc(block.image_alt || block.title || `Visual plate ${beatIdx + 1}`)}" class="archival-image" loading="${beatIdx === 0 ? 'eager' : 'lazy'}" style="width:100%;max-height:274px;object-fit:contain;display:block;cursor:${plateTour ? 'pointer' : 'zoom-in'};" data-action="${plateTour ? 'open-source-tour' : 'open-modal'}" ${plateTour ? `data-tour-id="${esc(plateTour.id)}"` : ''} data-src="${esc(imgUrl)}" data-caption="${esc(block.caption || '')}" />
      </div>
      ${
        plateTour || museumBtnHtml || block.caption
          ? `<figcaption style="background:#f8fafc;padding:10px 13px;font-size:0.88rem;line-height:1.5;color:#334155;border-top:1px solid #e2e8f0;">
              <div style="margin-bottom:${block.caption ? '6px' : '0'};display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;">
                <span style="display:inline-block;background:#e2e8f0;color:#475569;font-size:0.68rem;font-weight:800;text-transform:uppercase;letter-spacing:0.04em;padding:2px 7px;border-radius:4px;">${museumBtnHtml ? 'Museum Object' : 'Context Image'}</span>
                <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;">
                  ${plateTour ? `<button type="button" data-action="open-source-tour" data-tour-id="${esc(plateTour.id)}" onclick="window.openSourceTour && window.openSourceTour('${esc(plateTour.id)}')" style="background:linear-gradient(135deg,#0f172a 0%,#1e3a8a 100%);color:#fef3c7;border:1.5px solid #f59e0b;border-radius:999px;padding:4px 11px;font-size:0.74rem;font-weight:800;cursor:pointer;display:inline-flex;align-items:center;gap:5px;"><i class="fa-solid fa-headphones" style="color:#fbbf24;"></i> Guided Source Tour</button>` : ''}
                  ${museumBtnHtml}
                </div>
              </div>
              ${block.caption ? esc(block.caption) : ''}
            </figcaption>`
          : ''
      }
    </figure>
  `;
}

function renderWitnessStationHtml(src, sIdx, unitId, isDepth) {
  const domId = `ocr-witness-${sIdx}`;
  const isCoinOrArtefact = Boolean(src.hotspots && (src.image || src.obverse_image));
  const vaultId = `${window.currentUnitData?.lessons?.[window.currentLessonIndex || 0]?.id || 'l1'}_src_${sIdx + 1}`;
  const ocrSrcTour = getSourceTourForAsset(src?.obverse_image || src?.image || '', src?.id || '');
  const ocrTourBtnHtml = ocrSrcTour
    ? `<button type="button" data-action="open-source-tour" data-tour-id="${esc(ocrSrcTour.id)}" onclick="window.openSourceTour && window.openSourceTour('${esc(ocrSrcTour.id)}')" style="background:linear-gradient(135deg,#0f172a 0%,#1e3a8a 100%);color:#fef3c7;border:1.5px solid #f59e0b;border-radius:999px;padding:6px 14px;font-size:0.78rem;font-weight:800;cursor:pointer;display:inline-flex;align-items:center;gap:6px;box-shadow:0 2px 8px rgba(15,23,42,0.18);">
        <i class="fa-solid fa-headphones" style="color:#fbbf24;"></i>
        <span>Watch Guided Source Tour (Audio &amp; Pan)</span>
      </button>`
    : '';

  let mediaBodyHtml = '';
  if (isCoinOrArtefact) {
    const obvUrl = getAssetUrl(src.obverse_image || src.image, unitId);
    const hasReverse = Boolean(src.reverse_svg || src.reverse_image);
    const hotspots = Array.isArray(src.hotspots) ? src.hotspots : [];
    const isLysimachus = String(src.obverse_image || src.image || '').includes('lysimachus');
    const obvLabel =
      src.obverse_label || (isLysimachus ? 'Obverse (Deified Alexander)' : 'Obverse (Front)');
    const revLabel =
      src.reverse_label || (isLysimachus ? 'Reverse (Athena Nikephoros)' : 'Reverse (Back)');

    mediaBodyHtml = `
      <div class="ocr-artefact-lab" id="${domId}-lab" data-cold-mode="0" data-obv-label="${esc(obvLabel)}" data-rev-label="${esc(revLabel)}" style="background:#ffffff;border:1.5px solid #e2e8f0;border-radius:12px;padding:14px;margin-bottom:12px;">
        <div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:8px;margin-bottom:12px;">
          <div style="display:flex;gap:8px;flex-wrap:wrap;">
            ${ocrTourBtnHtml}
            ${
              hasReverse
                ? `<button type="button" class="ocr-dock-btn ocr-dock-btn-primary" id="${domId}-flip-btn" onclick="window.ocrFlipCoin('${domId}')">
                <i class="fa-solid fa-rotate"></i> <span id="${domId}-flip-lbl">Flip Coin: View ${esc(revLabel)}</span>
              </button>
              <button type="button" class="ocr-dock-btn" id="${domId}-both-sides-btn" onclick="window.ocrToggleBothCoinSides('${domId}')">
                <i class="fa-solid fa-columns"></i> <span>Show Both Sides</span>
              </button>`
                : ''
            }
            <button type="button" class="ocr-dock-btn" id="${domId}-pins-btn" onclick="window.ocrToggleArtefactPins('${domId}')">
              <i class="fa-regular fa-eye-slash"></i> <span>Hide Pins</span>
            </button>
            <button type="button" class="ocr-dock-btn" id="${domId}-cold-btn" onclick="window.ocrToggleColdTest('${domId}')">
              <i class="fa-solid fa-crosshairs"></i> <span>Test Me Cold (Hide Clues)</span>
            </button>
          </div>
          <span style="font-size:0.74rem;font-weight:700;color:#64748b;">Tap pinpoint dots on source (or 1–${hotspots.length}) • Tap image to zoom</span>
        </div>

        <div class="ocr-artefact-grid" id="${domId}-main-grid">
          <div>
            <div class="ocr-coin-stage" id="${domId}-3d-stage">
              <div class="ocr-coin-inner" id="${domId}-coin-inner">
                <div class="ocr-coin-face ocr-coin-obverse">
                  <img src="${esc(obvUrl)}" alt="${esc(src.title || 'Ancient Artefact Obverse')}" data-action="open-modal" data-src="${esc(obvUrl)}" data-caption="${esc(src.caption || src.title || '')}" style="width:100%;height:100%;object-fit:contain;display:block;padding:6px;box-sizing:border-box;cursor:zoom-in;" />
                  ${hotspots
                    .map((h, hIdx) => ({ h, hIdx }))
                    .filter(({ h }) => (h.side || 'obverse') === 'obverse')
                    .map(
                      ({ h, hIdx }) => `
                    <button type="button" class="ocr-hotspot-pin ${hIdx === 0 ? 'is-active' : ''}" data-pin-idx="${hIdx}" style="left:${h.x}%;top:${h.y}%;" onclick="window.ocrSelectHotspot('${domId}', ${hIdx})" title="Inspect detail ${hIdx + 1}">${hIdx + 1}</button>
                  `,
                    )
                    .join('')}
                </div>
                ${
                  hasReverse
                    ? `<div class="ocr-coin-face ocr-coin-reverse">
                    ${
                      src.reverse_image
                        ? `<img src="${esc(getAssetUrl(src.reverse_image, unitId))}" alt="Coin Reverse" data-action="open-modal" data-src="${esc(getAssetUrl(src.reverse_image, unitId))}" data-caption="${esc(src.caption || src.title || '')}" style="width:100%;height:100%;object-fit:contain;display:block;padding:6px;box-sizing:border-box;cursor:zoom-in;" />`
                        : `<div style="width:100%;height:100%;display:flex;align-items:center;justify-content:center;padding:6px;box-sizing:border-box;">${src.reverse_svg || ''}</div>`
                    }
                    ${hotspots
                      .map((h, hIdx) => ({ h, hIdx }))
                      .filter(({ h }) => h.side === 'reverse')
                      .map(
                        ({ h, hIdx }) => `
                      <button type="button" class="ocr-hotspot-pin" data-pin-idx="${hIdx}" style="left:${h.x}%;top:${h.y}%;" onclick="window.ocrSelectHotspot('${domId}', ${hIdx})" title="Inspect detail ${hIdx + 1}">${hIdx + 1}</button>
                    `,
                      )
                      .join('')}
                  </div>`
                    : ''
                }
              </div>
            </div>
            ${
              hasReverse
                ? `<div id="${domId}-side-by-side" style="display:none;grid-template-columns:1fr 1fr;gap:10px;">
                    <div style="position:relative;aspect-ratio:1/1;background:#0f172a;border-radius:12px;overflow:hidden;border:1.5px solid #cbd5e1;">
                      <img src="${esc(obvUrl)}" alt="Obverse" data-action="open-modal" data-src="${esc(obvUrl)}" data-caption="${esc(src.caption || src.title || '')}" style="width:100%;height:100%;object-fit:contain;display:block;padding:6px;box-sizing:border-box;cursor:zoom-in;" />
                      <span style="position:absolute;bottom:6px;left:8px;background:rgba(15,23,42,0.82);color:#fff;font-size:0.66rem;font-weight:800;padding:2px 7px;border-radius:5px;">Obverse</span>
                      ${hotspots
                        .map((h, hIdx) => ({ h, hIdx }))
                        .filter(({ h }) => (h.side || 'obverse') === 'obverse')
                        .map(
                          ({ h, hIdx }) => `<button type="button" class="ocr-hotspot-pin ${hIdx === 0 ? 'is-active' : ''}" data-pin-idx="${hIdx}" style="left:${h.x}%;top:${h.y}%;" onclick="window.ocrSelectHotspot('${domId}', ${hIdx})">${hIdx + 1}</button>`,
                        )
                        .join('')}
                    </div>
                    <div style="position:relative;aspect-ratio:1/1;background:#0f172a;border-radius:12px;overflow:hidden;border:1.5px solid #cbd5e1;">
                      ${
                        src.reverse_image
                          ? `<img src="${esc(getAssetUrl(src.reverse_image, unitId))}" alt="Reverse" data-action="open-modal" data-src="${esc(getAssetUrl(src.reverse_image, unitId))}" data-caption="${esc(src.caption || src.title || '')}" style="width:100%;height:100%;object-fit:contain;display:block;padding:6px;box-sizing:border-box;cursor:zoom-in;" />`
                          : src.reverse_svg || ''
                      }
                      <span style="position:absolute;bottom:6px;left:8px;background:rgba(15,23,42,0.82);color:#fff;font-size:0.66rem;font-weight:800;padding:2px 7px;border-radius:5px;">Reverse</span>
                      ${hotspots
                        .map((h, hIdx) => ({ h, hIdx }))
                        .filter(({ h }) => h.side === 'reverse')
                        .map(
                          ({ h, hIdx }) => `<button type="button" class="ocr-hotspot-pin" data-pin-idx="${hIdx}" style="left:${h.x}%;top:${h.y}%;" onclick="window.ocrSelectHotspot('${domId}', ${hIdx})">${hIdx + 1}</button>`,
                        )
                        .join('')}
                    </div>
                  </div>`
                : ''
            }
          </div>

          <div id="${domId}-hotspot-list" data-hs-show-all="0" style="display:flex;flex-direction:column;gap:10px;">
            <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;">
              <div style="display:flex;gap:5px;align-items:center;flex-wrap:wrap;">
                <span style="font-size:0.74rem;font-weight:800;color:#475569;margin-right:3px;">Detail:</span>
                ${hotspots
                  .map(
                    (_, hIdx) => `
                  <button type="button" class="ocr-hs-nav-pill" data-hs-pill="${hIdx}" onclick="window.ocrSelectHotspot('${domId}', ${hIdx})" style="width:26px;height:26px;border-radius:999px;border:1.5px solid ${hIdx === 0 ? '#059669' : '#cbd5e1'};background:${hIdx === 0 ? '#059669' : '#ffffff'};color:${hIdx === 0 ? '#ffffff' : '#334155'};font-size:0.76rem;font-weight:800;cursor:pointer;">
                    ${hIdx + 1}
                  </button>
                `,
                  )
                  .join('')}
              </div>
              <button type="button" id="${domId}-hs-all-btn" onclick="window.ocrToggleAllHotspotCards('${domId}')" style="background:#f8fafc;border:1px solid #94a3b8;color:#0f172a;border-radius:7px;padding:3px 9px;font-size:0.74rem;font-weight:800;cursor:pointer;">
                Show All (${hotspots.length})
              </button>
            </div>
            ${hotspots
              .map(
                (h, hIdx) => `
              <div class="ocr-hotspot-card" data-hidx="${hIdx}" data-side="${esc(h.side === 'reverse' ? 'reverse' : 'obverse')}" onclick="window.ocrSelectHotspot('${domId}', ${hIdx})" style="display:${hIdx === 0 ? 'block' : 'none'};background:#ecfdf5;border:1.5px solid #34d399;border-left:5px solid #059669;border-radius:10px;padding:12px 15px;cursor:pointer;transition:all 0.15s ease;">
                <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;">
                  <span style="font-size:0.95rem;font-weight:800;color:#0f172a;">
                    <span style="display:inline-flex;align-items:center;justify-content:center;width:20px;height:20px;border-radius:50%;background:#059669;color:#fff;font-size:0.7rem;margin-right:7px;">${hIdx + 1}</span>
                    <span class="ocr-hs-title">${esc(h.label)}</span>
                  </span>
                  ${hasReverse ? `<span style="font-size:0.7rem;font-weight:800;text-transform:uppercase;color:#065f46;background:#d1fae5;padding:2px 7px;border-radius:999px;flex-shrink:0;">${esc(h.side === 'reverse' ? 'Reverse' : 'Obverse')}</span>` : ''}
                </div>
                <div class="ocr-hs-detail" style="margin-top:7px;font-size:0.95rem;line-height:1.58;color:#1e293b;">
                  ${highlightGreenQuotesHtml(esc(h.detail), [h.microQuote].filter(Boolean))}
                </div>
              </div>
            `,
              )
              .join('')}
          </div>
        </div>
      </div>
    `;
  } else {
    const rawExtract = src.extract || src.text || '';
    const extractHtml = highlightGreenQuotesHtml(esc(rawExtract), src.golden_quotes);
    const fullScenes = Array.isArray(src.full_set_scenes)
      ? src.full_set_scenes
      : Array.isArray(src.full_scenes)
        ? src.full_scenes
        : [];
    const hasFullScenes = fullScenes.length > 0;
    const safeSpeak = String(rawExtract).replace(/'/g, "\\'").replace(/\s+/g, ' ').trim();
    mediaBodyHtml = `
      <div style="background:#ffffff;border:1.5px solid #fde68a;border-radius:12px;padding:14px 16px;margin-bottom:12px;">
        <div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:8px;margin-bottom:8px;">
          <span style="font-size:0.72rem;font-weight:800;color:#92400e;text-transform:uppercase;letter-spacing:0.04em;">
            <i class="fa-solid fa-quote-left"></i> Hub Classroom Classics™ • Modern-English Exam-Cut Extract
          </span>
          <div style="display:flex;gap:6px;flex-wrap:wrap;">
            <button type="button" class="ocr-dock-btn" onclick="window.ocrSpeakTerm && window.ocrSpeakTerm('${safeSpeak}')">
              <i class="fa-solid fa-volume-high"></i> Read Source Aloud
            </button>
            ${
              hasFullScenes
                ? `<button type="button" class="ocr-dock-btn ocr-dock-btn-primary" onclick="window.ocrOpenFocusedSceneReader && window.ocrOpenFocusedSceneReader(${sIdx})">
                <i class="fa-solid fa-book-open"></i> Read Full Set Section (${fullScenes.length} Short Scenes) ↗
              </button>`
                : ''
            }
          </div>
        </div>
        <blockquote style="margin:0;font-family:'Lora',Georgia,serif;font-size:1.01rem;line-height:1.68;color:#0f172a;">
          ${extractHtml}
        </blockquote>
      </div>
    `;
  }

  return `
    <div class="ocr-witness-card" id="${domId}">
      <div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:8px;margin-bottom:8px;">
        <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
          <span style="background:${isDepth ? '#9a3412' : '#0f766e'};color:#ffffff;font-size:0.72rem;font-weight:800;padding:4px 10px;border-radius:6px;text-transform:uppercase;letter-spacing:0.04em;">
            ${
              isDepth
                ? '★ Prescribed Exam Source'
                : isCoinOrArtefact
                  ? 'Archaeological Evidence'
                  : 'Ancient Evidence'
            }
          </span>
          ${src.prescribed_ref ? `<span style="background:#fef3c7;color:#92400e;border:1px solid #fcd34d;font-size:0.72rem;font-weight:800;padding:3px 9px;border-radius:999px;">${esc(src.prescribed_ref)}</span>` : src.genre_badge ? `<span style="background:#fef3c7;color:#92400e;border:1px solid #fcd34d;font-size:0.72rem;font-weight:800;padding:3px 9px;border-radius:999px;">${esc(src.genre_badge)}</span>` : ''}
        </div>
        ${src.time_gap_label ? `<span style="background:#ffffff;border:1px solid #cbd5e1;color:#334155;font-size:0.76rem;font-weight:700;padding:3px 10px;border-radius:999px;"><i class="fa-solid fa-hourglass-half" style="color:#b45309;margin-right:4px;"></i>${esc(src.time_gap_label)}</span>` : ''}
      </div>

      <h4 style="margin:0 0 6px 0;font-family: var(--font-display, 'Outfit', 'Inter', sans-serif);font-size:1.12rem;color:#0f172a;">
        ${esc(src.citation || src.title || `Source ${sIdx + 1}`)}
      </h4>

      ${
        src.plain_gist
          ? `<div style="background:#fff7ed;border-left:3.5px solid #ea580c;padding:7px 12px;border-radius:0 8px 8px 0;font-size:0.86rem;color:#7c2d12;margin-bottom:10px;">
          <strong>Plain-English Gist:</strong> ${esc(src.plain_gist)}
        </div>`
          : ''
      }

      ${mediaBodyHtml}

      ${
        isDepth && (src.ao3_how_knew || src.ao3_agenda)
          ? `
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:10px;margin-bottom:10px;">
          ${src.ao3_how_knew ? `<div style="background:#f0fdf4;border:1px solid #bbf7d0;border-radius:9px;padding:11px 13px;font-size:0.9rem;line-height:1.52;color:#14532d;"><strong><i class="fa-solid fa-circle-check"></i> How They Knew / Value (AO3):</strong> ${esc(src.ao3_how_knew)}</div>` : ''}
          ${src.ao3_agenda ? `<div style="background:#eff6ff;border:1px solid #bfdbfe;border-radius:9px;padding:11px 13px;font-size:0.9rem;line-height:1.52;color:#1e3a8a;"><strong><i class="fa-solid fa-masks-theater"></i> Genre &amp; Shaping Agenda (AO3):</strong> ${esc(src.ao3_agenda)}</div>` : ''}
        </div>
      `
          : ''
      }

      ${
        src.question
          ? `
        <details style="background:#ffffff;border:1.5px solid #cbd5e1;border-radius:10px;overflow:hidden;">
          <summary class="ocr-collapsible-summary" style="padding:10px 14px;font-weight:700;font-size:0.9rem;color:#0f172a;">
            <span class="ocr-summary-question"><span class="ocr-q-badge-pill">${esc(src.question_badge || 'Quick Source Check')}</span>${esc(src.question)}</span>
            <span class="ocr-summary-cta" style="color:#9a3412;">Reveal Green-Quoted Model ▾</span>
          </summary>
          <div style="padding:12px 14px;border-top:1px solid #e2e8f0;background:#f8fafc;font-size:0.9rem;line-height:1.6;color:#1e293b;">
            ${highlightGreenQuotesHtml(esc(src.model_answer || ''), src.golden_quotes)}
          </div>
        </details>
      `
          : ''
      }
    </div>
  `;
}

export function renderAncientLesson(lesson, unitData, unitId) {
  ensureAncientLessonStyles();
  const contentArea = document.getElementById('content-area') || document.getElementById('main-content');
  if (!contentArea || !lesson) return;

  if (unitId && !isUnitSourceToursLoaded(unitId)) {
    preloadUnitSourceTours(unitId).then((loaded) => {
      if (loaded) renderAncientLesson(lesson, unitData, unitId);
    });
  }
  if (!isOcrMockBankLoaded()) {
    ensureOcrMockBank().then(() => {
      if (window._ocrActiveUnitId === unitId) {
        renderAncientLesson(lesson, unitData, unitId);
      }
    });
  }

  const isDepth = Boolean(
    unitData?.is_ocr_depth_study || unitId === 'ocr_alexander' || unitId === 'ocr_cleopatra',
  );
  const blocks = Array.isArray(lesson.narrative_blocks) ? lesson.narrative_blocks : [];
  const stages = Array.isArray(lesson.workbook_stages) ? lesson.workbook_stages : [];
  const spineStages = Array.isArray(lesson.causal_domino_spine?.stages)
    ? lesson.causal_domino_spine.stages
    : [];
  const isThematic = lesson.spine_mode === 'thematic';
  const currentLessonIdx = Array.isArray(unitData?.lessons)
    ? Math.max(
        0,
        unitData.lessons.findIndex((l) => l === lesson || (l && lesson.id && l.id === lesson.id)),
      )
    : Number(window.currentLessonIndex || 0);
  const sources = Array.isArray(lesson.sources) ? lesson.sources : [];
  const vocab = Array.isArray(lesson.vocab) ? lesson.vocab : [];

  const sourcesByBeat = new Map();
  const explicitlyPlacedIdx = new Set();
  blocks.forEach((b, bIdx) => {
    if (Array.isArray(b.inlineSourceIds)) {
      b.inlineSourceIds.forEach((sid) => {
        const hitIdx = sources.findIndex((s) => s && s.id === sid);
        if (hitIdx !== -1) {
          explicitlyPlacedIdx.add(hitIdx);
          const beatNum = bIdx + 1;
          if (!sourcesByBeat.has(beatNum)) sourcesByBeat.set(beatNum, []);
          sourcesByBeat.get(beatNum).push({ src: sources[hitIdx], idx: hitIdx });
        }
      });
    }
  });
  sources.forEach((s, idx) => {
    if (explicitlyPlacedIdx.has(idx)) return;
    const beatNum = Number(s.docked_at_stage || s.dockedAtStage || Math.min(blocks.length || 1, idx + 2));
    if (!sourcesByBeat.has(beatNum)) sourcesByBeat.set(beatNum, []);
    sourcesByBeat.get(beatNum).push({ src: s, idx });
  });

  const spagWords = vocab
    .filter((v) => v && v.term)
    .slice(0, 6);

  const lid = lesson.id || `lesson_${(window.currentLessonIndex || 0) + 1}`;
  if (typeof window !== 'undefined') {
    window.currentLessonId = lid;
  }
  const iconicVisuals = getIconicLessonVisuals(unitId, lesson) || {};
  const rawBannerPath =
    iconicVisuals.banner ||
    (typeof lesson.banner === 'object' ? lesson.banner?.image || lesson.banner?.url : lesson.banner) ||
    iconicVisuals.cardImage ||
    unitData?.homepage_background ||
    unitData?.cover_image ||
    '';
  const resolvedHeroImage = rawBannerPath ? getAssetUrl(rawBannerPath, unitId) : '';
  const bannerPosition =
    iconicVisuals.bannerPosition ||
    (typeof lesson.banner === 'object' ? lesson.banner?.position : '') ||
    'center 35%';
  const safeBannerCap = esc(
    iconicVisuals.bannerAlt ||
      (typeof lesson.banner === 'object' ? lesson.banner?.caption : '') ||
      lesson.banner_caption ||
      lesson.title ||
      ''
  );
  const bannerTour = getSourceTourForAsset(resolvedHeroImage, `${unitId}_${lid}_banner`);
  const flagshipFallbackTour =
    !bannerTour
      ? sources
          .map((s) => getSourceTourForAsset(s?.obverse_image || s?.image || '', s?.id || ''))
          .find(Boolean) ||
        blocks
          .map(
            (b, bi) =>
              getSourceTourForAsset(b?.image || '', `${unitId}_${lid}_plate_${bi + 1}`) ||
              getSourceTourForAsset(getAssetUrl(b?.image || '', unitId), `${unitId}_${lid}_plate_${bi + 1}`)
          )
          .find(Boolean)
      : null;
  const primaryHeroTour = bannerTour || flagshipFallbackTour;
  const bannerSolemn = primaryHeroTour ? isSolemnTour(primaryHeroTour, unitId) : false;

  const ocrHeroBgStyle = resolvedHeroImage
    ? `background: linear-gradient(90deg, rgba(28, 12, 6, 0.92) 0%, rgba(28, 12, 6, 0.74) 55%, rgba(15, 23, 42, 0.34) 100%), linear-gradient(to top, rgba(15, 23, 42, 0.90) 0%, rgba(28, 12, 6, 0.32) 60%, rgba(15, 23, 42, 0.18) 100%), #1c0c06 url('${resolvedHeroImage}') ${bannerPosition}/cover no-repeat;`
    : '';

  const voBindQueue = [];
  const postStage5Organisers = [];
  const lessonSlug = String(lid || `ocr_l_${(window.currentLessonIndex || 0) + 1}`).replace(/[^a-zA-Z0-9_-]/g, '-');
  const atlasEra = deriveOcrAtlasEra(lesson, lid || lesson.id || '');

  const html = `
    <div class="ocr-ancient-shell" id="ocr-lesson-root">
      <!-- Classical Hero Header -->
      <header class="ocr-hero-card" style="${ocrHeroBgStyle}" data-banner-clue="${safeBannerCap}">
        <div class="ocr-hero-body" style="position:relative;z-index:4;">
          <div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:8px;margin-bottom:8px;">
            <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
              <span style="background:rgba(15,23,42,0.58);border:1px solid rgba(254,215,170,0.52);color:#ffedd5;font-size:0.68rem;font-weight:800;padding:3px 10px;border-radius:999px;text-transform:uppercase;letter-spacing:0.06em;backdrop-filter:blur(4px);">
                ${esc(unitData?.paper_code || 'Cambridge OCR J198')} • ${isDepth ? 'Depth Study (Prescribed Set Sources)' : 'Compulsory Period Study'}
              </span>
              ${
                isThematic
                  ? `<span style="background:#0f766e;border:1px solid #5eead4;color:#f0fdfa;font-size:0.68rem;font-weight:800;padding:3px 9px;border-radius:999px;display:inline-flex;align-items:center;gap:4px;"><i class="fa-solid fa-layer-group" style="font-size:0.62rem;"></i> ${stages.length || blocks.length || 5}-Stage Enquiry Roadmap</span>`
                  : lesson.dates_badge
                    ? `<span style="background:#ea580c;color:#ffffff;font-size:0.7rem;font-weight:800;padding:3px 9px;border-radius:999px;">${esc(lesson.dates_badge)}</span>`
                    : ''
              }
            </div>
            <span style="font-size:0.7rem;color:#fed7aa;opacity:0.95;text-shadow:0 1px 3px rgba(0,0,0,0.75);">Independent Hub Resource • Aligned to OCR J198</span>
          </div>

          <div style="font-size:0.86rem;font-weight:700;color:#fed7aa;margin-bottom:4px;text-shadow:0 1px 4px rgba(0,0,0,0.8);">${esc(lesson.title || '')}</div>
          <h1 style="margin:0;font-family: var(--font-display, 'Outfit', 'Inter', sans-serif);font-size:clamp(1.38rem,3.2vw,1.95rem);line-height:1.24;color:#ffffff;font-weight:800;text-shadow:0 2px 8px rgba(0,0,0,0.8);">
            ${esc(lesson.enquiry || lesson.enquiry_question || lesson.title || '')}
          </h1>
          ${
            primaryHeroTour
              ? `<div style="margin-top:10px;display:flex;flex-wrap:wrap;gap:8px;align-items:center;">
                  <button type="button" data-action="open-source-tour" data-tour-id="${esc(primaryHeroTour.id)}" style="background:rgba(15,23,42,0.9);color:${bannerSolemn ? '#f1f5f9' : '#fef3c7'};border:1.5px solid ${bannerSolemn ? '#cbd5e1' : '#fbbf24'};border-radius:999px;padding:7px 15px;font-family:'Inter',sans-serif;font-size:0.82rem;font-weight:800;cursor:pointer;display:inline-flex;align-items:center;gap:8px;box-shadow:0 4px 14px rgba(0,0,0,0.45);backdrop-filter:blur(4px);">
                    <i class="fa-solid fa-headphones" style="color:${bannerSolemn ? '#cbd5e1' : '#fbbf24'};"></i>
                    <span>${esc(bannerSolemn ? 'Archival Context' : primaryHeroTour.ctaLabel || 'Enter the Scene')}</span>
                  </button>
                </div>`
              : ''
          }
          <div style="margin-top:10px;padding-top:9px;border-top:1px solid rgba(254,215,170,0.28);font-size:0.82rem;color:#ffedd5;line-height:1.45;text-shadow:0 1px 3px rgba(0,0,0,0.75);">
            ${
              isDepth
                ? '<strong>Exam Source Guide:</strong> <span style="background:#ea580c;color:#fff;padding:1px 6px;border-radius:4px;font-weight:800;">★ Prescribed Exam Sources</span> are official OCR set texts &amp; coins that can appear on your paper &amp; 20m essay &bull; <strong>Context Images</strong> support your reading.'
                : '<strong>Exam Source Guide:</strong> Section A Period Studies test an <strong>unseen ancient passage</strong> on exam day &bull; Use the <span style="background:#0f766e;color:#fff;padding:1px 6px;border-radius:4px;font-weight:800;">Ancient Evidence</span> below to build subject knowledge &amp; practise quoting.'
            }
          </div>
        </div>
      </header>

      <!-- Sticky 1-Row Classroom Dock -->
      <div class="ocr-sticky-dock" style="gap:6px;">
        <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;">
          ${
            lesson.do_now
              ? `<button type="button" id="ocr-btn-donow" class="ocr-dock-btn" onclick="window.ocrToggleDoNowDrawer && window.ocrToggleDoNowDrawer()">
              <i class="fa-solid fa-bolt" style="color:#d97706;"></i> <span>Do Now (${Array.isArray(lesson.do_now) ? lesson.do_now.length : 5})</span>
            </button>`
              : ''
          }
          <button type="button" class="ocr-dock-btn" onclick="window.openOcrAncientAtlas && window.openOcrAncientAtlas('${esc(unitId)}', '${esc(atlasEra)}', '${esc(lid || lesson.id || '')}')" style="border-color:#0284c7;color:#0369a1;background:#f0f9ff;">
            <i class="fa-solid fa-map-location-dot"></i> <span>Atlas Map</span>
          </button>
          <button type="button" class="ocr-dock-btn" onclick="window.switchView && window.switchView('timeline', '${esc(unitId)}')">
            <i class="fa-solid fa-clock-rotate-left"></i> <span>Timeline</span>
          </button>
          <button type="button" id="ocr-btn-pron" class="ocr-dock-btn" onclick="window.ocrTogglePronunciationDrawer()">
            <i class="fa-solid fa-language"></i> <span>${isDepth ? `Pronunciation (${spagWords.length})` : `SPaG (${spagWords.length})`}</span>
          </button>
          <button type="button" class="ocr-dock-btn" onclick="window.openOcrVaultFromLesson('')">
            <i class="fa-solid fa-scroll"></i> <span>${isDepth ? `Set Sources (${sources.length})` : `Authors`}</span>
          </button>
          ${
            isStaffModeActive()
              ? `<button type="button" class="ocr-dock-btn" onclick="window.openUnifiedTeacherGuidance && window.openUnifiedTeacherGuidance('${esc(unitId)}', ${Number(window.currentLessonIndex || 0)})">
              <i class="fa-solid fa-clipboard-list"></i> <span>2-Lesson Plan</span>
            </button>`
              : ''
          }
          <a href="#lesson-wb-station" class="ocr-dock-btn" style="text-decoration:none;">
            <i class="fa-solid fa-pen-nib"></i> <span>Exam Qs ↓</span>
          </a>
          <button type="button" class="ocr-dock-btn hh-hw-trigger-btn" onclick="window.openLessonHomeworkDrawer && window.openLessonHomeworkDrawer({ unitId: '${esc(unitId)}', lessonIndex: ${currentLessonIdx} })" title="Set Homework or Revision Guide for VLE (Firefly, ClassCharts, Teams, Google Classroom)" style="border-color:#93c5fd;color:#1d4ed8;background:#eff6ff;">
            <i class="fa-solid fa-clipboard-list"></i> <span>Set HW</span>
          </button>
        </div>
      </div>

      <!-- Collapsible Classical Pronunciation & 5-Mark SPaG Spelling Studio -->
      <div id="ocr-pronunciation-drawer" style="display:none;background:#fff7ed;border:1.5px solid #fdba74;border-radius:14px;padding:15px 18px;margin-bottom:18px;">
        <div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:8px;margin-bottom:10px;">
          <div>
            <strong style="font-size:0.9rem;color:#7c2d12;"><i class="fa-solid fa-volume-high"></i> Tap-to-Hear Classical Pronunciation &amp; Q5 SPaG Spelling Studio</strong>
            <div style="font-size:0.78rem;color:#9a3412;">Tap any term to hear it spoken aloud, or launch the 60-second specialist spelling check.</div>
          </div>
          <button type="button" class="ocr-dock-btn ocr-dock-btn-primary" onclick="window.ocrStartSpagSprint()">
            <i class="fa-solid fa-bolt"></i> Test My Ancient Spellings
          </button>
        </div>
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(210px,1fr));gap:8px;">
          ${vocab
            .map((v) => {
              const safeT = String(v.term || '').replace(/'/g, "\\'");
              return `
                <button type="button" onclick="window.ocrSpeakTerm('${safeT}')" style="text-align:left;background:#ffffff;border:1px solid #fed7aa;border-radius:9px;padding:8px 11px;cursor:pointer;">
                  <div style="display:flex;align-items:center;justify-content:space-between;gap:6px;">
                    <strong style="font-size:0.86rem;color:#0f172a;">${esc(v.term)}</strong>
                    <i class="fa-solid fa-volume-high" style="color:#ea580c;font-size:0.78rem;"></i>
                  </div>
                  ${(v.pronunciation || v.phonetic) ? `<div style="font-size:0.73rem;font-weight:700;color:#c2410c;margin-top:2px;">[${esc(v.pronunciation || v.phonetic)}]</div>` : ''}
                  <div style="font-size:0.76rem;color:#475569;margin-top:3px;line-height:1.38;">${esc(v.definition)}</div>
                </button>
              `;
            })
            .join('')}
        </div>
        <div id="ocr-spag-sprint-box" style="display:none;margin-top:12px;background:#ffffff;border:1.5px solid #ea580c;border-radius:10px;padding:12px 14px;"></div>
      </div>

      <!-- Collapsible Spaced-Retrieval Do Now Starter (Closed by Default so Story Beat 1 Sits Above the Fold) -->
      ${
        lesson.do_now
          ? `<section id="ocr-donow-drawer" style="display:none;background:#ffffff;border:1.5px solid #cbd5e1;border-radius:14px;padding:16px 18px;margin-bottom:20px;box-shadow:0 4px 16px rgba(15,23,42,0.06);">
              <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;margin-bottom:10px;">
                <div style="font-size:0.82rem;font-weight:800;text-transform:uppercase;letter-spacing:0.05em;color:#1e3a8a;display:flex;align-items:center;gap:7px;">
                  <i class="fa-solid fa-bolt" style="color:#f59e0b;"></i> Spaced Retrieval Starter (Do Now)
                </div>
                <button type="button" onclick="window.ocrToggleDoNowDrawer && window.ocrToggleDoNowDrawer()" style="background:#f1f5f9;border:1px solid #cbd5e1;color:#334155;border-radius:6px;padding:4px 10px;font-size:0.78rem;font-weight:700;cursor:pointer;">✕ Close</button>
              </div>
              ${renderGcseDoNowPanelHTML({ activeUnit: unitData, lesson, unitId, db: typeof window !== 'undefined' ? window.db : null })}
            </section>`
          : ''
      }

      ${renderColdOpenLede(lesson, { isKs2: false, renderAudioPlaybackBar })}

      <!-- Interleaved 5-Beat Story ↔ Ancient Witness Spine -->
      ${blocks
        .map((block, bIdx) => {
          const stg = stages[bIdx] || {};
          const spStg = spineStages[bIdx] || {};
          const beatNum = bIdx + 1;
          const isReversed = bIdx % 2 === 1;
          const dockedList = sourcesByBeat.get(beatNum) || [];
          const proseHtml = formatNarrativeProseHtml(block.text || block.content || '', vocab);
          const visualHtml = renderVisualAnchorHtml(
            block,
            unitId,
            bIdx,
            lesson.id || `lesson_${(window.currentLessonIndex || 0) + 1}`,
            atlasEra
          );
          const beatTheme = isThematic
            ? stg.theme || spStg.theme || stg.date || spStg.date || ''
            : '';
          const beatDate = !isThematic ? stg.date || spStg.date || '' : '';
          const hasCw = Boolean(
            block.concept_widget &&
              typeof block.concept_widget === 'object' &&
              (block.concept_widget.type || block.concept_widget.layout),
          );
          let blockOrganiserDrawerHtml = '';
          if (hasCw) {
            if (block.concept_widget.placement === 'post_stage_5') {
              postStage5Organisers.push({ cw: block.concept_widget, bIdx });
            } else {
              const voId = `hh-vo-${lessonSlug}-${bIdx}`;
              blockOrganiserDrawerHtml = renderVisualOrganiserDrawerHTML(block.concept_widget, {
                id: voId,
                isKs2: false,
                isPostStage5: false,
              });
              voBindQueue.push({ id: voId, cw: block.concept_widget });
            }
          }

          return `
            <article class="ocr-beat-station" id="narrative-block-${beatNum}" data-stage-num="${beatNum}">
              <div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:8px;margin-bottom:12px;padding-bottom:9px;border-bottom:1px solid #f1f5f9;">
                <div style="display:flex;align-items:center;gap:9px;flex-wrap:wrap;">
                  <span style="background:#9a3412;color:#ffffff;font-size:0.7rem;font-weight:800;padding:3px 9px;border-radius:6px;text-transform:uppercase;letter-spacing:0.05em;">
                    ${esc(block.beat_badge || `Story Beat ${beatNum}`)}${beatDate ? ` • ${esc(beatDate)}` : ''}
                  </span>
                  ${
                    isThematic && beatTheme
                      ? `<span class="ocr-theme-pill" style="background:#f0fdfa;color:#0f766e;border:1px solid #99f6e4;font-size:0.7rem;font-weight:800;padding:3px 9px;border-radius:6px;display:inline-flex;align-items:center;gap:4px;"><i class="fa-solid fa-layer-group" style="font-size:0.64rem;"></i> ${esc(beatTheme)}</span>`
                      : ''
                  }
                  <h2 style="margin:0;font-family: var(--font-display, 'Outfit', 'Inter', sans-serif);font-size:1.18rem;color:#0f172a;font-weight:800;">
                    ${esc(block.title || stg.title || `Stage ${beatNum}`)}
                  </h2>
                </div>
                <div class="ocr-beat-actions" style="display:flex;align-items:center;gap:6px;"></div>
              </div>

              <div class="ocr-beat-grid ${!visualHtml ? 'is-full-width' : isReversed ? 'is-reversed' : ''}">
                ${visualHtml ? (isReversed ? `${visualHtml}<div>${proseHtml}</div>` : `<div>${proseHtml}</div>${visualHtml}`) : `<div>${proseHtml}</div>`}
              </div>

              ${
                block.hollywood_myth_buster
                  ? `<div style="margin-top:14px;background:#fef2f2;border:1px solid #fecaca;border-left:4px solid #dc2626;border-radius:9px;padding:11px 14px;font-size:0.93rem;line-height:1.55;color:#7f1d1d;">
                  <strong><i class="fa-solid fa-film"></i> Hollywood vs Ancient Evidence:</strong> ${
                    typeof block.hollywood_myth_buster === 'object'
                      ? `<em>Myth:</em> ${esc(block.hollywood_myth_buster.myth || '')} &mdash; <strong>Evidence:</strong> ${esc(block.hollywood_myth_buster.reality || '')}`
                      : esc(block.hollywood_myth_buster)
                  }
                </div>`
                  : ''
              }

              ${
                block.myth_vs_spade
                  ? `<div id="ocr-mvs-${beatNum}" data-mvs-mode="0" style="margin-top:14px;background:#ffffff;border:1.5px solid #cbd5e1;border-radius:12px;padding:13px 15px;">
                  <div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:8px;margin-bottom:10px;">
                    <div style="display:flex;gap:6px;flex-wrap:wrap;">
                      <button type="button" class="ocr-mvs-tab" data-mvs-tab="0" onclick="window.ocrSwitchMythSpade('ocr-mvs-${beatNum}', '0')" style="background:#92400e;border:1.5px solid #92400e;color:#ffffff;border-radius:8px;padding:5px 12px;font-size:0.8rem;font-weight:800;cursor:pointer;">
                        <i class="fa-solid fa-scroll"></i> 1. ${esc(block.myth_vs_spade.literary_label || 'Literary Tradition')}
                      </button>
                      <button type="button" class="ocr-mvs-tab" data-mvs-tab="1" onclick="window.ocrSwitchMythSpade('ocr-mvs-${beatNum}', '1')" style="background:#f8fafc;border:1.5px solid #cbd5e1;color:#334155;border-radius:8px;padding:5px 12px;font-size:0.8rem;font-weight:800;cursor:pointer;">
                        <i class="fa-solid fa-trowel"></i> 2. ${esc(block.myth_vs_spade.archaeology_label || 'Clay / Archaeological Proof')}
                      </button>
                    </div>
                    <button type="button" class="ocr-mvs-all-btn" onclick="window.ocrSwitchMythSpade('ocr-mvs-${beatNum}', 'all')" style="background:#f8fafc;border:1px solid #94a3b8;color:#0f172a;border-radius:7px;padding:4px 10px;font-size:0.75rem;font-weight:800;cursor:pointer;">
                      Show Both
                    </button>
                  </div>
                  <div class="ocr-mvs-panel" data-mvs-idx="0" style="display:block;background:#fffbeb;border:1.5px solid #fde68a;border-left:5px solid #d97706;border-radius:10px;padding:13px 16px;font-size:0.96rem;line-height:1.6;color:#78350f;">
                    <div style="font-size:0.74rem;font-weight:800;text-transform:uppercase;letter-spacing:0.04em;color:#92400e;margin-bottom:4px;">${esc(block.myth_vs_spade.literary_label || 'Literary Tradition Claims')}</div>
                    ${esc(block.myth_vs_spade.myth || block.myth_vs_spade.literary_claim || '')}
                  </div>
                  <div class="ocr-mvs-panel" data-mvs-idx="1" style="display:none;margin-top:0;background:#f0fdf4;border:1.5px solid #bbf7d0;border-left:5px solid #16a34a;border-radius:10px;padding:13px 16px;font-size:0.96rem;line-height:1.6;color:#14532d;">
                    <div style="font-size:0.74rem;font-weight:800;text-transform:uppercase;letter-spacing:0.04em;color:#166534;margin-bottom:4px;">${esc(block.myth_vs_spade.archaeology_label || 'What Archaeology / Cuneiform Proves')}</div>
                    ${esc(block.myth_vs_spade.spade || block.myth_vs_spade.archaeology_fact || '')}
                  </div>
                </div>`
                  : ''
              }

              ${blockOrganiserDrawerHtml}

              ${
                stg.question
                  ? `
                <details style="margin-top:14px;background:#f8fafc;border:1.5px solid #cbd5e1;border-left:4px solid #2563eb;border-radius:10px;overflow:hidden;">
                  <summary class="ocr-collapsible-summary" style="padding:9px 13px;font-size:0.89rem;font-weight:700;color:#0f172a;">
                    <span class="ocr-summary-question"><strong style="color:#1d4ed8;margin-right:6px;">Check Beat ${beatNum}:</strong> ${esc(stg.question)}</span>
                    <span class="ocr-summary-cta" style="font-size:0.75rem;color:#1d4ed8;">Check Answer ▾</span>
                  </summary>
                  <div style="padding:10px 13px;border-top:1px solid #e2e8f0;background:#ffffff;font-size:0.88rem;line-height:1.55;color:#1e293b;">
                    ${esc(stg.model_sentence || stg.summary || '')}
                  </div>
                </details>
              `
                  : ''
              }

              ${dockedList.map(({ src, idx }) => renderWitnessStationHtml(src, idx, unitId, isDepth)).join('')}
            </article>
          `;
        })
        .join('')}

      ${
        postStage5Organisers.length > 0
          ? `<section class="hh-vo-big-picture-stack">
              ${postStage5Organisers
                .map(({ cw, bIdx }) => {
                  const voId = `hh-vo-${lessonSlug}-post-${bIdx}`;
                  voBindQueue.push({ id: voId, cw });
                  return renderVisualOrganiserDrawerHTML(cw, {
                    id: voId,
                    isKs2: false,
                    isPostStage5: true,
                  });
                })
                .join('')}
            </section>`
          : ''
      }

      <!-- Unified Stage-5 Written & Exam Practice Station (OCR J198 Board Config) -->
      ${renderStage5ExamSection({
        lesson,
        unitId,
        activeUnit: unitData,
        currentIndex: currentLessonIdx,
        isGCSE: true,
        isKs2: false,
        isKs3: false,
      })}

      ${renderLessonMuseumFieldFindHTML(unitId, currentLessonIdx)}

      <!-- Consolidate Station (Vocab Cloze, Flashcards & 20-Question Retrieval Quiz) -->
      ${renderConsolidateStationHTML(lesson)}
    </div>
  `;

  contentArea.innerHTML = html;

  contentArea.querySelectorAll('.ocr-plate-tabs').forEach((wrap) => {
    if (wrap.dataset.plateTabsBound === '1') return;
    wrap.dataset.plateTabsBound = '1';
    const btns = Array.from(wrap.querySelectorAll('[data-plate-tab-idx]'));
    const panes = Array.from(wrap.querySelectorAll('[data-plate-tab-pane]'));
    const activateTab = (targetIdx, focusBtn = false) => {
      btns.forEach((b) => {
        const active = Number(b.getAttribute('data-plate-tab-idx')) === targetIdx;
        b.classList.toggle('is-active', active);
        b.setAttribute('aria-selected', active ? 'true' : 'false');
        b.setAttribute('tabindex', active ? '0' : '-1');
        if (active && focusBtn) b.focus();
      });
      panes.forEach((p) => {
        const show = Number(p.getAttribute('data-plate-tab-pane')) === targetIdx;
        p.classList.toggle('is-hidden', !show);
        if (show) p.removeAttribute('hidden');
        else p.setAttribute('hidden', 'hidden');
      });
    };
    btns.forEach((btn, idx) => {
      btn.addEventListener('click', () => activateTab(idx, false));
      btn.addEventListener('keydown', (e) => {
        if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
          e.preventDefault();
          const dir = e.key === 'ArrowRight' ? 1 : -1;
          activateTab((idx + dir + btns.length) % btns.length, true);
        } else if (e.key === 'Home') {
          e.preventDefault();
          activateTab(0, true);
        } else if (e.key === 'End') {
          e.preventDefault();
          activateTab(btns.length - 1, true);
        }
      });
    });
  });

  voBindQueue.forEach(({ id, cw }) => {
    try {
      const el = document.getElementById(id);
      if (el) bindVisualOrganiser(el, cw, { isKs2: false });
    } catch (_) {}
  });

  // Bind interactive controllers
  try {
    initLessonExamPractice(unitId, lesson);
  } catch (_) {}
  try {
    initGcseDoNowEngine({ activeUnit: unitData, lesson, unitId });
  } catch (_) {}
  try {
    initConsolidateStation(lesson);
  } catch (_) {}
  try {
    const lessonIdx = Array.isArray(unitData?.lessons)
      ? Math.max(0, unitData.lessons.findIndex((l) => l === lesson || (l && lesson.id && l.id === lesson.id)))
      : Number(window.currentLessonIndex || 0);
    initLaptopModeForLesson({
      container: contentArea,
      unitData,
      unitId,
      lesson,
      lessonIndex: lessonIdx,
    });
  } catch (_) {}
  try {
    initLessonChromeV2({ container: contentArea, isOcr: true });
  } catch (_) {}

  window._ocrActiveLessonVocab = vocab;
  window._ocrActiveLessonSources = sources;
  window._ocrActiveUnitId = unitId;
  window._ocrActiveUnitData = unitData;

  setTimeout(() => {
    try {
      const cleanUrl = new URL(window.location.href);
      const urlStage = cleanUrl.searchParams.get('stage');
      if (urlStage) {
        const stageToJump = parseInt(urlStage, 10);
        cleanUrl.searchParams.delete('stage');
        try {
          window.history.replaceState(window.history.state || {}, '', cleanUrl);
        } catch (_) {}
        if (stageToJump && typeof window.jumpToNarrativeBlock === 'function') {
          window.jumpToNarrativeBlock(stageToJump);
        }
      }
      if (typeof window.runPendingQuestionDeepLink === 'function') {
        window.runPendingQuestionDeepLink();
      }
    } catch (_) {}
  }, 120);
}

if (typeof window !== 'undefined') {
  window.ocrToggleDoNowDrawer = function () {
    const el = document.getElementById('ocr-donow-drawer');
    const pron = document.getElementById('ocr-pronunciation-drawer');
    const btn = document.getElementById('ocr-btn-donow');
    if (!el) return;
    const opening = el.style.display === 'none';
    el.style.display = opening ? 'block' : 'none';
    if (opening && pron) pron.style.display = 'none';
    if (btn) {
      btn.style.background = opening ? '#fef3c7' : '';
      btn.style.borderColor = opening ? '#d97706' : '';
    }
  };

  window.ocrOpenFocusedSceneReader = function (srcIdx) {
    const src = (window._ocrActiveLessonSources || [])[srcIdx];
    if (!src) return;
    const scenes = Array.isArray(src.full_set_scenes)
      ? src.full_set_scenes
      : Array.isArray(src.full_scenes)
        ? src.full_scenes
        : [];
    if (scenes.length === 0) return;

    document.getElementById('ocr-focused-scene-modal')?.remove();
    const modal = document.createElement('div');
    modal.id = 'ocr-focused-scene-modal';
    modal.style.cssText =
      'position:fixed;inset:0;z-index:10065;background:rgba(15,23,42,0.72);backdrop-filter:blur(4px);display:flex;align-items:center;justify-content:center;padding:18px;box-sizing:border-box;';

    const readerId = `focused_src_${srcIdx}`;
    modal.innerHTML = `
      <div style="background:#ffffff;border-radius:16px;width:100%;max-width:860px;max-height:88vh;display:flex;flex-direction:column;overflow:hidden;box-shadow:0 24px 60px rgba(0,0,0,0.45);border:1.5px solid #e2e8f0;">
        <div style="background:linear-gradient(135deg,#431407 0%,#7c2d12 55%,#9a3412 100%);color:#ffffff;padding:16px 22px;display:flex;align-items:center;justify-content:space-between;gap:12px;">
          <div>
            <div style="font-size:0.72rem;font-weight:800;text-transform:uppercase;letter-spacing:0.06em;color:#fed7aa;margin-bottom:3px;">
              ★ Prescribed Set Text • Full Scene-by-Scene Modern English
            </div>
            <h3 style="margin:0;font-family: var(--font-display, 'Outfit', 'Inter', sans-serif);font-size:1.24rem;color:#ffffff;">${esc(src.citation || src.title || 'Set Text')}</h3>
          </div>
          <button type="button" id="ocr-focused-close" style="background:rgba(255,255,255,0.16);border:1px solid rgba(255,255,255,0.35);color:#ffffff;padding:7px 14px;border-radius:8px;font-weight:800;font-size:0.84rem;cursor:pointer;">✕ Close</button>
        </div>
        <div class="ocr-scene-tabs-wrap" data-vault-scenes="${readerId}" style="display:flex;flex-direction:column;flex:1;overflow:hidden;">
          <div style="background:#ffffff;border-bottom:2px solid #e2e8f0;padding:0 22px;display:flex;gap:4px;flex-wrap:wrap;flex-shrink:0;">
            ${scenes
              .map(
                (sc, idx) => `
              <button type="button" class="ocr-scene-tab-btn" data-scene-idx="${idx}" onclick="window.ocrSwitchVaultScene('${readerId}', ${idx})" style="padding:11px 14px;border:none;border-bottom:3px solid ${idx === 0 ? '#9a3412' : 'transparent'};margin-bottom:-2px;background:transparent;font-size:0.85rem;font-weight:800;cursor:pointer;color:${idx === 0 ? '#9a3412' : '#475569'};">
                ${esc(sc.tab || sc.label || `Scene ${idx + 1}`)}
              </button>
            `,
              )
              .join('')}
          </div>
          <div style="padding:20px 24px;overflow-y:auto;flex:1;background:#f8fafc;">
            ${scenes
              .map(
                (sc, idx) => `
              <div class="ocr-scene-panel" data-scene-panel="${idx}" style="display:${idx === 0 ? 'block' : 'none'};background:#ffffff;border:1px solid #e2e8f0;border-radius:12px;padding:18px 22px;font-family:'Lora',Georgia,serif;font-size:1.03rem;line-height:1.75;color:#1e293b;">
                ${sc.heading ? `<div style="font-family:'Inter',sans-serif;font-weight:800;font-size:0.92rem;color:#9a3412;margin-bottom:10px;">${esc(sc.heading)}</div>` : ''}
                ${highlightGreenQuotesHtml(esc(sc.text || ''), src.golden_quotes)}
              </div>
            `,
              )
              .join('')}
          </div>
        </div>
      </div>
    `;

    const closeFocused = () => {
      document.removeEventListener('keydown', onEsc);
      modal.remove();
    };
    const onEsc = (e) => {
      if (e.key === 'Escape') closeFocused();
    };
    document.addEventListener('keydown', onEsc);
    modal.querySelector('#ocr-focused-close')?.addEventListener('click', closeFocused);
    modal.addEventListener('click', (e) => {
      if (e.target === modal) closeFocused();
    });
    document.body.appendChild(modal);
  };

  window.ocrExpandDiagram = function (diagId, title = 'Historical Diagram') {
    const srcEl = document.getElementById(diagId);
    if (!srcEl) return;
    document.getElementById('ocr-diagram-zoom-modal')?.remove();
    const modal = document.createElement('div');
    modal.id = 'ocr-diagram-zoom-modal';
    modal.style.cssText =
      'position:fixed;inset:0;z-index:10060;background:rgba(15,23,42,0.82);backdrop-filter:blur(4px);display:flex;align-items:center;justify-content:center;padding:20px;box-sizing:border-box;';
    modal.innerHTML = `
      <div style="background:#ffffff;border-radius:16px;max-width:960px;width:100%;padding:20px 22px;box-shadow:0 24px 60px rgba(0,0,0,0.45);">
        <div style="display:flex;align-items:center;justify-content:space-between;gap:12px;margin-bottom:14px;">
          <h3 style="margin:0;font-family: var(--font-display, 'Outfit', 'Inter', sans-serif);font-size:1.25rem;color:#0f172a;">${esc(title)}</h3>
          <button type="button" onclick="document.getElementById('ocr-diagram-zoom-modal')?.remove()" style="background:#0f172a;color:#ffffff;border:none;border-radius:8px;padding:7px 14px;font-weight:800;font-size:0.84rem;cursor:pointer;">✕ Close</button>
        </div>
        <div style="width:100%;background:#f8fafc;border:1px solid #e2e8f0;border-radius:10px;padding:12px;">${srcEl.innerHTML}</div>
      </div>
    `;
    modal.addEventListener('click', (e) => {
      if (e.target === modal) modal.remove();
    });
    document.body.appendChild(modal);
  };
  window.ocrSpeakTerm = function (text) {
    if (!text || typeof window.speechSynthesis === 'undefined') return;
    try {
      window.speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(String(text));
      u.lang = 'en-GB';
      u.rate = 0.94;
      window.speechSynthesis.speak(u);
    } catch (_) {}
  };

  window.ocrTogglePronunciationDrawer = function () {
    const el = document.getElementById('ocr-pronunciation-drawer');
    if (el) el.style.display = el.style.display === 'none' ? 'block' : 'none';
  };

  window.ocrStartSpagSprint = function () {
    const box = document.getElementById('ocr-spag-sprint-box');
    const vocab = (window._ocrActiveLessonVocab || []).filter((v) => v && v.term);
    if (!box || vocab.length === 0) return;
    box.style.display = 'block';
    let idx = 0;

    const renderStep = () => {
      const item = vocab[idx];
      const safeDef = esc(item.definition || '');
      const safeTerm = String(item.term || '');
      const hintMask = `${safeTerm[0]}${' _'.repeat(Math.max(2, safeTerm.length - 2))} ${safeTerm[safeTerm.length - 1]}`;
      box.innerHTML = `
        <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:6px;">
          <span style="font-size:0.75rem;font-weight:800;color:#9a3412;text-transform:uppercase;">Q5 SPaG Specialist Spelling ${idx + 1} of ${vocab.length}</span>
          <button type="button" class="ocr-dock-btn" onclick="window.ocrSpeakTerm('${safeTerm.replace(/'/g, "\\'")}')"><i class="fa-solid fa-volume-high"></i> Hear Word Again</button>
        </div>
        <div style="font-size:0.86rem;color:#1e293b;margin-bottom:8px;"><strong>Clue:</strong> ${safeDef} <span style="color:#64748b;">(Shape: <code>${esc(hintMask)}</code>)</span></div>
        <div style="display:flex;gap:8px;flex-wrap:wrap;">
          <input id="ocr-spag-input" type="text" autocomplete="off" spellcheck="false" placeholder="Type exact ancient spelling..." style="flex:1;min-width:200px;padding:8px 11px;font-size:16px;border:1.5px solid #cbd5e1;border-radius:8px;" />
          <button type="button" id="ocr-spag-check-btn" class="ocr-dock-btn ocr-dock-btn-primary">Check Spelling</button>
        </div>
        <div id="ocr-spag-feedback" style="margin-top:8px;font-size:0.84rem;font-weight:700;"></div>
      `;
      window.ocrSpeakTerm(safeTerm);
      const inp = box.querySelector('#ocr-spag-input');
      const fb = box.querySelector('#ocr-spag-feedback');
      const check = () => {
        const val = (inp?.value || '').trim();
        if (!val) return;
        if (val.toLowerCase() === safeTerm.toLowerCase()) {
          fb.style.color = '#15803d';
          fb.innerHTML = `✅ Spot on! <strong>${esc(safeTerm)}</strong> — locked in for 5-mark SPaG.`;
          setTimeout(() => {
            idx = (idx + 1) % vocab.length;
            renderStep();
          }, 1100);
        } else {
          fb.style.color = '#b91c1c';
          fb.innerHTML = `Almost! Exact spelling: <strong>${esc(safeTerm)}</strong> ${item.pronunciation ? `[${esc(item.pronunciation)}]` : ''} — type it once more to lock it in.`;
        }
      };
      box.querySelector('#ocr-spag-check-btn')?.addEventListener('click', check);
      inp?.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') check();
      });
      inp?.focus();
    };
    renderStep();
  };

  window.ocrFlipCoin = function (domId) {
    const lab = document.getElementById(`${domId}-lab`);
    const inner = document.getElementById(`${domId}-coin-inner`);
    const lbl = document.getElementById(`${domId}-flip-lbl`);
    if (!inner) return;
    const obvLabel = lab?.getAttribute('data-obv-label') || 'Obverse (Front)';
    const revLabel = lab?.getAttribute('data-rev-label') || 'Reverse (Back)';
    const flipped = inner.classList.toggle('is-flipped');
    if (lbl) {
      lbl.textContent = flipped
        ? `Flip Coin: View ${obvLabel}`
        : `Flip Coin: View ${revLabel}`;
    }
  };

  window.ocrToggleBothCoinSides = function (domId) {
    const stage3d = document.getElementById(`${domId}-3d-stage`);
    const sideBySide = document.getElementById(`${domId}-side-by-side`);
    const flipBtn = document.getElementById(`${domId}-flip-btn`);
    const bothBtn = document.getElementById(`${domId}-both-sides-btn`);
    if (!stage3d || !sideBySide) return;
    const showingBoth = sideBySide.style.display === 'none';
    sideBySide.style.display = showingBoth ? 'grid' : 'none';
    stage3d.style.display = showingBoth ? 'none' : 'block';
    if (flipBtn) flipBtn.style.display = showingBoth ? 'none' : 'inline-flex';
    if (bothBtn) {
      bothBtn.innerHTML = showingBoth
        ? '<i class="fa-solid fa-rotate"></i> <span>Single 3D Flip View</span>'
        : '<i class="fa-solid fa-columns"></i> <span>Show Both Sides</span>';
    }
  };

  window.ocrToggleColdTest = function (domId) {
    const lab = document.getElementById(`${domId}-lab`);
    const btn = document.getElementById(`${domId}-cold-btn`);
    if (!lab) return;
    const nextCold = lab.getAttribute('data-cold-mode') !== '1';
    lab.setAttribute('data-cold-mode', nextCold ? '1' : '0');
    lab.querySelectorAll('.ocr-hs-detail').forEach((d) => {
      d.style.filter = nextCold ? 'blur(6px)' : 'none';
      d.title = nextCold ? 'Tap card to reveal clue' : '';
    });
    if (btn) {
      btn.innerHTML = nextCold
        ? '<i class="fa-solid fa-eye"></i> <span>Reveal All Artefact Clues</span>'
        : '<i class="fa-solid fa-crosshairs"></i> <span>Test Me Cold (Hide Clues)</span>';
    }
  };

  window.ocrToggleArtefactPins = function (domId) {
    const lab = document.getElementById(`${domId}-lab`);
    const btn = document.getElementById(`${domId}-pins-btn`);
    if (!lab) return;
    const hidden = lab.classList.toggle('ocr-pins-hidden');
    if (btn) {
      btn.innerHTML = hidden
        ? '<i class="fa-solid fa-location-dot"></i> <span>Show Pins</span>'
        : '<i class="fa-regular fa-eye-slash"></i> <span>Hide Pins</span>';
    }
  };

  window.ocrSelectHotspot = function (domId, hIdx) {
    const lab = document.getElementById(`${domId}-lab`);
    const inner = document.getElementById(`${domId}-coin-inner`);
    if (!lab) return;
    lab.classList.remove('ocr-pins-hidden');
    const pinsBtn = document.getElementById(`${domId}-pins-btn`);
    if (pinsBtn) {
      pinsBtn.innerHTML = '<i class="fa-regular fa-eye-slash"></i> <span>Hide Pins</span>';
    }
    lab.querySelectorAll('.ocr-hotspot-pin').forEach((pin) => {
      pin.classList.toggle('is-active', Number(pin.getAttribute('data-pin-idx')) === Number(hIdx));
    });
    const listWrap = document.getElementById(`${domId}-hotspot-list`);
    const showingAll = listWrap && listWrap.getAttribute('data-hs-show-all') === '1';
    lab.querySelectorAll('.ocr-hs-nav-pill').forEach((pill) => {
      const match = Number(pill.getAttribute('data-hs-pill')) === Number(hIdx);
      pill.style.background = match ? '#059669' : '#ffffff';
      pill.style.borderColor = match ? '#059669' : '#cbd5e1';
      pill.style.color = match ? '#ffffff' : '#334155';
    });
    lab.querySelectorAll('.ocr-hotspot-card').forEach((card) => {
      const match = Number(card.getAttribute('data-hidx')) === Number(hIdx);
      card.style.display = showingAll || match ? 'block' : 'none';
      card.style.background = match ? '#ecfdf5' : '#f8fafc';
      card.style.borderColor = match ? '#34d399' : '#e2e8f0';
      if (match) {
        const det = card.querySelector('.ocr-hs-detail');
        if (det) det.style.filter = 'none';
        const sideAttr = card.getAttribute('data-side');
        const isRev = sideAttr ? sideAttr === 'reverse' : card.textContent.includes('Reverse');
        if (inner) {
          inner.classList.toggle('is-flipped', isRev);
          const lbl = document.getElementById(`${domId}-flip-lbl`);
          if (lbl) {
            const obvLabel = lab.getAttribute('data-obv-label') || 'Obverse (Front)';
            const revLabel = lab.getAttribute('data-rev-label') || 'Reverse (Back)';
            lbl.textContent = isRev
              ? `Flip Coin: View ${obvLabel}`
              : `Flip Coin: View ${revLabel}`;
          }
        }
      }
    });
  };

  window.ocrToggleAllHotspotCards = function (domId) {
    const listWrap = document.getElementById(`${domId}-hotspot-list`);
    const btn = document.getElementById(`${domId}-hs-all-btn`);
    if (!listWrap) return;
    const nextAll = listWrap.getAttribute('data-hs-show-all') !== '1';
    listWrap.setAttribute('data-hs-show-all', nextAll ? '1' : '0');
    const cards = Array.from(listWrap.querySelectorAll('.ocr-hotspot-card'));
    cards.forEach((c, idx) => {
      if (nextAll) {
        c.style.display = 'block';
      } else {
        const activePill = listWrap.querySelector('.ocr-hs-nav-pill[style*="rgb(5, 150, 105)"], .ocr-hs-nav-pill[style*="#059669"]');
        const activeIdx = activePill ? Number(activePill.getAttribute('data-hs-pill')) : 0;
        c.style.display = idx === activeIdx ? 'block' : 'none';
      }
    });
    if (btn) {
      btn.textContent = nextAll ? 'Single Clue View' : `Show All (${cards.length})`;
      btn.style.background = nextAll ? '#0f172a' : '#f8fafc';
      btn.style.color = nextAll ? '#ffffff' : '#0f172a';
    }
  };

  window.openOcrVaultFromLesson = function (focusVaultId = '') {
    openPrescribedSourcesVaultModal(
      window._ocrActiveUnitId || window.currentUnitId,
      window._ocrActiveUnitData || window.currentUnitData,
      focusVaultId ? 'sources' : '',
      focusVaultId,
    );
  };

  window.ocrSetStepperIdx = function (stepDomId, targetOrDelta, isRelative) {
    const wrap = document.getElementById(stepDomId);
    if (!wrap) return;
    const cards = Array.from(wrap.querySelectorAll('.ocr-stepper-card'));
    if (!cards.length) return;
    if (wrap.getAttribute('data-show-all') === '1') {
      window.ocrToggleStepperAll(stepDomId, false);
    }
    const cur = Number(wrap.getAttribute('data-active-step') || 0);
    const next = isRelative
      ? (cur + Number(targetOrDelta) + cards.length) % cards.length
      : Math.max(0, Math.min(cards.length - 1, Number(targetOrDelta)));
    wrap.setAttribute('data-active-step', String(next));
    const stack = wrap.querySelector('.ocr-stepper-cards-stack');
    if (stack) {
      stack.style.display = 'grid';
      stack.style.gridTemplateColumns = 'minmax(0, 1fr)';
      stack.style.flexDirection = '';
    }
    cards.forEach((c, idx) => {
      const visible = idx === next;
      c.style.display = 'flex';
      c.style.flexDirection = 'column';
      c.style.gridArea = '1 / 1';
      c.style.visibility = visible ? 'visible' : 'hidden';
      c.style.opacity = visible ? '1' : '0';
      c.style.pointerEvents = visible ? 'auto' : 'none';
      c.style.zIndex = visible ? '1' : '0';
      c.setAttribute('aria-hidden', visible ? 'false' : 'true');
      c.inert = !visible;
    });
    wrap.querySelectorAll('.ocr-stepper-pill').forEach((p, idx) => {
      const active = idx === next;
      p.style.background = active ? '#ea580c' : '#ffffff';
      p.style.borderColor = active ? '#ea580c' : '#cbd5e1';
      p.style.color = active ? '#ffffff' : '#334155';
    });
  };

  window.ocrAdvanceStepperCard = function (stepDomId, ev) {
    const wrap = document.getElementById(stepDomId);
    if (!wrap || wrap.getAttribute('data-show-all') === '1') return;
    if (ev && window.getSelection && String(window.getSelection()).length > 0) return;
    window.ocrSetStepperIdx(stepDomId, 1, true);
  };

  window.ocrToggleStepperAll = function (stepDomId, forceState) {
    const wrap = document.getElementById(stepDomId);
    if (!wrap) return;
    const cards = Array.from(wrap.querySelectorAll('.ocr-stepper-card'));
    const nav = document.getElementById(`${stepDomId}-nav`);
    const btn = document.getElementById(`${stepDomId}-all-btn`);
    const showAll =
      typeof forceState === 'boolean' ? forceState : wrap.getAttribute('data-show-all') !== '1';
    wrap.setAttribute('data-show-all', showAll ? '1' : '0');
    const cur = Number(wrap.getAttribute('data-active-step') || 0);
    const stack = wrap.querySelector('.ocr-stepper-cards-stack');
    if (stack) {
      if (showAll) {
        stack.style.display = 'flex';
        stack.style.flexDirection = 'column';
      } else {
        stack.style.display = 'grid';
        stack.style.gridTemplateColumns = 'minmax(0, 1fr)';
        stack.style.flexDirection = '';
      }
    }
    cards.forEach((c, idx) => {
      const visible = showAll || idx === cur;
      c.style.display = 'flex';
      c.style.flexDirection = 'column';
      c.style.gridArea = showAll ? 'auto' : '1 / 1';
      c.style.visibility = visible ? 'visible' : 'hidden';
      c.style.opacity = visible ? '1' : '0';
      c.style.pointerEvents = visible ? 'auto' : 'none';
      c.style.zIndex = showAll ? 'auto' : visible ? '1' : '0';
      if (showAll) {
        c.removeAttribute('aria-hidden');
      } else {
        c.setAttribute('aria-hidden', visible ? 'false' : 'true');
      }
      c.inert = !visible;
      c.style.cursor = showAll ? 'default' : 'pointer';
      const hint = c.querySelector('.ocr-stepper-tap-hint');
      if (hint) hint.style.display = showAll ? 'none' : 'inline';
    });
    if (nav) nav.style.display = showAll ? 'none' : 'flex';
    if (btn) {
      btn.textContent = showAll ? 'Single Card View' : `Show All (${cards.length})`;
      btn.style.background = showAll ? '#0f172a' : '#f8fafc';
      btn.style.color = showAll ? '#ffffff' : '#0f172a';
    }
  };

  window.ocrSwitchMythSpade = function (domId, target) {
    const wrap = document.getElementById(domId);
    if (!wrap) return;
    const panels = Array.from(wrap.querySelectorAll('.ocr-mvs-panel'));
    const tabs = Array.from(wrap.querySelectorAll('.ocr-mvs-tab'));
    const allBtn = wrap.querySelector('.ocr-mvs-all-btn');
    const curMode = wrap.getAttribute('data-mvs-mode') || '0';
    const nextMode = target === 'all' ? (curMode === 'all' ? '0' : 'all') : String(target);
    wrap.setAttribute('data-mvs-mode', nextMode);
    panels.forEach((p, idx) => {
      if (nextMode === 'all') {
        p.style.display = 'block';
        p.style.marginTop = idx === 1 ? '10px' : '0';
      } else {
        p.style.display = String(idx) === nextMode ? 'block' : 'none';
        p.style.marginTop = '0';
      }
    });
    tabs.forEach((t, idx) => {
      const active = nextMode !== 'all' && String(idx) === nextMode;
      const accent = idx === 0 ? '#92400e' : '#166534';
      t.style.background = active ? accent : '#f8fafc';
      t.style.borderColor = active ? accent : '#cbd5e1';
      t.style.color = active ? '#ffffff' : '#334155';
    });
    if (allBtn) {
      const isAll = nextMode === 'all';
      allBtn.textContent = isAll ? 'Single Card View' : 'Show Both';
      allBtn.style.background = isAll ? '#0f172a' : '#f8fafc';
      allBtn.style.color = isAll ? '#ffffff' : '#0f172a';
    }
  };
}
