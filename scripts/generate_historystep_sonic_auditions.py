"""
scripts/generate_historystep_sonic_auditions.py

Synthesizes 3 acoustic, broadcast-grade HistoryStep Sonic Logo palettes (Intro + Outro each)
centered on the visual emblem's "4 Rising Steps" motif: D4 -> E4 -> F#4 -> A4 (+ D5 resolve).

Outputs 48 kHz stereo WAV and 192 kbps MP3 into:
  exports/youtube/_brand_audition/sonic_logos/

Palettes:
  1. Sonic_1_Felt_Piano_Cello     — Warm documentary felt piano + low bowed D2/A2 cello drone
  2. Sonic_2_Museum_Harp_Strings  — Plucked acoustic harp steps + soft chamber string pad
  3. Sonic_3_Warm_Marimba_Chime   — Rosewood marimba steps + subtle page turn + celesta chime
"""

import os
import wave
import subprocess
import numpy as np

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..'))
OUT_DIR = os.path.join(ROOT, 'exports', 'youtube', '_brand_audition', 'sonic_logos')
os.makedirs(OUT_DIR, exist_ok=True)

SR = 48000

# HistoryStep 4-Step Signature Motif (D Major / Lydian ascent)
D2 = 73.416
A2 = 110.000
D3 = 146.832
A3 = 220.000
D4 = 293.665
E4 = 329.628
FS4 = 369.994
A4 = 440.000
D5 = 587.330
FS5 = 739.989


def make_buffer(dur_sec: float) -> np.ndarray:
    return np.zeros((int(round(dur_sec * SR)), 2), dtype=np.float64)


def add_stereo(buf: np.ndarray, mono: np.ndarray, start_sec: float, gain: float = 1.0, pan: float = 0.0):
    """Add mono array into stereo buffer with equal-power panning (-1 left .. +1 right)."""
    idx = int(round(start_sec * SR))
    if idx >= len(buf) or len(mono) == 0:
        return
    avail = min(len(mono), len(buf) - idx)
    angle = (pan + 1.0) * (np.pi / 4.0)
    gl = gain * np.cos(angle)
    gr = gain * np.sin(angle)
    buf[idx:idx + avail, 0] += mono[:avail] * gl
    buf[idx:idx + avail, 1] += mono[:avail] * gr


def felt_piano_note(freq: float, dur_sec: float = 2.4) -> np.ndarray:
    """Warm felt-hammer piano: soft attack, suppressed high harmonics, rich fundamental + octave."""
    n = int(round(dur_sec * SR))
    t = np.arange(n, dtype=np.float64) / SR
    attack = 1.0 - np.exp(-t / 0.018)
    # Natural two-stage piano decay (fast bloom + warm tail)
    decay = 0.65 * np.exp(-t / 0.48) + 0.35 * np.exp(-t / 1.45)
    # Slight warm inharmonicity & detuned unison choir
    sig = (
        1.00 * np.sin(2 * np.pi * freq * t)
        + 0.42 * np.sin(2 * np.pi * (freq * 1.0012) * t)
        + 0.32 * np.sin(2 * np.pi * (freq * 2.001) * t) * np.exp(-t / 0.65)
        + 0.11 * np.sin(2 * np.pi * (freq * 3.003) * t) * np.exp(-t / 0.30)
        + 0.03 * np.sin(2 * np.pi * (freq * 4.005) * t) * np.exp(-t / 0.14)
    )
    # Soft felt thump transient
    rng = np.random.default_rng(int(freq * 100))
    noise = rng.normal(0.0, 1.0, n)
    # 1-pole lowpass on thump
    for k in range(1, min(n, int(0.04 * SR))):
        noise[k] = 0.85 * noise[k - 1] + 0.15 * noise[k]
    thump = noise * np.exp(-t / 0.012) * 0.06
    out = (sig * attack * decay + thump) * 0.45
    fade_out = np.minimum(1.0, (dur_sec - t) / 0.08)
    return out * np.clip(fade_out, 0.0, 1.0)


def bowed_cello_pad(freqs, dur_sec: float, atk: float = 0.35, rel: float = 0.9) -> np.ndarray:
    """Warm bowed string ensemble / cello drone with gentle vibrato and smooth envelope."""
    n = int(round(dur_sec * SR))
    t = np.arange(n, dtype=np.float64) / SR
    env = np.ones(n, dtype=np.float64)
    atk_n = max(1, int(atk * SR))
    rel_n = max(1, int(rel * SR))
    env[:atk_n] = np.sin(np.linspace(0, np.pi / 2, atk_n)) ** 2
    env[-rel_n:] = np.cos(np.linspace(0, np.pi / 2, rel_n)) ** 2

    total = np.zeros(n, dtype=np.float64)
    for idx, f in enumerate(freqs):
        vib = 1.0 + 0.0022 * np.sin(2 * np.pi * (4.6 + idx * 0.3) * t + idx)
        phase = 2 * np.pi * f * np.cumsum(vib) / SR
        harm = (
            1.00 * np.sin(phase)
            + 0.46 * np.sin(2 * phase + 0.3)
            + 0.22 * np.sin(3 * phase + 0.7)
            + 0.09 * np.sin(4 * phase)
            + 0.04 * np.sin(5 * phase)
        )
        total += harm / len(freqs)
    return total * env * 0.36


def harp_pluck(freq: float, dur_sec: float = 2.6) -> np.ndarray:
    """Acoustic museum harp pluck via Karplus-Strong physical string model + warm body resonance."""
    n = int(round(dur_sec * SR))
    delay = max(4, int(round(SR / freq)))
    rng = np.random.default_rng(int(freq * 1000) + 17)
    exc = rng.uniform(-1.0, 1.0, delay)
    # Soft finger pluck: smooth initial excitation slightly so zero harsh click
    for _ in range(3):
        exc = 0.5 * exc + 0.25 * np.roll(exc, 1) + 0.25 * np.roll(exc, -1)

    y = np.zeros(n, dtype=np.float64)
    y[:delay] = exc
    damp = 0.9968 - min(0.004, freq / 180000.0)
    for i in range(delay, n):
        y[i] = damp * 0.5 * (y[i - delay] + y[i - delay + 1 if (i - delay + 1) < i else i - delay])
    # Warm soundboard fundamental boost
    t = np.arange(n, dtype=np.float64) / SR
    body = 0.30 * np.sin(2 * np.pi * freq * t) * np.exp(-t / 0.85) * (1.0 - np.exp(-t / 0.008))
    out = y * 0.65 + body
    fade = np.minimum(1.0, (dur_sec - t) / 0.12)
    return out * np.clip(fade, 0.0, 1.0)


def marimba_chime(freq: float, dur_sec: float = 1.6, brightness: float = 0.25) -> np.ndarray:
    """Warm wooden marimba bar (fundamental + soft 4x harmonic) with optional celesta chime."""
    n = int(round(dur_sec * SR))
    t = np.arange(n, dtype=np.float64) / SR
    atk = 1.0 - np.exp(-t / 0.007)
    sig = (
        1.00 * np.sin(2 * np.pi * freq * t) * np.exp(-t / 0.42)
        + brightness * np.sin(2 * np.pi * (freq * 2.0) * t) * np.exp(-t / 0.55)
        + 0.14 * np.sin(2 * np.pi * (freq * 3.98) * t) * np.exp(-t / 0.09)
    )
    fade = np.minimum(1.0, (dur_sec - t) / 0.06)
    return sig * atk * np.clip(fade, 0.0, 1.0) * 0.60


def book_page_rustle(dur_sec: float = 0.22) -> np.ndarray:
    """Delicate soft archival parchment brush (subtle organic texture, never harsh)."""
    n = int(round(dur_sec * SR))
    t = np.arange(n, dtype=np.float64) / SR
    rng = np.random.default_rng(1375)
    raw = rng.normal(0.0, 1.0, n)
    # Band-shape softly
    for _ in range(4):
        raw = np.convolve(raw, [0.25, 0.5, 0.25], mode='same')
    env = np.sin(np.pi * (t / dur_sec)) ** 1.8
    return raw * env * 0.08


def write_wav_and_master_mp3(buf: np.ndarray, stem: str):
    raw_wav = os.path.join(OUT_DIR, f'{stem}_raw.wav')
    out_wav = os.path.join(OUT_DIR, f'{stem}.wav')
    out_mp3 = os.path.join(OUT_DIR, f'{stem}.mp3')

    peak = float(np.max(np.abs(buf))) or 1.0
    norm = buf * (0.75 / peak)
    pcm = np.clip(norm * 32767.0, -32768, 32767).astype('<i2')

    with wave.open(raw_wav, 'wb') as wf:
        wf.setnchannels(2)
        wf.setsampwidth(2)
        wf.setframerate(SR)
        wf.writeframes(pcm.tobytes())

    # Gentle concert-hall acoustic space (subtle stereo echo + warm high-shelf trim + -18 LUFS calibration)
    af = (
        'aformat=sample_fmts=fltp:sample_rates=48000:channel_layouts=stereo,'
        'aecho=0.8:0.85:32|54:0.22|0.14,'
        'lowpass=f=8500,'
        'loudnorm=I=-17.5:TP=-2.0:LRA=9'
    )
    subprocess.run(
        ['ffmpeg', '-y', '-loglevel', 'error', '-i', raw_wav, '-af', af, '-ar', str(SR), '-ac', '2', '-c:a', 'pcm_s16le', out_wav],
        check=True
    )
    subprocess.run(
        ['ffmpeg', '-y', '-loglevel', 'error', '-i', out_wav, '-c:a', 'libmp3lame', '-b:a', '192k', '-ar', str(SR), out_mp3],
        check=True
    )
    os.remove(raw_wav)
    print(f'Rendered sonic logo -> {os.path.relpath(out_mp3, ROOT)}')


def build_sonic_1():
    # INTRO (2.0s): Warm cello breath + 4-step felt piano ascent
    intro = make_buffer(2.2)
    add_stereo(intro, bowed_cello_pad([D2, A2, D3], 2.1, atk=0.28, rel=0.85), 0.0, gain=0.65, pan=0.0)
    steps = [(0.12, D4, -0.25), (0.42, E4, -0.08), (0.72, FS4, 0.08), (1.02, A4, 0.25)]
    for t0, f, pan in steps:
        add_stereo(intro, felt_piano_note(f, 1.15), t0, gain=0.95, pan=pan)
    write_wav_and_master_mp3(intro, 'Sonic_1_Felt_Piano_Cello_INTRO')

    # OUTRO (5.0s): Settling warm D chord + rising 4 steps resolving cleanly to D5
    outro = make_buffer(5.2)
    add_stereo(outro, bowed_cello_pad([D2, A2, D3, A3], 4.9, atk=0.45, rel=1.6), 0.0, gain=0.72, pan=0.0)
    notes = [(0.15, D4, -0.3), (0.55, E4, -0.15), (0.95, FS4, 0.05), (1.35, A4, 0.2), (1.85, D5, 0.0)]
    for t0, f, pan in notes:
        dur = 2.9 if f == D5 else 2.0
        add_stereo(outro, felt_piano_note(f, dur), t0, gain=0.92 if f != D5 else 0.72, pan=pan)
    add_stereo(outro, felt_piano_note(D3, 3.0), 1.85, gain=0.42, pan=-0.15)
    write_wav_and_master_mp3(outro, 'Sonic_1_Felt_Piano_Cello_OUTRO')


def build_sonic_2():
    # INTRO (2.0s): Plucked acoustic harp 4 steps + luminous chamber string swell
    intro = make_buffer(2.2)
    add_stereo(intro, bowed_cello_pad([D3, A3], 2.1, atk=0.35, rel=0.9), 0.05, gain=0.42, pan=0.0)
    steps = [(0.10, D4, -0.35), (0.36, E4, -0.12), (0.62, FS4, 0.12), (0.88, A4, 0.35)]
    for t0, f, pan in steps:
        add_stereo(intro, harp_pluck(f, 1.3), t0, gain=0.88, pan=pan)
    write_wav_and_master_mp3(intro, 'Sonic_2_Museum_Harp_Strings_INTRO')

    # OUTRO (5.0s): Full museum harp arpeggio resolving to D5 + sustained string pad
    outro = make_buffer(5.2)
    add_stereo(outro, bowed_cello_pad([D2, A2, D3, FS4], 4.9, atk=0.5, rel=1.7), 0.0, gain=0.58, pan=0.0)
    notes = [(0.18, D4, -0.4), (0.52, E4, -0.2), (0.86, FS4, 0.0), (1.20, A4, 0.22), (1.60, D5, 0.35), (2.15, FS5, 0.15)]
    for t0, f, pan in notes:
        add_stereo(outro, harp_pluck(f, 2.7), t0, gain=0.85 if f < D5 else 0.72, pan=pan)
    write_wav_and_master_mp3(outro, 'Sonic_2_Museum_Harp_Strings_OUTRO')


def build_sonic_3():
    # INTRO (2.0s): Subtle parchment flick + rosewood marimba 4 rising steps + celesta chime
    intro = make_buffer(2.2)
    add_stereo(intro, book_page_rustle(0.24), 0.02, gain=0.75, pan=-0.2)
    add_stereo(intro, bowed_cello_pad([D3, A3], 2.0, atk=0.25, rel=0.85), 0.10, gain=0.32, pan=0.0)
    steps = [(0.14, D4, -0.3), (0.40, E4, -0.1), (0.66, FS4, 0.1), (0.92, A4, 0.3)]
    for t0, f, pan in steps:
        add_stereo(intro, marimba_chime(f, 1.15, brightness=0.22), t0, gain=0.92, pan=pan)
    add_stereo(intro, marimba_chime(D5, 1.1, brightness=0.45), 1.18, gain=0.42, pan=0.0)
    write_wav_and_master_mp3(intro, 'Sonic_3_Warm_Marimba_Chime_INTRO')

    # OUTRO (5.0s): Rosewood marimba ascent resolving with warm celesta bell & string breath
    outro = make_buffer(5.2)
    add_stereo(outro, bowed_cello_pad([D2, A2, D3, A3], 4.9, atk=0.4, rel=1.6), 0.0, gain=0.52, pan=0.0)
    notes = [(0.16, D4, -0.35), (0.50, E4, -0.15), (0.84, FS4, 0.08), (1.18, A4, 0.25), (1.58, D5, 0.0)]
    for t0, f, pan in notes:
        b = 0.48 if f == D5 else 0.22
        add_stereo(outro, marimba_chime(f, 2.3 if f == D5 else 1.5, brightness=b), t0, gain=0.92, pan=pan)
    write_wav_and_master_mp3(outro, 'Sonic_3_Warm_Marimba_Chime_OUTRO')


if __name__ == '__main__':
    build_sonic_1()
    build_sonic_2()
    build_sonic_3()
    print('All 6 HistoryStep sonic logo files generated cleanly.')
