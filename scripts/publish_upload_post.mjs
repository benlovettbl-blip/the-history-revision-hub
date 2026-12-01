#!/usr/bin/env node
/**
 * scripts/publish_upload_post.mjs
 *
 * Zero-click multi-platform video publisher & scheduler for The History Revision Hub
 * via Upload-Post API (https://api.upload-post.com/api/upload).
 *
 * Reads credentials from gitignored `.env.uploadpost`:
 *   UPLOAD_POST_API_KEY=...
 *   UPLOAD_POST_USER=thehistoryrevisionhub
 *   UPLOAD_POST_FACEBOOK_PAGE_ID=1408200852386803
 *
 * Usage:
 *   node scripts/publish_upload_post.mjs <lesson_dir> [options]
 *
 * Options:
 *   --type=short1|short2|short3|shorts|long|all   Which asset(s) to schedule (default: shorts)
 *   --platforms=youtube,instagram,facebook        Comma-separated platforms (default: youtube,instagram,facebook)
 *   --start-date=YYYY-MM-DD                       First publish date (default: tomorrow)
 *   --time=HH:MM                                  Publish time (default: 16:00)
 *   --timezone=Europe/London                      IANA timezone (default: Europe/London)
 *   --dry-run                                     Preview payloads without calling the API
 *
 * Example (test 1 Short):
 *   node scripts/publish_upload_post.mjs exports/youtube/weimar_nazi_germany/L02_Early_Challenges_1919-1923 --type=short1 --start-date=2026-12-02 --time=16:00
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const ENV_PATH = path.join(ROOT, '.env.uploadpost');
const API_URL = 'https://api.upload-post.com/api/upload';

function loadEnv(filePath) {
  if (!fs.existsSync(filePath)) {
    throw new Error(`Missing ${filePath}. Create it with UPLOAD_POST_API_KEY and UPLOAD_POST_USER.`);
  }
  const env = {};
  for (const rawLine of fs.readFileSync(filePath, 'utf8').split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith('#')) continue;
    const eq = line.indexOf('=');
    if (eq === -1) continue;
    env[line.slice(0, eq).trim()] = line.slice(eq + 1).trim();
  }
  return env;
}

function parseArgs(argv) {
  const opts = {
    lessonDir: null,
    type: 'shorts',
    platforms: ['youtube', 'instagram', 'facebook'],
    startDate: null,
    time: '16:00',
    timezone: 'Europe/London',
    dryRun: false,
  };
  for (const arg of argv) {
    if (!arg.startsWith('--') && !opts.lessonDir) {
      opts.lessonDir = arg;
    } else if (arg.startsWith('--type=')) {
      opts.type = arg.slice('--type='.length).toLowerCase();
    } else if (arg.startsWith('--platforms=')) {
      opts.platforms = arg
        .slice('--platforms='.length)
        .split(',')
        .map((s) => s.trim().toLowerCase())
        .filter(Boolean);
    } else if (arg.startsWith('--start-date=')) {
      opts.startDate = arg.slice('--start-date='.length).trim();
    } else if (arg.startsWith('--time=')) {
      opts.time = arg.slice('--time='.length).trim();
    } else if (arg.startsWith('--timezone=')) {
      opts.timezone = arg.slice('--timezone='.length).trim();
    } else if (arg === '--dry-run') {
      opts.dryRun = true;
    }
  }
  if (!opts.lessonDir) {
    throw new Error('Missing <lesson_dir>. Example: node scripts/publish_upload_post.mjs exports/youtube/weimar_nazi_germany/L02_Early_Challenges_1919-1923 --type=short1');
  }
  if (!opts.startDate) {
    const d = new Date(Date.now() + 24 * 60 * 60 * 1000);
    opts.startDate = d.toISOString().slice(0, 10);
  }
  return opts;
}

function parseUploadGuide(lessonDir) {
  const absDir = path.resolve(ROOT, lessonDir);
  if (!fs.existsSync(absDir)) {
    throw new Error(`Lesson directory not found: ${absDir}`);
  }
  const files = fs.readdirSync(absDir);
  const guideName = files.find((f) => /^UPLOAD_GUIDE.*\.md$/i.test(f));
  if (!guideName) {
    throw new Error(`No UPLOAD_GUIDE*.md found in ${absDir}`);
  }
  const md = fs.readFileSync(path.join(absDir, guideName), 'utf8');
  const sections = md.split(/\r?\n---\r?\n/);
  const items = [];

  for (const sec of sections) {
    const fileMatch = sec.match(/\*\*File:\*\*\s*`([^`]+)`/);
    if (!fileMatch) continue;
    const file = fileMatch[1].trim();
    const thumbMatch = sec.match(/\*\*Thumbnail:\*\*\s*`([^`]+)`/);
    const titleMatch = sec.match(/\*\*Title:\*\*\s*\r?\n```text\r?\n([\s\S]*?)\r?\n```/);
    const descMatch = sec.match(/\*\*(?:Description|Caption \/ Description):\*\*\s*\r?\n```text\r?\n([\s\S]*?)\r?\n```/);
    const isShort = /Short\s*#(\d+)/i.test(sec) || /_Short\d+/i.test(file);
    const shortNumMatch = sec.match(/Short\s*#(\d+)/i) || file.match(/_Short(\d+)/i);
    const kind = isShort ? `short${shortNumMatch ? shortNumMatch[1] : ''}` : 'long';

    items.push({
      kind,
      isShort,
      file,
      filePath: path.join(absDir, file),
      thumbnail: thumbMatch ? thumbMatch[1].trim() : null,
      thumbnailPath: thumbMatch ? path.join(absDir, thumbMatch[1].trim()) : null,
      title: titleMatch ? titleMatch[1].trim() : path.basename(file, '.mp4'),
      description: descMatch ? descMatch[1].trim() : '',
    });
  }
  return { absDir, items };
}

function addDays(isoDate, days) {
  const d = new Date(`${isoDate}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

async function scheduleVideo(env, item, platforms, scheduledDateIso, timezone, dryRun) {
  if (!fs.existsSync(item.filePath)) {
    throw new Error(`Video file missing: ${item.filePath}`);
  }

  // Long-form 16:9 videos only go to YouTube (and Facebook VIDEO if requested, never Instagram Reels)
  const effectivePlatforms = item.isShort
    ? platforms
    : platforms.filter((p) => p === 'youtube' || p === 'facebook');

  console.log(`\n📦 [${item.kind.toUpperCase()}] ${item.file}`);
  console.log(`   Platforms:  ${effectivePlatforms.join(', ')}`);
  console.log(`   Scheduled:  ${scheduledDateIso} (${timezone})`);
  console.log(`   Title:      ${item.title}`);
  console.log(`   Size:       ${(fs.statSync(item.filePath).size / (1024 * 1024)).toFixed(2)} MB`);

  if (dryRun) {
    console.log('   [DRY RUN] Skipping API upload.');
    return { dryRun: true, item: item.file, platforms: effectivePlatforms, scheduled_date: scheduledDateIso };
  }

  const form = new FormData();
  form.append('user', env.UPLOAD_POST_USER);
  for (const p of effectivePlatforms) {
    form.append('platform[]', p);
  }

  const videoBytes = fs.readFileSync(item.filePath);
  form.append('video', new Blob([videoBytes], { type: 'video/mp4' }), path.basename(item.filePath));
  form.append('title', item.title);
  if (item.description) {
    form.append('description', item.description);
    form.append('youtube_description', item.description);
    form.append('instagram_title', item.description);
    form.append('facebook_title', item.description);
  }
  form.append('youtube_title', item.title);
  form.append('privacyStatus', 'public');
  form.append('scheduled_date', scheduledDateIso);
  form.append('timezone', timezone);
  form.append('async_upload', 'true');

  if (effectivePlatforms.includes('instagram')) {
    form.append('media_type', 'REELS');
  }
  if (effectivePlatforms.includes('facebook')) {
    if (!env.UPLOAD_POST_FACEBOOK_PAGE_ID) {
      throw new Error('UPLOAD_POST_FACEBOOK_PAGE_ID is missing in .env.uploadpost');
    }
    form.append('facebook_page_id', env.UPLOAD_POST_FACEBOOK_PAGE_ID);
    form.append('facebook_media_type', item.isShort ? 'REELS' : 'VIDEO');
  }
  if (!item.isShort && item.thumbnailPath && fs.existsSync(item.thumbnailPath)) {
    const thumbBytes = fs.readFileSync(item.thumbnailPath);
    form.append('thumbnail', new Blob([thumbBytes], { type: 'image/png' }), path.basename(item.thumbnailPath));
  }

  const res = await fetch(API_URL, {
    method: 'POST',
    headers: {
      Authorization: `Apikey ${env.UPLOAD_POST_API_KEY}`,
    },
    body: form,
  });

  const text = await res.text();
  let json;
  try {
    json = JSON.parse(text);
  } catch {
    json = { raw: text };
  }

  if (!res.ok) {
    throw new Error(`Upload-Post API error (${res.status}): ${JSON.stringify(json)}`);
  }

  console.log(`   ✅ API Response (${res.status}):`, JSON.stringify(json));
  return {
    file: item.file,
    kind: item.kind,
    platforms: effectivePlatforms,
    scheduled_date: scheduledDateIso,
    timezone,
    response: json,
    uploaded_at: new Date().toISOString(),
  };
}

async function main() {
  const env = loadEnv(ENV_PATH);
  const opts = parseArgs(process.argv.slice(2));
  const { absDir, items } = parseUploadGuide(opts.lessonDir);

  let selected = [];
  if (opts.type === 'all') {
    selected = items;
  } else if (opts.type === 'shorts') {
    selected = items.filter((i) => i.isShort);
  } else if (opts.type === 'long') {
    selected = items.filter((i) => !i.isShort);
  } else {
    selected = items.filter((i) => i.kind === opts.type);
  }

  if (selected.length === 0) {
    throw new Error(`No items matched --type=${opts.type} in ${absDir}. Available: ${items.map((i) => i.kind).join(', ')}`);
  }

  const receipts = [];
  for (let idx = 0; idx < selected.length; idx++) {
    const item = selected[idx];
    const dateStr = addDays(opts.startDate, idx);
    const scheduledIso = `${dateStr}T${opts.time}:00Z`;
    const result = await scheduleVideo(env, item, opts.platforms, scheduledIso, opts.timezone, opts.dryRun);
    receipts.push(result);
  }

  if (!opts.dryRun) {
    const receiptPath = path.join(absDir, 'UPLOAD_POST_RECEIPT.json');
    const existing = fs.existsSync(receiptPath) ? JSON.parse(fs.readFileSync(receiptPath, 'utf8')) : [];
    fs.writeFileSync(receiptPath, JSON.stringify([...existing, ...receipts], null, 2));
    console.log(`\n🧾 Saved receipt to ${receiptPath}`);
  }
}

main().catch((err) => {
  console.error('\n❌ Failed:', err.message);
  process.exit(1);
});
