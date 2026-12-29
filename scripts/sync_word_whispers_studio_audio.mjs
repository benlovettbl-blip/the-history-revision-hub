#!/usr/bin/env node
/**
 * Word Whispers Studio Audio Synchronizer (`scripts/sync_word_whispers_studio_audio.mjs`)
 *
 * Pre-renders crisp British Studio Cast MP3 pronunciations for every Word Whisper
 * (`vocabVault`) across all 28 KS2 & KS3 Literary Companion units using 50%-off
 * Gemini Batch TTS (`gemini-3.8-flash-tts`) with automatic realtime fallback and
 * duration sanity checks.
 *
 * Outputs:
 *   - `public/audio/reading/whispers/<voiceKey>/<slug>.mp3`
 *   - `public/audio/reading/whispers/audio_hashes.json`
 *   - `public/data/word_whispers_audio_manifest.json`
 *
 * Usage:
 *   node scripts/sync_word_whispers_studio_audio.mjs --dry-run
 *   node scripts/sync_word_whispers_studio_audio.mjs [--unit=ks2_stone_to_iron_age] [--force] [--realtime]
 */

import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import {
  resolveGeminiApiKey,
  ensureHouseVoiceId,
} from './studio_voice_registry.mjs';
import {
  KS2_KS3_GUIDED_READING_UNITS,
  resolveGuidedReadingCast,
} from './sync_guided_reading_studio_audio.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const LC_DIR = path.join(ROOT, 'data', 'literary_companions');
const OUT_BASE_DIR = path.join(ROOT, 'public', 'audio', 'reading', 'whispers');
const HASH_PATH = path.join(OUT_BASE_DIR, 'audio_hashes.json');
const MANIFEST_PATH = path.join(ROOT, 'public', 'data', 'word_whispers_audio_manifest.json');
const R2_MANIFEST_PATH = path.join(ROOT, 'data', 'r2_audio_sync_manifest.json');

function loadR2AudioSet() {
  const keys = new Set();
  if (!fs.existsSync(R2_MANIFEST_PATH)) return keys;
  try {
    const parsed = JSON.parse(fs.readFileSync(R2_MANIFEST_PATH, 'utf8'));
    const map = parsed?.files || parsed || {};
    for (const k of Object.keys(map)) {
      keys.add(String(k).replace(/^\/+/, ''));
    }
  } catch (_) {}
  return keys;
}

function isClipAvailable(entry, r2Set) {
  if (fs.existsSync(entry.outMp3Path) && fs.statSync(entry.outMp3Path).size >= 1500) {
    return true;
  }
  const r2Key = String(entry.relPath || '').replace(/^\/+/, '');
  return r2Set.has(r2Key);
}

const ENGINE = 'gemini-3.8-flash-tts';
const CHUNK_SIZE = 32;
const BATCH_CONCURRENCY = 5;

const WHISPER_STYLE =
  'warm, crystal-clear British BBC pronunciation guide saying a single historical word or short phrase clearly, naturally, and unhurriedly with crisp consonants';

// Curated phonetic respellings ONLY for historical terms where standard spelling
// can be ambiguous for TTS (Old English, Norman French, classical/non-English names).
const SPOKEN_OVERRIDES = new Map([
  ['witan', 'Witten'],
  ['thegn', 'Thane'],
  ['thegns', 'Thanes'],
  ['ceorl', 'Churl'],
  ['ceorls', 'Churls'],
  ['wergild', 'Were-gild'],
  ['fyrd', 'Fird'],
  ['burh', 'Burr'],
  ['burhs', 'Burrs'],
  ['cnut', 'Canute'],
  ['jorvik', 'Yorvik'],
  ['boudicca', 'Boo-dik-ah'],
  ['aethelflaed', 'Ethel-flad'],
  ['æthelflæd', 'Ethel-flad'],
  ['domesday', 'Doomsday'],
  ['domesday book', 'Doomsday Book'],
  ['demesne', 'De-main'],
  ['simony', 'Sigh-money'],
  ['murdrum', 'Murdram'],
  ['subinfeudation', 'Sub-in-fyoo-day-shun'],
  ['reine audu', 'Ren Oh-doo'],
  ['les halles', 'Lay Ahl'],
  ['percy bysshe shelley', 'Percy Bish Shelley'],
  ['dora', 'Dora'],
  ['charter’d', 'Chartered'],
  ["charter'd", 'Chartered'],
  ['mind-forg’d manacles', 'Mind-forged Manacles'],
  ["mind-forg'd manacles", 'Mind-forged Manacles'],
  ['yivo', 'Yeevo'],
  ['żob', 'Zhob'],
  ['zob', 'Zhob'],
  ['hms', 'H M S'],
  ['raf', 'R A F'],
  ['nhs', 'N H S'],
  ['ussr', 'U S S R'],
]);

function normalizeTermKey(raw) {
  return String(raw || '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .toLowerCase();
}

function slugifyTerm(normKey) {
  const ascii = normKey
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '')
    .slice(0, 48);
  return ascii || 'term';
}

function sha20(str) {
  return crypto.createHash('sha256').update(String(str), 'utf8').digest('hex').slice(0, 20);
}

function buildSpokenTermText(term) {
  // Strip parenthetical dates/glosses like "(Sept 1935)" or "(Wasteland)" so the narrator
  // cleanly pronounces the historical term itself rather than reading metadata aloud.
  let clean = String(term || '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s*\([^)]*\)\s*/g, ' ')
    .replace(/\s*&amp;\s*|\s*&\s*/g, ' and ')
    .replace(/\s+/g, ' ')
    .trim();

  const low = clean.toLowerCase();
  if (SPOKEN_OVERRIDES.has(low)) {
    return `${SPOKEN_OVERRIDES.get(low)}.`;
  }

  // Replace slashes cleanly (e.g. "Serf / Villein" -> "Serf, or Villein")
  clean = clean
    .replace(/\s*\/\s*/g, ', or ')
    .replace(/\bHMS\b/g, 'H M S')
    .replace(/\bHMT\b/g, 'H M T')
    .replace(/\bRAF\b/g, 'R A F')
    .replace(/\bARP\b/g, 'A R P')
    .replace(/\bNHS\b/g, 'N H S')
    .replace(/\bUSSR\b/g, 'U S S R')
    .replace(/\bWSPU\b/g, 'W S P U')
    .replace(/\bCND\b/g, 'C N D')
    .replace(/\bYIVO\b/g, 'Yeevo')
    .replace(/\bŻOB\b/g, 'Zhob')
    .replace(/\s+/g, ' ')
    .trim();

  if (!/[.!?]$/.test(clean)) clean += '.';
  return clean;
}

function getDurationSec(filePath) {
  try {
    const out = execFileSync(
      'ffprobe',
      ['-v', 'error', '-show_entries', 'format=duration', '-of', 'default=noprint_wrappers=1:nokey=1', filePath],
      { encoding: 'utf8' },
    ).trim();
    return Number(out) || 0;
  } catch (_) {
    return 0;
  }
}

function encodeWavBufferToMp3(wavBuffer, outMp3Path) {
  fs.mkdirSync(path.dirname(outMp3Path), { recursive: true });
  const tmpWav = `${outMp3Path}.ww.${process.pid}.${Math.random().toString(36).slice(2, 7)}.wav`;
  fs.writeFileSync(tmpWav, wavBuffer);
  try {
    execFileSync(
      'ffmpeg',
      [
        '-y',
        '-i',
        tmpWav,
        '-af',
        'silenceremove=start_periods=1:start_silence=0.04:start_threshold=-45dB,areverse,silenceremove=start_periods=1:start_silence=0.08:start_threshold=-45dB,areverse,apad=pad_dur=0.18',
        '-codec:a',
        'libmp3lame',
        '-ar',
        '24000',
        '-ac',
        '1',
        '-b:a',
        '48k',
        outMp3Path,
      ],
      { stdio: 'ignore' },
    );
  } finally {
    if (fs.existsSync(tmpWav)) fs.unlinkSync(tmpWav);
  }
  const size = fs.existsSync(outMp3Path) ? fs.statSync(outMp3Path).size : 0;
  const dur = getDurationSec(outMp3Path);
  return { size, dur };
}

function isAudioHealthy(size, dur, wordCount) {
  const maxExpectedDur = Math.max(5.5, wordCount * 1.6 + 2.5);
  return size >= 1500 && dur >= 0.3 && dur <= maxExpectedDur;
}

async function synthesizeRealtimeMp3(apiKey, voiceId, text, outMp3Path, wordCount) {
  const spokenWithTail = `${String(text).trim()} <short pause>`;
  let lastErr = null;
  for (let attempt = 1; attempt <= 4; attempt++) {
    try {
      const res = await fetch('https://generativelanguage.googleapis.com/v1beta/interactions', {
        method: 'POST',
        headers: {
          'x-goog-api-key': apiKey,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          model: ENGINE,
          store: false,
          input: [
            {
              type: 'user_input',
              content: [
                {
                  type: 'text',
                  text: spokenWithTail,
                  annotations: [{ type: 'speech_metadata', style: WHISPER_STYLE }],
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
      const audioPart = (json.steps || [])
        .filter((s) => s.type === 'model_output')
        .flatMap((s) => s.content || [])
        .filter((c) => c.type === 'audio')
        .pop();
      if (!audioPart?.data) throw new Error('No audio data returned');
      const { size, dur } = encodeWavBufferToMp3(Buffer.from(audioPart.data, 'base64'), outMp3Path);
      if (!isAudioHealthy(size, dur, wordCount) && attempt < 4) {
        throw new Error(`Unhealthy clip duration (${dur.toFixed(2)}s, ${size}B)`);
      }
      return { size, dur };
    } catch (err) {
      lastErr = err;
      if (attempt < 4) {
        await new Promise((r) => setTimeout(r, attempt * 3000));
      }
    }
  }
  throw lastErr;
}

async function runBatchForVoice(apiKey, voiceKey, voiceId, jobs, onJobDone) {
  if (!jobs.length) return;
  const chunks = [];
  for (let off = 0; off < jobs.length; off += CHUNK_SIZE) {
    chunks.push(jobs.slice(off, off + CHUNK_SIZE));
  }

  let doneCount = 0;
  let chunkCursor = 0;

  async function processChunk(chunk, chunkNum) {
    const inlineRequests = chunk.map((job) => ({
      request: {
        contents: [
          {
            role: 'user',
            parts: [
              {
                text: `${job.spokenText} <short pause>`,
                speech_metadata: { style: WHISPER_STYLE },
              },
            ],
          },
        ],
        generationConfig: {
          responseModalities: ['AUDIO'],
          speechConfig: {
            voiceConfig: { prebuiltVoiceConfig: { voiceName: voiceId } },
          },
        },
      },
    }));

    let batchName = null;
    for (let attempt = 1; attempt <= 5; attempt++) {
      const createRes = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${ENGINE}:batchGenerateContent`,
        {
          method: 'POST',
          headers: {
            'x-goog-api-key': apiKey,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            batch: {
              display_name: `hs-ww-${voiceKey}-${chunkNum}-${Date.now()}`,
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
      const errBody = (await createRes.text()).slice(0, 240);
      if (attempt === 5) throw new Error(`Batch create failed (${createRes.status}): ${errBody}`);
      await new Promise((r) => setTimeout(r, attempt * 8000));
    }

    console.log(`📦 [${voiceKey} · chunk ${chunkNum}/${chunks.length}] Polling ${batchName} (${chunk.length} words)...`);

    let batchResult = null;
    for (let poll = 1; poll <= 220; poll++) {
      await new Promise((r) => setTimeout(r, 6000));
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
    if (!batchResult) throw new Error(`Timed out polling ${batchName}`);

    const responses =
      batchResult.response?.inlinedResponses?.inlinedResponses ||
      batchResult.response?.inlinedResponses ||
      [];

    for (let idx = 0; idx < chunk.length; idx++) {
      const entry = responses[idx];
      const job = chunk[idx];
      const b64 = entry?.response?.candidates?.[0]?.content?.parts?.find((p) => p.inlineData?.data)
        ?.inlineData?.data;

      let resInfo = null;
      if (b64) {
        const encoded = encodeWavBufferToMp3(Buffer.from(b64, 'base64'), job.outMp3Path);
        if (isAudioHealthy(encoded.size, encoded.dur, job.wordCount)) {
          resInfo = { ...encoded, mode: 'batch' };
        } else {
          console.warn(
            `   ⚠️  Suspicious clip ${job.relPath} (${encoded.dur.toFixed(2)}s, ${encoded.size}B) -> retrying realtime...`,
          );
        }
      } else {
        console.warn(`   ⚠️  Missing inlineData for ${job.relPath} -> retrying realtime...`);
      }

      if (!resInfo) {
        const rt = await synthesizeRealtimeMp3(apiKey, voiceId, job.spokenText, job.outMp3Path, job.wordCount);
        resInfo = { ...rt, mode: 'realtime' };
      }

      onJobDone(job, resInfo);
      doneCount++;
    }
    console.log(`   ✅ [${voiceKey} · chunk ${chunkNum}/${chunks.length}] Done (${doneCount}/${jobs.length} complete)`);
  }

  const workerCount = Math.min(BATCH_CONCURRENCY, chunks.length);
  await Promise.all(
    Array.from({ length: workerCount }, async (_, wIdx) => {
      if (wIdx > 0) await new Promise((r) => setTimeout(r, wIdx * 900));
      while (chunkCursor < chunks.length) {
        const idx = chunkCursor++;
        if (idx >= chunks.length) break;
        await processChunk(chunks[idx], idx + 1);
      }
    }),
  );
}

function loadHashManifest() {
  if (fs.existsSync(HASH_PATH)) {
    try {
      const parsed = JSON.parse(fs.readFileSync(HASH_PATH, 'utf8'));
      if (parsed && typeof parsed.clips === 'object') return parsed;
    } catch (_) {}
  }
  return { version: 1, engine: ENGINE, clips: {} };
}

function saveHashManifest(data) {
  fs.mkdirSync(path.dirname(HASH_PATH), { recursive: true });
  fs.writeFileSync(HASH_PATH, JSON.stringify(data, null, 2) + '\n', 'utf8');
}

function collectAllWordWhispers(filterUnit = null) {
  const entriesByKey = new Map();
  const slugOwnerByVoice = new Map();

  for (const unitId of KS2_KS3_GUIDED_READING_UNITS) {
    if (filterUnit && unitId !== filterUnit) continue;
    const lcPath = path.join(LC_DIR, `${unitId}.json`);
    if (!fs.existsSync(lcPath)) continue;
    const stories = JSON.parse(fs.readFileSync(lcPath, 'utf8'));
    if (!Array.isArray(stories)) continue;

    stories.forEach((gr, idx) => {
      const cast = resolveGuidedReadingCast(unitId, idx, gr);
      const voiceKey = cast.voiceKey === 'female_historian' ? 'female_historian' : 'male_historian';
      const vv = Array.isArray(gr.vocabVault) ? gr.vocabVault : [];
      for (const item of vv) {
        const rawTerm = String(item?.term || '').trim();
        const normKey = normalizeTermKey(rawTerm);
        if (!normKey) continue;

        const compositeKey = `${voiceKey}::${normKey}`;
        if (entriesByKey.has(compositeKey)) continue;

        if (!slugOwnerByVoice.has(voiceKey)) slugOwnerByVoice.set(voiceKey, new Map());
        const voiceSlugs = slugOwnerByVoice.get(voiceKey);
        let slug = slugifyTerm(normKey);
        if (voiceSlugs.has(slug) && voiceSlugs.get(slug) !== normKey) {
          slug = `${slug}_${sha20(normKey).slice(0, 6)}`;
        }
        voiceSlugs.set(slug, normKey);

        const spokenText = buildSpokenTermText(rawTerm);
        const wordCount = spokenText.split(/\s+/).filter(Boolean).length;
        const relPath = `/audio/reading/whispers/${voiceKey}/${slug}.mp3`;
        const outMp3Path = path.join(OUT_BASE_DIR, voiceKey, `${slug}.mp3`);
        const contentHash = sha20(`${ENGINE}|${voiceKey}|${WHISPER_STYLE}|${spokenText}`);

        entriesByKey.set(compositeKey, {
          compositeKey,
          voiceKey,
          normKey,
          rawTerm,
          pronunciation: String(item?.pronunciation || '').trim(),
          spokenText,
          wordCount,
          slug,
          relPath,
          outMp3Path,
          contentHash,
          sampleUnit: unitId,
        });
      }
    });
  }

  return Array.from(entriesByKey.values());
}

async function main() {
  const args = process.argv.slice(2);
  const dryRun = args.includes('--dry-run');
  const force = args.includes('--force');
  const realtime = args.includes('--realtime');
  const unitArg = args.find((a) => a.startsWith('--unit='));
  const filterUnit = unitArg ? unitArg.slice('--unit='.length).trim() : null;

  const allEntries = collectAllWordWhispers(filterUnit);
  const hashes = loadHashManifest();
  const r2Set = loadR2AudioSet();

  const pendingByVoice = new Map();
  let skipped = 0;

  for (const e of allEntries) {
    const prev = hashes.clips[e.compositeKey];
    const exists = isClipAvailable(e, r2Set);
    if (!force && exists && prev && prev.hash === e.contentHash) {
      skipped++;
      continue;
    }
    if (!pendingByVoice.has(e.voiceKey)) pendingByVoice.set(e.voiceKey, []);
    pendingByVoice.get(e.voiceKey).push(e);
  }

  const totalPending = Array.from(pendingByVoice.values()).reduce((s, a) => s + a.length, 0);
  console.log(
    `🎙️  [Word Whispers Studio Audio] Collected ${allEntries.length} unique (voice, term) clips ` +
      `(${totalPending} to synthesize, ${skipped} already cached).`,
  );
  for (const [vk, list] of pendingByVoice.entries()) {
    console.log(`   - ${vk}: ${list.length} pending clip(s)`);
  }

  if (dryRun) {
    const interesting = allEntries.filter(
      (e) => /[^a-zA-Z0-9\s'-]/.test(e.rawTerm) || e.rawTerm.length > 26 || SPOKEN_OVERRIDES.has(e.normKey),
    );
    console.log(`   Special/override terms (${interesting.length}):`);
    interesting.slice(0, 30).forEach((e) => {
      console.log(`     [${e.voiceKey}] "${e.rawTerm}" -> "${e.spokenText}" (guide: ${e.pronunciation || 'none'})`);
    });
    return;
  }

  if (totalPending > 0) {
    const apiKey = resolveGeminiApiKey();
    if (!apiKey) throw new Error('GEMINI_API_KEY missing in environment/.env.local');

    const voiceIds = {};
    for (const vk of pendingByVoice.keys()) {
      voiceIds[vk] = await ensureHouseVoiceId(apiKey, vk);
      console.log(`   🔑 Voice ready: ${vk} -> ${voiceIds[vk]}`);
    }

    const onJobDone = (job, info) => {
      hashes.clips[job.compositeKey] = {
        hash: job.contentHash,
        relPath: job.relPath,
        bytes: info.size,
        durSec: Number(info.dur.toFixed(2)),
        mode: info.mode,
        updatedAt: new Date().toISOString(),
      };
      saveHashManifest(hashes);
    };

    if (realtime) {
      for (const [vk, list] of pendingByVoice.entries()) {
        for (let i = 0; i < list.length; i++) {
          const job = list[i];
          const rt = await synthesizeRealtimeMp3(apiKey, voiceIds[vk], job.spokenText, job.outMp3Path, job.wordCount);
          onJobDone(job, { ...rt, mode: 'realtime' });
          console.log(`   [${i + 1}/${list.length}] ✓ ${job.relPath} (${rt.dur.toFixed(2)}s)`);
        }
      }
    } else {
      await Promise.all(
        Array.from(pendingByVoice.entries()).map(([vk, list]) =>
          runBatchForVoice(apiKey, vk, voiceIds[vk], list, onJobDone),
        ),
      );
    }
  }

  // Always rebuild full manifest across ALL 28 units from disk so filtered runs never shrink the manifest
  const fullEntries = collectAllWordWhispers(null);
  const clipsMap = {};
  const byTermMap = {};
  let readyCount = 0;

  for (const e of fullEntries) {
    if (isClipAvailable(e, r2Set)) {
      clipsMap[e.compositeKey] = e.relPath;
      if (!byTermMap[e.normKey]) byTermMap[e.normKey] = e.relPath;
      readyCount++;
    }
  }

  const manifest = {
    version: 1,
    engine: ENGINE,
    updatedAt: new Date().toISOString(),
    totalClips: readyCount,
    clips: clipsMap,
    byTerm: byTermMap,
  };
  fs.mkdirSync(path.dirname(MANIFEST_PATH), { recursive: true });
  fs.writeFileSync(MANIFEST_PATH, JSON.stringify(manifest, null, 2) + '\n', 'utf8');
  console.log(`\n✅ Word Whispers Manifest written: ${readyCount}/${fullEntries.length} clips ready -> ${MANIFEST_PATH}`);
}

main().catch((err) => {
  console.error('❌ [Word Whispers Studio Audio] Fatal error:', err);
  process.exit(1);
});
