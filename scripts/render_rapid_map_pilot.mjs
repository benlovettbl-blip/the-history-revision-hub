#!/usr/bin/env node
/**
 * scripts/render_rapid_map_pilot.mjs
 *
 * Dual-Output Shared Rapid Map Compiler (2-Pass "Facts -> Box-by-Box Judgement")
 *
 * Supports:
 *   - 2-Pass (8 beats): Voice 1 (`Orus`) walks Hook + 3 Boxes (staggered Fact Chips),
 *     then Voice 2 (`Kore`) opens Overall Verdict and sweeps back through Box 1 -> 2 -> 3
 *     stamping a crisp Judgement Footer Bar onto every card (double exposure for memory!).
 *   - Zero Background Music: ONE clean -14 LUFS track (pure voice + micro-clicks + chip pops + chime).
 *   - Acoustic -42 dB RMS onset/offset trimming (+0.14s safety tail -> zero clipped syllables).
 *   - Automatic local `faster-whisper` word-timestamp alignment fallback.
 *
 * Usage:
 *   node scripts/render_rapid_map_pilot.mjs --unit=weimar_nazi_germany --lesson=lesson_2_4 --tts=gcp_chirp3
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

// Strict 2026-27 Hybrid Safe-Zone constants (1080x1920)
const W = 1080;
const H = 1920;
const SAFE_L = 60;
const SAFE_R = 888;
const SAFE_W = SAFE_R - SAFE_L; // 828px
const SAFE_CX = Math.round((SAFE_L + SAFE_R) / 2); // 474px

// Studio voices calibrated for crisp ~158-165 WPM British revision pace
const EDGE_VOICE = 'en-GB-RyanNeural';
const EDGE_RATE = '+8%';
const CHIRP3_FACTS_VOICE = 'en-GB-Chirp3-HD-Orus';
const CHIRP3_FACTS_RATE = 1.06;
const CHIRP3_VERDICT_VOICE = 'en-GB-Chirp3-HD-Kore';
const CHIRP3_VERDICT_RATE = 1.04;

// Tight natural pauses
const BETWEEN_BEAT_PAD_SEC = 0.14;
const PRE_VERDICT_PAD_SEC = 0.24;
const FINAL_HOLD_SEC = 1.80;
const XFADE_SEC = 0.14;

function parseArgs(argv) {
  const out = { unit: 'weimar_nazi_germany', lesson: 'lesson_2_4', tts: 'edge' };
  for (const a of argv.slice(2)) {
    const m = a.match(/^--([^=]+)=(.*)$/);
    if (m) out[m[1]] = m[2];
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
// TTS SYNTHESIS & AUTO FASTER-WHISPER ALIGNMENT
// ---------------------------------------------------------------------------

function synthEdgeWithWordBoundaries(text, outWav, outJson) {
  const outMeta = outJson.replace(/\.json$/, '.meta.json');
  if (fs.existsSync(outWav) && fs.existsSync(outJson) && fs.existsSync(outMeta)) {
    try {
      const meta = JSON.parse(fs.readFileSync(outMeta, 'utf8'));
      if (meta.engine === 'edge' && meta.text === text && meta.voice === EDGE_VOICE && meta.rate === EDGE_RATE) {
        return JSON.parse(fs.readFileSync(outJson, 'utf8'));
      }
    } catch {
      // re-synth on cache error
    }
  }
  const tmpMp3 = outWav.replace(/\.wav$/, '.mp3');
  const pyCode = [
    'import asyncio, json, sys, edge_tts',
    'async def run():',
    '    comm = edge_tts.Communicate(sys.argv[1], sys.argv[2], rate=sys.argv[3], boundary="WordBoundary")',
    '    words = []',
    '    with open(sys.argv[4], "wb") as f:',
    '        async for chunk in comm.stream():',
    '            if chunk["type"] == "audio":',
    '                f.write(chunk["data"])',
    '            elif chunk["type"] == "WordBoundary":',
    '                words.append({"text": chunk["text"], "start": chunk["offset"]/1e7, "end": (chunk["offset"]+chunk["duration"])/1e7})',
    '    with open(sys.argv[5], "w", encoding="utf-8") as jf:',
    '        json.dump(words, jf, indent=2)',
    'asyncio.run(run())',
  ].join('\n');

  execFileSync(VENV_PYTHON, ['-c', pyCode, text, EDGE_VOICE, EDGE_RATE, tmpMp3, outJson], { stdio: 'inherit' });
  runFfmpeg(['-i', tmpMp3, '-ar', '48000', '-ac', '2', '-c:a', 'pcm_s16le', outWav]);
  if (fs.existsSync(tmpMp3)) fs.unlinkSync(tmpMp3);
  fs.writeFileSync(outMeta, JSON.stringify({ engine: 'edge', text, voice: EDGE_VOICE, rate: EDGE_RATE }, null, 2), 'utf8');
  return JSON.parse(fs.readFileSync(outJson, 'utf8'));
}

function synthChirp3Batch(rawBeats, cacheDir, tmpDir) {
  const items = rawBeats.map((rb) => {
    const metaPath = path.join(cacheDir, `${rb.id}.words.meta.json`);
    let effectiveRate = rb.rate;
    if (fs.existsSync(metaPath) && fs.existsSync(path.join(cacheDir, `${rb.id}.raw.wav`))) {
      try {
        const meta = JSON.parse(fs.readFileSync(metaPath, 'utf8'));
        if (meta.engine === 'gcp_chirp3_ctc' && meta.text === rb.spoken && meta.voice === rb.voice && typeof meta.rate === 'number') {
          effectiveRate = meta.rate;
        }
      } catch {
        // ignore bad meta
      }
    }
    return {
      id: rb.id,
      text: rb.spoken,
      voice: rb.voice,
      rate: effectiveRate,
      outWav: path.join(cacheDir, `${rb.id}.raw.wav`),
      outJson: path.join(cacheDir, `${rb.id}.words.json`),
      isLoopPair: false,
    };
  });
  const manifestPath = path.join(tmpDir, 'chirp3_manifest.json');
  fs.writeFileSync(manifestPath, JSON.stringify({ projectId: GCP_PROJECT, items }, null, 2), 'utf8');
  execFileSync(VENV_PYTHON, [CHIRP3_ALIGNER_SCRIPT, manifestPath], { stdio: 'inherit' });

  // Auto-align any beat whose Parakeet CTC returned empty or hasn't been aligned by faster-whisper yet
  const needsAlign = items.filter((it) => {
    const mp = it.outJson.replace(/\.json$/, '.meta.json');
    if (!fs.existsSync(mp)) return false;
    try {
      const m = JSON.parse(fs.readFileSync(mp, 'utf8'));
      return !m.alignedByFasterWhisper && (!m.ctcText || String(m.ctcText).trim().split(/\s+/).length < 3);
    } catch {
      return false;
    }
  });
  if (needsAlign.length > 0) {
    console.log(`   🔄 Auto-aligning ${needsAlign.length} beat(s) locally via faster-whisper (base.en)...`);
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
      '    dur = asr[-1]["end"] if asr else 5.0',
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
      '    print(f"      ✓ fw {it[\'id\']} -> {len(mapped)} words | ASR=\\"{meta[\'fwText\']}\\"")',
    ].join('\n');
    const fwManifest = path.join(tmpDir, 'fw_align_items.json');
    fs.writeFileSync(fwManifest, JSON.stringify(needsAlign, null, 2), 'utf8');
    execFileSync(VENV_PYTHON, ['-c', fwPy, fwManifest], { stdio: 'inherit' });
  }
}

/**
 * Finds true acoustic speech onset & offset (-42 dB RMS window) so trailing syllables are NEVER clipped.
 */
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

function trimBeatAudio(rawWav, words, outWav, padEndSec = BETWEEN_BEAT_PAD_SEC, tempo = 1.0) {
  const { rawDur, onset, offset } = detectAcousticSpeechBounds(rawWav);
  const firstStart = Math.max(0, onset - 0.03);
  const lastEnd = Math.min(rawDur, offset + 0.14);
  const rawClipDur = Math.max(0.4, lastEnd - firstStart);
  const scaledDur = rawClipDur / tempo;

  const trimmedWords = words.map((w) => {
    const st = Math.max(0, Math.min(Math.max(0, scaledDur - 0.04), (w.start - firstStart) / tempo));
    const en = Math.min(scaledDur, Math.max(st + 0.04, (w.end - firstStart) / tempo));
    return { text: w.text, start: st, end: en };
  });

  const filters = [
    `atrim=start=${firstStart.toFixed(4)}:end=${lastEnd.toFixed(4)}`,
    'asetpts=PTS-STARTPTS',
    'aformat=sample_fmts=fltp:sample_rates=48000:channel_layouts=stereo',
    'afade=t=in:st=0:d=0.012',
    `afade=t=out:st=${Math.max(0, rawClipDur - 0.025).toFixed(4)}:d=0.025`,
  ];
  if (Math.abs(tempo - 1.0) > 0.005) {
    filters.push(`atempo=${tempo.toFixed(4)}`);
  }
  filters.push(`apad=pad_dur=${padEndSec.toFixed(3)}`);

  runFfmpeg(['-i', rawWav, '-af', filters.join(','), '-ar', '48000', '-ac', '2', '-c:a', 'pcm_s16le', outWav]);
  return { dur: getDuration(outWav), voiceEnd: scaledDur, words: trimmedWords, rawDur, clippedTail: rawDur - lastEnd };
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
      if (cur.length >= 1) {
        chunks.push(cur);
        cur = [];
        curLen = 0;
      }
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
            if (idx === wi) {
              return `{\\c&H0034C9FC&\\fscx108\\fscy108}${up}{\\c&H00FFFFFF&\\fscx100\\fscy100}`;
            }
            return up;
          })
          .join(' ');
        lines.push(`Dialogue: 0,${fmtAssTime(evStart)},${fmtAssTime(evEnd)},RapidKinetic,,0,0,0,,{\\an5\\pos(${SAFE_CX},1232)}${rendered}`);
      }
    }
  }
  return header + lines.join('\n') + '\n';
}

// ---------------------------------------------------------------------------
// 2-PASS 4-ROW CARD MIND-MAP SVG GENERATOR (X=60..888, Y=288..1398)
// ---------------------------------------------------------------------------

function buildGridBgSvg() {
  const lines = [];
  for (let x = 0; x <= W; x += 60) {
    lines.push(`<line x1="${x}" y1="0" x2="${x}" y2="${H}" stroke="#1E293B" stroke-opacity="0.34" stroke-width="1"/>`);
  }
  for (let y = 0; y <= H; y += 60) {
    lines.push(`<line x1="0" y1="${y}" x2="${W}" y2="${y}" stroke="#1E293B" stroke-opacity="0.34" stroke-width="1"/>`);
  }
  return lines.join('\n    ');
}

function buildFactChipsSvg(chips, xStart, yTop, maxRowW, accentHex, visibleCount = 3, highlightLast = false) {
  const list = Array.isArray(chips) ? chips.filter(Boolean).slice(0, 3) : [];
  if (!list.length) return '';

  const gap = 8;
  let fontSize = 16;
  let charW = 8.9;
  let padX = 20;

  const measure = (cw, px) => list.map((txt) => Math.round(String(txt).length * cw + px));
  let widths = measure(charW, padX);
  let totalW = widths.reduce((s, w) => s + w, 0) + gap * (list.length - 1);

  if (totalW > maxRowW) {
    fontSize = 15;
    charW = 8.2;
    padX = 16;
    widths = measure(charW, padX);
    totalW = widths.reduce((s, w) => s + w, 0) + gap * (list.length - 1);
  }
  if (totalW > maxRowW) {
    const avail = maxRowW - gap * (list.length - 1);
    const scale = avail / widths.reduce((s, w) => s + w, 0);
    widths = widths.map((w) => Math.floor(w * scale));
  }

  const chipH = 28;
  let cx = xStart;
  return list
    .map((txt, i) => {
      const cw = widths[i];
      const shown = i < visibleCount;
      const isNewest = highlightLast && shown && i === visibleCount - 1;
      const svg = shown
        ? `
        <rect x="${cx}" y="${yTop}" width="${cw}" height="${chipH}" rx="14" fill="${isNewest ? '#17284A' : '#0B1220'}" fill-opacity="${isNewest ? '0.98' : '0.90'}" stroke="${isNewest ? '#FFFFFF' : accentHex}" stroke-opacity="${isNewest ? '0.95' : '0.72'}" stroke-width="${isNewest ? '2.0' : '1.4'}"/>
        <text x="${Math.round(cx + cw / 2)}" y="${yTop + 19}" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-size="${fontSize}" font-weight="${isNewest ? '800' : '700'}" fill="${isNewest ? '#FFFFFF' : '#F1F5F9'}">${escXml(txt)}</text>`
        : `
        <rect x="${cx}" y="${yTop}" width="${cw}" height="${chipH}" rx="14" fill="#0B1220" fill-opacity="0.28" stroke="#334155" stroke-opacity="0.50" stroke-width="1.2" stroke-dasharray="4 4"/>`;
      cx += cw + gap;
      return svg;
    })
    .join('');
}

/**
 * stageIdx (2-Pass, 8 beats):
 *   0 = hook
 *   1 = Pass 1, Box 1 active (staggered chips)
 *   2 = Pass 1, Box 2 active (staggered chips)
 *   3 = Pass 1, Box 3 active (staggered chips)
 *   4 = Pass 2, Overall Verdict intro card pops in
 *   5 = Pass 2, Box 1 highlighted + Judgement Footer Bar 1 stamped
 *   6 = Pass 2, Box 2 highlighted + Judgement Footer Bar 2 stamped
 *   7 = Pass 2, Box 3 (Winner) emerald glow + ★ DECISIVE FACTOR + Judgement Footer Bar 3 stamped
 */
function buildMindMapStageSvg(lesson, stageIdx, activeChipsShown = 3) {
  const cardX = 68;
  const cardW = 812; // ends at 880 (inside SAFE_R=888)
  const rootY = 338;
  const rootH = 100;

  const qRaw = String(lesson.hookQuestion || '');
  const qLines = qRaw.length > 28 ? wrapLines(qRaw, 28, 2) : [qRaw];
  const longestQ = qLines.reduce((a, b) => (a.length >= b.length ? a : b), '');
  const qFont = fitFontSize(longestQ, cardW - 68, qLines.length === 1 ? 36 : 32, 24, 0.56);
  const qLineH = Math.round(qFont * 1.18);
  const qStartY =
    qLines.length === 1
      ? rootY + Math.round(rootH / 2 + qFont * 0.34)
      : rootY + Math.round(rootH / 2 - (qLineH * (qLines.length - 1)) / 2 + qFont * 0.32);

  const badgeText = `RAPID MAP  •  ${String(lesson.lensLabel || '3 CAUSES + VERDICT').toUpperCase()}`;
  const badgeW = Math.min(cardW, Math.max(440, Math.round(badgeText.length * 13.0 + 48)));
  const badgeX = Math.round(SAFE_CX - badgeW / 2);

  // 3 4-Row Branch Cards: Y=454, 628, 802 (h=162 each, gap=12 -> bottom=964)
  const nodeX = 138;
  const nodeW = 742; // ends at 880
  const nodeH = 162;
  const nodeYs = [454, 628, 802];
  const spineX = 96;
  const winIdx = typeof lesson.judgement?.winningNodeIndex === 'number' ? lesson.judgement.winningNodeIndex : -1;

  const nodesSvg = [];
  if (stageIdx === 0) {
    nodeYs.forEach((ny, idx) => {
      const cy = ny + nodeH / 2;
      nodesSvg.push(`
      <g opacity="0.40">
        <line x1="${spineX}" y1="${idx === 0 ? rootY + rootH : nodeYs[idx - 1] + nodeH / 2}" x2="${spineX}" y2="${cy}" stroke="#475569" stroke-width="3" stroke-dasharray="8 8"/>
        <circle cx="${spineX}" cy="${cy}" r="21" fill="#0F172A" stroke="#475569" stroke-width="2.5"/>
        <text x="${spineX}" y="${cy + 8}" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-size="22" font-weight="800" fill="#94A3B8">${idx + 1}</text>
        <rect x="${nodeX}" y="${ny}" width="${nodeW}" height="${nodeH}" rx="18" fill="#0F172A" fill-opacity="0.55" stroke="#334155" stroke-width="2" stroke-dasharray="10 8"/>
        <text x="${nodeX + 32}" y="${cy + 8}" font-family="Segoe UI, Arial, sans-serif" font-size="22" font-weight="700" letter-spacing="2" fill="#64748B">POINT ${idx + 1} REVEALING...</text>
      </g>`);
    });
  } else {
    lesson.nodes.forEach((n, idx) => {
      const ny = nodeYs[idx];
      const cy = ny + nodeH / 2;
      const revealed = stageIdx >= idx + 1;
      if (!revealed) {
        nodesSvg.push(`
        <g opacity="0.28">
          <line x1="${spineX}" y1="${ny - 12}" x2="${spineX}" y2="${cy}" stroke="#475569" stroke-width="3" stroke-dasharray="6 8"/>
          <circle cx="${spineX}" cy="${cy}" r="20" fill="#0F172A" stroke="#475569" stroke-width="2"/>
          <text x="${spineX}" y="${cy + 7}" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-size="21" font-weight="700" fill="#64748B">${idx + 1}</text>
          <rect x="${nodeX}" y="${ny}" width="${nodeW}" height="${nodeH}" rx="18" fill="#0F172A" fill-opacity="0.45" stroke="#334155" stroke-width="2" stroke-dasharray="8 8"/>
        </g>`);
        return;
      }

      const isPass1Active = stageIdx === idx + 1;
      const isPass2Active = stageIdx === 5 + idx;
      const isJudgementStamped = stageIdx >= 5 + idx;
      const isWinnerFinal = stageIdx === 7 && idx === winIdx;
      const isWinnerLit = isPass2Active && idx === winIdx;
      const isEmerald = isWinnerFinal || isWinnerLit;

      let op = '0.84';
      if (isPass1Active || isPass2Active || isWinnerFinal) op = '1';
      else if (stageIdx >= 5 && stageIdx < 7) op = isJudgementStamped ? '0.78' : '0.52';
      else if (stageIdx === 7) op = '0.76';
      else if (stageIdx === 4) op = '0.88';

      const strokeColor = isEmerald ? '#34D399' : isPass2Active ? '#FBBF24' : n.color;
      const strokeW = isPass1Active || isPass2Active || isEmerald ? '3.8' : '2';
      const fillHex = isEmerald ? '#063B2D' : isPass1Active || isPass2Active ? '#14223D' : '#101B30';

      const tagClean = String(n.tag || '').toUpperCase();
      const headClean = String(n.headline || '');
      const headFont = fitFontSize(headClean, nodeW - 52, 28, 21, 0.56);
      const lineFromY = idx === 0 ? rootY + rootH : nodeYs[idx - 1] + nodeH / 2 + 21;

      const visChips = isPass1Active ? activeChipsShown : 3;
      const chipsMarkup = buildFactChipsSvg(n.chips || [], nodeX + 24, ny + 72, nodeW - 44, strokeColor, visChips, isPass1Active);

      const winnerPill = isEmerald
        ? `<rect x="${nodeX + nodeW - 216}" y="${ny + 9}" width="198" height="24" rx="12" fill="#10B981"/>
           <text x="${nodeX + nodeW - 117}" y="${ny + 26}" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-size="13" font-weight="900" letter-spacing="0.9" fill="#052E16">★ DECISIVE FACTOR</text>`
        : '';

      // Row 4: Judgement Footer Bar (ny+112 .. ny+150, h=38)
      let footerBarSvg = '';
      const bx = nodeX + 16;
      const bw = nodeW - 32; // 710px
      const by = ny + 112;
      const bh = 38;
      if (isJudgementStamped && n.judgementLine) {
        const isWinBox = idx === winIdx;
        const barFill = isWinBox ? '#052E16' : '#1B263B';
        const barStroke = isWinBox ? '#34D399' : '#F59E0B';
        const roleTag = isWinBox ? '★ DECISIVE →' : 'ROLE →';
        const roleColor = isWinBox ? '#34D399' : '#FBBF24';
        const roleX = bx + 14;
        const lineX = isWinBox ? bx + 138 : bx + 88;
        const availW = bx + bw - lineX - 14;
        const jFont = fitFontSize(n.judgementLine, availW, 19, 14, 0.52);

        footerBarSvg = `
        <rect x="${bx}" y="${by}" width="${bw}" height="${bh}" rx="10" fill="${barFill}" stroke="${barStroke}" stroke-width="${isWinBox ? '2.2' : '1.6'}"/>
        <text x="${roleX}" y="${by + 25}" font-family="Segoe UI, Arial, sans-serif" font-size="14" font-weight="900" letter-spacing="0.7" fill="${roleColor}">${escXml(roleTag)}</text>
        <text x="${lineX}" y="${by + 25}" font-family="Segoe UI, Arial, sans-serif" font-size="${jFont}" font-weight="${isWinBox ? '800' : '700'}" fill="${isWinBox ? '#FFFFFF' : '#F8FAFC'}">${escXml(n.judgementLine)}</text>`;
      } else {
        footerBarSvg = `
        <rect x="${bx}" y="${by}" width="${bw}" height="${bh}" rx="10" fill="#080E1A" fill-opacity="0.65" stroke="#1E293B" stroke-width="1.2" stroke-dasharray="6 5"/>
        <text x="${bx + 16}" y="${by + 24}" font-family="Segoe UI, Arial, sans-serif" font-size="13" font-weight="700" letter-spacing="1.2" fill="#475569">JUDGEMENT PASS NEXT</text>`;
      }

      nodesSvg.push(`
      <g opacity="${op}">
        <line x1="${spineX}" y1="${lineFromY}" x2="${spineX}" y2="${cy}" stroke="${strokeColor}" stroke-width="4.5"/>
        <line x1="${spineX + 21}" y1="${cy}" x2="${nodeX}" y2="${cy}" stroke="${strokeColor}" stroke-width="4"/>
        ${isPass1Active || isPass2Active || isEmerald ? `<circle cx="${spineX}" cy="${cy}" r="28" fill="${strokeColor}" fill-opacity="0.24"/>` : ''}
        <circle cx="${spineX}" cy="${cy}" r="21" fill="${strokeColor}" stroke="#0B1220" stroke-width="3"/>
        <text x="${spineX}" y="${cy + 8}" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-size="24" font-weight="900" fill="#0B1220">${idx + 1}</text>
        ${isPass1Active || isPass2Active || isEmerald ? `<rect x="${nodeX - 4}" y="${ny - 4}" width="${nodeW + 8}" height="${nodeH + 8}" rx="21" fill="none" stroke="${strokeColor}" stroke-opacity="0.30" stroke-width="5"/>` : ''}
        <rect x="${nodeX}" y="${ny}" width="${nodeW}" height="${nodeH}" rx="18" fill="${fillHex}" stroke="${strokeColor}" stroke-width="${strokeW}"/>
        <rect x="${nodeX}" y="${ny + 16}" width="7" height="${nodeH - 32}" rx="3.5" fill="${strokeColor}"/>
        <text x="${nodeX + 24}" y="${ny + 27}" font-family="Segoe UI, Arial, sans-serif" font-size="16" font-weight="800" letter-spacing="1.5" fill="${isEmerald ? '#34D399' : n.color}">${escXml(tagClean)}</text>
        ${winnerPill}
        <text x="${nodeX + 24}" y="${ny + 58}" font-family="Segoe UI, Arial, sans-serif" font-size="${headFont}" font-weight="800" fill="#F8FAFC">${escXml(headClean)}</text>
        ${chipsMarkup}
        ${footerBarSvg}
      </g>`);
    });
  }

  // Overall Verdict Banner (Y=980..1114, h=134) from stageIdx >= 4
  let verdictSvg = '';
  let zoneDCueSvg = '';
  if (stageIdx >= 4) {
    const vy = 980;
    const vh = 134;
    const vHead = String(lesson.judgement.headline || '');
    const vSub = String(lesson.judgement.sub || '');
    const vBadge = String(lesson.judgement.badge || 'VERDICT • KEY FACTOR').toUpperCase();
    const vHeadFont = fitFontSize(vHead, cardW - 68, 34, 22, 0.56);
    const vSubFont = fitFontSize(vSub, cardW - 68, 21, 16, 0.52);
    const vPillW = Math.min(cardW - 56, Math.round(vBadge.length * 11.8 + 46));
    const vPillX = cardX + 24;

    verdictSvg = `
    <g>
      <path d="M ${spineX} ${802 + nodeH / 2 + 21} L ${spineX} ${vy} L ${cardX + 90} ${vy}" fill="none" stroke="#10B981" stroke-width="5"/>
      <rect x="${cardX - 3}" y="${vy - 3}" width="${cardW + 6}" height="${vh + 6}" rx="21" fill="none" stroke="#10B981" stroke-opacity="0.32" stroke-width="6"/>
      <rect x="${cardX}" y="${vy}" width="${cardW}" height="${vh}" rx="18" fill="#064E3B" stroke="#34D399" stroke-width="3.5"/>
      <rect x="${vPillX}" y="${vy + 14}" width="${vPillW}" height="28" rx="14" fill="#10B981"/>
      <text x="${Math.round(vPillX + vPillW / 2)}" y="${vy + 33}" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-size="15" font-weight="900" letter-spacing="1.2" fill="#052E16">${escXml(vBadge)}</text>
      <text x="${cardX + 24}" y="${vy + 82}" font-family="Segoe UI, Arial, sans-serif" font-size="${vHeadFont}" font-weight="900" fill="#FFFFFF">${escXml(vHead)}</text>
      <text x="${cardX + 24}" y="${vy + 114}" font-family="Segoe UI, Arial, sans-serif" font-size="${vSubFont}" font-weight="600" fill="#A7F3D0">${escXml(vSub)}</text>
    </g>`;

    const cueText = 'FULL LESSON & FREE QUIZZES  •  HISTORYSTEP';
    const cueW = cardW - 60;
    const cueX = Math.round(SAFE_CX - cueW / 2);
    zoneDCueSvg = `
    <g>
      <rect x="${cueX}" y="1352" width="${cueW}" height="44" rx="22" fill="#FCC934" stroke="#0B1220" stroke-width="2.5"/>
      <text x="${SAFE_CX}" y="1382" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-size="21" font-weight="900" letter-spacing="1.0" fill="#0B1220">${escXml(cueText)}</text>
    </g>`;
  } else {
    const pct = (stageIdx + 1) / 8;
    const barW = cardW;
    const barFillW = Math.round(barW * pct);
    verdictSvg = `
    <g opacity="0.88">
      <rect x="${cardX}" y="998" width="${barW}" height="10" rx="5" fill="#1E293B"/>
      <rect x="${cardX}" y="998" width="${barFillW}" height="10" rx="5" fill="#FCC934"/>
      <text x="${cardX}" y="1036" font-family="Segoe UI, Arial, sans-serif" font-size="18" font-weight="700" letter-spacing="1.5" fill="#94A3B8">PASS 1: FACTS  •  PASS 2: JUDGEMENT</text>
    </g>`;
  }

  return `
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">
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

// ---------------------------------------------------------------------------
// SFX, LOUDNORM & SAFE-ZONE OVERLAY
// ---------------------------------------------------------------------------

function buildSfxBank(tmpDir) {
  const sfx = {
    tick: path.join(tmpDir, 'sfx_tick.wav'),
    click: path.join(tmpDir, 'sfx_click.wav'),
    pop: path.join(tmpDir, 'sfx_pop.wav'),
    chime: path.join(tmpDir, 'sfx_chime.wav'),
  };
  runFfmpeg(['-f', 'lavfi', '-i', 'sine=f=1200:d=0.045', '-af', 'volume=0.14,afade=t=out:st=0.008:d=0.037,aformat=sample_fmts=fltp:sample_rates=48000:channel_layouts=stereo', sfx.tick]);
  runFfmpeg(['-f', 'lavfi', '-i', 'sine=f=880:d=0.055', '-af', 'volume=0.15,afade=t=out:st=0.01:d=0.045,aformat=sample_fmts=fltp:sample_rates=48000:channel_layouts=stereo', sfx.click]);
  runFfmpeg(['-f', 'lavfi', '-i', 'sine=f=660:d=0.032', '-af', 'volume=0.07,afade=t=out:st=0.006:d=0.026,aformat=sample_fmts=fltp:sample_rates=48000:channel_layouts=stereo', sfx.pop]);
  runFfmpeg([
    '-f', 'lavfi', '-i', 'anullsrc=channel_layout=stereo:sample_rate=48000',
    '-filter_complex',
    'sine=f=587.33:d=0.28,volume=0.15,afade=t=in:ss=0:d=0.01,afade=t=out:st=0.05:d=0.23[c1];' +
      'sine=f=880.00:d=0.38,volume=0.14,adelay=85|85,afade=t=in:ss=0:d=0.01,afade=t=out:st=0.06:d=0.32[c2];' +
      '[0:a][c1][c2]amix=inputs=3:duration=first:normalize=0,aformat=sample_fmts=fltp:sample_rates=48000:channel_layouts=stereo',
    '-t', '0.48', sfx.chime,
  ]);
  return sfx;
}

function twoPassLoudnorm(inWav, outWav) {
  const p1 = spawnSync('ffmpeg', ['-y', '-i', inWav, '-af', 'loudnorm=I=-14:TP=-1.5:LRA=7:print_format=json', '-f', 'null', '-'], {
    encoding: 'utf8',
  });
  const m = (p1.stderr || '').match(/\{[\s\S]*"input_i"[\s\S]*\}/);
  if (!m) throw new Error(`loudnorm Pass 1 JSON parse failed:\n${(p1.stderr || '').slice(-400)}`);
  const ln = JSON.parse(m[0]);
  const af = `loudnorm=I=-14:TP=-1.5:LRA=7:measured_I=${ln.input_i}:measured_TP=${ln.input_tp}:measured_LRA=${ln.input_lra}:measured_thresh=${ln.input_thresh}:offset=${ln.target_offset}:linear=true`;
  runFfmpeg(['-i', inWav, '-af', af, '-ar', '48000', '-ac', '2', '-c:a', 'pcm_s16le', outWav]);
  return ln;
}

async function renderSafeZoneAuditPng(samplePng, outPng, title) {
  const overlaySvg = `
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">
    <rect x="0" y="0" width="${W}" height="280" fill="#EF4444" fill-opacity="0.34"/>
    <rect x="0" y="280" width="60" height="1120" fill="#EF4444" fill-opacity="0.28"/>
    <rect x="888" y="280" width="192" height="1120" fill="#EF4444" fill-opacity="0.34"/>
    <rect x="0" y="1400" width="${W}" height="520" fill="#EF4444" fill-opacity="0.38"/>
    <rect x="60" y="280" width="828" height="1120" fill="none" stroke="#34D399" stroke-width="4" stroke-dasharray="16 10"/>
    <circle cx="984" cy="860" r="34" fill="#FFFFFF" fill-opacity="0.45"/><text x="984" y="916" text-anchor="middle" font-family="Arial, sans-serif" font-size="18" font-weight="700" fill="#FFFFFF">Like</text>
    <circle cx="984" cy="990" r="34" fill="#FFFFFF" fill-opacity="0.45"/><text x="984" y="1046" text-anchor="middle" font-family="Arial, sans-serif" font-size="18" font-weight="700" fill="#FFFFFF">Chat</text>
    <circle cx="984" cy="1120" r="34" fill="#FFFFFF" fill-opacity="0.45"/><text x="984" y="1176" text-anchor="middle" font-family="Arial, sans-serif" font-size="18" font-weight="700" fill="#FFFFFF">Share</text>
    <rect x="44" y="1416" width="580" height="52" rx="26" fill="#000000" fill-opacity="0.72" stroke="#FFFFFF" stroke-opacity="0.45" stroke-width="2"/>
    <text x="72" y="1450" font-family="Arial, sans-serif" font-size="21" font-weight="700" fill="#FFFFFF">▶  Full Weimar Lesson Linked Here</text>
    <text x="44" y="1526" font-family="Arial, sans-serif" font-size="28" font-weight="800" fill="#FFFFFF">@historystep   [Subscribe]</text>
    <text x="44" y="1576" font-family="Arial, sans-serif" font-size="25" font-weight="600" fill="#E2E8F0">${escXml(title)}</text>
    <text x="540" y="150" text-anchor="middle" font-family="Arial Black, sans-serif" font-size="28" fill="#FFFFFF">TOP UI EXCLUSION (Y=0..280)</text>
    <text x="540" y="1720" text-anchor="middle" font-family="Arial Black, sans-serif" font-size="28" fill="#FFFFFF">BOTTOM UI EXCLUSION (Y=1400..1920)</text>
  </svg>`;
  await sharp(samplePng)
    .composite([{ input: Buffer.from(overlaySvg), left: 0, top: 0 }])
    .png({ compressionLevel: 6 })
    .toFile(outPng);
}

// ---------------------------------------------------------------------------
// ZERO-COOKIE STANDALONE 2-PASS IN-APP PREVIEW
// ---------------------------------------------------------------------------

function buildInAppPreviewHtml({ unitData, lesson, mp3Filename, timings, voiceLabel, avgWpm }) {
  const payload = JSON.stringify({
    unitTitle: unitData.unitTitle,
    lessonId: lesson.id,
    kt: lesson.kt,
    title: lesson.title,
    lensLabel: lesson.lensLabel,
    hookQuestion: lesson.hookQuestion,
    boards: unitData.boards,
    nodes: lesson.nodes,
    judgement: lesson.judgement,
    timings,
  }).replace(/</g, '\\u003c');

  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>Rapid Map (2-Pass) — ${escXml(lesson.hookQuestion)} | HistoryStep</title>
<style>
  :root {
    --bg: #070b14;
    --border: #24324d;
    --gold: #fcc934;
    --emerald: #10b981;
    --text: #f8fafc;
    --muted: #94a3b8;
  }
  * { box-sizing: border-box; margin: 0; padding: 0; }
  body {
    font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
    background: radial-gradient(circle at 50% -10%, #172554 0%, #070b14 58%);
    color: var(--text);
    min-height: 100vh;
    padding: 18px 14px 48px;
    display: flex;
    justify-content: center;
  }
  .shell { width: 100%; max-width: 780px; display: flex; flex-direction: column; gap: 12px; }
  .topbar {
    display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 8px;
    background: rgba(15, 23, 42, 0.9); border: 1px solid var(--border); border-radius: 14px; padding: 11px 15px;
  }
  .brand-pill {
    font-size: 0.76rem; font-weight: 800; letter-spacing: 0.08em; text-transform: uppercase; color: var(--gold);
  }
  .meta-note { font-size: 0.74rem; color: var(--muted); }
  .mode-tabs {
    display: flex; gap: 6px; background: #0b1220; border: 1px solid var(--border); border-radius: 10px; padding: 4px;
    font-size: 0.77rem; font-weight: 700;
  }
  .mode-tab { flex: 1; text-align: center; padding: 7px 10px; border-radius: 7px; color: var(--muted); user-select: none; }
  .mode-tab.active { background: var(--gold); color: #0b1220; }
  .stage {
    background: linear-gradient(180deg, rgba(17, 28, 51, 0.95), rgba(11, 18, 32, 0.98));
    border: 1px solid var(--border); border-radius: 20px; padding: 16px; display: flex; flex-direction: column; gap: 10px;
  }
  .root-card {
    border: 2.5px solid var(--gold); border-radius: 14px; padding: 12px 16px;
    background: linear-gradient(135deg, #162447, #0f172a); text-align: center; cursor: pointer;
  }
  .root-eyebrow { font-size: 0.68rem; font-weight: 800; letter-spacing: 0.1em; color: var(--gold); text-transform: uppercase; margin-bottom: 3px; }
  .root-title { font-size: clamp(1.1rem, 3.6vw, 1.48rem); font-weight: 900; line-height: 1.2; }
  .spine { position: relative; display: flex; flex-direction: column; gap: 10px; padding-left: 36px; }
  .spine::before { content: ""; position: absolute; left: 13px; top: 4px; bottom: 4px; width: 3px; background: #24324d; border-radius: 2px; }
  .node-card {
    position: relative; border-radius: 14px; border: 2px solid #24324d; background: #0d1628; padding: 11px 13px;
    cursor: pointer; transition: opacity 0.22s ease, border-color 0.2s ease, box-shadow 0.2s ease; opacity: 0.34;
  }
  .node-card::before {
    content: attr(data-num); position: absolute; left: -36px; top: 50%; transform: translateY(-50%);
    width: 26px; height: 26px; border-radius: 999px; background: #1e293b; color: #94a3b8; border: 2px solid #0b1220;
    display: flex; align-items: center; justify-content: center; font-weight: 900; font-size: 0.78rem;
  }
  .node-card.revealed { opacity: 0.88; border-color: var(--node-color); }
  .node-card.revealed::before { background: var(--node-color); color: #0b1220; }
  .node-card.active {
    opacity: 1; background: #14223d;
    box-shadow: 0 0 0 3px color-mix(in srgb, var(--node-color) 28%, transparent);
  }
  .node-card.pass2-active {
    opacity: 1; background: #14223d; border-color: #fbbf24;
    box-shadow: 0 0 0 3px rgba(251, 191, 36, 0.28);
  }
  .node-card.pass2-active::before { background: #fbbf24; color: #0b1220; }
  .node-card.dim { opacity: 0.62; }
  .node-card.winner {
    opacity: 1; background: #063b2d; border-color: #34d399;
    box-shadow: 0 0 0 3px rgba(16, 185, 129, 0.30);
  }
  .node-card.winner::before { background: #34d399; color: #052e16; }
  .node-top { display: flex; align-items: center; justify-content: space-between; gap: 8px; }
  .winner-pill {
    display: none; background: #10b981; color: #052e16; font-size: 0.6rem; font-weight: 900;
    letter-spacing: 0.06em; text-transform: uppercase; padding: 2px 8px; border-radius: 999px;
  }
  .node-card.winner .winner-pill { display: inline-block; }
  .node-tag { font-size: 0.66rem; font-weight: 800; letter-spacing: 0.09em; color: var(--node-color); text-transform: uppercase; }
  .node-card.winner .node-tag { color: #34d399; }
  .node-head { font-size: clamp(0.98rem, 2.9vw, 1.12rem); font-weight: 800; margin-top: 2px; }
  .chips-row { display: flex; flex-wrap: wrap; gap: 5px; margin-top: 6px; }
  .chip {
    font-size: 0.72rem; font-weight: 700; color: #f1f5f9; background: rgba(7, 11, 20, 0.85);
    border: 1.4px solid color-mix(in srgb, var(--node-color) 65%, transparent); border-radius: 999px; padding: 2px 9px;
    transition: opacity 0.18s ease, border-color 0.18s ease;
  }
  .chip.chip-hidden { opacity: 0.16; }
  .chip.chip-pop { border-color: #ffffff; background: #17284a; }
  .node-card.winner .chip { border-color: rgba(52, 211, 153, 0.8); }
  .judge-bar {
    margin-top: 8px; border-radius: 9px; padding: 7px 11px; font-size: 0.78rem;
    border: 1.2px dashed #1e293b; background: rgba(8, 14, 26, 0.65); color: #64748b;
    display: flex; flex-wrap: wrap; align-items: center; gap: 6px;
  }
  .judge-bar.stamped {
    border-style: solid; border-color: #f59e0b; background: #1b263b; color: #f8fafc; font-weight: 700;
  }
  .node-card.winner .judge-bar.stamped {
    border-color: #34d399; background: #052e16; color: #ffffff;
  }
  .judge-role {
    font-size: 0.66rem; font-weight: 900; letter-spacing: 0.06em; color: #fbbf24; text-transform: uppercase;
  }
  .node-card.winner .judge-role { color: #34d399; }
  .verdict-card {
    border-radius: 14px; border: 2.5px solid #26493e; background: #062b22; padding: 12px 15px; cursor: pointer;
    opacity: 0.34; transition: opacity 0.25s ease, border-color 0.25s ease;
  }
  .verdict-card.active { opacity: 1; border-color: #34d399; background: #064e3b; }
  .verdict-badge {
    display: inline-block; background: #10b981; color: #052e16; font-size: 0.65rem; font-weight: 900;
    letter-spacing: 0.08em; text-transform: uppercase; padding: 3px 10px; border-radius: 999px; margin-bottom: 5px;
  }
  .verdict-head { font-size: clamp(1.02rem, 3.1vw, 1.2rem); font-weight: 900; color: #fff; }
  .verdict-sub { font-size: 0.82rem; color: #a7f3d0; margin-top: 2px; font-weight: 600; }
  .blurt-mask .maskable { filter: blur(8px); user-select: none; transition: filter 0.18s ease; }
  .blurt-mask.peek .maskable { filter: none; }
  .blurt-hint { display: none; font-size: 0.68rem; color: var(--gold); font-weight: 700; margin-top: 4px; }
  .blurt-mask:not(.peek) .blurt-hint { display: block; }
  .caption-bar {
    min-height: 50px; background: #070b14; border: 1px solid var(--border); border-radius: 11px; padding: 9px 13px;
    font-size: 0.9rem; line-height: 1.38; color: #e2e8f0; display: flex; align-items: center; justify-content: center; text-align: center;
  }
  .caption-bar.blurt-hidden { color: var(--gold); font-weight: 700; font-size: 0.84rem; }
  .progress-track { width: 100%; height: 7px; border-radius: 999px; background: #1e293b; overflow: hidden; cursor: pointer; }
  .progress-fill { height: 100%; width: 0%; background: linear-gradient(90deg, #38bdf8, #fcc934, #10b981); }
  .controls { display: flex; flex-wrap: wrap; gap: 8px; align-items: center; justify-content: space-between; }
  .btn-group { display: flex; flex-wrap: wrap; gap: 6px; align-items: center; }
  button {
    font-family: inherit; font-size: 0.82rem; font-weight: 800; border-radius: 10px; border: 1px solid var(--border);
    background: #162238; color: var(--text); padding: 8px 12px; cursor: pointer;
  }
  button.primary { background: var(--gold); color: #0b1220; border-color: var(--gold); }
  button.active-toggle { background: #064e3b; border-color: #34d399; color: #ecfdf5; }
  button.spd { padding: 6px 9px; font-size: 0.74rem; }
  button.spd.sel { background: #2563eb; border-color: #60a5fa; }
  .time-readout { font-size: 0.76rem; color: var(--muted); font-variant-numeric: tabular-nums; margin-left: 4px; }
  .footer-note { text-align: center; font-size: 0.72rem; color: var(--muted); line-height: 1.45; }
</style>
</head>
<body>
<div class="shell">
  <div class="topbar">
    <div class="brand-pill">⚡ HistoryStep · 2-Pass Rapid Map</div>
    <div class="meta-note" id="meta-info"></div>
  </div>

  <div class="mode-tabs">
    <div class="mode-tab active">⚡ Rapid Map (Facts + Judgement)</div>
    <div class="mode-tab">🎬 Quick Story (2–3m)</div>
    <div class="mode-tab">📄 6-Card Sheet</div>
  </div>

  <div class="stage">
    <div class="root-card" id="root-card">
      <div class="root-eyebrow" id="root-eyebrow"></div>
      <div class="root-title" id="root-title"></div>
    </div>

    <div class="spine" id="nodes-host"></div>

    <div class="verdict-card" id="verdict-card">
      <div class="verdict-badge" id="verdict-badge"></div>
      <div class="verdict-head maskable" id="verdict-head"></div>
      <div class="verdict-sub maskable" id="verdict-sub"></div>
      <div class="blurt-hint">Tap to reveal overall verdict</div>
    </div>

    <div class="caption-bar" id="caption-bar"></div>
    <div class="progress-track" id="progress-track"><div class="progress-fill" id="progress-fill"></div></div>

    <div class="controls">
      <div class="btn-group">
        <button class="primary" id="btn-play">▶ Play 2-Pass Map</button>
        <button id="btn-replay">↺ Replay</button>
        <button id="btn-blurt">🧠 Hide &amp; Blurt</button>
        <span class="time-readout" id="time-readout">0:00 / 0:00</span>
      </div>
      <div class="btn-group" id="speed-group">
        <button class="spd" data-spd="0.9">0.9×</button>
        <button class="spd sel" data-spd="1.0">1.0×</button>
        <button class="spd" data-spd="1.15">1.15×</button>
        <button class="spd" data-spd="1.25">1.25×</button>
      </div>
    </div>
  </div>

  <div class="footer-note">
    Zero-cookie standalone preview • Paired with YouTube Short MP4 from the same JSON source<br>
    Audio: <strong>Zero-Music Studio Audio (Pure Voice + Micro-Clicks)</strong> • ${escXml(voiceLabel)} • <strong>${avgWpm.toFixed(0)} WPM</strong>
  </div>
</div>

<audio id="audio" preload="metadata" src="./${escXml(mp3Filename)}"></audio>
<script>
const DATA = ${payload};
const audio = document.getElementById('audio');
const btnPlay = document.getElementById('btn-play');
const btnReplay = document.getElementById('btn-replay');
const btnBlurt = document.getElementById('btn-blurt');
const nodesHost = document.getElementById('nodes-host');
const verdictCard = document.getElementById('verdict-card');
const captionBar = document.getElementById('caption-bar');
const progressFill = document.getElementById('progress-fill');
const progressTrack = document.getElementById('progress-track');
const timeReadout = document.getElementById('time-readout');

document.getElementById('meta-info').textContent = DATA.kt + ' · ' + DATA.unitTitle;
document.getElementById('root-eyebrow').textContent = '⚡ 2-PASS RAPID MAP • ' + DATA.lensLabel;
document.getElementById('root-title').textContent = DATA.hookQuestion;
document.getElementById('verdict-badge').textContent = DATA.judgement.badge;
document.getElementById('verdict-head').textContent = DATA.judgement.headline;
document.getElementById('verdict-sub').textContent = DATA.judgement.sub;

let blurtOn = false;
let lastSpokenText = '';
const winIdx = typeof DATA.judgement.winningNodeIndex === 'number' ? DATA.judgement.winningNodeIndex : -1;

function renderCaption() {
  if (blurtOn) {
    captionBar.classList.add('blurt-hidden');
    captionBar.textContent = '🧠 Blurt mode active — recall the facts AND mini-judgement for each box, then tap to check.';
  } else {
    captionBar.classList.remove('blurt-hidden');
    captionBar.textContent = lastSpokenText;
  }
}

const nodeEls = DATA.nodes.map((n, idx) => {
  const el = document.createElement('div');
  el.className = 'node-card';
  el.dataset.num = String(idx + 1);
  el.style.setProperty('--node-color', n.color);
  const chipsHtml = (n.chips || []).map((c) => '<span class="chip">' + c + '</span>').join('');
  el.innerHTML =
    '<div class="node-top"><div class="node-tag">' + n.tag + '</div><span class="winner-pill">★ Decisive</span></div>' +
    '<div class="node-head maskable">' + n.headline + '</div>' +
    '<div class="chips-row maskable">' + chipsHtml + '</div>' +
    '<div class="judge-bar maskable" data-jbar="1">JUDGEMENT PASS NEXT</div>' +
    '<div class="blurt-hint">Tap to reveal facts &amp; judgement</div>';
  el.addEventListener('click', () => {
    if (blurtOn && !el.classList.contains('peek')) {
      el.classList.add('peek');
      return;
    }
    const seg = DATA.timings.beats[idx + 1];
    if (seg) {
      audio.currentTime = seg.start;
      updateStage(seg.start);
      audio.play().catch(() => {});
    }
  });
  nodesHost.appendChild(el);
  return el;
});

verdictCard.addEventListener('click', () => {
  if (blurtOn && !verdictCard.classList.contains('peek')) {
    verdictCard.classList.add('peek');
    return;
  }
  const seg = DATA.timings.beats[4];
  if (seg) {
    audio.currentTime = seg.start;
    updateStage(seg.start);
    audio.play().catch(() => {});
  }
});

document.getElementById('root-card').addEventListener('click', () => {
  audio.currentTime = 0;
  updateStage(0);
  audio.play().catch(() => {});
});

function fmt(sec) {
  const s = Math.max(0, Math.floor(sec || 0));
  return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0');
}

function updateStage(t) {
  const beats = DATA.timings.beats;
  const total = DATA.timings.totalAudioDuration || audio.duration || 1;
  let activeIdx = 0;
  for (let i = 0; i < beats.length; i++) {
    if (t >= beats[i].start - 0.02) activeIdx = i;
  }
  nodeEls.forEach((el, idx) => {
    const isP1 = activeIdx === idx + 1;
    const isP2 = activeIdx === 5 + idx;
    const isStamped = activeIdx >= 5 + idx;
    const isWin = idx === winIdx && (isP2 || activeIdx === 7);
    el.classList.toggle('revealed', activeIdx >= idx + 1);
    el.classList.toggle('active', isP1);
    el.classList.toggle('pass2-active', isP2 && idx !== winIdx);
    el.classList.toggle('winner', isWin);
    el.classList.toggle('dim', activeIdx >= 5 && activeIdx < 7 && !isP2);

    const chipEls = el.querySelectorAll('.chip');
    let visCount = 3;
    if (isP1 && beats[idx + 1]) {
      const bt = beats[idx + 1];
      const frac = Math.max(0, (t - bt.start) / Math.max(0.5, bt.voiceEnd));
      visCount = frac < 0.34 ? 1 : frac < 0.67 ? 2 : 3;
    } else if (activeIdx < idx + 1) {
      visCount = 0;
    }
    chipEls.forEach((ce, ci) => {
      ce.classList.toggle('chip-hidden', ci >= visCount);
      ce.classList.toggle('chip-pop', isP1 && ci === visCount - 1);
    });

    const jbar = el.querySelector('[data-jbar]');
    if (isStamped && DATA.nodes[idx].judgementLine) {
      jbar.classList.add('stamped');
      const role = idx === winIdx ? '★ DECISIVE →' : 'ROLE →';
      jbar.innerHTML = '<span class="judge-role">' + role + '</span><span>' + DATA.nodes[idx].judgementLine + '</span>';
    } else {
      jbar.classList.remove('stamped');
      jbar.textContent = 'JUDGEMENT PASS NEXT';
    }
  });
  verdictCard.classList.toggle('active', activeIdx >= 4);
  const b = beats[activeIdx];
  if (b) lastSpokenText = b.spoken;
  renderCaption();
  progressFill.style.width = Math.min(100, (t / total) * 100) + '%';
  timeReadout.textContent = fmt(t) + ' / ' + fmt(total);
}

// Show finished 2-pass state on initial load
updateStage(DATA.timings.beats[DATA.timings.beats.length - 1].start);

btnPlay.addEventListener('click', () => {
  if (audio.paused) {
    if (audio.currentTime >= (DATA.timings.totalAudioDuration || 99) - 0.2) audio.currentTime = 0;
    audio.play().catch(() => {});
  } else {
    audio.pause();
  }
});

btnReplay.addEventListener('click', () => {
  audio.currentTime = 0;
  updateStage(0);
  audio.play().catch(() => {});
});

btnBlurt.addEventListener('click', () => {
  blurtOn = !blurtOn;
  btnBlurt.classList.toggle('active-toggle', blurtOn);
  btnBlurt.textContent = blurtOn ? '👀 Reveal All' : '🧠 Hide & Blurt';
  nodeEls.forEach((el) => {
    el.classList.toggle('blurt-mask', blurtOn);
    el.classList.remove('peek');
  });
  verdictCard.classList.toggle('blurt-mask', blurtOn);
  verdictCard.classList.remove('peek');
  renderCaption();
});

audio.addEventListener('play', () => { btnPlay.textContent = '⏸ Pause'; });
audio.addEventListener('pause', () => { btnPlay.textContent = '▶ Play 2-Pass Map'; });
audio.addEventListener('ended', () => {
  btnPlay.textContent = '▶ Play 2-Pass Map';
  updateStage(DATA.timings.beats[DATA.timings.beats.length - 1].start);
});
audio.addEventListener('timeupdate', () => updateStage(audio.currentTime));

progressTrack.addEventListener('click', (e) => {
  const rect = progressTrack.getBoundingClientRect();
  const frac = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
  const dur = DATA.timings.totalAudioDuration || audio.duration || 1;
  audio.currentTime = frac * dur;
  updateStage(audio.currentTime);
});

document.querySelectorAll('#speed-group .spd').forEach((btn) => {
  btn.addEventListener('click', () => {
    const spd = parseFloat(btn.dataset.spd);
    audio.playbackRate = spd;
    document.querySelectorAll('#speed-group .spd').forEach((b) => b.classList.remove('sel'));
    btn.classList.add('sel');
  });
});
</script>
</body>
</html>`;
}

// ---------------------------------------------------------------------------
// MAIN COMPILER
// ---------------------------------------------------------------------------

async function main() {
  const args = parseArgs(process.argv);
  if (!['edge', 'gcp_chirp3'].includes(args.tts)) {
    throw new Error(`Unsupported --tts=${args.tts}. Use --tts=gcp_chirp3 or --tts=edge.`);
  }

  const dataPath = path.join(ROOT, 'data', 'rapid_recap', `${args.unit}.json`);
  if (!fs.existsSync(dataPath)) throw new Error(`Missing dataset: ${dataPath}`);
  const unitData = JSON.parse(fs.readFileSync(dataPath, 'utf8'));
  const lesson = unitData.lessons.find((l) => l.id === args.lesson);
  if (!lesson) throw new Error(`Lesson "${args.lesson}" not found in ${dataPath}`);

  const isTwoPass = Boolean(
    lesson.judgement?.introSpoken && lesson.nodes.every((n) => n.judgementSpoken && n.judgementLine)
  );
  if (!isTwoPass) {
    throw new Error(`Lesson "${lesson.id}" is missing 2-pass fields (judgement.introSpoken + nodes[].judgementSpoken).`);
  }

  const OUT_DIR = path.join(ROOT, 'exports', 'youtube', unitData.unitId, `RAPID_MAP_PILOT_${lesson.id}`);
  const PREVIEW_DIR = path.join(OUT_DIR, '_previews');
  const CACHE_DIR = path.join(OUT_DIR, args.tts === 'gcp_chirp3' ? '_tts_cache_gcp_chirp3' : '_tts_cache_edge');
  const TMP_DIR = path.join(OUT_DIR, '_tmp');
  fs.mkdirSync(OUT_DIR, { recursive: true });
  fs.mkdirSync(PREVIEW_DIR, { recursive: true });
  fs.mkdirSync(CACHE_DIR, { recursive: true });
  fs.rmSync(TMP_DIR, { recursive: true, force: true });
  fs.mkdirSync(TMP_DIR, { recursive: true });

  const voiceLabel =
    args.tts === 'gcp_chirp3'
      ? `2-Voice Studio British — Chirp 3: HD (Orus + Kore)`
      : `Edge Preview (${EDGE_VOICE}, ${EDGE_RATE})`;

  console.log(`\n====================================================================`);
  console.log(`⚡ Compiling 2-Pass Rapid Map Prototype: ${unitData.unitId} / ${lesson.id}`);
  console.log(`   Question: "${lesson.hookQuestion}"`);
  console.log(`   Voice:    ${voiceLabel}`);
  console.log(`====================================================================`);

  const rawBeats = [
    { id: 'b0_hook', spoken: lesson.hookSpoken, sfx: 'tick', voice: CHIRP3_FACTS_VOICE, rate: CHIRP3_FACTS_RATE, pad: BETWEEN_BEAT_PAD_SEC },
    { id: 'b1_node1', spoken: lesson.nodes[0].spoken, sfx: 'click', voice: CHIRP3_FACTS_VOICE, rate: CHIRP3_FACTS_RATE, pad: BETWEEN_BEAT_PAD_SEC },
    { id: 'b2_node2', spoken: lesson.nodes[1].spoken, sfx: 'click', voice: CHIRP3_FACTS_VOICE, rate: CHIRP3_FACTS_RATE, pad: BETWEEN_BEAT_PAD_SEC },
    { id: 'b3_node3', spoken: lesson.nodes[2].spoken, sfx: 'click', voice: CHIRP3_FACTS_VOICE, rate: CHIRP3_FACTS_RATE, pad: PRE_VERDICT_PAD_SEC },
    { id: 'b4_verdict_intro', spoken: lesson.judgement.introSpoken, sfx: 'chime', voice: CHIRP3_VERDICT_VOICE, rate: CHIRP3_VERDICT_RATE, pad: BETWEEN_BEAT_PAD_SEC },
    { id: 'b5_judge1', spoken: lesson.nodes[0].judgementSpoken, sfx: 'click', voice: CHIRP3_VERDICT_VOICE, rate: CHIRP3_VERDICT_RATE, pad: BETWEEN_BEAT_PAD_SEC },
    { id: 'b6_judge2', spoken: lesson.nodes[1].judgementSpoken, sfx: 'click', voice: CHIRP3_VERDICT_VOICE, rate: CHIRP3_VERDICT_RATE, pad: BETWEEN_BEAT_PAD_SEC },
    { id: 'b7_judge3', spoken: lesson.nodes[2].judgementSpoken, sfx: 'chime', voice: CHIRP3_VERDICT_VOICE, rate: CHIRP3_VERDICT_RATE, pad: 0.14 },
  ];

  if (args.tts === 'gcp_chirp3') {
    synthChirp3Batch(rawBeats, CACHE_DIR, TMP_DIR);
  }

  const timeline = [];
  let cursor = 0;
  for (let i = 0; i < rawBeats.length; i++) {
    const rb = rawBeats[i];
    const rawWav = path.join(CACHE_DIR, `${rb.id}.raw.wav`);
    const wordsJson = path.join(CACHE_DIR, `${rb.id}.words.json`);
    const words =
      args.tts === 'gcp_chirp3'
        ? JSON.parse(fs.readFileSync(wordsJson, 'utf8'))
        : synthEdgeWithWordBoundaries(rb.spoken, rawWav, wordsJson);

    let tempo = 1.0;
    if (args.tts === 'gcp_chirp3') {
      const metaPath = path.join(CACHE_DIR, `${rb.id}.words.meta.json`);
      if (fs.existsSync(metaPath)) {
        try {
          const meta = JSON.parse(fs.readFileSync(metaPath, 'utf8'));
          if (typeof meta.rate === 'number' && meta.rate > 0 && meta.rate < rb.rate - 0.02) {
            tempo = Math.min(1.12, rb.rate / meta.rate);
          }
        } catch {
          tempo = 1.0;
        }
      }
    }
    const trimmedWav = path.join(TMP_DIR, `${rb.id}.trim.wav`);
    const seg = trimBeatAudio(rawWav, words, trimmedWav, rb.pad, tempo);
    const wc = rb.spoken.split(/\s+/).filter(Boolean).length;
    console.log(`   ${rb.id.padEnd(16)} | ${seg.dur.toFixed(2)}s (voice ${seg.voiceEnd.toFixed(2)}s @ ${tempo.toFixed(2)}x) | ${String(wc).padStart(2)}w | ${((wc / seg.voiceEnd) * 60).toFixed(0)} WPM | rawTailLeft=${seg.clippedTail.toFixed(2)}s`);
    timeline.push({
      stageIdx: i,
      id: rb.id,
      spoken: rb.spoken,
      sfx: rb.sfx,
      voice: args.tts === 'gcp_chirp3' ? rb.voice : EDGE_VOICE,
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
  console.log(`\n⏱️  Voice: ${totalVoiceDur.toFixed(2)}s | Video (+${FINAL_HOLD_SEC}s hold): ${totalVideoDur.toFixed(2)}s | ${totalWords} words (${avgWpm.toFixed(1)} WPM incl. pauses)`);

  // Write timings JSON
  const timingsPath = path.join(OUT_DIR, `rapid_map_${lesson.id}.timings.json`);
  const timingsPayload = {
    unitId: unitData.unitId,
    lessonId: lesson.id,
    mode: '2-pass',
    voice: voiceLabel,
    avgWpm: Number(avgWpm.toFixed(1)),
    totalAudioDuration: Number(totalVoiceDur.toFixed(3)),
    totalVideoDuration: Number(totalVideoDur.toFixed(3)),
    beats: timeline.map((b) => ({
      stageIdx: b.stageIdx,
      id: b.id,
      voice: b.voice,
      start: Number(b.start.toFixed(3)),
      dur: Number(b.dur.toFixed(3)),
      voiceEnd: Number(b.voiceEnd.toFixed(3)),
      spoken: b.spoken,
      words: b.words.map((w) => ({ text: w.text, start: Number(w.start.toFixed(3)), end: Number(w.end.toFixed(3)) })),
    })),
  };
  fs.writeFileSync(timingsPath, JSON.stringify(timingsPayload, null, 2), 'utf8');

  // Build SINGLE zero-music audio master
  const voxConcat = path.join(TMP_DIR, 'vox_concat.txt');
  fs.writeFileSync(voxConcat, timeline.map((b) => `file '${b.wav.replace(/\\/g, '/')}'`).join('\n'), 'utf8');
  const voiceRawWav = path.join(TMP_DIR, 'voice_raw.wav');
  runFfmpeg(['-f', 'concat', '-safe', '0', '-i', voxConcat, '-ar', '48000', '-ac', '2', '-c:a', 'pcm_s16le', voiceRawWav]);

  const sfxBank = buildSfxBank(TMP_DIR);
  const sfxEvents = [];
  timeline.forEach((b) => {
    if (sfxBank[b.sfx]) sfxEvents.push({ file: sfxBank[b.sfx], ms: Math.max(0, Math.round(b.start * 1000)) });
    if (b.stageIdx >= 1 && b.stageIdx <= 3) {
      sfxEvents.push({ file: sfxBank.pop, ms: Math.round((b.start + b.voiceEnd * 0.34) * 1000) });
      sfxEvents.push({ file: sfxBank.pop, ms: Math.round((b.start + b.voiceEnd * 0.67) * 1000) });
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
  const lnInfo = twoPassLoudnorm(appPremixWav, appMasterWav);
  const mp3Filename = `rapid_map_${lesson.id}.mp3`;
  const appMp3Path = path.join(OUT_DIR, mp3Filename);
  runFfmpeg(['-i', appMasterWav, '-c:a', 'libmp3lame', '-b:a', '128k', '-ar', '48000', '-ac', '2', appMp3Path]);
  console.log(`🎧 Exported ZERO-MUSIC app MP3 -> ${path.relative(ROOT, appMp3Path)} | input_i=${lnInfo.input_i} LUFS`);

  const shortMasterWav = path.join(TMP_DIR, 'short_master_14lufs.wav');
  runFfmpeg(['-i', appMasterWav, '-af', `apad=pad_dur=${FINAL_HOLD_SEC.toFixed(3)}`, '-t', totalVideoDur.toFixed(3), '-ar', '48000', '-ac', '2', '-c:a', 'pcm_s16le', shortMasterWav]);

  // Render 8 stage clips (14 visual states total: Hook + 3x3 staggered chips + Verdict Intro + 3 Judgement stamps)
  const stageClips = [];
  const stageDurs = timeline.map((b, i) => (i === timeline.length - 1 ? b.dur + FINAL_HOLD_SEC : b.dur));

  for (let i = 0; i < timeline.length; i++) {
    const bt = timeline[i];
    const totalStageDur = stageDurs[i] + (i < timeline.length - 1 ? XFADE_SEC : 0);
    const clipOut = path.join(TMP_DIR, `stage_${i}.mp4`);

    if (i >= 1 && i <= 3) {
      const d1 = bt.voiceEnd * 0.34;
      const d2 = bt.voiceEnd * 0.33;
      const d3 = Math.max(0.2, totalStageDur - d1 - d2);
      const subDurs = [d1, d2, d3];
      const subMp4s = [];
      for (let c = 1; c <= 3; c++) {
        const svg = buildMindMapStageSvg(lesson, i, c);
        const pngPath = path.join(TMP_DIR, `stage_${i}_c${c}.png`);
        const subMp4 = path.join(TMP_DIR, `stage_${i}_c${c}.mp4`);
        await sharp(Buffer.from(svg)).png({ compressionLevel: 5 }).toFile(pngPath);
        runFfmpeg([
          '-loop', '1', '-framerate', '30', '-t', subDurs[c - 1].toFixed(3), '-i', pngPath,
          '-c:v', 'libx264', '-profile:v', 'high', '-level', '4.2',
          '-r', '30', '-g', '30', '-pix_fmt', 'yuv420p', '-preset', 'veryfast', '-crf', '18', '-an',
          subMp4,
        ]);
        subMp4s.push(subMp4);
      }
      const catTxt = path.join(TMP_DIR, `stage_${i}_cat.txt`);
      fs.writeFileSync(catTxt, subMp4s.map((f) => `file '${f.replace(/\\/g, '/')}'`).join('\n'), 'utf8');
      runFfmpeg(['-f', 'concat', '-safe', '0', '-i', catTxt, '-c', 'copy', clipOut]);
    } else {
      const svg = buildMindMapStageSvg(lesson, i, 3);
      const pngPath = path.join(TMP_DIR, `stage_${i}.png`);
      await sharp(Buffer.from(svg)).png({ compressionLevel: 5 }).toFile(pngPath);
      runFfmpeg([
        '-loop', '1', '-framerate', '30', '-t', totalStageDur.toFixed(3), '-i', pngPath,
        '-c:v', 'libx264', '-profile:v', 'high', '-level', '4.2',
        '-r', '30', '-g', '30', '-pix_fmt', 'yuv420p', '-preset', 'veryfast', '-crf', '18', '-an',
        clipOut,
      ]);
    }
    stageClips.push(clipOut);
  }
  console.log('🗺️  Rendered 14 staggered 2-pass 1080×1920 mind-map states.');

  const vidInputs = [];
  stageClips.forEach((p) => vidInputs.push('-i', p));

  const xfFilters = [];
  let running = 0;
  let prev = '[0:v]';
  for (let i = 0; i < stageClips.length - 1; i++) {
    running += stageDurs[i];
    const outLbl = i === stageClips.length - 2 ? '[xfout]' : `[x${i + 1}]`;
    xfFilters.push(`${prev}[${i + 1}:v]xfade=transition=fade:duration=${XFADE_SEC.toFixed(2)}:offset=${running.toFixed(3)}${outLbl}`);
    prev = outLbl;
  }
  xfFilters.push(`[xfout]noise=c0s=4:c0f=t+u,format=yuv420p[vraw]`);

  const rawVideoMp4 = path.join(TMP_DIR, 'video_raw.mp4');
  runFfmpeg([
    ...vidInputs,
    '-filter_complex', xfFilters.join(';'),
    '-map', '[vraw]',
    '-t', totalVideoDur.toFixed(3),
    '-c:v', 'libx264', '-profile:v', 'high', '-level', '4.2',
    '-r', '30', '-g', '30', '-pix_fmt', 'yuv420p', '-preset', 'veryfast', '-crf', '18', '-an',
    rawVideoMp4,
  ]);

  const assPath = path.join(OUT_DIR, `rapid_map_${lesson.id}.ass`);
  fs.writeFileSync(assPath, buildAssScript(lesson.hookQuestion, timeline), 'utf8');
  const assRel = path.relative(ROOT, assPath).replace(/\\/g, '/');
  const fontsRel = path.relative(ROOT, FONTS_DIR).replace(/\\/g, '/');

  const finalMp4Path = path.join(OUT_DIR, `SHORT_RAPID_MAP_${unitData.unitId}_${lesson.id}.mp4`);
  runFfmpeg([
    '-i', rawVideoMp4,
    '-i', shortMasterWav,
    '-vf', `ass=filename='${assRel}':fontsdir='${fontsRel}',format=yuv420p`,
    '-c:v', 'libx264', '-profile:v', 'high', '-level', '4.2',
    '-b:v', '8M', '-maxrate', '10M', '-bufsize', '16M',
    '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709',
    '-r', '30', '-g', '30', '-pix_fmt', 'yuv420p', '-preset', 'medium',
    '-c:a', 'aac', '-b:a', '192k', '-ar', '48000', '-ac', '2',
    '-movflags', '+faststart',
    '-shortest',
    finalMp4Path,
  ]);
  console.log(`🎬 Muxed final 2-Pass Short MP4 -> ${path.relative(ROOT, finalMp4Path)}`);

  // Extract preview frames: Node 2 (Pass 1), Judge 1 (Pass 2 sweep), Verdict Final (all 3 stamped + Winner emerald)
  const tNode2 = timeline[2].start + timeline[2].voiceEnd * 0.55;
  const tJudge1 = timeline[5].start + timeline[5].voiceEnd * 0.55;
  const tVerdict = timeline[7].start + timeline[7].voiceEnd * 0.72;

  const frameNode2 = path.join(PREVIEW_DIR, 'frame_node2.png');
  const frameJudge1 = path.join(PREVIEW_DIR, 'frame_judge1.png');
  const frameVerdict = path.join(PREVIEW_DIR, 'frame_verdict.png');
  runFfmpeg(['-ss', tNode2.toFixed(3), '-i', finalMp4Path, '-frames:v', '1', frameNode2]);
  runFfmpeg(['-ss', tJudge1.toFixed(3), '-i', finalMp4Path, '-frames:v', '1', frameJudge1]);
  runFfmpeg(['-ss', tVerdict.toFixed(3), '-i', finalMp4Path, '-frames:v', '1', frameVerdict]);

  const safeZonePng = path.join(PREVIEW_DIR, 'safezone_audit.png');
  await renderSafeZoneAuditPng(frameVerdict, safeZonePng, lesson.hookQuestion);

  const panelW = 360;
  const panelH = 640;
  const p0 = await sharp(frameNode2).resize(panelW, panelH).toBuffer();
  const p1 = await sharp(frameJudge1).resize(panelW, panelH).toBuffer();
  const p2 = await sharp(frameVerdict).resize(panelW, panelH).toBuffer();
  const contactPath = path.join(PREVIEW_DIR, 'contact_sheet.png');
  await sharp({
    create: { width: panelW * 3 + 40, height: panelH + 20, channels: 4, background: { r: 7, g: 11, b: 20, alpha: 1 } },
  })
    .composite([
      { input: p0, left: 10, top: 10 },
      { input: p1, left: panelW + 20, top: 10 },
      { input: p2, left: panelW * 2 + 30, top: 10 },
    ])
    .png({ compressionLevel: 6 })
    .toFile(contactPath);

  const htmlPath = path.join(OUT_DIR, 'in_app_preview.html');
  fs.writeFileSync(
    htmlPath,
    buildInAppPreviewHtml({ unitData, lesson, mp3Filename, timings: timingsPayload, voiceLabel, avgWpm }),
    'utf8'
  );
  console.log(`🌐 Wrote zero-cookie 2-pass in-app preview -> ${path.relative(ROOT, htmlPath)}`);

  fs.rmSync(TMP_DIR, { recursive: true, force: true });
  console.log(`\n✅ DONE! Check outputs in: ${path.relative(ROOT, OUT_DIR)}`);
}

main().catch((err) => {
  console.error('❌ Render failed:', err);
  process.exit(1);
});
