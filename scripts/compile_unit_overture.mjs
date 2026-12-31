#!/usr/bin/env node
/**
 * scripts/compile_unit_overture.mjs <unit_id>
 *
 * Compiles `data/unit_overtures_specs/<unit_id>.json` into a Two-Voice, Multi-Canvas,
 * Dual-Stem Scored "Unit Overture" documentary trailer:
 *  - Voice stem: `public/audio/source_tours/<id>_voice.mp3` (Gemini 3.8 TTS per beat with
 *    exact coldOpenSec / actSwellSec / turnPauseSec / finalLingerSec silence padding)
 *  - Instrumental score stem: `public/audio/source_tours/<id>_score.mp3` (Lyria 3.5,
 *    warmth-filtered & length-matched for `-20 dB` client-side ducking)
 *  - Merges the tour entry into `public/data/source_tours/<unit_id>.json` preserving
 *    all existing lesson banner, cameo, and source tours.
 */

import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import crypto from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { expandBritishDatesForSpeech } from './spoken_date_normalizer.mjs';
import { assertCleanSpokenBeats } from './lib/pre_tts_text_hygiene_gate.mjs';
import { resolveGeminiApiKey, ensureHouseVoiceId } from './studio_voice_registry.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const AUDIO_DIR = path.join(ROOT, 'public', 'audio', 'source_tours');
const BEAT_CACHE_DIR = path.join(ROOT, 'data', 'source_tours_hashes', 'overture_beat_wavs');
const SCORE_CACHE_DIR = path.join(ROOT, 'data', 'source_tours_hashes', 'overture_scores');
const VOICE_ONLY = process.argv.includes('--voice-only');
const ANTI_WHISPER_STYLE_RE = /\b(whisper\w*|hush\w*|quietly|intimate|leaning in|leaning closely|breathy|sotto|conspirator\w*)\b/i;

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

function getDurationSec(filePath) {
  const out = execFileSync(
    'ffprobe',
    ['-v', 'error', '-show_entries', 'format=duration', '-of', 'default=noprint_wrappers=1:nokey=1', filePath],
    { encoding: 'utf8' }
  ).trim();
  return Number(out) || 0;
}

function validateOvertureSpec(unitId, spec) {
  if (!spec.id || !spec.image || !Array.isArray(spec.beats) || spec.beats.length < 3) {
    throw new Error(`[${unitId}] Invalid overture spec.`);
  }
  const checkImg = (imgPath, label) => {
    const disk = path.join(ROOT, 'public', String(imgPath || '').replace(/^\/+/, ''));
    if (!fs.existsSync(disk)) {
      throw new Error(`[${unitId}] Missing image for ${label}: ${disk}`);
    }
  };
  checkImg(spec.image, 'root image');
  spec.beats.forEach((b, i) => {
    if (!b.image) throw new Error(`[${unitId}] Beat ${i + 1} missing image`);
    checkImg(b.image, `beat ${b.id || i + 1}`);
    if (Array.isArray(b.compareImages)) {
      b.compareImages.forEach((ci, ciIdx) => {
        if (!ci || !ci.image) {
          throw new Error(`[${unitId}] Beat ${b.id || i + 1} compareImages[${ciIdx}] missing image`);
        }
        checkImg(ci.image, `beat ${b.id || i + 1} compareImages[${ciIdx}]`);
      });
    }
    if (!['male_historian', 'female_historian', 'ks2_storyteller_male', 'ks2_storyteller_female'].includes(b.voiceKey)) {
      throw new Error(`[${unitId}] Beat ${b.id || i + 1}: invalid voiceKey ${b.voiceKey}`);
    }
    const text = String(b.text || '');
    const spokenCheck = String(b.ttsText || b.text || '');
    if (ANTI_WHISPER_STYLE_RE.test(String(b.style || ''))) {
      throw new Error(`[${unitId}] Beat ${b.id || i + 1} violates Anti-Whisper style rule: "${b.style}"`);
    }
    for (const pat of BANNED_SPOKEN_PATTERNS) {
      if (pat.test(text) || pat.test(spokenCheck)) {
        throw new Error(`[${unitId}] Beat ${b.id} violates Evergreen/Sanitization rule (${pat}): "${text}"`);
      }
    }
  });
  assertCleanSpokenBeats(`${unitId}/overture`, spec.beats, { checkCaption: true });
}

function ensureRiffWavBuffer(rawBuf) {
  if (rawBuf.length >= 12 && rawBuf.subarray(0, 4).toString('ascii') === 'RIFF') {
    return rawBuf;
  }
  // Gemini Batch TTS returns raw 24kHz 16-bit mono PCM; wrap in standard 44-byte RIFF header
  const header = Buffer.alloc(44);
  const dataSize = rawBuf.length;
  header.write('RIFF', 0);
  header.writeUInt32LE(36 + dataSize, 4);
  header.write('WAVE', 8);
  header.write('fmt ', 12);
  header.writeUInt32LE(16, 16); // PCM chunk size
  header.writeUInt16LE(1, 20); // PCM format
  header.writeUInt16LE(1, 22); // mono
  header.writeUInt32LE(24000, 24); // sample rate
  header.writeUInt32LE(48000, 28); // byte rate
  header.writeUInt16LE(2, 32); // block align
  header.writeUInt16LE(16, 34); // bits per sample
  header.write('data', 36);
  header.writeUInt32LE(dataSize, 40);
  return Buffer.concat([header, rawBuf]);
}

async function synthesizeBatchBeats(apiKey, voiceId, jobs, labelPrefix = 'overture') {
  if (!jobs.length) return;
  const inlineRequests = jobs.map((j) => ({
    request: {
      contents: [
        {
          role: 'user',
          parts: [{ text: j.spokenText, speech_metadata: { style: j.style } }],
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
      'https://generativelanguage.googleapis.com/v1beta/models/gemini-3.8-flash-tts:batchGenerateContent',
      {
        method: 'POST',
        headers: { 'x-goog-api-key': apiKey, 'Content-Type': 'application/json' },
        body: JSON.stringify({
          batch: {
            display_name: `hrh-overture-${labelPrefix}-${Date.now()}`,
            input_config: { requests: { requests: inlineRequests } },
          },
        }),
      }
    );
    if (createRes.ok) {
      const created = await createRes.json();
      batchName = created.name;
      break;
    }
    const errTxt = (await createRes.text()).slice(0, 260);
    if (attempt === 5) throw new Error(`Overture Batch create failed (${createRes.status}): ${errTxt}`);
    console.warn(`   ⚠️ Batch overture retry ${attempt} (${createRes.status}) in ${attempt * 8}s...`);
    await new Promise((r) => setTimeout(r, attempt * 8000));
  }

  console.log(`   📦 Submitted Overture Batch ${batchName} (${jobs.length} beat(s) · 50% discount)...`);
  for (let poll = 1; poll <= 240; poll++) {
    await new Promise((r) => setTimeout(r, 6000));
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
        const b64 = entry?.response?.candidates?.[0]?.content?.parts?.find((p) => p.inlineData?.data)?.inlineData?.data;
        if (!b64) {
          throw new Error(`Missing audio in overture batch ${batchName} for beat ${job.id}`);
        }
        fs.mkdirSync(path.dirname(job.outWavPath), { recursive: true });
        fs.writeFileSync(job.outWavPath, ensureRiffWavBuffer(Buffer.from(b64, 'base64')));
      });
      return;
    }
    if (state === 'BATCH_STATE_FAILED' || state === 'BATCH_STATE_CANCELLED') {
      throw new Error(`Overture Batch ${batchName} ended in ${state}: ${JSON.stringify(pollJson.error || {})}`);
    }
  }
  throw new Error(`Timed out polling Overture Batch ${batchName}`);
}

async function synthesizeBeatWav(apiKey, voiceId, stylePrompt, text, outWavPath) {
  const spoken = expandBritishDatesForSpeech(text);
  for (const modelName of ['gemini-3.8-flash-tts', 'gemini-3.8-flash-lite-tts']) {
    for (let attempt = 1; attempt <= 3; attempt++) {
      let res;
      try {
        res = await fetch('https://generativelanguage.googleapis.com/v1beta/interactions', {
          method: 'POST',
          signal: AbortSignal.timeout(35000),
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
      } catch (err) {
        console.warn(`   ⚠️ ${modelName} attempt ${attempt} timeout/err: ${err.message}`);
        await new Promise((r) => setTimeout(r, 1800));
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
        await new Promise((r) => setTimeout(r, attempt * 2500));
        continue;
      }
      const errTxt = await res.text();
      throw new Error(`TTS (${modelName}) HTTP ${res.status}: ${errTxt.slice(0, 240)}`);
    }
  }
  throw new Error('All TTS models/retries exhausted.');
}

async function generateLyriaScoreRaw(apiKey, prompt, outRawMp3Path) {
  for (let attempt = 1; attempt <= 3; attempt++) {
    let res;
    try {
      res = await fetch('https://generativelanguage.googleapis.com/v1beta/interactions', {
        method: 'POST',
        signal: AbortSignal.timeout(120000),
        headers: {
          'Content-Type': 'application/json',
          'Api-Revision': '2026-05-20',
          'x-goog-api-key': apiKey,
        },
        body: JSON.stringify({
          model: 'lyria-3.5',
          input: prompt,
        }),
      });
    } catch (err) {
      console.warn(`   ⚠️ Lyria 3.5 attempt ${attempt} timeout/err: ${err.message}`);
      await new Promise((r) => setTimeout(r, 2500));
      continue;
    }

    if (res.ok) {
      const json = await res.json();
      const audioPart =
        json.output_audio?.data
          ? json.output_audio
          : (json.steps || [])
              .filter((s) => s.type === 'model_output')
              .flatMap((s) => s.content || [])
              .filter((c) => c.type === 'audio')
              .pop();
      if (audioPart?.data) {
        fs.writeFileSync(outRawMp3Path, Buffer.from(audioPart.data, 'base64'));
        return;
      }
      throw new Error(`Lyria 3.5 returned OK without audio data: ${JSON.stringify(json).slice(0, 300)}`);
    }

    if (res.status === 429 || res.status >= 500) {
      console.warn(`   ⚠️ Lyria 3.5 HTTP ${res.status} (attempt ${attempt})`);
      await new Promise((r) => setTimeout(r, attempt * 3000));
      continue;
    }
    const errTxt = await res.text();
    throw new Error(`Lyria 3.5 HTTP ${res.status}: ${errTxt.slice(0, 320)}`);
  }
  throw new Error('Lyria 3.5 failed after retries.');
}

function makeSilenceWav(durSec, outPath) {
  execFileSync(
    'ffmpeg',
    [
      '-y',
      '-f',
      'lavfi',
      '-i',
      'anullsrc=channel_layout=mono:sample_rate=24000',
      '-t',
      String(durSec.toFixed(3)),
      '-c:a',
      'pcm_s16le',
      outPath,
    ],
    { stdio: 'pipe' }
  );
}

async function compileUnitOverture(unitId) {
  const specPath = path.join(ROOT, 'data', 'unit_overtures_specs', `${unitId}.json`);
  if (!fs.existsSync(specPath)) {
    throw new Error(`Missing overture spec: ${specPath}`);
  }
  const spec = JSON.parse(fs.readFileSync(specPath, 'utf8'));
  validateOvertureSpec(unitId, spec);

  const apiKey = resolveGeminiApiKey();
  if (!apiKey) throw new Error('No GEMINI_API_KEY resolved.');
  const usedVoiceKeys = [...new Set(spec.beats.map((b) => b.voiceKey))];
  const voiceIds = {};
  for (const vk of usedVoiceKeys) {
    voiceIds[vk] = await ensureHouseVoiceId(apiKey, vk);
  }

  fs.mkdirSync(AUDIO_DIR, { recursive: true });
  fs.mkdirSync(BEAT_CACHE_DIR, { recursive: true });
  fs.mkdirSync(SCORE_CACHE_DIR, { recursive: true });

  const coldOpenSec = Number(spec.coldOpenSec ?? 2.4);
  const actSwellSec = Number(spec.actSwellSec ?? 1.15);
  const turnPauseSec = Number(spec.turnPauseSec ?? 0.4);
  const finalLingerSec = Number(spec.finalLingerSec ?? 2.8);

  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), `hrh-overture-${unitId}-`));
  try {
    // 1. Synthesize / cache each voice beat WAV (with Batch-TTS fallback on HTTP 429)
    const rawTrimmedWavs = [];
    const speechDurs = [];
    const beatJobs = spec.beats.map((b, i) => {
      const vId = voiceIds[b.voiceKey];
      const spokenSource = String(b.ttsText || b.text || '');
      const hash = crypto
        .createHash('sha256')
        .update(JSON.stringify({ vId, style: b.style, text: spokenSource }))
        .digest('hex')
        .slice(0, 16);
      const cachedWav = path.join(BEAT_CACHE_DIR, `${spec.id}_${b.id}_${hash}.wav`);
      return {
        index: i,
        id: b.id,
        voiceKey: b.voiceKey,
        voiceId: vId,
        style: b.style,
        text: b.text,
        spokenText: expandBritishDatesForSpeech(spokenSource),
        outWavPath: cachedWav,
      };
    });

    const missingJobs = beatJobs.filter((j) => !fs.existsSync(j.outWavPath));
    if (missingJobs.length > 0) {
      const byVoice = new Map();
      for (const j of missingJobs) {
        if (!byVoice.has(j.voiceId)) byVoice.set(j.voiceId, []);
        byVoice.get(j.voiceId).push(j);
      }
      await Promise.all(
        Array.from(byVoice.entries()).map(([vId, jobs]) =>
          synthesizeBatchBeats(apiKey, vId, jobs, `${unitId}-${jobs[0].voiceKey}`)
        )
      );
    }

    for (let i = 0; i < beatJobs.length; i++) {
      const j = beatJobs[i];
      console.log(`   ⚡ Ready beat ${i + 1}/${beatJobs.length} (${j.id})`);
      const cleanWav = path.join(tmpDir, `beat_${i}.wav`);
      execFileSync(
        'ffmpeg',
        [
          '-y',
          '-i',
          j.outWavPath,
          '-af',
          'highpass=f=75,silenceremove=start_periods=1:start_silence=0.05:start_threshold=-45dB,areverse,silenceremove=start_periods=1:start_silence=0.05:start_threshold=-45dB,areverse',
          '-ar',
          '24000',
          '-ac',
          '1',
          '-c:a',
          'pcm_s16le',
          cleanWav,
        ],
        { stdio: 'pipe' }
      );
      rawTrimmedWavs.push(cleanWav);
      speechDurs.push(getDurationSec(cleanWav));
    }

    // 2. Build voice concat timeline with exact cold open + swells + speech intervals
    const concatParts = [];
    const coldWav = path.join(tmpDir, 'cold_open.wav');
    makeSilenceWav(coldOpenSec, coldWav);
    concatParts.push(coldWav);

    let cursor = coldOpenSec;
    const computedBeats = [];

    for (let i = 0; i < spec.beats.length; i++) {
      const b = spec.beats[i];
      let gapDur = 0;
      let isCanvasChange = false;
      if (i > 0) {
        const prevBeat = spec.beats[i - 1];
        const prevKey = JSON.stringify(prevBeat.compareImages || prevBeat.image);
        const currKey = JSON.stringify(b.compareImages || b.image);
        isCanvasChange = prevKey !== currKey;
        if (typeof prevBeat.pauseAfterSec === 'number') {
          gapDur = Math.max(0.04, Number(prevBeat.pauseAfterSec));
        } else if (typeof b.pauseBeforeSec === 'number') {
          gapDur = Math.max(0.04, Number(b.pauseBeforeSec));
        } else {
          gapDur = isCanvasChange ? actSwellSec : turnPauseSec;
        }
        const gapWav = path.join(tmpDir, `gap_${i}.wav`);
        makeSilenceWav(gapDur, gapWav);
        concatParts.push(gapWav);
        cursor += gapDur;
      }

      const speechStartSec = Number(cursor.toFixed(2));
      const speechEndSec = Number((cursor + speechDurs[i]).toFixed(2));
      // Compute visual cut timing: crisp hard cut, dip-black veil, or smooth 0.55s act-swell crossfade
      let visualStartSec = speechStartSec;
      if (i === 0) {
        visualStartSec = 0;
      } else if (b.cutMode === 'hard') {
        visualStartSec = Number(Math.max(0, speechStartSec - Math.min(0.06, gapDur)).toFixed(2));
      } else if (b.cutMode === 'dip-black') {
        visualStartSec = Number(Math.max(0, speechStartSec - Math.min(0.32, gapDur)).toFixed(2));
      } else if (isCanvasChange) {
        visualStartSec = Number(Math.max(0, speechStartSec - Math.min(0.55, gapDur)).toFixed(2));
      }

      concatParts.push(rawTrimmedWavs[i]);
      cursor += speechDurs[i];

      computedBeats.push({
        id: b.id || `b${i + 1}`,
        label: b.label,
        ...(b.eraBadge ? { eraBadge: b.eraBadge } : {}),
        ...(b.speaker ? { speaker: b.speaker } : {}),
        voiceKey: b.voiceKey,
        image: b.image,
        ...(Array.isArray(b.compareImages) ? { compareImages: b.compareImages } : {}),
        ...(b.cutMode ? { cutMode: b.cutMode } : {}),
        ...(b.intertitle ? { intertitle: b.intertitle } : {}),
        ...(b.scoreDrop ? { scoreDrop: true } : {}),
        ...(typeof b.scoreGain === 'number' ? { scoreGain: Number(b.scoreGain) } : {}),
        ...(typeof b.pauseAfterSec === 'number' ? { pauseAfterSec: Number(b.pauseAfterSec) } : {}),
        ...(b.objectPosition ? { objectPosition: b.objectPosition } : {}),
        ...(b.fit ? { fit: b.fit } : {}),
        ...(typeof b.startScale === 'number' ? { startScale: Number(b.startScale) } : {}),
        startSec: visualStartSec,
        speechStartSec,
        speechEndSec,
        durSec: Number((speechEndSec - visualStartSec).toFixed(2)),
        isPullBack: Boolean(b.isPullBack),
        scale: Number(b.scale) || 1.0,
        originX: Number(b.originX ?? 50),
        originY: Number(b.originY ?? 50),
        subtitle: String(b.text || '').trim(),
      });
    }

    const tailWav = path.join(tmpDir, 'final_linger.wav');
    makeSilenceWav(finalLingerSec, tailWav);
    concatParts.push(tailWav);

    const concatTxt = path.join(tmpDir, 'voice_concat.txt');
    fs.writeFileSync(
      concatTxt,
      concatParts.map((p) => `file '${p.replace(/\\/g, '/')}'`).join('\n') + '\n',
      'utf8'
    );

    const voiceMp3Path = path.join(AUDIO_DIR, `${spec.id}_voice.mp3`);
    execFileSync(
      'ffmpeg',
      [
        '-y',
        '-f',
        'concat',
        '-safe',
        '0',
        '-i',
        concatTxt,
        '-codec:a',
        'libmp3lame',
        '-ar',
        '24000',
        '-ac',
        '1',
        '-b:a',
        '64k',
        voiceMp3Path,
      ],
      { stdio: 'pipe' }
    );

    const totalDur = getDurationSec(voiceMp3Path);
    const audioHash = crypto
      .createHash('sha256')
      .update(fs.readFileSync(voiceMp3Path))
      .digest('hex')
      .slice(0, 12);
    console.log(`   ✅ Voice stem built: ${voiceMp3Path} (${totalDur.toFixed(1)}s, hash=${audioHash})`);

    // 3. Generate & shape instrumental score via Lyria 3.5 (skipped cleanly for zero-score solemn units or --voice-only)
    const outJsonPath = path.join(ROOT, 'public', 'data', 'source_tours', `${unitId}.json`);
    const existingDoc = fs.existsSync(outJsonPath)
      ? JSON.parse(fs.readFileSync(outJsonPath, 'utf8'))
      : { unitId, version: 1, tours: {} };
    const prevTours = existingDoc.tours || {};
    const prevOverture = prevTours[spec.id] || null;

    const hasScore = !spec.noScore && Boolean(String(spec.scorePrompt || '').trim());
    const scoreMp3Path = path.join(AUDIO_DIR, `${spec.id}_score.mp3`);
    let scoreHash = '';
    if (hasScore && VOICE_ONLY && prevOverture?.scoreAudio) {
      scoreHash = prevOverture.scoreHash || '';
      console.log(`   ⏭️  --voice-only: preserving existing R2 instrumental score (${prevOverture.scoreAudio}, $0.00 Lyria).`);
    } else if (hasScore) {
      const promptHash = crypto
        .createHash('sha256')
        .update(spec.scorePrompt)
        .digest('hex')
        .slice(0, 16);
      const rawScorePath = path.join(SCORE_CACHE_DIR, `${spec.id}_raw_${promptHash}.mp3`);
      if (!fs.existsSync(rawScorePath)) {
        console.log(`   🎻 Composing period instrumental score via Lyria 3.5...`);
        await generateLyriaScoreRaw(apiKey, spec.scorePrompt, rawScorePath);
      } else {
        console.log(`   ⚡ Using cached Lyria 3.5 score (${path.basename(rawScorePath)})`);
      }

      const rawScoreDur = getDurationSec(rawScorePath);
      const fadeOutStart = Math.max(1, totalDur - 3.0).toFixed(2);
      const scoreFilter = `lowpass=f=5200,acompressor=threshold=-18dB:ratio=2:attack=20:release=200,loudnorm=I=-16:TP=-1.5:LRA=9,afade=t=in:st=0:d=0.6,afade=t=out:st=${fadeOutStart}:d=3.0`;
      const ffArgs = ['-y'];
      if (rawScoreDur < totalDur) {
        ffArgs.push('-stream_loop', '-1');
      }
      ffArgs.push(
        '-i',
        rawScorePath,
        '-t',
        totalDur.toFixed(2),
        '-af',
        scoreFilter,
        '-codec:a',
        'libmp3lame',
        '-ar',
        '44100',
        '-ac',
        '2',
        '-b:a',
        '96k',
        scoreMp3Path
      );
      execFileSync('ffmpeg', ffArgs, { stdio: 'pipe' });
      const shapedScoreDur = getDurationSec(scoreMp3Path);
      scoreHash = crypto
        .createHash('sha256')
        .update(fs.readFileSync(scoreMp3Path))
        .digest('hex')
        .slice(0, 12);
      console.log(`   ✅ Score stem shaped: ${scoreMp3Path} (${shapedScoreDur.toFixed(1)}s, raw was ${rawScoreDur.toFixed(1)}s, hash=${scoreHash})`);
    } else {
      if (fs.existsSync(scoreMp3Path)) {
        fs.unlinkSync(scoreMp3Path);
      }
      console.log(`   🕯️ Zero-score solemn mode (${spec.noScore ? 'noScore: true' : 'empty scorePrompt'}) — skipping Lyria 3.5.`);
    }

    // 4. Merge into public/data/source_tours/<unit_id>.json (existingDoc & prevTours loaded above)

    const mins = Math.floor(Math.round(totalDur) / 60);
    const secs = Math.round(totalDur) % 60;
    const durFmt = `${mins}:${secs < 10 ? '0' : ''}${secs}`;

    const usesKs2Voices = spec.beats.some((b) => String(b.voiceKey || '').startsWith('ks2_storyteller_'));
    const overtureTour = {
      mode: spec.mode || 'unit_cover_intro',
      isOverture: true,
      ...(spec.tone ? { tone: spec.tone } : {}),
      voice: usesKs2Voices ? 'Two-Voice KS2 Storyteller Overture' : 'Two-Voice Documentary Overture',
      ctaLabel: `${spec.ctaLabel || 'Unit Trailer · The Big Story'} (${durFmt})`,
      matchSourceIds: spec.matchSourceIds,
      title: spec.title,
      eyebrow: spec.eyebrow,
      image: spec.image,
      audio: `/audio/source_tours/${spec.id}_voice.mp3`,
      audioHash,
      ...(hasScore ? { scoreAudio: `/audio/source_tours/${spec.id}_score.mp3`, ...(scoreHash ? { scoreHash } : {}) } : {}),
      credit: spec.credit,
      durationSec: Number(totalDur.toFixed(1)),
      ...(spec.openingTitle ? { openingTitle: spec.openingTitle } : {}),
      ...(spec.closingTitle ? { closingTitle: spec.closingTitle } : {}),
      ...(spec.endDilemma ? { endDilemma: spec.endDilemma } : {}),
      beats: computedBeats,
    };

    const nextTours = {
      [spec.id]: overtureTour,
      ...Object.fromEntries(Object.entries(prevTours).filter(([k]) => k !== spec.id)),
    };

    fs.mkdirSync(path.dirname(outJsonPath), { recursive: true });
    fs.writeFileSync(
      outJsonPath,
      JSON.stringify({ unitId, version: existingDoc.version || 1, tours: nextTours }, null, 2) + '\n',
      'utf8'
    );
    console.log(`✅ [${unitId}] Unit Overture merged -> ${outJsonPath}`);
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
}

async function prewarmMultiUnitOvertures(unitIds) {
  const apiKey = resolveGeminiApiKey();
  if (!apiKey) throw new Error('No GEMINI_API_KEY resolved.');
  fs.mkdirSync(BEAT_CACHE_DIR, { recursive: true });
  const voiceCache = {};
  const byVoice = new Map();

  for (const unitId of unitIds) {
    const specPath = path.join(ROOT, 'data', 'unit_overtures_specs', `${unitId}.json`);
    if (!fs.existsSync(specPath)) throw new Error(`Missing overture spec: ${specPath}`);
    const spec = JSON.parse(fs.readFileSync(specPath, 'utf8'));
    validateOvertureSpec(unitId, spec);
    for (let i = 0; i < spec.beats.length; i++) {
      const b = spec.beats[i];
      if (!voiceCache[b.voiceKey]) {
        voiceCache[b.voiceKey] = await ensureHouseVoiceId(apiKey, b.voiceKey);
      }
      const vId = voiceCache[b.voiceKey];
      const spokenSource = String(b.ttsText || b.text || '');
      const hash = crypto
        .createHash('sha256')
        .update(JSON.stringify({ vId, style: b.style, text: spokenSource }))
        .digest('hex')
        .slice(0, 16);
      const cachedWav = path.join(BEAT_CACHE_DIR, `${spec.id}_${b.id}_${hash}.wav`);
      if (fs.existsSync(cachedWav)) continue;
      if (!byVoice.has(vId)) byVoice.set(vId, { voiceKey: b.voiceKey, jobs: [] });
      byVoice.get(vId).jobs.push({
        id: `${unitId}:${b.id}`,
        voiceKey: b.voiceKey,
        style: b.style,
        spokenText: expandBritishDatesForSpeech(spokenSource),
        outWavPath: cachedWav,
      });
    }
  }

  if (byVoice.size > 0) {
    const total = Array.from(byVoice.values()).reduce((sum, x) => sum + x.jobs.length, 0);
    console.log(`🚀 Multi-Unit Overture Batch Pre-warm: ${total} beat(s) across ${byVoice.size} voice(s) in <=15-beat chunks...`);
    await Promise.all(
      Array.from(byVoice.entries()).map(async ([vId, entry]) => {
        const chunks = [];
        for (let i = 0; i < entry.jobs.length; i += 15) chunks.push(entry.jobs.slice(i, i + 15));
        for (let ci = 0; ci < chunks.length; ci += 2) {
          await Promise.all(
            chunks.slice(ci, ci + 2).map((ch, off) =>
              synthesizeBatchBeats(apiKey, vId, ch, `multi-${entry.voiceKey}-${ci + off + 1}`)
            )
          );
        }
      })
    );
    console.log('✅ Multi-Unit Overture Batch Pre-warm complete!');
  }

  for (const unitId of unitIds) {
    await compileUnitOverture(unitId);
  }
}

const unitArgs = process.argv.slice(2).filter((a) => !a.startsWith('-'));
if (unitArgs.length === 0) {
  console.error('Usage: node scripts/compile_unit_overture.mjs <unit_id> [<unit_id_2> ...]');
  process.exit(1);
}

const runner = unitArgs.length > 1 ? prewarmMultiUnitOvertures(unitArgs) : compileUnitOverture(unitArgs[0]);
runner.catch((err) => {
  console.error('ERROR:', err.message);
  process.exit(1);
});
