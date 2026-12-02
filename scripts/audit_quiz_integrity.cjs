#!/usr/bin/env node
/**
 * scripts/audit_quiz_integrity.cjs
 *
 * Hub-wide automated audit for:
 *  1. Longest-Answer Bias (per unit & per lesson across all curriculum units + War Room)
 *  2. Single-Year / Stem-Year Giveaway Distractors (only the correct answer contains a year)
 *  3. Cross-Unit Bleed Risks in src/ quiz, recall, mistakes, and arcade modules
 *
 * Usage:
 *   node scripts/audit_quiz_integrity.cjs
 *   node scripts/audit_quiz_integrity.cjs --unit cme_new
 */

const fs = require('fs');
const path = require('path');
const vm = require('vm');

const ROOT = path.resolve(__dirname, '..');
const UNITS_DIR = path.join(ROOT, 'units');
const SRC_DIR = path.join(ROOT, 'src');

const args = process.argv.slice(2);
const unitFilterIdx = args.indexOf('--unit');
const unitFilter = unitFilterIdx >= 0 ? args[unitFilterIdx + 1] : null;

function stripText(val) {
  return String(val ?? '')
    .replace(/\*\*([^*]+)\*\*/g, '$1')
    .replace(/\*([^*\n]+)\*/g, '$1')
    .replace(/<[^>]*>/g, '')
    .trim();
}

const REGEX_PRECEDING_KEYWORDS = new Set([
  'return',
  'throw',
  'case',
  'delete',
  'void',
  'typeof',
  'in',
  'instanceof',
  'new',
  'else',
  'do',
  'yield',
  'await',
  'of',
  'export',
  'default',
]);

function isIdentStart(ch) {
  return (
    (ch >= 'a' && ch <= 'z') ||
    (ch >= 'A' && ch <= 'Z') ||
    ch === '_' ||
    ch === '$'
  );
}

function isIdentPart(ch) {
  return isIdentStart(ch) || (ch >= '0' && ch <= '9');
}

function skipWsAndComments(str, pos) {
  const len = str.length;
  while (pos < len) {
    const ch = str[pos];
    if (ch === ' ' || ch === '\t' || ch === '\r' || ch === '\n' || ch === '\f' || ch === '\v') {
      pos++;
      continue;
    }
    if (ch === '/' && str[pos + 1] === '/') {
      pos += 2;
      while (pos < len && str[pos] !== '\n') pos++;
      continue;
    }
    if (ch === '/' && str[pos + 1] === '*') {
      pos += 2;
      while (pos < len && !(str[pos] === '*' && str[pos + 1] === '/')) pos++;
      pos = pos < len ? pos + 2 : len;
      continue;
    }
    break;
  }
  return pos;
}

function stripCommentsFromExportClause(clause) {
  let out = '';
  let i = 0;
  const len = clause.length;
  while (i < len) {
    const ch = clause[i];
    if (ch === "'" || ch === '"') {
      const quote = ch;
      out += ch;
      i++;
      while (i < len) {
        const c = clause[i];
        out += c;
        i++;
        if (c === '\\' && i < len) {
          out += clause[i];
          i++;
        } else if (c === quote) {
          break;
        }
      }
      continue;
    }
    if (ch === '/' && clause[i + 1] === '/') {
      i += 2;
      while (i < len && clause[i] !== '\n') i++;
      continue;
    }
    if (ch === '/' && clause[i + 1] === '*') {
      i += 2;
      while (i < len && !(clause[i] === '*' && clause[i + 1] === '/')) i++;
      i = i < len ? i + 2 : len;
      out += ' ';
      continue;
    }
    out += ch;
    i++;
  }
  return out;
}

function splitExportSpecifiers(clause) {
  const clean = stripCommentsFromExportClause(clause);
  const parts = [];
  let start = 0;
  let quote = null;
  for (let i = 0; i < clean.length; i++) {
    const ch = clean[i];
    if (quote) {
      if (ch === '\\') {
        i++;
      } else if (ch === quote) {
        quote = null;
      }
    } else if (ch === "'" || ch === '"') {
      quote = ch;
    } else if (ch === ',') {
      parts.push(clean.slice(start, i).trim());
      start = i + 1;
    }
  }
  parts.push(clean.slice(start).trim());
  return parts.filter(Boolean);
}

function unquoteExportName(name) {
  if (
    (name.startsWith('"') && name.endsWith('"')) ||
    (name.startsWith("'") && name.endsWith("'"))
  ) {
    try {
      if (name.startsWith('"')) return JSON.parse(name);
      return name.slice(1, -1).replace(/\\(['"\\])/g, '$1');
    } catch {
      return name.slice(1, -1);
    }
  }
  return name;
}

function transformModuleToVmScript(rawInput) {
  const raw = rawInput.charCodeAt(0) === 0xfeff ? rawInput.slice(1) : rawInput;
  const len = raw.length;
  const chunks = [];
  const namedBindings = [];
  const templateStack = [];
  let lastIdx = 0;
  let braceDepth = 0;
  let parenDepth = 0;
  let bracketDepth = 0;
  let regexAllowed = true;
  let afterDot = false;
  let i = 0;

  function scanTemplateBody() {
    while (i < len) {
      const c = raw[i];
      if (c === '\\') {
        i += 2;
        continue;
      }
      if (c === '`') {
        i++;
        regexAllowed = false;
        afterDot = false;
        return;
      }
      if (c === '$' && raw[i + 1] === '{') {
        i += 2;
        templateStack.push({ braceDepth, parenDepth, bracketDepth });
        braceDepth++;
        regexAllowed = true;
        afterDot = false;
        return;
      }
      i++;
    }
  }

  while (i < len) {
    const ch = raw[i];

    // Whitespace
    if (ch === ' ' || ch === '\t' || ch === '\r' || ch === '\n' || ch === '\f' || ch === '\v') {
      i++;
      continue;
    }

    // Comments
    if (ch === '/' && raw[i + 1] === '/') {
      i += 2;
      while (i < len && raw[i] !== '\n') i++;
      continue;
    }
    if (ch === '/' && raw[i + 1] === '*') {
      i += 2;
      while (i < len && !(raw[i] === '*' && raw[i + 1] === '/')) i++;
      i = i < len ? i + 2 : len;
      continue;
    }

    // Regex literal vs division
    if (ch === '/') {
      if (regexAllowed) {
        i++;
        let inClass = false;
        while (i < len) {
          const rc = raw[i];
          if (rc === '\\') {
            i += 2;
            continue;
          }
          if (rc === '[' && !inClass) {
            inClass = true;
            i++;
            continue;
          }
          if (rc === ']' && inClass) {
            inClass = false;
            i++;
            continue;
          }
          if (rc === '/' && !inClass) {
            i++;
            break;
          }
          if (rc === '\n' || rc === '\r') {
            break;
          }
          i++;
        }
        while (i < len && isIdentPart(raw[i])) i++;
        regexAllowed = false;
        afterDot = false;
        continue;
      }
      i++;
      regexAllowed = true;
      afterDot = false;
      continue;
    }

    // Single or double-quoted string
    if (ch === "'" || ch === '"') {
      const quote = ch;
      i++;
      while (i < len) {
        const sc = raw[i];
        if (sc === '\\') {
          i += 2;
          continue;
        }
        i++;
        if (sc === quote) break;
      }
      regexAllowed = false;
      afterDot = false;
      continue;
    }

    // Template literal
    if (ch === '`') {
      i++;
      scanTemplateBody();
      continue;
    }

    // Delimiters
    if (ch === '{') {
      braceDepth++;
      i++;
      regexAllowed = true;
      afterDot = false;
      continue;
    }
    if (ch === '}') {
      braceDepth--;
      i++;
      if (templateStack.length > 0) {
        const top = templateStack[templateStack.length - 1];
        if (
          braceDepth === top.braceDepth &&
          parenDepth === top.parenDepth &&
          bracketDepth === top.bracketDepth
        ) {
          templateStack.pop();
          scanTemplateBody();
          continue;
        }
      }
      regexAllowed = true;
      afterDot = false;
      continue;
    }
    if (ch === '(') {
      parenDepth++;
      i++;
      regexAllowed = true;
      afterDot = false;
      continue;
    }
    if (ch === ')') {
      parenDepth--;
      i++;
      regexAllowed = false;
      afterDot = false;
      continue;
    }
    if (ch === '[') {
      bracketDepth++;
      i++;
      regexAllowed = true;
      afterDot = false;
      continue;
    }
    if (ch === ']') {
      bracketDepth--;
      i++;
      regexAllowed = false;
      afterDot = false;
      continue;
    }

    // Identifiers & keywords
    if (isIdentStart(ch)) {
      const start = i;
      i++;
      while (i < len && isIdentPart(raw[i])) i++;
      const word = raw.slice(start, i);

      if (
        word === 'export' &&
        !afterDot &&
        braceDepth === 0 &&
        parenDepth === 0 &&
        bracketDepth === 0 &&
        templateStack.length === 0
      ) {
        const nextPos = skipWsAndComments(raw, i);
        if (nextPos < len) {
          if (raw[nextPos] === '{') {
            let j = nextPos + 1;
            while (j < len) {
              const ec = raw[j];
              if (ec === "'" || ec === '"') {
                const q = ec;
                j++;
                while (j < len) {
                  if (raw[j] === '\\') {
                    j += 2;
                    continue;
                  }
                  const cur = raw[j];
                  j++;
                  if (cur === q) break;
                }
                continue;
              }
              if (ec === '/' && raw[j + 1] === '/') {
                j += 2;
                while (j < len && raw[j] !== '\n') j++;
                continue;
              }
              if (ec === '/' && raw[j + 1] === '*') {
                j += 2;
                while (j < len && !(raw[j] === '*' && raw[j + 1] === '/')) j++;
                j = j < len ? j + 2 : len;
                continue;
              }
              if (ec === '}') {
                break;
              }
              j++;
            }
            const closeBracePos = j < len ? j : len - 1;
            const clause = raw.slice(nextPos + 1, closeBracePos);
            let afterPos = closeBracePos + 1;
            const semiCheck = skipWsAndComments(raw, afterPos);
            if (semiCheck < len && raw[semiCheck] === ';') {
              afterPos = semiCheck + 1;
            }
            const specs = splitExportSpecifiers(clause);
            const entries = [];
            for (const spec of specs) {
              const m = spec.match(
                /^([A-Za-z_$][\w$]*)(?:\s+as\s+([A-Za-z_$][\w$]*|"(?:\\.|[^"])*"|'(?:\\.|[^'])*'))?$/,
              );
              if (m) {
                const localName = m[1];
                const exportedName = m[2] ? unquoteExportName(m[2]) : localName;
                entries.push(`${JSON.stringify(exportedName)}: ${localName}`);
              }
            }
            chunks.push(raw.slice(lastIdx, start));
            if (entries.length > 0) {
              chunks.push(
                `globalThis.__UNIT_NAMED__ = Object.assign(globalThis.__UNIT_NAMED__ || {}, { ${entries.join(', ')} });`,
              );
            }
            lastIdx = afterPos;
            i = afterPos;
            regexAllowed = true;
            afterDot = false;
            continue;
          }

          if (isIdentStart(raw[nextPos])) {
            let kwEnd = nextPos + 1;
            while (kwEnd < len && isIdentPart(raw[kwEnd])) kwEnd++;
            const kw = raw.slice(nextPos, kwEnd);

            if (kw === 'default') {
              chunks.push(raw.slice(lastIdx, start));
              chunks.push('globalThis.__UNIT_DATA__ = ');
              const exprPos = skipWsAndComments(raw, kwEnd);
              lastIdx = exprPos;
              i = exprPos;
              regexAllowed = true;
              afterDot = false;
              continue;
            }

            if (
              kw === 'const' ||
              kw === 'let' ||
              kw === 'var' ||
              kw === 'function' ||
              kw === 'class' ||
              kw === 'async'
            ) {
              let declKw = kw;
              let declKwEnd = kwEnd;
              if (kw === 'async') {
                const fnPos = skipWsAndComments(raw, kwEnd);
                if (isIdentStart(raw[fnPos])) {
                  let fnEnd = fnPos + 1;
                  while (fnEnd < len && isIdentPart(raw[fnEnd])) fnEnd++;
                  if (raw.slice(fnPos, fnEnd) === 'function') {
                    declKw = 'function';
                    declKwEnd = fnEnd;
                  }
                }
              }

              if (declKw !== 'async') {
                let idPos = skipWsAndComments(raw, declKwEnd);
                if (declKw === 'function' && raw[idPos] === '*') {
                  idPos = skipWsAndComments(raw, idPos + 1);
                }
                if (idPos < len && isIdentStart(raw[idPos])) {
                  let idEnd = idPos + 1;
                  while (idEnd < len && isIdentPart(raw[idEnd])) idEnd++;
                  namedBindings.push(raw.slice(idPos, idEnd));
                }
                chunks.push(raw.slice(lastIdx, start));
                lastIdx = nextPos;
                i = nextPos;
                regexAllowed = false;
                afterDot = false;
                continue;
              }
            }
          }
        }
      }

      regexAllowed = !afterDot && REGEX_PRECEDING_KEYWORDS.has(word);
      afterDot = false;
      continue;
    }

    // Number literals
    if (ch >= '0' && ch <= '9') {
      i++;
      while (i < len && (isIdentPart(raw[i]) || raw[i] === '.')) i++;
      regexAllowed = false;
      afterDot = false;
      continue;
    }

    // Punctuation / operators
    if (ch === '.') {
      if (raw[i + 1] >= '0' && raw[i + 1] <= '9') {
        i++;
        while (i < len && (isIdentPart(raw[i]) || raw[i] === '.')) i++;
        regexAllowed = false;
        afterDot = false;
      } else {
        i++;
        regexAllowed = false;
        afterDot = true;
      }
      continue;
    }

    if ((ch === '+' && raw[i + 1] === '+') || (ch === '-' && raw[i + 1] === '-')) {
      i += 2;
      regexAllowed = false;
      afterDot = false;
      continue;
    }

    i++;
    regexAllowed = true;
    afterDot = false;
  }

  chunks.push(raw.slice(lastIdx));
  if (namedBindings.length > 0) {
    chunks.push('\n;globalThis.__UNIT_NAMED__ = globalThis.__UNIT_NAMED__ || {};\n');
    for (const id of namedBindings) {
      chunks.push(`if (typeof ${id} !== 'undefined') globalThis.__UNIT_NAMED__[${JSON.stringify(id)}] = ${id};\n`);
    }
  }
  return chunks.join('');
}

function pickUnitObj(obj) {
  if (!obj || typeof obj !== 'object') return null;
  if (Array.isArray(obj.lessons)) return obj;
  if (obj.default && Array.isArray(obj.default.lessons)) return obj.default;
  if (obj.UNIT_DATA && Array.isArray(obj.UNIT_DATA.lessons)) return obj.UNIT_DATA;
  return Object.values(obj).find((v) => v && typeof v === 'object' && Array.isArray(v.lessons)) || null;
}

function loadUnitDataJs(filePath) {
  const raw = fs.readFileSync(filePath, 'utf8');
  const code = transformModuleToVmScript(raw);
  const mod = { exports: {} };
  const ctx = { window: {}, globalThis: {}, module: mod, exports: mod.exports };
  vm.runInNewContext(code, ctx, { filename: filePath });
  return (
    ctx.globalThis.__UNIT_DATA__ ||
    (ctx.globalThis.__UNIT_NAMED__ && ctx.globalThis.__UNIT_NAMED__.default) ||
    ctx.window.UNIT_DATA ||
    pickUnitObj(mod.exports) ||
    pickUnitObj(ctx.globalThis.__UNIT_NAMED__) ||
    Object.values(ctx.window).find((v) => v && Array.isArray(v.lessons)) ||
    Object.values(ctx.globalThis).find((v) => v && Array.isArray(v.lessons)) ||
    null
  );
}

function auditMcqList(questions, contextLabel) {
  let totalMcq = 0;
  let longestIsAns = 0;
  let severelyLongerIsAns = 0; // >= 20 chars longer than the 2nd-longest option
  const singleYearGiveaways = [];
  const stemYearGiveaways = [];

  for (let i = 0; i < questions.length; i++) {
    const q = questions[i];
    const optsRaw = Array.isArray(q.options) ? q.options : [];
    const opts = optsRaw.map(stripText).filter(Boolean);
    if (opts.length < 2) continue;

    let ansText = '';
    if (typeof q.answer === 'number' && opts[q.answer]) {
      ansText = opts[q.answer];
    } else if (typeof q.correctIdx === 'number' && opts[q.correctIdx]) {
      ansText = opts[q.correctIdx];
    } else {
      ansText = stripText(q.answer ?? q.a ?? '');
    }
    if (!ansText || !opts.includes(ansText)) continue;

    totalMcq++;
    const lengths = opts.map((o) => o.length);
    const maxLen = Math.max(...lengths);
    const sortedLens = [...lengths].sort((a, b) => b - a);
    const secondMax = sortedLens[1] ?? 0;

    if (ansText.length === maxLen && lengths.filter((l) => l === maxLen).length === 1) {
      longestIsAns++;
      if (ansText.length - secondMax >= 20) {
        severelyLongerIsAns++;
      }
    }

    const qText = stripText(q.question || q.q || q.prompt || '');
    const yearRegex = /\b(1[0-9]{3}|20[0-2][0-9])\b/g;
    const optsWithYears = opts.filter((o) => yearRegex.test(o));
    yearRegex.lastIndex = 0;

    if (optsWithYears.length === 1 && optsWithYears[0] === ansText) {
      const stemYears = qText.match(/\b(1[0-9]{3}|20[0-2][0-9])\b/g) || [];
      const ansYears = ansText.match(/\b(1[0-9]{3}|20[0-2][0-9])\b/g) || [];
      const asksForYear = /\b(which year|what year|in what year|when did|what date)\b/i.test(qText);
      const repeatsStemYear = ansYears.some((y) => stemYears.includes(y));

      const rec = {
        context: contextLabel,
        qNum: i + 1,
        question: qText.slice(0, 95),
        answer: ansText.slice(0, 70),
        asksForYear,
        repeatsStemYear,
      };
      singleYearGiveaways.push(rec);
      if (asksForYear || repeatsStemYear) {
        stemYearGiveaways.push(rec);
      }
    }
  }

  return {
    totalMcq,
    longestIsAns,
    severelyLongerIsAns,
    singleYearGiveaways,
    stemYearGiveaways,
  };
}

function auditAllUnits() {
  const unitDirs = fs
    .readdirSync(UNITS_DIR, { withFileTypes: true })
    .filter((d) => d.isDirectory())
    .map((d) => d.name)
    .filter((name) => !unitFilter || name === unitFilter)
    .sort();

  const unitSummaries = [];
  const worstLessons = [];
  const allHighRiskYearGiveaways = [];
  let grandTotalMcq = 0;
  let grandTotalLongest = 0;
  let grandTotalSevere = 0;
  let grandTotalSingleYear = 0;

  for (const unitId of unitDirs) {
    const dataPath = path.join(UNITS_DIR, unitId, 'data.js');
    if (!fs.existsSync(dataPath)) continue;

    let unitData;
    try {
      unitData = loadUnitDataJs(dataPath);
    } catch (err) {
      console.error(`⚠️  Failed to parse ${unitId}/data.js: ${err.message}`);
      continue;
    }
    if (!unitData || !Array.isArray(unitData.lessons)) continue;

    let uTotal = 0;
    let uLongest = 0;
    let uSevere = 0;
    let uSingleYear = 0;
    let uStemYear = 0;
    let flaggedLessons = 0;

    unitData.lessons.forEach((lesson, idx) => {
      const qs = lesson.quiz || lesson.quick_quiz || lesson.quiz_questions || [];
      if (!Array.isArray(qs) || qs.length === 0) return;

      const label = `${unitId} L${idx + 1} (${lesson.slug || lesson.id || idx})`;
      const res = auditMcqList(qs, label);
      uTotal += res.totalMcq;
      uLongest += res.longestIsAns;
      uSevere += res.severelyLongerIsAns;
      uSingleYear += res.singleYearGiveaways.length;
      uStemYear += res.stemYearGiveaways.length;

      allHighRiskYearGiveaways.push(...res.stemYearGiveaways);

      const pct = res.totalMcq > 0 ? Math.round((res.longestIsAns / res.totalMcq) * 100) : 0;
      if (res.totalMcq >= 5 && pct >= 50) {
        flaggedLessons++;
        worstLessons.push({
          unitId,
          lessonNum: idx + 1,
          slug: lesson.slug || lesson.id || `lesson_${idx}`,
          longestIsAns: res.longestIsAns,
          severelyLongerIsAns: res.severelyLongerIsAns,
          totalMcq: res.totalMcq,
          pct,
        });
      }
    });

    grandTotalMcq += uTotal;
    grandTotalLongest += uLongest;
    grandTotalSevere += uSevere;
    grandTotalSingleYear += uSingleYear;

    if (uTotal > 0) {
      unitSummaries.push({
        unitId,
        totalMcq: uTotal,
        longestIsAns: uLongest,
        pct: Math.round((uLongest / uTotal) * 100),
        severelyLongerIsAns: uSevere,
        flaggedLessons,
        singleYear: uSingleYear,
        stemYear: uStemYear,
      });
    }
  }

  return {
    unitSummaries,
    worstLessons,
    allHighRiskYearGiveaways,
    grandTotalMcq,
    grandTotalLongest,
    grandTotalSevere,
    grandTotalSingleYear,
  };
}

function auditWarRoom() {
  const warRoomPath = path.join(SRC_DIR, 'live_war_room.js');
  if (!fs.existsSync(warRoomPath)) return [];
  const raw = fs.readFileSync(warRoomPath, 'utf8');
  const match = raw.match(/const\s+WAR_ROOM_SCENARIOS\s*=\s*(\{[\s\S]*?\n\});/);
  if (!match) return [];
  const ctx = {};
  vm.runInNewContext(`scenarios = ${match[1]}`, ctx);
  const results = [];
  Object.entries(ctx.scenarios || {}).forEach(([id, sc]) => {
    const res = auditMcqList(sc.rounds || [], `live_war_room:${id}`);
    results.push({ id, title: sc.title, ...res });
  });
  return results;
}

function auditCrossUnitBleed() {
  const targetFiles = [
    'mobile_quiz_arena.js',
    'quiz_zone.js',
    'diagnostic_benchmark.js',
    'views.js',
    'arcade_zone.js',
    'arcade_data_adapter.js',
    'core_app.js',
    'storage.js',
  ];

  const findings = [];
  const patterns = [
    {
      name: 'Unscoped getWeakSpots(null / no-arg)',
      regex: /getWeakSpots\s*\(\s*(?:null|undefined)?\s*\)/g,
    },
    {
      name: 'Multi-unit getPinnedUnits() inside quiz/arcade',
      regex: /getPinnedUnits\s*\(\s*\)/g,
    },
    {
      name: 'Direct history_mastery iteration (verify unitId guard)',
      regex: /localStorage\.getItem\s*\(\s*['"]history_mastery['"]\s*\)/g,
    },
  ];

  for (const file of targetFiles) {
    const full = path.join(SRC_DIR, file);
    if (!fs.existsSync(full)) continue;
    const lines = fs.readFileSync(full, 'utf8').split('\n');
    lines.forEach((line, idx) => {
      for (const p of patterns) {
        p.regex.lastIndex = 0;
        if (p.regex.test(line)) {
          findings.push({
            file: `src/${file}`,
            line: idx + 1,
            rule: p.name,
            snippet: line.trim().slice(0, 110),
          });
        }
      }
    });
  }
  return findings;
}

// Execute Audit
console.log('=========================================================================');
console.log('🛡️  THE HISTORY REVISION HUB — QUIZ INTEGRITY & CROSS-UNIT BLEED AUDIT');
console.log('=========================================================================\n');

const unitAudit = auditAllUnits();
const grandPct =
  unitAudit.grandTotalMcq > 0
    ? Math.round((unitAudit.grandTotalLongest / unitAudit.grandTotalMcq) * 100)
    : 0;

console.log(
  `📊 OVERALL MCQ HEALTH: ${unitAudit.grandTotalMcq} MCQs audited across ${unitAudit.unitSummaries.length} units`,
);
console.log(
  `   - Longest-is-Answer Rate: ${unitAudit.grandTotalLongest}/${unitAudit.grandTotalMcq} (${grandPct}% — ideal random baseline for 4 options is ~25%)`,
);
console.log(
  `   - Severely Longer (>= +20 chars over 2nd-longest): ${unitAudit.grandTotalSevere} questions`,
);
console.log(
  `   - Single-Year-Is-Answer Distractors: ${unitAudit.grandTotalSingleYear} total (${unitAudit.allHighRiskYearGiveaways.length} high-risk: asks for year or repeats stem year)\n`,
);

console.log('--- 1. TOP UNITS BY LONGEST-ANSWER BIAS (sorted worst -> best) ---');
const sortedUnits = [...unitAudit.unitSummaries].sort((a, b) => b.pct - a.pct);
sortedUnits.forEach((u) => {
  const flag = u.pct >= 45 ? '🔴' : u.pct >= 35 ? '🟡' : '✅';
  console.log(
    `${flag} ${u.unitId.padEnd(28)} ${String(u.pct).padStart(3)}% (${String(u.longestIsAns).padStart(3)}/${String(u.totalMcq).padEnd(3)}) | severe +20c: ${String(u.severelyLongerIsAns).padStart(3)} | lessons>=50%: ${String(u.flaggedLessons).padStart(2)} | high-risk year: ${u.stemYear}`,
  );
});

console.log('\n--- 2. WORST INDIVIDUAL LESSONS (>= 65% longest-is-answer) ---');
const criticalLessons = unitAudit.worstLessons
  .filter((l) => l.pct >= 65)
  .sort((a, b) => b.pct - a.pct || b.severelyLongerIsAns - a.severelyLongerIsAns);
console.log(`Total lessons >= 50%: ${unitAudit.worstLessons.length} | Critical (>= 65%): ${criticalLessons.length}`);
criticalLessons.slice(0, 25).forEach((l) => {
  console.log(
    `   🔴 ${l.unitId} L${l.lessonNum} (${l.slug}): ${l.longestIsAns}/${l.totalMcq} (${l.pct}%, severe +20c: ${l.severelyLongerIsAns})`,
  );
});

console.log('\n--- 3. HIGH-RISK YEAR-GIVEAWAY QUESTIONS (asks for year or repeats stem year, only answer has a year) ---');
console.log(`Total high-risk year giveaways: ${unitAudit.allHighRiskYearGiveaways.length}`);
unitAudit.allHighRiskYearGiveaways.slice(0, 25).forEach((g) => {
  const tag = g.asksForYear ? '[ASKS-YEAR]' : '[REPEATS-STEM-YEAR]';
  console.log(`   ⚠️  ${tag} ${g.context} Q${g.qNum}: "${g.question}" -> "${g.answer}"`);
});

console.log('\n--- 4. LIVE WAR ROOM AUDIT (src/live_war_room.js) ---');
const warRoomRes = auditWarRoom();
warRoomRes.forEach((w) => {
  const pct = w.totalMcq > 0 ? Math.round((w.longestIsAns / w.totalMcq) * 100) : 0;
  const flag = pct >= 50 ? '🔴' : '✅';
  console.log(
    `   ${flag} ${w.id} (${w.title}): longest-is-answer ${w.longestIsAns}/${w.totalMcq} (${pct}%, severe +20c: ${w.severelyLongerIsAns})`,
  );
});

console.log('\n--- 5. CROSS-UNIT BLEED CODE SCAN (src/ quiz & recall engines) ---');
const bleedFindings = auditCrossUnitBleed();
if (bleedFindings.length === 0) {
  console.log('   ✅ Zero unscoped cross-unit patterns found.');
} else {
  bleedFindings.forEach((f) => {
    console.log(`   🔎 ${f.file}:${f.line} [${f.rule}] -> ${f.snippet}`);
  });
}
console.log('\n=========================================================================');
