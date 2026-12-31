#!/usr/bin/env node
/**
 * scripts/compile_unit_source_tours.mjs <unit_id>
 *
 * Compiles `data/source_tours_specs/<unit_id>.json` into:
 *  - Synthesized Studio Historian MP3s in `public/audio/source_tours/` (via Gemini Batch API at 50% discount,
 *    with fast `gemini-3.8-flash-lite-tts` fallback for small deltas)
 *  - Validated `public/data/source_tours/<unit_id>.json`
 *
 * Spec file format (`data/source_tours_specs/<unit_id>.json`):
 * {
 *   "unitId": "<unit_id>",
 *   "tours": [
 *     {
 *       "id": "<unique_tour_id>",
 *       "mode": "banner_intro" | "cameo_intro" | "source_tour",
 *       "voiceKey": "male_historian" | "female_historian",
 *       "tone": "standard" | "solemn", // optional
 *       "ctaLabel": "Enter the Scene", // optional (duration appended automatically for banner_intro / ocr)
 *       "watchQuestion": "As you listen: ...", // optional string or { eyebrow?, question, holdEyebrow?, holdTip? }
 *       "matchSourceIds": ["..."],
 *       "matchImageSubstrings": ["..."], // optional
 *       "title": "...",
 *       "eyebrow": "...",
 *       "image": "/images/...",
 *       "credit": "...",
 *       "styleSuffix": "speaking with ...",
 *       "beats": [
 *         { "id": "b1", "label": "1. ...", "scale": 1.02, "originX": 50, "originY": 50, "text": "..." }
 *       ]
 *     }
 *   ]
 * }
 */

import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import crypto from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { expandBritishDatesForSpeech } from './spoken_date_normalizer.mjs';
import { assertCleanSpokenBeats } from './lib/pre_tts_text_hygiene_gate.mjs';
import {
  resolveGeminiApiKey,
  ensureHouseVoiceId,
  HOUSE_VOICES,
  ALL_STUDIO_VOICES,
} from './studio_voice_registry.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const AUDIO_DIR = path.join(ROOT, 'public', 'audio', 'source_tours');
const HASH_CACHE_DIR = path.join(ROOT, 'data', 'source_tours_hashes');
const UNIT_BEAT_CACHE_DIR = path.join(ROOT, 'data', 'source_tours_hashes', 'unit_beat_wavs');
const R2_MANIFEST_PATH = path.join(ROOT, 'data', 'r2_audio_sync_manifest.json');
const R2_AUDIO_FILES = (() => {
  try {
    if (!fs.existsSync(R2_MANIFEST_PATH)) return {};
    const parsed = JSON.parse(fs.readFileSync(R2_MANIFEST_PATH, 'utf8'));
    return parsed.files || parsed || {};
  } catch {
    return {};
  }
})();
const FORCE_BATCH = process.argv.includes('--batch');
const MULTI_BREATH_SEC = 0.18;
const MULTI_FINAL_LINGER_SEC = 1.2;
const ANTI_WHISPER_STYLE_RE = /\b(whisper\w*|hush\w*|speaking quietly|breathy|sotto|conspirator\w*|leaning in|leaning closely)\b/i;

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

const EVERGREEN_MUTABLE_PATTERNS = [
  /\bSource\s+[A-E]\b/i,
  /\bKT\s*\d+(?:\.\d+)?\b/i,
  /\b(?:Lesson|Enquiry|Stage)\s+\d+\b/i,
  /\(Public Domain[^)]*\)/i,
  /\bAdapted composite reflecting\b/i,
];

const CRAFT_TEMPLATE_LABEL_RE =
  /^(?:1\.\s*Look Closely|2\.\s*Notice the Detail|3\.\s*Big Picture|1\.\s*Setting the Scene|2\.\s*Inside the Frame|3\.\s*The Big Enquiry|1\.\s*Examine the Record|2\.\s*Historical Context|3\.\s*What Historians Infer|1\.\s*Provenance & Frame|3\.\s*Source Utility Check|1\.\s*Observe the Evidence|3\.\s*Provenance Verdict|1\.\s*Inside the Moment|2\.\s*Why It Mattered)$/i;

const DUMMY_COORD_SIGS = new Set([
  '46,42,1.45|56,50,1.65|50,45,1.15',
  '50,45,1.15|50,42,1.25|50,50,1.05',
  '48,42,1.42|54,48,1.62|50,45,1.15',
  '35,38,1.9|62,56,1.95|50,50,1.12',
  '35,38,1.9|64,55,1.7|50,50,1.08',
]);

function validateTourSpec(unitId, t) {
  const isWrittenNote = t.mode === 'written_utility_note';
  if (!t.id || (!isWrittenNote && !t.image) || !Array.isArray(t.beats) || t.beats.length < (isWrittenNote ? 1 : 2)) {
    throw new Error(`[${unitId}] Invalid tour spec for ${t.id || '(missing id)'}`);
  }
  if (!isWrittenNote) {
    const diskImg = path.join(ROOT, 'public', t.image.replace(/^\/+/, ''));
    if (!fs.existsSync(diskImg)) {
      throw new Error(`[${unitId}] Missing image on disk for ${t.id}: ${diskImg}`);
    }
  }
  if (!ALL_STUDIO_VOICES[t.voiceKey]) {
    throw new Error(`[${unitId}] ${t.id}: unknown voiceKey "${t.voiceKey}" (must exist in ALL_STUDIO_VOICES)`);
  }
  for (const b of t.beats || []) {
    if (b.voiceKey && !ALL_STUDIO_VOICES[b.voiceKey]) {
      throw new Error(`[${unitId}] ${t.id}/${b.id || 'beat'}: unknown beat voiceKey "${b.voiceKey}"`);
    }
  }
  const fullText = t.beats.map((b) => b.text || b.subtitle || '').join(' ');
  for (const pat of BANNED_SPOKEN_PATTERNS) {
    if (pat.test(fullText)) {
      throw new Error(`[${unitId}] ${t.id}: Evergreen/Sanitization violation matching ${pat} in "${fullText}"`);
    }
  }
  assertCleanSpokenBeats(`${unitId}/${t.id}`, t.beats, { checkCaption: false });
}

function getMediaDurationSec(filePath) {
  return Number(
    execFileSync(
      'ffprobe',
      ['-v', 'error', '-show_entries', 'format=duration', '-of', 'default=noprint_wrappers=1:nokey=1', filePath],
      { encoding: 'utf8' }
    ).trim()
  );
}

function isMultiVoiceTour(t) {
  const keys = new Set((t.beats || []).map((b) => b.voiceKey || t.voiceKey).filter(Boolean));
  return keys.size > 1;
}

function encodeWavBufferToMp3(wavBuffer, outMp3Path) {
  const tmpWav = `${outMp3Path}.tmp.${process.pid}.${Math.random().toString(36).slice(2, 7)}.wav`;
  fs.mkdirSync(path.dirname(outMp3Path), { recursive: true });
  fs.writeFileSync(tmpWav, wavBuffer);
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
      '48k',
      outMp3Path,
    ],
    { stdio: 'pipe' }
  );
  if (fs.existsSync(tmpWav)) fs.unlinkSync(tmpWav);
}

async function synthesizeRealtimeClip(apiKey, voiceId, stylePrompt, fullScript, outMp3Path) {
  for (const modelName of ['gemini-3.8-flash-lite-tts', 'gemini-3.8-flash-tts']) {
    const res = await fetch('https://generativelanguage.googleapis.com/v1beta/interactions', {
      method: 'POST',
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
                text: fullScript,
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
        encodeWavBufferToMp3(Buffer.from(audioPart.data, 'base64'), outMp3Path);
        return;
      }
    }
    if (res.status !== 429 && res.status < 500) {
      const txt = await res.text();
      throw new Error(`Realtime TTS (${modelName}) HTTP ${res.status}: ${txt.slice(0, 240)}`);
    }
  }
  throw new Error('REALTIME_QUOTA_EXHAUSTED');
}

async function runBatchChunk(apiKey, voiceId, jobs, labelPrefix) {
  if (jobs.length === 0) return;
  const inlineRequests = jobs.map((j) => ({
    request: {
      contents: [
        {
          role: 'user',
          parts: [{ text: j.fullScript, speech_metadata: { style: j.stylePrompt } }],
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
  }));

  let batchName = null;
  for (let attempt = 1; attempt <= 4; attempt++) {
    const res = await fetch(
      'https://generativelanguage.googleapis.com/v1beta/models/gemini-3.8-flash-tts:batchGenerateContent',
      {
        method: 'POST',
        headers: { 'x-goog-api-key': apiKey, 'Content-Type': 'application/json' },
        body: JSON.stringify({
          batch: {
            display_name: `hrh-tour-${labelPrefix}-${Date.now()}`,
            input_config: { requests: { requests: inlineRequests } },
          },
        }),
      }
    );
    if (res.ok) {
      const created = await res.json();
      batchName = created.name;
      break;
    }
    if (attempt === 4) {
      throw new Error(`Batch create failed (${res.status}): ${(await res.text()).slice(0, 250)}`);
    }
    await new Promise((r) => setTimeout(r, attempt * 6000));
  }

  console.log(`   📦 Submitted Batch ${batchName} (${jobs.length} clips · 50% discount)...`);
  for (let poll = 1; poll <= 180; poll++) {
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
        const b64 = entry?.response?.candidates?.[0]?.content?.parts?.find((p) => p.inlineData?.data)
          ?.inlineData?.data;
        if (!b64) throw new Error(`Missing audio in batch response for ${job.tour?.id || job.label || idx}`);
        const buf = Buffer.from(b64, 'base64');
        if (job.rawWavOutPath) {
          fs.mkdirSync(path.dirname(job.rawWavOutPath), { recursive: true });
          fs.writeFileSync(job.rawWavOutPath, buf);
        } else {
          encodeWavBufferToMp3(buf, job.outMp3Path);
        }
      });
      return;
    }
    if (state === 'BATCH_STATE_FAILED' || state === 'BATCH_STATE_CANCELLED') {
      throw new Error(`Batch ${batchName} failed: ${JSON.stringify(pollJson.error || {})}`);
    }
  }
  throw new Error(`Timed out polling Batch ${batchName}`);
}

async function synthesizeQueue(apiKey, voiceId, jobs, labelPrefix, forceBatch = false) {
  if (jobs.length === 0) return;
  if (forceBatch) {
    for (let offset = 0; offset < jobs.length; offset += 36) {
      await runBatchChunk(apiKey, voiceId, jobs.slice(offset, offset + 36), labelPrefix);
    }
    return;
  }
  // Fast parallel real-time lane via gemini-3.8-flash-lite-tts (concurrency 3), with automatic 50%-off Batch fallback on 429!
  const remainingForBatch = [];
  let cursor = 0;
  let quotaHit = false;

  async function worker() {
    while (!quotaHit) {
      const i = cursor++;
      if (i >= jobs.length) break;
      const job = jobs[i];
      try {
        await synthesizeRealtimeClip(apiKey, voiceId, job.stylePrompt, job.fullScript, job.outMp3Path);
        console.log(`   ✓ [${labelPrefix}] ${job.tour.id}`);
      } catch (err) {
        if (String(err.message).includes('REALTIME_QUOTA_EXHAUSTED')) {
          quotaHit = true;
          remainingForBatch.push(job);
        } else {
          throw err;
        }
      }
    }
  }

  await Promise.all(Array.from({ length: Math.min(3, jobs.length) }, () => worker()));
  if (quotaHit) {
    while (cursor < jobs.length) {
      remainingForBatch.push(jobs[cursor++]);
    }
    for (let offset = 0; offset < remainingForBatch.length; offset += 15) {
      await runBatchChunk(apiKey, voiceId, remainingForBatch.slice(offset, offset + 15), labelPrefix);
    }
  }
}

async function stitchMultiVoiceTour(tour, beatWavPaths, outMp3Path) {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), `hrh-utour-${tour.id}-`));
  try {
    const normWavs = [];
    const beatDurs = [];
    for (let idx = 0; idx < tour.beats.length; idx++) {
      const b = tour.beats[idx];
      const normWav = path.join(tmpDir, `norm_${idx}.wav`);
      const hasExplicitAfter =
        b.pauseAfterSec !== undefined &&
        b.pauseAfterSec !== null &&
        Number.isFinite(Number(b.pauseAfterSec)) &&
        Number(b.pauseAfterSec) >= 0;
      const trailSec =
        idx === tour.beats.length - 1
          ? hasExplicitAfter
            ? Number(b.pauseAfterSec)
            : MULTI_FINAL_LINGER_SEC
          : hasExplicitAfter
            ? Number(b.pauseAfterSec)
            : MULTI_BREATH_SEC;
      const filters = ['silenceremove=start_periods=1:start_silence=0.05:start_threshold=-45dB'];
      if (trailSec > 0) filters.push(`apad=pad_dur=${trailSec}`);
      execFileSync(
        'ffmpeg',
        ['-y', '-i', beatWavPaths[idx], '-af', filters.join(','), '-ar', '24000', '-ac', '1', normWav],
        { stdio: 'pipe' }
      );
      normWavs.push(normWav);
      beatDurs.push(getMediaDurationSec(normWav));
    }
    const concatList = path.join(tmpDir, 'concat.txt');
    fs.writeFileSync(
      concatList,
      normWavs.map((p) => `file '${p.replace(/\\/g, '/')}'`).join('\n') + '\n',
      'utf8'
    );
    execFileSync(
      'ffmpeg',
      ['-y', '-f', 'concat', '-safe', '0', '-i', concatList, '-codec:a', 'libmp3lame', '-ar', '24000', '-ac', '1', '-b:a', '56k', outMp3Path],
      { stdio: 'pipe' }
    );
    return beatDurs;
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
}

async function compileSingleUnit(unitId, apiKey, voiceIdMap, onlySet = null, dryRun = false) {
  const specPath = path.join(ROOT, 'data', 'source_tours_specs', `${unitId}.json`);
  if (!fs.existsSync(specPath)) {
    throw new Error(`Spec file not found: ${specPath}`);
  }
  const spec = JSON.parse(fs.readFileSync(specPath, 'utf8'));
  const allToursList = spec.tours || [];
  if (allToursList.length === 0) throw new Error(`No tours in ${specPath}`);
  const toursList = onlySet ? allToursList.filter((t) => onlySet.has(t.id)) : allToursList;
  if (onlySet && toursList.length === 0) {
    console.log(`⏭️ [${unitId}] No tours matched --only filter; skipping.`);
    return { singleByVoice: new Map(), multiBeatByVoice: new Map(), pendingMulti: [], toursList: [], unitId, nextHashes: {}, hashFile: '', existingOutPath: '', prevExistingTours: {} };
  }

  toursList.forEach((t) => validateTourSpec(unitId, t));

  fs.mkdirSync(AUDIO_DIR, { recursive: true });
  fs.mkdirSync(HASH_CACHE_DIR, { recursive: true });
  fs.mkdirSync(UNIT_BEAT_CACHE_DIR, { recursive: true });
  const hashFile = path.join(HASH_CACHE_DIR, `${unitId}.json`);
  const prevHashes = fs.existsSync(hashFile) ? JSON.parse(fs.readFileSync(hashFile, 'utf8')) : {};
  const nextHashes = { ...prevHashes };

  const singleByVoice = new Map();
  const multiBeatByVoice = new Map();
  const pendingMulti = [];
  const existingOutPath = path.join(ROOT, 'public', 'data', 'source_tours', `${unitId}.json`);
  const prevExistingTours = fs.existsSync(existingOutPath)
    ? JSON.parse(fs.readFileSync(existingOutPath, 'utf8')).tours || {}
    : {};

  for (const tour of toursList) {
    const outMp3Path = path.join(AUDIO_DIR, `${tour.id}.mp3`);
    const multi = isMultiVoiceTour(tour);
    const persona = ALL_STUDIO_VOICES[tour.voiceKey] || HOUSE_VOICES.male_historian;
    const stylePrompt = tour.styleSuffix ? `${persona.style}, ${tour.styleSuffix}` : persona.style;
    const rawScript = multi
      ? tour.beats.map((b) => `${b.voiceKey || tour.voiceKey}:${String(b.text || b.subtitle).trim()}`).join('|')
      : tour.beats.map((b) => String(b.text || b.subtitle).trim()).join(' <short pause> ') + ' <short pause>';
    const fullScript = multi ? rawScript : expandBritishDatesForSpeech(rawScript);
    const hash = crypto
      .createHash('sha256')
      .update(`${tour.voiceKey}|${stylePrompt}|${fullScript}`)
      .digest('hex')
      .slice(0, 16);

    nextHashes[tour.id] = hash;
    const r2Key = `audio/source_tours/${tour.id}.mp3`;
    const inR2 = Boolean(R2_AUDIO_FILES[r2Key] || R2_AUDIO_FILES[`public/${r2Key}`]);
    const onDisk = fs.existsSync(outMp3Path) && fs.statSync(outMp3Path).size > 8000;
    const isCached = prevHashes[tour.id] === hash && (onDisk || inR2);
    const fullPlainText = tour.beats.map((b) => String(b.text || b.subtitle || '')).join(' ');
    for (const pat of EVERGREEN_MUTABLE_PATTERNS) {
      if (pat.test(fullPlainText)) {
        if (!isCached) {
          throw new Error(
            `[${unitId}] ${tour.id}: Evergreen Audio violation on new/updated tour matching ${pat} in "${fullPlainText.slice(0, 140)}..."`,
          );
        }
        console.warn(`   ⚠️  [${unitId}] ${tour.id}: legacy cached tour matches ${pat} (re-write when upgrading unit)`);
      }
    }
    if (!isCached && tour.mode !== 'written_utility_note') {
      if (ANTI_WHISPER_STYLE_RE.test(stylePrompt)) {
        throw new Error(`[${unitId}] ${tour.id}: Anti-Whisper Gate blocked style "${stylePrompt}" — remove hushed/whisper/speaking quietly triggers.`);
      }
      const badLabels = (tour.beats || []).filter((b) => CRAFT_TEMPLATE_LABEL_RE.test(String(b.label || '').trim()));
      if (badLabels.length > 0) {
        throw new Error(
          `[${unitId}] ${tour.id}: Pre-TTS Craft Gate blocked generic template label(s): ${badLabels.map((b) => `"${b.label}"`).join(', ')}`,
        );
      }
      const coordSig = (tour.beats || []).map((b) => `${b.originX},${b.originY},${b.scale}`).join('|');
      if (DUMMY_COORD_SIGS.has(coordSig)) {
        throw new Error(
          `[${unitId}] ${tour.id}: Pre-TTS Craft Gate blocked hard-coded dummy pan/zoom coordinates (${coordSig}) — inspect image via read_file and calibrate real coordinates first`,
        );
      }
    }
    if (isCached) continue;

    if (multi) {
      const beatWavPaths = [];
      for (let bi = 0; bi < tour.beats.length; bi++) {
        const b = tour.beats[bi];
        const bVoiceKey = b.voiceKey || tour.voiceKey;
        const bPersona = ALL_STUDIO_VOICES[bVoiceKey] || persona;
        const bStyle = b.style || (tour.styleSuffix ? `${bPersona.style}, ${tour.styleSuffix}` : bPersona.style);
        const bSpoken = expandBritishDatesForSpeech(String(b.text || b.subtitle).trim());
        const bHash = crypto.createHash('sha256').update(`${bVoiceKey}|${bStyle}|${bSpoken}`).digest('hex').slice(0, 20);
        const wavPath = path.join(UNIT_BEAT_CACHE_DIR, `${bHash}.wav`);
        beatWavPaths.push(wavPath);
        if (!fs.existsSync(wavPath) || fs.statSync(wavPath).size < 4000) {
          if (!multiBeatByVoice.has(bVoiceKey)) multiBeatByVoice.set(bVoiceKey, []);
          multiBeatByVoice.get(bVoiceKey).push({
            label: `${tour.id}:${b.id || bi + 1}`,
            stylePrompt: bStyle,
            fullScript: bSpoken,
            rawWavOutPath: wavPath,
          });
        }
      }
      pendingMulti.push({ tour, outMp3Path, beatWavPaths });
    } else {
      if (!singleByVoice.has(tour.voiceKey)) singleByVoice.set(tour.voiceKey, []);
      singleByVoice.get(tour.voiceKey).push({ tour, outMp3Path, stylePrompt, fullScript });
    }
  }

  return { unitId, toursList, singleByVoice, multiBeatByVoice, pendingMulti, nextHashes, hashFile, existingOutPath, prevExistingTours };
}

async function finalizeCompiledUnit(plan, multiBeatDursMap) {
  const { unitId, toursList, nextHashes, hashFile, existingOutPath, prevExistingTours } = plan;
  if (!toursList.length) return;
  const outTours = { ...prevExistingTours };

  for (const tour of toursList) {
    const outMp3Path = path.join(AUDIO_DIR, `${tour.id}.mp3`);
    const onDisk = fs.existsSync(outMp3Path) && fs.statSync(outMp3Path).size > 8000;
    const dur = onDisk
      ? getMediaDurationSec(outMp3Path)
      : Number(prevExistingTours[tour.id]?.durationSec || 0);
    if (!onDisk && prevExistingTours[tour.id]) {
      outTours[tour.id] = { ...prevExistingTours[tour.id], audioHash: nextHashes[tour.id] };
      continue;
    }
    const multi = isMultiVoiceTour(tour);
    let computedBeats;
    if (multi && multiBeatDursMap.has(tour.id)) {
      const durs = multiBeatDursMap.get(tour.id);
      let cursor = 0;
      computedBeats = tour.beats.map((b, idx) => {
        const bVoiceKey = b.voiceKey || tour.voiceKey;
        const bPersona = ALL_STUDIO_VOICES[bVoiceKey] || HOUSE_VOICES.male_historian;
        const startSec = Number(cursor.toFixed(2));
        const durSec = Number(durs[idx].toFixed(2));
        cursor += durs[idx];
        return {
          id: b.id || `beat_${idx + 1}`,
          label: b.label,
          speaker: b.speaker || bPersona.label,
          voiceKey: bVoiceKey,
          startSec,
          durSec,
          scale: Number(b.scale) || 1.85,
          originX: Number(b.originX ?? 50),
          originY: Number(b.originY ?? 50),
          subtitle: String(b.text || b.subtitle).trim(),
        };
      });
    } else if (multi && prevExistingTours[tour.id]?.beats?.length === tour.beats.length) {
      computedBeats = tour.beats.map((b, idx) => {
        const prevB = prevExistingTours[tour.id].beats[idx];
        const bVoiceKey = b.voiceKey || tour.voiceKey;
        const bPersona = ALL_STUDIO_VOICES[bVoiceKey] || HOUSE_VOICES.male_historian;
        return {
          id: b.id || prevB.id || `beat_${idx + 1}`,
          label: b.label,
          speaker: b.speaker || prevB.speaker || bPersona.label,
          voiceKey: bVoiceKey,
          startSec: Number(prevB.startSec ?? 0),
          ...(prevB.durSec != null ? { durSec: Number(prevB.durSec) } : {}),
          scale: Number(b.scale) || 1.85,
          originX: Number(b.originX ?? 50),
          originY: Number(b.originY ?? 50),
          subtitle: String(b.text || b.subtitle).trim(),
        };
      });
    } else {
      const wordCounts = tour.beats.map((b) => String(b.text || b.subtitle).trim().split(/\s+/).length);
      const totalWords = wordCounts.reduce((a, b) => a + b, 0);
      const speechDur = Math.max(4, dur - 0.7);
      let cumWords = 0;
      computedBeats = tour.beats.map((b, idx) => {
        const startSec = idx === 0 ? 0 : Number(((cumWords / totalWords) * speechDur).toFixed(1));
        cumWords += wordCounts[idx];
        return {
          id: b.id || `beat_${idx + 1}`,
          label: b.label,
          startSec,
          scale: Number(b.scale) || 1.85,
          originX: Number(b.originX ?? 50),
          originY: Number(b.originY ?? 50),
          subtitle: String(b.text || b.subtitle).trim(),
        };
      });
    }

    const mins = Math.floor(Math.round(dur) / 60);
    const secs = Math.round(dur) % 60;
    const durFmt = `${mins}:${secs < 10 ? '0' : ''}${secs}`;
    const persona = ALL_STUDIO_VOICES[tour.voiceKey] || HOUSE_VOICES.male_historian;
    const voiceLabel = multi ? 'Two-Voice Curator Dialogue' : persona.label;
    const voiceGender = multi ? 'mixed' : persona.gender;
    const isSolemn = tour.tone === 'solemn' || unitId === 'the_shoah';
    let ctaLabel = tour.ctaLabel || '';
    if (!ctaLabel && tour.mode === 'banner_intro') {
      ctaLabel = isSolemn ? `Archival Context (${durFmt})` : `Enter the Scene (${durFmt})`;
    } else if (ctaLabel && !/\(\d+:\d+\)/.test(ctaLabel)) {
      ctaLabel = `${ctaLabel} (${durFmt})`;
    } else if (ctaLabel) {
      ctaLabel = ctaLabel.replace(/\(\d+:\d+\)/, `(${durFmt})`);
    }

    const watchQuestion = tour.watchQuestion || prevExistingTours[tour.id]?.watchQuestion;

    outTours[tour.id] = {
      mode: tour.mode,
      voice: voiceLabel,
      voiceKey: tour.voiceKey,
      voiceGender,
      ...(isSolemn ? { tone: 'solemn' } : {}),
      ...(ctaLabel ? { ctaLabel } : {}),
      ...(watchQuestion ? { watchQuestion } : {}),
      ...(tour.matchSourceIds?.length ? { matchSourceIds: tour.matchSourceIds } : {}),
      ...(tour.matchImageSubstrings?.length ? { matchImageSubstrings: tour.matchImageSubstrings } : {}),
      title: tour.title,
      eyebrow: tour.eyebrow,
      image: tour.image,
      audio: `/audio/source_tours/${tour.id}.mp3`,
      audioHash: nextHashes[tour.id],
      credit: tour.credit,
      durationSec: Number(dur.toFixed(1)),
      beats: computedBeats,
    };
  }

  fs.mkdirSync(path.dirname(existingOutPath), { recursive: true });
  fs.writeFileSync(
    existingOutPath,
    JSON.stringify({ unitId, version: 1, tours: outTours }, null, 2) + '\n',
    'utf8'
  );
  fs.writeFileSync(hashFile, JSON.stringify(nextHashes, null, 2) + '\n', 'utf8');
  console.log(`✅ [${unitId}] Compiled ${Object.keys(outTours).length} tours -> ${existingOutPath}`);
}

async function main() {
  const rawArgs = process.argv.slice(2);
  const dryRun = rawArgs.includes('--dry-run');
  const onlyArg = rawArgs.find((a) => a.startsWith('--only='));
  const onlySet = onlyArg
    ? new Set(onlyArg.slice('--only='.length).split(',').map((s) => s.trim()).filter(Boolean))
    : null;
  const unitIds = rawArgs.filter((a) => !a.startsWith('--'));
  if (unitIds.length === 0) {
    console.error('Usage: node scripts/compile_unit_source_tours.mjs <unit_id> [unit_id_2 ...] [--only=id1,id2] [--batch] [--dry-run]');
    process.exit(1);
  }

  const plans = [];
  const globalSingleByVoice = new Map();
  const globalMultiByVoice = new Map();
  for (const unitId of unitIds) {
    const plan = await compileSingleUnit(unitId, null, null, onlySet, dryRun);
    plans.push(plan);
    for (const [vk, list] of plan.singleByVoice.entries()) {
      if (!globalSingleByVoice.has(vk)) globalSingleByVoice.set(vk, []);
      globalSingleByVoice.get(vk).push(...list);
    }
    for (const [vk, list] of plan.multiBeatByVoice.entries()) {
      if (!globalMultiByVoice.has(vk)) globalMultiByVoice.set(vk, []);
      globalMultiByVoice.get(vk).push(...list);
    }
  }

  const totalSingle = [...globalSingleByVoice.values()].reduce((a, b) => a + b.length, 0);
  const totalMultiBeats = [...globalMultiByVoice.values()].reduce((a, b) => a + b.length, 0);
  const allVoiceKeys = new Set([...globalSingleByVoice.keys(), ...globalMultiByVoice.keys()]);
  console.log(
    `🎙️ Planned TTS: ${totalSingle} single-voice tour(s) + ${totalMultiBeats} multi-voice beat(s) across ${allVoiceKeys.size} voice(s) (${FORCE_BATCH ? 'BATCH 50%-OFF' : 'realtime+batch fallback'})`
  );

  if (dryRun) {
    for (const vk of [...allVoiceKeys].sort()) {
      console.log(`   - ${vk}: single=${globalSingleByVoice.get(vk)?.length || 0}, multiBeats=${globalMultiByVoice.get(vk)?.length || 0}`);
    }
    console.log('✅ Dry-run validation passed (0 TTS credits spent).');
    return;
  }

  if (totalSingle > 0 || totalMultiBeats > 0) {
    const apiKey = resolveGeminiApiKey();
    if (!apiKey) throw new Error('No GEMINI_API_KEY resolved.');
    const voiceIdMap = new Map();
    for (const vk of allVoiceKeys) {
      voiceIdMap.set(vk, await ensureHouseVoiceId(apiKey, vk));
    }

    const tasks = [];
    for (const vk of [...allVoiceKeys].sort()) {
      const voiceId = voiceIdMap.get(vk);
      const combined = [
        ...(globalSingleByVoice.get(vk) || []),
        ...(globalMultiByVoice.get(vk) || []),
      ];
      if (!combined.length) continue;
      tasks.push(synthesizeQueue(apiKey, voiceId, combined, vk, FORCE_BATCH));
    }
    // Run voice batches in bounded waves of 4 so we stay fast & gentle on API limits
    for (let i = 0; i < tasks.length; i += 4) {
      // eslint-disable-next-line no-await-in-loop
      await Promise.all(tasks.slice(i, i + 4));
    }
  }

  const multiBeatDursMap = new Map();
  for (const plan of plans) {
    for (const m of plan.pendingMulti) {
      const durs = await stitchMultiVoiceTour(m.tour, m.beatWavPaths, m.outMp3Path);
      multiBeatDursMap.set(m.tour.id, durs);
    }
    await finalizeCompiledUnit(plan, multiBeatDursMap);
  }
}

main().catch((err) => {
  console.error('ERROR:', err.message);
  process.exit(1);
});
