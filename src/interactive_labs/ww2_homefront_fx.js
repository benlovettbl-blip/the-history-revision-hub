/**
 * WW2 Home Front Lightweight Feedback & Dignified VE Day Transition Controller
 * Zero idle CPU/GPU background loops, zero celebratory confetti on Tier 2 warfare/VE Day screens.
 */

export function mountWw2HomeFrontFX(hostEl, preset = 'cover') {
  if (!hostEl || typeof document === 'undefined') {
    return { burst() {}, destroy() {} };
  }

  // Tier 2 Ethics (SKILL.md §2): VE Day ("Joy Mixed with Sorrow") uses a calm,
  // dignified warm fade with zero confetti or arcade spark bursts.
  if (preset === 'veday_banner') {
    const wash = document.createElement('div');
    wash.className = 'ww2-veday-calm-wash';
    wash.setAttribute('aria-hidden', 'true');
    wash.style.cssText =
      'position:absolute;inset:0;pointer-events:none;z-index:3;opacity:0;transition:opacity 0.9s ease;background:radial-gradient(circle at 75% 45%, rgba(254,243,199,0.14) 0%, rgba(15,23,42,0) 68%);';
    hostEl.appendChild(wash);
    requestAnimationFrame(() => {
      if (wash.isConnected) wash.style.opacity = '1';
    });
    return {
      burst() {},
      destroy() {
        wash.remove();
      },
    };
  }

  const canvas = document.createElement('canvas');
  canvas.className = 'ww2-fx-canvas';
  canvas.setAttribute('aria-hidden', 'true');
  canvas.style.cssText =
    'position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:4;';
  hostEl.appendChild(canvas);

  const ctx = canvas.getContext('2d');
  let rafId = null;
  let particles = [];

  function syncSize() {
    const r = hostEl.getBoundingClientRect();
    canvas.width = Math.max(320, Math.min(800, Math.round(r.width || 640)));
    canvas.height = Math.max(120, Math.min(450, Math.round(r.height || 360)));
  }
  syncSize();

  function step() {
    if (!canvas.isConnected || !ctx) {
      rafId = null;
      return;
    }
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    particles = particles.filter((p) => p.alpha > 0.04);
    for (const p of particles) {
      p.x += p.vx;
      p.y += p.vy;
      p.vy += 0.06;
      p.alpha *= 0.93;
      ctx.globalAlpha = Math.max(0, p.alpha);
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
    if (particles.length > 0) {
      rafId = requestAnimationFrame(step);
    } else {
      rafId = null;
    }
  }

  function burst(xPct = 50, yPct = 50, kind = 'gold') {
    if (kind === 'bunting' || kind === 'veday') return;
    syncSize();
    const cx = (xPct / 100) * canvas.width;
    const cy = (yPct / 100) * canvas.height;
    const palette =
      kind === 'green' ? ['#86efac', '#4ade80', '#fde68a'] : ['#fde047', '#f59e0b', '#fef3c7'];

    for (let i = 0; i < 10; i++) {
      const ang = (Math.PI * 2 * i) / 10 + Math.random() * 0.25;
      const spd = 1.0 + Math.random() * 1.8;
      particles.push({
        x: cx,
        y: cy,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 0.6,
        r: 2.0 + Math.random() * 1.8,
        alpha: 0.78,
        color: palette[i % palette.length],
      });
    }
    if (!rafId) rafId = requestAnimationFrame(step);
  }

  return {
    burst,
    destroy() {
      if (rafId) cancelAnimationFrame(rafId);
      rafId = null;
      particles = [];
      canvas.remove();
    },
  };
}
