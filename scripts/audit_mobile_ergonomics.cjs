const http = require('http');
const fs = require('fs');
const path = require('path');
const puppeteer = require('puppeteer');

const ROOT_DIR = path.resolve(__dirname, '..');
const DIST_DIR = path.join(ROOT_DIR, 'dist');

const VIEWPORTS = [
  { name: 'iPhone SE', width: 375, height: 667 },
  { name: 'iPhone 14/15', width: 390, height: 844 },
  { name: 'Pixel 7', width: 412, height: 915 }
];

const TARGET_ROUTES = [
  { name: 'Main Dashboard', path: '/' },
  { name: 'KS2 WWII Lesson', path: '/?unit=ks2_ww2&lesson=1' },
  { name: 'KS3 Medieval England Lesson', path: '/?unit=medieval_england&lesson=1' },
  { name: 'GCSE Medicine Lesson', path: '/?unit=edexcel_medicine&lesson=1' },
  { name: 'GCSE Middle East Lesson', path: '/?unit=cme_new&lesson=1' },
  { name: 'GCSE Weimar Germany Lesson', path: '/?unit=weimar_nazi_germany&lesson=1' },
  { name: 'Quizzing Hub', path: '/?view=quizzing' },
  { name: 'GCSE Exam Practice Hub', path: '/?view=mock-exams&unit=weimar_nazi_germany' },
  { name: 'KS3–GCSE Planner', path: '/planner/' }
];

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.gif': 'image/gif',
  '.woff2': 'font/woff2',
  '.ico': 'image/x-icon',
};

function startDistServer() {
  return new Promise((resolve) => {
    const server = http.createServer((req, res) => {
      const reqUrl = new URL(req.url || '/', 'http://127.0.0.1');
      const pathname = decodeURIComponent(reqUrl.pathname);
      if (pathname.startsWith('/api/')) {
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ ok: true, stub: true }));
        return;
      }
      const safeRel = pathname.replace(/^\/+/, '');
      let target = path.join(DIST_DIR, safeRel);
      if (fs.existsSync(target) && fs.statSync(target).isDirectory()) {
        target = path.join(target, 'index.html');
      } else if (!fs.existsSync(target) && !path.extname(target)) {
        const htmlAlt = `${target}.html`;
        if (fs.existsSync(htmlAlt) && fs.statSync(htmlAlt).isFile()) target = htmlAlt;
        else target = path.join(DIST_DIR, 'index.html');
      }
      if (!fs.existsSync(target) || !fs.statSync(target).isFile()) {
        res.writeHead(404, { 'Content-Type': 'text/plain' });
        res.end('Not found');
        return;
      }
      const ext = path.extname(target).toLowerCase();
      res.writeHead(200, { 'Content-Type': MIME_TYPES[ext] || 'application/octet-stream' });
      fs.createReadStream(target).pipe(res);
    });
    server.listen(0, '127.0.0.1', () => {
      resolve({ server, origin: `http://127.0.0.1:${server.address().port}` });
    });
  });
}

function resolveBrowserPath() {
  if (process.env.PUPPETEER_EXECUTABLE_PATH && fs.existsSync(process.env.PUPPETEER_EXECUTABLE_PATH)) {
    return process.env.PUPPETEER_EXECUTABLE_PATH;
  }
  const candidates = [
    'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
    'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe',
    'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
    '/usr/bin/google-chrome',
    '/usr/bin/chromium',
  ];
  return candidates.find((p) => fs.existsSync(p));
}

async function runMobileAudit() {
  console.log('=============================================================');
  console.log('📱 COMPREHENSIVE AUTOMATED MOBILE ERGONOMICS & AUDIT SUITE');
  console.log('=============================================================\n');

  if (!fs.existsSync(path.join(DIST_DIR, 'index.html'))) {
    console.error('❌ dist/index.html not found. Run `npm run build` first.');
    process.exit(1);
  }

  const { server, origin } = await startDistServer();
  let totalTests = 0;
  let passedTests = 0;
  let failedTests = 0;

  function assertCheck(condition, passMsg, failMsg) {
    totalTests++;
    if (condition) {
      passedTests++;
      console.log(`  ✔ PASS: ${passMsg}`);
    } else {
      failedTests++;
      console.error(`  ✖ FAIL: ${failMsg}`);
    }
  }

  const executablePath = resolveBrowserPath();
  const browser = await puppeteer.launch({
    headless: 'new',
    ...(executablePath ? { executablePath } : {}),
    args: ['--no-sandbox', '--disable-setuid-sandbox']
  });

  try {
    for (const vp of VIEWPORTS) {
      console.log(`\n--- Viewport Audit: ${vp.name} (${vp.width}x${vp.height}) ---`);

      const page = await browser.newPage();
      await page.setViewport({
        width: vp.width,
        height: vp.height,
        isMobile: true,
        hasTouch: true
      });

      const consoleErrors = [];
      page.on('console', (msg) => {
        if (msg.type() === 'error') {
          const txt = msg.text() || '';
          if (/media\.historystep\.co\.uk|youtube-nocookie|ERR_NAME_NOT_RESOLVED|ERR_INTERNET_DISCONNECTED/i.test(txt)) return;
          consoleErrors.push(txt);
        }
      });

      for (const route of TARGET_ROUTES) {
        consoleErrors.length = 0;

        await page.goto(`${origin}${route.path}`, {
          waitUntil: 'networkidle2',
          timeout: 30000
        });

        await new Promise((r) => setTimeout(r, 450));

        const metrics = await page.evaluate(() => {
          const docW = document.documentElement.scrollWidth;
          const bodyW = document.body.scrollWidth;
          const innerW = window.innerWidth;
          const hasWobble = docW > innerW + 1 || bodyW > innerW + 1;

          const audioBtns = Array.from(document.querySelectorAll('.read-aloud-btn')).map((b) => {
            const rect = b.getBoundingClientRect();
            return {
              width: Math.round(rect.width),
              height: Math.round(rect.height),
              visible: rect.width > 0 && rect.height > 0
            };
          });

          const bottomNav = document.querySelector('.mobile-bottom-nav');
          const bottomNavVisible = bottomNav
            ? window.getComputedStyle(bottomNav).display !== 'none'
            : false;

          const headerBrand = document.getElementById('header-mobile-brand');
          const backBtn = document.getElementById('header-back-btn');
          const backBtnVisible = backBtn
            ? window.getComputedStyle(backBtn).display !== 'none'
            : false;
          const brandHiddenWhenBack =
            backBtnVisible && headerBrand
              ? window.getComputedStyle(headerBrand).display === 'none'
              : true;

          return {
            docW,
            innerW,
            hasWobble,
            audioBtns,
            bottomNavVisible,
            brandHiddenWhenBack
          };
        });

        assertCheck(
          !metrics.hasWobble,
          `[${vp.name}] ${route.name}: Zero horizontal wobble (ScrollWidth: ${metrics.docW}px === ${metrics.innerW}px)`,
          `[${vp.name}] ${route.name}: Horizontal page wobble detected! (ScrollWidth: ${metrics.docW}px > ${metrics.innerW}px)`
        );

        const visibleAudioBtns = metrics.audioBtns.filter((b) => b.visible);
        if (visibleAudioBtns.length > 0) {
          const allCompact = visibleAudioBtns.every((b) => b.width <= 200 && b.height <= 56);
          const maxW = Math.max(...visibleAudioBtns.map((b) => b.width));
          const maxH = Math.max(...visibleAudioBtns.map((b) => b.height));
          assertCheck(
            allCompact,
            `[${vp.name}] ${route.name}: Audio speech buttons fit mobile neatly (max ${maxW}x${maxH}px)`,
            `[${vp.name}] ${route.name}: Audio button oversized on mobile (max ${maxW}x${maxH}px)`
          );
        }

        if (route.path !== '/schools/' && route.path !== '/planner/') {
          assertCheck(
            metrics.bottomNavVisible,
            `[${vp.name}] ${route.name}: Mobile bottom navigation is active & visible`,
            `[${vp.name}] ${route.name}: Mobile bottom navigation is missing or hidden`
          );
        }

        assertCheck(
          metrics.brandHiddenWhenBack,
          `[${vp.name}] ${route.name}: Header back button does not collide with mobile brand`,
          `[${vp.name}] ${route.name}: Header brand overlaps back button`
        );

        assertCheck(
          consoleErrors.length === 0,
          `[${vp.name}] ${route.name}: Zero unhandled console errors`,
          `[${vp.name}] ${route.name}: Console errors: ${consoleErrors.join(' | ')}`
        );
      }

      await page.close();
    }
  } finally {
    await browser.close();
    server.close();
  }

  console.log('\n=============================================================');
  console.log(`📊 MOBILE AUDIT SUMMARY: ${passedTests}/${totalTests} PASSED (${failedTests} FAILED)`);
  console.log('=============================================================');

  if (failedTests > 0) {
    process.exit(1);
  } else {
    process.exit(0);
  }
}

runMobileAudit().catch((err) => {
  console.error('Mobile audit crashed:', err);
  process.exit(1);
});
