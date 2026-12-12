#!/usr/bin/env node
/**
 * scripts/sync_home_hook_studio_audio.mjs
 *
 * Synthesizes Gemini Studio Historian MP3s for KS2 Home-Tab "What We Will Discover"
 * hooks (`public/audio/home_hooks/ks2_*.mp3`) via 50%-off Gemini Batch TTS
 * (`gemini-3.8-flash-tts:batchGenerateContent`), using each unit's assigned House Voice
 * from `studio_voice_registry.mjs`.
 *
 * Usage:
 *   node scripts/sync_home_hook_studio_audio.mjs --all-ks2 [--force]
 *   node scripts/sync_home_hook_studio_audio.mjs ks2_ww2 [ks2_romans ...]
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
import { expandBritishDatesForSpeech } from './spoken_date_normalizer.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const SYNOPSES_PATH = path.join(ROOT, 'src', 'unit_synopses.js');
const OUT_DIR = path.join(ROOT, 'public', 'audio', 'home_hooks');
const HASH_PATH = path.join(OUT_DIR, 'audio_hashes.json');

function sha256(str) {
  return crypto.createHash('sha256').update(String(str || ''), 'utf8').digest('hex').slice(0, 16);
}

function extractHomeHooks() {
  const src = fs.readFileSync(SYNOPSES_PATH, 'utf8');
  const m = src.match(/export const UNIT_HOME_HOOKS\s*=\s*\{([\s\S]*?)\r?\n\};/);
  if (!m) throw new Error('Could not locate UNIT_HOME_HOOKS in src/unit_synopses.js');
  const body = m[1];
  const hooks = {};
  const re = /^\s*([a-z0-9_]+)\s*:\s*\r?\n?\s*(["'])([\s\S]*?)\2\s*,/gm;
  let match;
  while ((match = re.exec(body)) !== null) {
    const uid = match[1].trim();
    let text = match[3]
      .replace(/\\'/g, "'")
      .replace(/\\"/g, '"')
      .replace(/\\n/g, ' ')
      .replace(/<[^>]+>/g, '')
      .replace(/\*([^*]+)\*/g, '$1')
      .replace(/\s+/g, ' ')
      .trim();
    hooks[uid] = text;
  }
  return hooks;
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
      ['-y', '-i', tmpWav, '-af', 'apad=pad_dur=0.25', '-codec:a', 'libmp3lame', '-ar', '24000', '-ac', '1', '-b:a', '36k', outMp3Path],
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
              text: `${expandBritishDatesForSpeech(j.text)} <short pause>`,
              speech_metadata: { style: `${persona.style}, speaking clearly and warmly for Key Stage 2 pupils` },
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
          display_name: `hrh-hooks-${persona.key}-${Date.now()}`,
          input_config: { requests: { requests: inlineRequests } },
        },
      }),
    },
  );
  if (!createRes.ok) {
    throw new Error(`Batch create failed (${createRes.status}): ${(await createRes.text()).slice(0, 260)}`);
  }
  const created = await createRes.json();
  const batchName = created.name;
  console.log(`📦 Submitted ${batchName} (${jobs.length} hook(s) · ${persona.label})...`);

  let batchResult = null;
  for (let poll = 1; poll <= 180; poll++) {
    await new Promise((r) => setTimeout(r, 6000));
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
    if (!b64) throw new Error(`Missing audio response for ${job.unitId}`);
    const bytes = encodeWavToMp3(Buffer.from(b64, 'base64'), job.outMp3Path);
    job.onComplete(bytes);
    console.log(`   ✓ ${job.unitId}.mp3 (${Math.round(bytes / 1024)} KB · ${persona.label})`);
  }
}

async function main() {
  const args = process.argv.slice(2);
  const allKs2 = args.includes('--all-ks2');
  const force = args.includes('--force');
  const unitArgs = args.filter((a) => !a.startsWith('-'));

  const hooks = extractHomeHooks();
  const targets = allKs2 ? Object.keys(hooks).filter((u) => u.startsWith('ks2_')) : unitArgs;
  if (!targets.length) {
    console.error('Usage: node scripts/sync_home_hook_studio_audio.mjs --all-ks2 [--force] | <unit_id ...>');
    process.exit(1);
  }

  const manifest = fs.existsSync(HASH_PATH)
    ? JSON.parse(fs.readFileSync(HASH_PATH, 'utf8'))
    : { version: 1, clips: {} };
  if (!manifest.clips) manifest.clips = {};

  const byPersona = new Map();
  for (const unitId of targets) {
    const text = hooks[unitId];
    if (!text) throw new Error(`No UNIT_HOME_HOOKS entry found for ${unitId}`);
    const persona = getUnitVoicePersona(unitId);
    const outMp3Path = path.join(OUT_DIR, `${unitId}.mp3`);
    const contentHash = sha256(`${persona.key}::${text}`);
    const prev = manifest.clips[unitId];
    if (!force && prev && prev.hash === contentHash && fs.existsSync(outMp3Path)) {
      console.log(`   ⚡ ${unitId}.mp3 already up-to-date ($0.00)`);
      continue;
    }
    if (!byPersona.has(persona.key)) byPersona.set(persona.key, { persona, jobs: [] });
    byPersona.get(persona.key).jobs.push({
      unitId,
      text,
      outMp3Path,
      onComplete(bytes) {
        manifest.clips[unitId] = {
          hash: contentHash,
          bytes,
          voiceKey: persona.key,
          engine: 'gemini-3.8-flash-tts',
          updatedAt: new Date().toISOString(),
        };
        fs.mkdirSync(OUT_DIR, { recursive: true });
        fs.writeFileSync(HASH_PATH, JSON.stringify(manifest, null, 2) + '\n', 'utf8');
      },
    });
  }

  if (byPersona.size === 0) {
    console.log('✅ All KS2 home hooks already Studio-voiced.');
    return;
  }

  const apiKey = resolveGeminiApiKey();
  if (!apiKey) throw new Error('GEMINI_API_KEY missing');

  const tasks = [];
  for (const { persona, jobs } of byPersona.values()) {
    const voiceId = await ensureHouseVoiceId(apiKey, persona.key);
    tasks.push(runBatchGroup(apiKey, voiceId, persona, jobs));
  }
  await Promise.all(tasks);
  console.log('🎉 All targeted KS2 Home-Tab hooks synthesized in Studio voices!');
}

main().catch((err) => {
  console.error('❌ ERROR:', err);
  process.exit(1);
});
