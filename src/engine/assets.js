const RAW_AUDIO_CDN_URL = import.meta.env?.VITE_AUDIO_CDN_URL;
const IS_PROD = Boolean(import.meta.env && import.meta.env.PROD);
export const AUDIO_CDN_ORIGIN =
  (typeof RAW_AUDIO_CDN_URL === 'string' && RAW_AUDIO_CDN_URL.trim().replace(/\/+$/, '')) ||
  'https://media.historystep.co.uk';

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
  const normalized = trimmed.startsWith('/audio/')
    ? trimmed
    : trimmed.startsWith('audio/')
      ? `/${trimmed}`
      : trimmed;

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
  if (path.startsWith('http') || path.startsWith('/')) return path;
  const resolvedUnitId = explicitUnitId || window.currentUnitId;
  if (resolvedUnitId) {
    return `/units/${resolvedUnitId}/${path}`;
  }
  return path;
}
