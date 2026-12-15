#!/usr/bin/env node
/**
 * scripts/compile_ks2_trading_card_audio.mjs
 *
 * Compiles Gemini Studio MP3s for all 78 KS2 "Who Was This?" Trading Cards
 * across all 12 KS2 units using the warm KS2 Primary Storyteller voice pair
 * (`ks2_storyteller_female` / `ks2_storyteller_male`).
 *
 * Outputs:
 * - `public/audio/ks2_cards/<unitId>__<slug>.mp3`
 * - `public/data/ks2_card_audio_manifest.json`
 */

import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { expandBritishDatesForSpeech } from './spoken_date_normalizer.mjs';
import {
  KS2_STORYTELLER_VOICES,
  resolveGeminiApiKey,
  ensureHouseVoiceId,
} from './studio_voice_registry.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const DATA_DIR = path.join(ROOT, 'data');
const OUT_AUDIO_DIR = path.join(ROOT, 'public', 'audio', 'ks2_cards');
const WAV_CACHE_DIR = path.join(ROOT, 'data', 'source_tours_hashes', 'ks2_card_wavs');
const MANIFEST_PATH = path.join(ROOT, 'public', 'data', 'ks2_card_audio_manifest.json');

const KS2_UNITS = [
  'ks2_stone_to_iron_age',
  'ks2_ancient_egypt',
  'ks2_ancient_greece',
  'ks2_romans',
  'ks2_anglo_saxons_vikings',
  'ks2_early_islamic_baghdad',
  'ks2_maya_civilisation',
  'ks2_kingdom_of_benin',
  'ks2_victorian_britain',
  'ks2_crime_and_punishment',
  'ks2_local_history_detective',
  'ks2_ww2',
];

function extractKs2ShortHook(rawText, maxSentences = 2, maxWords = 42) {
  const clean = String(rawText || '')
    .replace(/\s+/g, ' ')
    .trim();
  if (!clean) return '';
  const sentences = clean.match(/(?:[^.!?]|\d\.\d)+[.!?]+(?=\s|$)/g) || [clean];
  const picked = [];
  let wordsSoFar = 0;
  for (const s of sentences) {
    const trimmed = s.trim();
    const wCount = trimmed.split(/\s+/).length;
    if (picked.length >= maxSentences) break;
    if (picked.length > 0 && wordsSoFar + wCount > maxWords) break;
    picked.push(trimmed);
    wordsSoFar += wCount;
  }
  if (picked.length === 0 && sentences[0]) {
    const words = sentences[0].trim().split(/\s+/);
    return words.length > maxWords ? words.slice(0, maxWords).join(' ') + '…' : sentences[0].trim();
  }
  return picked.join(' ');
}

function stripFormatting(raw) {
  return String(raw || '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\*\*([^*]+)\*\*/g, '$1')
    .replace(/\*([^*\n]+)\*/g, '$1')
    .replace(/\s*->\s*/g, ', ')
    .replace(/\s+/g, ' ')
    .trim();
}

function normalizeName(name) {
  return stripFormatting(name).toLowerCase();
}

function slugify(str) {
  return normalizeName(str)
    .replace(/[^a-z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '')
    .slice(0, 64);
}

function buildSpokenCardText(person) {
  const cleanName = stripFormatting(person.name || '')
    .replace(/\s*\([^)]*\)\s*/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  const whoBeat = extractKs2ShortHook(person.origins || person.significance || person.bio || '', 1, 28);
  const rawDid = Array.isArray(person.achievements)
    ? person.achievements.slice(0, 2)
    : Array.isArray(person.strategic_actions)
      ? person.strategic_actions.slice(0, 2)
      : person.actions
        ? [person.actions]
        : [];
  const didHooks = rawDid.map((d) => extractKs2ShortHook(d, 1, 22));
  const clueBeat = extractKs2ShortHook(person.key_distinction || '', 1, 26);

  const parts = [cleanName, whoBeat, ...didHooks, clueBeat]
    .map((p) => stripFormatting(p))
    .filter(Boolean)
    .map((p) => (/[.!?…]$/.test(p) ? p : `${p}.`));

  return expandBritishDatesForSpeech(parts.join(' '));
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

async function runBatchForCards(apiKey, voiceId, jobs) {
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

  const createRes = await fetch(
    'https://generativelanguage.googleapis.com/v1beta/models/gemini-3.8-flash-tts:batchGenerateContent',
    {
      method: 'POST',
      headers: { 'x-goog-api-key': apiKey, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        batch: {
          display_name: `hrh-ks2-cards-${Date.now()}`,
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
  console.log(`   📦 Submitted Batch ${batchName} (${jobs.length} cards · 50% discount)...`);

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
        if (!b64) throw new Error(`Missing batch audio for card ${job.key}`);
        fs.writeFileSync(job.cachedWav, Buffer.from(b64, 'base64'));
      });
      return;
    }
    if (state === 'BATCH_STATE_FAILED' || state === 'BATCH_STATE_CANCELLED') {
      throw new Error(`Batch ${batchName} failed: ${JSON.stringify(pollJson.error || {})}`);
    }
  }
  throw new Error(`Timed out polling Batch ${batchName}`);
}

async function main() {
  const apiKey = resolveGeminiApiKey();
  if (!apiKey) throw new Error('Missing GEMINI_API_KEY.');

  const femaleId = await ensureHouseVoiceId(apiKey, 'ks2_storyteller_female');
  const maleId = await ensureHouseVoiceId(apiKey, 'ks2_storyteller_male');
  console.log(`🎙️  KS2 Storyteller Voices ready: female=${femaleId}, male=${maleId}`);

  fs.mkdirSync(OUT_AUDIO_DIR, { recursive: true });
  fs.mkdirSync(WAV_CACHE_DIR, { recursive: true });

  const jobs = [];
  for (const unitId of KS2_UNITS) {
    const unitPath = path.join(DATA_DIR, `${unitId}.json`);
    const unitData = JSON.parse(fs.readFileSync(unitPath, 'utf8'));
    const people = unitData.key_individuals || [];
    people.forEach((person, idx) => {
      const voiceKey = idx % 2 === 0 ? 'ks2_storyteller_female' : 'ks2_storyteller_male';
      const style = KS2_STORYTELLER_VOICES[voiceKey].style;
      const spokenText = buildSpokenCardText(person);
      const hash = crypto
        .createHash('sha256')
        .update(`${voiceKey}|${style}|${spokenText}`)
        .digest('hex')
        .slice(0, 20);
      const cachedWav = path.join(WAV_CACHE_DIR, `${hash}.wav`);
      const filename = `${unitId}__${slugify(person.name)}.mp3`;
      const outMp3 = path.join(OUT_AUDIO_DIR, filename);
      jobs.push({
        key: `${unitId}::${normalizeName(person.name)}`,
        unitId,
        name: person.name,
        voiceKey,
        style,
        spokenText,
        cachedWav,
        filename,
        outMp3,
        relAudio: `/audio/ks2_cards/${filename}`,
      });
    });
  }

  console.log(`📋 Found ${jobs.length} KS2 Trading Cards across ${KS2_UNITS.length} units.`);

  const femaleMissing = [];
  const maleMissing = [];
  for (const j of jobs) {
    if (fs.existsSync(j.cachedWav) && fs.statSync(j.cachedWav).size >= 4000) continue;
    if (j.voiceKey === 'ks2_storyteller_female') femaleMissing.push(j);
    else maleMissing.push(j);
  }

  if (femaleMissing.length + maleMissing.length > 0) {
    console.log(
      `🚀 Synthesizing ${femaleMissing.length + maleMissing.length} uncached cards (${femaleMissing.length} female, ${maleMissing.length} male) via Batch...`
    );
    await Promise.all([
      runBatchForCards(apiKey, femaleId, femaleMissing),
      runBatchForCards(apiKey, maleId, maleMissing),
    ]);
    console.log('✅ Batch TTS synthesis complete!');
  } else {
    console.log('✅ All KS2 card WAVs cached ($0.00).');
  }

  const cards = {};
  for (const j of jobs) {
    execFileSync(
      'ffmpeg',
      ['-y', '-i', j.cachedWav, '-af', 'silenceremove=start_periods=1:start_silence=0.05:start_threshold=-45dB', '-ar', '24000', '-ac', '1', '-codec:a', 'libmp3lame', '-b:a', '64k', j.outMp3],
      { stdio: 'pipe' }
    );
    const stat = fs.statSync(j.outMp3);
    if (stat.size < 4000) throw new Error(`MP3 too small: ${j.outMp3}`);
    const dur = Number(getDurationSec(j.outMp3).toFixed(1));
    cards[j.key] = {
      audio: j.relAudio,
      voiceKey: j.voiceKey,
      durationSec: dur,
    };
  }

  const manifest = {
    version: 1,
    voicePair: ['ks2_storyteller_female', 'ks2_storyteller_male'],
    cards,
  };
  fs.writeFileSync(MANIFEST_PATH, JSON.stringify(manifest, null, 2) + '\n', 'utf8');
  console.log(`✅ Compiled ${Object.keys(cards).length}/${jobs.length} KS2 Trading Card MP3s -> ${MANIFEST_PATH}`);
}

main().catch((err) => {
  console.error('ERROR:', err.message);
  process.exit(1);
});
