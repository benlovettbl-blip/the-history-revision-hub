// ============================================================================
// SHARED CHESS PIECE STYLES ENGINE (All Boards, Puzzles & Mini-Challenges)
// Supports Modern Neo (Default), Classic Staunton, Tournament Wood,
// and Simple Unicode Glyphs with instant dropdown switching + localStorage sync.
// ============================================================================

const PIECE_STYLE_STORAGE_KEY = 'chess_piece_style_v1';

export const CHESS_PIECE_STYLES = [
  { id: 'neo', label: 'Modern Neo' },
  { id: 'staunton', label: 'Classic Staunton' },
  { id: 'wood', label: 'Tournament Wood' },
  { id: 'unicode', label: 'Simple Glyphs' },
];

const VALID_STYLE_IDS = new Set(CHESS_PIECE_STYLES.map((s) => s.id));

const PIECE_UNICODE = {
  K: '♚',
  Q: '♛',
  R: '♜',
  B: '♝',
  N: '♞',
  P: '♟',
  k: '♚',
  q: '♛',
  r: '♜',
  b: '♝',
  n: '♞',
  p: '♟',
  '.': '',
};

let activePieceStyleCache = null;

export function getChessPieceStyle() {
  if (activePieceStyleCache && VALID_STYLE_IDS.has(activePieceStyleCache)) {
    return activePieceStyleCache;
  }
  if (typeof window !== 'undefined') {
    try {
      const saved = window.localStorage.getItem(PIECE_STYLE_STORAGE_KEY);
      if (saved && VALID_STYLE_IDS.has(saved)) {
        activePieceStyleCache = saved;
        return saved;
      }
    } catch {
      // Ignore storage errors (e.g. private browsing)
    }
  }
  activePieceStyleCache = 'neo';
  return 'neo';
}

export function setChessPieceStyleValue(styleId) {
  const next = VALID_STYLE_IDS.has(styleId) ? styleId : 'neo';
  activePieceStyleCache = next;
  if (typeof window !== 'undefined') {
    try {
      window.localStorage.setItem(PIECE_STYLE_STORAGE_KEY, next);
    } catch {
      // Ignore storage errors
    }
  }
  return next;
}

export function registerPieceStyleGlobalHandler(onChange) {
  if (typeof window === 'undefined') return;
  window.setChessPieceStyle = function (styleId) {
    setChessPieceStyleValue(styleId);
    if (typeof onChange === 'function') {
      onChange(styleId);
    }
  };
}

// ----------------------------------------------------------------------------
// 1. MODERN "NEO" SET (Bold, ultra-clean flat-shaded silhouettes)
//    Also powers "Tournament Wood" via palette swap.
// ----------------------------------------------------------------------------
function renderNeoSvg(pieceChar, palette = 'neo', sizeCss = '88%', extraStyle = '') {
  const isWhite = pieceChar >= 'A' && pieceChar <= 'Z';
  const type = pieceChar.toLowerCase();

  const colors =
    palette === 'wood'
      ? isWhite
        ? {
            fill: '#fbf3df',
            shade: '#e2cba0',
            stroke: '#3f2210',
            accent: '#5c3317',
          }
        : {
            fill: '#472312',
            shade: '#2c1308',
            stroke: '#1a0a03',
            accent: '#f5d799',
          }
      : isWhite
        ? {
            fill: '#ffffff',
            shade: '#dce3ec',
            stroke: '#1e293b',
            accent: '#1e293b',
          }
        : {
            fill: '#31363f',
            shade: '#1c2026',
            stroke: '#111418',
            accent: '#d6dde6',
          };

  let shape = '';

  if (type === 'p') {
    shape = `
      <g stroke="${colors.stroke}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
        <path d="M22.5 8.5c-3.1 0-5.6 2.5-5.6 5.6 0 1.9.95 3.6 2.4 4.6-2.2 1.2-3.7 3.2-3.7 5.6 0 1.6.7 3.1 1.9 4.2-4.3 1.6-7.6 5.4-7.6 10.5h25.2c0-5.1-3.3-8.9-7.6-10.5 1.2-1.1 1.9-2.6 1.9-4.2 0-2.4-1.5-4.4-3.7-5.6 1.45-1 2.4-2.7 2.4-4.6 0-3.1-2.5-5.6-5.6-5.6z" fill="${colors.fill}" />
        <path d="M22.5 9.5c2.5 0 4.5 2 4.5 4.6 0 1.8-1 3.3-2.4 4.1 2.1 1.1 3.5 2.9 3.5 5.1 0 1.5-.7 2.9-1.8 3.9 4.1 1.5 7.2 5 7.2 9.8H22.5V9.5z" fill="${colors.shade}" stroke="none" opacity="${isWhite ? '0.65' : '0.45'}" />
        <path d="M22.5 8.5c-3.1 0-5.6 2.5-5.6 5.6 0 1.9.95 3.6 2.4 4.6-2.2 1.2-3.7 3.2-3.7 5.6 0 1.6.7 3.1 1.9 4.2-4.3 1.6-7.6 5.4-7.6 10.5h25.2c0-5.1-3.3-8.9-7.6-10.5 1.2-1.1 1.9-2.6 1.9-4.2 0-2.4-1.5-4.4-3.7-5.6 1.45-1 2.4-2.7 2.4-4.6 0-3.1-2.5-5.6-5.6-5.6z" fill="none" />
        <rect x="8.5" y="36.5" width="28" height="3.5" rx="1.7" fill="${colors.fill}" />
      </g>
    `;
  } else if (type === 'r') {
    shape = `
      <g stroke="${colors.stroke}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
        <path d="M10.5 9h5.2v4h4.2V9h5.2v4h4.2V9h5.2v8.2l-3.2 2.8v11.5l3.2 3v5H10.5v-5l3.2-3V20l-3.2-2.8V9z" fill="${colors.fill}" />
        <path d="M22.5 10h2.6v3.5h4.7V10h3.7v6.7l-3.2 2.8V32l3.2 3v3.5h-11V10z" fill="${colors.shade}" stroke="none" opacity="${isWhite ? '0.65' : '0.45'}" />
        <path d="M10.5 9h5.2v4h4.2V9h5.2v4h4.2V9h5.2v8.2l-3.2 2.8v11.5l3.2 3v5H10.5v-5l3.2-3V20l-3.2-2.8V9z" fill="none" />
        <line x1="13.8" y1="20" x2="31.2" y2="20" stroke="${colors.accent}" stroke-width="1.6" />
        <line x1="13.8" y1="31.5" x2="31.2" y2="31.5" stroke="${colors.accent}" stroke-width="1.6" />
        <rect x="8.5" y="36.5" width="28" height="3.5" rx="1.5" fill="${colors.fill}" />
      </g>
    `;
  } else if (type === 'n') {
    shape = `
      <g stroke="${colors.stroke}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
        <path d="M13 36.5c0-6.5 4.2-10.2 7.4-13.2-2.8.8-5.9 2.4-8.4 3.4-1.6.6-3.4-.3-3.8-2-.4-1.6.5-3.4 1.9-4.5l5.9-5.8c.5-2.1 1.6-4.1 3.3-5.4.5-.4 1.1-.1 1.2.5l.6 2.5c2.2-.8 4.9-.8 7.4.3 5.8 2.5 8.5 8.8 8.5 16.7v7.5H13z" fill="${colors.fill}" />
        <path d="M23.5 11.7c1.8-.1 3.5.3 5 1 5.2 2.3 7.5 8 7.5 15.8v7h-7.8c.6-7.2-.9-13.6-4.7-18.8v-5z" fill="${colors.shade}" stroke="none" opacity="${isWhite ? '0.65' : '0.45'}" />
        <path d="M13 36.5c0-6.5 4.2-10.2 7.4-13.2-2.8.8-5.9 2.4-8.4 3.4-1.6.6-3.4-.3-3.8-2-.4-1.6.5-3.4 1.9-4.5l5.9-5.8c.5-2.1 1.6-4.1 3.3-5.4.5-.4 1.1-.1 1.2.5l.6 2.5c2.2-.8 4.9-.8 7.4.3 5.8 2.5 8.5 8.8 8.5 16.7v7.5H13z" fill="none" />
        <circle cx="17.2" cy="17.2" r="1.45" fill="${colors.accent}" stroke="none" />
        <path d="M11.6 23.2c.6-.5 1.3-.8 2-.9" stroke="${colors.accent}" stroke-width="1.5" fill="none" />
        <rect x="9.5" y="36.5" width="26.5" height="3.5" rx="1.6" fill="${colors.fill}" />
      </g>
    `;
  } else if (type === 'b') {
    shape = `
      <g stroke="${colors.stroke}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
        <circle cx="22.5" cy="7.8" r="2.7" fill="${colors.fill}" />
        <path d="M22.5 10.6c-6.5 3.6-9.8 9.2-8.2 15.6.8 3.1 2.4 5 2.4 6.8h11.6c0-1.8 1.6-3.7 2.4-6.8 1.6-6.4-1.7-12-8.2-15.6z" fill="${colors.fill}" />
        <path d="M22.5 11.4c5.8 3.3 8.8 8.3 7.4 14.3-.7 2.8-2.1 4.6-2.1 6.3h-5.3V11.4z" fill="${colors.shade}" stroke="none" opacity="${isWhite ? '0.65' : '0.45'}" />
        <path d="M22.5 10.6c-6.5 3.6-9.8 9.2-8.2 15.6.8 3.1 2.4 5 2.4 6.8h11.6c0-1.8 1.6-3.7 2.4-6.8 1.6-6.4-1.7-12-8.2-15.6z" fill="none" />
        <path d="M19.2 21.8l6.6-6.6" stroke="${colors.accent}" stroke-width="2.1" />
        <path d="M16 32.5h13" stroke="${colors.accent}" stroke-width="1.6" />
        <path d="M8.5 38.2c3.5-2.6 8.4-3.2 14-1.4 5.6-1.8 10.5-1.2 14 1.4l-1.5 2c-3.4-1.7-7.8-2.1-12.5-.5-4.7-1.6-9.1-1.2-12.5.5l-1.5-2z" fill="${colors.fill}" />
      </g>
    `;
  } else if (type === 'q') {
    shape = `
      <g stroke="${colors.stroke}" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">
        <path d="M10.5 33.5L6.5 15.5l6.8 8.5 1.8-12.2 5.4 11.4 2-12.5 2 12.5 5.4-11.4 1.8 12.2 6.8-8.5-4 18h-24z" fill="${colors.fill}" />
        <path d="M22.5 10.7l2 12.5 5.4-11.4 1.8 12.2 6.8-8.5-4 18h-12V10.7z" fill="${colors.shade}" stroke="none" opacity="${isWhite ? '0.65' : '0.45'}" />
        <path d="M10.5 33.5L6.5 15.5l6.8 8.5 1.8-12.2 5.4 11.4 2-12.5 2 12.5 5.4-11.4 1.8 12.2 6.8-8.5-4 18h-24z" fill="none" />
        <circle cx="6.2" cy="13.8" r="2.1" fill="${colors.fill}" />
        <circle cx="14.9" cy="10.2" r="2.1" fill="${colors.fill}" />
        <circle cx="22.5" cy="8.7" r="2.2" fill="${colors.fill}" />
        <circle cx="30.1" cy="10.2" r="2.1" fill="${colors.fill}" />
        <circle cx="38.8" cy="13.8" r="2.1" fill="${colors.fill}" />
        <path d="M10.5 33.5c4-1.2 20-1.2 24 0v2.5c-4 1.3-20 1.3-24 0v-2.5z" fill="${colors.fill}" />
        <path d="M12.5 31.2c3.5-.9 16.5-.9 20 0" stroke="${colors.accent}" stroke-width="1.5" fill="none" />
        <rect x="9" y="36.2" width="27" height="3.6" rx="1.6" fill="${colors.fill}" />
      </g>
    `;
  } else if (type === 'k') {
    shape = `
      <g stroke="${colors.stroke}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
        <path d="M22.5 5.5v7.5M18.8 8.8h7.4" fill="none" stroke-width="2.5" />
        <path d="M22.5 16.5c-2.6-4.2-10.2-5.4-13.2-.6-2.7 4.4-.1 10.6 3.5 14.1l.4 5.5c5.8 1.8 12.8 1.8 18.6 0l.4-5.5c3.6-3.5 6.2-9.7 3.5-14.1-3-4.8-10.6-3.6-13.2.6z" fill="${colors.fill}" />
        <path d="M22.5 16.5c2.6-4.2 10.2-5.4 13.2-.6 2.7 4.4.1 10.6-3.5 14.1l-.4 5.5c-3 .9-6.2 1.3-9.3 1.3V16.5z" fill="${colors.shade}" stroke="none" opacity="${isWhite ? '0.65' : '0.45'}" />
        <path d="M22.5 16.5c-2.6-4.2-10.2-5.4-13.2-.6-2.7 4.4-.1 10.6 3.5 14.1l.4 5.5c5.8 1.8 12.8 1.8 18.6 0l.4-5.5c3.6-3.5 6.2-9.7 3.5-14.1-3-4.8-10.6-3.6-13.2.6z" fill="none" />
        <line x1="22.5" y1="17.2" x2="22.5" y2="31" stroke="${colors.accent}" stroke-width="1.6" />
        <path d="M13 31c5.8-1.6 13.2-1.6 19 0" stroke="${colors.accent}" stroke-width="1.6" fill="none" />
        <rect x="9.5" y="36.2" width="26" height="3.6" rx="1.6" fill="${colors.fill}" />
      </g>
    `;
  }

  return `<svg viewBox="0 0 45 45" style="width: ${sizeCss}; height: ${sizeCss}; display: block; flex-shrink: 0; filter: drop-shadow(0 2px 2.5px rgba(15,23,42,0.34)); pointer-events: none; ${extraStyle}" aria-hidden="true">${shape}</svg>`;
}

// ----------------------------------------------------------------------------
// 2. CLASSIC STAUNTON SET (Traditional Staunton-style inline SVGs)
// ----------------------------------------------------------------------------
function renderClassicStauntonSvg(pieceChar, sizeCss = '84%', extraStyle = '') {
  const isWhite = pieceChar >= 'A' && pieceChar <= 'Z';
  const type = pieceChar.toLowerCase();
  const fill = isWhite ? '#ffffff' : '#1e293b';
  const stroke = '#0f172a';
  const inner = isWhite ? '#0f172a' : '#e2e8f0';

  let shape = '';
  if (type === 'p') {
    shape = `
      <path d="M22.5 9c-2.21 0-4 1.79-4 4 0 .89.29 1.71.78 2.38C17.33 16.5 16 18.59 16 21c0 2.03.94 3.84 2.41 5.03-3 1.06-7.41 5.55-7.41 13.47h23c0-7.92-4.41-12.41-7.41-13.47 1.47-1.19 2.41-3 2.41-5.03 0-2.41-1.33-4.5-3.28-5.62.49-.67.78-1.49.78-2.38 0-2.21-1.79-4-4-4z"
        fill="${fill}" stroke="${stroke}" stroke-width="1.8" stroke-linecap="round" />
    `;
  } else if (type === 'r') {
    shape = `
      <g fill="${fill}" stroke="${stroke}" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">
        <path d="M9 39h27v-3H9v3zM12 36v-4h21v4H12zM11 14V9h4v2h5V9h5v2h5V9h4v5" />
        <path d="M34 14l-3 3H14l-3-3" />
        <path d="M31 17v12.5H14V17" />
        <path d="M31 29.5l1.5 2.5h-20l1.5-2.5" />
        <path d="M14 16.5h17" stroke="${inner}" stroke-width="1.1" fill="none" />
        <path d="M14 29.5h17" stroke="${inner}" stroke-width="1.1" fill="none" />
      </g>
    `;
  } else if (type === 'n') {
    shape = `
      <g fill="none" stroke="${stroke}" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">
        <path d="M22 10c10.5 1 16.5 8 16 29H15c0-9 10-6.5 8-21" fill="${fill}" />
        <path d="M24 18c.38 2.91-5.55 7.37-8 9-3 2-2.82 4.34-5 4-1.042-.94 1.41-3.04 0-3-1 0 .19 1.23-1 2-1 0-4.003 1-4-4 0-2 6-12 6-12s1.89-1.9 2-3.5c-.73-.994-.5-2-.5-3 1-1 3 2.5 3 2.5h2s.78-1.992 2.5-3c1 0 1 3 1 3" fill="${fill}" />
        <circle cx="15.5" cy="15.5" r="1.1" fill="${inner}" stroke="none" />
      </g>
    `;
  } else if (type === 'b') {
    shape = `
      <g fill="${fill}" stroke="${stroke}" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">
        <path d="M9 36c3.39-.97 10.11.43 13.5-2 3.39 2.43 10.11 1.03 13.5 2 0 0 1.65.54 3 2-.68.97-1.65.99-3 .5-3.39-.97-10.11.46-13.5-1-3.39 1.46-10.11.03-13.5 1-1.354.49-2.323.47-3-.5 1.354-1.94 3-2 3-2z" />
        <path d="M15 32c2.5 2.5 12.5 2.5 15 0 .5-1.5 0-2 0-2 0-2.5-2.5-4-2.5-4 5.5-1.5 6-11.5-5-15.5-11 4-10.5 14-5 15.5 0 0-2.5 1.5-2.5 4 0 0-.5.5 0 2z" />
        <circle cx="22.5" cy="8" r="2.3" />
        <path d="M17.5 26h10M15 30h15m-7.5-14.5v5M20 18h5" stroke="${inner}" stroke-width="1.3" fill="none" />
      </g>
    `;
  } else if (type === 'q') {
    shape = `
      <g fill="${fill}" stroke="${stroke}" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">
        <path d="M8 12a2 2 0 1 1-4 0 2 2 0 1 1 4 0zM24.5 7.5a2 2 0 1 1-4 0 2 2 0 1 1 4 0zM41 12a2 2 0 1 1-4 0 2 2 0 1 1 4 0zM16 8.5a2 2 0 1 1-4 0 2 2 0 1 1 4 0zM33 9a2 2 0 1 1-4 0 2 2 0 1 1 4 0z" />
        <path d="M9 26c8.5-1.5 21-1.5 27 0l2-12-7 11V11l-5.5 13.5-3-15-3 15-5.5-14V25L7 14l2 12z" />
        <path d="M9 26c0 2 1.5 2 2.5 4 1 1.5 1 1 .5 3.5-1.5 1-1.5 2.5-1.5 2.5-1.5 1.5.5 2.5.5 2.5 6.5 1 16.5 1 23 0 0 0 1.5-1 0-2.5 0 0 .5-1.5-1-2.5-.5-2.5-.5-2 .5-3.5 1-2 2.5-2 2.5-4-8.5-1.5-18.5-1.5-27 0z" />
        <path d="M11.5 30c3.5-1 18.5-1 22 0M12 33.5c6-1 15-1 21 0" stroke="${inner}" stroke-width="1.2" fill="none" />
      </g>
    `;
  } else if (type === 'k') {
    shape = `
      <g fill="${fill}" stroke="${stroke}" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">
        <path d="M22.5 11.63V6M20 8h5" fill="none" stroke-width="2" />
        <path d="M22.5 25s4.5-7.5 3-10.5c0 0-1-2.5-3-2.5s-3 2.5-3 2.5c-1.5 3 3 10.5 3 10.5" />
        <path d="M11.5 37c5.5 3.5 15.5 3.5 21 0v-7s9-4.5 6-10.5c-4-6.5-13.5-3.5-16 4V27v-3.5c-3.5-7.5-13-10.5-16-4-3 6 5 10 5 10V37z" />
        <path d="M11.5 30c5.5-3 15.5-3 21 0m-21 3.5c5.5-3 15.5-3 21 0m-21 3.5c5.5-3 15.5-3 21 0" stroke="${inner}" stroke-width="1.2" fill="none" />
      </g>
    `;
  }

  return `<svg viewBox="0 0 45 45" style="width: ${sizeCss}; height: ${sizeCss}; display: block; flex-shrink: 0; filter: drop-shadow(0 2px 2px rgba(15,23,42,0.28)); pointer-events: none; ${extraStyle}" aria-hidden="true">${shape}</svg>`;
}

// ----------------------------------------------------------------------------
// 3. SIMPLE UNICODE GLYPHS (Legacy option)
// ----------------------------------------------------------------------------
function renderUnicodePiece(pieceChar, fontSizeCss = 'clamp(1.65rem, 4vh, 2.75rem)', extraStyle = '') {
  const glyph = PIECE_UNICODE[pieceChar] || '';
  if (!glyph) return '';
  const isWhite = pieceChar >= 'A' && pieceChar <= 'Z';
  const pColor = isWhite ? '#ffffff' : '#0f172a';
  const pStroke = isWhite
    ? '-webkit-text-stroke: 1.8px #0f172a; paint-order: stroke fill; filter: drop-shadow(0 2px 2px rgba(0,0,0,0.45));'
    : '-webkit-text-stroke: 1.2px rgba(255,255,255,0.88); paint-order: stroke fill; filter: drop-shadow(0 2px 2px rgba(0,0,0,0.3));';
  return `<span style="font-size: ${fontSizeCss}; font-family: 'Segoe UI Symbol', 'Apple Symbols', 'DejaVu Sans', serif; color: ${pColor}; ${pStroke} line-height: 1; display: inline-flex; align-items: center; justify-content: center; pointer-events: none; ${extraStyle}" aria-hidden="true">${glyph}</span>`;
}

// ----------------------------------------------------------------------------
// 4. PUBLIC UNIFIED PIECE RENDERER + DROPDOWN SELECTOR
// ----------------------------------------------------------------------------
export function renderChessPiece(pieceChar, opts = {}) {
  if (!pieceChar || pieceChar === '.') return '';
  const styleId = opts.styleId || getChessPieceStyle();
  const extraStyle = opts.extraStyle || '';

  if (styleId === 'unicode') {
    const fontSize = opts.fontSize || opts.size || 'clamp(1.65rem, 4vh, 2.75rem)';
    return renderUnicodePiece(pieceChar, fontSize, extraStyle);
  }
  if (styleId === 'staunton') {
    return renderClassicStauntonSvg(pieceChar, opts.size || '84%', extraStyle);
  }
  if (styleId === 'wood') {
    return renderNeoSvg(pieceChar, 'wood', opts.size || '88%', extraStyle);
  }
  return renderNeoSvg(pieceChar, 'neo', opts.size || '88%', extraStyle);
}

export function renderPieceStyleDropdown({ variant = 'dark', compact = false } = {}) {
  const current = getChessPieceStyle();
  const isDark = variant === 'dark';

  const wrapBg = isDark ? '#1e293b' : '#ffffff';
  const wrapBorder = isDark ? '#475569' : '#cbd5e1';
  const labelColor = isDark ? '#cbd5e1' : '#475569';
  const selectBg = isDark ? '#0f172a' : '#f8fafc';
  const selectColor = isDark ? '#f8fafc' : '#0f172a';
  const selectBorder = isDark ? '#334155' : '#cbd5e1';

  const padWrap = compact ? '2px 6px' : '4px 8px';
  const padSel = compact ? '2px 6px' : '4px 8px';
  const fontSize = compact ? '0.72rem' : '0.78rem';

  const optionsHtml = CHESS_PIECE_STYLES.map(
    (s) =>
      `<option value="${s.id}" ${s.id === current ? 'selected' : ''}>${s.label}</option>`,
  ).join('');

  return `
    <label class="vc-piece-style-label" style="display: inline-flex; align-items: center; gap: 5px; background: ${wrapBg}; border: 1.5px solid ${wrapBorder}; border-radius: 8px; padding: ${padWrap}; font-size: ${fontSize}; font-weight: 800; color: ${labelColor}; white-space: nowrap; max-width: 100%; min-width: 0; box-sizing: border-box;">
      <span aria-hidden="true">♟️</span>
      ${compact ? '' : '<span>Pieces:</span>'}
      <select class="vc-piece-style-select" aria-label="Choose chess piece style" onchange="window.setChessPieceStyle && window.setChessPieceStyle(this.value)" style="background: ${selectBg}; color: ${selectColor}; border: 1px solid ${selectBorder}; border-radius: 6px; padding: ${padSel}; font-size: ${fontSize}; font-weight: 800; cursor: pointer; font-family: inherit; outline: none; min-width: 0; max-width: 100%; text-overflow: ellipsis; box-sizing: border-box;">
        ${optionsHtml}
      </select>
    </label>
  `;
}
