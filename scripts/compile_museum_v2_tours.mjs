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
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { expandBritishDatesForSpeech } from './spoken_date_normalizer.mjs';
import {
  resolveGeminiApiKey,
  ensureHouseVoiceId,
  HOUSE_VOICES,
} from './studio_voice_registry.mjs';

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
  const voiceName = voiceKey === 'female_historian' ? 'en-GB-SoniaNeural' : 'en-GB-RyanNeural';
  const rawMp3 = `${outMp3Path}.edge.mp3`;
  fs.mkdirSync(path.dirname(outMp3Path), { recursive: true });
  execFileSync(
    PYTHON_EXE,
    ['-m', 'edge_tts', '--voice', voiceName, `--rate=${rate}`, '--text', text, '--write-media', rawMp3],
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

function stitchBeatsWithPauses(beatClips, outFinalMp3) {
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

  const concatInputs = streamLabels.join('');
  filterParts.push(`${concatInputs}concat=n=${streamLabels.length}:v=0:a=1[outa]`);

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

async function run() {
  const spec = JSON.parse(fs.readFileSync(SPEC_PATH, 'utf8'));
  const tours = spec.tours || [];
  if (!tours.length) throw new Error('No tours found in museum_v2_tours_specs.json');

  fs.mkdirSync(AUDIO_DIR, { recursive: true });
  fs.mkdirSync(CACHE_DIR, { recursive: true });
  const hashFile = path.join(CACHE_DIR, 'pilot_hashes.json');
  const prevHashes = fs.existsSync(hashFile) ? JSON.parse(fs.readFileSync(hashFile, 'utf8')) : {};
  const nextHashes = { ...prevHashes };

  const apiKey = resolveGeminiApiKey();
  let maleVoiceId = null;
  let femaleVoiceId = null;
  let studioQuotaBlocked = !apiKey;

  if (apiKey) {
    try {
      maleVoiceId = await ensureHouseVoiceId(apiKey, 'male_historian');
      femaleVoiceId = await ensureHouseVoiceId(apiKey, 'female_historian');
    } catch (err) {
      console.warn(`⚠️ Could not initialize Gemini Studio house voices (${err.message}); falling back if needed.`);
      studioQuotaBlocked = true;
    }
  }

  const compiledMap = {};
  const edgeFallbacks = [];

  for (const tour of tours) {
    const imgDisk = path.join(ROOT, 'public', String(tour.image || '').replace(/^\/+/, ''));
    if (!fs.existsSync(imgDisk)) {
      throw new Error(`Missing exhibit image on disk for ${tour.id}: ${imgDisk}`);
    }
    const fullText = tour.beats.map((b) => b.text).join(' ');
    for (const pat of BANNED_SPOKEN_PATTERNS) {
      if (pat.test(fullText)) {
        throw new Error(`[${tour.id}] Evergreen/sanitization violation matching ${pat}`);
      }
    }

    const persona = HOUSE_VOICES[tour.voiceKey];
    const voiceId = tour.voiceKey === 'female_historian' ? femaleVoiceId : maleVoiceId;
    const stylePrompt = tour.styleSuffix ? `${persona.style}, ${tour.styleSuffix}` : persona.style;
    const outFinalMp3 = path.join(AUDIO_DIR, `${tour.id}.mp3`);
    const clipCacheDir = path.join(CACHE_DIR, tour.id);
    fs.mkdirSync(clipCacheDir, { recursive: true });

    const backdropStyle = tour.backdropStyle || (tour.tone === 'solemn' ? 'solemn_dark' : 'dark');
    const tourDigest = crypto
      .createHash('sha256')
      .update(
        JSON.stringify({
          voiceKey: tour.voiceKey,
          stylePrompt,
          backdropStyle,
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
        audio: `/audio/museum_tours/${tour.id}.mp3`,
        durationSec: prevMeta.durationSec,
        voiceLabel: persona.label,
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
      const spokenText = expandBritishDatesForSpeech(beat.text);
      const clipPath = path.join(clipCacheDir, `${beat.id}.mp3`);
      const beatHash = crypto.createHash('sha256').update(`${tour.voiceKey}|${stylePrompt}|${spokenText}`).digest('hex').slice(0, 12);
      const cachedEngine = nextBeatHashes[beat.id]?.hash === beatHash ? nextBeatHashes[beat.id].engine : null;

      if (cachedEngine === 'gemini_studio' && fs.existsSync(clipPath) && fs.statSync(clipPath).size > 2000) {
        // reuse verified Gemini beat clip
      } else {
        let beatEngine = null;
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

    stitchBeatsWithPauses(beatClips, outFinalMp3);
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
      audio: `/audio/museum_tours/${tour.id}.mp3`,
      durationSec: totalDur,
      voiceLabel: persona.label,
      engine: engineUsed,
      tone: tour.tone || 'standard',
      backdropStyle,
      beats: compiledBeats,
    };

    console.log(
      `✅ [${tour.id}] ${engineUsed} (${persona.label}) · ${totalDur}s across ${compiledBeats.length} beats`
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
}

run().catch((err) => {
  console.error('❌ compile_museum_v2_tours failed:', err);
  process.exit(1);
});
