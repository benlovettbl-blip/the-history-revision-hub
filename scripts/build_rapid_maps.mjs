#!/usr/bin/env node
/**
 * scripts/build_rapid_maps.mjs
 *
 * Reusable Multi-Unit 2-Pass Rapid Map Batch Compiler ("Facts -> Box-by-Box Judgement")
 *
 * Outputs per lesson:
 *   1. Web App MP3:         public/audio/rapid_recap/<unitId>/rapid_map_<lessonId>.mp3 (zero music, -14 LUFS)
 *   2. Web App Manifest:    public/data/rapid_recap/<unitId>.json (compact <35 KB, zero word bloat)
 *   3. YouTube Short MP4:   exports/youtube/<unitId>/RAPID_MAP_<lessonId>/SHORT_RAPID_MAP_<unitId>_<lessonId>.mp4
 *   4. QA Preview PNGs:     exports/youtube/<unitId>/RAPID_MAP_<lessonId>/_previews/{frame_verdict,contact_sheet}.png
 *
 * Locked Production Standards (Book-First v2 Studio Standard):
 *   - 2-Voice Studio British Audio: GCP Chirp 3: HD Orus (1.00x Pass 1) + Kore (1.00x Pass 2)
 *   - Zero Background Music, zero harsh sine ticks/clicks, zero mid-sentence chip pops
 *   - Single warm low-passed transition chord blooming in the 0.80s pause before Pass 2 Verdict
 *   - Natural study-friendly pauses (0.08s Bluetooth lead-in, 0.50s post-question, 0.42s between
 *     pillars, 0.80s pre-verdict, 0.38s between weighings, 0.50s pre-counter, 0.75s clean tail)
 *   - Beat 8 (`b8_counter`) automatically voices the printed `Or argue:` counter-argument when present
 *   - Acoustic -42 dB RMS onset/offset trimming (+0.14s safety tail -> ZERO clipped syllables)
 *   - Gentle beat pacing normalizer (nudges extreme beats gently into 128–162 WPM where needed)
 *   - Single-load local `faster-whisper` (base.en) word alignment per lesson
 *
 * Usage:
 *   node scripts/build_rapid_maps.mjs --unit=weimar_nazi_germany --all --tts=gcp_chirp3
 *   node scripts/build_rapid_maps.mjs --unit=weimar_nazi_germany --lesson=lesson_1_2 --tts=gcp_chirp3
 *   node scripts/build_rapid_maps.mjs --unit=weimar_nazi_germany --lesson=lesson_1_2 --tts=edge
 */

import fs from 'node:fs';
import path from 'node:path';
import { execFileSync, spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const VENV_PYTHON = path.join(ROOT, '.venv', 'Scripts', 'python.exe');
const FONTS_DIR = path.join(ROOT, 'scripts', 'fonts');
const CHIRP3_ALIGNER_SCRIPT = path.join(ROOT, 'scripts', 'synth_align_chirp3.py');
const GCP_PROJECT = 'gen-lang-client-0414196479';

const W = 1080;
const H = 1920;
const SAFE_L = 60;
const SAFE_R = 888;
const SAFE_W = SAFE_R - SAFE_L; // 828px
const SAFE_CX = Math.round((SAFE_L + SAFE_R) / 2); // 474px

const EDGE_VOICE = 'en-GB-RyanNeural';
const EDGE_RATE = '+0%';
const CHIRP3_FACTS_VOICE = 'en-GB-Chirp3-HD-Orus';
const CHIRP3_FACTS_RATE = 1.00;
const CHIRP3_VERDICT_VOICE = 'en-GB-Chirp3-HD-Kore';
const CHIRP3_VERDICT_RATE = 1.00;

const LEAD_IN_PAD_SEC = 0.08;
const POST_HOOK_PAD_SEC = 0.50;
const BETWEEN_PILLAR_PAD_SEC = 0.42;
const PRE_VERDICT_PAD_SEC = 0.80;
const BETWEEN_JUDGE_PAD_SEC = 0.38;
const PRE_COUNTER_PAD_SEC = 0.50;
const FINAL_AUDIO_TAIL_SEC = 0.75;
const FINAL_HOLD_SEC = 1.80;
const XFADE_SEC = 0.14;

function parseArgs(argv) {
  const out = { unit: 'weimar_nazi_germany', lesson: '', all: false, tts: 'gcp_chirp3', skipVideo: false, skipSpecGate: false };
  for (const a of argv.slice(2)) {
    if (a === '--all') out.all = true;
    else if (a === '--skip-video') out.skipVideo = true;
    else if (a === '--skip-spec-gate') out.skipSpecGate = true;
    else {
      const m = a.match(/^--([^=]+)=(.*)$/);
      if (m) out[m[1]] = m[2];
    }
  }
  return out;
}

function escXml(str = '') {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function fitFontSize(text, maxPxWidth, basePx, minPx = 14, charWidthFactor = 0.56) {
  const len = Math.max(1, String(text || '').length);
  const est = Math.floor(maxPxWidth / (len * charWidthFactor));
  return Math.max(minPx, Math.min(basePx, est));
}

function wrapLines(text, maxChars, maxLines = 2) {
  const words = String(text || '').trim().split(/\s+/).filter(Boolean);
  const lines = [];
  let cur = '';
  for (const w of words) {
    if (!cur) cur = w;
    else if ((cur + ' ' + w).length <= maxChars) cur += ' ' + w;
    else {
      lines.push(cur);
      cur = w;
      if (lines.length >= maxLines) break;
    }
  }
  if (cur && lines.length < maxLines) lines.push(cur);
  return lines;
}

function runFfmpeg(args) {
  execFileSync('ffmpeg', ['-y', '-loglevel', 'error', ...args], { stdio: 'inherit' });
}

function getDuration(mediaPath) {
  const out = execFileSync(
    'ffprobe',
    ['-v', 'error', '-show_entries', 'format=duration', '-of', 'default=noprint_wrappers=1:nokey=1', mediaPath],
    { encoding: 'utf8' }
  ).trim();
  return parseFloat(out) || 0;
}

// ---------------------------------------------------------------------------
// TTS + FAST BATCHED ALIGNMENT
// ---------------------------------------------------------------------------

function synthEdgeWithWordBoundaries(text, outWav, outJson) {
  const outMeta = outJson.replace(/\.json$/, '.meta.json');
  if (fs.existsSync(outWav) && fs.existsSync(outJson) && fs.existsSync(outMeta)) {
    try {
      const meta = JSON.parse(fs.readFileSync(outMeta, 'utf8'));
      if (meta.engine === 'edge' && meta.text === text && meta.voice === EDGE_VOICE && meta.rate === EDGE_RATE) {
        return JSON.parse(fs.readFileSync(outJson, 'utf8'));
      }
    } catch { /* re-synth */ }
  }
  const tmpMp3 = outWav.replace(/\.wav$/, '.mp3');
  const pyCode = [
    'import asyncio, json, sys, edge_tts',
    'async def run():',
    '    comm = edge_tts.Communicate(sys.argv[1], sys.argv[2], rate=sys.argv[3], boundary="WordBoundary")',
    '    words = []',
    '    with open(sys.argv[4], "wb") as f:',
    '        async for chunk in comm.stream():',
    '            if chunk["type"] == "audio": f.write(chunk["data"])',
    '            elif chunk["type"] == "WordBoundary":',
    '                words.append({"text": chunk["text"], "start": chunk["offset"]/1e7, "end": (chunk["offset"]+chunk["duration"])/1e7})',
    '    with open(sys.argv[5], "w", encoding="utf-8") as jf: json.dump(words, jf, indent=2)',
    'asyncio.run(run())',
  ].join('\n');
  execFileSync(VENV_PYTHON, ['-c', pyCode, text, EDGE_VOICE, EDGE_RATE, tmpMp3, outJson], { stdio: 'inherit' });
  runFfmpeg(['-i', tmpMp3, '-ar', '48000', '-ac', '2', '-c:a', 'pcm_s16le', outWav]);
  if (fs.existsSync(tmpMp3)) fs.unlinkSync(tmpMp3);
  fs.writeFileSync(outMeta, JSON.stringify({ engine: 'edge', text, voice: EDGE_VOICE, rate: EDGE_RATE }, null, 2), 'utf8');
  return JSON.parse(fs.readFileSync(outJson, 'utf8'));
}

function applyTtsPronunciations(text = '') {
  return String(text || '')
    .replace(/\bResolution\s+242\b/gi, 'Resolution two four two')
    .replace(/\bBecause\s+242\b/gi, 'Because two four two')
    .replace(/\bResolution\s+181\b/gi, 'Resolution one eight one')
    .replace(/\bResolution\s+338\b/gi, 'Resolution three three eight')
    .replace(/\bOslo\s+I\b/g, 'Oslo One')
    .replace(/\bOslo\s+II\b/g, 'Oslo Two')
    .replace(/\bSinai\s+I\b/g, 'Sinai One')
    .replace(/\bSinai\s+II\b/g, 'Sinai Two')
    .replace(/\bSèvres\b/gi, 'Sev-ruh')
    .replace(/\bMenachem\s+Begin\b/gi, 'Menachem Bay-gin')
    .replace(/\bBegin's\b/g, "Bay-gin's")
    .replace(/\bBegin\b/g, 'Bay-gin')
    .replace(/\bUAR\b/g, 'U A R')
    .replace(/\bPFLP\b/g, 'P F L P')
    .replace(/\b1,500\b/g, 'fifteen hundred')
    .replace(/\b1,400\b/g, 'fourteen hundred')
    // Paper 1 Medicine & Western Front pronunciations (avoid 2-letter 'Ee-'/'-ee'/'Ca-' syllables Chirp 3 spells out!)
    .replace(/\bCambrai\b/g, 'Kam-bray')
    .replace(/\bArras\b/g, 'Arr-us')
    .replace(/\bSalvarsan\s+606\b/gi, 'Salvarsan six oh six')
    .replace(/\bCarrel[–-]Dakin\b/gi, 'Carrel Daykin')
    .replace(/\bdebridement\b/gi, 'de-breed-munt')
    .replace(/\bRAMC\b/g, 'R A M C')
    .replace(/\bFANY\b/g, 'F A N Y')
    .replace(/\bCCS\b/g, 'C C S')
    .replace(/\bRAP\b/g, 'R A P')
    .replace(/\bADS\b/g, 'A D S')
    .replace(/\bBMJ\b/g, 'B M J')
    .replace(/\bNHS\b/g, 'N H S')
    .replace(/\bSydenham's\b/g, 'Sid-en-um’s')
    .replace(/\bSydenham\b/g, 'Sid-en-um')
    .replace(/\bKoch's\b/g, 'Kock’s')
    .replace(/\bKoch\b/g, 'Kock')
    .replace(/\bGalen's\b/g, 'Gay-len’s')
    .replace(/\bGalen\b/g, 'Gay-len')
    .replace(/\bGillies\b/g, 'Gil-eez')
    .replace(/\bBazalgette's\b/g, 'Baz-al-jet’s')
    .replace(/\bBazalgette\b/g, 'Baz-al-jet')
    .replace(/\bRous[–-]Turner\b/gi, 'Roose-Turner')
    .replace(/\blaissez[–-]faire\b/gi, 'less-ay fair')
    .replace(/\bQAIMNS\b/g, 'Q A I M N S')
    .replace(/\bNYDN\b/g, 'N Y D N')
    .replace(/\bBRCA1\/2\b/g, 'B R C A one and two')
    .replace(/\bPET-CT\b/g, 'pet C T')
    .replace(/\bPH\b/g, 'P H')
    .replace(/\bCT\b/g, 'C T')
    .replace(/\bMRI\b/g, 'M R I')
    .replace(/\bDNA\b/g, 'D N A')
    .replace(/\bRöntgen's\b/g, 'Roentgen’s')
    .replace(/\bRöntgen\b/g, 'Roentgen')
    .replace(/\bMalpighi\b/g, 'Mal-pee-gee')
    .replace(/\bCraiglockhart\b/g, 'Craig-lock-art')
    // Paper 2 Early Elizabethan England pronunciations (no 2-letter 'Ee-'/'-ee'/'Ca-' splits)
    .replace(/\bGravelines\b/g, 'Grav-leen')
    .replace(/\bCROATOAN\b/g, 'Croatoan')
    .replace(/\bSecotan\b/g, 'Sek-o-tan')
    // Paper 2 Anglo-Saxon & Norman England confirmed overrides (from lesson_1 pilot listen)
    .replace(/\bfyrd\b/gi, 'ferd')
    .replace(/\bthegns\b/gi, 'thanes')
    .replace(/\bthegn’s\b/gi, 'thane’s')
    .replace(/\bthegn's\b/gi, "thane's")
    .replace(/\bthegn\b/gi, 'thane')
    .replace(/\bceorls\b/gi, 'churls')
    .replace(/\bceorl’s\b/gi, 'churl’s')
    .replace(/\bceorl's\b/gi, "churl's")
    .replace(/\bceorl\b/gi, 'churl')
    .replace(/\bDomesday\b/g, 'Doomsday')
    // Paper 2 Henry VIII & his Ministers confirmed overrides (Chirp 3 misread non-000 comma & "minute book" homograph)
    .replace(/£118,840\b/g, 'one hundred and eighteen thousand eight hundred and forty pounds')
    .replace(/\bminute\s+books\b/gi, 'minit books')
    .replace(/\bminute\s+book\b/gi, 'minit book')
    .replace(/\bAske['’]s\b/g, 'Ask’s')
    .replace(/\bAske\b/g, 'Ask')
    // Paper 1 Crime & Punishment confirmed override (Chirp 3 read German W -> "Vergild" on lesson_1_1 pilot listen)
    .replace(/\bWergild\b/g, 'Were-gild')
    .replace(/\bwergild\b/g, 'were-gild')
    // Paper 1 Migrants in Britain confirmed overrides (from lesson_2, lesson_5, lesson_8, lesson_14, lesson_16 listens)
    .replace(/\bJohn\s+Kempe\b/g, 'John Kemp')
    .replace(/£104,000\b/g, 'one hundred and four thousand pounds')
    .replace(/\b4,500\b/g, 'four thousand five hundred')
    .replace(/\b18\.5\s+per\s+cent\b/gi, 'eighteen point five percent')
    .replace(/\bayahs\b/gi, 'ah-yahs')
    // Paper 1 Warfare & British Society confirmed overrides (from lesson_2, lesson_14, lesson_15, lesson_18 listens)
    .replace(/\bmurage\b/gi, 'myoor-idge')
    .replace(/\b16,500\b/g, 'sixteen thousand five hundred')
    .replace(/\b57,470\b/g, 'fifty-seven thousand four hundred and seventy')
    .replace(/\b1,300\b/g, 'one thousand three hundred')
    .replace(/\b3,500\b/g, 'three thousand five hundred')
    .replace(/\bV1\b/g, 'V one')
    .replace(/\bV2\b/g, 'V two')
    // Paper 2 Spain and the 'New World' confirmed Wave 0 & Wave 3 overrides
    .replace(/\bTordesillas\b/g, 'Tor-de-see-yas')
    .replace(/\bLa\s+Noche\s+Triste\b/gi, 'La Noh-chay Trees-tay')
    .replace(/\bmit[’']a\b/gi, 'mee-tah')
    .replace(/\bTumbes\b/g, 'Toom-bez')
    .replace(/\bcochineal\b/gi, 'cotch-in-eel')
    // Book-First v2 confirmed non-000 comma-number overrides (Chirp 3 reads "4,600" as "four six hundred")
    .replace(/\b4,600\b/g, 'four thousand six hundred')
    .replace(/\b7,400\b/g, 'seven thousand four hundred')
    .replace(/\b4,700%/g, 'four thousand seven hundred percent')
    .replace(/\b4,700\b/g, 'four thousand seven hundred')
    .replace(/\b1,100\b/g, 'eleven hundred')
    // Wave 2 Book-First v2 comma-number overrides (crime_punishment)
    .replace(/\b13,319\b/g, 'thirteen thousand three hundred and nineteen')
    .replace(/\b1,200\b/g, 'twelve hundred')
    // Wave 3 Book-First v2 comma-number overrides (ASN, American West, Henry VIII, USA)
    .replace(/\b7,500\b/g, 'seven thousand five hundred')
    .replace(/\b2,500\b/g, 'two thousand five hundred')
    .replace(/\b118,840\b/g, 'one hundred and eighteen thousand eight hundred and forty')
    .replace(/\b58,220\b/g, 'fifty-eight thousand two hundred and twenty')
    // Wave 4 Book-First v2 comma-number overrides (Richard & John, Migrants, Warfare)
    .replace(/\b2,700\b/g, 'two thousand seven hundred')
    .replace(/\b2,821\b/g, 'two thousand eight hundred and twenty-one')
    .replace(/\b12,500\b/g, 'twelve thousand five hundred')
    .replace(/\b104,000\b/g, 'one hundred and four thousand')
    // Speak "c1850" as "circa 1850" instead of spelling "C"
    .replace(/\bc(\d{4})\b/g, 'circa $1');
}

function synthChirp3Batch(rawBeats, cacheDir, tmpDir) {
  const items = rawBeats.map((rb) => {
    const ttsText = rb.ttsSpoken || applyTtsPronunciations(rb.spoken);
    const metaPath = path.join(cacheDir, `${rb.id}.words.meta.json`);
    let effectiveRate = rb.rate;
    if (fs.existsSync(metaPath) && fs.existsSync(path.join(cacheDir, `${rb.id}.raw.wav`))) {
      try {
        const meta = JSON.parse(fs.readFileSync(metaPath, 'utf8'));
        const cachedTts = meta.ttsText !== undefined ? meta.ttsText : meta.text;
        if (
          meta.engine === 'gcp_chirp3_ctc' &&
          meta.text === rb.spoken &&
          cachedTts === ttsText &&
          meta.voice === rb.voice &&
          typeof meta.rate === 'number' &&
          Math.abs(meta.rate - rb.rate) < 0.015
        ) {
          effectiveRate = meta.rate;
        }
      } catch { /* ignore */ }
    }
    return {
      id: rb.id,
      text: rb.spoken,
      ttsText,
      voice: rb.voice,
      rate: effectiveRate,
      outWav: path.join(cacheDir, `${rb.id}.raw.wav`),
      outJson: path.join(cacheDir, `${rb.id}.words.json`),
      isLoopPair: false,
    };
  });

  // Check if ALL beats are already cached — skip launching synth_align_chirp3.py (saves HF load time!)
  const uncached = items.filter((it) => {
    const mp = it.outJson.replace(/\.json$/, '.meta.json');
    if (!fs.existsSync(it.outWav) || !fs.existsSync(it.outJson) || !fs.existsSync(mp)) return true;
    try {
      const m = JSON.parse(fs.readFileSync(mp, 'utf8'));
      const cachedTts = m.ttsText !== undefined ? m.ttsText : m.text;
      return !(m.engine === 'gcp_chirp3_ctc' && m.text === it.text && cachedTts === it.ttsText && m.voice === it.voice && Math.abs(m.rate - it.rate) < 1e-4);
    } catch { return true; }
  });

  if (uncached.length > 0) {
    const manifestPath = path.join(tmpDir, 'chirp3_manifest.json');
    fs.writeFileSync(manifestPath, JSON.stringify({ projectId: GCP_PROJECT, items: uncached }, null, 2), 'utf8');
    execFileSync(VENV_PYTHON, [CHIRP3_ALIGNER_SCRIPT, manifestPath], { stdio: 'inherit' });
  } else {
    console.log(`   ⚡ All ${items.length} Chirp 3: HD beats served straight from cache ($0.00).`);
  }

  // Auto-align any beat whose Parakeet CTC returned empty or hasn't been aligned by faster-whisper yet
  const needsAlign = items.filter((it) => {
    const mp = it.outJson.replace(/\.json$/, '.meta.json');
    if (!fs.existsSync(mp)) return false;
    try {
      const m = JSON.parse(fs.readFileSync(mp, 'utf8'));
      return !m.alignedByFasterWhisper && (!m.ctcText || String(m.ctcText).trim().split(/\s+/).length < 3);
    } catch { return false; }
  });

  if (needsAlign.length > 0) {
    console.log(`   🔄 Aligning ${needsAlign.length} beat(s) locally via faster-whisper (base.en)...`);
    const fwPy = [
      'import difflib, json, os, pathlib, re, subprocess, sys, wave',
      'import numpy as np',
      'from faster_whisper import WhisperModel',
      'items = json.loads(pathlib.Path(sys.argv[1]).read_text(encoding="utf-8"))',
      'model = WhisperModel("base.en", device="cpu", compute_type="int8")',
      'def norm(s): return re.sub(r"[^a-z0-9]", "", s.lower())',
      'for it in items:',
      '    wav_p = pathlib.Path(it["outWav"])',
      '    out_j = pathlib.Path(it["outJson"])',
      '    meta_p = pathlib.Path(str(out_j).replace(".json", ".meta.json"))',
      '    meta = json.loads(meta_p.read_text(encoding="utf-8"))',
      '    tmp16 = wav_p.parent / f"_{it[\'id\']}_fw16.wav"',
      '    subprocess.run(["ffmpeg","-y","-loglevel","error","-i",str(wav_p),"-ar","16000","-ac","1","-c:a","pcm_s16le",str(tmp16)], check=True)',
      '    with wave.open(str(tmp16), "rb") as wf:',
      '        audio_np = np.frombuffer(wf.readframes(wf.getnframes()), dtype=np.int16).astype(np.float32) / 32768.0',
      '    os.unlink(tmp16)',
      '    segs, _ = model.transcribe(audio_np, word_timestamps=True, language="en")',
      '    asr = [{"text": w.word.strip(), "start": float(w.start), "end": float(w.end)} for seg in segs for w in (seg.words or [])]',
      '    disp = [t for t in meta["text"].split() if not re.fullmatch(r"[—–\\-]+", t)]',
      '    dn, an = [norm(t) for t in disp], [norm(w["text"]) for w in asr]',
      '    sm = difflib.SequenceMatcher(None, dn, an, autojunk=False)',
      '    mapped = [None] * len(disp)',
      '    for tag, i1, i2, j1, j2 in sm.get_opcodes():',
      '        if tag == "equal":',
      '            for k in range(i2 - i1):',
      '                mapped[i1 + k] = {"text": disp[i1 + k], "start": asr[j1 + k]["start"], "end": asr[j1 + k]["end"]}',
      '        elif tag == "replace" and (j2 - j1) > 0:',
      '            t0, t1 = asr[j1]["start"], asr[j2 - 1]["end"]',
      '            n = i2 - i1',
      '            for k in range(n):',
      '                mapped[i1 + k] = {"text": disp[i1 + k], "start": t0 + (t1 - t0) * k / n, "end": t0 + (t1 - t0) * (k + 1) / n}',
      '    dur = asr[-1]["end"] if asr else 4.0',
      '    for i in range(len(mapped)):',
      '        if mapped[i] is None:',
      '            prev_e = mapped[i - 1]["end"] if i > 0 and mapped[i - 1] else 0.0',
      '            nxt_s = next((mapped[j]["start"] for j in range(i + 1, len(mapped)) if mapped[j]), dur)',
      '            mapped[i] = {"text": disp[i], "start": prev_e, "end": max(prev_e + 0.06, min(nxt_s, prev_e + 0.35))}',
      '    for w in mapped:',
      '        w["text"] = re.sub(r"^[,.:;!?]+|[,.:;!?]+$", "", w["text"]).strip() or w["text"]',
      '        w["start"] = round(w["start"], 4)',
      '        w["end"] = round(max(w["start"] + 0.04, w["end"]), 4)',
      '    out_j.write_text(json.dumps(mapped, indent=2), encoding="utf-8")',
      '    meta["alignedByFasterWhisper"] = True',
      '    meta["fwText"] = " ".join(w["text"] for w in asr)',
      '    meta_p.write_text(json.dumps(meta, indent=2), encoding="utf-8")',
      '    print(f"      ✓ fw {it[\'id\']} -> {len(mapped)}w | ASR=\\"{meta[\'fwText\']}\\"")',
    ].join('\n');
    const fwManifest = path.join(tmpDir, 'fw_align_items.json');
    fs.writeFileSync(fwManifest, JSON.stringify(needsAlign, null, 2), 'utf8');
    execFileSync(VENV_PYTHON, ['-c', fwPy, fwManifest], { stdio: 'inherit' });
  }
}

function detectAcousticSpeechBounds(wavPath) {
  const pyCode = [
    'import json, sys, wave, numpy as np',
    'with wave.open(sys.argv[1], "rb") as wf:',
    '    sr, ch, n = wf.getframerate(), wf.getnchannels(), wf.getnframes()',
    '    pcm = np.frombuffer(wf.readframes(n), dtype=np.int16).astype(np.float32)',
    'if ch > 1: pcm = pcm.reshape(-1, ch).mean(axis=1)',
    'raw_dur = len(pcm) / sr',
    'hop = max(1, int(0.01 * sr))',
    'nf = max(1, len(pcm) // hop)',
    'rms = np.sqrt(np.mean(pcm[:nf*hop].reshape(nf, hop)**2, axis=1))',
    'thresh = max(32768.0 * (10 ** (-42.0 / 20.0)), 0.015 * float(np.max(rms)))',
    'idx = np.where(rms > thresh)[0]',
    'onset = float(idx[0] * 0.01) if len(idx) else 0.0',
    'offset = float((idx[-1] + 1) * 0.01) if len(idx) else raw_dur',
    'print(json.dumps({"rawDur": raw_dur, "onset": onset, "offset": offset}))',
  ].join('\n');
  const out = execFileSync(VENV_PYTHON, ['-c', pyCode, wavPath], { encoding: 'utf8' }).trim();
  return JSON.parse(out);
}

function trimBeatAudio(rawWav, words, outWav, padEndSec = BETWEEN_PILLAR_PAD_SEC, targetRate = 1.0, cachedRate = 1.0, spokenText = '', leadPadSec = 0) {
  const { rawDur, onset, offset } = detectAcousticSpeechBounds(rawWav);
  const firstStart = Math.max(0, onset - 0.03);
  const lastEnd = Math.min(rawDur, offset + 0.14);
  const rawClipDur = Math.max(0.4, lastEnd - firstStart);

  // Start with compensating tempo only if reusing a slightly slower cache
  let tempo = cachedRate > 0 && cachedRate < targetRate - 0.02 ? Math.min(1.07, targetRate / cachedRate) : 1.0;

  // Even Beat Pacing Guard (Book-First v2): keep short hooks/lines at pure 1.00x; gently nudge long beats (128–162 WPM, max +-7%)
  const wc = String(spokenText || '').trim().split(/\s+/).filter(Boolean).length;
  if (wc >= 11) {
    const estWpm = (wc / (rawClipDur / tempo)) * 60;
    if (estWpm > 168) {
      tempo = Math.max(0.93, tempo * (162 / estWpm));
    } else if (estWpm < 122) {
      tempo = Math.min(1.07, tempo * (128 / estWpm));
    }
  }
  const scaledDur = rawClipDur / tempo;
  const leadMs = Math.max(0, Math.round(leadPadSec * 1000));
  const leadSec = leadMs / 1000;

  const trimmedWords = words.map((w) => {
    const st = leadSec + Math.max(0, Math.min(Math.max(0, scaledDur - 0.04), (w.start - firstStart) / tempo));
    const en = leadSec + Math.min(scaledDur, Math.max(st - leadSec + 0.04, (w.end - firstStart) / tempo));
    return { text: w.text, start: st, end: en };
  });

  const filters = [
    `atrim=start=${firstStart.toFixed(4)}:end=${lastEnd.toFixed(4)}`,
    'asetpts=PTS-STARTPTS',
    'aformat=sample_fmts=fltp:sample_rates=48000:channel_layouts=stereo',
    'afade=t=in:st=0:d=0.012',
    `afade=t=out:st=${Math.max(0, rawClipDur - 0.025).toFixed(4)}:d=0.025`,
  ];
  if (Math.abs(tempo - 1.0) > 0.008) {
    filters.push(`atempo=${tempo.toFixed(4)}`);
  }
  if (leadMs > 0) {
    filters.push(`adelay=${leadMs}|${leadMs}`);
  }
  filters.push(`apad=pad_dur=${padEndSec.toFixed(3)}`);

  runFfmpeg(['-i', rawWav, '-af', filters.join(','), '-ar', '48000', '-ac', '2', '-c:a', 'pcm_s16le', outWav]);
  return { dur: getDuration(outWav), voiceEnd: leadSec + scaledDur, words: trimmedWords, tempo };
}

// ---------------------------------------------------------------------------
// LIBASS KINETIC KARAOKE CAPTIONS (Zone C: X=474, Y=1232)
// ---------------------------------------------------------------------------

function fmtAssTime(sec) {
  const cs = Math.max(0, Math.round(sec * 100));
  const h = Math.floor(cs / 360000);
  const m = Math.floor((cs % 360000) / 6000);
  const s = Math.floor((cs % 6000) / 100);
  const rem = cs % 100;
  return `${h}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}.${String(rem).padStart(2, '0')}`;
}

const DANGLING_WORDS = /^(TO|AND|OR|OF|FOR|IN|ON|AT|A|AN|THE|HIS|HER|ITS|WAS|IS|AS|BY)$/i;

function expandTimedTokens(words) {
  const out = [];
  for (const w of words) {
    const parts = String(w.text || '').trim().split(/\s+/).filter(Boolean);
    if (parts.length <= 1) {
      if (parts.length === 1) out.push({ text: parts[0], start: w.start, end: w.end });
      continue;
    }
    const span = Math.max(0.08, w.end - w.start);
    const totalChars = parts.reduce((s, p) => s + p.length, 0) || parts.length;
    let cur = w.start;
    for (let i = 0; i < parts.length; i++) {
      const share = (parts[i].length / totalChars) * span;
      const en = i === parts.length - 1 ? w.end : cur + share;
      out.push({ text: parts[i], start: cur, end: Math.max(cur + 0.04, en) });
      cur = en;
    }
  }
  return out;
}

function attachPunctuation(words, spokenText) {
  const flat = expandTimedTokens(words);
  const spokenTokens = String(spokenText || '').trim().split(/\s+/).filter(Boolean);
  let si = 0;
  return flat.map((w) => {
    const cleanW = w.text.toLowerCase().replace(/[^a-z0-9]/g, '');
    let breakAfter = /[.!?,;:—–]$/.test(w.text);
    for (let k = si; k < Math.min(spokenTokens.length, si + 3); k++) {
      const tok = spokenTokens[k];
      const cleanT = tok.toLowerCase().replace(/[^a-z0-9]/g, '');
      if (cleanT === cleanW || (cleanW && cleanT.length > 0 && cleanT.includes(cleanW))) {
        if (/[.!?,;:—–]$/.test(tok)) breakAfter = true;
        si = k + 1;
        break;
      }
    }
    return { ...w, breakAfter };
  });
}

function chunkWords(words, spokenText = '', maxWords = 4, maxChars = 25) {
  const annotated = attachPunctuation(words, spokenText);
  const chunks = [];
  let cur = [];
  let curLen = 0;
  for (let i = 0; i < annotated.length; i++) {
    const w = annotated[i];
    const clean = w.text.trim();
    if (!clean) continue;
    if (/^[—–\-.,;:!?]+$/.test(clean)) {
      if (cur.length >= 1) { chunks.push(cur); cur = []; curLen = 0; }
      continue;
    }
    const nextLen = cur.length ? curLen + 1 + clean.length : clean.length;
    if (cur.length >= maxWords || (cur.length >= 2 && nextLen > maxChars)) {
      chunks.push(cur);
      cur = [w];
      curLen = clean.length;
    } else {
      cur.push(w);
      curLen = nextLen;
    }
    if (w.breakAfter && cur.length >= 1) {
      chunks.push(cur);
      cur = [];
      curLen = 0;
    }
  }
  if (cur.length) chunks.push(cur);
  for (let i = 0; i < chunks.length - 1; i++) {
    const c = chunks[i];
    const last = c[c.length - 1];
    if (!last.breakAfter && c.length >= 3 && DANGLING_WORDS.test(last.text.replace(/[^\w]/g, ''))) {
      chunks[i + 1].unshift(c.pop());
    }
  }
  return chunks.filter((c) => c.length > 0);
}

function buildAssScript(title, timeline) {
  const header = `[Script Info]
Title: ${title}
ScriptType: v4.00+
PlayResX: ${W}
PlayResY: ${H}
ScaledBorderAndShadow: yes
WrapStyle: 2

[V4+ Styles]
Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding
Style: RapidKinetic,Montserrat ExtraBold,54,&H00FFFFFF,&H0034C9FC,&H0020120B,&H80000000,-1,0,0,0,100,100,1.0,0,1,5,3,5,40,40,40,1

[Events]
Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text
`;
  const lines = [];
  for (const bt of timeline) {
    const chunks = chunkWords(bt.words, bt.spoken, 4, 25);
    for (let ci = 0; ci < chunks.length; ci++) {
      const ch = chunks[ci];
      const nextChunkStart = ci + 1 < chunks.length ? bt.start + chunks[ci + 1][0].start : bt.start + bt.voiceEnd + 0.08;
      for (let wi = 0; wi < ch.length; wi++) {
        const w = ch[wi];
        const evStart = bt.start + w.start;
        const evEnd =
          wi + 1 < ch.length
            ? bt.start + ch[wi + 1].start
            : Math.min(nextChunkStart, Math.max(bt.start + w.end + 0.1, evStart + 0.14));
        if (evEnd <= evStart + 0.02) continue;
        const rendered = ch
          .map((item, idx) => {
            const up = item.text.toUpperCase().replace(/[{}]/g, '');
            return idx === wi
              ? `{\\c&H0034C9FC&\\fscx108\\fscy108}${up}{\\c&H00FFFFFF&\\fscx100\\fscy100}`
              : up;
          })
          .join(' ');
        lines.push(`Dialogue: 0,${fmtAssTime(evStart)},${fmtAssTime(evEnd)},RapidKinetic,,0,0,0,,{\\an5\\pos(${SAFE_CX},1232)}${rendered}`);
      }
    }
  }
  return header + lines.join('\n') + '\n';
}

// ---------------------------------------------------------------------------
// 2-PASS 4-ROW CARD MIND-MAP SVG GENERATOR
// ---------------------------------------------------------------------------

function buildGridBgSvg() {
  const lines = [];
  for (let x = 0; x <= W; x += 60) lines.push(`<line x1="${x}" y1="0" x2="${x}" y2="${H}" stroke="#1E293B" stroke-opacity="0.34" stroke-width="1"/>`);
  for (let y = 0; y <= H; y += 60) lines.push(`<line x1="0" y1="${y}" x2="${W}" y2="${y}" stroke="#1E293B" stroke-opacity="0.34" stroke-width="1"/>`);
  return lines.join('\n    ');
}

function buildFactChipsSvg(chips, xStart, yTop, maxRowW, accentHex, visibleCount = 3, highlightLast = false) {
  const list = Array.isArray(chips) ? chips.filter(Boolean).slice(0, 3) : [];
  if (!list.length) return '';
  const gap = 8;
  let fontSize = 16, charW = 8.9, padX = 20;
  const measure = (cw, px) => list.map((txt) => Math.round(String(txt).length * cw + px));
  let widths = measure(charW, padX);
  let totalW = widths.reduce((s, w) => s + w, 0) + gap * (list.length - 1);
  if (totalW > maxRowW) { fontSize = 15; charW = 8.2; padX = 16; widths = measure(charW, padX); totalW = widths.reduce((s, w) => s + w, 0) + gap * (list.length - 1); }
  if (totalW > maxRowW) { const scale = (maxRowW - gap * (list.length - 1)) / widths.reduce((s, w) => s + w, 0); widths = widths.map((w) => Math.floor(w * scale)); }
  let cx = xStart;
  return list.map((txt, i) => {
    const cw = widths[i];
    const shown = i < visibleCount;
    const isNewest = highlightLast && shown && i === visibleCount - 1;
    const svg = shown
      ? `<rect x="${cx}" y="${yTop}" width="${cw}" height="28" rx="14" fill="${isNewest ? '#17284A' : '#0B1220'}" fill-opacity="${isNewest ? '0.98' : '0.90'}" stroke="${isNewest ? '#FFFFFF' : accentHex}" stroke-opacity="${isNewest ? '0.95' : '0.72'}" stroke-width="${isNewest ? '2.0' : '1.4'}"/>
         <text x="${Math.round(cx + cw / 2)}" y="${yTop + 19}" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-size="${fontSize}" font-weight="${isNewest ? '800' : '700'}" fill="${isNewest ? '#FFFFFF' : '#F1F5F9'}">${escXml(txt)}</text>`
      : `<rect x="${cx}" y="${yTop}" width="${cw}" height="28" rx="14" fill="#0B1220" fill-opacity="0.28" stroke="#334155" stroke-opacity="0.50" stroke-width="1.2" stroke-dasharray="4 4"/>`;
    cx += cw + gap;
    return svg;
  }).join('');
}

function getLensFooterLabels(lens, lesson = null) {
  switch (String(lens || '').toLowerCase()) {
    case 'narrative':
      return {
        normalTag: 'LINK →',
        normalOffset: 88,
        winTag: '★ TURNING POINT →',
        winOffset: 196,
        winPill: '★ TURNING POINT',
        winPillW: 186,
      };
    case 'consequence':
      return {
        normalTag: 'IMPACT →',
        normalOffset: 108,
        winTag: '★ KEY IMPACT →',
        winOffset: 168,
        winPill: '★ KEY IMPACT',
        winPillW: 162,
      };
    case 'importance':
      return {
        normalTag: 'SHIFT →',
        normalOffset: 98,
        winTag: '★ BIGGEST SHIFT →',
        winOffset: 196,
        winPill: '★ BIGGEST SHIFT',
        winPillW: 186,
      };
    case 'change_continuity':
      if (/\bcontinuity\b/i.test(String(lesson?.judgement?.headline || ''))) {
        return {
          normalTag: 'CHANGE →',
          normalOffset: 112,
          winTag: '★ CONTINUITY →',
          winOffset: 178,
          winPill: '★ MAIN CONTINUITY',
          winPillW: 204,
        };
      }
      return {
        normalTag: 'CHANGE →',
        normalOffset: 112,
        winTag: '★ BIGGEST SHIFT →',
        winOffset: 196,
        winPill: '★ BIGGEST SHIFT',
        winPillW: 186,
      };
    case 'features':
      return {
        normalTag: 'FEATURE →',
        normalOffset: 118,
        winTag: '★ BIGGEST CHALLENGE →',
        winOffset: 238,
        winPill: '★ BIGGEST CHALLENGE',
        winPillW: 222,
      };
    default:
      return {
        normalTag: 'ROLE →',
        normalOffset: 88,
        winTag: '★ DECISIVE →',
        winOffset: 138,
        winPill: '★ DECISIVE FACTOR',
        winPillW: 198,
      };
  }
}

function resolveShortFooterTag(lens, lesson, node, isWin) {
  const labels = getLensFooterLabels(lens, lesson);
  if (isWin) return { tag: labels.winTag, offset: labels.winOffset };
  if (String(lens || '').toLowerCase() === 'change_continuity') {
    const tag = String(node?.tag || '');
    if (/\bcontinuity\b/i.test(tag)) return { tag: 'CONTINUITY →', offset: 162 };
    if (/\bbefore\b/i.test(tag)) return { tag: 'BEFORE →', offset: 112 };
    if (/\b(limits?|backlash|resistance|errors?|strain)\b/i.test(tag)) return { tag: 'LIMIT →', offset: 98 };
    return { tag: 'CHANGE →', offset: 112 };
  }
  return { tag: labels.normalTag, offset: labels.normalOffset };
}

function buildMindMapStageSvg(lesson, stageIdx, activeChipsShown = 3) {
  const lensLabels = getLensFooterLabels(lesson.lens, lesson);
  const cardX = 68, cardW = 812, rootY = 338, rootH = 100;
  const qRaw = String(lesson.hookQuestion || '');
  const qLines = qRaw.length > 28 ? wrapLines(qRaw, 28, 2) : [qRaw];
  const longestQ = qLines.reduce((a, b) => (a.length >= b.length ? a : b), '');
  const qFont = fitFontSize(longestQ, cardW - 68, qLines.length === 1 ? 36 : 32, 24, 0.56);
  const qLineH = Math.round(qFont * 1.18);
  const qStartY = qLines.length === 1
    ? rootY + Math.round(rootH / 2 + qFont * 0.34)
    : rootY + Math.round(rootH / 2 - (qLineH * (qLines.length - 1)) / 2 + qFont * 0.32);

  const badgeText = `RAPID MAP  •  ${String(lesson.lensLabel || '3 CAUSES + VERDICT').toUpperCase()}`;
  const badgeW = Math.min(cardW, Math.max(440, Math.round(badgeText.length * 13.0 + 48)));
  const badgeX = Math.round(SAFE_CX - badgeW / 2);

  const nodeX = 138, nodeW = 742, nodeH = 162, nodeYs = [454, 628, 802], spineX = 96;
  const winIdx = typeof lesson.judgement?.winningNodeIndex === 'number' ? lesson.judgement.winningNodeIndex : -1;

  const nodesSvg = [];
  if (stageIdx === 0) {
    nodeYs.forEach((ny, idx) => {
      const cy = ny + nodeH / 2;
      nodesSvg.push(`<g opacity="0.40">
        <line x1="${spineX}" y1="${idx === 0 ? rootY + rootH : nodeYs[idx - 1] + nodeH / 2}" x2="${spineX}" y2="${cy}" stroke="#475569" stroke-width="3" stroke-dasharray="8 8"/>
        <circle cx="${spineX}" cy="${cy}" r="21" fill="#0F172A" stroke="#475569" stroke-width="2.5"/>
        <text x="${spineX}" y="${cy + 8}" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-size="22" font-weight="800" fill="#94A3B8">${idx + 1}</text>
        <rect x="${nodeX}" y="${ny}" width="${nodeW}" height="${nodeH}" rx="18" fill="#0F172A" fill-opacity="0.55" stroke="#334155" stroke-width="2" stroke-dasharray="10 8"/>
        <text x="${nodeX + 32}" y="${cy + 8}" font-family="Segoe UI, Arial, sans-serif" font-size="22" font-weight="700" letter-spacing="2" fill="#64748B">POINT ${idx + 1} REVEALING...</text>
      </g>`);
    });
  } else {
    lesson.nodes.forEach((n, idx) => {
      const ny = nodeYs[idx], cy = ny + nodeH / 2;
      if (stageIdx < idx + 1) {
        nodesSvg.push(`<g opacity="0.28">
          <line x1="${spineX}" y1="${ny - 12}" x2="${spineX}" y2="${cy}" stroke="#475569" stroke-width="3" stroke-dasharray="6 8"/>
          <circle cx="${spineX}" cy="${cy}" r="20" fill="#0F172A" stroke="#475569" stroke-width="2"/>
          <text x="${spineX}" y="${cy + 7}" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-size="21" font-weight="700" fill="#64748B">${idx + 1}</text>
          <rect x="${nodeX}" y="${ny}" width="${nodeW}" height="${nodeH}" rx="18" fill="#0F172A" fill-opacity="0.45" stroke="#334155" stroke-width="2" stroke-dasharray="8 8"/>
        </g>`);
        return;
      }

      const isPass1Active = stageIdx === idx + 1;
      const isPass2Active = stageIdx === 5 + idx;
      const isStamped = stageIdx >= 5 + idx;
      const isWinFinal = stageIdx >= 7 && idx === winIdx;
      const isWinLit = isPass2Active && idx === winIdx;
      const isEmerald = isWinFinal || isWinLit;

      let op = '0.84';
      if (isPass1Active || isPass2Active || isWinFinal) op = '1';
      else if (stageIdx >= 5 && stageIdx < 7) op = isStamped ? '0.78' : '0.52';
      else if (stageIdx >= 7) op = '0.76';
      else if (stageIdx === 4) op = '0.88';

      const strokeColor = isEmerald ? '#34D399' : isPass2Active ? '#FBBF24' : n.color;
      const strokeW = isPass1Active || isPass2Active || isEmerald ? '3.8' : '2';
      const fillHex = isEmerald ? '#063B2D' : isPass1Active || isPass2Active ? '#14223D' : '#101B30';
      const headFont = fitFontSize(n.headline, nodeW - 52, 28, 21, 0.56);
      const lineFromY = idx === 0 ? rootY + rootH : nodeYs[idx - 1] + nodeH / 2 + 21;
      const visChips = isPass1Active ? activeChipsShown : 3;
      const chipsMarkup = buildFactChipsSvg(n.chips || [], nodeX + 24, ny + 72, nodeW - 44, strokeColor, visChips, isPass1Active);

      const winnerPill = isEmerald
        ? `<rect x="${nodeX + nodeW - lensLabels.winPillW - 18}" y="${ny + 9}" width="${lensLabels.winPillW}" height="24" rx="12" fill="#10B981"/>
           <text x="${nodeX + nodeW - 18 - Math.round(lensLabels.winPillW / 2)}" y="${ny + 26}" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-size="13" font-weight="900" letter-spacing="0.9" fill="#052E16">${escXml(lensLabels.winPill)}</text>`
        : '';

      const bx = nodeX + 16, bw = nodeW - 32, by = ny + 112, bh = 38;
      let footerBarSvg;
      if (isStamped && n.judgementLine) {
        const isWinBox = idx === winIdx;
        const barFill = isWinBox ? '#052E16' : '#1B263B';
        const barStroke = isWinBox ? '#34D399' : '#F59E0B';
        const resolved = resolveShortFooterTag(lesson.lens, lesson, n, isWinBox);
        const roleTag = resolved.tag;
        const roleColor = isWinBox ? '#34D399' : '#FBBF24';
        const lineX = bx + resolved.offset;
        const availW = bx + bw - lineX - 14;
        const jFont = fitFontSize(n.judgementLine, availW, 19, 14, 0.52);
        footerBarSvg = `
        <rect x="${bx}" y="${by}" width="${bw}" height="${bh}" rx="10" fill="${barFill}" stroke="${barStroke}" stroke-width="${isWinBox ? '2.2' : '1.6'}"/>
        <text x="${bx + 14}" y="${by + 25}" font-family="Segoe UI, Arial, sans-serif" font-size="14" font-weight="900" letter-spacing="0.7" fill="${roleColor}">${escXml(roleTag)}</text>
        <text x="${lineX}" y="${by + 25}" font-family="Segoe UI, Arial, sans-serif" font-size="${jFont}" font-weight="${isWinBox ? '800' : '700'}" fill="${isWinBox ? '#FFFFFF' : '#F8FAFC'}">${escXml(n.judgementLine)}</text>`;
      } else {
        footerBarSvg = `
        <rect x="${bx}" y="${by}" width="${bw}" height="${bh}" rx="10" fill="#080E1A" fill-opacity="0.65" stroke="#1E293B" stroke-width="1.2" stroke-dasharray="6 5"/>
        <text x="${bx + 16}" y="${by + 24}" font-family="Segoe UI, Arial, sans-serif" font-size="13" font-weight="700" letter-spacing="1.2" fill="#475569">VERDICT COMING UP</text>`;
      }

      nodesSvg.push(`<g opacity="${op}">
        <line x1="${spineX}" y1="${lineFromY}" x2="${spineX}" y2="${cy}" stroke="${strokeColor}" stroke-width="4.5"/>
        <line x1="${spineX + 21}" y1="${cy}" x2="${nodeX}" y2="${cy}" stroke="${strokeColor}" stroke-width="4"/>
        ${isPass1Active || isPass2Active || isEmerald ? `<circle cx="${spineX}" cy="${cy}" r="28" fill="${strokeColor}" fill-opacity="0.24"/>` : ''}
        <circle cx="${spineX}" cy="${cy}" r="21" fill="${strokeColor}" stroke="#0B1220" stroke-width="3"/>
        <text x="${spineX}" y="${cy + 8}" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-size="24" font-weight="900" fill="#0B1220">${idx + 1}</text>
        ${isPass1Active || isPass2Active || isEmerald ? `<rect x="${nodeX - 4}" y="${ny - 4}" width="${nodeW + 8}" height="${nodeH + 8}" rx="21" fill="none" stroke="${strokeColor}" stroke-opacity="0.30" stroke-width="5"/>` : ''}
        <rect x="${nodeX}" y="${ny}" width="${nodeW}" height="${nodeH}" rx="18" fill="${fillHex}" stroke="${strokeColor}" stroke-width="${strokeW}"/>
        <rect x="${nodeX}" y="${ny + 16}" width="7" height="${nodeH - 32}" rx="3.5" fill="${strokeColor}"/>
        <text x="${nodeX + 24}" y="${ny + 27}" font-family="Segoe UI, Arial, sans-serif" font-size="16" font-weight="800" letter-spacing="1.5" fill="${isEmerald ? '#34D399' : n.color}">${escXml(String(n.tag || '').toUpperCase())}</text>
        ${winnerPill}
        <text x="${nodeX + 24}" y="${ny + 58}" font-family="Segoe UI, Arial, sans-serif" font-size="${headFont}" font-weight="800" fill="#F8FAFC">${escXml(n.headline)}</text>
        ${chipsMarkup}
        ${footerBarSvg}
      </g>`);
    });
  }

  let verdictSvg = '', zoneDCueSvg = '';
  if (stageIdx >= 4) {
    const vy = 980, vh = 134;
    const vBadge = String(lesson.judgement.badge || 'VERDICT • KEY FACTOR').toUpperCase();
    const vHeadFont = fitFontSize(lesson.judgement.headline, cardW - 68, 34, 22, 0.56);
    const vSubFont = fitFontSize(lesson.judgement.sub, cardW - 68, 21, 16, 0.52);
    const vPillW = Math.min(cardW - 56, Math.round(vBadge.length * 11.8 + 46));
    const vPillX = cardX + 24;
    verdictSvg = `<g>
      <path d="M ${spineX} ${802 + nodeH / 2 + 21} L ${spineX} ${vy} L ${cardX + 90} ${vy}" fill="none" stroke="#10B981" stroke-width="5"/>
      <rect x="${cardX - 3}" y="${vy - 3}" width="${cardW + 6}" height="${vh + 6}" rx="21" fill="none" stroke="#10B981" stroke-opacity="0.32" stroke-width="6"/>
      <rect x="${cardX}" y="${vy}" width="${cardW}" height="${vh}" rx="18" fill="#064E3B" stroke="#34D399" stroke-width="3.5"/>
      <rect x="${vPillX}" y="${vy + 14}" width="${vPillW}" height="28" rx="14" fill="#10B981"/>
      <text x="${Math.round(vPillX + vPillW / 2)}" y="${vy + 33}" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-size="15" font-weight="900" letter-spacing="1.2" fill="#052E16">${escXml(vBadge)}</text>
      <text x="${cardX + 24}" y="${vy + 82}" font-family="Segoe UI, Arial, sans-serif" font-size="${vHeadFont}" font-weight="900" fill="#FFFFFF">${escXml(lesson.judgement.headline)}</text>
      <text x="${cardX + 24}" y="${vy + 114}" font-family="Segoe UI, Arial, sans-serif" font-size="${vSubFont}" font-weight="600" fill="#A7F3D0">${escXml(lesson.judgement.sub)}</text>
    </g>`;
    const cueW = cardW - 60, cueX = Math.round(SAFE_CX - cueW / 2);
    zoneDCueSvg = `<g>
      <rect x="${cueX}" y="1352" width="${cueW}" height="44" rx="22" fill="#FCC934" stroke="#0B1220" stroke-width="2.5"/>
      <text x="${SAFE_CX}" y="1382" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-size="21" font-weight="900" letter-spacing="1.0" fill="#0B1220">FULL LESSON &amp; FREE QUIZZES  •  HISTORYSTEP</text>
    </g>`;
  } else {
    const barFillW = Math.round(cardW * ((stageIdx + 1) / 8));
    verdictSvg = `<g opacity="0.88">
      <rect x="${cardX}" y="998" width="${cardW}" height="10" rx="5" fill="#1E293B"/>
      <rect x="${cardX}" y="998" width="${barFillW}" height="10" rx="5" fill="#FCC934"/>
      <text x="${cardX}" y="1036" font-family="Segoe UI, Arial, sans-serif" font-size="18" font-weight="700" letter-spacing="1.5" fill="#94A3B8">STEP 1: KEY FACTS  •  STEP 2: WEIGH &amp; VERDICT</text>
    </g>`;
  }

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">
    <defs>
      <radialGradient id="topGlow" cx="44%" cy="20%" r="55%">
        <stop offset="0%" stop-color="#1E3A8A" stop-opacity="0.48"/>
        <stop offset="65%" stop-color="#0B1220" stop-opacity="0.95"/>
        <stop offset="100%" stop-color="#070B14" stop-opacity="1"/>
      </radialGradient>
      <linearGradient id="rootGrad" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#162447"/>
        <stop offset="100%" stop-color="#0F172A"/>
      </linearGradient>
    </defs>
    <rect x="0" y="0" width="${W}" height="${H}" fill="#070B14"/>
    <rect x="0" y="0" width="${W}" height="${H}" fill="url(#topGlow)"/>
    ${buildGridBgSvg()}
    <g>
      <rect x="${badgeX}" y="288" width="${badgeW}" height="40" rx="20" fill="#0F172A" stroke="#FCC934" stroke-width="2.5"/>
      <text x="${SAFE_CX}" y="315" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-size="18" font-weight="800" letter-spacing="1.4" fill="#FCC934">${escXml(badgeText)}</text>
    </g>
    <g>
      <rect x="${cardX}" y="${rootY}" width="${cardW}" height="${rootH}" rx="18" fill="url(#rootGrad)" stroke="#FCC934" stroke-width="3.2"/>
      ${qLines.map((ln, idx) => `<text x="${SAFE_CX}" y="${qStartY + idx * qLineH}" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-size="${qFont}" font-weight="900" fill="#FFFFFF">${escXml(ln)}</text>`).join('\n      ')}
    </g>
    ${nodesSvg.join('\n    ')}
    ${verdictSvg}
    <rect x="${SAFE_L}" y="1156" width="${SAFE_W}" height="156" rx="18" fill="#070B14" fill-opacity="0.52"/>
    ${zoneDCueSvg}
  </svg>`;
}

function buildSfxBank(tmpDir) {
  // Book-First v2: single warm, soft low-passed harmonic transition chord for Pass 1 -> Pass 2 only.
  // Zero harsh raw sine ticks/clicks and zero mid-sentence chip pops.
  const sfx = {
    verdictWarm: path.join(tmpDir, 'sfx_verdict_warm.wav'),
  };
  runFfmpeg([
    '-f', 'lavfi', '-i', 'anullsrc=channel_layout=stereo:sample_rate=48000',
    '-filter_complex',
    'sine=f=293.66:d=0.46,volume=0.055,afade=t=in:ss=0:d=0.018,afade=t=out:st=0.10:d=0.36[c1];' +
      'sine=f=440.00:d=0.48,volume=0.045,adelay=45|45,afade=t=in:ss=0:d=0.018,afade=t=out:st=0.10:d=0.38[c2];' +
      'sine=f=587.33:d=0.42,volume=0.025,adelay=90|90,afade=t=in:ss=0:d=0.018,afade=t=out:st=0.08:d=0.34[c3];' +
      '[0:a][c1][c2][c3]amix=inputs=4:duration=first:normalize=0,lowpass=f=1600,aformat=sample_fmts=fltp:sample_rates=48000:channel_layouts=stereo',
    '-t', '0.54', sfx.verdictWarm,
  ]);
  return sfx;
}

function twoPassLoudnorm(inWav, outWav) {
  const p1 = spawnSync('ffmpeg', ['-y', '-i', inWav, '-af', 'loudnorm=I=-14:TP=-1.5:LRA=7:print_format=json', '-f', 'null', '-'], { encoding: 'utf8' });
  const m = (p1.stderr || '').match(/\{[\s\S]*"input_i"[\s\S]*\}/);
  if (!m) throw new Error(`loudnorm Pass 1 JSON parse failed:\n${(p1.stderr || '').slice(-400)}`);
  const ln = JSON.parse(m[0]);
  const af = `loudnorm=I=-14:TP=-1.5:LRA=7:measured_I=${ln.input_i}:measured_TP=${ln.input_tp}:measured_LRA=${ln.input_lra}:measured_thresh=${ln.input_thresh}:offset=${ln.target_offset}:linear=true`;
  runFfmpeg(['-i', inWav, '-af', af, '-ar', '48000', '-ac', '2', '-c:a', 'pcm_s16le', outWav]);
  return ln;
}

// ---------------------------------------------------------------------------
// PER-LESSON COMPILER
// ---------------------------------------------------------------------------

async function compileLesson(unitData, lesson, ttsEngine, skipVideo = false) {
  const unitId = unitData.unitId;
  const OUT_DIR = path.join(ROOT, 'exports', 'youtube', unitId, `RAPID_MAP_${lesson.id}`);
  const PREVIEW_DIR = path.join(OUT_DIR, '_previews');
  const CACHE_DIR = path.join(OUT_DIR, ttsEngine === 'gcp_chirp3' ? '_tts_cache_gcp_chirp3' : '_tts_cache_edge');
  const TMP_DIR = path.join(OUT_DIR, '_tmp');
  const PUBLIC_AUDIO_DIR = path.join(ROOT, 'public', 'audio', 'rapid_recap', unitId);

  fs.mkdirSync(OUT_DIR, { recursive: true });
  fs.mkdirSync(PREVIEW_DIR, { recursive: true });
  fs.mkdirSync(CACHE_DIR, { recursive: true });
  fs.mkdirSync(PUBLIC_AUDIO_DIR, { recursive: true });
  fs.rmSync(TMP_DIR, { recursive: true, force: true });
  fs.mkdirSync(TMP_DIR, { recursive: true });

  // Seed lesson_2_4 cache from approved pilot folder once so we never re-pay for it
  if (lesson.id === 'lesson_2_4' && ttsEngine === 'gcp_chirp3') {
    const pilotCache = path.join(ROOT, 'exports', 'youtube', unitId, 'RAPID_MAP_PILOT_lesson_2_4', '_tts_cache_gcp_chirp3');
    if (fs.existsSync(pilotCache)) {
      for (const f of fs.readdirSync(pilotCache)) {
        const dst = path.join(CACHE_DIR, f);
        if (!fs.existsSync(dst)) fs.copyFileSync(path.join(pilotCache, f), dst);
      }
    }
  }

  console.log(`\n━━━ [${lesson.kt}] ${lesson.id}: "${lesson.hookQuestion}" ━━━`);

  // Also check `ttsSpoken` per beat if supplied in dataset JSON
  const cleanCounterRaw = String(lesson.judgement?.counter || '')
    .replace(/^\s*or\s+argue[,:]?\s+/i, '')
    .trim();
  const counterSpokenText = String(lesson.judgement?.counterSpoken || '').trim() || (cleanCounterRaw ? `Or argue: ${cleanCounterRaw}` : '');
  const hasCounterBeat = Boolean(counterSpokenText);

  const rawBeats = [
    { id: 'b0_hook', spoken: lesson.hookSpoken, ttsSpoken: lesson.hookTtsSpoken, sfx: 'none', voice: CHIRP3_FACTS_VOICE, rate: CHIRP3_FACTS_RATE, leadPad: LEAD_IN_PAD_SEC, pad: POST_HOOK_PAD_SEC },
    { id: 'b1_node1', spoken: lesson.nodes[0].spoken, ttsSpoken: lesson.nodes[0].ttsSpoken, sfx: 'none', voice: CHIRP3_FACTS_VOICE, rate: CHIRP3_FACTS_RATE, leadPad: 0, pad: BETWEEN_PILLAR_PAD_SEC },
    { id: 'b2_node2', spoken: lesson.nodes[1].spoken, ttsSpoken: lesson.nodes[1].ttsSpoken, sfx: 'none', voice: CHIRP3_FACTS_VOICE, rate: CHIRP3_FACTS_RATE, leadPad: 0, pad: BETWEEN_PILLAR_PAD_SEC },
    { id: 'b3_node3', spoken: lesson.nodes[2].spoken, ttsSpoken: lesson.nodes[2].ttsSpoken, sfx: 'none', voice: CHIRP3_FACTS_VOICE, rate: CHIRP3_FACTS_RATE, leadPad: 0, pad: PRE_VERDICT_PAD_SEC },
    { id: 'b4_verdict_intro', spoken: lesson.judgement.introSpoken, ttsSpoken: lesson.judgement.introTtsSpoken, sfx: 'verdictWarm', voice: CHIRP3_VERDICT_VOICE, rate: CHIRP3_VERDICT_RATE, leadPad: 0, pad: BETWEEN_JUDGE_PAD_SEC },
    { id: 'b5_judge1', spoken: lesson.nodes[0].judgementSpoken, ttsSpoken: lesson.nodes[0].judgementTtsSpoken, sfx: 'none', voice: CHIRP3_VERDICT_VOICE, rate: CHIRP3_VERDICT_RATE, leadPad: 0, pad: BETWEEN_JUDGE_PAD_SEC },
    { id: 'b6_judge2', spoken: lesson.nodes[1].judgementSpoken, ttsSpoken: lesson.nodes[1].judgementTtsSpoken, sfx: 'none', voice: CHIRP3_VERDICT_VOICE, rate: CHIRP3_VERDICT_RATE, leadPad: 0, pad: BETWEEN_JUDGE_PAD_SEC },
    { id: 'b7_judge3', spoken: lesson.nodes[2].judgementSpoken, ttsSpoken: lesson.nodes[2].judgementTtsSpoken, sfx: 'none', voice: CHIRP3_VERDICT_VOICE, rate: CHIRP3_VERDICT_RATE, leadPad: 0, pad: hasCounterBeat ? PRE_COUNTER_PAD_SEC : FINAL_AUDIO_TAIL_SEC },
  ];
  if (hasCounterBeat) {
    rawBeats.push({
      id: 'b8_counter',
      spoken: counterSpokenText,
      ttsSpoken: lesson.judgement?.counterTtsSpoken,
      sfx: 'none',
      voice: CHIRP3_VERDICT_VOICE,
      rate: CHIRP3_VERDICT_RATE,
      leadPad: 0,
      pad: FINAL_AUDIO_TAIL_SEC,
    });
  }

  if (ttsEngine === 'gcp_chirp3') {
    synthChirp3Batch(rawBeats, CACHE_DIR, TMP_DIR);
  }

  const timeline = [];
  let cursor = 0;
  for (let i = 0; i < rawBeats.length; i++) {
    const rb = rawBeats[i];
    const rawWav = path.join(CACHE_DIR, `${rb.id}.raw.wav`);
    const wordsJson = path.join(CACHE_DIR, `${rb.id}.words.json`);
    const words = ttsEngine === 'gcp_chirp3'
      ? JSON.parse(fs.readFileSync(wordsJson, 'utf8'))
      : synthEdgeWithWordBoundaries(rb.spoken, rawWav, wordsJson);

    let cachedRate = rb.rate;
    if (ttsEngine === 'gcp_chirp3') {
      const mp = path.join(CACHE_DIR, `${rb.id}.words.meta.json`);
      if (fs.existsSync(mp)) {
        try {
          const m = JSON.parse(fs.readFileSync(mp, 'utf8'));
          if (typeof m.rate === 'number' && m.rate > 0) cachedRate = m.rate;
        } catch { /* ignore */ }
      }
    }

    const trimmedWav = path.join(TMP_DIR, `${rb.id}.trim.wav`);
    const seg = trimBeatAudio(rawWav, words, trimmedWav, rb.pad, rb.rate, cachedRate, rb.spoken, rb.leadPad || 0);
    const wc = rb.spoken.split(/\s+/).filter(Boolean).length;
    console.log(`   ${rb.id.padEnd(16)} | ${seg.dur.toFixed(2)}s (voice ${seg.voiceEnd.toFixed(2)}s @ ${seg.tempo.toFixed(2)}x) | ${((wc / Math.max(0.2, seg.voiceEnd - (rb.leadPad || 0))) * 60).toFixed(0)} WPM`);
    timeline.push({
      stageIdx: i,
      id: rb.id,
      spoken: rb.spoken,
      sfx: rb.sfx,
      wav: trimmedWav,
      start: cursor,
      dur: seg.dur,
      voiceEnd: seg.voiceEnd,
      words: seg.words,
    });
    cursor += seg.dur;
  }

  const totalVoiceDur = cursor;
  const totalVideoDur = totalVoiceDur + FINAL_HOLD_SEC;
  const totalWords = rawBeats.reduce((s, b) => s + b.spoken.split(/\s+/).filter(Boolean).length, 0);
  const avgWpm = (totalWords / totalVoiceDur) * 60;
  console.log(`   ⏱️  Voice: ${totalVoiceDur.toFixed(2)}s | Video: ${totalVideoDur.toFixed(2)}s | ${totalWords}w (${avgWpm.toFixed(1)} WPM incl. pauses)`);

  // Build SINGLE zero-music studio audio master (warm chord blooms inside the 0.80s pre-Verdict pause)
  const voxConcat = path.join(TMP_DIR, 'vox_concat.txt');
  fs.writeFileSync(voxConcat, timeline.map((b) => `file '${b.wav.replace(/\\/g, '/')}'`).join('\n'), 'utf8');
  const voiceRawWav = path.join(TMP_DIR, 'voice_raw.wav');
  runFfmpeg(['-f', 'concat', '-safe', '0', '-i', voxConcat, '-ar', '48000', '-ac', '2', '-c:a', 'pcm_s16le', voiceRawWav]);

  const sfxBank = buildSfxBank(TMP_DIR);
  const sfxEvents = [];
  timeline.forEach((b) => {
    if (b.sfx === 'verdictWarm' && sfxBank.verdictWarm) {
      // Place warm transition chord inside the 0.80s breathing room before Kore enters on "Verdict:"
      const chordStartSec = Math.max(0, b.start - 0.52);
      sfxEvents.push({ file: sfxBank.verdictWarm, ms: Math.round(chordStartSec * 1000) });
    }
  });

  const sfxInputs = [];
  const sfxFilters = ['[0:a]aformat=sample_fmts=fltp:sample_rates=48000:channel_layouts=stereo,highpass=f=80,acompressor=threshold=-18dB:ratio=3:attack=10:release=120[vox]'];
  const mixLbls = ['[vox]'];
  sfxEvents.forEach((ev, idx) => {
    sfxInputs.push('-i', ev.file);
    sfxFilters.push(`[${idx + 1}:a]aformat=sample_fmts=fltp:sample_rates=48000:channel_layouts=stereo,adelay=${ev.ms}|${ev.ms}[s${idx}]`);
    mixLbls.push(`[s${idx}]`);
  });
  sfxFilters.push(`${mixLbls.join('')}amix=inputs=${mixLbls.length}:duration=first:normalize=0,aformat=sample_fmts=fltp:sample_rates=48000:channel_layouts=stereo[out]`);

  const appPremixWav = path.join(TMP_DIR, 'app_premix.wav');
  runFfmpeg(['-i', voiceRawWav, ...sfxInputs, '-filter_complex', sfxFilters.join(';'), '-map', '[out]', '-t', totalVoiceDur.toFixed(3), '-ar', '48000', '-ac', '2', '-c:a', 'pcm_s16le', appPremixWav]);

  const appMasterWav = path.join(TMP_DIR, 'app_master_14lufs.wav');
  twoPassLoudnorm(appPremixWav, appMasterWav);

  const mp3Filename = `rapid_map_${lesson.id}.mp3`;
  const publicMp3Path = path.join(PUBLIC_AUDIO_DIR, mp3Filename);
  runFfmpeg(['-i', appMasterWav, '-c:a', 'libmp3lame', '-b:a', '128k', '-ar', '48000', '-ac', '2', publicMp3Path]);
  console.log(`   🎧 Web App MP3 -> ${path.relative(ROOT, publicMp3Path)}`);

  if (!skipVideo) {
    const shortMasterWav = path.join(TMP_DIR, 'short_master_14lufs.wav');
    runFfmpeg(['-i', appMasterWav, '-af', `apad=pad_dur=${FINAL_HOLD_SEC.toFixed(3)}`, '-t', totalVideoDur.toFixed(3), '-ar', '48000', '-ac', '2', '-c:a', 'pcm_s16le', shortMasterWav]);

    const stageClips = [];
    const stageDurs = timeline.map((b, i) => (i === timeline.length - 1 ? b.dur + FINAL_HOLD_SEC : b.dur));

    for (let i = 0; i < timeline.length; i++) {
      const bt = timeline[i];
      const totalStageDur = stageDurs[i] + (i < timeline.length - 1 ? XFADE_SEC : 0);
      const clipOut = path.join(TMP_DIR, `stage_${i}.mp4`);

      if (i >= 1 && i <= 3) {
        const d1 = bt.voiceEnd * 0.34, d2 = bt.voiceEnd * 0.33, d3 = Math.max(0.2, totalStageDur - d1 - d2);
        const subDurs = [d1, d2, d3];
        const subMp4s = [];
        for (let c = 1; c <= 3; c++) {
          const pngPath = path.join(TMP_DIR, `stage_${i}_c${c}.png`);
          const subMp4 = path.join(TMP_DIR, `stage_${i}_c${c}.mp4`);
          await sharp(Buffer.from(buildMindMapStageSvg(lesson, i, c))).png({ compressionLevel: 5 }).toFile(pngPath);
          runFfmpeg(['-loop', '1', '-framerate', '30', '-t', subDurs[c - 1].toFixed(3), '-i', pngPath, '-c:v', 'libx264', '-profile:v', 'high', '-level', '4.2', '-r', '30', '-g', '30', '-pix_fmt', 'yuv420p', '-preset', 'veryfast', '-crf', '19', '-an', subMp4]);
          subMp4s.push(subMp4);
        }
        const catTxt = path.join(TMP_DIR, `stage_${i}_cat.txt`);
        fs.writeFileSync(catTxt, subMp4s.map((f) => `file '${f.replace(/\\/g, '/')}'`).join('\n'), 'utf8');
        runFfmpeg(['-f', 'concat', '-safe', '0', '-i', catTxt, '-c', 'copy', clipOut]);
      } else {
        const pngPath = path.join(TMP_DIR, `stage_${i}.png`);
        await sharp(Buffer.from(buildMindMapStageSvg(lesson, i, 3))).png({ compressionLevel: 5 }).toFile(pngPath);
        runFfmpeg(['-loop', '1', '-framerate', '30', '-t', totalStageDur.toFixed(3), '-i', pngPath, '-c:v', 'libx264', '-profile:v', 'high', '-level', '4.2', '-r', '30', '-g', '30', '-pix_fmt', 'yuv420p', '-preset', 'veryfast', '-crf', '19', '-an', clipOut]);
      }
      stageClips.push(clipOut);
    }

    const vidInputs = [];
    stageClips.forEach((p) => vidInputs.push('-i', p));
    const xfFilters = [];
    let running = 0, prev = '[0:v]';
    for (let i = 0; i < stageClips.length - 1; i++) {
      running += stageDurs[i];
      const outLbl = i === stageClips.length - 2 ? '[xfout]' : `[x${i + 1}]`;
      xfFilters.push(`${prev}[${i + 1}:v]xfade=transition=fade:duration=${XFADE_SEC.toFixed(2)}:offset=${running.toFixed(3)}${outLbl}`);
      prev = outLbl;
    }
    xfFilters.push(`[xfout]noise=c0s=4:c0f=t+u,format=yuv420p[vraw]`);

    const rawVideoMp4 = path.join(TMP_DIR, 'video_raw.mp4');
    runFfmpeg([...vidInputs, '-filter_complex', xfFilters.join(';'), '-map', '[vraw]', '-t', totalVideoDur.toFixed(3), '-c:v', 'libx264', '-profile:v', 'high', '-level', '4.2', '-r', '30', '-g', '30', '-pix_fmt', 'yuv420p', '-preset', 'veryfast', '-crf', '19', '-an', rawVideoMp4]);

    const assPath = path.join(OUT_DIR, `rapid_map_${lesson.id}.ass`);
    fs.writeFileSync(assPath, buildAssScript(lesson.hookQuestion, timeline), 'utf8');
    const assRel = path.relative(ROOT, assPath).replace(/\\/g, '/');
    const fontsRel = path.relative(ROOT, FONTS_DIR).replace(/\\/g, '/');

    const finalMp4Path = path.join(OUT_DIR, `SHORT_RAPID_MAP_${unitId}_${lesson.id}.mp4`);
    runFfmpeg([
      '-i', rawVideoMp4, '-i', shortMasterWav,
      '-vf', `ass=filename='${assRel}':fontsdir='${fontsRel}',format=yuv420p`,
      '-c:v', 'libx264', '-profile:v', 'high', '-level', '4.2',
      '-b:v', '6M', '-maxrate', '8M', '-bufsize', '14M',
      '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709',
      '-r', '30', '-g', '30', '-pix_fmt', 'yuv420p', '-preset', 'medium',
      '-c:a', 'aac', '-b:a', '192k', '-ar', '48000', '-ac', '2',
      '-movflags', '+faststart', '-shortest', finalMp4Path,
    ]);
    console.log(`   🎬 YouTube Short MP4 -> ${path.relative(ROOT, finalMp4Path)}`);

    // Preview QA frames
    const tNode2 = timeline[2].start + timeline[2].voiceEnd * 0.55;
    const tJudge1 = timeline[5].start + timeline[5].voiceEnd * 0.55;
    const tVerdict = timeline[7].start + timeline[7].voiceEnd * 0.72;
    const fNode2 = path.join(PREVIEW_DIR, 'frame_node2.png');
    const fJudge1 = path.join(PREVIEW_DIR, 'frame_judge1.png');
    const fVerdict = path.join(PREVIEW_DIR, 'frame_verdict.png');
    runFfmpeg(['-ss', tNode2.toFixed(3), '-i', finalMp4Path, '-frames:v', '1', fNode2]);
    runFfmpeg(['-ss', tJudge1.toFixed(3), '-i', finalMp4Path, '-frames:v', '1', fJudge1]);
    runFfmpeg(['-ss', tVerdict.toFixed(3), '-i', finalMp4Path, '-frames:v', '1', fVerdict]);
    const p0 = await sharp(fNode2).resize(360, 640).toBuffer();
    const p1 = await sharp(fJudge1).resize(360, 640).toBuffer();
    const p2 = await sharp(fVerdict).resize(360, 640).toBuffer();
    await sharp({ create: { width: 1120, height: 660, channels: 4, background: { r: 7, g: 11, b: 20, alpha: 1 } } })
      .composite([{ input: p0, left: 10, top: 10 }, { input: p1, left: 380, top: 10 }, { input: p2, left: 750, top: 10 }])
      .png({ compressionLevel: 6 })
      .toFile(path.join(PREVIEW_DIR, 'contact_sheet.png'));
  }

  fs.rmSync(TMP_DIR, { recursive: true, force: true });

  // Return compact web-app manifest entry (zero word bloat!)
  return {
    id: lesson.id,
    ...(lesson.lessonId ? { lessonId: lesson.lessonId } : {}),
    ...(lesson.hasQuickStory === false ? { hasQuickStory: false } : {}),
    kt: lesson.kt,
    title: lesson.title,
    lens: lesson.lens,
    lensLabel: lesson.lensLabel,
    hookQuestion: lesson.hookQuestion,
    audioPath: `/audio/rapid_recap/${unitId}/${mp3Filename}`,
    totalAudioDuration: Number(totalVoiceDur.toFixed(2)),
    avgWpm: Number(avgWpm.toFixed(1)),
    nodes: lesson.nodes.map((n) => ({
      tag: n.tag,
      headline: n.headline,
      chips: n.chips,
      color: n.color,
      judgementLine: n.judgementLine,
      ...(Array.isArray(n.boost) && n.boost.length ? { boost: n.boost } : {}),
      ...(Array.isArray(n.boostDetails) && n.boostDetails.length ? { boostDetails: n.boostDetails } : {}),
    })),
    judgement: {
      badge: lesson.judgement.badge,
      winningNodeIndex: lesson.judgement.winningNodeIndex,
      headline: lesson.judgement.headline,
      sub: lesson.judgement.sub,
      ...(lesson.judgement.counter ? { counter: lesson.judgement.counter } : {}),
    },
    beats: timeline.map((b) => ({
      stageIdx: b.stageIdx,
      start: Number(b.start.toFixed(3)),
      dur: Number(b.dur.toFixed(3)),
      voiceEnd: Number(b.voiceEnd.toFixed(3)),
      spoken: b.spoken,
    })),
  };
}

// ---------------------------------------------------------------------------
// MAIN
// ---------------------------------------------------------------------------

async function main() {
  const args = parseArgs(process.argv);
  const dataPath = path.join(ROOT, 'data', 'rapid_recap', `${args.unit}.json`);
  if (!fs.existsSync(dataPath)) throw new Error(`Missing dataset: ${dataPath}`);
  const unitData = JSON.parse(fs.readFileSync(dataPath, 'utf8'));

  const targets = args.all
    ? unitData.lessons
    : args.lesson
      ? unitData.lessons.filter((l) => l.id === args.lesson)
      : [];

  if (!targets.length) {
    throw new Error('Specify --all or --lesson=<lessonId>.');
  }

  if (!args.skipSpecGate) {
    execFileSync(
      process.execPath,
      [path.join(__dirname, 'audit_gcse_spec_word_lock.cjs'), unitData.unitId, '--strict', '--include-recaps'],
      { cwd: ROOT, stdio: 'inherit' }
    );
  }

  // Load existing public manifest so single-lesson rebuilds preserve other lessons
  const pubManifestDir = path.join(ROOT, 'public', 'data', 'rapid_recap');
  fs.mkdirSync(pubManifestDir, { recursive: true });
  const pubManifestPath = path.join(pubManifestDir, `${unitData.unitId}.json`);
  let existingMap = new Map();
  if (fs.existsSync(pubManifestPath)) {
    try {
      const prev = JSON.parse(fs.readFileSync(pubManifestPath, 'utf8'));
      (prev.lessons || []).forEach((l) => existingMap.set(l.id, l));
    } catch { /* fresh manifest */ }
  }

  console.log(`\n====================================================================`);
  console.log(`⚡ Rapid Map Batch Compiler: ${unitData.unitId} (${targets.length} lesson(s)) | TTS=${args.tts}`);
  console.log(`====================================================================`);

  for (const lesson of targets) {
    const entry = await compileLesson(unitData, lesson, args.tts, args.skipVideo);
    existingMap.set(lesson.id, entry);
  }

  // Preserve canonical lesson order
  const orderedLessons = unitData.lessons
    .map((l) => existingMap.get(l.id))
    .filter(Boolean);

  const pubPayload = {
    schemaVersion: unitData.schemaVersion,
    unitId: unitData.unitId,
    unitTitle: unitData.unitTitle,
    boards: unitData.boards,
    voiceLabel: args.tts === 'gcp_chirp3'
      ? '2-Voice Studio British — Zero Music'
      : `British Preview (${EDGE_VOICE})`,
    lessonCount: orderedLessons.length,
    totalDurationSec: Number(orderedLessons.reduce((s, l) => s + (l.totalAudioDuration || 0), 0).toFixed(1)),
    lessons: orderedLessons,
  };

  fs.writeFileSync(pubManifestPath, JSON.stringify(pubPayload, null, 2), 'utf8');
  console.log(`\n📦 Wrote web app manifest -> ${path.relative(ROOT, pubManifestPath)} (${orderedLessons.length} lessons, ${(fs.statSync(pubManifestPath).size / 1024).toFixed(1)} KB)`);
  console.log(`✅ All ${targets.length} Rapid Map(s) compiled cleanly!`);
}

main().catch((err) => {
  console.error('❌ Batch build failed:', err);
  process.exit(1);
});
