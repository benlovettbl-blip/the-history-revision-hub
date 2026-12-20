#!/usr/bin/env node
/**
 * scripts/sync_step_into_studio_audio.mjs
 *
 * Synthesizes hash-cached Studio Historian & WWI Ensemble MP3s for Step Into location studies
 * (`public/audio/step_into/<slug>/*.mp3`) via 50%-off Gemini Batch TTS
 * (`gemini-3.8-flash-tts:batchGenerateContent`), with automatic Edge Neural TTS fallback if
 * Gemini quota is exhausted. Updates `audioSrc` + `voiceKey` in `public/data/step_into/<slug>.json`.
 *
 * Usage:
 *   node scripts/sync_step_into_studio_audio.mjs ypres [--force]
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
import { expandBritishDatesForSpeech } from './spoken_date_normalizer.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');

function sha256(str) {
  return crypto.createHash('sha256').update(String(str || ''), 'utf8').digest('hex').slice(0, 16);
}

function cleanSpeechText(raw) {
  let s = String(raw || '').trim();
  if (!s) return '';
  s = s.replace(/\s*—\s*/g, ', ');
  s = expandBritishDatesForSpeech(s);
  s = s.replace(/\s+/g, ' ').trim();
  return s;
}

function pickVoiceKeyForQuote(perspective) {
  const p = String(perspective || '').toLowerCase();
  if (p.includes('german command') || p.includes('german infantry')) return 'ww1_german_voice';
  if (p.includes('indian')) return 'ww1_indian_sepoy';
  if (p.includes('nursing') || p.includes('vad')) return 'ww1_british_woman';
  if (p.includes('british command') || p.includes('doctor') || p.includes('ramc') || p.includes('standing orders')) {
    return 'ww1_british_officer';
  }
  if (p.includes('german memory') || p.includes('belgian civic')) return 'female_historian';
  return 'male_historian';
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
      ['-y', '-i', tmpWav, '-af', 'apad=pad_dur=0.2', '-codec:a', 'libmp3lame', '-ar', '24000', '-ac', '1', '-b:a', '36k', outMp3Path],
      { stdio: 'ignore' },
    );
  } finally {
    if (fs.existsSync(tmpWav)) fs.unlinkSync(tmpWav);
  }
  return fs.statSync(outMp3Path).size;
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
              speech_metadata: { style: j.styleHint || persona.style },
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
          display_name: `hrh-stepinto-${persona.key}-${Date.now()}`,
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
    job.onComplete(bytes, 'gemini-3.8-flash-tts');
    console.log(`   ✓ ${job.clipId}.mp3 (${Math.round(bytes / 1024)} KB · ${persona.label})`);
  }
}

function edgeFallbackSynth(persona, jobs) {
  const pyExe = path.join(ROOT, '.venv', 'Scripts', 'python.exe');
  const voiceName = persona.gender === 'female' ? 'en-GB-SoniaNeural' : 'en-GB-RyanNeural';
  for (const job of jobs) {
    fs.mkdirSync(path.dirname(job.outMp3Path), { recursive: true });
    const clean = cleanSpeechText(job.text);
    const pyCode = `
import asyncio, edge_tts
async def run():
    comm = edge_tts.Communicate(${JSON.stringify(clean)}, ${JSON.stringify(voiceName)}, rate="+2%")
    await comm.save(${JSON.stringify(job.outMp3Path)})
asyncio.run(run())
`;
    execFileSync(pyExe, ['-c', pyCode], { stdio: 'inherit' });
    const bytes = fs.statSync(job.outMp3Path).size;
    job.onComplete(bytes, 'edge-tts-fallback');
    console.log(`   ✓ ${job.clipId}.mp3 (Edge fallback ${voiceName}, ${Math.round(bytes / 1024)} KB)`);
  }
}

async function main() {
  const args = process.argv.slice(2);
  const force = args.includes('--force');
  const slug = args.find((a) => !a.startsWith('-')) || 'ypres';
  const jsonPath = path.join(ROOT, 'public', 'data', 'step_into', `${slug}.json`);
  if (!fs.existsSync(jsonPath)) {
    throw new Error(`Missing Step Into data file: ${jsonPath}`);
  }

  const data = JSON.parse(fs.readFileSync(jsonPath, 'utf8'));
  const outDir = path.join(ROOT, 'public', 'audio', 'step_into', slug);
  const hashPath = path.join(outDir, 'audio_hashes.json');
  const manifest = fs.existsSync(hashPath)
    ? JSON.parse(fs.readFileSync(hashPath, 'utf8'))
    : { version: 1, clips: {} };
  if (!manifest.clips) manifest.clips = {};

  const guideVoice = data.voiceCast?.guide?.key || 'rev_male_northern_gb';
  const coGuideVoice = data.voiceCast?.coGuide?.key || 'rev_female_modern_gb';

  const jobsByVoice = new Map();
  let jsonUpdated = false;

  const enqueue = (clipId, voiceKey, text, styleHint, assignFn) => {
    const outMp3Path = path.join(outDir, `${clipId}.mp3`);
    const hash = sha256(`${voiceKey}::${styleHint}::${cleanSpeechText(text)}`);
    const publicSrc = `/audio/step_into/${slug}/${clipId}.mp3?v=${hash.slice(0, 8)}`;
    const prev = manifest.clips[clipId];
    if (assignFn(publicSrc, voiceKey)) jsonUpdated = true;

    if (!force && prev && prev.hash === hash && fs.existsSync(outMp3Path) && fs.statSync(outMp3Path).size > 2048) {
      console.log(`   ⚡ ${clipId}.mp3 up-to-date ($0.00)`);
      return;
    }

    if (!jobsByVoice.has(voiceKey)) jobsByVoice.set(voiceKey, []);
    jobsByVoice.get(voiceKey).push({
      clipId,
      voiceKey,
      text,
      styleHint,
      outMp3Path,
      onComplete(bytes, engine) {
        manifest.clips[clipId] = {
          hash,
          bytes,
          voiceKey,
          engine,
          updatedAt: new Date().toISOString(),
        };
        fs.mkdirSync(outDir, { recursive: true });
        fs.writeFileSync(hashPath, JSON.stringify(manifest, null, 2) + '\n', 'utf8');
      },
    });
  };

  for (const stand of data.stands || []) {
    const sNum = String(stand.order).padStart(2, '0');
    const isSolemn = stand.tone === 'solemn';

    (stand.audio?.beats || []).forEach((beat, bIdx) => {
      const clipId = `s${sNum}_b${bIdx + 1}`;
      const voiceKey =
        beat.voiceKey && ALL_STUDIO_VOICES[beat.voiceKey]
          ? beat.voiceKey
          : beat.speaker === 'coGuide'
            ? coGuideVoice
            : guideVoice;
      const persona = ALL_STUDIO_VOICES[voiceKey];
      const styleHint = isSolemn
        ? `${persona.style}, speaking in a measured, quiet, respectful tone`
        : persona.style;
      enqueue(clipId, voiceKey, beat.ttsText || beat.text, styleHint, (src, vKey) => {
        if (beat.audioSrc !== src || beat.voiceKey !== vKey) {
          beat.audioSrc = src;
          beat.voiceKey = vKey;
          return true;
        }
        return false;
      });
    });

    (stand.voicesOnSpot || []).forEach((voice, vIdx) => {
      const clipId = `s${sNum}_v${vIdx + 1}`;
      const voiceKey =
        voice.voiceKey && ALL_STUDIO_VOICES[voice.voiceKey]
          ? voice.voiceKey
          : pickVoiceKeyForQuote(voice.perspective);
      const persona = ALL_STUDIO_VOICES[voiceKey];
      const styleHint = isSolemn
        ? `${persona.style}, speaking quietly and respectfully`
        : persona.style;
      enqueue(clipId, voiceKey, voice.quote, styleHint, (src, vKey) => {
        if (voice.audioSrc !== src || voice.voiceKey !== vKey) {
          voice.audioSrc = src;
          voice.voiceKey = vKey;
          return true;
        }
        return false;
      });
    });
  }

  if (jsonUpdated) {
    fs.writeFileSync(jsonPath, JSON.stringify(data, null, 2) + '\n', 'utf8');
    console.log(`📝 Updated audioSrc metadata in ${path.relative(ROOT, jsonPath)}`);
  }

  if (jobsByVoice.size === 0) {
    console.log('✅ All Step Into audio clips already synthesized.');
    return;
  }

  const apiKey = resolveGeminiApiKey();
  if (!apiKey) throw new Error('GEMINI_API_KEY missing');

  const tasks = [];
  for (const [voiceKey, jobs] of jobsByVoice.entries()) {
    const persona = ALL_STUDIO_VOICES[voiceKey];
    if (!persona) throw new Error(`Missing voice persona for ${voiceKey}`);
    tasks.push(
      (async () => {
        try {
          const voiceId = await ensureHouseVoiceId(apiKey, voiceKey);
          await runBatchGroup(apiKey, voiceId, persona, jobs);
        } catch (err) {
          if (err.status === 429 || err.status === 402 || /quota|exhausted|billing/i.test(err.message)) {
            console.warn(`⚠️ Gemini quota limit on ${voiceKey}, falling back to Edge Neural TTS...`);
            edgeFallbackSynth(persona, jobs);
          } else {
            throw err;
          }
        }
      })(),
    );
  }

  await Promise.all(tasks);
  console.log(`🎉 All ${slug} Studio MP3 tracks synthesized!`);
}

main().catch((err) => {
  console.error('❌ ERROR:', err);
  process.exit(1);
});
