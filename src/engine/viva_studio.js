/**
 * src/engine/viva_studio.js
 *
 * 90-Second "Historian's Viva" (Homework-to-Essay-Plan Studio)
 * - Grounded strictly in verified lesson Sources A-E & stages via `/api/viva_token`
 * - Direct browser <-> Gemini Live WebSocket (`gemini-3.8-live-extended-thinking`) using ephemeral auth tokens
 * - Push-to-Talk VAD, live captions, SEND Extra Time (+30s), Pause Think-Time, Quiet Classroom text mode
 * - Zero audio/transcript server persistence (UK-GDPR clean)
 * - Outputs printable A4 sheet, pure-JS `.docx` Essay Plan, and 1-click Typing Mode Scratchpad sync
 */

import './viva_studio.css';
import { isKs2ActiveContext } from '../utils/ks2_mode.js';
import { isVivaEnabledForSchool } from './school_config.js';
import {
  buildVivaEssayPlanDocxBlob,
  buildVivaEssayPlanPrintHtml,
  formatVivaPlanForScratchpad,
} from '../utils/viva_docx_builder.js';

function esc(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function getSessionMeta() {
  try {
    const raw = sessionStorage.getItem('hh_laptop_pupil_meta_v1');
    const parsed = raw ? JSON.parse(raw) : {};
    return { name: String(parsed?.name || ''), className: String(parsed?.className || '') };
  } catch (_) {
    return { name: '', className: '' };
  }
}

function saveSessionMeta(meta) {
  try {
    const n = String(meta?.name || '').trim();
    const c = String(meta?.className || '').trim();
    if (!n && !c) sessionStorage.removeItem('hh_laptop_pupil_meta_v1');
    else sessionStorage.setItem('hh_laptop_pupil_meta_v1', JSON.stringify({ name: n, className: c }));
  } catch (_) {}
}

function float32ToPcm16Base64(float32, inputRate) {
  const targetRate = 16000;
  let samples = float32;
  if (inputRate && inputRate !== targetRate) {
    const ratio = inputRate / targetRate;
    const outLen = Math.max(1, Math.floor(float32.length / ratio));
    samples = new Float32Array(outLen);
    for (let i = 0; i < outLen; i++) {
      samples[i] = float32[Math.min(float32.length - 1, Math.floor(i * ratio))];
    }
  }
  const pcm = new Int16Array(samples.length);
  for (let i = 0; i < samples.length; i++) {
    const s = Math.max(-1, Math.min(1, samples[i]));
    pcm[i] = s < 0 ? s * 0x8000 : s * 0x7fff;
  }
  const bytes = new Uint8Array(pcm.buffer);
  let bin = '';
  for (let i = 0; i < bytes.length; i += 0x8000) {
    bin += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  }
  return btoa(bin);
}

function decodePcm24kToFloat32(base64) {
  const bin = atob(base64);
  const len = bin.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i++) bytes[i] = bin.charCodeAt(i);
  const dv = new DataView(bytes.buffer);
  const sampleCount = Math.floor(len / 2);
  const out = new Float32Array(sampleCount);
  for (let i = 0; i < sampleCount; i++) {
    out[i] = dv.getInt16(i * 2, true) / 32768;
  }
  return out;
}

async function fetchLessonVivaManifest(unitId, lessonId) {
  try {
    const res = await fetch(`/data/viva_manifests/${encodeURIComponent(unitId)}.json`);
    if (!res.ok) return null;
    const manifest = await res.json();
    const lessons = Array.isArray(manifest?.lessons) ? manifest.lessons : [];
    const lesson = lessons.find((l) => l.id === lessonId) || lessons[0] || null;
    return lesson ? { manifest, lesson } : null;
  } catch (_) {
    return null;
  }
}

export async function openHistoriansVivaModal({ unitId, unitData, lesson, lessonIndex = 0 } = {}) {
  if (typeof document === 'undefined' || !unitId || !lesson) return;
  if (isKs2ActiveContext(unitId, unitData)) return;
  if (!isVivaEnabledForSchool()) return;

  document.getElementById('hh-viva-backdrop')?.remove();

  const backdrop = document.createElement('div');
  backdrop.id = 'hh-viva-backdrop';
  backdrop.className = 'hh-viva-backdrop no-print';
  backdrop.innerHTML = `
    <div class="hh-viva-modal" role="dialog" aria-modal="true" aria-labelledby="hh-viva-heading">
      <div class="hh-viva-header">
        <div>
          <div class="hh-viva-kicker">Homework-to-Essay-Plan Studio &bull; Zero Audio Saved</div>
          <h2 id="hh-viva-heading" class="hh-viva-title">90-Second Historian&rsquo;s Viva</h2>
        </div>
        <button type="button" class="hh-viva-close" id="hh-viva-close" aria-label="Close Historian's Viva">&times;</button>
      </div>
      <div class="hh-viva-body" id="hh-viva-body">
        <div style="padding:24px;text-align:center;color:#475569;font-weight:700;">Loading lesson sources &amp; essay question...</div>
      </div>
    </div>
  `;
  document.body.appendChild(backdrop);

  const loaded = await fetchLessonVivaManifest(unitId, lesson.id);
  const bodyEl = backdrop.querySelector('#hh-viva-body');
  if (!loaded) {
    bodyEl.innerHTML = `<div class="hh-viva-error">This lesson&rsquo;s Viva manifest could not be loaded yet. Please try again shortly.</div>`;
    backdrop.querySelector('#hh-viva-close').addEventListener('click', () => backdrop.remove());
    return;
  }

  const { manifest, lesson: mLesson } = loaded;
  const prompts = mLesson.targetPrompts || [];
  let selectedPromptId = prompts[0]?.id || 'enquiry';

  const st = {
    mode: 'voice', // 'voice' | 'quiet'
    extraTime: false,
    paused: false,
    turn: 1, // 1 = opening pitch, 2 = pushback & reply, 3 = plan ready
    secondsLeft: 90,
    isConnected: false,
    isRecording: false,
    isExaminerBusy: false,
    interactionStatus: 'IDLE',
    transcript: [],
    livePupilBuffer: '',
    liveExaminerBuffer: '',
    essayPlan: null,
    errorMsg: '',
    timerId: null,
    ws: null,
    micStream: null,
    micCtx: null,
    micProcessor: null,
    playCtx: null,
    playSources: [],
    nextPlayAt: 0,
    closed: false,
  };

  const stopPlayback = () => {
    st.playSources.forEach((s) => {
      try {
        s.stop();
      } catch (_) {}
    });
    st.playSources = [];
    if (st.playCtx) st.nextPlayAt = st.playCtx.currentTime;
  };

  const cleanupMediaAndSocket = () => {
    clearInterval(st.timerId);
    st.timerId = null;
    stopPlayback();
    try {
      if (st.micProcessor) st.micProcessor.disconnect();
    } catch (_) {}
    st.micProcessor = null;
    try {
      if (st.micCtx) st.micCtx.close();
    } catch (_) {}
    st.micCtx = null;
    try {
      if (st.micStream) st.micStream.getTracks().forEach((t) => t.stop());
    } catch (_) {}
    st.micStream = null;
    try {
      if (st.playCtx) st.playCtx.close();
    } catch (_) {}
    st.playCtx = null;
    try {
      if (st.ws && st.ws.readyState <= 1) st.ws.close();
    } catch (_) {}
    st.ws = null;
    st.isConnected = false;
    st.isRecording = false;
  };

  const closeModal = () => {
    st.closed = true;
    cleanupMediaAndSocket();
    backdrop.remove();
  };

  backdrop.querySelector('#hh-viva-close').addEventListener('click', closeModal);
  backdrop.addEventListener('click', (e) => {
    if (e.target === backdrop) closeModal();
  });

  const getActivePrompt = () => prompts.find((p) => p.id === selectedPromptId) || prompts[0] || {
    id: 'enquiry',
    tariff: 'Lesson Enquiry',
    prompt: mLesson.enquiry || mLesson.title,
    stimulus: [],
  };

  const schedulePcmPlayback = (base64Audio) => {
    const PlayCtx = window.AudioContext || window.webkitAudioContext;
    if (!st.playCtx) {
      st.playCtx = new PlayCtx({ sampleRate: 24000 });
      st.nextPlayAt = st.playCtx.currentTime;
    }
    if (st.playCtx.state === 'suspended') st.playCtx.resume().catch(() => {});
    const samples = decodePcm24kToFloat32(base64Audio);
    if (!samples.length) return;
    const buf = st.playCtx.createBuffer(1, samples.length, 24000);
    buf.getChannelData(0).set(samples);
    const src = st.playCtx.createBufferSource();
    src.buffer = buf;
    src.connect(st.playCtx.destination);
    const startAt = Math.max(st.playCtx.currentTime + 0.02, st.nextPlayAt);
    src.start(startAt);
    st.nextPlayAt = startAt + buf.duration;
    st.playSources.push(src);
    src.onended = () => {
      st.playSources = st.playSources.filter((x) => x !== src);
    };
  };

  const flushLiveBuffersToTranscript = () => {
    if (st.livePupilBuffer.trim()) {
      st.transcript.push({ role: 'pupil', text: st.livePupilBuffer.trim() });
      st.livePupilBuffer = '';
    }
    if (st.liveExaminerBuffer.trim()) {
      st.transcript.push({ role: 'examiner', text: st.liveExaminerBuffer.trim() });
      st.liveExaminerBuffer = '';
    }
  };

  const buildPlanViaFallback = async () => {
    flushLiveBuffersToTranscript();
    if (st.transcript.length === 0) {
      st.errorMsg = 'Speak or type at least one idea first so your Essay Plan is built from your own thinking.';
      render();
      return;
    }
    st.isExaminerBusy = true;
    st.errorMsg = '';
    render();
    try {
      const res = await fetch('/api/viva_token', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'fallback_plan',
          unitId,
          lessonId: mLesson.id,
          promptId: selectedPromptId,
          history: st.transcript,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data?.ok || !data?.essayPlan) {
        st.errorMsg = data?.error || 'Could not build your Essay Plan right now.';
      } else {
        if (data.examinerReply) {
          st.transcript.push({ role: 'examiner', text: data.examinerReply });
        }
        st.essayPlan = data.essayPlan;
        st.turn = 3;
        cleanupMediaAndSocket();
      }
    } catch (_) {
      st.errorMsg = 'Network error while building your Essay Plan.';
    } finally {
      st.isExaminerBusy = false;
      render();
    }
  };

  const startCountdown = () => {
    clearInterval(st.timerId);
    st.secondsLeft = st.extraTime ? 120 : 90;
    st.timerId = setInterval(() => {
      if (st.paused || st.essayPlan || st.closed) return;
      st.secondsLeft -= 1;
      const timerEl = backdrop.querySelector('#hh-viva-timer');
      if (timerEl) {
        timerEl.textContent = `${st.secondsLeft}s`;
        timerEl.classList.toggle('is-low', st.secondsLeft <= 15);
      }
      if (st.secondsLeft <= 0) {
        clearInterval(st.timerId);
        if (st.isRecording) stopPushToTalk();
        if (!st.essayPlan && st.transcript.length > 0) {
          buildPlanViaFallback();
        }
      }
    }, 1000);
  };

  const startVoiceSession = async () => {
    st.errorMsg = '';
    st.isExaminerBusy = true;
    render();

    try {
      const voiceGender = localStorage.getItem('speech_voice_gender') === 'male' ? 'male' : 'female';
      const res = await fetch('/api/viva_token', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'mint_viva',
          unitId,
          lessonId: mLesson.id,
          promptId: selectedPromptId,
          extraTime: st.extraTime,
          voiceGender,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data?.ok || !data?.token) {
        st.isExaminerBusy = false;
        st.errorMsg = `${data?.error || 'Live voice session unavailable.'} You can switch to Quiet Classroom Text Mode below.`;
        render();
        return;
      }

      st.micStream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      st.micCtx = new AudioCtx();
      const src = st.micCtx.createMediaStreamSource(st.micStream);
      st.micProcessor = st.micCtx.createScriptProcessor(4096, 1, 1);
      st.micProcessor.onaudioprocess = (e) => {
        if (!st.isRecording || !st.ws || st.ws.readyState !== WebSocket.OPEN) return;
        const b64 = float32ToPcm16Base64(e.inputBuffer.getChannelData(0), st.micCtx.sampleRate);
        st.ws.send(JSON.stringify({ realtimeInput: { audio: { data: b64, mimeType: 'audio/pcm;rate=16000' } } }));
      };
      src.connect(st.micProcessor);
      st.micProcessor.connect(st.micCtx.destination);

      const wsUrl = `wss://generativelanguage.googleapis.com/ws/google.ai.generativelanguage.v1beta.GenerativeService.BidiGenerateContentConstrained?access_token=${encodeURIComponent(data.token)}`;
      st.ws = new WebSocket(wsUrl);

      st.ws.onopen = () => {
        if (st.closed) return;
        st.ws.send(JSON.stringify({ setup: { model: data.model || 'models/gemini-3.8-live-extended-thinking' } }));
      };

      st.ws.onmessage = (evt) => {
        if (st.closed) return;
        let msg = null;
        try {
          msg = JSON.parse(evt.data);
        } catch (_) {
          return;
        }
        if (msg.setupComplete) {
          st.isConnected = true;
          st.isExaminerBusy = false;
          startCountdown();
          render();
          return;
        }

        const sc = msg.serverContent;
        if (sc) {
          if (sc.interactionStatus) {
            st.interactionStatus = sc.interactionStatus;
          }
          if (sc.interrupted) {
            stopPlayback();
          }
          if (sc.inputTranscription?.text) {
            st.livePupilBuffer += sc.inputTranscription.text;
            updateLiveTranscriptUI();
          }
          if (sc.outputTranscription?.text) {
            st.liveExaminerBuffer += sc.outputTranscription.text;
            updateLiveTranscriptUI();
          }
          if (sc.modelTurn?.parts) {
            for (const part of sc.modelTurn.parts) {
              if (part.inlineData?.data) {
                schedulePcmPlayback(part.inlineData.data);
              }
            }
          }
          if (sc.turnComplete && st.interactionStatus !== 'IN_PROGRESS') {
            flushLiveBuffersToTranscript();
            st.isExaminerBusy = false;
            if (st.turn === 1) st.turn = 2;
            render();
          } else if (sc.interactionStatus === 'IDLE' && st.liveExaminerBuffer) {
            flushLiveBuffersToTranscript();
            st.isExaminerBusy = false;
            if (st.turn === 1) st.turn = 2;
            render();
          }
        }

        if (msg.toolCall?.functionCalls) {
          const responses = [];
          for (const fc of msg.toolCall.functionCalls) {
            if (fc.name === 'submit_essay_plan' && fc.args) {
              st.essayPlan = fc.args;
              st.turn = 3;
            }
            responses.push({
              id: fc.id,
              name: fc.name,
              response: { result: { saved: true } },
            });
          }
          if (st.ws && st.ws.readyState === WebSocket.OPEN) {
            st.ws.send(JSON.stringify({ toolResponse: { functionResponses: responses } }));
          }
          if (st.essayPlan) {
            flushLiveBuffersToTranscript();
            clearInterval(st.timerId);
            setTimeout(() => {
              if (!st.closed) {
                try { if (st.micStream) st.micStream.getTracks().forEach((t) => t.stop()); } catch (_) {}
                try { if (st.ws && st.ws.readyState <= 1) st.ws.close(); } catch (_) {}
                st.isConnected = false;
                st.isRecording = false;
                render();
              }
            }, 2800);
          }
        }
      };

      st.ws.onerror = () => {
        st.isExaminerBusy = false;
        st.errorMsg = 'Live voice connection interrupted. Switch to Quiet Classroom Text Mode or build your plan from what you have said.';
        render();
      };

      st.ws.onclose = () => {
        if (!st.closed && !st.essayPlan && st.isConnected) {
          st.isConnected = false;
          st.isRecording = false;
          st.isExaminerBusy = false;
          render();
        }
      };
    } catch (err) {
      cleanupMediaAndSocket();
      st.isExaminerBusy = false;
      st.errorMsg =
        err?.name === 'NotAllowedError'
          ? 'Microphone permission was blocked. Allow microphone access or switch to Quiet Classroom Text Mode below.'
          : 'Could not start live voice session. Try Quiet Classroom Text Mode below.';
      render();
    }
  };

  const startPushToTalk = async () => {
    if (!st.isConnected) {
      await startVoiceSession();
      if (!st.isConnected) return;
    }
    stopPlayback();
    if (st.micCtx?.state === 'suspended') await st.micCtx.resume().catch(() => {});
    st.isRecording = true;
    st.ws?.send(JSON.stringify({ realtimeInput: { activityStart: {} } }));
    render();
  };

  const stopPushToTalk = () => {
    if (!st.isRecording) return;
    st.isRecording = false;
    st.isExaminerBusy = true;
    st.ws?.send(JSON.stringify({ realtimeInput: { activityEnd: {} } }));
    render();
  };

  const submitQuietTurn = async (text) => {
    const clean = String(text || '').trim();
    if (!clean || st.isExaminerBusy) return;
    st.errorMsg = '';
    st.transcript.push({ role: 'pupil', text: clean });
    st.isExaminerBusy = true;
    render();

    try {
      const res = await fetch('/api/viva_token', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'quiet_viva_turn',
          unitId,
          lessonId: mLesson.id,
          promptId: selectedPromptId,
          turn: st.turn,
          history: st.transcript,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data?.ok) {
        st.errorMsg = data?.error || 'Could not reach the Examiner right now.';
      } else {
        if (data.examinerReply) {
          st.transcript.push({ role: 'examiner', text: data.examinerReply });
        }
        if (data.essayPlan) {
          st.essayPlan = data.essayPlan;
          st.turn = 3;
        } else {
          st.turn = 2;
        }
      }
    } catch (_) {
      st.errorMsg = 'Network error while generating response.';
    } finally {
      st.isExaminerBusy = false;
      render();
    }
  };

  const updateLiveTranscriptUI = () => {
    const box = backdrop.querySelector('#hh-viva-transcript');
    if (!box) return;
    const rows = [...st.transcript];
    if (st.livePupilBuffer.trim()) rows.push({ role: 'pupil', text: `${st.livePupilBuffer.trim()} …` });
    if (st.liveExaminerBuffer.trim()) rows.push({ role: 'examiner', text: `${st.liveExaminerBuffer.trim()} …` });
    if (rows.length === 0) {
      box.innerHTML = `<div style="color:#64748b;font-size:0.84rem;text-align:center;margin:auto 0;">Press <strong>Start Speaking</strong> and pitch your main argument + 2 pieces of evidence. The Examiner will respond with one source challenge from A–E.</div>`;
    } else {
      box.innerHTML = rows
        .map(
          (r) =>
            `<div class="hh-viva-msg ${r.role === 'examiner' ? 'is-examiner' : 'is-pupil'}"><strong>${r.role === 'examiner' ? 'Examiner' : 'You'}:</strong> ${esc(r.text)}</div>`,
        )
        .join('');
      box.scrollTop = box.scrollHeight;
    }
  };

  const render = () => {
    if (st.closed) return;
    const activePrompt = getActivePrompt();
    const isSolemn = mLesson.vivaPolicy === 'solemn_analytical' || manifest.unitPolicy === 'solemn_analytical';
    const meta = getSessionMeta();

    const solemnHtml = isSolemn
      ? `<div class="hh-viva-solemn-banner">
          <strong>Respectful Historical Enquiry:</strong> This topic examines grave human suffering. Questions focus strictly on historical causes and verified evidence (Sources A–E).
          ${!st.essayPlan && st.mode === 'voice' ? `<button type="button" id="hh-viva-optout-quiet" style="margin-left:8px;border:1px solid #475569;background:#fff;border-radius:6px;padding:2px 8px;font-size:0.76rem;font-weight:700;cursor:pointer;">Prefer Quiet Written Plan Instead</button>` : ''}
        </div>`
      : '';

    const sourcesHtml = (mLesson.sources || []).length > 0
      ? `<details class="hh-viva-sources-details">
          <summary><i class="fa-solid fa-scroll"></i> Quick Reference: Lesson Sources A–E (${mLesson.sources.length}) ▾</summary>
          <div class="hh-viva-sources-list">
            ${mLesson.sources
              .map(
                (s) =>
                  `<div class="hh-viva-source-pill"><strong>Source ${esc(s.letter)}: ${esc(s.title)}</strong>${s.provenance ? ` <em>(${esc(s.provenance)})</em>` : ''}<br/><span>${esc(s.summary)}</span></div>`,
              )
              .join('')}
          </div>
        </details>`
      : '';

    if (st.essayPlan) {
      const p = st.essayPlan;
      bodyEl.innerHTML = `
        ${solemnHtml}
        <div class="hh-viva-question-card">
          <div style="font-size:0.74rem;font-weight:800;text-transform:uppercase;color:#1e40af;">Target Question (${esc(activePrompt.tariff)})</div>
          <div style="font-weight:700;margin-top:2px;">${esc(activePrompt.prompt)}</div>
        </div>
        <div class="hh-viva-plan-card">
          <h4>1. Your Spoken Argument (Line of Judgement)</h4>
          <div style="font-size:0.88rem;line-height:1.5;">${esc(p.thesisStatement)}</div>
        </div>
        ${(p.paragraphs || [])
          .map(
            (para, i) => `
          <div class="hh-viva-plan-card">
            <h4>Paragraph ${i + 1}: ${esc(para.theme)}</h4>
            <ul>
              ${(para.pupilPoints || []).map((pt) => `<li>${esc(pt)}</li>`).join('')}
              ${(para.sourcesToCite || []).length ? `<li><strong>Evidence / Sources:</strong> ${esc(para.sourcesToCite.join('; '))}</li>` : ''}
            </ul>
          </div>`,
          )
          .join('')}
        <div class="hh-viva-plan-card">
          <h4>3. Source Challenge &amp; Key Terms</h4>
          <div style="font-size:0.85rem;margin-bottom:6px;">${esc(p.sourceChallengeHandled)}</div>
          ${(p.keyTermsUsed || []).length ? `<div style="font-size:0.82rem;color:#0f766e;font-weight:700;">Key Terms: ${esc(p.keyTermsUsed.join(' • '))}</div>` : ''}
        </div>
        <div class="hh-viva-meta-row">
          <input type="text" id="hh-viva-name" value="${esc(meta.name)}" placeholder="First Name or Initials (auto-wipes on close)" aria-label="Name" />
          <input type="text" id="hh-viva-class" value="${esc(meta.className)}" placeholder="Class (optional)" aria-label="Class" />
        </div>
        <div class="hh-viva-action-row">
          <button type="button" class="hh-viva-btn primary" id="hh-viva-dl-docx"><i class="fa-solid fa-file-word"></i> Download Word Plan (.docx)</button>
          <button type="button" class="hh-viva-btn slate" id="hh-viva-print"><i class="fa-solid fa-print"></i> Print 1-Page Plan</button>
          <button type="button" class="hh-viva-btn emerald" id="hh-viva-to-laptop"><i class="fa-solid fa-laptop"></i> Copy to Typing Mode</button>
        </div>
        <div id="hh-viva-export-status" style="margin-top:8px;font-size:0.82rem;font-weight:700;color:#15803d;"></div>
      `;

      const nameEl = bodyEl.querySelector('#hh-viva-name');
      const clsEl = bodyEl.querySelector('#hh-viva-class');
      const syncMeta = () => saveSessionMeta({ name: nameEl.value, className: clsEl.value });
      nameEl.addEventListener('input', syncMeta);
      clsEl.addEventListener('input', syncMeta);

      const getPayload = () => ({
        unitTitle: manifest.unitTitle,
        lessonTitle: mLesson.title,
        questionText: activePrompt.prompt,
        tariff: activePrompt.tariff,
        pupilName: nameEl.value.trim(),
        pupilClass: clsEl.value.trim(),
        essayPlan: st.essayPlan,
      });

      bodyEl.querySelector('#hh-viva-dl-docx').addEventListener('click', () => {
        const blob = buildVivaEssayPlanDocxBlob(getPayload());
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `Essay_Plan_${unitId}_L${Number(lessonIndex) + 1}.docx`;
        document.body.appendChild(a);
        a.click();
        a.remove();
        setTimeout(() => URL.revokeObjectURL(url), 1500);
        bodyEl.querySelector('#hh-viva-export-status').textContent = 'Downloaded Word Essay Plan (.docx) — ready for your next lesson!';
      });

      bodyEl.querySelector('#hh-viva-print').addEventListener('click', () => {
        const win = window.open('', '_blank', 'width=860,height=900');
        if (!win) return;
        win.document.open();
        win.document.write(buildVivaEssayPlanPrintHtml(getPayload()));
        win.document.close();
        win.focus();
        setTimeout(() => { try { win.print(); } catch (_) {} }, 250);
      });

      bodyEl.querySelector('#hh-viva-to-laptop').addEventListener('click', () => {
        const txt = formatVivaPlanForScratchpad(getPayload());
        if (window.hhLaptopMode?.saveRecord) {
          window.hhLaptopMode.saveRecord({
            unitId,
            unitTitle: manifest.unitTitle,
            lessonNum: Number(lessonIndex) + 1,
            lessonId: mLesson.id,
            lessonTitle: mLesson.title,
            questionId: 'plan_1',
            questionType: 'exam',
            questionLabel: 'Essay Planning Scratchpad',
            questionText: activePrompt.prompt,
            answerText: txt,
          });
          if (!window.hhLaptopMode.isEnabled()) window.hhLaptopMode.setEnabled(true);
          window.hhLaptopMode.refreshInputs?.();
          bodyEl.querySelector('#hh-viva-export-status').textContent = 'Saved into Typing Mode Essay Planning Scratchpad!';
        }
      });
      return;
    }

    const promptSelectorHtml = prompts.length > 1 && st.transcript.length === 0 && !st.isConnected
      ? `<select class="hh-viva-q-select" id="hh-viva-prompt-select" aria-label="Choose essay question">
          ${prompts.map((p) => `<option value="${esc(p.id)}" ${p.id === selectedPromptId ? 'selected' : ''}>[${esc(p.tariff)}] ${esc(p.prompt)}</option>`).join('')}
        </select>`
      : `<div style="font-weight:700;margin-top:3px;">${esc(activePrompt.prompt)}</div>`;

    bodyEl.innerHTML = `
      ${solemnHtml}
      <div class="hh-viva-question-card">
        <div style="font-size:0.74rem;font-weight:800;text-transform:uppercase;color:#1e40af;">Target Question (${esc(activePrompt.tariff)})</div>
        ${promptSelectorHtml}
      </div>
      ${sourcesHtml}
      <div class="hh-viva-status-strip">
        <div class="hh-viva-steps">
          <span class="hh-viva-step-pill ${st.turn === 1 ? 'is-active' : 'is-done'}">1. Your Case</span>
          <span class="hh-viva-step-pill ${st.turn === 2 ? 'is-active' : st.turn > 2 ? 'is-done' : ''}">2. Source Challenge</span>
          <span class="hh-viva-step-pill ${st.turn === 3 ? 'is-active' : ''}">3. Essay Plan</span>
        </div>
        <span class="hh-viva-timer ${st.secondsLeft <= 15 ? 'is-low' : ''}" id="hh-viva-timer">${st.secondsLeft}s</span>
      </div>

      <div class="hh-viva-controls-bar">
        <button type="button" class="hh-viva-toggle-chip ${st.mode === 'quiet' ? 'is-on' : ''}" id="hh-viva-mode-toggle">
          <i class="fa-solid ${st.mode === 'quiet' ? 'fa-keyboard' : 'fa-volume-xmark'}"></i>
          ${st.mode === 'quiet' ? 'Quiet Mode (ON)' : 'Quiet Classroom / Type Instead'}
        </button>
        ${st.mode === 'voice' ? `
          <button type="button" class="hh-viva-toggle-chip ${st.extraTime ? 'is-on' : ''}" id="hh-viva-extratime" ${st.isConnected ? 'disabled' : ''}>
            <i class="fa-regular fa-clock"></i> Extra Time (+30s)
          </button>
          ${st.isConnected ? `
            <button type="button" class="hh-viva-toggle-chip ${st.paused ? 'is-on' : ''}" id="hh-viva-pause">
              <i class="fa-solid ${st.paused ? 'fa-play' : 'fa-pause'}"></i> ${st.paused ? 'Resume Timer' : 'Pause (Think Time)'}
            </button>
          ` : ''}
        ` : ''}
      </div>

      <div class="hh-viva-transcript" id="hh-viva-transcript" aria-live="polite"></div>

      ${st.mode === 'voice' ? `
        <button type="button" class="hh-viva-ptt-btn ${st.isRecording ? 'is-recording' : ''}" id="hh-viva-ptt" ${st.isExaminerBusy ? 'disabled' : ''}>
          <i class="fa-solid ${st.isRecording ? 'fa-stop' : 'fa-microphone'}"></i>
          <span>${
            st.isExaminerBusy
              ? 'Examiner is thinking & responding...'
              : st.isRecording
                ? 'Done Speaking (Send to Examiner)'
                : st.turn === 1
                  ? 'Tap to Speak Your Argument (Turn 1)'
                  : 'Tap to Reply to Source Challenge (Turn 2)'
          }</span>
        </button>
        ${st.transcript.length > 0 && !st.isExaminerBusy && !st.isRecording ? `
          <div class="hh-viva-action-row">
            <button type="button" class="hh-viva-btn emerald" id="hh-viva-finish-now"><i class="fa-solid fa-file-lines"></i> Finish &amp; Build My Essay Plan Now</button>
          </div>
        ` : ''}
      ` : `
        <div class="hh-viva-quiet-box">
          <textarea id="hh-viva-quiet-input" placeholder="${st.turn === 1 ? 'Type your opening argument and 2 pieces of evidence here...' : 'Type your reply to the Source challenge here...'}" ${st.isExaminerBusy ? 'disabled' : ''}></textarea>
          <div class="hh-viva-action-row" style="margin-top:0;">
            <button type="button" class="hh-viva-btn primary" id="hh-viva-quiet-send" ${st.isExaminerBusy ? 'disabled' : ''}>
              <i class="fa-solid fa-paper-plane"></i> ${st.isExaminerBusy ? 'Examiner Thinking...' : st.turn === 1 ? 'Send Pitch & Get Source Challenge' : 'Send Reply & Build Essay Plan'}
            </button>
          </div>
        </div>
      `}
      ${st.errorMsg ? `<div class="hh-viva-error">${esc(st.errorMsg)}</div>` : ''}
    `;

    updateLiveTranscriptUI();

    bodyEl.querySelector('#hh-viva-prompt-select')?.addEventListener('change', (e) => {
      selectedPromptId = e.target.value;
      render();
    });

    bodyEl.querySelector('#hh-viva-optout-quiet')?.addEventListener('click', () => {
      cleanupMediaAndSocket();
      st.mode = 'quiet';
      render();
    });

    bodyEl.querySelector('#hh-viva-mode-toggle').addEventListener('click', () => {
      cleanupMediaAndSocket();
      st.mode = st.mode === 'voice' ? 'quiet' : 'voice';
      st.errorMsg = '';
      render();
    });

    bodyEl.querySelector('#hh-viva-extratime')?.addEventListener('click', () => {
      if (st.isConnected) return;
      st.extraTime = !st.extraTime;
      st.secondsLeft = st.extraTime ? 120 : 90;
      render();
    });

    bodyEl.querySelector('#hh-viva-pause')?.addEventListener('click', () => {
      st.paused = !st.paused;
      render();
    });

    bodyEl.querySelector('#hh-viva-ptt')?.addEventListener('click', () => {
      if (st.isRecording) stopPushToTalk();
      else startPushToTalk();
    });

    bodyEl.querySelector('#hh-viva-finish-now')?.addEventListener('click', buildPlanViaFallback);

    bodyEl.querySelector('#hh-viva-quiet-send')?.addEventListener('click', () => {
      const ta = bodyEl.querySelector('#hh-viva-quiet-input');
      if (ta) submitQuietTurn(ta.value);
    });
  };

  render();
}

if (typeof window !== 'undefined') {
  window.openHistoriansVivaModal = openHistoriansVivaModal;
}
