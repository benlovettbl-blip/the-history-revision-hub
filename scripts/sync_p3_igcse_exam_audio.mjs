#!/usr/bin/env node
/**
 * scripts/sync_p3_igcse_exam_audio.mjs
 *
 * Voices every unvoiced exam_practice interpretation & source across:
 *   maos_china, russia_soviet_union, weimar_nazi_germany, usa, igcse_edexcel_usa
 * Deduplicates identical extracts per lesson by normalized text prefix (NEVER by bare A/B letter!).
 * Synthesizes via 50%-off Gemini Batch (<= 15 clips/batch per voice), encodes 24kHz mono 36k MP3,
 * aligns sentences via extract_audio_timings.mjs, updates audio_hashes.json & timings.json,
 * and stamps studio_audio + studio_voice_label across data/<uId>.json and public/data/<uId>.json.
 */
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { resolveGeminiApiKey, ensureHouseVoiceId } from './studio_voice_registry.mjs';
import { expandBritishDatesForSpeech } from './spoken_date_normalizer.mjs';
import { alignSentencesToMp3 } from './extract_audio_timings.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const UNITS = ['maos_china', 'russia_soviet_union', 'weimar_nazi_germany', 'usa', 'igcse_edexcel_usa'];
const sha256 = (s) => crypto.createHash('sha256').update(String(s || ''), 'utf8').digest('hex').slice(0, 16);

function normPrefix(s) {
  return String(s || '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/[\u2018\u2019']/g, "'")
    .replace(/[\u201C\u201D"]/g, '"')
    .replace(/\s+/g, ' ')
    .trim()
    .toLowerCase()
    .slice(0, 80);
}

function cleanText(raw) {
  return expandBritishDatesForSpeech(
    String(raw || '')
      .replace(/<[^>]+>/g, ' ')
      .replace(/\*\*([^*]+)\*\*/g, '$1')
      .replace(/\*([^*]+)\*/g, '$1')
      .replace(/&nbsp;/gi, ' ')
      .replace(/&amp;/gi, ' and ')
      .replace(/&quot;/gi, '"')
      .replace(/&#39;/gi, "'")
      .replace(/\s+/g, ' ')
      .trim()
  );
}

function encodeWavToMp3(wavBuf, outMp3) {
  const tmpWav = `${outMp3}.${process.pid}.${Math.random().toString(36).slice(2, 6)}.wav`;
  fs.mkdirSync(path.dirname(outMp3), { recursive: true });
  fs.writeFileSync(tmpWav, wavBuf);
  try {
    execFileSync(
      'ffmpeg',
      ['-y', '-i', tmpWav, '-af', 'apad=pad_dur=0.25', '-codec:a', 'libmp3lame', '-ar', '24000', '-ac', '1', '-b:a', '36k', outMp3],
      { stdio: 'ignore' }
    );
  } finally {
    if (fs.existsSync(tmpWav)) fs.unlinkSync(tmpWav);
  }
  return fs.statSync(outMp3).size;
}

async function runBatchChunk(apiKey, voiceId, jobs, tag) {
  const inlineRequests = jobs.map((j) => ({
    request: {
      contents: [
        {
          role: 'user',
          parts: [{ text: `${j.spoken} <short pause>`, speech_metadata: { style: j.style } }],
        },
      ],
      generationConfig: {
        responseModalities: ['AUDIO'],
        speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName: voiceId } } },
      },
    },
  }));
  let batchName = null;
  for (let attempt = 1; attempt <= 5; attempt++) {
    const res = await fetch('https://generativelanguage.googleapis.com/v1beta/models/gemini-3.8-flash-tts:batchGenerateContent', {
      method: 'POST',
      headers: { 'x-goog-api-key': apiKey, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        batch: { display_name: `hs-${tag}-${Date.now()}-${Math.random().toString(36).slice(2,5)}`, input_config: { requests: { requests: inlineRequests } } },
      }),
    });
    if (res.ok) {
      batchName = (await res.json()).name;
      break;
    }
    const errText = await res.text().catch(() => '');
    console.warn(`⚠️ Batch create retry ${attempt}/5 (${res.status}) for ${tag}: ${errText.slice(0, 160)}`);
    if (attempt === 5) throw new Error(`Batch create failed (${res.status}): ${errText.slice(0, 200)}`);
    await new Promise((r) => setTimeout(r, attempt * 6000));
  }
  console.log(`📦 Submitted ${batchName} (${jobs.length} clips, ${tag})`);
  for (let poll = 1; poll <= 240; poll++) {
    await new Promise((r) => setTimeout(r, 5000));
    const pr = await fetch(`https://generativelanguage.googleapis.com/v1beta/${batchName}`, {
      headers: { 'x-goog-api-key': apiKey },
    }).catch(() => null);
    if (!pr || !pr.ok) continue;
    const pj = await pr.json();
    const state = pj.metadata?.state || '';
    if (state === 'BATCH_STATE_SUCCEEDED') {
      const resps = pj.response?.inlinedResponses?.inlinedResponses || pj.response?.inlinedResponses || [];
      resps.forEach((entry, idx) => {
        const j = jobs[idx];
        const b64 = entry?.response?.candidates?.[0]?.content?.parts?.find((p) => p.inlineData?.data)?.inlineData?.data;
        if (!b64) throw new Error(`Missing audio bytes for ${j.label}`);
        const bytes = encodeWavToMp3(Buffer.from(b64, 'base64'), j.outMp3);
        j.onComplete(bytes);
      });
      console.log(`✅ Completed ${batchName} (${jobs.length} clips, ${tag})`);
      return;
    }
    if (state === 'BATCH_STATE_FAILED' || state === 'BATCH_STATE_CANCELLED') {
      throw new Error(`Batch ${batchName} failed: ${JSON.stringify(pj.error || {})}`);
    }
  }
  throw new Error(`Batch timed out: ${batchName}`);
}

function updateSourceMeta(unitId, clipKey, hash, bytes, voiceKey, badge, rawText, outMp3) {
  const dir = path.join(ROOT, 'public/audio/sources', unitId);
  fs.mkdirSync(dir, { recursive: true });
  const hashPath = path.join(dir, 'audio_hashes.json');
  const timingsPath = path.join(dir, 'timings.json');
  const hObj = fs.existsSync(hashPath) ? JSON.parse(fs.readFileSync(hashPath, 'utf8')) : { version: 1, clips: {} };
  if (!hObj.clips) hObj.clips = {};
  hObj.clips[clipKey] = { hash, bytes, voiceKey, badge, updatedAt: new Date().toISOString() };
  fs.writeFileSync(hashPath, JSON.stringify(hObj, null, 2) + '\n', 'utf8');

  const tObj = fs.existsSync(timingsPath) ? JSON.parse(fs.readFileSync(timingsPath, 'utf8')) : {};
  tObj[clipKey] = alignSentencesToMp3(outMp3, rawText);
  fs.writeFileSync(timingsPath, JSON.stringify(tObj, null, 2) + '\n', 'utf8');
}

function pickVoice(unitId, isInterp, slotIdx, item) {
  const meta = `${item.author || ''} ${item.title || ''} ${item.provenance || ''} ${item.label || ''}`.toLowerCase();
  if (isInterp) {
    // Contrasting voices per interpretation pair: slot 0 vs slot 1
    if (slotIdx % 2 === 0) {
      return {
        voiceKey: 'male_historian',
        badge: 'British Historian · Interp 1',
        style: 'measured, analytical British male documentary historian presenting a clear historical interpretation for GCSE analysis',
      };
    }
    return {
      voiceKey: 'female_historian',
      badge: 'British Historian · Interp 2',
      style: 'incisive, measured British female historian presenting a contrasting historical interpretation for GCSE analysis',
    };
  }
  // Primary exam source
  if (unitId === 'usa' || unitId === 'igcse_edexcel_usa') {
    const isFemale = /woman|wife|mother|girl|housewife|lady|mrs\.|miss |flapper|nurse|daughter|rosa|ella|fannie/i.test(meta);
    return {
      voiceKey: isFemale ? 'aw_homestead_woman' : 'aw_frontier_editor',
      badge: isFemale ? 'US Archive Voice' : 'US Primary Source',
      style: 'grounded, clear historical American voice reading a primary source extract at a steady broadcast pace',
    };
  }
  if (unitId === 'weimar_nazi_germany') {
    return {
      voiceKey: slotIdx % 2 === 0 ? 'ww1_german_voice' : 'male_historian',
      badge: slotIdx % 2 === 0 ? 'Period Perspective' : 'Archival Source',
      style: 'sober, dignified historical voice reading an archival German primary source extract at a steady measured pace',
    };
  }
  return {
    voiceKey: slotIdx % 2 === 0 ? 'male_historian' : 'female_historian',
    badge: 'Primary Source Reading',
    style: 'clear, authoritative, measured British documentary historian reading an archival primary source extract',
  };
}

async function main() {
  const dryRun = process.argv.includes('--dry-run');
  const apiKey = resolveGeminiApiKey();
  if (!apiKey && !dryRun) throw new Error('Missing GEMINI_API_KEY');

  const allJobs = [];
  const unitDocs = new Map();

  for (const unitId of UNITS) {
    const uPath = path.join(ROOT, 'data', `${unitId}.json`);
    const uJson = JSON.parse(fs.readFileSync(uPath, 'utf8'));
    unitDocs.set(unitId, { uPath, uJson });

    for (const lesson of uJson.lessons || []) {
      const ep = lesson.exam_practice || {};
      const byNorm = new Map(); // normPrefix -> { rawText, isInterp, refs: [], slotIdx }

      const collect = (arr, isInterp) => {
        (arr || []).forEach((it, idx) => {
          if (!it || typeof it !== 'object') return;
          const rawText = String(it.text || it.content || it.quote || '').trim();
          if (rawText.length <= 20) return;
          if (it.studio_audio) return;
          const key = `${isInterp ? 'I' : 'S'}::${normPrefix(rawText)}`;
          if (!byNorm.has(key)) {
            byNorm.set(key, { rawText, isInterp, slotIdx: idx, sampleItem: it, refs: [] });
          }
          byNorm.get(key).refs.push(it);
        });
      };

      collect(ep.interpretations, true);
      collect(ep.sources, false);
      for (const q of ep.questions || []) {
        collect(q.interpretations, true);
        collect(q.sources, false);
      }

      let interpCount = 0;
      let srcCount = 0;
      for (const entry of byNorm.values()) {
        const idxLabel = entry.isInterp ? ++interpCount : ++srcCount;
        const prefix = entry.isInterp ? 'exam_interp' : 'exam_src';
        const shortHash = sha256(entry.rawText).slice(0, 6);
        const clipKey = `${lesson.id}_${prefix}_${idxLabel}_${shortHash}`;
        const relUrl = `/audio/sources/${unitId}/${clipKey}.mp3`;
        const outMp3 = path.join(ROOT, 'public/audio/sources', unitId, `${clipKey}.mp3`);
        const v = pickVoice(unitId, entry.isInterp, entry.slotIdx, entry.sampleItem);
        const spoken = cleanText(entry.rawText);
        const h = sha256(`${v.voiceKey}::${spoken}`);

        allJobs.push({
          unitId,
          lessonId: lesson.id,
          clipKey,
          label: `${unitId}/${clipKey}.mp3`,
          voiceKey: v.voiceKey,
          style: v.style,
          badge: v.badge,
          spoken,
          rawText: entry.rawText,
          outMp3,
          relUrl,
          hash: h,
          refs: entry.refs,
          onComplete(bytes) {
            for (const ref of entry.refs) {
              ref.studio_audio = relUrl;
              ref.studio_voice_label = v.badge;
            }
            updateSourceMeta(unitId, clipKey, h, bytes, v.voiceKey, v.badge, entry.rawText, outMp3);
          },
        });
      }
    }
  }

  // Group counts summary
  const countsByUnit = {};
  for (const j of allJobs) countsByUnit[j.unitId] = (countsByUnit[j.unitId] || 0) + 1;
  console.log(`🎙️ Pillar 2 queued: ${allJobs.length} unique exam clips`, countsByUnit);
  if (dryRun) return;

  // Group by voiceKey and chunk <= 15 per batch
  const byVoice = new Map();
  for (const j of allJobs) {
    if (!byVoice.has(j.voiceKey)) byVoice.set(j.voiceKey, []);
    byVoice.get(j.voiceKey).push(j);
  }

  const batchPromises = [];
  for (const [vk, list] of byVoice.entries()) {
    const vid = await ensureHouseVoiceId(apiKey, vk);
    const chunks = [];
    for (let i = 0; i < list.length; i += 15) chunks.push(list.slice(i, i + 15));
    // Run chunks sequentially per voice to stay friendly to rate limits, voices in parallel
    batchPromises.push((async () => {
      for (let ci = 0; ci < chunks.length; ci++) {
        await runBatchChunk(apiKey, vid, chunks[ci], `p3-${vk}-${ci + 1}`);
      }
    })());
  }

  await Promise.all(batchPromises);

  // Persist updated data/<unit>.json and mirror public/data/<unit>.json
  for (const [unitId, { uPath, uJson }] of unitDocs.entries()) {
    const text = JSON.stringify(uJson, null, 2) + '\n';
    fs.writeFileSync(uPath, text, 'utf8');
    const pubPath = path.join(ROOT, 'public/data', `${unitId}.json`);
    if (fs.existsSync(pubPath)) fs.writeFileSync(pubPath, text, 'utf8');
  }
  console.log(`🎉 Pillar 2 COMPLETE (${allJobs.length} clips voiced & stamped across ${UNITS.length} units)!`);
}

main().catch((err) => {
  console.error('❌ Pillar 2 failed:', err);
  process.exit(1);
});
