/**
 * scripts/sync_quick_story_audio.mjs
 *
 * Dedicated 50%-Off Gemini Batch TTS Quick Story Audio Synthesizer.
 * Synthesizes missing Quick Story MP3 clips (`public/audio/visual_sheets/<unit>/lXX_sN.mp3`
 * & `lXX_takeaway.mp3`) using the exact 50/50 British Male / Female Studio Historian
 * voices from `scripts/studio_voice_registry.mjs`.
 *
 * 100% resumable (skips existing MP3s on disk) and never overwrites Quick Story HTMLs.
 * After synthesis, run `node scripts/sync_visual_story_sheets.cjs <unit>` to wire MP3 paths.
 *
 * Usage:
 *   node scripts/sync_quick_story_audio.mjs crime_punishment migrants_britain ...
 *   node scripts/sync_quick_story_audio.mjs --all-missing
 */

import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import {
  getUnitVoicePersona,
  resolveGeminiApiKey,
  ensureHouseVoiceId,
} from './studio_voice_registry.mjs';
import {
  deriveVerbatimCardSpoken,
  deriveVerbatimTakeawaySpoken,
} from './sync_unit_studio_media.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');

function sha256(str) {
  return crypto.createHash('sha256').update(String(str || ''), 'utf8').digest('hex').slice(0, 16);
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

async function runBatchTtsJobs(apiKey, voiceId, persona, jobs) {
  if (jobs.length === 0) return;

  const CHUNK_SIZE = 15;
  const BATCH_CONCURRENCY = 4;
  const chunks = [];
  for (let offset = 0; offset < jobs.length; offset += CHUNK_SIZE) {
    chunks.push(jobs.slice(offset, offset + CHUNK_SIZE));
  }

  let completedTotal = 0;
  let chunkCursor = 0;

  async function processSingleBatchChunk(chunk, chunkNum) {
    console.log(
      `📦 [Batch ${chunkNum}/${chunks.length}] Submitting ${chunk.length} clip(s) at 50% discount via [${persona.label}]...`,
    );

    const inlineRequests = chunk.map((job) => {
      const cleanBody = String(job.text)
        .replace(/<short pause>/gi, '<short pause>')
        .replace(/\s+/g, ' ')
        .trim();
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
          headers: {
            'x-goog-api-key': apiKey,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            batch: {
              display_name: `hrh-qs-${Date.now()}-${chunkNum}`,
              input_config: {
                requests: { requests: inlineRequests },
              },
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
      console.warn(`   ⚠️  Batch ${chunkNum} retry (${createRes.status}) in ${attempt * 10}s...`);
      await new Promise((r) => setTimeout(r, attempt * 10000));
    }

    let batchResult = null;
    for (let poll = 1; poll <= 180; poll++) {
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

    if (!batchResult) throw new Error(`Timed out waiting for ${batchName}`);

    const responses =
      batchResult.response?.inlinedResponses?.inlinedResponses ||
      batchResult.response?.inlinedResponses ||
      [];

    responses.forEach((entry, idx) => {
      const job = chunk[idx];
      if (!job) return;
      const b64 = entry?.response?.candidates?.[0]?.content?.parts?.find((p) => p.inlineData?.data)
        ?.inlineData?.data;
      if (!b64) throw new Error(`Missing inlineData audio in batch response for ${job.label}`);
      const bytes = encodeWavBufferToMp3(Buffer.from(b64, 'base64'), job.outMp3Path);
      job.onComplete(bytes);
      completedTotal++;
      if (completedTotal % 15 === 0 || completedTotal === jobs.length) {
        console.log(`   [${completedTotal}/${jobs.length}] ✓ ${job.label} (${Math.round(bytes / 1024)} KB)`);
      }
    });
  }

  async function batchWorker(workerIdx) {
    if (workerIdx > 0) await new Promise((r) => setTimeout(r, workerIdx * 1200));
    while (chunkCursor < chunks.length) {
      const idx = chunkCursor++;
      if (idx >= chunks.length) break;
      await processSingleBatchChunk(chunks[idx], idx + 1);
    }
  }

  await Promise.all(Array.from({ length: Math.min(BATCH_CONCURRENCY, chunks.length) }, (_, i) => batchWorker(i)));
}

async function syncUnitQuickStoryAudio(apiKey, unitId) {
  const dataPath = path.join(ROOT, 'data', `${unitId}.json`);
  if (!fs.existsSync(dataPath)) {
    console.log(`⏭️  Skipping ${unitId}: no data/${unitId}.json`);
    return 0;
  }
  const raw = JSON.parse(fs.readFileSync(dataPath, 'utf8'));
  const lessons = (raw.data || raw).lessons || [];
  const sheets = lessons
    .filter((l) => l && l.visual_story_sheet && Array.isArray(l.visual_story_sheet.cards))
    .map((l) => l.visual_story_sheet);

  if (sheets.length === 0) return 0;

  const persona = getUnitVoicePersona(unitId);
  const voiceId = await ensureHouseVoiceId(apiKey, persona.key);
  const audioDir = path.join(ROOT, 'public', 'audio', 'visual_sheets', unitId);
  const hashPath = path.join(audioDir, 'audio_hashes.json');

  let manifest = { unitId, voiceKey: persona.key, clips: {} };
  if (fs.existsSync(hashPath)) {
    try {
      manifest = JSON.parse(fs.readFileSync(hashPath, 'utf8'));
    } catch {}
  }
  manifest.voiceKey = persona.key;
  if (!manifest.clips) manifest.clips = {};

  const jobs = [];
  sheets.forEach((sheet, sIdx) => {
    const numStr = sheet.num ? String(sheet.num).padStart(2, '0') : String(sIdx + 1).padStart(2, '0');
    const prefix = `l${numStr}`;
    sheet.cards.forEach((card, idx) => {
      const fileName = `${prefix}_s${idx + 1}.mp3`;
      const outMp3Path = path.join(audioDir, fileName);
      const spokenText = deriveVerbatimCardSpoken(sheet, card, idx);
      const h = sha256(`${persona.key}|${spokenText}`);
      if (fs.existsSync(outMp3Path) && fs.statSync(outMp3Path).size > 2000) {
        manifest.clips[fileName] = h;
        return;
      }
      jobs.push({
        label: `${unitId}/${fileName}`,
        text: spokenText,
        outMp3Path,
        onComplete: () => {
          manifest.clips[fileName] = h;
          fs.mkdirSync(audioDir, { recursive: true });
          fs.writeFileSync(hashPath, JSON.stringify(manifest, null, 2) + '\n', 'utf8');
        },
      });
    });

    const tkFile = `${prefix}_takeaway.mp3`;
    const tkPath = path.join(audioDir, tkFile);
    const tkText = deriveVerbatimTakeawaySpoken(sheet);
    const tkHash = sha256(`${persona.key}|${tkText}`);
    if (fs.existsSync(tkPath) && fs.statSync(tkPath).size > 2000) {
      manifest.clips[tkFile] = tkHash;
    } else {
      jobs.push({
        label: `${unitId}/${tkFile}`,
        text: tkText,
        outMp3Path: tkPath,
        onComplete: () => {
          manifest.clips[tkFile] = tkHash;
          fs.mkdirSync(audioDir, { recursive: true });
          fs.writeFileSync(hashPath, JSON.stringify(manifest, null, 2) + '\n', 'utf8');
        },
      });
    }
  });

  console.log(`\n🎙️  [${unitId}] Voice: ${persona.label} (${persona.gender.toUpperCase()}) • ${jobs.length} missing clip(s) to synthesize`);
  if (jobs.length > 0) {
    await runBatchTtsJobs(apiKey, voiceId, persona, jobs);
  }
  fs.mkdirSync(audioDir, { recursive: true });
  fs.writeFileSync(hashPath, JSON.stringify(manifest, null, 2) + '\n', 'utf8');
  console.log(`✅ [${unitId}] Complete (${Object.keys(manifest.clips).length} clips registered).`);
  return jobs.length;
}

async function main() {
  const apiKey = resolveGeminiApiKey();
  if (!apiKey) {
    throw new Error('Missing GEMINI_API_KEY in environment or .env / .env.local');
  }
  const args = process.argv.slice(2);
  let targetUnits = args.filter((a) => !a.startsWith('--'));
  if (args.includes('--all-missing') || targetUnits.length === 0) {
    targetUnits = [
      'crime_punishment',
      'migrants_britain',
      'warfare_british_society',
      'american_west',
      'anglo_saxon_norman',
      'henry_viii_ministers',
      'aqa_germany',
      'aqa_america_opportunity',
      'ocr_persian_empire',
      'ocr_alexander',
      'ocr_foundations_of_rome',
      'ocr_cleopatra',
    ];
  }

  let totalSynthesized = 0;
  for (const unitId of targetUnits) {
    totalSynthesized += await syncUnitQuickStoryAudio(apiKey, unitId);
  }
  console.log(`\n🎉 ALL DONE: ${totalSynthesized} new Quick Story Studio MP3s synthesized across ${targetUnits.length} unit(s)!`);
}

main().catch((err) => {
  console.error('❌ Quick Story Audio Sync failed:', err);
  process.exit(1);
});
