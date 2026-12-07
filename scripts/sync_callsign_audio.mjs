#!/usr/bin/env node
/**
 * Callsign Micro-Intro Studio Audio Generator (`scripts/sync_callsign_audio.mjs`)
 *
 * Generates all 472 short (~8–12s) third-person British Studio Historian `.mp3` clips
 * (`public/audio/callsigns/<slug>.mp3`) from `public/data/callsign_dossiers.json`,
 * using the `male_historian` / `female_historian` House Voices.
 *
 * Uses Gemini Batch API (`gemini-3.8-flash-tts:batchGenerateContent`, 50% cheaper &
 * bypasses Tier-1 real-time RPD/RPM limits) for >= 4 clips, with synchronous fallback
 * for 1–3 delta clips. Resumable via SHA-256 cache (`public/audio/callsigns/audio_hashes.json`).
 *
 * Usage:
 *   node scripts/sync_callsign_audio.mjs
 *   node scripts/sync_callsign_audio.mjs --force
 */

import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import {
  HOUSE_VOICES,
  resolveGeminiApiKey,
  ensureHouseVoiceId,
} from './studio_voice_registry.mjs';
import { expandBritishDatesForSpeech } from './spoken_date_normalizer.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const DOSSIERS_PATH = path.join(ROOT, 'public', 'data', 'callsign_dossiers.json');
const OUT_DIR = path.join(ROOT, 'public', 'audio', 'callsigns');
const HASH_PATH = path.join(OUT_DIR, 'audio_hashes.json');

const HASH_MODEL_TAG = 'gemini-3.8-flash-lite-tts';

function sha256(str) {
  return crypto.createHash('sha256').update(String(str), 'utf8').digest('hex').slice(0, 16);
}

function prepareSpokenText(rawIntro) {
  let s = expandBritishDatesForSpeech(String(rawIntro || '').trim());
  s = s
    .replace(/\s&\s/g, ' and ')
    .replace(/\bWWII\b/g, 'World War Two')
    .replace(/\bWWI\b/g, 'World War One')
    .replace(/\bc\.\s*(?=\d)/gi, 'around ')
    .replace(/\bDr\.\s+/g, 'Doctor ')
    .replace(/\bSt\.\s+/g, 'Saint ')
    .replace(/\s*[—–]\s*/g, ', ')
    .replace(/\s+/g, ' ')
    .trim();
  return s;
}

function encodeAudioBufferToMp3(wavBuffer, outMp3Path) {
  const tmpWav = `${outMp3Path}.${process.pid}.${Math.random().toString(36).slice(2, 6)}.wav`;
  fs.mkdirSync(path.dirname(outMp3Path), { recursive: true });
  fs.writeFileSync(tmpWav, wavBuffer);
  try {
    execFileSync(
      'ffmpeg',
      [
        '-y',
        '-i',
        tmpWav,
        '-af',
        'apad=pad_dur=0.25',
        '-codec:a',
        'libmp3lame',
        '-ar',
        '24000',
        '-ac',
        '1',
        '-b:a',
        '36k',
        outMp3Path,
      ],
      { stdio: 'ignore' },
    );
  } finally {
    if (fs.existsSync(tmpWav)) fs.unlinkSync(tmpWav);
  }

  const size = fs.statSync(outMp3Path).size;
  if (size <= 4000) {
    throw new Error(`Generated MP3 suspiciously tiny (${size} bytes): ${path.basename(outMp3Path)}`);
  }
  return size;
}

async function synthesizeRealtimeMp3(apiKey, voiceId, stylePrompt, spokenText, outMp3Path) {
  const textWithTail = spokenText.endsWith('<short pause>')
    ? spokenText
    : `${spokenText} <short pause>`;

  const res = await fetch('https://generativelanguage.googleapis.com/v1beta/interactions', {
    method: 'POST',
    headers: {
      'x-goog-api-key': apiKey,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      model: HASH_MODEL_TAG,
      store: false,
      input: [
        {
          type: 'user_input',
          content: [
            {
              type: 'text',
              text: textWithTail,
              annotations: [{ type: 'speech_metadata', style: stylePrompt }],
            },
          ],
        },
      ],
      response_format: { type: 'audio' },
      generation_config: {
        speech_config: [{ voice: voiceId }],
      },
    }),
  });

  if (!res.ok) {
    throw new Error(`HTTP ${res.status}: ${(await res.text()).slice(0, 220)}`);
  }

  const json = await res.json();
  const candidate = (json.steps || [])
    .filter((s) => s.type === 'model_output')
    .flatMap((s) => s.content || [])
    .filter((c) => c.type === 'audio')
    .pop();

  if (!candidate?.data) {
    throw new Error('Empty real-time audio payload');
  }
  return encodeAudioBufferToMp3(Buffer.from(candidate.data, 'base64'), outMp3Path);
}

async function runBatchTtsJobs(apiKey, voiceId, persona, jobs, onChunkComplete, chunkSize = 12) {
  if (jobs.length === 0) return;

  const CHUNK_SIZE = chunkSize;
  const BATCH_CONCURRENCY = 4;
  const chunks = [];
  for (let offset = 0; offset < jobs.length; offset += CHUNK_SIZE) {
    chunks.push(jobs.slice(offset, offset + CHUNK_SIZE));
  }

  let completedTotal = 0;
  let chunkCursor = 0;

  async function processSingleBatchChunk(chunk, chunkNum) {
    console.log(
      `[Batch ${chunkNum}/${chunks.length}] Submitting ${chunk.length} clip(s) via [${persona.label} · ${voiceId}]...`,
    );

    const inlineRequests = chunk.map((job) => {
      const bodyWithEndPause = job.spokenText.endsWith('<short pause>')
        ? job.spokenText
        : `${job.spokenText} <short pause>`;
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
              display_name: `hrh-callsign-tts-${Date.now()}-${chunkNum}`,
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
      if (attempt === 5) {
        throw new Error(`Batch create failed (${createRes.status}): ${errBody}`);
      }
      console.warn(`   Batch ${chunkNum} create retry (${createRes.status}) in ${attempt * 8}s...`);
      await new Promise((r) => setTimeout(r, attempt * 8000));
    }

    let batchResult = null;
    for (let poll = 1; poll <= 180; poll++) {
      await new Promise((r) => setTimeout(r, 7000));
      let pollRes;
      try {
        pollRes = await fetch(`https://generativelanguage.googleapis.com/v1beta/${batchName}`, {
          headers: { 'x-goog-api-key': apiKey },
        });
      } catch (_) {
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
      throw new Error(`Timed out waiting for ${batchName}`);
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
        throw new Error(`Missing inlineData audio in batch response for ${job.slug}`);
      }
      encodeAudioBufferToMp3(Buffer.from(b64, 'base64'), job.outMp3);
      completedTotal++;
    }

    await onChunkComplete(chunk);
    console.log(
      `   [${persona.key}] Batch ${chunkNum}/${chunks.length} complete (${completedTotal}/${jobs.length} clips saved)`,
    );
  }

  async function batchWorker(workerIdx) {
    if (workerIdx > 0) await new Promise((r) => setTimeout(r, workerIdx * 1000));
    while (chunkCursor < chunks.length) {
      const idx = chunkCursor++;
      if (idx >= chunks.length) break;
      await processSingleBatchChunk(chunks[idx], idx + 1);
    }
  }

  const workerCount = Math.min(BATCH_CONCURRENCY, chunks.length);
  await Promise.all(Array.from({ length: workerCount }, (_, i) => batchWorker(i)));
}

function buildFullStorySpokenText(d) {
  const legacyLead = d.kind === 'person' || !d.kind ? 'Why they matter.' : 'Why it matters.';
  const p1 = prepareSpokenText(d.p1);
  const p2 = prepareSpokenText(d.p2);
  const leg = prepareSpokenText(d.legacy);
  return `${p1} <short pause> ${p2} <short pause> ${legacyLead} <short pause> ${leg}`;
}

async function main() {
  const force = process.argv.includes('--force');
  const r2Cached = process.argv.includes('--r2-cached');
  const modeArg = process.argv.find((a) => a.startsWith('--mode='));
  const mode = modeArg ? modeArg.slice('--mode='.length).trim().toLowerCase() : 'all';
  if (!['all', 'intro', 'full'].includes(mode)) {
    throw new Error(`Invalid --mode=${mode}. Expected all | intro | full.`);
  }
  const apiKey = resolveGeminiApiKey();
  if (!apiKey) throw new Error('Missing GEMINI_API_KEY');

  const r2ManifestPath = path.join(ROOT, 'data', 'r2_audio_sync_manifest.json');
  let r2ManifestFiles = {};
  if (r2Cached && fs.existsSync(r2ManifestPath)) {
    try {
      const m = JSON.parse(fs.readFileSync(r2ManifestPath, 'utf8'));
      r2ManifestFiles = m.files || m || {};
    } catch (_) {}
  }

  const dossiers = JSON.parse(fs.readFileSync(DOSSIERS_PATH, 'utf8'));
  const entries = Object.entries(dossiers);
  fs.mkdirSync(OUT_DIR, { recursive: true });

  let hashes = {};
  if (!force && fs.existsSync(HASH_PATH)) {
    try {
      hashes = JSON.parse(fs.readFileSync(HASH_PATH, 'utf8'));
    } catch (_) {
      hashes = {};
    }
  }

  const maleVoiceId = await ensureHouseVoiceId(apiKey, 'male_historian');
  const femaleVoiceId = await ensureHouseVoiceId(apiKey, 'female_historian');
  const voiceIds = {
    male_historian: maleVoiceId,
    female_historian: femaleVoiceId,
  };

  const jobsByVoice = {
    male_historian: [],
    female_historian: [],
  };
  let reused = 0;

  const targets = [];
  if (mode === 'all' || mode === 'intro') targets.push('intro');
  if (mode === 'all' || mode === 'full') targets.push('full');

  for (const [callsign, d] of entries) {
    const voiceKey = d.audioVoice === 'female_historian' ? 'female_historian' : 'male_historian';
    const slug = d.slug;

    for (const kindMode of targets) {
      const isFull = kindMode === 'full';
      const hashKey = isFull ? `${slug}_full` : slug;
      const outMp3 = path.join(OUT_DIR, isFull ? `${slug}_full.mp3` : `${slug}.mp3`);
      const minBytes = isFull ? 8000 : 4000;
      const spokenText = isFull ? buildFullStorySpokenText(d) : prepareSpokenText(d.microIntro);
      const hash = sha256(`${voiceKey}|${HASH_MODEL_TAG}|${spokenText}`);

      const existsValid = fs.existsSync(outMp3) && fs.statSync(outMp3).size > minBytes;
      const relR2Key = `audio/callsigns/${isFull ? `${slug}_full.mp3` : `${slug}.mp3`}`;
      const existsOnR2 = Boolean(r2Cached && r2ManifestFiles[relR2Key]);
      if (!force && (existsValid || existsOnR2) && hashes[hashKey]?.hash === hash) {
        reused++;
        continue;
      }

      jobsByVoice[voiceKey].push({
        callsign,
        slug,
        hashKey,
        minBytes,
        voiceKey,
        spokenText,
        hash,
        outMp3,
      });
    }
  }

  const totalTodo = jobsByVoice.male_historian.length + jobsByVoice.female_historian.length;
  console.log(
    `Callsign Studio Audio Sync (mode=${mode}): ${entries.length * targets.length} target(s), ${reused} up-to-date, ${totalTodo} to synthesize (${jobsByVoice.male_historian.length}M / ${jobsByVoice.female_historian.length}F).`,
  );

  let saveQueue = Promise.resolve();
  const saveCompletedChunk = (completedJobs) => {
    saveQueue = saveQueue.then(() => {
      for (const item of completedJobs) {
        hashes[item.hashKey] = {
          callsign: item.callsign,
          voice: item.voiceKey,
          hash: item.hash,
        };
      }
      fs.writeFileSync(HASH_PATH, JSON.stringify(hashes, null, 2) + '\n', 'utf8');
    });
    return saveQueue;
  };

  for (const voiceKey of ['male_historian', 'female_historian']) {
    const jobs = jobsByVoice[voiceKey];
    if (jobs.length === 0) continue;

    if (jobs.length <= 3) {
      const remainingBatch = [];
      for (let i = 0; i < jobs.length; i++) {
        const j = jobs[i];
        try {
          await synthesizeRealtimeMp3(apiKey, voiceIds[voiceKey], HOUSE_VOICES[voiceKey].style, j.spokenText, j.outMp3);
          await saveCompletedChunk([j]);
          console.log(`   [${voiceKey}] ✓ ${path.basename(j.outMp3)} (realtime)`);
        } catch (err) {
          console.warn(`   Real-time quota full (${err.message.slice(0, 80)}); routing remainder to Batch API...`);
          remainingBatch.push(...jobs.slice(i));
          break;
        }
      }
      if (remainingBatch.length > 0) {
        await runBatchTtsJobs(apiKey, voiceIds[voiceKey], HOUSE_VOICES[voiceKey], remainingBatch, saveCompletedChunk, mode === 'intro' ? 16 : 12);
      }
    } else {
      await runBatchTtsJobs(apiKey, voiceIds[voiceKey], HOUSE_VOICES[voiceKey], jobs, saveCompletedChunk, mode === 'intro' ? 16 : 12);
    }
  }

  let missingOrTiny = 0;
  let clearedPending = false;
  for (const [cs, d] of entries) {
    let allOk = true;
    for (const kindMode of targets) {
      const isFull = kindMode === 'full';
      const relR2Key = `audio/callsigns/${isFull ? `${d.slug}_full.mp3` : `${d.slug}.mp3`}`;
      const p = path.join(OUT_DIR, isFull ? `${d.slug}_full.mp3` : `${d.slug}.mp3`);
      const minBytes = isFull ? 8000 : 4000;
      const localOk = fs.existsSync(p) && fs.statSync(p).size > minBytes;
      const r2Ok = Boolean(r2Cached && r2ManifestFiles[relR2Key] && hashes[isFull ? `${d.slug}_full` : d.slug]?.hash);
      if (!localOk && !r2Ok) {
        allOk = false;
        missingOrTiny++;
        console.error(`Missing/tiny MP3 for ${cs} (${kindMode}): ${p}`);
      }
    }
    if (allOk && d.audioPending && mode === 'all') {
      delete d.audioPending;
      clearedPending = true;
    }
  }
  if (clearedPending) {
    fs.writeFileSync(DOSSIERS_PATH, JSON.stringify(dossiers, null, 2) + '\n', 'utf8');
  }
  if (missingOrTiny > 0) {
    throw new Error(`${missingOrTiny} callsign MP3 files failed verification.`);
  }
  console.log(`DONE: All ${entries.length * targets.length} Callsign Studio Historian MP3 clips (mode=${mode}) verified in public/audio/callsigns/.`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
