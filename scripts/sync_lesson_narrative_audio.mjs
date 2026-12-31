#!/usr/bin/env node
/**
 * scripts/sync_lesson_narrative_audio.mjs
 *
 * Dedicated 50%-Off Gemini Batch-TTS Lesson Narrative Block Synthesizer + Acoustic
 * `timings.json` Synchronizer for HistoryStep.
 *
 * - Synthesizes ONLY missing or SHA-256 hash-stale narrative blocks (`public/audio/lessons/<unit>/<lessonId>_bN.mp3`).
 * - 100% resumable: writes each MP3 + `audio_hashes.json` immediately after every chunk.
 * - NEVER touches Quick Story HTMLs (`visual_sheets/*.html`) or lesson prose.
 * - Immediately rebuilds exact acoustic sentence `timings.json` via `buildUnitLessonTimingsJson`
 *   after each unit so `speech.js` Path A yellow karaoke highlighting stays 100% locked.
 *
 * Usage:
 *   node scripts/sync_lesson_narrative_audio.mjs <unit1> [unit2 ...]
 *   node scripts/sync_lesson_narrative_audio.mjs --unvoiced
 *   node scripts/sync_lesson_narrative_audio.mjs --stale
 *   node scripts/sync_lesson_narrative_audio.mjs --all
 *   node scripts/sync_lesson_narrative_audio.mjs --all --dry-run
 */

import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import {
  UNIT_VOICE_ASSIGNMENTS,
  getUnitLessonVoicePersona,
  resolveGeminiApiKey,
  ensureHouseVoiceId,
} from './studio_voice_registry.mjs';
import { cleanNarrativeBlockForTts } from './sync_unit_studio_media.mjs';
import { buildUnitLessonTimingsJson } from './extract_audio_timings.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');

const NON_PROSE_BLOCK_TYPES = new Set([
  'interactive_hotspot_map',
  'causal_diagram',
  'interactive_map',
  'photo_slider',
  'flip_card_gallery',
]);

const UNVOICED_11 = [
  'crime_punishment',
  'migrants_britain',
  'warfare_british_society',
  'american_west',
  'anglo_saxon_norman',
  'henry_viii_ministers',
  'aqa_germany',
  'aqa_america_opportunity',
  'aqa_conflict_interwar',
  'aqa_cold_war',
  'ocr_persian_empire',
  'ocr_alexander',
  'ocr_foundations_of_rome',
  'ocr_cleopatra',
];

function sha256(str) {
  return crypto.createHash('sha256').update(String(str || ''), 'utf8').digest('hex').slice(0, 16);
}

function writeFileWithRetrySync(filePath, content) {
  fs.mkdirSync(path.dirname(filePath), { recursive: true });
  for (let attempt = 1; attempt <= 8; attempt++) {
    try {
      const tmp = `${filePath}.${process.pid}.${Math.random().toString(36).slice(2, 7)}.tmp`;
      fs.writeFileSync(tmp, content, 'utf8');
      fs.renameSync(tmp, filePath);
      return;
    } catch (err) {
      if (attempt === 8) throw err;
      const waitUntil = Date.now() + attempt * 150;
      while (Date.now() < waitUntil) {}
    }
  }
}

function encodeWavBufferToMp3(wavBuffer, outMp3Path) {
  const tmpWav = `${outMp3Path}.batch.${process.pid}.${Math.random().toString(36).slice(2, 7)}.wav`;
  fs.mkdirSync(path.dirname(outMp3Path), { recursive: true });
  fs.writeFileSync(tmpWav, wavBuffer);
  try {
    execFileSync(
      'ffmpeg',
      ['-y', '-i', tmpWav, '-af', 'apad=pad_dur=0.28', '-codec:a', 'libmp3lame', '-ar', '24000', '-ac', '1', '-b:a', '36k', outMp3Path],
      { stdio: 'ignore' },
    );
  } finally {
    if (fs.existsSync(tmpWav)) fs.unlinkSync(tmpWav);
  }
  return fs.statSync(outMp3Path).size;
}

async function synthesizeSingleFallback(apiKey, voiceId, persona, job) {
  const cleanBody = String(job.text).replace(/\s+/g, ' ').trim();
  const bodyWithEndPause = cleanBody.endsWith('<short pause>') ? cleanBody : `${cleanBody} <short pause>`;
  for (let attempt = 1; attempt <= 4; attempt++) {
    const res = await fetch(
      'https://generativelanguage.googleapis.com/v1beta/models/gemini-3.8-flash-tts:generateContent',
      {
        method: 'POST',
        headers: { 'x-goog-api-key': apiKey, 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ role: 'user', parts: [{ text: bodyWithEndPause, speech_metadata: { style: persona.style } }] }],
          generationConfig: {
            responseModalities: ['AUDIO'],
            speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName: voiceId } } },
          },
        }),
      },
    );
    if (res.ok) {
      const data = await res.json();
      const b64 = data?.candidates?.[0]?.content?.parts?.find((p) => p.inlineData?.data)?.inlineData?.data;
      if (b64) {
        const bytes = encodeWavBufferToMp3(Buffer.from(b64, 'base64'), job.outMp3Path);
        job.onComplete(bytes);
        return bytes;
      }
    }
    await new Promise((r) => setTimeout(r, attempt * 6000));
  }
  throw new Error(`Fallback single synthesis failed for ${job.label}`);
}

async function runBatchTtsJobs(apiKey, voiceId, persona, jobs, unitTag) {
  if (jobs.length === 0) return;

  const CHUNK_SIZE = 15;
  const BATCH_CONCURRENCY = 5;
  const chunks = [];
  for (let offset = 0; offset < jobs.length; offset += CHUNK_SIZE) {
    chunks.push(jobs.slice(offset, offset + CHUNK_SIZE));
  }

  let completedTotal = 0;
  let chunkCursor = 0;
  const failedFallbacks = [];

  async function processSingleBatchChunk(chunk, chunkNum) {
    console.log(
      `📦 [${unitTag} · Batch ${chunkNum}/${chunks.length}] Submitting ${chunk.length} block(s) at 50% off via [${persona.label}]...`,
    );

    const inlineRequests = chunk.map((job) => {
      const cleanBody = String(job.text).replace(/\s+/g, ' ').trim();
      const bodyWithEndPause = cleanBody.endsWith('<short pause>') ? cleanBody : `${cleanBody} <short pause>`;
      return {
        request: {
          contents: [
            {
              role: 'user',
              parts: [{ text: bodyWithEndPause, speech_metadata: { style: persona.style } }],
            },
          ],
          generationConfig: {
            responseModalities: ['AUDIO'],
            speechConfig: {
              voiceConfig: {
                prebuiltVoiceConfig: { voiceName: voiceId },
              },
            },
          },
        },
      };
    });

    let batchName = null;
    for (let attempt = 1; attempt <= 5; attempt++) {
      const createRes = await fetch(
        'https://generativelanguage.googleapis.com/v1beta/models/gemini-3.8-flash-tts:batchGenerateContent',
        {
          method: 'POST',
          headers: { 'x-goog-api-key': apiKey, 'Content-Type': 'application/json' },
          body: JSON.stringify({
            batch: {
              display_name: `hrh-narr-${unitTag}-${Date.now()}-${chunkNum}`,
              input_config: { requests: { requests: inlineRequests } },
            },
          }),
        },
      );
      if (createRes.ok) {
        const created = await createRes.json();
        batchName = created.name;
        break;
      }
      const errBody = (await createRes.text()).slice(0, 300);
      if (attempt === 5) throw new Error(`Batch create failed (${createRes.status}): ${errBody}`);
      console.warn(`   ⚠️  [${unitTag}] Batch ${chunkNum} retry (${createRes.status}) in ${attempt * 10}s...`);
      await new Promise((r) => setTimeout(r, attempt * 10000));
    }

    let batchResult = null;
    for (let poll = 1; poll <= 45; poll++) {
      await new Promise((r) => setTimeout(r, 8000));
      let pollRes;
      try {
        pollRes = await fetch(`https://generativelanguage.googleapis.com/v1beta/${batchName}`, {
          headers: { 'x-goog-api-key': apiKey },
        });
      } catch {
        continue;
      }
      if (!pollRes.ok) continue;
      const pollJson = await pollRes.json();
      const state = pollJson.metadata?.state || '';
      if (state === 'BATCH_STATE_SUCCEEDED') {
        batchResult = pollJson;
        break;
      }
      if (state === 'BATCH_STATE_FAILED' || state === 'BATCH_STATE_CANCELLED') {
        throw new Error(`Batch ${batchName} ended in ${state}: ${JSON.stringify(pollJson.error || {})}`);
      }
    }

    if (!batchResult) {
      console.warn(`   ⚠️  Batch ${batchName} stalled >6m; queueing ${chunk.length} block(s) for direct fallback synthesis.`);
      failedFallbacks.push(...chunk);
      return;
    }

    const responses =
      batchResult.response?.inlinedResponses?.inlinedResponses ||
      batchResult.response?.inlinedResponses ||
      [];

    for (let idx = 0; idx < chunk.length; idx++) {
      const job = chunk[idx];
      const entry = responses[idx];
      const b64 = entry?.response?.candidates?.[0]?.content?.parts?.find((p) => p.inlineData?.data)
        ?.inlineData?.data;
      if (!b64) {
        console.warn(`   ⚠️  Missing inlineData in batch response for ${job.label}; queueing fallback retry.`);
        failedFallbacks.push(job);
        continue;
      }
      const bytes = encodeWavBufferToMp3(Buffer.from(b64, 'base64'), job.outMp3Path);
      job.onComplete(bytes);
      completedTotal++;
      if (completedTotal % 15 === 0 || completedTotal === jobs.length) {
        console.log(`   [${unitTag} ${completedTotal}/${jobs.length}] ✓ ${job.label} (${Math.round(bytes / 1024)} KB)`);
      }
    }
  }

  async function batchWorker(workerIdx) {
    if (workerIdx > 0) await new Promise((r) => setTimeout(r, workerIdx * 1000));
    while (chunkCursor < chunks.length) {
      const idx = chunkCursor++;
      if (idx >= chunks.length) break;
      await processSingleBatchChunk(chunks[idx], idx + 1);
    }
  }

  await Promise.all(Array.from({ length: Math.min(BATCH_CONCURRENCY, chunks.length) }, (_, i) => batchWorker(i)));

  for (const job of failedFallbacks) {
    console.log(`   🔁 Fallback synthesis for ${job.label}...`);
    const bytes = await synthesizeSingleFallback(apiKey, voiceId, persona, job);
    completedTotal++;
    console.log(`   [${unitTag} ${completedTotal}/${jobs.length}] ✓ fallback ${job.label} (${Math.round(bytes / 1024)} KB)`);
  }
}

async function syncUnitLessonAudio(apiKey, unitId, opts = {}) {
  const dataPath = path.join(ROOT, 'data', `${unitId}.json`);
  if (!fs.existsSync(dataPath)) {
    console.log(`⏭️  Skipping ${unitId}: no data/${unitId}.json`);
    return { synthesized: 0, cached: 0 };
  }
  const raw = JSON.parse(fs.readFileSync(dataPath, 'utf8'));
  const lessons = (raw.data || raw).lessons || [];
  const persona = getUnitLessonVoicePersona(unitId);

  const audioDir = path.join(ROOT, 'public', 'audio', 'lessons', unitId);
  const hashPath = path.join(audioDir, 'audio_hashes.json');

  let manifest = { unitId, voiceKey: persona.key, blocks: {} };
  if (fs.existsSync(hashPath)) {
    try {
      const parsed = JSON.parse(fs.readFileSync(hashPath, 'utf8'));
      if (parsed && typeof parsed === 'object') {
        manifest = { unitId, voiceKey: persona.key, blocks: parsed.blocks || {} };
      }
    } catch {}
  }

  const jobs = [];
  let cached = 0;

  const r2Files = opts.r2Files || {};
  const onlySet = opts.only instanceof Set && opts.only.size > 0 ? opts.only : null;

  for (const lesson of lessons) {
    const nBlocks = Array.isArray(lesson.narrative_blocks) ? lesson.narrative_blocks : [];
    nBlocks.forEach((block, idx) => {
      if (!block || NON_PROSE_BLOCK_TYPES.has(block.type)) return;
      const spokenText = cleanNarrativeBlockForTts(block.text || block.content || '');
      if (!spokenText || spokenText.length < 15) return;

      const blockKey = `${lesson.id}_b${idx + 1}`;
      const scopedKey = `${unitId}/${blockKey}`;
      if (onlySet && !onlySet.has(blockKey) && !onlySet.has(scopedKey)) {
        cached++;
        return;
      }

      const outMp3Path = path.join(audioDir, `${blockKey}.mp3`);
      const contentHash = sha256(`${persona.key}::${spokenText}`);
      const prev = manifest.blocks[blockKey];
      const mp3Exists = fs.existsSync(outMp3Path) && fs.statSync(outMp3Path).size > 1500;
      const r2Key = `audio/lessons/${unitId}/${blockKey}.mp3`;
      const inR2 = Boolean(r2Files[r2Key] || r2Files[`public/${r2Key}`]);

      if (!opts.force && (mp3Exists || inR2) && prev && prev.hash === contentHash) {
        cached++;
        return;
      }

      jobs.push({
        label: `lessons/${unitId}/${blockKey}.mp3`,
        text: spokenText,
        outMp3Path,
        onComplete(bytes) {
          manifest.blocks[blockKey] = {
            hash: contentHash,
            bytes,
            words: spokenText.replace(/<short pause>/g, '').trim().split(/\s+/).length,
            updatedAt: new Date().toISOString(),
          };
          writeFileWithRetrySync(hashPath, JSON.stringify(manifest, null, 2) + '\n');
        },
      });
    });
  }

  if (opts.dryRun) {
    console.log(`🔎 [${unitId}] Voice: ${persona.label} | cached: ${cached} | pending: ${jobs.length}`);
    return { synthesized: jobs.length, cached };
  }

  console.log(`\n🎙️  [${unitId}] Voice: ${persona.label} (${persona.gender.toUpperCase()}) • ${cached} cached, ${jobs.length} queued`);
  if (jobs.length > 0) {
    const voiceId = await ensureHouseVoiceId(apiKey, persona.key);
    await runBatchTtsJobs(apiKey, voiceId, persona, jobs, unitId);
  }

  writeFileWithRetrySync(hashPath, JSON.stringify(manifest, null, 2) + '\n');

  // Rebuild exact acoustic sentence timestamps for yellow karaoke lock
  const alignedCount = buildUnitLessonTimingsJson(ROOT, unitId);
  console.log(`⏱️  [${unitId}] Synchronized exact acoustic timings.json across ${alignedCount} blocks.`);

  return { synthesized: jobs.length, cached };
}

async function main() {
  const args = process.argv.slice(2);
  const dryRun = args.includes('--dry-run');
  const force = args.includes('--force');
  const apiKey = dryRun ? null : resolveGeminiApiKey();
  if (!dryRun && !apiKey) {
    throw new Error('Missing GEMINI_API_KEY in environment or .env / .env.local');
  }

  let targetUnits = args.filter((a) => !a.startsWith('--'));
  if (args.includes('--unvoiced')) {
    targetUnits = UNVOICED_11;
  } else if (args.includes('--stale')) {
    const unvSet = new Set(UNVOICED_11);
    targetUnits = Object.keys(UNIT_VOICE_ASSIGNMENTS).filter((u) => !unvSet.has(u));
  } else if (args.includes('--all') || targetUnits.length === 0) {
    targetUnits = Object.keys(UNIT_VOICE_ASSIGNMENTS);
  }

  const onlyArg = args.find((a) => a.startsWith('--only='));
  const only = onlyArg
    ? new Set(onlyArg.slice('--only='.length).split(',').map((s) => s.trim()).filter(Boolean))
    : null;

  let r2Files = {};
  const r2ManifestPath = path.join(ROOT, 'data', 'r2_audio_sync_manifest.json');
  if (fs.existsSync(r2ManifestPath)) {
    try {
      const parsed = JSON.parse(fs.readFileSync(r2ManifestPath, 'utf8'));
      r2Files = parsed.files || parsed || {};
    } catch {}
  }

  let totalSynth = 0;
  let totalCached = 0;
  for (const u of targetUnits) {
    const r = await syncUnitLessonAudio(apiKey, u, { dryRun, force, r2Files, only });
    totalSynth += r.synthesized;
    totalCached += r.cached;
  }

  console.log(
    `\n🎉 ${dryRun ? 'DRY RUN' : 'COMPLETE'}: ${totalSynth} block(s) ${dryRun ? 'pending' : 'synthesized'}, ${totalCached} cached across ${targetUnits.length} unit(s).`,
  );
}

main().catch((err) => {
  console.error('❌ Lesson Narrative Audio Sync failed:', err);
  process.exit(1);
});
