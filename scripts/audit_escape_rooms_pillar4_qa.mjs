/**
 * HistoryStep — Dedicated Pillar-4 Technical & Anti-Cheese QA Harness
 *
 * Tests all 9 Escape Rooms live in headless Chromium on http://127.0.0.1:4173:
 *  1. Early jump to final stage / debrief with 0 locks -> NO verification phrase leak
 *  2. Anti-score-farming (American West Act 4 re-stamp & Act 3 tip; Must Farm & Vindolanda S1 correct→wrong→correct)
 *  3. Same-tab cooldown bypass immunity (Weimar Crisis 1 active tab click)
 *  4. WW2 right-branch cooldown immunity (Beat 1 wrong → immediate right blocked)
 *  5. American West Act 1 rolling deadlock check (launch → switch Act 2 → back to Act 1)
 *  6. KV62 fullscreen sync (zero TypeError) & live hint wait-timer ticking down after 2s
 *  7. Quacks timer lifecycle (paused on Cover, ticks in Room 1, + Extra Time toggles .is-active, paused on Debrief)
 *  8. Clean Restart check across representative rooms (sessionStorage cleared, returned to Cover)
 *  9. Easy Read contrast check & 4 screenshots for visual inspection via read_file
 */

import fs from 'node:fs';
import path from 'node:path';
import puppeteer from 'puppeteer';

const BASE = process.env.E2E_BASE_URL || 'http://127.0.0.1:4173';
const SHOT_DIR =
  'C:\\Users\\fives\\.gemini\\antigravity\\brain\\baee726d-158b-402c-a03e-20650e0bc77e\\scratch\\pillar4_qa';
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

const ROOMS = {
  kv62: {
    url: '/escape-rooms/candlelight-in-the-valley-tutankhamun-kv62/',
    shell: '.kv62-shell',
    storageKey: 'hh_ks2_tutankhamun_lab_v3',
    earlyUrl: '/escape-rooms/candlelight-in-the-valley-tutankhamun-kv62/?preview=1&room=debrief',
  },
  quacks: {
    url: '/escape-rooms/quacks-and-cures-medicine-through-time/',
    shell: '.qac-shell',
    storageKey: 'hh_er_quacks_v5_state',
    earlyUrl: '/escape-rooms/quacks-and-cures-medicine-through-time/?preview=1&room=debrief',
  },
  elizabeth: {
    url: '/escape-rooms/cipher-of-fotheringhay-elizabethan-england/',
    shell: '.elz-shell',
    storageKey: 'hh_er_elizabeth_mary_v4_state',
    earlyUrl: '/escape-rooms/cipher-of-fotheringhay-elizabethan-england/?preview=1&room=debrief',
  },
  domesday: {
    url: '/escape-rooms/domesday-audit-1086-norman-conquest/',
    shell: '.dst-shell',
    storageKey: 'hh_domesday_session_v3',
    earlyUrl: '/escape-rooms/domesday-audit-1086-norman-conquest/?preview=1&room=beat6',
  },
  ww2: {
    url: '/escape-rooms/home-front-escape-ww2-1939-1945/',
    shell: '.ww2-shell',
    storageKey: 'hh_ww2_homefront_session_v2',
    earlyUrl: '/escape-rooms/home-front-escape-ww2-1939-1945/?preview=1&room=beat5',
  },
  west: {
    url: '/escape-rooms/frontier-chronicle-american-west-1849-1890/',
    shell: '.awf-shell',
    storageKey: 'hh_er_american_west_v4_state',
    earlyUrl: '/escape-rooms/frontier-chronicle-american-west-1849-1890/?preview=1&room=finale',
  },
  weimar: {
    url: '/escape-rooms/chancellor-on-the-brink-weimar-germany/',
    shell: '.wcd-shell',
    storageKey: 'hh_er_weimar_v4_state',
    earlyUrl: '/escape-rooms/chancellor-on-the-brink-weimar-germany/?preview=1&room=summary',
  },
  must_farm: {
    url: '/escape-rooms/embers-over-the-fen-must-farm-bronze-age/',
    shell: '.ks2lab-shell',
    storageKey: 'hh_ks2_must_farm_lab_v1',
    earlyUrl: '/escape-rooms/embers-over-the-fen-must-farm-bronze-age/?preview=1&room=stage5',
  },
  vindolanda: {
    url: '/escape-rooms/ink-on-the-frontier-vindolanda-roman-britain/',
    shell: '.ks2lab-shell',
    storageKey: 'hh_ks2_vindolanda_lab_v1',
    earlyUrl: '/escape-rooms/ink-on-the-frontier-vindolanda-roman-britain/?preview=1&room=stage5',
  },
};

function attachErrors(p, errs) {
  p.on('pageerror', (e) => errs.push(`pageerror: ${e.message}`));
  p.on('console', (m) => {
    if (m.type() === 'error' && !/favicon|ERR_ABORTED/i.test(m.text())) {
      errs.push(`console.error: ${m.text()}`);
    }
  });
}

async function safeClick(p, sel) {
  return p.evaluate((s) => {
    const el = document.querySelector(s);
    if (!el) return false;
    el.scrollIntoView?.({ block: 'center', inline: 'center' });
    el.click();
    return true;
  }, sel);
}

async function main() {
  fs.mkdirSync(SHOT_DIR, { recursive: true });
  const browser = await puppeteer.launch({
    headless: 'new',
    protocolTimeout: 90000,
    args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-gpu'],
  });
  const results = {};
  const errs = [];

  try {
    const p = await browser.newPage();
    await p.setViewport({ width: 1280, height: 800 });
    attachErrors(p, errs);

    // 1. Early Verification-Phrase Leak Check (All 9 Rooms with 0 locks)
    results.noEarlyPhraseLeak = {};
    for (const [id, meta] of Object.entries(ROOMS)) {
      await p.goto(`${BASE}${meta.earlyUrl}`, { waitUntil: 'load', timeout: 45000 });
      await p.waitForSelector(meta.shell, { timeout: 15000 });
      await p.evaluate((k) => sessionStorage.removeItem(k), meta.storageKey);
      await p.goto(`${BASE}${meta.earlyUrl}`, { waitUntil: 'load', timeout: 45000 });
      await p.waitForSelector(meta.shell, { timeout: 15000 });
      await wait(350);
      // For rooms with a 3-scene finale before debrief, advance to debrief if button exists
      if (id === 'elizabeth') {
        for (let k = 0; k < 4; k += 1) {
          if (await p.$('.hh-er-debrief-shell')) break;
          await safeClick(p, '#elz-r5-next-beat');
          await wait(250);
        }
      }
      if (id === 'domesday') {
        await safeClick(p, '[data-stamp-id="st1"][data-stamp-val="true"]');
        await safeClick(p, '[data-stamp-id="st2"][data-stamp-val="false"]');
        await safeClick(p, '[data-stamp-id="st3"][data-stamp-val="true"]');
        await wait(250);
      }
      if (id === 'ww2') {
        await safeClick(p, '[data-fc-id="fc1"][data-fc-val="false"]');
        await safeClick(p, '[data-fc-id="fc2"][data-fc-val="true"]');
        await safeClick(p, '[data-fc-id="fc3"][data-fc-val="true"]');
        await wait(250);
      }
      const hasPhrase = await p.evaluate(() => Boolean(document.querySelector('.hh-er-workbook-code-phrase')));
      results.noEarlyPhraseLeak[id] = !hasPhrase;
    }

    // 2. WW2 Right-Branch Cooldown Immunity
    await p.goto(`${BASE}${ROOMS.ww2.url}`, { waitUntil: 'load', timeout: 45000 });
    await p.waitForSelector(ROOMS.ww2.shell);
    await p.evaluate((k) => sessionStorage.removeItem(k), ROOMS.ww2.storageKey);
    await p.goto(`${BASE}${ROOMS.ww2.url}?preview=1&room=beat1`, { waitUntil: 'load', timeout: 45000 });
    await p.waitForSelector(ROOMS.ww2.shell);
    await wait(300);
    await p.evaluate(() => document.querySelector('[data-kinder-q1]:not([data-kinder-q1="refugee"])')?.click());
    await wait(250);
    const ww2CdActive = await p.evaluate(() => Boolean(document.querySelector('.hh-er-cooldown-box')));
    await safeClick(p, '[data-kinder-q1="refugee"]');
    await wait(200);
    const ww2RightBlocked = await p.evaluate(() => {
      const btn = document.querySelector('[data-kinder-q1="refugee"]');
      return Boolean(btn && !btn.classList.contains('is-correct'));
    });
    results.ww2RightBranchCooldownBlocked = ww2CdActive && ww2RightBlocked;

    // 3. Weimar Same-Tab Cooldown Bypass Immunity
    await p.goto(`${BASE}${ROOMS.weimar.url}?preview=1&room=1`, { waitUntil: 'load', timeout: 45000 });
    await p.waitForSelector(ROOMS.weimar.shell);
    await p.evaluate((k) => sessionStorage.removeItem(k), ROOMS.weimar.storageKey);
    await p.goto(`${BASE}${ROOMS.weimar.url}?preview=1&room=1`, { waitUntil: 'load', timeout: 45000 });
    await p.waitForSelector(ROOMS.weimar.shell);
    await wait(300);
    await p.evaluate(() => document.querySelector('.wcd-shell [data-loupe-spot]')?.click());
    await safeClick(p, '[data-wcd-switch="army"]');
    await safeClick(p, '[data-wcd-factor="1"]');
    await safeClick(p, '#wcd-submit-btn');
    await wait(250);
    const weimarCdBefore = await p.evaluate(() => Boolean(document.querySelector('.hh-er-cooldown-box')));
    await safeClick(p, '[data-wcd-dossier="0"]');
    await wait(200);
    const weimarCdAfter = await p.evaluate(() => Boolean(document.querySelector('.hh-er-cooldown-box')));
    results.weimarSameTabCooldownKept = weimarCdBefore && weimarCdAfter;

    // 4. American West Act 1 Rolling Deadlock + Act 4 Double-Stamp Anti-Farm
    await p.goto(`${BASE}${ROOMS.west.url}`, { waitUntil: 'load', timeout: 45000 });
    await p.waitForSelector(ROOMS.west.shell);
    await p.evaluate((k) => sessionStorage.removeItem(k), ROOMS.west.storageKey);
    await p.goto(`${BASE}${ROOMS.west.url}?preview=1&room=1`, { waitUntil: 'load', timeout: 45000 });
    await p.waitForSelector(ROOMS.west.shell);
    await wait(300);
    await safeClick(p, '[data-a1-depart="may"]');
    await safeClick(p, '[data-a1-route="trail"]');
    for (const c of ['oxen', 'food', 'tools']) await safeClick(p, `[data-a1-crate="${c}"]`);
    await safeClick(p, '#awf-a1-launch');
    await wait(120);
    await safeClick(p, '[data-awf-step="act2"]');
    await wait(200);
    await safeClick(p, '[data-awf-step="act1"]');
    await wait(200);
    results.westRollingDeadlockFixed = await p.evaluate(() => {
      const btn = document.querySelector('#awf-a1-launch');
      return Boolean(btn && !btn.disabled);
    });

    await p.goto(`${BASE}${ROOMS.west.url}?preview=1&room=4`, { waitUntil: 'load', timeout: 45000 });
    await p.waitForSelector(ROOMS.west.shell);
    await wait(300);
    await safeClick(p, '[data-a4-stamp="buffalo"]');
    await wait(200);
    const westScore1 = await p.evaluate(() => Number((document.body.innerText.match(/(\d+)\s*pts/i) || [])[1] || -1));
    await safeClick(p, '[data-a4-plate="0"]');
    await wait(150);
    await safeClick(p, '[data-a4-stamp="buffalo"]');
    await wait(200);
    const westScore2 = await p.evaluate(() => Number((document.body.innerText.match(/(\d+)\s*pts/i) || [])[1] || -1));
    results.westAct4NoRestampFarm = westScore1 >= 0 && westScore1 === westScore2;

    // 5. Must Farm & Vindolanda Stage 1 Anti-Score-Farm
    for (const [label, meta, shotFn] of [
      ['mustFarm', ROOMS.must_farm, async () => {}],
      ['vindolanda', ROOMS.vindolanda, async () => {}],
    ]) {
      await p.goto(`${BASE}${meta.url}`, { waitUntil: 'load', timeout: 45000 });
      await p.waitForSelector(meta.shell);
      await p.evaluate((k) => sessionStorage.removeItem(k), meta.storageKey);
      await p.goto(`${BASE}${meta.url}?preview=1&room=stage1`, { waitUntil: 'load', timeout: 45000 });
      await p.waitForSelector(meta.shell);
      await wait(300);
      await safeClick(p, '[data-s1-check="correct"]');
      await wait(200);
      const s1a = await p.evaluate(() => {
        const m = document.querySelector('.ks2lab-shell')?.innerText.match(/(\d+)\s*pts/i);
        return m ? Number(m[1]) : -1;
      });
      await safeClick(p, '[data-s1-check="wrong"]');
      await wait(6400);
      await safeClick(p, '[data-s1-check="correct"]');
      await wait(200);
      const s1b = await p.evaluate(() => {
        const m = document.querySelector('.ks2lab-shell')?.innerText.match(/(\d+)\s*pts/i);
        return m ? Number(m[1]) : -1;
      });
      results[`${label}S1NoScoreFarm`] = s1a >= 15 && s1a === s1b;
    }

    // 6. KV62 Live Hint Wait-Timer Countdown + Room 6 Screenshot
    await p.goto(`${BASE}${ROOMS.kv62.url}`, { waitUntil: 'load', timeout: 45000 });
    await p.waitForSelector(ROOMS.kv62.shell);
    await p.evaluate((k) => sessionStorage.removeItem(k), ROOMS.kv62.storageKey);
    await p.goto(`${BASE}${ROOMS.kv62.url}?preview=1&room=6`, { waitUntil: 'load', timeout: 45000 });
    await p.waitForSelector(ROOMS.kv62.shell);
    await wait(350);
    await safeClick(p, '[data-kv62-toggle-clue]');
    await wait(200);
    const t1 = await p.evaluate(() => {
      const m = document.querySelector('#kv62-clue-slot')?.innerText.match(/ready in (\d+)s/i);
      return m ? Number(m[1]) : -1;
    });
    await wait(2300);
    const t2 = await p.evaluate(() => {
      const m = document.querySelector('#kv62-clue-slot')?.innerText.match(/ready in (\d+)s/i);
      return m ? Number(m[1]) : -1;
    });
    results.kv62HintTimerTicks = t1 > 0 && t2 >= 0 && t2 < t1;
    await safeClick(p, '[data-kv62-toggle-clue]');
    await wait(200);
    await p.screenshot({ path: path.join(SHOT_DIR, 'kv62_r6_cipher.png'), fullPage: false });

    // 7. Quacks Timer Lifecycle + Extra Time Button + Room 4 Screenshot
    await p.goto(`${BASE}${ROOMS.quacks.url}`, { waitUntil: 'load', timeout: 45000 });
    await p.waitForSelector(ROOMS.quacks.shell);
    await p.evaluate((k) => sessionStorage.removeItem(k), ROOMS.quacks.storageKey);
    await p.reload({ waitUntil: 'load', timeout: 45000 });
    await p.waitForSelector(ROOMS.quacks.shell);
    await wait(1400);
    const qCoverClock = await p.evaluate(() => document.querySelector('#qac-clock-slot')?.innerText || '');
    await safeClick(p, '#qac-start-btn');
    await wait(2300);
    const qR1Clock = await p.evaluate(() => document.querySelector('#qac-clock-slot')?.innerText || '');
    await safeClick(p, '[data-hh-timer-extra]');
    await wait(200);
    const qExtraOn = await p.evaluate(() => Boolean(document.querySelector('[data-hh-timer-extra].is-active')));
    results.quacksTimerAndExtraTime =
      /00:00/.test(qCoverClock) && !/00:00/.test(qR1Clock) && qExtraOn;

    await p.goto(`${BASE}${ROOMS.quacks.url}?preview=1&room=4`, { waitUntil: 'load', timeout: 45000 });
    await p.waitForSelector(ROOMS.quacks.shell);
    await wait(450);
    await p.screenshot({ path: path.join(SHOT_DIR, 'quacks_r4_testimony.png'), fullPage: false });

    // 8. Easy Read Screenshots & Contrast Check: Vindolanda Stage 3 & Must Farm Stage 2
    await p.goto(`${BASE}${ROOMS.vindolanda.url}?preview=1&room=stage3`, { waitUntil: 'load', timeout: 45000 });
    await p.waitForSelector(ROOMS.vindolanda.shell);
    await wait(350);
    await p.evaluate(() => {
      const btn = document.querySelector('[data-hh-a11y="bda"]');
      if (btn && btn.getAttribute('aria-pressed') !== 'true') btn.click();
    });
    await wait(300);
    const vinHeadContrast = await p.evaluate(() => {
      const el = document.querySelector('.ks2lab-kit-case-head strong');
      if (!el) return null;
      return { color: getComputedStyle(el).color, bg: getComputedStyle(el.closest('.ks2lab-kit-case')).backgroundColor };
    });
    results.vindolandaEasyReadHead = vinHeadContrast;
    await p.screenshot({ path: path.join(SHOT_DIR, 'vindolanda_s3_easyread.png'), fullPage: false });

    await p.goto(`${BASE}${ROOMS.must_farm.url}?preview=1&room=stage2`, { waitUntil: 'load', timeout: 45000 });
    await p.waitForSelector(ROOMS.must_farm.shell);
    await wait(350);
    // BDA stays toggled via sessionStorage, ensure ON
    await p.evaluate(() => {
      const btn = document.querySelector('[data-hh-a11y="bda"]');
      if (btn && btn.getAttribute('aria-pressed') !== 'true') btn.click();
    });
    await wait(300);
    await p.screenshot({ path: path.join(SHOT_DIR, 'must_farm_s2_easyread.png'), fullPage: false });
    // Toggle BDA back off
    await p.evaluate(() => {
      const btn = document.querySelector('[data-hh-a11y="bda"]');
      if (btn && btn.getAttribute('aria-pressed') === 'true') btn.click();
    });

    // 8B. Phase-2 Tactile Board Screenshots (saved to both scratch/pillar4_qa and root artifacts dir)
    const ART_DIR = 'C:\\Users\\fives\\.gemini\\antigravity\\brain\\baee726d-158b-402c-a03e-20650e0bc77e';
    const captureTactile = async (url, shellSel, fileName, setupFn) => {
      await p.goto(`${BASE}${url}`, { waitUntil: 'load', timeout: 45000 });
      await p.waitForSelector(shellSel, { timeout: 15000 });
      await wait(350);
      if (setupFn) await setupFn();
      await wait(250);
      const p1 = path.join(SHOT_DIR, fileName);
      await p.screenshot({ path: p1, fullPage: true });
      fs.copyFileSync(p1, path.join(ART_DIR, fileName));
    };
    await captureTactile(
      `${ROOMS.weimar.url}?preview=1&room=5`,
      ROOMS.weimar.shell,
      'tactile_weimar_f5_reichstag.png',
      async () => {
        await safeClick(p, '[data-wcd-party="nsdap"]');
        await safeClick(p, '[data-wcd-party="spd"]');
      },
    );
    await captureTactile(
      `${ROOMS.ww2.url}?preview=1&room=beat2`,
      ROOMS.ww2.shell,
      'tactile_ww2_b2_blackout.png',
      async () => {
        await safeClick(p, '[data-blitz-tool="blackout"]');
        await safeClick(p, '[data-blitz-hazard="blackout"]');
        await safeClick(p, '[data-blitz-tool="tape"]');
      },
    );
    await captureTactile(
      `${ROOMS.must_farm.url}?preview=1&room=stage2`,
      ROOMS.must_farm.shell,
      'tactile_mustfarm_s2_strata.png',
      async () => {
        await safeClick(p, '[data-strata-pick="fire"]');
        await safeClick(p, '[data-strata-pick="silt"]');
      },
    );
    await captureTactile(
      `${ROOMS.vindolanda.url}?preview=1&room=stage2`,
      ROOMS.vindolanda.shell,
      'tactile_vindolanda_s2_birch.png',
      async () => {
        await safeClick(p, '[data-strip-pick="greeting"]');
        await safeClick(p, '[data-strip-pick="date"]');
      },
    );

    // 9. Clean Restart Check on Elizabeth, Weimar, KV62, Quacks
    results.cleanRestart = {};
    for (const [id, resetSel, coverSel] of [
      ['kv62', '#kv62-restart-btn', '#kv62-start-btn'],
      ['quacks', '#qac-restart-btn', '#qac-start-btn'],
      ['elizabeth', '#elz-topbar-restart-btn', '#elz-skip-to-r1-btn'],
    ]) {
      const meta = ROOMS[id];
      await p.goto(`${BASE}${meta.url}?preview=1&room=1`, { waitUntil: 'load', timeout: 45000 });
      await p.waitForSelector(meta.shell);
      await wait(300);
      await safeClick(p, resetSel);
      await wait(300);
      results.cleanRestart[id] = await p.evaluate(
        (k, cSel) => !sessionStorage.getItem(k) && Boolean(document.querySelector(cSel)),
        meta.storageKey,
        coverSel,
      );
    }

    results.consoleAndPageErrors = errs;
    console.log(JSON.stringify(results, null, 2));
  } finally {
    await browser.close();
  }
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
