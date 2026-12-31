#!/usr/bin/env node
/**
 * scripts/compile_museum_v2_tours.mjs
 *
 * Compiles `data/museum_v2_tours_specs.json` beat-by-beat into:
 *  - Stitched British Studio Historian MP3s in `public/audio/museum_tours/<id>.mp3`
 *    (with exact `ffprobe`-measured beat timestamps and intentional solemn silences)
 *  - Generated ES module `src/data/museum_v2/audio_close_looks.js`
 *
 * Uses Gemini Studio Voices first, falling back ONLY on quota exhaustion to British
 * Edge Neural TTS (`en-GB-SoniaNeural` / `en-GB-RyanNeural`) and logging to `.agents/tts_backlog.md`.
 */

import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { execFileSync, spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { expandBritishDatesForSpeech } from './spoken_date_normalizer.mjs';
import {
  resolveGeminiApiKey,
  ensureHouseVoiceId,
  HOUSE_VOICES,
  ALL_STUDIO_VOICES,
} from './studio_voice_registry.mjs';

const MUSEUM_VOICE_LABELS = {
  male_historian: 'British Male Historian',
  female_historian: 'British Female Historian',
  rev_female_modern_gb: 'Modern British Historian',
  rev_male_modern_gb: 'Modern British Historian',
  rev_male_northern_gb: 'Northern English Historian',
  rev_female_scottish_gb: 'Scottish Historian',
  ks2_storyteller_female: 'KS2 Storyteller',
  ks2_storyteller_male: 'KS2 Storyteller',
  ks1_yorkshire_female: 'Clara · KS1 Storyteller',
  ks1_london_male: 'Sam · KS1 Storyteller',
  ks1_scottish_female: 'Isla · KS1 Storyteller',
  ks1_story_grandad: 'Arthur · KS1 Storyteller',
};

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const SPEC_PATH = path.join(ROOT, 'data', 'museum_v2_tours_specs.json');
const AUDIO_DIR = path.join(ROOT, 'public', 'audio', 'museum_tours');
const CACHE_DIR = path.join(ROOT, 'data', 'museum_v2_tour_hashes');
const OUT_JS_PATH = path.join(ROOT, 'src', 'data', 'museum_v2', 'audio_close_looks.js');
const BACKLOG_PATH = path.join(ROOT, '.agents', 'tts_backlog.md');
const PYTHON_EXE = path.join(ROOT, '.venv', 'Scripts', 'python.exe');

const BANNED_SPOKEN_PATTERNS = [
  new RegExp('\\b' + 'meon' + 'cross\\b', 'i'),
  /\bhanging today in\b/i,
  /\bhangs today in\b/i,
  /\bcurrently in the\b/i,
  /\bcurrently on display\b/i,
  /\bright now in\b/i,
  /\btoday it sits in\b/i,
  /\btoday it is kept in\b/i,
];

function ffprobeDuration(filePath) {
  const out = execFileSync(
    'ffprobe',
    ['-v', 'error', '-show_entries', 'format=duration', '-of', 'default=noprint_wrappers=1:nokey=1', filePath],
    { encoding: 'utf8' }
  ).trim();
  return Number(out);
}

function encodeWavToMp3(wavPathOrBuf, outMp3Path) {
  const tmpWav =
    typeof wavPathOrBuf === 'string'
      ? wavPathOrBuf
      : `${outMp3Path}.tmp.${process.pid}.${Math.random().toString(36).slice(2, 7)}.wav`;
  fs.mkdirSync(path.dirname(outMp3Path), { recursive: true });
  if (typeof wavPathOrBuf !== 'string') fs.writeFileSync(tmpWav, wavPathOrBuf);
  execFileSync(
    'ffmpeg',
    ['-y', '-i', tmpWav, '-codec:a', 'libmp3lame', '-ar', '24000', '-ac', '1', '-b:a', '48k', outMp3Path],
    { stdio: 'pipe' }
  );
  if (typeof wavPathOrBuf !== 'string' && fs.existsSync(tmpWav)) fs.unlinkSync(tmpWav);
}

async function synthesizeGeminiBeat(apiKey, voiceId, stylePrompt, text, outMp3Path) {
  for (const modelName of ['gemini-3.8-flash-lite-tts', 'gemini-3.8-flash-tts']) {
    const res = await fetch('https://generativelanguage.googleapis.com/v1beta/interactions', {
      method: 'POST',
      headers: { 'x-goog-api-key': apiKey, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: modelName,
        store: false,
        input: [
          {
            type: 'user_input',
            content: [
              {
                type: 'text',
                text,
                annotations: [{ type: 'speech_metadata', style: stylePrompt }],
              },
            ],
          },
        ],
        response_format: { type: 'audio' },
        generation_config: { speech_config: [{ voice: voiceId }] },
      }),
    });
    if (res.ok) {
      const json = await res.json();
      const audioPart = (json.steps || [])
        .filter((s) => s.type === 'model_output')
        .flatMap((s) => s.content || [])
        .filter((c) => c.type === 'audio')
        .pop();
      if (audioPart?.data) {
        encodeWavToMp3(Buffer.from(audioPart.data, 'base64'), outMp3Path);
        return 'gemini_studio';
      }
    }
    if (res.status !== 429 && res.status < 500) {
      const txt = await res.text();
      throw new Error(`Gemini TTS (${modelName}) HTTP ${res.status}: ${txt.slice(0, 240)}`);
    }
  }
  throw new Error('REALTIME_QUOTA_EXHAUSTED');
}

function synthesizeEdgeFallbackBeat(voiceKey, text, outMp3Path, rate = '-5%') {
  const gender = ALL_STUDIO_VOICES[voiceKey]?.gender || 'male';
  const voiceName = gender === 'female' ? 'en-GB-SoniaNeural' : 'en-GB-RyanNeural';
  const cleanEdgeText = String(text || '').replace(/<short pause>/gi, ', ').replace(/\s+/g, ' ').trim();
  const rawMp3 = `${outMp3Path}.edge.mp3`;
  fs.mkdirSync(path.dirname(outMp3Path), { recursive: true });
  execFileSync(
    PYTHON_EXE,
    ['-m', 'edge_tts', '--voice', voiceName, `--rate=${rate}`, '--text', cleanEdgeText, '--write-media', rawMp3],
    { stdio: 'pipe' }
  );
  execFileSync(
    'ffmpeg',
    ['-y', '-i', rawMp3, '-codec:a', 'libmp3lame', '-ar', '24000', '-ac', '1', '-b:a', '48k', outMp3Path],
    { stdio: 'pipe' }
  );
  if (fs.existsSync(rawMp3)) fs.unlinkSync(rawMp3);
  return 'edge_neural_fallback';
}

function measureLoudness(mp3Path) {
  const res = spawnSync('ffmpeg', ['-i', mp3Path, '-af', 'volumedetect', '-f', 'null', '-'], { encoding: 'utf8' });
  const err = res.stderr || '';
  const meanMatch = err.match(/mean_volume:\s*([-\d.]+)\s*dB/);
  const maxMatch = err.match(/max_volume:\s*([-\d.]+)\s*dB/);
  return {
    meanDb: meanMatch ? Number(meanMatch[1]) : null,
    maxDb: maxMatch ? Number(maxMatch[1]) : null,
  };
}

function stitchBeatsWithPauses(beatClips, outFinalMp3, tone = 'standard') {
  const args = ['-y'];
  const filterParts = [];
  let inputIdx = 0;
  const streamLabels = [];

  for (let i = 0; i < beatClips.length; i++) {
    const clip = beatClips[i];
    args.push('-i', clip.clipPath);
    filterParts.push(`[${inputIdx}:a]aformat=sample_rates=24000:channel_layouts=mono[b${i}]`);
    streamLabels.push(`[b${i}]`);
    inputIdx++;

    const pauseSec = Number(clip.pauseAfterSec || 0);
    if (pauseSec > 0) {
      args.push('-f', 'lavfi', '-t', String(pauseSec), '-i', 'anullsrc=r=24000:cl=mono');
      filterParts.push(`[${inputIdx}:a]aformat=sample_rates=24000:channel_layouts=mono[p${i}]`);
      streamLabels.push(`[p${i}]`);
      inputIdx++;
    }
  }

  const targetLufs = tone === 'solemn' ? -18 : -16;
  const concatInputs = streamLabels.join('');
  filterParts.push(
    `${concatInputs}concat=n=${streamLabels.length}:v=0:a=1[joined];[joined]loudnorm=I=${targetLufs}:TP=-1.5:LRA=11[outa]`
  );

  args.push(
    '-filter_complex',
    filterParts.join(';'),
    '-map',
    '[outa]',
    '-codec:a',
    'libmp3lame',
    '-ar',
    '24000',
    '-ac',
    '1',
    '-b:a',
    '48k',
    outFinalMp3
  );

  execFileSync('ffmpeg', args, { stdio: 'pipe' });
}

function appendBacklogEntries(entries) {
  if (!entries.length) return;
  const header = '\n### Museum V2 Audio Close-Look Edge Fallbacks (Upgrade to Gemini Studio TTS when quota resets)\n';
  const lines = entries.map((e) => `- \`${e.id}\` (\`${e.voiceKey}\`, \`/audio/museum_tours/${e.id}.mp3\`) — synthesized via Edge Neural fallback`).join('\n') + '\n';
  const existing = fs.existsSync(BACKLOG_PATH) ? fs.readFileSync(BACKLOG_PATH, 'utf8') : '';
  const toAppend = existing.includes('Museum V2 Audio Close-Look Edge Fallbacks') ? lines : header + lines;
  fs.appendFileSync(BACKLOG_PATH, toAppend, 'utf8');
}

async function synthesizeGeminiBatchClips(apiKey, jobs) {
  if (!jobs.length) return;
  const CHUNK_SIZE = 15;
  const ENGINE = 'gemini-3.8-flash-tts';
  for (let offset = 0; offset < jobs.length; offset += CHUNK_SIZE) {
    const chunk = jobs.slice(offset, offset + CHUNK_SIZE);
    const chunkNum = Math.floor(offset / CHUNK_SIZE) + 1;
    const totalChunks = Math.ceil(jobs.length / CHUNK_SIZE);
    console.log(`📦 [Batch TTS ${chunkNum}/${totalChunks}] Submitting ${chunk.length} beat clip(s) at 50% discount...`);
    const inlineRequests = chunk.map((job) => {
      const cleanBody = String(job.spokenText).replace(/\s+/g, ' ').trim();
      const withTail = cleanBody.endsWith('<short pause>') ? cleanBody : `${cleanBody} <short pause>`;
      return {
        request: {
          contents: [{ role: 'user', parts: [{ text: withTail, speech_metadata: { style: job.stylePrompt } }] }],
          generationConfig: {
            responseModalities: ['AUDIO'],
            speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName: job.voiceId } } },
          },
        },
      };
    });

    let batchName = null;
    for (let attempt = 1; attempt <= 5; attempt++) {
      const createRes = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${ENGINE}:batchGenerateContent`,
        {
          method: 'POST',
          headers: { 'x-goog-api-key': apiKey, 'Content-Type': 'application/json' },
          body: JSON.stringify({
            batch: {
              display_name: `hs-museum-tts-${Date.now()}-${chunkNum}`,
              input_config: { requests: { requests: inlineRequests } },
            },
          }),
        },
      );
      if (createRes.ok) {
        batchName = (await createRes.json()).name;
        break;
      }
      if (attempt === 5) throw new Error(`Batch create failed (${createRes.status}): ${(await createRes.text()).slice(0, 260)}`);
      await new Promise((r) => setTimeout(r, attempt * 10000));
    }

    let batchResult = null;
    for (let poll = 1; poll <= 180; poll++) {
      await new Promise((r) => setTimeout(r, 8000));
      const pollRes = await fetch(`https://generativelanguage.googleapis.com/v1beta/${batchName}`, {
        headers: { 'x-goog-api-key': apiKey },
      }).catch(() => null);
      if (!pollRes?.ok) continue;
      const pollJson = await pollRes.json();
      const st = pollJson.metadata?.state || '';
      if (st === 'BATCH_STATE_SUCCEEDED') {
        batchResult = pollJson;
        break;
      }
      if (st === 'BATCH_STATE_FAILED' || st === 'BATCH_STATE_CANCELLED') {
        throw new Error(`Batch ${batchName} ended in ${st}`);
      }
    }
    if (!batchResult) throw new Error(`Timed out waiting for ${batchName}`);

    const responses =
      batchResult.response?.inlinedResponses?.inlinedResponses ||
      batchResult.response?.inlinedResponses ||
      [];
    for (let idx = 0; idx < chunk.length; idx++) {
      const job = chunk[idx];
      const b64 = responses[idx]?.response?.candidates?.[0]?.content?.parts?.find((p) => p.inlineData?.data)?.inlineData?.data;
      if (b64) {
        encodeWavToMp3(Buffer.from(b64, 'base64'), job.clipPath);
        job.engine = 'gemini_studio';
      } else {
        job.engine = await synthesizeGeminiBeat(apiKey, job.voiceId, job.stylePrompt, job.spokenText, job.clipPath);
      }
    }
  }
}

async function run() {
  const cliArgs = process.argv.slice(2);
  const onlyPrefix = (cliArgs.find((a) => a.startsWith('--prefix=')) || '').slice('--prefix='.length).trim();
  const onlyIdsArg = (cliArgs.find((a) => a.startsWith('--only=')) || '').slice('--only='.length).trim();
  const onlyIdSet = onlyIdsArg ? new Set(onlyIdsArg.split(',').map((s) => s.trim()).filter(Boolean)) : null;
  const useBatch = cliArgs.includes('--batch');
  const dryRun = cliArgs.includes('--dry-run');
  const ANTI_WHISPER_RE = /\b(whisper\w*|hush\w*|speaking quietly|breathy|sotto|conspirator\w*)\b/i;

  const spec = JSON.parse(fs.readFileSync(SPEC_PATH, 'utf8'));
  const allTours = spec.tours || [];
  const tours = onlyIdSet
    ? allTours.filter((t) => onlyIdSet.has(String(t.id || '')))
    : onlyPrefix
      ? allTours.filter((t) => String(t.id || '').startsWith(onlyPrefix))
      : allTours;
  if (!tours.length) throw new Error('No tours found in museum_v2_tours_specs.json');
  for (const t of tours) {
    if (ANTI_WHISPER_RE.test(String(t.styleSuffix || ''))) {
      throw new Error(`[Anti-Whisper Guard] Museum V2 ${t.id}: styleSuffix "${t.styleSuffix}" contains whisper trigger.`);
    }
  }

  fs.mkdirSync(AUDIO_DIR, { recursive: true });
  fs.mkdirSync(CACHE_DIR, { recursive: true });
  const hashFile = path.join(CACHE_DIR, 'pilot_hashes.json');
  const prevHashes = fs.existsSync(hashFile) ? JSON.parse(fs.readFileSync(hashFile, 'utf8')) : {};
  const nextHashes = { ...prevHashes };

  const apiKey = resolveGeminiApiKey();
  const voiceIds = new Map();
  let studioQuotaBlocked = !apiKey;

  const getVoiceId = async (voiceKey) => {
    if (studioQuotaBlocked || !apiKey) return null;
    if (voiceIds.has(voiceKey)) return voiceIds.get(voiceKey);
    try {
      const id = await ensureHouseVoiceId(apiKey, voiceKey);
      voiceIds.set(voiceKey, id);
      return id;
    } catch (err) {
      console.warn(`⚠️ Could not initialize Gemini Studio voice '${voiceKey}' (${err.message}); falling back if needed.`);
      studioQuotaBlocked = true;
      return null;
    }
  };

  const compiledMap = {};
  if ((onlyPrefix || onlyIdSet) && fs.existsSync(OUT_JS_PATH)) {
    try {
      const prevMod = await import(`../src/data/museum_v2/audio_close_looks.js?t=${Date.now()}`);
      Object.assign(compiledMap, prevMod.MUSEUM_V2_AUDIO_CLOSE_LOOKS || {});
    } catch (_) {}
  }
  const edgeFallbacks = [];
  const pendingBatchJobs = [];

  if (dryRun) {
    console.log(`🧪 Dry-run validated ${tours.length} tour spec(s)${onlyPrefix ? ` (prefix=${onlyPrefix})` : ''}. Zero audio synthesized.`);
    for (const tour of tours) {
      const imgDisk = path.join(ROOT, 'public', String(tour.image || '').replace(/^\/+/, ''));
      if (!fs.existsSync(imgDisk)) throw new Error(`Missing exhibit image on disk for ${tour.id}: ${imgDisk}`);
      const fullText = tour.beats.map((b) => `${b.text || ''} ${b.spokenText || ''}`).join(' ');
      for (const pat of BANNED_SPOKEN_PATTERNS) {
        if (pat.test(fullText)) throw new Error(`[${tour.id}] Evergreen/sanitization violation matching ${pat}`);
      }
      if (!ALL_STUDIO_VOICES[tour.voiceKey] && !HOUSE_VOICES[tour.voiceKey]) {
        throw new Error(`[${tour.id}] Unknown voiceKey '${tour.voiceKey}'`);
      }
      const pre1900Years = tour.beats.map((b) => b.spokenText || b.text).join(' ').match(/\b1[0-8]\d\d\b/g);
      if (pre1900Years?.length) {
        console.warn(`   ⚠️ [${tour.id}] bare pre-1900 year in spokenText: ${pre1900Years.join(', ')}`);
      }
    }
    console.log('✅ Dry-run spec validation passed cleanly!');
    return;
  }

  if (useBatch && apiKey) {
    for (const tour of tours) {
      const persona = ALL_STUDIO_VOICES[tour.voiceKey] || HOUSE_VOICES[tour.voiceKey];
      const stylePrompt = tour.styleSuffix ? `${persona.style}, ${tour.styleSuffix}` : persona.style;
      const clipCacheDir = path.join(CACHE_DIR, tour.id);
      fs.mkdirSync(clipCacheDir, { recursive: true });
      const prevMeta = prevHashes[tour.id];
      const prevBeatHashes = prevMeta?.beatHashes || {};
      for (const beat of tour.beats) {
        const spokenText = expandBritishDatesForSpeech(beat.spokenText || beat.text);
        const clipPath = path.join(clipCacheDir, `${beat.id}.mp3`);
        const beatHash = crypto.createHash('sha256').update(`${tour.voiceKey}|${stylePrompt}|${spokenText}`).digest('hex').slice(0, 12);
        if (prevBeatHashes[beat.id]?.hash === beatHash && prevBeatHashes[beat.id]?.engine === 'gemini_studio' && fs.existsSync(clipPath) && fs.statSync(clipPath).size > 2000) {
          continue;
        }
        const voiceId = await getVoiceId(tour.voiceKey);
        if (voiceId) {
          pendingBatchJobs.push({ tourId: tour.id, beatId: beat.id, beatHash, voiceId, stylePrompt, spokenText, clipPath, engine: null });
        }
      }
    }
    if (pendingBatchJobs.length) {
      await synthesizeGeminiBatchClips(apiKey, pendingBatchJobs);
      for (const job of pendingBatchJobs) {
        if (job.engine === 'gemini_studio') {
          prevHashes[job.tourId] = prevHashes[job.tourId] || {};
          prevHashes[job.tourId].beatHashes = prevHashes[job.tourId].beatHashes || {};
          prevHashes[job.tourId].beatHashes[job.beatId] = { hash: job.beatHash, engine: 'gemini_studio' };
        }
      }
    }
  }

  for (const tour of tours) {
    const imgDisk = path.join(ROOT, 'public', String(tour.image || '').replace(/^\/+/, ''));
    if (!fs.existsSync(imgDisk)) {
      throw new Error(`Missing exhibit image on disk for ${tour.id}: ${imgDisk}`);
    }
    const fullText = tour.beats.map((b) => `${b.text || ''} ${b.spokenText || ''}`).join(' ');
    for (const pat of BANNED_SPOKEN_PATTERNS) {
      if (pat.test(fullText)) {
        throw new Error(`[${tour.id}] Evergreen/sanitization violation matching ${pat}`);
      }
    }

    const persona = ALL_STUDIO_VOICES[tour.voiceKey] || HOUSE_VOICES[tour.voiceKey];
    if (!persona) {
      throw new Error(`[${tour.id}] Unknown voiceKey '${tour.voiceKey}' in studio_voice_registry.mjs`);
    }
    const voiceLabel = MUSEUM_VOICE_LABELS[tour.voiceKey] || persona.label;
    const stylePrompt = tour.styleSuffix ? `${persona.style}, ${tour.styleSuffix}` : persona.style;
    const outFinalMp3 = path.join(AUDIO_DIR, `${tour.id}.mp3`);
    const clipCacheDir = path.join(CACHE_DIR, tour.id);
    fs.mkdirSync(clipCacheDir, { recursive: true });

    const backdropStyle = tour.backdropStyle || (tour.tone === 'solemn' ? 'solemn_dark' : 'dark');
    const tourDigest = crypto
      .createHash('sha256')
      .update(
        JSON.stringify({
          mixVersion: 2,
          voiceKey: tour.voiceKey,
          stylePrompt,
          backdropStyle,
          tone: tour.tone || 'standard',
          beats: tour.beats,
          defaultPauseAfterSec: tour.defaultPauseAfterSec,
        })
      )
      .digest('hex')
      .slice(0, 16);

    const prevMeta = prevHashes[tour.id];
    if (
      prevMeta &&
      prevMeta.hash === tourDigest &&
      prevMeta.engine === 'gemini_studio' &&
      fs.existsSync(outFinalMp3) &&
      Array.isArray(prevMeta.compiledBeats)
    ) {
      console.log(`⏭️ [${tour.id}] Reusing cached Gemini Studio build (${prevMeta.durationSec}s)`);
      compiledMap[tour.id] = {
        audio: `/audio/museum_tours/${tour.id}.mp3?v=${tourDigest.slice(0, 8)}`,
        durationSec: prevMeta.durationSec,
        voiceLabel,
        engine: prevMeta.engine,
        tone: tour.tone || 'standard',
        backdropStyle: prevMeta.backdropStyle || backdropStyle,
        beats: prevMeta.compiledBeats,
      };
      continue;
    }

    let engineUsed = 'gemini_studio';
    const beatClips = [];
    const nextBeatHashes = { ...(prevMeta?.beatHashes || {}) };

    for (let i = 0; i < tour.beats.length; i++) {
      const beat = tour.beats[i];
      const spokenText = expandBritishDatesForSpeech(beat.spokenText || beat.text);
      const clipPath = path.join(clipCacheDir, `${beat.id}.mp3`);
      const beatHash = crypto.createHash('sha256').update(`${tour.voiceKey}|${stylePrompt}|${spokenText}`).digest('hex').slice(0, 12);
      const cachedEngine = nextBeatHashes[beat.id]?.hash === beatHash ? nextBeatHashes[beat.id].engine : null;

      if (cachedEngine === 'gemini_studio' && fs.existsSync(clipPath) && fs.statSync(clipPath).size > 2000) {
        // reuse verified Gemini beat clip
      } else {
        let beatEngine = null;
        const voiceId = await getVoiceId(tour.voiceKey);
        if (!studioQuotaBlocked && voiceId) {
          try {
            beatEngine = await synthesizeGeminiBeat(apiKey, voiceId, stylePrompt, spokenText, clipPath);
          } catch (err) {
            if (String(err.message).includes('REALTIME_QUOTA_EXHAUSTED')) {
              studioQuotaBlocked = true;
              console.warn(`⚠️ Gemini Studio TTS quota hit on ${tour.id}/${beat.id}; falling back to British Edge Neural TTS.`);
            } else {
              throw err;
            }
          }
        }
        if (!beatEngine) {
          const edgeRate = tour.tone === 'solemn' ? '-12%' : '-3%';
          beatEngine = synthesizeEdgeFallbackBeat(tour.voiceKey, spokenText, clipPath, edgeRate);
          engineUsed = 'edge_neural_fallback';
        }
        nextBeatHashes[beat.id] = { hash: beatHash, engine: beatEngine };
      }

      const clipDur = ffprobeDuration(clipPath);
      const pauseAfterSec = Number(beat.pauseAfterSec ?? tour.defaultPauseAfterSec ?? 0.35);
      beatClips.push({ beat, clipPath, clipDur, pauseAfterSec });
    }

    stitchBeatsWithPauses(beatClips, outFinalMp3, tour.tone || 'standard');
    const totalDur = Number(ffprobeDuration(outFinalMp3).toFixed(2));

    const isSolemn = tour.tone === 'solemn';
    let cursorSec = 0;
    const compiledBeats = beatClips.map((c, idx) => {
      const startSec = Number(cursorSec.toFixed(2));
      const endSec = Number((cursorSec + c.clipDur).toFixed(2));
      cursorSec += c.clipDur + c.pauseAfterSec;
      return {
        id: c.beat.id || `b${idx + 1}`,
        label: c.beat.label,
        startSec,
        endSec,
        scale: c.beat.scale,
        originX: c.beat.originX,
        originY: c.beat.originY,
        spotlight: isSolemn ? null : c.beat.spotlight || null,
        text: c.beat.text,
      };
    });

    if (engineUsed === 'edge_neural_fallback') {
      edgeFallbacks.push({ id: tour.id, voiceKey: tour.voiceKey });
    }

    nextHashes[tour.id] = {
      hash: tourDigest,
      engine: engineUsed,
      durationSec: totalDur,
      backdropStyle,
      beatHashes: nextBeatHashes,
      compiledBeats,
    };

    compiledMap[tour.id] = {
      audio: `/audio/museum_tours/${tour.id}.mp3?v=${tourDigest.slice(0, 8)}`,
      durationSec: totalDur,
      voiceLabel,
      engine: engineUsed,
      tone: tour.tone || 'standard',
      backdropStyle,
      beats: compiledBeats,
    };

    console.log(
      `✅ [${tour.id}] ${engineUsed} (${voiceLabel}) · ${totalDur}s across ${compiledBeats.length} beats`
    );
  }

  fs.writeFileSync(hashFile, JSON.stringify(nextHashes, null, 2) + '\n', 'utf8');
  if (edgeFallbacks.length) appendBacklogEntries(edgeFallbacks);

  const outJs =
    `/**\n` +
    ` * Museum V2 — Audio Close-Look Guided Tours (Auto-generated by scripts/compile_museum_v2_tours.mjs)\n` +
    ` * HistoryStep (historystep.co.uk)\n` +
    ` */\n\n` +
    `export const MUSEUM_V2_AUDIO_CLOSE_LOOKS = ${JSON.stringify(compiledMap, null, 2)};\n`;
  fs.writeFileSync(OUT_JS_PATH, outJs, 'utf8');
  console.log(`🎵 Wrote ${OUT_JS_PATH} (${Object.keys(compiledMap).length} Audio Close-Looks)`);

  // Post-compile QA audit: loudness spread, wall-label overlap, Beat-4 anti-cliché, and pre-1900 bare years
  let getExhibitById = null;
  try {
    const mod = await import('../src/data/museum_v2/pilot_curated.js');
    getExhibitById = mod.getMuseumV2ExhibitById;
  } catch (_) {}

  const STOP_WORDS = new Set([
    'the','and','for','with','from','that','this','into','were','was','are','not','one','two','all',
    'but','had','its','has','his','her','they','their','you','your','who','what','when','where',
    'how','why','over','under','through','after','before','more','most','only','just','even','still',
    'also','like','made','used','shows','show','story','time',
  ]);
  const toTokens = (s) =>
    new Set(
      String(s || '')
        .toLowerCase()
        .replace(/[^a-z0-9\s]/g, ' ')
        .split(/\s+/)
        .filter((w) => w.length >= 4 && !STOP_WORDS.has(w))
    );
  const CLICHE_CLOSING_RE = /^One\s+(?:small|tiny|single|simple|folded|bronze)\b.*\breminds?\s+us\b/i;
  const LOOK_AT_RE = /^Look\s+(?:at|right|straight|closely)\b/i;
  const EM_DASH_RE = /\s[—–]\s/;

  console.log('\n📋 Museum V2 Audio Close-Look QA Audit:');
  for (const tour of tours) {
    const mp3Path = path.join(AUDIO_DIR, `${tour.id}.mp3`);
    const loud = measureLoudness(mp3Path);
    const spokenFull = tour.beats.map((b) => b.text).join(' ');
    const firstText = tour.beats[0]?.text || '';
    const lastText = tour.beats[tour.beats.length - 1]?.text || '';
    const flags = [];

    if (getExhibitById) {
      const ex = getExhibitById(tour.id);
      if (ex?.wallLabel) {
        const wlToks = toTokens(ex.wallLabel);
        const spToks = toTokens(spokenFull);
        const shared = [...wlToks].filter((w) => spToks.has(w)).length;
        const overlapPct = Math.round((shared / Math.max(1, wlToks.size)) * 100);
        if (overlapPct > 45) flags.push(`⚠️ wallLabel overlap ${overlapPct}%`);
        else flags.push(`overlap ${overlapPct}%`);
      }
    }
    if (LOOK_AT_RE.test(firstText)) {
      flags.push('⚠️ "Look at..." Beat-1');
    }
    if (tour.tone !== 'solemn' && EM_DASH_RE.test(lastText)) {
      flags.push('⚠️ em-dash closing');
    }
    if (CLICHE_CLOSING_RE.test(lastText)) {
      flags.push('⚠️ cliché Beat-4 closing');
    }
    const pre1900Years = tour.beats.map((b) => b.spokenText || b.text).join(' ').match(/\b1[0-8]\d\d\b/g);
    if (pre1900Years?.length) {
      flags.push(`⚠️ bare pre-1900 year (${pre1900Years.join(', ')})`);
    }
    if (loud.maxDb !== null && loud.maxDb > -0.5) {
      flags.push(`⚠️ peak hot (${loud.maxDb} dB)`);
    }

    const vLbl = (MUSEUM_VOICE_LABELS[tour.voiceKey] || tour.voiceKey).padEnd(26);
    console.log(
      `   ${tour.id.padEnd(13)} ${String(compiledMap[tour.id].durationSec + 's').padEnd(7)} ${tour.beats.length}b  ${vLbl} ` +
        `mean:${String(loud.meanDb ?? '?').padStart(5)}dB max:${String(loud.maxDb ?? '?').padStart(5)}dB  ${flags.join(' · ')}`
    );
  }
}

run().catch((err) => {
  console.error('❌ compile_museum_v2_tours failed:', err);
  process.exit(1);
});
