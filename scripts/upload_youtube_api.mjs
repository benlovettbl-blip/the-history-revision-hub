#!/usr/bin/env node
/**
 * scripts/upload_youtube_api.mjs
 *
 * Official zero-dependency YouTube Data API v3 uploader for HistoryStep.
 * Credentials stay strictly local in gitignored `.youtube_oauth/`.
 *
 * Usage:
 *   node scripts/upload_youtube_api.mjs --auth
 *   node scripts/upload_youtube_api.mjs --list-playlists
 *   node scripts/upload_youtube_api.mjs --list-videos
 *   node scripts/upload_youtube_api.mjs --analytics [--days 28]
 *   node scripts/upload_youtube_api.mjs --get-video <videoId>
 *   node scripts/upload_youtube_api.mjs --update-metadata <videoId> [--title "..."] [--description-file path] [--dry-run]
 *   node scripts/upload_youtube_api.mjs --set-thumbnail <videoId> <imagePath>
 *   node scripts/upload_youtube_api.mjs --set-privacy <videoId> <public|unlisted|private>
 *   node scripts/upload_youtube_api.mjs --set-schedule <videoId> <YYYY-MM-DDTHH:MM:SSZ>
 *   node scripts/upload_youtube_api.mjs --list-captions <videoId>
 *   node scripts/upload_youtube_api.mjs --upload-captions <videoId> <srtPath> [--language en-GB] [--name "English (UK)"]
 *   node scripts/upload_youtube_api.mjs --upload-lesson <unit_id> <lessonFolder> [--start-date YYYY-MM-DD] [--time 16:00] [--privacy scheduled|unlisted|private] [--dry-run]
 *   node scripts/upload_youtube_api.mjs --upload-kt <UPLOAD_METADATA.json> [--privacy public|scheduled|unlisted|private] [--publish-at YYYY-MM-DDTHH:MM:SSZ] [--dry-run]
 *   node scripts/upload_youtube_api.mjs --upload-v4-shorts [--ids=id1,id2] [--schedule-dates=YYYY-MM-DD,...] [--time=16:00] [--privacy=scheduled] [--dry-run]
 *   node scripts/upload_youtube_api.mjs --upload-rapid-maps --unit=<unit_id> --lessons=lesson_2_4,... --schedule-dates=YYYY-MM-DD,... [--time=16:00] [--privacy=scheduled] [--allow-protected] [--dry-run]
 */

import fs from 'node:fs';
import path from 'node:path';
import http from 'node:http';
import { exec } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { SHORTS_CATALOG } from './youtube_shorts_v4_catalog.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const OAUTH_DIR = path.join(ROOT, '.youtube_oauth');
const CLIENT_SECRET_PATH = path.join(OAUTH_DIR, 'client_secret.json');
const TOKEN_PATH = path.join(OAUTH_DIR, 'token.json');
const AMAZON_BOOKS_PATH = path.join(ROOT, 'data', 'amazon_books_catalog.json');

function loadAmazonBooksCatalog() {
  try {
    if (!fs.existsSync(AMAZON_BOOKS_PATH)) return {};
    const parsed = JSON.parse(fs.readFileSync(AMAZON_BOOKS_PATH, 'utf8'));
    return parsed && typeof parsed.books === 'object' ? parsed.books : {};
  } catch {
    return {};
  }
}

function getLiveAmazonBook(unitId) {
  const books = loadAmazonBooksCatalog();
  const entry = books[unitId];
  return entry && entry.status === 'live' && entry.url ? entry : null;
}

function buildAmazonDescriptionUpdates(video, books) {
  const videoId = video.id;
  const title = String(video.snippet?.title || '');
  const origDesc = String(video.snippet?.description || '');
  const haystack = `${title}\n${origDesc}`.toLowerCase();

  let nextDesc = origDesc
    .replace(/https?:\/\/(?:www\.)?historyrevisionhub\.co\.uk/gi, 'https://historystep.co.uk')
    .replace(/#TheHistoryRevisionHub\b/gi, '#HistoryStep')
    .replace(/(#HistoryStep)(?:\s+#HistoryStep)+/gi, '$1')
    .replace(/\bprintable workbooks\b/gi, 'interactive studio audio & quizzes')
    .replace(/\bprintable booklets\b/gi, 'interactive studio audio & quizzes')
    .replace(/\bprintable packs\b/gi, 'interactive studio audio & quizzes');

  let matchedBook = null;
  for (const book of Object.values(books)) {
    if (!book || book.status !== 'live' || !book.url) continue;
    const idHit = Array.isArray(book.videoIds) && book.videoIds.includes(videoId);
    const kwHit =
      Array.isArray(book.matchKeywords) &&
      book.matchKeywords.some((kw) => kw && haystack.includes(String(kw).toLowerCase()));
    if (idHit || kwHit) {
      matchedBook = book;
      break;
    }
  }

  let addedAmazonLink = false;
  let removedAmazonLine = false;
  if (matchedBook && !nextDesc.includes(matchedBook.url)) {
    const bridgeLine = `📘 Matching A4 1-Min Knowledge & Blurt Revision Book (Amazon UK): ${matchedBook.url}`;
    nextDesc = `${bridgeLine}\n\n${nextDesc.trimStart()}`;
    addedAmazonLink = true;
  } else if (!matchedBook) {
    const beforeLines = nextDesc.split(/\r?\n/);
    const afterLines = beforeLines.filter(
      (line) => !/amazon\.co\.uk|Matching A4 1-Min Knowledge & Blurt|Amazon UK Revision Books/i.test(line)
    );
    if (afterLines.length !== beforeLines.length) {
      removedAmazonLine = true;
      nextDesc = afterLines.join('\n');
    }
  }

  nextDesc = nextDesc.replace(/\n{3,}/g, '\n\n').trim();
  const changed = nextDesc !== origDesc.trim();
  return { changed, addedAmazonLink, removedAmazonLine, matchedBook, nextDesc };
}
const REDIRECT_URI = 'http://127.0.0.1:3456/oauth2callback';
const SCOPES = [
  'https://www.googleapis.com/auth/youtube',
  'https://www.googleapis.com/auth/youtube.force-ssl',
  'https://www.googleapis.com/auth/yt-analytics.readonly',
].join(' ');

function parseArgs(argv) {
  const flags = {};
  const positional = [];
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a.startsWith('--')) {
      const eqIdx = a.indexOf('=');
      if (eqIdx !== -1) {
        const key = a.slice(2, eqIdx);
        flags[key] = a.slice(eqIdx + 1);
      } else {
        const key = a.slice(2);
        const next = argv[i + 1];
        if (!next || next.startsWith('--')) {
          flags[key] = true;
        } else {
          flags[key] = next;
          i++;
        }
      }
    } else {
      positional.push(a);
    }
  }
  return { flags, positional };
}

function loadClientConfig() {
  if (!fs.existsSync(CLIENT_SECRET_PATH)) {
    throw new Error(
      `Missing ${CLIENT_SECRET_PATH}.\nFollow exports/youtube/YOUTUBE_API_SETUP.md to download your free Desktop OAuth client_secret.json from Google Cloud Console.`
    );
  }
  const raw = JSON.parse(fs.readFileSync(CLIENT_SECRET_PATH, 'utf8'));
  const cfg = raw.installed || raw.web;
  if (!cfg?.client_id || !cfg?.client_secret) {
    throw new Error(`Invalid client_secret.json format (expected "installed" or "web" credentials).`);
  }
  return cfg;
}

function openBrowser(url) {
  const cmd = process.platform === 'win32' ? `start "" "${url}"` : process.platform === 'darwin' ? `open "${url}"` : `xdg-open "${url}"`;
  exec(cmd, () => {});
}

async function runAuthFlow() {
  const cfg = loadClientConfig();
  fs.mkdirSync(OAUTH_DIR, { recursive: true });

  const authUrl = new URL('https://accounts.google.com/o/oauth2/v2/auth');
  authUrl.searchParams.set('client_id', cfg.client_id);
  authUrl.searchParams.set('redirect_uri', REDIRECT_URI);
  authUrl.searchParams.set('response_type', 'code');
  authUrl.searchParams.set('scope', SCOPES);
  authUrl.searchParams.set('access_type', 'offline');
  authUrl.searchParams.set('prompt', 'consent');

  console.log('\n🔐 Opening Google OAuth sign-in in your browser...');
  console.log('   If it does not open automatically, paste this URL:\n');
  console.log(`   ${authUrl.toString()}\n`);

  const code = await new Promise((resolve, reject) => {
    const server = http.createServer((req, res) => {
      const u = new URL(req.url, REDIRECT_URI);
      if (u.pathname !== '/oauth2callback') {
        res.writeHead(404);
        res.end('Not found');
        return;
      }
      const err = u.searchParams.get('error');
      const authCode = u.searchParams.get('code');
      if (err || !authCode) {
        res.writeHead(400, { 'Content-Type': 'text/html' });
        res.end(`<h2>Auth failed: ${err || 'missing code'}</h2>`);
        server.close();
        reject(new Error(`OAuth error: ${err || 'missing code'}`));
        return;
      }
      res.writeHead(200, { 'Content-Type': 'text/html' });
      res.end('<h2>✅ Connected to YouTube Data API v3! You can close this tab.</h2>');
      server.close();
      resolve(authCode);
    });
    server.listen(3456, '127.0.0.1', () => openBrowser(authUrl.toString()));
  });

  const tokenRes = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      code,
      client_id: cfg.client_id,
      client_secret: cfg.client_secret,
      redirect_uri: REDIRECT_URI,
      grant_type: 'authorization_code',
    }),
  });
  const tokenData = await tokenRes.json();
  if (!tokenRes.ok || !tokenData.access_token) {
    throw new Error(`Token exchange failed: ${JSON.stringify(tokenData)}`);
  }
  tokenData.expiry_date = Date.now() + (tokenData.expires_in || 3500) * 1000;
  fs.writeFileSync(TOKEN_PATH, JSON.stringify(tokenData, null, 2), 'utf8');
  console.log(`✅ Saved YouTube OAuth token to ${TOKEN_PATH}`);
}

async function getAccessToken() {
  const cfg = loadClientConfig();
  if (!fs.existsSync(TOKEN_PATH)) {
    throw new Error(`Not signed in yet. Run: node scripts/upload_youtube_api.mjs --auth`);
  }
  const token = JSON.parse(fs.readFileSync(TOKEN_PATH, 'utf8'));
  if (token.access_token && token.expiry_date && Date.now() < token.expiry_date - 60_000) {
    return token.access_token;
  }
  if (!token.refresh_token) {
    throw new Error(`Missing refresh_token. Re-run: node scripts/upload_youtube_api.mjs --auth`);
  }
  const res = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      client_id: cfg.client_id,
      client_secret: cfg.client_secret,
      refresh_token: token.refresh_token,
      grant_type: 'refresh_token',
    }),
  });
  const fresh = await res.json();
  if (!res.ok || !fresh.access_token) {
    throw new Error(`Token refresh failed: ${JSON.stringify(fresh)}`);
  }
  const updated = {
    ...token,
    access_token: fresh.access_token,
    expiry_date: Date.now() + (fresh.expires_in || 3500) * 1000,
  };
  fs.writeFileSync(TOKEN_PATH, JSON.stringify(updated, null, 2), 'utf8');
  return updated.access_token;
}

async function listPlaylists(accessToken) {
  const res = await fetch(
    'https://www.googleapis.com/youtube/v3/playlists?part=snippet&mine=true&maxResults=50',
    { headers: { Authorization: `Bearer ${accessToken}` } }
  );
  const data = await res.json();
  if (!res.ok) throw new Error(`Failed to list playlists: ${JSON.stringify(data)}`);
  return data.items || [];
}

async function ensurePlaylist(accessToken, title, cache) {
  if (!title) return null;
  if (cache.has(title)) return cache.get(title);
  const res = await fetch('https://www.googleapis.com/youtube/v3/playlists?part=snippet,status', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      snippet: { title, description: `${title} — HistoryStep` },
      status: { privacyStatus: 'public' },
    }),
  });
  const created = await res.json();
  if (!res.ok) throw new Error(`Failed to create playlist "${title}": ${JSON.stringify(created)}`);
  cache.set(title, created.id);
  return created.id;
}

async function addVideoToPlaylist(accessToken, playlistId, videoId) {
  const res = await fetch('https://www.googleapis.com/youtube/v3/playlistItems?part=snippet', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      snippet: {
        playlistId,
        resourceId: { kind: 'youtube#video', videoId },
      },
    }),
  });
  const data = await res.json();
  if (!res.ok) {
    if (res.status === 409) return data; // already in playlist
    throw new Error(`Failed to add ${videoId} to playlist ${playlistId}: ${JSON.stringify(data)}`);
  }
  return data;
}

async function listChannelVideos(accessToken, maxResults = 50) {
  const chRes = await fetch(
    'https://www.googleapis.com/youtube/v3/channels?part=contentDetails&mine=true',
    { headers: { Authorization: `Bearer ${accessToken}` } }
  );
  const chData = await resJsonOrThrow(chRes, 'Failed to load channel uploads playlist');
  if (!chData.items?.length) {
    throw new Error(`Failed to load channel uploads playlist: ${JSON.stringify(chData)}`);
  }
  const uploadsId = chData.items[0].contentDetails.relatedPlaylists.uploads;
  const items = [];
  let pageToken = '';
  while (items.length < maxResults) {
    const pageLimit = Math.min(50, maxResults - items.length);
    const url = `https://www.googleapis.com/youtube/v3/playlistItems?part=snippet,status,contentDetails&playlistId=${encodeURIComponent(uploadsId)}&maxResults=${pageLimit}${pageToken ? `&pageToken=${encodeURIComponent(pageToken)}` : ''}`;
    const plRes = await fetch(url, { headers: { Authorization: `Bearer ${accessToken}` } });
    const plData = await plRes.json();
    if (!plRes.ok) throw new Error(`Failed to list uploads: ${JSON.stringify(plData)}`);
    items.push(...(plData.items || []));
    pageToken = plData.nextPageToken || '';
    if (!pageToken) break;
  }
  return items;
}

async function resJsonOrThrow(res, label) {
  const data = await res.json();
  if (!res.ok) throw new Error(`${label}: ${JSON.stringify(data)}`);
  return data;
}

async function getVideoDetails(accessToken, videoId) {
  const res = await fetch(
    `https://www.googleapis.com/youtube/v3/videos?part=snippet,status,contentDetails&id=${encodeURIComponent(videoId)}`,
    { headers: { Authorization: `Bearer ${accessToken}` } }
  );
  const data = await res.json();
  if (!res.ok || !data.items?.length) {
    throw new Error(`Video ${videoId} not found: ${JSON.stringify(data)}`);
  }
  return data.items[0];
}

async function updateVideoMetadata(accessToken, videoId, { title, description, categoryId, dryRun = false }) {
  const current = await getVideoDetails(accessToken, videoId);
  const nextSnippet = {
    ...current.snippet,
    title: title ? title.slice(0, 100) : current.snippet.title,
    description: description !== undefined ? description : current.snippet.description,
    categoryId: categoryId || current.snippet.categoryId || '27',
  };
  delete nextSnippet.localized;

  if (dryRun) {
    console.log(`\n[DRY RUN] Would update https://youtu.be/${videoId}`);
    console.log(`  Old title: ${current.snippet.title}`);
    console.log(`  New title: ${nextSnippet.title}`);
    console.log(`  Category:  ${current.snippet.categoryId} -> ${nextSnippet.categoryId}`);
    console.log(`  Description length: ${current.snippet.description.length} -> ${nextSnippet.description.length} chars`);
    return current;
  }

  const res = await fetch(
    'https://www.googleapis.com/youtube/v3/videos?part=snippet',
    {
      method: 'PUT',
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': 'application/json; charset=UTF-8',
      },
      body: JSON.stringify({ id: videoId, snippet: nextSnippet }),
    }
  );
  const updated = await res.json();
  if (!res.ok) throw new Error(`Failed to update ${videoId}: ${JSON.stringify(updated)}`);
  console.log(`✅ Updated https://youtu.be/${videoId} -> "${updated.snippet.title}"`);
  return updated;
}

async function setVideoPrivacy(accessToken, videoId, privacyStatus) {
  if (!['public', 'unlisted', 'private'].includes(privacyStatus)) {
    throw new Error(`Invalid privacyStatus "${privacyStatus}". Expected public, unlisted, or private.`);
  }
  const current = await getVideoDetails(accessToken, videoId);
  const nextStatus = {
    privacyStatus,
    selfDeclaredMadeForKids: false,
  };
  if (current.status?.embeddable !== undefined) nextStatus.embeddable = current.status.embeddable;
  if (current.status?.license !== undefined) nextStatus.license = current.status.license;

  const res = await fetch(
    'https://www.googleapis.com/youtube/v3/videos?part=status',
    {
      method: 'PUT',
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': 'application/json; charset=UTF-8',
      },
      body: JSON.stringify({ id: videoId, status: nextStatus }),
    }
  );
  const updated = await res.json();
  if (!res.ok) throw new Error(`Failed to set privacy for ${videoId}: ${JSON.stringify(updated)}`);
  console.log(`✅ Updated privacy for https://youtu.be/${videoId} -> ${updated.status?.privacyStatus}`);
  return updated;
}

async function setVideoSchedule(accessToken, videoId, publishAtIso) {
  if (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d+)?Z$/.test(publishAtIso)) {
    throw new Error(`Invalid ISO UTC timestamp "${publishAtIso}". Expected YYYY-MM-DDTHH:MM:SSZ.`);
  }
  const current = await getVideoDetails(accessToken, videoId);
  const nextStatus = {
    privacyStatus: 'private',
    publishAt: publishAtIso,
    selfDeclaredMadeForKids: false,
  };
  if (current.status?.embeddable !== undefined) nextStatus.embeddable = current.status.embeddable;
  if (current.status?.license !== undefined) nextStatus.license = current.status.license;

  const res = await fetch(
    'https://www.googleapis.com/youtube/v3/videos?part=status',
    {
      method: 'PUT',
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': 'application/json; charset=UTF-8',
      },
      body: JSON.stringify({ id: videoId, status: nextStatus }),
    }
  );
  const updated = await res.json();
  if (!res.ok) throw new Error(`Failed to set schedule for ${videoId}: ${JSON.stringify(updated)}`);
  console.log(`✅ Rescheduled https://youtu.be/${videoId} -> ${updated.status?.publishAt} (${updated.status?.privacyStatus})`);
  return updated;
}

async function removeVideoFromAllPlaylists(accessToken, videoId) {
  const playlists = await listPlaylists(accessToken);
  let removedCount = 0;
  for (const pl of playlists) {
    const res = await fetch(
      `https://www.googleapis.com/youtube/v3/playlistItems?part=id,snippet&playlistId=${encodeURIComponent(pl.id)}&videoId=${encodeURIComponent(videoId)}&maxResults=50`,
      { headers: { Authorization: `Bearer ${accessToken}` } }
    );
    const data = await res.json();
    if (!res.ok) {
      throw new Error(`Failed to scan playlist ${pl.id} for ${videoId}: ${JSON.stringify(data)}`);
    }
    for (const item of data.items || []) {
      const delRes = await fetch(
        `https://www.googleapis.com/youtube/v3/playlistItems?id=${encodeURIComponent(item.id)}`,
        { method: 'DELETE', headers: { Authorization: `Bearer ${accessToken}` } }
      );
      if (!delRes.ok) {
        const errText = await delRes.text();
        throw new Error(`Failed to delete playlistItem ${item.id}: ${errText}`);
      }
      removedCount++;
      console.log(`🧹 Removed ${videoId} from playlist "${pl.snippet?.title}" (item ${item.id})`);
    }
  }
  return removedCount;
}

async function archiveReplacedVideo(accessToken, videoId) {
  const removed = await removeVideoFromAllPlaylists(accessToken, videoId);
  const current = await getVideoDetails(accessToken, videoId);
  const curTitle = String(current.snippet?.title || '');
  const prefix = '[ARCHIVED — REPLACED] ';
  if (!curTitle.startsWith(prefix)) {
    const nextTitle = (prefix + curTitle).slice(0, 100);
    await updateVideoMetadata(accessToken, videoId, { title: nextTitle });
  }
  if (current.status?.privacyStatus !== 'private') {
    await setVideoPrivacy(accessToken, videoId, 'private');
  } else {
    console.log(`ℹ️  https://youtu.be/${videoId} is already private.`);
  }
  console.log(`📦 Archived replaced video ${videoId} (removed from ${removed} playlist(s), prefixed title, set private).`);
}

async function listCaptions(accessToken, videoId) {
  const res = await fetch(
    `https://www.googleapis.com/youtube/v3/captions?part=snippet&videoId=${encodeURIComponent(videoId)}`,
    { headers: { Authorization: `Bearer ${accessToken}` } }
  );
  const data = await res.json();
  if (!res.ok) throw new Error(`Failed to list captions for ${videoId}: ${JSON.stringify(data)}`);
  return data.items || [];
}

async function uploadCaptionTrack(
  accessToken,
  { videoId, srtPath, language = 'en-GB', name = 'English (UK)', isDraft = false }
) {
  const abs = path.resolve(srtPath);
  if (!fs.existsSync(abs)) throw new Error(`Caption file not found: ${abs}`);
  const srtBuf = fs.readFileSync(abs);

  const existingTracks = await listCaptions(accessToken, videoId);
  const existing = existingTracks.find(
    (t) =>
      t.snippet?.trackKind !== 'ASR' &&
      t.snippet?.language === language &&
      String(t.snippet?.name || '') === String(name)
  );

  const payload = existing
    ? { id: existing.id, snippet: { videoId, language, name, isDraft } }
    : { snippet: { videoId, language, name, isDraft } };

  const boundary = `----HRHCaptionBoundary${Date.now()}`;
  const part1 = Buffer.from(
    `--${boundary}\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n${JSON.stringify(payload)}\r\n` +
      `--${boundary}\r\nContent-Type: application/octet-stream\r\n\r\n`,
    'utf8'
  );
  const part3 = Buffer.from(`\r\n--${boundary}--\r\n`, 'utf8');
  const body = Buffer.concat([part1, srtBuf, part3]);

  const res = await fetch(
    'https://www.googleapis.com/upload/youtube/v3/captions?part=snippet&uploadType=multipart',
    {
      method: existing ? 'PUT' : 'POST',
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': `multipart/related; boundary=${boundary}`,
        'Content-Length': String(body.length),
      },
      body,
    }
  );
  const data = await res.json();
  if (!res.ok) throw new Error(`Caption upload failed for ${videoId}: ${JSON.stringify(data)}`);
  console.log(`💬 Uploaded captions (${language} "${name}") to ${videoId}: ${path.basename(abs)} (captionId=${data.id})`);
  return data;
}

async function setThumbnail(accessToken, videoId, imagePath) {
  const abs = path.resolve(imagePath);
  if (!fs.existsSync(abs)) throw new Error(`Thumbnail file not found: ${abs}`);
  const ext = path.extname(abs).toLowerCase();
  const mime = ext === '.jpg' || ext === '.jpeg' ? 'image/jpeg' : 'image/png';
  const buf = fs.readFileSync(abs);

  let data = null;
  for (let attempt = 1; attempt <= 3; attempt++) {
    const res = await fetch(
      `https://www.googleapis.com/upload/youtube/v3/thumbnails/set?videoId=${encodeURIComponent(videoId)}&uploadType=media`,
      {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${accessToken}`,
          'Content-Type': mime,
          'Content-Length': String(buf.length),
        },
        body: buf,
      }
    );
    data = await res.json();
    if (res.ok) {
      console.log(`🖼️  Uploaded custom thumbnail to ${videoId}: ${path.basename(abs)}`);
      return data;
    }
    if (res.status === 403 && attempt < 3) {
      await new Promise((r) => setTimeout(r, 3500));
      continue;
    }
    throw new Error(`Thumbnail upload failed for ${videoId}: ${JSON.stringify(data)}`);
  }
  return data;
}

async function uploadVideoResumable(accessToken, { filePath, title, description, tags, privacy, publishAt }) {
  const abs = path.resolve(filePath);
  if (!fs.existsSync(abs)) throw new Error(`Video file not found: ${abs}`);
  const stat = fs.statSync(abs);

  const status = {
    privacyStatus: privacy === 'scheduled' ? 'private' : privacy,
    selfDeclaredMadeForKids: false,
  };
  if (privacy === 'scheduled' && publishAt) {
    status.publishAt = publishAt;
  }

  const metadata = {
    snippet: {
      title: title.slice(0, 100),
      description,
      categoryId: '27', // Education
      defaultLanguage: 'en-GB',
      ...(Array.isArray(tags) && tags.length ? { tags } : {}),
    },
    status,
  };

  // Step 1: Initiate resumable upload session
  const initRes = await fetch(
    'https://www.googleapis.com/upload/youtube/v3/videos?uploadType=resumable&part=snippet,status',
    {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': 'application/json; charset=UTF-8',
        'X-Upload-Content-Length': String(stat.size),
        'X-Upload-Content-Type': 'video/mp4',
      },
      body: JSON.stringify(metadata),
    }
  );
  if (!initRes.ok) {
    const errText = await initRes.text();
    throw new Error(`Resumable init failed (${initRes.status}): ${errText}`);
  }
  const uploadUrl = initRes.headers.get('location');
  if (!uploadUrl) throw new Error('Missing resumable upload location header.');

  // Step 2: Upload MP4 bytes
  const videoBuf = fs.readFileSync(abs);
  const putRes = await fetch(uploadUrl, {
    method: 'PUT',
    headers: {
      'Content-Type': 'video/mp4',
      'Content-Length': String(videoBuf.length),
    },
    body: videoBuf,
  });
  const videoData = await putRes.json();
  if (!putRes.ok || !videoData.id) {
    throw new Error(`Video upload failed (${putRes.status}): ${JSON.stringify(videoData)}`);
  }
  console.log(`✅ Uploaded: ${title} -> https://youtu.be/${videoData.id}${publishAt ? ` (Scheduled ${publishAt})` : ` (${status.privacyStatus})`}`);
  return videoData;
}

function parseUploadGuide(guidePath) {
  const md = fs.readFileSync(guidePath, 'utf8');
  const blocks = md.split(/\n---\n/);
  const items = [];
  for (const block of blocks) {
    const fileMatch = block.match(/\*\*File:\*\*\s*`([^`]+)`/);
    if (!fileMatch) continue;
    const thumbMatch = block.match(/\*\*Thumbnail:\*\*\s*`([^`]+)`/);
    const captionsMatch = block.match(/\*\*Captions \(\.SRT\):\*\*\s*`([^`]+)`/);
    const playlistMatch = block.match(/\*\*Playlist:\*\*\s*`([^`]+)`/);
    const titleMatch = block.match(/\*\*Title:\*\*\s*\r?\n```text\r?\n([\s\S]*?)\r?\n```/);
    const descMatch = block.match(/\*\*(?:Description|Caption \/ Description):\*\*\s*\r?\n```text\r?\n([\s\S]*?)\r?\n```/);
    const isShort = /Short #/i.test(block);
    items.push({
      kind: isShort ? 'short' : 'quick_story',
      file: fileMatch[1].trim(),
      thumbnail: thumbMatch ? thumbMatch[1].trim() : null,
      captions: captionsMatch ? captionsMatch[1].trim() : null,
      playlist: playlistMatch ? playlistMatch[1].trim() : null,
      title: titleMatch ? titleMatch[1].trim() : fileMatch[1].trim(),
      description: descMatch ? descMatch[1].trim() : '',
    });
  }
  return items;
}

function buildIsoSchedule(startDateStr, dayOffset, timeStr) {
  const [y, m, d] = startDateStr.split('-').map(Number);
  const [hh, mm] = (timeStr || '16:00').split(':').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d + dayOffset, hh, mm, 0));
  return dt.toISOString();
}

async function fetchChannelAnalytics(accessToken, days = 28) {
  // 1. Channel overview via Data API v3
  const chRes = await fetch(
    'https://www.googleapis.com/youtube/v3/channels?part=snippet,statistics,contentDetails&mine=true',
    { headers: { Authorization: `Bearer ${accessToken}` } }
  );
  const chData = await chRes.json();
  if (!chRes.ok || !chData.items?.length) {
    throw new Error(`Failed to fetch channel info: ${JSON.stringify(chData)}`);
  }
  const ch = chData.items[0];
  const uploadsId = ch.contentDetails.relatedPlaylists.uploads;

  // 2. Fetch all uploaded videos (up to 100) + full stats/status/duration
  const videoIds = [];
  let pageToken = '';
  while (videoIds.length < 100) {
    const url = `https://www.googleapis.com/youtube/v3/playlistItems?part=contentDetails&playlistId=${encodeURIComponent(uploadsId)}&maxResults=50${pageToken ? `&pageToken=${pageToken}` : ''}`;
    const plRes = await fetch(url, { headers: { Authorization: `Bearer ${accessToken}` } });
    const plData = await plRes.json();
    if (!plRes.ok) break;
    for (const item of plData.items || []) {
      if (item.contentDetails?.videoId) videoIds.push(item.contentDetails.videoId);
    }
    pageToken = plData.nextPageToken || '';
    if (!pageToken) break;
  }

  const videoMap = new Map();
  for (let i = 0; i < videoIds.length; i += 50) {
    const chunk = videoIds.slice(i, i + 50);
    const vRes = await fetch(
      `https://www.googleapis.com/youtube/v3/videos?part=snippet,statistics,status,contentDetails&id=${chunk.join(',')}`,
      { headers: { Authorization: `Bearer ${accessToken}` } }
    );
    const vData = await vRes.json();
    if (vRes.ok) {
      for (const v of vData.items || []) videoMap.set(v.id, v);
    }
  }

  console.log(`\n📊 Channel: ${ch.snippet.title} (${ch.snippet.customUrl || ch.id})`);
  console.log(`   Subscribers: ${ch.statistics.subscriberCount} | Total Views: ${ch.statistics.viewCount} | Public Videos: ${ch.statistics.videoCount} (Total uploads incl. scheduled/private: ${videoMap.size})`);

  const allVids = [...videoMap.values()];
  const pubVids = allVids.filter((v) => v.status?.privacyStatus === 'public');
  const schedVids = allVids.filter((v) => v.status?.publishAt).sort((a, b) => a.status.publishAt.localeCompare(b.status.publishAt));
  console.log(`   Breakdown: ${pubVids.length} public | ${schedVids.length} scheduled | ${allVids.length - pubVids.length - schedVids.length} private/unlisted`);

  console.log(`\n🎬 Public Videos by Views (Data API v3):`);
  const sortedPub = [...pubVids].sort((a, b) => Number(b.statistics?.viewCount || 0) - Number(a.statistics?.viewCount || 0));
  for (const v of sortedPub) {
    const views = Number(v.statistics?.viewCount || 0);
    const likes = Number(v.statistics?.likeCount || 0);
    const dur = v.contentDetails?.duration || '?';
    const pubDate = (v.snippet?.publishedAt || '').slice(0, 10);
    console.log(`   ${String(views).padStart(5)} views | ${String(likes).padStart(3)} likes | ${dur.padEnd(9)} | ${pubDate} | [${v.id}] ${v.snippet.title}`);
  }

  if (schedVids.length) {
    console.log(`\n📅 Scheduled Queue (${schedVids.length} upcoming):`);
    for (const v of schedVids.slice(0, 15)) {
      console.log(`   ${v.status.publishAt.slice(0, 16).replace('T', ' ')} UTC | [${v.id}] ${v.snippet.title}`);
    }
    if (schedVids.length > 15) console.log(`   ... and ${schedVids.length - 15} more scheduled.`);
  }

  // 3. YouTube Analytics API v2 (retention, watch time, traffic sources)
  const endDate = new Date().toISOString().slice(0, 10);
  const startDate = new Date(Date.now() - days * 86400000).toISOString().slice(0, 10);
  const base = 'https://youtubeanalytics.googleapis.com/v2/reports';

  async function queryAnalytics(params) {
    const qs = new URLSearchParams({ ids: 'channel==MINE', startDate, endDate, ...params });
    const res = await fetch(`${base}?${qs.toString()}`, {
      headers: { Authorization: `Bearer ${accessToken}` },
    });
    const data = await res.json();
    return { ok: res.ok, status: res.status, data };
  }

  const summary = await queryAnalytics({
    metrics: 'views,estimatedMinutesWatched,averageViewDuration,averageViewPercentage,likes,subscribersGained',
  });
  if (!summary.ok) {
    console.log(`\n⚠️  YouTube Analytics API v2 returned HTTP ${summary.status}: ${summary.data?.error?.message || JSON.stringify(summary.data)}`);
    console.log(`   (If API is not enabled in Google Cloud Console, enable "YouTube Analytics API" and re-run.)`);
    return;
  }

  console.log(`\n📈 YouTube Analytics Summary (${startDate} to ${endDate}):`);
  const sRow = summary.data.rows?.[0];
  if (sRow) {
    const [views, mins, avd, avp, likes, subs] = sRow;
    console.log(`   Views: ${views} | Watch Time: ${mins} mins (${(mins / 60).toFixed(2)} hrs) | Avg Duration: ${avd}s | Avg % Viewed: ${Number(avp).toFixed(1)}% | Likes: ${likes} | Subs Gained: ${subs}`);
  } else {
    console.log('   (No analytics rows yet for this date range.)');
  }

  const byVid = await queryAnalytics({
    dimensions: 'video',
    metrics: 'views,estimatedMinutesWatched,averageViewDuration,averageViewPercentage,likes,subscribersGained',
    sort: '-views',
    maxResults: '25',
  });
  if (byVid.ok && byVid.data.rows?.length) {
    console.log(`\n🏆 Retention by Video (last ${days} days):`);
    for (const row of byVid.data.rows) {
      const [vid, views, mins, avd, avp, likes, subs] = row;
      const title = videoMap.get(vid)?.snippet?.title || vid;
      console.log(`   ${String(views).padStart(5)} views | ${String(mins).padStart(4)}m | AVD ${String(avd).padStart(3)}s (${Number(avp).toFixed(1).padStart(5)}%) | +${subs} subs | ${likes} likes | ${title.slice(0, 62)}`);
    }
  }

  const traffic = await queryAnalytics({
    dimensions: 'insightTrafficSourceType',
    metrics: 'views,estimatedMinutesWatched',
    sort: '-views',
  });
  if (traffic.ok && traffic.data.rows?.length) {
    console.log(`\n🚦 Traffic Sources (last ${days} days):`);
    for (const [src, views, mins] of traffic.data.rows) {
      console.log(`   ${src.padEnd(28)} ${String(views).padStart(5)} views | ${String(mins).padStart(4)} mins`);
    }
  }
}

const V4_UNIT_PLAYLISTS = {
  aqa_elizabethan_england: 'AQA GCSE History (8145): Elizabethan England c1568–1603',
  anglo_saxon_norman: 'AQA GCSE History (8145): Norman England c1066–c1100',
  gcse_cold_war: 'GCSE History (Edexcel, AQA & OCR): Superpower Relations & Cold War',
  edexcel_medicine: 'GCSE History (Edexcel & AQA): Medicine in Britain c1250–Present',
  weimar_nazi_germany: 'GCSE History (Edexcel & AQA): Weimar & Nazi Germany',
  crime_punishment: 'GCSE History (Edexcel 1HI0): Crime & Punishment in Britain c1000–Present',
  aqa_america_opportunity: 'AQA GCSE History (8145): America 1920–1973 Opportunity & Inequality',
  medieval_world_connected: 'The Gallery: Two-Voice Masterpiece Stories | GCSE & KS3 History',
  cme_new: 'GCSE & iGCSE History: Conflict in the Middle East (1945–1995)',
  spain_new_world: 'GCSE History (Edexcel 1HI0/P1): Spain and the New World (c1490–c1555)',
  british_america: 'GCSE History (Edexcel 1HI0/P2): British America (1713–83)',
};

async function handleUploadV4Shorts(flags) {
  const defaultIds = SHORTS_CATALOG.filter((s) => s.id !== 'weimar_hitler_1921').map((s) => s.id);
  const ids = typeof flags.ids === 'string'
    ? flags.ids.split(',').map((s) => s.trim()).filter(Boolean)
    : defaultIds;
  const targets = ids.map((id) => {
    const found = SHORTS_CATALOG.find((s) => s.id === id);
    if (!found) throw new Error(`Unknown V4 Short ID "${id}"`);
    return found;
  });

  const privacy = typeof flags.privacy === 'string' ? flags.privacy.trim() : 'scheduled';
  if (!['scheduled', 'unlisted', 'private'].includes(privacy)) {
    throw new Error(`Invalid --privacy "${privacy}". Use scheduled, unlisted, or private.`);
  }
  const timeStr = typeof flags.time === 'string' ? flags.time.trim() : '16:00';
  const scheduleDates = typeof flags['schedule-dates'] === 'string'
    ? flags['schedule-dates'].split(',').map((s) => s.trim()).filter(Boolean)
    : [];
  if (privacy === 'scheduled') {
    if (scheduleDates.length !== targets.length) {
      throw new Error(
        `--schedule-dates count (${scheduleDates.length}) must match --ids count (${targets.length}) for scheduled uploads.`
      );
    }
    for (const d of scheduleDates) {
      if (!/^\d{4}-\d{2}-\d{2}$/.test(d)) throw new Error(`Invalid schedule date "${d}" (expected YYYY-MM-DD).`);
    }
  }

  const jobs = targets.map((s, idx) => {
    const outDir = path.join(ROOT, 'exports', 'youtube', s.unitId, s.outFolder);
    const mp4Path = path.join(outDir, `${s.outFolder}.mp4`);
    if (!fs.existsSync(mp4Path)) {
      throw new Error(`Missing compiled V4 Short MP4: ${mp4Path}`);
    }
    const publishAt = privacy === 'scheduled' ? buildIsoSchedule(scheduleDates[idx], 0, timeStr) : null;
    const playlist = V4_UNIT_PLAYLISTS[s.unitId] || null;
    return { short: s, outDir, mp4Path, publishAt, playlist };
  });

  console.log(`\n🚀 V4 Shorts Upload Plan (${jobs.length} items, privacy=${privacy}, time=${timeStr} UTC):`);
  for (const job of jobs) {
    const mb = (fs.statSync(job.mp4Path).size / (1024 * 1024)).toFixed(1);
    console.log(
      `  - ${job.short.id.padEnd(28)} | "${job.short.title}" (${job.short.title.length}c) | ${mb} MiB | ${job.publishAt || privacy} | Playlist: ${job.playlist || 'none'}`
    );
  }

  if (flags['dry-run']) {
    console.log('\n[DRY RUN] No files were uploaded.');
    return;
  }

  const token = await getAccessToken();
  const existingVideos = await listChannelVideos(token, 150);
  const existingTitles = new Map(
    existingVideos.map((v) => [String(v.snippet?.title || '').trim().toLowerCase(), v.contentDetails?.videoId || v.snippet?.resourceId?.videoId])
  );
  const existingPlaylists = await listPlaylists(token);
  const playlistCache = new Map(existingPlaylists.map((p) => [p.snippet.title, p.id]));

  const batchReceiptPath = path.join(ROOT, 'exports', 'youtube', 'V4_SHORTS_UPLOAD_RECEIPT.json');
  const existingReceipt = fs.existsSync(batchReceiptPath)
    ? JSON.parse(fs.readFileSync(batchReceiptPath, 'utf8'))
    : { items: [] };
  const mergedMap = new Map((existingReceipt.items || []).map((x) => [x.id, x]));
  const writeMergedReceipt = (extra = {}) => {
    fs.writeFileSync(
      batchReceiptPath,
      JSON.stringify(
        {
          generatedAt: new Date().toISOString(),
          engine: 'gcp_chirp3',
          ...extra,
          items: [...mergedMap.values()],
        },
        null,
        2
      ),
      'utf8'
    );
  };
  let newBatchCount = 0;

  try {
    for (const job of jobs) {
      const s = job.short;
      const dupId = existingTitles.get(s.title.trim().toLowerCase());
      if (dupId) {
        console.warn(`⚠️  Skipping "${s.title}" — already uploaded on channel as https://youtu.be/${dupId}`);
        if (!mergedMap.has(s.id)) {
          mergedMap.set(s.id, {
            id: s.id,
            unitId: s.unitId,
            format: s.format,
            videoId: dupId,
            url: `https://youtu.be/${dupId}`,
            studioUrl: `https://studio.youtube.com/video/${dupId}/edit`,
            title: s.title,
            publishAt: job.publishAt,
            privacyStatus: 'already_uploaded',
            playlist: job.playlist,
            pinnedComment: s.pinnedComment,
            relatedVideo: s.relatedVideo,
            mp4File: path.relative(ROOT, job.mp4Path),
          });
        }
        continue;
      }

      const uploaded = await uploadVideoResumable(token, {
        filePath: job.mp4Path,
        title: s.title,
        description: s.description,
        privacy,
        publishAt: job.publishAt,
      });

      const srtPath = job.mp4Path.replace(/\.mp4$/i, '.srt');
      if (fs.existsSync(srtPath)) {
        try {
          await uploadCaptionTrack(token, {
            videoId: uploaded.id,
            srtPath,
            language: 'en-GB',
            name: 'English (UK)',
            isDraft: false,
          });
        } catch (capErr) {
          console.warn(`⚠️  Caption upload skipped for ${uploaded.id}: ${capErr.message}`);
        }
      }

      let playlistId = null;
      if (job.playlist) {
        playlistId = await ensurePlaylist(token, job.playlist, playlistCache);
        if (playlistId) await addVideoToPlaylist(token, playlistId, uploaded.id);
      }

      const entry = {
        id: s.id,
        unitId: s.unitId,
        format: s.format,
        videoId: uploaded.id,
        url: `https://youtu.be/${uploaded.id}`,
        studioUrl: `https://studio.youtube.com/video/${uploaded.id}/edit`,
        title: s.title,
        publishAt: job.publishAt,
        privacyStatus: privacy === 'scheduled' ? 'private' : privacy,
        playlist: job.playlist,
        playlistId,
        pinnedComment: s.pinnedComment,
        relatedVideo: s.relatedVideo,
        mp4File: path.relative(ROOT, job.mp4Path),
      };
      mergedMap.set(s.id, entry);
      newBatchCount++;

      fs.writeFileSync(
        path.join(job.outDir, 'UPLOAD_RECEIPT.json'),
        JSON.stringify(entry, null, 2),
        'utf8'
      );
      writeMergedReceipt();
    }
  } catch (err) {
    if (newBatchCount > 0 || mergedMap.size > 0) {
      writeMergedReceipt({ partialError: String(err.message || err) });
      console.error(`⚠️  Saved partial merged V4 Shorts receipt (${mergedMap.size} items) to ${batchReceiptPath}`);
    }
    throw err;
  }

  writeMergedReceipt();
  console.log(`\n🎉 V4 Shorts batch upload complete (${newBatchCount} uploaded, ${mergedMap.size} total in receipt)! Receipt -> ${path.relative(ROOT, batchReceiptPath)}`);
}

const RAPID_MAP_PROTECTED_UNTIL = {
  weimar_nazi_germany: {
    until: '2027-01-15T00:00:00Z',
    lessons: new Set(['lesson_1_1', 'lesson_2_1', 'lesson_2_2']),
    reason: 'Legacy Weimar performers active on channel — wait until mid-January 2027 to avoid duplicate/cannibalisation.',
  },
};

const RAPID_MAP_HASHTAGS = {
  weimar_nazi_germany: '#GCSEHistory #WeimarGermany #EdexcelHistory #AQAHistory #HistoryRevision',
  edexcel_medicine: '#GCSEHistory #MedicineThroughTime #EdexcelHistory #AQAHistory #HistoryRevision',
  aqa_elizabethan_england: '#GCSEHistory #ElizabethanEngland #EdexcelHistory #AQAHistory #HistoryRevision',
  gcse_cold_war: '#GCSEHistory #ColdWar #EdexcelHistory #AQAHistory #HistoryRevision',
  cme_new: '#GCSEHistory #iGCSEHistory #MiddleEastHistory #EdexcelHistory #HistoryRevision',
  spain_new_world: '#GCSEHistory #SpainAndTheNewWorld #Conquistadors #EdexcelHistory #HistoryRevision',
  british_america: '#GCSEHistory #BritishAmerica #AmericanRevolution #EdexcelHistory #HistoryRevision',
};

const RAPID_MAP_UNIT_FUNNELS = {
  cme_new: {
    unitUrl: 'https://historystep.co.uk/conflict-in-the-middle-east/',
    filmUrl: 'https://youtu.be/5v6O2MzhT3k',
    filmLabel: 'Watch the complete 32-minute chaptered film (1915–1995)',
    boardsLine: 'Pearson Edexcel GCSE (1HI0/P5), Edexcel iGCSE (4HI1) & Cambridge IGCSE (0470)',
  },
  spain_new_world: {
    unitUrl: 'https://historystep.co.uk/gcse-spain-new-world-1490-1555/',
    boardsLine: 'Pearson Edexcel GCSE History (1HI0/P1), AQA & OCR',
  },
  british_america: {
    unitUrl: 'https://historystep.co.uk/gcse-british-america-1713-1783/',
    boardsLine: 'Pearson Edexcel GCSE History (1HI0/P2)',
  },
};

async function handleUploadRapidMaps(flags) {
  const unitId = typeof flags.unit === 'string' ? flags.unit.trim() : '';
  if (!unitId) {
    throw new Error('Missing --unit=<unit_id> for --upload-rapid-maps.');
  }
  const datasetPath = path.join(ROOT, 'data', 'rapid_recap', `${unitId}.json`);
  if (!fs.existsSync(datasetPath)) {
    throw new Error(`Missing Rapid Map dataset: ${datasetPath}`);
  }
  const data = JSON.parse(fs.readFileSync(datasetPath, 'utf8'));
  const lessonList = Array.isArray(data.lessons) ? data.lessons : [];
  const lessonMap = new Map(lessonList.map((l) => [l.id, l]));

  const requestedLessons = typeof flags.lessons === 'string'
    ? flags.lessons.split(',').map((s) => s.trim()).filter(Boolean)
    : [];
  if (requestedLessons.length === 0) {
    throw new Error('Missing --lessons=lesson_2_4,... for --upload-rapid-maps.');
  }

  const protect = RAPID_MAP_PROTECTED_UNTIL[unitId];
  const allowProtected = Boolean(flags['allow-protected']);
  if (protect && !allowProtected && Date.now() < new Date(protect.until).getTime()) {
    const blocked = requestedLessons.filter((id) => protect.lessons.has(id));
    if (blocked.length > 0) {
      throw new Error(
        `Active-performer shield blocked [${blocked.join(', ')}] until ${protect.until}. ${protect.reason} (Pass --allow-protected only if intentional.)`
      );
    }
  }

  const privacy = typeof flags.privacy === 'string' ? flags.privacy.trim() : 'scheduled';
  if (!['scheduled', 'unlisted', 'private'].includes(privacy)) {
    throw new Error(`Invalid --privacy "${privacy}". Use scheduled, unlisted, or private.`);
  }
  const timeStr = typeof flags.time === 'string' ? flags.time.trim() : '16:00';
  const scheduleDates = typeof flags['schedule-dates'] === 'string'
    ? flags['schedule-dates'].split(',').map((s) => s.trim()).filter(Boolean)
    : [];
  if (privacy === 'scheduled') {
    if (scheduleDates.length !== requestedLessons.length) {
      throw new Error(
        `--schedule-dates count (${scheduleDates.length}) must match --lessons count (${requestedLessons.length}) for scheduled uploads.`
      );
    }
    for (const d of scheduleDates) {
      if (!/^\d{4}-\d{2}-\d{2}$/.test(d)) throw new Error(`Invalid schedule date "${d}" (expected YYYY-MM-DD).`);
    }
  }

  const hashtags = RAPID_MAP_HASHTAGS[unitId] || '#GCSEHistory #HistoryRevision #EdexcelHistory #AQAHistory';
  const funnel = RAPID_MAP_UNIT_FUNNELS[unitId] || null;
  const boardsLine = funnel?.boardsLine
    || ((Array.isArray(data.boards) && data.boards.length > 0) ? data.boards.join(', ') : 'GCSE History');
  const unitUrl = funnel?.unitUrl || 'https://historystep.co.uk';
  const playlist = V4_UNIT_PLAYLISTS[unitId] || null;

  const jobs = requestedLessons.map((lessonId, idx) => {
    const lesson = lessonMap.get(lessonId);
    if (!lesson) throw new Error(`Lesson "${lessonId}" not found in ${datasetPath}`);
    const outDir = path.join(ROOT, 'exports', 'youtube', unitId, `RAPID_MAP_${lessonId}`);
    const mp4Path = path.join(outDir, `SHORT_RAPID_MAP_${unitId}_${lessonId}.mp4`);
    if (!fs.existsSync(mp4Path)) {
      throw new Error(`Missing compiled Rapid Map MP4: ${mp4Path}`);
    }
    const title = String(lesson.hookQuestion || lesson.title || '').trim();
    if (!title || title.length > 100) {
      throw new Error(`Invalid title length (${title.length}) for ${lessonId}: "${title}"`);
    }
    const liveBook = getLiveAmazonBook(unitId);
    const description = [
      ...(liveBook
        ? [`📘 Matching A4 1-Min Knowledge & Blurt Book (Amazon UK): ${liveBook.url}`, '']
        : []),
      `2-Pass GCSE Rapid Map: 3 key factors + box-by-box judgement on ${lesson.title}.`,
      ...(funnel?.filmUrl ? ['', `🎬 ${funnel.filmLabel}: ${funnel.filmUrl}`] : []),
      '',
      `Play the free interactive Rapid Map (with Hide & Blurt + quizzes, zero cookies): ${unitUrl}`,
      '',
      `Board-aligned revision for ${boardsLine}. Independent educational publisher — not affiliated with or endorsed by Pearson Edexcel, AQA, OCR, or Cambridge.`,
      '',
      hashtags,
    ].join('\n');
    const publishAt = privacy === 'scheduled' ? buildIsoSchedule(scheduleDates[idx], 0, timeStr) : null;
    return {
      key: `${unitId}:${lessonId}`,
      unitId,
      lessonId,
      lesson,
      outDir,
      mp4Path,
      title,
      description,
      publishAt,
      playlist,
    };
  });

  console.log(`\n⚡ Rapid Maps Upload Plan (${unitId}, ${jobs.length} items, privacy=${privacy}, time=${timeStr} UTC):`);
  for (const job of jobs) {
    const mb = (fs.statSync(job.mp4Path).size / (1024 * 1024)).toFixed(1);
    console.log(
      `  - ${job.lessonId.padEnd(11)} | "${job.title}" (${job.title.length}c) | ${mb} MiB | ${job.publishAt || privacy} | Playlist: ${job.playlist || 'none'}`
    );
  }

  if (flags['dry-run']) {
    console.log('\n[DRY RUN] No files were uploaded.');
    return;
  }

  const token = await getAccessToken();
  const existingVideos = await listChannelVideos(token, 150);
  const existingTitles = new Map(
    existingVideos.map((v) => [String(v.snippet?.title || '').trim().toLowerCase(), v.contentDetails?.videoId || v.snippet?.resourceId?.videoId])
  );
  const existingPlaylists = await listPlaylists(token);
  const playlistCache = new Map(existingPlaylists.map((p) => [p.snippet.title, p.id]));

  const batchReceiptPath = path.join(ROOT, 'exports', 'youtube', 'RAPID_MAPS_UPLOAD_RECEIPT.json');
  const existingReceipt = fs.existsSync(batchReceiptPath)
    ? JSON.parse(fs.readFileSync(batchReceiptPath, 'utf8'))
    : { items: [] };
  const mergedMap = new Map((existingReceipt.items || []).map((x) => [x.key || `${x.unitId}:${x.lessonId}`, x]));
  const writeMergedReceipt = (extra = {}) => {
    fs.writeFileSync(
      batchReceiptPath,
      JSON.stringify(
        {
          generatedAt: new Date().toISOString(),
          format: 'rapid_map_2pass',
          engine: 'gcp_chirp3',
          ...extra,
          items: [...mergedMap.values()],
        },
        null,
        2
      ),
      'utf8'
    );
  };
  let newBatchCount = 0;

  try {
    for (const job of jobs) {
      const dupId = existingTitles.get(job.title.trim().toLowerCase());
      if (dupId) {
        console.warn(`⚠️  Skipping "${job.title}" — already uploaded on channel as https://youtu.be/${dupId}`);
        if (!mergedMap.has(job.key)) {
          mergedMap.set(job.key, {
            key: job.key,
            unitId: job.unitId,
            lessonId: job.lessonId,
            kt: job.lesson.kt || '',
            videoId: dupId,
            url: `https://youtu.be/${dupId}`,
            studioUrl: `https://studio.youtube.com/video/${dupId}/edit`,
            title: job.title,
            publishAt: job.publishAt,
            privacyStatus: 'already_uploaded',
            playlist: job.playlist,
            mp4File: path.relative(ROOT, job.mp4Path),
          });
        }
        continue;
      }

      const uploaded = await uploadVideoResumable(token, {
        filePath: job.mp4Path,
        title: job.title,
        description: job.description,
        privacy,
        publishAt: job.publishAt,
      });

      let playlistId = null;
      if (job.playlist) {
        playlistId = await ensurePlaylist(token, job.playlist, playlistCache);
        if (playlistId) await addVideoToPlaylist(token, playlistId, uploaded.id);
      }

      const entry = {
        key: job.key,
        unitId: job.unitId,
        lessonId: job.lessonId,
        kt: job.lesson.kt || '',
        lessonTitle: job.lesson.title || '',
        videoId: uploaded.id,
        url: `https://youtu.be/${uploaded.id}`,
        studioUrl: `https://studio.youtube.com/video/${uploaded.id}/edit`,
        title: job.title,
        publishAt: job.publishAt,
        privacyStatus: privacy === 'scheduled' ? 'private' : privacy,
        playlist: job.playlist,
        playlistId,
        mp4File: path.relative(ROOT, job.mp4Path),
        uploadedAt: new Date().toISOString(),
      };
      mergedMap.set(job.key, entry);
      newBatchCount++;

      fs.writeFileSync(
        path.join(job.outDir, 'UPLOAD_RECEIPT.json'),
        JSON.stringify(entry, null, 2),
        'utf8'
      );
      writeMergedReceipt();
    }
  } catch (err) {
    if (newBatchCount > 0 || mergedMap.size > 0) {
      writeMergedReceipt({ partialError: String(err.message || err) });
      console.error(`⚠️  Saved partial merged Rapid Maps receipt (${mergedMap.size} items) to ${batchReceiptPath}`);
    }
    throw err;
  }

  writeMergedReceipt();
  console.log(`\n🎉 Rapid Maps batch upload complete (${newBatchCount} uploaded, ${mergedMap.size} total in receipt)! Receipt -> ${path.relative(ROOT, batchReceiptPath)}`);
}

async function main() {
  const { flags, positional } = parseArgs(process.argv.slice(2));

  if (flags['upload-v4-shorts']) {
    await handleUploadV4Shorts(flags);
    return;
  }

  if (flags['upload-rapid-maps']) {
    await handleUploadRapidMaps(flags);
    return;
  }

  if (flags.auth) {
    await runAuthFlow();
    return;
  }

  if (flags['list-playlists']) {
    const token = await getAccessToken();
    const playlists = await listPlaylists(token);
    console.log('\n📋 Channel Playlists:');
    for (const p of playlists) console.log(`  - ${p.snippet.title} (${p.id})`);
    return;
  }

  if (flags['list-videos']) {
    const token = await getAccessToken();
    const vids = await listChannelVideos(token, 50);
    console.log(`\n🎬 Channel Videos (${vids.length}):`);
    for (const v of vids) {
      const vid = v.contentDetails?.videoId || v.snippet?.resourceId?.videoId;
      const priv = v.status?.privacyStatus || '?';
      console.log(`  - [${vid}] (${priv}) ${v.snippet.title}`);
    }
    return;
  }

  if (flags.analytics) {
    const token = await getAccessToken();
    const days = Math.max(1, parseInt(flags.days || '28', 10) || 28);
    await fetchChannelAnalytics(token, days);
    return;
  }

  if (flags['sync-amazon-descriptions'] || flags['strip-amazon-descriptions']) {
    const stripOnly = Boolean(flags['strip-amazon-descriptions']);
    const dryRun = Boolean(flags['dry-run']);
    const books = stripOnly ? {} : loadAmazonBooksCatalog();
    const liveBooks = Object.values(books).filter((b) => b && b.status === 'live' && b.url);
    console.log(`\n📚 ${stripOnly ? 'Stripping Amazon links from' : 'Syncing'} YouTube descriptions (${liveBooks.length} live book(s), dryRun=${dryRun})...`);
    const token = await getAccessToken();
    const playlistItems = await listChannelVideos(token, 200);
    const allIds = [...new Set(
      playlistItems
        .map((it) => it.contentDetails?.videoId || it.snippet?.resourceId?.videoId)
        .filter(Boolean)
    )];

    let updatedCount = 0;
    let skippedPrivate = 0;
    let unchangedCount = 0;
    let amazonLinksAdded = 0;
    let amazonLinesRemoved = 0;

    for (let i = 0; i < allIds.length; i += 50) {
      const chunk = allIds.slice(i, i + 50).join(',');
      const res = await fetch(
        `https://www.googleapis.com/youtube/v3/videos?part=snippet,status&id=${encodeURIComponent(chunk)}`,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      const data = await resJsonOrThrow(res, 'Failed to fetch videos for Amazon description sync');
      for (const v of data.items || []) {
        const isUnscheduledPrivate = v.status?.privacyStatus === 'private' && !v.status?.publishAt;
        if (isUnscheduledPrivate) {
          skippedPrivate++;
          continue;
        }
        const { changed, addedAmazonLink, removedAmazonLine, matchedBook, nextDesc } = buildAmazonDescriptionUpdates(v, books);
        if (!changed) {
          unchangedCount++;
          continue;
        }
        console.log(
          `  ${dryRun ? '[DRY RUN] ' : ''}${v.id} [${v.status?.privacyStatus}${v.status?.publishAt ? `->${v.status.publishAt.slice(0, 10)}` : ''}] "${v.snippet?.title}"${matchedBook ? ` (+${matchedBook.asin})` : removedAmazonLine ? ' (stripped Amazon)' : ' (copy cleanup)'}`
        );
        await updateVideoMetadata(token, v.id, { description: nextDesc, dryRun });
        updatedCount++;
        if (addedAmazonLink) amazonLinksAdded++;
        if (removedAmazonLine) amazonLinesRemoved++;
      }
    }

    console.log(
      `\n✅ YouTube description sync complete: ${updatedCount} ${dryRun ? 'would update' : 'updated'} (+${amazonLinksAdded} added, -${amazonLinesRemoved} stripped), ${unchangedCount} unchanged, ${skippedPrivate} unscheduled private skipped.`
    );
    return;
  }

  if (flags['get-video']) {
    const videoId = flags['get-video'];
    const token = await getAccessToken();
    const v = await getVideoDetails(token, videoId);
    console.log(JSON.stringify({
      id: v.id,
      privacyStatus: v.status?.privacyStatus,
      publishAt: v.status?.publishAt || null,
      duration: v.contentDetails?.duration,
      title: v.snippet?.title,
      categoryId: v.snippet?.categoryId,
      description: v.snippet?.description,
    }, null, 2));
    return;
  }

  if (flags['update-metadata']) {
    const videoId = flags['update-metadata'];
    const title = typeof flags.title === 'string' ? flags.title : undefined;
    const categoryId = typeof flags['category-id'] === 'string' ? flags['category-id'] : undefined;
    const descPath = typeof flags['description-file'] === 'string' ? flags['description-file'] : undefined;
    const description = descPath ? fs.readFileSync(path.resolve(descPath), 'utf8').trim() : undefined;
    if (!videoId || (title === undefined && description === undefined && categoryId === undefined)) {
      throw new Error('Usage: node scripts/upload_youtube_api.mjs --update-metadata <videoId> [--title "..."] [--description-file path] [--category-id 27] [--dry-run]');
    }
    const token = await getAccessToken();
    await updateVideoMetadata(token, videoId, { title, description, categoryId, dryRun: Boolean(flags['dry-run']) });
    return;
  }

  if (flags['set-thumbnail']) {
    const videoId = flags['set-thumbnail'];
    const imgPath = positional[0];
    if (!videoId || !imgPath) {
      throw new Error('Usage: node scripts/upload_youtube_api.mjs --set-thumbnail <videoId> <imagePath>');
    }
    const token = await getAccessToken();
    await setThumbnail(token, videoId, imgPath);
    return;
  }

  if (flags['set-privacy']) {
    const videoId = flags['set-privacy'];
    const privacy = positional[0];
    if (!videoId || !privacy) {
      throw new Error('Usage: node scripts/upload_youtube_api.mjs --set-privacy <videoId> <public|unlisted|private>');
    }
    const token = await getAccessToken();
    await setVideoPrivacy(token, videoId, privacy);
    return;
  }

  if (flags['set-schedule']) {
    const videoId = flags['set-schedule'];
    const publishAtIso = positional[0];
    if (!videoId || !publishAtIso || typeof videoId !== 'string') {
      throw new Error('Usage: node scripts/upload_youtube_api.mjs --set-schedule <videoId> <YYYY-MM-DDTHH:MM:SSZ>');
    }
    const token = await getAccessToken();
    await setVideoSchedule(token, videoId, publishAtIso);
    return;
  }

  if (flags['archive-replaced']) {
    const videoId = flags['archive-replaced'];
    if (!videoId || typeof videoId !== 'string') {
      throw new Error('Usage: node scripts/upload_youtube_api.mjs --archive-replaced <videoId>');
    }
    const token = await getAccessToken();
    await archiveReplacedVideo(token, videoId);
    return;
  }

  if (flags['add-to-playlist']) {
    const videoId = flags['add-to-playlist'];
    const playlistTitle = typeof flags['playlist-title'] === 'string' ? flags['playlist-title'].trim() : '';
    let playlistId = positional[0] || '';
    if (!videoId || typeof videoId !== 'string' || (!playlistId && !playlistTitle)) {
      throw new Error('Usage: node scripts/upload_youtube_api.mjs --add-to-playlist <videoId> (<playlistId> | --playlist-title "<Title>")');
    }
    const token = await getAccessToken();
    if (!playlistId && playlistTitle) {
      const existingPlaylists = await listPlaylists(token);
      const playlistCache = new Map(existingPlaylists.map((p) => [p.snippet.title, p.id]));
      playlistId = await ensurePlaylist(token, playlistTitle, playlistCache);
    }
    await addVideoToPlaylist(token, playlistId, videoId);
    console.log(`✅ Added https://youtu.be/${videoId} to playlist ${playlistId}${playlistTitle ? ` ("${playlistTitle}")` : ''}`);
    return;
  }

  if (flags['list-captions']) {
    const videoId = flags['list-captions'];
    if (!videoId || typeof videoId !== 'string') {
      throw new Error('Usage: node scripts/upload_youtube_api.mjs --list-captions <videoId>');
    }
    const token = await getAccessToken();
    const tracks = await listCaptions(token, videoId);
    console.log(`\n💬 Caption Tracks for ${videoId} (${tracks.length}):`);
    for (const t of tracks) {
      const s = t.snippet || {};
      console.log(`  - [${t.id}] lang=${s.language} | kind=${s.trackKind} | name="${s.name || ''}" | status=${s.status} | draft=${s.isDraft}`);
    }
    return;
  }

  if (flags['upload-captions']) {
    const videoId = flags['upload-captions'];
    const srtPath = positional[0];
    if (!videoId || typeof videoId !== 'string' || !srtPath) {
      throw new Error('Usage: node scripts/upload_youtube_api.mjs --upload-captions <videoId> <srtPath> [--language en-GB] [--name "English (UK)"]');
    }
    const language = typeof flags.language === 'string' ? flags.language : 'en-GB';
    const name = typeof flags.name === 'string' ? flags.name : 'English (UK)';
    const token = await getAccessToken();
    await uploadCaptionTrack(token, { videoId, srtPath, language, name, isDraft: false });
    return;
  }

  if (flags['upload-kt']) {
    const metaPath = path.resolve(String(flags['upload-kt']));
    if (!fs.existsSync(metaPath)) throw new Error(`Missing metadata JSON: ${metaPath}`);
    const meta = JSON.parse(fs.readFileSync(metaPath, 'utf8'));
    const privacy = String(flags.privacy || 'scheduled').trim();
    if (!['public', 'scheduled', 'unlisted', 'private'].includes(privacy)) {
      throw new Error(`Invalid --privacy "${privacy}". Use public, scheduled, unlisted, or private.`);
    }
    const publishAt = privacy === 'scheduled' ? String(flags['publish-at'] || '').trim() : null;
    if (privacy === 'scheduled' && !/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}Z$/.test(publishAt)) {
      throw new Error(`--publish-at YYYY-MM-DDTHH:MM:SSZ is required when --privacy scheduled (got "${publishAt}")`);
    }
    if (!fs.existsSync(meta.mp4Path)) throw new Error(`Missing MP4: ${meta.mp4Path}`);
    if (meta.thumbPath && !fs.existsSync(meta.thumbPath)) throw new Error(`Missing thumbnail: ${meta.thumbPath}`);
    if (meta.srtPath && !fs.existsSync(meta.srtPath)) throw new Error(`Missing SRT: ${meta.srtPath}`);

    const token = await getAccessToken();
    const existingVideos = await listChannelVideos(token, 150);
    const titleNorm = String(meta.seoTitle || '').slice(0, 100).trim().toLowerCase();
    const dup = existingVideos.find((v) => String(v.snippet?.title || '').trim().toLowerCase() === titleNorm);
    if (dup) {
      const dupId = dup.contentDetails?.videoId || dup.snippet?.resourceId?.videoId;
      throw new Error(`Duplicate-title guard aborted: "${meta.seoTitle}" already exists on channel as https://youtu.be/${dupId}`);
    }

    const sizeMb = (fs.statSync(meta.mp4Path).size / (1024 * 1024)).toFixed(2);
    console.log(`\n🚀 KT Upload Plan (${meta.unitId} KT${meta.ktNum}):`);
    console.log(`   Title:     ${meta.seoTitle} (${String(meta.seoTitle || '').length}c)`);
    console.log(`   MP4:       ${meta.mp4Path} (${sizeMb} MB)`);
    console.log(`   SRT:       ${meta.srtPath || 'none'}`);
    console.log(`   Thumb:     ${meta.thumbPath || 'none'}`);
    console.log(`   Playlist:  ${meta.playlistTitle || 'none'} (${meta.playlistId || 'lookup/create'})`);
    console.log(`   Privacy:   ${publishAt ? `scheduled @ ${publishAt}` : privacy}`);
    console.log('   Duplicate: Clear (0 matching titles on channel)');

    if (flags['dry-run']) {
      console.log('\n[DRY RUN] No files were uploaded.');
      return;
    }

    const uploaded = await uploadVideoResumable(token, {
      filePath: meta.mp4Path,
      title: meta.seoTitle,
      description: meta.description,
      tags: meta.tags,
      privacy,
      publishAt,
    });

    if (meta.thumbPath) {
      await setThumbnail(token, uploaded.id, meta.thumbPath);
    }
    if (meta.srtPath) {
      try {
        await uploadCaptionTrack(token, {
          videoId: uploaded.id,
          srtPath: meta.srtPath,
          language: 'en-GB',
          name: 'English (UK)',
          isDraft: false,
        });
      } catch (capErr) {
        console.warn(`⚠️  Caption upload skipped for ${uploaded.id}: ${capErr.message}`);
      }
    }

    let playlistId = meta.playlistId || null;
    if (privacy === 'unlisted' || privacy === 'private') {
      console.log(`⏭️  Skipping playlist add while privacy=${privacy}; add to playlist when publishing.`);
      playlistId = null;
    } else {
      if (!playlistId && meta.playlistTitle) {
        const existingPlaylists = await listPlaylists(token);
        const playlistCache = new Map(existingPlaylists.map((p) => [p.snippet.title, p.id]));
        playlistId = await ensurePlaylist(token, meta.playlistTitle, playlistCache);
      }
      if (playlistId) {
        await addVideoToPlaylist(token, playlistId, uploaded.id);
        console.log(`📂 Added ${uploaded.id} to playlist ${playlistId}`);
      }
    }

    const receipt = {
      unitId: meta.unitId,
      ktNum: meta.ktNum,
      ktTitle: meta.ktTitle,
      videoId: uploaded.id,
      url: `https://youtu.be/${uploaded.id}`,
      studioUrl: `https://studio.youtube.com/video/${uploaded.id}/edit`,
      title: meta.seoTitle,
      privacy,
      publishAt: publishAt || 'LIVE NOW',
      playlistId,
      playlistTitle: meta.playlistTitle,
      durationSec: meta.durationSec,
      uploadedAt: new Date().toISOString(),
    };
    const receiptPath = path.join(path.dirname(metaPath), 'UPLOAD_RECEIPT.json');
    fs.writeFileSync(receiptPath, JSON.stringify(receipt, null, 2) + '\n', 'utf8');
    console.log(`🎉 KT upload complete! Receipt: ${receiptPath}`);
    return;
  }

  if (flags['upload-lesson']) {
    const unitId = flags['upload-lesson'];
    const lessonFolder = positional[0];
    if (!unitId || !lessonFolder) {
      throw new Error('Usage: node scripts/upload_youtube_api.mjs --upload-lesson <unit_id> <lessonFolder> [--start-date YYYY-MM-DD] [--time 16:00] [--privacy scheduled|unlisted|private] [--dry-run]');
    }
    const lessonDir = path.join(ROOT, 'exports', 'youtube', unitId, lessonFolder);
    const guidePath = path.join(lessonDir, 'UPLOAD_GUIDE.md');
    if (!fs.existsSync(guidePath)) throw new Error(`Missing ${guidePath}`);

    const items = parseUploadGuide(guidePath);
    const privacy = flags.privacy || 'scheduled';
    const timeStr = flags.time || '16:00';
    const tomorrow = new Date(Date.now() + 86400000).toISOString().slice(0, 10);
    const startDate = flags['start-date'] || tomorrow;

    console.log(`\n🚀 Uploading ${items.length} items from ${lessonFolder} (${privacy}, start ${startDate} ${timeStr} UTC)...`);
    if (flags['dry-run']) {
      let shortIdx = 0;
      for (const item of items) {
        const offset = item.kind === 'quick_story' ? 0 : shortIdx++;
        const pub = privacy === 'scheduled' ? buildIsoSchedule(startDate, offset, timeStr) : privacy;
        console.log(`  [DRY RUN] ${item.kind}: ${item.title} | ${item.file} | ${pub}${item.thumbnail ? ` | thumb: ${item.thumbnail}` : ''}`);
      }
      return;
    }

    const token = await getAccessToken();
    const existingPlaylists = await listPlaylists(token);
    const playlistCache = new Map(existingPlaylists.map((p) => [p.snippet.title, p.id]));

    const receipt = [];
    let shortOffset = 0;
    for (const item of items) {
      const offset = item.kind === 'quick_story' ? 0 : shortOffset++;
      const publishAt = privacy === 'scheduled' ? buildIsoSchedule(startDate, offset, timeStr) : null;
      const uploaded = await uploadVideoResumable(token, {
        filePath: path.join(lessonDir, item.file),
        title: item.title,
        description: item.description,
        privacy,
        publishAt,
      });

      if (item.thumbnail) {
        await setThumbnail(token, uploaded.id, path.join(lessonDir, item.thumbnail));
      }
      if (item.captions) {
        const capPath = path.join(lessonDir, item.captions);
        if (fs.existsSync(capPath)) {
          try {
            await uploadCaptionTrack(token, { videoId: uploaded.id, srtPath: capPath });
          } catch (capErr) {
            console.warn(`⚠️  Caption upload skipped for ${uploaded.id} (${capErr.message})`);
          }
        }
      }
      if (item.playlist) {
        const plId = await ensurePlaylist(token, item.playlist, playlistCache);
        if (plId) await addVideoToPlaylist(token, plId, uploaded.id);
      }

      receipt.push({
        kind: item.kind,
        videoId: uploaded.id,
        url: `https://youtu.be/${uploaded.id}`,
        title: item.title,
        publishAt: publishAt || privacy,
      });
    }

    const receiptPath = path.join(lessonDir, 'UPLOAD_RECEIPT.json');
    fs.writeFileSync(receiptPath, JSON.stringify(receipt, null, 2), 'utf8');
    console.log(`\n🎉 Upload complete! Receipt saved to ${receiptPath}`);
    return;
  }

  console.log(`Usage:
  node scripts/upload_youtube_api.mjs --auth
  node scripts/upload_youtube_api.mjs --list-playlists
  node scripts/upload_youtube_api.mjs --set-thumbnail <videoId> <imagePath>
  node scripts/upload_youtube_api.mjs --set-privacy <videoId> <public|unlisted|private>
  node scripts/upload_youtube_api.mjs --list-captions <videoId>
  node scripts/upload_youtube_api.mjs --upload-captions <videoId> <srtPath> [--language en-GB] [--name "English (UK)"]
  node scripts/upload_youtube_api.mjs --sync-amazon-descriptions [--dry-run]
  node scripts/upload_youtube_api.mjs --upload-lesson <unit_id> <lessonFolder> [--start-date YYYY-MM-DD] [--time 16:00] [--privacy scheduled|unlisted|private] [--dry-run]`);
}

main().catch((err) => {
  console.error('❌ YouTube API error:', err.message || err);
  process.exit(1);
});
