import { MOBILE_WEBP_SVG_MAPS } from '../data/mobile_webp_maps_manifest.js';
import { WEB_OPT_IMAGE_MAP } from '../data/web_opt_images_manifest.js';

const RAW_AUDIO_CDN_URL = import.meta.env?.VITE_AUDIO_CDN_URL;
const IS_PROD = Boolean(import.meta.env && import.meta.env.PROD);
export const AUDIO_CDN_ORIGIN =
  (typeof RAW_AUDIO_CDN_URL === 'string' && RAW_AUDIO_CDN_URL.trim().replace(/\/+$/, '')) ||
  'https://media.historystep.co.uk';

const KS1_STUDIO_AUDIO_VERSIONS = {
  ks1_great_fire_of_london: 'ks1s2',
  ks1_toys_homes_seaside: 'ks1s2',
  ks1_castles_and_monarchs: 'ks1s2',
  ks1_nurses_who_changed_history: 'ks1s2',
  ks1_pioneers_flight_exploration: 'ks1s2',
  ks1_local_history_doorstep: 'ks1s2',
};

const LESSON_AUDIO_CACHE_VERSIONS = {
  ks2_stone_to_iron_age: 'ks2v2',
  ks2_ancient_egypt: 'ks2v2',
  ks2_ancient_greece: 'ks2v2',
  ks2_romans: 'ks2v2',
  ks2_anglo_saxons_vikings: 'ks2v2',
  ks2_early_islamic_baghdad: 'ks2v2',
  ks2_maya_civilisation: 'ks2v2',
  ks2_kingdom_of_benin: 'ks2v2',
  ks2_victorian_britain: 'ks2v2',
  ks2_crime_and_punishment: 'ks2v2',
  ks2_local_history_detective: 'ks2v2',
  ks2_ww2: 'ks2v2',
  aqa_elizabethan_england: 'v2',
};

const SOURCE_AUDIO_CACHE_VERSIONS = {
  cie_20c_core: 'sord2',
  cie_germany: 'sord2',
  cie_russia: 'sord2',
  cie_usa: 'sord2',
  cie_ww1: 'sord2',
  igcse_edexcel_cold_war: 'sord2',
  igcse_edexcel_germany: 'sord2',
  igcse_edexcel_ussr: 'sord2',
  igcse_edexcel_ww1: 'sord2',
  cold_war: 'v2',
  ks2_ww2: 'v2',
  cme_new: 'v2',
  aqa_germany: 'v2',
  aqa_america_opportunity: 'v2',
  maos_china: 'v2',
  russia_soviet_union: 'v2',
  weimar_nazi_germany: 'v2',
  usa: 'v2',
  igcse_edexcel_usa: 'v2',
};

const RAPID_RECAP_AUDIO_VERSIONS = {
  weimar_nazi_germany: 'bfv2',
  edexcel_medicine: 'bfv2',
  eee: 'bfv2',
  gcse_cold_war: 'bfv2',
  cme_new: 'bfv2',
  crime_punishment: 'bfv2',
  aqa_he_elizabeth_2027_spanish_armada: 'bfv2',
  aqa_he_norman_2027_battle_of_hastings: 'bfv2',
  anglo_saxon_norman: 'bfv2',
  american_west: 'bfv2',
  henry_viii_ministers: 'bfv2',
  usa: 'bfv2',
  richard_and_john: 'bfv2',
  spain_new_world: 'bfv2',
  british_america: 'bfv2',
  maos_china: 'bfv2',
  russia_soviet_union: 'bfv2',
  migrants_britain: 'bfv2',
  warfare_british_society: 'bfv2',
  aqa_elizabethan_england: 'bfv2c',
  aqa_germany: 'bfv2c',
  aqa_health_people: 'bfv2c',
  aqa_norman_england: 'bfv2c',
  cie_20c_core: 'bfv2c',
  cie_russia: 'bfv2c',
  cie_usa: 'bfv2c',
  igcse_edexcel_cold_war: 'bfv2c',
  igcse_edexcel_usa: 'bfv2c',
  igcse_edexcel_ussr: 'bfv2c',
  igcse_edexcel_ww1: 'bfv2c',
  ocr_cleopatra: 'bfv2c',
  ocr_foundations_of_rome: 'bfv2c',
};

export function resolveAudioUrl(path) {
  if (!path || typeof path !== 'string') return '';
  const trimmed = path.trim();
  if (!trimmed) return '';
  if (
    /^https?:\/\//i.test(trimmed) ||
    trimmed.startsWith('blob:') ||
    trimmed.startsWith('data:')
  ) {
    return trimmed;
  }
  let normalized = trimmed.startsWith('/audio/')
    ? trimmed
    : trimmed.startsWith('audio/')
      ? `/${trimmed}`
      : trimmed;

  const ks1Match = normalized.match(/^\/audio\/(?:lessons|sources|vocab|people|quiz)\/(ks1_[^/]+)\//);
  if (ks1Match && !/[?&]v=/.test(normalized)) {
    const ver = KS1_STUDIO_AUDIO_VERSIONS[ks1Match[1]];
    if (ver) {
      normalized = `${normalized}${normalized.includes('?') ? '&' : '?'}v=${ver}`;
    }
  }

  const lessonCacheMatch = normalized.match(/^\/audio\/lessons\/([^/]+)\//);
  if (lessonCacheMatch && !/[?&]v=/.test(normalized)) {
    const ver = LESSON_AUDIO_CACHE_VERSIONS[lessonCacheMatch[1]];
    if (ver) {
      normalized = `${normalized}${normalized.includes('?') ? '&' : '?'}v=${ver}`;
    }
  }

  const srcCacheMatch = normalized.match(/^\/audio\/sources\/([^/]+)\//);
  if (srcCacheMatch && !/[?&]v=/.test(normalized)) {
    const ver = SOURCE_AUDIO_CACHE_VERSIONS[srcCacheMatch[1]];
    if (ver) {
      normalized = `${normalized}${normalized.includes('?') ? '&' : '?'}v=${ver}`;
    }
  }

  const rapidRecapMatch = normalized.match(/^\/audio\/rapid_recap\/([^/]+)\//);
  if (rapidRecapMatch && !/[?&]v=/.test(normalized)) {
    const ver = RAPID_RECAP_AUDIO_VERSIONS[rapidRecapMatch[1]];
    if (ver) {
      normalized = `${normalized}${normalized.includes('?') ? '&' : '?'}v=${ver}`;
    }
  }

  if (
    (normalized.startsWith('/audio/source_tours/') || normalized.startsWith('/audio/museum_tours/')) &&
    !/[?&]v=/.test(normalized)
  ) {
    normalized = `${normalized}${normalized.includes('?') ? '&' : '?'}v=aw2`;
  }

  if (IS_PROD && normalized.startsWith('/audio/')) {
    return `${AUDIO_CDN_ORIGIN}${normalized}`;
  }
  return normalized;
}

export function resolveVideoUrl(path) {
  if (!path || typeof path !== 'string') return '';
  const trimmed = path.trim();
  if (!trimmed) return '';
  if (
    /^https?:\/\//i.test(trimmed) ||
    trimmed.startsWith('blob:') ||
    trimmed.startsWith('data:')
  ) {
    return trimmed;
  }
  const normalized = trimmed.startsWith('/video/')
    ? trimmed
    : trimmed.startsWith('video/')
      ? `/${trimmed}`
      : trimmed;

  if (IS_PROD && normalized.startsWith('/video/')) {
    return `${AUDIO_CDN_ORIGIN}${normalized}`;
  }
  return normalized;
}

export function resolvePdfUrl(path) {
  if (!path || typeof path !== 'string') return '';
  const trimmed = path.trim();
  if (!trimmed) return '';
  if (
    /^https?:\/\//i.test(trimmed) ||
    trimmed.startsWith('blob:') ||
    trimmed.startsWith('data:')
  ) {
    return trimmed;
  }
  const normalized = trimmed.startsWith('/pdfs/')
    ? trimmed
    : trimmed.startsWith('pdfs/')
      ? `/${trimmed}`
      : trimmed;

  if (IS_PROD && normalized.startsWith('/pdfs/')) {
    const ver = typeof __HRH_PDF_VER__ !== 'undefined' && __HRH_PDF_VER__ ? __HRH_PDF_VER__ : '';
    const sep = normalized.includes('?') ? '&' : '?';
    const suffix = ver && !/[?&]v=/.test(normalized) ? `${sep}v=${ver}` : '';
    return `${AUDIO_CDN_ORIGIN}${normalized}${suffix}`;
  }
  return normalized;
}

export function resolveMapUrl(path) {
  if (!path || typeof path !== 'string') return '';
  const trimmed = path.trim();
  if (!trimmed) return '';
  if (/^https?:\/\//i.test(trimmed) || trimmed.startsWith('blob:') || trimmed.startsWith('data:')) {
    return trimmed;
  }
  const normalized = trimmed.startsWith('/maps/')
    ? trimmed
    : trimmed.startsWith('maps/')
      ? `/${trimmed}`
      : trimmed;
  if (IS_PROD && normalized.startsWith('/maps/')) {
    return `${AUDIO_CDN_ORIGIN}${normalized}`;
  }
  return normalized;
}

function shouldPreferMobileRasterMaps() {
  if (typeof window === 'undefined') return false;
  // Never swap to raster during print/PDF rendering
  if (window.matchMedia && window.matchMedia('print').matches) return false;
  if (window.innerWidth > 0 && window.innerWidth <= 1024) return true;
  if (window.matchMedia && window.matchMedia('(pointer: coarse)').matches) return true;
  if (typeof navigator !== 'undefined') {
    if (navigator.maxTouchPoints > 0) return true;
    if (/Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent || '')) return true;
  }
  return false;
}

function isPrintMediaContext() {
  if (typeof window === 'undefined') return false;
  return Boolean(window.matchMedia && window.matchMedia('print').matches);
}

let _webOptReverseMap = null;
function getWebOptReverseMap() {
  if (!_webOptReverseMap) {
    _webOptReverseMap = new Map();
    for (const [origPath, webpPath] of Object.entries(WEB_OPT_IMAGE_MAP)) {
      _webOptReverseMap.set(String(webpPath).toLowerCase(), origPath);
    }
  }
  return _webOptReverseMap;
}

/**
 * Reverses a browser-only `/images/web_opt/...webp` path back to its canonical
 * archival source path (`/images/...jpg|.png`), preserving origin/query/hash.
 * Used by Source Tours, Masterpiece lookup, Museum matching, and 5x Lightbox zoom.
 */
export function resolveOriginalAssetPath(url) {
  if (!url || typeof url !== 'string' || !url.includes('/images/web_opt/')) return url;
  const qIdx = url.search(/[?#]/);
  const base = qIdx >= 0 ? url.slice(0, qIdx) : url;
  const suffix = qIdx >= 0 ? url.slice(qIdx) : '';
  const originMatch = base.match(/^(https?:\/\/[^/]+)(\/.*)$/i);
  const origin = originMatch ? originMatch[1] : '';
  const relPath = originMatch ? originMatch[2] : base.startsWith('/') ? base : `/${base}`;
  const orig = getWebOptReverseMap().get(relPath.toLowerCase());
  if (!orig) return url;
  return origin ? origin + orig + suffix : (base.startsWith('/') ? orig : orig.replace(/^\/+/, '')) + suffix;
}

function maybeSwapOversizedImageToWebp(url) {
  if (!url || typeof url !== 'string' || !/\.(?:jpe?g|png)(?:[?#]|$)/i.test(url)) return url;
  if (isPrintMediaContext()) return url;
  const qIdx = url.search(/[?#]/);
  const cleanPath = qIdx >= 0 ? url.slice(0, qIdx) : url;
  const suffix = qIdx >= 0 ? url.slice(qIdx) : '';
  const mapped = WEB_OPT_IMAGE_MAP[cleanPath];
  return mapped ? mapped + suffix : url;
}

function maybeSwapSvgToMobileWebp(url) {
  if (!url || typeof url !== 'string') return url;
  if (!/\.svg(?:[?#]|$)/i.test(url)) return maybeSwapOversizedImageToWebp(url);
  if (!shouldPreferMobileRasterMaps()) return url;
  const qIdx = url.search(/[?#]/);
  const cleanPath = qIdx >= 0 ? url.slice(0, qIdx) : url;
  const suffix = qIdx >= 0 ? url.slice(qIdx) : '';
  if (MOBILE_WEBP_SVG_MAPS.has(cleanPath)) {
    return cleanPath.replace(/\.svg$/i, '.webp') + suffix;
  }
  return url;
}

export function getAssetUrl(path, explicitUnitId = null) {
  if (!path) return '';
  if (typeof path === 'object' && path !== null) {
    if (typeof path.url === 'string') path = path.url;
    else if (typeof path.src === 'string') path = path.src;
    else if (typeof path.image === 'string') path = path.image;
    else if (typeof path.source === 'string') path = path.source;
    else if (typeof path.image_url === 'string') path = path.image_url;
    else if (Array.isArray(path) && path.length > 0 && typeof path[0] === 'string') path = path[0];
    else return '';
  }
  if (typeof path !== 'string') return '';
  if (path.startsWith('/audio/') || path.startsWith('audio/')) {
    return resolveAudioUrl(path);
  }
  if (path.startsWith('/video/') || path.startsWith('video/')) {
    return resolveVideoUrl(path);
  }
  if (path.startsWith('/pdfs/') || path.startsWith('pdfs/')) {
    return resolvePdfUrl(path);
  }
  if (path.startsWith('/maps/') || path.startsWith('maps/')) {
    return resolveMapUrl(path);
  }
  if (path.startsWith('http')) return path;
  if (path.startsWith('/')) return maybeSwapSvgToMobileWebp(path);
  const resolvedUnitId = explicitUnitId || (typeof window !== 'undefined' ? window.currentUnitId : null);
  if (resolvedUnitId) {
    return maybeSwapSvgToMobileWebp(`/units/${resolvedUnitId}/${path}`);
  }
  return maybeSwapSvgToMobileWebp(path);
}

/**
 * Shared deferred image hydrator for lesson narrative plates, interactive maps,
 * Layer 3 source drawers, OCR Ancient History lessons, and lazy-loaded Stage 5
 * Extra Unseen Exam Practice strips.
 */
export function hydrateDeferredLessonImages(rootEl) {
  if (!rootEl || typeof document === 'undefined') return;
  const revealImg = (img) => {
    const realSrc = img.getAttribute('data-lazy-src');
    if (!realSrc) return;
    img.src = realSrc;
    img.removeAttribute('data-lazy-src');
  };

  // 1. Hydrate images inside <details> drawers the instant a drawer opens
  rootEl.querySelectorAll('details').forEach((det) => {
    if (det.dataset.hhLazyImgBound === '1') return;
    det.dataset.hhLazyImgBound = '1';
    if (det.open) {
      det.querySelectorAll('img[data-lazy-src]').forEach(revealImg);
    }
    det.addEventListener('toggle', () => {
      if (det.open) det.querySelectorAll('img[data-lazy-src]').forEach(revealImg);
    });
  });

  // 2. Hydrate non-<details> below-the-fold plates smoothly 250px before entering the viewport
  const visibleDeferred = Array.from(rootEl.querySelectorAll('img[data-lazy-src]')).filter(
    (img) => !img.closest('details:not([open])'),
  );
  if (visibleDeferred.length > 0) {
    if (typeof IntersectionObserver === 'function') {
      const io = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            if (entry.isIntersecting) {
              revealImg(entry.target);
              io.unobserve(entry.target);
            }
          }
        },
        { rootMargin: '250px 0px' },
      );
      visibleDeferred.forEach((img) => io.observe(img));
    } else {
      visibleDeferred.forEach(revealImg);
    }
  }

  // 3. Ensure print always gets every image immediately
  if (typeof window !== 'undefined' && !window.__hhLazyImgPrintBound) {
    window.__hhLazyImgPrintBound = true;
    window.addEventListener('beforeprint', () => {
      document.querySelectorAll('img[data-lazy-src]').forEach(revealImg);
    });
  }
}
