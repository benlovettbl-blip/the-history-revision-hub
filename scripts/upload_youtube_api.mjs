#!/usr/bin/env node
/**
 * scripts/upload_youtube_api.mjs
 *
 * Official zero-dependency YouTube Data API v3 uploader for The History Revision Hub.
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
 *   node scripts/upload_youtube_api.mjs --upload-lesson <unit_id> <lessonFolder> [--start-date YYYY-MM-DD] [--time 16:00] [--privacy scheduled|unlisted|private] [--dry-run]
 */

import fs from 'node:fs';
import path from 'node:path';
import http from 'node:http';
import { exec } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const OAUTH_DIR = path.join(ROOT, '.youtube_oauth');
const CLIENT_SECRET_PATH = path.join(OAUTH_DIR, 'client_secret.json');
const TOKEN_PATH = path.join(OAUTH_DIR, 'token.json');
const REDIRECT_URI = 'http://127.0.0.1:3456/oauth2callback';
const SCOPES = [
  'https://www.googleapis.com/auth/youtube',
  'https://www.googleapis.com/auth/yt-analytics.readonly',
].join(' ');

function parseArgs(argv) {
  const flags = {};
  const positional = [];
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a.startsWith('--')) {
      const key = a.slice(2);
      const next = argv[i + 1];
      if (!next || next.startsWith('--')) {
        flags[key] = true;
      } else {
        flags[key] = next;
        i++;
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
      snippet: { title, description: `${title} — The History Revision Hub` },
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
  const chData = await chRes.json();
  if (!chRes.ok || !chData.items?.length) {
    throw new Error(`Failed to load channel uploads playlist: ${JSON.stringify(chData)}`);
  }
  const uploadsId = chData.items[0].contentDetails.relatedPlaylists.uploads;
  const plRes = await fetch(
    `https://www.googleapis.com/youtube/v3/playlistItems?part=snippet,status,contentDetails&playlistId=${encodeURIComponent(uploadsId)}&maxResults=${maxResults}`,
    { headers: { Authorization: `Bearer ${accessToken}` } }
  );
  const plData = await plRes.json();
  if (!plRes.ok) throw new Error(`Failed to list uploads: ${JSON.stringify(plData)}`);
  return plData.items || [];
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

async function uploadVideoResumable(accessToken, { filePath, title, description, privacy, publishAt }) {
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
    const playlistMatch = block.match(/\*\*Playlist:\*\*\s*`([^`]+)`/);
    const titleMatch = block.match(/\*\*Title:\*\*\s*\r?\n```text\r?\n([\s\S]*?)\r?\n```/);
    const descMatch = block.match(/\*\*(?:Description|Caption \/ Description):\*\*\s*\r?\n```text\r?\n([\s\S]*?)\r?\n```/);
    const isShort = /Short #/i.test(block);
    items.push({
      kind: isShort ? 'short' : 'quick_story',
      file: fileMatch[1].trim(),
      thumbnail: thumbMatch ? thumbMatch[1].trim() : null,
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

async function main() {
  const { flags, positional } = parseArgs(process.argv.slice(2));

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
  node scripts/upload_youtube_api.mjs --upload-lesson <unit_id> <lessonFolder> [--start-date YYYY-MM-DD] [--time 16:00] [--privacy scheduled|unlisted|private] [--dry-run]`);
}

main().catch((err) => {
  console.error('❌ YouTube API error:', err.message || err);
  process.exit(1);
});
