#!/usr/bin/env node
/**
 * scripts/sync_aqa_historic_environment_audio.mjs
 *
 * Synthesizes all 47 Studio Historian MP3 clips for the 6 AQA GCSE (8145)
 * Rotating Historic Environment sites (2027–2029 Elizabethan & Norman):
 *   - 6 x Full Museum Audio Guides (`master_guide.mp3`)
 *   - 41 x Per-Hotspot Curator Clips (`stop_<hotspot.id>.mp3`)
 *
 * Primary: Gemini Studio Batch TTS (50% discount) using House British Historian voices.
 * Fallback: British Edge Neural TTS (`en-GB-SoniaNeural` / `en-GB-RyanNeural`)
 *           normalized via ffmpeg + logged to `.agents/tts_backlog.md` if Studio
 *           credits/quota are exhausted.
 *
 * Usage:
 *   node scripts/sync_aqa_historic_environment_audio.mjs --all
 *   node scripts/sync_aqa_historic_environment_audio.mjs aqa_he_elizabeth_2027_spanish_armada
 */

import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import {
  HOUSE_VOICES,
  resolveGeminiApiKey,
  ensureHouseVoiceId,
} from './studio_voice_registry.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const SITES_DIR = path.join(ROOT, 'public', 'data', 'aqa_historic_environments');
const AUDIO_ROOT = path.join(ROOT, 'public', 'audio', 'aqa_historic_environments');
const BACKLOG_PATH = path.join(ROOT, '.agents', 'tts_backlog.md');

function sha256(str) {
  return crypto.createHash('sha256').update(String(str || ''), 'utf8').digest('hex').slice(0, 16);
}

function encodeWavBufferToMp3(wavBuffer, outMp3Path) {
  const tmpWav = `${outMp3Path}.batch.${process.pid}.${Math.random().toString(36).slice(2, 7)}.wav`;
  fs.mkdirSync(path.dirname(outMp3Path), { recursive: true });
  fs.writeFileSync(tmpWav, wavBuffer);
  try {
    execFileSync(
      'ffmpeg',
      ['-y', '-i', tmpWav, '-af', 'apad=pad_dur=0.28', '-codec:a', 'libmp3lame', '-ar', '24000', '-ac', '1', '-b:a', '36k', outMp3Path],
      { stdio: 'ignore' },
    );
  } finally {
    if (fs.existsSync(tmpWav)) fs.unlinkSync(tmpWav);
  }
  return fs.statSync(outMp3Path).size;
}

function normalizeMp3(srcMp3Path, outMp3Path) {
  const tmpMp3 = `${outMp3Path}.norm.${process.pid}.mp3`;
  execFileSync(
    'ffmpeg',
    ['-y', '-i', srcMp3Path, '-af', 'apad=pad_dur=0.28', '-codec:a', 'libmp3lame', '-ar', '24000', '-ac', '1', '-b:a', '36k', tmpMp3],
    { stdio: 'ignore' },
  );
  fs.renameSync(tmpMp3, outMp3Path);
  return fs.statSync(outMp3Path).size;
}

async function runGeminiBatchChunk(apiKey, voiceId, persona, chunk, chunkNum, totalChunks) {
  console.log(`📦 [Gemini Studio Batch ${chunkNum}/${totalChunks}] ${chunk.length} clip(s) via [${persona.label}]...`);

  const inlineRequests = chunk.map((job) => {
    const cleanBody = String(job.text).replace(/\s+/g, ' ').trim();
    const bodyWithPause = cleanBody.endsWith('<short pause>') ? cleanBody : `${cleanBody} <short pause>`;
    return {
      request: {
        contents: [
          {
            role: 'user',
            parts: [{ text: bodyWithPause, speech_metadata: { style: persona.style } }],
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
  for (let attempt = 1; attempt <= 3; attempt++) {
    const createRes = await fetch(
      'https://generativelanguage.googleapis.com/v1beta/models/gemini-3.8-flash-tts:batchGenerateContent',
      {
        method: 'POST',
        headers: {
          'x-goog-api-key': apiKey,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          batch: {
            display_name: `hrh-aqa-he-${Date.now()}-${chunkNum}`,
            input_config: { requests: { requests: inlineRequests } },
          },
        }),
      },
    );

    if (createRes.ok) {
      const created = await createRes.json();
      batchName = created.name;
      break;
    }
    const errBody = (await createRes.text()).slice(0, 350);
    if (createRes.status === 401 || createRes.status === 403 || createRes.status === 429 || /quota|credit|billing|exhaust/i.test(errBody)) {
      const err = new Error(`Gemini Studio TTS unavailable (${createRes.status}): ${errBody}`);
      err.isQuotaOrAuth = true;
      throw err;
    }
    if (attempt === 3) throw new Error(`Batch create failed (${createRes.status}): ${errBody}`);
    await new Promise((r) => setTimeout(r, attempt * 6000));
  }

  let batchResult = null;
  for (let poll = 1; poll <= 180; poll++) {
    await new Promise((r) => setTimeout(r, 6000));
    let pollRes;
    try {
      pollRes = await fetch(`https://generativelanguage.googleapis.com/v1beta/${batchName}`, {
        headers: { 'x-goog-api-key': apiKey },
      });
    } catch {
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
      const errMsg = JSON.stringify(pollJson.error || {});
      const err = new Error(`Batch ${batchName} ended in ${state}: ${errMsg}`);
      if (/quota|credit|billing|exhaust|429|403/i.test(errMsg)) err.isQuotaOrAuth = true;
      throw err;
    }
  }

  if (!batchResult) throw new Error(`Timed out waiting for ${batchName}`);

  const responses =
    batchResult.response?.inlinedResponses?.inlinedResponses ||
    batchResult.response?.inlinedResponses ||
    [];

  for (let idx = 0; idx < chunk.length; idx++) {
    const job = chunk[idx];
    const entry = responses[idx];
    const b64 = entry?.response?.candidates?.[0]?.content?.parts?.find((p) => p.inlineData?.data)?.inlineData?.data;
    if (!b64) {
      const errDetail = JSON.stringify(entry?.error || entry || {}).slice(0, 200);
      const err = new Error(`Missing inlineData audio for ${job.label}: ${errDetail}`);
      if (/quota|credit|resource_exhausted|429/i.test(errDetail)) err.isQuotaOrAuth = true;
      throw err;
    }
    const bytes = encodeWavBufferToMp3(Buffer.from(b64, 'base64'), job.outMp3Path);
    job.onComplete(bytes, 'gemini_studio');
    console.log(`   ✓ ${job.label} (${Math.round(bytes / 1024)} KB) [Gemini Studio]`);
  }
}

function runEdgeFallback(jobs, reason) {
  if (jobs.length === 0) return;
  console.log(`\n🎙️ Falling back to British Edge Neural TTS for ${jobs.length} clip(s) (${reason})...`);
  const tmpManifest = path.join(ROOT, 'temp_backups', `aqa_he_edge_jobs_${Date.now()}.json`);
  fs.mkdirSync(path.dirname(tmpManifest), { recursive: true });

  const edgeJobs = jobs.map((j) => ({
    unitId: j.siteId,
    clipId: j.clipId,
    voice: j.voiceKey === 'female_historian' ? 'en-GB-SoniaNeural' : 'en-GB-RyanNeural',
    rate: '-3%',
    text: j.text,
    outMp3Path: j.outMp3Path,
  }));
  fs.writeFileSync(tmpManifest, JSON.stringify(edgeJobs, null, 2), 'utf8');

  const pyExe = path.join(ROOT, '.venv', 'Scripts', 'python.exe');
  const pyScript = path.join(ROOT, 'scripts', 'generate_cold_open_edge_audio.py');
  try {
    execFileSync(pyExe, [pyScript, tmpManifest], { stdio: 'inherit' });
    for (const j of jobs) {
      const bytes = normalizeMp3(j.outMp3Path, j.outMp3Path);
      j.onComplete(bytes, 'edge_neural_fallback');
    }
  } finally {
    if (fs.existsSync(tmpManifest)) fs.unlinkSync(tmpManifest);
  }

  // Record in .agents/tts_backlog.md
  const entry = `\n## AQA Rotating Historic Environments (2027–2029) — Edge Neural Fallback (${new Date().toISOString().slice(0, 10)})\n- **Reason:** ${reason}\n- **Clips generated via Edge Neural (\`en-GB-SoniaNeural\` / \`en-GB-RyanNeural\`):** ${jobs.length}\n- **Upgrade command:** Re-run \`node scripts/sync_aqa_historic_environment_audio.mjs --all --force-studio\` when Studio TTS credits are active.\n`;
  if (fs.existsSync(BACKLOG_PATH)) {
    const existing = fs.readFileSync(BACKLOG_PATH, 'utf8');
    if (!existing.includes('AQA Rotating Historic Environments (2027–2029)')) {
      fs.appendFileSync(BACKLOG_PATH, entry, 'utf8');
    }
  } else {
    fs.writeFileSync(BACKLOG_PATH, `# Studio TTS Upgrade Backlog\n${entry}`, 'utf8');
  }
}

function collectJobsForSite(siteId, forceStudio = false) {
  const jsonPath = path.join(SITES_DIR, `${siteId}.json`);
  const site = JSON.parse(fs.readFileSync(jsonPath, 'utf8'));
  const voiceKey = site.masterAudioGuide?.voiceKey || 'female_historian';
  const siteAudioDir = path.join(AUDIO_ROOT, siteId);
  const hashPath = path.join(siteAudioDir, 'audio_hashes.json');

  let manifest = { siteId, voiceKey, clips: {} };
  if (fs.existsSync(hashPath)) {
    try {
      manifest = JSON.parse(fs.readFileSync(hashPath, 'utf8'));
    } catch {}
  }
  manifest.clips = manifest.clips || {};

  const jobs = [];
  const registerJob = (clipId, relUrl, text) => {
    const outMp3Path = path.join(ROOT, 'public', relUrl.replace(/^\/+/, ''));
    const textHash = sha256(`${voiceKey}::${text}`);
    const existsOk = fs.existsSync(outMp3Path) && fs.statSync(outMp3Path).size > 8000;
    const prev = manifest.clips[clipId];
    const needsStudioUpgrade = forceStudio && prev?.engine === 'edge_neural_fallback';
    if (existsOk && prev?.hash === textHash && !needsStudioUpgrade) {
      return;
    }
    jobs.push({
      siteId,
      clipId,
      voiceKey,
      label: `${siteId}/${clipId}`,
      text,
      outMp3Path,
      onComplete: (bytes, engine) => {
        manifest.clips[clipId] = {
          hash: textHash,
          bytes,
          voiceKey,
          engine,
          updatedAt: new Date().toISOString(),
        };
        fs.mkdirSync(siteAudioDir, { recursive: true });
        fs.writeFileSync(hashPath, JSON.stringify(manifest, null, 2), 'utf8');
      },
    });
  };

  if (site.masterAudioGuide?.audioUrl && site.masterAudioGuide?.script) {
    registerJob('master_guide', site.masterAudioGuide.audioUrl, site.masterAudioGuide.script);
  }

  const hotspots =
    site.mode === 'battle' && Array.isArray(site.phases)
      ? site.phases.flatMap((p) => p.hotspots || [])
      : Array.isArray(site.hotspots)
        ? site.hotspots
        : [];

  for (const h of hotspots) {
    if (h.audioUrl && h.guideScript) {
      registerJob(`stop_${h.id}`, h.audioUrl, h.guideScript);
    }
  }

  return jobs;
}

async function main() {
  const args = process.argv.slice(2);
  const forceStudio = args.includes('--force-studio');
  const allFlag = args.includes('--all');
  const targetIds = args.filter((a) => !a.startsWith('--'));

  let siteIds = targetIds;
  if (allFlag || siteIds.length === 0) {
    siteIds = fs
      .readdirSync(SITES_DIR)
      .filter((f) => f.endsWith('.json'))
      .map((f) => f.replace(/\.json$/, ''))
      .sort((a, b) => {
        // Prioritize 2027 live exam sites first
        const a27 = a.includes('2027') ? 0 : 1;
        const b27 = b.includes('2027') ? 0 : 1;
        return a27 - b27 || a.localeCompare(b);
      });
  }

  const allJobs = siteIds.flatMap((id) => collectJobsForSite(id, forceStudio));
  if (allJobs.length === 0) {
    console.log('✅ All 47 AQA Historic Environment MP3s already exist and match hashes.');
    return;
  }

  console.log(`🎧 Queued ${allJobs.length} AQA Historic Environment audio clip(s) across ${siteIds.length} site(s).`);

  const apiKey = resolveGeminiApiKey();
  if (!apiKey) {
    runEdgeFallback(allJobs, 'GEMINI_API_KEY not found');
    return;
  }

  // Group jobs by voiceKey so each voice gets its House Voice ID
  const remainingForEdge = [];
  let studioQuotaExhaustedReason = null;

  for (const voiceKey of ['female_historian', 'male_historian']) {
    const voiceJobs = allJobs.filter((j) => j.voiceKey === voiceKey);
    if (voiceJobs.length === 0) continue;

    if (studioQuotaExhaustedReason) {
      remainingForEdge.push(...voiceJobs);
      continue;
    }

    const persona = HOUSE_VOICES[voiceKey];
    let voiceId;
    try {
      voiceId = await ensureHouseVoiceId(apiKey, voiceKey);
    } catch (err) {
      studioQuotaExhaustedReason = err.message || 'Voice lookup failed';
      remainingForEdge.push(...voiceJobs);
      continue;
    }

    const CHUNK_SIZE = 12;
    const chunks = [];
    for (let i = 0; i < voiceJobs.length; i += CHUNK_SIZE) {
      chunks.push(voiceJobs.slice(i, i + CHUNK_SIZE));
    }

    for (let c = 0; c < chunks.length; c++) {
      if (studioQuotaExhaustedReason) {
        remainingForEdge.push(...chunks[c]);
        continue;
      }
      try {
        await runGeminiBatchChunk(apiKey, voiceId, persona, chunks[c], c + 1, chunks.length);
      } catch (err) {
        if (err.isQuotaOrAuth || forceStudio === false) {
          studioQuotaExhaustedReason = err.message || 'Gemini Batch TTS failed';
          remainingForEdge.push(...chunks[c]);
        } else {
          throw err;
        }
      }
    }
  }

  if (remainingForEdge.length > 0) {
    runEdgeFallback(remainingForEdge, studioQuotaExhaustedReason || 'Gemini Studio TTS fallback');
  }
}

main().catch((err) => {
  console.error('❌ Error:', err.message || err);
  process.exit(1);
});
