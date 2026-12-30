#!/usr/bin/env node
/**
 * scripts/sync_ks1_studio_audio.mjs
 *
 * Gemini Studio 4-Voice UK Storyteller Cast TTS synthesizer for HistoryStep KS1 units.
 * Uses Gemini Batch TTS (50% cost discount) with automatic realtime fallback via
 * `/v1beta/interactions` if any single item lacks inlineData or `--realtime` is passed.
 *
 * Usage:
 *   node scripts/sync_ks1_studio_audio.mjs <unit_id> [--force] [--realtime]
 *
 * Synthesizes (matching `generate_ks1_edge_audio.py` filenames 1-to-1):
 *   - public/audio/lessons/<unit_id>/<lid>_{prologue|b1..b4|task|plenary}.mp3 + timings.json + audio_hashes.json
 *   - public/audio/sources/<unit_id>/<lid>_s{A|B}.mp3 + audio_hashes.json
 *   - public/audio/vocab/<unit_id>/vocab_<slug>.mp3 + audio_hashes.json
 *   - public/audio/people/<unit_id>/person_<id>.mp3 + audio_hashes.json
 *   - public/audio/quiz/<unit_id>/<lid>_q<1..N>.mp3 + audio_hashes.json
 */

import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import {
  ALL_STUDIO_VOICES,
  KS1_GUEST_VOICE_ASSIGNMENTS,
  getUnitVoicePersona,
  resolveGeminiApiKey,
  ensureHouseVoiceId,
} from './studio_voice_registry.mjs';
import { expandBritishDatesForSpeech } from './spoken_date_normalizer.mjs';
import { buildUnitLessonTimingsJson } from './extract_audio_timings.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const ENGINE = 'gemini-3.8-flash-tts';
const CHUNK_SIZE = 15;
const BATCH_CONCURRENCY = 4;

const BANNED = new RegExp(`\\b(?:meon${'cross'}|gcse\\s*pod)\\b`, 'i');

function decodeHtmlEntities(s) {
  return String(s || '')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&quot;/gi, '"')
    .replace(/&#39;|&apos;/gi, "'")
    .replace(/&ndash;/gi, '–')
    .replace(/&mdash;/gi, '—')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&#(\d+);/g, (_, n) => String.fromCharCode(Number(n)));
}

function cleanTtsText(raw) {
  let txt = decodeHtmlEntities(raw);
  txt = txt.replace(/\*\*([^*]+)\*\*/g, '$1');
  txt = txt.replace(/\*([^*]+)\*/g, '$1');
  txt = txt.replace(/<[^>]+>/g, (tag) => (/short pause/i.test(tag) ? ' <short pause> ' : ' '));
  txt = txt.replace(/—/g, ', ').replace(/–/g, ' to ');
  txt = expandBritishDatesForSpeech(txt);
  txt = txt.replace(/\s+/g, ' ').trim();
  txt = txt.replace(/(?:<short pause>\s*){2,}/g, '<short pause> ');
  return txt;
}

function sha16(text) {
  return crypto.createHash('sha256').update(String(text), 'utf8').digest('hex').slice(0, 16);
}

function loadPrevHashes(folder) {
  const p = path.join(folder, 'audio_hashes.json');
  if (!fs.existsSync(p)) return {};
  try {
    const raw = JSON.parse(fs.readFileSync(p, 'utf8'));
    return raw && typeof raw === 'object' && raw.hashes && typeof raw.hashes === 'object'
      ? raw.hashes
      : {};
  } catch (_) {
    return {};
  }
}

function slugifyTerm(term) {
  return String(term || '')
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '');
}

function encodeWavBufferToMp3(wavBuffer, outMp3Path) {
  fs.mkdirSync(path.dirname(outMp3Path), { recursive: true });
  const tmpWav = `${outMp3Path}.tmp.${process.pid}.${Math.random().toString(36).slice(2, 7)}.wav`;
  fs.writeFileSync(tmpWav, wavBuffer);
  try {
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
      { stdio: 'ignore' },
    );
  } finally {
    if (fs.existsSync(tmpWav)) fs.unlinkSync(tmpWav);
  }
  const size = fs.existsSync(outMp3Path) ? fs.statSync(outMp3Path).size : 0;
  if (size < 1500) {
    throw new Error(`Encoded MP3 too small (${size} bytes): ${path.basename(outMp3Path)}`);
  }
  return size;
}

async function synthesizeRealtimeMp3(apiKey, voiceId, stylePrompt, text, outMp3Path) {
  const spokenWithTail = String(text).trim().endsWith('<short pause>')
    ? String(text).trim()
    : `${String(text).trim()} <short pause>`;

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
                  annotations: [{ type: 'speech_metadata', style: stylePrompt }],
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
        throw new Error(`HTTP ${res.status}: ${(await res.text()).slice(0, 260)}`);
      }
      const json = await res.json();
      const audioPart = (json.steps || [])
        .filter((s) => s.type === 'model_output')
        .flatMap((s) => s.content || [])
        .filter((c) => c.type === 'audio')
        .pop();
      if (!audioPart?.data) {
        throw new Error(`No audio data returned for ${path.basename(outMp3Path)}`);
      }
      return encodeWavBufferToMp3(Buffer.from(audioPart.data, 'base64'), outMp3Path);
    } catch (err) {
      lastErr = err;
      if (attempt < 4) {
        const waitMs = attempt * 4000;
        console.warn(`   ⏳ Realtime retry ${attempt}/3 for ${path.basename(outMp3Path)} in ${waitMs / 1000}s: ${err.message}`);
        await new Promise((r) => setTimeout(r, waitMs));
      }
    }
  }
  throw lastErr;
}

async function runBatchTtsJobs(apiKey, voiceId, persona, jobs) {
  if (!jobs.length) return;

  const chunks = [];
  for (let offset = 0; offset < jobs.length; offset += CHUNK_SIZE) {
    chunks.push(jobs.slice(offset, offset + CHUNK_SIZE));
  }

  let completedTotal = 0;
  let chunkCursor = 0;

  async function processChunk(chunk, chunkNum) {
    console.log(
      `📦 [Batch TTS ${chunkNum}/${chunks.length}] Submitting ${chunk.length} clip(s) at 50% discount via [${persona.label} · ${voiceId}]...`,
    );

    const inlineRequests = chunk.map((job) => {
      const cleanBody = String(job.text).replace(/\s+/g, ' ').trim();
      const bodyWithEndPause = cleanBody.endsWith('<short pause>')
        ? cleanBody
        : `${cleanBody} <short pause>`;
      return {
        request: {
          contents: [
            {
              role: 'user',
              parts: [{ text: bodyWithEndPause, speech_metadata: { style: persona.style } }],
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
      };
    });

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
              display_name: `hs-ks1-tts-${Date.now()}-${chunkNum}`,
              input_config: {
                requests: { requests: inlineRequests },
              },
            },
          }),
        },
      );
      if (createRes.ok) {
        const created = await createRes.json();
        batchName = created.name;
        break;
      }
      const errBody = (await createRes.text()).slice(0, 300);
      if (attempt === 5) {
        throw new Error(`Batch create failed (${createRes.status}): ${errBody}`);
      }
      console.warn(`   ⚠️  Batch ${chunkNum} create retry (${createRes.status}) in ${attempt * 10}s...`);
      await new Promise((r) => setTimeout(r, attempt * 10000));
    }

    console.log(`   ⏳ Polling ${batchName} (chunk ${chunkNum}/${chunks.length})...`);

    let batchResult = null;
    for (let poll = 1; poll <= 180; poll++) {
      await new Promise((r) => setTimeout(r, 8000));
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

    if (!batchResult) {
      throw new Error(`Timed out waiting for ${batchName}`);
    }

    const responses =
      batchResult.response?.inlinedResponses?.inlinedResponses ||
      batchResult.response?.inlinedResponses ||
      [];

    for (let idx = 0; idx < chunk.length; idx++) {
      const entry = responses[idx];
      const job = chunk[idx];
      const b64 = entry?.response?.candidates?.[0]?.content?.parts?.find((p) => p.inlineData?.data)
        ?.inlineData?.data;
      let bytes = 0;
      if (!b64) {
        console.warn(`   ⚠️  Missing inlineData in batch for ${job.label}; retrying via realtime TTS...`);
        bytes = await synthesizeRealtimeMp3(apiKey, voiceId, persona.style, job.text, job.outMp3Path);
        completedTotal++;
        console.log(`   [${completedTotal}/${jobs.length}] ✓ ${job.label} (${Math.round(bytes / 1024)} KB · realtime-fallback)`);
        continue;
      }
      bytes = encodeWavBufferToMp3(Buffer.from(b64, 'base64'), job.outMp3Path);
      completedTotal++;
      console.log(`   [${completedTotal}/${jobs.length}] ✓ ${job.label} (${Math.round(bytes / 1024)} KB · batch-50%-off)`);
    }
  }

  async function worker(workerIdx) {
    if (workerIdx > 0) await new Promise((r) => setTimeout(r, workerIdx * 1200));
    while (chunkCursor < chunks.length) {
      const idx = chunkCursor++;
      if (idx >= chunks.length) break;
      await processChunk(chunks[idx], idx + 1);
    }
  }

  const workerCount = Math.min(BATCH_CONCURRENCY, chunks.length);
  await Promise.all(Array.from({ length: workerCount }, (_, i) => worker(i)));
}

async function main() {
  const args = process.argv.slice(2);
  const unitId = args.find((a) => !a.startsWith('--'));
  const force = args.includes('--force');
  const realtime = args.includes('--realtime');
  const dryRun = args.includes('--dry-run');

  if (!unitId) {
    console.error('Usage: node scripts/sync_ks1_studio_audio.mjs <unit_id> [--force] [--realtime]');
    process.exit(1);
  }
  if (!unitId.startsWith('ks1_')) {
    console.error(`Expected a ks1_* unit_id, got: ${unitId}`);
    process.exit(1);
  }

  const dataPath = path.join(ROOT, 'data', `${unitId}.json`);
  if (!fs.existsSync(dataPath)) {
    throw new Error(`Missing unit JSON: ${dataPath}`);
  }
  const data = JSON.parse(fs.readFileSync(dataPath, 'utf8'));

  const apiKey = resolveGeminiApiKey();
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY not found in environment, .env.local, or .env');
  }

  const mainPersona = getUnitVoicePersona(unitId);
  const guestKey = KS1_GUEST_VOICE_ASSIGNMENTS[unitId];
  const guestPersona = (guestKey && ALL_STUDIO_VOICES[guestKey]) || mainPersona;

  const mainVoiceId = await ensureHouseVoiceId(apiKey, mainPersona.key);
  const guestVoiceId =
    guestPersona.key === mainPersona.key
      ? mainVoiceId
      : await ensureHouseVoiceId(apiKey, guestPersona.key);

  console.log(`🎙️  KS1 Studio Audio Sync: ${unitId}`);
  console.log(`   Main narrator : ${mainPersona.label} (${mainPersona.key} · ${mainVoiceId})`);
  console.log(`   Guest voice   : ${guestPersona.label} (${guestPersona.key} · ${guestVoiceId})`);

  const dirs = {
    lesson: path.join(ROOT, 'public', 'audio', 'lessons', unitId),
    source: path.join(ROOT, 'public', 'audio', 'sources', unitId),
    vocab: path.join(ROOT, 'public', 'audio', 'vocab', unitId),
    people: path.join(ROOT, 'public', 'audio', 'people', unitId),
    quiz: path.join(ROOT, 'public', 'audio', 'quiz', unitId),
  };
  for (const d of Object.values(dirs)) fs.mkdirSync(d, { recursive: true });

  const prevHashes = Object.fromEntries(
    Object.entries(dirs).map(([k, d]) => [k, loadPrevHashes(d)]),
  );
  const nextHashes = { lesson: {}, source: {}, vocab: {}, people: {}, quiz: {} };
  const jobsByVoice = new Map();
  let skipped = 0;

  const r2AudioKeys = new Set();
  const r2ManifestPath = path.join(ROOT, 'data', 'r2_audio_sync_manifest.json');
  if (fs.existsSync(r2ManifestPath)) {
    try {
      const r2Raw = JSON.parse(fs.readFileSync(r2ManifestPath, 'utf8'));
      const files = r2Raw.files || r2Raw;
      if (files && typeof files === 'object') {
        for (const k of Object.keys(files)) r2AudioKeys.add(k);
      }
    } catch (_) {}
  }
  const R2_DIR_SUB = { lesson: 'lessons', source: 'sources', vocab: 'vocab', people: 'people', quiz: 'quiz' };

  function enqueue(kind, fileName, rawText, persona) {
    const cleanText = cleanTtsText(rawText);
    if (!cleanText) return;
    if (BANNED.test(cleanText)) {
      throw new Error(`Banned wording detected in ${kind}/${fileName}: ${cleanText.slice(0, 80)}`);
    }
    const outMp3Path = path.join(dirs[kind], fileName);
    const r2RelKey = `audio/${R2_DIR_SUB[kind]}/${unitId}/${fileName}`;
    const hash = sha16(`${ENGINE}:${persona.key}:${cleanText}`);
    nextHashes[kind][fileName] = hash;

    const existingOk = (fs.existsSync(outMp3Path) && fs.statSync(outMp3Path).size >= 1500) || r2AudioKeys.has(r2RelKey);
    if (!force && prevHashes[kind][fileName] === hash && existingOk) {
      skipped++;
      return;
    }

    const list = jobsByVoice.get(persona.key) || [];
    list.push({
      kind,
      fileName,
      label: `${kind}/${fileName}`,
      text: cleanText,
      persona,
      outMp3Path,
    });
    jobsByVoice.set(persona.key, list);
  }

  for (const lesson of data.lessons || []) {
    const lid = lesson.id;
    enqueue('lesson', `${lid}_prologue.mp3`, lesson.prologue || '', mainPersona);

    const blocks = lesson.narrative_blocks || [];
    blocks.forEach((b, idx) => {
      enqueue('lesson', `${lid}_b${idx + 1}.mp3`, b.text || b.content || '', mainPersona);
    });

    const kp = lesson.ks1_pack || {};
    const taskTxt =
      `Table and book time. <short pause> ${kp.glue_in_family || ''}. ` +
      `${kp.glue_in_prompt || ''} <short pause> ` +
      `Remember to talk first, and ask a grown-up to write your spoken words if you need help.`;
    enqueue('lesson', `${lid}_task.mp3`, taskTxt, mainPersona);

    const checks = kp.plenary_checks || [];
    const checkLines = checks
      .map((c, ci) => `Check ${ci + 1}. ${c.q || ''}`)
      .join(' <short pause> ');
    const plenaryTxt = `Quick picture check! Listen carefully. <short pause> ${checkLines} <short pause> Add today's card to our working wall!`;
    enqueue('lesson', `${lid}_plenary.mp3`, plenaryTxt, mainPersona);

    for (const s of lesson.sources || []) {
      const letter = String(s.letter || '').trim();
      const sTxt = `${s.title || ''}. <short pause> ${s.question || ''}`;
      const voice = letter === 'A' ? guestPersona : mainPersona;
      enqueue('source', `${lid}_s${letter}.mp3`, sTxt, voice);
    }

    const quiz = lesson.quiz || [];
    quiz.forEach((q, qi) => {
      const qTxt = `Question ${qi + 1}. <short pause> ${q.question || q.q || ''}`;
      enqueue('quiz', `${lid}_q${qi + 1}.mp3`, qTxt, mainPersona);
    });
  }

  for (const v of data.glossary || []) {
    const term = String(v.term || '').trim();
    const slug = slugifyTerm(term);
    if (!slug) continue;
    enqueue('vocab', `vocab_${slug}.mp3`, `${term}. <short pause> ${v.definition || ''}`, mainPersona);
  }

  const people = data.key_individuals || [];
  people.forEach((p, pi) => {
    const pid = String(p.id || '').trim();
    if (!pid) return;
    const pTxt = `${p.name || ''}, ${p.role || ''}. <short pause> ${p.summary || ''} <short pause> Cool clue: ${p.cool_clue || ''}`;
    const voice = pi % 2 === 0 ? mainPersona : guestPersona;
    enqueue('people', `person_${pid}.mp3`, pTxt, voice);
  });

  const totalJobs = [...jobsByVoice.values()].reduce((acc, arr) => acc + arr.length, 0);
  const totalExpected = Object.values(nextHashes).reduce((acc, obj) => acc + Object.keys(obj).length, 0);
  console.log(`📋 Plan: ${totalJobs} to synthesize, ${skipped} unchanged/skipped (${totalExpected} total MP3s).`);

  if (dryRun) {
    for (const [voiceKey, jobs] of jobsByVoice.entries()) {
      for (const j of jobs) console.log(`   [DRY-RUN] ${voiceKey}: ${j.label}`);
    }
    return;
  }

  for (const [voiceKey, jobs] of jobsByVoice.entries()) {
    const persona = voiceKey === mainPersona.key ? mainPersona : guestPersona;
    const voiceId = voiceKey === mainPersona.key ? mainVoiceId : guestVoiceId;
    if (realtime) {
      for (let i = 0; i < jobs.length; i++) {
        const job = jobs[i];
        const bytes = await synthesizeRealtimeMp3(apiKey, voiceId, persona.style, job.text, job.outMp3Path);
        console.log(`   [${i + 1}/${jobs.length}] ✓ ${job.label} (${Math.round(bytes / 1024)} KB · realtime)`);
      }
    } else {
      await runBatchTtsJobs(apiKey, voiceId, persona, jobs);
    }
  }

  console.log('⏱️  Rebuilding acoustic timings.json...');
  const timingCount = buildUnitLessonTimingsJson(ROOT, unitId);
  console.log(`   ✓ Rebuilt timings.json (${timingCount} narrative block clips aligned).`);

  const now = new Date().toISOString();
  const metaMap = {
    lesson: { voice_key: mainPersona.key, voice_id: mainVoiceId, label: mainPersona.label },
    source: {
      voice_key: `${guestPersona.key},${mainPersona.key}`,
      voice_id: `${guestVoiceId},${mainVoiceId}`,
      voices: [guestPersona.key, mainPersona.key],
    },
    vocab: { voice_key: mainPersona.key, voice_id: mainVoiceId, label: mainPersona.label },
    people: {
      voice_key: `${mainPersona.key},${guestPersona.key}`,
      voice_id: `${mainVoiceId},${guestVoiceId}`,
      voices: [mainPersona.key, guestPersona.key],
    },
    quiz: { voice_key: mainPersona.key, voice_id: mainVoiceId, label: mainPersona.label },
  };

  for (const [kind, dir] of Object.entries(dirs)) {
    const hashFile = path.join(dir, 'audio_hashes.json');
    fs.writeFileSync(
      hashFile,
      JSON.stringify(
        {
          unit_id: unitId,
          engine: ENGINE,
          ...metaMap[kind],
          updated_at: now,
          hashes: nextHashes[kind],
        },
        null,
        2,
      ) + '\n',
      'utf8',
    );
  }

  console.log(`✅ DONE: ${totalExpected} total MP3s synced with Gemini Studio Cast for ${unitId}!`);
}

main().catch((err) => {
  console.error('❌ KS1 Studio Audio Sync failed:', err);
  process.exit(1);
});
