#!/usr/bin/env node
/**
 * scripts/sync_youtube_channel_tracker.mjs
 *
 * Syncs live YouTube Data API v3 + YouTube Analytics API v2 + local `exports/youtube/`
 * deliverables into `exports/youtube/CHANNEL_MASTER_TRACKER.md` and
 * `exports/youtube/channel_master_state.json`.
 *
 * Usage:
 *   node scripts/sync_youtube_channel_tracker.mjs
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { SHORTS_CATALOG } from './youtube_shorts_v4_catalog.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const OAUTH_DIR = path.join(ROOT, '.youtube_oauth');
const CLIENT_SECRET_PATH = path.join(OAUTH_DIR, 'client_secret.json');
const TOKEN_PATH = path.join(OAUTH_DIR, 'token.json');
const EXPORTS_YT_DIR = path.join(ROOT, 'exports', 'youtube');
const TRACKER_MD_PATH = path.join(EXPORTS_YT_DIR, 'CHANNEL_MASTER_TRACKER.md');
const STATE_JSON_PATH = path.join(EXPORTS_YT_DIR, 'channel_master_state.json');
const V4_RECEIPT_PATH = path.join(EXPORTS_YT_DIR, 'V4_SHORTS_UPLOAD_RECEIPT.json');
const RAPID_MAPS_RECEIPT_PATH = path.join(EXPORTS_YT_DIR, 'RAPID_MAPS_UPLOAD_RECEIPT.json');

function loadClientConfig() {
  if (!fs.existsSync(CLIENT_SECRET_PATH)) {
    throw new Error(`Missing ${CLIENT_SECRET_PATH}. Run node scripts/upload_youtube_api.mjs --auth`);
  }
  const raw = JSON.parse(fs.readFileSync(CLIENT_SECRET_PATH, 'utf8'));
  const cfg = raw.installed || raw.web;
  if (!cfg?.client_id || !cfg?.client_secret) {
    throw new Error('Invalid client_secret.json format.');
  }
  return cfg;
}

async function getAccessToken() {
  const cfg = loadClientConfig();
  if (!fs.existsSync(TOKEN_PATH)) {
    throw new Error('Not signed in yet. Run: node scripts/upload_youtube_api.mjs --auth');
  }
  const token = JSON.parse(fs.readFileSync(TOKEN_PATH, 'utf8'));
  if (token.access_token && token.expiry_date && Date.now() < token.expiry_date - 60_000) {
    return token.access_token;
  }
  if (!token.refresh_token) {
    throw new Error('Missing refresh_token. Re-run: node scripts/upload_youtube_api.mjs --auth');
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

function parseIsoDurationSec(iso = '') {
  const m = String(iso).match(/^PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?$/);
  if (!m) return 0;
  return (Number(m[1] || 0) * 3600) + (Number(m[2] || 0) * 60) + Number(m[3] || 0);
}

function fmtDur(sec) {
  if (!sec || sec <= 0) return '0s';
  if (sec < 60) return `${sec}s`;
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${m}:${String(s).padStart(2, '0')}`;
}

function isShortVideo(v, v4IdSet, rapidMapIdSet = new Set()) {
  if (v4IdSet.has(v.id)) return true;
  if (rapidMapIdSet.has(v.id)) return true;
  if (/#shorts\b/i.test(v.snippet?.title || '')) return true;
  if (/2-Pass GCSE Rapid Map/i.test(v.snippet?.description || '')) return true;
  const durSec = parseIsoDurationSec(v.contentDetails?.duration);
  return durSec > 0 && durSec <= 62;
}

function walkMp4s(dir, out = []) {
  if (!fs.existsSync(dir)) return out;
  for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, ent.name);
    if (ent.isDirectory()) {
      if (ent.name.startsWith('_')) continue;
      walkMp4s(full, out);
    } else if (ent.isFile() && ent.name.toLowerCase().endsWith('.mp4')) {
      const stat = fs.statSync(full);
      const rel = path.relative(EXPORTS_YT_DIR, full).replace(/\\/g, '/');
      let category = 'other';
      if (/\/SHORT_V4_/i.test('/' + rel)) category = 'v4_short';
      else if (/\/V3_2_/i.test('/' + rel)) category = 'v3_2_lesson';
      else if (/\/V3_PILOT_/i.test('/' + rel)) category = 'v3_pilot';
      else if (/CINEMA_CRAM_|CRAM_/i.test(rel)) category = 'retired_cram';
      out.push({
        rel,
        name: ent.name,
        category,
        sizeMb: Number((stat.size / (1024 * 1024)).toFixed(1)),
        mtimeIso: stat.mtime.toISOString(),
      });
    }
  }
  return out;
}

async function queryAnalytics(accessToken, params) {
  const qs = new URLSearchParams({ ids: 'channel==MINE', ...params });
  const res = await fetch(`https://youtubeanalytics.googleapis.com/v2/reports?${qs.toString()}`, {
    headers: { Authorization: `Bearer ${accessToken}` },
  });
  const data = await res.json();
  return { ok: res.ok, status: res.status, data };
}

function sanitizeMdCell(str = '') {
  return String(str).replace(/\|/g, '\\|').replace(/\r?\n/g, ' ').trim();
}

async function main() {
  const token = await getAccessToken();

  // 1. Channel info
  const chRes = await fetch(
    'https://www.googleapis.com/youtube/v3/channels?part=snippet,statistics,contentDetails&mine=true',
    { headers: { Authorization: `Bearer ${token}` } }
  );
  const chData = await chRes.json();
  if (!chRes.ok || !chData.items?.length) {
    throw new Error(`Channel lookup failed: ${JSON.stringify(chData)}`);
  }
  const ch = chData.items[0];
  const uploadsId = ch.contentDetails.relatedPlaylists.uploads;

  // 2. Fetch all uploaded videos (up to 200)
  const seenIds = new Set();
  const videoIds = [];
  let pageToken = '';
  while (videoIds.length < 200) {
    const url = `https://www.googleapis.com/youtube/v3/playlistItems?part=contentDetails&playlistId=${encodeURIComponent(uploadsId)}&maxResults=50${pageToken ? `&pageToken=${encodeURIComponent(pageToken)}` : ''}`;
    const plRes = await fetch(url, { headers: { Authorization: `Bearer ${token}` } });
    const plData = await plRes.json();
    if (!plRes.ok) throw new Error(`PlaylistItems fetch failed: ${JSON.stringify(plData)}`);
    for (const item of plData.items || []) {
      const vid = item.contentDetails?.videoId;
      if (vid && !seenIds.has(vid)) {
        seenIds.add(vid);
        videoIds.push(vid);
      }
    }
    pageToken = plData.nextPageToken || '';
    if (!pageToken) break;
  }

  const allVideos = [];
  for (let i = 0; i < videoIds.length; i += 50) {
    const chunk = videoIds.slice(i, i + 50);
    const vRes = await fetch(
      `https://www.googleapis.com/youtube/v3/videos?part=snippet,statistics,status,contentDetails&id=${chunk.join(',')}`,
      { headers: { Authorization: `Bearer ${token}` } }
    );
    const vData = await vRes.json();
    if (!vRes.ok) throw new Error(`Videos metadata fetch failed: ${JSON.stringify(vData)}`);
    allVideos.push(...(vData.items || []));
  }

  // 3. Fetch 28d + 7d YouTube Analytics summaries & 28d per-video retention
  const endDate = new Date().toISOString().slice(0, 10);
  const start28 = new Date(Date.now() - 28 * 86400000).toISOString().slice(0, 10);
  const start7 = new Date(Date.now() - 7 * 86400000).toISOString().slice(0, 10);

  const [sum28Res, sum7Res, byVid28Res] = await Promise.all([
    queryAnalytics(token, {
      startDate: start28,
      endDate,
      metrics: 'views,estimatedMinutesWatched,averageViewDuration,averageViewPercentage,likes,subscribersGained',
    }),
    queryAnalytics(token, {
      startDate: start7,
      endDate,
      metrics: 'views,estimatedMinutesWatched,averageViewDuration,averageViewPercentage,likes,subscribersGained',
    }),
    queryAnalytics(token, {
      startDate: start28,
      endDate,
      dimensions: 'video',
      metrics: 'views,estimatedMinutesWatched,averageViewDuration,averageViewPercentage,likes,subscribersGained',
      sort: '-views',
      maxResults: '100',
    }),
  ]);

  const parseSummaryRow = (r) => {
    const row = r.ok ? r.data.rows?.[0] : null;
    if (!row) return null;
    return {
      views: Number(row[0] || 0),
      mins: Number(row[1] || 0),
      avd: Number(row[2] || 0),
      avp: Number(row[3] || 0),
      likes: Number(row[4] || 0),
      subs: Number(row[5] || 0),
    };
  };
  const sum28 = parseSummaryRow(sum28Res);
  const sum7 = parseSummaryRow(sum7Res);
  const retentionByVid = new Map();
  if (byVid28Res.ok && byVid28Res.data.rows?.length) {
    for (const row of byVid28Res.data.rows) {
      retentionByVid.set(row[0], {
        views: Number(row[1] || 0),
        mins: Number(row[2] || 0),
        avd: Number(row[3] || 0),
        avp: Number(row[4] || 0),
        likes: Number(row[5] || 0),
        subs: Number(row[6] || 0),
      });
    }
  }

  // 4. Load V4 & Rapid Map receipts, local files & previous snapshot
  const v4Receipt = fs.existsSync(V4_RECEIPT_PATH)
    ? JSON.parse(fs.readFileSync(V4_RECEIPT_PATH, 'utf8'))
    : { items: [] };
  const v4ById = new Map((v4Receipt.items || []).map((x) => [x.videoId, x]));
  const v4CatalogUploadedIds = new Set((v4Receipt.items || []).map((x) => x.id));

  const rapidMapsReceipt = fs.existsSync(RAPID_MAPS_RECEIPT_PATH)
    ? JSON.parse(fs.readFileSync(RAPID_MAPS_RECEIPT_PATH, 'utf8'))
    : { items: [] };
  const rapidMapById = new Map((rapidMapsReceipt.items || []).filter((x) => x && x.videoId).map((x) => [x.videoId, x]));

  const prevState = fs.existsSync(STATE_JSON_PATH)
    ? JSON.parse(fs.readFileSync(STATE_JSON_PATH, 'utf8'))
    : null;
  const prevPubSet = new Set(prevState?.publicVideoIds || []);

  const videoMap = new Map(allVideos.map((v) => [v.id, v]));
  const publicVids = allVideos
    .filter((v) => v.status?.privacyStatus === 'public')
    .sort((a, b) => Number(b.statistics?.viewCount || 0) - Number(a.statistics?.viewCount || 0));
  const scheduledVids = allVideos
    .filter((v) => v.status?.privacyStatus !== 'public' && v.status?.publishAt)
    .sort((a, b) => a.status.publishAt.localeCompare(b.status.publishAt));
  const unscheduledPrivateVids = allVideos
    .filter((v) => v.status?.privacyStatus !== 'public' && !v.status?.publishAt);

  const newlyPublished = prevState
    ? publicVids.filter((v) => !prevPubSet.has(v.id)).map((v) => ({ id: v.id, title: v.snippet?.title }))
    : [];

  // Shorts Runway calculation (includes V4 Shorts + vertical 2-Pass Rapid Maps up to 180s)
  const scheduledShorts = scheduledVids.filter((v) => isShortVideo(v, v4ById, rapidMapById));
  const scheduledLongs = scheduledVids.filter((v) => !isShortVideo(v, v4ById, rapidMapById));
  const lastShortPublishAt = scheduledShorts.length
    ? scheduledShorts[scheduledShorts.length - 1].status.publishAt
    : null;
  const runwayDays = lastShortPublishAt
    ? Math.max(0, Math.ceil((new Date(lastShortPublishAt).getTime() - Date.now()) / 86400000))
    : 0;
  const nextOpenShortDate = lastShortPublishAt
    ? new Date(new Date(lastShortPublishAt).getTime() + 86400000).toISOString().slice(0, 10)
    : new Date(Date.now() + 86400000).toISOString().slice(0, 10);

  // 5% User Studio Action Checklist (300+ views traction threshold)
  const PIN_VIEW_THRESHOLD = 300;
  const liveNeedsPin = [];
  const liveBelowThreshold = [];
  const waitingScheduledV4 = [];
  for (const item of v4Receipt.items || []) {
    const live = videoMap.get(item.videoId);
    const livePrivacy = live?.status?.privacyStatus || item.privacyStatus;
    const livePublishAt = live?.status?.publishAt || item.publishAt || null;
    const liveViews = Number(live?.statistics?.viewCount || 0);
    if (livePrivacy === 'public') {
      if (liveViews >= PIN_VIEW_THRESHOLD) {
        liveNeedsPin.push({ ...item, livePrivacy, livePublishAt, liveViews });
      } else {
        liveBelowThreshold.push({ ...item, livePrivacy, livePublishAt, liveViews });
      }
    } else {
      waitingScheduledV4.push({ ...item, livePrivacy, livePublishAt });
    }
  }

  // Local MP4 inventory
  const localMp4s = walkMp4s(EXPORTS_YT_DIR);
  const localV4CatalogUnuploaded = SHORTS_CATALOG.filter((s) => !v4CatalogUploadedIds.has(s.id));

  const totalViews = Number(ch.statistics?.viewCount || 0);
  const totalSubs = Number(ch.statistics?.subscriberCount || 0);
  const viewsDelta = prevState ? totalViews - Number(prevState.totalViews || 0) : null;
  const subsDelta = prevState ? totalSubs - Number(prevState.totalSubscribers || 0) : null;

  const syncedAt = new Date().toISOString();
  const stateObj = {
    syncedAt,
    channelTitle: ch.snippet?.title,
    customUrl: ch.snippet?.customUrl,
    totalViews,
    totalSubscribers: totalSubs,
    totalUploads: allVideos.length,
    publicCount: publicVids.length,
    scheduledCount: scheduledVids.length,
    scheduledShortsCount: scheduledShorts.length,
    scheduledLongsCount: scheduledLongs.length,
    unscheduledPrivateCount: unscheduledPrivateVids.length,
    lastShortPublishAt,
    runwayDays,
    nextOpenShortDate,
    publicVideoIds: publicVids.map((v) => v.id),
    summary7d: sum7,
    summary28d: sum28,
  };
  fs.writeFileSync(STATE_JSON_PATH, JSON.stringify(stateObj, null, 2), 'utf8');

  // Build Markdown Master Ledger
  const deltaStr = (d) => (d === null ? 'baseline' : d >= 0 ? `+${d}` : String(d));
  const pinSection = liveNeedsPin.length
    ? liveNeedsPin
        .map(
          (item) =>
            `- **LIVE NOW (${item.liveViews.toLocaleString('en-GB')} views) — Ready for 10s Studio Pin:** [${sanitizeMdCell(item.title)}](${item.studioUrl})\n` +
            `  - Paste & Pin comment: \`${item.pinnedComment}\`\n` +
            `  - Related Video (when V3.2 built): \`${item.relatedVideo}\``
        )
        .join('\n')
    : '- **Nothing for you to do today** — no live V4 Shorts have crossed 300+ views yet (skipping low-view pins).';

  const scheduledRows = scheduledVids.map((v) => {
    const dt = (v.status?.publishAt || '').slice(0, 16).replace('T', ' ') + ' UTC';
    const typeLabel = v4ById.has(v.id)
      ? 'V4 Short (Chirp 3)'
      : rapidMapById.has(v.id) || /2-Pass GCSE Rapid Map/i.test(v.snippet?.description || '')
        ? 'Rapid Map Short'
        : isShortVideo(v, v4ById, rapidMapById)
          ? 'Short'
          : 'Gallery Story';
    const studio = `https://studio.youtube.com/video/${v.id}/edit`;
    return `| ${dt} | ${typeLabel} | [${v.id}](https://youtu.be/${v.id}) · [Studio](${studio}) | ${sanitizeMdCell(v.snippet?.title)} |`;
  });

  const liveRows = publicVids.map((v) => {
    const views = Number(v.statistics?.viewCount || 0);
    const likes = Number(v.statistics?.likeCount || 0);
    const dur = fmtDur(parseIsoDurationSec(v.contentDetails?.duration));
    const pubDate = (v.snippet?.publishedAt || '').slice(0, 10);
    const ret = retentionByVid.get(v.id);
    const retStr = ret ? `${ret.avd}s (${ret.avp.toFixed(1)}%)` : 'pending';
    const typeTag = v4ById.has(v.id)
      ? 'V4 Short'
      : rapidMapById.has(v.id) || /2-Pass GCSE Rapid Map/i.test(v.snippet?.description || '')
        ? 'Rapid Map Short'
        : isShortVideo(v, v4ById, rapidMapById)
          ? 'Short'
          : 'Long-Form / Story';
    return `| ${views} | ${likes} | ${retStr} | ${dur} | ${pubDate} | ${typeTag} | [${v.id}](https://youtu.be/${v.id}) | ${sanitizeMdCell(v.snippet?.title)} |`;
  });

  const unschedRows = unscheduledPrivateVids.map((v) => {
    const priv = v.status?.privacyStatus || '?';
    const dur = fmtDur(parseIsoDurationSec(v.contentDetails?.duration));
    return `| \`${priv}\` | ${dur} | [${v.id}](https://youtu.be/${v.id}) | ${sanitizeMdCell(v.snippet?.title)} |`;
  });

  const localV4Rows = SHORTS_CATALOG.map((s) => {
    const rec = (v4Receipt.items || []).find((r) => r.id === s.id);
    const mp4Rel = `exports/youtube/${s.unitId}/${s.outFolder}/${s.outFolder}.mp4`;
    const exists = fs.existsSync(path.join(ROOT, mp4Rel));
    let status = 'Unbuilt';
    if (rec) {
      const live = videoMap.get(rec.videoId);
      status = live?.status?.privacyStatus === 'public'
        ? `Live (${live.statistics?.viewCount || 0} views)`
        : `Scheduled ${(live?.status?.publishAt || rec.publishAt || '').slice(0, 16).replace('T', ' ')} UTC`;
    } else if (s.id === 'weimar_hitler_1921') {
      status = exists ? 'Built locally — HELD until mid-Jan 2027 (legacy -hclNXniQoo active)' : 'Held';
    } else if (exists) {
      status = 'Built locally — Not uploaded';
    }
    return `| \`${s.id}\` | ${s.unitId} | ${sanitizeMdCell(s.title)} | ${exists ? 'Yes' : 'No'} | ${status} |`;
  });

  const v3LocalLessons = localMp4s.filter((f) => f.category === 'v3_2_lesson' || f.category === 'v3_pilot');
  const retiredCount = localMp4s.filter((f) => f.category === 'retired_cram').length;

  const runwayAlert = runwayDays < 5
    ? `⚠️ **Runway Low (${runwayDays} days left):** Prepare the next 4–5 V4 Shorts (suggested next slots starting **${nextOpenShortDate} 16:00 UTC**) or build V3.2 Long-Form guides for Elizabethan, Norman, Cold War & Medicine.`
    : `✅ **Healthy Runway (${runwayDays} days scheduled ahead, through ${(lastShortPublishAt || '').slice(0, 10)}):** Monitor 48h retention on each new V4 Short as it goes live, and prepare the next wave starting **${nextOpenShortDate} 16:00 UTC**.`;

  const md = `# YouTube Channel Master Tracker — HistoryStep (\`${ch.snippet?.customUrl || ch.id}\`)

> **Last Synced (Live API):** ${syncedAt}
> **Source of Truth Command:** \`node scripts/sync_youtube_channel_tracker.mjs\`
> **Master Inventory:** **${allVideos.length}** total uploads (**${publicVids.length}** live public · **${scheduledVids.length}** scheduled [\`${scheduledShorts.length}\` Shorts + \`${scheduledLongs.length}\` Gallery] · **${unscheduledPrivateVids.length}** unlisted/private)

---

## 1. Channel Pulse
- **Lifetime Channel Stats:** **${totalViews.toLocaleString()}** views (${deltaStr(viewsDelta)} since last sync) · **${totalSubs}** subscribers (${deltaStr(subsDelta)})
${sum7 ? `- **Last 7 Days (${start7} to ${endDate}):** **${sum7.views}** views · **${sum7.mins} mins** watch time · **${sum7.avd}s** avg view duration (**${sum7.avp.toFixed(1)}%** avg viewed) · **+${sum7.subs}** subs` : '- **Last 7 Days:** Analytics pending'}
${sum28 ? `- **Last 28 Days (${start28} to ${endDate}):** **${sum28.views}** views · **${sum28.mins} mins** watch time · **${sum28.avd}s** avg view duration (**${sum28.avp.toFixed(1)}%** avg viewed) · **+${sum28.subs}** subs` : '- **Last 28 Days:** Analytics pending'}
- **Shorts Runway:** Scheduled through **${lastShortPublishAt ? lastShortPublishAt.slice(0, 16).replace('T', ' ') + ' UTC' : 'None'}** (**${runwayDays} days** ahead · next open \`16:00 UTC\` slot: **${nextOpenShortDate}**)
- **Newly Live Since Last Sync:** ${newlyPublished.length ? newlyPublished.map((v) => `[${sanitizeMdCell(v.title)}](https://youtu.be/${v.id})`).join(', ') : 'None'}

---

## 2. Your 5% Studio Checklist (Only Things YouTube API Cannot Automate)
*YouTube blocks API calls for pinning comments and attaching a Short's Related Video link. Everything else is handled automatically.*

${pinSection}

${waitingScheduledV4.length ? `\n<details>\n<summary>Queued V4 Shorts Waiting to Go Public (${waitingScheduledV4.length})</summary>\n\n${waitingScheduledV4.map((item) => `- **${(item.livePublishAt || '').slice(0, 16).replace('T', ' ')} UTC** — [${sanitizeMdCell(item.title)}](${item.studioUrl}) · Pinned comment ready: \`${item.pinnedComment}\``).join('\n')}\n</details>` : ''}

---

## 3. Recommended Next Automated Move
${runwayAlert}

---

## 4. Scheduled Upload Queue (${scheduledVids.length} Videos)

| Scheduled Publish | Type | Link | Title |
| :--- | :--- | :--- | :--- |
${scheduledRows.join('\n')}

---

## 5. V4 Shorts Catalog Status (Built vs Uploaded vs Held)

| ID | Unit | Title | Rendered Locally | Channel Status |
| :--- | :--- | :--- | :---: | :--- |
${localV4Rows.join('\n')}

*(Note: Weimar pilot \`weimar_hitler_1921\` is intentionally held until mid-January 2027 because legacy V3 \`-hclNXniQoo\` is actively gaining views. Local V3.2/pilot MP4 count: ${v3LocalLessons.length}; retired local CRAM files excluded from upload: ${retiredCount}.)*

---

## 6. Live Public Videos (${publicVids.length})

| Views | Likes | 28d AVD (% Viewed) | Length | Published | Type | Video | Title |
| :---: | :---: | :---: | :---: | :---: | :--- | :--- | :--- |
${liveRows.join('\n')}

${unschedRows.length ? `\n---\n\n## 7. Unscheduled / Private / Unlisted Staging (${unscheduledPrivateVids.length})\n\n| Status | Length | Video | Title |\n| :---: | :---: | :--- | :--- |\n${unschedRows.join('\n')}` : ''}
`;

  fs.writeFileSync(TRACKER_MD_PATH, md, 'utf8');

  console.log(`\n📊 Synced CHANNEL_MASTER_TRACKER.md (${allVideos.length} channel videos: ${publicVids.length} public, ${scheduledVids.length} scheduled, ${unscheduledPrivateVids.length} unlisted/private)`);
  console.log(`   Views: ${totalViews} (${deltaStr(viewsDelta)}) | Subs: ${totalSubs} | Shorts Runway: ${runwayDays}d (next open ${nextOpenShortDate} 16:00 UTC)`);
  console.log(`   5% User Studio Actions Ready Now: ${liveNeedsPin.length}`);
}

main().catch((err) => {
  console.error('❌ Tracker sync failed:', err.message || err);
  process.exit(1);
});
