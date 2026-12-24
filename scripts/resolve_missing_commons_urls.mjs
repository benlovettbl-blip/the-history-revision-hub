#!/usr/bin/env node
/**
 * HistoryStep — Polite Wikimedia Commons Resolver for Missing File: URLs
 * Reads audits/rights_api_audit/rights_api_audit_report.json, searches Commons API
 * ONLY for unique missing File: URLs (by Bundesarchiv Bild ID, IWM ID, Wellcome ID, or title),
 * verifies live imageinfo + commercial-safe license, and writes:
 *   audits/rights_api_audit/missing_commons_resolutions.json
 *
 * Strictly READ-ONLY against master_rights_database.json.
 */

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const REPORT_PATH = path.join(ROOT, 'audits', 'rights_api_audit', 'rights_api_audit_report.json');
const OUT_PATH = path.join(ROOT, 'audits', 'rights_api_audit', 'missing_commons_resolutions.json');
const UA = 'HistoryStepRightsAudit/1.0 (https://historystep.co.uk; contact@historystep.co.uk)';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const SAFE_LIC = /^(public domain|pd\b|pd[-_]|cc0|cc[- ]by(?:[- ]sa)?\s*[0-9.]+|cc[- ]by(?:[- ]sa)?\b|ogl\b|attribution|creative commons attribution|zero|no restrictions|gfdl|free art|copyrighted free use|european parliament)/i;
const BAD_LIC = /\b(non[- ]?commercial|by[- ]nc|nc[- ]sa|nc[- ]nd|no[- ]?derivs?|by[- ]nd|fair use|non[- ]?free|all rights reserved)\b/i;

function stripHtml(s) {
  return String(s || '').replace(/<[^>]+>/g, ' ').replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#0*39;/g, "'").replace(/\s+/g, ' ').trim();
}

function buildQueries(item) {
  const queries = [];
  const fn = (item.url.match(/File:([^#?]+)/i)?.[1] || '');
  let decoded = fn;
  try { decoded = decodeURIComponent(fn); } catch {}
  decoded = decoded.replace(/_/g, ' ').replace(/\.(jpg|jpeg|png|gif|tif|tiff|svg|webp)$/i, '').trim();

  const bild = `${decoded} ${item.accessionId || ''}`.match(/\b(?:Bild\s+)?(102|146|183|101|152|B\s*145)[-\s]([A-Za-z0-9-]+)\b/i);
  if (bild) {
    queries.push(`${bild[1]}-${bild[2]}`);
    queries.push(`Bundesarchiv ${bild[1]}-${bild[2]}`);
  }
  const iwm = `${decoded} ${item.accessionId || ''}`.match(/\b([A-Z]{1,3})\s*(\d{3,6})\b/);
  if (iwm && /iwm|imperial war museum/i.test(`${item.repository} ${item.accessionId}`)) {
    queries.push(`${iwm[1]} ${iwm[2]}`);
  }
  const wellcome = `${decoded} ${item.accessionId || ''}`.match(/\b([LMV]00\d{5})\b/i);
  if (wellcome) {
    queries.push(`Wellcome ${wellcome[1]}`);
  }
  const nara = `${decoded} ${item.accessionId || ''}`.match(/\b(\d{5,8})\b/);
  if (nara && /nara|national archives/i.test(`${item.repository} ${item.accessionId} ${decoded}`)) {
    queries.push(`NARA ${nara[1]}`);
  }

  // Cleaned filename tokens
  const cleanFn = decoded
    .replace(/Bundesarchiv\s+(?:Bild|B)\s*[\dA-Za-z-]+,?\s*/i, '')
    .replace(/[,()]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  if (cleanFn.length >= 4 && cleanFn.split(' ').length <= 10) {
    queries.push(cleanFn);
  }

  // Shortened keywords from title
  const words = stripHtml(item.title)
    .replace(/[^a-zA-Z0-9\s-]/g, ' ')
    .split(/\s+/)
    .filter((w) => w.length >= 4 && !/^(from|with|that|this|into|over|under|during|showing|after|before|between|source|plate|banner|cover|photograph|photo|official|historic|historical)$/i.test(w))
    .slice(0, 5);
  if (words.length >= 2) queries.push(words.join(' '));

  return [...new Set(queries)].slice(0, 3);
}

async function searchCommons(q) {
  const url = `https://commons.wikimedia.org/w/api.php?action=query&generator=search&gsrnamespace=6&gsrlimit=4&gsrsearch=${encodeURIComponent(q)}&prop=imageinfo&iiprop=extmetadata|url|mime&format=json&formatversion=2`;
  let attempt = 0;
  while (attempt < 3) {
    attempt++;
    try {
      const r = await fetch(url, { headers: { 'User-Agent': UA, Accept: 'application/json' } });
      if (r.status === 429 || r.status >= 500) {
        await sleep(1200 * attempt);
        continue;
      }
      if (!r.ok) return [];
      const j = await r.json();
      return (j.query?.pages || []).map((p) => {
        const ii = p.imageinfo?.[0] || {};
        const em = ii.extmetadata || {};
        return {
          title: p.title,
          url: ii.descriptionurl || '',
          mime: ii.mime || '',
          lic: stripHtml(em.LicenseShortName?.value || ''),
          artist: stripHtml(em.Artist?.value || ''),
          restrictions: stripHtml(em.Restrictions?.value || ''),
          date: stripHtml(em.DateTimeOriginal?.value || '').slice(0, 40),
        };
      });
    } catch {
      await sleep(800 * attempt);
    }
  }
  return [];
}

function scoreCandidate(cand, item) {
  if (!cand.url || !/^image\//i.test(cand.mime)) return -100;
  if (!SAFE_LIC.test(cand.lic) || BAD_LIC.test(cand.lic)) return -100;
  if (/personality|privacy/i.test(cand.restrictions)) return -50;
  let score = 0;
  const cLower = cand.title.toLowerCase();
  const acc = String(item.accessionId || '').toLowerCase();
  const bildMatch = `${item.url} ${item.accessionId}`.match(/(102|146|183|101|152)[-\s]?([a-z0-9-]+)/i);
  if (bildMatch && cLower.includes(`${bildMatch[1]}-${bildMatch[2].toLowerCase()}`)) score += 80;
  const wellMatch = `${item.url} ${item.accessionId}`.match(/\b([lmv]00\d{5})\b/i);
  if (wellMatch && cLower.includes(wellMatch[1].toLowerCase())) score += 80;
  const naraMatch = `${item.url} ${item.accessionId}`.match(/\b(\d{5,8})\b/);
  if (naraMatch && cLower.includes(naraMatch[1])) score += 60;
  const iwmMatch = `${item.url} ${item.accessionId}`.match(/\b([a-z]{1,2})\s*(\d{3,6})\b/i);
  if (iwmMatch && cLower.includes(iwmMatch[2])) score += 40;

  const targetTokens = `${item.title} ${decodeURIComponent(item.url.split('/').pop() || '')}`
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .split(/\s+/)
    .filter((w) => w.length >= 4 && !/^(file|commons|wikimedia|bild|bundesarchiv|jpeg|jpg|png|tiff|with|from|that|this|into|after|over|source|plate|banner|cover)$/i.test(w));
  const uniqTokens = [...new Set(targetTokens)];
  let hits = 0;
  for (const t of uniqTokens) {
    if (cLower.includes(t)) hits++;
  }
  score += hits * 12;
  if (acc && acc.length >= 6 && cLower.includes(acc)) score += 30;
  return score;
}

async function main() {
  const report = JSON.parse(fs.readFileSync(REPORT_PATH, 'utf8'));
  const missingMap = new Map();
  for (const f of report.flagged) {
    if (!f.reasonsB.some((r) => r.startsWith('COMMONS_FILE_MISSING'))) continue;
    if (!missingMap.has(f.sourceUrl)) {
      missingMap.set(f.sourceUrl, {
        url: f.sourceUrl,
        title: f.title,
        creator: f.creator,
        repository: f.repository,
        accessionId: f.accessionId,
        date: f.date,
        units: new Set([f.unit]),
        paths: new Set([f.assetPath]),
      });
    } else {
      missingMap.get(f.sourceUrl).units.add(f.unit);
      missingMap.get(f.sourceUrl).paths.add(f.assetPath);
    }
  }

  const items = [...missingMap.values()].map((x) => ({ ...x, units: [...x.units], paths: [...x.paths] }));
  console.log(`Resolving ${items.length} unique missing Wikimedia Commons URLs...`);
  const results = [];
  let matched = 0;
  for (let i = 0; i < items.length; i++) {
    const item = items[i];
    const queries = buildQueries(item);
    let best = null;
    let bestScore = -1;
    for (const q of queries) {
      await sleep(220);
      const cands = await searchCommons(q);
      for (const c of cands) {
        const s = scoreCandidate(c, item);
        if (s > bestScore) {
          bestScore = s;
          best = { ...c, queryUsed: q, score: s };
        }
      }
      if (bestScore >= 60) break;
    }
    const accepted = best && bestScore >= 36;
    if (accepted) matched++;
    results.push({
      missingUrl: item.url,
      units: item.units,
      paths: item.paths,
      title: item.title,
      repository: item.repository,
      accessionId: item.accessionId,
      queries,
      accepted,
      bestScore,
      candidate: best,
    });
    if ((i + 1) % 20 === 0 || i + 1 === items.length) {
      console.log(`  [${i + 1}/${items.length}] matched=${matched}`);
    }
  }

  fs.writeFileSync(OUT_PATH, JSON.stringify({ generatedAt: new Date().toISOString(), total: items.length, matched, results }, null, 2));
  console.log(`Saved ${path.relative(ROOT, OUT_PATH)} (${matched}/${items.length} confidently matched to live Commons files).`);
}

main().catch((err) => { console.error(err); process.exit(1); });
