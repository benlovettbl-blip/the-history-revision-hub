/**
 * The History Revision Hub — Ephemeral Gemini Live Token & Quiet Viva API
 * Compatible with Cloudflare Pages Functions, Cloudflare Workers, and Vite local dev middleware.
 *
 * Security & Safeguarding:
 * - Hard blocks all `ks2_*` units (`403`).
 * - Respects per-school `vivaEnabled` toggle in KV (`school_cfg:v1:<slug>`).
 * - Enforces per-IP hourly and global daily KV token caps (`MAX_DAILY_VIVA_TOKENS`, default 250).
 * - Loads verified lesson manifests server-side (never trusts client prompt text).
 * - Locks `bidiGenerateContentSetup` server-side so browsers cannot alter model, systemInstruction, or tools.
 * - Zero audio, zero pupil names, and zero transcripts are ever persisted on any server.
 */

const memoryRateMap = new Map();

const ESSAY_PLAN_TOOL_PARAMETERS = {
  type: 'object',
  properties: {
    thesisStatement: {
      type: 'string',
      description: '1-2 sentence line of judgement synthesised strictly from what the pupil argued aloud.',
    },
    paragraphs: {
      type: 'array',
      description: '2-3 concise paragraph plan cards built from the pupil own points (bullet prompts only, never full essay prose).',
      items: {
        type: 'object',
        properties: {
          theme: { type: 'string', description: 'Short paragraph theme heading' },
          pupilPoints: {
            type: 'array',
            items: { type: 'string' },
            description: '2-3 brief bullet prompts capturing the pupil own spoken ideas',
          },
          sourcesToCite: {
            type: 'array',
            items: { type: 'string' },
            description: 'Specific historical facts, quotes, or dates harvested from Sources A-E (formatted as usable essay evidence, e.g. "contemporary Stab-in-the-Back propaganda blaming civilian leaders (from Source C)")',
          },
        },
        required: ['theme', 'pupilPoints', 'sourcesToCite'],
      },
    },
    sourceChallengeHandled: {
      type: 'string',
      description: 'How the pupil addressed the Source A-E pushback (or a brief reminder of what to check before writing).',
    },
    keyTermsUsed: {
      type: 'array',
      items: { type: 'string' },
      description: '3-6 specialist historical terms from the lesson to weave into the write-up.',
    },
    nextLessonChecklist: {
      type: 'array',
      items: { type: 'string' },
      description: '2-3 concise next-lesson write-up reminders.',
    },
  },
  required: [
    'thesisStatement',
    'paragraphs',
    'sourceChallengeHandled',
    'keyTermsUsed',
    'nextLessonChecklist',
  ],
};

function corsHeaders(extra = {}) {
  return {
    'Content-Type': 'application/json; charset=utf-8',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, X-School-Slug',
    'Cache-Control': 'no-store',
    ...extra,
  };
}

function jsonResponse(payload, status = 200) {
  return new Response(JSON.stringify(payload), {
    status,
    headers: corsHeaders(),
  });
}

function getKv(env) {
  if (!env) return null;
  return env.VIVA_LIMIT_KV || env.SCHOOL_CONFIG_KV || env.CHESS_SYNC_KV || env.CHESS_KV || null;
}

async function kvGetNumber(kv, key) {
  if (kv) {
    try {
      const raw = await kv.get(key);
      return raw ? Number(raw) || 0 : 0;
    } catch (_) {
      return 0;
    }
  }
  const entry = memoryRateMap.get(key);
  if (!entry || (entry.exp && Date.now() > entry.exp)) {
    memoryRateMap.delete(key);
    return 0;
  }
  return Number(entry.val) || 0;
}

async function kvIncrWithTtl(kv, key, ttlSeconds) {
  const cur = await kvGetNumber(kv, key);
  const next = cur + 1;
  if (kv) {
    try {
      await kv.put(key, String(next), { expirationTtl: Math.max(60, ttlSeconds) });
    } catch (_) {}
  } else {
    memoryRateMap.set(key, { val: next, exp: Date.now() + ttlSeconds * 1000 });
  }
  return next;
}

function normalizeSlug(raw) {
  return String(raw || '')
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9-]+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 32) || 'default';
}

async function checkSchoolVivaAllowed(kv, request, body) {
  const url = new URL(request.url);
  const slug = normalizeSlug(body?.slug || request.headers.get('X-School-Slug') || url.searchParams.get('school') || 'default');
  if (!kv) return true;
  try {
    const raw = await kv.get(`school_cfg:v1:${slug}`);
    if (!raw) return true;
    const cfg = JSON.parse(raw);
    return cfg.vivaEnabled !== false;
  } catch (_) {
    return true;
  }
}

async function enforceRateLimits(kv, request, env, action) {
  const ip =
    request.headers.get('CF-Connecting-IP') ||
    request.headers.get('X-Forwarded-For')?.split(',')[0]?.trim() ||
    'local';
  const now = new Date();
  const dayKey = now.toISOString().slice(0, 10);
  const hourKey = now.toISOString().slice(0, 13);

  const isQuiet = action === 'quiet_viva_turn' || action === 'fallback_plan';
  const maxDaily = Number(env?.MAX_DAILY_VIVA_TOKENS) || 250;
  const maxHourlyIp = Number(env?.MAX_HOURLY_IP_TOKENS) || 25;

  if (!isQuiet) {
    const dailyCount = await kvGetNumber(kv, `viva_rl:day:${dayKey}`);
    if (dailyCount >= maxDaily) {
      return { ok: false, error: 'Daily school Viva budget limit reached. Please use Quiet Written Mode or try again tomorrow.' };
    }
    const ipCount = await kvGetNumber(kv, `viva_rl:ip:${hourKey}:${ip}`);
    if (ipCount >= maxHourlyIp) {
      return { ok: false, error: 'Hourly Viva limit reached for this connection. Please wait a little while or switch to Quiet Written Mode.' };
    }
    await kvIncrWithTtl(kv, `viva_rl:day:${dayKey}`, 90000);
    await kvIncrWithTtl(kv, `viva_rl:ip:${hourKey}:${ip}`, 3700);
  } else {
    const quietIpCount = await kvGetNumber(kv, `viva_rl:quiet:${hourKey}:${ip}`);
    if (quietIpCount >= 60) {
      return { ok: false, error: 'Too many requests in one hour. Please pause briefly.' };
    }
    await kvIncrWithTtl(kv, `viva_rl:quiet:${hourKey}:${ip}`, 3700);
  }
  return { ok: true };
}

async function loadUnitManifest(unitId, request, env, customLoader = null) {
  if (typeof customLoader === 'function') {
    return customLoader(unitId);
  }
  const relPath = `/data/viva_manifests/${unitId}.json`;
  const reqUrl = new URL(request.url);
  const origin = reqUrl.hostname.endsWith('.workers.dev')
    ? 'https://historyrevisionhub.co.uk'
    : reqUrl.origin;
  const targetUrl = new URL(relPath, origin);
  if (env?.ASSETS && typeof env.ASSETS.fetch === 'function') {
    const res = await env.ASSETS.fetch(new Request(targetUrl.toString()));
    if (res.ok) return res.json();
  }
  const res = await fetch(targetUrl.toString());
  if (res.ok) return res.json();
  return null;
}

function buildVivaSystemPrompt(manifest, lesson, targetPrompt) {
  const isSolemn = lesson.vivaPolicy === 'solemn_analytical' || manifest.unitPolicy === 'solemn_analytical';
  const isGcse = String(manifest.keyStage || '').toUpperCase().includes('GCSE');
  const stageLines = (lesson.stages || [])
    .map((s) => `- Stage ${s.step} (${s.title}): ${s.digest}`)
    .join('\n');
  const sourceLines = (lesson.sources || [])
    .map((s) => `- Source ${s.letter} — ${s.title}${s.provenance ? ` [${s.provenance}]` : ''}: ${s.summary}`)
    .join('\n');
  const vocabLine = (lesson.vocab || []).join(', ');

  return [
    'ROLE: You are a calm, encouraging British History Seminar Examiner (BBC Radio 4 In Our Time / Oxford tutorial tone).',
    'STRICT GUARDRAILS:',
    '- NEVER roleplay or pretend to be any historical figure, eyewitness, or victim.',
    '- Ground every factual check and challenge STRICTLY in the verified Lesson Stages and Sources A-E below (plus accurate details raised by the pupil). Do NOT introduce unrelated external treaties, dates, or events.',
    '- Keep spoken replies crisp (2-3 natural sentences max). Always use British English spelling everywhere (analyse, stabilising, summarise, organisation — never American -ize spellings).',
    isSolemn
      ? '- SAFEGUARDING (SOLEMN ANALYTICAL UNIT): This lesson concerns genocide or severe human suffering. Maintain complete dignity and solemnity. NEVER use adversarial debate framing or ask the pupil to argue for perpetrators. Focus strictly on historical causation, human impact, and primary evidence from Sources A-E.'
      : '- Use constructive, respectful academic questioning that helps the pupil refine their essay judgement.',
    '',
    `UNIT: ${manifest.unitTitle}`,
    `LESSON: ${lesson.title}`,
    `ESSAY / ENQUIRY QUESTION: ${targetPrompt.prompt} (${targetPrompt.tariff})`,
    targetPrompt.stimulus?.length ? `STIMULUS POINTS: ${targetPrompt.stimulus.join(' | ')}` : '',
    '',
    'VERIFIED LESSON STAGES:',
    stageLines || '- See enquiry question.',
    '',
    'VERIFIED PRIMARY SOURCES (A-E):',
    sourceLines || '- No primary source extracts supplied; test against lesson stages.',
    '',
    vocabLine ? `KEY VOCABULARY: ${vocabLine}` : '',
    '',
    'CONVERSATION PROTOCOL (3 TURNS TOTAL):',
    '1. On the pupil’s opening pitch (Turn 1): briefly affirm 1 accurate point they made (1 sentence), then ask ONE focused pushback question referencing a specific Source letter (e.g. Source B or Source C) or missing causal factor.',
    '2. After the pupil replies to your pushback (Turn 2): give a brief 1-2 sentence encouraging wrap-up, AND immediately call the `submit_essay_plan` tool.',
    '3. Build `submit_essay_plan` strictly from the pupil’s OWN spoken claims and the Sources A-E/vocab discussed. Never write full essay paragraphs — use concise bullet prompts so the pupil writes the full essay themselves next lesson.',
    isGcse
      ? '4. SOURCE-TO-ESSAY EVIDENCE RULE (GCSE): When pushing back with Sources A-E or filling `sourcesToCite`, always translate the source into concrete, usable own-knowledge evidence (the actual event, date, brief quote, or contemporary reaction, e.g. "1919 right-wing Stab-in-the-Back propaganda (from Source C)"). In closed-book essays (12/16 marks), pupils should weave that historical fact into their argument rather than writing "As Source C shows...".'
      : '4. SOURCE-TO-ESSAY EVIDENCE RULE (KS3): Encourage the pupil to weave concrete evidence from Sources A-E directly into their paragraphs, pairing the source letter with the specific historical detail inside it.',
  ]
    .filter(Boolean)
    .join('\n');
}

function selectLessonAndPrompt(manifest, lessonId, promptId) {
  const lessons = Array.isArray(manifest?.lessons) ? manifest.lessons : [];
  const lesson = lessons.find((l) => l.id === lessonId) || lessons[0] || null;
  if (!lesson) return { lesson: null, targetPrompt: null };
  const prompts = Array.isArray(lesson.targetPrompts) ? lesson.targetPrompts : [];
  const targetPrompt = prompts.find((p) => p.id === promptId) || prompts[0] || {
    id: 'enquiry',
    tariff: 'Lesson Enquiry',
    prompt: lesson.enquiry || lesson.title,
    stimulus: [],
  };
  return { lesson, targetPrompt };
}

function extractInteractionsJson(data) {
  let rawText = data?.output_text || '';
  if (!rawText && Array.isArray(data?.steps)) {
    for (let i = data.steps.length - 1; i >= 0; i--) {
      const step = data.steps[i];
      if (step?.type === 'model_output' && Array.isArray(step.content)) {
        const tPart = step.content.find((c) => c.type === 'text' && c.text);
        if (tPart) {
          rawText = tPart.text;
          break;
        }
      }
    }
  }
  const trimmed = String(rawText || '').trim();
  if (!trimmed) return null;
  try {
    return JSON.parse(trimmed);
  } catch (_) {
    const match = trimmed.match(/\{[\s\S]*\}/);
    if (match) {
      try {
        return JSON.parse(match[0]);
      } catch (_) {}
    }
    return null;
  }
}

export async function handleVivaTokenRequest(request, env, options = {}) {
  if (request.method === 'OPTIONS') {
    return new Response(null, { status: 204, headers: corsHeaders() });
  }
  if (request.method !== 'POST') {
    return jsonResponse({ ok: false, error: 'Method not allowed.' }, 405);
  }

  let body;
  try {
    body = await request.json();
  } catch (_) {
    return jsonResponse({ ok: false, error: 'Invalid JSON request body.' }, 400);
  }

  const action = String(body?.action || 'mint_viva').trim();
  const unitId = String(body?.unitId || '').trim().toLowerCase();
  const lessonId = String(body?.lessonId || '').trim();
  const promptId = String(body?.promptId || '').trim();

  if (!unitId || !/^[a-z0-9_]+$/.test(unitId)) {
    return jsonResponse({ ok: false, error: 'Valid unitId is required.' }, 400);
  }
  if (unitId.startsWith('ks2_')) {
    return jsonResponse(
      { ok: false, error: 'Safeguarding policy: Primary KS2 units are excluded from Live AI Viva.' },
      403,
    );
  }

  const kv = getKv(env);
  const schoolAllowed = await checkSchoolVivaAllowed(kv, request, body);
  if (!schoolAllowed) {
    return jsonResponse({ ok: false, error: 'Historian’s Viva is disabled by school settings.' }, 403);
  }

  const rl = await enforceRateLimits(kv, request, env, action);
  if (!rl.ok) {
    return jsonResponse({ ok: false, error: rl.error }, 429);
  }

  const apiKey = String(env?.GEMINI_API_KEY || '').trim();
  if (!apiKey) {
    return jsonResponse({ ok: false, error: 'GEMINI_API_KEY is not configured on this server.' }, 503);
  }

  const manifest = await loadUnitManifest(unitId, request, env, options.loadManifest);
  if (!manifest) {
    return jsonResponse({ ok: false, error: `No Viva manifest found for unit "${unitId}".` }, 404);
  }

  const { lesson, targetPrompt } = selectLessonAndPrompt(manifest, lessonId, promptId);
  if (!lesson) {
    return jsonResponse({ ok: false, error: 'Lesson not found in unit manifest.' }, 404);
  }

  const nowMs = Date.now();

  if (action === 'mint_transcribe') {
    const customVocab = Array.isArray(body?.customVocabulary)
      ? body.customVocabulary.map((s) => String(s || '').trim()).filter(Boolean).slice(0, 80)
      : (lesson.vocab || []).slice(0, 80);
    const payload = {
      uses: 1,
      newSessionExpireTime: new Date(nowMs + 60 * 1000).toISOString(),
      expireTime: new Date(nowMs + 180 * 1000).toISOString(),
      bidiGenerateContentSetup: {
        model: 'models/gemini-3.5-transcribe-live',
        generationConfig: {
          responseModalities: ['TEXT'],
        },
        realtimeInputConfig: {
          automaticActivityDetection: { disabled: true },
        },
        inputAudioTranscription: {
          mode: 'SMART',
          languageCodes: ['en-GB'],
          customVocabulary: customVocab,
        },
      },
    };
    const gRes = await fetch('https://generativelanguage.googleapis.com/v1beta/auth_tokens', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-goog-api-key': apiKey,
      },
      body: JSON.stringify(payload),
    });
    const gData = await gRes.json().catch(() => ({}));
    if (!gRes.ok || !gData?.name) {
      return jsonResponse(
        { ok: false, error: gData?.error?.message || 'Failed to mint transcription token.' },
        gRes.status || 502,
      );
    }
    return jsonResponse({
      ok: true,
      token: gData.name,
      model: 'models/gemini-3.5-transcribe-live',
      expiresAt: payload.expireTime,
    });
  }

  if (action === 'mint_viva') {
    const extraTime = Boolean(body?.extraTime);
    const voiceGender = body?.voiceGender === 'male' ? 'male' : 'female';
    const voiceName = voiceGender === 'male' ? 'Charon' : 'Kore';
    const ttlMs = extraTime ? 210 * 1000 : 180 * 1000;
    const systemPrompt = buildVivaSystemPrompt(manifest, lesson, targetPrompt);

    const payload = {
      uses: 1,
      newSessionExpireTime: new Date(nowMs + 60 * 1000).toISOString(),
      expireTime: new Date(nowMs + ttlMs).toISOString(),
      bidiGenerateContentSetup: {
        model: 'models/gemini-3.8-live-extended-thinking',
        generationConfig: {
          responseModalities: ['AUDIO'],
          speechConfig: {
            voiceConfig: {
              prebuiltVoiceConfig: { voiceName },
            },
          },
          thinkingConfig: {
            thinkingLevel: 'LOW',
            includeThoughts: false,
          },
        },
        systemInstruction: {
          parts: [{ text: systemPrompt }],
        },
        proactivity: {
          proactiveAudio: true,
        },
        realtimeInputConfig: {
          automaticActivityDetection: { disabled: true },
        },
        inputAudioTranscription: {
          languageCodes: ['en-GB'],
          customVocabulary: (lesson.vocab || []).slice(0, 80),
        },
        outputAudioTranscription: {},
        tools: [
          {
            functionDeclarations: [
              {
                name: 'submit_essay_plan',
                behavior: 'NON_BLOCKING',
                description:
                  'Emit the pupil’s personalised next-lesson Essay Plan after Turn 2 rebuttal. Built strictly from their spoken ideas and the verified lesson Sources A-E.',
                parameters: ESSAY_PLAN_TOOL_PARAMETERS,
              },
            ],
          },
        ],
      },
    };

    const gRes = await fetch('https://generativelanguage.googleapis.com/v1beta/auth_tokens', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-goog-api-key': apiKey,
      },
      body: JSON.stringify(payload),
    });
    const gData = await gRes.json().catch(() => ({}));
    if (!gRes.ok || !gData?.name) {
      return jsonResponse(
        { ok: false, error: gData?.error?.message || 'Failed to mint Live Viva token.' },
        gRes.status || 502,
      );
    }
    return jsonResponse({
      ok: true,
      token: gData.name,
      model: 'models/gemini-3.8-live-extended-thinking',
      expiresAt: payload.expireTime,
      vivaPolicy: lesson.vivaPolicy,
      prompt: targetPrompt,
      sources: lesson.sources || [],
      vocab: lesson.vocab || [],
    });
  }

  if (action === 'quiet_viva_turn' || action === 'fallback_plan') {
    const sysPrompt = buildVivaSystemPrompt(manifest, lesson, targetPrompt);
    const history = Array.isArray(body?.history) ? body.history.slice(-8) : [];
    const transcriptText = history
      .map((h) => `${h.role === 'examiner' ? 'Examiner' : 'Pupil'}: ${String(h.text || '').trim()}`)
      .join('\n');

    const isPlanStep = action === 'fallback_plan' || Number(body?.turn) >= 2;
    const taskInstruction = isPlanStep
      ? `Based strictly on the Pupil-Examiner dialogue below, produce the structured Essay Plan JSON built from the pupil's own arguments and the verified Sources A-E. Include a 1-2 sentence encouraging examiner wrap-up in "examinerReply".\n\nDIALOGUE:\n${transcriptText}`
      : `The pupil has given their opening pitch (Turn 1) below. In "examinerReply", briefly praise 1 accurate historical detail in 1 sentence, then ask ONE calm, focused pushback question referencing a specific Source A-E from the lesson manifest (2-3 sentences max).\n\nPUPIL OPENING PITCH:\n${transcriptText}`;

    const schema = isPlanStep
      ? {
          type: 'object',
          properties: {
            examinerReply: { type: 'string' },
            essayPlan: ESSAY_PLAN_TOOL_PARAMETERS,
          },
          required: ['examinerReply', 'essayPlan'],
        }
      : {
          type: 'object',
          properties: {
            examinerReply: { type: 'string' },
            referencedSource: { type: 'string' },
          },
          required: ['examinerReply'],
        };

    const gRes = await fetch('https://generativelanguage.googleapis.com/v1beta/interactions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-goog-api-key': apiKey,
      },
      body: JSON.stringify({
        model: 'gemini-3.5-flash-lite',
        store: false,
        system_instruction: sysPrompt,
        input: taskInstruction,
        response_format: {
          type: 'text',
          mime_type: 'application/json',
          schema,
        },
        generation_config: {
          temperature: 0.3,
        },
      }),
    });
    const gData = await gRes.json().catch(() => ({}));
    const parsed = extractInteractionsJson(gData);
    if (!gRes.ok || !parsed) {
      return jsonResponse(
        { ok: false, error: gData?.error?.message || 'Could not generate Viva response.' },
        gRes.status || 502,
      );
    }
    return jsonResponse({
      ok: true,
      ...parsed,
      vivaPolicy: lesson.vivaPolicy,
      prompt: targetPrompt,
      sources: lesson.sources || [],
    });
  }

  return jsonResponse({ ok: false, error: `Unknown action: ${action}` }, 400);
}

// Cloudflare Pages Functions exports
export async function onRequestOptions(context) {
  return handleVivaTokenRequest(context.request, context.env);
}

export async function onRequestPost(context) {
  return handleVivaTokenRequest(context.request, context.env);
}

// Cloudflare Workers default export
export default {
  async fetch(request, env) {
    return handleVivaTokenRequest(request, env);
  },
};
