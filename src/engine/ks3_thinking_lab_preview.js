/**
 * KS3 Interactive Thinking Lab & Workbook Scaffolding Engine (`Page P+2` Digital Mirror)
 * Renders Core KS3 Edition v2 & Legacy workbook tasks with sidecar-driven interactive
 * scaffolding (zero spoilers by default: Clean/Blank -> Hint -> Check Note).
 */

import { isExerciseBookMode, isFrozenClassroomUnit } from './school_config.js';
import { canAccessUnitPdfs } from '../data/unit_resources_catalog.js';

const ks3SidecarCache = new Map();
const ks3CardStateMap = new WeakMap();
let ks3TlabStylesInjected = false;
let ks3EventsBound = false;

const KS3_NO_SCAFFOLD_UNITS = new Set([
  'the_shoah',
  'great_war_part2',
  'monarchy_religion_power',
  'medieval_england',
]);

function esc(s) {
  return String(s ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

const KS3_TLAB_PREVIEW_CSS = `
      .ks3-tlab-card {
        background: #ffffff;
        border: 1.5px solid #cbd5e1;
        border-top: 4px solid #9a3412;
        border-radius: 10px;
        overflow: hidden;
        margin-bottom: 12px;
        box-shadow: 0 2px 8px rgba(15, 23, 42, 0.05);
        hyphens: none;
        -webkit-hyphens: none;
      }
      .ks3-tlab-header {
        background: linear-gradient(135deg, #fff7ed 0%, #ffedd5 100%);
        border-bottom: 1.5px solid #fed7aa;
        padding: 12px 16px;
        display: flex;
        justify-content: space-between;
        align-items: flex-start;
        gap: 12px;
        flex-wrap: wrap;
      }
      .ks3-tlab-badges {
        display: flex;
        align-items: center;
        gap: 7px;
        flex-wrap: wrap;
        margin-bottom: 5px;
      }
      .ks3-tlab-kicker {
        background: #9a3412;
        color: #ffffff;
        font-family: 'Inter', sans-serif;
        font-size: 0.7rem;
        font-weight: 800;
        text-transform: uppercase;
        letter-spacing: 0.04em;
        padding: 2.5px 8px;
        border-radius: 4px;
      }
      .ks3-tlab-page-pill {
        background: #ffffff;
        color: #9a3412;
        border: 1px solid #fdba74;
        font-family: 'Inter', sans-serif;
        font-size: 0.72rem;
        font-weight: 800;
        padding: 2px 8px;
        border-radius: 12px;
      }
      .ks3-tlab-title {
        margin: 0;
        font-family: 'Playfair Display', Georgia, serif;
        font-size: 1.08rem;
        font-weight: 800;
        color: #0f172a;
        line-height: 1.25;
      }
      .ks3-tlab-bridge {
        margin-top: 4px;
        font-size: 0.82rem;
        color: #334155;
        line-height: 1.48;
      }
      .ks3-tlab-live-actions {
        display: flex;
        align-items: center;
        gap: 7px;
        flex-wrap: wrap;
        flex-shrink: 0;
      }
      .ks3-tlab-pdf-btn {
        background: #ffffff;
        color: #1e3a8a;
        border: 1.5px solid #93c5fd;
        border-radius: 7px;
        padding: 6.5px 11px;
        font-size: 0.77rem;
        font-weight: 800;
        text-decoration: none;
        display: inline-flex;
        align-items: center;
        gap: 6px;
        white-space: nowrap;
        cursor: pointer;
        box-shadow: 0 1px 2px rgba(15, 23, 42, 0.05);
        transition: background-color 0.15s ease, border-color 0.15s ease;
      }
      .ks3-tlab-pdf-btn:hover {
        background: #eff6ff;
        border-color: #3b82f6;
      }
      .ks3-tlab-pdf-btn--secondary {
        color: #166534;
        border-color: #86efac;
      }
      .ks3-tlab-pdf-btn--secondary:hover {
        background: #f0fdf4;
        border-color: #22c55e;
      }
      .ks3-tlab-body {
        padding: 14px 16px;
        background: #faf8f4;
      }
      .ks3-tlab-pie-grid {
        display: grid;
        grid-template-columns: 200px 1fr;
        gap: 16px;
        align-items: center;
      }
      .ks3-tlab-2col {
        display: grid;
        grid-template-columns: 1fr 1fr;
        gap: 10px;
      }
      .ks3-tlab-3col {
        display: grid;
        grid-template-columns: repeat(3, 1fr);
        gap: 8px;
      }
      .ks3-tlab-map-grid {
        display: grid;
        grid-template-columns: minmax(0, 1.35fr) minmax(0, 1fr);
        gap: 12px;
        align-items: stretch;
      }
      .ks3-tlab-factor-card {
        border: 1.2px solid #cbd5e1;
        border-left: 3.5px solid #0f284e;
        border-radius: 7px;
        padding: 10px 12px;
        background: #ffffff;
      }
      .ks3-tlab-source-box {
        border: 1.4px solid #cbd5e1;
        border-left: 4px solid #0f284e;
        border-radius: 8px;
        padding: 12px 14px;
        background: #ffffff;
        margin-top: 12px;
      }
      .ks3-tlab-interp-card {
        border: 1.4px solid #cbd5e1;
        border-radius: 8px;
        padding: 12px 14px;
        background: #ffffff;
        display: flex;
        flex-direction: column;
        gap: 6px;
      }
      .ks3-tlab-pyramid-tier {
        border: 1.5px solid #0f284e;
        border-radius: 6px;
        background: #ffffff;
        padding: 6px 10px;
        text-align: center;
        font-size: 0.78rem;
        font-weight: 800;
        color: #0f284e;
      }

      /* Interactive Scaffolding Controls (BDA-Friendly & Accessible) */
      .ks3-tlab-card button:focus-visible,
      .ks3-tlab-card select:focus-visible,
      .ks3-tlab-card [tabindex]:focus-visible {
        outline: 3px solid #9a3412;
        outline-offset: 2px;
      }
      .ks3-tlab-toolbar {
        display: flex;
        align-items: center;
        justify-content: space-between;
        flex-wrap: wrap;
        gap: 8px;
        background: #f1ede4;
        border: 1.2px solid #d6cfc2;
        border-radius: 8px;
        padding: 8px 11px;
        margin-bottom: 10px;
      }
      .ks3-tlab-toolbar-label {
        font-size: 0.78rem;
        font-weight: 800;
        color: #0f284e;
        display: inline-flex;
        align-items: center;
        gap: 6px;
      }
      .ks3-tlab-btn-group {
        display: inline-flex;
        flex-wrap: wrap;
        gap: 6px;
        align-items: center;
      }
      .ks3-tlab-mode-btn {
        background: #ffffff;
        color: #0f284e;
        border: 1.4px solid #94a3b8;
        border-radius: 6px;
        padding: 5px 10px;
        min-height: 32px;
        font-family: 'Inter', sans-serif;
        font-size: 0.77rem;
        font-weight: 700;
        cursor: pointer;
        display: inline-flex;
        align-items: center;
        gap: 5px;
        transition: background-color 0.14s ease, border-color 0.14s ease, color 0.14s ease;
      }
      .ks3-tlab-mode-btn:hover {
        background: #eff6ff;
        border-color: #0f284e;
      }
      .ks3-tlab-mode-btn[aria-pressed="true"] {
        background: #0f284e;
        color: #ffffff;
        border-color: #0f284e;
      }
      .ks3-tlab-mode-btn--accent[aria-pressed="true"] {
        background: #9a3412;
        border-color: #9a3412;
        color: #ffffff;
      }
      .ks3-tlab-mode-btn--check[aria-pressed="true"] {
        background: #166534;
        border-color: #166534;
        color: #ffffff;
      }

      /* Map Overlay & Reserved Inspector (CLS = 0) */
      .ks3-tlab-map-stage {
        position: relative;
        width: 100%;
        border: 1.4px solid #cbd5e1;
        border-radius: 8px;
        background: #ffffff;
        overflow: hidden;
      }
      .ks3-tlab-map-stage img {
        display: block;
        width: 100%;
        height: auto;
      }
      .ks3-tlab-map-overlay {
        position: absolute;
        inset: 0;
        width: 100%;
        height: 100%;
        pointer-events: none;
        overflow: visible;
      }
      .ks3-tlab-map-overlay.is-interactive {
        pointer-events: auto;
      }
      .ks3-tlab-map-pin-hit {
        cursor: pointer;
      }
      .ks3-tlab-map-pin-hit:focus-visible circle.ks3-pin-ring {
        stroke: #9a3412;
        stroke-width: 3px;
      }
      .ks3-tlab-pin-strip {
        display: flex;
        flex-wrap: wrap;
        gap: 6px;
        margin-top: 8px;
      }
      .ks3-tlab-pin-chip {
        background: #ffffff;
        border: 1.3px solid #cbd5e1;
        border-radius: 999px;
        padding: 4px 10px;
        min-height: 30px;
        font-size: 0.76rem;
        font-weight: 700;
        color: #0f284e;
        cursor: pointer;
        display: inline-flex;
        align-items: center;
        gap: 6px;
      }
      .ks3-tlab-pin-chip:hover {
        border-color: #9a3412;
        background: #fff7ed;
      }
      .ks3-tlab-pin-chip[aria-pressed="true"] {
        background: #9a3412;
        border-color: #9a3412;
        color: #ffffff;
      }
      .ks3-tlab-pin-num {
        width: 18px;
        height: 18px;
        border-radius: 50%;
        background: #0f284e;
        color: #ffffff;
        font-size: 0.68rem;
        font-weight: 800;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        flex-shrink: 0;
      }
      .ks3-tlab-pin-chip[aria-pressed="true"] .ks3-tlab-pin-num {
        background: #ffffff;
        color: #9a3412;
      }
      .ks3-tlab-inspector {
        min-height: 82px;
        margin-top: 8px;
        padding: 10px 12px;
        border-radius: 8px;
        border: 1.4px solid #cbd5e1;
        border-left: 4px solid #0f284e;
        background: #ffffff;
        display: flex;
        flex-direction: column;
        justify-content: center;
        gap: 6px;
        font-size: 0.84rem;
        line-height: 1.5;
        color: #1e293b;
      }
      .ks3-tlab-inspector--hint {
        background: #fffbeb;
        border-color: #f59e0b;
        border-left-color: #d97706;
      }
      .ks3-tlab-inspector--checked {
        background: #f0fdf4;
        border-color: #86efac;
        border-left-color: #16a34a;
      }

      /* Interactive Table Cells & Responsive @container Stacking */
      .ks3-tlab-table-region {
        container-type: inline-size;
        overflow-x: auto;
        border: 1.2px solid #cbd5e1;
        border-radius: 8px;
        margin-bottom: 10px;
        background: #ffffff;
      }
      .ks3-tlab-table {
        width: 100%;
        border-collapse: collapse;
        font-size: 0.83rem;
        line-height: 1.5;
      }
      .ks3-tlab-table th {
        padding: 8px 10px;
        text-align: left;
        font-weight: 800;
        background: #0f284e;
        color: #ffffff;
        border-right: 1px solid rgba(255, 255, 255, 0.2);
      }
      .ks3-tlab-table td {
        padding: 8px 10px;
        color: #0f172a;
        border-top: 1px solid #cbd5e1;
        border-right: 1px solid #cbd5e1;
        vertical-align: top;
      }
      .ks3-tlab-table td:last-child,
      .ks3-tlab-table th:last-child {
        border-right: 0;
      }
      .ks3-tlab-rowhead {
        font-weight: 800;
        color: #0f284e;
        background: #f8fafc;
        min-width: 145px;
      }
      .ks3-tlab-cell-btn {
        width: 100%;
        text-align: left;
        background: #f8fafc;
        border: 1.2px dashed #94a3b8;
        border-radius: 6px;
        padding: 7px 9px;
        min-height: 36px;
        font-family: 'Inter', sans-serif;
        font-size: 0.81rem;
        line-height: 1.48;
        color: #475569;
        cursor: pointer;
        display: flex;
        flex-direction: column;
        gap: 4px;
        transition: background-color 0.14s ease, border-color 0.14s ease;
      }
      .ks3-tlab-cell-btn:hover {
        border-color: #9a3412;
        background: #fff7ed;
        color: #0f172a;
      }
      .ks3-tlab-cell-btn[data-state="hint"] {
        border-style: solid;
        border-color: #f59e0b;
        background: #fffbeb;
        color: #78350f;
      }
      .ks3-tlab-cell-btn[data-state="check"] {
        border-style: solid;
        border-color: #22c55e;
        background: #f0fdf4;
        color: #14532d;
      }
      .ks3-tlab-cell-badge {
        display: inline-flex;
        align-items: center;
        gap: 5px;
        font-size: 0.7rem;
        font-weight: 800;
        text-transform: uppercase;
        letter-spacing: 0.03em;
      }
      .ks3-tlab-mini-note-btn {
        margin-top: 5px;
        display: inline-flex;
        align-items: center;
        gap: 4px;
        background: #f1ede4;
        border: 1px solid #cbd5e1;
        border-radius: 5px;
        padding: 3px 8px;
        font-size: 0.72rem;
        font-weight: 700;
        color: #0f284e;
        cursor: pointer;
      }
      .ks3-tlab-mini-note-btn:hover {
        background: #fffbeb;
        border-color: #d97706;
      }

      @container (max-width: 560px) {
        .ks3-tlab-table thead {
          position: absolute;
          width: 1px;
          height: 1px;
          overflow: hidden;
          clip-path: inset(50%);
        }
        .ks3-tlab-table,
        .ks3-tlab-table tbody,
        .ks3-tlab-table tr,
        .ks3-tlab-table td {
          display: block;
          width: 100%;
          box-sizing: border-box;
        }
        .ks3-tlab-table tr {
          border-bottom: 2px solid #cbd5e1;
        }
        .ks3-tlab-table tr:last-child {
          border-bottom: 0;
        }
        .ks3-tlab-table td {
          border-right: 0;
          padding: 7px 10px;
        }
        .ks3-tlab-table td[data-label]::before {
          content: attr(data-label);
          display: block;
          font-size: 0.7rem;
          font-weight: 800;
          text-transform: uppercase;
          letter-spacing: 0.03em;
          color: #9a3412;
          margin-bottom: 4px;
        }
      }

      /* Centrepiece Source Halo Hotspots */
      .ks3-tlab-halo-stage {
        text-align: center;
        background: #ffffff;
        border: 1.4px solid #cbd5e1;
        border-radius: 8px;
        padding: 10px;
        margin-bottom: 10px;
      }
      .ks3-tlab-halo-frame {
        position: relative;
        display: inline-block;
        max-width: 100%;
        line-height: 0;
      }
      .ks3-tlab-halo-frame img {
        max-width: 100%;
        max-height: 310px;
        width: auto;
        height: auto;
        object-fit: contain;
        border-radius: 6px;
        border: 1px solid #cbd5e1;
        background: #ffffff;
        display: block;
      }
      .ks3-tlab-hotspot-btn {
        position: absolute;
        transform: translate(-50%, -50%);
        width: 28px;
        height: 28px;
        border-radius: 50%;
        border: 2px solid #ffffff;
        background: #9a3412;
        color: #ffffff;
        font-family: 'Inter', sans-serif;
        font-size: 0.78rem;
        font-weight: 900;
        cursor: pointer;
        box-shadow: 0 2px 6px rgba(15, 23, 42, 0.35);
        display: flex;
        align-items: center;
        justify-content: center;
        z-index: 3;
      }
      .ks3-tlab-hotspot-btn[aria-pressed="true"] {
        background: #0f284e;
        transform: translate(-50%, -50%) scale(1.14);
      }

      /* Living Graph Stepper Controls (16px selects for iOS/mobile zoom safety) */
      .ks3-tlab-graph-controls {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: 8px;
        background: #f1ede4;
        border: 1.2px solid #d6cfc2;
        border-radius: 8px;
        padding: 8px 10px;
        margin-top: 8px;
      }
      .ks3-tlab-graph-controls select {
        font-family: 'Inter', sans-serif;
        font-size: 16px;
        font-weight: 700;
        color: #0f284e;
        background: #ffffff;
        border: 1.4px solid #94a3b8;
        border-radius: 6px;
        padding: 5px 8px;
        min-height: 36px;
        max-width: 100%;
      }
      .ks3-tlab-score-pill {
        background: #ffffff;
        border: 1.3px solid #0f284e;
        color: #0f284e;
        border-radius: 6px;
        padding: 4px 10px;
        font-size: 0.82rem;
        font-weight: 800;
        min-width: 68px;
        text-align: center;
      }
      .ks3-tlab-choice-btn {
        background: #ffffff;
        border: 1.3px solid #cbd5e1;
        border-radius: 6px;
        padding: 5px 10px;
        font-size: 0.79rem;
        font-weight: 700;
        color: #0f284e;
        cursor: pointer;
        display: inline-flex;
        align-items: center;
        gap: 6px;
      }
      .ks3-tlab-choice-btn[aria-pressed="true"] {
        background: #0f284e;
        border-color: #0f284e;
        color: #ffffff;
      }

      /* Inline Card Scaffold Drawer (Prompt / Node / Myth / Question) */
      .ks3-tlab-scaffold-row {
        margin-top: 7px;
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: 6px;
      }
      .ks3-tlab-scaffold-reveal {
        margin-top: 6px;
        padding: 8px 10px;
        border-radius: 6px;
        font-size: 0.82rem;
        line-height: 1.5;
        border: 1.2px solid #cbd5e1;
      }
      .ks3-tlab-scaffold-reveal--hint {
        background: #fffbeb;
        border-color: #f59e0b;
        color: #78350f;
      }
      .ks3-tlab-scaffold-reveal--check {
        background: #f0fdf4;
        border-color: #86efac;
        color: #14532d;
      }

      @media (pointer: coarse) {
        .ks3-tlab-mode-btn,
        .ks3-tlab-pin-chip,
        .ks3-tlab-choice-btn,
        .ks3-tlab-cell-btn,
        .ks3-tlab-pdf-btn {
          min-height: 44px;
        }
        .ks3-tlab-hotspot-btn {
          width: 34px;
          height: 34px;
        }
      }

      @media (max-width: 768px) {
        .ks3-tlab-header {
          padding: 10px 12px;
        }
        .ks3-tlab-body {
          padding: 11px 12px;
        }
        .ks3-tlab-pie-grid,
        .ks3-tlab-2col,
        .ks3-tlab-3col,
        .ks3-tlab-map-grid {
          grid-template-columns: 1fr;
        }
      }

      /* Exercise Book Setup Cue & Smartboard Projector Dialog */
      .ks3-tlab-proj-btn {
        background: #0f284e;
        color: #ffffff;
        border-color: #0f284e;
      }
      .ks3-tlab-proj-btn:hover {
        background: #1e3a8a;
        border-color: #1e3a8a;
      }
      .ks3-tlab-book-setup {
        display: flex;
        align-items: center;
        gap: 8px;
        background: #ecfdf5;
        border: 1.2px solid #a7f3d0;
        border-left: 4px solid #059669;
        color: #065f46;
        border-radius: 7px;
        padding: 7px 11px;
        font-size: 0.8em;
        font-weight: 700;
        line-height: 1.4;
        margin-bottom: 10px;
      }
      dialog.hh-ks3-tlab-projector-dialog {
        width: 100vw;
        max-width: 100vw;
        height: 100dvh;
        max-height: 100dvh;
        margin: 0;
        padding: 0;
        border: none;
        background: #f1f5f9;
        color: #0f172a;
      }
      dialog.hh-ks3-tlab-projector-dialog[open] {
        display: flex;
        flex-direction: column;
      }
      dialog.hh-ks3-tlab-projector-dialog:modal {
        overscroll-behavior: contain;
      }
      dialog.hh-ks3-tlab-projector-dialog::backdrop {
        background: rgba(15, 23, 42, 0.82);
        overflow: hidden;
        overscroll-behavior: contain;
      }
      .hh-tlab-proj-topbar {
        background: #0f172a;
        color: #ffffff;
        padding: 10px 20px;
        display: flex;
        justify-content: space-between;
        align-items: center;
        flex-wrap: wrap;
        gap: 10px;
        border-bottom: 2px solid #334155;
        flex-shrink: 0;
      }
      .hh-tlab-proj-heading-wrap {
        display: flex;
        align-items: center;
        gap: 10px;
        min-width: 0;
        flex: 1 1 260px;
      }
      .hh-tlab-proj-badge {
        background: #9a3412;
        color: #ffffff;
        font-size: 0.72rem;
        font-weight: 800;
        text-transform: uppercase;
        letter-spacing: 0.04em;
        padding: 3px 9px;
        border-radius: 5px;
        white-space: nowrap;
        flex-shrink: 0;
      }
      .hh-tlab-proj-title {
        margin: 0;
        font-family: var(--font-display, 'Outfit', 'Inter', sans-serif);
        font-size: 1.05rem;
        font-weight: 800;
        color: #f8fafc;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }
      .hh-tlab-proj-controls {
        display: flex;
        align-items: center;
        flex-wrap: wrap;
        gap: 8px;
      }
      .hh-tlab-proj-group {
        display: inline-flex;
        align-items: center;
        gap: 5px;
        background: #1e293b;
        border: 1px solid #475569;
        border-radius: 8px;
        padding: 4px 8px;
      }
      .hh-tlab-proj-timer {
        font-family: 'Courier New', monospace;
        font-size: 1.2rem;
        font-weight: 900;
        color: #38bdf8;
        min-width: 58px;
        text-align: center;
      }
      .hh-tlab-proj-btn {
        background: #334155;
        color: #f8fafc;
        border: 1px solid #475569;
        border-radius: 6px;
        padding: 5px 10px;
        font-size: 0.78rem;
        font-weight: 700;
        cursor: pointer;
        display: inline-flex;
        align-items: center;
        gap: 5px;
        font-family: 'Inter', sans-serif;
      }
      .hh-tlab-proj-btn:hover {
        background: #475569;
      }
      .hh-tlab-proj-btn--primary {
        background: #2563eb;
        border-color: #3b82f6;
      }
      .hh-tlab-proj-btn--primary:hover {
        background: #1d4ed8;
      }
      .hh-tlab-proj-btn--exit {
        background: #ffffff;
        color: #0f172a;
        border-color: #cbd5e1;
      }
      .hh-tlab-proj-btn--exit:hover {
        background: #e2e8f0;
      }
      .hh-tlab-proj-stage {
        flex: 1;
        overflow-y: auto;
        padding: 18px 28px 36px;
        overscroll-behavior: contain;
      }
      .ks3-tlab-card.is-projected {
        max-width: 1320px;
        margin: 0 auto;
        font-size: calc(1rem * var(--tlab-proj-zoom, 1.18));
        box-shadow: 0 12px 32px rgba(15, 23, 42, 0.14);
      }
      .ks3-tlab-card.is-projected .ks3-tlab-live-actions {
        display: none !important;
      }
      .ks3-tlab-card.is-projected .ks3-tlab-title {
        font-size: 1.32em;
      }
      .ks3-tlab-card.is-projected .ks3-tlab-bridge,
      .ks3-tlab-card.is-projected .ks3-tlab-table,
      .ks3-tlab-card.is-projected .ks3-tlab-cell-btn,
      .ks3-tlab-card.is-projected .ks3-tlab-inspector,
      .ks3-tlab-card.is-projected .ks3-tlab-scaffold-reveal {
        font-size: 0.94em;
      }
      .ks3-tlab-card.is-projected blockquote {
        font-size: 1.02em !important;
      }
      .ks3-tlab-card.is-projected .ks3-tlab-halo-frame img {
        max-height: 460px;
      }
`;

function emitKs3ThinkingLabStylesOnce() {
  if (typeof document !== 'undefined' && document.head) {
    if (!document.getElementById('hh-ks3-tlab-preview-styles')) {
      const styleEl = document.createElement('style');
      styleEl.id = 'hh-ks3-tlab-preview-styles';
      styleEl.textContent = KS3_TLAB_PREVIEW_CSS;
      document.head.appendChild(styleEl);
    }
    return '';
  }
  if (ks3TlabStylesInjected) {
    return '';
  }
  ks3TlabStylesInjected = true;
  return `<style id="hh-ks3-tlab-preview-styles">${KS3_TLAB_PREVIEW_CSS}</style>`;
}

// =========================================================================
// LEGACY & SHARED ARCHETYPE RENDERERS
// =========================================================================

function renderCausalPiePreview(r, exerciseBookOn = false) {
  const factors = Array.isArray(r.factors) ? r.factors : [];
  const colors = ['#9a3412', '#0f284e', '#15803d', '#b45309'];
  return `
    <div class="ks3-tlab-pie-grid">
      <div style="text-align: center;">
        <svg viewBox="0 0 180 180" style="width: 170px; height: 170px; display: block; margin: 0 auto;">
          <circle cx="90" cy="90" r="78" fill="#ffffff" stroke="#0f284e" stroke-width="2.5"/>
          <line x1="90" y1="12" x2="90" y2="168" stroke="#94a3b8" stroke-width="1.2" stroke-dasharray="4 3"/>
          <line x1="12" y1="90" x2="168" y2="90" stroke="#94a3b8" stroke-width="1.2" stroke-dasharray="4 3"/>
          <text x="90" y="54" text-anchor="middle" font-size="11" font-weight="800" fill="#0f284e">Pupil</text>
          <text x="90" y="68" text-anchor="middle" font-size="11" font-weight="800" fill="#0f284e">Draws</text>
          <text x="90" y="106" text-anchor="middle" font-size="10" font-weight="700" fill="#64748b">4 Factors</text>
          <text x="90" y="120" text-anchor="middle" font-size="10" font-weight="700" fill="#64748b">= 100%</text>
        </svg>
        <div style="font-size: 0.72rem; color: #475569; margin-top: 6px; font-style: italic;">
          ${exerciseBookOn ? 'Decide slice sizes (%) in your exercise book' : 'Decide slice sizes (%) in your printed workbook'}
        </div>
      </div>
      <div style="display: grid; gap: 8px;">
        ${factors
          .map(
            (f, idx) => `
          <div class="ks3-tlab-factor-card" style="border-left-color: ${colors[idx % colors.length]};">
            <div style="font-size: 0.84rem; font-weight: 800; color: #0f172a;">${esc(f.label)}</div>
            <div style="font-size: 0.77rem; color: #475569; margin-top: 2px;">${esc(f.hint)}</div>
          </div>
        `,
          )
          .join('')}
      </div>
    </div>
  `;
}

function renderMapAndSourcePreview(r, unitId, exerciseBookOn = false) {
  const mapTask = r.mapTask || {};
  const boxes = Array.isArray(mapTask.boxes) ? mapTask.boxes : [];
  const srcTask = r.sourceTask || {};
  const mapUrl =
    mapTask.map_svg_url ||
    r.svg_url ||
    (unitId === 'us_civil_rights'
      ? '/images/us_civil_rights/maps/uscr_enq3_sitins_freedom_rides_mono.svg'
      : unitId === 'first_british_empire'
        ? '/images/first_british_empire/maps/atlantic_triangular_workbook_map.svg'
        : '');

  return `
    <div>
      ${mapTask.prompt ? `<div style="font-size: 0.86rem; font-weight: 700; color: #0f172a; margin-bottom: 8px; line-height: 1.45;">${esc(mapTask.prompt)}</div>` : ''}
      ${mapUrl ? `<div data-ks3-map-toolbar="1"></div>` : ''}
      <div class="${mapUrl ? 'ks3-tlab-map-grid' : ''}">
        ${
          mapUrl
            ? `<div>
                 <div class="ks3-tlab-map-stage" data-ks3-map-stage="1">
                   <img src="${esc(mapUrl)}" alt="${esc(mapTask.map_alt || r.mapTitle || 'Historical Outline Map')}">
                   <svg class="ks3-tlab-map-overlay" data-ks3-map-overlay="1" aria-label="Interactive map pins and routes"></svg>
                 </div>
                 <div data-ks3-pin-strip="1"></div>
                 <div data-ks3-map-inspector="1"></div>
               </div>`
            : ''
        }
        <div style="display: flex; flex-direction: column; justify-content: space-between; gap: 8px;">
          ${boxes
            .map(
              (bx, idx) => `
            <div class="ks3-tlab-factor-card" style="border-left-color: #9a3412; flex: 1; display: flex; flex-direction: column; justify-content: center;" data-ks3-slot="box_${idx}">
              <div style="font-size: 0.82rem; font-weight: 800; color: #0f172a;">${esc(bx.leg)}</div>
              ${bx.placeholder ? `<div style="font-size: 0.77rem; color: #475569; margin-top: 2px;">${esc(bx.placeholder)}</div>` : ''}
              <div data-ks3-slot-controls="1"></div>
            </div>
          `,
            )
            .join('')}
        </div>
      </div>

      ${
        Array.isArray(srcTask.lines) && srcTask.lines.length
          ? `
        <div class="ks3-tlab-source-box">
          <div style="display: flex; justify-content: space-between; align-items: center; gap: 8px; flex-wrap: wrap; margin-bottom: 6px; padding-bottom: 6px; border-bottom: 1px solid #e2e8f0;">
            <span style="background: #0f284e; color: #ffffff; font-size: 0.68rem; font-weight: 800; padding: 2px 8px; border-radius: 4px; text-transform: uppercase; letter-spacing: 0.03em;">
              ${esc(srcTask.badge || 'Primary Record')}
            </span>
            <span style="font-size: 0.74rem; font-weight: 700; color: #9a3412;">
              <i class="fa-solid fa-highlighter"></i> ${esc(srcTask.marginPrompt || (exerciseBookOn ? 'Quote Two Phrases in Your Book' : 'Annotate Two Phrases in Print'))}
            </span>
          </div>
          ${srcTask.attribution ? `<div style="font-size: 0.78rem; font-weight: 700; color: #475569; margin-bottom: 6px;">${esc(srcTask.attribution)}</div>` : ''}
          <div style="background: #faf8f4; padding: 10px 12px; border-radius: 6px; border: 1px solid #e2e8f0; display: grid; gap: 5px;">
            ${srcTask.lines.map((ln) => `<div style="font-family: 'Georgia', serif; font-size: 0.92rem; line-height: 1.5; color: #0f172a;"><strong style="font-family: Inter, sans-serif; color: #9a3412; margin-right: 6px;">[${esc(ln.num)}]</strong>${esc(ln.text)}</div>`).join('')}
          </div>
          ${srcTask.attributionFooter ? `<div style="font-size: 0.75rem; color: #475569; font-style: italic; margin-top: 6px;">${esc(srcTask.attributionFooter)}</div>` : ''}
        </div>
      `
          : srcTask.extract
            ? `
        <div class="ks3-tlab-source-box">
          <div style="display: flex; justify-content: space-between; align-items: center; gap: 8px; flex-wrap: wrap; margin-bottom: 6px; padding-bottom: 6px; border-bottom: 1px solid #e2e8f0;">
            <span style="background: #0f284e; color: #ffffff; font-size: 0.68rem; font-weight: 800; padding: 2px 8px; border-radius: 4px; text-transform: uppercase; letter-spacing: 0.03em;">
              ${esc(srcTask.badge || 'Primary Record')}
            </span>
            <span style="font-size: 0.74rem; font-weight: 700; color: #9a3412;">
              <i class="fa-solid fa-highlighter"></i> ${esc(srcTask.highlightPrompt || (exerciseBookOn ? 'Quote Two Phrases in Your Book' : 'Underline Two Phrases in Print'))}
            </span>
          </div>
          ${srcTask.attribution ? `<div style="font-size: 0.78rem; font-weight: 700; color: #475569; margin-bottom: 6px;">${esc(srcTask.attribution)}</div>` : ''}
          <blockquote style="margin: 0; font-family: 'Georgia', serif; font-size: 0.94rem; line-height: 1.55; color: #0f172a; background: #faf8f4; padding: 10px 12px; border-radius: 6px; border: 1px solid #e2e8f0;">
            ${esc(srcTask.extract)}
          </blockquote>
        </div>
      `
            : ''
      }
    </div>
  `;
}

function renderHistoriographySpectrumPreview(r) {
  const interps = Array.isArray(r.interpretations) ? r.interpretations : [];
  return `
    <div>
      <div class="ks3-tlab-2col" style="margin-bottom: 12px;">
        ${interps
          .map(
            (ip, idx) => `
          <div class="ks3-tlab-interp-card" style="border-top: 3px solid ${idx === 0 ? '#0f284e' : '#9a3412'};">
            <div style="font-size: 0.84rem; font-weight: 800; color: ${idx === 0 ? '#0f284e' : '#9a3412'};">${esc(ip.label)}</div>
            <div style="font-size: 0.76rem; color: #475569; font-style: italic;">${esc(ip.authors)}</div>
            <div style="font-family: 'Georgia', serif; font-size: 0.87rem; color: #0f172a; line-height: 1.48;">${esc(ip.claim)}</div>
          </div>
        `,
          )
          .join('')}
      </div>
      <div style="background: #ffffff; border: 1.4px solid #cbd5e1; border-radius: 8px; padding: 10px 14px; margin-bottom: 12px;">
        <div style="display: flex; justify-content: space-between; font-size: 0.75rem; font-weight: 800; color: #0f284e; margin-bottom: 6px;">
          <span>◀── ${esc(r.spectrumLeft || 'View A')}</span>
          <span style="color: #64748b;">50 / 50 Balance</span>
          <span style="color: #9a3412;">${esc(r.spectrumRight || 'View B')} ──▶</span>
        </div>
        <div style="height: 8px; border-radius: 999px; background: linear-gradient(90deg, #0f284e 0%, #cbd5e1 50%, #9a3412 100%); position: relative;">
          <div style="width: 14px; height: 14px; border-radius: 50%; background: #ffffff; border: 2.5px solid #0f172a; position: absolute; top: -3px; left: calc(50% - 7px);"></div>
        </div>
      </div>
      <div style="font-size: 0.85rem; font-weight: 700; color: #0f172a; line-height: 1.45;">
        ${esc(r.prompt || r.question || '')}
      </div>
    </div>
  `;
}

function getLivingGraphXPositions(count) {
  if (count <= 0) return [];
  if (count === 1) return [540];
  const xStart = 215;
  const xEnd = 890;
  const step = (xEnd - xStart) / (count - 1);
  return Array.from({ length: count }, (_, i) => Math.round(xStart + i * step));
}

function renderLivingGraphSvgCore(r, events, isDualTrack) {
  const xs = getLivingGraphXPositions(events.length);
  const yForScore = (s) => 18 + (10 - Number(s)) * 25.5;
  return `
    <svg viewBox="0 0 960 335" style="width: 100%; min-width: 560px; height: auto; display: block;" data-ks3-graph-svg="1" role="img" aria-label="${esc(r.yAxisTitle || 'Living tension graph from 0 to 10')}">
      ${Array.from({ length: 11 })
        .map((_, idx) => {
          const val = 10 - idx;
          const y = 18 + idx * 25.5;
          const isEven = val % 2 === 0;
          const customY = r.yAxisLabels && (r.yAxisLabels[val] || r.yAxisLabels[String(val)]);
          const desc =
            customY ||
            (val === 10
              ? '10 — Peak Crisis'
              : val === 8
                ? '8 — High Tension'
                : val === 6
                  ? '6 — Growing Clash'
                  : val === 4
                    ? '4 — Active Dispute'
                    : val === 2
                      ? '2 — Uneasy Calm'
                      : val === 0
                        ? '0 — Baseline'
                        : String(val));
          return `
            <line x1="150" y1="${y}" x2="938" y2="${y}" stroke="${isEven ? '#475569' : '#cbd5e1'}" stroke-width="${val === 0 ? '2.1' : isEven ? '0.9' : '0.6'}" ${val === 0 ? '' : isEven ? 'stroke-dasharray="4 3"' : 'stroke-dasharray="2 4"'}/>
            <text x="142" y="${y + 3.5}" font-family="Inter, sans-serif" font-size="${isEven ? '10.2' : '8.8'}" font-weight="${isEven ? '800' : '600'}" text-anchor="end" fill="${isEven ? '#0f172a' : '#64748b'}">${esc(desc)}</text>`;
        })
        .join('')}
      <line x1="150" y1="14" x2="150" y2="275" stroke="#0f284e" stroke-width="2.2"/>
      <text x="16" y="145" font-family="Inter, sans-serif" font-size="10.5" font-weight="900" text-anchor="middle" transform="rotate(-90 16,145)" fill="#0f284e" letter-spacing="0.4">${esc(r.yAxisTitle || (isDualTrack ? 'LEGAL PROTECTION VS DANGER (0–10)' : 'SCORE (0–10)'))}</text>
      ${events
        .map((ev, idx) => {
          const x = xs[idx];
          const rawLabel = String(ev.label || '').replace(/\n/g, ' & ');
          const parts = rawLabel.includes('&')
            ? rawLabel.split('&').map((s) => s.trim())
            : rawLabel.length > 22
              ? [rawLabel.slice(0, rawLabel.lastIndexOf(' ', 20) || 20), rawLabel.slice((rawLabel.lastIndexOf(' ', 20) || 20) + 1)]
              : [rawLabel];
          return `
            <g class="ks3-tlab-graph-col" data-ks3-graph-col="${idx}">
              <line x1="${x}" y1="18" x2="${x}" y2="280" stroke="#0f284e" stroke-width="1.2"/>
              <circle cx="${x}" cy="${yForScore(0)}" r="3.8" fill="#cbd5e1"/>
              <text x="${x}" y="296" font-family="Inter, sans-serif" font-size="10.4" font-weight="900" text-anchor="middle" fill="#0f284e">${esc(ev.stage)}</text>
              <text x="${x}" y="312" font-family="Inter, sans-serif" font-size="9.3" font-weight="700" text-anchor="middle" fill="#1e293b">${esc(parts[0] || '')}</text>
              ${parts[1] ? `<text x="${x}" y="327" font-family="Inter, sans-serif" font-size="9.3" font-weight="700" text-anchor="middle" fill="#1e293b">${parts[1].startsWith('&') ? esc(parts[1]) : esc(parts[1])}</text>` : ''}
              <rect x="${x - 36}" y="12" width="72" height="270" fill="transparent" style="cursor: pointer;" data-ks3-graph-hit="${idx}" />
            </g>`;
        })
        .join('')}
      <g data-ks3-graph-model-layer="1"></g>
      <g data-ks3-graph-user-layer="1"></g>
    </svg>
  `;
}

function renderPairedVoicesBlock(voices) {
  if (!Array.isArray(voices) || !voices.length) return '';
  return `
    <div class="ks3-tlab-2col" style="margin-top: 10px; margin-bottom: 10px;">
      ${voices
        .map(
          (v, idx) => `
        <div class="ks3-tlab-source-box" style="margin-top: 0; display: flex; flex-direction: column; justify-content: space-between; gap: 6px;" data-ks3-slot="voice_${idx}">
          <div>
            <div style="font-size: 0.72rem; font-weight: 800; text-transform: uppercase; letter-spacing: 0.04em; color: #9a3412;">${esc(v.badge || v.label || '')}</div>
            ${v.attribution ? `<div style="font-size: 0.78rem; font-weight: 700; color: #0f284e; border-bottom: 1px solid #cbd5e1; padding-bottom: 4px; margin-bottom: 6px;">${esc(v.attribution)}</div>` : ''}
            <div style="font-family: 'Lora', 'Georgia', serif; font-size: 0.87rem; line-height: 1.5; color: #0f172a;">${esc(v.quote || v.extract || '')}</div>
          </div>
          ${v.prompt ? `<div style="border-top: 1px dashed #94a3b8; padding-top: 6px; font-size: 0.78rem; color: #334155;"><strong>Underline task:</strong> ${esc(v.prompt)}</div>` : ''}
          <div data-ks3-slot-controls="1"></div>
        </div>`,
        )
        .join('')}
    </div>
  `;
}

function renderLivingGraphPreview(r) {
  const events = Array.isArray(r.events) ? r.events : [];
  const voices = Array.isArray(r.pairedVoices) ? r.pairedVoices : [];
  return `
    <div>
      <div style="display: flex; justify-content: space-between; align-items: center; gap: 8px; flex-wrap: wrap; background: #ffffff; border: 1px solid #cbd5e1; border-radius: 6px; padding: 7px 11px; margin-bottom: 10px; font-size: 0.78rem; font-weight: 700; color: #1e293b;">
        <span><strong>Steps:</strong> 1. Plot ${esc(r.stepHint || 'tension (0–10)')} &bull; 2. Compare your curve against Lesson Notes &bull; 3. Add proof notes</span>
        <span style="background: #9a3412; color: #ffffff; padding: 2px 8px; border-radius: 4px; font-size: 0.72rem; font-weight: 800;">${esc(r.pinStepLabel || 'Locate Peak Turning Point')}</span>
      </div>
      <div style="border: 1.2px solid #cbd5e1; border-radius: 8px; padding: 8px; background: #ffffff; overflow-x: auto;">
        ${renderLivingGraphSvgCore(r, events, false)}
      </div>
      <div data-ks3-graph-controls="1"></div>
      <div data-ks3-graph-inspector="1"></div>
      ${renderPairedVoicesBlock(voices)}
    </div>
  `;
}

function renderParadoxEssayPreview(r, taskAnchor) {
  const cols = Array.isArray(r.tableColumns) ? r.tableColumns : ['Factor / Person', 'Change Achieved?', 'Severe Limit'];
  const rows = Array.isArray(r.tableRows) ? r.tableRows : [];
  const stems = Array.isArray(r.essayStems) ? r.essayStems : [];
  const spreadLabel = taskAnchor?.writingPage ? `Page ${taskAnchor.writingPage}` : 'Next Page';
  return `
    <div>
      <div style="display: grid; gap: 8px; margin-bottom: 12px;">
        <div class="ks3-tlab-table-region" tabindex="0" role="region" aria-label="Factor comparison table">
          <table class="ks3-tlab-table">
            <thead>
              <tr>
                ${cols.map((c) => `<th scope="col">${esc(c)}</th>`).join('')}
              </tr>
            </thead>
            <tbody>
              ${rows
                .map(
                  (row) => `
                <tr>
                  <td class="ks3-tlab-rowhead" data-label="${esc(cols[0])}">${esc(row.label)}</td>
                  <td data-label="${esc(cols[1])}">${esc(row.win || '')}</td>
                  <td data-label="${esc(cols[2])}">${esc(row.limit || '')}</td>
                </tr>
              `,
                )
                .join('')}
            </tbody>
          </table>
        </div>
      </div>
      ${
        stems.length
          ? `<div style="background: #ffffff; border: 1.3px solid #cbd5e1; border-left: 4px solid #0f284e; border-radius: 8px; padding: 10px 13px;">
               <div style="font-size: 0.75rem; font-weight: 800; text-transform: uppercase; letter-spacing: 0.04em; color: #0f284e; margin-bottom: 6px;">
                 Extended Essay Frame (${esc(spreadLabel)} — 21 Ruled Lines)
               </div>
               <div style="display: grid; gap: 5px; font-size: 0.82rem; color: #1e293b;">
                 ${stems.map((s) => `<div><strong>${esc(s.label)}:</strong> <span style="font-style: italic; color: #475569;">${esc(s.stem)}</span></div>`).join('')}
               </div>
             </div>`
          : ''
      }
    </div>
  `;
}

function renderWeighingPyramidPreview(r) {
  const tiers = Array.isArray(r.pyramidTiers) ? r.pyramidTiers : [];
  const stems = Array.isArray(r.essayStems) ? r.essayStems : [];
  const widths = ['62%', '80%', '100%'];
  return `
    <div>
      <div style="display: flex; flex-direction: column; align-items: center; gap: 7px; margin-bottom: 12px;">
        ${tiers
          .map(
            (t, idx) => `
          <div class="ks3-tlab-pyramid-tier" style="width: ${widths[idx] || '100%'};">
            ${esc(t.tier)} ${t.lines ? `<span style="font-weight: 600; color: #64748b;">(${t.lines} lines in print)</span>` : ''}
          </div>
        `,
          )
          .join('')}
      </div>
      ${
        r.counterfactual
          ? `<div style="background: #fffbeb; border: 1.3px solid #fcd34d; border-left: 4px solid #d97706; border-radius: 7px; padding: 8px 12px; font-size: 0.81rem; color: #78350f; margin-bottom: 10px;">
               <strong>${esc(r.counterfactual)}</strong>
             </div>`
          : ''
      }
      ${
        stems.length
          ? `<div style="background: #ffffff; border: 1.2px solid #cbd5e1; border-radius: 7px; padding: 9px 12px; display: grid; gap: 4px; font-size: 0.8rem; color: #334155;">
               ${stems.map((s) => `<div><strong style="color: #0f284e;">${esc(s.label)}:</strong> <em>${esc(s.stem)}</em></div>`).join('')}
             </div>`
          : ''
      }
    </div>
  `;
}

function renderMythRealityPreview(r, exerciseBookOn = false) {
  const rows = Array.isArray(r.rows) ? r.rows : [];
  return `
    <div style="display: grid; gap: 8px;">
      ${rows
        .map(
          (row, idx) => `
        <div class="ks3-tlab-2col" style="background: #ffffff; border: 1.2px solid #cbd5e1; border-radius: 7px; padding: 9px 11px;">
          <div>
            <div style="font-size: 0.69rem; font-weight: 800; text-transform: uppercase; color: #9a3412;">Popular Myth ${idx + 1}</div>
            <div style="font-size: 0.83rem; font-weight: 700; color: #0f172a; margin-top: 2px;">${esc(row.myth)}</div>
          </div>
          <div style="border-left: 2px dashed #94a3b8; padding-left: 10px;">
            <div style="font-size: 0.69rem; font-weight: 800; text-transform: uppercase; color: #0f284e;">${exerciseBookOn ? 'Historical Reality (Lesson Notes)' : 'Historical Reality (Workbook Notes)'}</div>
            <div style="font-size: 0.78rem; color: #64748b; font-style: italic; margin-top: 2px;">
              ${esc(row.realityHint || (exerciseBookOn ? 'Refute this claim in your exercise book using specific lesson evidence.' : 'Refute this claim in your printed booklet using specific lesson evidence.'))}
            </div>
          </div>
        </div>
      `,
        )
        .join('')}
    </div>
  `;
}

function renderSolemnWitnessPreview(r) {
  const voices = Array.isArray(r.witnessVoices) ? r.witnessVoices : [];
  return `
    <div>
      <div style="background: #f8fafc; border: 1.5px solid #94a3b8; border-left: 4px solid #0f284e; border-radius: 8px; padding: 10px 13px; margin-bottom: 10px; font-size: 0.81rem; color: #1e293b;">
        <i class="fa-solid fa-candle-holder" style="color: #0f284e; margin-right: 6px;"></i>
        <strong>Solemn Primary Witness Task:</strong> Complete these written reflections thoughtfully and respectfully in your printed booklet.
      </div>
      ${
        voices.length
          ? `<div class="ks3-tlab-2col" style="margin-bottom: 10px;">
               ${voices
                 .map(
                   (v) => `
                 <div class="ks3-tlab-source-box" style="background: #ffffff; border-left-color: #0f284e; margin-top: 0;">
                   <div style="font-size: 0.74rem; font-weight: 800; text-transform: uppercase; color: #0f284e; margin-bottom: 4px;">${esc(v.witness)}</div>
                   <blockquote style="margin: 0; font-family: 'Georgia', serif; font-size: 0.88rem; line-height: 1.5; color: #0f172a;">${esc(v.quote)}</blockquote>
                   ${v.attribution ? `<div style="font-size: 0.73rem; color: #475569; margin-top: 4px; font-style: italic;">${esc(v.attribution)}</div>` : ''}
                 </div>
               `,
                 )
                 .join('')}
             </div>`
          : ''
      }
      <div style="font-size: 0.85rem; font-weight: 700; color: #0f284e; line-height: 1.45;">
        ${esc(r.question || '')}
      </div>
    </div>
  `;
}

// =========================================================================
// CORE KS3 EDITION v2 ARCHETYPES (WITH BUG FIXES & INTERACTIVE HOOKS)
// =========================================================================

function buildMatrixCellMarkup(cellKey, printedText, colLabel) {
  const hasPrinted = Boolean(printedText && String(printedText).trim().length > 0);
  if (hasPrinted) {
    return `<td data-label="${esc(colLabel)}"><div>${esc(printedText)}</div><div data-ks3-prefilled-cell="${esc(cellKey)}"></div></td>`;
  }
  return `<td data-label="${esc(colLabel)}"><button type="button" class="ks3-tlab-cell-btn" data-ks3-cell="${esc(cellKey)}" data-state="clean" aria-expanded="false"><span class="ks3-tlab-cell-badge"><i class="fa-regular fa-lightbulb"></i> Tap for Hint</span><span class="ks3-tlab-cell-copy" style="font-style: italic;">Complete from Lesson Notes...</span></button></td>`;
}

function renderSummitShiftMatrixPreview(r) {
  const cols = Array.isArray(r.columns) && r.columns.length >= 3
    ? r.columns
    : ['Summit Issue', 'Yalta (Feb 1945)', 'Potsdam (Jul–Aug 1945)'];
  const rawItems = Array.isArray(r.items) && r.items.length
    ? r.items
    : Array.isArray(r.rows)
      ? r.rows
      : [];
  const voices = Array.isArray(r.pairedVoices) && r.pairedVoices.length
    ? r.pairedVoices
    : Array.isArray(r.voices)
      ? r.voices
      : [];

  const tableRows = rawItems
    .map((it, idx) => {
      const c1Val = it.yalta ?? it.c1 ?? '';
      const c2Val = it.potsdam ?? it.c2 ?? '';
      return `
        <tr>
          <td class="ks3-tlab-rowhead" data-label="${esc(cols[0])}">${esc(it.label || '')}</td>
          ${buildMatrixCellMarkup(`r${idx}_c1`, c1Val, cols[1])}
          ${buildMatrixCellMarkup(`r${idx}_c2`, c2Val, cols[2])}
        </tr>`;
    })
    .join('');

  const voicesHtml = voices.length > 0
    ? renderPairedVoicesBlock(voices)
    : r.extract
      ? `<blockquote style="margin: 0 0 12px 0; font-family: 'Lora', 'Georgia', serif; font-size: 0.9rem; line-height: 1.5; padding: 10px 12px; border-left: 3.5px solid #0f284e; background: #ffffff; border-radius: 6px;">${esc(r.extract)}</blockquote>`
      : '';

  return `
    <div>
      ${r.step1Heading ? `<div style="font-size: 0.76rem; font-weight: 800; text-transform: uppercase; letter-spacing: 0.03em; color: #9a3412; margin-bottom: 6px;">${esc(r.step1Heading)}</div>` : ''}
      <div data-ks3-matrix-toolbar="1"></div>
      ${
        tableRows
          ? `<div class="ks3-tlab-table-region" tabindex="0" role="region" aria-label="${esc(r.step1Heading || 'Summit comparison table')}">
               <table class="ks3-tlab-table">
                 <thead>
                   <tr>
                     <th scope="col">${esc(cols[0])}</th>
                     <th scope="col">${esc(cols[1])}</th>
                     <th scope="col">${esc(cols[2])}</th>
                   </tr>
                 </thead>
                 <tbody>${tableRows}</tbody>
               </table>
             </div>`
          : ''
      }
      ${voicesHtml}
      ${r.question ? `<div class="ks3-tlab-source-box" style="border-left-color: #9a3412; font-size: 0.85rem; font-weight: 700; color: #0f172a; line-height: 1.45;" data-ks3-slot="question">${esc(r.question)}<div data-ks3-slot-controls="1"></div></div>` : ''}
    </div>
  `;
}

function renderFiveGiantsMatrixPreview(r) {
  const cols = Array.isArray(r.columns) && r.columns.length >= 3
    ? r.columns
    : ['Beveridge Giant', 'Britain Before 1945', 'Labour’s 1945–48 Welfare Reform'];
  const rows = Array.isArray(r.rows) ? r.rows : [];
  const voices = Array.isArray(r.pairedVoices) ? r.pairedVoices : [];

  return `
    <div>
      ${r.step1Heading ? `<div style="font-size: 0.76rem; font-weight: 800; text-transform: uppercase; letter-spacing: 0.03em; color: #9a3412; margin-bottom: 6px;">${esc(r.step1Heading)}</div>` : ''}
      <div data-ks3-matrix-toolbar="1"></div>
      <div class="ks3-tlab-table-region" tabindex="0" role="region" aria-label="Five Giants welfare matrix">
        <table class="ks3-tlab-table">
          <thead>
            <tr>
              <th scope="col">${esc(cols[0])}</th>
              <th scope="col">${esc(cols[1])}</th>
              <th scope="col">${esc(cols[2])}</th>
            </tr>
          </thead>
          <tbody>
            ${rows
              .map(
                (row, idx) => `
              <tr>
                <td class="ks3-tlab-rowhead" data-label="${esc(cols[0])}">${esc(row.label || '')}</td>
                ${buildMatrixCellMarkup(`r${idx}_c1`, row.c1 || '', cols[1])}
                ${buildMatrixCellMarkup(`r${idx}_c2`, row.c2 || '', cols[2])}
              </tr>`,
              )
              .join('')}
          </tbody>
        </table>
      </div>
      ${renderPairedVoicesBlock(voices)}
    </div>
  `;
}

function renderCustomDecolonisationMatrixPreview(r) {
  const rows = Array.isArray(r.rows) ? r.rows : [];
  const extracts = Array.isArray(r.extracts) ? r.extracts : [];
  return `
    <div>
      ${r.step1Heading ? `<div style="font-size: 0.76rem; font-weight: 800; text-transform: uppercase; letter-spacing: 0.03em; color: #9a3412; margin-bottom: 6px;">${esc(r.step1Heading)}</div>` : ''}
      <div data-ks3-matrix-toolbar="1"></div>
      <div class="ks3-tlab-table-region" tabindex="0" role="region" aria-label="Decolonisation drivers comparison">
        <table class="ks3-tlab-table">
          <thead>
            <tr>
              <th scope="col">Driver</th>
              <th scope="col">Evidence &amp; Turning Point Notes ([6.1–6.4])</th>
            </tr>
          </thead>
          <tbody>
            ${rows
              .map(
                (row, idx) => `
              <tr>
                <td class="ks3-tlab-rowhead" data-label="Driver">${esc(row.label || '')}${row.prompt ? `<div style="font-weight: 500; font-size: 0.74rem; color: #475569; margin-top: 3px;">${esc(row.prompt)}</div>` : ''}</td>
                ${buildMatrixCellMarkup(`r${idx}_c1`, row.starter || '', 'Evidence & Notes')}
              </tr>`,
              )
              .join('')}
          </tbody>
        </table>
      </div>
      ${r.step2Heading ? `<div style="font-size: 0.76rem; font-weight: 800; text-transform: uppercase; letter-spacing: 0.03em; color: #9a3412; margin: 10px 0 6px;">${esc(r.step2Heading)}</div>` : ''}
      ${
        extracts.length
          ? `<div class="ks3-tlab-2col" style="margin-bottom: 10px;">
               ${extracts
                 .map(
                   (ex, idx) => `
                 <div class="ks3-tlab-source-box" style="margin-top: 0;" data-ks3-slot="voice_${idx}">
                   <div style="font-size: 0.72rem; font-weight: 800; text-transform: uppercase; letter-spacing: 0.04em; color: #9a3412; margin-bottom: 4px;">${esc(ex.label || '')}</div>
                   <div style="font-family: 'Lora', Georgia, serif; font-size: 0.87rem; line-height: 1.5; color: #0f172a; margin-bottom: 6px;">${esc(ex.quote || ex.text || '')}</div>
                   ${ex.prompt ? `<div style="border-top: 1px dashed #94a3b8; padding-top: 5px; font-size: 0.78rem; font-weight: 700; color: #334155;">${esc(ex.prompt)}</div>` : ''}
                   <div data-ks3-slot-controls="1"></div>
                 </div>`,
                 )
                 .join('')}
             </div>`
          : ''
      }
      ${r.question ? `<div style="font-size: 0.85rem; font-weight: 700; color: #0f172a; line-height: 1.45;">${esc(r.question)}</div>` : ''}
    </div>
  `;
}

function renderRegimeComparisonMatrixPreview(r) {
  const rows = Array.isArray(r.rows) ? r.rows : [];
  const rawCols = Array.isArray(r.columns) ? r.columns : ['Dimension', 'Regime 1', 'Regime 2', 'Regime 3'];
  const hasThreeEntityColsOnly =
    rawCols.length === 3 &&
    rows.some(
      (row) =>
        (Array.isArray(row?.cells) && row.cells.length >= 3) ||
        row?.c3 !== undefined,
    );
  const cols = hasThreeEntityColsOnly
    ? [r.rowColumnLabel || 'Question', ...rawCols]
    : rawCols;
  const dataColCount = Math.max(2, cols.length - 1);
  return `
    <div>
      ${r.step1Heading ? `<div style="font-size: 0.76rem; font-weight: 800; text-transform: uppercase; letter-spacing: 0.03em; color: #9a3412; margin-bottom: 6px;">${esc(r.step1Heading)}</div>` : ''}
      <div data-ks3-matrix-toolbar="1"></div>
      <div class="ks3-tlab-table-region" tabindex="0" role="region" aria-label="Comparison matrix">
        <table class="ks3-tlab-table">
          <thead>
            <tr>
              ${cols.map((c) => `<th scope="col">${esc(c)}</th>`).join('')}
            </tr>
          </thead>
          <tbody>
            ${rows
              .map(
                (row, idx) => `
              <tr>
                <td class="ks3-tlab-rowhead" data-label="${esc(cols[0])}">${esc(row.label)}</td>
                ${buildMatrixCellMarkup(`r${idx}_c1`, row.c1 || '', cols[1] || 'Column 1')}
                ${buildMatrixCellMarkup(`r${idx}_c2`, row.c2 || '', cols[2] || 'Column 2')}
                ${dataColCount >= 3 ? buildMatrixCellMarkup(`r${idx}_c3`, row.c3 || '', cols[3] || 'Column 3') : ''}
              </tr>`,
              )
              .join('')}
          </tbody>
        </table>
      </div>
      ${
        r.extract
          ? `<div class="ks3-tlab-source-box" style="margin-bottom: 10px;">
               ${r.extractLabel ? `<div style="font-size: 0.76rem; font-weight: 800; color: #0f284e; margin-bottom: 4px;">${esc(r.extractLabel)}</div>` : ''}
               <div style="font-family: 'Lora', Georgia, serif; font-size: 0.87rem; line-height: 1.48; color: #0f172a;">${esc(r.extract)}</div>
               ${r.extractAttribution ? `<div style="font-size: 0.74rem; color: #475569; font-style: italic; margin-top: 4px;">${esc(r.extractAttribution)}</div>` : ''}
             </div>`
          : ''
      }
      ${r.question ? `<div style="font-size: 0.85rem; font-weight: 700; color: #0f172a; line-height: 1.45;">${esc(r.question)}</div>` : ''}
    </div>
  `;
}

function renderHistorianExtractAuditPreview(r) {
  const extracts = Array.isArray(r.extracts) ? r.extracts : [];
  const auditRows = Array.isArray(r.auditRows) ? r.auditRows : [];
  const factorBar = r.factorBar || null;
  const cols = Array.isArray(r.colHeaders) && r.colHeaders.length >= 3
    ? r.colHeaders
    : Array.isArray(r.auditColumns) && r.auditColumns.length >= 3
      ? r.auditColumns
      : ['Audit Lens', extracts[0]?.label || 'View A', extracts[1]?.label || 'View B'];

  return `
    <div>
      <div class="ks3-tlab-2col" style="margin-bottom: 10px;">
        ${extracts
          .map(
            (ex) => `
          <div class="ks3-tlab-source-box" style="margin-top: 0;">
            <div style="font-size: 0.72rem; font-weight: 800; text-transform: uppercase; letter-spacing: 0.04em; color: #9a3412;">${esc(ex.label)}</div>
            <div style="font-size: 0.78rem; font-weight: 700; color: #0f284e; border-bottom: 1px solid #cbd5e1; padding-bottom: 4px; margin-bottom: 6px;">${esc(ex.author)}</div>
            <div style="font-family: 'Lora', Georgia, serif; font-size: 0.88rem; line-height: 1.5; color: #0f172a;">${esc(ex.quote || ex.text || '')}</div>
          </div>`,
          )
          .join('')}
      </div>
      ${r.step1Heading ? `<div style="font-size: 0.76rem; font-weight: 800; text-transform: uppercase; letter-spacing: 0.03em; color: #9a3412; margin-bottom: 6px;">${esc(r.step1Heading)}</div>` : ''}
      ${auditRows.length > 0 ? `<div data-ks3-matrix-toolbar="1"></div>` : ''}
      ${
        auditRows.length > 0
          ? `<div class="ks3-tlab-table-region" tabindex="0" role="region" aria-label="Historians debate comparison table">
               <table class="ks3-tlab-table">
                 <thead>
                   <tr>
                     <th scope="col" style="width: 24%;">${esc(cols[0])}</th>
                     <th scope="col">${esc(cols[1])}</th>
                     <th scope="col">${esc(cols[2])}</th>
                   </tr>
                 </thead>
                 <tbody>
                   ${auditRows
                     .map(
                       (ar, idx) => `
                     <tr>
                       <td class="ks3-tlab-rowhead" data-label="${esc(cols[0])}">
                         <div>${esc(ar.dim)}</div>
                         ${ar.prompt ? `<div style="font-weight: 500; font-size: 0.74rem; color: #475569; margin-top: 3px;">${esc(ar.prompt)}</div>` : ''}
                       </td>
                       ${buildMatrixCellMarkup(`r${idx}_c1`, '', cols[1])}
                       ${buildMatrixCellMarkup(`r${idx}_c2`, '', cols[2])}
                     </tr>`,
                     )
                     .join('')}
                 </tbody>
               </table>
             </div>`
          : ''
      }
      ${
        factorBar
          ? `<div class="ks3-tlab-source-box" style="margin-bottom: 8px; font-size: 0.81rem;" data-ks3-slot="factor">
               <div style="font-weight: 800; color: #0f284e; margin-bottom: 6px;">${esc(factorBar.prompt)}</div>
               <div style="display: flex; flex-wrap: wrap; gap: 7px;">
                 ${(factorBar.options || [])
                   .map(
                     (opt) =>
                       `<button type="button" class="ks3-tlab-choice-btn" data-ks3-choice="factor" aria-pressed="false"><i class="fa-regular fa-square"></i><span>${esc(opt)}</span></button>`,
                   )
                   .join('')}
               </div>
               <div data-ks3-slot-controls="1"></div>
             </div>`
          : ''
      }
      ${r.dualLensPrompt ? `<div class="ks3-tlab-source-box" style="margin-bottom: 8px; font-size: 0.82rem; font-weight: 700; color: #0f284e;" data-ks3-slot="dualLens">${esc(r.dualLensPrompt)}<div data-ks3-slot-controls="1"></div></div>` : ''}
      ${r.question ? `<div style="font-size: 0.85rem; font-weight: 700; color: #0f172a; line-height: 1.45;">${esc(r.question)}</div>` : ''}
    </div>
  `;
}

function renderPrimaryExtractMarginAuditPreview(r) {
  const extracts = Array.isArray(r.extracts) ? r.extracts : [];
  return `
    <div>
      ${extracts
        .map(
          (ex, idx) => `
        <div class="ks3-tlab-source-box" style="margin-bottom: 10px;" data-ks3-slot="extract_${idx}">
          <div style="font-size: 0.76rem; font-weight: 800; color: #0f284e; margin-bottom: 6px;">${esc(ex.label)}</div>
          ${ex.image ? `<div style="margin-bottom: 8px;"><img src="${esc(ex.image)}" alt="${esc(ex.caption || ex.label)}" style="width: 100%; max-height: 240px; object-fit: contain; border-radius: 5px; border: 1px solid #cbd5e1; background: #ffffff;">${ex.caption ? `<div style="font-size: 0.74rem; color: #475569; font-style: italic; margin-top: 4px;">${esc(ex.caption)}</div>` : ''}</div>` : ''}
          ${Array.isArray(ex.lines) && ex.lines.length ? `<pre style="margin: 0 0 6px 0; font-family: 'Lora', Georgia, serif; font-size: 0.86rem; line-height: 1.5; white-space: pre-wrap; color: #0f172a;">${esc(ex.lines.join('\n'))}</pre>` : ''}
          ${ex.attribution ? `<div style="font-size: 0.74rem; color: #475569; font-style: italic; margin-bottom: 6px;">${esc(ex.attribution)}</div>` : ''}
          ${ex.marginPrompt ? `<div style="border-top: 1px dashed #94a3b8; padding-top: 5px; font-size: 0.79rem; font-weight: 700; color: #334155;">${esc(ex.marginPrompt)}</div>` : ''}
          <div data-ks3-slot-controls="1"></div>
        </div>`,
        )
        .join('')}
      ${
        r.corroborationHeading || r.corroborationPrompt
          ? `<div class="ks3-tlab-source-box" style="margin-bottom: 8px;" data-ks3-slot="corroboration">
               ${r.corroborationHeading ? `<div style="font-size: 0.78rem; font-weight: 800; color: #0f284e; margin-bottom: 3px;">${esc(r.corroborationHeading)}</div>` : ''}
               ${r.corroborationPrompt ? `<div style="font-size: 0.82rem; font-weight: 600; color: #1e293b;">${esc(r.corroborationPrompt)}</div>` : ''}
               <div data-ks3-slot-controls="1"></div>
             </div>`
          : ''
      }
      ${r.question ? `<div style="font-size: 0.85rem; font-weight: 700; color: #0f172a; line-height: 1.45;">${esc(r.question)}</div>` : ''}
    </div>
  `;
}

function renderChronologicalCausalWebPreview(r) {
  const timeBands = Array.isArray(r.timeBands) ? r.timeBands : [];
  const bands = Array.isArray(r.bands) ? r.bands : [];
  const milestones = Array.isArray(r.milestones) ? r.milestones : [];
  const cfText = r.counterfactualPrompt || r.counterfactual || '';
  return `
    <div>
      ${r.step1Heading ? `<div style="font-size: 0.76rem; font-weight: 800; text-transform: uppercase; letter-spacing: 0.03em; color: #9a3412; margin-bottom: 6px;">${esc(r.step1Heading)}</div>` : ''}
      ${r.canvasPrompt ? `<div style="font-size: 0.84rem; font-weight: 700; color: #0f172a; margin-bottom: 8px; line-height: 1.4;">${esc(r.canvasPrompt)}</div>` : ''}
      <div data-ks3-web-toolbar="1"></div>
      ${timeBands
        .map(
          (b) => `
        <div style="border: 1px dashed #94a3b8; border-radius: 7px; padding: 8px 10px; margin-bottom: 8px; background: #ffffff;">
          <div style="font-size: 0.72rem; font-weight: 800; text-transform: uppercase; letter-spacing: 0.04em; color: #0f284e; margin-bottom: 6px;">${esc(b.period)}</div>
          <div style="display: flex; flex-wrap: wrap; gap: 8px;">
            ${(b.boxes || []).map((bx) => `<div style="flex: 1; min-width: 170px; background: #faf8f4; border: 1.2px solid #0f284e; border-radius: 5px; padding: 7px 9px; font-size: 0.81rem; font-weight: 700; color: #0f172a; text-align: center;">${esc(bx)}</div>`).join('')}
          </div>
        </div>`,
        )
        .join('')}
      ${
        milestones.length > 0
          ? `<div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(180px, 1fr)); gap: 8px; margin-bottom: 8px;" data-ks3-web-nodes="1">
               ${milestones
                 .map((m, idx) => {
                   const mLabel = typeof m === 'string' ? m : m.title || m.period || m.band || '';
                   return `
                     <div style="background: #ffffff; border: 1.4px solid #0f284e; border-radius: 7px; padding: 9px 10px; display: flex; flex-direction: column; justify-content: space-between; gap: 6px;" data-ks3-node-card="${idx}">
                       <div style="font-size: 0.82rem; font-weight: 800; color: #0f284e; line-height: 1.35;">${esc(mLabel)}</div>
                       <div data-ks3-node-controls="${idx}"></div>
                     </div>`;
                 })
                 .join('')}
             </div>`
          : `<div data-ks3-web-nodes="1"></div>`
      }
      <div data-ks3-web-links="1"></div>
      ${bands
        .map(
          (b) => `
        <div style="border: 1px dashed #94a3b8; border-radius: 7px; padding: 8px 10px; margin-bottom: 8px; background: #ffffff;">
          <div style="font-size: 0.75rem; font-weight: 800; color: #0f284e; margin-bottom: 3px;">${esc(b.band)}</div>
          <div style="font-size: 0.81rem; color: #334155;">${esc(b.prompt)}</div>
        </div>`,
        )
        .join('')}
      ${r.step2Heading ? `<div style="font-size: 0.76rem; font-weight: 800; text-transform: uppercase; letter-spacing: 0.03em; color: #9a3412; margin-top: 6px; margin-bottom: 4px;">${esc(r.step2Heading)}</div>` : ''}
      ${cfText ? `<div class="ks3-tlab-source-box" style="margin-bottom: 8px; font-size: 0.82rem; font-weight: 700; color: #0f284e;" data-ks3-slot="counterfactual">${esc(cfText)}<div data-ks3-slot-controls="1"></div></div>` : ''}
      ${r.question ? `<div style="font-size: 0.85rem; font-weight: 700; color: #0f172a; line-height: 1.45;">${esc(r.question)}</div>` : ''}
    </div>
  `;
}

function renderDualTrackLivingGraphPreview(r) {
  const tracks = Array.isArray(r.tracks) ? r.tracks : [];
  const events = Array.isArray(r.events) ? r.events : [];
  const contrast = Array.isArray(r.contrastPoints) ? r.contrastPoints : [];
  const track1Name = tracks[0]?.name || r.legendLeft || 'Track 1';
  const track2Name = tracks[1]?.name || r.legendRight || 'Track 2';

  return `
    <div>
      ${r.step1Heading ? `<div style="font-size: 0.76rem; font-weight: 800; text-transform: uppercase; letter-spacing: 0.03em; color: #9a3412; margin-bottom: 6px;">${esc(r.step1Heading)}</div>` : ''}
      <div style="display: flex; flex-wrap: wrap; gap: 10px; margin-bottom: 8px; font-size: 0.79rem; font-weight: 700; color: #0f284e;">
        <span style="background: #ffffff; border: 1.4px solid #0f284e; border-radius: 5px; padding: 4px 9px;">━━ ${esc(track1Name)}</span>
        <span style="background: #ffffff; border: 1.4px dashed #9a3412; border-radius: 5px; padding: 4px 9px; color: #9a3412;">- - - ${esc(track2Name)}</span>
      </div>
      <div style="border: 1.2px solid #cbd5e1; border-radius: 8px; padding: 8px; background: #ffffff; overflow-x: auto;">
        ${renderLivingGraphSvgCore(r, events, true)}
      </div>
      <div data-ks3-graph-controls="1" data-track1="${esc(track1Name)}" data-track2="${esc(track2Name)}"></div>
      <div data-ks3-graph-inspector="1"></div>
      ${contrast.length && r.step2Heading ? `<div style="font-size: 0.76rem; font-weight: 800; text-transform: uppercase; letter-spacing: 0.03em; color: #9a3412; margin-top: 10px; margin-bottom: 6px;">${esc(r.step2Heading)}</div>` : ''}
      ${contrast
        .map(
          (cp) => `<div class="ks3-tlab-source-box" style="margin-bottom: 7px; font-size: 0.81rem;" data-ks3-slot="contrast">
            <strong style="color: #0f284e;">${esc(cp.label)}</strong> <span style="color: #334155;">${esc(cp.prompt)}</span>
            <div data-ks3-slot-controls="1"></div>
          </div>`,
        )
        .join('')}
      ${r.question ? `<div style="font-size: 0.85rem; font-weight: 700; color: #0f172a; line-height: 1.45;">${esc(r.question)}</div>` : ''}
    </div>
  `;
}

function renderParadoxComparisonMatrixPreview(r) {
  const cols = Array.isArray(r.columns) ? r.columns : ['Group', 'Promise', 'Lived Reality'];
  const rows = Array.isArray(r.rows) ? r.rows : [];
  const sides = Array.isArray(r.debateSides) ? r.debateSides : [];
  const mapPanel = r.mapPanel || null;
  const mapImgUrl = mapPanel
    ? mapPanel.svgUrl || (mapPanel.mapId === 'enq3_napoleon' ? '/images/age_of_revolutions/maps/aor_enq3_napoleonic_europe_1812_mono.svg' : '')
    : '';
  return `
    <div>
      ${r.step1Heading ? `<div style="font-size: 0.76rem; font-weight: 800; text-transform: uppercase; letter-spacing: 0.03em; color: #9a3412; margin-bottom: 6px;">${esc(r.step1Heading)}</div>` : ''}
      ${
        mapImgUrl
          ? `<div class="ks3-tlab-source-box" style="margin-top: 0; margin-bottom: 10px;">
               ${mapPanel.heading ? `<div style="font-size: 0.74rem; font-weight: 800; text-transform: uppercase; letter-spacing: 0.04em; color: #9a3412; margin-bottom: 4px;">${esc(mapPanel.heading)}</div>` : ''}
               <img src="${esc(mapImgUrl)}" alt="${esc(mapPanel.caption || mapPanel.heading || 'Historical Map')}" style="width: 100%; max-height: 240px; object-fit: contain; border-radius: 6px; border: 1px solid #cbd5e1; background: #ffffff; display: block;">
               ${mapPanel.caption ? `<div style="font-size: 0.75rem; color: #475569; font-style: italic; margin-top: 5px;">${esc(mapPanel.caption)}</div>` : ''}
               ${mapPanel.prompt ? `<div style="font-size: 0.81rem; font-weight: 700; color: #0f284e; margin-top: 6px;">${esc(mapPanel.prompt)}</div>` : ''}
             </div>`
          : ''
      }
      <div data-ks3-matrix-toolbar="1"></div>
      <div class="ks3-tlab-table-region" tabindex="0" role="region" aria-label="Paradox comparison matrix">
        <table class="ks3-tlab-table">
          <thead>
            <tr>
              ${cols.map((c) => `<th scope="col">${esc(c)}</th>`).join('')}
            </tr>
          </thead>
          <tbody>
            ${rows
              .map(
                (row, idx) => `
              <tr>
                <td class="ks3-tlab-rowhead" data-label="${esc(cols[0])}">${esc(row.label)}</td>
                ${buildMatrixCellMarkup(`r${idx}_c1`, row.c1 || '', cols[1] || 'Column 1')}
                ${buildMatrixCellMarkup(`r${idx}_c2`, row.c2 || '', cols[2] || 'Column 2')}
              </tr>`,
              )
              .join('')}
          </tbody>
        </table>
      </div>
      ${sides.length && r.step2Heading ? `<div style="font-size: 0.76rem; font-weight: 800; text-transform: uppercase; letter-spacing: 0.03em; color: #9a3412; margin-bottom: 6px;">${esc(r.step2Heading)}</div>` : ''}
      ${
        sides.length
          ? `<div class="ks3-tlab-2col" style="margin-bottom: 10px;">
               ${sides
                 .map(
                   (s, idx) => `<div class="ks3-tlab-source-box" style="margin-top: 0;" data-ks3-slot="debate_${idx}">
                     <div style="font-size: 0.79rem; font-weight: 800; color: #0f284e; margin-bottom: 3px;">${esc(s.heading)}</div>
                     <div style="font-size: 0.8rem; color: #334155;">${esc(s.prompt)}</div>
                     <div data-ks3-slot-controls="1"></div>
                   </div>`,
                 )
                 .join('')}
             </div>`
          : ''
      }
      ${r.question ? `<div style="font-size: 0.85rem; font-weight: 700; color: #0f172a; line-height: 1.45;">${esc(r.question)}</div>` : ''}
    </div>
  `;
}

function renderThreeArenaInteractionMapPreview(r) {
  const arenas = Array.isArray(r.arenas) ? r.arenas : [];
  const arenaRows = Array.isArray(r.arenaRows) ? r.arenaRows : [];
  return `
    <div>
      ${r.step1Heading ? `<div style="font-size: 0.76rem; font-weight: 800; text-transform: uppercase; letter-spacing: 0.03em; color: #9a3412; margin-bottom: 6px;">${esc(r.step1Heading)}</div>` : ''}
      ${
        r.centreTitle
          ? `<div style="margin-bottom: 8px;"><span style="display: inline-block; background: #0f284e; color: #ffffff; font-size: 0.76rem; font-weight: 800; padding: 4px 10px; border-radius: 6px;">${esc(r.centreTitle)}${r.centreSub ? ` — ${esc(r.centreSub)}` : ''}</span></div>`
          : ''
      }
      <div data-ks3-web-toolbar="1"></div>
      <div class="ks3-tlab-3col" style="margin-bottom: 10px;" data-ks3-web-nodes="1">
        ${arenas
          .map(
            (ar, idx) => `<div class="ks3-tlab-source-box" style="margin-top: 0;" data-ks3-node-card="${idx}">
              <div style="font-size: 0.72rem; font-weight: 800; color: #9a3412; text-transform: uppercase;">Arena ${esc(ar.num)}</div>
              <div style="font-size: 0.83rem; font-weight: 800; color: #0f284e; margin: 2px 0;">${esc(ar.title)}</div>
              <div style="font-size: 0.79rem; color: #334155;">${esc(ar.sub)}</div>
              <div data-ks3-node-controls="${idx}"></div>
            </div>`,
          )
          .join('')}
      </div>
      <div data-ks3-web-links="1"></div>
      ${arenaRows.length && r.step2Heading ? `<div style="font-size: 0.76rem; font-weight: 800; text-transform: uppercase; letter-spacing: 0.03em; color: #9a3412; margin-bottom: 6px;">${esc(r.step2Heading)}</div>` : ''}
      <div style="display: grid; gap: 6px; margin-bottom: 10px;">
        ${arenaRows
          .map(
            (rw, idx) => `<div style="border: 1px solid #cbd5e1; border-radius: 6px; padding: 7px 10px; background: #ffffff; font-size: 0.81rem;" data-ks3-slot="arena_${idx}">
              <strong style="color: #0f284e;">${esc(rw.label || rw.arena || '')}:</strong> <span style="color: #334155;">${esc(rw.prompt)}</span>
              <div data-ks3-slot-controls="1"></div>
            </div>`,
          )
          .join('')}
      </div>
      ${r.question ? `<div style="font-size: 0.85rem; font-weight: 700; color: #0f172a; line-height: 1.45;">${esc(r.question)}</div>` : ''}
    </div>
  `;
}

function renderMythRealitySortPreview(r) {
  const myths = Array.isArray(r.myths) ? r.myths : [];
  const sort = !r.hideAgencySort ? r.agencySort || null : null;
  const verbs = !r.hideAgencySort && Array.isArray(r.precisionVerbs) ? r.precisionVerbs : [];
  return `
    <div>
      ${r.step1Heading ? `<div style="font-size: 0.76rem; font-weight: 800; text-transform: uppercase; letter-spacing: 0.03em; color: #9a3412; margin-bottom: 6px;">${esc(r.step1Heading)}</div>` : ''}
      <div style="display: grid; gap: 7px; margin-bottom: 10px;">
        ${myths
          .map(
            (m, idx) => `<div class="ks3-tlab-source-box" style="margin-top: 0;" data-ks3-slot="myth_${idx}">
              <div style="font-size: 0.83rem; font-weight: 800; color: #0f284e;${m.cue ? ' margin-bottom: 3px;' : ''}">${esc(m.myth)}</div>
              ${m.cue ? `<div style="font-size: 0.79rem; color: #334155;">${esc(m.cue)}</div>` : ''}
              <div data-ks3-slot-controls="1"></div>
            </div>`,
          )
          .join('')}
      </div>
      ${sort && r.step2Heading ? `<div style="font-size: 0.76rem; font-weight: 800; text-transform: uppercase; letter-spacing: 0.03em; color: #9a3412; margin-bottom: 6px;">${esc(r.step2Heading)}</div>` : ''}
      ${
        sort
          ? `<div class="ks3-tlab-2col" style="margin-bottom: 8px;">
               <div class="ks3-tlab-source-box" style="margin-top: 0;" data-ks3-slot="agency_below">
                 <div style="font-size: 0.79rem; font-weight: 800; color: #0f284e; margin-bottom: 2px;">${esc(sort.belowLabel)}</div>
                 <div style="font-size: 0.79rem; color: #334155;">${esc(sort.belowPrompt)}</div>
                 <div data-ks3-slot-controls="1"></div>
               </div>
               <div class="ks3-tlab-source-box" style="margin-top: 0;" data-ks3-slot="agency_above">
                 <div style="font-size: 0.79rem; font-weight: 800; color: #0f284e; margin-bottom: 2px;">${esc(sort.aboveLabel)}</div>
                 <div style="font-size: 0.79rem; color: #334155;">${esc(sort.abovePrompt)}</div>
                 <div data-ks3-slot-controls="1"></div>
               </div>
             </div>`
          : ''
      }
      ${
        verbs.length
          ? `<div class="ks3-tlab-source-box" style="margin-top: 0; margin-bottom: 8px; font-size: 0.8rem;" data-ks3-slot="precisionVerb">
               <div style="font-weight: 800; color: #0f284e; margin-bottom: 6px;">
                 ${esc(r.precisionPrefix || 'Precision Verb Check:')} [choose] ${esc(r.precisionSuffix || '')}
               </div>
               <div style="display: flex; flex-wrap: wrap; gap: 6px;">
                 ${verbs
                   .map(
                     (v) =>
                       `<button type="button" class="ks3-tlab-choice-btn" data-ks3-choice="precision" aria-pressed="false"><i class="fa-regular fa-square"></i><span>${esc(v)}</span></button>`,
                   )
                   .join('')}
               </div>
               <div data-ks3-slot-controls="1"></div>
             </div>`
          : ''
      }
      ${r.question ? `<div style="font-size: 0.85rem; font-weight: 700; color: #0f172a; line-height: 1.45;">${esc(r.question)}</div>` : ''}
    </div>
  `;
}

function renderCentrepieceSourceHaloPreview(r) {
  const cues = Array.isArray(r.annotateCues) ? r.annotateCues : [];
  const paired = r.pairedExtract || null;
  const voices = Array.isArray(r.pairedVoices) ? r.pairedVoices : [];
  const forensic = r.forensicAudit || null;
  const extractText = r.extract || (Array.isArray(r.lines) ? r.lines.join(' ') : '');
  const fItems = forensic
    ? Array.isArray(forensic.rows) && forensic.rows.length
      ? forensic.rows
      : Array.isArray(forensic.clues)
        ? forensic.clues
        : []
    : [];

  return `
    <div>
      ${r.stepHeading ? `<div style="font-size: 0.76rem; font-weight: 800; text-transform: uppercase; letter-spacing: 0.03em; color: #9a3412; margin-bottom: 5px;">${esc(r.stepHeading)}</div>` : ''}
      ${r.annotatePrompt ? `<div style="font-size: 0.85rem; font-weight: 700; color: #0f172a; margin-bottom: 8px; line-height: 1.4;">${esc(r.annotatePrompt)}</div>` : ''}
      ${
        cues.length
          ? `<div style="display: flex; flex-wrap: wrap; gap: 6px 10px; font-size: 0.78rem; color: #334155; margin-bottom: 10px;" data-ks3-halo-cues="1">
               ${cues
                 .map((c, idx) => {
                   if (typeof c === 'string') {
                     return `<span class="ks3-tlab-pin-chip" data-ks3-halo-cue="${idx}" style="cursor: pointer;"><span class="ks3-tlab-pin-num">${idx + 1}</span><span>${esc(c)}</span></span>`;
                   }
                   const lbl = c?.label || '';
                   const detail = c?.hint || c?.detail || '';
                   return `<span class="ks3-tlab-pin-chip" data-ks3-halo-cue="${idx}" style="cursor: pointer;"><span class="ks3-tlab-pin-num">${idx + 1}</span><span><strong>${esc(lbl)}${detail ? ':' : ''}</strong> ${esc(detail)}</span></span>`;
                 })
                 .join('')}
             </div>`
          : ''
      }
      ${
        r.image
          ? `<div data-ks3-halo-toolbar="1"></div>
             <div class="ks3-tlab-halo-stage">
               <div class="ks3-tlab-halo-frame" data-ks3-halo-frame="1">
                 <img src="${esc(r.image)}" alt="${esc(r.imageAlt || r.caption || 'Primary source')}">
                 <div data-ks3-halo-pins="1"></div>
               </div>
               ${r.caption ? `<div style="font-size: 0.76rem; color: #475569; font-style: italic; margin-top: 8px; line-height: 1.4;">${esc(r.caption)}</div>` : ''}
               ${
                 r.tourId
                   ? `<div style="margin-top: 8px;"><button type="button" class="ks3-tlab-pdf-btn" onclick="window.openSourceTour && window.openSourceTour('${esc(r.tourId)}')"><i class="fa-solid fa-headphones"></i><span>Listen: Guided Audio Tour</span></button></div>`
                   : ''
               }
             </div>
             <div data-ks3-halo-inspector="1"></div>`
          : extractText
            ? `<blockquote style="margin: 0 0 10px 0; font-family: 'Lora', Georgia, serif; font-size: 0.9rem; line-height: 1.5; padding: 10px 12px; border-left: 3.5px solid #0f284e; background: #ffffff; border-radius: 6px;">${esc(extractText)}</blockquote>`
            : ''
      }
      ${renderPairedVoicesBlock(voices)}
      ${
        paired && (paired.text || paired.quote)
          ? `<div class="ks3-tlab-source-box" style="margin-bottom: 10px;" data-ks3-slot="pairedExtract">
               ${paired.heading ? `<div style="font-size: 0.74rem; font-weight: 800; color: #9a3412; text-transform: uppercase; margin-bottom: 4px;">${esc(paired.heading)}</div>` : ''}
               <div style="font-family: 'Lora', Georgia, serif; font-size: 0.88rem; line-height: 1.5; color: #0f172a;">${esc(paired.text || paired.quote)}</div>
               ${paired.attribution ? `<div style="font-size: 0.74rem; color: #475569; font-style: italic; margin-top: 4px;">${esc(paired.attribution)}</div>` : ''}
               <div data-ks3-slot-controls="1"></div>
             </div>`
          : ''
      }
      ${
        forensic
          ? `<div class="ks3-tlab-source-box" style="margin-bottom: 10px; border-left-color: #0f284e;">
               ${forensic.heading ? `<div style="font-size: 0.76rem; font-weight: 800; text-transform: uppercase; color: #0f284e; margin-bottom: 6px;">${esc(forensic.heading)}</div>` : ''}
               ${
                 fItems.length
                   ? `<div class="ks3-tlab-2col" style="margin-bottom: 6px;">
                        ${fItems
                          .map(
                            (cl, idx) => `<div style="background: #faf8f4; border: 1px solid #cbd5e1; border-radius: 5px; padding: 7px 9px;" data-ks3-slot="forensic_${idx}">
                              <div style="font-size: 0.76rem; font-weight: 800; color: #9a3412;">${esc(cl.clue || cl.label || '')}</div>
                              <div style="font-size: 0.8rem; color: #1e293b; margin-top: 2px;">${esc(cl.prompt || cl.detail || '')}</div>
                              <div data-ks3-slot-controls="1"></div>
                            </div>`,
                          )
                          .join('')}
                      </div>`
                   : ''
               }
             </div>`
          : ''
      }
      ${
        r.closingStepHeading || r.closingQuestion
          ? `<div class="ks3-tlab-source-box" style="margin-bottom: 10px; border-left-color: #9a3412;" data-ks3-slot="closing">
               ${r.closingStepHeading ? `<div style="font-size: 0.74rem; font-weight: 800; text-transform: uppercase; color: #9a3412; margin-bottom: 4px;">${esc(r.closingStepHeading)}</div>` : ''}
               ${r.closingQuestion ? `<div style="font-size: 0.84rem; font-weight: 700; color: #0f172a; line-height: 1.45;">${esc(r.closingQuestion)}</div>` : ''}
               <div data-ks3-slot-controls="1"></div>
             </div>`
          : ''
      }
      ${r.question ? `<div style="font-size: 0.85rem; font-weight: 700; color: #0f172a; line-height: 1.45;">${esc(r.question)}</div>` : ''}
    </div>
  `;
}

function renderD3GeoSignificanceMatrixPreview(r, unitId) {
  const mapSrc = unitId === 'interwar_ww2'
    ? '/images/interwar_ww2/maps/iww2_enq5_commonwealth_theatres_mono.svg'
    : unitId === 'medieval_world_connected'
      ? r.svg_url || r.map_svg_url || '/images/medieval_world_connected/maps/mwc_enq6_connected_worlds_mono.svg'
      : r.svg_url || r.map_svg_url || '';
  const rows = Array.isArray(r.significanceRows) ? r.significanceRows : [];
  const splitCols = Array.isArray(r.splitColumns) ? r.splitColumns : [];
  const voices = Array.isArray(r.pairedVoices) ? r.pairedVoices : [];

  const splitHtml = splitCols.length > 0
    ? `<div class="ks3-tlab-2col" style="margin-bottom: 10px;">
         ${splitCols
           .map(
             (sc, idx) => `
           <div class="ks3-tlab-factor-card" data-ks3-slot="split_${idx}">
             <div style="font-size: 0.83rem; font-weight: 800; color: #0f284e;">${esc(sc.heading || '')}</div>
             ${sc.prompt ? `<div style="font-size: 0.79rem; color: #334155; margin-top: 2px;">${esc(sc.prompt)}</div>` : ''}
             <div data-ks3-slot-controls="1"></div>
           </div>`,
           )
           .join('')}
       </div>`
    : '';

  return `
    <div>
      ${r.mapTitle ? `<div style="font-size: 0.76rem; font-weight: 800; text-transform: uppercase; letter-spacing: 0.03em; color: #9a3412; margin-bottom: 5px;">${esc(r.mapTitle)}</div>` : ''}
      ${r.mapPrompt ? `<div style="font-size: 0.83rem; font-weight: 700; color: #0f172a; margin-bottom: 8px; line-height: 1.4;">${esc(r.mapPrompt)}</div>` : ''}
      ${
        mapSrc
          ? `<div style="margin-bottom: 10px;">
               <div data-ks3-map-toolbar="1"></div>
               <div class="ks3-tlab-map-stage" data-ks3-map-stage="1">
                 <img src="${esc(mapSrc)}" alt="${esc(r.mapTitle || 'Historical Outline Map')}">
                 <svg class="ks3-tlab-map-overlay" data-ks3-map-overlay="1" aria-label="Interactive map pins and routes"></svg>
               </div>
               <div data-ks3-pin-strip="1"></div>
               <div data-ks3-map-inspector="1"></div>
             </div>`
          : ''
      }
      ${renderPairedVoicesBlock(voices)}
      ${splitHtml}
      ${
        rows.length > 0
          ? `<div data-ks3-matrix-toolbar="1"></div>
             <div class="ks3-tlab-table-region" tabindex="0" role="region" aria-label="Significance evaluation table">
               <table class="ks3-tlab-table">
                 <thead>
                   <tr>
                     <th scope="col" style="width: 30%;">Criterion</th>
                     <th scope="col">Evidence &amp; Notes</th>
                   </tr>
                 </thead>
                 <tbody>
                   ${rows
                     .map(
                       (sr, idx) => `
                     <tr>
                       <td class="ks3-tlab-rowhead" data-label="Criterion">
                         <div>${esc(sr.criterion)}</div>
                         ${sr.prompt ? `<div style="font-weight: 500; font-size: 0.74rem; color: #475569; margin-top: 3px;">${esc(sr.prompt)}</div>` : ''}
                       </td>
                       ${buildMatrixCellMarkup(`sig_${idx}`, '', 'Evidence & Notes')}
                     </tr>`,
                     )
                     .join('')}
                 </tbody>
               </table>
             </div>`
          : ''
      }
      ${r.question ? `<div style="font-size: 0.85rem; font-weight: 700; color: #0f172a; line-height: 1.45;">${esc(r.question)}</div>` : ''}
    </div>
  `;
}

function renderConsequenceShockwaveAuditPreview(r) {
  const rings = Array.isArray(r.rings) ? r.rings : [];
  const splitCols = Array.isArray(r.splitColumns) ? r.splitColumns : [];
  const intents = Array.isArray(r.intendedVsUnintended) ? r.intendedVsUnintended : [];
  return `
    <div>
      <div data-ks3-web-toolbar="1"></div>
      ${
        splitCols.length > 0
          ? `<div class="ks3-tlab-2col" style="margin-bottom: 10px;">
               ${splitCols
                 .map(
                   (sc, idx) => `<div class="ks3-tlab-factor-card" data-ks3-slot="split_${idx}">
                     <div style="font-size: 0.83rem; font-weight: 800; color: #0f284e;">${esc(sc.heading || '')}</div>
                     ${sc.prompt ? `<div style="font-size: 0.78rem; color: #334155; margin-top: 2px;">${esc(sc.prompt)}</div>` : ''}
                     <div data-ks3-slot-controls="1"></div>
                   </div>`,
                 )
                 .join('')}
             </div>`
          : ''
      }
      <div style="display: grid; gap: 7px; margin-bottom: 10px;" data-ks3-web-nodes="1">
        ${rings
          .map(
            (rg, idx) => `
          <div style="border: 1.4px solid #0f284e; border-left-width: ${4 + idx * 2}px; border-radius: 7px; padding: 9px 11px; background: #ffffff;" data-ks3-node-card="${idx}">
            <div style="font-size: 0.81rem; font-weight: 800; color: #0f284e;">${esc(rg.ring)}</div>
            <div style="font-size: 0.79rem; color: #334155; margin-top: 2px;">${esc(rg.prompt)}</div>
            <div data-ks3-node-controls="${idx}"></div>
          </div>`,
          )
          .join('')}
      </div>
      <div data-ks3-web-links="1"></div>
      ${
        intents.length > 0
          ? `<div class="ks3-tlab-2col" style="margin-bottom: 10px;">
               ${intents
                 .map(
                   (it, idx) => `
                 <div class="ks3-tlab-source-box" style="margin-top: 0;" data-ks3-slot="intent_${idx}">
                   <div style="font-size: 0.78rem; font-weight: 800; color: #0f284e; margin-bottom: 3px;">${esc(it.label)}</div>
                   <div style="font-size: 0.79rem; color: #334155;">${esc(it.note)}</div>
                   <div data-ks3-slot-controls="1"></div>
                 </div>`,
                 )
                 .join('')}
             </div>`
          : ''
      }
      ${r.question ? `<div style="font-size: 0.85rem; font-weight: 700; color: #0f172a; line-height: 1.45;">${esc(r.question)}</div>` : ''}
    </div>
  `;
}

function renderGenericThinkingLabFallback(r, exerciseBookOn = false) {
  return `
    <div style="background: #ffffff; border: 1.2px solid #cbd5e1; border-radius: 8px; padding: 12px 14px; font-size: 0.84rem; color: #1e293b; line-height: 1.5;">
      ${r.prompt ? `<div style="font-weight: 700; margin-bottom: 6px;">${esc(r.prompt)}</div>` : ''}
      ${r.question ? `<div style="font-weight: 700; color: #0f284e;">${esc(r.question)}</div>` : ''}
      ${!r.prompt && !r.question ? `<div>${exerciseBookOn ? 'Complete this extended historical thinking exercise in your exercise book using your Lesson Notes.' : 'Complete this extended historical thinking exercise in your printed booklet using your Lesson Notes opposite.'}</div>` : ''}
    </div>
  `;
}

function getExerciseBookSetupCue(archetype) {
  const matrixSet = new Set([
    'regime_comparison_matrix',
    'paradox_comparison_matrix',
    'summit_shift_matrix',
    'five_giants_matrix',
    'custom_decolonisation_matrix',
  ]);
  const slipSet = new Set([
    'd3_geo_significance_matrix',
    'map_and_source',
    'centrepiece_source_halo',
    'primary_extract_margin_audit',
    'living_graph',
    'dual_track_living_graph',
  ]);
  if (matrixSet.has(archetype)) {
    return 'Exercise book setup: Copy the table headings below (allow half a page) and fill in using your Lesson Notes.';
  }
  if (slipSet.has(archetype)) {
    return 'Exercise book setup: Work together on the board and record answers in your book, or print the A5 Glue-In Slip.';
  }
  return 'Exercise book setup: Write the subheading above and label your answers clearly in your margin.';
}

function openKs3ThinkingLabProjector(card) {
  if (!card || typeof document === 'undefined') return;
  const existing = document.getElementById('hh-ks3-tlab-projector-dialog');
  if (existing) existing.close();

  const titleText = card.querySelector('.ks3-tlab-title')?.textContent?.trim() || 'KS3 Thinking Lab';
  const badgeText = card.querySelector('.ks3-tlab-kicker')?.textContent?.trim() || 'Thinking Lab';

  const anchor = document.createComment('ks3-tlab-return-anchor');
  card.parentNode?.insertBefore(anchor, card);

  const dialog = document.createElement('dialog');
  dialog.id = 'hh-ks3-tlab-projector-dialog';
  dialog.className = 'hh-ks3-tlab-projector-dialog hh-projector-dialog no-print';
  dialog.setAttribute('aria-labelledby', 'hh-tlab-proj-title');

  let zoom = 1.18;
  let remaining = 600;
  let running = false;
  let timerId = null;

  dialog.style.setProperty('--tlab-proj-zoom', String(zoom));
  dialog.innerHTML = `
    <div class="hh-tlab-proj-topbar">
      <div class="hh-tlab-proj-heading-wrap">
        <span class="hh-tlab-proj-badge">${esc(badgeText)}</span>
        <h1 id="hh-tlab-proj-title" class="hh-tlab-proj-title">${esc(titleText)}</h1>
      </div>
      <div class="hh-tlab-proj-controls">
        <div class="hh-tlab-proj-group" aria-label="Task countdown timer">
          <i class="fa-solid fa-stopwatch" style="color:#38bdf8;" aria-hidden="true"></i>
          <span class="hh-tlab-proj-timer" data-tlab-timer-disp="1">10:00</span>
          <button type="button" class="hh-tlab-proj-btn" data-tlab-timer-adj="-60" title="Subtract 1 minute">-1m</button>
          <button type="button" class="hh-tlab-proj-btn" data-tlab-timer-adj="60" title="Add 1 minute">+1m</button>
          <button type="button" class="hh-tlab-proj-btn" data-tlab-timer-adj="300" title="Add 5 minutes">+5m</button>
          <button type="button" class="hh-tlab-proj-btn hh-tlab-proj-btn--primary" data-tlab-timer-toggle="1">Start</button>
          <button type="button" class="hh-tlab-proj-btn" data-tlab-timer-reset="1">Reset</button>
        </div>
        <div class="hh-tlab-proj-group" aria-label="Text zoom controls">
          <button type="button" class="hh-tlab-proj-btn" data-tlab-zoom="-0.1" title="Decrease text size">A-</button>
          <span style="font-size:0.78rem;font-weight:800;color:#e2e8f0;min-width:44px;text-align:center;" data-tlab-zoom-disp="1">118%</span>
          <button type="button" class="hh-tlab-proj-btn" data-tlab-zoom="0.1" title="Increase text size">A+</button>
        </div>
        <button type="button" class="hh-tlab-proj-btn hh-tlab-proj-btn--exit" data-tlab-proj-close="1" autofocus>
          <i class="fa-solid fa-xmark" aria-hidden="true"></i> Exit (Esc)
        </button>
      </div>
    </div>
    <div class="hh-tlab-proj-stage"></div>
  `;

  const stage = dialog.querySelector('.hh-tlab-proj-stage');
  const timerDisp = dialog.querySelector('[data-tlab-timer-disp]');
  const toggleBtn = dialog.querySelector('[data-tlab-timer-toggle]');
  const zoomDisp = dialog.querySelector('[data-tlab-zoom-disp]');

  const syncTimer = () => {
    const m = Math.floor(Math.max(0, remaining) / 60);
    const s = Math.max(0, remaining) % 60;
    if (timerDisp) {
      timerDisp.textContent = `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
      timerDisp.style.color = remaining <= 0 ? '#ef4444' : '#38bdf8';
    }
    if (toggleBtn) {
      toggleBtn.textContent = running ? 'Pause' : remaining <= 0 ? 'Done' : 'Start';
    }
  };

  dialog.addEventListener('click', (e) => {
    if (e.target.closest('[data-tlab-proj-close]')) {
      dialog.close();
      return;
    }
    const adjBtn = e.target.closest('[data-tlab-timer-adj]');
    if (adjBtn) {
      remaining = Math.max(30, Math.min(5400, remaining + Number(adjBtn.getAttribute('data-tlab-timer-adj'))));
      syncTimer();
      return;
    }
    if (e.target.closest('[data-tlab-timer-toggle]')) {
      if (running) {
        clearInterval(timerId);
        timerId = null;
        running = false;
      } else {
        if (remaining <= 0) remaining = 600;
        running = true;
        timerId = setInterval(() => {
          remaining = Math.max(0, remaining - 1);
          if (remaining === 0) {
            clearInterval(timerId);
            timerId = null;
            running = false;
          }
          syncTimer();
        }, 1000);
      }
      syncTimer();
      return;
    }
    if (e.target.closest('[data-tlab-timer-reset]')) {
      clearInterval(timerId);
      timerId = null;
      running = false;
      remaining = 600;
      syncTimer();
      return;
    }
    const zoomBtn = e.target.closest('[data-tlab-zoom]');
    if (zoomBtn) {
      zoom = Math.max(0.95, Math.min(1.45, Number((zoom + Number(zoomBtn.getAttribute('data-tlab-zoom'))).toFixed(2))));
      dialog.style.setProperty('--tlab-proj-zoom', String(zoom));
      if (zoomDisp) zoomDisp.textContent = `${Math.round(zoom * 100)}%`;
    }
  });

  let restored = false;
  const restoreCardNow = () => {
    if (restored) return;
    restored = true;
    if (timerId) {
      clearInterval(timerId);
      timerId = null;
    }
    card.classList.remove('is-projected');
    if (anchor.parentNode) {
      anchor.parentNode.insertBefore(card, anchor);
      anchor.remove();
    }
  };

  dialog._restoreCardAndClose = () => {
    restoreCardNow();
    try {
      if (dialog.open) dialog.close();
    } catch {}
    if (dialog.isConnected) dialog.remove();
  };

  dialog.addEventListener('close', () => {
    restoreCardNow();
    dialog.returnValue = '';
    if (dialog.isConnected) dialog.remove();
  });

  card.classList.add('is-projected');
  stage.appendChild(card);
  document.body.appendChild(dialog);
  dialog.showModal();
  if (typeof window !== 'undefined' && typeof window.mountTeachFlowBar === 'function') {
    window.mountTeachFlowBar(dialog, 'activity');
  }
}

if (typeof window !== 'undefined') {
  window.openKs3ThinkingLabProjector = openKs3ThinkingLabProjector;
}

// =========================================================================
// NORMALIZERS & SIDECAR HYDRATION (BATCH 1–3 UNIFIED)
// =========================================================================

function getCardState(card) {
  let st = ks3CardStateMap.get(card);
  if (!st) {
    st = {
      mapMode: 'blank', // 'blank' | 'pins' | 'labels'
      selectedPinIdx: -1,
      pinChecked: {},
      haloMode: 'clean', // 'clean' | 'pins' | 'all'
      selectedHotspotIdx: -1,
      hotspotChecked: {},
      cellStates: {}, // key -> 'clean' | 'hint' | 'check'
      slotStates: {}, // slotKey -> 'clean' | 'hint' | 'check'
      nodeStates: {}, // idx -> 'clean' | 'hint' | 'check'
      showLinks: false,
      graphActiveStage: 0,
      graphActiveTrack: 1,
      graphUser1: {},
      graphUser2: {},
      showModelCurve: false,
      graphSelectedStageChecked: false,
      choices: {}, // factor / precision selections
    };
    ks3CardStateMap.set(card, st);
  }
  return st;
}

function normalizeCellsMap(sc) {
  const map = {};
  if (sc.cells && typeof sc.cells === 'object' && !Array.isArray(sc.cells)) {
    for (const [k, v] of Object.entries(sc.cells)) {
      if (!v) continue;
      map[k] = v;
      // Mirror s1/s2 and c1/c2 keys if historian_extract_audit uses s1/s2
      const mS = k.match(/^r(\d+)_s([12])$/);
      if (mS) map[`r${mS[1]}_c${mS[2]}`] = v;
      const mC = k.match(/^r(\d+)_c([12])$/);
      if (mC) map[`r${mC[1]}_s${mC[2]}`] = v;
    }
  }
  if (Array.isArray(sc.rows)) {
    sc.rows.forEach((row, rIdx) => {
      const idx = row.rowIndex ?? rIdx;
      if (row.cells && typeof row.cells === 'object') {
        for (const [colKey, val] of Object.entries(row.cells)) {
          const normCol = colKey === 's1' || colKey === 'yalta' ? 'c1' : colKey === 's2' || colKey === 'potsdam' ? 'c2' : colKey;
          map[`r${idx}_${normCol}`] = val;
        }
      } else if (row.hint || row.check) {
        map[`r${idx}_c1`] = { hint: row.hint || '', check: row.check || '', stageRef: row.stageRef || '' };
      }
    });
  }
  if (Array.isArray(sc.significanceRows)) {
    sc.significanceRows.forEach((sr, idx) => {
      map[`sig_${idx}`] = { hint: sr.hint || '', check: sr.check || '', stageRef: sr.stageRef || '' };
    });
  }
  if (Array.isArray(sc.splitColumns)) {
    sc.splitColumns.forEach((sp, idx) => {
      map[`split_${idx}`] = { hint: sp.hint || '', check: sp.check || '', stageRef: sp.stageRef || '' };
    });
  }
  if (Array.isArray(sc.boxes)) {
    sc.boxes.forEach((bx, idx) => {
      map[`box_${idx}`] = { hint: bx.hint || '', check: bx.check || '', stageRef: bx.stageRef || '' };
    });
  }
  return map;
}

function normalizeSlotsMap(sc, cellMap) {
  const slots = { ...cellMap };
  const put = (key, val) => {
    if (!val) return;
    if (typeof val === 'object' && (val.hint || val.check || val.answer)) {
      slots[key] = {
        hint: val.hint || '',
        check: val.check || val.answer || '',
        stageRef: val.stageRef || '',
      };
    }
  };

  put('counterfactual', sc.counterfactual);
  put('verdict', sc.verdict);
  put('bottomSource', sc.bottomSource);
  put('closing', sc.closingQuestion || sc.closing);
  put('corroboration', sc.corroboration);
  put('factor', sc.factorBar);
  put('precisionVerb', sc.precisionVerb);
  put('contrast', sc.contrastNote);
  put('dualLens', sc.dualLens);
  put('pairedExtract', sc.pairedExtract);
  if (sc.agencySort) {
    put('agency_below', sc.agencySort.below);
    put('agency_above', sc.agencySort.above);
  }
  if (Array.isArray(sc.myths)) {
    sc.myths.forEach((m, idx) => put(`myth_${idx}`, m));
  }
  if (Array.isArray(sc.extracts)) {
    sc.extracts.forEach((ex, idx) => {
      put(`extract_${idx}`, ex);
      put(`voice_${idx}`, ex);
    });
  }
  if (Array.isArray(sc.pairedVoices)) {
    sc.pairedVoices.forEach((v, idx) => put(`voice_${idx}`, v));
  }
  if (Array.isArray(sc.debateSides)) {
    sc.debateSides.forEach((d, idx) => put(`debate_${idx}`, d));
  }
  if (Array.isArray(sc.questions)) {
    sc.questions.forEach((q, idx) => put(`Q${idx + 1}`, q));
  }
  if (Array.isArray(sc.prompts)) {
    sc.prompts.forEach((p) => {
      const id = p.id || '';
      if (!id) return;
      put(id, p);
      if (id === 'Q1_and_Q2') {
        put('Q1', p);
        put('Q2', p);
      }
    });
  }
  return slots;
}

function normalizeNodesList(sc) {
  const raw = Array.isArray(sc.nodes) && sc.nodes.length
    ? sc.nodes
    : Array.isArray(sc.milestones)
      ? sc.milestones
      : [];
  const links = Array.isArray(sc.links) ? [...sc.links] : [];
  if (links.length === 0 && Array.isArray(sc.milestones)) {
    sc.milestones.forEach((m, idx) => {
      if (m.linksNext && idx + 1 < sc.milestones.length) {
        links.push({
          from: idx,
          to: idx + 1,
          label: m.linksNext,
        });
      }
    });
  }
  return { nodes: raw, links };
}

function normalizePointsList(sc) {
  const raw = Array.isArray(sc.points) && sc.points.length
    ? sc.points
    : Array.isArray(sc.modelPoints) && sc.modelPoints.length
      ? sc.modelPoints
      : Array.isArray(sc.events)
        ? sc.events
        : [];
  return raw.map((pt, idx) => ({
    index: pt.stageIndex ?? pt.index ?? idx,
    stage: pt.stage || pt.label || `Stage ${idx + 1}`,
    stageRef: pt.stageRef || '',
    score1: Number(pt.score ?? pt.suggestedScore ?? pt.track1Score ?? 5),
    score2: pt.score2 !== undefined || pt.track2Score !== undefined ? Number(pt.score2 ?? pt.track2Score) : null,
    hint: pt.hint || '',
    check: pt.check || '',
  }));
}

function normalizeHotspotsList(sc) {
  const raw = Array.isArray(sc.hotspots) ? sc.hotspots : [];
  return raw.map((hs, idx) => ({
    index: idx,
    num: hs.num ?? (hs.index !== undefined ? hs.index + 1 : idx + 1),
    xPct: Number(hs.xPct ?? 50),
    yPct: Number(hs.yPct ?? 50),
    label: hs.label || `Detail ${idx + 1}`,
    stageRef: hs.stageRef || '',
    hint: hs.hint || '',
    check: hs.check || hs.answer || '',
  }));
}

function normalizeMapData(sc) {
  if (!sc.map || !Array.isArray(sc.map.pins) || !sc.map.pins.length) return null;
  const pins = sc.map.pins.map((p, idx) => ({
    index: idx,
    id: p.id || `pin_${idx}`,
    num: p.num ?? p.number ?? idx + 1,
    x: Number(p.x),
    y: Number(p.y),
    label: p.label || `Pin ${idx + 1}`,
    mapLabel: p.mapLabel || String(p.label || `Pin ${idx + 1}`).replace(/\s*\([^)]*\)/g, '').trim(),
    labelPos: p.labelPos || 'top',
    stageRef: p.stageRef || '',
    hint: p.hint || '',
    answer: p.answer || p.check || '',
  }));
  const routes = Array.isArray(sc.map.routes) ? sc.map.routes : [];
  return {
    viewBox: sc.map.viewBox || '0 0 700 400',
    pins,
    routes,
  };
}

// =========================================================================
// INTERACTIVE VIEW RENDERERS
// =========================================================================

function formatHintBody(hint, stageRef) {
  const raw = String(hint || '').trim();
  if (!raw || !stageRef) return raw;
  const stripped = raw.replace(/^\s*(?:Check|Click|Look at|See|Re-read)\s+\[[^\]]+\]\s*[:—–-]\s*/i, '');
  if (!stripped || stripped === raw) return raw;
  return stripped.charAt(0).toUpperCase() + stripped.slice(1);
}

function applyMapScaffoldUI(card, sc) {
  const mapData = normalizeMapData(sc);
  if (!mapData) return;
  const st = getCardState(card);

  const toolbarEl = card.querySelector('[data-ks3-map-toolbar]');
  if (toolbarEl) {
    toolbarEl.className = 'ks3-tlab-toolbar';
    toolbarEl.innerHTML = `
      <span class="ks3-tlab-toolbar-label"><i class="fa-solid fa-map-pin" style="color: #9a3412;"></i> Map Scaffold (Zero Spoilers Default)</span>
      <div class="ks3-tlab-btn-group" role="group" aria-label="Map scaffolding view mode">
        <button type="button" class="ks3-tlab-mode-btn" data-ks3-action="map-mode" data-mode="blank" aria-pressed="${st.mapMode === 'blank'}">
          <i class="fa-regular fa-map"></i> Blank Print
        </button>
        <button type="button" class="ks3-tlab-mode-btn ks3-tlab-mode-btn--accent" data-ks3-action="map-mode" data-mode="pins" aria-pressed="${st.mapMode === 'pins'}">
          <i class="fa-solid fa-location-dot"></i> Hint Pins (${mapData.pins.length})
        </button>
        <button type="button" class="ks3-tlab-mode-btn ks3-tlab-mode-btn--check" data-ks3-action="map-mode" data-mode="labels" aria-pressed="${st.mapMode === 'labels'}">
          <i class="fa-solid fa-tags"></i> Labelled Key
        </button>
      </div>
    `;
  }

  const svgOverlay = card.querySelector('[data-ks3-map-overlay]');
  if (svgOverlay) {
    svgOverlay.setAttribute('viewBox', mapData.viewBox);
    svgOverlay.setAttribute('preserveAspectRatio', 'none');
    const vbParts = mapData.viewBox.trim().split(/\s+/).map(Number);
    const vbX = vbParts[0] || 0;
    const vbY = vbParts[1] || 0;
    const vbW = vbParts[2] || 700;
    const vbH = vbParts[3] || 400;
    const rScale = Math.max(0.65, Math.min(1.6, vbW / 600));
    const pinR = 11 * rScale;
    const fontSz = 10 * rScale;
    const labelFontSz = fontSz * 0.84;

    if (st.mapMode === 'blank') {
      svgOverlay.classList.remove('is-interactive');
      svgOverlay.innerHTML = '';
    } else {
      svgOverlay.classList.add('is-interactive');
      const routesSvg =
        st.mapMode === 'labels'
          ? mapData.routes
              .map(
                (rt) =>
                  `<path d="${esc(rt.d)}" fill="none" stroke="${esc(rt.color || '#9a3412')}" stroke-width="${(2.6 * rScale).toFixed(1)}" ${rt.dashed ? `stroke-dasharray="${(7 * rScale).toFixed(1)} ${(4 * rScale).toFixed(1)}"` : ''} stroke-linecap="round" opacity="0.88"><title>${esc(rt.label || '')}</title></path>`,
              )
              .join('')
          : '';

      const placeLabelBox = (px, py, text, pos) => {
        const rectW = Math.max(38 * rScale, text.length * labelFontSz * 0.64 + 16 * rScale);
        const rectH = fontSz * 1.52;
        const gap = pinR + 4 * rScale;
        let rx = px - rectW / 2;
        let ry = py - gap - rectH;
        if (pos === 'bottom') {
          rx = px - rectW / 2;
          ry = py + gap;
        } else if (pos === 'left') {
          rx = px - gap - rectW;
          ry = py - rectH / 2;
        } else if (pos === 'right') {
          rx = px + gap;
          ry = py - rectH / 2;
        } else if (pos === 'top-left') {
          rx = px - gap * 0.65 - rectW;
          ry = py - gap - rectH;
        } else if (pos === 'top-right') {
          rx = px + gap * 0.65;
          ry = py - gap - rectH;
        } else if (pos === 'bottom-left') {
          rx = px - gap * 0.65 - rectW;
          ry = py + gap;
        } else if (pos === 'bottom-right') {
          rx = px + gap * 0.65;
          ry = py + gap;
        }
        const bx = Math.max(vbX + 3, Math.min(vbX + vbW - rectW - 3, rx));
        const by = Math.max(vbY + 3, Math.min(vbY + vbH - rectH - 3, ry));
        return { bx, by, rectW, rectH };
      };

      const pinsSvg = mapData.pins
        .map((p) => {
          const isSel = st.selectedPinIdx === p.index;
          const isChecked = Boolean(st.pinChecked[p.index]);
          const fill = isChecked ? '#166534' : isSel ? '#9a3412' : '#0f284e';
          const box = st.mapMode === 'labels' ? placeLabelBox(p.x, p.y, p.mapLabel, p.labelPos) : null;
          return `
            <g class="ks3-tlab-map-pin-hit" tabindex="0" role="button" aria-label="Pin ${p.num}: ${esc(p.label)}" aria-pressed="${isSel}" data-ks3-action="select-pin" data-pin-idx="${p.index}">
              <circle class="ks3-pin-ring" cx="${p.x}" cy="${p.y}" r="${(pinR * 1.45).toFixed(1)}" fill="transparent" />
              <circle cx="${p.x}" cy="${p.y}" r="${pinR.toFixed(1)}" fill="${fill}" stroke="#ffffff" stroke-width="${(2 * rScale).toFixed(1)}" />
              <text x="${p.x}" y="${(p.y + fontSz * 0.36).toFixed(1)}" text-anchor="middle" font-family="Inter, sans-serif" font-size="${fontSz.toFixed(1)}" font-weight="800" fill="#ffffff">${p.num}</text>
              ${
                box
                  ? `<g class="ks3-map-label-pill" data-pin-idx="${p.index}">
                       <rect x="${box.bx.toFixed(1)}" y="${box.by.toFixed(1)}" width="${box.rectW.toFixed(1)}" height="${box.rectH.toFixed(1)}" rx="${(3 * rScale).toFixed(1)}" fill="rgba(255,255,255,0.94)" stroke="#0f284e" stroke-width="${(0.95 * rScale).toFixed(1)}" />
                       <text x="${(box.bx + box.rectW / 2).toFixed(1)}" y="${(box.by + box.rectH / 2).toFixed(1)}" text-anchor="middle" dominant-baseline="central" font-family="Inter, sans-serif" font-size="${labelFontSz.toFixed(1)}" font-weight="800" fill="#0f284e">${esc(p.mapLabel)}</text>
                     </g>`
                  : ''
              }
            </g>`;
        })
        .join('');

      svgOverlay.innerHTML = routesSvg + pinsSvg;
    }
  }

  const stripEl = card.querySelector('[data-ks3-pin-strip]');
  if (stripEl) {
    stripEl.className = 'ks3-tlab-pin-strip';
    stripEl.innerHTML = mapData.pins
      .map((p) => {
        const isSel = st.selectedPinIdx === p.index;
        return `<button type="button" class="ks3-tlab-pin-chip" data-ks3-action="select-pin" data-pin-idx="${p.index}" aria-pressed="${isSel}">
          <span class="ks3-tlab-pin-num">${p.num}</span>
          <span>${esc(st.mapMode === 'blank' && !isSel ? `Location ${p.num}` : p.mapLabel)}</span>
        </button>`;
      })
      .join('');
  }

  const inspEl = card.querySelector('[data-ks3-map-inspector]');
  if (inspEl) {
    const selPin = mapData.pins[st.selectedPinIdx];
    if (!selPin) {
      inspEl.className = 'ks3-tlab-inspector';
      inspEl.innerHTML = `<div><strong style="color: #0f284e;"><i class="fa-solid fa-compass" style="color: #9a3412;"></i> Ready to Check:</strong> Toggle <strong>Hint Pins</strong> above or click any numbered location pill for a Lesson Notes clue (answers stay hidden until you verify).</div>`;
    } else {
      const isChecked = Boolean(st.pinChecked[selPin.index]);
      inspEl.className = `ks3-tlab-inspector ${isChecked ? 'ks3-tlab-inspector--checked' : 'ks3-tlab-inspector--hint'}`;
      inspEl.innerHTML = `
        <div style="display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 6px;">
          <strong style="color: #0f284e;">Pin ${selPin.num}: ${esc(selPin.label)} ${selPin.stageRef ? `<span style="color: #9a3412;">(${esc(selPin.stageRef)})</span>` : ''}</strong>
          <button type="button" class="ks3-tlab-mode-btn ${isChecked ? 'ks3-tlab-mode-btn--check' : 'ks3-tlab-mode-btn--accent'}" data-ks3-action="toggle-pin-check" data-pin-idx="${selPin.index}" aria-pressed="${isChecked}">
            <i class="fa-solid ${isChecked ? 'fa-eye-slash' : 'fa-circle-check'}"></i> ${isChecked ? 'Hide Note' : 'Check Note'}
          </button>
        </div>
        <div><strong><i class="fa-regular fa-lightbulb"></i> Clue:</strong> ${esc(formatHintBody(selPin.hint, selPin.stageRef))}</div>
        ${isChecked ? `<div style="border-top: 1px dashed #16a34a; padding-top: 5px;"><strong style="color: #166534;"><i class="fa-solid fa-check"></i> Check Note:</strong> ${esc(selPin.answer)}</div>` : ''}
      `;
    }
  }
}

function applyHaloScaffoldUI(card, sc) {
  const hotspots = normalizeHotspotsList(sc);
  if (!hotspots.length) return;
  const st = getCardState(card);

  const toolbarEl = card.querySelector('[data-ks3-halo-toolbar]');
  if (toolbarEl) {
    toolbarEl.className = 'ks3-tlab-toolbar';
    toolbarEl.innerHTML = `
      <span class="ks3-tlab-toolbar-label"><i class="fa-solid fa-crosshairs" style="color: #9a3412;"></i> Visual Source Inspection</span>
      <div class="ks3-tlab-btn-group" role="group" aria-label="Source hotspot view mode">
        <button type="button" class="ks3-tlab-mode-btn" data-ks3-action="halo-mode" data-mode="clean" aria-pressed="${st.haloMode === 'clean'}">
          <i class="fa-regular fa-image"></i> Clean Source
        </button>
        <button type="button" class="ks3-tlab-mode-btn ks3-tlab-mode-btn--accent" data-ks3-action="halo-mode" data-mode="pins" aria-pressed="${st.haloMode === 'pins'}">
          <i class="fa-solid fa-bullseye"></i> Hotspot Pins (${hotspots.length})
        </button>
        <button type="button" class="ks3-tlab-mode-btn ks3-tlab-mode-btn--check" data-ks3-action="halo-mode" data-mode="all" aria-pressed="${st.haloMode === 'all'}">
          <i class="fa-solid fa-list-check"></i> Show All Notes
        </button>
      </div>
    `;
  }

  const pinsWrap = card.querySelector('[data-ks3-halo-pins]');
  if (pinsWrap) {
    if (st.haloMode === 'clean') {
      pinsWrap.innerHTML = '';
    } else {
      pinsWrap.innerHTML = hotspots
        .map(
          (hs) =>
            `<button type="button" class="ks3-tlab-hotspot-btn" style="left: ${hs.xPct}%; top: ${hs.yPct}%;" data-ks3-action="select-hotspot" data-hs-idx="${hs.index}" aria-pressed="${st.selectedHotspotIdx === hs.index}" aria-label="Source detail ${hs.num}: ${esc(hs.label)}">${hs.num}</button>`,
        )
        .join('');
    }
  }

  const inspEl = card.querySelector('[data-ks3-halo-inspector]');
  if (inspEl) {
    if (st.haloMode === 'all') {
      inspEl.className = 'ks3-tlab-inspector ks3-tlab-inspector--checked';
      inspEl.innerHTML = hotspots
        .map(
          (hs) => `<div style="padding-bottom: 5px; border-bottom: 1px dashed #bbf7d0;"><strong>${hs.num}. ${esc(hs.label)} ${hs.stageRef ? `(${esc(hs.stageRef)})` : ''}:</strong> ${esc(hs.check)}</div>`,
        )
        .join('');
    } else if (st.selectedHotspotIdx >= 0 && hotspots[st.selectedHotspotIdx]) {
      const hs = hotspots[st.selectedHotspotIdx];
      const isChecked = Boolean(st.hotspotChecked[hs.index]);
      inspEl.className = `ks3-tlab-inspector ${isChecked ? 'ks3-tlab-inspector--checked' : 'ks3-tlab-inspector--hint'}`;
      inspEl.innerHTML = `
        <div style="display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 6px;">
          <strong style="color: #0f284e;">Hotspot ${hs.num}: ${esc(hs.label)} ${hs.stageRef ? `<span style="color: #9a3412;">(${esc(hs.stageRef)})</span>` : ''}</strong>
          <button type="button" class="ks3-tlab-mode-btn ${isChecked ? 'ks3-tlab-mode-btn--check' : 'ks3-tlab-mode-btn--accent'}" data-ks3-action="toggle-hs-check" data-hs-idx="${hs.index}" aria-pressed="${isChecked}">
            <i class="fa-solid ${isChecked ? 'fa-eye-slash' : 'fa-circle-check'}"></i> ${isChecked ? 'Hide Note' : 'Check Note'}
          </button>
        </div>
        <div><strong><i class="fa-regular fa-lightbulb"></i> Look Closely:</strong> ${esc(formatHintBody(hs.hint, hs.stageRef))}</div>
        ${isChecked ? `<div style="border-top: 1px dashed #16a34a; padding-top: 5px;"><strong style="color: #166534;"><i class="fa-solid fa-check"></i> Note Check:</strong> ${esc(hs.check)}</div>` : ''}
      `;
    } else {
      inspEl.className = 'ks3-tlab-inspector';
      inspEl.innerHTML = `<div><strong style="color: #0f284e;"><i class="fa-solid fa-magnifying-glass" style="color: #9a3412;"></i> Look First Before Annotating:</strong> Toggle <strong>Hotspot Pins</strong> above or click any numbered clue pill to inspect a detail, then tap <strong>Check Note</strong>.</div>`;
    }
  }
}

function applyMatrixCellsUI(card, sc, cellMap) {
  const st = getCardState(card);
  const toolbarEl = card.querySelector('[data-ks3-matrix-toolbar]');
  if (toolbarEl) {
    const anyHint = Object.values(st.cellStates).some((s) => s === 'hint');
    const anyCheck = Object.values(st.cellStates).some((s) => s === 'check');
    toolbarEl.className = 'ks3-tlab-toolbar';
    toolbarEl.innerHTML = `
      <span class="ks3-tlab-toolbar-label"><i class="fa-solid fa-table-cells" style="color: #9a3412;"></i> Click Any Cell: Hint → Check Note</span>
      <div class="ks3-tlab-btn-group">
        <button type="button" class="ks3-tlab-mode-btn ks3-tlab-mode-btn--accent" data-ks3-action="matrix-all" data-target="hint" aria-pressed="${anyHint && !anyCheck}">
          <i class="fa-regular fa-lightbulb"></i> Show Hints
        </button>
        <button type="button" class="ks3-tlab-mode-btn ks3-tlab-mode-btn--check" data-ks3-action="matrix-all" data-target="check" aria-pressed="${anyCheck}">
          <i class="fa-solid fa-circle-check"></i> Check All Notes
        </button>
        <button type="button" class="ks3-tlab-mode-btn" data-ks3-action="matrix-all" data-target="clean" aria-pressed="false">
          <i class="fa-solid fa-rotate-left"></i> Reset
        </button>
      </div>
    `;
  }

  card.querySelectorAll('[data-ks3-cell]').forEach((btn) => {
    const key = btn.getAttribute('data-ks3-cell');
    const entry = cellMap[key];
    if (!entry) return;
    const state = st.cellStates[key] || 'clean';
    btn.setAttribute('data-state', state);
    btn.setAttribute('aria-expanded', state !== 'clean' ? 'true' : 'false');
    if (state === 'clean') {
      btn.innerHTML = `<span class="ks3-tlab-cell-badge"><i class="fa-regular fa-lightbulb"></i> Tap for Hint</span><span style="font-style: italic;">Complete from Lesson Notes...</span>`;
    } else if (state === 'hint') {
      btn.innerHTML = `<span class="ks3-tlab-cell-badge"><i class="fa-regular fa-lightbulb"></i> Hint ${entry.stageRef ? esc(entry.stageRef) : ''} (Tap to Check)</span><span>${esc(formatHintBody(entry.hint, entry.stageRef))}</span>`;
    } else {
      btn.innerHTML = `<span class="ks3-tlab-cell-badge"><i class="fa-solid fa-circle-check"></i> Checked Note ${entry.stageRef ? esc(entry.stageRef) : ''} (Tap to Reset)</span><span>${esc(entry.check)}</span>`;
    }
  });

  card.querySelectorAll('[data-ks3-prefilled-cell]').forEach((slot) => {
    const key = slot.getAttribute('data-ks3-prefilled-cell');
    const entry = cellMap[key];
    if (!entry) return;
    const state = st.cellStates[key] || 'clean';
    slot.innerHTML = `
      <button type="button" class="ks3-tlab-mini-note-btn" data-ks3-action="toggle-prefilled" data-cell-key="${esc(key)}" aria-pressed="${state !== 'clean'}">
        <i class="fa-solid ${state === 'check' ? 'fa-eye-slash' : 'fa-circle-check'}"></i> ${state === 'clean' ? 'Check Note' : state === 'hint' ? 'Show Check' : 'Hide Note'}
      </button>
      ${state !== 'clean' ? `<div class="ks3-tlab-scaffold-reveal ${state === 'check' ? 'ks3-tlab-scaffold-reveal--check' : 'ks3-tlab-scaffold-reveal--hint'}">${esc(state === 'check' ? entry.check : entry.hint)}</div>` : ''}
    `;
  });
}

function applyLivingGraphUI(card, sc) {
  const points = normalizePointsList(sc);
  if (!points.length) return;
  const st = getCardState(card);
  const isDual = points.some((p) => p.score2 !== null);
  const xs = getLivingGraphXPositions(points.length);
  const yForScore = (s) => 18 + (10 - Number(s)) * 25.5;
  const activeIdx = Math.min(Math.max(0, st.graphActiveStage), points.length - 1);

  const controlsEl = card.querySelector('[data-ks3-graph-controls]');
  if (controlsEl) {
    const t1Label = controlsEl.getAttribute('data-track1') || 'Track 1';
    const t2Label = controlsEl.getAttribute('data-track2') || 'Track 2';
    const currentUserVal =
      st.graphActiveTrack === 2
        ? st.graphUser2[activeIdx]
        : st.graphUser1[activeIdx];
    const displayScore = currentUserVal !== undefined ? `${currentUserVal} / 10` : 'Not plotted';

    controlsEl.className = 'ks3-tlab-graph-controls';
    controlsEl.innerHTML = `
      <label style="font-size: 0.77rem; font-weight: 800; color: #0f284e; display: inline-flex; align-items: center; gap: 6px;">
        Stage:
        <select data-ks3-action="graph-stage-select" aria-label="Select living graph stage">
          ${points.map((pt, i) => `<option value="${i}" ${i === activeIdx ? 'selected' : ''}>${esc(pt.stage)}</option>`).join('')}
        </select>
      </label>
      ${
        isDual
          ? `<div class="ks3-tlab-btn-group" role="group" aria-label="Select track to plot">
               <button type="button" class="ks3-tlab-mode-btn" data-ks3-action="graph-track" data-track="1" aria-pressed="${st.graphActiveTrack === 1}">Track 1 (${esc(t1Label.slice(0, 18))})</button>
               <button type="button" class="ks3-tlab-mode-btn ks3-tlab-mode-btn--accent" data-ks3-action="graph-track" data-track="2" aria-pressed="${st.graphActiveTrack === 2}">Track 2 (${esc(t2Label.slice(0, 18))})</button>
             </div>`
          : ''
      }
      <div class="ks3-tlab-btn-group" role="group" aria-label="Adjust score 0 to 10">
        <button type="button" class="ks3-tlab-mode-btn" data-ks3-action="graph-step" data-delta="-1" aria-label="Decrease score by 1">−1</button>
        <span class="ks3-tlab-score-pill">${esc(displayScore)}</span>
        <button type="button" class="ks3-tlab-mode-btn" data-ks3-action="graph-step" data-delta="1" aria-label="Increase score by 1">+1</button>
      </div>
      <div class="ks3-tlab-btn-group" style="margin-left: auto;">
        <button type="button" class="ks3-tlab-mode-btn ks3-tlab-mode-btn--check" data-ks3-action="graph-toggle-model" aria-pressed="${st.showModelCurve}">
          <i class="fa-solid fa-chart-line"></i> ${st.showModelCurve ? 'Hide Model Curve' : isDual ? 'Show Model Curves' : 'Show Model Curve'}
        </button>
        <button type="button" class="ks3-tlab-mode-btn" data-ks3-action="graph-clear" aria-pressed="false">
          <i class="fa-solid fa-rotate-left"></i> Clear Plot
        </button>
      </div>
    `;
  }

  const svg = card.querySelector('[data-ks3-graph-svg]');
  if (svg) {
    // Highlight active stage column line
    svg.querySelectorAll('[data-ks3-graph-col]').forEach((g) => {
      const idx = Number(g.getAttribute('data-ks3-graph-col'));
      const ln = g.querySelector('line');
      if (ln) {
        ln.setAttribute('stroke', idx === activeIdx ? '#9a3412' : '#0f284e');
        ln.setAttribute('stroke-width', idx === activeIdx ? '2.2' : '1.2');
      }
    });

    const userLayer = svg.querySelector('[data-ks3-graph-user-layer]');
    if (userLayer) {
      const renderTrack = (mapObj, color, dashed) => {
        const plotted = points
          .map((_, i) => (mapObj[i] !== undefined ? { x: xs[i], y: yForScore(mapObj[i]), val: mapObj[i], idx: i } : null))
          .filter(Boolean);
        if (!plotted.length) return '';
        const pathHtml =
          plotted.length >= 2
            ? `<polyline fill="none" stroke="${color}" stroke-width="3" ${dashed ? 'stroke-dasharray="7 5"' : ''} points="${plotted.map((p) => `${p.x},${p.y}`).join(' ')}" />`
            : '';
        const dotsHtml = plotted
          .map(
            (p) =>
              `<circle cx="${p.x}" cy="${p.y}" r="${p.idx === activeIdx ? '6.5' : '5'}" fill="${color}" stroke="#ffffff" stroke-width="1.8" />`,
          )
          .join('');
        return pathHtml + dotsHtml;
      };
      userLayer.innerHTML =
        renderTrack(st.graphUser1, '#0f284e', false) +
        (isDual ? renderTrack(st.graphUser2, '#9a3412', true) : '');
    }

    const modelLayer = svg.querySelector('[data-ks3-graph-model-layer]');
    if (modelLayer) {
      if (!st.showModelCurve) {
        modelLayer.innerHTML = '';
      } else {
        const line1 = `<polyline fill="none" stroke="#166534" stroke-width="2.6" stroke-dasharray="6 4" points="${points.map((pt, i) => `${xs[i]},${yForScore(pt.score1)}`).join(' ')}" />`;
        const dots1 = points
          .map(
            (pt, i) =>
              `<circle cx="${xs[i]}" cy="${yForScore(pt.score1)}" r="4.6" fill="#166534" stroke="#ffffff" stroke-width="1.5" />`,
          )
          .join('');
        let dualHtml = '';
        if (isDual) {
          const line2 = `<polyline fill="none" stroke="#b45309" stroke-width="2.6" stroke-dasharray="3 3" points="${points.map((pt, i) => `${xs[i]},${yForScore(pt.score2 ?? 5)}`).join(' ')}" />`;
          const dots2 = points
            .map(
              (pt, i) =>
                `<rect x="${xs[i] - 4}" y="${yForScore(pt.score2 ?? 5) - 4}" width="8" height="8" fill="#b45309" stroke="#ffffff" stroke-width="1.4" />`,
            )
            .join('');
          dualHtml = line2 + dots2;
        }
        modelLayer.innerHTML = line1 + dots1 + dualHtml;
      }
    }
  }

  const inspEl = card.querySelector('[data-ks3-graph-inspector]');
  if (inspEl) {
    const pt = points[activeIdx];
    const isChecked = st.graphSelectedStageChecked || st.showModelCurve;
    inspEl.className = `ks3-tlab-inspector ${isChecked ? 'ks3-tlab-inspector--checked' : 'ks3-tlab-inspector--hint'}`;
    inspEl.innerHTML = `
      <div style="display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 6px;">
        <strong style="color: #0f284e;">${esc(pt.stage)} ${pt.stageRef ? `<span style="color: #9a3412;">(${esc(pt.stageRef)})</span>` : ''}</strong>
        <button type="button" class="ks3-tlab-mode-btn ${isChecked ? 'ks3-tlab-mode-btn--check' : 'ks3-tlab-mode-btn--accent'}" data-ks3-action="graph-check-stage" aria-pressed="${isChecked}">
          <i class="fa-solid ${isChecked ? 'fa-eye-slash' : 'fa-circle-check'}"></i> ${isChecked ? 'Hide Reasoning' : 'Check Stage Reasoning'}
        </button>
      </div>
      <div><strong><i class="fa-regular fa-lightbulb"></i> Lesson Notes Clue:</strong> ${esc(formatHintBody(pt.hint, pt.stageRef))}</div>
      ${isChecked ? `<div style="border-top: 1px dashed #16a34a; padding-top: 5px;"><strong style="color: #166534;"><i class="fa-solid fa-check"></i> Model Evidence:</strong> ${esc(pt.check)}</div>` : ''}
    `;
  }
}

function applyWebNodesUI(card, sc) {
  const { nodes, links } = normalizeNodesList(sc);
  if (!nodes.length && !links.length) return;
  const st = getCardState(card);

  const toolbarEl = card.querySelector('[data-ks3-web-toolbar]');
  if (toolbarEl) {
    toolbarEl.className = 'ks3-tlab-toolbar';
    toolbarEl.innerHTML = `
      <span class="ks3-tlab-toolbar-label"><i class="fa-solid fa-diagram-project" style="color: #9a3412;"></i> Causation &amp; Consequence Scaffolder</span>
      <div class="ks3-tlab-btn-group">
        ${
          links.length
            ? `<button type="button" class="ks3-tlab-mode-btn ks3-tlab-mode-btn--accent" data-ks3-action="web-toggle-links" aria-pressed="${st.showLinks}">
                 <i class="fa-solid fa-link"></i> ${st.showLinks ? 'Hide Causal Links' : 'Show Causal Links'}
               </button>`
            : ''
        }
        <button type="button" class="ks3-tlab-mode-btn ks3-tlab-mode-btn--check" data-ks3-action="web-all" data-target="check" aria-pressed="false">
          <i class="fa-solid fa-circle-check"></i> Check All Points
        </button>
        <button type="button" class="ks3-tlab-mode-btn" data-ks3-action="web-all" data-target="clean" aria-pressed="false">
          <i class="fa-solid fa-rotate-left"></i> Reset
        </button>
      </div>
    `;
  }

  nodes.forEach((nd, idx) => {
    const mount = card.querySelector(`[data-ks3-node-controls="${idx}"]`);
    if (!mount) return;
    const state = st.nodeStates[idx] || 'clean';
    mount.innerHTML = `
      <div class="ks3-tlab-scaffold-row">
        <button type="button" class="ks3-tlab-mode-btn ${state === 'hint' ? 'ks3-tlab-mode-btn--accent' : ''}" data-ks3-action="node-step" data-node-idx="${idx}" data-target="hint" aria-pressed="${state === 'hint'}">
          <i class="fa-regular fa-lightbulb"></i> Hint
        </button>
        <button type="button" class="ks3-tlab-mode-btn ${state === 'check' ? 'ks3-tlab-mode-btn--check' : ''}" data-ks3-action="node-step" data-node-idx="${idx}" data-target="check" aria-pressed="${state === 'check'}">
          <i class="fa-solid fa-circle-check"></i> Check Note
        </button>
      </div>
      ${
        state !== 'clean'
          ? `<div class="ks3-tlab-scaffold-reveal ${state === 'check' ? 'ks3-tlab-scaffold-reveal--check' : 'ks3-tlab-scaffold-reveal--hint'}">
               <strong>${state === 'check' ? 'Check' : 'Hint'}${nd.stageRef ? ` ${esc(nd.stageRef)}` : ''}:</strong> ${esc(state === 'check' ? nd.check : formatHintBody(nd.hint, nd.stageRef))}
             </div>`
          : ''
      }
    `;
  });

  const linksEl = card.querySelector('[data-ks3-web-links]');
  if (linksEl) {
    if (!st.showLinks || !links.length) {
      linksEl.innerHTML = '';
    } else {
      linksEl.innerHTML = `
        <div class="ks3-tlab-source-box" style="margin-top: 4px; margin-bottom: 10px; border-left-color: #9a3412; background: #fff7ed;">
          <div style="font-size: 0.74rem; font-weight: 800; text-transform: uppercase; color: #9a3412; margin-bottom: 5px;">
            <i class="fa-solid fa-arrow-right-long"></i> Model Causal Arrows Between Points
          </div>
          <div style="display: grid; gap: 5px; font-size: 0.81rem; color: #0f172a;">
            ${links.map((lk) => `<div><strong>${(lk.from ?? 0) + 1} → ${(lk.to ?? 1) + 1}:</strong> ${esc(lk.label || lk.mechanism || '')}</div>`).join('')}
          </div>
        </div>
      `;
    }
  }
}

function applySlotScaffoldUI(card, slotMap) {
  const st = getCardState(card);
  card.querySelectorAll('[data-ks3-slot]').forEach((container) => {
    const slotKey = container.getAttribute('data-ks3-slot');
    const mount = container.querySelector('[data-ks3-slot-controls]');
    const entry = slotMap[slotKey];
    if (!mount || !entry) return;
    const state = st.slotStates[slotKey] || 'clean';
    mount.innerHTML = `
      <div class="ks3-tlab-scaffold-row">
        <button type="button" class="ks3-tlab-mode-btn ${state === 'hint' ? 'ks3-tlab-mode-btn--accent' : ''}" data-ks3-action="slot-step" data-slot-key="${esc(slotKey)}" data-target="hint" aria-pressed="${state === 'hint'}">
          <i class="fa-regular fa-lightbulb"></i> Need a Hint?
        </button>
        <button type="button" class="ks3-tlab-mode-btn ${state === 'check' ? 'ks3-tlab-mode-btn--check' : ''}" data-ks3-action="slot-step" data-slot-key="${esc(slotKey)}" data-target="check" aria-pressed="${state === 'check'}">
          <i class="fa-solid fa-circle-check"></i> Check Answer
        </button>
      </div>
      ${
        state !== 'clean'
          ? `<div class="ks3-tlab-scaffold-reveal ${state === 'check' ? 'ks3-tlab-scaffold-reveal--check' : 'ks3-tlab-scaffold-reveal--hint'}">
               <strong>${state === 'check' ? 'Model Note' : 'Hint'}${entry.stageRef ? ` (${esc(entry.stageRef)})` : ''}:</strong> ${esc(state === 'check' ? entry.check : formatHintBody(entry.hint, entry.stageRef))}
             </div>`
          : ''
      }
    `;
  });
}

function applyCardScaffolding(card, unitId, lessonId) {
  const unitData = ks3SidecarCache.get(unitId);
  if (!unitData || !unitData.lessons || !unitData.lessons[lessonId]) return;
  const sc = unitData.lessons[lessonId];
  const cellMap = normalizeCellsMap(sc);
  const slotMap = normalizeSlotsMap(sc, cellMap);

  applyMapScaffoldUI(card, sc);
  applyHaloScaffoldUI(card, sc);
  applyMatrixCellsUI(card, sc, cellMap);
  applyLivingGraphUI(card, sc);
  applyWebNodesUI(card, sc);
  applySlotScaffoldUI(card, slotMap);
  card.dataset.ks3Hydrated = '1';
}

async function fetchUnitScaffolding(unitId) {
  if (!unitId || KS3_NO_SCAFFOLD_UNITS.has(unitId)) return null;
  if (ks3SidecarCache.has(unitId)) return ks3SidecarCache.get(unitId);
  const promise = (async () => {
    try {
      const resp = await fetch(`/data/ks3_scaffolding/${encodeURIComponent(unitId)}.json`);
      if (!resp.ok) return null;
      const json = await resp.json();
      ks3SidecarCache.set(unitId, json);
      return json;
    } catch {
      return null;
    }
  })();
  ks3SidecarCache.set(unitId, promise);
  const resolved = await promise;
  ks3SidecarCache.set(unitId, resolved);
  return resolved;
}

export async function hydrateKs3ThinkingLabScaffolds(root = typeof document !== 'undefined' ? document : null) {
  if (!root || typeof root.querySelectorAll !== 'function') return;
  const cards = Array.from(root.querySelectorAll('[data-ks3-scaffold-root="1"]'));
  for (const card of cards) {
    const unitId = card.getAttribute('data-unit-id') || '';
    const lessonId = card.getAttribute('data-lesson-id') || '';
    if (!unitId || !lessonId || KS3_NO_SCAFFOLD_UNITS.has(unitId)) continue;
    const data = await fetchUnitScaffolding(unitId);
    if (data && card.isConnected) {
      applyCardScaffolding(card, unitId, lessonId);
    }
  }
}

function handleKs3ScaffoldingInteraction(target, eventType, ev = null) {
  const card = target.closest('[data-ks3-scaffold-root="1"]');
  if (!card) return;
  const unitId = card.getAttribute('data-unit-id') || '';
  const lessonId = card.getAttribute('data-lesson-id') || '';
  const unitData = ks3SidecarCache.get(unitId);
  if (!unitData || !unitData.lessons || !unitData.lessons[lessonId] || typeof unitData.then === 'function') return;
  const sc = unitData.lessons[lessonId];
  const st = getCardState(card);

  if (eventType === 'change') {
    if (target.getAttribute('data-ks3-action') === 'graph-stage-select') {
      st.graphActiveStage = Number(target.value) || 0;
      st.graphSelectedStageChecked = false;
      applyLivingGraphUI(card, sc);
    }
    return;
  }

  // Cue chip inside Centrepiece Halo highlights matching hotspot
  const cueChip = target.closest('[data-ks3-halo-cue]');
  if (cueChip) {
    const idx = Number(cueChip.getAttribute('data-ks3-halo-cue'));
    if (st.haloMode === 'clean') st.haloMode = 'pins';
    st.selectedHotspotIdx = idx;
    applyHaloScaffoldUI(card, sc);
    return;
  }

  // Clickable factor / precision choice chip
  const choiceBtn = target.closest('[data-ks3-choice]');
  if (choiceBtn) {
    const pressed = choiceBtn.getAttribute('aria-pressed') === 'true';
    const groupContainer = choiceBtn.closest('[data-ks3-slot]');
    if (groupContainer) {
      groupContainer.querySelectorAll('[data-ks3-choice]').forEach((b) => {
        b.setAttribute('aria-pressed', 'false');
        const ic = b.querySelector('i');
        if (ic) ic.className = 'fa-regular fa-square';
      });
    }
    if (!pressed) {
      choiceBtn.setAttribute('aria-pressed', 'true');
      const ic = choiceBtn.querySelector('i');
      if (ic) ic.className = 'fa-solid fa-square-check';
    }
    return;
  }

  // Clickable empty matrix cell
  const cellBtn = target.closest('[data-ks3-cell]');
  if (cellBtn) {
    const key = cellBtn.getAttribute('data-ks3-cell');
    const cur = st.cellStates[key] || 'clean';
    st.cellStates[key] = cur === 'clean' ? 'hint' : cur === 'hint' ? 'check' : 'clean';
    applyMatrixCellsUI(card, sc, normalizeCellsMap(sc));
    return;
  }

  // Clickable SVG Living Graph column hit area
  const graphHit = target.closest('[data-ks3-graph-hit]');
  if (graphHit) {
    const idx = Number(graphHit.getAttribute('data-ks3-graph-hit'));
    st.graphActiveStage = idx;
    const svgRect = graphHit.closest('svg')?.getBoundingClientRect();
    const clickY = ev && typeof ev.clientY === 'number' && ev.clientY > 0 ? ev.clientY : null;
    if (svgRect && clickY !== null && svgRect.height > 0) {
      const vbY = ((clickY - svgRect.top) / svgRect.height) * 335;
      const rawScore = Math.round(10 - (vbY - 18) / 25.5);
      const clamped = Math.max(0, Math.min(10, rawScore));
      if (st.graphActiveTrack === 2) st.graphUser2[idx] = clamped;
      else st.graphUser1[idx] = clamped;
    }
    applyLivingGraphUI(card, sc);
    return;
  }

  const actionEl = target.closest('[data-ks3-action]');
  if (!actionEl) return;
  const action = actionEl.getAttribute('data-ks3-action');

  if (action === 'map-mode') {
    st.mapMode = actionEl.getAttribute('data-mode') || 'blank';
    applyMapScaffoldUI(card, sc);
  } else if (action === 'select-pin') {
    const idx = Number(actionEl.getAttribute('data-pin-idx'));
    if (st.mapMode === 'blank') st.mapMode = 'pins';
    st.selectedPinIdx = idx;
    applyMapScaffoldUI(card, sc);
  } else if (action === 'toggle-pin-check') {
    const idx = Number(actionEl.getAttribute('data-pin-idx'));
    st.pinChecked[idx] = !st.pinChecked[idx];
    applyMapScaffoldUI(card, sc);
  } else if (action === 'halo-mode') {
    st.haloMode = actionEl.getAttribute('data-mode') || 'clean';
    applyHaloScaffoldUI(card, sc);
  } else if (action === 'select-hotspot') {
    st.selectedHotspotIdx = Number(actionEl.getAttribute('data-hs-idx'));
    applyHaloScaffoldUI(card, sc);
  } else if (action === 'toggle-hs-check') {
    const idx = Number(actionEl.getAttribute('data-hs-idx'));
    st.hotspotChecked[idx] = !st.hotspotChecked[idx];
    applyHaloScaffoldUI(card, sc);
  } else if (action === 'matrix-all') {
    const mode = actionEl.getAttribute('data-target') || 'clean';
    const cellMap = normalizeCellsMap(sc);
    Object.keys(cellMap).forEach((k) => {
      st.cellStates[k] = mode;
    });
    applyMatrixCellsUI(card, sc, cellMap);
  } else if (action === 'toggle-prefilled') {
    const k = actionEl.getAttribute('data-cell-key');
    const cur = st.cellStates[k] || 'clean';
    st.cellStates[k] = cur === 'clean' ? 'hint' : cur === 'hint' ? 'check' : 'clean';
    applyMatrixCellsUI(card, sc, normalizeCellsMap(sc));
  } else if (action === 'graph-track') {
    st.graphActiveTrack = Number(actionEl.getAttribute('data-track')) || 1;
    applyLivingGraphUI(card, sc);
  } else if (action === 'graph-step') {
    const delta = Number(actionEl.getAttribute('data-delta')) || 0;
    const pts = normalizePointsList(sc);
    const idx = Math.min(Math.max(0, st.graphActiveStage), pts.length - 1);
    const store = st.graphActiveTrack === 2 ? st.graphUser2 : st.graphUser1;
    const cur = store[idx] !== undefined ? store[idx] : 5 - delta;
    store[idx] = Math.max(0, Math.min(10, cur + delta));
    applyLivingGraphUI(card, sc);
  } else if (action === 'graph-toggle-model') {
    st.showModelCurve = !st.showModelCurve;
    applyLivingGraphUI(card, sc);
  } else if (action === 'graph-clear') {
    st.graphUser1 = {};
    st.graphUser2 = {};
    st.showModelCurve = false;
    st.graphSelectedStageChecked = false;
    applyLivingGraphUI(card, sc);
  } else if (action === 'graph-check-stage') {
    st.graphSelectedStageChecked = !st.graphSelectedStageChecked;
    applyLivingGraphUI(card, sc);
  } else if (action === 'web-toggle-links') {
    st.showLinks = !st.showLinks;
    applyWebNodesUI(card, sc);
  } else if (action === 'web-all') {
    const mode = actionEl.getAttribute('data-target') || 'clean';
    const { nodes } = normalizeNodesList(sc);
    nodes.forEach((_, idx) => {
      st.nodeStates[idx] = mode;
    });
    if (mode === 'check') st.showLinks = true;
    else st.showLinks = false;
    applyWebNodesUI(card, sc);
  } else if (action === 'node-step') {
    const idx = Number(actionEl.getAttribute('data-node-idx'));
    const mode = actionEl.getAttribute('data-target') || 'hint';
    st.nodeStates[idx] = st.nodeStates[idx] === mode ? 'clean' : mode;
    applyWebNodesUI(card, sc);
  } else if (action === 'slot-step') {
    const key = actionEl.getAttribute('data-slot-key');
    const mode = actionEl.getAttribute('data-target') || 'hint';
    st.slotStates[key] = st.slotStates[key] === mode ? 'clean' : mode;
    applySlotScaffoldUI(card, normalizeSlotsMap(sc, normalizeCellsMap(sc)));
  }
}

function ensureKs3ScaffoldingBindingsOnce() {
  if (typeof document === 'undefined' || ks3EventsBound) return;
  ks3EventsBound = true;

  document.addEventListener('click', (e) => {
    const projBtn = e.target.closest && e.target.closest('[data-ks3-project-open]');
    if (projBtn) {
      const card = projBtn.closest('.ks3-tlab-card');
      if (card) openKs3ThinkingLabProjector(card);
      return;
    }
    handleKs3ScaffoldingInteraction(e.target, 'click', e);
  });
  document.addEventListener('change', (e) => {
    handleKs3ScaffoldingInteraction(e.target, 'change', e);
  });
  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Enter' && e.key !== ' ') return;
    const pinHit = e.target.closest && e.target.closest('.ks3-tlab-map-pin-hit');
    if (pinHit) {
      e.preventDefault();
      handleKs3ScaffoldingInteraction(pinHit, 'click', e);
    }
  });
}

function scheduleKs3ScaffoldingHydration() {
  if (typeof window === 'undefined') return;
  ensureKs3ScaffoldingBindingsOnce();
  if (Array.isArray(window.postRenderHooks)) {
    window.postRenderHooks.push(() => {
      hydrateKs3ThinkingLabScaffolds();
    });
  }
  setTimeout(() => {
    hydrateKs3ThinkingLabScaffolds();
  }, 60);
}

// =========================================================================
// MAIN PUBLIC ENTRY POINT
// =========================================================================

export function renderKs3ThinkingLabWorkspaceHTML(lesson, unitId, lessonIndex, taskAnchor, isStaff = false) {
  const r = lesson?.workbook_recto;
  if (!r) return '';

  const exerciseBookOn = isExerciseBookMode(unitId);
  const canSliceTask = !isFrozenClassroomUnit(unitId) && Boolean(taskAnchor?.lessonPdf || taskAnchor?.unitPdf);

  const anchor = taskAnchor || {
    notesPages: 'pp. 2–3',
    taskPage: 4,
    writingPage: 5,
    taskSpread: 'pp. 4–5',
  };

  let bodyHtml = '';
  switch (r.archetype) {
    case 'causal_pie':
      bodyHtml = renderCausalPiePreview(r, exerciseBookOn);
      break;
    case 'summit_shift_matrix':
      bodyHtml = renderSummitShiftMatrixPreview(r);
      break;
    case 'five_giants_matrix':
      bodyHtml = renderFiveGiantsMatrixPreview(r);
      break;
    case 'custom_decolonisation_matrix':
      bodyHtml = renderCustomDecolonisationMatrixPreview(r);
      break;
    case 'map_and_source':
      bodyHtml = renderMapAndSourcePreview(r, unitId, exerciseBookOn);
      break;
    case 'historiography_spectrum':
      bodyHtml = renderHistoriographySpectrumPreview(r);
      break;
    case 'living_graph':
      bodyHtml = renderLivingGraphPreview(r);
      break;
    case 'paradox_milestone_essay':
      bodyHtml = renderParadoxEssayPreview(r, anchor);
      break;
    case 'weighing_pyramid':
      bodyHtml = renderWeighingPyramidPreview(r);
      break;
    case 'myth_reality_capstone':
      bodyHtml = renderMythRealityPreview(r, exerciseBookOn);
      break;
    case 'solemn_witness':
      bodyHtml = renderSolemnWitnessPreview(r);
      break;
    case 'regime_comparison_matrix':
      bodyHtml = renderRegimeComparisonMatrixPreview(r);
      break;
    case 'historian_extract_audit':
      bodyHtml = renderHistorianExtractAuditPreview(r);
      break;
    case 'primary_extract_margin_audit':
      bodyHtml = renderPrimaryExtractMarginAuditPreview(r);
      break;
    case 'centrepiece_source_halo':
      bodyHtml = renderCentrepieceSourceHaloPreview(r);
      break;
    case 'chronological_causal_web':
      bodyHtml = renderChronologicalCausalWebPreview(r);
      break;
    case 'd3_geo_significance_matrix':
      bodyHtml = renderD3GeoSignificanceMatrixPreview(r, unitId);
      break;
    case 'consequence_shockwave_audit':
      bodyHtml = renderConsequenceShockwaveAuditPreview(r);
      break;
    case 'dual_track_living_graph':
      bodyHtml = renderDualTrackLivingGraphPreview(r);
      break;
    case 'paradox_comparison_matrix':
      bodyHtml = renderParadoxComparisonMatrixPreview(r);
      break;
    case 'three_arena_interaction_map':
      bodyHtml = renderThreeArenaInteractionMapPreview(r);
      break;
    case 'myth_refutation':
    case 'myth_reality_sort':
      bodyHtml = renderMythRealitySortPreview(r);
      break;
    default:
      bodyHtml = renderGenericThinkingLabFallback(r, exerciseBookOn);
      break;
  }

  const bottomSrc = r.bottomSource;
  const bottomQuestions = [];
  if (bottomSrc) {
    if (bottomSrc.q1Title || bottomSrc.q1Text) {
      bottomQuestions.push({ key: 'Q1', title: bottomSrc.q1Title || 'Question 1', text: bottomSrc.q1Text || '' });
    }
    if (bottomSrc.q2Title || bottomSrc.q2Text) {
      bottomQuestions.push({ key: 'Q2', title: bottomSrc.q2Title || 'Question 2', text: bottomSrc.q2Text || '' });
    }
    if (bottomSrc.q3Title || bottomSrc.q3Text) {
      bottomQuestions.push({ key: 'Q3', title: bottomSrc.q3Title || 'Question 3', text: bottomSrc.q3Text || '' });
    }
  }

  const bottomSrcHtml = bottomSrc
    ? `<div class="ks3-tlab-source-box" style="margin-top: 12px; border-left-color: #9a3412;"${bottomQuestions.length === 0 ? ' data-ks3-slot="bottomSource"' : ''}>
         <div style="display: flex; justify-content: space-between; align-items: center; gap: 8px; flex-wrap: wrap; margin-bottom: 6px;">
           <span style="font-size: 0.74rem; font-weight: 800; text-transform: uppercase; color: #9a3412;">${esc(bottomSrc.heading || 'Primary Source Focus')}</span>
           ${
             bottomSrc.tourId
               ? `<button type="button" class="ks3-tlab-pdf-btn" onclick="window.openSourceTour && window.openSourceTour('${esc(bottomSrc.tourId)}')"><i class="fa-solid fa-headphones"></i><span>Audio Tour</span></button>`
               : ''
           }
         </div>
         ${bottomSrc.image ? `<div style="margin-bottom: 8px;"><img src="${esc(bottomSrc.image)}" alt="${esc(bottomSrc.imageAlt || bottomSrc.caption || 'Primary source')}" style="max-width: 100%; max-height: 220px; object-fit: contain; border-radius: 6px; border: 1px solid #cbd5e1; background: #ffffff;">${bottomSrc.caption ? `<div style="font-size: 0.74rem; color: #475569; font-style: italic; margin-top: 4px;">${esc(bottomSrc.caption)}</div>` : ''}</div>` : ''}
         ${bottomSrc.extract ? `<div style="font-family: 'Lora', Georgia, serif; font-size: 0.88rem; line-height: 1.5; color: #0f172a; margin-bottom: 6px;">${esc(bottomSrc.extract)}</div>` : ''}
         ${bottomSrc.attribution ? `<div style="font-size: 0.74rem; color: #475569; font-style: italic; margin-bottom: 6px;">${esc(bottomSrc.attribution)}</div>` : ''}
         ${bottomSrc.prompt ? `<div style="font-size: 0.82rem; font-weight: 700; color: #0f284e; line-height: 1.45;">${esc(bottomSrc.prompt)}</div>` : ''}
         ${
           bottomQuestions.length > 0
             ? `<div style="display: grid; gap: 8px; margin-top: 8px;">
                  ${bottomQuestions
                    .map(
                      (bq) => `
                    <div style="background: #faf8f4; border: 1px solid #cbd5e1; border-radius: 6px; padding: 8px 10px;" data-ks3-slot="${esc(bq.key)}">
                      <div style="font-size: 0.76rem; font-weight: 800; color: #0f284e;">${esc(bq.key)} • ${esc(bq.title)}</div>
                      <div style="font-size: 0.82rem; color: #1e293b; margin-top: 2px; line-height: 1.45;">${esc(bq.text)}</div>
                      <div data-ks3-slot-controls="1"></div>
                    </div>`,
                    )
                    .join('')}
                </div>`
             : `<div data-ks3-slot-controls="1"></div>`
         }
       </div>`
    : '';

  const bridgeHtml =
    r.evidentialFilter || r.partnerCheck || r.verdictPrompt
      ? `<div style="margin-top: 10px; border-top: 1.5px solid #e2e8f0; padding-top: 9px; display: grid; gap: 6px; font-size: 0.8rem; color: #1e293b;">
           ${r.evidentialFilter ? `<div style="background: #ffffff; border: 1px solid #cbd5e1; border-radius: 6px; padding: 6px 9px;">${esc(r.evidentialFilter)}</div>` : ''}
           ${r.partnerCheck ? `<div style="border-left: 3px solid #0f284e; padding-left: 9px; font-weight: 700;">${esc(r.partnerCheck)}</div>` : ''}
           ${r.verdictPrompt ? `<div style="background: #fffbeb; border: 1px solid #fcd34d; border-radius: 6px; padding: 7px 10px; font-weight: 700;" data-ks3-slot="verdict">${esc(r.verdictPrompt)}<div data-ks3-slot-controls="1"></div></div>` : ''}
         </div>`
      : '';

  const isSolemnStyle = r.archetype === 'solemn_witness' || Boolean(r.solemn);
  const canScaffold = Boolean(unitId && lesson?.id && !KS3_NO_SCAFFOLD_UNITS.has(unitId) && r.archetype !== 'solemn_witness');
  const allowFullPdfs = canAccessUnitPdfs(unitId);
  const hasPdfLinks = Boolean(anchor.lessonPdf || (allowFullPdfs && anchor.unitPdf));
  const pgCount = anchor.lessonPageCount || 4;

  ensureKs3ScaffoldingBindingsOnce();
  if (canScaffold) {
    scheduleKs3ScaffoldingHydration();
  }

  const projectBtnHtml = `<button type="button" class="ks3-tlab-pdf-btn ks3-tlab-proj-btn no-print" data-ks3-project-open="1" title="Open full-screen smartboard projector with timer &amp; zoom"><i class="fa-solid fa-expand"></i><span>Project on Board</span></button>`;
  const slipBtnHtml =
    exerciseBookOn && canSliceTask
      ? `<button type="button" class="ks3-tlab-pdf-btn ks3-tlab-pdf-btn--secondary no-print" onclick="window.openTaskSlipPdf && window.openTaskSlipPdf('${esc(unitId)}', '${esc(lesson?.id || `lesson_${(Number(lessonIndex) || 0) + 1}`)}', ${Number(lessonIndex) || 0}, 'a5_2up', this)" title="Print 2 copies side-by-side on A4 landscape for A5 exercise-book glue-in slips"><i class="fa-solid fa-scissors" style="color: #16a34a;"></i><span>A5 Glue-In Slip</span></button>`
      : '';
  const workbookPdfBtnsHtml =
    !exerciseBookOn && hasPdfLinks
      ? `${
          anchor.lessonPdf
            ? `<a href="${esc(anchor.lessonPdf)}" target="_blank" rel="noopener" class="ks3-tlab-pdf-btn no-print" title="Print this ${pgCount}-page enquiry (${esc(anchor.spread)})">
                 <i class="fa-solid fa-file-pdf" style="color: #dc2626;"></i>
                 <span>This Lesson (${pgCount}p PDF)</span>
               </a>`
            : ''
        }
        ${
          allowFullPdfs && anchor.unitPdf
            ? `<a href="${esc(anchor.unitPdf)}" target="_blank" rel="noopener" class="ks3-tlab-pdf-btn ks3-tlab-pdf-btn--secondary no-print" title="Open the full ${anchor.unitPageCount || 32}-page unit pupil workbook PDF">
                 <i class="fa-solid fa-book-bookmark" style="color: #16a34a;"></i>
                 <span>Full ${anchor.unitPageCount || 32}p Booklet</span>
               </a>`
            : ''
        }`
      : '';
  const exBookCueHtml = exerciseBookOn
    ? `<div class="ks3-tlab-book-setup"><i class="fa-solid fa-book" aria-hidden="true"></i><span>${esc(getExerciseBookSetupCue(r.archetype))}</span></div>`
    : '';

  return `
    ${emitKs3ThinkingLabStylesOnce()}
    <div class="ks3-tlab-card" data-archetype="${esc(r.archetype || 'custom')}"${canScaffold ? ` data-ks3-scaffold-root="1" data-unit-id="${esc(unitId)}" data-lesson-id="${esc(lesson.id)}"` : ''}${isSolemnStyle ? ' style="border-top-color: #0f284e;"' : ''}>
      <div class="ks3-tlab-header"${isSolemnStyle ? ' style="background: #f8fafc; border-bottom-color: #cbd5e1;"' : ''}>
        <div style="flex: 1; min-width: 240px;">
          <div class="ks3-tlab-badges">
            <span class="ks3-tlab-kicker"${isSolemnStyle ? ' style="background: #0f284e;"' : ''}>${esc(r.kicker || 'Thinking Lab')}</span>
            <span class="ks3-tlab-page-pill"${isSolemnStyle ? ' style="color: #0f284e; border-color: #94a3b8;"' : ''}>${exerciseBookOn ? 'Exercise Book Task' : `Workbook p. ${anchor.taskPage}`}</span>
          </div>
          <h4 class="ks3-tlab-title">${esc(r.title || 'Workbook Deep Thinking Task')}</h4>
          ${
            r.cornellBridge
              ? `<div class="ks3-tlab-bridge"><i class="fa-solid fa-arrow-right" style="color: ${isSolemnStyle ? '#0f284e' : '#9a3412'}; margin-right: 5px;"></i><strong>${exerciseBookOn ? 'From Your Lesson Notes:' : `From Your Notes (${esc(anchor.notesPages)}):`}</strong> ${esc(exerciseBookOn ? String(r.cornellBridge).replace(/\s*\(pp?\.\s*\d+(?:[–-]\d+)?\)/gi, '') : r.cornellBridge)}</div>`
              : ''
          }
        </div>
        <div class="ks3-tlab-live-actions no-print">
          ${projectBtnHtml}
          ${slipBtnHtml}
          ${workbookPdfBtnsHtml}
        </div>
      </div>
      <div class="ks3-tlab-body">
        ${exBookCueHtml}
        ${bodyHtml}
        ${bottomSrcHtml}
        ${bridgeHtml}
      </div>
    </div>
  `;
}
