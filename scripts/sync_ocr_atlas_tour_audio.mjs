#!/usr/bin/env node
/**
 * scripts/sync_ocr_atlas_tour_audio.mjs
 *
 * Synthesizes hash-cached 3-voice Classical Documentary MP3s for OCR Ancient History
 * Guided Campaign Tours (`public/audio/ocr_atlas_tours/<unitId>/<beatId>.mp3`) via
 * 50%-off Gemini Batch TTS (`gemini-3.8-flash-tts:batchGenerateContent`), with automatic
 * Edge Neural TTS fallback if Gemini quota/5xx fails (zero browser TTS).
 * Measures exact durations via `ffprobe` and writes `audioSrc`, `durationSec`, and
 * `ttsEngine` back into `public/data/ocr_atlas_tours/<unitId>.json`.
 *
 * Usage:
 *   node scripts/sync_ocr_atlas_tour_audio.mjs ocr_alexander [--force]
 */

import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import {
  ALL_STUDIO_VOICES,
  resolveGeminiApiKey,
  ensureHouseVoiceId,
} from './studio_voice_registry.mjs';
import { expandBritishDatesForSpeech, expandAncientYearsForSpeech } from './spoken_date_normalizer.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const MASTERING_VERSION = 'v2-ebur128-64k';

function sha256(str) {
  return crypto.createHash('sha256').update(String(str || ''), 'utf8').digest('hex').slice(0, 16);
}

function cleanSpeechText(raw) {
  let s = String(raw || '').trim();
  if (!s) return '';
  s = s.replace(/\s*—\s*/g, ', ');
  s = expandBritishDatesForSpeech(s);
  s = expandAncientYearsForSpeech(s);
  s = s.replace(/\s+/g, ' ').trim();
  return s;
}

function ensureRiffWavBuffer(rawBuf) {
  if (rawBuf.length >= 12 && rawBuf.subarray(0, 4).toString('ascii') === 'RIFF') {
    return rawBuf;
  }
  const header = Buffer.alloc(44);
  const dataSize = rawBuf.length;
  header.write('RIFF', 0);
  header.writeUInt32LE(36 + dataSize, 4);
  header.write('WAVE', 8);
  header.write('fmt ', 12);
  header.writeUInt32LE(16, 16);
  header.writeUInt16LE(1, 20);
  header.writeUInt16LE(1, 22);
  header.writeUInt32LE(24000, 24);
  header.writeUInt32LE(48000, 28);
  header.writeUInt16LE(2, 32);
  header.writeUInt16LE(16, 34);
  header.write('data', 36);
  header.writeUInt32LE(dataSize, 40);
  return Buffer.concat([header, rawBuf]);
}

function encodeWavToMp3(rawBuf, outMp3Path) {
  const wavBuf = ensureRiffWavBuffer(rawBuf);
  const tmpWav = `${outMp3Path}.tmp.${process.pid}.${Math.random().toString(36).slice(2, 7)}.wav`;
  fs.mkdirSync(path.dirname(outMp3Path), { recursive: true });
  fs.writeFileSync(tmpWav, wavBuf);
  try {
    execFileSync(
      'ffmpeg',
      [
        '-y',
        '-i',
        tmpWav,
        '-af',
        'highpass=f=80,lowpass=f=11000,afftdn=nf=-28,acompressor=threshold=-22dB:ratio=2.2:attack=15:release=180:makeup=1,loudnorm=I=-16:TP=-1.5:LRA=11,apad=pad_dur=0.25',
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
      { stdio: 'ignore' },
    );
  } finally {
    if (fs.existsSync(tmpWav)) fs.unlinkSync(tmpWav);
  }
  return fs.statSync(outMp3Path).size;
}

function probeDurationSec(mp3Path) {
  const out = execFileSync(
    'ffprobe',
    ['-v', 'error', '-show_entries', 'format=duration', '-of', 'default=noprint_wrappers=1:nokey=1', mp3Path],
    { encoding: 'utf8' },
  ).trim();
  const val = Number.parseFloat(out);
  return Number.isFinite(val) ? Number(val.toFixed(2)) : 0;
}

async function runBatchGroup(apiKey, voiceId, persona, jobs) {
  if (!jobs.length) return;
  const inlineRequests = jobs.map((j) => ({
    request: {
      contents: [
        {
          role: 'user',
          parts: [
            {
              text: `${cleanSpeechText(j.text)} <short pause>`,
              speech_metadata: { style: persona.style },
            },
          ],
        },
      ],
      generationConfig: {
        responseModalities: ['AUDIO'],
        speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName: voiceId } } },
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
          display_name: `hrh-ocr-tour-${persona.key}-${Date.now()}`,
          input_config: { requests: { requests: inlineRequests } },
        },
      }),
    },
  );
  if (!createRes.ok) {
    const errText = await createRes.text();
    const err = new Error(`Batch create failed (${createRes.status}): ${errText.slice(0, 260)}`);
    err.status = createRes.status;
    throw err;
  }
  const created = await createRes.json();
  const batchName = created.name;
  console.log(`📦 Submitted ${batchName} (${jobs.length} clip(s) · ${persona.label})...`);

  let batchResult = null;
  for (let poll = 1; poll <= 180; poll++) {
    await new Promise((r) => setTimeout(r, 5000));
    const pollRes = await fetch(`https://generativelanguage.googleapis.com/v1beta/${batchName}`, {
      headers: { 'x-goog-api-key': apiKey },
    }).catch(() => null);
    if (!pollRes || !pollRes.ok) continue;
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

  for (let i = 0; i < jobs.length; i++) {
    const job = jobs[i];
    const b64 = responses[i]?.response?.candidates?.[0]?.content?.parts?.find((p) => p.inlineData?.data)?.inlineData?.data;
    if (!b64) throw new Error(`Missing audio response for ${job.clipId}`);
    const bytes = encodeWavToMp3(Buffer.from(b64, 'base64'), job.outMp3Path);
    const dur = probeDurationSec(job.outMp3Path);
    job.onComplete(bytes, dur, 'gemini-3.8-flash-tts');
    console.log(`   ✓ ${job.clipId}.mp3 (${Math.round(bytes / 1024)} KB · ${dur}s · ${persona.label})`);
  }
}

function appendBacklog(unitId, clipId, voiceKey, reason) {
  const backlogPath = path.join(ROOT, '.agents', 'tts_backlog.md');
  const line = `- [ ] \`ocr_atlas_tours/${unitId}/${clipId}.mp3\` (\`${voiceKey}\`) — Edge-TTS fallback used (${reason})\n`;
  fs.mkdirSync(path.dirname(backlogPath), { recursive: true });
  fs.appendFileSync(backlogPath, line, 'utf8');
}

function edgeFallbackSynth(unitId, persona, jobs, reason) {
  const pyExe = path.join(ROOT, '.venv', 'Scripts', 'python.exe');
  const voiceName = persona.gender === 'female' ? 'en-GB-SoniaNeural' : 'en-GB-RyanNeural';
  for (const job of jobs) {
    fs.mkdirSync(path.dirname(job.outMp3Path), { recursive: true });
    const clean = cleanSpeechText(job.text);
    const pyCode = `
import asyncio, edge_tts
async def run():
    comm = edge_tts.Communicate(${JSON.stringify(clean)}, ${JSON.stringify(voiceName)}, rate="-2%")
    await comm.save(${JSON.stringify(job.outMp3Path)})
asyncio.run(run())
`;
    execFileSync(pyExe, ['-c', pyCode], { stdio: 'inherit' });
    const bytes = fs.statSync(job.outMp3Path).size;
    const dur = probeDurationSec(job.outMp3Path);
    job.onComplete(bytes, dur, 'edge-tts-fallback');
    appendBacklog(unitId, job.clipId, persona.key, reason);
    console.log(`   ✓ ${job.clipId}.mp3 (Edge fallback ${voiceName} · ${Math.round(bytes / 1024)} KB · ${dur}s)`);
  }
}

async function main() {
  const args = process.argv.slice(2);
  const force = args.includes('--force');
  const unitId = args.find((a) => !a.startsWith('-')) || 'ocr_alexander';
  const jsonPath = path.join(ROOT, 'public', 'data', 'ocr_atlas_tours', `${unitId}.json`);
  const hashPath = path.join(ROOT, 'data', 'ocr_atlas_tours_hashes', `${unitId}.json`);
  if (!fs.existsSync(jsonPath)) throw new Error(`Missing tour JSON: ${jsonPath}`);

  const data = JSON.parse(fs.readFileSync(jsonPath, 'utf8'));
  const hashes = fs.existsSync(hashPath) ? JSON.parse(fs.readFileSync(hashPath, 'utf8')) : {};
  const audioDir = path.join(ROOT, 'public', 'audio', 'ocr_atlas_tours', unitId);
  fs.mkdirSync(audioDir, { recursive: true });

  const jobsByVoice = new Map();
  const validBeatIds = new Set();
  let reused = 0;

  for (const ch of data.chapters || []) {
    for (const beat of ch.beats || []) {
      const voiceKey = beat.voiceKey;
      const persona = ALL_STUDIO_VOICES[voiceKey];
      if (!persona) throw new Error(`Unknown voiceKey "${voiceKey}" on beat ${beat.id}`);
      const clipId = beat.id;
      validBeatIds.add(clipId);
      const outMp3Path = path.join(audioDir, `${clipId}.mp3`);
      const publicSrc = `/audio/ocr_atlas_tours/${unitId}/${clipId}.mp3`;
      const hash = sha256(`${MASTERING_VERSION}|${voiceKey}|${cleanSpeechText(beat.text)}|${persona.style}`);

      if (!force && hashes[clipId] === hash && fs.existsSync(outMp3Path)) {
        const dur = probeDurationSec(outMp3Path);
        beat.audioSrc = publicSrc;
        beat.durationSec = dur;
        reused++;
        continue;
      }

      if (!jobsByVoice.has(voiceKey)) jobsByVoice.set(voiceKey, []);
      jobsByVoice.get(voiceKey).push({
        clipId,
        voiceKey,
        text: beat.text,
        outMp3Path,
        hash,
        onComplete(bytes, dur, engine) {
          beat.audioSrc = publicSrc;
          beat.durationSec = dur;
          beat.ttsEngine = engine;
          hashes[clipId] = hash;
        },
      });
    }
  }

  console.log(`🎧 OCR Atlas Tour Audio (${unitId}): ${reused} cached, ${[...jobsByVoice.values()].reduce((s, a) => s + a.length, 0)} to synthesize.`);

  if (jobsByVoice.size > 0) {
    const apiKey = resolveGeminiApiKey();
    for (const [voiceKey, jobs] of jobsByVoice.entries()) {
      const persona = ALL_STUDIO_VOICES[voiceKey];
      if (!apiKey) {
        edgeFallbackSynth(unitId, persona, jobs, 'missing GEMINI_API_KEY');
        continue;
      }
      try {
        const voiceId = await ensureHouseVoiceId(apiKey, voiceKey);
        await runBatchGroup(apiKey, voiceId, persona, jobs);
      } catch (err) {
        console.warn(`⚠️ Gemini TTS failed for ${voiceKey}: ${err.message}. Falling back to Edge-TTS.`);
        edgeFallbackSynth(unitId, persona, jobs, err.message.slice(0, 80));
      }
    }
  }

  // Prune stale MP3s and hash entries whose beat IDs were removed
  let pruned = 0;
  for (const entry of fs.readdirSync(audioDir)) {
    if (!entry.endsWith('.mp3')) continue;
    const id = entry.slice(0, -4);
    if (!validBeatIds.has(id)) {
      fs.unlinkSync(path.join(audioDir, entry));
      pruned++;
    }
  }
  for (const k of Object.keys(hashes)) {
    if (!validBeatIds.has(k)) delete hashes[k];
  }
  if (pruned > 0) console.log(`🧹 Pruned ${pruned} stale MP3 file(s).`);

  fs.mkdirSync(path.dirname(hashPath), { recursive: true });
  fs.writeFileSync(hashPath, JSON.stringify(hashes, null, 2) + '\n', 'utf8');
  fs.writeFileSync(jsonPath, JSON.stringify(data, null, 2) + '\n', 'utf8');

  let totalSec = 0;
  for (const ch of data.chapters || []) {
    const chSec = (ch.beats || []).reduce((s, b) => s + (b.durationSec || 0), 0);
    totalSec += chSec;
    console.log(`   • ${ch.id} (${ch.beats.length} beats): ${chSec.toFixed(1)}s`);
  }
  console.log(`✅ Tour complete: ${totalSec.toFixed(1)}s total (~${(totalSec / 60).toFixed(2)} min).`);
}

main().catch((err) => {
  console.error('❌ Tour audio sync failed:', err);
  process.exit(1);
});
