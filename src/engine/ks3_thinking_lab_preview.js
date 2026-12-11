/**
 * KS3 Inline Thinking Lab Preview Engine (`Page P+2` Digital Mirror)
 * Renders `lesson.workbook_recto` 1-to-1 inside the web app's Pupil Workbook Station,
 * ensuring pupils at home and teachers on the whiteboard see the exact same visual,
 * sources, and historian interpretations as the printed 32-page KS3 workbook.
 */

let ks3TlabStylesInjected = false;

function esc(s) {
  return String(s || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function hasLiveThinkingLab(lesson) {
  return Boolean(lesson?.workbook_recto && lesson.workbook_recto.live_lab === true);
}

const KS3_TLAB_PREVIEW_CSS = `
      .ks3-tlab-card {
        background: #ffffff;
        border: 1.5px solid #cbd5e1;
        border-top: 4px solid #9a3412;
        border-radius: 10px;
        overflow: hidden;
        margin-bottom: 12px;
        box-shadow: 0 2px 8px rgba(15, 23, 42, 0.05);
        hyphens: none;
        -webkit-hyphens: none;
      }
      .ks3-tlab-header {
        background: linear-gradient(135deg, #fff7ed 0%, #ffedd5 100%);
        border-bottom: 1.5px solid #fed7aa;
        padding: 12px 16px;
        display: flex;
        justify-content: space-between;
        align-items: flex-start;
        gap: 12px;
        flex-wrap: wrap;
      }
      .ks3-tlab-badges {
        display: flex;
        align-items: center;
        gap: 7px;
        flex-wrap: wrap;
        margin-bottom: 5px;
      }
      .ks3-tlab-kicker {
        background: #9a3412;
        color: #ffffff;
        font-family: 'Inter', sans-serif;
        font-size: 0.7rem;
        font-weight: 800;
        text-transform: uppercase;
        letter-spacing: 0.04em;
        padding: 2.5px 8px;
        border-radius: 4px;
      }
      .ks3-tlab-page-pill {
        background: #ffffff;
        color: #9a3412;
        border: 1px solid #fdba74;
        font-family: 'Inter', sans-serif;
        font-size: 0.72rem;
        font-weight: 800;
        padding: 2px 8px;
        border-radius: 12px;
      }
      .ks3-tlab-title {
        margin: 0;
        font-family: 'Playfair Display', Georgia, serif;
        font-size: 1.08rem;
        font-weight: 800;
        color: #0f172a;
        line-height: 1.25;
      }
      .ks3-tlab-bridge {
        margin-top: 4px;
        font-size: 0.8rem;
        color: #334155;
        line-height: 1.4;
      }
      .ks3-tlab-live-actions {
        display: flex;
        align-items: center;
        gap: 7px;
        flex-wrap: wrap;
        flex-shrink: 0;
      }
      .ks3-tlab-pdf-btn {
        background: #ffffff;
        color: #1e3a8a;
        border: 1.5px solid #93c5fd;
        border-radius: 7px;
        padding: 6.5px 11px;
        font-size: 0.77rem;
        font-weight: 800;
        text-decoration: none;
        display: inline-flex;
        align-items: center;
        gap: 6px;
        white-space: nowrap;
        box-shadow: 0 1px 2px rgba(15, 23, 42, 0.05);
        transition: background-color 0.15s ease, border-color 0.15s ease;
      }
      .ks3-tlab-pdf-btn:hover {
        background: #eff6ff;
        border-color: #3b82f6;
      }
      .ks3-tlab-pdf-btn--secondary {
        color: #166534;
        border-color: #86efac;
      }
      .ks3-tlab-pdf-btn--secondary:hover {
        background: #f0fdf4;
        border-color: #22c55e;
      }
      .ks3-tlab-body {
        padding: 14px 16px;
        background: #ffffff;
      }
      .ks3-tlab-pie-grid {
        display: grid;
        grid-template-columns: 200px 1fr;
        gap: 16px;
        align-items: center;
      }
      .ks3-tlab-2col {
        display: grid;
        grid-template-columns: 1fr 1fr;
        gap: 10px;
      }
      .ks3-tlab-3col {
        display: grid;
        grid-template-columns: repeat(3, 1fr);
        gap: 8px;
      }
      .ks3-tlab-map-grid {
        display: grid;
        grid-template-columns: minmax(0, 1.35fr) minmax(0, 1fr);
        gap: 12px;
        align-items: stretch;
      }
      .ks3-tlab-factor-card {
        border: 1.2px solid #cbd5e1;
        border-left: 3.5px solid #0f284e;
        border-radius: 7px;
        padding: 9px 11px;
        background: #f8fafc;
      }
      .ks3-tlab-source-box {
        border: 1.4px solid #cbd5e1;
        border-left: 4px solid #0f284e;
        border-radius: 8px;
        padding: 12px 14px;
        background: #f8fafc;
        margin-top: 12px;
      }
      .ks3-tlab-interp-card {
        border: 1.4px solid #cbd5e1;
        border-radius: 8px;
        padding: 12px 14px;
        background: #f8fafc;
        display: flex;
        flex-direction: column;
        gap: 6px;
      }
      .ks3-tlab-pyramid-tier {
        border: 1.5px solid #0f284e;
        border-radius: 6px;
        background: #f8fafc;
        padding: 6px 10px;
        text-align: center;
        font-size: 0.78rem;
        font-weight: 800;
        color: #0f284e;
      }
      @media (max-width: 768px) {
        .ks3-tlab-header {
          padding: 10px 12px;
        }
        .ks3-tlab-body {
          padding: 11px 12px;
        }
        .ks3-tlab-pie-grid,
        .ks3-tlab-2col,
        .ks3-tlab-3col,
        .ks3-tlab-map-grid {
          grid-template-columns: 1fr;
        }
      }
`;

function emitKs3ThinkingLabStylesOnce() {
  if (typeof document !== 'undefined' && document.head) {
    if (!document.getElementById('hh-ks3-tlab-preview-styles')) {
      const styleEl = document.createElement('style');
      styleEl.id = 'hh-ks3-tlab-preview-styles';
      styleEl.textContent = KS3_TLAB_PREVIEW_CSS;
      document.head.appendChild(styleEl);
    }
    return '';
  }
  if (ks3TlabStylesInjected) {
    return '';
  }
  ks3TlabStylesInjected = true;
  return `<style id="hh-ks3-tlab-preview-styles">${KS3_TLAB_PREVIEW_CSS}</style>`;
}

function renderCausalPiePreview(r) {
  const factors = Array.isArray(r.factors) ? r.factors : [];
  return `
    <div class="ks3-tlab-pie-grid">
      <div style="text-align: center;">
        <svg viewBox="0 0 220 205" style="width: 100%; max-width: 185px; height: auto; display: block; margin: 0 auto;">
          <line x1="110" y1="24" x2="110" y2="176" stroke="#94a3b8" stroke-width="1" stroke-dasharray="3 3"/>
          <line x1="34" y1="100" x2="186" y2="100" stroke="#94a3b8" stroke-width="1" stroke-dasharray="3 3"/>
          <line x1="56.3" y1="46.3" x2="163.7" y2="153.7" stroke="#cbd5e1" stroke-width="0.8" stroke-dasharray="2 4"/>
          <line x1="163.7" y1="46.3" x2="56.3" y2="153.7" stroke="#cbd5e1" stroke-width="0.8" stroke-dasharray="2 4"/>
          <circle cx="110" cy="100" r="76" fill="#f8fafc" stroke="#0f284e" stroke-width="2.5"/>
          <circle cx="110" cy="100" r="3.8" fill="#0f284e"/>
          <text x="110" y="14" text-anchor="middle" font-family="Inter, sans-serif" font-size="10" font-weight="900" fill="#0f284e">0%</text>
          <text x="195" y="103" text-anchor="start" font-family="Inter, sans-serif" font-size="9.5" font-weight="800" fill="#0f284e">25%</text>
          <text x="110" y="195" text-anchor="middle" font-family="Inter, sans-serif" font-size="9.5" font-weight="800" fill="#0f284e">50%</text>
          <text x="25" y="103" text-anchor="end" font-family="Inter, sans-serif" font-size="9.5" font-weight="800" fill="#0f284e">75%</text>
        </svg>
        <div style="font-size: 0.74rem; font-weight: 700; color: #475569; margin-top: 4px;">
          Divide 100% across [A]–[D] in your workbook
        </div>
      </div>
      <div>
        ${r.question ? `<div style="font-size: 0.88rem; font-weight: 700; color: #0f172a; margin-bottom: 10px; line-height: 1.4;">${esc(r.question)}</div>` : ''}
        <div class="ks3-tlab-2col">
          ${factors
            .map(
              (f) => `
            <div class="ks3-tlab-factor-card">
              <div style="font-size: 0.83rem; font-weight: 800; color: #0f284e;">[${esc(f.code)}] ${esc(f.label)}</div>
              ${f.hint ? `<div style="font-size: 0.76rem; color: #475569; margin-top: 2px; line-height: 1.35;">${esc(f.hint)}</div>` : ''}
            </div>
          `,
            )
            .join('')}
        </div>
      </div>
    </div>
  `;
}

function renderMapAndSourcePreview(r) {
  const mapTask = r.mapTask || {};
  const boxes = Array.isArray(mapTask.boxes) ? mapTask.boxes : [];
  const srcTask = r.sourceTask || {};
  const mapUrl = mapTask.map_svg_url || '/images/first_british_empire/maps/atlantic_triangular_workbook_map.svg';

  return `
    <div>
      ${mapTask.prompt ? `<div style="font-size: 0.86rem; font-weight: 700; color: #0f172a; margin-bottom: 10px; line-height: 1.4;">${esc(mapTask.prompt)}</div>` : ''}
      <div class="ks3-tlab-map-grid">
        <div>
          <img src="${esc(mapUrl)}" alt="${esc(mapTask.map_alt || 'Source & Evidence Study')}" style="width: 100%; height: auto; border: 1.4px solid #cbd5e1; border-radius: 8px; background: #ffffff; display: block;">
        </div>
        <div style="display: flex; flex-direction: column; justify-content: space-between; gap: 8px;">
          ${boxes
            .map(
              (bx) => `
            <div style="border: 1.2px solid #cbd5e1; border-left: 3.5px solid #9a3412; border-radius: 7px; padding: 8px 11px; background: #f8fafc; flex: 1; display: flex; flex-direction: column; justify-content: center;">
              <div style="font-size: 0.82rem; font-weight: 800; color: #0f172a;">${esc(bx.leg)}</div>
              ${bx.placeholder ? `<div style="font-size: 0.75rem; color: #64748b; margin-top: 2px;">${esc(bx.placeholder)}</div>` : ''}
            </div>
          `,
            )
            .join('')}
        </div>
      </div>

      ${
        srcTask.extract
          ? `
        <div class="ks3-tlab-source-box">
          <div style="display: flex; justify-content: space-between; align-items: center; gap: 8px; flex-wrap: wrap; margin-bottom: 6px; padding-bottom: 6px; border-bottom: 1px solid #e2e8f0;">
            <span style="background: #0f284e; color: #ffffff; font-size: 0.68rem; font-weight: 800; padding: 2px 8px; border-radius: 4px; text-transform: uppercase; letter-spacing: 0.03em;">
              ${esc(srcTask.badge || 'Primary Record')}
            </span>
            <span style="font-size: 0.74rem; font-weight: 700; color: #9a3412;">
              <i class="fa-solid fa-highlighter"></i> ${esc(srcTask.highlightPrompt || 'Underline Two Dehumanising Phrases in Print')}
            </span>
          </div>
          ${srcTask.attribution ? `<div style="font-size: 0.78rem; font-weight: 700; color: #475569; margin-bottom: 6px;">${esc(srcTask.attribution)}</div>` : ''}
          <blockquote style="margin: 0; font-family: 'Georgia', serif; font-size: 0.94rem; line-height: 1.55; color: #0f172a; background: #ffffff; padding: 10px 12px; border-radius: 6px; border: 1px solid #e2e8f0;">
            ${esc(srcTask.extract)}
          </blockquote>
        </div>
      `
          : ''
      }
    </div>
  `;
}

function renderHistoriographySpectrumPreview(r) {
  const interps = [r.interp1, r.interp2].filter(Boolean);
  return `
    <div>
      <div class="ks3-tlab-2col">
        ${interps
          .map(
            (ip, idx) => `
          <div class="ks3-tlab-interp-card" style="border-top: 3.5px solid ${idx === 0 ? '#1e3a8a' : '#0f766e'};">
            <div>
              <span style="background: ${idx === 0 ? '#1e3a8a' : '#0f766e'}; color: #ffffff; font-size: 0.68rem; font-weight: 800; padding: 2px 7px; border-radius: 4px; text-transform: uppercase;">
                ${esc(ip.label || `Interpretation ${idx + 1}`)}
              </span>
            </div>
            <div style="font-size: 0.8rem; font-weight: 800; color: #0f172a;">${esc(ip.author || '')}</div>
            <div style="font-family: 'Georgia', serif; font-size: 0.91rem; line-height: 1.55; color: #1e293b; background: #ffffff; padding: 9px 11px; border-radius: 6px; border: 1px solid #e2e8f0; flex: 1;">
              ${esc(ip.extract || '')}
            </div>
          </div>
        `,
          )
          .join('')}
      </div>

      <div style="margin-top: 12px; border: 1.2px solid #cbd5e1; border-radius: 8px; padding: 10px 14px; background: #f8fafc;">
        <div style="font-size: 0.84rem; font-weight: 800; color: #0f172a; margin-bottom: 6px;">
          ${esc(r.spectrumPrompt || 'Plot [R], [B], and your own judgement [X] on the 0–10 bar:')}
        </div>
        ${
          Array.isArray(r.evidenceSort) && r.evidenceSort.length
            ? `<div class="ks3-tlab-2col" style="margin: 8px 0 10px 0;">
                ${r.evidenceSort
                  .map(
                    (clue, cIdx) => `
                  <div class="ks3-tlab-factor-card" style="padding: 7px 10px; font-size: 0.79rem; font-weight: 700; color: #0f172a;">
                    <span style="color: #9a3412; font-weight: 900;">[${cIdx + 1}]</span> ${esc(clue)}
                  </div>`,
                  )
                  .join('')}
              </div>`
            : ''
        }
        <svg viewBox="0 0 520 42" style="width: 100%; max-width: 580px; height: auto; display: block; margin: 0 auto;">
          <line x1="25" y1="16" x2="495" y2="16" stroke="#0f284e" stroke-width="2.5"/>
          ${Array.from({ length: 11 })
            .map((_, i) => {
              const x = 25 + i * 47;
              const h = i % 5 === 0 ? 8 : 5;
              return `<line x1="${x}" y1="${16 - h}" x2="${x}" y2="${16 + h}" stroke="#0f284e" stroke-width="${i % 5 === 0 ? '2.2' : '1.3'}"/>
              <text x="${x}" y="36" font-family="Inter, sans-serif" font-size="10" font-weight="800" text-anchor="middle" fill="#0f172a">${i}</text>`;
            })
            .join('')}
        </svg>
        <div style="display: flex; justify-content: space-between; gap: 10px; font-size: 0.74rem; font-weight: 800; color: #334155; text-transform: uppercase; margin-top: 4px; flex-wrap: wrap;">
          <span>0 = ${esc(r.leftPole || '')}</span>
          <span>10 = ${esc(r.rightPole || '')}</span>
        </div>
      </div>
    </div>
  `;
}

function renderLivingGraphPreview(r) {
  const events = Array.isArray(r.events) ? r.events : [];
  return `
    <div>
      <div style="display: flex; justify-content: space-between; align-items: center; gap: 8px; flex-wrap: wrap; background: #f8fafc; border: 1px solid #cbd5e1; border-radius: 6px; padding: 7px 11px; margin-bottom: 10px; font-size: 0.78rem; font-weight: 700; color: #1e293b;">
        <span><strong>Steps:</strong> 1. Plot ${esc(r.stepHint || 'tension (0–10)')} for Stages 1–5 &bull; 2. Join with a ruler &bull; 3. Add 1 proof note per dot</span>
        <span style="background: #9a3412; color: #ffffff; padding: 2px 8px; border-radius: 4px; font-size: 0.72rem; font-weight: 800;">${esc(r.pinStepLabel || '4. Circle your Point of No Return')}</span>
      </div>
      <div style="border: 1.2px solid #cbd5e1; border-radius: 8px; padding: 8px; background: #ffffff; overflow-x: auto;">
        <svg viewBox="0 0 960 335" style="width: 100%; min-width: 560px; height: auto; display: block;">
          ${Array.from({ length: 11 })
            .map((_, idx) => {
              const val = 10 - idx;
              const y = 18 + idx * 25.5;
              const isEven = val % 2 === 0;
              const customY = r.yAxisLabels && (r.yAxisLabels[val] || r.yAxisLabels[String(val)]);
              const desc =
                customY ||
                (val === 10
                  ? '10 — Open Rebellion'
                  : val === 8
                    ? '8 — Street Violence'
                    : val === 6
                      ? '6 — Bitter Crisis'
                      : val === 4
                        ? '4 — Tax Boycotts'
                        : val === 2
                          ? '2 — Grumbling'
                          : val === 0
                            ? '0 — Loyal Calm'
                            : String(val));
              return `
                <line x1="150" y1="${y}" x2="938" y2="${y}" stroke="${isEven ? '#475569' : '#cbd5e1'}" stroke-width="${val === 0 ? '2.1' : isEven ? '0.9' : '0.6'}" ${val === 0 ? '' : isEven ? 'stroke-dasharray="4 3"' : 'stroke-dasharray="2 4"'}/>
                <text x="142" y="${y + 3.5}" font-family="Inter, sans-serif" font-size="${isEven ? '10.2' : '8.8'}" font-weight="${isEven ? '800' : '600'}" text-anchor="end" fill="${isEven ? '#0f172a' : '#64748b'}">${esc(desc)}</text>`;
            })
            .join('')}
          <line x1="150" y1="14" x2="150" y2="275" stroke="#0f284e" stroke-width="2.2"/>
          <text x="16" y="145" font-family="Inter, sans-serif" font-size="10.5" font-weight="900" text-anchor="middle" transform="rotate(-90 16,145)" fill="#0f284e" letter-spacing="0.4">${esc(r.yAxisTitle || 'COLONIAL TENSION SCORE (0–10)')}</text>
          ${events
            .map((ev, idx) => {
              const x = 226 + idx * 164;
              const parts = String(ev.label || '')
                .split('&')
                .map((s) => s.trim());
              return `
                <line x1="${x}" y1="18" x2="${x}" y2="280" stroke="#0f284e" stroke-width="1.2"/>
                <circle cx="${x}" cy="273" r="3.8" fill="#9a3412"/>
                <text x="${x}" y="296" font-family="Inter, sans-serif" font-size="10.8" font-weight="900" text-anchor="middle" fill="#0f284e">${esc(ev.stage)}</text>
                <text x="${x}" y="312" font-family="Inter, sans-serif" font-size="9.6" font-weight="700" text-anchor="middle" fill="#1e293b">${esc(parts[0] || '')}</text>
                ${parts[1] ? `<text x="${x}" y="327" font-family="Inter, sans-serif" font-size="9.6" font-weight="700" text-anchor="middle" fill="#1e293b">&amp; ${esc(parts[1])}</text>` : ''}`;
            })
            .join('')}
        </svg>
      </div>
    </div>
  `;
}

function renderParadoxEssayPreview(r, taskAnchor) {
  const box = r.paradoxBox || {};
  return `
    <div>
      <div style="font-size: 0.76rem; font-weight: 800; color: #9a3412; text-transform: uppercase; letter-spacing: 0.04em; margin-bottom: 8px;">
        Part A &mdash; Unpacking the 1776 Revolutionary Paradox
      </div>
      <div class="ks3-tlab-2col">
        <div class="ks3-tlab-factor-card" style="border-left-color: #1e3a8a;">
          <div style="font-size: 0.84rem; font-weight: 800; color: #1e3a8a; margin-bottom: 3px;">${esc(box.leftLabel || '')}</div>
          <div style="font-size: 0.82rem; color: #334155; line-height: 1.45;">${esc(box.leftPrompt || '')}</div>
        </div>
        <div class="ks3-tlab-factor-card" style="border-left-color: #9a3412;">
          <div style="font-size: 0.84rem; font-weight: 800; color: #9a3412; margin-bottom: 3px;">${esc(box.rightLabel || '')}</div>
          <div style="font-size: 0.82rem; color: #334155; line-height: 1.45;">${esc(box.rightPrompt || '')}</div>
        </div>
      </div>
      <div style="margin-top: 10px; font-size: 0.8rem; color: #475569; background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 6px; padding: 7px 11px;">
        <i class="fa-solid fa-scale-balanced" style="color: #1e3a8a; margin-right: 5px;"></i>
        <strong>Part B &mdash; Two-Sided Essay Plan (Workbook p. ${taskAnchor.taskPage}):</strong> Use the <em>Milestone Essay Planning Matrix</em> below to weigh Foreign Intervention (1778&ndash;1781) against Patriot Resistance (1775&ndash;1777) before writing on p. ${taskAnchor.writingPage}.
      </div>
    </div>
  `;
}

function renderWeighingPyramidPreview(r) {
  const cards = Array.isArray(r.cards) ? r.cards : [];
  return `
    <div>
      <div style="font-size: 0.76rem; font-weight: 800; color: #0f284e; text-transform: uppercase; letter-spacing: 0.04em; margin-bottom: 8px;">
        Part A &mdash; Six Historical Drivers to Rank in Your 3-Tier Priority Pyramid
      </div>
      <div class="ks3-tlab-2col" style="margin-bottom: 12px;">
        ${cards
          .map(
            (c) => `
          <div class="ks3-tlab-factor-card">
            <div style="font-size: 0.83rem; font-weight: 800; color: #0f172a;">${esc(c)}</div>
          </div>
        `,
          )
          .join('')}
      </div>
      <div style="display: flex; flex-direction: column; align-items: center; gap: 6px; background: #f8fafc; border: 1px solid #cbd5e1; border-radius: 8px; padding: 10px;">
        <div style="font-size: 0.72rem; font-weight: 800; color: #475569; text-transform: uppercase;">
          3-Tier Priority Pyramid (Rank Cards 1&ndash;6 in Workbook)
        </div>
        <div class="ks3-tlab-pyramid-tier" style="width: 100%; max-width: 210px; border-color: #9a3412; color: #9a3412; background: #fff7ed;">
          #1 Peak Driver (Most Decisive)
        </div>
        <div class="ks3-tlab-2col" style="width: 100%; max-width: 390px; gap: 6px;">
          <div class="ks3-tlab-pyramid-tier">#2 Supporting Driver</div>
          <div class="ks3-tlab-pyramid-tier">#3 Supporting Driver</div>
        </div>
        <div class="ks3-tlab-3col" style="width: 100%; max-width: 540px; gap: 6px;">
          <div class="ks3-tlab-pyramid-tier">#4 Base</div>
          <div class="ks3-tlab-pyramid-tier">#5 Base</div>
          <div class="ks3-tlab-pyramid-tier">#6 Base</div>
        </div>
      </div>
    </div>
  `;
}

function renderMythRealityPreview(r) {
  const myths = Array.isArray(r.myths) ? r.myths : [];
  return `
    <div style="border: 1.4px solid #cbd5e1; border-radius: 8px; overflow: hidden;">
      <div style="background: #0f284e; color: #ffffff; padding: 7px 12px; font-size: 0.74rem; font-weight: 800; text-transform: uppercase; letter-spacing: 0.04em;">
        Part A &mdash; Public Myths vs Historical Reality (Test Yourself Before Opening Evidence Cues)
      </div>
      <div style="display: flex; flex-direction: column;">
        ${myths
          .map(
            (m, idx) => `
          <div style="padding: 10px 12px; border-top: ${idx > 0 ? '1px solid #e2e8f0' : 'none'}; background: ${idx % 2 === 0 ? '#ffffff' : '#f8fafc'}; display: flex; flex-direction: column; gap: 6px;">
            <div style="font-size: 0.88rem; font-weight: 800; color: #0f172a; line-height: 1.4;">
              ${esc(m.myth || '')}
            </div>
            ${
              m.cue
                ? `<details style="font-size: 0.8rem; color: #334155;">
                     <summary style="cursor: pointer; font-weight: 700; color: #9a3412; user-select: none;">
                       Show Workbook Evidence Cue
                     </summary>
                     <div style="margin-top: 5px; padding: 6px 10px; background: #fff7ed; border-left: 3px solid #9a3412; border-radius: 4px; color: #7c2d12; font-weight: 600;">
                       ${esc(m.cue)}
                     </div>
                   </details>`
                : ''
            }
          </div>
        `,
          )
          .join('')}
      </div>
    </div>
  `;
}

function renderSolemnWitnessPreview(r) {
  const extracts = Array.isArray(r.primaryExtracts) ? r.primaryExtracts : [];
  const euphs = Array.isArray(r.euphemismTable) ? r.euphemismTable : [];
  const sd = r.scaffoldData || {};

  const extractsHtml = extracts
    .map((ex) => {
      const isPerp = ex.kind === 'perpetrator';
      const isInterp = ex.kind === 'interpretation';
      const boxStyle = isPerp
        ? 'border: 1.5px dashed #334155; border-radius: 7px; padding: 10px 12px; background: #ffffff; margin-bottom: 10px;'
        : isInterp
          ? 'border: 1.2px solid #cbd5e1; border-radius: 7px; padding: 10px 12px; background: #f8fafc; margin-bottom: 10px;'
          : 'border: 1.2px solid #cbd5e1; border-left: 4px solid #0f284e; border-radius: 7px; padding: 10px 12px; background: #f8fafc; margin-bottom: 10px;';
      const badgeBg = isPerp ? '#1e293b' : isInterp ? '#475569' : '#0f284e';
      const glosses = Array.isArray(ex.glosses) ? ex.glosses : [];
      const anns = Array.isArray(ex.annotations) ? ex.annotations : [];
      return `
        <div style="${boxStyle}">
          <div style="display: flex; justify-content: space-between; align-items: center; gap: 8px; flex-wrap: wrap; margin-bottom: 5px;">
            <span style="background: ${badgeBg}; color: #ffffff; font-size: 0.69rem; font-weight: 800; padding: 2px 8px; border-radius: 4px; text-transform: uppercase; letter-spacing: 0.03em;">
              ${esc(ex.badge || ex.label || 'Primary Testimony')}
            </span>
            <span style="font-size: 0.74rem; font-weight: 700; color: #334155;">${esc(ex.attribution || '')}</span>
          </div>
          <blockquote style="margin: 0; font-family: 'Georgia', serif; font-size: 0.92rem; line-height: 1.55; color: #0f172a; background: #ffffff; padding: 9px 12px; border-radius: 5px; border: 1px solid #e2e8f0;">
            ${esc(ex.text || '')}
          </blockquote>
          ${glosses.length ? `<div style="margin-top: 5px; font-size: 0.75rem; color: #475569;">${glosses.map((g) => `<div>${esc(g)}</div>`).join('')}</div>` : ''}
          ${anns.length ? `<div style="margin-top: 6px; padding-top: 5px; border-top: 1px dashed #cbd5e1; font-size: 0.77rem; color: #0f284e; font-weight: 600;">${anns.map((a, idx) => `<div>${idx + 1}. ${esc(a)}</div>`).join('')}</div>` : ''}
        </div>
      `;
    })
    .join('');

  const euphHtml = euphs.length
    ? `
      <div style="border: 1.2px solid #cbd5e1; border-radius: 7px; overflow: hidden; margin-bottom: 10px;">
        <div style="background: #0f284e; color: #ffffff; padding: 5px 10px; font-size: 0.72rem; font-weight: 800; text-transform: uppercase;">
          Decoding Perpetrator Language (Euphemism vs. Historical Reality)
        </div>
        ${euphs
          .map(
            (row, idx) => `
          <div class="ks3-tlab-2col" style="padding: 7px 10px; border-top: ${idx > 0 ? '1px solid #e2e8f0' : 'none'}; background: #ffffff; font-size: 0.79rem;">
            <div><strong>Document Writes:</strong> ${esc(row.term)}</div>
            <div><strong>Historical Reality:</strong> ${esc(row.reality)}</div>
          </div>`,
          )
          .join('')}
      </div>`
    : '';

  let scaffoldHtml = '';
  if (r.scaffoldType === 'diversity_ideology_grid') {
    const comms = sd.communities || [];
    const ic = sd.ideologyContrast || {};
    scaffoldHtml = `
      <div class="ks3-tlab-3col" style="margin-bottom: 8px;">
        ${comms.map((c) => `<div class="ks3-tlab-factor-card"><div style="font-size: 0.8rem; font-weight: 800; color: #0f284e;">${esc(c.region)}</div><div style="font-size: 0.76rem; color: #334155; margin-top: 3px;">${esc(c.detail)}</div></div>`).join('')}
      </div>
      <div class="ks3-tlab-2col">
        <div class="ks3-tlab-factor-card"><div style="font-size: 0.8rem; font-weight: 800; color: #0f284e;">${esc(ic.leftTitle || '')}</div><div style="font-size: 0.76rem; color: #334155; margin-top: 2px;">${esc(ic.leftText || '')}</div></div>
        <div class="ks3-tlab-factor-card"><div style="font-size: 0.8rem; font-weight: 800; color: #0f284e;">${esc(ic.rightTitle || '')}</div><div style="font-size: 0.76rem; color: #334155; margin-top: 2px;">${esc(ic.rightText || '')}</div></div>
      </div>`;
  } else if (r.scaffoldType === 'escalation_ledger') {
    scaffoldHtml = `
      ${sd.checkpointBanner ? `<div style="border: 1.2px solid #0f284e; background: #f1f5f9; border-radius: 6px; padding: 7px 10px; font-size: 0.78rem; font-weight: 700; color: #0f284e; margin-bottom: 8px;">${esc(sd.checkpointBanner)}</div>` : ''}
      <div class="ks3-tlab-3col">
        ${(sd.rows || []).map((rw) => `<div class="ks3-tlab-factor-card"><div style="font-size: 0.8rem; font-weight: 800; color: #0f284e;">${esc(rw.period)}</div><div style="font-size: 0.76rem; color: #334155; margin-top: 2px;">${esc(rw.impact)}</div></div>`).join('')}
      </div>`;
  } else if (r.scaffoldType === 'amidah_matrix') {
    scaffoldHtml = `
      <div class="ks3-tlab-2col">
        <div class="ks3-tlab-factor-card"><div style="font-size: 0.8rem; font-weight: 800; color: #0f284e; margin-bottom: 4px;">${esc(sd.leftTitle || '')}</div><ul style="margin: 0; padding-left: 16px; font-size: 0.77rem; color: #334155;">${(sd.leftPoints || []).map((p) => `<li>${esc(p)}</li>`).join('')}</ul></div>
        <div class="ks3-tlab-factor-card"><div style="font-size: 0.8rem; font-weight: 800; color: #0f284e; margin-bottom: 4px;">${esc(sd.rightTitle || '')}</div><ul style="margin: 0; padding-left: 16px; font-size: 0.77rem; color: #334155;">${(sd.rightPoints || []).map((p) => `<li>${esc(p)}</li>`).join('')}</ul></div>
      </div>`;
  } else if (r.scaffoldType === 'decision_point_frame') {
    scaffoldHtml = `<div class="ks3-tlab-factor-card"><div style="font-size: 0.8rem; font-weight: 800; color: #0f284e;">${esc(sd.boxTitle || '')}</div><div style="font-size: 0.77rem; color: #334155; margin-top: 3px;">${esc(sd.boxText || '')}</div></div>`;
  } else if (r.scaffoldType === 'camp_typology_resistance') {
    scaffoldHtml = `
      <div class="ks3-tlab-3col" style="margin-bottom: 8px;">
        ${(sd.campTypes || []).map((ct) => `<div class="ks3-tlab-factor-card"><div style="font-size: 0.8rem; font-weight: 800; color: #0f284e;">${esc(ct.name)}</div><div style="font-size: 0.76rem; color: #334155; margin-top: 2px;">${esc(ct.role)}</div></div>`).join('')}
      </div>
      <div class="ks3-tlab-factor-card"><div style="font-size: 0.78rem; font-weight: 800; color: #0f284e; margin-bottom: 3px;">Structural Obstacles Faced by Jewish Resisters:</div><div style="font-size: 0.76rem; color: #334155;">${(sd.obstacles || []).map((o) => `&bull; ${esc(o)}`).join(' &nbsp; ')}</div></div>`;
  } else if (r.scaffoldType === 'hilberg_continuum') {
    scaffoldHtml = `
      <div class="ks3-tlab-2col" style="margin-bottom: 6px;">
        ${(sd.poles || []).map((p, i) => `<div class="ks3-tlab-factor-card"><div style="font-size: 0.78rem; font-weight: 800; color: #0f284e;">${i + 1}. ${esc(p)}</div></div>`).join('')}
      </div>
      ${sd.ushmmCaution ? `<div style="font-size: 0.75rem; color: #334155; background: #f1f5f9; border: 1px solid #cbd5e1; border-radius: 6px; padding: 6px 9px;">${esc(sd.ushmmCaution)}</div>` : ''}`;
  } else if (r.scaffoldType === 'aftermath_three_strand') {
    scaffoldHtml = `
      <div class="ks3-tlab-3col">
        ${(sd.strands || []).map((st) => `<div class="ks3-tlab-factor-card"><div style="font-size: 0.8rem; font-weight: 800; color: #0f284e;">${esc(st.title)}</div><div style="font-size: 0.76rem; color: #334155; margin-top: 2px;">${esc(st.detail)}</div></div>`).join('')}
      </div>`;
  }

  return `
    <div>
      ${r.phaseLabel ? `<div style="font-size: 0.72rem; font-weight: 800; color: #0f284e; text-transform: uppercase; letter-spacing: 0.04em; margin-bottom: 8px;">${esc(r.phaseLabel)}${r.centrefoldRef ? ` &nbsp;&bull;&nbsp; ${esc(r.centrefoldRef)}` : ''}</div>` : ''}
      ${extractsHtml}
      ${euphHtml}
      ${scaffoldHtml}
    </div>
  `;
}

function renderSummitShiftMatrixPreview(r) {
  const items = Array.isArray(r.items) ? r.items : [];
  const voices = Array.isArray(r.voices) ? r.voices : [];
  const tableRows = items
    .map(
      (it, idx) => `
      <tr style="background: ${idx % 2 === 0 ? '#ffffff' : '#f8fafc'}; border-bottom: 1px solid #cbd5e1;">
        <td style="padding: 8px 10px; font-weight: 800; color: #0f284e; border-right: 1px solid #cbd5e1;">${esc(it.label || '')}</td>
        <td style="padding: 8px 10px; color: #1e293b; border-right: 1px solid #cbd5e1;">${esc(it.yalta || '')}</td>
        <td style="padding: 8px 10px; color: #1e293b;">${esc(it.potsdam || '')}</td>
      </tr>`,
    )
    .join('');

  const voicesHtml =
    voices.length > 0
      ? `<div class="ks3-tlab-2col" style="margin-bottom: 12px;">
          ${voices
            .map(
              (v) => `
            <div class="ks3-tlab-source-box" style="display: flex; flex-direction: column; justify-content: space-between; gap: 6px;">
              <div>
                <div style="font-size: 0.72rem; font-weight: 800; text-transform: uppercase; letter-spacing: 0.04em; color: #9a3412;">${esc(v.badge || '')}</div>
                <div style="font-size: 0.78rem; font-weight: 700; color: #0f284e; border-bottom: 1px solid #cbd5e1; padding-bottom: 4px; margin-bottom: 6px;">${esc(v.attribution || '')}</div>
                <div style="font-family: 'Lora', 'Georgia', serif; font-size: 0.88rem; line-height: 1.5; color: #0f172a;">${esc(v.extract || '')}</div>
              </div>
              <div style="border-top: 1px dashed #94a3b8; padding-top: 6px; font-size: 0.78rem; color: #334155;">
                <strong>Underline task:</strong> ${esc(v.prompt || '')}
              </div>
            </div>`,
            )
            .join('')}
        </div>`
      : r.extract
        ? `<blockquote style="margin: 0 0 12px 0; font-family: 'Lora', 'Georgia', serif; font-size: 0.9rem; line-height: 1.5; padding: 10px 12px; border-left: 3.5px solid #0f284e; background: #f8fafc; border-radius: 6px;">${esc(r.extract)}</blockquote>`
        : '';

  return `
    <div>
      ${
        tableRows
          ? `<div style="overflow-x: auto; border: 1.2px solid #cbd5e1; border-radius: 8px; margin-bottom: 12px;">
               <table style="width: 100%; border-collapse: collapse; font-size: 0.82rem; line-height: 1.38;">
                 <thead>
                   <tr style="background: #0f284e; color: #ffffff;">
                     <th style="padding: 8px 10px; text-align: left; font-weight: 800; border-right: 1px solid rgba(255,255,255,0.2);">Summit Issue</th>
                     <th style="padding: 8px 10px; text-align: left; font-weight: 800; border-right: 1px solid rgba(255,255,255,0.2);">Yalta (Feb 1945)</th>
                     <th style="padding: 8px 10px; text-align: left; font-weight: 800;">Potsdam (Jul–Aug 1945)</th>
                   </tr>
                 </thead>
                 <tbody>${tableRows}</tbody>
               </table>
             </div>`
          : ''
      }
      ${voicesHtml}
      ${r.question ? `<div class="ks3-tlab-source-box" style="border-left-color: #9a3412; font-size: 0.85rem; font-weight: 700; color: #0f172a; line-height: 1.45;">${esc(r.question)}</div>` : ''}
    </div>
  `;
}

function renderGenericThinkingLabFallback(r) {
  const svgUrl = r.svg_url || r.map_svg_url || r.graphic_url || '';
  const items = Array.isArray(r.items)
    ? r.items
    : Array.isArray(r.cards)
      ? r.cards
      : Array.isArray(r.factors)
        ? r.factors
        : [];

  return `
    <div>
      ${svgUrl ? `<div style="margin-bottom: 10px;"><img src="${esc(svgUrl)}" alt="${esc(r.title || 'Workbook Graphic')}" style="width: 100%; max-height: 360px; object-fit: contain; border: 1px solid #cbd5e1; border-radius: 8px; background: #ffffff;"></div>` : ''}
      ${r.extract ? `<blockquote style="margin: 0 0 10px 0; font-family: 'Georgia', serif; font-size: 0.92rem; line-height: 1.55; padding: 10px 12px; border-left: 3.5px solid #0f284e; background: #f8fafc; border-radius: 6px;">${esc(r.extract)}</blockquote>` : ''}
      ${
        items.length > 0
          ? `<div class="ks3-tlab-2col" style="margin-bottom: 10px;">
               ${items
                 .map((it) => {
                   const lbl = typeof it === 'string' ? it : it.label || it.title || it.text || '';
                   const hint = typeof it === 'object' && it ? it.hint || it.desc || '' : '';
                   return `<div class="ks3-tlab-factor-card"><div style="font-size: 0.83rem; font-weight: 800; color: #0f284e;">${esc(lbl)}</div>${hint ? `<div style="font-size: 0.76rem; color: #475569; margin-top: 2px;">${esc(hint)}</div>` : ''}</div>`;
                 })
                 .join('')}
             </div>`
          : ''
      }
      ${r.question ? `<div style="font-size: 0.86rem; font-weight: 700; color: #0f172a; line-height: 1.45;">${esc(r.question)}</div>` : ''}
    </div>
  `;
}

export function renderKs3ThinkingLabWorkspaceHTML(lesson, unitId, lessonIndex, taskAnchor, isStaff = false) {
  const r = lesson?.workbook_recto;
  if (!r) return '';

  const anchor = taskAnchor || {
    notesPages: 'pp. 2–3',
    taskPage: 4,
    writingPage: 5,
    taskSpread: 'pp. 4–5',
  };

  let bodyHtml = '';
  switch (r.archetype) {
    case 'causal_pie':
      bodyHtml = renderCausalPiePreview(r);
      break;
    case 'summit_shift_matrix':
      bodyHtml = renderSummitShiftMatrixPreview(r);
      break;
    case 'map_and_source':
      bodyHtml = renderMapAndSourcePreview(r);
      break;
    case 'historiography_spectrum':
      bodyHtml = renderHistoriographySpectrumPreview(r);
      break;
    case 'living_graph':
      bodyHtml = renderLivingGraphPreview(r);
      break;
    case 'paradox_milestone_essay':
      bodyHtml = renderParadoxEssayPreview(r, anchor);
      break;
    case 'weighing_pyramid':
      bodyHtml = renderWeighingPyramidPreview(r);
      break;
    case 'myth_reality_capstone':
      bodyHtml = renderMythRealityPreview(r);
      break;
    case 'solemn_witness':
      bodyHtml = renderSolemnWitnessPreview(r);
      break;
    default:
      bodyHtml = renderGenericThinkingLabFallback(r);
      break;
  }

  const isSolemn = r.archetype === 'solemn_witness';
  const showLiveLabCta = hasLiveThinkingLab(lesson);
  const hasPdfLinks = Boolean(anchor.lessonPdf || anchor.unitPdf);
  const spreadArg = esc(anchor.taskSpread);
  const pgCount = anchor.lessonPageCount || 4;

  return `
    ${emitKs3ThinkingLabStylesOnce()}
    <div class="ks3-tlab-card" data-archetype="${esc(r.archetype || 'custom')}"${isSolemn ? ' style="border-top-color: #0f284e;"' : ''}>
      <div class="ks3-tlab-header"${isSolemn ? ' style="background: #f8fafc; border-bottom-color: #cbd5e1;"' : ''}>
        <div style="flex: 1; min-width: 240px;">
          <div class="ks3-tlab-badges">
            <span class="ks3-tlab-kicker"${isSolemn ? ' style="background: #0f284e;"' : ''}>${esc(r.kicker || 'Thinking Lab')}</span>
            <span class="ks3-tlab-page-pill"${isSolemn ? ' style="color: #0f284e; border-color: #94a3b8;"' : ''}>Workbook p. ${anchor.taskPage}</span>
          </div>
          <h4 class="ks3-tlab-title">${esc(r.title || 'Workbook Deep Thinking Task')}</h4>
          ${
            r.cornellBridge
              ? `<div class="ks3-tlab-bridge"><i class="fa-solid fa-arrow-right" style="color: ${isSolemn ? '#0f284e' : '#9a3412'}; margin-right: 5px;"></i><strong>Bridge From Cornell Notes (${esc(anchor.notesPages)}):</strong> ${esc(r.cornellBridge)}</div>`
              : ''
          }
        </div>
        ${
          showLiveLabCta || hasPdfLinks
            ? `<div class="ks3-tlab-live-actions no-print">
                 ${
                   anchor.lessonPdf
                     ? `<a href="${esc(anchor.lessonPdf)}" target="_blank" rel="noopener" class="ks3-tlab-pdf-btn no-print" title="Print this ${pgCount}-page enquiry (${esc(anchor.spread)}) — or print Page 3 only for exercise books">
                          <i class="fa-solid fa-file-pdf" style="color: #dc2626;"></i>
                          <span>This Lesson (${pgCount}p PDF)</span>
                        </a>`
                     : ''
                 }
                 ${
                   anchor.unitPdf
                     ? `<a href="${esc(anchor.unitPdf)}" target="_blank" rel="noopener" class="ks3-tlab-pdf-btn ks3-tlab-pdf-btn--secondary no-print" title="Open the full ${anchor.unitPageCount || 32}-page unit pupil workbook PDF">
                          <i class="fa-solid fa-book-bookmark" style="color: #16a34a;"></i>
                          <span>Full ${anchor.unitPageCount || 32}p Booklet</span>
                        </a>`
                     : ''
                 }
               </div>`
            : ''
        }
      </div>
      <div class="ks3-tlab-body">
        ${bodyHtml}
      </div>
    </div>
  `;
}
