#!/usr/bin/env node
/**
 * scripts/audit_ks3_workbook_pedagogy.cjs
 *
 * Automated KS3 Core v2 Workbook Pedagogy & Print-Quality Gate
 * Usage:
 *   node scripts/audit_ks3_workbook_pedagogy.cjs <unit_id>
 *   node scripts/audit_ks3_workbook_pedagogy.cjs --all
 */

const fs = require('fs');
const path = require('path');

const ROOT_DIR = path.resolve(__dirname, '..');

const CORE_V2_UNITS = [
  'age_of_revolutions',
  'australia',
  'cold_war',
  'early_modern_empires',
  'first_british_empire',
  'great_war',
  'great_war_part2',
  'industrialisation_and_empire',
  'interwar_ww2',
  'ks3_migration_britain',
  'ks3_local_history_detective',
  'pre_1066_britain',
  'medieval_england',
  'medieval_lives_and_wars',
  'medieval_world_connected',
  'monarchy_religion_power',
  'post_war_britain',
  'second_british_empire',
  'stuarts_civil_war',
  'us_civil_rights',
  'russia_china_revolutions',
  'water_and_sanitation',
];

function stripTags(s) {
  return String(s || '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&bull;/g, '•')
    .replace(/&rarr;/g, '→')
    .replace(/&larr;/g, '←')
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&ndash;/g, '–')
    .replace(/&mdash;/g, '—')
    .replace(/&rsquo;/g, '’')
    .replace(/&lsquo;/g, '‘')
    .replace(/&rdquo;/g, '”')
    .replace(/&ldquo;/g, '“')
    .replace(/&nbsp;/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function splitPages(html) {
  const matches = [...html.matchAll(/<(div|section)\s+class="(?:a4-)?page(?:\s+[^"]*)?"[^>]*>/g)];
  return matches.map((m, i) => {
    const start = m.index;
    const end = i + 1 < matches.length ? matches[i + 1].index : html.length;
    return { pageNum: i + 1, tag: m[0], body: html.slice(start, end) };
  });
}

function auditSvgMap(svgStr, label, errors) {
  const rectCount = (svgStr.match(/<rect\b/g) || []).length;
  if (rectCount > 40) return; // QR code

  const texts = (svgStr.match(/<text[^>]*>[\s\S]*?<\/text>/g) || [])
    .map((t) => stripTags(t))
    .filter(Boolean);
  const joined = texts.join(' ');

  // Skip living graphs, spidergrams, shockwave diagrams
  if (
    /INTENSITY|URGENCY|TENSION|NUCLEAR DANGER|ANXIETY|Escalation|0–10|1807 ACT|REFORM ACTS|ATOMIC DAWN|RING 1:/i.test(
      joined,
    )
  ) {
    return;
  }

  // Only inspect map SVGs (either explicit map viewBox/aria or multiple landmass paths)
  const paths = (svgStr.match(/<path\b/g) || []).length;
  if (paths < 2 && !/map|atlas|coastline/i.test(svgStr)) return;

  const circles = (svgStr.match(/<circle\b/g) || []).length;
  if (circles > 0) {
    errors.push(`${label}: Map SVG contains ${circles} pre-marked <circle> port/dot marker(s)`);
  }
  if (/\bLEG\s*[123]\b/i.test(joined)) {
    errors.push(`${label}: Map SVG contains pre-printed LEG 1/2/3 route badges`);
  }
  if (texts.length > 3) {
    errors.push(
      `${label}: Map SVG has ${texts.length} text labels (max 3 allowed for compass/scale/inset): [${texts.slice(0, 6).join(', ')}]`,
    );
  }
}

function auditUnit(unitId) {
  const errors = [];
  const htmlPath = path.join(ROOT_DIR, 'public', 'units', unitId, 'pupil_workbook.html');
  const dataPath = path.join(ROOT_DIR, 'data', `${unitId}.json`);

  if (!fs.existsSync(htmlPath)) {
    return { unitId, errors: [`Missing HTML: ${htmlPath}`] };
  }
  if (!fs.existsSync(dataPath)) {
    return { unitId, errors: [`Missing JSON: ${dataPath}`] };
  }

  const html = fs.readFileSync(htmlPath, 'utf8');
  const data = JSON.parse(fs.readFileSync(dataPath, 'utf8'));
  const pages = splitPages(html);
  const totalPages = pages.length;

  // 1. Table Geometry & Zero Pre-Filled Examples
  const tableCssMatch = html.match(/\.core-table\s*\{[^}]*\}/);
  if (!tableCssMatch || !/table-layout:\s*fixed/i.test(tableCssMatch[0])) {
    errors.push(`CSS: .core-table is missing 'table-layout: fixed;'`);
  }

  // Locate centrefold pages
  const cfPages = [];
  pages.forEach((p) => {
    if (/1\.\s*LOOK/i.test(p.body)) cfPages.push(p.pageNum);
  });

  // Cover date range
  const coverText = pages[0] ? stripTags(pages[0].body.replace(/<style[\s\S]*?<\/style>/g, '')) : '';
  const coverDateMatch = coverText.match(/Core KS3 Edition\s*•\s*Pupil Workbook\s*•\s*([^<\n•]+?)\s+[A-Z]/i);
  const coverYearRange = coverText.match(/\b(\d{4}[–-]\d{4})\b/);

  pages.forEach((p) => {
    const pNum = p.pageNum;
    if (pNum === 1 || pNum === totalPages) return;

    const noStyle = p.body.replace(/<style[\s\S]*?<\/style>/g, '').replace(/<script[\s\S]*?<\/script>/g, '');
    const text = stripTags(noStyle.replace(/<svg[\s\S]*?<\/svg>/g, ' '));

    // Check pre-filled Example:/Starter: cells in interior tables
    const tables = noStyle.match(/<table\b[\s\S]*?<\/table>/g) || [];
    tables.forEach((t, ti) => {
      if (t.includes('data-cover-checklist-table')) return;
      const tbody = t.match(/<tbody[\s\S]*?<\/tbody>/) || [t];
      const rows = [...tbody[0].matchAll(/<tr\b[\s\S]*?<\/tr>/g)];
      rows.forEach((tr, ri) => {
        if (!t.includes('<tbody') && ri === 0) return;
        const tds = [...tr[0].matchAll(/<td\b[^>]*>([\s\S]*?)<\/td>/g)];
        tds.slice(1).forEach((td, ci) => {
          const cellTxt = stripTags(td[1]);
          if (/^(?:Example|Starter)\s*:/i.test(cellTxt) || /\b(?:Example|Starter)\s*:/i.test(cellTxt)) {
            errors.push(`p.${pNum} table#${ti + 1} row${ri + 1} col${ci + 2}: Pre-filled cell "${cellTxt.slice(0, 60)}"`);
          }
        });
      });
    });

    // 2. Check inline SVG maps on recto pages
    if (pNum % 2 === 1 && !cfPages.includes(pNum)) {
      const svgs = noStyle.match(/<svg[\s\S]*?<\/svg>/g) || [];
      svgs.forEach((s, si) => auditSvgMap(s, `p.${pNum} inline_svg#${si + 1}`, errors));
    }

    // 4. Evergreen Print Audio Gate across all interior pages (zero narrator gender & zero hardcoded seconds)
    const genderMatch = text.match(/(?:British\s+)?(?:Male|Female)\s+Historian/i);
    if (genderMatch) {
      errors.push(`p.${pNum} prints narrator gender ("${genderMatch[0]}") — must be evergreen`);
    }
    const approxDur = text.match(/~\d+s\b/i);
    if (approxDur) {
      errors.push(`p.${pNum} prints approximate audio duration ("${approxDur[0]}") — must be evergreen`);
    }
    const secWordDur = text.match(/\b\d+-second\s+Audio\s+Tour\b/i);
    if (secWordDur) {
      errors.push(`p.${pNum} prints hardcoded audio seconds ("${secWordDur[0]}") — must be evergreen`);
    }

    // 4b. Centrefold clues & evergreen audio labels
    if (cfPages.includes(pNum)) {
      const clues = [...noStyle.matchAll(/&#9711;\s*([\s\S]*?)<\/div>/g)].map((m) => stripTags(m[1]));
      clues.forEach((c, ci) => {
        const hasQ = c.includes('?');
        const hasVerb = /\b(spot|look|notice|read|compare|follow|examine|inspect|circle|scan|trace|measure|judge|identify)\b/i.test(
          c,
        );
        if (!hasQ && !hasVerb) {
          errors.push(`p.${pNum} Centrefold clue#${ci + 1} is a declarative spoiler: "${c.slice(0, 80)}"`);
        }
      });
      const mmssDur = text.match(/\b\d+:\d{2}\b/);
      if (mmssDur) {
        errors.push(`p.${pNum} Centrefold prints hardcoded duration "${mmssDur[0]}" — must be evergreen`);
      }
    }

    // 5. Cross-page reference & copy hygiene on recto pages
    if (pNum % 2 === 1 && !cfPages.includes(pNum) && !/Open Assessment|Extended Enquiry Write-Up/i.test(text)) {
      // Check Centrefold pp. X-Y references
      if (/centrefold/i.test(text)) {
        const cfRef = text.match(/Centrefold\s*\(pp?\.\s*(\d+)[–-](\d+)\)/i);
        if (cfRef && cfPages.length === 2) {
          const refRange = `${cfRef[1]}-${cfRef[2]}`;
          const actualRange = `${cfPages[0]}-${cfPages[1]}`;
          if (refRange !== actualRange) {
            errors.push(`p.${pNum} broken Centrefold ref "pp. ${refRange}" (actual is pp. ${actualRange})`);
          }
        }
      }
      // Duplicate adjacent heading phrases (e.g. "Foo Check: Foo Check:")
      const dupMatch = text.match(/\b([A-Z][A-Za-z0-9–\-\s]{6,45}:)\s*\1/i);
      if (dupMatch) {
        errors.push(`p.${pNum} duplicated heading phrase: "${dupMatch[1]}"`);
      }
      // Garbled strip-ref artifact
      if (/\bDraw on\s*\(p\.\s*\d+\)/i.test(text)) {
        errors.push(`p.${pNum} garbled strip-ref artefact ("Draw on (p. N)")`);
      }
      // Leaked [N.M] stage brackets in right-hand pupil prompts
      const stageLeak = text.match(/\[\d+\.\d+(?:[–-]\d+(?:\.\d+)?)?\]/g);
      if (stageLeak) {
        errors.push(`p.${pNum} leaked stage ref(s) on right-hand page: ${stageLeak.join(', ')}`);
      }
    }

    // 6b. Museum date check
    if (/Unexpected Museum/i.test(text) && pNum > 1 && pNum < totalPages) {
      const mRange = text.match(/Material Culture Finale\s*\((\d{4}[–-]\d{4})\)/i);
      if (coverYearRange && mRange && coverYearRange[1] !== mRange[1]) {
        errors.push(
          `p.${pNum} Museum date range "${mRange[1]}" mismatches Cover date range "${coverYearRange[1]}"`,
        );
      }
    }
  });

  // Check JSON-level rules (map SVG files, blind visual bottomSource, Y8-9 historian authenticity)
  const isY8orY9 = /year\s*[89]|y[89]/i.test(String(data.year_group || data.yearGroup || coverText));
  (data.lessons || []).forEach((lesson, idx) => {
    const r = lesson.workbook_recto;
    if (!r) return;

    // 2b. Referenced map SVG files
    const mapUrl = r.svg_url || (r.mapTask && r.mapTask.map_svg_url) || (r.mapPanel && r.mapPanel.svg_url);
    if (mapUrl) {
      const mapFile = path.join(ROOT_DIR, 'public', mapUrl.replace(/^\//, ''));
      if (fs.existsSync(mapFile)) {
        auditSvgMap(fs.readFileSync(mapFile, 'utf8'), `L${idx + 1} ${path.basename(mapFile)}`, errors);
      }
    }

    // 3. Zero blind whiteboard visual prompts
    if (r.bottomSource && !r.bottomSource.extract && !r.bottomSource.linesText) {
      const p = String(r.bottomSource.prompt || '');
      const blindRe =
        /\b(find the arrow|decode the handmade placards|notice the glowing|compare the figures in the foreground|look at the seven colour routes|look closely at the arched brick roof)\b/i;
      const m = p.match(blindRe);
      if (m) {
        errors.push(`L${idx + 1} blind-visual bottomSource prompt ("${m[1]}") without printed extract`);
      }
    }

    // 6a. Year 8-9 historiographical authenticity
    if (isY8orY9 && r.archetype === 'historian_extract_audit' && Array.isArray(r.extracts)) {
      const synRe =
        /David Reynolds\s*\/\s*R\.A\.C\. Parker|From a modern (?:naval|diplomatic) history|\bUS Influence View\b|\bBritish Roots View\b/i;
      r.extracts.forEach((ex, ei) => {
        const meta = `${ex.label || ''} ${ex.author || ''}`;
        if (synRe.test(meta)) {
          errors.push(`L${idx + 1} extract#${ei + 1} uses synthetic/composite historian attribution: "${meta.trim()}"`);
        }
      });
    }
  });

  return { unitId, errors };
}

function main() {
  const args = process.argv.slice(2);
  const targets = args.includes('--all') || args.length === 0 ? CORE_V2_UNITS : args;
  let totalErrors = 0;

  for (const u of targets) {
    const { unitId, errors } = auditUnit(u);
    if (errors.length === 0) {
      console.log(`✅ [PASS] ${unitId}`);
    } else {
      console.log(`❌ [FAIL] ${unitId} (${errors.length} issue(s)):`);
      errors.forEach((e) => console.log(`   - ${e}`));
      totalErrors += errors.length;
    }
  }

  if (totalErrors > 0) {
    console.error(`\n❌ KS3 Workbook Pedagogy Audit failed with ${totalErrors} total issue(s).`);
    process.exit(1);
  }
  console.log(`\n🎉 KS3 Workbook Pedagogy Audit PASSED across ${targets.length} unit(s).`);
}

main();
