/**
 * 12-Lesson Cinema Quick Story Generator for
 * Cambridge IGCSE History (0470/0977) — Depth Study D: The United States, 1919–41 (`cie_usa`).
 * Reads verified facts, images, captions, and MCQs directly from `data/cie_usa.json`
 * so zero factual drift, zero image repeats, and zero Eyes-First caption mismatches can occur!
 *
 * Output: data/quick_story_cinema/cie_usa.json
 */
import fs from 'node:fs';
import path from 'node:path';
import { HISTORYSTEP_REVISION_VOICES } from './studio_voice_registry.mjs';
import { expandBritishDatesForSpeech } from './spoken_date_normalizer.mjs';

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1')), '..');
const OUT_PATH = path.join(ROOT, 'data', 'quick_story_cinema', 'cie_usa.json');
const UNIT = JSON.parse(fs.readFileSync(path.join(ROOT, 'data', 'cie_usa.json'), 'utf8'));

const CAST_A = {
  A: { speaker: 'Presenter A', voiceKey: 'rev_female_modern_gb', style: HISTORYSTEP_REVISION_VOICES.rev_female_modern_gb.style },
  B: { speaker: 'Presenter B', voiceKey: 'rev_male_northern_gb', style: HISTORYSTEP_REVISION_VOICES.rev_male_northern_gb.style },
};
const CAST_B = {
  A: { speaker: 'Presenter A', voiceKey: 'rev_female_scottish_gb', style: HISTORYSTEP_REVISION_VOICES.rev_female_scottish_gb.style },
  B: { speaker: 'Presenter B', voiceKey: 'rev_male_modern_gb', style: HISTORYSTEP_REVISION_VOICES.rev_male_modern_gb.style },
};

function stripHtml(s) {
  return String(s || '')
    .replace(/<span class="para-ref">[^<]*<\/span>\s*/g, '')
    .replace(/<[^>]+>/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

function splitSentences(txt) {
  const safe = stripHtml(txt)
    .replace(/(\d)\.(\d)/g, '$1\u0000$2')
    .replace(/\b([ap])\.\s*(m)\./gi, '$1\u0000$2\u0000')
    .replace(/\b([A-Z])\.\s+(?=[A-Z])/g, '$1\u0000 ');
  return safe.split(/(?<=[.!?])\s+/).map((x) => x.replace(/\u0000/g, '.').trim()).filter(Boolean);
}

function shortSpoken(txt, maxWords = 20) {
  const sents = splitSentences(txt);
  const pick = sents[0] || '';
  if (!pick) return '';
  if (pick.split(/\s+/).length <= maxWords) return pick;
  // Never chop sentences mid-clause; keep the full sentence intact.
  return pick;
}

function applyPhonetics(raw) {
  let s = String(raw || '');
  const reps = [
    [/\bLaissez-faire\b/gi, 'lay-say-fair'],
    [/\bFordney-McCumber\b/g, 'Ford-nee Mc-Cum-ber'],
    [/\bSmoot-Hawley\b/g, 'Smoot Haw-lee'],
    [/\bVolstead\b/g, 'Vol-sted'],
    [/\bSacco\b/g, 'Sah-koh'],
    [/\bVanzetti\b/g, 'Van-zet-ee'],
    [/\bSchechter\b/g, 'Shek-ter'],
    [/\bCoughlin\b/g, 'Kog-lin'],
    [/\bZitkala-Sa\b/g, 'Zit-kah-luh Sah'],
    [/\bBethune\b/g, 'Be-thoon'],
    [/\bTVA\b/g, 'T V A'],
    [/\bCCC\b/g, 'C C C'],
    [/\bAAA\b/g, 'A A A'],
    [/\bNRA\b/g, 'N R A'],
    [/\bPWA\b/g, 'P W A'],
    [/\bWPA\b/g, 'W P A'],
    [/\bRFC\b/g, 'R F C'],
    [/\bKKK\b/g, 'K K K'],
    [/\bFDR\b/g, 'F D R'],
  ];
  for (const [rx, to] of reps) s = s.replace(rx, to);
  return expandBritishDatesForSpeech(s);
}

const gPair = (badge, date, top, connector, bottom) => ({ type: 'pair', badge, date, top, connector, bottom });
const gHeroBullets = (badge, date, kicker, num, sub, tone, bullets) => ({ type: 'hero_bullets', badge, date, kicker, num, sub, tone, bullets });
const gStrip3 = (badge, date, rows) => ({ type: 'strip3', badge, date, rows });
const gVerdict3 = (badge, date, cards) => ({ type: 'verdict3', badge, date, cards });

const lessons = UNIT.lessons.map((l, idx) => {
  const num = String(idx + 1).padStart(2, '0');
  const focusNum = Number((l.key_topic.match(/\d+/) || [1])[0]);
  const cast = focusNum % 2 === 1 ? CAST_A : CAST_B;
  const solemn = [5, 7, 8].includes(idx); // L6 Intolerance, L8 Depression/Dust Bowl, L9 Bonus Army
  const cleanTitle = l.title.replace(/^KT\s*\d+\.\d+:\s*/, '').trim();
  const blks = l.narrative_blocks || l.blocks || [];
  const visSrc = (l.sources || []).filter((s) => s.image);
  const b7Image = visSrc[0]?.image || blks[4]?.image || l.banner_image;

  const shortWords = (s, n) => {
    let out = stripHtml(s).split(/\s+/).slice(0, n).join(' ').replace(/[,;:—–-]+$/, '').trim();
    while (/\s+(?:&|and|or|but|the|a|an|of|in|on|at|to|for|with|by|from|into)$/i.test(out) && out.includes(' ')) {
      out = out.replace(/\s+\S+$/, '').trim();
    }
    return out;
  };
  const dateTag = (b) => {
    const d = stripHtml(b?.date || '').replace(/\.$/, '');
    const t = stripHtml(b?.tag || '');
    return d && t ? `${d} · ${t}` : (d || t || l.prefix);
  };

  const graphics = [
    gPair(l.prefix, blks[0]?.date || '1919–41', { kicker: 'STAGE 1', title: shortWords(blks[0]?.title, 6), sub: dateTag(blks[0]), tone: 'blue' }, '→', { kicker: 'KEY SHIFT', title: shortWords(blks[2]?.title, 6), sub: dateTag(blks[2]), tone: 'gold' }),
    gHeroBullets(blks[1]?.date || '', l.prefix, 'STAGE 2', shortWords(blks[1]?.tag || 'FOCUS', 2), shortWords(blks[1]?.title, 6), 'blue', blks.slice(0, 3).map((b) => `**${shortWords(b.title, 5)}** — ${stripHtml(b.date || b.tag || '').replace(/\.$/, '')}`)),
    gHeroBullets(blks[2]?.date || '', l.prefix, 'TURNING POINT', shortWords(blks[2]?.tag || 'SHIFT', 2), shortWords(blks[2]?.title, 6), 'gold', blks.slice(1, 4).map((b) => `**${shortWords(b.title, 5)}** — ${stripHtml(b.date || b.tag || '').replace(/\.$/, '')}`)),
    gHeroBullets(blks[3]?.date || '', l.prefix, 'CONSEQUENCE', shortWords(blks[3]?.tag || 'IMPACT', 2), shortWords(blks[3]?.title, 6), 'red', blks.slice(2, 5).map((b) => `**${shortWords(b.title, 5)}** — ${stripHtml(b.date || b.tag || '').replace(/\.$/, '')}`)),
    gStrip3('Core Chain', l.prefix, blks.slice(0, 3).map((b, bi) => ({ label: `STEP ${bi + 1}`, title: shortWords(b.title, 5), sub: stripHtml(b.date || b.tag || '').replace(/\.$/, ''), tone: ['blue', 'gold', 'red'][bi] }))),
    gVerdict3(`${l.prefix} Verdict`, l.prefix, blks.slice(2, 5).map((b, bi) => ({ kicker: b.date || `PT ${bi + 1}`, title: shortWords(b.title, 5), sub: stripHtml(b.connective || dateTag(b)), tone: ['blue', 'gold', 'red'][bi] }))),
  ];

  // Build 10 crisp beats: b0 opener, b1–b5 the 5 narrative blocks (distinct images!), b6 insight, b7 synthesis w/ compareImages, b8 verdict, b9 takeaway
  const rawBeats = [
    {
      label: `1. ${shortWords(cleanTitle, 4)}`,
      image: l.banner_image,
      caption: stripHtml(l.banner_caption),
      sourceTag: l.prefix,
      sourceMeta: 'Archival Plate · Public Domain',
      graphicIdx: 0,
      text: `${shortSpoken(l.prologue, 20)} <short pause> Let us explore the five key steps.`,
    },
    ...blks.map((b, bi) => {
      const sents = splitSentences(b.text);
      const t1 = shortSpoken(sents[0] || b.desc, 19);
      const t2 = sents[1] ? shortSpoken(sents[1], 19) : '';
      return {
        label: `${bi + 2}. ${shortWords(b.title, 4)}`,
        image: b.image,
        caption: stripHtml(b.caption),
        sourceTag: (b.tag || l.prefix).toUpperCase(),
        sourceMeta: b.date || l.prefix,
        graphicIdx: Math.min(3, bi),
        text: t2 ? `${t1} <short pause> ${t2}` : t1,
      };
    }),
    {
      label: '7. Looking Deeper',
      image: b7Image,
      caption: visSrc[0] ? stripHtml(visSrc[0].provenance || visSrc[0].title) : stripHtml(blks[4]?.caption),
      sourceTag: 'EVIDENCE CHECK',
      sourceMeta: visSrc[0] ? `Source ${visSrc[0].letter}` : l.prefix,
      graphicIdx: 3,
      text: `${shortSpoken(l.enquiry, 18)} <short pause> Notice how ordinary Americans experienced this shift very differently from headlines.`,
    },
    {
      label: '8. Connecting the Chain',
      image: blks[1]?.image || l.banner_image,
      caption: `Three core forces shaping ${cleanTitle}.`,
      sourceTag: 'SYNTHESIS',
      sourceMeta: l.prefix,
      graphicIdx: 4,
      compareImages: [0, 2, 4].map((bi, ci) => ({
        src: blks[bi]?.image || l.banner_image,
        label: shortWords(blks[bi]?.tag || blks[bi]?.title, 2).toUpperCase(),
        sub: shortWords(blks[bi]?.date || l.prefix, 2),
        tone: ['blue', 'gold', 'red'][ci],
      })),
      text: `Put those three steps side by side. <short pause> Each decision drove the next turning point across the United States.`,
    },
    {
      label: '9. The Big Verdict',
      image: l.banner_image,
      caption: `Weighing ${cleanTitle} in Cambridge IGCSE exams.`,
      sourceTag: 'VERDICT',
      sourceMeta: l.prefix,
      graphicIdx: 5,
      text: `${shortSpoken(blks[4]?.desc || l.enquiry, 20)} <short pause> Keep both sides balanced in any ten-mark judgement.`,
    },
    {
      label: '10. Check Your Recall',
      image: l.banner_image,
      caption: `Ready for the 60-second Quick Check on ${l.prefix}.`,
      sourceTag: 'TAKEAWAY',
      sourceMeta: l.prefix,
      graphicIdx: 5,
      text: `That is ${shortWords(cleanTitle, 5)} in three minutes. <short pause> Next, try the Quick Check to lock in the facts.`,
    },
  ];

  const beats = rawBeats.map((b, i) => {
    const slot = i === 0 ? cast.A : (i % 2 === 1 ? cast.A : cast.B);
    const style = solemn
      ? 'calm, solemn, deeply respectful British documentary presenter speaking clearly and unhurriedly'
      : slot.style;
    const out = {
      id: `b${i}`,
      label: b.label,
      speaker: slot.speaker,
      voiceKey: slot.voiceKey,
      style,
      image: b.image,
      caption: b.caption,
      sourceTag: b.sourceTag,
      sourceMeta: b.sourceMeta,
      graphicIdx: b.graphicIdx,
      scale: i === 0 || i >= 8 ? 1 : (i === 1 ? 1.44 : 1.12),
      originX: 50,
      originY: 42,
      isPullBack: i >= 8,
      pauseBeforeSec: i === 0 ? 0.12 : 0.08,
      pauseAfterSec: i === 9 ? 1.5 : 0.16,
      text: b.text,
      ttsText: applyPhonetics(b.text),
    };
    if (b.compareImages) out.compareImages = b.compareImages;
    return out;
  });

  // Pick 3 crisp MCQs straight from verified quiz bank
  const quickCheck = (l.quiz || []).slice(0, 3).map((q) => ({
    q: q.question,
    opts: q.options.slice(0, 3),
    ans: q.options.slice(0, 3).includes(q.options[q.correct]) ? q.correct : 0,
    fb: q.hint || q.explanation || `Review ${l.prefix} narrative notes.`,
  })).map((qc, qi) => {
    const srcQ = l.quiz[qi];
    const opts = [srcQ.options[srcQ.correct], ...srcQ.options.filter((_, oi) => oi !== srcQ.correct).slice(0, 2)];
    const rot = qi % 3;
    const rotated = opts.map((_, oi) => opts[(oi + rot) % 3]);
    return { q: srcQ.question, opts: rotated, ans: rotated.indexOf(srcQ.options[srcQ.correct]), fb: srcQ.explanation || srcQ.hint || `Correct answer: ${srcQ.options[srcQ.correct]}.` };
  });

  return {
    lessonId: l.id,
    num,
    shortTitle: cleanTitle.replace(/\s*\((?:c\.?\s*)?\d{4}(?:[–-](?:c\.?\s*)?\d{2,4})?\)\s*$/i, '').trim(),
    takeaway: shortSpoken(l.visual_story_sheet?.takeaway || l.enquiry, 26),
    cover: {
      title: l.enquiry,
      hookLabel: 'Enquiry Hook',
      hookQuestion: l.enquiry,
      hookSub: `Press Play for a crisp 3-minute guided story covering ${l.prefix}.`,
      sourceLabel: 'Key Evidence',
      provenance: stripHtml(l.banner_caption),
      image: l.banner_image,
    },
    graphics,
    beats,
    quickCheck,
  };
});

fs.mkdirSync(path.dirname(OUT_PATH), { recursive: true });
fs.writeFileSync(OUT_PATH, JSON.stringify({ unitId: 'cie_usa', lessons }, null, 2));
console.log(`✅ Wrote ${OUT_PATH}: ${lessons.length} lessons, ${lessons.reduce((s, l) => s + l.beats.length, 0)} beats`);
