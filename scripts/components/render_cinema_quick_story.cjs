/**
 * scripts/components/render_cinema_quick_story.cjs
 *
 * Shared HTML renderer for the Dark-Room Split Cinema Quick Story experience:
 *  - Cover: Exam-bookend hook (zero mark tariff) + full archival Source A / Hero plate
 *  - Player: Left Stats / Right Photo on 16:9 widescreen; Top Stats / Bottom Photo on <=900px / portrait
 *  - Audio: Synchronized two-voice per-beat acted narration (`lXX_cinema.mp3`) with CC OFF by default
 *  - Finale: Smooth 2-turn closing verdict (`verdict3` across Beats 7 & 8) + 60s Quick Check modal
 *  - Print/Study Mat (`#visual-story-sheet`): 6-card overview + Fill the Blanks + Exam-paper takeaway
 */

function escHtml(s) {
  return String(s || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

const TONE_MAP = {
  gold: { bg: 'rgba(245,158,11,0.13)', border: '#f59e0b', kicker: '#fbbf24', sub: '#fde68a', stat: '#fbbf24' },
  blue: { bg: 'rgba(56,189,248,0.13)', border: '#38bdf8', kicker: '#7dd3fc', sub: '#bae6fd', stat: '#7dd3fc' },
  green: { bg: 'rgba(16,185,129,0.14)', border: '#10b981', kicker: '#6ee7b7', sub: '#a7f3d0', stat: '#34d399' },
  red: { bg: 'rgba(239,68,68,0.14)', border: '#ef4444', kicker: '#fca5a5', sub: '#fecaca', stat: '#f87171' },
  slate: { bg: '#0f172a', border: '#64748b', kicker: '#cbd5e1', sub: '#94a3b8', stat: '#e2e8f0' },
  indigo: { bg: 'rgba(99,102,241,0.14)', border: '#6366f1', kicker: '#a5b4fc', sub: '#c7d2fe', stat: '#a5b4fc' },
};

function toneOf(name, fallback = 'slate') {
  return TONE_MAP[String(name || fallback).toLowerCase()] || TONE_MAP[fallback];
}

function renderRichInline(s) {
  return escHtml(s).replace(/\*\*(.+?)\*\*/g, '<strong class="sg-em">$1</strong>');
}

function renderBulletsHtml(bullets, dotColor = '#fbbf24') {
  if (!Array.isArray(bullets) || !bullets.length) return '';
  return `<ul class="sg-bullets">${bullets
    .slice(0, 3)
    .map(
      (b) =>
        `<li class="sg-bullet-item"><span class="sg-bullet-dot" style="background:${escHtml(dotColor)};"></span><span>${renderRichInline(b)}</span></li>`
    )
    .join('')}</ul>`;
}

function renderGraphicHtml(g) {
  const type = String(g?.type || 'pair');

  if (type === 'hero_bullets') {
    const t = toneOf(g.tone || 'blue', 'blue');
    const accent = g.numColor || t.kicker;
    return `
      <div class="sg-stack" style="align-items:center;text-align:center;">
        <div class="sg-kicker" style="color:${t.kicker};">${escHtml(g.kicker)}</div>
        <div class="big-num" style="color:${escHtml(accent)};">${escHtml(g.num)}</div>
        ${g.sub ? `<div class="sg-hero-sub">${renderRichInline(g.sub)}</div>` : ''}
        <div class="sg-card k-step-reveal" data-part="1" style="width:100%;background:${t.bg};border:2px solid ${t.border};">
          ${g.cardTitle ? `<div class="sg-title" style="font-size:clamp(16px,2.2vh,22px);margin-bottom:4px;">${escHtml(g.cardTitle)}</div>` : ''}
          ${renderBulletsHtml(g.bullets, t.kicker)}
        </div>
      </div>`;
  }

  if (type === 'strip3') {
    const rows = Array.isArray(g.rows) ? g.rows.slice(0, 3) : [];
    const defaultTones = ['red', 'gold', 'green'];
    return `
      <div class="sg-stack">
        ${rows
          .map((r, idx) => {
            const t = toneOf(r.tone || defaultTones[idx], defaultTones[idx]);
            const part = idx === 0 ? 0 : 1;
            const litCls = idx === 0 ? ' is-lit' : '';
            return `<div class="sg-strip-row k-step-reveal${litCls}" data-part="${part}" style="background:${t.bg};border:2px solid ${t.border};">
              <div class="sg-kicker" style="color:${t.kicker};">${escHtml(r.kicker)}</div>
              <div class="sg-strip-title">${escHtml(r.title)}</div>
              ${r.sub ? `<div class="sg-sub" style="color:${t.sub};">${renderRichInline(r.sub)}</div>` : ''}
            </div>`;
          })
          .join('')}
      </div>`;
  }

  if (type === 'hero_dots') {
    const t = toneOf(g.card?.tone || 'green', 'green');
    const dotCount = Math.max(1, Math.min(12, Number(g.dotCount || 9)));
    const dotColor = g.dotColor || '#10b981';
    const numColor = g.numColor || '#fbbf24';
    const dots = Array.from(
      { length: dotCount },
      () => `<span style="width:15px;height:15px;border-radius:50%;background:${escHtml(dotColor)};display:inline-block;box-shadow:0 0 10px rgba(16,185,129,0.5);"></span>`
    ).join('');
    return `
      <div class="sg-stack" style="align-items:center;text-align:center;">
        <div class="sg-kicker" style="color:#94a3b8;">${escHtml(g.kicker)}</div>
        <div class="big-num" style="color:${escHtml(numColor)};">${escHtml(g.num)}</div>
        <div style="display:flex;gap:7px;justify-content:center;flex-wrap:wrap;margin:2px 0;">${dots}</div>
        <div class="sg-card k-step-reveal" data-part="1" style="width:100%;background:${t.bg};border:2px solid ${t.border};">
          <div class="sg-title" style="color:#ffffff;">${escHtml(g.card?.title)}</div>
          ${g.card?.sub ? `<div class="sg-sub" style="color:${t.sub};">${renderRichInline(g.card.sub)}</div>` : ''}
        </div>
      </div>`;
  }

  if (type === 'loophole') {
    const tTop = toneOf(g.top?.tone || 'gold', 'gold');
    const tBot = toneOf(g.bottom?.tone || 'red', 'red');
    const pct = Math.max(2, Math.min(100, Number(g.bottom?.barPct ?? 2)));
    const barColor = g.bottom?.barColor || '#10b981';
    return `
      <div class="sg-stack">
        <div class="sg-card k-step-reveal is-lit" data-part="0" style="background:${tTop.bg};border:2px solid ${tTop.border};">
          ${g.top?.kicker ? `<div class="sg-kicker" style="color:${tTop.kicker};">${escHtml(g.top.kicker)}</div>` : ''}
          <div class="big-num" style="color:#ffffff;">${escHtml(g.top?.num)}</div>
          ${g.top?.sub ? `<div class="sg-sub" style="color:${tTop.sub};">${renderRichInline(g.top.sub)}</div>` : ''}
        </div>
        <div class="sg-connector" style="color:${tTop.kicker};">${escHtml(g.connector || '↓')}</div>
        <div class="sg-card k-step-reveal" data-part="1" style="background:${tBot.bg};border:2px solid ${tBot.border};">
          ${g.bottom?.kicker ? `<div class="sg-kicker" style="color:${tBot.kicker};">${escHtml(g.bottom.kicker)}</div>` : ''}
          <div class="big-num" style="color:${tBot.stat};">${escHtml(g.bottom?.num)}</div>
          ${g.bottom?.sub ? `<div class="sg-sub" style="color:${tBot.sub};">${renderRichInline(g.bottom.sub)}</div>` : ''}
          <div style="width:82%;height:8px;background:#1e293b;border-radius:999px;overflow:hidden;margin-top:4px;">
            <div style="width:${pct}%;height:100%;background:${escHtml(barColor)};"></div>
          </div>
        </div>
      </div>`;
  }

  if (type === 'clash') {
    const tTop = toneOf(g.top?.tone || 'blue', 'blue');
    const tBot = toneOf(g.bottom?.tone || 'red', 'red');
    return `
      <div class="sg-stack">
        <div class="sg-card k-step-reveal is-lit" data-part="0" style="background:${tTop.bg};border:2px solid ${tTop.border};">
          ${g.top?.kicker ? `<div class="sg-kicker" style="color:${tTop.kicker};">${escHtml(g.top.kicker)}</div>` : ''}
          ${g.top?.num ? `<div class="big-num" style="color:${tTop.stat};">${escHtml(g.top.num)}</div>` : `<div class="sg-title">${escHtml(g.top?.title)}</div>`}
          ${g.top?.sub ? `<div class="sg-sub" style="color:${tTop.sub};">${renderRichInline(g.top.sub)}</div>` : ''}
        </div>
        <div class="sg-connector" style="font-size:12.5px;background:${escHtml(g.pillBg || '#dc2626')};color:#ffffff;padding:5px 16px;border-radius:999px;letter-spacing:0.06em;">${escHtml(g.pill || 'VS')}</div>
        <div class="sg-card k-step-reveal" data-part="1" style="background:${tBot.bg};border:2px solid ${tBot.border};">
          ${g.bottom?.kicker ? `<div class="sg-kicker" style="color:${tBot.kicker};">${escHtml(g.bottom.kicker)}</div>` : ''}
          <div class="sg-title" style="color:${tBot.kicker};">${escHtml(g.bottom?.title)}</div>
          ${g.bottom?.sub ? `<div class="sg-sub" style="color:${tBot.sub};">${renderRichInline(g.bottom.sub)}</div>` : ''}
          ${renderBulletsHtml(g.bottom?.bullets || g.bullets, tBot.kicker)}
        </div>
      </div>`;
  }

  if (type === 'hero_actions') {
    const acts = Array.isArray(g.actions) ? g.actions.slice(0, 2) : [];
    const t0 = toneOf(acts[0]?.tone || 'indigo', 'indigo');
    const t1 = toneOf(acts[1]?.tone || 'green', 'green');
    return `
      <div class="sg-stack" style="align-items:center;text-align:center;">
        <div class="sg-kicker" style="color:${escHtml(g.kickerColor || '#a78bfa')};">${escHtml(g.kicker)}</div>
        <div class="big-num" style="color:#ffffff;">${escHtml(g.num)}</div>
        ${g.sub ? `<div class="sg-hero-sub">${renderRichInline(g.sub)}</div>` : ''}
        <div class="k-step-reveal sg-action-grid" data-part="1">
          ${[acts[0], acts[1]]
            .filter(Boolean)
            .map((a, idx) => {
              const t = idx === 0 ? t0 : t1;
              return `<div class="sg-action-tile" style="background:${t.bg};border:1.5px solid ${t.border};">
                <div class="sg-kicker" style="color:${t.kicker};">${escHtml(a.label || String(idx + 1))}</div>
                <div class="sg-action-title">${escHtml(a.title)}</div>
                ${a.sub ? `<div class="sg-sub sg-action-sub" style="color:${t.sub};">${renderRichInline(a.sub)}</div>` : ''}
              </div>`;
            })
            .join('')}
        </div>
      </div>`;
  }

  if (type === 'verdict3') {
    const cards = Array.isArray(g.cards) ? g.cards.slice(0, 3) : [];
    const defaultTones = ['green', 'blue', 'red'];
    return `
      <div class="sg-stack">
        ${cards
          .map((c, idx) => {
            const t = toneOf(c.tone || defaultTones[idx], defaultTones[idx]);
            const part = idx < 2 ? 0 : 1;
            const litCls = idx < 2 ? ' is-lit' : '';
            return `<div class="sg-tri-card k-step-reveal${litCls}" data-part="${part}" style="background:${t.bg};border:2px solid ${t.border};">
              <div style="min-width:0;flex:1;">
                <div class="sg-kicker" style="color:${t.kicker};">${escHtml(c.kicker)}</div>
                <div class="sg-tri-title">${escHtml(c.title)}</div>
                ${c.sub ? `<div class="sg-sub" style="color:${t.sub};">${renderRichInline(c.sub)}</div>` : ''}
                ${renderBulletsHtml(c.bullets, t.kicker)}
              </div>
              ${c.stat ? `<span class="sg-tri-stat" style="color:${t.stat};">${escHtml(c.stat)}</span>` : ''}
            </div>`;
          })
          .join('')}
      </div>`;
  }

  // Default: 'pair'
  const tTop = toneOf(g.top?.tone || 'gold', 'gold');
  const tBot = toneOf(g.bottom?.tone || 'blue', 'blue');
  const isVs = String(g.connector || '').toUpperCase() === 'VS';
  const connHtml = isVs
    ? `<div class="sg-connector" style="font-size:13px;background:#f59e0b;color:#050811;padding:5px 14px;border-radius:999px;letter-spacing:0.06em;">VS</div>`
    : `<div class="sg-connector" style="color:#f59e0b;">${escHtml(g.connector || '↓')}</div>`;
  return `
    <div class="sg-stack">
      <div class="sg-card k-step-reveal is-lit" data-part="0" style="background:${tTop.bg};border:2px solid ${tTop.border};">
        ${g.top?.kicker ? `<div class="sg-kicker" style="color:${tTop.kicker};">${escHtml(g.top.kicker)}</div>` : ''}
        <div class="sg-title">${escHtml(g.top?.title)}</div>
        ${g.top?.sub ? `<div class="sg-sub" style="color:${tTop.sub};">${renderRichInline(g.top.sub)}</div>` : ''}
      </div>
      ${connHtml}
      <div class="sg-card k-step-reveal" data-part="1" style="background:${tBot.bg};border:2px solid ${tBot.border};">
        ${g.bottom?.kicker ? `<div class="sg-kicker" style="color:${tBot.kicker};">${escHtml(g.bottom.kicker)}</div>` : ''}
        <div class="sg-title" style="color:${isVs ? '#fde68a' : '#ffffff'};">${escHtml(g.bottom?.title)}</div>
        ${g.bottom?.sub ? `<div class="sg-sub" style="color:${tBot.sub};">${renderRichInline(g.bottom.sub)}</div>` : ''}
        ${renderBulletsHtml(g.bottom?.bullets || g.bullets, tBot.kicker)}
      </div>
    </div>`;
}

function safeJsonEmbed(obj) {
  return JSON.stringify(obj).replace(/<\//g, '<\\/');
}

function renderCinemaQuickStoryHtml(unitId, courseFooterTitle, sheet, cinemaLesson) {
  const cover = cinemaLesson.cover || {};
  const beats = Array.isArray(cinemaLesson.beats) ? cinemaLesson.beats : [];
  const graphics = (cinemaLesson.graphics || []).map((g) => ({
    type: String(g.type || 'pair'),
    badge: String(g.badge || ''),
    date: String(g.date || ''),
    html: renderGraphicHtml(g),
  }));
  const quickCheck = Array.isArray(cinemaLesson.quickCheck) ? cinemaLesson.quickCheck : [];
  const firstBeat = beats[0] || { image: cover.image, caption: cover.provenance || '', scale: 1, originX: 50, originY: 50 };
  const tourPayload = {
    unitId,
    lessonId: cinemaLesson.lessonId,
    coverImage: cover.image || firstBeat.image,
    coverSourceLabel: cover.sourceLabel || 'Source A',
    audio: cinemaLesson.audio || `/audio/visual_sheets/${unitId}/l${String(sheet.num).padStart(2, '0')}_cinema.mp3`,
    durationSec: Number(cinemaLesson.durationSec || 160),
    beats,
  };

  const matCards = (sheet.cards || []).map((card, idx) => {
    const matchedBeatIdx = beats.findIndex((b) =>
      Number.isInteger(b.cardIdx) ? b.cardIdx === idx : Number(b.graphicIdx) === idx + 1,
    );
    const beatIdx = matchedBeatIdx >= 0 ? matchedBeatIdx : Math.min(idx + 2, Math.max(0, beats.length - 1));
    return {
      beatIdx,
      date: card.date || '',
      num: card.heading || card.badge || `Stage ${idx + 1}`,
      lbl: card.stat || card.badge || '',
      img: card.img || firstBeat.image,
      html: card.html || '',
    };
  });

  const matCardCount = matCards.length || 6;
  const cleanTopicTitle = String(cinemaLesson.shortTitle || sheet.title || '').trim();

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <link rel="icon" type="image/svg+xml" href="/icon-192.svg" />
  <title>${escHtml(sheet.ktBadge)}: ${escHtml(cleanTopicTitle)} | HistoryStep</title>
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800;900&family=Lora:ital,wght@0,600;0,700;1,500&display=swap" rel="stylesheet">
  <style>
    @page { size: A4 landscape; margin: 0; }
    * { box-sizing: border-box; margin: 0; padding: 0; }
    html, body {
      width: 100%; height: 100dvh;
      background: #050811; color: #f8fafc;
      font-family: 'Inter', system-ui, -apple-system, sans-serif;
      overflow: hidden;
      -webkit-print-color-adjust: exact;
      print-color-adjust: exact;
    }

    /* 1. FRONT COVER (Clean Hook • Zero Mark Tariff) */
    .cover-screen {
      position: fixed; inset: 0; z-index: 50;
      background: radial-gradient(circle at 15% 20%, #172554 0%, #050811 70%);
      display: grid; grid-template-columns: 1fr 1.05fr;
      padding: clamp(20px, 3.6vw, 48px) clamp(24px, 4.5vw, 60px);
      gap: clamp(24px, 3.6vw, 48px); align-items: center;
      transition: opacity 0.25s ease, visibility 0.25s ease;
    }
    body:not([data-view="cover"]) .cover-screen { opacity: 0; visibility: hidden; pointer-events: none; }

    .cover-left { display: flex; flex-direction: column; gap: 18px; max-width: 610px; }
    .cover-pills { display: flex; align-items: center; gap: 10px; flex-wrap: wrap; }
    .pill-gold {
      background: #f59e0b; color: #0f172a; font-size: 11.5px; font-weight: 900;
      text-transform: uppercase; letter-spacing: 0.06em; padding: 5px 12px; border-radius: 999px;
    }
    .pill-blue {
      background: rgba(56, 189, 248, 0.15); color: #7dd3fc; border: 1px solid rgba(125, 211, 252, 0.35);
      font-size: 11.5px; font-weight: 800; padding: 5px 12px; border-radius: 999px;
    }
    .cover-title {
      font-family: 'Lora', Georgia, serif;
      font-size: clamp(26px, 3.3vw, 44px); font-weight: 700; line-height: 1.14; color: #ffffff;
    }
    .detective-hook {
      background: rgba(15, 23, 42, 0.78); border-left: 4px solid #f59e0b;
      border-radius: 0 12px 12px 0; padding: 14px 18px;
      font-size: clamp(14px, 1.22vw, 16px); line-height: 1.48; color: #e2e8f0; font-weight: 500;
    }
    .detective-hook strong { color: #fde68a; font-weight: 800; }

    .cover-actions { display: flex; align-items: center; gap: 12px; margin-top: 2px; flex-wrap: wrap; }
    .btn-play-hero {
      background: linear-gradient(135deg, #f59e0b, #ea580c); color: #0f172a;
      border: 2px solid #fde68a; border-radius: 14px; padding: 14px 28px;
      font-family: inherit; font-size: 17px; font-weight: 900; cursor: pointer;
      display: inline-flex; align-items: center; gap: 10px;
      box-shadow: 0 14px 34px rgba(245, 158, 11, 0.34); transition: transform 0.16s ease;
    }
    .btn-play-hero:hover { transform: translateY(-2px) scale(1.01); }
    .btn-see-all {
      background: transparent; color: #cbd5e1; border: 1.5px solid rgba(148, 163, 184, 0.38);
      border-radius: 12px; padding: 13px 18px; font-family: inherit; font-size: 13.5px; font-weight: 800; cursor: pointer;
    }
    .btn-see-all:hover { background: rgba(255, 255, 255, 0.08); color: #ffffff; }

    .edexcel-source-card {
      background: #fcfbf7; color: #0f172a; border-radius: 16px; overflow: hidden;
      border: 2.5px solid #cbd5e1; box-shadow: 0 24px 60px rgba(0, 0, 0, 0.65);
      display: flex; flex-direction: column; max-height: 80vh;
    }
    .edexcel-provenance {
      padding: 13px 18px; background: #f8fafc; border-bottom: 2px solid #0f172a;
      font-family: 'Lora', Georgia, serif; font-size: 13.8px; line-height: 1.42; color: #0f172a;
    }
    .edexcel-provenance strong { font-family: 'Inter', sans-serif; font-weight: 900; }
    .edexcel-photo-stage {
      position: relative; height: min(54vh, 430px); background: #0b1120;
      display: flex; align-items: center; justify-content: center; overflow: hidden;
    }
    .edexcel-photo-stage .bg-blur {
      position: absolute; inset: -16px; width: calc(100% + 32px); height: calc(100% + 32px);
      object-fit: cover; filter: blur(14px) brightness(0.38);
    }
    .edexcel-photo-stage img.fg {
      position: relative; z-index: 1; width: 100%; height: 100%; object-fit: contain; padding: 8px;
    }

    /* 2. STORY SHELL: LEFT/RIGHT ON 16:9 DESKTOP • TOP/BOTTOM ON PORTRAIT MOBILE */
    .story-shell {
      position: fixed; inset: 0;
      display: grid;
      grid-template-rows: auto minmax(0, 1fr) auto auto;
      background: #050811;
      padding: 10px 20px 14px;
      gap: 10px;
    }
    body[data-view="cover"] .story-shell,
    body[data-view="sheet"] .story-shell { display: none; }

    .story-topbar {
      max-width: 1320px; width: 100%; margin: 0 auto;
      display: flex; align-items: center; justify-content: space-between; gap: 12px;
    }
    .tb-group { display: flex; align-items: center; gap: 8px; min-width: 0; }
    .tb-btn {
      background: rgba(15, 23, 42, 0.8); color: #cbd5e1;
      border: 1px solid rgba(255, 255, 255, 0.14); border-radius: 999px;
      padding: 5px 13px; font-family: inherit; font-size: 12px; font-weight: 700;
      cursor: pointer; text-decoration: none; white-space: nowrap; transition: all 0.16s ease;
    }
    .tb-btn:hover { background: rgba(255, 255, 255, 0.1); color: #ffffff; }
    .tb-title {
      font-family: 'Lora', Georgia, serif; font-size: 14.5px; font-weight: 700; color: #e2e8f0;
      white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
    }

    .vertical-split-workspace {
      max-width: 1320px; width: 100%; height: 100%; min-height: 0; margin: 0 auto;
      display: grid;
      grid-template-columns: 0.94fr 1.06fr;
      grid-template-rows: minmax(0, 1fr);
      gap: 16px;
    }

    .top-visual-half {
      background: radial-gradient(circle at 50% 30%, #132246 0%, #090e1c 78%);
      border: 1.5px solid #1e293b; border-radius: 16px;
      padding: clamp(14px, 2vh, 22px) clamp(16px, 2.1vw, 26px);
      display: flex; flex-direction: column; justify-content: space-between; gap: 10px;
      min-height: 0; overflow: hidden; position: relative;
    }
    .tv-header { display: flex; align-items: center; justify-content: space-between; gap: 8px; flex-shrink: 0; }
    .k-badge {
      background: rgba(245, 158, 11, 0.16); border: 1.5px solid #f59e0b; color: #fde68a;
      font-size: 12px; font-weight: 900; text-transform: uppercase; letter-spacing: 0.05em;
      padding: 4px 12px; border-radius: 999px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
    }
    .k-date {
      background: #1e293b; border: 1px solid #475569; color: #7dd3fc;
      font-size: 12.5px; font-weight: 800; padding: 4px 12px; border-radius: 999px; white-space: nowrap; flex-shrink: 0;
    }
    .tv-canvas {
      flex: 1; min-height: 0; display: flex; flex-direction: column; align-items: center; justify-content: center; width: 100%;
    }

    .big-num {
      font-size: clamp(42px, 6.6vh, 74px); font-weight: 900; line-height: 0.96;
      letter-spacing: -0.03em; font-variant-numeric: tabular-nums;
    }
    .k-step-reveal {
      opacity: 0.22; transform: translateY(5px);
      transition: opacity 0.45s ease, transform 0.45s ease;
    }
    .k-step-reveal.is-lit { opacity: 1; transform: translateY(0); }

    .sg-stack {
      display: flex; flex-direction: column; align-items: stretch; justify-content: center;
      gap: clamp(12px, 2vh, 20px); width: 100%; max-width: 100%; transform-origin: center center;
    }
    .sg-card {
      border-radius: 14px; padding: clamp(14px, 2.1vh, 22px) clamp(16px, 2vw, 24px);
      text-align: center; display: flex; flex-direction: column; align-items: center; gap: 6px;
    }
    .sg-kicker { font-size: clamp(12px, 1.5vh, 13.5px); font-weight: 900; text-transform: uppercase; letter-spacing: 0.08em; }
    .sg-title { font-size: clamp(20px, 2.9vh, 28px); font-weight: 900; color: #ffffff; line-height: 1.15; }
    .sg-sub { font-size: clamp(15px, 1.95vh, 18.5px); font-weight: 500; line-height: 1.35; }
    .sg-em { color: #ffffff; font-weight: 800; }
    .sg-connector { text-align: center; font-size: clamp(18px, 2.5vh, 24px); font-weight: 900; line-height: 1; align-self: center; }
    .sg-action-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; width: 100%; }
    .sg-action-tile { border-radius: 13px; padding: clamp(12px, 1.9vh, 18px) 14px; }
    .sg-action-title { font-size: clamp(16px, 2.2vh, 21px); font-weight: 900; color: #ffffff; line-height: 1.18; margin-top: 4px; }
    .sg-action-sub { font-size: clamp(13.5px, 1.7vh, 16px); margin-top: 4px; }
    .sg-tri-card {
      border-radius: 13px; padding: clamp(12px, 1.8vh, 18px) clamp(14px, 1.8vw, 22px);
      display: flex; align-items: center; justify-content: space-between; gap: 14px;
    }
    .sg-tri-title { font-size: clamp(17px, 2.3vh, 22px); font-weight: 900; color: #ffffff; line-height: 1.15; margin-top: 3px; }
    .sg-tri-stat { font-size: clamp(15.5px, 2.1vh, 21px); font-weight: 900; flex-shrink: 0; letter-spacing: -0.02em; text-align: right; max-width: 155px; line-height: 1.15; }
    .sg-hero-sub { font-size: clamp(15.5px, 2vh, 19px); font-weight: 600; color: #cbd5e1; margin-top: -2px; }
    .sg-bullets {
      margin-top: 8px; padding: 0; list-style: none;
      display: flex; flex-direction: column; gap: 8px; text-align: left; width: 100%;
    }
    .sg-card .sg-bullets {
      width: fit-content; max-width: 100%; margin: 10px auto 0;
    }
    .sg-bullet-item {
      display: flex; align-items: flex-start; gap: 10px;
      font-size: clamp(15.5px, 2vh, 18.5px); line-height: 1.38; color: #e2e8f0; font-weight: 500;
    }
    .sg-bullet-dot {
      width: 8px; height: 8px; border-radius: 50%; flex-shrink: 0; margin-top: 0.44em;
    }
    .sg-strip-row {
      border-radius: 13px; padding: clamp(12px, 1.8vh, 18px) clamp(16px, 2vw, 24px);
      text-align: left; display: flex; flex-direction: column; gap: 4px;
    }
    .sg-strip-title { font-size: clamp(18px, 2.5vh, 24px); font-weight: 900; color: #ffffff; line-height: 1.15; }

    .bottom-photo-half {
      background: #070b14; border: 1.5px solid #334155; border-radius: 16px;
      position: relative; overflow: hidden; min-height: 0;
      display: flex; flex-direction: column; padding: 0;
      box-shadow: 0 18px 46px rgba(0, 0, 0, 0.65);
    }
    .photo-stage-header {
      padding: 7px 14px; background: rgba(9, 14, 28, 0.94);
      border-bottom: 1px solid rgba(148, 163, 184, 0.22);
      display: flex; align-items: center; justify-content: space-between; gap: 10px;
      flex-shrink: 0; z-index: 5;
    }
    .ps-tag {
      font-size: 10.5px; font-weight: 900; text-transform: uppercase; letter-spacing: 0.06em;
      color: #fbbf24; white-space: nowrap; flex-shrink: 0;
    }
    .ps-meta {
      font-size: 11px; font-weight: 600; color: #cbd5e1;
      display: flex; align-items: center; justify-content: flex-end; gap: 5px; min-width: 0;
    }
    .ps-meta-txt { white-space: nowrap; overflow: hidden; text-overflow: ellipsis; min-width: 0; }
    .ps-lic {
      flex-shrink: 0; white-space: nowrap; font-size: 10px; font-weight: 700;
      color: #94a3b8; opacity: 0.88;
    }
    .photo-stage-body {
      flex: 1; min-height: 0; position: relative; overflow: hidden;
      display: flex; align-items: center; justify-content: center;
    }
    .photo-stage-body .bg-blur {
      position: absolute; inset: -18px; width: calc(100% + 36px); height: calc(100% + 36px);
      object-fit: cover; filter: blur(18px) brightness(0.32); pointer-events: none;
    }
    .photo-stage-body img.fg {
      position: absolute; z-index: 1;
      max-width: 96%; max-height: 94%; width: auto; height: auto;
      object-fit: contain; will-change: transform, opacity;
      transform-origin: 50% 50%;
      opacity: 0;
      transition: opacity 0.28s ease-out;
      pointer-events: none;
      border-radius: 4px;
    }
    .photo-stage-body img.fg.is-active { opacity: 1; z-index: 2; transition: opacity 0.55s ease-in; }
    .photo-triptych {
      position: absolute; inset: 0; z-index: 3;
      display: grid; grid-template-columns: repeat(3, 1fr); gap: 10px; padding: 12px;
      background: #070b14; opacity: 0; pointer-events: none;
      transition: opacity 0.5s ease;
    }
    .photo-triptych.is-visible { opacity: 1; pointer-events: auto; }
    .triptych-pane {
      display: flex; flex-direction: column; min-width: 0; min-height: 0;
      border-radius: 12px; overflow: hidden; background: #0b1120;
      border: 2px solid #334155;
    }
    .triptych-head {
      padding: 8px 10px; background: rgba(9, 14, 28, 0.94);
      border-bottom: 1px solid rgba(255, 255, 255, 0.12);
      display: flex; flex-direction: column; gap: 1px; flex-shrink: 0;
    }
    .triptych-label { font-size: 11px; font-weight: 900; text-transform: uppercase; letter-spacing: 0.06em; }
    .triptych-sub { font-size: 12px; font-weight: 600; color: #e2e8f0; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    .triptych-img-wrap { flex: 1; min-height: 0; overflow: hidden; position: relative; }
    .triptych-img-wrap img { width: 100%; height: 100%; object-fit: cover; display: block; }
    .photo-caption-pill {
      position: absolute; bottom: 10px; left: 12px; right: 12px; z-index: 4;
      width: fit-content; max-width: calc(100% - 24px); margin-left: auto;
      background: rgba(5, 8, 17, 0.88); backdrop-filter: blur(10px);
      border: 1px solid rgba(255, 255, 255, 0.16); border-radius: 12px;
      padding: 6px 13px;
      pointer-events: none;
    }
    .photo-caption-text {
      display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden;
      font-size: 12px; font-weight: 600; line-height: 1.35; color: #e2e8f0;
    }

    .hrh-cinema-matte {
      height: 58px; overflow: hidden; padding: 2px 20px;
      display: flex; align-items: center; justify-content: center; text-align: center;
      transition: opacity 0.18s ease;
    }
    body.cc-off .hrh-cinema-matte { visibility: hidden; opacity: 0; pointer-events: none; }
    .hrh-cinema-caption {
      max-width: min(880px, 94vw);
      font-size: clamp(0.92rem, 1.28vw, 1.04rem); line-height: 1.42; color: #f1f5f9;
    }
    .hrh-speaker-tag {
      display: inline-flex; align-items: center; gap: 5px;
      font-size: 0.68rem; font-weight: 800; text-transform: uppercase;
      letter-spacing: 0.06em; margin-right: 9px; vertical-align: middle;
    }
    .hrh-speaker-a { color: #fbbf24; }
    .hrh-speaker-b { color: #38bdf8; }

    .hrh-cinema-bar-wrap { display: flex; justify-content: center; align-items: center; gap: 10px; flex-wrap: wrap; }
    .hrh-cinema-bar {
      display: inline-flex; align-items: center; gap: 7px;
      background: rgba(15, 23, 42, 0.88); backdrop-filter: blur(16px);
      border: 1px solid rgba(255, 255, 255, 0.14); padding: 6px 11px; border-radius: 999px;
      box-shadow: 0 10px 28px rgba(0, 0, 0, 0.7); max-width: 96vw; flex-wrap: wrap; justify-content: center;
    }
    .hrh-cbtn {
      background: transparent; color: #e2e8f0; border: 1px solid transparent;
      padding: 6px 13px; border-radius: 999px; font-family: inherit; font-size: 0.78rem; font-weight: 600;
      cursor: pointer; text-decoration: none; display: inline-flex; align-items: center; gap: 6px;
      white-space: nowrap; transition: all 0.16s ease;
    }
    .hrh-cbtn:hover { background: rgba(255, 255, 255, 0.08); color: #ffffff; }
    .hrh-cbtn-primary { background: #f8fafc; color: #050811; font-weight: 800; }
    .hrh-cbtn-primary:hover { background: #fde68a; color: #050811; }
    .hrh-cbtn.is-on { background: rgba(251, 191, 36, 0.2); color: #fde68a; border-color: rgba(251, 191, 36, 0.45); }

    .hrh-beat-dots { display: inline-flex; align-items: center; gap: 6px; padding: 0 6px; }
    .hrh-beat-dot {
      width: 7px; height: 7px; border-radius: 999px; border: none; padding: 0;
      background: rgba(255, 255, 255, 0.28); cursor: pointer; transition: all 0.2s ease;
    }
    .hrh-beat-dot:hover { background: rgba(255, 255, 255, 0.65); }
    .hrh-beat-dot.is-active { width: 22px; background: #fbbf24; }

    .end-choice-pills {
      display: none; align-items: center; justify-content: center; flex-wrap: wrap; gap: 7px;
      background: rgba(15, 23, 42, 0.92); border: 1px solid rgba(251, 191, 36, 0.45);
      padding: 6px 10px; border-radius: 18px; max-width: 96vw;
    }
    .end-choice-pills.is-visible { display: inline-flex; }
    .ec-btn {
      border-radius: 999px; padding: 6px 13px; font-family: inherit; font-size: 0.78rem; font-weight: 800;
      cursor: pointer; text-decoration: none; border: 1px solid rgba(255,255,255,0.16);
      background: rgba(255,255,255,0.06); color: #f8fafc; white-space: nowrap;
    }
    .ec-btn.rec { background: linear-gradient(135deg, #f59e0b, #ea580c); color: #050811; border-color: #fde68a; }

    .hrh-cinema-loupe {
      position: fixed; width: 180px; height: 180px; border-radius: 50%;
      border: 2px solid rgba(251, 191, 36, 0.85);
      box-shadow: 0 16px 40px rgba(0, 0, 0, 0.85), inset 0 0 18px rgba(0, 0, 0, 0.4);
      pointer-events: none; background-repeat: no-repeat; z-index: 30; display: none;
    }

    /* 3. ALL 6 CARDS PRINT & FILL-THE-BLANKS REVISION SHEET */
    .overview-wrap {
      position: fixed; inset: 0; background: #050811;
      display: none; align-items: center; justify-content: center;
    }
    body[data-view="sheet"] .overview-wrap { display: flex; }
    .mat-container {
      width: 1123px; height: 794px; flex-shrink: 0; transform-origin: center center;
      background: #fcfbf7; color: #0f172a; border-radius: 10px;
      padding: 12px 18px 10px; display: flex; flex-direction: column; justify-content: space-between;
      gap: 8px; border: 2px solid #e2e8f0; box-shadow: 0 20px 50px rgba(0,0,0,0.65);
    }
    .mat-hdr {
      background: #0f172a; color: #ffffff; padding: 8px 14px; border-radius: 8px;
      border-bottom: 3.5px solid #f59e0b; display: flex; align-items: center; justify-content: space-between; gap: 16px;
    }
    .mat-hdr h2 { font-family: 'Lora', Georgia, serif; font-size: 17px; }
    .mat-grid { flex: 1; display: grid; grid-template-columns: repeat(3, 1fr); grid-template-rows: 1fr 1fr; gap: 10px; min-height: 0; }
    .m-card {
      background: #ffffff; border: 1.5px solid #cbd5e1; border-top: 4px solid #0284c7; border-radius: 8px;
      overflow: hidden; display: flex; flex-direction: column; cursor: pointer;
    }
    .m-card:nth-child(2) { border-top-color: #d97706; }
    .m-card:nth-child(3) { border-top-color: #dc2626; }
    .m-card:nth-child(4) { border-top-color: #7c3aed; }
    .m-card:nth-child(5) { border-top-color: #0d9488; }
    .m-card:nth-child(6) { border-top-color: #1e3a8a; }
    .m-vis-strip { height: 112px; display: grid; grid-template-columns: 0.92fr 1.08fr; border-bottom: 1px solid #e2e8f0; }
    .m-stat { background: #f8fafc; display: flex; flex-direction: column; align-items: center; justify-content: center; padding: 6px; text-align: center; border-right: 1px solid #e2e8f0; }
    .m-stat .num { font-size: 13.5px; font-weight: 900; color: #0f172a; line-height: 1.15; }
    .m-stat .lbl { font-size: 9px; font-weight: 700; color: #475569; margin-top: 4px; line-height: 1.2; }
    .m-photo { background: #090e1c; display: flex; align-items: center; justify-content: center; overflow: hidden; padding: 3px; }
    .m-photo img { max-width: 100%; max-height: 100%; object-fit: contain; }
    .m-body { padding: 8px 10px; font-size: 11.4px; line-height: 1.38; color: #1e293b; flex: 1; }
    .m-body strong { font-weight: 800; background: #fef9c3; padding: 0; border-radius: 2px; }
    body.qs-blanks-active .qs-blank {
      background: #fef3c7 !important; color: #92400e !important; border: 1.5px dashed #d97706;
      border-radius: 4px; padding: 0 5px; font-weight: 800; cursor: pointer;
    }
    body.qs-blanks-active .qs-blank.is-rev {
      background: #dcfce7 !important; color: #166534 !important; border: 1.5px solid #16a34a;
    }
    .mat-bot {
      background: #eff6ff; border: 1.5px solid #1e3a8a; border-left-width: 5px; border-radius: 8px;
      padding: 7px 12px; font-size: 11.5px; font-weight: 700; color: #0f172a;
    }

    /* Quick Check Modal */
    .qc-modal {
      position: fixed; inset: 0; z-index: 80; background: rgba(5, 8, 17, 0.86);
      display: none; align-items: center; justify-content: center; padding: 20px;
    }
    .qc-modal.is-open { display: flex; }
    .qc-box {
      width: 620px; max-width: 100%; background: #0f172a; color: #f8fafc; border-radius: 16px;
      border: 1.5px solid rgba(251, 191, 36, 0.45); overflow: hidden; box-shadow: 0 25px 60px rgba(0,0,0,0.85);
    }
    .qc-hdr { background: #090d16; padding: 14px 18px; display: flex; justify-content: space-between; align-items: center; border-bottom: 1px solid rgba(255,255,255,0.08); }
    .qc-body { padding: 20px; display: flex; flex-direction: column; gap: 12px; }
    .qc-q { font-size: 1rem; font-weight: 700; line-height: 1.4; }
    .qc-opt {
      text-align: left; font-family: inherit; font-size: 0.86rem; font-weight: 600;
      padding: 11px 14px; border-radius: 10px; border: 1px solid rgba(255,255,255,0.14);
      background: rgba(255,255,255,0.04); color: #e2e8f0; cursor: pointer; width: 100%;
    }
    .qc-opt:hover:not(:disabled) { border-color: #fbbf24; background: rgba(251, 191, 36, 0.08); }
    .qc-opt.right { background: rgba(22, 163, 74, 0.22); border-color: #22c55e; color: #dcfce7; }
    .qc-opt.wrong { background: rgba(220, 38, 38, 0.22); border-color: #ef4444; color: #fee2e2; }
    .qc-fb { display: none; padding: 10px 13px; border-radius: 9px; background: rgba(255,255,255,0.06); font-size: 0.83rem; line-height: 1.45; color: #fde68a; }
    .qc-fb.show { display: block; }

    @media (max-width: 900px), (orientation: portrait) {
      .cover-screen {
        grid-template-columns: 1fr;
        align-items: start; align-content: start;
        overflow-y: auto;
        padding: 16px 16px 24px; gap: 14px;
      }
      .cover-left { gap: 12px; }
      .edexcel-source-card { max-height: none; }
      .edexcel-photo-stage { height: min(36vh, 260px); }
      .story-shell { padding: 8px 10px 10px; gap: 7px; }
      .tb-title { display: none; }
      .vertical-split-workspace {
        grid-template-columns: 1fr;
        grid-template-rows: 0.92fr 1.08fr;
        gap: 8px;
      }
      .top-visual-half { padding: 7px 10px 8px; gap: 4px; }
      .k-badge { font-size: 10px; padding: 3px 9px; }
      .k-date { font-size: 10px; padding: 3px 9px; }
      .tv-canvas { overflow: hidden; justify-content: center; }
      .big-num { font-size: clamp(26px, 4.2vh, 38px); }
      .sg-stack { gap: 4px; }
      .sg-card { padding: 7px 10px; border-radius: 11px; gap: 2px; }
      .sg-kicker { font-size: 9.5px; }
      .sg-title { font-size: 14.5px; }
      .sg-sub { font-size: 11.5px; line-height: 1.25; }
      .sg-action-grid { gap: 7px; }
      .sg-action-tile { padding: 7px 8px; border-radius: 10px; }
      .sg-action-title { font-size: 12.5px; }
      .sg-action-sub { font-size: 10.5px; }
      .sg-tri-card { padding: 5px 8px; border-radius: 9px; gap: 6px; }
      .sg-tri-card .sg-kicker { font-size: 9px; }
      .sg-tri-title { font-size: 13px; line-height: 1.12; }
      .sg-tri-card .sg-sub { font-size: 10.5px; line-height: 1.15; }
      .sg-tri-stat { font-size: 11px; max-width: 110px; }
      .sg-hero-sub { font-size: 11.5px; }
      .sg-bullets { margin-top: 4px; gap: 3px; }
      .sg-bullet-item { font-size: 11.5px; line-height: 1.22; gap: 5px; }
      .sg-bullet-dot { width: 5px; height: 5px; margin-top: 0.42em; }
      .sg-strip-row { padding: 5px 9px; border-radius: 9px; gap: 1px; }
      .sg-strip-title { font-size: 13px; }
      .photo-triptych { gap: 6px; padding: 6px; }
      .triptych-head { padding: 5px 6px; }
      .triptych-label { font-size: 9.5px; }
      .triptych-sub { font-size: 10px; }
      .photo-stage-header { padding: 5px 10px; gap: 6px; }
      .ps-tag { font-size: 9.5px; }
      .ps-meta { font-size: 10px; }
      .hrh-cinema-matte { height: auto; min-height: 44px; max-height: 72px; padding: 2px 10px; }
      .hrh-cinema-caption { font-size: 0.80rem; line-height: 1.26; }
      .hrh-cbtn { padding: 5px 10px; font-size: 0.72rem; }
      .end-choice-pills { padding: 4px 7px; gap: 5px; }
      .ec-btn { padding: 4px 8px; font-size: 0.68rem; }
    }
    @media print {
      .cover-screen, .story-shell, .qc-modal, .no-print { display: none !important; }
      html, body { background: #ffffff; overflow: visible; height: auto; }
      .overview-wrap { display: block !important; position: static; background: #ffffff; }
      .mat-container { transform: none !important; width: 297mm; height: 210mm; border: none; box-shadow: none; }
    }
  </style>
</head>
<body data-view="cover" data-self-fit="true" class="cc-off">

  <section class="cover-screen" aria-label="Quick Story Cover">
    <div class="cover-left">
      <div class="cover-pills">
        <span class="pill-gold">${escHtml(courseFooterTitle)}</span>
        <span class="pill-blue">${escHtml(sheet.ktBadge)} • ${escHtml(sheet.datesBadge)}</span>
      </div>

      <h1 class="cover-title">${escHtml(cover.title || sheet.title)}</h1>

      <div class="detective-hook">
        <strong>${escHtml(cover.hookLabel || 'Enquiry Hook')}:</strong> ${escHtml(cover.hookQuestion || sheet.title)}<br/>
        <span style="color:#94a3b8; font-size:0.92em; display:inline-block; margin-top:6px;">${escHtml(cover.hookSub || 'Press Play to watch the key numbers unfold beside the historical images as two historians unpack the story.')}</span>
      </div>

      <div class="cover-actions">
        <button type="button" class="btn-play-hero" onclick="startStory()">
          <span>▶</span> <span>Play Story</span>
        </button>
        <button type="button" class="btn-see-all" onclick="switchView('sheet', false)">
          See all ${matCardCount} cards
        </button>
      </div>
    </div>

    <div class="edexcel-source-card">
      <div class="edexcel-provenance">
        <strong>${escHtml(cover.sourceLabel || 'Source A')}:</strong> ${escHtml(cover.provenance || '')}
      </div>
      <div class="edexcel-photo-stage">
        <img class="bg-blur" src="${escHtml(cover.image)}" alt="" aria-hidden="true" />
        <img class="fg" src="${escHtml(cover.image)}" alt="${escHtml(cover.provenance || cover.title || '')}" />
      </div>
    </div>
  </section>

  <main class="story-shell">
    <header class="story-topbar">
      <div class="tb-group">
        <button type="button" class="tb-btn" onclick="switchView('cover')">← Cover</button>
        <span class="tb-title">${escHtml(cleanTopicTitle)} (${escHtml(sheet.datesBadge)})</span>
      </div>
      <div class="tb-group">
        <button type="button" class="tb-btn" onclick="switchView('sheet', false)">${matCardCount}-Card Sheet</button>
        <a class="tb-btn" href="/?unit=${escHtml(unitId)}" onclick="return returnToLesson(event)">Back to Lesson</a>
      </div>
    </header>

    <section class="vertical-split-workspace">
      <div class="top-visual-half">
        <div class="tv-header">
          <span class="k-badge" id="k-badge"></span>
          <span class="k-date" id="k-date"></span>
        </div>
        <div class="tv-canvas" id="tv-canvas"></div>
      </div>

      <div class="bottom-photo-half">
        <div class="photo-stage-header">
          <span class="ps-tag" id="photo-source-tag">${escHtml(firstBeat.sourceTag || cover.sourceLabel || 'Source A')}</span>
          <span class="ps-meta" id="photo-source-meta">${escHtml(firstBeat.sourceMeta || firstBeat.label || '')}</span>
        </div>
        <div class="photo-stage-body" id="photo-stage">
          <img class="bg-blur" id="photo-blur" src="${escHtml(firstBeat.image)}" alt="" aria-hidden="true" />
          <img class="fg is-active" id="photo-fg-a" src="${escHtml(firstBeat.image)}" alt="${escHtml(firstBeat.caption || '')}" draggable="false" />
          <img class="fg" id="photo-fg-b" alt="" aria-hidden="true" draggable="false" />
          <div class="photo-triptych" id="photo-triptych" aria-hidden="true"></div>
          <div class="photo-caption-pill"><span class="photo-caption-text" id="photo-caption">${escHtml(firstBeat.caption || '')}</span></div>
        </div>
      </div>
    </section>

    <div class="hrh-cinema-matte">
      <div class="hrh-cinema-caption" id="cinema-subtitle" aria-live="polite"></div>
    </div>

    <div class="hrh-cinema-loupe" id="cinema-loupe"></div>

    <div class="hrh-cinema-bar-wrap">
      <div class="hrh-cinema-bar">
        <button type="button" class="hrh-cbtn hrh-cbtn-primary" id="btn-play" onclick="startOrToggle()" title="Play / Pause (Space)">
          <span id="play-label">▶ Play</span>
        </button>

        <div class="hrh-beat-dots" id="beat-dots" role="tablist" aria-label="Story moments"></div>

        <button type="button" class="hrh-cbtn" id="btn-cc" onclick="toggleCc()" title="Toggle Subtitles (C)">CC</button>
        <button type="button" class="hrh-cbtn" id="btn-speed" onclick="cycleSpeed()" title="Playback speed">1.0×</button>
        <button type="button" class="hrh-cbtn" id="btn-loupe" onclick="toggleLoupe()" title="Zoom on Photograph">🔍 Zoom Photo</button>
      </div>

      <div class="end-choice-pills" id="end-choices">
        <button type="button" class="ec-btn rec" onclick="openQuickCheck()">⚡ 60s Quick Check</button>
        <button type="button" class="ec-btn" onclick="switchView('sheet', true)">🧠 Fill the Blanks</button>
        <a class="ec-btn" href="/?unit=${escHtml(unitId)}" onclick="return returnToLesson(event)">✍️ Full Lesson</a>
      </div>
    </div>
  </main>

  <section class="overview-wrap" aria-label="${matCardCount}-Card Revision Sheet">
    <div class="mat-container" id="visual-story-sheet">
      <header class="mat-hdr">
        <div>
          <div style="font-size:10px; font-weight:800; color:#fbbf24; text-transform:uppercase; letter-spacing:0.06em;">${escHtml(courseFooterTitle)} • ${escHtml(sheet.ktBadge)} (${escHtml(sheet.datesBadge)})</div>
          <h2>${escHtml(sheet.title)}</h2>
        </div>
        <div style="display:flex; gap:7px; flex-shrink:0;" class="no-print">
          <button type="button" class="tb-btn" style="background:#f8fafc; color:#050811;" onclick="startStory()">▶ Play Story</button>
          <button type="button" class="tb-btn" id="btn-mat-blanks" onclick="toggleMatBlanks()">🧠 Fill the Blanks</button>
          <button type="button" class="tb-btn" onclick="openQuickCheck()">⚡ 60s Check</button>
          <button type="button" class="tb-btn" onclick="window.print()">🖨️ Print A4</button>
        </div>
      </header>

      <div class="mat-grid" id="mat-grid"></div>

      <div class="mat-bot">
        <strong style="color:#1e3a8a; text-transform:uppercase; font-size:10px; letter-spacing:0.06em; display:block; margin-bottom:2px;">★ The Big Story in One Sentence</strong>
        ${escHtml(sheet.takeaway)}
      </div>
    </div>
  </section>

  <div class="qc-modal" id="qc-modal" onclick="if(event.target===this) closeQuickCheck()">
    <div class="qc-box" role="dialog" aria-modal="true">
      <div class="qc-hdr">
        <strong id="qc-hdr-title" style="color:#fde68a; font-size:0.9rem;">⚡ Question 1 of 3</strong>
        <button type="button" class="tb-btn" onclick="closeQuickCheck()">Close ✕</button>
      </div>
      <div class="qc-body">
        <p class="qc-q" id="qc-q"></p>
        <div id="qc-opts" style="display:flex; flex-direction:column; gap:8px;"></div>
        <div class="qc-fb" id="qc-fb"></div>
        <div style="display:flex; justify-content:space-between; align-items:center; margin-top:4px;">
          <span id="qc-score" style="font-size:0.82rem; font-weight:700; color:#94a3b8;">Score: 0 / ${quickCheck.length}</span>
          <button type="button" class="hrh-cbtn hrh-cbtn-primary" id="qc-next" style="display:none;" onclick="nextQc()">Next →</button>
        </div>
      </div>
    </div>
  </div>

  <script>
    const TOP_GRAPHICS = ${safeJsonEmbed(graphics)};
    const MAT_CARDS = ${safeJsonEmbed(matCards)};
    const TOUR_DATA = ${safeJsonEmbed(tourPayload)};
    const QC = ${safeJsonEmbed(quickCheck)};

    document.getElementById('mat-grid').innerHTML = MAT_CARDS.map((c, i) => \`
      <article class="m-card" onclick="switchView('story', false); jumpToBeat(\${c.beatIdx});">
        <div class="m-vis-strip">
          <div class="m-stat"><div class="num">\${c.num}</div><div class="lbl">\${c.lbl}</div></div>
          <div class="m-photo"><img src="\${c.img}" alt="Stage \${i + 1}" /></div>
        </div>
        <div class="m-body">
          <div style="display:flex; justify-content:space-between; font-size:10px; font-weight:800; color:#64748b; margin-bottom:3px;">
            <span>STAGE \${i + 1}</span><span style="color:#0369a1;">\${c.date}</span>
          </div>
          <div>\${c.html}</div>
        </div>
      </article>
    \`).join('');

    function fitMat() {
      const mat = document.getElementById('visual-story-sheet');
      if (!mat) return;
      const sc = Math.min((window.innerWidth - 20) / 1123, (window.innerHeight - 20) / 794, 1.15);
      mat.style.transform = \`scale(\${sc.toFixed(4)})\`;
    }
    window.addEventListener('resize', fitMat);
    fitMat();

    const tvCanvas = document.getElementById('tv-canvas');
    const kBadge = document.getElementById('k-badge');
    const kDate = document.getElementById('k-date');
    const photoStage = document.getElementById('photo-stage');
    const photoFgA = document.getElementById('photo-fg-a');
    const photoFgB = document.getElementById('photo-fg-b');
    const photoBlur = document.getElementById('photo-blur');
    const photoCap = document.getElementById('photo-caption');
    const photoSourceTag = document.getElementById('photo-source-tag');
    const photoSourceMeta = document.getElementById('photo-source-meta');
    const subEl = document.getElementById('cinema-subtitle');
    const playLbl = document.getElementById('play-label');
    const dotsWrap = document.getElementById('beat-dots');
    const endChoices = document.getElementById('end-choices');
    const loupeEl = document.getElementById('cinema-loupe');

    const isLocalHost = typeof location !== 'undefined' && (location.hostname === 'localhost' || location.hostname === '127.0.0.1');
    const audioUrl = !isLocalHost && String(TOUR_DATA.audio || '').startsWith('/audio/')
      ? 'https://media.historystep.co.uk' + TOUR_DATA.audio
      : TOUR_DATA.audio;

    const audio = new Audio(audioUrl);
    audio.preload = 'auto';

    let currentBeatIdx = -1;
    let currentGraphicIdx = -1;
    let lastRenderedChunk = '';
    let ccEnabled = false;
    let loupeOn = false;
    const SPEEDS = [1.0, 1.15, 0.9];
    let speedIdx = 0;

    function returnToLesson(ev) {
      try {
        if (window.top && window.top !== window) {
          ev.preventDefault();
          const closeBtn = window.top.document.getElementById('infographic-close-btn');
          if (closeBtn) closeBtn.click();
          return false;
        }
      } catch (_) {}
      return true;
    }

    function fmtMmSs(sec) {
      const s = Math.max(0, Math.round(Number(sec) || 0));
      const m = Math.floor(s / 60);
      const r = s % 60;
      return \`\${m}:\${r < 10 ? '0' : ''}\${r}\`;
    }

    function splitBeatIntoRollingLines(text = '') {
      const raw = String(text || '').trim();
      if (!raw) return [''];
      const sentences = raw.split(/(?<=[.!?])\\s+/).map((s) => s.trim()).filter(Boolean);
      const chunks = [];
      for (const s of sentences) {
        if (s.length > 98 && s.includes(' — ')) {
          const parts = s.split(/\\s+—\\s+/);
          parts.forEach((p, idx) => chunks.push(idx < parts.length - 1 ? \`\${p.trim()} —\` : p.trim()));
        } else if (s.length > 115 && s.includes(', ')) {
          const mid = Math.floor(s.length / 2);
          let bestIdx = -1;
          let bestDist = Infinity;
          let pos = s.indexOf(', ', 25);
          while (pos !== -1 && pos < s.length - 25) {
            const dist = Math.abs(pos - mid);
            if (dist < bestDist) { bestDist = dist; bestIdx = pos; }
            pos = s.indexOf(', ', pos + 2);
          }
          if (bestIdx > 0) {
            chunks.push(s.slice(0, bestIdx + 1).trim());
            chunks.push(s.slice(bestIdx + 2).trim());
          } else {
            chunks.push(s);
          }
        } else {
          chunks.push(s);
        }
      }
      return chunks.length ? chunks : [raw];
    }

    function pickRollingChunkForTime(beat, nextBeatStartSec, currentTime, totalDurSec) {
      const chunks = beat._chunks || (beat._chunks = splitBeatIntoRollingLines(beat.subtitle));
      if (chunks.length === 1) return chunks[0];
      const start = Number(beat.startSec) || 0;
      const rawSpan = (Number.isFinite(nextBeatStartSec) ? nextBeatStartSec : totalDurSec) - start;
      const speechSpan = Math.max(1.5, beat.isPullBack ? rawSpan - 1.6 : rawSpan - 0.2);
      const elapsed = Math.max(0, currentTime - start);
      const totalChars = chunks.reduce((acc, c) => acc + c.length, 0) || 1;
      let accTime = 0;
      for (let i = 0; i < chunks.length; i++) {
        accTime += (chunks[i].length / totalChars) * speechSpan;
        if (elapsed <= accTime || i === chunks.length - 1) return chunks[i];
      }
      return chunks[chunks.length - 1];
    }

    function fmtCamTransform(cam) {
      return \`translate3d(\${cam.dx.toFixed(1)}px, \${cam.dy.toFixed(1)}px, 0) scale(\${cam.scale.toFixed(4)})\`;
    }

    function createPaneCamera(targetViewport, targetImg) {
      let currentCam = { dx: 0, dy: 0, scale: 1 };
      let activeCamAnim = null;

      const readLiveCam = () => {
        try {
          const raw = window.getComputedStyle(targetImg).transform;
          if (raw && raw !== 'none' && typeof DOMMatrix === 'function') {
            const m = new DOMMatrix(raw);
            if (Number.isFinite(m.a) && m.a > 0) {
              return { dx: m.e, dy: m.f, scale: m.a };
            }
          }
        } catch (_) {}
        return { ...currentCam };
      };

      const clampCamForScale = (dx, dy, scale) => {
        const baseW = targetImg.offsetWidth || 640;
        const baseH = targetImg.offsetHeight || 360;
        const vpW = targetViewport.clientWidth || window.innerWidth;
        const vpH = targetViewport.clientHeight || 400;
        const maxDx = Math.max(0, (baseW * scale - vpW) / 2);
        const maxDy = Math.max(0, (baseH * scale - vpH) / 2);
        return {
          dx: Math.max(-maxDx, Math.min(maxDx, dx)),
          dy: Math.max(-maxDy, Math.min(maxDy, dy)),
          scale,
        };
      };

      const computeState = (beat, scaleOverride = null) => {
        const scale = Math.max(1, Number(scaleOverride ?? beat?.scale) || 1);
        if (scale <= 1.01) return { dx: 0, dy: 0, scale: 1 };
        const ox = Math.max(0, Math.min(100, Number(beat?.originX ?? 50))) / 100;
        const oy = Math.max(0, Math.min(100, Number(beat?.originY ?? 50))) / 100;
        const baseW = targetImg.offsetWidth || 640;
        const baseH = targetImg.offsetHeight || 360;
        const idealDx = (0.5 - ox) * baseW * scale;
        const idealDy = (0.5 - oy) * baseH * scale;
        return clampCamForScale(idealDx, idealDy, scale);
      };

      const glideTo = (target, { instant = false, pullingBack = false, durationOverride = null, easing = 'cubic-bezier(0.45, 0.05, 0.25, 1)', fromOverride = null } = {}) => {
        const prefersReduced =
          typeof window.matchMedia === 'function' &&
          window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        const from = fromOverride || (activeCamAnim ? readLiveCam() : { ...currentCam });

        if (activeCamAnim) {
          try { activeCamAnim.cancel(); } catch (_) {}
          activeCamAnim = null;
        }

        const samePos =
          !fromOverride &&
          Math.abs(target.dx - from.dx) < 0.8 &&
          Math.abs(target.dy - from.dy) < 0.8 &&
          Math.abs(target.scale - from.scale) < 0.008;

        if (instant || prefersReduced || samePos || typeof targetImg.animate !== 'function') {
          currentCam = { ...target };
          targetImg.style.transform = fmtCamTransform(target);
          return;
        }

        const span = Math.max(targetViewport.clientWidth || 800, targetViewport.clientHeight || 500, 500);
        const panFrac = Math.hypot(target.dx - from.dx, target.dy - from.dy) / span;
        const scaleDelta = Math.abs(target.scale - from.scale);

        const duration =
          durationOverride ||
          (pullingBack
            ? Math.round(Math.min(3400, Math.max(2400, 2200 + scaleDelta * 450 + panFrac * 500)))
            : Math.round(Math.min(3200, Math.max(1750, 1650 + panFrac * 1100 + scaleDelta * 550))));

        const keyframes = [{ transform: fmtCamTransform(from) }];
        if (!pullingBack && !durationOverride && from.scale > 1.55 && target.scale > 1.55 && panFrac > 0.36) {
          const midScale = Math.max(1.25, Math.min(from.scale, target.scale) * 0.84);
          const midCam = clampCamForScale((from.dx + target.dx) / 2, (from.dy + target.dy) / 2, midScale);
          keyframes.push({ transform: fmtCamTransform(midCam), offset: 0.5 });
        }
        keyframes.push({ transform: fmtCamTransform(target) });

        currentCam = { ...target };
        const anim = targetImg.animate(keyframes, { duration, easing, fill: 'forwards' });
        activeCamAnim = anim;
        anim.onfinish = () => {
          if (activeCamAnim !== anim) return;
          targetImg.style.transform = fmtCamTransform(target);
          try { anim.cancel(); } catch (_) {}
          activeCamAnim = null;
        };
      };

      const driftTo = (beat) => {
        const stillEstablish = beat.id === 'b0' || (Number(beat.scale || 1) <= 1.01 && !beat.driftScale);
        if (stillEstablish) {
          glideTo({ dx: 0, dy: 0, scale: 1 }, { instant: true });
          return;
        }
        const startCam = computeState(beat, 1.02);
        const targetScale = Number(beat.driftScale) > 1.02 ? Number(beat.driftScale) : (Number(beat.scale) > 1.04 ? Number(beat.scale) : 1.13);
        const endCam = computeState(beat, targetScale);
        const durMs = Math.max(8000, Math.round((Number(beat.durSec) || 13) * 1000));
        targetImg.style.transform = fmtCamTransform(startCam);
        glideTo(endCam, {
          fromOverride: startCam,
          durationOverride: durMs,
          easing: 'cubic-bezier(0.25, 0.1, 0.25, 1)',
        });
      };

      const cancel = () => {
        if (activeCamAnim) {
          try { activeCamAnim.cancel(); } catch (_) {}
          activeCamAnim = null;
        }
      };

      const freezeAtLive = () => {
        const live = readLiveCam();
        cancel();
        currentCam = live;
        targetImg.style.transform = fmtCamTransform(live);
      };

      const pause = () => {
        if (activeCamAnim && activeCamAnim.playState === 'running') {
          try { activeCamAnim.pause(); } catch (_) {}
        }
      };

      const resume = () => {
        if (activeCamAnim && activeCamAnim.playState === 'paused') {
          try { activeCamAnim.play(); } catch (_) {}
        }
      };

      const isAnimating = () => Boolean(activeCamAnim);

      return { computeState, glideTo, driftTo, cancel, freezeAtLive, pause, resume, isAnimating };
    }

    const camA = createPaneCamera(photoStage, photoFgA);
    const camB = createPaneCamera(photoStage, photoFgB);
    const photoTriptych = document.getElementById('photo-triptych');
    const TRI_TONES = {
      red: ['#ef4444', '#fca5a5'],
      gold: ['#f59e0b', '#fbbf24'],
      green: ['#10b981', '#6ee7b7'],
      blue: ['#38bdf8', '#7dd3fc'],
      indigo: ['#6366f1', '#a5b4fc'],
    };
    let activeLayer = 'a';
    let currentImageSrc = TOUR_DATA.beats[0]?.image || '';
    let activePhotoVariant = 'main';
    let swapToken = 0;

    function getActiveImg() { return activeLayer === 'a' ? photoFgA : photoFgB; }
    function getActiveCam() { return activeLayer === 'a' ? camA : camB; }

    function autoFitLeftPanel() {
      const stack = tvCanvas.querySelector('.sg-stack');
      if (!stack) return;
      stack.style.transform = '';
      const availH = tvCanvas.clientHeight;
      if (!availH) return;
      const naturalH = stack.scrollHeight;
      if (naturalH > availH - 4) {
        const sc = Math.max(0.76, (availH - 6) / naturalH);
        stack.style.transform = \`scale(\${sc.toFixed(4)})\`;
      }
    }

    function syncPhotoHeaderAndCap(beat, useMid = false) {
      const cap = useMid ? (beat.midCaption || beat.caption || '') : (beat.caption || '');
      const tag = useMid
        ? (beat.midSourceTag || beat.sourceTag || 'Historical Source')
        : (beat.sourceTag || (beat.image === TOUR_DATA.coverImage ? (TOUR_DATA.coverSourceLabel || 'Source A') : 'Historical Source'));
      const meta = useMid ? (beat.midSourceMeta || beat.sourceMeta || beat.label || '') : (beat.sourceMeta || beat.label || '');
      photoCap.textContent = cap;
      if (photoSourceTag) photoSourceTag.textContent = tag;
      if (photoSourceMeta) {
        const licMatch = meta.match(/\\s*·\\s*((?:Wellcome Collection\\s*·\\s*)?CC\\s*BY(?:-SA)?(?:\\s*[\\d.]+)?)$/i);
        if (licMatch) {
          const mainPart = meta.slice(0, licMatch.index);
          photoSourceMeta.innerHTML = '<span class="ps-meta-txt"></span><span class="ps-lic"></span>';
          photoSourceMeta.firstChild.textContent = mainPart;
          photoSourceMeta.lastChild.textContent = '· ' + licMatch[1];
        } else {
          photoSourceMeta.innerHTML = '<span class="ps-meta-txt"></span>';
          photoSourceMeta.firstChild.textContent = meta;
        }
      }
    }

    function renderTriptych(beat) {
      if (!photoTriptych) return;
      if (Array.isArray(beat.compareImages) && beat.compareImages.length) {
        photoTriptych.innerHTML = beat.compareImages
          .slice(0, 3)
          .map((ci) => {
            const pair = TRI_TONES[String(ci.tone || 'blue').toLowerCase()] || TRI_TONES.blue;
            const imgStyle = [
              ci.fit ? \`object-fit:\${ci.fit}\` : '',
              ci.pos ? \`object-position:\${ci.pos}\` : '',
            ].filter(Boolean).join(';');
            return \`<div class="triptych-pane" style="border-color:\${pair[0]};">
              <div class="triptych-head">
                <span class="triptych-label" style="color:\${pair[1]};">\${ci.label || ''}</span>
                \${ci.sub ? \`<span class="triptych-sub">\${ci.sub}</span>\` : ''}
              </div>
              <div class="triptych-img-wrap">
                <img src="\${ci.src}" alt="\${ci.label || ''}"\${imgStyle ? \` style="\${imgStyle}"\` : ''} />
              </div>
            </div>\`;
          })
          .join('');
        photoTriptych.classList.add('is-visible');
        photoTriptych.removeAttribute('aria-hidden');
        const capPill = photoCap ? photoCap.closest('.photo-caption-pill') : null;
        if (capPill) capPill.style.display = 'none';
        else if (photoCap) photoCap.style.display = 'none';
      } else {
        photoTriptych.classList.remove('is-visible');
        photoTriptych.setAttribute('aria-hidden', 'true');
        const capPill = photoCap ? photoCap.closest('.photo-caption-pill') : null;
        if (capPill) capPill.style.display = '';
        else if (photoCap) photoCap.style.display = '';
      }
    }

    function transitionPhotoTo(imgSrc, beat, opts = {}) {
      const instant = Boolean(opts.instant);
      const pullingBack = Boolean(opts.pullingBack);
      const camCfg = opts.isMidSwap
        ? { ...beat, id: 'mid', originX: 50, originY: 50, scale: 1.08, driftScale: 1.12, durSec: Math.max(8, (beat.durSec || 18) * (1 - Number(beat.midAtFrac ?? 0.58))) }
        : beat;

      if (currentImageSrc === imgSrc) {
        const curCam = getActiveCam();
        if (camCfg.driftScale && Number(camCfg.driftScale) > 1.02 && Number(camCfg.scale || 1) <= 1.15 && !pullingBack && !instant) {
          curCam.driftTo(camCfg);
        } else {
          curCam.glideTo(curCam.computeState(camCfg), { instant, pullingBack });
        }
        return;
      }

      const myToken = ++swapToken;
      const nextLayer = activeLayer === 'a' ? 'b' : 'a';
      const nextImg = nextLayer === 'a' ? photoFgA : photoFgB;
      const prevImg = nextLayer === 'a' ? photoFgB : photoFgA;
      const nextCam = nextLayer === 'a' ? camA : camB;
      const prevCam = nextLayer === 'a' ? camB : camA;

      nextImg.src = imgSrc;
      nextImg.alt = opts.isMidSwap ? (beat.midCaption || beat.caption || '') : (beat.caption || '');
      photoBlur.src = imgSrc;

      const commitCrossfade = () => {
        if (swapToken !== myToken) return;
        prevCam.freezeAtLive();
        nextCam.cancel();
        const startScale = camCfg.id === 'b0' || (Number(camCfg.scale || 1) <= 1.01 && !camCfg.driftScale) ? 1 : 1.02;
        nextCam.glideTo({ dx: 0, dy: 0, scale: startScale }, { instant: true });

        activeLayer = nextLayer;
        currentImageSrc = imgSrc;
        nextImg.classList.add('is-active');
        nextImg.removeAttribute('aria-hidden');
        prevImg.classList.remove('is-active');
        prevImg.setAttribute('aria-hidden', 'true');

        requestAnimationFrame(() => {
          if (swapToken !== myToken) return;
          if (instant) {
            nextCam.glideTo(nextCam.computeState(camCfg), { instant: true });
          } else {
            nextCam.driftTo(camCfg);
          }
        });
      };

      if (typeof nextImg.decode === 'function') {
        nextImg.decode().then(commitCrossfade, commitCrossfade);
      } else if (nextImg.complete) {
        commitCrossfade();
      } else {
        nextImg.onload = commitCrossfade;
      }
    }

    function renderRollingCaption(beatIdx, currentTime = 0) {
      if (!TOUR_DATA.beats[beatIdx]) return;
      const beat = TOUR_DATA.beats[beatIdx];
      const nextBeat = TOUR_DATA.beats[beatIdx + 1];
      const nextStart = nextBeat ? nextBeat.startSec : audio.duration || TOUR_DATA.durationSec;
      const chunkText = pickRollingChunkForTime(beat, nextStart, currentTime, audio.duration || TOUR_DATA.durationSec);
      const sig = \`\${beatIdx}|\${chunkText}\`;
      if (sig === lastRenderedChunk) return;
      lastRenderedChunk = sig;
      const isB = beat.voiceKey === 'male_historian';
      subEl.innerHTML = \`<span class="hrh-speaker-tag \${isB ? 'hrh-speaker-b' : 'hrh-speaker-a'}">● \${beat.speaker}</span> \${chunkText}\`;
    }

    function updateTopStepReveal(beatIdx, currentTime = 0) {
      if (!TOUR_DATA.beats[beatIdx]) return;
      const beat = TOUR_DATA.beats[beatIdx];
      const prog = (currentTime - beat.startSec) / Math.max(1, beat.durSec);
      const gType = TOP_GRAPHICS[currentGraphicIdx]?.type || 'pair';
      const isLastBeat = beatIdx >= TOUR_DATA.beats.length - 1;
      const isEstablishing = beat.id === 'b0';
      tvCanvas.querySelectorAll('.k-step-reveal').forEach((el) => {
        const part = Number(el.dataset.part || 0);
        if (isLastBeat) {
          el.classList.add('is-lit');
        } else if (gType === 'verdict3') {
          el.classList.toggle('is-lit', part === 0);
        } else if (isEstablishing) {
          el.classList.toggle('is-lit', part === 0);
        } else {
          el.classList.toggle('is-lit', part === 0 || prog >= 0.34);
        }
      });
    }

    function applyBeat(idx, currentTime = 0, opts = {}) {
      if (!TOUR_DATA.beats[idx]) return;
      const beat = TOUR_DATA.beats[idx];
      const instant = Boolean(opts.instant);
      const pullingBack = Boolean(beat.isPullBack) || (currentBeatIdx > 0 && (Number(beat.scale) || 1) <= 1.04);
      currentBeatIdx = idx;

      const graphicIdx = Math.min(Number(beat.graphicIdx ?? idx), TOP_GRAPHICS.length - 1);
      if (graphicIdx !== currentGraphicIdx) {
        currentGraphicIdx = graphicIdx;
        const topCfg = TOP_GRAPHICS[graphicIdx] || TOP_GRAPHICS[0];
        kBadge.textContent = topCfg.badge;
        kDate.textContent = topCfg.date;
        tvCanvas.innerHTML = topCfg.html;
        autoFitLeftPanel();
      }
      updateTopStepReveal(idx, currentTime);

      renderTriptych(beat);
      const prog = (currentTime - beat.startSec) / Math.max(1, beat.durSec);
      const wantMid = Boolean(beat.midImage) && prog >= Number(beat.midAtFrac ?? 0.58);
      activePhotoVariant = wantMid ? 'mid' : 'main';
      syncPhotoHeaderAndCap(beat, wantMid);
      if (!(Array.isArray(beat.compareImages) && beat.compareImages.length)) {
        transitionPhotoTo(wantMid ? beat.midImage : beat.image, beat, { instant, pullingBack, isMidSwap: wantMid });
      }

      renderRollingCaption(idx, currentTime || beat.startSec);
      Array.from(dotsWrap.children).forEach((d, i) => d.classList.toggle('is-active', i === idx));
      endChoices.classList.toggle('is-visible', idx >= TOUR_DATA.beats.length - 2);
    }

    if (typeof ResizeObserver === 'function' && photoStage) {
      let lastStageW = photoStage.clientWidth;
      let lastStageH = photoStage.clientHeight;
      const stageResizeObserver = new ResizeObserver(() => {
        autoFitLeftPanel();
        const nextW = photoStage.clientWidth;
        const nextH = photoStage.clientHeight;
        if (Math.abs(nextW - lastStageW) < 2 && Math.abs(nextH - lastStageH) < 2) return;
        lastStageW = nextW;
        lastStageH = nextH;
        const beat = TOUR_DATA.beats[currentBeatIdx];
        const curCam = getActiveCam();
        if (beat && !curCam.isAnimating()) {
          curCam.glideTo(curCam.computeState(beat), { instant: true });
        }
      });
      stageResizeObserver.observe(photoStage);
    }

    function syncPlayUi() {
      const playing = !audio.paused && !audio.ended;
      const dur = audio.duration || TOUR_DATA.durationSec || 160;
      if (playing) {
        playLbl.textContent = \`⏸ \${fmtMmSs(audio.currentTime)} / \${fmtMmSs(dur)}\`;
      } else {
        playLbl.textContent = audio.ended ? '↻ Replay' : audio.currentTime > 0 ? '▶ Resume' : \`▶ Play (\${fmtMmSs(dur)})\`;
      }
    }

    function escAttr(s) {
      return String(s || '').replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    }
    dotsWrap.innerHTML = TOUR_DATA.beats
      .map((b, i) => {
        const lbl = escAttr(b.label || \`Beat \${i + 1} of \${TOUR_DATA.beats.length}\`);
        return \`<button type="button" class="hrh-beat-dot \${i === 0 ? 'is-active' : ''}" title="\${lbl}" aria-label="\${lbl}" onclick="jumpToBeat(\${i})"></button>\`;
      })
      .join('');
    TOUR_DATA.beats.forEach((b) => {
      const im = new Image(); im.src = b.image;
      if (b.midImage) { const mim = new Image(); mim.src = b.midImage; }
      if (Array.isArray(b.compareImages)) {
        b.compareImages.forEach((ci) => { const cim = new Image(); cim.src = ci.src; });
      }
    });
    syncPlayUi();

    function startStory() {
      document.body.dataset.view = 'story';
      audio.currentTime = 0;
      currentBeatIdx = -1;
      currentGraphicIdx = -1;
      lastRenderedChunk = '';
      applyBeat(0, 0);
      audio.playbackRate = SPEEDS[speedIdx];
      audio.play().catch(() => {});
    }

    function startOrToggle() {
      if (audio.paused) {
        if (audio.ended || audio.currentTime === 0) {
          startStory();
          return;
        }
        audio.playbackRate = SPEEDS[speedIdx];
        audio.play().catch(() => {});
      } else {
        audio.pause();
      }
    }

    function jumpToBeat(idx, opts = {}) {
      if (!TOUR_DATA.beats[idx]) return;
      const b = TOUR_DATA.beats[idx];
      audio.currentTime = b.startSec;
      lastRenderedChunk = '';
      applyBeat(idx, b.startSec, opts);
      if (audio.paused && !opts.instant) {
        audio.playbackRate = SPEEDS[speedIdx];
        audio.play().catch(() => {});
      }
    }

    audio.addEventListener('timeupdate', () => {
      if (audio.paused && audio.currentTime === 0) return;
      let target = 0;
      for (let i = TOUR_DATA.beats.length - 1; i >= 0; i--) {
        if (audio.currentTime >= TOUR_DATA.beats[i].startSec) {
          target = i;
          break;
        }
      }
      if (target !== currentBeatIdx) {
        applyBeat(target, audio.currentTime);
      } else {
        const curBeat = TOUR_DATA.beats[currentBeatIdx];
        if (curBeat?.midImage) {
          const prog = (audio.currentTime - curBeat.startSec) / Math.max(1, curBeat.durSec);
          const wantMid = prog >= Number(curBeat.midAtFrac ?? 0.58);
          const nextVar = wantMid ? 'mid' : 'main';
          if (nextVar !== activePhotoVariant) {
            activePhotoVariant = nextVar;
            syncPhotoHeaderAndCap(curBeat, wantMid);
            transitionPhotoTo(wantMid ? curBeat.midImage : curBeat.image, curBeat, { isMidSwap: wantMid });
          }
        }
        if (!audio.paused) {
          renderRollingCaption(currentBeatIdx, audio.currentTime);
          updateTopStepReveal(currentBeatIdx, audio.currentTime);
        }
      }
      syncPlayUi();
    });

    audio.addEventListener('play', () => {
      syncPlayUi();
      getActiveCam().resume();
    });
    audio.addEventListener('pause', () => {
      syncPlayUi();
      getActiveCam().pause();
    });
    audio.addEventListener('ended', () => {
      syncPlayUi();
      getActiveCam().glideTo({ dx: 0, dy: 0, scale: 1 }, { pullingBack: true });
      endChoices.classList.add('is-visible');
    });

    function toggleCc() {
      ccEnabled = !ccEnabled;
      document.body.classList.toggle('cc-off', !ccEnabled);
      document.getElementById('btn-cc').classList.toggle('is-on', ccEnabled);
    }

    function cycleSpeed() {
      speedIdx = (speedIdx + 1) % SPEEDS.length;
      audio.playbackRate = SPEEDS[speedIdx];
      if ('preservesPitch' in audio) audio.preservesPitch = true;
      document.getElementById('btn-speed').textContent = \`\${SPEEDS[speedIdx]}×\`;
    }

    function toggleLoupe() {
      loupeOn = !loupeOn;
      document.getElementById('btn-loupe').classList.toggle('is-on', loupeOn);
      if (!loupeOn) loupeEl.style.display = 'none';
    }

    photoStage.addEventListener('mousemove', (e) => {
      if (!loupeOn) return;
      const activeImg = getActiveImg();
      const rect = activeImg.getBoundingClientRect();
      if (e.clientX < rect.left || e.clientX > rect.right || e.clientY < rect.top || e.clientY > rect.bottom) {
        loupeEl.style.display = 'none';
        return;
      }
      const zoom = 2.6;
      const relX = (e.clientX - rect.left) / rect.width;
      const relY = (e.clientY - rect.top) / rect.height;
      loupeEl.style.display = 'block';
      loupeEl.style.left = \`\${e.clientX - 90}px\`;
      loupeEl.style.top = \`\${e.clientY - 90}px\`;
      loupeEl.style.backgroundImage = \`url('\${activeImg.src}')\`;
      loupeEl.style.backgroundSize = \`\${rect.width * zoom}px \${rect.height * zoom}px\`;
      loupeEl.style.backgroundPosition = \`\${-(relX * rect.width * zoom - 90)}px \${-(relY * rect.height * zoom - 90)}px\`;
    });

    function switchView(view, enableBlanks) {
      if (view !== 'story') audio.pause();
      document.body.dataset.view = view;
      if (view === 'story' && currentBeatIdx < 0) applyBeat(0, 0);
      if (view === 'sheet') {
        fitMat();
        if (enableBlanks && !blanksOn) toggleMatBlanks();
      }
    }

    function stopAllAudio() {
      audio.pause();
      audio.currentTime = 0;
    }
    window.stopAllAudio = stopAllAudio;
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.getRegistration().then((r) => { if (r) r.update(); }).catch(() => {});
    }

    window.addEventListener('beforeunload', stopAllAudio);
    window.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        const qm = document.getElementById('qc-modal');
        if (qm && qm.classList.contains('is-open')) { closeQuickCheck(); return; }
      }
      if (document.body.dataset.view !== 'story') return;
      if (e.key === ' ') { e.preventDefault(); startOrToggle(); }
      else if (e.key === 'ArrowRight') jumpToBeat(Math.min(TOUR_DATA.beats.length - 1, currentBeatIdx + 1));
      else if (e.key === 'ArrowLeft') jumpToBeat(Math.max(0, currentBeatIdx - 1));
      else if (e.key.toLowerCase() === 'c') toggleCc();
    });

    let blanksOn = false;
    function makeCue(str) {
      const KEEP = new Set(['of', 'in', 'to', 'on', 'at', 'by', 'as', 'the', 'and', 'for', 'or', 'v.']);
      return str.trim().split(/\\s+/).map((w) => {
        const m = w.match(/^([^A-Za-z0-9]*)([A-Za-z0-9][A-Za-z0-9'’.,%+-]*?)([^A-Za-z0-9%]*)$/);
        if (!m) return w;
        const [, pre, core, post] = m;
        if (KEEP.has(core.toLowerCase()) || (core.length <= 2 && !/^\\d+$/.test(core))) return w;
        return pre + core[0] + '•••' + post;
      }).join(' ');
    }
    function toggleMatBlanks(forceState) {
      blanksOn = typeof forceState === 'boolean' ? forceState : !blanksOn;
      document.body.classList.toggle('qs-blanks-active', blanksOn);
      document.getElementById('btn-mat-blanks').textContent = blanksOn ? '👁 Show Answers' : '🧠 Fill the Blanks';
      document.querySelectorAll('#mat-grid .m-body strong').forEach((el) => {
        if (!el.dataset.orig) el.dataset.orig = el.textContent;
        if (blanksOn) {
          el.classList.add('qs-blank'); el.classList.remove('is-rev');
          el.textContent = makeCue(el.dataset.orig);
        } else {
          el.classList.remove('qs-blank', 'is-rev');
          el.textContent = el.dataset.orig;
        }
      });
    }
    window.setQuickStoryTestMe = (enabled) => {
      if (enabled) switchView('sheet', true);
      else toggleMatBlanks(false);
    };
    document.addEventListener('click', (e) => {
      const b = e.target.closest('.qs-blank');
      if (!b) return;
      e.stopPropagation();
      const rev = b.classList.toggle('is-rev');
      b.textContent = rev ? b.dataset.orig : makeCue(b.dataset.orig);
    }, true);

    let qcI = 0, qcS = 0;
    function openQuickCheck() {
      if (!QC.length) return;
      audio.pause();
      qcI = 0; qcS = 0; renderQc();
      document.getElementById('qc-modal').classList.add('is-open');
    }
    function closeQuickCheck() { document.getElementById('qc-modal').classList.remove('is-open'); }
    function renderQc() {
      const item = QC[qcI];
      document.getElementById('qc-hdr-title').textContent = \`⚡ Question \${qcI + 1} of \${QC.length}\`;
      document.getElementById('qc-q').textContent = item.q;
      document.getElementById('qc-score').textContent = \`Score: \${qcS} / \${QC.length}\`;
      const fb = document.getElementById('qc-fb'); fb.className = 'qc-fb'; fb.textContent = '';
      const nxt = document.getElementById('qc-next'); nxt.style.display = 'none';
      const box = document.getElementById('qc-opts'); box.innerHTML = '';
      item.opts.forEach((txt, i) => {
        const b = document.createElement('button');
        b.type = 'button'; b.className = 'qc-opt'; b.textContent = txt;
        b.onclick = () => {
          box.querySelectorAll('.qc-opt').forEach((ob, oi) => {
            ob.disabled = true;
            if (oi === item.ans) ob.classList.add('right');
            else if (oi === i) ob.classList.add('wrong');
          });
          if (i === item.ans) qcS++;
          document.getElementById('qc-score').textContent = \`Score: \${qcS} / \${QC.length}\`;
          fb.textContent = item.fb; fb.className = 'qc-fb show';
          nxt.style.display = 'inline-flex';
          nxt.textContent = qcI < QC.length - 1 ? 'Next →' : 'Done ✓';
        };
        box.appendChild(b);
      });
    }
    function nextQc() {
      if (qcI < QC.length - 1) { qcI++; renderQc(); }
      else closeQuickCheck();
    }
  </script>
</body>
</html>
`;
}

module.exports = { renderCinemaQuickStoryHtml };
