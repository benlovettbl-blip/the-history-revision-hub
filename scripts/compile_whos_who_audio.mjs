#!/usr/bin/env node
/**
 * scripts/compile_whos_who_audio.mjs
 *
 * Compiles Key Figure Exam Dossier ("Who's Who") Audio sidecars:
 *   Input:  data/whos_who_audio/<unitId>.json (16 figures/unit, 4-beat unit-locked exam script)
 *   Output: public/audio/whos_who/<unitId>/<slug>.mp3 (24kHz mono 36k)
 *           public/audio/whos_who/<unitId>/audio_hashes.json (SHA-256 delta cache)
 *           public/audio/whos_who/<unitId>/timings.json (Whisper-aligned sentence timings)
 *           public/data/whos_who_audio/<unitId>.json (lightweight web/QR player manifest)
 *
 * Usage:
 *   node scripts/compile_whos_who_audio.mjs cme_new gcse_cold_war
 *   node scripts/compile_whos_who_audio.mjs --all
 *   node scripts/compile_whos_who_audio.mjs --all --dry-run
 */
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { resolveGeminiApiKey, ensureHouseVoiceId } from './studio_voice_registry.mjs';
import { expandBritishDatesForSpeech } from './spoken_date_normalizer.mjs';
import { alignSentencesToMp3, splitIntoAlignedSentences } from './extract_audio_timings.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const SPECS_DIR = path.join(ROOT, 'data/whos_who_audio');
const PUB_DATA_DIR = path.join(ROOT, 'public/data/whos_who_audio');
const PUB_AUDIO_DIR = path.join(ROOT, 'public/audio/whos_who');

const sha256 = (s) => crypto.createHash('sha256').update(String(s || ''), 'utf8').digest('hex').slice(0, 16);

const BANNED_PATTERNS = [
  new RegExp('\\b' + 'meon' + 'cross\\b', 'i'),
  /\bhanging today in\b/i,
  /\bcurrently in the\b/i,
  /\bcurrently on display\b/i,
  /\bpage\s+\d+\b/i,
  /\bKT\s*\d+\.\d+/i,
  /\bLesson\s+\d+\b/i,
];

function getDurationSec(filePath) {
  try {
    const out = execFileSync(
      'ffprobe',
      ['-v', 'error', '-show_entries', 'format=duration', '-of', 'default=noprint_wrappers=1:nokey=1', filePath],
      { encoding: 'utf8' }
    ).trim();
    return Number((Number(out) || 0).toFixed(2));
  } catch {
    return 0;
  }
}

function validateSpec(spec) {
  const errs = [];
  if (!spec.unitId || !spec.title || !Array.isArray(spec.figures)) {
    return [`Invalid top-level schema for ${spec.unitId}`];
  }
  if (spec.figures.length !== 16) {
    errs.push(`[${spec.unitId}] Expected 16 figures, got ${spec.figures.length}`);
  }
  const seenSlugs = new Set();
  for (const f of spec.figures) {
    if (!f.slug || seenSlugs.has(f.slug)) errs.push(`[${spec.unitId}] Duplicate/missing slug: ${f.slug}`);
    seenSlugs.add(f.slug);
    const words = String(f.script || '').trim().split(/\s+/).filter(Boolean).length;
    if (words < 80 || words > 165) errs.push(`[${spec.unitId}/${f.slug}] Script word count ${words} outside 80..165`);
    if (!['male_historian', 'female_historian'].includes(f.voiceKey)) {
      errs.push(`[${spec.unitId}/${f.slug}] Invalid voiceKey: ${f.voiceKey}`);
    }
    if (!Array.isArray(f.facts) || f.facts.length !== 3) {
      errs.push(`[${spec.unitId}/${f.slug}] Expected 3 facts`);
    }
    if (!f.dontMixUp || String(f.dontMixUp).trim().length < 15) {
      errs.push(`[${spec.unitId}/${f.slug}] Missing dontMixUp contrast`);
    }
    for (const pat of BANNED_PATTERNS) {
      if (pat.test(String(f.script || '')) || pat.test(String(f.dontMixUp || ''))) {
        errs.push(`[${spec.unitId}/${f.slug}] Violates Evergreen/sanitization rule: ${pat}`);
      }
    }
    if (f.image) {
      const disk = path.join(ROOT, 'public', String(f.image).replace(/^\/+/, ''));
      if (!fs.existsSync(disk)) errs.push(`[${spec.unitId}/${f.slug}] Missing image: ${f.image}`);
    }
  }
  return errs;
}

function encodeWavToMp3(wavBuf, outMp3) {
  const tmpWav = `${outMp3}.${process.pid}.${Math.random().toString(36).slice(2, 6)}.wav`;
  fs.mkdirSync(path.dirname(outMp3), { recursive: true });
  fs.writeFileSync(tmpWav, wavBuf);
  try {
    execFileSync(
      'ffmpeg',
      ['-y', '-i', tmpWav, '-af', 'apad=pad_dur=0.25', '-codec:a', 'libmp3lame', '-ar', '24000', '-ac', '1', '-b:a', '36k', outMp3],
      { stdio: 'ignore' }
    );
  } finally {
    if (fs.existsSync(tmpWav)) fs.unlinkSync(tmpWav);
  }
  return fs.statSync(outMp3).size;
}

async function runBatchChunk(apiKey, voiceId, jobs, tag) {
  const inlineRequests = jobs.map((j) => ({
    request: {
      contents: [
        {
          role: 'user',
          parts: [{ text: `${j.spoken} <short pause>`, speech_metadata: { style: j.style } }],
        },
      ],
      generationConfig: {
        responseModalities: ['AUDIO'],
        speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName: voiceId } } },
      },
    },
  }));
  let batchName = null;
  for (let attempt = 1; attempt <= 5; attempt++) {
    const res = await fetch('https://generativelanguage.googleapis.com/v1beta/models/gemini-3.8-flash-tts:batchGenerateContent', {
      method: 'POST',
      headers: { 'x-goog-api-key': apiKey, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        batch: { display_name: `hs-ww-${tag}-${Date.now()}-${Math.random().toString(36).slice(2,5)}`, input_config: { requests: { requests: inlineRequests } } },
      }),
    });
    if (res.ok) {
      batchName = (await res.json()).name;
      break;
    }
    const errText = await res.text().catch(() => '');
    console.warn(`⚠️ Batch create retry ${attempt}/5 (${res.status}) for ${tag}: ${errText.slice(0, 140)}`);
    if (attempt === 5) throw new Error(`Batch create failed (${res.status}): ${errText.slice(0, 200)}`);
    await new Promise((r) => setTimeout(r, attempt * 6000));
  }
  console.log(`📦 Submitted ${batchName} (${jobs.length} clips, ${tag})`);
  for (let poll = 1; poll <= 240; poll++) {
    await new Promise((r) => setTimeout(r, 5000));
    const pr = await fetch(`https://generativelanguage.googleapis.com/v1beta/${batchName}`, {
      headers: { 'x-goog-api-key': apiKey },
    }).catch(() => null);
    if (!pr || !pr.ok) continue;
    const pj = await pr.json();
    const state = pj.metadata?.state || '';
    if (state === 'BATCH_STATE_SUCCEEDED') {
      const resps = pj.response?.inlinedResponses?.inlinedResponses || pj.response?.inlinedResponses || [];
      resps.forEach((entry, idx) => {
        const j = jobs[idx];
        const b64 = entry?.response?.candidates?.[0]?.content?.parts?.find((p) => p.inlineData?.data)?.inlineData?.data;
        if (!b64) throw new Error(`Missing audio bytes for ${j.label}`);
        const bytes = encodeWavToMp3(Buffer.from(b64, 'base64'), j.outMp3);
        j.onComplete(bytes);
      });
      console.log(`✅ Completed ${batchName} (${jobs.length} clips, ${tag})`);
      return;
    }
    if (state === 'BATCH_STATE_FAILED' || state === 'BATCH_STATE_CANCELLED') {
      throw new Error(`Batch ${batchName} failed: ${JSON.stringify(pj.error || {})}`);
    }
  }
  throw new Error(`Batch timed out: ${batchName}`);
}

async function main() {
  const args = process.argv.slice(2);
  const dryRun = args.includes('--dry-run');
  const allFlag = args.includes('--all');
  let unitIds = args.filter((a) => !a.startsWith('-'));
  if (allFlag) {
    unitIds = fs.readdirSync(SPECS_DIR).filter((f) => f.endsWith('.json')).map((f) => f.replace(/\.json$/, '')).sort();
  }
  if (!unitIds.length) {
    console.error('Usage: node scripts/compile_whos_who_audio.mjs <unitId...> | --all [--dry-run]');
    process.exit(1);
  }

  const allErrors = [];
  const loaded = [];
  const pendingJobs = [];
  let cachedCount = 0;

  for (const unitId of unitIds) {
    const specPath = path.join(SPECS_DIR, `${unitId}.json`);
    if (!fs.existsSync(specPath)) {
      allErrors.push(`Missing spec: ${specPath}`);
      continue;
    }
    const spec = JSON.parse(fs.readFileSync(specPath, 'utf8'));
    const errs = validateSpec(spec);
    if (errs.length) {
      allErrors.push(...errs);
      continue;
    }
    const audioDir = path.join(PUB_AUDIO_DIR, unitId);
    const hashPath = path.join(audioDir, 'audio_hashes.json');
    const timingsPath = path.join(audioDir, 'timings.json');
    const hObj = fs.existsSync(hashPath) ? JSON.parse(fs.readFileSync(hashPath, 'utf8')) : { version: 1, clips: {} };
    if (!hObj.clips) hObj.clips = {};
    const tObj = fs.existsSync(timingsPath) ? JSON.parse(fs.readFileSync(timingsPath, 'utf8')) : {};

    loaded.push({ unitId, spec, audioDir, hashPath, timingsPath, hObj, tObj });

    for (const f of spec.figures) {
      const spoken = expandBritishDatesForSpeech(String(f.script || '').trim());
      const style = f.voiceKey === 'male_historian'
        ? 'warm, crisp, authoritative British male GCSE history teacher delivering a brisk, memorable 4-beat exam profile'
        : 'warm, crisp, engaging British female GCSE history teacher delivering a brisk, memorable 4-beat exam profile';
      const h = sha256(`${f.voiceKey}::${spoken}`);
      const outMp3 = path.join(audioDir, `${f.slug}.mp3`);
      if (hObj.clips[f.slug]?.hash === h && fs.existsSync(outMp3)) {
        cachedCount++;
        continue;
      }
      pendingJobs.push({
        label: `${unitId}/${f.slug}.mp3`,
        unitId,
        slug: f.slug,
        voiceKey: f.voiceKey,
        style,
        spoken,
        rawText: f.script,
        hash: h,
        outMp3,
        onComplete(bytes) {
          hObj.clips[f.slug] = { hash: h, bytes, voiceKey: f.voiceKey, updatedAt: new Date().toISOString() };
          tObj[f.slug] = alignSentencesToMp3(outMp3, f.script);
        },
      });
    }
  }

  if (allErrors.length) {
    console.error('❌ Pre-TTS validation failed:\n' + allErrors.map((e) => '  - ' + e).join('\n'));
    process.exit(1);
  }

  console.log(`🎙️ Who's Who Compiler: ${unitIds.length} unit(s) validated | ${cachedCount} cached | ${pendingJobs.length} queued`);
  if (dryRun) return;

  if (pendingJobs.length > 0) {
    const apiKey = resolveGeminiApiKey();
    if (!apiKey) throw new Error('Missing GEMINI_API_KEY');
    const byVoice = new Map();
    for (const j of pendingJobs) {
      if (!byVoice.has(j.voiceKey)) byVoice.set(j.voiceKey, []);
      byVoice.get(j.voiceKey).push(j);
    }
    const tasks = [];
    for (const [vk, list] of byVoice.entries()) {
      const vid = await ensureHouseVoiceId(apiKey, vk);
      const chunks = [];
      for (let i = 0; i < list.length; i += 15) chunks.push(list.slice(i, i + 15));
      tasks.push((async () => {
        // Run 2 batches concurrently per voice to keep throughput crisp without hitting 429 walls
        for (let ci = 0; ci < chunks.length; ci += 2) {
          await Promise.all(chunks.slice(ci, ci + 2).map((ch, off) =>
            runBatchChunk(apiKey, vid, ch, `${vk}-${ci + off + 1}`)
          ));
        }
      })());
    }
    await Promise.all(tasks);
  }

  // Write hashes, timings, and web player manifests
  fs.mkdirSync(PUB_DATA_DIR, { recursive: true });
  for (const item of loaded) {
    fs.mkdirSync(item.audioDir, { recursive: true });
    fs.writeFileSync(item.hashPath, JSON.stringify(item.hObj, null, 2) + '\n', 'utf8');
    fs.writeFileSync(item.timingsPath, JSON.stringify(item.tObj, null, 2) + '\n', 'utf8');
    const manifest = {
      unitId: item.unitId,
      title: item.spec.title,
      board: item.spec.board,
      setLabels: item.spec.setLabels || ['Figures 1–8', 'Figures 9–16'],
      figures: item.spec.figures.map((f) => {
        const mp3Path = path.join(item.audioDir, `${f.slug}.mp3`);
        const rawTiming = item.tObj[f.slug];
        const sentTexts = splitIntoAlignedSentences(f.script);
        const sentSpans = Array.isArray(rawTiming?.sentences) ? rawTiming.sentences : [];
        const alignedTimings = sentSpans.map((span, idx) => ({
          start: Number(span[0]) || 0,
          end: Number(span[1]) || 0,
          text: sentTexts[idx] || '',
        })).filter((c) => c.text);
        return {
          num: f.num,
          slug: f.slug,
          name: f.name,
          role: f.role,
          dates: f.dates,
          ktNum: f.ktNum,
          image: f.image || null,
          voiceKey: f.voiceKey,
          voiceLabel: f.voiceKey === 'male_historian' ? 'British Male Historian' : 'British Female Historian',
          audioUrl: `/audio/whos_who/${item.unitId}/${f.slug}.mp3`,
          durationSec: fs.existsSync(mp3Path) ? getDurationSec(mp3Path) : 0,
          facts: f.facts,
          dontMixUp: f.dontMixUp,
          timings: alignedTimings,
        };
      }),
    };
    fs.writeFileSync(path.join(PUB_DATA_DIR, `${item.unitId}.json`), JSON.stringify(manifest, null, 2) + '\n', 'utf8');
  }
  console.log(`🎉 Who's Who compilation COMPLETE (${loaded.length} units, ${pendingJobs.length} new clips, ${cachedCount} cached).`);
}

main().catch((err) => {
  console.error('❌ Who\'s Who compile failed:', err);
  process.exit(1);
});
