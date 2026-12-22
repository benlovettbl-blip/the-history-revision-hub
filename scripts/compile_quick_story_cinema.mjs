#!/usr/bin/env node
/**
 * scripts/compile_quick_story_cinema.mjs
 *
 * Universal Two-Voice Cinema Quick Story Audio Compiler (50%-Off Gemini Batch TTS).
 * Reads `data/quick_story_cinema/<unit_id>.json`, synthesizes any uncached beats
 * using the British Male / Female Studio Historian House Voices (`studio_voice_registry.mjs`),
 * trims leading dead air (`0.05s`) and stitches turns with `0.20s` conversational breaths
 * (`1.85s` final linger on beat 9), measures exact `ffprobe` beat timestamps, writes:
 *   - `public/audio/visual_sheets/<unit_id>/lXX_cinema.mp3`
 *   - `public/data/quick_story_cinema/<unit_id>.json`
 * Automatically syncs modified audio to Cloudflare R2 (`npm run sync:audio:r2`) unless `--no-r2`.
 *
 * Usage:
 *   node scripts/compile_quick_story_cinema.mjs <unit_id> [unit_id_2 ...] [--no-r2] [--dry-run]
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
const HASH_DIR = path.join(ROOT, 'data', 'quick_story_cinema_hashes');
const BEAT_WAV_CACHE_DIR = path.join(HASH_DIR, 'beat_wavs');

const BREATH_PAUSE_SEC = 0.2;
const FINAL_LINGER_SEC = 1.85;
const BANNED_IMAGES = new Set(['/units/usa/assets/sources/little-rock-nine-1957.jpg']);
const BANNED_TEXT_RE = new RegExp('gcse\\s*pod|pod\\s*mode|' + 'meon' + 'cross', 'i');

function loadRightsMap() {
  const rightsPath = path.join(ROOT, 'scripts', 'master_rights_database.json');
  const map = new Map();
  if (!fs.existsSync(rightsPath)) return map;
  const db = JSON.parse(fs.readFileSync(rightsPath, 'utf8'));
  for (const [k, v] of Object.entries(db)) {
    if (k.startsWith('/') && v && typeof v === 'object') map.set(k, v);
  }
  for (const u of Object.values(db.units || {})) {
    for (const s of u.sources || []) {
      const p = s.asset_path || s.image_path;
      if (p) map.set(p, s);
    }
  }
  return map;
}

function enrichSourceMetaWithRights(imgPath, rawMeta, rightsByPath) {
  const meta = String(rawMeta || '').trim();
  const r = rightsByPath.get(imgPath);
  if (!r) return meta;
  const status = String(r.rights_status || '');
  const repo = String(r.repository || '');
  const licMatch = status.match(/CC\s*BY(?:-SA)?(?:\s*[\d.]+)?/i);
  if (!licMatch) return meta;
  const lic = licMatch[0].replace(/\s+/g, ' ').toUpperCase();
  if (/CC\s*BY/i.test(meta)) return meta;
  const needsWellcome = /wellcome/i.test(repo) && !/wellcome/i.test(meta);
  const credit = needsWellcome ? `Wellcome Collection · ${lic}` : lic;
  return meta ? `${meta} · ${credit}` : credit;
}

function auditVisualIntegrity(unitId, spec, rightsByPath, strictVisuals) {
  const errors = [];
  const warnings = [];
  for (const lesson of spec.lessons) {
    const heroImg = lesson.beats[0]?.image || '';
    const midSeen = new Map();
    const checkReg = (imgRel, slotLabel) => {
      if (!imgRel) return;
      const r = rightsByPath.get(imgRel);
      if (!r) {
        errors.push(`[${unitId}/${lesson.lessonId}] ${slotLabel}: unregistered in master_rights_database.json -> ${imgRel}`);
      } else if (
        r.commercial_use_permitted === false ||
        /fair dealing|s\.32|non-commercial/i.test(String(r.rights_status || ''))
      ) {
        errors.push(`[${unitId}/${lesson.lessonId}] ${slotLabel}: non-commercial / Fair Dealing -> ${imgRel} (${r.rights_status})`);
      }
    };

    checkReg(lesson.cover?.image, 'cover.image');
    if (!Array.isArray(lesson.quickCheck) || lesson.quickCheck.length !== 3) {
      errors.push(`[${unitId}/${lesson.lessonId}] lesson.quickCheck must have 3 questions ({ q, opts, ans, fb })`);
    } else {
      lesson.quickCheck.forEach((qc, qIdx) => {
        if (
          !qc?.q ||
          !Array.isArray(qc.opts) ||
          qc.opts.length !== 3 ||
          !Number.isInteger(qc.ans) ||
          qc.ans < 0 ||
          qc.ans > 2 ||
          !qc.fb
        ) {
          errors.push(`[${unitId}/${lesson.lessonId}] quickCheck[${qIdx}] invalid shape`);
        }
      });
    }
    (lesson.graphics || []).forEach((g, gIdx) => {
      if (g?.type === 'strip3' && (!Array.isArray(g.rows) || g.rows.length !== 3)) {
        errors.push(`[${unitId}/${lesson.lessonId}] graphics[${gIdx}] strip3 must define rows[3]`);
      }
      if (g?.type === 'verdict3' && (!Array.isArray(g.cards) || g.cards.length !== 3)) {
        errors.push(`[${unitId}/${lesson.lessonId}] graphics[${gIdx}] verdict3 must define cards[3]`);
      }
    });
    lesson.beats.forEach((b, idx) => {
      if (/\bSource\s+[A-F]\b/i.test(String(b.text || '')) || /\bSource\s+[A-F]\b/i.test(String(b.ttsText || ''))) {
        errors.push(`[${unitId}/${lesson.lessonId}] b${idx}: spoken "Source X" label banned in audio; describe the source naturally`);
      }
      checkReg(b.image, `b${idx}.image`);
      if (b.midImage) checkReg(b.midImage, `b${idx}.midImage`);
      if (Array.isArray(b.compareImages)) {
        b.compareImages.forEach((ci, cIdx) => checkReg(ci?.src, `b${idx}.compareImages[${cIdx}]`));
      }
      if (idx >= 2 && !b.isPullBack && idx < lesson.beats.length - 1) {
        if (b.image === heroImg) {
          errors.push(`[${unitId}/${lesson.lessonId}] b${idx}: reuses hero b0 image (${heroImg})`);
        }
        if (b.midImage && b.midImage === heroImg) {
          errors.push(`[${unitId}/${lesson.lessonId}] b${idx}.midImage: reuses hero b0 image (${heroImg})`);
        }
        for (const [role, im] of [
          [`b${idx}`, b.image],
          ...(b.midImage ? [[`b${idx}.mid`, b.midImage]] : []),
        ]) {
          if (!im) continue;
          if (midSeen.has(im)) {
            errors.push(`[${unitId}/${lesson.lessonId}] ${role} repeats ${im} already shown at ${midSeen.get(im)}`);
          } else {
            midSeen.set(im, role);
          }
        }
      }
    });
  }
  if (errors.length) {
    if (strictVisuals) {
      throw new Error(`--strict-visuals failed (${errors.length} violation(s)):\n  - ${errors.join('\n  - ')}`);
    } else {
      warnings.push(...errors);
    }
  }
  if (warnings.length) {
    console.warn(`⚠️  [${unitId}] ${warnings.length} visual provenance/repeat warning(s) (pass --strict-visuals to enforce).`);
  }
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

function sha256_18(str) {
  return crypto.createHash('sha256').update(String(str || ''), 'utf8').digest('hex').slice(0, 18);
}

function cleanSubtitleText(text) {
  return String(text || '')
    .replace(/<(?:short|medium|long)\s+pause>/gi, '')
    .replace(/\s{2,}/g, ' ')
    .trim();
}

function speechSourceOf(b) {
  return String(b?.ttsText || b?.text || '');
}

function beatHashKey(b) {
  const pauseTag = b.pauseBeforeSec || b.pauseAfterSec ? `|${b.pauseBeforeSec || 0}|${b.pauseAfterSec || 0}` : '';
  return sha256_18(`${b.voiceKey}|${b.style}|${speechSourceOf(b)}${pauseTag}`);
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

function validateCinemaUnitSpec(unitId, spec) {
  if (!spec || !Array.isArray(spec.lessons) || spec.lessons.length === 0) {
    throw new Error(`[${unitId}] Invalid spec: expected non-empty lessons array.`);
  }
  const isKs2 = String(unitId || '').startsWith('ks2_');
  const minBeats = isKs2 ? 6 : 9;
  for (const lesson of spec.lessons) {
    if (!lesson.lessonId || !lesson.num || !Array.isArray(lesson.beats) || lesson.beats.length < minBeats || lesson.beats.length > 10) {
      throw new Error(`[${unitId}/${lesson.lessonId || '?'}] Must define num and ${minBeats}..10 beats.`);
    }
    const coverImg = String(lesson.cover?.image || '').trim();
    if (!coverImg) throw new Error(`[${unitId}/${lesson.lessonId}] Missing cover.image`);
    const coverDisk = path.join(ROOT, 'public', coverImg.replace(/^\/+/, ''));
    if (!fs.existsSync(coverDisk) || BANNED_IMAGES.has(coverImg)) {
      throw new Error(`[${unitId}/${lesson.lessonId}] Missing or banned cover.image on disk: ${coverImg}`);
    }
    const checkStr = JSON.stringify(lesson);
    if (BANNED_TEXT_RE.test(checkStr)) {
      throw new Error(`[${unitId}/${lesson.lessonId}] Forbidden term detected in spec.`);
    }
    lesson.beats.forEach((b, idx) => {
      if (!['female_historian', 'male_historian', 'ks2_storyteller_female', 'ks2_storyteller_male', 'rev_female_modern_gb', 'rev_male_northern_gb', 'rev_female_scottish_gb', 'rev_male_modern_gb'].includes(b.voiceKey)) {
        throw new Error(`[${unitId}/${lesson.lessonId}] Beat ${idx + 1}: invalid voiceKey '${b.voiceKey}'`);
      }
      if (!b.style || !b.text) {
        throw new Error(`[${unitId}/${lesson.lessonId}] Beat ${idx + 1}: missing style or text`);
      }
      const imgRel = String(b.image || '').trim();
      const imgDisk = path.join(ROOT, 'public', imgRel.replace(/^\/+/, ''));
      if (!imgRel || !fs.existsSync(imgDisk) || BANNED_IMAGES.has(imgRel)) {
        throw new Error(`[${unitId}/${lesson.lessonId}] Beat ${idx + 1}: missing or banned image on disk: ${imgRel}`);
      }
      if (b.midImage) {
        const midRel = String(b.midImage).trim();
        const midDisk = path.join(ROOT, 'public', midRel.replace(/^\/+/, ''));
        if (!fs.existsSync(midDisk) || BANNED_IMAGES.has(midRel)) {
          throw new Error(`[${unitId}/${lesson.lessonId}] Beat ${idx + 1}: missing or banned midImage on disk: ${midRel}`);
        }
      }
      if (Array.isArray(b.compareImages)) {
        b.compareImages.forEach((ci, cIdx) => {
          const ciRel = String(ci?.src || '').trim();
          const ciDisk = path.join(ROOT, 'public', ciRel.replace(/^\/+/, ''));
          if (!ciRel || !fs.existsSync(ciDisk) || BANNED_IMAGES.has(ciRel)) {
            throw new Error(`[${unitId}/${lesson.lessonId}] Beat ${idx + 1} compareImages[${cIdx}]: missing or banned image: ${ciRel}`);
          }
        });
      }
    });
    assertCleanSpokenBeats(`${unitId}/${lesson.lessonId}`, lesson.beats, { checkCaption: true });
  }
}

async function runBatchChunk(apiKey, voiceId, jobs, labelPrefix) {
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
            display_name: `hrh-qsc-${labelPrefix}-${Date.now()}`,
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
    if (attempt === 5) throw new Error(`Batch create failed (${createRes.status}): ${errTxt}`);
    console.warn(`   ⚠️  [${labelPrefix}] retry ${attempt} (${createRes.status}) in ${attempt * 8}s...`);
    await new Promise((r) => setTimeout(r, attempt * 8000));
  }

  console.log(`   📦 Submitted ${batchName} (${jobs.length} beat(s) · ${labelPrefix})`);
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
          throw new Error(`Missing audio in batch ${batchName} response for ${job.lessonId} beat ${job.beatIdx + 1}`);
        }
        fs.mkdirSync(path.dirname(job.cachedWav), { recursive: true });
        fs.writeFileSync(job.cachedWav, ensureRiffWavBuffer(Buffer.from(b64, 'base64')));
      });
      return;
    }
    if (state === 'BATCH_STATE_FAILED' || state === 'BATCH_STATE_CANCELLED') {
      throw new Error(`Batch ${batchName} ended in ${state}: ${JSON.stringify(pollJson.error || {})}`);
    }
  }
  throw new Error(`Timed out polling Batch ${batchName}`);
}

async function runBatchQueue(apiKey, voiceId, jobs, labelPrefix) {
  if (!jobs.length) return;
  const CHUNK_SIZE = 25;
  const CONCURRENCY = 4;
  const chunks = [];
  for (let i = 0; i < jobs.length; i += CHUNK_SIZE) chunks.push(jobs.slice(i, i + CHUNK_SIZE));
  let cursor = 0;
  async function worker(wIdx) {
    if (wIdx > 0) await new Promise((r) => setTimeout(r, wIdx * 1000));
    while (cursor < chunks.length) {
      const idx = cursor++;
      await runBatchChunk(apiKey, voiceId, chunks[idx], `${labelPrefix}-c${idx + 1}`);
    }
  }
  await Promise.all(Array.from({ length: Math.min(CONCURRENCY, chunks.length) }, (_, i) => worker(i)));
}

function stitchLessonMp3(unitId, lesson, rightsByPath = new Map(), versionTag = '') {
  const numStr = String(lesson.num).padStart(2, '0');
  const outMp3Rel = `/audio/visual_sheets/${unitId}/l${numStr}_cinema.mp3`;
  const outMp3Disk = path.join(ROOT, 'public', outMp3Rel.replace(/^\/+/, ''));
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), `hrh-qsc-${unitId}-${numStr}-`));

  try {
    const normWavs = [];
    const beatDurations = [];
    lesson.beats.forEach((b, idx) => {
      const hash = sha256_18(`${b.voiceKey}|${b.style}|${speechSourceOf(b)}`);
      const cachedWav = path.join(BEAT_WAV_CACHE_DIR, `${hash}.wav`);
      if (!fs.existsSync(cachedWav) || fs.statSync(cachedWav).size < 4000) {
        throw new Error(`Missing cached WAV for ${unitId}/${lesson.lessonId} beat ${idx + 1}: ${cachedWav}`);
      }
      const normWav = path.join(tmpDir, `norm_${idx}.wav`);
      const leadSec = Number(b.pauseBeforeSec) > 0 ? Number(b.pauseBeforeSec) : 0;
      const trailSec =
        idx === lesson.beats.length - 1
          ? Number(b.pauseAfterSec) > 0
            ? Number(b.pauseAfterSec)
            : FINAL_LINGER_SEC
          : Number(b.pauseAfterSec) > 0
            ? Number(b.pauseAfterSec)
            : BREATH_PAUSE_SEC;
      const filters = ['silenceremove=start_periods=1:start_silence=0.05:start_threshold=-45dB'];
      if (leadSec > 0) {
        const leadMs = Math.round(leadSec * 1000);
        filters.push(`adelay=${leadMs}:all=1`);
      }
      filters.push(`apad=pad_dur=${trailSec}`);
      execFileSync(
        'ffmpeg',
        [
          '-y',
          '-i',
          cachedWav,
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
      normWavs.push(normWav);
      beatDurations.push(getDurationSec(normWav));
    });

    const concatList = path.join(tmpDir, 'concat.txt');
    fs.writeFileSync(
      concatList,
      normWavs.map((p) => `file '${p.replace(/\\/g, '/')}'`).join('\n') + '\n',
      'utf8'
    );
    const rawConcatWav = path.join(tmpDir, 'raw_concat.wav');
    execFileSync(
      'ffmpeg',
      ['-y', '-f', 'concat', '-safe', '0', '-i', concatList, '-ar', '24000', '-ac', '1', rawConcatWav],
      { stdio: 'pipe' }
    );
    fs.mkdirSync(path.dirname(outMp3Disk), { recursive: true });
    execFileSync(
      'ffmpeg',
      ['-y', '-i', rawConcatWav, '-af', 'loudnorm=I=-14:TP=-1.5:LRA=11', '-codec:a', 'libmp3lame', '-ar', '24000', '-ac', '1', '-b:a', '96k', outMp3Disk],
      { stdio: 'pipe' }
    );

    const totalDur = getDurationSec(outMp3Disk);
    let cursorSec = 0;
    const compiledBeats = lesson.beats.map((b, idx) => {
      const startSec = Number(cursorSec.toFixed(2));
      const durSec = Number(beatDurations[idx].toFixed(2));
      cursorSec += beatDurations[idx];
      return {
        id: b.id || `b${idx + 1}`,
        label: b.label,
        speaker:
          b.speaker ||
          (b.voiceKey === 'male_historian'
            ? 'Historian'
            : b.voiceKey === 'rev_male_northern_gb' || b.voiceKey === 'rev_male_modern_gb'
              ? 'Presenter B'
              : b.voiceKey === 'rev_female_modern_gb' || b.voiceKey === 'rev_female_scottish_gb'
                ? 'Presenter A'
                : b.voiceKey === 'ks2_storyteller_male'
                  ? 'Explorer'
                  : b.voiceKey === 'ks2_storyteller_female'
                    ? 'Storyteller'
                    : 'Close Eye'),
        voiceKey: b.voiceKey,
        image: b.image,
        caption: b.caption,
        sourceTag: b.sourceTag || '',
        sourceMeta: enrichSourceMetaWithRights(b.image, b.sourceMeta || '', rightsByPath),
        graphicIdx: b.graphicIdx ?? idx,
        graphicPart: b.graphicPart ?? null,
        startSec,
        durSec,
        isPullBack: Boolean(b.isPullBack),
        scale: Number(b.scale ?? 1.0),
        driftScale: b.driftScale ? Number(b.driftScale) : null,
        originX: Number(b.originX ?? 50),
        originY: Number(b.originY ?? 50),
        subtitle: cleanSubtitleText(b.text),
        ...(b.midImage
          ? {
              midImage: b.midImage,
              midAtFrac: Number(b.midAtFrac ?? 0.58),
              midCaption: b.midCaption || '',
              midSourceTag: b.midSourceTag || '',
              midSourceMeta: enrichSourceMetaWithRights(b.midImage, b.midSourceMeta || '', rightsByPath),
            }
          : {}),
        ...(Array.isArray(b.compareImages) && b.compareImages.length ? { compareImages: b.compareImages } : {}),
      };
    });

    return {
      ...lesson,
      audio: versionTag ? `${outMp3Rel}?v=${versionTag}` : outMp3Rel,
      durationSec: Number(totalDur.toFixed(1)),
      beats: compiledBeats,
    };
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
}

async function compileUnit(unitId, apiKey, voiceIdMap, dryRun, strictVisuals = false, force = false) {
  const specPath = path.join(ROOT, 'data', 'quick_story_cinema', `${unitId}.json`);
  if (!fs.existsSync(specPath)) {
    throw new Error(`Cinema spec not found: ${specPath}`);
  }
  const spec = JSON.parse(fs.readFileSync(specPath, 'utf8'));
  const rightsByPath = loadRightsMap();
  validateCinemaUnitSpec(unitId, spec);
  auditVisualIntegrity(unitId, spec, rightsByPath, strictVisuals);

  fs.mkdirSync(HASH_DIR, { recursive: true });
  fs.mkdirSync(BEAT_WAV_CACHE_DIR, { recursive: true });

  const outJsonPath = path.join(ROOT, 'public', 'data', 'quick_story_cinema', `${unitId}.json`);
  const prevCompiled = fs.existsSync(outJsonPath) ? JSON.parse(fs.readFileSync(outJsonPath, 'utf8')) : null;
  const unitHashFile = path.join(HASH_DIR, `${unitId}.json`);
  const prevUnitHashes = fs.existsSync(unitHashFile) ? JSON.parse(fs.readFileSync(unitHashFile, 'utf8')) : {};

  const missingJobs = [];
  const seenHashes = new Set();

  for (const lesson of spec.lessons) {
    const numStr = String(lesson.num).padStart(2, '0');
    const outMp3Disk = path.join(ROOT, 'public', 'audio', 'visual_sheets', unitId, `l${numStr}_cinema.mp3`);
    const lessonBeatSig = lesson.beats.map((b) => beatHashKey(b)).join(',');
    const prevCompiledLesson = prevCompiled?.lessons?.find((l) => l.lessonId === lesson.lessonId);
    const hasFreshMp3 =
      fs.existsSync(outMp3Disk) &&
      fs.statSync(outMp3Disk).size > 8000 &&
      Number(prevCompiledLesson?.durationSec || 0) > 0 &&
      Math.abs(getDurationSec(outMp3Disk) - Number(prevCompiledLesson.durationSec)) <= 1.2;
    const canReuseLessonAudio =
      !force &&
      prevUnitHashes[lesson.lessonId] === lessonBeatSig &&
      prevCompiledLesson &&
      Array.isArray(prevCompiledLesson.beats) &&
      prevCompiledLesson.beats.length === lesson.beats.length &&
      hasFreshMp3;
    if (canReuseLessonAudio) continue;

    lesson.beats.forEach((b, idx) => {
      const hash = sha256_18(`${b.voiceKey}|${b.style}|${speechSourceOf(b)}`);
      const cachedWav = path.join(BEAT_WAV_CACHE_DIR, `${hash}.wav`);
      if (!fs.existsSync(cachedWav) || fs.statSync(cachedWav).size < 4000) {
        if (!seenHashes.has(hash)) {
          seenHashes.add(hash);
          missingJobs.push({
            lessonId: lesson.lessonId,
            beatIdx: idx,
            vKey: b.voiceKey,
            style: b.style,
            spokenText: expandBritishDatesForSpeech(speechSourceOf(b)),
            cachedWav,
          });
        }
      }
    });
  }

  const totalBeats = spec.lessons.reduce((s, l) => s + l.beats.length, 0);
  console.log(`🎬 [${unitId}] ${spec.lessons.length} lessons (${totalBeats} beats): ${missingJobs.length} uncached beat(s) to synthesize.`);
  if (dryRun) return 0;

  if (missingJobs.length > 0) {
    const byVoiceKey = new Map();
    for (const j of missingJobs) {
      if (!byVoiceKey.has(j.vKey)) byVoiceKey.set(j.vKey, []);
      byVoiceKey.get(j.vKey).push(j);
    }
    const entries = Array.from(byVoiceKey.entries());
    for (const [vKey] of entries) {
      if (!voiceIdMap.has(vKey)) {
        voiceIdMap.set(vKey, await ensureHouseVoiceId(apiKey, vKey));
      }
    }
    await Promise.all(
      entries.map(([vKey, jobs]) => runBatchQueue(apiKey, voiceIdMap.get(vKey), jobs, `${unitId}-${vKey}`))
    );
  }

  const nextUnitHashes = {};

  let rebuiltCount = 0;
  const compiledLessons = [];
  for (const lesson of spec.lessons) {
    const numStr = String(lesson.num).padStart(2, '0');
    const outMp3Disk = path.join(ROOT, 'public', 'audio', 'visual_sheets', unitId, `l${numStr}_cinema.mp3`);
    const lessonBeatSig = lesson.beats.map((b) => beatHashKey(b)).join(',');
    const audioVer = sha256_18(lessonBeatSig).slice(0, 8);
    const versionedAudioUrl = `/audio/visual_sheets/${unitId}/l${numStr}_cinema.mp3?v=${audioVer}`;
    nextUnitHashes[lesson.lessonId] = lessonBeatSig;

    const prevCompiledLesson = prevCompiled?.lessons?.find((l) => l.lessonId === lesson.lessonId);
    const hasFreshMp3 =
      fs.existsSync(outMp3Disk) &&
      fs.statSync(outMp3Disk).size > 8000 &&
      Number(prevCompiledLesson?.durationSec || 0) > 0 &&
      Math.abs(getDurationSec(outMp3Disk) - Number(prevCompiledLesson.durationSec)) <= 1.2;
    if (
      !force &&
      prevUnitHashes[lesson.lessonId] === lessonBeatSig &&
      prevCompiledLesson &&
      Array.isArray(prevCompiledLesson.beats) &&
      prevCompiledLesson.beats.length === lesson.beats.length &&
      hasFreshMp3
    ) {
      // Carry over non-audio metadata updates (graphics, quickCheck, cover, takeaway) with cached beat timings
      const mergedBeats = lesson.beats.map((b, idx) => {
        const base = { ...prevCompiledLesson.beats[idx] };
        delete base.midImage;
        delete base.midAtFrac;
        delete base.midCaption;
        delete base.midSourceTag;
        delete base.midSourceMeta;
        delete base.compareImages;
        return {
          ...base,
          label: b.label,
          speaker: b.speaker || base.speaker,
          image: b.image,
          caption: b.caption,
          sourceTag: b.sourceTag || '',
          sourceMeta: enrichSourceMetaWithRights(b.image, b.sourceMeta || '', rightsByPath),
          graphicIdx: b.graphicIdx ?? idx,
          graphicPart: b.graphicPart ?? null,
          isPullBack: Boolean(b.isPullBack),
          scale: Number(b.scale ?? 1.0),
          driftScale: b.driftScale ? Number(b.driftScale) : null,
          originX: Number(b.originX ?? 50),
          originY: Number(b.originY ?? 50),
          subtitle: cleanSubtitleText(b.text),
          ...(b.midImage
            ? {
                midImage: b.midImage,
                midAtFrac: Number(b.midAtFrac ?? 0.58),
                midCaption: b.midCaption || '',
                midSourceTag: b.midSourceTag || '',
                midSourceMeta: enrichSourceMetaWithRights(b.midImage, b.midSourceMeta || '', rightsByPath),
              }
            : {}),
          ...(Array.isArray(b.compareImages) && b.compareImages.length ? { compareImages: b.compareImages } : {}),
        };
      });
      compiledLessons.push({
        ...lesson,
        audio: versionedAudioUrl,
        durationSec: prevCompiledLesson.durationSec,
        beats: mergedBeats,
      });
    } else {
      compiledLessons.push(stitchLessonMp3(unitId, lesson, rightsByPath, audioVer));
      rebuiltCount++;
    }
  }

  fs.mkdirSync(path.dirname(outJsonPath), { recursive: true });
  fs.writeFileSync(
    outJsonPath,
    JSON.stringify({ unitId, version: 1, lessons: compiledLessons }, null, 2) + '\n',
    'utf8'
  );
  fs.writeFileSync(unitHashFile, JSON.stringify(nextUnitHashes, null, 2) + '\n', 'utf8');
  console.log(`✅ [${unitId}] Compiled ${compiledLessons.length} cinema lessons (${rebuiltCount} MP3 stitched/rebuilt) -> ${outJsonPath}`);
  return rebuiltCount;
}

async function main() {
  const args = process.argv.slice(2);
  const noR2 = args.includes('--no-r2');
  const dryRun = args.includes('--dry-run');
  const strictVisuals = args.includes('--strict-visuals');
  const force = args.includes('--force');
  const unitIds = args.filter((a) => !a.startsWith('-'));
  if (!unitIds.length) {
    console.error('Usage: node scripts/compile_quick_story_cinema.mjs <unit_id> [unit_id_2 ...] [--no-r2] [--dry-run] [--strict-visuals] [--force]');
    process.exit(1);
  }

  let apiKey = null;
  const voiceIdMap = new Map();
  if (!dryRun) {
    apiKey = resolveGeminiApiKey();
    if (!apiKey) throw new Error('Missing GEMINI_API_KEY.');
  }

  let totalRebuilt = 0;
  for (const unitId of unitIds) {
    totalRebuilt += await compileUnit(unitId, apiKey, voiceIdMap, dryRun, strictVisuals, force);
  }

  if (!dryRun && !noR2 && totalRebuilt > 0) {
    console.log('\n☁️  Syncing newly compiled Cinema Quick Story audio to Cloudflare R2...');
    execFileSync(process.execPath, [path.join(__dirname, 'sync_audio_to_r2.mjs')], {
      cwd: ROOT,
      stdio: 'inherit',
    });
  }
}

main().catch((err) => {
  console.error('❌ ERROR:', err.message);
  process.exit(1);
});
