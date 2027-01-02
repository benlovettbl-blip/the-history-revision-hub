import { defineConfig } from 'vite';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import {
  SEO_UNIT_ROUTES,
  SCHOOLS_SEO_PAGE,
  PLANNER_SEO_PAGE,
  RECAPS_SEO_PAGE,
  INTERNATIONAL_SEO_PAGE,
  LIBRARY_HUB_SEO,
  ESCAPE_ROOMS_GALLERY_SEO,
  ESCAPE_ROOMS_CATALOG,
  RESEARCH_LABS_HUB_SEO,
  RESEARCH_LABS_REGISTRY,
  RESEARCH_LABS_SEO_PAGES,
  getResearchLabCleanPath,
  SITE_ORIGIN,
  getLessonSeoSlugList,
  getReadingSeoSlugList,
  buildCleanReadingPageTitle,
} from './src/data/seo_routes.js';
import { getLessonMockQuestionsNode as getLessonMockQuestions } from './src/engine/mock_exam_bank_node.js';

function stripPlainText(str = '') {
  return String(str)
    .replace(/<br\s*\/?>/gi, ' ')
    .replace(/<\/(?:p|div|li|h[1-6])>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&bull;|•/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&ndash;/gi, '–')
    .replace(/&mdash;/gi, '—')
    .replace(/&ldquo;|&rdquo;|&quot;/gi, '"')
    .replace(/&#39;|&rsquo;|&lsquo;/gi, "'")
    .replace(/\s+/g, ' ')
    .trim();
}

function trimAtSentence(text = '', maxLen = 380) {
  const clean = stripPlainText(text)
    .replace(/^Sample Acceptable Inferences:\s*/i, '')
    .trim();
  if (!clean || clean.length <= maxLen) return clean;
  const slice = clean.slice(0, maxLen);
  const lastStop = Math.max(
    slice.lastIndexOf('. '),
    slice.lastIndexOf('! '),
    slice.lastIndexOf('? '),
  );
  if (lastStop > 110) return slice.slice(0, lastStop + 1).trim();
  const lastSpace = slice.lastIndexOf(' ');
  return `${(lastSpace > 80 ? slice.slice(0, lastSpace) : slice).trim()}...`;
}

function collectLessonSeoQA(unitId, lesson) {
  const items = [];
  const seenKeys = new Set();

  const pushQA = (rawQ, rawAns, marks) => {
    let qClean = stripPlainText(rawQ || '')
      .replace(/^(?:Question|Task)\s*\d+[\.:\s-]*/i, '')
      .trim();
    if (!qClean || qClean.length < 12) return;
    const normKey = qClean
      .toLowerCase()
      .replace(/\[\s*\d+[^\]]*\]|\(\s*\d+\s*marks?\s*\)/gi, '')
      .replace(/[^a-z0-9]+/g, ' ')
      .trim();
    if (!normKey || seenKeys.has(normKey)) return;
    seenKeys.add(normKey);

    if (marks && !/\b\d+\s*marks?\b/i.test(qClean)) {
      qClean = `${qClean} (${marks} marks)`;
    }
    const ansClean = trimAtSentence(rawAns || '', 380);
    items.push({ question: qClean, answer: ansClean });
  };

  if (lesson?.exam_practice) {
    const ep = lesson.exam_practice;
    if (Array.isArray(ep.questions)) {
      ep.questions.forEach((q) => {
        let bestAns = q.model || q.model_answer || q.answer || '';
        if (
          !bestAns &&
          q.model_tiers &&
          typeof q.model_tiers === 'object' &&
          !Array.isArray(q.model_tiers)
        ) {
          const tierVals = Object.values(q.model_tiers).filter((v) => typeof v === 'string');
          if (tierVals.length > 0) bestAns = tierVals[tierVals.length - 1];
        }
        pushQA(q.question || q.prompt, bestAns, q.marks);
      });
    }
    if (ep.question) pushQA(ep.question, ep.model || ep.model_answer || ep.answer, ep.marks);
    if (ep.part_a?.question)
      pushQA(ep.part_a.question, ep.part_a.model || ep.part_a.answer, ep.part_a.marks);
    if (ep.part_b?.question)
      pushQA(ep.part_b.question, ep.part_b.model || ep.part_b.answer, ep.part_b.marks);
  }

  const extraMocks = getLessonMockQuestions(unitId, lesson?.id);
  if (Array.isArray(extraMocks)) {
    extraMocks.forEach((mq) => {
      pushQA(mq.questionText || mq.question, mq.modelAnswer || mq.model, mq.marks);
    });
  }

  if (Array.isArray(lesson?.tasks)) {
    lesson.tasks.forEach((t) => {
      let tAns = t.model_answer || t.model || t.answer || '';
      if (!tAns && t.feature_1?.model) {
        tAns = `${t.feature_1.model} ${t.feature_2?.model || ''}`;
      }
      pushQA(t.question || t.prompt || t.synthesis_prompt, tAns, t.marks);
    });
  }

  return items;
}

function collectLessonSeoSources(lesson) {
  const rawSources = lesson?.sources || lesson?.historical_sources || lesson?.primary_sources || [];
  if (!Array.isArray(rawSources) || rawSources.length === 0) return [];

  const seen = new Set();
  const normalized = [];

  rawSources.forEach((s, idx) => {
    if (!s || typeof s !== 'object') return;
    const letter = s.letter ? String(s.letter).trim() : '';
    const rawTitle = stripPlainText(
      s.title || s.source_label || s.label || (letter ? `Source ${letter}` : `Source ${idx + 1}`),
    );
    const title =
      letter && !/^source\s+/i.test(rawTitle) && !/^reference map/i.test(rawTitle)
        ? `Source ${letter}: ${rawTitle}`
        : rawTitle;
    const provenance = stripPlainText(
      s.provenance || s.citation || s.attribution || [s.author, s.date].filter(Boolean).join(', '),
    );
    const rawWritten = stripPlainText(s.quote || s.extract || s.text || s.content || '');
    const rawVisual = stripPlainText(s.caption || s.context || '');
    const isMap = /^reference map/i.test(rawTitle) || s.type === 'map';
    const excerpt = trimAtSentence(rawWritten || rawVisual, 340);
    if (!excerpt || excerpt.length < 30) return;

    const dedupeKey = `${title.toLowerCase()}::${excerpt.slice(0, 60).toLowerCase()}`;
    if (seen.has(dedupeKey)) return;
    seen.add(dedupeKey);

    const question = stripPlainText(s.question || s.enquiry_question || '');
    const priority = rawWritten.length >= 30 && !isMap ? 0 : !isMap ? 1 : 2;
    normalized.push({ title, provenance, excerpt, question, priority, idx });
  });

  normalized.sort((a, b) => a.priority - b.priority || a.idx - b.idx);
  return normalized.slice(0, 2);
}

function escapeHtml(str = '') {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function seoCoursePagesPlugin() {
  return {
    name: 'seo-course-pages-generator',
    closeBundle() {
      const distDir = path.resolve(process.cwd(), 'dist');
      const baseIndexPath = path.join(distDir, 'index.html');
      const dbPath = path.resolve(process.cwd(), 'database.json');
      if (!fs.existsSync(baseIndexPath) || !fs.existsSync(dbPath)) return;

      const baseHtml = fs
        .readFileSync(baseIndexPath, 'utf8')
        .replace(/\s*<script\s+type="application\/ld\+json">[\s\S]*?<\/script>/i, '');
      const db = JSON.parse(fs.readFileSync(dbPath, 'utf8'));

      // 1. Inject Homepage JSON-LD + Crawlable Course Directory into root dist/index.html
      const homeItemListSchema = {
        '@context': 'https://schema.org',
        '@graph': [
          {
            '@type': 'EducationalOrganization',
            name: 'HistoryStep',
            url: `${SITE_ORIGIN}/`,
            email: 'contact@historystep.co.uk',
            contactPoint: {
              '@type': 'ContactPoint',
              email: 'contact@historystep.co.uk',
              contactType: 'customer support',
              areaServed: 'GB',
              availableLanguage: 'en-GB',
            },
          },
          {
            '@type': 'WebSite',
            name: 'HistoryStep',
            url: `${SITE_ORIGIN}/`,
            description:
              'Interactive UK History learning and revision platform for Key Stage 2, Key Stage 3, and GCSE History (Edexcel, AQA & OCR).',
          },
          {
            '@type': 'ItemList',
            name: 'UK History Courses (KS2, KS3 & GCSE — Edexcel, AQA & OCR)',
            itemListElement: SEO_UNIT_ROUTES.map((r, idx) => ({
              '@type': 'ListItem',
              position: idx + 1,
              name: r.heading,
              url: `${SITE_ORIGIN}/${r.slug}/`,
            })),
          },
        ],
      };

      const homeDirectoryHtml = `
          <section class="seo-prerender-directory" style="max-width: 920px; margin: 24px auto; padding: 20px;">
            <h1 style="font-size: 1.6rem; margin-bottom: 8px;">HistoryStep — UK KS2, KS3 &amp; GCSE History (Edexcel, AQA &amp; OCR)</h1>
            <p style="margin-bottom: 18px; line-height: 1.6;">Interactive History lessons, archival primary sources, studio audio read-alouds, retrieval quizzes, and printable classroom Textbooks, Pupil Workbooks, and Knowledge Retrieval Companions across Key Stage 2, Key Stage 3, and GCSE History (Pearson Edexcel, AQA, and OCR).</p>
            <nav aria-label="Interactive History Studios" style="margin-bottom: 18px; line-height: 1.8;">
              <a href="/research-labs/" style="font-weight: 700; margin-right: 12px;">History Research Labs</a>
              <a href="/research-labs/evidence-audit/" style="margin-right: 12px;">Evidence Audit</a>
              <a href="/research-labs/cross-archive/" style="margin-right: 12px;">Cross-Archive Explorer</a>
              <a href="/research-labs/historians-cut/" style="margin-right: 12px;">The Historian’s Cut</a>
              <a href="/research-labs/causal-bridge/" style="margin-right: 12px;">Causal Bridge Lab</a>
              <a href="/escape-rooms/" style="font-weight: 700; margin-right: 12px;">History Escape Rooms</a>
              <a href="/schools/" style="font-weight: 700; margin-right: 12px;">For Teachers &amp; Schools</a>
              <a href="/planner/" style="font-weight: 700; margin-right: 12px;">KS3&ndash;GCSE Planner</a>
              <a href="/about" style="margin-right: 12px;">About &amp; Standards</a>
              <a href="/privacy" style="margin-right: 12px;">Privacy &amp; Cookies</a>
              <a href="/terms" style="margin-right: 12px;">Terms of Use</a>
              <a href="/copyright">Copyright &amp; Sources</a>
            </nav>
            <nav aria-label="History Courses Directory">
              <ul style="line-height: 1.8; padding-left: 20px;">
                ${SEO_UNIT_ROUTES.map(
                  (r) =>
                    `<li><a href="/${escapeHtml(r.slug)}/"><strong>${escapeHtml(r.heading)}</strong></a> — ${escapeHtml(r.keyStage)}</li>`,
                ).join('\n                ')}
              </ul>
            </nav>
          </section>`;

      const homeOgImage = `${SITE_ORIGIN}/icon-512.png`;
      const enrichedHomeHtml = baseHtml
        .replace(
          '</head>',
          `    <meta property="og:image" content="${escapeHtml(homeOgImage)}" />\n    <meta name="twitter:card" content="summary" />\n    <meta name="twitter:title" content="HistoryStep | Free UK History Revision (GCSE, KS3, KS2 &amp; IGCSE)" />\n    <meta name="twitter:description" content="Free UK &amp; International History revision for KS1–KS3, GCSE (Edexcel, AQA, OCR) &amp; IGCSE: lessons, studio audio, primary sources &amp; interactive quizzes." />\n    <meta name="twitter:image" content="${escapeHtml(homeOgImage)}" />\n    <script type="application/ld+json">${JSON.stringify(homeItemListSchema)}</script>\n  </head>`,
        )
        .replace(
          /<div class="content-container" id="main-content"[^>]*>[\s\S]*?<\/div>/,
          `<div class="content-container" id="main-content" tabindex="-1">${homeDirectoryHtml}\n        </div>`,
        );

      fs.writeFileSync(baseIndexPath, enrichedHomeHtml, 'utf8');

      // 2. Generate dedicated static HTML route for each course + every individual lesson + every Literary Companion
      let generatedCount = 0;
      let generatedLessonCount = 0;
      let generatedReadingCount = 0;
      let totalIndexedQuestions = 0;
      let totalIndexedSources = 0;
      const lessonSitemapUrls = [];
      const readingSitemapUrls = [];
      const globalReadingSlugs = new Set();

      for (const route of SEO_UNIT_ROUTES) {
        const unitRecord = db[route.unitId];
        const unitData = (unitRecord && (unitRecord.data || unitRecord)) || {};
        const lessons = unitData.lessons || unitData.subtopics || [];
        const lessonSlugs = getLessonSeoSlugList(lessons);
        const readings = Array.isArray(unitData.guided_reading) ? unitData.guided_reading : [];
        const readingSlugs = getReadingSeoSlugList(readings, route.unitId, globalReadingSlugs);
        const canonicalUrl = `${SITE_ORIGIN}/${route.slug}/`;
        const rawImage = unitData.cover_image || unitData.homepage_background || '/icon-512.svg';
        const ogImageUrl = rawImage.startsWith('http') ? rawImage : `${SITE_ORIGIN}${rawImage}`;
        const overviewProse = unitData.synopsis || unitData.description || route.metaDescription;

        const courseSchema = {
          '@context': 'https://schema.org',
          '@graph': [
            {
              '@type': 'BreadcrumbList',
              itemListElement: [
                {
                  '@type': 'ListItem',
                  position: 1,
                  name: 'HistoryStep',
                  item: `${SITE_ORIGIN}/`,
                },
                {
                  '@type': 'ListItem',
                  position: 2,
                  name: route.heading,
                  item: canonicalUrl,
                },
              ],
            },
            {
              '@type': 'Course',
              name: route.heading,
              description: route.metaDescription,
              url: canonicalUrl,
              educationalLevel: route.keyStage,
              inLanguage: 'en-GB',
              provider: {
                '@type': 'EducationalOrganization',
                name: 'HistoryStep',
                url: `${SITE_ORIGIN}/`,
                email: 'contact@historystep.co.uk',
              },
              syllabusSections: lessons.slice(0, 30).map((l, idx) => ({
                '@type': 'Syllabus',
                name: l.title || `Enquiry ${idx + 1}`,
                description: l.enquiry || l.enquiryQuestion || l.subtitle || l.period || undefined,
                url: `${SITE_ORIGIN}/${route.slug}/${lessonSlugs[idx]}/`,
              })),
            },
          ],
        };

        const lessonItemsHtml = lessons
          .map((l, idx) => {
            const title = escapeHtml(l.title || `Lesson ${idx + 1}`);
            const eq = l.enquiry || l.enquiryQuestion || l.enquiry_question || '';
            const enquiry = eq ? ` — <em>${escapeHtml(eq)}</em>` : '';
            return `<li><a href="/${escapeHtml(route.slug)}/${escapeHtml(lessonSlugs[idx])}/"><strong>${title}</strong></a>${enquiry}</li>`;
          })
          .join('\n              ');

        const otherLinksHtml = SEO_UNIT_ROUTES.filter((r) => r.unitId !== route.unitId)
          .map(
            (r) =>
              `<a href="/${escapeHtml(r.slug)}/" style="margin-right: 12px;">${escapeHtml(r.heading)}</a>`,
          )
          .join('\n              ');

        const courseBodyHtml = `
          <article class="seo-course-prerender" style="max-width: 920px; margin: 24px auto; padding: 20px;">
            <p style="font-size: 0.85rem; text-transform: uppercase; letter-spacing: 0.05em; opacity: 0.8; margin-bottom: 6px;">${escapeHtml(route.examBoard)} &bull; ${escapeHtml(route.keyStage)}</p>
            <h1 style="font-size: 1.75rem; margin-bottom: 12px;">${escapeHtml(route.heading)}</h1>
            <p style="line-height: 1.65; margin-bottom: 14px;">${escapeHtml(overviewProse)}</p>
            <p style="line-height: 1.6; margin-bottom: 20px; font-size: 0.94rem; opacity: 0.92;">Includes studio-voiced narrative lessons, rotated archival primary sources, interactive retrieval quizzes, and printable classroom Textbooks, Pupil Workbooks, and Knowledge Retrieval Companions.</p>
            ${
              lessonItemsHtml
                ? `<h2 style="font-size: 1.2rem; margin-bottom: 10px;">Course Enquiries &amp; Revision Topics (${lessons.length} Lessons)</h2>
            <ol style="line-height: 1.75; padding-left: 22px; margin-bottom: 24px;">
              ${lessonItemsHtml}
            </ol>`
                : ''
            }
            <nav aria-label="All History Courses" style="font-size: 0.88rem; line-height: 1.8; border-top: 1px solid rgba(148,163,184,0.25); padding-top: 14px;">
              <a href="/" style="font-weight: 700; margin-right: 14px;">&larr; All Courses Home</a>
              ${otherLinksHtml}
            </nav>
          </article>`;

        const extraMetaTags = `    <meta property="og:image" content="${escapeHtml(ogImageUrl)}" />
    <meta name="twitter:card" content="summary_large_image" />
    <meta name="twitter:title" content="${escapeHtml(route.seoTitle)}" />
    <meta name="twitter:description" content="${escapeHtml(route.metaDescription)}" />
    <meta name="twitter:image" content="${escapeHtml(ogImageUrl)}" />
    <script>window.__initialUnitBootMap=window.__initialUnitBootMap||{};window.__initialUnitBootMap["${escapeHtml(route.unitId)}"]=fetch("/data/${escapeHtml(route.unitId)}.json").then(function(r){return r.ok?r.json():null;}).catch(function(){return null;});window.__initialUnitRuntimeMap=window.__initialUnitRuntimeMap||{};window.__initialUnitRuntimeMap["${escapeHtml(route.unitId)}"]=fetch("/data/unit_runtime/${escapeHtml(route.unitId)}.json").then(function(r){return r.ok?r.json():null;}).catch(function(){return null;});</script>
    <script type="application/ld+json">${JSON.stringify(courseSchema)}</script>`;

        const unitHtml = baseHtml
          .replace(/<title>[\s\S]*?<\/title>/, `<title>${escapeHtml(route.seoTitle)}</title>`)
          .replace(
            /<meta\s+name="description"\s+content="[^"]*"\s*\/?>/,
            `<meta name="description" content="${escapeHtml(route.metaDescription)}" />`,
          )
          .replace(
            /<link\s+rel="canonical"\s+href="[^"]*"\s*\/?>/,
            `<link rel="canonical" href="${escapeHtml(canonicalUrl)}" />`,
          )
          .replace(
            /<meta\s+property="og:title"\s+content="[^"]*"\s*\/?>/,
            `<meta property="og:title" content="${escapeHtml(route.seoTitle)}" />`,
          )
          .replace(
            /<meta\s+property="og:description"\s+content="[^"]*"\s*\/?>/,
            `<meta property="og:description" content="${escapeHtml(route.metaDescription)}" />`,
          )
          .replace(
            /<meta\s+property="og:url"\s+content="[^"]*"\s*\/?>/,
            `<meta property="og:url" content="${escapeHtml(canonicalUrl)}" />`,
          )
          .replace('</head>', `${extraMetaTags}\n  </head>`)
          .replace(
            /<div class="content-container" id="main-content"[^>]*>[\s\S]*?<\/div>/,
            `<div class="content-container" id="main-content" tabindex="-1">${courseBodyHtml}\n        </div>`,
          );

        const outRouteDir = path.join(distDir, route.slug);
        fs.mkdirSync(outRouteDir, { recursive: true });
        fs.writeFileSync(path.join(outRouteDir, 'index.html'), unitHtml, 'utf8');
        generatedCount++;

        // 2b. Pre-render static SEO + OpenGraph page for every individual lesson in this course
        const shortCourseTitle = route.heading.split(/[:—–]/)[0].trim();
        const compactStageLabel =
          route.examBoard.includes('Edexcel') && route.keyStage.startsWith('IGCSE')
            ? 'Edexcel IGCSE'
            : route.examBoard.includes('Cambridge')
              ? 'Cambridge IGCSE'
              : route.examBoard.includes('Edexcel')
                ? 'Edexcel GCSE'
                : route.examBoard.includes('AQA')
                  ? 'AQA GCSE'
                  : route.examBoard.includes('OCR')
                    ? 'OCR GCSE'
                    : route.keyStage.startsWith('Key Stage 3')
                      ? 'KS3 History'
                      : route.keyStage.startsWith('Key Stage 2')
                        ? 'KS2 History'
                        : route.keyStage.startsWith('Key Stage 1')
                          ? 'KS1 History'
                          : route.keyStage;

        lessons.forEach((lesson, lIdx) => {
          const lessonSlug = lessonSlugs[lIdx];
          const lessonCanonical = `${SITE_ORIGIN}/${route.slug}/${lessonSlug}/`;
          const rawLessonTitle = stripPlainText(lesson.title || `Lesson ${lIdx + 1}`);
          let cleanLessonTitle = rawLessonTitle;
          const prefixRe =
            /^(?:KT\s*\d+(?:\.\d+)?|Key\s+Topic\s*\d+(?:\.\d+)?|Enquiry\s*\d+|Lesson\s*\d+)\s*[:.\-–—•]+\s*/i;
          while (prefixRe.test(cleanLessonTitle)) {
            cleanLessonTitle = cleanLessonTitle.replace(prefixRe, '').trim();
          }
          if (!cleanLessonTitle) cleanLessonTitle = rawLessonTitle;
          const enquiryQ = stripPlainText(
            lesson.enquiryQuestion ||
              lesson.enquiry_question ||
              lesson.enquiry ||
              lesson.subtitle ||
              '',
          );

          const stages =
            Array.isArray(lesson.workbook_stages) && lesson.workbook_stages.length > 0
              ? lesson.workbook_stages
              : Array.isArray(lesson.narrative_blocks)
                ? lesson.narrative_blocks
                : [];

          const stageHeadings = stages
            .map((st, sIdx) => {
              const stTitle = stripPlainText(st.title || st.theme_heading || `Stage ${sIdx + 1}`);
              const stQ = stripPlainText(st.question || st.questionHeading || '');
              return { stTitle, stQ };
            })
            .filter((s) => s.stTitle || s.stQ);

          // Collect all workbook, past-paper & forecast questions + concise model answer summaries
          const lessonQAItems = collectLessonSeoQA(route.unitId, lesson);
          totalIndexedQuestions += lessonQAItems.length;
          const lessonSources = collectLessonSeoSources(lesson);
          totalIndexedSources += lessonSources.length;
          const faqEntities = lessonQAItems
            .filter((item) => item.question && item.answer && item.answer.length >= 25)
            .slice(0, 10)
            .map((item) => ({
              '@type': 'Question',
              name: item.question,
              acceptedAnswer: {
                '@type': 'Answer',
                text: item.answer,
              },
            }));

          const rawLessonHero =
            lesson.hero_image ||
            lesson.card_image ||
            (typeof lesson.banner === 'string' ? lesson.banner : lesson.banner?.image) ||
            rawImage;
          const lessonOgImage = rawLessonHero.startsWith('http')
            ? rawLessonHero
            : `${SITE_ORIGIN}${rawLessonHero.startsWith('/') ? '' : '/'}${rawLessonHero}`;

          const MAX_SEO_TITLE = 65;
          const cleanDanglingText = (str) => {
            let out = String(str || '').trim();
            let prev = '';
            while (out !== prev) {
              prev = out;
              out = out.replace(/\s*\([^)]*$/, '');
              out = out.replace(/\s*[‘“][^’”]*$/, '');
              if ((out.match(/'/g) || []).length % 2 === 1) {
                out = out.replace(/\s*'[^']*$/, '');
              }
              out = out.replace(/[,:;\-–—&\s]+$/, '');
              const sepFrag = out.match(/^(.*?)(\s*(?::|—|–|,)\s+)(\S+)$/);
              if (sepFrag && sepFrag[1].trim().length >= 14) {
                out = sepFrag[1].trim();
              }
              out = out.replace(
                /\s+(?:the|a|an|of|and|or|in|on|to|for|with|by|at|from|into|vs\.?|versus|&)+$/i,
                '',
              );
              out = out.replace(/[,:;\-–—&\s]+$/, '');
            }
            return out.trim();
          };
          const trimCleanClause = (str, maxLen) => {
            const raw = String(str || '').trim();
            if (raw.length <= maxLen) return raw;
            const head = raw.slice(0, maxLen);
            const minKeep = Math.min(24, Math.floor(maxLen * 0.45));
            const boundaryRe = /(?:,\s+|\s+&\s+|\s+and\s+|;\s+|\s+[—–]\s+|:\s+)/gi;
            let bestCut = -1;
            let m;
            while ((m = boundaryRe.exec(head)) !== null) {
              const cand = head.slice(0, m.index).trim();
              const openParens = (cand.match(/\(/g) || []).length;
              const closeParens = (cand.match(/\)/g) || []).length;
              const openSmart = (cand.match(/[‘“]/g) || []).length;
              const closeSmart = (cand.match(/[’”]/g) || []).length;
              if (cand.length >= minKeep && openParens === closeParens && openSmart === closeSmart) {
                bestCut = m.index;
              }
            }
            if (bestCut > 0) {
              const clause = cleanDanglingText(head.slice(0, bestCut));
              if (clause.length >= 14) return clause;
            }
            const lastSpace = head.lastIndexOf(' ');
            const sliced = lastSpace > 14 ? head.slice(0, lastSpace) : head;
            return cleanDanglingText(sliced) || raw.slice(0, maxLen).trim();
          };

          const titleCandidate1 = `${cleanLessonTitle} | Free ${compactStageLabel} Notes & Quiz | HistoryStep`;
          const titleCandidate2 = `${cleanLessonTitle} | ${compactStageLabel} Notes & Audio | HistoryStep`;
          const titleCandidate3 = `${cleanLessonTitle} | ${compactStageLabel} | HistoryStep`;
          const titleCandidate4 = `${cleanLessonTitle} | HistoryStep`;
          let lessonSeoTitle = titleCandidate1;
          if (titleCandidate1.length > MAX_SEO_TITLE) {
            if (titleCandidate2.length <= MAX_SEO_TITLE) {
              lessonSeoTitle = titleCandidate2;
            } else if (titleCandidate3.length <= MAX_SEO_TITLE) {
              lessonSeoTitle = titleCandidate3;
            } else if (titleCandidate4.length <= MAX_SEO_TITLE) {
              lessonSeoTitle = titleCandidate4;
            } else {
              const stageSuffix = ` | ${compactStageLabel} | HistoryStep`;
              const brandSuffix = ' | HistoryStep';
              const maxWithStage = Math.max(18, MAX_SEO_TITLE - stageSuffix.length);
              const maxWithBrand = Math.max(24, MAX_SEO_TITLE - brandSuffix.length);
              const stageTrimmed = trimCleanClause(cleanLessonTitle, maxWithStage);
              const brandTrimmed = trimCleanClause(cleanLessonTitle, maxWithBrand);
              // Prefer keeping the richer topic phrase when brand-only suffix preserves a full key entity/subtitle
              if (brandTrimmed.length >= stageTrimmed.length + 8 && brandTrimmed.length <= maxWithBrand) {
                lessonSeoTitle = `${brandTrimmed}${brandSuffix}`;
              } else if (stageTrimmed.length >= 16 && `${stageTrimmed}${stageSuffix}`.length <= MAX_SEO_TITLE) {
                lessonSeoTitle = `${stageTrimmed}${stageSuffix}`;
              } else {
                lessonSeoTitle = `${brandTrimmed}${brandSuffix}`;
              }
            }
          }

          const ctaTail = 'Notes, studio audio, primary sources & quiz.';
          let lessonMetaDesc = '';
          if (enquiryQ) {
            const full = `Free ${compactStageLabel} revision: ${enquiryQ} ${ctaTail} (${shortCourseTitle})`;
            const medium = `Free ${compactStageLabel} revision: ${enquiryQ} ${ctaTail}`;
            if (full.length <= 158) {
              lessonMetaDesc = full;
            } else if (medium.length <= 158) {
              lessonMetaDesc = medium;
            } else {
              const prefix = `Free ${compactStageLabel} notes on ${cleanLessonTitle}: `;
              const fallback = `${prefix}${ctaTail}`;
              if (fallback.length <= 158) {
                lessonMetaDesc = fallback;
              } else {
                const maxDescTopic = Math.max(24, 154 - `Free ${compactStageLabel} revision: . ${ctaTail}`.length);
                const cleanDescTopic = trimCleanClause(cleanLessonTitle, maxDescTopic);
                lessonMetaDesc = `Free ${compactStageLabel} revision: ${cleanDescTopic}. ${ctaTail}`;
              }
            }
          } else {
            const base = `Free ${compactStageLabel} revision for ${cleanLessonTitle}: ${ctaTail}`;
            if (base.length <= 158) {
              lessonMetaDesc = base;
            } else {
              const maxDescTopic = Math.max(24, 154 - `Free ${compactStageLabel} revision: . ${ctaTail}`.length);
              const cleanDescTopic = trimCleanClause(cleanLessonTitle, maxDescTopic);
              lessonMetaDesc = `Free ${compactStageLabel} revision: ${cleanDescTopic}. ${ctaTail}`;
            }
          }

          const lessonSchemaGraph = [
            {
              '@type': 'BreadcrumbList',
              itemListElement: [
                { '@type': 'ListItem', position: 1, name: 'HistoryStep', item: `${SITE_ORIGIN}/` },
                { '@type': 'ListItem', position: 2, name: route.heading, item: canonicalUrl },
                { '@type': 'ListItem', position: 3, name: rawLessonTitle, item: lessonCanonical },
              ],
            },
            {
              '@type': 'LearningResource',
              name: rawLessonTitle,
              description: lessonMetaDesc,
              url: lessonCanonical,
              educationalLevel: route.keyStage,
              learningResourceType: [
                'Lesson',
                'Practice Questions',
                'Model Answers',
                'Primary Source Enquiry',
              ],
              inLanguage: 'en-GB',
              isPartOf: {
                '@type': 'Course',
                name: route.heading,
                url: canonicalUrl,
              },
              provider: {
                '@type': 'EducationalOrganization',
                name: 'HistoryStep',
                url: `${SITE_ORIGIN}/`,
              },
            },
          ];
          if (faqEntities.length > 0) {
            lessonSchemaGraph.push({
              '@type': 'FAQPage',
              mainEntity: faqEntities,
            });
          }
          const lessonSchema = {
            '@context': 'https://schema.org',
            '@graph': lessonSchemaGraph,
          };

          const prevLessonLink =
            lIdx > 0
              ? `<a href="/${escapeHtml(route.slug)}/${escapeHtml(lessonSlugs[lIdx - 1])}/" style="margin-right: 14px;">&larr; Previous: ${escapeHtml(stripPlainText(lessons[lIdx - 1].title || 'Previous Lesson'))}</a>`
              : '';
          const nextLessonLink =
            lIdx < lessons.length - 1
              ? `<a href="/${escapeHtml(route.slug)}/${escapeHtml(lessonSlugs[lIdx + 1])}/" style="margin-right: 14px;">Next: ${escapeHtml(stripPlainText(lessons[lIdx + 1].title || 'Next Lesson'))} &rarr;</a>`
              : '';

          const lessonBodyHtml = `
          <article class="seo-lesson-prerender" style="max-width: 920px; margin: 24px auto; padding: 20px;">
            <nav aria-label="Breadcrumb" style="display: flex; flex-wrap: wrap; align-items: center; gap: 6px; font-size: 0.85rem; margin-bottom: 10px;">
              <a href="/">All Courses</a> <span aria-hidden="true">&rsaquo;</span> <a href="/${escapeHtml(route.slug)}/">${escapeHtml(shortCourseTitle)}</a>
            </nav>
            <p style="font-size: 0.82rem; text-transform: uppercase; letter-spacing: 0.05em; opacity: 0.8; margin-bottom: 6px;">${escapeHtml(route.examBoard)} &bull; ${escapeHtml(route.keyStage)}</p>
            <h1 style="font-size: 1.7rem; margin-bottom: 10px;">${escapeHtml(rawLessonTitle)}</h1>
            ${enquiryQ ? `<p style="font-size: 1.05rem; font-style: italic; margin-bottom: 16px;"><strong>Key Enquiry:</strong> ${escapeHtml(enquiryQ)}</p>` : ''}
            ${
              stageHeadings.length > 0
                ? `<h2 style="font-size: 1.18rem; margin-bottom: 8px;">Key Historical Stages &amp; Chronology</h2>
            <ol style="line-height: 1.75; padding-left: 22px; margin-bottom: 20px;">
              ${stageHeadings
                .map(
                  (s) =>
                    `<li><strong>${escapeHtml(s.stTitle)}</strong>${s.stQ ? ` — ${escapeHtml(s.stQ)}` : ''}</li>`,
                )
                .join('\n              ')}
            </ol>`
                : ''
            }
            ${
              lessonSources.length > 0
                ? `<section aria-label="Archival Primary Sources" style="margin-bottom: 22px;">
              <h2 style="font-size: 1.18rem; margin-bottom: 10px;">Archival Primary Sources</h2>
              ${lessonSources
                .map(
                  (src) =>
                    `<div style="margin-bottom: 14px;"><h3 style="font-size: 1rem; margin: 0 0 4px 0;">${escapeHtml(src.title)}</h3>${src.provenance ? `<p style="margin: 0 0 4px 0; font-size: 0.86rem; opacity: 0.85;">${escapeHtml(src.provenance)}</p>` : ''}<blockquote style="margin: 4px 0 6px 0; padding-left: 12px; border-left: 3px solid rgba(148,163,184,0.45); line-height: 1.6; font-size: 0.93rem;">${escapeHtml(src.excerpt)}</blockquote>${src.question ? `<p style="margin: 0; font-size: 0.9rem;"><strong>Enquiry Question:</strong> ${escapeHtml(src.question)}</p>` : ''}</div>`,
                )
                .join('\n              ')}
            </section>`
                : ''
            }
            ${
              lessonQAItems.length > 0
                ? `<section aria-label="Exam and Practice Questions" style="margin-bottom: 22px;">
              <h2 style="font-size: 1.18rem; margin-bottom: 10px;">Exam &amp; Practice Questions with Model Answer Summaries</h2>
              ${lessonQAItems
                .map(
                  (item) =>
                    `<div style="margin-bottom: 12px;"><h3 style="font-size: 1rem; margin: 0 0 4px 0;">${escapeHtml(item.question)}</h3>${item.answer ? `<p style="margin: 0; line-height: 1.6; font-size: 0.93rem;">${escapeHtml(item.answer)}</p>` : ''}</div>`,
                )
                .join('\n              ')}
            </section>`
                : ''
            }
            <nav aria-label="Lesson Navigation" style="font-size: 0.88rem; line-height: 1.8; border-top: 1px solid rgba(148,163,184,0.25); padding-top: 14px;">
              ${prevLessonLink}
              ${nextLessonLink}
              <a href="/${escapeHtml(route.slug)}/" style="font-weight: 700; margin-right: 14px;">Course Overview</a>
              <a href="/" style="margin-right: 14px;">All Courses</a>
              <a href="/about" style="margin-right: 14px;">About &amp; Standards</a>
              <a href="/privacy">Privacy &amp; Cookies</a>
            </nav>
          </article>`;

          const lessonExtraMeta = `    <meta property="og:image" content="${escapeHtml(lessonOgImage)}" />
    <meta name="twitter:card" content="summary_large_image" />
    <meta name="twitter:title" content="${escapeHtml(lessonSeoTitle)}" />
    <meta name="twitter:description" content="${escapeHtml(lessonMetaDesc)}" />
    <meta name="twitter:image" content="${escapeHtml(lessonOgImage)}" />
    <script>window.__initialUnitBootMap=window.__initialUnitBootMap||{};window.__initialUnitBootMap["${escapeHtml(route.unitId)}"]=fetch("/data/${escapeHtml(route.unitId)}.json").then(function(r){return r.ok?r.json():null;}).catch(function(){return null;});window.__initialUnitRuntimeMap=window.__initialUnitRuntimeMap||{};window.__initialUnitRuntimeMap["${escapeHtml(route.unitId)}"]=fetch("/data/unit_runtime/${escapeHtml(route.unitId)}.json").then(function(r){return r.ok?r.json():null;}).catch(function(){return null;});</script>
    <script type="application/ld+json">${JSON.stringify(lessonSchema)}</script>`;

          const lessonHtml = baseHtml
            .replace(/<title>[\s\S]*?<\/title>/, `<title>${escapeHtml(lessonSeoTitle)}</title>`)
            .replace(
              /<meta\s+name="description"\s+content="[^"]*"\s*\/?>/,
              `<meta name="description" content="${escapeHtml(lessonMetaDesc)}" />`,
            )
            .replace(
              /<link\s+rel="canonical"\s+href="[^"]*"\s*\/?>/,
              `<link rel="canonical" href="${escapeHtml(lessonCanonical)}" />`,
            )
            .replace(
              /<meta\s+property="og:title"\s+content="[^"]*"\s*\/?>/,
              `<meta property="og:title" content="${escapeHtml(lessonSeoTitle)}" />`,
            )
            .replace(
              /<meta\s+property="og:description"\s+content="[^"]*"\s*\/?>/,
              `<meta property="og:description" content="${escapeHtml(lessonMetaDesc)}" />`,
            )
            .replace(
              /<meta\s+property="og:url"\s+content="[^"]*"\s*\/?>/,
              `<meta property="og:url" content="${escapeHtml(lessonCanonical)}" />`,
            )
            .replace('</head>', `${lessonExtraMeta}\n  </head>`)
            .replace(
              /<div class="content-container" id="main-content"[^>]*>[\s\S]*?<\/div>/,
              `<div class="content-container" id="main-content" tabindex="-1">${lessonBodyHtml}\n        </div>`,
            );

          const outLessonDir = path.join(outRouteDir, lessonSlug);
          fs.mkdirSync(outLessonDir, { recursive: true });
          fs.writeFileSync(path.join(outLessonDir, 'index.html'), lessonHtml, 'utf8');
          lessonSitemapUrls.push(lessonCanonical);
          generatedLessonCount++;
        });

        // 2c. Pre-render clean static permalink + smart-paste OpenGraph page for every Literary Companion (/reading/<slug>/)
        const outReadingBaseDir = path.join(distDir, 'reading');
        readings.forEach((reading, rIdx) => {
          const readingSlug = readingSlugs[rIdx];
          if (!readingSlug) return;
          const readingCanonical = `${SITE_ORIGIN}/reading/${readingSlug}/`;
          const readingSmartTitle = buildCleanReadingPageTitle(reading);
          const fullReadingTitle = stripPlainText(
            reading.book_title || reading.title || readingSmartTitle,
          );
          const authorLine = stripPlainText(reading.author || '');
          const contextSnippet = trimAtSentence(
            reading.historical_context || reading.context || reading.intro || route.metaDescription,
            158,
          );
          const extractPreview = trimAtSentence(reading.extract || '', 360);
          const vocabPreview = Array.isArray(reading.vocabVault)
            ? reading.vocabVault
                .slice(0, 6)
                .map(
                  (v) =>
                    `${stripPlainText(v.word || v.term)}: ${stripPlainText(v.definition || v.meaning)}`,
                )
                .filter(Boolean)
            : [];
          const pairedLessonIdx =
            typeof reading.lesson_index === 'number' &&
            reading.lesson_index >= 0 &&
            reading.lesson_index < lessons.length
              ? reading.lesson_index
              : rIdx < lessons.length
                ? rIdx
                : 0;
          const pairedLessonSlug = lessonSlugs[pairedLessonIdx] || '';
          const pairedLessonTitle = lessons[pairedLessonIdx]
            ? stripPlainText(lessons[pairedLessonIdx].title || `Enquiry ${pairedLessonIdx + 1}`)
            : '';

          const readingSchema = {
            '@context': 'https://schema.org',
            '@graph': [
              {
                '@type': 'BreadcrumbList',
                itemListElement: [
                  {
                    '@type': 'ListItem',
                    position: 1,
                    name: 'HistoryStep',
                    item: `${SITE_ORIGIN}/`,
                  },
                  { '@type': 'ListItem', position: 2, name: route.heading, item: canonicalUrl },
                  {
                    '@type': 'ListItem',
                    position: 3,
                    name: fullReadingTitle,
                    item: readingCanonical,
                  },
                ],
              },
              {
                '@type': 'LearningResource',
                name: readingSmartTitle,
                headline: fullReadingTitle,
                description: contextSnippet,
                url: readingCanonical,
                educationalLevel: route.keyStage,
                learningResourceType: [
                  'Read-Aloud Companion',
                  'Historical Literature',
                  'Guided Reading',
                ],
                inLanguage: 'en-GB',
                isPartOf: { '@type': 'Course', name: route.heading, url: canonicalUrl },
                provider: {
                  '@type': 'EducationalOrganization',
                  name: 'HistoryStep',
                  url: `${SITE_ORIGIN}/`,
                },
              },
            ],
          };

          const readingBodyHtml = `
          <article class="seo-reading-prerender" style="max-width: 900px; margin: 24px auto; padding: 20px;">
            <nav aria-label="Breadcrumb" style="display: flex; flex-wrap: wrap; align-items: center; gap: 6px; font-size: 0.85rem; margin-bottom: 10px;">
              <a href="/">All Courses</a> <span aria-hidden="true">&rsaquo;</span> <a href="/${escapeHtml(route.slug)}/">${escapeHtml(shortCourseTitle)}</a>${
                pairedLessonSlug
                  ? ` <span aria-hidden="true">&rsaquo;</span> <a href="/${escapeHtml(route.slug)}/${escapeHtml(pairedLessonSlug)}/">${escapeHtml(pairedLessonTitle)}</a>`
                  : ''
              }
            </nav>
            <p style="font-size: 0.82rem; text-transform: uppercase; letter-spacing: 0.05em; opacity: 0.8; margin-bottom: 6px;">${escapeHtml(route.keyStage)} Read-Aloud &amp; Literary Companion</p>
            <h1 style="font-size: 1.7rem; margin-bottom: 8px;">${escapeHtml(fullReadingTitle)}</h1>
            ${authorLine ? `<p style="font-size: 0.96rem; opacity: 0.85; margin-bottom: 14px;"><strong>Source / Author:</strong> ${escapeHtml(authorLine)}</p>` : ''}
            <p style="line-height: 1.65; margin-bottom: 16px;">${escapeHtml(contextSnippet)}</p>
            ${extractPreview ? `<blockquote style="border-left: 3px solid #94a3b8; padding-left: 14px; margin: 0 0 18px 0; font-style: italic; line-height: 1.65;">${escapeHtml(extractPreview)}</blockquote>` : ''}
            ${
              vocabPreview.length > 0
                ? `<h2 style="font-size: 1.12rem; margin-bottom: 8px;">Key Historical &amp; Literary Vocabulary</h2>
            <ul style="line-height: 1.7; padding-left: 20px; margin-bottom: 18px;">
              ${vocabPreview.map((v) => `<li>${escapeHtml(v)}</li>`).join('\n              ')}
            </ul>`
                : ''
            }
            <nav aria-label="Reading Navigation" style="font-size: 0.88rem; line-height: 1.8; border-top: 1px solid rgba(148,163,184,0.25); padding-top: 14px;">
              ${pairedLessonSlug ? `<a href="/${escapeHtml(route.slug)}/${escapeHtml(pairedLessonSlug)}/" style="font-weight: 700; margin-right: 14px;">&larr; Paired Enquiry Lesson</a>` : ''}
              <a href="/${escapeHtml(route.slug)}/" style="margin-right: 14px;">Course Overview</a>
              <a href="/library/" style="font-weight: 700; margin-right: 14px;">The Library (All Stories)</a>
              <a href="/" style="margin-right: 14px;">All Courses</a>
              <a href="/about" style="margin-right: 14px;">About &amp; Standards</a>
              <a href="/privacy">Privacy &amp; Cookies</a>
            </nav>
          </article>`;

          const bootPayload = JSON.stringify({
            unitId: route.unitId,
            readingIndex: rIdx,
            slug: readingSlug,
          });
          const readingExtraMeta = `    <meta property="og:image" content="${escapeHtml(ogImageUrl)}" />
    <meta name="twitter:card" content="summary_large_image" />
    <meta name="twitter:title" content="${escapeHtml(readingSmartTitle)}" />
    <meta name="twitter:description" content="${escapeHtml(contextSnippet)}" />
    <meta name="twitter:image" content="${escapeHtml(ogImageUrl)}" />
    <script>window.__initialReadingRoute=${bootPayload};window.__initialUnitBootMap=window.__initialUnitBootMap||{};window.__initialUnitBootMap["${escapeHtml(route.unitId)}"]=fetch("/data/${escapeHtml(route.unitId)}.json").then(function(r){return r.ok?r.json():null;}).catch(function(){return null;});</script>
    <script type="application/ld+json">${JSON.stringify(readingSchema)}</script>`;

          const readingHtml = baseHtml
            .replace(/<title>[\s\S]*?<\/title>/, `<title>${escapeHtml(readingSmartTitle)}</title>`)
            .replace(
              /<meta\s+name="description"\s+content="[^"]*"\s*\/?>/,
              `<meta name="description" content="${escapeHtml(contextSnippet)}" />`,
            )
            .replace(
              /<link\s+rel="canonical"\s+href="[^"]*"\s*\/?>/,
              `<link rel="canonical" href="${escapeHtml(readingCanonical)}" />`,
            )
            .replace(
              /<meta\s+property="og:title"\s+content="[^"]*"\s*\/?>/,
              `<meta property="og:title" content="${escapeHtml(readingSmartTitle)}" />`,
            )
            .replace(
              /<meta\s+property="og:description"\s+content="[^"]*"\s*\/?>/,
              `<meta property="og:description" content="${escapeHtml(contextSnippet)}" />`,
            )
            .replace(
              /<meta\s+property="og:url"\s+content="[^"]*"\s*\/?>/,
              `<meta property="og:url" content="${escapeHtml(readingCanonical)}" />`,
            )
            .replace('</head>', `${readingExtraMeta}\n  </head>`)
            .replace(
              /<div class="content-container" id="main-content"[^>]*>[\s\S]*?<\/div>/,
              `<div class="content-container" id="main-content" tabindex="-1">${readingBodyHtml}\n        </div>`,
            );

          const outReadDir = path.join(outReadingBaseDir, readingSlug);
          fs.mkdirSync(outReadDir, { recursive: true });
          fs.writeFileSync(path.join(outReadDir, 'index.html'), readingHtml, 'utf8');
          readingSitemapUrls.push(readingCanonical);
          generatedReadingCount++;
        });
      }

      // 3. /schools/ and /international/ mothballed during zero-risk pupil site firewall (302 -> / via _redirects)

      // 3b. Generate dedicated static SEO gallery page for /escape-rooms/ + 10 individual topic-searchable mission pages
      const escapeGalleryCanonical = `${SITE_ORIGIN}/${ESCAPE_ROOMS_GALLERY_SEO.slug}/`;
      const escapeGalleryOgImg = `${SITE_ORIGIN}${ESCAPE_ROOMS_GALLERY_SEO.ogImage}`;
      const escapeGallerySchema = {
        '@context': 'https://schema.org',
        '@graph': [
          {
            '@type': 'BreadcrumbList',
            itemListElement: [
              { '@type': 'ListItem', position: 1, name: 'HistoryStep', item: `${SITE_ORIGIN}/` },
              {
                '@type': 'ListItem',
                position: 2,
                name: ESCAPE_ROOMS_GALLERY_SEO.heading,
                item: escapeGalleryCanonical,
              },
            ],
          },
          {
            '@type': 'CollectionPage',
            name: ESCAPE_ROOMS_GALLERY_SEO.seoTitle,
            description: ESCAPE_ROOMS_GALLERY_SEO.metaDescription,
            url: escapeGalleryCanonical,
            inLanguage: 'en-GB',
            mainEntity: {
              '@type': 'ItemList',
              itemListElement: ESCAPE_ROOMS_CATALOG.map((item, idx) => ({
                '@type': 'ListItem',
                position: idx + 1,
                name: item.title,
                url: `${SITE_ORIGIN}/escape-rooms/${item.slug}/`,
              })),
            },
          },
        ],
      };
      const escapeGalleryBodyHtml = `
          <article class="seo-escape-rooms-prerender" style="max-width: 980px; margin: 24px auto; padding: 20px;">
            <h1 style="font-size: 1.85rem; margin-bottom: 10px;">${escapeHtml(ESCAPE_ROOMS_GALLERY_SEO.heading)}</h1>
            <p style="line-height: 1.65; margin-bottom: 18px;">${escapeHtml(ESCAPE_ROOMS_GALLERY_SEO.metaDescription)}</p>
            <ul style="line-height: 1.8; padding-left: 22px; margin-bottom: 20px;">
              ${ESCAPE_ROOMS_CATALOG.map(
                (item) =>
                  `<li><a href="/escape-rooms/${escapeHtml(item.slug)}/"><strong>${escapeHtml(item.title)}</strong> (${escapeHtml(item.era)})</a> — ${escapeHtml(item.boardTags.join(', '))}. ${escapeHtml(item.curriculumFocus)}.</li>`,
              ).join('\n              ')}
            </ul>
            <nav aria-label="Related Navigation" style="font-size: 0.88rem; border-top: 1px solid rgba(148,163,184,0.25); padding-top: 14px;">
              <a href="/" style="font-weight: 700; margin-right: 14px;">&larr; All Courses Home</a>
              <a href="/research-labs/" style="font-weight: 700; margin-right: 14px;">History Research Labs</a>
              <a href="/privacy">Privacy &amp; Cookies</a>
            </nav>
          </article>`;
      const escapeGalleryHtml = baseHtml
        .replace(
          /<title>[\s\S]*?<\/title>/,
          `<title>${escapeHtml(ESCAPE_ROOMS_GALLERY_SEO.seoTitle)}</title>`,
        )
        .replace(
          /<meta\s+name="description"\s+content="[^"]*"\s*\/?>/,
          `<meta name="description" content="${escapeHtml(ESCAPE_ROOMS_GALLERY_SEO.metaDescription)}" />`,
        )
        .replace(
          /<link\s+rel="canonical"\s+href="[^"]*"\s*\/?>/,
          `<link rel="canonical" href="${escapeHtml(escapeGalleryCanonical)}" />`,
        )
        .replace(
          /<meta\s+property="og:title"\s+content="[^"]*"\s*\/?>/,
          `<meta property="og:title" content="${escapeHtml(ESCAPE_ROOMS_GALLERY_SEO.seoTitle)}" />`,
        )
        .replace(
          /<meta\s+property="og:description"\s+content="[^"]*"\s*\/?>/,
          `<meta property="og:description" content="${escapeHtml(ESCAPE_ROOMS_GALLERY_SEO.metaDescription)}" />`,
        )
        .replace(
          /<meta\s+property="og:url"\s+content="[^"]*"\s*\/?>/,
          `<meta property="og:url" content="${escapeHtml(escapeGalleryCanonical)}" />`,
        )
        .replace(
          '</head>',
          `    <meta property="og:image" content="${escapeHtml(escapeGalleryOgImg)}" />\n    <meta name="twitter:card" content="summary_large_image" />\n    <script type="application/ld+json">${JSON.stringify(escapeGallerySchema)}</script>\n  </head>`,
        )
        .replace(
          /<div class="content-container" id="main-content"[^>]*>[\s\S]*?<\/div>/,
          `<div class="content-container" id="main-content" tabindex="-1">${escapeGalleryBodyHtml}\n        </div>`,
        );
      const escapeRoomsBaseDir = path.join(distDir, ESCAPE_ROOMS_GALLERY_SEO.slug);
      fs.mkdirSync(escapeRoomsBaseDir, { recursive: true });
      fs.writeFileSync(path.join(escapeRoomsBaseDir, 'index.html'), escapeGalleryHtml, 'utf8');

      const escapeSitemapUrls = [escapeGalleryCanonical];
      const unitRouteMap = new Map(SEO_UNIT_ROUTES.map((r) => [r.unitId, r]));

      for (const item of ESCAPE_ROOMS_CATALOG) {
        const itemCanonical = `${SITE_ORIGIN}/escape-rooms/${item.slug}/`;
        const itemOgImg = `${SITE_ORIGIN}${item.coverImage}`;
        const relatedRoutes = (item.featuredUnits || [])
          .map((uid) => unitRouteMap.get(uid))
          .filter(Boolean);
        const itemSchema = {
          '@context': 'https://schema.org',
          '@graph': [
            {
              '@type': 'BreadcrumbList',
              itemListElement: [
                { '@type': 'ListItem', position: 1, name: 'HistoryStep', item: `${SITE_ORIGIN}/` },
                {
                  '@type': 'ListItem',
                  position: 2,
                  name: 'Escape Rooms & Missions',
                  item: escapeGalleryCanonical,
                },
                { '@type': 'ListItem', position: 3, name: item.title, item: itemCanonical },
              ],
            },
            {
              '@type': 'LearningResource',
              name: item.title,
              headline: item.seoTitle,
              description: item.metaDescription,
              url: itemCanonical,
              image: itemOgImg,
              inLanguage: 'en-GB',
              isAccessibleForFree: true,
              learningResourceType: item.categoryLabel,
              educationalLevel: item.keyStages.join(', '),
              keywords: [...item.boardTags, ...(item.keywords || [])].join(', '),
              provider: {
                '@type': 'EducationalOrganization',
                name: 'HistoryStep',
                url: `${SITE_ORIGIN}/`,
              },
            },
          ],
        };
        const itemBodyHtml = `
          <article class="seo-escape-room-detail" style="max-width: 920px; margin: 24px auto; padding: 20px;">
            <p style="font-size: 0.85rem; font-weight: 700; margin-bottom: 6px;">HistoryStep &bull; ${escapeHtml(item.categoryLabel)} &bull; ${escapeHtml(item.era)}</p>
            <h1 style="font-size: 1.8rem; margin-bottom: 10px;">${escapeHtml(item.title)}</h1>
            <p style="line-height: 1.65; margin-bottom: 14px;">${escapeHtml(item.metaDescription)}</p>
            <p style="line-height: 1.6; margin-bottom: 14px;"><strong>Curriculum &amp; Exam Boards:</strong> ${escapeHtml(item.boardTags.join(' • '))}</p>
            <p style="line-height: 1.6; margin-bottom: 18px;"><strong>Topics Covered:</strong> ${escapeHtml(item.curriculumFocus)}</p>
            <nav aria-label="Related History Courses" style="font-size: 0.88rem; line-height: 1.8; border-top: 1px solid rgba(148,163,184,0.25); padding-top: 14px;">
              <a href="/escape-rooms/" style="font-weight: 700; margin-right: 14px;">&larr; All Escape Rooms &amp; Missions</a>
              ${relatedRoutes.map((r) => `<a href="/${escapeHtml(r.slug)}/" style="margin-right: 12px;">${escapeHtml(r.heading)}</a>`).join('\n              ')}
            </nav>
          </article>`;
        const itemHtml = baseHtml
          .replace(/<title>[\s\S]*?<\/title>/, `<title>${escapeHtml(item.seoTitle)}</title>`)
          .replace(
            /<meta\s+name="description"\s+content="[^"]*"\s*\/?>/,
            `<meta name="description" content="${escapeHtml(item.metaDescription)}" />`,
          )
          .replace(
            /<link\s+rel="canonical"\s+href="[^"]*"\s*\/?>/,
            `<link rel="canonical" href="${escapeHtml(itemCanonical)}" />`,
          )
          .replace(
            /<meta\s+property="og:title"\s+content="[^"]*"\s*\/?>/,
            `<meta property="og:title" content="${escapeHtml(item.seoTitle)}" />`,
          )
          .replace(
            /<meta\s+property="og:description"\s+content="[^"]*"\s*\/?>/,
            `<meta property="og:description" content="${escapeHtml(item.metaDescription)}" />`,
          )
          .replace(
            /<meta\s+property="og:url"\s+content="[^"]*"\s*\/?>/,
            `<meta property="og:url" content="${escapeHtml(itemCanonical)}" />`,
          )
          .replace(
            '</head>',
            `    <meta name="keywords" content="${escapeHtml([...item.boardTags, ...(item.keywords || [])].join(', '))}" />\n    <meta property="og:image" content="${escapeHtml(itemOgImg)}" />\n    <meta name="twitter:card" content="summary_large_image" />\n    <script type="application/ld+json">${JSON.stringify(itemSchema)}</script>\n  </head>`,
          )
          .replace(
            /<div class="content-container" id="main-content"[^>]*>[\s\S]*?<\/div>/,
            `<div class="content-container" id="main-content" tabindex="-1">${itemBodyHtml}\n        </div>`,
          );
        const itemOutDir = path.join(escapeRoomsBaseDir, item.slug);
        fs.mkdirSync(itemOutDir, { recursive: true });
        fs.writeFileSync(path.join(itemOutDir, 'index.html'), itemHtml, 'utf8');
        escapeSitemapUrls.push(itemCanonical);
      }

      // 3c. Generate dedicated static SEO hub (/research-labs/) + individual lab pages
      const researchLabsHubCanonical = `${SITE_ORIGIN}/${RESEARCH_LABS_HUB_SEO.slug}/`;
      const researchLabsHubSchema = {
        '@context': 'https://schema.org',
        '@graph': [
          {
            '@type': 'BreadcrumbList',
            itemListElement: [
              { '@type': 'ListItem', position: 1, name: 'HistoryStep', item: `${SITE_ORIGIN}/` },
              {
                '@type': 'ListItem',
                position: 2,
                name: RESEARCH_LABS_HUB_SEO.heading,
                item: researchLabsHubCanonical,
              },
            ],
          },
          {
            '@type': 'CollectionPage',
            name: RESEARCH_LABS_HUB_SEO.seoTitle,
            description: RESEARCH_LABS_HUB_SEO.metaDescription,
            url: researchLabsHubCanonical,
            inLanguage: 'en-GB',
            mainEntity: {
              '@type': 'ItemList',
              itemListElement: RESEARCH_LABS_REGISTRY.map((lab, idx) => ({
                '@type': 'ListItem',
                position: idx + 1,
                name: lab.title,
                url: `${SITE_ORIGIN}${getResearchLabCleanPath(lab)}`,
              })),
            },
          },
        ],
      };
      const researchLabsHubBodyHtml = `
          <article class="seo-research-labs-prerender" style="max-width: 980px; margin: 24px auto; padding: 20px;">
            <h1 style="font-size: 1.85rem; margin-bottom: 10px;">${escapeHtml(RESEARCH_LABS_HUB_SEO.heading)}</h1>
            <p style="line-height: 1.65; margin-bottom: 18px;">${escapeHtml(RESEARCH_LABS_HUB_SEO.metaDescription)}</p>
            <ul style="line-height: 1.8; padding-left: 22px; margin-bottom: 20px;">
              ${RESEARCH_LABS_REGISTRY.map(
                (lab) =>
                  `<li><a href="${escapeHtml(getResearchLabCleanPath(lab))}"><strong>${escapeHtml(lab.title)}</strong></a> — ${escapeHtml(stripPlainText(lab.overviewSummary))}${lab.researchLog?.hypothesis ? ` ${escapeHtml(stripPlainText(lab.researchLog.hypothesis))}` : ''}</li>`,
              ).join('\n              ')}
            </ul>
            <nav aria-label="Related Navigation" style="font-size: 0.88rem; border-top: 1px solid rgba(148,163,184,0.25); padding-top: 14px;">
              <a href="/" style="font-weight: 700; margin-right: 14px;">&larr; All Courses Home</a>
              <a href="/escape-rooms/" style="font-weight: 700; margin-right: 14px;">History Escape Rooms</a>
              <a href="/privacy">Privacy &amp; Cookies</a>
            </nav>
          </article>`;
      const researchLabsHubHtml = baseHtml
        .replace(
          /<title>[\s\S]*?<\/title>/,
          `<title>${escapeHtml(RESEARCH_LABS_HUB_SEO.seoTitle)}</title>`,
        )
        .replace(
          /<meta\s+name="description"\s+content="[^"]*"\s*\/?>/,
          `<meta name="description" content="${escapeHtml(RESEARCH_LABS_HUB_SEO.metaDescription)}" />`,
        )
        .replace(
          /<link\s+rel="canonical"\s+href="[^"]*"\s*\/?>/,
          `<link rel="canonical" href="${escapeHtml(researchLabsHubCanonical)}" />`,
        )
        .replace(
          /<meta\s+property="og:title"\s+content="[^"]*"\s*\/?>/,
          `<meta property="og:title" content="${escapeHtml(RESEARCH_LABS_HUB_SEO.seoTitle)}" />`,
        )
        .replace(
          /<meta\s+property="og:description"\s+content="[^"]*"\s*\/?>/,
          `<meta property="og:description" content="${escapeHtml(RESEARCH_LABS_HUB_SEO.metaDescription)}" />`,
        )
        .replace(
          /<meta\s+property="og:url"\s+content="[^"]*"\s*\/?>/,
          `<meta property="og:url" content="${escapeHtml(researchLabsHubCanonical)}" />`,
        )
        .replace(
          '</head>',
          `    <meta name="twitter:card" content="summary" />\n    <script type="application/ld+json">${JSON.stringify(researchLabsHubSchema)}</script>\n  </head>`,
        )
        .replace(
          /<div class="content-container" id="main-content"[^>]*>[\s\S]*?<\/div>/,
          `<div class="content-container" id="main-content" tabindex="-1">${researchLabsHubBodyHtml}\n        </div>`,
        );
      const researchLabsBaseDir = path.join(distDir, RESEARCH_LABS_HUB_SEO.slug);
      fs.mkdirSync(researchLabsBaseDir, { recursive: true });
      fs.writeFileSync(path.join(researchLabsBaseDir, 'index.html'), researchLabsHubHtml, 'utf8');

      const researchLabSitemapUrls = [researchLabsHubCanonical];

      for (const lab of RESEARCH_LABS_SEO_PAGES) {
        const labCanonical = `${SITE_ORIGIN}${getResearchLabCleanPath(lab)}`;
        const labSchema = {
          '@context': 'https://schema.org',
          '@graph': [
            {
              '@type': 'BreadcrumbList',
              itemListElement: [
                { '@type': 'ListItem', position: 1, name: 'HistoryStep', item: `${SITE_ORIGIN}/` },
                {
                  '@type': 'ListItem',
                  position: 2,
                  name: 'History Research Labs',
                  item: researchLabsHubCanonical,
                },
                { '@type': 'ListItem', position: 3, name: lab.title, item: labCanonical },
              ],
            },
            {
              '@type': 'LearningResource',
              name: lab.title,
              headline: lab.seoTitle,
              description: lab.metaDescription,
              url: labCanonical,
              inLanguage: 'en-GB',
              isAccessibleForFree: true,
              learningResourceType: 'Interactive History Research Lab',
              educationalLevel: (lab.keyStages || ['KS3', 'GCSE']).join(', '),
              keywords: (lab.keywords || []).join(', '),
              provider: {
                '@type': 'EducationalOrganization',
                name: 'HistoryStep',
                url: `${SITE_ORIGIN}/`,
              },
            },
          ],
        };
        const groundingList = Array.isArray(lab.researchLog?.grounding)
          ? lab.researchLog.grounding
              .map((g) => `<li>${escapeHtml(stripPlainText(g))}</li>`)
              .join('\n              ')
          : '';
        const otherLabsNav = RESEARCH_LABS_REGISTRY.filter((other) => other.labSlug !== lab.labSlug)
          .map(
            (other) =>
              `<a href="${escapeHtml(getResearchLabCleanPath(other))}" style="margin-right: 12px;">${escapeHtml(other.title)}</a>`,
          )
          .join('\n              ');
        const labBodyHtml = `
          <article class="seo-research-lab-prerender" style="max-width: 920px; margin: 24px auto; padding: 20px;">
            <p style="font-size: 0.85rem; font-weight: 700; margin-bottom: 6px;">HistoryStep &bull; History Research Labs &bull; ${escapeHtml((lab.keyStages || ['KS3', 'GCSE']).join(' &amp; '))}</p>
            <h1 style="font-size: 1.8rem; margin-bottom: 10px;">${escapeHtml(lab.title)}</h1>
            <p style="line-height: 1.65; margin-bottom: 14px;">${escapeHtml(stripPlainText(lab.heroSubtitle || lab.metaDescription))}</p>
            ${
              lab.researchLog?.hypothesis
                ? `<h2 style="font-size: 1.15rem; margin-bottom: 8px;">Research &amp; Pedagogical Grounding</h2>
            <p style="line-height: 1.6; margin-bottom: 12px;">${escapeHtml(stripPlainText(lab.researchLog.hypothesis))}</p>`
                : ''
            }
            ${groundingList ? `<ul style="line-height: 1.7; padding-left: 22px; margin-bottom: 18px;">\n              ${groundingList}\n            </ul>` : ''}
            <nav aria-label="Research Labs Navigation" style="font-size: 0.88rem; line-height: 1.8; border-top: 1px solid rgba(148,163,184,0.25); padding-top: 14px;">
              <a href="/research-labs/" style="font-weight: 700; margin-right: 14px;">&larr; All History Research Labs</a>
              ${otherLabsNav}
              <a href="/privacy">Privacy &amp; Cookies</a>
            </nav>
          </article>`;
        const labHtml = baseHtml
          .replace(/<title>[\s\S]*?<\/title>/, `<title>${escapeHtml(lab.seoTitle)}</title>`)
          .replace(
            /<meta\s+name="description"\s+content="[^"]*"\s*\/?>/,
            `<meta name="description" content="${escapeHtml(lab.metaDescription)}" />`,
          )
          .replace(
            /<link\s+rel="canonical"\s+href="[^"]*"\s*\/?>/,
            `<link rel="canonical" href="${escapeHtml(labCanonical)}" />`,
          )
          .replace(
            /<meta\s+property="og:title"\s+content="[^"]*"\s*\/?>/,
            `<meta property="og:title" content="${escapeHtml(lab.seoTitle)}" />`,
          )
          .replace(
            /<meta\s+property="og:description"\s+content="[^"]*"\s*\/?>/,
            `<meta property="og:description" content="${escapeHtml(lab.metaDescription)}" />`,
          )
          .replace(
            /<meta\s+property="og:url"\s+content="[^"]*"\s*\/?>/,
            `<meta property="og:url" content="${escapeHtml(labCanonical)}" />`,
          )
          .replace(
            '</head>',
            `    <meta name="keywords" content="${escapeHtml((lab.keywords || []).join(', '))}" />\n    <meta name="twitter:card" content="summary" />\n    <script type="application/ld+json">${JSON.stringify(labSchema)}</script>\n  </head>`,
          )
          .replace(
            /<div class="content-container" id="main-content"[^>]*>[\s\S]*?<\/div>/,
            `<div class="content-container" id="main-content" tabindex="-1">${labBodyHtml}\n        </div>`,
          );
        const labOutDir = path.join(researchLabsBaseDir, lab.labSlug);
        fs.mkdirSync(labOutDir, { recursive: true });
        fs.writeFileSync(path.join(labOutDir, 'index.html'), labHtml, 'utf8');
        researchLabSitemapUrls.push(labCanonical);
      }

      // 3d. Generate dedicated static SEO hub (/library/) linking all 28 Anthology units & 173 /reading/<slug>/ stories
      const libraryHubCanonical = `${SITE_ORIGIN}/${LIBRARY_HUB_SEO.slug}/`;
      const libraryIndexPath = path.resolve(process.cwd(), 'public', 'data', 'library_index.json');
      const libraryIndexData = fs.existsSync(libraryIndexPath)
        ? JSON.parse(fs.readFileSync(libraryIndexPath, 'utf8'))
        : { units: [], stories: [] };
      const libraryHubSchema = {
        '@context': 'https://schema.org',
        '@graph': [
          {
            '@type': 'BreadcrumbList',
            itemListElement: [
              { '@type': 'ListItem', position: 1, name: 'HistoryStep', item: `${SITE_ORIGIN}/` },
              {
                '@type': 'ListItem',
                position: 2,
                name: LIBRARY_HUB_SEO.heading,
                item: libraryHubCanonical,
              },
            ],
          },
          {
            '@type': 'CollectionPage',
            name: LIBRARY_HUB_SEO.seoTitle,
            description: LIBRARY_HUB_SEO.metaDescription,
            url: libraryHubCanonical,
            inLanguage: 'en-GB',
            mainEntity: {
              '@type': 'ItemList',
              itemListElement: (libraryIndexData.stories || []).map((st, idx) => ({
                '@type': 'ListItem',
                position: idx + 1,
                name: st.t,
                url: `${SITE_ORIGIN}${st.cp}`,
              })),
            },
          },
        ],
      };
      const libraryHubBodyHtml = `
          <article class="seo-library-prerender" style="max-width: 980px; margin: 24px auto; padding: 20px;">
            <h1 style="font-size: 1.85rem; margin-bottom: 10px;">${escapeHtml(LIBRARY_HUB_SEO.heading)}</h1>
            <p style="line-height: 1.65; margin-bottom: 18px;">${escapeHtml(LIBRARY_HUB_SEO.metaDescription)}</p>
            <h2 style="font-size: 1.2rem; margin-bottom: 10px;">All ${(libraryIndexData.units || []).length} KS2 &amp; KS3 Story Anthologies</h2>
            <ul style="line-height: 1.8; padding-left: 22px; margin-bottom: 20px;">
              ${(libraryIndexData.units || [])
                .map(
                  (u) =>
                    `<li><strong>${escapeHtml(u.st)}</strong> (${escapeHtml(u.yr)}, ${escapeHtml(u.dates)}) — ${u.n} voiced stories &amp; printable Anthology PDF.</li>`,
                )
                .join('\n              ')}
            </ul>
            <h2 style="font-size: 1.2rem; margin-bottom: 10px;">All ${(libraryIndexData.stories || []).length} Read-Aloud Stories</h2>
            <ul style="line-height: 1.75; padding-left: 22px; margin-bottom: 20px;">
              ${(libraryIndexData.stories || [])
                .map(
                  (st) =>
                    `<li><a href="${escapeHtml(st.cp)}"><strong>${escapeHtml(st.t)}</strong></a> (${escapeHtml(st.dl)}, ${escapeHtml(st.yr)}) — ${escapeHtml(st.ut)}.</li>`,
                )
                .join('\n              ')}
            </ul>
            <nav aria-label="Related Navigation" style="font-size: 0.88rem; border-top: 1px solid rgba(148,163,184,0.25); padding-top: 14px;">
              <a href="/" style="font-weight: 700; margin-right: 14px;">&larr; All Courses Home</a>
              <a href="/research-labs/" style="font-weight: 700; margin-right: 14px;">History Research Labs</a>
              <a href="/escape-rooms/" style="font-weight: 700; margin-right: 14px;">History Escape Rooms</a>
              <a href="/privacy">Privacy &amp; Cookies</a>
            </nav>
          </article>`;
      const libraryHubHtml = baseHtml
        .replace(
          /<title>[\s\S]*?<\/title>/,
          `<title>${escapeHtml(LIBRARY_HUB_SEO.seoTitle)}</title>`,
        )
        .replace(
          /<meta\s+name="description"\s+content="[^"]*"\s*\/?>/,
          `<meta name="description" content="${escapeHtml(LIBRARY_HUB_SEO.metaDescription)}" />`,
        )
        .replace(
          /<link\s+rel="canonical"\s+href="[^"]*"\s*\/?>/,
          `<link rel="canonical" href="${escapeHtml(libraryHubCanonical)}" />`,
        )
        .replace(
          /<meta\s+property="og:title"\s+content="[^"]*"\s*\/?>/,
          `<meta property="og:title" content="${escapeHtml(LIBRARY_HUB_SEO.seoTitle)}" />`,
        )
        .replace(
          /<meta\s+property="og:description"\s+content="[^"]*"\s*\/?>/,
          `<meta property="og:description" content="${escapeHtml(LIBRARY_HUB_SEO.metaDescription)}" />`,
        )
        .replace(
          /<meta\s+property="og:url"\s+content="[^"]*"\s*\/?>/,
          `<meta property="og:url" content="${escapeHtml(libraryHubCanonical)}" />`,
        )
        .replace(
          '</head>',
          `    <script type="application/ld+json">${JSON.stringify(libraryHubSchema)}</script>\n  </head>`,
        )
        .replace(
          /(<div class="content-container" id="main-content" tabindex="-1">)[\s\S]*?(<\/div>\s*<!-- Global Independent Publisher)/,
          `$1\n${libraryHubBodyHtml}\n        $2`,
        );
      const libraryOutDir = path.join(distDir, LIBRARY_HUB_SEO.slug);
      fs.mkdirSync(libraryOutDir, { recursive: true });
      fs.writeFileSync(path.join(libraryOutDir, 'index.html'), libraryHubHtml, 'utf8');

      // 3e. Generate static SEO hubs for /schools/, /international/, /planner/ & /recaps/ (100% Free Sharing)
      const schoolsCanonical = `${SITE_ORIGIN}/${SCHOOLS_SEO_PAGE.slug}/`;
      const intlCanonical = `${SITE_ORIGIN}/${INTERNATIONAL_SEO_PAGE.slug}/`;
      const plannerCanonical = `${SITE_ORIGIN}/${PLANNER_SEO_PAGE.slug}/`;
      const recapsCanonical = `${SITE_ORIGIN}/${RECAPS_SEO_PAGE.slug}/`;
      const ks3SeoRoutes = SEO_UNIT_ROUTES.filter((r) => r.keyStage.startsWith('Key Stage 3'));
      const gcseIgcseSeoRoutes = SEO_UNIT_ROUTES.filter(
        (r) => r.keyStage.startsWith('GCSE') || r.keyStage.startsWith('IGCSE'),
      );

      const buildStaticHubHtml = (seoMeta, canonicalUrl, schemaObj, bodyHtml) =>
        baseHtml
          .replace(/<title>[\s\S]*?<\/title>/, `<title>${escapeHtml(seoMeta.seoTitle)}</title>`)
          .replace(
            /<meta\s+name="description"\s+content="[^"]*"\s*\/?>/,
            `<meta name="description" content="${escapeHtml(seoMeta.metaDescription)}" />`,
          )
          .replace(
            /<link\s+rel="canonical"\s+href="[^"]*"\s*\/?>/,
            `<link rel="canonical" href="${escapeHtml(canonicalUrl)}" />`,
          )
          .replace(
            /<meta\s+property="og:title"\s+content="[^"]*"\s*\/?>/,
            `<meta property="og:title" content="${escapeHtml(seoMeta.seoTitle)}" />`,
          )
          .replace(
            /<meta\s+property="og:description"\s+content="[^"]*"\s*\/?>/,
            `<meta property="og:description" content="${escapeHtml(seoMeta.metaDescription)}" />`,
          )
          .replace(
            /<meta\s+property="og:url"\s+content="[^"]*"\s*\/?>/,
            `<meta property="og:url" content="${escapeHtml(canonicalUrl)}" />`,
          )
          .replace(
            '</head>',
            `    <meta name="twitter:card" content="summary" />\n    <script type="application/ld+json">${JSON.stringify(schemaObj)}</script>\n  </head>`,
          )
          .replace(
            /(<div class="content-container" id="main-content" tabindex="-1">)[\s\S]*?(<\/div>\s*<!-- Global Independent Publisher)/,
            `$1\n${bodyHtml}\n        $2`,
          );

      const schoolsSchema = {
        '@context': 'https://schema.org',
        '@type': 'CollectionPage',
        name: SCHOOLS_SEO_PAGE.seoTitle,
        description: SCHOOLS_SEO_PAGE.metaDescription,
        url: schoolsCanonical,
        inLanguage: 'en-GB',
        isAccessibleForFree: true,
      };
      const schoolsBodyHtml = `
          <article class="seo-schools-prerender" style="max-width: 960px; margin: 24px auto; padding: 20px;">
            <h1 style="font-size: 1.85rem; margin-bottom: 10px;">${escapeHtml(SCHOOLS_SEO_PAGE.heading)}</h1>
            <p style="line-height: 1.65; margin-bottom: 16px;">${escapeHtml(SCHOOLS_SEO_PAGE.metaDescription)}</p>
            <p style="line-height: 1.65; margin-bottom: 16px;">Every online lesson, studio audio track, quiz, Teacher Guide, and single-lesson printable sheet is 100% free to use and share — zero subscriptions, zero logins, and zero ads.</p>
            <nav aria-label="Teacher Hub Links" style="font-size: 0.92rem; line-height: 1.9;">
              <a href="/planner/" style="font-weight: 700; margin-right: 14px;">KS3 &rarr; GCSE Pathway Planner</a>
              <a href="/international/" style="margin-right: 14px;">International Schools (IGCSE)</a>
              <a href="/home-ed/" style="margin-right: 14px;">Home Education Guide</a>
              <a href="/">Browse All ${SEO_UNIT_ROUTES.length} Courses</a>
            </nav>
          </article>`;
      fs.mkdirSync(path.join(distDir, SCHOOLS_SEO_PAGE.slug), { recursive: true });
      fs.writeFileSync(
        path.join(distDir, SCHOOLS_SEO_PAGE.slug, 'index.html'),
        buildStaticHubHtml(SCHOOLS_SEO_PAGE, schoolsCanonical, schoolsSchema, schoolsBodyHtml),
        'utf8',
      );

      const intlSchema = {
        '@context': 'https://schema.org',
        '@type': 'CollectionPage',
        name: INTERNATIONAL_SEO_PAGE.seoTitle,
        description: INTERNATIONAL_SEO_PAGE.metaDescription,
        url: intlCanonical,
        inLanguage: 'en-GB',
        isAccessibleForFree: true,
      };
      const intlBodyHtml = `
          <article class="seo-international-prerender" style="max-width: 960px; margin: 24px auto; padding: 20px;">
            <h1 style="font-size: 1.85rem; margin-bottom: 10px;">${escapeHtml(INTERNATIONAL_SEO_PAGE.heading)}</h1>
            <p style="line-height: 1.65; margin-bottom: 16px;">${escapeHtml(INTERNATIONAL_SEO_PAGE.metaDescription)}</p>
            <nav aria-label="International Teacher Links" style="font-size: 0.92rem; line-height: 1.9;">
              <a href="/schools/" style="font-weight: 700; margin-right: 14px;">Teachers &amp; Schools Hub</a>
              <a href="/planner/" style="margin-right: 14px;">KS3 &rarr; GCSE Pathway Planner</a>
              <a href="/">Browse All ${SEO_UNIT_ROUTES.length} Courses</a>
            </nav>
          </article>`;
      fs.mkdirSync(path.join(distDir, INTERNATIONAL_SEO_PAGE.slug), { recursive: true });
      fs.writeFileSync(
        path.join(distDir, INTERNATIONAL_SEO_PAGE.slug, 'index.html'),
        buildStaticHubHtml(INTERNATIONAL_SEO_PAGE, intlCanonical, intlSchema, intlBodyHtml),
        'utf8',
      );

      const plannerSchema = {
        '@context': 'https://schema.org',
        '@type': 'WebApplication',
        name: PLANNER_SEO_PAGE.heading,
        description: PLANNER_SEO_PAGE.metaDescription,
        url: plannerCanonical,
        applicationCategory: 'EducationalApplication',
        operatingSystem: 'Any',
        inLanguage: 'en-GB',
        isAccessibleForFree: true,
        offers: { '@type': 'Offer', price: '0', priceCurrency: 'GBP' },
      };
      const plannerBodyHtml = `
          <article class="seo-planner-prerender" style="max-width: 960px; margin: 24px auto; padding: 20px;">
            <h1 style="font-size: 1.85rem; margin-bottom: 10px;">${escapeHtml(PLANNER_SEO_PAGE.heading)}</h1>
            <p style="line-height: 1.65; margin-bottom: 16px;">${escapeHtml(PLANNER_SEO_PAGE.metaDescription)}</p>
            <h2 style="font-size: 1.2rem; margin-bottom: 8px;">All ${ks3SeoRoutes.length} Key Stage 3 Units</h2>
            <ul style="line-height: 1.8; padding-left: 22px; margin-bottom: 18px;">
              ${ks3SeoRoutes
                .map(
                  (r) =>
                    `<li><a href="/${escapeHtml(r.slug)}/"><strong>${escapeHtml(r.heading)}</strong></a></li>`,
                )
                .join('\n              ')}
            </ul>
            <nav aria-label="Teacher Hub Links" style="font-size: 0.92rem; line-height: 1.9;">
              <a href="/schools/" style="font-weight: 700; margin-right: 14px;">&larr; Teachers &amp; Schools Hub</a>
              <a href="/">Browse All ${SEO_UNIT_ROUTES.length} Courses</a>
            </nav>
          </article>`;
      fs.mkdirSync(path.join(distDir, PLANNER_SEO_PAGE.slug), { recursive: true });
      fs.writeFileSync(
        path.join(distDir, PLANNER_SEO_PAGE.slug, 'index.html'),
        buildStaticHubHtml(PLANNER_SEO_PAGE, plannerCanonical, plannerSchema, plannerBodyHtml),
        'utf8',
      );

      const recapsSchema = {
        '@context': 'https://schema.org',
        '@type': 'CollectionPage',
        name: RECAPS_SEO_PAGE.heading,
        description: RECAPS_SEO_PAGE.metaDescription,
        url: recapsCanonical,
        inLanguage: 'en-GB',
        isAccessibleForFree: true,
      };
      const recapsBodyHtml = `
          <article class="seo-recaps-prerender" style="max-width: 960px; margin: 24px auto; padding: 20px;">
            <h1 style="font-size: 1.85rem; margin-bottom: 10px;">${escapeHtml(RECAPS_SEO_PAGE.heading)}</h1>
            <p style="line-height: 1.65; margin-bottom: 16px;">${escapeHtml(RECAPS_SEO_PAGE.metaDescription)}</p>
            <h2 style="font-size: 1.2rem; margin-bottom: 8px;">All ${gcseIgcseSeoRoutes.length} GCSE &amp; IGCSE Courses</h2>
            <ul style="line-height: 1.8; padding-left: 22px; margin-bottom: 18px;">
              ${gcseIgcseSeoRoutes
                .map(
                  (r) =>
                    `<li><a href="/${escapeHtml(r.slug)}/"><strong>${escapeHtml(r.heading)}</strong></a></li>`,
                )
                .join('\n              ')}
            </ul>
            <nav aria-label="Teacher Hub Links" style="font-size: 0.92rem; line-height: 1.9;">
              <a href="/schools/" style="font-weight: 700; margin-right: 14px;">&larr; Teachers &amp; Schools Hub</a>
              <a href="/praise-postcards/" style="margin-right: 14px;">Praise Postcards</a>
              <a href="/">Browse All ${SEO_UNIT_ROUTES.length} Courses</a>
            </nav>
          </article>`;
      fs.mkdirSync(path.join(distDir, RECAPS_SEO_PAGE.slug), { recursive: true });
      fs.writeFileSync(
        path.join(distDir, RECAPS_SEO_PAGE.slug, 'index.html'),
        buildStaticHubHtml(RECAPS_SEO_PAGE, recapsCanonical, recapsSchema, recapsBodyHtml),
        'utf8',
      );

      // 4. Auto-generate dist/sitemap.xml directly from SEO_UNIT_ROUTES + /schools/ + /international/ + /planner/ + /recaps/ + /library/ + /research-labs/ + /escape-rooms/ (Zero Drift)
      const buildDateIso = new Date().toISOString().slice(0, 10);
      const sitemapEntries = [
        `  <url>\n    <loc>${SITE_ORIGIN}/</loc>\n    <lastmod>${buildDateIso}</lastmod>\n    <changefreq>weekly</changefreq>\n    <priority>1.0</priority>\n  </url>`,
        `  <url>\n    <loc>${schoolsCanonical}</loc>\n    <lastmod>${buildDateIso}</lastmod>\n    <changefreq>monthly</changefreq>\n    <priority>${escapeHtml(SCHOOLS_SEO_PAGE.priority)}</priority>\n  </url>`,
        `  <url>\n    <loc>${plannerCanonical}</loc>\n    <lastmod>${buildDateIso}</lastmod>\n    <changefreq>monthly</changefreq>\n    <priority>${escapeHtml(PLANNER_SEO_PAGE.priority)}</priority>\n  </url>`,
        `  <url>\n    <loc>${recapsCanonical}</loc>\n    <lastmod>${buildDateIso}</lastmod>\n    <changefreq>monthly</changefreq>\n    <priority>${escapeHtml(RECAPS_SEO_PAGE.priority)}</priority>\n  </url>`,
        `  <url>\n    <loc>${intlCanonical}</loc>\n    <lastmod>${buildDateIso}</lastmod>\n    <changefreq>monthly</changefreq>\n    <priority>${escapeHtml(INTERNATIONAL_SEO_PAGE.priority)}</priority>\n  </url>`,
        `  <url>\n    <loc>${libraryHubCanonical}</loc>\n    <lastmod>${buildDateIso}</lastmod>\n    <changefreq>weekly</changefreq>\n    <priority>${escapeHtml(LIBRARY_HUB_SEO.priority)}</priority>\n  </url>`,
        `  <url>\n    <loc>${SITE_ORIGIN}/home-ed/</loc>\n    <lastmod>${buildDateIso}</lastmod>\n    <changefreq>monthly</changefreq>\n    <priority>0.88</priority>\n  </url>`,
        `  <url>\n    <loc>${SITE_ORIGIN}/praise-postcards/</loc>\n    <lastmod>${buildDateIso}</lastmod>\n    <changefreq>monthly</changefreq>\n    <priority>0.86</priority>\n  </url>`,
        `  <url>\n    <loc>${SITE_ORIGIN}/postcards</loc>\n    <lastmod>${buildDateIso}</lastmod>\n    <changefreq>monthly</changefreq>\n    <priority>0.85</priority>\n  </url>`,
        `  <url>\n    <loc>${SITE_ORIGIN}/about</loc>\n    <lastmod>${buildDateIso}</lastmod>\n    <changefreq>monthly</changefreq>\n    <priority>0.65</priority>\n  </url>`,
        `  <url>\n    <loc>${SITE_ORIGIN}/privacy</loc>\n    <lastmod>${buildDateIso}</lastmod>\n    <changefreq>monthly</changefreq>\n    <priority>0.5</priority>\n  </url>`,
        `  <url>\n    <loc>${SITE_ORIGIN}/terms</loc>\n    <lastmod>${buildDateIso}</lastmod>\n    <changefreq>monthly</changefreq>\n    <priority>0.5</priority>\n  </url>`,
        `  <url>\n    <loc>${SITE_ORIGIN}/copyright</loc>\n    <lastmod>${buildDateIso}</lastmod>\n    <changefreq>monthly</changefreq>\n    <priority>0.5</priority>\n  </url>`,
        ...researchLabSitemapUrls.map(
          (u, idx) =>
            `  <url>\n    <loc>${escapeHtml(u)}</loc>\n    <lastmod>${buildDateIso}</lastmod>\n    <changefreq>monthly</changefreq>\n    <priority>${idx === 0 ? RESEARCH_LABS_HUB_SEO.priority : '0.88'}</priority>\n  </url>`,
        ),
        ...escapeSitemapUrls.map(
          (u, idx) =>
            `  <url>\n    <loc>${escapeHtml(u)}</loc>\n    <lastmod>${buildDateIso}</lastmod>\n    <changefreq>monthly</changefreq>\n    <priority>${idx === 0 ? ESCAPE_ROOMS_GALLERY_SEO.priority : '0.88'}</priority>\n  </url>`,
        ),
        ...SEO_UNIT_ROUTES.map(
          (r) =>
            `  <url>\n    <loc>${SITE_ORIGIN}/${escapeHtml(r.slug)}/</loc>\n    <lastmod>${buildDateIso}</lastmod>\n    <changefreq>monthly</changefreq>\n    <priority>${escapeHtml(r.priority || '0.85')}</priority>\n  </url>`,
        ),
        ...lessonSitemapUrls.map(
          (u) =>
            `  <url>\n    <loc>${escapeHtml(u)}</loc>\n    <lastmod>${buildDateIso}</lastmod>\n    <changefreq>monthly</changefreq>\n    <priority>0.8</priority>\n  </url>`,
        ),
        ...readingSitemapUrls.map(
          (u) =>
            `  <url>\n    <loc>${escapeHtml(u)}</loc>\n    <lastmod>${buildDateIso}</lastmod>\n    <changefreq>monthly</changefreq>\n    <priority>0.75</priority>\n  </url>`,
        ),
      ].join('\n');
      const sitemapXml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${sitemapEntries}\n</urlset>\n`;
      fs.writeFileSync(path.join(distDir, 'sitemap.xml'), sitemapXml, 'utf8');
      const pubSitemapPath = path.resolve(process.cwd(), 'public', 'sitemap.xml');
      const existingPubSitemap = fs.existsSync(pubSitemapPath)
        ? fs.readFileSync(pubSitemapPath, 'utf8')
        : '';
      if (existingPubSitemap !== sitemapXml) {
        fs.writeFileSync(pubSitemapPath, sitemapXml, 'utf8');
      }

      console.log(
        `[seo-course-pages-generator] Generated ${generatedCount} course pages + ${generatedLessonCount} lesson pages + ${generatedReadingCount} literary companion pages (${totalIndexedQuestions} indexed exam/practice Q&As, ${totalIndexedSources} indexed primary sources) + /library/ + ${researchLabSitemapUrls.length} research-labs SEO pages + ${escapeSitemapUrls.length} escape-room SEO pages + sitemap.xml (${SEO_UNIT_ROUTES.length + generatedLessonCount + generatedReadingCount + researchLabSitemapUrls.length + escapeSitemapUrls.length + 5} URLs) in dist/.`,
      );
    },
  };
}

function serviceWorkerVersionPlugin() {
  return {
    name: 'sw-version-stamper',
    closeBundle() {
      const distDir = path.resolve(process.cwd(), 'dist');
      const swPath = path.join(distDir, 'sw.js');
      const buildTimestamp = Date.now();
      if (fs.existsSync(swPath)) {
        let swContent = fs.readFileSync(swPath, 'utf8');
        swContent = swContent.replace(
          /const CACHE_NAME = ['"][^'"]+['"];/,
          `const CACHE_NAME = 'historystep-cache-v21-gdpr-${buildTimestamp}';`,
        );
        swContent = swContent.replace(
          /const DYNAMIC_CACHE = ['"][^'"]+['"];/,
          `const DYNAMIC_CACHE = 'historystep-dynamic-v21-gdpr-${buildTimestamp}';`,
        );
        fs.writeFileSync(swPath, swContent, 'utf8');
        console.log(
          `[sw-version-stamper] Stamped dist/sw.js with build timestamp: ${buildTimestamp}`,
        );
      }
      // Stamp ?v=<buildTimestamp> onto /data/database_index.json in dist/index.html so Cloudflare/browser HTTP cache never serves a stale course index
      const distIndexPath = path.join(distDir, 'index.html');
      if (fs.existsSync(distIndexPath)) {
        const html = fs
          .readFileSync(distIndexPath, 'utf8')
          .replace(
            /\/data\/database_index\.json/g,
            `/data/database_index.json?v=${buildTimestamp}`,
          );
        fs.writeFileSync(distIndexPath, html, 'utf8');
      }
    },
  };
}

function directPdfServePlugin() {
  return {
    name: 'direct-pdf-serve-middleware',
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        if (req.url && req.url.startsWith('/pdfs/')) {
          const cleanUrl = req.url.split('?')[0].split('#')[0];
          const decodedUrl = decodeURIComponent(cleanUrl);
          const diskPath = path.resolve(process.cwd(), 'public', decodedUrl.replace(/^\//, ''));
          if (fs.existsSync(diskPath) && fs.statSync(diskPath).isFile()) {
            res.setHeader('Content-Type', 'application/pdf');
            res.setHeader('Content-Length', fs.statSync(diskPath).size);
            res.setHeader('Cache-Control', 'no-cache');
            return fs.createReadStream(diskPath).pipe(res);
          }
        }
        next();
      });
    },
  };
}

function cloudflarePagesAssetGuardPlugin() {
  return {
    name: 'cloudflare-pages-asset-guard',
    closeBundle() {
      const distDir = path.resolve(process.cwd(), 'dist');
      const audioCdnOrigin = (process.env.VITE_AUDIO_CDN_URL || 'https://media.historystep.co.uk')
        .trim()
        .replace(/\/+$/, '');

      // 1. Remove legacy 30+ MB database.json monolith from dist/ (app uses fast-boot /data/database_index.json + /data/<unit>.json)
      const legacyDb = path.join(distDir, 'database.json');
      if (fs.existsSync(legacyDb)) {
        fs.unlinkSync(legacyDb);
        console.log(
          '[cloudflare-pages-guard] Removed legacy dist/database.json monolith (Cloudflare 25 MiB asset limit).',
        );
      }

      // 2. Patch standalone visual story sheets & print/unit HTML inside dist/units/
      //    - visual_sheets/*.html: route /audio/* to Cloudflare R2 + noindex, follow + canonical to the main lesson page
      //    - all other dist/units/**/*.html: inject noindex, follow so raw print templates don't cannibalise or duplicate
      const distUnitsDir = path.join(distDir, 'units');
      const rootDbPath = path.resolve(process.cwd(), 'database.json');
      const unitRouteIndex = new Map();
      if (fs.existsSync(rootDbPath)) {
        try {
          const dbForUnits = JSON.parse(fs.readFileSync(rootDbPath, 'utf8'));
          for (const route of SEO_UNIT_ROUTES) {
            const unitRecord = dbForUnits[route.unitId];
            const unitData = (unitRecord && (unitRecord.data || unitRecord)) || {};
            const lessons = unitData.lessons || unitData.subtopics || [];
            unitRouteIndex.set(route.unitId, {
              slug: route.slug,
              lessonSlugs: getLessonSeoSlugList(lessons),
            });
          }
        } catch (err) {
          console.warn(
            '[cloudflare-pages-guard] Could not parse database.json for visual sheet canonicals:',
            err?.message || err,
          );
        }
      }

      let patchedVisualSheets = 0;
      let taggedVisualSheets = 0;
      let taggedUnitHtml = 0;

      const injectRobotsAndCanonical = (html, canonicalTarget) => {
        if (!/<\/head>/i.test(html)) return { html, changed: false };
        const tags = [];
        if (!/<meta[^>]+name=["']robots["']/i.test(html)) {
          tags.push('<meta name="robots" content="noindex, follow" />');
        }
        if (canonicalTarget && !/<link[^>]+rel=["']canonical["']/i.test(html)) {
          tags.push(`<link rel="canonical" href="${canonicalTarget}" />`);
        }
        if (tags.length === 0) return { html, changed: false };
        return {
          html: html.replace(/<\/head>/i, `  ${tags.join('\n  ')}\n</head>`),
          changed: true,
        };
      };

      const walkUnitHtml = (dir, unitId, relFromUnit = '') => {
        for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
          const full = path.join(dir, entry.name);
          const childRel = relFromUnit ? `${relFromUnit}/${entry.name}` : entry.name;
          if (entry.isDirectory()) {
            walkUnitHtml(full, unitId, childRel);
            continue;
          }
          if (!entry.isFile() || !entry.name.endsWith('.html')) continue;
          let html = fs.readFileSync(full, 'utf8');
          let dirty = false;
          const isVisualSheet = childRel.startsWith('visual_sheets/');
          if (isVisualSheet) {
            if (html.includes('player.src = step.src;') && !html.includes(audioCdnOrigin)) {
              html = html.replace(
                'player.src = step.src;',
                `const _isLocal = typeof location !== 'undefined' && (location.hostname === 'localhost' || location.hostname === '127.0.0.1'); player.src = !_isLocal && String(step.src || '').startsWith('/audio/') ? '${audioCdnOrigin}' + step.src : step.src;`,
              );
              patchedVisualSheets++;
              dirty = true;
            }
            const routeInfo = unitRouteIndex.get(unitId) || null;
            const m = entry.name.match(/^lesson_(\d+)_visual_story\.html$/i);
            let canonicalTarget = null;
            if (routeInfo) {
              if (m) {
                const lessonIdx = parseInt(m[1], 10) - 1;
                if (lessonIdx >= 0 && routeInfo.lessonSlugs[lessonIdx]) {
                  canonicalTarget = `${SITE_ORIGIN}/${routeInfo.slug}/${routeInfo.lessonSlugs[lessonIdx]}/`;
                } else {
                  canonicalTarget = `${SITE_ORIGIN}/${routeInfo.slug}/`;
                }
              } else {
                canonicalTarget = `${SITE_ORIGIN}/${routeInfo.slug}/`;
              }
            }
            const res = injectRobotsAndCanonical(html, canonicalTarget);
            if (res.changed) {
              html = res.html;
              taggedVisualSheets++;
              dirty = true;
            }
          } else {
            const res = injectRobotsAndCanonical(html, null);
            if (res.changed) {
              html = res.html;
              taggedUnitHtml++;
              dirty = true;
            }
          }
          if (dirty) {
            fs.writeFileSync(full, html, 'utf8');
          }
        }
      };

      if (fs.existsSync(distUnitsDir)) {
        for (const unitEntry of fs.readdirSync(distUnitsDir, { withFileTypes: true })) {
          if (!unitEntry.isDirectory()) continue;
          walkUnitHtml(path.join(distUnitsDir, unitEntry.name), unitEntry.name, '');
        }
      }
      if (patchedVisualSheets > 0) {
        console.log(
          `[cloudflare-pages-guard] Routed ${patchedVisualSheets} standalone dist/ visual story sheet(s) to ${audioCdnOrigin}/audio/...`,
        );
      }
      console.log(
        `[cloudflare-pages-guard] Tagged ${taggedVisualSheets.toLocaleString()} visual story sheet(s) (noindex, follow + canonical) and ${taggedUnitHtml.toLocaleString()} print/unit HTML file(s) (noindex, follow).`,
      );

      // 2b. Tag internal QA/audit galleries & non-canonical department print sheets in dist/ root as noindex, nofollow
      const internalNoindexFiles = [
        'assembly_beyond_the_single_story.html',
        'audit_gallery.html',
        'curriculum_overview.html',
        'curriculum_overview_tabular.html',
        'ks3_curriculum_and_progress_categories.html',
        'kt5_visual_audit_gallery.html',
        'marking_policy.html',
        'marking_policy_v2.html',
        'open_evening_display.html',
        'scheme_of_work.html',
        'source_visual_verification_gallery.html',
        'visual_audit_gallery.html',
        'visual_qa_gallery.html',
      ];
      let taggedInternalRootHtml = 0;
      for (const relName of internalNoindexFiles) {
        const fp = path.join(distDir, relName);
        if (!fs.existsSync(fp)) continue;
        let html = fs.readFileSync(fp, 'utf8');
        if (/<meta[^>]+name=["']robots["']/i.test(html)) continue;
        if (/<\/head>/i.test(html)) {
          html = html.replace(/<\/head>/i, '  <meta name="robots" content="noindex, nofollow" />\n</head>');
        } else if (/<html[^>]*>/i.test(html)) {
          html = html.replace(/<html[^>]*>/i, '$&<head><meta name="robots" content="noindex, nofollow" /></head>');
        } else {
          continue;
        }
        fs.writeFileSync(fp, html, 'utf8');
        taggedInternalRootHtml++;
      }
      if (taggedInternalRootHtml > 0) {
        console.log(
          `[cloudflare-pages-guard] Tagged ${taggedInternalRootHtml} internal QA/print root HTML file(s) (noindex, nofollow).`,
        );
      }

      // 3. Exclude dist/audio/ and dist/pdfs/ from Cloudflare Pages output (served from Cloudflare R2 at media.historystep.co.uk)
      const distAudioDir = path.join(distDir, 'audio');
      if (process.env.KEEP_DIST_AUDIO !== '1' && fs.existsSync(distAudioDir)) {
        let excludedFiles = 0;
        let excludedBytes = 0;
        const countDir = (dir) => {
          for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
            const full = path.join(dir, entry.name);
            if (entry.isDirectory()) countDir(full);
            else {
              excludedFiles++;
              excludedBytes += fs.statSync(full).size;
            }
          }
        };
        countDir(distAudioDir);
        fs.rmSync(distAudioDir, { recursive: true, force: true });
        console.log(
          `[cloudflare-pages-guard] Excluded dist/audio/ (${excludedFiles.toLocaleString()} files, ${(excludedBytes / (1024 * 1024)).toFixed(1)} MB) — offloaded to Cloudflare R2 (${audioCdnOrigin}/audio/...).`,
        );
      }

      const distPdfsDir = path.join(distDir, 'pdfs');
      if (process.env.KEEP_DIST_PDFS !== '1' && fs.existsSync(distPdfsDir)) {
        let excludedFiles = 0;
        let excludedBytes = 0;
        const countDir = (dir) => {
          for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
            const full = path.join(dir, entry.name);
            if (entry.isDirectory()) countDir(full);
            else {
              excludedFiles++;
              excludedBytes += fs.statSync(full).size;
            }
          }
        };
        countDir(distPdfsDir);
        fs.rmSync(distPdfsDir, { recursive: true, force: true });
        console.log(
          `[cloudflare-pages-guard] Excluded dist/pdfs/ (${excludedFiles.toLocaleString()} files, ${(excludedBytes / (1024 * 1024)).toFixed(1)} MB) — offloaded to Cloudflare R2 (${audioCdnOrigin}/pdfs/...).`,
        );
      }

      // 4. Enforce Cloudflare Pages 25 MiB single-file limit AND 20,000-file deployment cap across all dist/ assets
      const LIMIT_BYTES = 25 * 1024 * 1024;
      const MAX_FILES = 20000;
      const oversized = [];
      let totalDistFiles = 0;
      const walk = (dir) => {
        for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
          const full = path.join(dir, entry.name);
          if (entry.isDirectory()) walk(full);
          else {
            totalDistFiles++;
            const sz = fs.statSync(full).size;
            if (sz >= LIMIT_BYTES) {
              oversized.push({
                file: path.relative(distDir, full),
                mb: (sz / (1024 * 1024)).toFixed(2),
              });
            }
          }
        }
      };
      if (fs.existsSync(distDir)) walk(distDir);
      if (oversized.length > 0) {
        throw new Error(
          `[cloudflare-pages-guard] ${oversized.length} file(s) in dist/ exceed Cloudflare Pages 25 MiB limit: ` +
            oversized.map((o) => `${o.file} (${o.mb} MiB)`).join(', '),
        );
      }
      if (totalDistFiles >= MAX_FILES) {
        throw new Error(
          `[cloudflare-pages-guard] dist/ contains ${totalDistFiles.toLocaleString()} files, exceeding Cloudflare Pages ${MAX_FILES.toLocaleString()}-file limit.`,
        );
      }
      console.log(
        `[cloudflare-pages-guard] Verified dist/ bundle: ${totalDistFiles.toLocaleString()} files (< 10,000 target / 20,000 Cloudflare Pages cap), 0 files >= 25 MiB.`,
      );
    },
  };
}

function loadLiveFlipbookUnitPaths() {
  const allowed = new Set();
  const readerPath = path.resolve(process.cwd(), 'src', 'digital_textbook_reader.js');
  if (!fs.existsSync(readerPath)) {
    throw new Error('[selective-public-copy] Missing src/digital_textbook_reader.js — cannot build live Flipbook allowlist.');
  }
  const src = fs.readFileSync(readerPath, 'utf8');
  const startIdx = src.indexOf('function makeKs2TwelvePageBook');
  const endIdx = src.indexOf('export function getLessonTextbookLocator');
  if (startIdx < 0 || endIdx <= startIdx) {
    throw new Error('[selective-public-copy] Failed to locate TEXTBOOK_CATALOG bounds in src/digital_textbook_reader.js.');
  }
  const snippet =
    src.slice(startIdx, endIdx).replace(/\bexport\s+(const|function)\b/g, '$1') +
    '\nmodule.exports = { TEXTBOOK_CATALOG };';
  const mod = { exports: {} };
  vm.runInNewContext(snippet, { module: mod, exports: mod.exports });
  for (const cfg of Object.values(mod.exports.TEXTBOOK_CATALOG || {})) {
    for (const kt of Object.values(cfg.keyTopics || {})) {
      if (kt && kt.htmlUrl) {
        allowed.add(String(kt.htmlUrl).replace(/^\/+/, ''));
      }
    }
  }
  if (allowed.size === 0) {
    throw new Error('[selective-public-copy] TEXTBOOK_CATALOG parsed 0 live Flipbook editions.');
  }
  return allowed;
}

const DIST_UNIT_MEDIA_EXTS = new Set(['.jpg', '.jpeg', '.png', '.webp', '.svg', '.gif', '.avif']);
const DIST_UNIT_EXPLICIT_LIVE_HTMLS = new Set([
  'units/usa/revision_worksheet_civil_rights.html',
  'units/eee/eee_workbook_minimock_kt1.html',
  'units/eee/eee_workbook_minimock_kt2.html',
  'units/eee/eee_workbook_minimock_kt3.html',
  'units/crime_punishment/crime_punishment_whitechapel_answers.html',
  'units/edexcel_medicine/edexcel_medicine_western_front_answers.html',
  'units/migrants_britain/migrants_britain_notting_hill_answers.html',
  'units/warfare_british_society/warfare_british_society_london_ww2_answers.html',
]);
const DIST_SKIP_EXACT_PATHS = new Set([
  'database.json',
  'pdfs/master_provenance_copyright_register.pdf',
  'audit_gallery.html',
  'kt5_visual_audit_gallery.html',
  'visual_audit_gallery.html',
  'visual_qa_gallery.html',
  'open_evening_display.html',
  'master_visual_audit_gallery.html',
  'source_visual_verification_gallery.html',
  'scheme_of_work.html',
  'docs/History_Curriculum_QA_Checklist_and_KS3_Roadmap.pdf',
  'images/medicine_pages',
  'images/usa_pages',
  'images/cme_pages',
  'images/.image_cache.json',
  'data/glossary',
  'data/units',
  'data/videos',
  'data/temp_water_backup.json',
  'data/visual_verification_audit.json',
  'data/full_curriculum_audit_report.json',
  'data/three_layer_curriculum_audit.json',
  'assets/data.json',
]);

function buildLiveWebAssetIndex(pubDir, liveFlipbookPaths, isAllowedUnitHtml) {
  const referencedBasenames = new Set();
  const referencedSlashAssets = new Set();
  const extRe = /\.(?:jpg|jpeg|png|webp|svg|gif|avif|pdf|txt|css|js)\b/gi;
  const slashAssetsRe = /\/assets\/([a-zA-Z0-9_.\-/]+)/g;
  const nameChar = /[^\s"'<>\\/?#;]/;

  const addToken = (tok) => {
    if (!tok) return;
    const clean = tok.replace(/^[(\[]+/, '');
    if (!clean) return;
    referencedBasenames.add(clean.toLowerCase());
    try {
      referencedBasenames.add(decodeURIComponent(clean).toLowerCase());
    } catch (_) {}
  };

  const scanText = (txt) => {
    let m;
    extRe.lastIndex = 0;
    while ((m = extRe.exec(txt)) !== null) {
      let s = m.index;
      const min = Math.max(0, s - 160);
      while (s > min && nameChar.test(txt[s - 1])) s--;
      if (s < m.index) {
        addToken(txt.slice(s, m.index + m[0].length));
      }
      // Also handle quoted filenames containing spaces (e.g. "/images/Foo Bar.png")
      let qStart = m.index;
      const qMin = Math.max(0, qStart - 180);
      while (qStart > qMin && txt[qStart - 1] !== '"' && txt[qStart - 1] !== "'" && txt[qStart - 1] !== '\n' && txt[qStart - 1] !== '/' && txt[qStart - 1] !== '\\') {
        qStart--;
      }
      if (qStart < s) {
        addToken(txt.slice(qStart, m.index + m[0].length).trim());
      }
    }
    if (txt.includes('/assets/')) {
      slashAssetsRe.lastIndex = 0;
      while ((m = slashAssetsRe.exec(txt)) !== null) {
        if (!txt.slice(Math.max(0, m.index - 30), m.index).includes('/units/')) {
          referencedSlashAssets.add(m[1].toLowerCase());
        }
      }
    }
  };

  const scanFile = (fp) => {
    if (!fs.existsSync(fp)) return;
    try {
      scanText(fs.readFileSync(fp, 'utf8'));
    } catch (_) {}
  };

  const walkScan = (dir, filterFn) => {
    if (!fs.existsSync(dir)) return;
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) walkScan(full, filterFn);
      else if (entry.isFile() && filterFn(full, entry.name)) scanFile(full);
    }
  };

  const rootDir = process.cwd();
  scanFile(path.join(rootDir, 'index.html'));
  scanFile(path.join(rootDir, 'style.css'));
  walkScan(path.join(rootDir, 'src'), () => true);
  walkScan(path.join(rootDir, 'data'), (_f, n) => n.endsWith('.json'));
  // Skip master_rights_register.json (text-only metadata table; renders 0 <img> tags) so unused callsign/print rows don't pollute dist/images/
  walkScan(path.join(pubDir, 'data'), (_f, n) => n.endsWith('.json') && n !== 'master_rights_register.json');
  // Scan all non-units public HTML/CSS/JS/XML files (root, praise-postcards, guidance manuals, etc.)
  const walkPublicNonUnits = (dir, rel = '') => {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const childRel = rel ? `${rel}/${entry.name}` : entry.name;
      if (childRel === 'units' || childRel === 'audio' || childRel === 'video' || childRel === 'pdfs' || childRel === 'images' || childRel === 'data' || childRel === 'assets') {
        continue;
      }
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) walkPublicNonUnits(full, childRel);
      else if (entry.isFile() && /\.(?:html|css|js|json|xml)$/i.test(entry.name)) scanFile(full);
    }
  };
  walkPublicNonUnits(pubDir);

  // Scan ONLY allowlisted live HTML files inside public/units/
  const pubUnitsDir = path.join(pubDir, 'units');
  if (fs.existsSync(pubUnitsDir)) {
    const walkUnitsHtml = (dir, rel = 'units') => {
      for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
        const childRel = `${rel}/${entry.name}`;
        const full = path.join(dir, entry.name);
        if (entry.isDirectory()) {
          const segs = childRel.split('/');
          if (segs.length === 3 && ['previews', 'mocks', 'site_packs', 'printables', 'assets'].includes(segs[2])) {
            continue;
          }
          walkUnitsHtml(full, childRel);
        } else if (entry.isFile() && entry.name.toLowerCase().endsWith('.html') && isAllowedUnitHtml(childRel)) {
          scanFile(full);
        }
      }
    };
    walkUnitsHtml(pubUnitsDir);
  }

  return { referencedBasenames, referencedSlashAssets };
}

function selectivePublicCopyPlugin() {
  return {
    name: 'selective-public-copy',
    writeBundle() {
      const pubDir = path.resolve(process.cwd(), 'public');
      const distDir = path.resolve(process.cwd(), 'dist');
      const keepAudio = process.env.KEEP_DIST_AUDIO === '1';
      const keepVideo = process.env.KEEP_DIST_VIDEO === '1';
      const keepPdfs = process.env.KEEP_DIST_PDFS === '1';
      if (!fs.existsSync(pubDir)) return;

      const liveFlipbookPaths = loadLiveFlipbookUnitPaths();
      let copiedFiles = 0;
      let skippedUnitFiles = 0;
      let skippedUnitBytes = 0;
      let skippedUnusedMedia = 0;
      let skippedUnusedMediaBytes = 0;

      const isAllowedUnitHtml = (childRel) => {
        const parts = childRel.split('/');
        if (parts.length < 3) return false;
        const sub2 = parts[2];
        const lowerBase = parts[parts.length - 1].toLowerCase();
        if (!lowerBase.endsWith('.html')) return false;
        // 1. Live Visual Story Sheets
        if (sub2 === 'visual_sheets') return true;
        // 2. Live QR-linked Web Answer Keys (exact retrieval_answers.html only)
        if (parts.length === 3 && lowerBase === 'retrieval_answers.html') return true;
        // 3. Live Digital Flipbook Textbook HTMLs (parsed dynamically from src/digital_textbook_reader.js)
        if (liveFlipbookPaths.has(childRel)) return true;
        // 4. Live KS2 public single-lesson interactive print worksheets
        if (sub2 === 'worksheets') return true;
        // 5. Explicit special live unit HTMLs (4 HE answer keys, USA revision worksheet, 3 EEE minimocks)
        if (DIST_UNIT_EXPLICIT_LIVE_HTMLS.has(childRel)) return true;
        return false;
      };

      const { referencedBasenames, referencedSlashAssets } = buildLiveWebAssetIndex(
        pubDir,
        liveFlipbookPaths,
        isAllowedUnitHtml,
      );

      const isAllowedUnitFile = (childRel) => {
        const parts = childRel.split('/');
        if (parts.length < 3) return false;
        const sub2 = parts[2];
        const lowerBase = parts[parts.length - 1].toLowerCase();
        const ext = path.extname(lowerBase);

        // Hard firewall: NEVER copy PDFs, MP3s, preview screenshots, or legacy data.js/data.json into dist/units/
        if (ext === '.pdf' || ext === '.mp3' || ext === '.js' || ext === '.json' || ext === '.md') return false;
        if (sub2 === 'previews' || /^(?:preview_page\d+|snap_p\d+|page\d+_preview)\.png$/i.test(lowerBase)) return false;

        if (ext === '.html') return isAllowedUnitHtml(childRel);
        // Live unit media assets (only copy assets referenced by live web code/data/HTML)
        if (sub2 === 'assets' && DIST_UNIT_MEDIA_EXTS.has(ext)) {
          return referencedBasenames.has(lowerBase);
        }
        return false;
      };

      const isDynamicImageDir = (childRel) =>
        childRel.startsWith('images/thumbs/') ||
        childRel.startsWith('images/crummack/') ||
        childRel.startsWith('images/funtley/') ||
        childRel.startsWith('images/step_into/') ||
        childRel.startsWith('images/policy/') ||
        childRel.startsWith('images/praise_postcards/');

      const copyFiltered = (src, dst, rel = '') => {
        for (const entry of fs.readdirSync(src, { withFileTypes: true })) {
          const childRel = rel ? `${rel}/${entry.name}` : entry.name;
          if (!keepAudio && childRel === 'audio') continue;
          if (!keepVideo && childRel === 'video') continue;
          if (!keepPdfs && childRel === 'pdfs') continue;
          if (DIST_SKIP_EXACT_PATHS.has(childRel)) continue;

          // Skip known excluded subdirectories under units/<unit>/ upfront
          if (childRel.startsWith('units/') && entry.isDirectory()) {
            const segs = childRel.split('/');
            if (segs.length === 3 && ['previews', 'mocks', 'site_packs', 'printables'].includes(segs[2])) {
              continue;
            }
          }

          const sPath = path.join(src, entry.name);
          const dPath = path.join(dst, entry.name);
          if (entry.isDirectory()) {
            copyFiltered(sPath, dPath, childRel);
          } else if (entry.isFile()) {
            if (childRel.startsWith('units/') && !isAllowedUnitFile(childRel)) {
              skippedUnitFiles++;
              skippedUnitBytes += fs.statSync(sPath).size;
              continue;
            }
            if (childRel.startsWith('assets/')) {
              const relUnderAssets = childRel.slice('assets/'.length).toLowerCase();
              if (!relUnderAssets.startsWith('mobile-drag-drop/') && !referencedSlashAssets.has(relUnderAssets)) {
                skippedUnusedMedia++;
                skippedUnusedMediaBytes += fs.statSync(sPath).size;
                continue;
              }
            }
            if (childRel.startsWith('images/')) {
              const lowerBase = entry.name.toLowerCase();
              if (!isDynamicImageDir(childRel) && !lowerBase.endsWith('.webp') && !referencedBasenames.has(lowerBase)) {
                skippedUnusedMedia++;
                skippedUnusedMediaBytes += fs.statSync(sPath).size;
                continue;
              }
            }
            fs.mkdirSync(path.dirname(dPath), { recursive: true });
            fs.copyFileSync(sPath, dPath);
            copiedFiles++;
          }
        }
      };
      fs.mkdirSync(distDir, { recursive: true });
      copyFiltered(pubDir, distDir);
      console.log(
        `[selective-public-copy] Copied ${copiedFiles.toLocaleString()} public asset(s) to dist/ (allowlisted ${liveFlipbookPaths.size} live Flipbooks; excluded ${skippedUnitFiles.toLocaleString()} non-web unit files / ${(skippedUnitBytes / (1024 * 1024)).toFixed(1)} MB + ${skippedUnusedMedia.toLocaleString()} non-web media files / ${(skippedUnusedMediaBytes / (1024 * 1024)).toFixed(1)} MB + audio/video/pdfs/callsigns/print-pages).`,
      );
    },
  };
}

function syncPublicStylePlugin() {
  const syncIfChanged = () => {
    const srcCss = path.resolve(process.cwd(), 'style.css');
    const dstCss = path.resolve(process.cwd(), 'public', 'style.css');
    if (!fs.existsSync(srcCss)) return;
    const srcBuf = fs.readFileSync(srcCss);
    const dstBuf = fs.existsSync(dstCss) ? fs.readFileSync(dstCss) : null;
    if (!dstBuf || !srcBuf.equals(dstBuf)) {
      fs.mkdirSync(path.dirname(dstCss), { recursive: true });
      fs.writeFileSync(dstCss, srcBuf);
      console.log('[sync-public-style] Synced style.css -> public/style.css');
    }
  };
  return {
    name: 'sync-public-style',
    buildStart() {
      syncIfChanged();
    },
    configureServer(server) {
      syncIfChanged();
      const rootCss = path.resolve(process.cwd(), 'style.css');
      server.watcher.on('change', (file) => {
        if (path.resolve(file) === rootCss) syncIfChanged();
      });
    },
  };
}

export default defineConfig({
  root: '.',
  define: {
    __HRH_PDF_VER__: JSON.stringify(Date.now().toString(36)),
  },
  plugins: [
    syncPublicStylePlugin(),
    selectivePublicCopyPlugin(),
    serviceWorkerVersionPlugin(),
    seoCoursePagesPlugin(),
    cloudflarePagesAssetGuardPlugin(),
    directPdfServePlugin(),
  ],
  build: {
    target: ['es2020', 'safari14'],
    cssTarget: 'safari14',
    outDir: 'dist',
    emptyOutDir: true,
    copyPublicDir: false,
    chunkSizeWarningLimit: 500,
    rolldownOptions: {
      input: {
        main: 'index.html',
      },
      output: {
        codeSplitting: {
          includeDependenciesRecursively: false,
          groups: [
            {
              name: 'vendor',
              test: /node_modules/,
              priority: 100,
            },
            {
              name: 'unit-resources-catalog',
              test: /src[\\/]data[\\/]unit_resources_catalog\.js/,
              priority: 99,
            },
            {
              name: 'unit-relics-ks2',
              test: /src[\\/]data[\\/]unit_relics_ks2\.js/,
              priority: 98.6,
            },
            {
              name: 'unit-relics-ks4',
              test: /src[\\/]data[\\/]unit_relics_ks4\.js/,
              priority: 98.55,
            },
            {
              name: 'unit-relics-data',
              test: /src[\\/]data[\\/]unit_relics\.js/,
              priority: 98.5,
            },
            {
              name: 'museum-v2-audio-tours',
              test: /src[\\/]data[\\/]museum_v2[\\/]audio_close_looks\.js/,
              priority: 98.4,
            },
            {
              name: 'museum-v2-units-primary',
              test: /src[\\/]data[\\/]museum_v2[\\/]units[\\/](?:ks1_|ks2_)/,
              priority: 98.35,
            },
            {
              name: 'museum-v2-units-ks4',
              test: /src[\\/]data[\\/]museum_v2[\\/]units[\\/](?:crime_punishment|american_west|migrants_britain|warfare_british_society|henry_viii_ministers|anglo_saxon_norman|russia_soviet_union|igcse_edexcel_usa|richard_and_john|maos_china|aqa_conflict_interwar|aqa_conflict_asia|ocr_)/,
              priority: 98.33,
            },
            {
              name: 'museum-v2-units-data',
              test: /src[\\/]data[\\/]museum_v2[\\/]units[\\/]/,
              priority: 98.3,
            },
            {
              name: 'core-boot-utils',
              test: /(?:src[\\/](?:state|storage|extension_registry)|src[\\/]utils[\\/]ks2_mode|src[\\/]engine[\\/](?:store|staff_auth|ios_audio_unlock|source_tour_engine|events|school_config|yield_helper|lesson_progress))\.js/,
              priority: 98,
            },
            {
              name: 'unit-home-cards',
              test: /src[\\/](?:cover_sources|lesson_cards|unit_synopses)\.js/,
              priority: 97,
            },
            {
              name: 'workbook-page-map',
              test: /src[\\/]engine[\\/]workbook_page_map\.js/,
              priority: 96,
            },
            {
              name: 'shared-runtime',
              test: /(?:src[\\/]data[\\/](?:seo_routes|iconic_lesson_visuals|unit_titles|unit_hero_diptychs)|src[\\/]engine[\\/](?:speech|video_utils|assets|share_utils|hero_launchpad)|src[\\/](?:data_parser|verified_pdf_manifest))\.js/,
              priority: 95,
            },
            {
              name: 'infographic-viewer',
              test: /src[\\/]infographic_viewer\.js/,
              priority: 90,
            },
            {
              name: 'exam-bank-p1p2',
              test: /src[\\/]engine[\\/]mock_exam_bank_p1_p2\.js/,
              priority: 85,
            },
            {
              name: 'exam-bank-crime-punishment',
              test: /src[\\/]engine[\\/]mock_exam_bank_crime_punishment\.js/,
              priority: 84,
            },
            {
              name: 'exam-bank-p2-period',
              test: /src[\\/]engine[\\/](mock_exam_bank_american_west|mock_exam_bank_anglo_saxon_norman|mock_exam_bank_british_america|mock_exam_bank_spain_new_world)\.js/,
              priority: 82,
            },
            {
              name: 'exam-bank-maos-china',
              test: /src[\\/]engine[\\/]mock_exam_bank_maos_china\.js/,
              priority: 81.5,
            },
            {
              name: 'exam-bank-p1-p2-extras',
              test: /src[\\/]engine[\\/](mock_exam_bank_migrants_britain|mock_exam_bank_warfare_british_society|mock_exam_bank_henry_viii_ministers|mock_exam_bank_richard_and_john)\.js/,
              priority: 81.2,
            },
            {
              name: 'exam-bank-russia',
              test: /src[\\/]engine[\\/]mock_exam_bank_russia_soviet_union\.js/,
              priority: 81,
            },
            {
              name: 'exam-bank-p3',
              test: /src[\\/]engine[\\/](mock_exam_bank_p3|mock_exam_bank_cold_war)\.js/,
              priority: 80,
            },
            {
              name: 'ks2-guidance-packs',
              test: /src[\\/]engine[\\/]ks2_[a-z0-9_]+_guidance\.js/,
              priority: 78,
            },
            {
              name: 'ks2-guidance-core',
              test: /src[\\/]engine[\\/]ks2_guidance\.js/,
              priority: 77,
            },
            {
              name: 'exam-scaffolding',
              test: /src[\\/]engine[\\/](?:lesson_exam_practice_panel|gcse_donow_engine|exam_practice_adapter|exam_stem_formatter|stage5_board_configs)\.js/,
              priority: 75,
            },
            {
              name: 'arena-corners-ks2',
              test: /src[\\/]engine[\\/]arena_corners[\\/]ks2_/,
              priority: 72,
            },
            {
              name: 'arena-corners-ocr',
              test: /src[\\/]engine[\\/]arena_corners[\\/]ocr_/,
              priority: 71,
            },
            {
              name: 'arena-corners-aqa',
              test: /src[\\/]engine[\\/]arena_corners[\\/]aqa_/,
              priority: 70.6,
            },
            {
              name: 'arena-corners-p1',
              test: /src[\\/]engine[\\/]arena_corners[\\/](crime_punishment|edexcel_medicine)\.js/,
              priority: 70.5,
            },
            {
              name: 'arena-corners-p3',
              test: /src[\\/]engine[\\/]arena_corners[\\/](weimar_nazi_germany|usa|russia_soviet_union)\.js/,
              priority: 70.4,
            },
            {
              name: 'arena-corners-igcse',
              test: /src[\\/]engine[\\/]arena_corners[\\/](?:igcse_|cie_)/,
              priority: 70.3,
            },
            {
              name: 'arena-corners-p2',
              test: /src[\\/]engine[\\/]arena_corners[\\/](?:warfare_british_society|migrants_britain|gcse_cold_war|cme_new|american_west|richard_and_john|eee|henry_viii_ministers|anglo_saxon_norman|maos_china)\.js/,
              priority: 70.2,
            },
            {
              name: 'arena-corners',
              test: /src[\\/]engine[\\/]arena_corners/,
              priority: 70,
            },
            {
              name: 'arena-standoffs-ks2',
              test: /src[\\/]engine[\\/]arena_standoffs[\\/]ks2_/,
              priority: 67,
            },
            {
              name: 'arena-standoffs-aqa',
              test: /src[\\/]engine[\\/]arena_standoffs[\\/]aqa_/,
              priority: 66,
            },
            {
              name: 'arena-standoffs-igcse',
              test: /src[\\/]engine[\\/]arena_standoffs[\\/](?:igcse_|cie_|ocr_)/,
              priority: 65.3,
            },
            {
              name: 'arena-standoffs-gcse',
              test: /src[\\/]engine[\\/]arena_standoffs[\\/](?:edexcel_medicine|migrants_britain|crime_punishment|warfare_british_society|usa|weimar_nazi_germany|cme_new|henry_viii_ministers|gcse_cold_war|anglo_saxon_norman|richard_and_john|eee|american_west|russia_soviet_union|maos_china)\.js/,
              priority: 65.2,
            },
            {
              name: 'arena-standoffs',
              test: /src[\\/]engine[\\/]arena_standoffs/,
              priority: 65,
            },
            {
              name: 'era-atlases-labs',
              test: /src[\\/]cp_britain_whitechapel_atlas\.js/,
              priority: 46,
            },
            {
              name: 'classroom-reader-tools',
              test: /src[\\/](digital_textbook_reader|fbe_empire_atlas|engine[\\/]teacher_guidance_modal)\.js/,
              priority: 45,
            },
            {
              name: 'sow-gcse-edexcel',
              test: /src[\\/]data[\\/]sow_gcse_edexcel\.js/,
              priority: 44.5,
            },
            {
              name: 'sow-gcse-other',
              test: /src[\\/]data[\\/]sow_gcse_other\.js/,
              priority: 44.4,
            },
            {
              name: 'sow-data',
              test: /src[\\/]scheme_of_work_data\.js/,
              priority: 44,
            },
            {
              name: 'ancient-lesson-renderer',
              test: /src[\\/]engine[\\/]ancient_lesson_renderer\.js/,
              priority: 42.5,
            },
            {
              name: 'lesson-modes',
              test: /src[\\/]engine[\\/](laptop_mode|writing_workspace)\.js/,
              priority: 42,
            },
            {
              name: 'lesson-glossary-figures',
              test: /src[\\/](?:engine[\\/]disciplinary_glossary|key_individuals)\.js/,
              priority: 41,
            },
            {
              name: 'lesson-sources-leaf',
              test: /src[\\/]engine[\\/](?:lesson_consolidate_station|narrative_annotator|local_history_customiser|classroom_spotlight_and_locator|lesson_pdf_slicer|lesson_chrome_v2|lesson[\\/](?:lesson_taxonomy|source_drawer_renderer))\.js/,
              priority: 40.8,
            },
            {
              name: 'lesson-launchpad',
              test: /src[\\/]engine[\\/]lesson[\\/]lesson_launchpad_and_donow\.js/,
              priority: 40.5,
            },
            {
              name: 'ks2-workbook-station',
              test: /src[\\/]engine[\\/](?:ks2_workbook_station|ks3_thinking_lab_preview)\.js/,
              priority: 39.5,
            },
            {
              name: 'lesson-exam-panes',
              test: /src[\\/]engine[\\/]lesson[\\/]exam_and_projector_panes\.js/,
              priority: 38,
            },
            {
              name: 'lesson-helpers',
              test: /src[\\/]engine[\\/]lesson_renderer_helpers\.js/,
              priority: 36,
            },
            {
              name: 'lesson-narrative-stages',
              test: /src[\\/]engine[\\/](?:lesson[\\/]narrative_stage_renderer|stage_check_panel|visual_organiser_engine|cold_open_engine)\.js/,
              priority: 35,
            },
            {
              name: 'lesson-exam-section',
              test: /src[\\/]engine[\\/](?:lesson_renderer_exam_section|stage5_exam_renderer|stage5_stimulus_resolver)\.js/,
              priority: 32,
            },
            {
              name: 'lesson-core',
              test: /src[\\/]engine[\\/](?:lesson_renderer|lesson[\\/]archival_source_projector|teach_lesson_flow|teacher_classes_strip)\.js/,
              priority: 30,
            },
            {
              name: 'search-and-controls',
              test: /src[\\/](keyword_search|school_controls_modal)\.js/,
              priority: 21,
            },
            {
              name: 'ui-modals-tools',
              test: /src[\\/](engine[\\/](modals|share_utils)|diagnostic_benchmark)\.js/,
              priority: 20,
            },
          ],
        },
      },
    },
  },
  server: {
    port: 3003,
    host: true,
    open: false,
    watch: {
      ignored: [
        '**/public/assets/infographics/**',
        '**/public/pdfs/**',
        '**/dist/**',
        '**/dist2/**',
        '**/scratch/**',
        '**/temp_backups/**',
      ],
    },
  },
  preview: {
    open: false,
  },
});
