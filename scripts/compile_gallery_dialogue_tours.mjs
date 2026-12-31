#!/usr/bin/env node
/**
 * scripts/compile_gallery_dialogue_tours.mjs
 *
 * Synthesizes Two-Voice ("Painter's Eye" + "Historian") Gallery Tours AND optional
 * 40-second "Meet the Painter" micro-tracks for The Gallery
 * (`public/data/source_tours/masterpiece_gallery.json`).
 *
 * Uses per-beat SHA-256 WAV caching so unchanged turns compile in 0.0s ($0.00),
 * measures exact ffprobe millisecond durations, adds 0.20s conversational breaths
 * between turns, and adds a 1.85s contemplative linger on the final pull-back beat.
 */

import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import crypto from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { expandBritishDatesForSpeech } from './spoken_date_normalizer.mjs';
import { resolveGeminiApiKey, ensureHouseVoiceId, ALL_STUDIO_VOICES } from './studio_voice_registry.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const SPEC_PATH = path.join(ROOT, 'data', 'source_tours_specs', 'masterpiece_gallery.json');
const OUT_JSON_PATH = path.join(ROOT, 'public', 'data', 'source_tours', 'masterpiece_gallery.json');
const AUDIO_DIR = path.join(ROOT, 'public', 'audio', 'source_tours');
const BEAT_CACHE_DIR = path.join(ROOT, 'data', 'source_tours_hashes', 'gallery_beat_wavs');
const EDGE_CACHE_DIR = path.join(ROOT, 'data', 'source_tours_hashes', 'gallery_edge_wavs');
const USE_EDGE_FALLBACK = process.argv.includes('--edge-fallback');
const PYTHON_EXE = fs.existsSync(path.join(ROOT, '.venv', 'Scripts', 'python.exe'))
  ? path.join(ROOT, '.venv', 'Scripts', 'python.exe')
  : 'python';

const BREATH_PAUSE_SEC = 0.2;
const FINAL_LINGER_SEC = 1.85;
const ANTI_WHISPER_STYLE_RE = /\b(whisper\w*|hush\w*|quietly|intimate|leaning in|leaning closely|breathy|sotto|conspirator\w*)\b/i;
let realtimeExhausted = false;

function assertBroadcastStyle(label, style) {
  if (ANTI_WHISPER_STYLE_RE.test(String(style || ''))) {
    throw new Error(`[Anti-Whisper Guard] ${label}: style "${style}" contains breathy/whisper trigger word. Use steady broadcast volume.`);
  }
}

function synthesizeEdgeBeatWav(vKey, text, outWavPath) {
  const voice = vKey === 'male_historian' ? 'en-GB-RyanNeural' : 'en-GB-SoniaNeural';
  const cleanText = expandBritishDatesForSpeech(
    String(text || '')
      .replace(/<(?:short|medium|long)\s+pause>/gi, ', ')
      .replace(/\s{2,}/g, ' ')
      .trim()
  );
  const tmpMp3 = outWavPath.replace(/\.wav$/i, '.mp3');
  const pyCode = [
    'import asyncio, sys, edge_tts',
    'async def main():',
    '  c = edge_tts.Communicate(sys.argv[1], sys.argv[2], rate="-2%")',
    '  await c.save(sys.argv[3])',
    'asyncio.run(main())',
  ].join('\n');
  execFileSync(PYTHON_EXE, ['-c', pyCode, cleanText, voice, tmpMp3], { stdio: 'pipe' });
  execFileSync('ffmpeg', ['-y', '-i', tmpMp3, '-ar', '24000', '-ac', '1', outWavPath], { stdio: 'pipe' });
  try {
    fs.unlinkSync(tmpMp3);
  } catch (_) {}
}

async function synthesizeBeatWav(apiKey, voiceId, stylePrompt, text, outWavPath) {
  if (realtimeExhausted) throw new Error('REALTIME_QUOTA_EXHAUSTED');
  const spoken = expandBritishDatesForSpeech(text);
  for (const modelName of ['gemini-3.8-flash-tts', 'gemini-3.8-flash-lite-tts']) {
    for (let attempt = 1; attempt <= 2; attempt++) {
      let res;
      try {
        res = await fetch('https://generativelanguage.googleapis.com/v1beta/interactions', {
          method: 'POST',
          signal: AbortSignal.timeout(25000),
          headers: {
            'x-goog-api-key': apiKey,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            model: modelName,
            store: false,
            input: [
              {
                type: 'user_input',
                content: [
                  {
                    type: 'text',
                    text: spoken,
                    annotations: [{ type: 'speech_metadata', style: stylePrompt }],
                  },
                ],
              },
            ],
            response_format: { type: 'audio' },
            generation_config: { speech_config: [{ voice: voiceId }] },
          }),
        });
      } catch (fetchErr) {
        console.warn(`   ⚠️ ${modelName} attempt ${attempt} timeout/err: ${fetchErr.message}`);
        await new Promise((r) => setTimeout(r, 1500));
        continue;
      }
      if (res.ok) {
        const json = await res.json();
        const audioPart = (json.steps || [])
          .filter((s) => s.type === 'model_output')
          .flatMap((s) => s.content || [])
          .filter((c) => c.type === 'audio')
          .pop();
        if (audioPart?.data) {
          fs.writeFileSync(outWavPath, Buffer.from(audioPart.data, 'base64'));
          return;
        }
      }
      if (res.status === 429 || res.status >= 500) {
        console.warn(`   ⚠️ ${modelName} HTTP ${res.status} (attempt ${attempt})`);
        await new Promise((r) => setTimeout(r, attempt * 2000));
        continue;
      }
      const errTxt = await res.text();
      throw new Error(`TTS (${modelName}) HTTP ${res.status}: ${errTxt.slice(0, 240)}`);
    }
  }
  throw new Error('REALTIME_QUOTA_EXHAUSTED');
}

async function runBatchForBeats(apiKey, voiceId, jobs) {
  if (!jobs.length) return;
  const inlineRequests = jobs.map((j) => ({
    request: {
      contents: [
        {
          role: 'user',
          parts: [{ text: expandBritishDatesForSpeech(j.text), speech_metadata: { style: j.style } }],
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
  const createRes = await fetch(
    'https://generativelanguage.googleapis.com/v1beta/models/gemini-3.8-flash-tts:batchGenerateContent',
    {
      method: 'POST',
      headers: { 'x-goog-api-key': apiKey, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        batch: {
          display_name: `hrh-gal-${Date.now()}`,
          input_config: { requests: { requests: inlineRequests } },
        },
      }),
    }
  );
  if (!createRes.ok) {
    throw new Error(`Batch create failed (${createRes.status}): ${(await createRes.text()).slice(0, 240)}`);
  }
  const created = await createRes.json();
  const batchName = created.name;
  console.log(`   📦 Submitted Batch ${batchName} (${jobs.length} beats · 50% discount)...`);
  for (let poll = 1; poll <= 180; poll++) {
    await new Promise((r) => setTimeout(r, 5000));
    const pollRes = await fetch(`https://generativelanguage.googleapis.com/v1beta/${batchName}`, {
      headers: { 'x-goog-api-key': apiKey },
    }).catch(() => null);
    if (!pollRes || !pollRes.ok) continue;
    const pollJson = await pollRes.json();
    const state = pollJson.metadata?.state || '';
    if (state === 'BATCH_STATE_SUCCEEDED') {
      const responses =
        pollJson.response?.inlinedResponses?.inlinedResponses ||
        pollJson.response?.inlinedResponses ||
        [];
      responses.forEach((entry, idx) => {
        const job = jobs[idx];
        if (!job) return;
        const b64 = entry?.response?.candidates?.[0]?.content?.parts?.find((p) => p.inlineData?.data)
          ?.inlineData?.data;
        if (!b64) throw new Error(`Missing batch audio for beat ${idx}`);
        fs.writeFileSync(job.cachedRawWav, Buffer.from(b64, 'base64'));
      });
      return;
    }
    if (state === 'BATCH_STATE_FAILED' || state === 'BATCH_STATE_CANCELLED') {
      throw new Error(`Batch ${batchName} failed: ${JSON.stringify(pollJson.error || {})}`);
    }
  }
  throw new Error(`Timed out polling Batch ${batchName}`);
}

function getDurationSec(filePath) {
  return Number(
    execFileSync(
      'ffprobe',
      ['-v', 'error', '-show_entries', 'format=duration', '-of', 'default=noprint_wrappers=1:nokey=1', filePath],
      { encoding: 'utf8' }
    ).trim()
  );
}

async function compileBeatsToMp3({ apiKey, voiceIdMap, id, outMp3Name, beats, defaultVoice, defaultStyle, finalPad }) {
  const outMp3Path = path.join(AUDIO_DIR, outMp3Name);
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), `hrh-gal-${id}-`));
  try {
    const normWavs = [];
    const beatDurations = [];

    // Collect uncached beats and synthesize with concurrency=2 + Batch fallback (or Edge Neural fallback)
    const missingJobs = [];
    let usedEdgeFallback = false;
    const beatMeta = beats.map((beat, idx) => {
      const vKey = beat.voiceKey || defaultVoice || 'female_historian';
      const vId = voiceIdMap?.get(vKey) || voiceIdMap?.get('female_historian');
      const style = beat.style || defaultStyle || 'engaging British art critic';
      assertBroadcastStyle(`${id}/b${idx}`, style);
      const spokenText = String(beat.ttsText || beat.text || '');
      const beatHash = crypto
        .createHash('sha256')
        .update(`${vKey}|${style}|${spokenText}`)
        .digest('hex')
        .slice(0, 20);
      const cachedStudioWav = path.join(BEAT_CACHE_DIR, `${beatHash}.wav`);
      const cachedEdgeWav = path.join(EDGE_CACHE_DIR, `${beatHash}.wav`);
      if (fs.existsSync(cachedStudioWav) && fs.statSync(cachedStudioWav).size >= 4000) {
        return { idx, cachedRawWav: cachedStudioWav };
      }
      if (USE_EDGE_FALLBACK) {
        usedEdgeFallback = true;
        if (!fs.existsSync(cachedEdgeWav) || fs.statSync(cachedEdgeWav).size < 4000) {
          missingJobs.push({ idx, vKey, vId, style, text: spokenText, cachedRawWav: cachedEdgeWav, edge: true });
        }
        return { idx, cachedRawWav: cachedEdgeWav };
      }
      missingJobs.push({ idx, vKey, vId, style, text: spokenText, cachedRawWav: cachedStudioWav, edge: false });
      return { idx, cachedRawWav: cachedStudioWav };
    });

    if (missingJobs.length) {
      if (USE_EDGE_FALLBACK) {
        fs.mkdirSync(EDGE_CACHE_DIR, { recursive: true });
        for (const job of missingJobs) {
          synthesizeEdgeBeatWav(job.vKey, job.text, job.cachedRawWav);
        }
      } else {
        const batchFallback = [];
        let cursor = 0;
        const runWorker = async () => {
          while (cursor < missingJobs.length) {
            const job = missingJobs[cursor++];
            if (realtimeExhausted) {
              batchFallback.push(job);
              continue;
            }
            try {
              await synthesizeBeatWav(apiKey, job.vId, job.style, job.text, job.cachedRawWav);
            } catch (err) {
              if (String(err.message).includes('REALTIME_QUOTA_EXHAUSTED')) {
                realtimeExhausted = true;
                batchFallback.push(job);
              } else {
                throw err;
              }
            }
          }
        };
        await Promise.all(Array.from({ length: Math.min(3, missingJobs.length) }, () => runWorker()));
        if (batchFallback.length) {
          const byVoice = new Map();
          for (const j of batchFallback) {
            if (!byVoice.has(j.vKey)) byVoice.set(j.vKey, []);
            byVoice.get(j.vKey).push(j);
          }
          await Promise.all(
            [...byVoice.entries()].map(([vk, jobs]) => runBatchForBeats(apiKey, voiceIdMap.get(vk), jobs))
          );
        }
      }
    }

    for (const { idx, cachedRawWav } of beatMeta) {
      const beat = beats[idx] || {};
      const normWav = path.join(tmpDir, `norm_${idx}.wav`);
      const leadSec = Number(beat.pauseBeforeSec) > 0 ? Number(beat.pauseBeforeSec) : 0;
      const hasExplicitAfter =
        beat.pauseAfterSec !== undefined &&
        beat.pauseAfterSec !== null &&
        Number.isFinite(Number(beat.pauseAfterSec)) &&
        Number(beat.pauseAfterSec) >= 0;
      const trailSec =
        idx === beats.length - 1
          ? hasExplicitAfter
            ? Number(beat.pauseAfterSec)
            : finalPad
          : hasExplicitAfter
            ? Number(beat.pauseAfterSec)
            : BREATH_PAUSE_SEC;
      const filters = ['silenceremove=start_periods=1:start_silence=0.05:start_threshold=-45dB'];
      if (leadSec > 0) {
        const leadMs = Math.round(leadSec * 1000);
        filters.push(`adelay=${leadMs}:all=1`);
      }
      if (trailSec > 0) {
        filters.push(`apad=pad_dur=${trailSec}`);
      }
      execFileSync(
        'ffmpeg',
        [
          '-y',
          '-i',
          cachedRawWav,
          '-af',
          filters.join(','),
          '-ar',
          '24000',
          '-ac',
          '1',
          normWav,
        ],
        { stdio: 'pipe' }
      );
      normWavs[idx] = normWav;
      beatDurations[idx] = getDurationSec(normWav);
    }

    const concatListPath = path.join(tmpDir, 'concat.txt');
    fs.writeFileSync(
      concatListPath,
      normWavs.map((p) => `file '${p.replace(/\\/g, '/')}'`).join('\n') + '\n',
      'utf8'
    );
    execFileSync(
      'ffmpeg',
      [
        '-y',
        '-f',
        'concat',
        '-safe',
        '0',
        '-i',
        concatListPath,
        '-codec:a',
        'libmp3lame',
        '-ar',
        '24000',
        '-ac',
        '1',
        '-b:a',
        '64k',
        outMp3Path,
      ],
      { stdio: 'pipe' }
    );

    const totalDur = getDurationSec(outMp3Path);
    let cursorSec = 0;
    const computedBeats = beats.map((b, idx) => {
      const startSec = Number(cursorSec.toFixed(2));
      const durSec = Number(beatDurations[idx].toFixed(2));
      cursorSec += beatDurations[idx];
      const vKey = b.voiceKey || defaultVoice || 'female_historian';
      return {
        id: b.id || `b${idx + 1}`,
        label: b.label,
        speaker: b.speaker || (vKey === 'male_historian' ? 'Historian' : 'Painter’s Eye'),
        voiceKey: vKey,
        ...(b.targetFrame ? { targetFrame: b.targetFrame } : {}),
        startSec,
        durSec,
        isPullBack: Boolean(b.isPullBack),
        scale: Number(b.scale) || 1.0,
        originX: Number(b.originX ?? 50),
        originY: Number(b.originY ?? 50),
        subtitle: b.text
          .replace(/<(?:short|medium|long)\s+pause>/gi, '')
          .replace(/\s{2,}/g, ' ')
          .trim(),
      };
    });

    const mins = Math.floor(Math.round(totalDur) / 60);
    const secs = Math.round(totalDur) % 60;
    const durFmt = `${mins}:${secs < 10 ? '0' : ''}${secs}`;
    return {
      totalDur: Number(totalDur.toFixed(1)),
      durFmt,
      computedBeats,
      audioPath: `/audio/source_tours/${outMp3Name}`,
      usedEdgeFallback,
    };
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
}

const FORCE_BATCH = process.argv.includes('--batch');
const SKIP_PAINTER = process.argv.includes('--skip-painter');
const ONLY_ARG = process.argv.find((a) => a.startsWith('--only='));
const ONLY_TOUR_IDS = ONLY_ARG
  ? new Set(
      ONLY_ARG.slice('--only='.length)
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean)
    )
  : null;
const VERSION_ARG = process.argv.find((a) => a.startsWith('--ver='));
const MAIN_VER = VERSION_ARG ? VERSION_ARG.slice('--ver='.length).trim() : 'v7';

function collectBeatJob(beat, defaultVoice, defaultStyle, voiceIdMap) {
  const vKey = beat.voiceKey || defaultVoice || 'female_historian';
  if (!ALL_STUDIO_VOICES[vKey]) {
    throw new Error(`Unknown gallery voiceKey: ${vKey}`);
  }
  const vId = voiceIdMap.get(vKey);
  const style = beat.style || defaultStyle || 'engaging British art critic';
  assertBroadcastStyle(`gallery/${beat.id || 'beat'}`, style);
  const spokenText = String(beat.ttsText || beat.text || '');
  const beatHash = crypto
    .createHash('sha256')
    .update(`${vKey}|${style}|${spokenText}`)
    .digest('hex')
    .slice(0, 20);
  const cachedRawWav = path.join(BEAT_CACHE_DIR, `${beatHash}.wav`);
  return { vKey, vId, style, text: spokenText, cachedRawWav };
}

async function prewarmAllMissingBeatsViaBatch(apiKey, voiceIdMap, spec) {
  const seen = new Set();
  const byVoice = new Map();
  const enqueue = (beat, defaultVoice, defaultStyle) => {
    const job = collectBeatJob(beat, defaultVoice, defaultStyle, voiceIdMap);
    if (seen.has(job.cachedRawWav)) return;
    if (fs.existsSync(job.cachedRawWav) && fs.statSync(job.cachedRawWav).size >= 4000) return;
    seen.add(job.cachedRawWav);
    if (!byVoice.has(job.vKey)) byVoice.set(job.vKey, []);
    byVoice.get(job.vKey).push(job);
  };
  for (const tour of spec.tours || []) {
    for (const b of tour.beats || []) enqueue(b, tour.voiceKey, tour.styleSuffix);
    if (!SKIP_PAINTER && tour.painterTrack && Array.isArray(tour.painterTrack.beats)) {
      for (const pb of tour.painterTrack.beats) {
        enqueue(pb, tour.painterTrack.voiceKey, tour.painterTrack.styleSuffix);
      }
    }
  }
  const totalMissing = [...byVoice.values()].reduce((a, b) => a + b.length, 0);
  if (!totalMissing) {
    console.log('✅ All gallery beat WAVs are already cached ($0.00).');
    return;
  }
  console.log(`🚀 Global Batch Pre-warm: ${totalMissing} beats across ${byVoice.size} voice(s) in <=15-clip batches...`);
  await Promise.all(
    [...byVoice.entries()].map(async ([vk, jobs]) => {
      const chunks = [];
      for (let i = 0; i < jobs.length; i += 15) chunks.push(jobs.slice(i, i + 15));
      for (let ci = 0; ci < chunks.length; ci += 2) {
        await Promise.all(chunks.slice(ci, ci + 2).map((ch) => runBatchForBeats(apiKey, voiceIdMap.get(vk), ch)));
      }
    })
  );
  console.log('✅ Global Batch Pre-warm complete!');
}

async function main() {
  let apiKey = null;
  const voiceIdMap = new Map();
  const spec = JSON.parse(fs.readFileSync(SPEC_PATH, 'utf8'));
  fs.mkdirSync(AUDIO_DIR, { recursive: true });
  fs.mkdirSync(BEAT_CACHE_DIR, { recursive: true });

  const targetTours = ONLY_TOUR_IDS
    ? (spec.tours || []).filter((t) => ONLY_TOUR_IDS.has(t.id))
    : spec.tours || [];
  if (ONLY_TOUR_IDS && targetTours.length === 0) {
    throw new Error(`Tour(s) not found in spec: ${[...ONLY_TOUR_IDS].join(', ')}`);
  }

  if (!USE_EDGE_FALLBACK) {
    apiKey = resolveGeminiApiKey();
    if (!apiKey) throw new Error('Missing GEMINI_API_KEY.');
    const neededKeys = new Set(['male_historian', 'female_historian']);
    for (const t of targetTours) {
      if (t.voiceKey) neededKeys.add(t.voiceKey);
      for (const b of t.beats || []) if (b.voiceKey) neededKeys.add(b.voiceKey);
      if (t.painterTrack) {
        if (t.painterTrack.voiceKey) neededKeys.add(t.painterTrack.voiceKey);
        for (const pb of t.painterTrack.beats || []) if (pb.voiceKey) neededKeys.add(pb.voiceKey);
      }
    }
    for (const vk of neededKeys) {
      if (!ALL_STUDIO_VOICES[vk]) throw new Error(`Unknown gallery voiceKey: ${vk}`);
      voiceIdMap.set(vk, await ensureHouseVoiceId(apiKey, vk));
    }
  } else {
    console.log('🎙️  Edge Neural TTS Fallback mode enabled (en-GB-SoniaNeural / en-GB-RyanNeural, separate cache).');
  }

  if (FORCE_BATCH && !USE_EDGE_FALLBACK) {
    await prewarmAllMissingBeatsViaBatch(apiKey, voiceIdMap, { tours: targetTours });
  }

  const existingOut = fs.existsSync(OUT_JSON_PATH)
    ? JSON.parse(fs.readFileSync(OUT_JSON_PATH, 'utf8'))
    : null;
  const outTours = ONLY_TOUR_IDS && existingOut?.tours ? { ...existingOut.tours } : {};

  for (const tour of targetTours) {
    console.log(`🎙️  Compiling Main Story: ${tour.id} (${tour.beats.length} beats)...`);
    const mainRes = await compileBeatsToMp3({
      apiKey,
      voiceIdMap,
      id: tour.id,
      outMp3Name: `${tour.id}_${MAIN_VER}.mp3`,
      beats: tour.beats,
      defaultVoice: tour.voiceKey,
      defaultStyle: tour.styleSuffix,
      finalPad: FINAL_LINGER_SEC,
    });
    console.log(`   ✓ ${tour.id} -> ${mainRes.durFmt}`);

    let compiledPainter = null;
    if (SKIP_PAINTER && existingOut?.tours?.[tour.id]?.painterTrack) {
      compiledPainter = existingOut.tours[tour.id].painterTrack;
      console.log(`⏭️  Preserving existing Meet the Painter: ${compiledPainter.id}`);
    } else if (tour.painterTrack && Array.isArray(tour.painterTrack.beats)) {
      console.log(`🎨  Compiling Meet the Painter: ${tour.painterTrack.id}...`);
      const pRes = await compileBeatsToMp3({
        apiKey,
        voiceIdMap,
        id: tour.painterTrack.id,
        outMp3Name: `${tour.painterTrack.id}_v2.mp3`,
        beats: tour.painterTrack.beats,
        defaultVoice: tour.painterTrack.voiceKey,
        defaultStyle: tour.painterTrack.styleSuffix,
        finalPad: 1.2,
      });
      compiledPainter = {
        id: tour.painterTrack.id,
        buttonLabel: `${tour.painterTrack.buttonLabel} (${pRes.durFmt})`,
        name: tour.painterTrack.name,
        dates: tour.painterTrack.dates,
        image: tour.painterTrack.image,
        caption: tour.painterTrack.caption,
        ...(tour.painterTrack.matPrompt ? { matPrompt: tour.painterTrack.matPrompt } : {}),
        audio: pRes.audioPath,
        durationSec: pRes.totalDur,
        beats: pRes.computedBeats,
      };
      console.log(`   ✓ ${tour.painterTrack.id} -> ${pRes.durFmt}`);
    }

    outTours[tour.id] = {
      mode: 'source_tour',
      ...(tour.layout ? { layout: tour.layout } : {}),
      ...(tour.kind ? { kind: tour.kind } : {}),
      ...(tour.stageBanner ? { stageBanner: tour.stageBanner } : {}),
      voice: 'Two-Voice Studio Dialogue',
      ...(mainRes.usedEdgeFallback ? { voiceEngine: 'edge_neural_fallback' } : {}),
      ...(tour.tone ? { tone: tour.tone } : {}),
      ctaLabel: `Listen (${mainRes.durFmt})`,
      matchSourceIds: tour.matchSourceIds || [tour.id],
      matchImageSubstrings: tour.matchImageSubstrings || [],
      title: tour.title,
      eyebrow: tour.eyebrow,
      image: tour.image,
      ...(tour.imageA ? { imageA: tour.imageA } : {}),
      ...(tour.imageB ? { imageB: tour.imageB } : {}),
      ...(tour.labelA ? { labelA: tour.labelA } : {}),
      ...(tour.labelB ? { labelB: tour.labelB } : {}),
      ...(tour.creditA ? { creditA: tour.creditA } : {}),
      ...(tour.creditB ? { creditB: tour.creditB } : {}),
      ...(tour.matBridge ? { matBridge: tour.matBridge } : {}),
      audio: mainRes.audioPath,
      credit: tour.credit,
      durationSec: mainRes.totalDur,
      archivalPrompt: tour.archivalPrompt || null,
      visualDare: tour.visualDare || null,
      painterTrack: compiledPainter,
      classChallenge: tour.classChallenge || null,
      annotationHotspots: tour.annotationHotspots || null,
      beats: mainRes.computedBeats,
    };
  }

  fs.writeFileSync(
    OUT_JSON_PATH,
    JSON.stringify({ unitId: 'masterpiece_gallery', version: 7, tours: outTours }, null, 2) + '\n',
    'utf8'
  );
  console.log(`✅ Wrote ${OUT_JSON_PATH}`);
}

main().catch((err) => {
  console.error('ERROR:', err.message);
  process.exit(1);
});
