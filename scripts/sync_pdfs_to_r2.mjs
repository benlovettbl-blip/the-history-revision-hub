#!/usr/bin/env node
/**
 * Cloudflare R2 PDF Sync Script (`scripts/sync_pdfs_to_r2.mjs`)
 *
 * Syncs static PDF assets (`public/pdfs/` — `.pdf` files only)
 * to Cloudflare R2 (`hrh-media` -> `https://media.historystep.co.uk/pdfs/...`).
 *
 * Features:
 *  - Zero external npm dependencies (uses Node.js built-in `node:crypto` + native `fetch`).
 *  - Dual auth support:
 *      1. R2 S3-compatible API (recommended): `R2_ACCOUNT_ID`, `R2_ACCESS_KEY_ID`, `R2_SECRET_ACCESS_KEY`
 *      2. Cloudflare REST API fallback: `R2_ACCOUNT_ID`, `CLOUDFLARE_API_TOKEN`
 *  - Automatically loads `.env.r2` or `.env` from repo root if present (without overriding existing env vars).
 *  - Delta-only uploads via local SHA-256/MD5 manifest (`data/r2_pdfs_sync_manifest.json`)
 *    plus optional `--verify-remote` S3 ETag reconciliation.
 *  - Sets `Content-Type: application/pdf`, `Cache-Control: public, max-age=0, must-revalidate`,
 *    and `Content-Disposition: inline`.
 *
 * Usage:
 *   node scripts/sync_pdfs_to_r2.mjs --dry-run
 *   node scripts/sync_pdfs_to_r2.mjs
 *   node scripts/sync_pdfs_to_r2.mjs --clean-after-sync
 *   node scripts/sync_pdfs_to_r2.mjs --verify-remote
 *   node scripts/sync_pdfs_to_r2.mjs --prefix=american_west
 *   node scripts/sync_pdfs_to_r2.mjs --bucket=hrh-media --concurrency=8
 */

import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');
const PDFS_DIR = path.join(ROOT_DIR, 'public', 'pdfs');
const MANIFEST_PATH = path.join(ROOT_DIR, 'data', 'r2_pdfs_sync_manifest.json');

// Load local .env.r2 or .env without clobbering process.env
function loadDotEnvFiles() {
  for (const fname of ['.env.r2', '.env']) {
    const p = path.join(ROOT_DIR, fname);
    if (!fs.existsSync(p)) continue;
    const lines = fs.readFileSync(p, 'utf8').split(/\r?\n/);
    for (const rawLine of lines) {
      const line = rawLine.trim();
      if (!line || line.startsWith('#')) continue;
      const eq = line.indexOf('=');
      if (eq <= 0) continue;
      const key = line.slice(0, eq).trim();
      let val = line.slice(eq + 1).trim();
      if (
        (val.startsWith('"') && val.endsWith('"')) ||
        (val.startsWith("'") && val.endsWith("'"))
      ) {
        val = val.slice(1, -1);
      }
      if (!(key in process.env)) {
        process.env[key] = val;
      }
    }
  }
}

loadDotEnvFiles();

function parseArgs(argv) {
  const opts = {
    dryRun: false,
    force: false,
    verifyRemote: false,
    cleanAfterSync: false,
    prefix: '',
    bucket: process.env.R2_BUCKET || 'hrh-media',
    concurrency: Math.max(1, Math.min(32, Number(process.env.R2_PDF_SYNC_CONCURRENCY || 8) || 8)),
    accountId: process.env.R2_ACCOUNT_ID || process.env.CLOUDFLARE_ACCOUNT_ID || '',
    accessKeyId: process.env.R2_ACCESS_KEY_ID || '',
    secretAccessKey: process.env.R2_SECRET_ACCESS_KEY || '',
    apiToken: process.env.CLOUDFLARE_API_TOKEN || '',
  };
  for (const arg of argv) {
    if (arg === '--dry-run') opts.dryRun = true;
    else if (arg === '--force') opts.force = true;
    else if (arg === '--verify-remote') opts.verifyRemote = true;
    else if (arg === '--clean-after-sync') opts.cleanAfterSync = true;
    else if (arg.startsWith('--prefix=')) opts.prefix = arg.slice('--prefix='.length).replace(/^\/+/, '');
    else if (arg.startsWith('--bucket=')) opts.bucket = arg.slice('--bucket='.length).trim();
    else if (arg.startsWith('--concurrency=')) {
      opts.concurrency = Math.max(1, Math.min(32, Number(arg.slice('--concurrency='.length)) || 8));
    } else if (arg.startsWith('--account-id=')) opts.accountId = arg.slice('--account-id='.length).trim();
  }
  return opts;
}

const PDF_META = {
  contentType: 'application/pdf',
  cacheControl: 'public, max-age=0, must-revalidate',
  contentDisposition: 'inline',
};

const PPTX_META = {
  contentType: 'application/vnd.openxmlformats-officedocument.presentationml.presentation',
  cacheControl: 'public, max-age=0, must-revalidate',
  contentDisposition: 'attachment',
};

function getAssetMeta(relPath) {
  return String(relPath || '').toLowerCase().endsWith('.pptx') ? PPTX_META : PDF_META;
}

function isUploadablePdfFile(relPath) {
  const parts = relPath.split('/');
  if (parts.some((p) => p.startsWith('.'))) return false;
  const lower = relPath.toLowerCase();
  return lower.endsWith('.pdf') || lower.endsWith('.pptx');
}

function walkPdfFiles(dir, keyPrefix, prefixFilter) {
  const out = [];
  if (!fs.existsSync(dir)) return out;
  const walk = (curr) => {
    for (const entry of fs.readdirSync(curr, { withFileTypes: true })) {
      if (entry.name.startsWith('.')) continue;
      const full = path.join(curr, entry.name);
      if (entry.isDirectory()) {
        walk(full);
      } else if (entry.isFile()) {
        const rel = path.relative(dir, full).split(path.sep).join('/');
        if (prefixFilter && !rel.startsWith(prefixFilter) && !`${keyPrefix}/${rel}`.startsWith(prefixFilter)) continue;
        if (!isUploadablePdfFile(rel)) continue;
        const stat = fs.statSync(full);
        out.push({
          fullPath: full,
          relPath: rel,
          r2Key: `${keyPrefix}/${rel}`,
          bytes: stat.size,
          mtimeMs: Math.round(stat.mtimeMs),
        });
      }
    }
  };
  walk(dir);
  out.sort((a, b) => a.r2Key.localeCompare(b.r2Key));
  return out;
}

function hashFile(fullPath) {
  const buf = fs.readFileSync(fullPath);
  const sha256 = crypto.createHash('sha256').update(buf).digest('hex');
  const md5 = crypto.createHash('md5').update(buf).digest('hex');
  return { buf, sha256, md5 };
}

function loadManifest() {
  if (!fs.existsSync(MANIFEST_PATH)) return { version: 1, bucket: '', files: {} };
  try {
    const parsed = JSON.parse(fs.readFileSync(MANIFEST_PATH, 'utf8'));
    if (parsed && typeof parsed === 'object' && parsed.files && typeof parsed.files === 'object') {
      return parsed;
    }
  } catch (_) {}
  return { version: 1, bucket: '', files: {} };
}

function saveManifest(manifest) {
  fs.mkdirSync(path.dirname(MANIFEST_PATH), { recursive: true });
  fs.writeFileSync(MANIFEST_PATH, JSON.stringify(manifest, null, 2) + '\n', 'utf8');
}

// --- Pure Node.js AWS Signature Version 4 for Cloudflare R2 S3 API ---
function hmac(key, data) {
  return crypto.createHmac('sha256', key).update(data, 'utf8').digest();
}

function sha256Hex(data) {
  return crypto.createHash('sha256').update(data).digest('hex');
}

function encodeRfc3986(str) {
  return encodeURIComponent(str).replace(/[!'()*]/g, (c) => '%' + c.charCodeAt(0).toString(16).toUpperCase());
}

function encodeS3Path(bucket, key = '') {
  const segments = [bucket, ...key.split('/').filter(Boolean)];
  return '/' + segments.map(encodeRfc3986).join('/');
}

function signR2S3Request({ method, accountId, bucket, key = '', query = {}, headers = {}, body = '', accessKeyId, secretAccessKey }) {
  const host = `${accountId}.r2.cloudflarestorage.com`;
  const canonicalUri = encodeS3Path(bucket, key);
  const now = new Date();
  const amzDate = now.toISOString().replace(/[:-]|\.\d{3}/g, '');
  const dateStamp = amzDate.slice(0, 8);
  const region = 'auto';
  const service = 's3';

  const payloadHash = sha256Hex(body);
  const queryPairs = Object.entries(query)
    .filter(([, v]) => v !== undefined && v !== null)
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([k, v]) => `${encodeRfc3986(k)}=${encodeRfc3986(String(v))}`);
  const canonicalQuery = queryPairs.join('&');

  const lowerHeaders = {};
  for (const [k, v] of Object.entries(headers)) {
    lowerHeaders[k.toLowerCase()] = String(v).trim();
  }
  lowerHeaders['host'] = host;
  lowerHeaders['x-amz-content-sha256'] = payloadHash;
  lowerHeaders['x-amz-date'] = amzDate;

  const sortedHeaderKeys = Object.keys(lowerHeaders).sort();
  const canonicalHeaders = sortedHeaderKeys.map((k) => `${k}:${lowerHeaders[k]}\n`).join('');
  const signedHeaders = sortedHeaderKeys.join(';');

  const canonicalRequest = [
    method.toUpperCase(),
    canonicalUri,
    canonicalQuery,
    canonicalHeaders,
    signedHeaders,
    payloadHash,
  ].join('\n');

  const credentialScope = `${dateStamp}/${region}/${service}/aws4_request`;
  const stringToSign = [
    'AWS4-HMAC-SHA256',
    amzDate,
    credentialScope,
    sha256Hex(canonicalRequest),
  ].join('\n');

  const kDate = hmac(`AWS4${secretAccessKey}`, dateStamp);
  const kRegion = hmac(kDate, region);
  const kService = hmac(kRegion, service);
  const kSigning = hmac(kService, 'aws4_request');
  const signature = crypto.createHmac('sha256', kSigning).update(stringToSign, 'utf8').digest('hex');

  const finalHeaders = {
    ...lowerHeaders,
    authorization: `AWS4-HMAC-SHA256 Credential=${accessKeyId}/${credentialScope}, SignedHeaders=${signedHeaders}, Signature=${signature}`,
  };
  delete finalHeaders.host;

  const url = `https://${host}${canonicalUri}${canonicalQuery ? `?${canonicalQuery}` : ''}`;
  return { url, headers: finalHeaders };
}

async function listRemoteR2ObjectsS3(opts) {
  const remoteMap = new Map();
  let continuationToken = undefined;
  const listPrefix = opts.prefix
    ? (opts.prefix.startsWith('pdfs/') ? opts.prefix : `pdfs/${opts.prefix}`)
    : 'pdfs/';
  while (true) {
    const query = {
      'list-type': '2',
      prefix: listPrefix,
      'max-keys': '1000',
    };
    if (continuationToken) query['continuation-token'] = continuationToken;
    const { url, headers } = signR2S3Request({
      method: 'GET',
      accountId: opts.accountId,
      bucket: opts.bucket,
      query,
      accessKeyId: opts.accessKeyId,
      secretAccessKey: opts.secretAccessKey,
    });
    const res = await fetch(url, { method: 'GET', headers });
    if (!res.ok) {
      const txt = await res.text().catch(() => '');
      throw new Error(`R2 ListObjectsV2 failed (${res.status}): ${txt.slice(0, 300)}`);
    }
    const xml = await res.text();
    const contentBlocks = xml.match(/<Contents>[\s\S]*?<\/Contents>/g) || [];
    for (const block of contentBlocks) {
      const keyMatch = block.match(/<Key>([\s\S]*?)<\/Key>/);
      const etagMatch = block.match(/<ETag>([\s\S]*?)<\/ETag>/);
      const sizeMatch = block.match(/<Size>(\d+)<\/Size>/);
      if (keyMatch) {
        const key = keyMatch[1]
          .replace(/&amp;/g, '&')
          .replace(/&lt;/g, '<')
          .replace(/&gt;/g, '>')
          .replace(/&quot;/g, '"')
          .replace(/&#39;/g, "'");
        const etag = etagMatch ? etagMatch[1].replace(/&quot;|"/g, '').trim() : '';
        const size = sizeMatch ? Number(sizeMatch[1]) : 0;
        remoteMap.set(key, { etag, size });
      }
    }
    const truncMatch = xml.match(/<IsTruncated>(true|false)<\/IsTruncated>/i);
    const nextTokenMatch = xml.match(/<NextContinuationToken>([\s\S]*?)<\/NextContinuationToken>/);
    if (truncMatch && truncMatch[1].toLowerCase() === 'true' && nextTokenMatch) {
      continuationToken = nextTokenMatch[1].replace(/&amp;/g, '&');
    } else {
      break;
    }
  }
  return remoteMap;
}

async function uploadOneObject(opts, mode, item, buf, meta) {
  const maxRetries = 4;
  for (let attempt = 1; attempt <= maxRetries; attempt++) {
    try {
      let res;
      if (mode === 's3') {
        const { url, headers } = signR2S3Request({
          method: 'PUT',
          accountId: opts.accountId,
          bucket: opts.bucket,
          key: item.r2Key,
          headers: {
            'content-type': meta.contentType,
            'cache-control': meta.cacheControl,
            'content-disposition': meta.contentDisposition,
          },
          body: buf,
          accessKeyId: opts.accessKeyId,
          secretAccessKey: opts.secretAccessKey,
        });
        res = await fetch(url, { method: 'PUT', headers, body: buf });
      } else {
        const encodedKey = item.r2Key.split('/').map(encodeURIComponent).join('/');
        const url = `https://api.cloudflare.com/client/v4/accounts/${encodeURIComponent(opts.accountId)}/r2/buckets/${encodeURIComponent(opts.bucket)}/objects/${encodedKey}`;
        res = await fetch(url, {
          method: 'PUT',
          headers: {
            Authorization: `Bearer ${opts.apiToken}`,
            'Content-Type': meta.contentType,
            'Cache-Control': meta.cacheControl,
            'Content-Disposition': meta.contentDisposition,
          },
          body: buf,
        });
      }
      if (res.ok) return;
      const errText = await res.text().catch(() => '');
      if (res.status === 429 || res.status >= 500) {
        if (attempt < maxRetries) {
          await new Promise((r) => setTimeout(r, 400 * Math.pow(2, attempt)));
          continue;
        }
      }
      throw new Error(`HTTP ${res.status} uploading ${item.r2Key}: ${errText.slice(0, 260)}`);
    } catch (err) {
      if (attempt < maxRetries) {
        await new Promise((r) => setTimeout(r, 400 * Math.pow(2, attempt)));
        continue;
      }
      throw err;
    }
  }
}

async function main() {
  const opts = parseArgs(process.argv.slice(2));
  const files = walkPdfFiles(PDFS_DIR, 'pdfs', opts.prefix);
  const totalBytes = files.reduce((acc, f) => acc + f.bytes, 0);

  console.log(
    `[r2-pdf-sync] Scanned public/pdfs/${opts.prefix ? ` (${opts.prefix})` : ''}: ${files.length.toLocaleString()} uploadable PDF/PPTX file(s) (${(totalBytes / (1024 * 1024)).toFixed(1)} MB) -> bucket "${opts.bucket}"`,
  );

  if (files.length === 0) {
    console.log('[r2-pdf-sync] Nothing to sync.');
    return;
  }

  const hasS3Auth = Boolean(opts.accountId && opts.accessKeyId && opts.secretAccessKey);
  const hasApiAuth = Boolean(opts.accountId && opts.apiToken);
  const authMode = hasS3Auth ? 's3' : hasApiAuth ? 'api' : null;

  if (!opts.dryRun && !authMode) {
    console.error('\n[r2-pdf-sync] Missing Cloudflare R2 credentials.');
    console.error('Set EITHER R2 S3 API keys (recommended, fastest):');
    console.error('  R2_ACCOUNT_ID=<cloudflare_account_id>');
    console.error('  R2_ACCESS_KEY_ID=<r2_s3_access_key_id>');
    console.error('  R2_SECRET_ACCESS_KEY=<r2_s3_secret_access_key>');
    console.error('  R2_BUCKET=hrh-media');
    console.error('OR a Cloudflare API token with R2 Object Write permission:');
    console.error('  R2_ACCOUNT_ID=<cloudflare_account_id>');
    console.error('  CLOUDFLARE_API_TOKEN=<api_token>');
    console.error('\nTip: Place them in a gitignored `.env.r2` file in the repo root, or pass `--dry-run` to preview.\n');
    process.exit(1);
  }

  const manifest = loadManifest();
  const manifestMatchesBucket = manifest.bucket === opts.bucket;
  const manifestFiles = manifestMatchesBucket ? manifest.files : {};

  let remoteMap = null;
  if (opts.verifyRemote) {
    if (authMode !== 's3') {
      throw new Error('--verify-remote requires R2 S3 credentials (R2_ACCESS_KEY_ID + R2_SECRET_ACCESS_KEY).');
    }
    console.log('[r2-pdf-sync] Listing remote R2 PDF objects to reconcile ETags...');
    remoteMap = await listRemoteR2ObjectsS3(opts);
    console.log(`[r2-pdf-sync] Found ${remoteMap.size.toLocaleString()} existing PDF object(s) in R2.`);
  }

function cleanSyncedLocalPdfs(items) {
  let removed = 0;
  let freedBytes = 0;
  const touchedDirs = new Set();

  for (const item of items) {
    try {
      if (fs.existsSync(item.fullPath)) {
        fs.unlinkSync(item.fullPath);
        removed++;
        freedBytes += item.bytes || 0;
        touchedDirs.add(path.dirname(item.fullPath));
      }
    } catch (err) {
      console.warn(`[r2-pdf-sync] Could not remove local PDF ${item.relPath}: ${err.message}`);
    }
  }

  // Prune empty subdirectories inside public/pdfs/ (never remove public/pdfs/ itself)
  const resolvedRoot = path.resolve(PDFS_DIR);
  const sortedDirs = [...touchedDirs].sort((a, b) => b.length - a.length);
  for (const dir of sortedDirs) {
    let curr = path.resolve(dir);
    while (curr !== resolvedRoot && curr.startsWith(resolvedRoot + path.sep)) {
      try {
        if (fs.existsSync(curr) && fs.readdirSync(curr).length === 0) {
          fs.rmdirSync(curr);
          curr = path.dirname(curr);
        } else {
          break;
        }
      } catch {
        break;
      }
    }
  }

  console.log(
    `[r2-pdf-sync] Cleaned ${removed.toLocaleString()} local PDF(s) from public/pdfs/ (${(freedBytes / (1024 * 1024)).toFixed(1)} MB freed).`,
  );
}

  const toUpload = [];
  const syncedLocalFiles = [];
  let skippedUnchanged = 0;

  for (const item of files) {
    const prev = manifestFiles[item.r2Key];
    if (
      !opts.force &&
      !remoteMap &&
      prev &&
      prev.bytes === item.bytes &&
      prev.mtimeMs === item.mtimeMs
    ) {
      skippedUnchanged++;
      syncedLocalFiles.push(item);
      continue;
    }
    const { sha256, md5 } = hashFile(item.fullPath);
    item.sha256 = sha256;
    item.md5 = md5;

    if (!opts.force) {
      if (remoteMap) {
        const remote = remoteMap.get(item.r2Key);
        if (remote && remote.etag === md5 && remote.size === item.bytes) {
          manifestFiles[item.r2Key] = {
            sha256,
            md5,
            bytes: item.bytes,
            mtimeMs: item.mtimeMs,
            uploadedAt: prev?.uploadedAt || new Date().toISOString(),
          };
          skippedUnchanged++;
          syncedLocalFiles.push(item);
          continue;
        }
      } else if (prev && prev.sha256 === sha256 && prev.bytes === item.bytes) {
        manifestFiles[item.r2Key] = { ...prev, mtimeMs: item.mtimeMs };
        skippedUnchanged++;
        syncedLocalFiles.push(item);
        continue;
      }
    }
    toUpload.push(item);
  }

  const uploadBytes = toUpload.reduce((acc, f) => acc + f.bytes, 0);
  console.log(
    `[r2-pdf-sync] Delta plan: ${toUpload.length.toLocaleString()} to upload (${(uploadBytes / (1024 * 1024)).toFixed(1)} MB), ${skippedUnchanged.toLocaleString()} unchanged/skipped.`,
  );

  if (opts.dryRun) {
    if (toUpload.length > 0) {
      console.log('[r2-pdf-sync] Dry-run sample (first 10 keys):');
      for (const item of toUpload.slice(0, 10)) {
        const meta = getAssetMeta(item.relPath);
        console.log(`  PUT ${item.r2Key} (${(item.bytes / (1024 * 1024)).toFixed(2)} MB, ${meta.contentType})`);
      }
    }
    if (opts.cleanAfterSync) {
      console.log(
        `[r2-pdf-sync] Dry-run: --clean-after-sync would remove ${files.length.toLocaleString()} local PDF(s) from public/pdfs/ after sync.`,
      );
    }
    console.log('[r2-pdf-sync] Dry-run complete (no network requests sent).');
    return;
  }

  if (toUpload.length === 0) {
    if (remoteMap) {
      saveManifest({ version: 1, bucket: opts.bucket, updatedAt: new Date().toISOString(), files: manifestFiles });
    }
    console.log('[r2-pdf-sync] All PDF assets are already up to date in R2.');
    if (opts.cleanAfterSync && syncedLocalFiles.length > 0) {
      cleanSyncedLocalPdfs(syncedLocalFiles);
    }
    return;
  }

  console.log(
    `[r2-pdf-sync] Starting upload via ${authMode.toUpperCase()} API (concurrency=${opts.concurrency})...`,
  );

  let nextIdx = 0;
  let completed = 0;
  let failed = 0;
  const errors = [];
  const startTime = Date.now();

  const worker = async () => {
    while (true) {
      const idx = nextIdx++;
      if (idx >= toUpload.length) return;
      const item = toUpload[idx];
      const buf = fs.readFileSync(item.fullPath);
      try {
        await uploadOneObject(opts, authMode, item, buf, getAssetMeta(item.relPath));
        manifestFiles[item.r2Key] = {
          sha256: item.sha256,
          md5: item.md5,
          bytes: item.bytes,
          mtimeMs: item.mtimeMs,
          uploadedAt: new Date().toISOString(),
        };
        syncedLocalFiles.push(item);
        completed++;
        if (completed % 25 === 0 || completed === toUpload.length) {
          const elapsedSec = Math.max(0.1, (Date.now() - startTime) / 1000);
          const rate = (completed / elapsedSec).toFixed(1);
          console.log(
            `[r2-pdf-sync] Progress: ${completed.toLocaleString()} / ${toUpload.length.toLocaleString()} (${((completed / toUpload.length) * 100).toFixed(1)}%) — ${rate} files/s`,
          );
        }
        // Checkpoint manifest every 50 uploads so interrupted runs resume cleanly
        if (completed % 50 === 0) {
          saveManifest({
            version: 1,
            bucket: opts.bucket,
            updatedAt: new Date().toISOString(),
            files: manifestFiles,
          });
        }
      } catch (err) {
        failed++;
        errors.push({ key: item.r2Key, message: err.message });
        console.error(`[r2-pdf-sync] FAILED ${item.r2Key}: ${err.message}`);
      }
    }
  };

  await Promise.all(Array.from({ length: Math.min(opts.concurrency, toUpload.length) }, () => worker()));

  saveManifest({
    version: 1,
    bucket: opts.bucket,
    updatedAt: new Date().toISOString(),
    files: manifestFiles,
  });

  const elapsedSec = ((Date.now() - startTime) / 1000).toFixed(1);
  console.log(
    `[r2-pdf-sync] Finished in ${elapsedSec}s: ${completed.toLocaleString()} uploaded, ${skippedUnchanged.toLocaleString()} skipped, ${failed} failed.`,
  );

  if (opts.cleanAfterSync && syncedLocalFiles.length > 0) {
    cleanSyncedLocalPdfs(syncedLocalFiles);
  }

  if (failed > 0) {
    console.error('[r2-pdf-sync] Sample errors:', errors.slice(0, 5));
    process.exit(1);
  }
}

main().catch((err) => {
  console.error('[r2-pdf-sync] Fatal error:', err.message || err);
  process.exit(1);
});
