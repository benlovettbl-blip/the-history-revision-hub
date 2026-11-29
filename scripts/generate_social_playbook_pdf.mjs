#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import puppeteer from 'puppeteer';

const DESKTOP_PDF = 'C:\\Users\\fives\\Desktop\\History_Revision_Hub_Social_Rollout_Playbook.pdf';
const MIRROR_PDF = path.resolve('exports', 'youtube', 'History_Revision_Hub_Social_Rollout_Playbook.pdf');
fs.mkdirSync(path.dirname(MIRROR_PDF), { recursive: true });

const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8"/>
<style>
  @page { size: A4 portrait; margin: 0; }
  * { box-sizing: border-box; margin: 0; padding: 0; }
  body {
    width: 210mm; height: 297mm; overflow: hidden;
    font-family: 'Segoe UI', Arial, sans-serif;
    background: #f8fafc; color: #0f172a;
    padding: 10mm 11mm;
    display: flex; flex-direction: column; justify-content: space-between;
  }
  .header {
    background: linear-gradient(135deg, #090e1c 0%, #1e3a8a 100%);
    color: #fff; border-radius: 12px; padding: 14px 18px;
    border-bottom: 4px solid #fbbf24;
    display: flex; justify-content: space-between; align-items: center;
  }
  .header h1 { font-family: Georgia, serif; font-size: 20px; letter-spacing: 0.3px; }
  .header .sub { font-size: 10px; color: #fde68a; letter-spacing: 1.8px; font-weight: 700; text-transform: uppercase; margin-bottom: 3px; }
  .handles { text-align: right; font-size: 9.5px; line-height: 1.5; color: #e2e8f0; }
  .handles strong { color: #fbbf24; }

  .section-title {
    font-size: 11px; font-weight: 800; text-transform: uppercase; letter-spacing: 1.4px;
    color: #1e3a8a; margin-bottom: 6px; display: flex; align-items: center; gap: 6px;
  }
  .section-title span.pill {
    background: #8b1e24; color: #fff; font-size: 8.5px; padding: 2px 7px; border-radius: 10px; letter-spacing: 0.8px;
  }

  /* 3-Step Visual Pipeline */
  .pipeline { display: grid; grid-template-columns: 1fr 22px 1fr 22px 1fr; align-items: stretch; }
  .arrow { display: flex; align-items: center; justify-content: center; font-size: 20px; font-weight: 900; color: #d97706; }
  .step-card {
    background: #fff; border: 1.5px solid #cbd5e1; border-top: 4px solid #1e3a8a;
    border-radius: 10px; padding: 10px 11px; display: flex; flex-direction: column; gap: 5px;
  }
  .step-card.gold { border-top-color: #d97706; }
  .step-card.crimson { border-top-color: #8b1e24; }
  .step-badge {
    display: inline-block; font-size: 8.5px; font-weight: 800; padding: 2px 7px; border-radius: 10px;
    background: #eff6ff; color: #1e3a8a; align-self: flex-start;
  }
  .step-card.gold .step-badge { background: #fef3c7; color: #92400e; }
  .step-card.crimson .step-badge { background: #fee2e2; color: #8b1e24; }
  .step-card h2 { font-size: 12.5px; color: #0f172a; }
  .step-card ul { padding-left: 14px; font-size: 9.5px; line-height: 1.45; color: #334155; }
  .step-card li { margin-bottom: 3px; }
  .who { margin-top: auto; padding-top: 5px; border-top: 1px dashed #e2e8f0; font-size: 9px; font-weight: 700; color: #0f172a; }

  /* Two-Column Middle: Wave 1 Ladder + Posting Cadence */
  .mid-grid { display: grid; grid-template-columns: 1.35fr 1fr; gap: 10px; }
  .box {
    background: #fff; border: 1.5px solid #cbd5e1; border-radius: 10px; padding: 10px 12px;
  }
  .wave-row {
    display: grid; grid-template-columns: 22px 1fr auto; gap: 8px; align-items: center;
    padding: 5px 6px; border-radius: 6px; margin-bottom: 4px; background: #f8fafc; border: 1px solid #e2e8f0;
  }
  .wave-row.done { background: #f0fdf4; border-color: #86efac; }
  .wave-num {
    width: 20px; height: 20px; border-radius: 50%; background: #1e3a8a; color: #fff;
    font-size: 10px; font-weight: 800; display: flex; align-items: center; justify-content: center;
  }
  .wave-row.done .wave-num { background: #16a34a; }
  .wave-name { font-size: 10px; font-weight: 700; color: #0f172a; }
  .wave-meta { font-size: 8.5px; color: #475569; }
  .wave-tag { font-size: 8px; font-weight: 800; padding: 2px 6px; border-radius: 8px; background: #fef3c7; color: #92400e; }
  .wave-row.done .wave-tag { background: #dcfce7; color: #166534; }

  .cadence-item {
    display: flex; gap: 8px; align-items: flex-start; margin-bottom: 7px; font-size: 9.5px; line-height: 1.4;
  }
  .cadence-dot {
    min-width: 58px; text-align: center; font-size: 8.5px; font-weight: 800; padding: 3px 5px;
    border-radius: 6px; background: #1e3a8a; color: #fff;
  }
  .cadence-dot.red { background: #8b1e24; }
  .cadence-dot.gold { background: #d97706; }

  /* Metricool Box */
  .metricool {
    background: #eff6ff; border: 1.5px solid #93c5fd; border-radius: 10px; padding: 9px 12px;
    display: grid; grid-template-columns: 1fr 1fr; gap: 10px;
  }
  .metricool h3 { font-size: 11px; color: #1e3a8a; margin-bottom: 3px; }
  .metricool p { font-size: 9.2px; line-height: 1.4; color: #1e293b; }

  /* Bottom Quick-Resume Command Card */
  .resume-card {
    background: #0f172a; color: #fff; border-radius: 10px; padding: 11px 14px;
    border-left: 5px solid #fbbf24;
  }
  .resume-card .lbl { font-size: 9px; font-weight: 800; color: #fbbf24; letter-spacing: 1.5px; text-transform: uppercase; margin-bottom: 4px; }
  .prompt-box {
    background: #1e293b; border: 1px solid #475569; border-radius: 6px; padding: 7px 10px;
    font-family: Consolas, monospace; font-size: 9.8px; color: #fef3c7; margin-bottom: 6px;
  }
  .paths { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; font-size: 8.5px; color: #cbd5e1; }
  .paths code { color: #fbbf24; font-family: Consolas, monospace; }

  .footer { text-align: center; font-size: 8.5px; color: #64748b; }
</style>
</head>
<body>
  <!-- HEADER -->
  <div class="header">
    <div>
      <div class="sub">The History Revision Hub • Growth &amp; Publishing System</div>
      <h1>YouTube &amp; Social Media Rollout Playbook</h1>
    </div>
    <div class="handles">
      <div><strong>Website:</strong> historyrevisionhub.co.uk</div>
      <div><strong>YouTube / TikTok / IG / FB:</strong> @TheHistoryRevisionHub</div>
      <div><strong>Contact:</strong> contact@historyrevisionhub.co.uk</div>
    </div>
  </div>

  <!-- 3-STEP AUTOMATED PIPELINE -->
  <div>
    <div class="section-title">1. The "10 Minutes Every 2 Weeks" Automated Workflow <span class="pill">~95% AUTOMATED BY AI</span></div>
    <div class="pipeline">
      <div class="step-card">
        <span class="step-badge">STEP A • 100% AI</span>
        <h2>Batch Video Factory</h2>
        <ul>
          <li>AI renders 4 lessons at once: <strong>4 Quick Stories (16:9)</strong> + <strong>12 Documentary Shorts (9:16)</strong>.</li>
          <li>Auto-includes <strong>Caviglioli diagrams</strong>, connective bridges &amp; <strong>-14 LUFS</strong> loudness.</li>
          <li>Outputs clean SEO filenames, custom <strong>1280×720 thumbnails</strong> &amp; Metricool schedule.</li>
        </ul>
        <div class="who">Your effort: 1 sentence prompt</div>
      </div>
      <div class="arrow">➔</div>
      <div class="step-card crimson">
        <span class="step-badge">STEP B • 95% AI</span>
        <h2>YouTube Long-Form</h2>
        <ul>
          <li>You drag-and-drop the 4 Quick Stories into <strong>YouTube Studio</strong> as Drafts (30 secs).</li>
          <li>Say <strong>"drafts are uploaded"</strong> — AI browser assistant fills Titles, Descriptions, Playlists &amp; Schedule dates.</li>
          <li>You upload the 4 thumbnails &amp; click <strong>Schedule</strong>.</li>
        </ul>
        <div class="who">Your effort: ~3 minutes</div>
      </div>
      <div class="arrow">➔</div>
      <div class="step-card gold">
        <span class="step-badge">STEP C • METRICOOL</span>
        <h2>Daily Shorts Everywhere</h2>
        <ul>
          <li>Upload the 12 vertical Shorts (9:16) once into <strong>Metricool</strong> (free up to 50 posts/month).</li>
          <li>Tick <strong>YouTube Shorts + TikTok + Instagram Reels + Facebook</strong>.</li>
          <li>Auto-publishes <strong>1 Short daily at 4:00 PM</strong> while you teach or sleep!</li>
        </ul>
        <div class="who">Your effort: ~5 minutes</div>
      </div>
    </div>
  </div>

  <!-- MIDDLE GRID: WAVE 1 PRIORITY + WEEKLY CADENCE -->
  <div class="mid-grid">
    <div class="box">
      <div class="section-title">2. Wave 1 GCSE Traffic Priority (Audio Ready Now)</div>
      <div class="wave-row done">
        <div class="wave-num">1</div>
        <div>
          <div class="wave-name">Weimar &amp; Nazi Germany (Edexcel &amp; AQA)</div>
          <div class="wave-meta">L1 LIVE (4 videos) • Next: Lessons 2–12 (44 videos)</div>
        </div>
        <span class="wave-tag">L1 LIVE ✅</span>
      </div>
      <div class="wave-row">
        <div class="wave-num">2</div>
        <div>
          <div class="wave-name">Medicine Through Time (Edexcel 1HI0/11)</div>
          <div class="wave-meta">#2 biggest UK GCSE History search topic</div>
        </div>
        <span class="wave-tag">NEXT</span>
      </div>
      <div class="wave-row">
        <div class="wave-num">3</div>
        <div>
          <div class="wave-name">Early Elizabethan England (Edexcel &amp; AQA)</div>
          <div class="wave-meta">Dual-board GCSE overlap • 12 lessons</div>
        </div>
        <span class="wave-tag">QUEUED</span>
      </div>
      <div class="wave-row">
        <div class="wave-num">4</div>
        <div>
          <div class="wave-name">Cold War 1941–91 (Edexcel, AQA &amp; OCR)</div>
          <div class="wave-meta">Triple-board GCSE overlap • 12 lessons</div>
        </div>
        <span class="wave-tag">QUEUED</span>
      </div>
      <div class="wave-row">
        <div class="wave-num">5</div>
        <div>
          <div class="wave-name">USA 1954–75: Civil Rights &amp; Vietnam</div>
          <div class="wave-meta">High-retention visual storytelling • 16 lessons</div>
        </div>
        <span class="wave-tag">QUEUED</span>
      </div>
      <div style="font-size:8.5px; color:#64748b; margin-top:4px;">
        <strong>Wave 2 (after TTS batch):</strong> Crime &amp; Punishment, AQA Germany, Anglo-Saxon &amp; Norman, Henry VIII, American West, Migrants, OCR Ancient History, then KS3 &amp; KS2.
      </div>
    </div>

    <div class="box">
      <div class="section-title">3. Ideal Weekly Schedule &amp; Funnel</div>
      <div class="cadence-item">
        <span class="cadence-dot red">DAILY 4PM</span>
        <div><strong>1 Vertical Short (9:16):</strong> Rotates Banner Scene Setters, Source Tours &amp; Portrait Clues across all 4 apps.</div>
      </div>
      <div class="cadence-item">
        <span class="cadence-dot">TUE &amp; THU</span>
        <div><strong>1 Full Quick Story (16:9):</strong> 2–3 min GCSE lesson summary on YouTube with custom thumbnail.</div>
      </div>
      <div class="cadence-item">
        <span class="cadence-dot gold">FUNNEL</span>
        <div>Every YouTube Short links to its matching Quick Story via <strong>Related video</strong>; every video drives to <strong>historyrevisionhub.co.uk</strong>.</div>
      </div>
      <div style="background:#fef3c7; border:1px solid #f59e0b; border-radius:7px; padding:7px 9px; margin-top:6px; font-size:8.8px; color:#78350f; line-height:1.4;">
        <strong>Commercial Rule (Already Built In):</strong> Never bake the word <em>"free"</em> into Lessons 2–12 video frames so videos stay evergreen when school licences launch.
      </div>
    </div>
  </div>

  <!-- METRICOOL SETUP REMINDER -->
  <div class="metricool">
    <div>
      <h3>One-Time Setup Before Batch 1: Metricool (Free)</h3>
      <p>Go to <strong>metricool.com</strong> → create a free account → connect your 4 <strong>@TheHistoryRevisionHub</strong> channels (YouTube, TikTok, Instagram Business, Facebook Page). Takes ~5 mins once and unlocks automatic Public cross-posting.</p>
    </div>
    <div>
      <h3>Before Running Your Next Studio TTS Batch</h3>
      <p>British date pronunciation (<em>"the 9th of November"</em>) is already fixed in <code>compile_unit_source_tours.mjs</code>. Wait until all app-wide fixes are checked, then run one single 50%-off Batch-TTS pass.</p>
    </div>
  </div>

  <!-- RESUME CARD FOR NEXT SESSION -->
  <div class="resume-card">
    <div class="lbl">When Your Fresh Quota Resets (In 3 Days) — Copy &amp; Paste This Exact Prompt:</div>
    <div class="prompt-box">Lock in Wave 1 — upgrade render_youtube_pilot.mjs to full-unit batch mode (clean SEO filenames + Metricool CSV) and render Batch 1 (weimar_nazi_germany Lessons 2–5).</div>
    <div class="paths">
      <div><strong>Branding Kit:</strong> <code>exports\youtube\branding\</code></div>
      <div><strong>Video Exports:</strong> <code>exports\youtube\weimar_nazi_germany\</code></div>
      <div><strong>Video Script:</strong> <code>scripts\render_youtube_pilot.mjs</code></div>
      <div><strong>Recommended Model:</strong> <code>Gemini 4 Neon (Medium)</code></div>
    </div>
  </div>

  <div class="footer">The History Revision Hub — Independent UK Educational Publisher • Generated 29 November 2026</div>
</body>
</html>`;

const chromeCandidates = [
  'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
  'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe',
  'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
  'C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe',
];
const executablePath = chromeCandidates.find((p) => fs.existsSync(p));
const browser = await puppeteer.launch({ headless: 'new', executablePath, args: ['--no-sandbox'] });
const page = await browser.newPage();
await page.setContent(html, { waitUntil: 'networkidle0' });
await page.pdf({
  path: DESKTOP_PDF,
  format: 'A4',
  printBackground: true,
  margin: { top: 0, right: 0, bottom: 0, left: 0 },
});
await browser.close();
fs.copyFileSync(DESKTOP_PDF, MIRROR_PDF);
console.log('✅ Saved 1-page visual playbook PDF to Desktop & exports/youtube/');
