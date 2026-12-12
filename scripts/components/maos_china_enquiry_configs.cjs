/**
 * scripts/components/maos_china_enquiry_configs.cjs
 *
 * 16-Enquiry Workbook Configuration Bank for Mao's China, 1945–76 (1HI0/32)
 * Derived directly 1-to-1 from data/maos_china.json (zero drift).
 */

const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..', '..');
const UNIT = JSON.parse(fs.readFileSync(path.join(ROOT, 'data', 'maos_china.json'), 'utf8'));
const SPEC = JSON.parse(
  fs.readFileSync(path.join(ROOT, 'public', 'data', 'specifications', 'paper3_32_maos_china.json'), 'utf8'),
);

function stripHtml(s) {
  return String(s || '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function buildConfigs() {
  const grouped = { KT1: [], KT2: [], KT3: [], KT4: [] };

  (UNIT.lessons || []).forEach((lesson, idx) => {
    const ktNum = Math.floor(idx / 4) + 1;
    const localNum = (idx % 4) + 1;
    const ktId = `KT${ktNum}`;
    const canonId = `lesson_${ktNum}_${localNum}`;

    const epArr = Array.isArray(lesson.exam_practice) ? lesson.exam_practice : lesson.exam_practice?.questions || [];
    const q1Obj = epArr.find((q) => parseInt(q.marks, 10) === 4) || epArr[0] || {};
    const q2Obj = epArr.find((q) => parseInt(q.marks, 10) === 12) || epArr[1] || {};

    // Match Source A (or cited letter) for Question 1 Inference
    const stemMatch = String(q1Obj.question || '').match(/Source\s+([A-E])/i);
    const letter = stemMatch ? stemMatch[1].toUpperCase() : 'A';
    const srcObj =
      (lesson.sources || []).find((s) => String(s.letter || '').toUpperCase() === letter) ||
      (lesson.sources || [])[0] ||
      {};

    const stimImg =
      (Array.isArray(q1Obj.source_stimuli) && q1Obj.source_stimuli[0] && q1Obj.source_stimuli[0].image) ||
      srcObj.image ||
      srcObj.src ||
      null;

    const cleanExcerpt = srcObj.content
      ? stripHtml(srcObj.content)
      : stripHtml(srcObj.caption || (q1Obj.source_stimuli && q1Obj.source_stimuli[0] && q1Obj.source_stimuli[0].caption) || '');

    const specSec = (SPEC.sections || []).find((s) => s.keyTopicNumber === ktNum);
    const specTopic = specSec && Array.isArray(specSec.topics) ? specSec.topics[localNum - 1] : null;
    const specAnchor = specTopic
      ? `${ktId}.${localNum} • ${(specTopic.points || []).join(' • ')}`
      : `${ktId}.${localNum} • Edexcel 1HI0/32`;

    const vocabTerms = (lesson.vocab || []).map((v) => v.term).filter(Boolean);
    const stageTitles = (lesson.workbook_stages || []).map((st) => st.title).filter(Boolean);
    const wordPool = [...vocabTerms, ...stageTitles.filter((t) => t.length <= 26)].slice(0, 10);

    grouped[ktId].push({
      lessonIndex: idx,
      lessonNum: localNum,
      globalNum: idx + 1,
      id: canonId,
      rawLessonId: lesson.id,
      keyTopicBadge: `KEY TOPIC ${ktNum}.${localNum}`,
      title: lesson.title,
      enquiryQuestion: lesson.enquiry || '',
      specAnchor,
      tariff: 'Question 2: Explain Why [12 marks • 15 mins]',
      scoreMax: '12',
      examStem: q2Obj.question || `Explain why key developments occurred in ${lesson.title}.`,
      stimulus: Array.isArray(q2Obj.stimulus) && q2Obj.stimulus.length >= 2
        ? q2Obj.stimulus
        : ['Political & leadership factors', 'Economic & social pressures'],
      connectives:
        'One main reason was that... • For example, ... • This was important because... • Therefore, this led to... • Another key factor was... • Consequently, this meant that...',
      wordBank: wordPool.join(' • '),
      timelineMission: `Complete Stages 1–5 causal spine on the Verso page, then link evidence into your Paper 3 KT ${ktNum}.${localNum} evaluation on the Recto.`,
      stages: (lesson.workbook_stages || []).map((st) => ({
        dates: st.date || st.dates || '',
        title: st.title || '',
        bullets: [st.title || '', st.actor || '', st.date || ''].filter(Boolean),
        focusClue: st.questionHeading || st.question || '',
      })),
      fourMark: {
        type: 'Inference',
        tariffLabel: `Question 1: Inference from Source ${letter} [4 marks]`,
        stem: q1Obj.question || `Give two things you can infer from Source ${letter}.`,
        provenance: srcObj.provenance || srcObj.citation || `Contemporary source (${srcObj.title || `Source ${letter}`}).`,
        sourceExcerpt: cleanExcerpt,
        sourceImage: stimImg,
        hint: 'State your first deduction clearly with supporting detail, then your second deduction with supporting detail.',
        stems: `What I can infer: ... • Details in Source ${letter} that tell me this: ...`,
      },
    });
  });

  return grouped;
}

module.exports = {
  MAOS_CHINA_ENQUIRY_CONFIGS: buildConfigs(),
};
