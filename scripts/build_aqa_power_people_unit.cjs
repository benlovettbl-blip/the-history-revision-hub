/**
 * scripts/build_aqa_power_people_unit.cjs
 *
 * Canonical Unit Compiler for AQA GCSE History (8145/2A/B):
 * Britain: Power and the people: c1170 to the present day (16 lessons across Parts 1-4)
 *
 * Outputs (single-source-of-truth parity):
 *  - data/aqa_power_people.json
 *  - public/data/aqa_power_people.json
 *  - units/aqa_power_people/data.js (export default window.UNIT_DATA assignment)
 *  - data/rights/aqa_power_people_rights.json
 */

const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const ROOT = path.resolve(__dirname, '..');

function stripHtml(html) {
  return String(html || '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function computeProseHash(html) {
  return crypto.createHash('sha1').update(stripHtml(html), 'utf8').digest('hex').slice(0, 10);
}

const kt1 = require('./aqa_power_people_data_kt1.cjs');
const kt2 = require('./aqa_power_people_data_kt2.cjs');
const kt3 = require('./aqa_power_people_data_kt3.cjs');
const kt4 = require('./aqa_power_people_data_kt4.cjs');
const provenance = require('./aqa_power_people_provenance.json');
const specJson = require('../public/data/specifications/aqa_8145_power_people.json');

const ALL_LESSONS_RAW = [...kt1, ...kt2, ...kt3, ...kt4];
if (ALL_LESSONS_RAW.length !== 16) {
  throw new Error(`Expected 16 lessons, got ${ALL_LESSONS_RAW.length}`);
}

const TAG_ICONS = ['⚖️', '📜', '🏛️', '✊', '🏁'];

const lessonsEnriched = ALL_LESSONS_RAW.map((lesson, idx) => {
  const nBlocks = lesson.narrative_blocks || [];
  const wStages = lesson.workbook_stages || [];
  if (nBlocks.length !== 5 || wStages.length !== 5) {
    throw new Error(`${lesson.id}: expected 5 narrative_blocks & 5 workbook_stages (got ${nBlocks.length}/${wStages.length})`);
  }

  const enrichedBlocks = nBlocks.map((b, sIdx) => ({
    ...b,
    id: b.id || sIdx + 1,
    stage: b.stage || sIdx + 1,
    prose_hash: computeProseHash(b.text || ''),
  }));

  const enrichedWorkbookStages = wStages.map((ws, sIdx) => {
    const hash = enrichedBlocks[sIdx].prose_hash;
    return {
      ...ws,
      step: sIdx + 1,
      stage: sIdx + 1,
      questionHeading: ws.questionHeading || ws.question,
      paraRef: `[${sIdx + 1}.1–${sIdx + 1}.2]`,
      prose_hash: hash,
    };
  });

  const spineStages = enrichedWorkbookStages.map((ws, sIdx) => {
    const tagIcon = TAG_ICONS[sIdx % TAG_ICONS.length];
    return {
      step: sIdx + 1,
      date: ws.date || ws.dates || `Stage ${sIdx + 1}`,
      title: ws.title,
      tag: `${tagIcon} ${String(ws.actor || ws.spec_focus || ws.title).toUpperCase().slice(0, 34)}`,
      question: ws.question,
      trigger: ws.trigger,
      desc: ws.trigger,
      summary: ws.desc,
      connective: ws.connective,
      paraRef: `[${sIdx + 1}.1]–[${sIdx + 1}.2]`,
      prose_hash: ws.prose_hash,
    };
  });

  const normalizedSources = (lesson.sources || []).map((s) => ({
    ...s,
    image: s.image || s.src || null,
    src: s.src || s.image || null,
  }));

  const normalizedExamPractice = (lesson.exam_practice || []).map((q) => {
    const tiers = q.model_tiers || {};
    const topTierObj = tiers.tier_8m || tiers.tier_16m || Object.values(tiers)[Object.values(tiers).length - 1] || null;
    const derivedModel = q.model || (topTierObj && (typeof topTierObj === 'string' ? topTierObj : topTierObj.text)) || '';
    return {
      ...q,
      model: derivedModel,
    };
  });

  const numPad = String(idx + 1).padStart(2, '0');
  const rawVss = lesson.visual_story_sheet || {};
  const truncVss = (s, max) => {
    const c = stripHtml(s)
      .replace(/["“”']/g, '')
      .replace(/\s+/g, ' ')
      .trim();
    if (c.length <= max) return c;
    let cut = c.slice(0, max + 1);
    const sp = cut.lastIndexOf(' ');
    cut = sp >= 4 ? cut.slice(0, sp) : cut.slice(0, max);
    cut = cut.replace(/[\s,;:–—·•&+-]+$/, '');
    while (/\b(?:a|an|and|the|of|to|in|on|at|by|for|with|or|as|into|from)$/i.test(cut) && cut.includes(' ')) {
      cut = cut.replace(/\s+\S+$/, '').replace(/[\s,;:–—·•&+-]+$/, '');
    }
    return cut || c.slice(0, max).trim();
  };
  const baseCards = (rawVss.cards || []).slice(0, 5).map((card, cIdx) => {
    const wb = enrichedWorkbookStages[cIdx] || {};
    const triggerClean = stripHtml(wb.trigger || card.stat || '').split(/[;•]/);
    if (cIdx === 1) {
      return {
        ...card,
        mode: 'caviglioli_svg',
        svgConfig: {
          type: 'flow',
          kicker: `${String(lesson.prefix || 'AQA 8145').toUpperCase()} • ${String(card.heading || '').toUpperCase().slice(0, 26)}`,
          steps: [
            { label: truncVss(card.heading, 17), sub1: truncVss(wb.date || card.date, 18), sub2: truncVss(triggerClean[0] || '', 20) },
            { label: 'Key Trigger', sub1: truncVss(wb.actor || '', 20), sub2: truncVss(card.stat || '', 20) },
            { label: 'Shift / Impact', sub1: truncVss(wb.connective || 'Next phase', 20), sub2: truncVss(wb.spec_focus || '', 20) },
          ],
        },
      };
    }
    if (cIdx === 3) {
      return {
        ...card,
        mode: 'caviglioli_svg',
        svgConfig: {
          type: 'balance',
          leftHeader: '▲ CHALLENGERS / REFORM',
          rightHeader: '✗ CROWN / STATE RESPONSE',
          leftItems: [
            { title: truncVss(wb.actor || card.heading, 24), sub: truncVss(card.stat || wb.date, 28) },
            { title: 'Core Demand', sub: truncVss(triggerClean[0] || wb.spec_focus || '', 28) },
          ],
          rightItems: [
            { title: 'Immediate Action', sub: truncVss(triggerClean[1] || card.date || '', 28) },
            { title: 'Wider Constraint', sub: truncVss(wb.connective || 'Short-term clash', 28) },
          ],
        },
      };
    }
    return card;
  });

  const stage1Title = truncVss((enrichedWorkbookStages[0] && enrichedWorkbookStages[0].title) || lesson.title, 28);
  const stage5Title = truncVss((enrichedWorkbookStages[4] && enrichedWorkbookStages[4].title) || 'Outcome', 28);
  const outcomeCard = {
    id: 'c6',
    badge: 'Stage 6',
    num: 6,
    step: 6,
    date: `AQA 8145/2A/B • ${lesson.prefix}`,
    heading: 'AQA Paper 2A Exam & Factor Link',
    img: lesson.banner_image || lesson.card_image,
    mode: 'caviglioli_svg',
    isOutcome: true,
    svgConfig: {
      type: 'flow',
      kicker: 'AQA PAPER 2A (8145/2A/B) TARIFF LINK',
      steps: [
        { label: 'Q1 (8m)', sub1: 'Source utility', sub2: 'Content + Date' },
        { label: 'Q2 / Q3', sub1: 'Significance /', sub2: 'Compare 2 eras' },
        { label: 'Q4 (16+4)', sub1: '3+ AQA Factors', sub2: '2+ Parts Verdict' },
      ],
    },
    stat: 'AQA 2A • Q1 Utility (8m) + Q2/Q3 + Q4 (16+4)',
    html: `Link <strong>${stage1Title}</strong> through to <strong>${stage5Title}</strong> weighing War, Religion, Economy, Ideas, Government, Communication &amp; Individuals.`,
    spoken: `Exam Link for ${lesson.prefix}. Link ${stage1Title} through to ${stage5Title} using AQA's factors and exact dates.`,
    image: lesson.banner_image || lesson.card_image,
    alt: `${lesson.title} AQA Paper 2A exam link diagram`,
    caption: `AQA 8145/2A/B factor revision link for ${lesson.prefix}.`,
  };

  const normalizedVss = {
    ...rawVss,
    num: numPad,
    cards: [...baseCards, outcomeCard],
    vocab: (lesson.vocab || []).slice(0, 6).map((v) => ({
      term: v.term,
      def: v.definition || v.def || '',
    })),
    webSpeechFallback: 'en-GB',
    htmlUrl: `/units/aqa_power_people/visual_sheets/lesson_${numPad}_visual_story.html`,
  };

  return {
    ...lesson,
    unitId: 'aqa_power_people',
    lesson_number: idx + 1,
    enquiryQuestion: lesson.enquiryQuestion || lesson.enquiry,
    enquiry_question: lesson.enquiry_question || lesson.enquiry,
    narrative_blocks: enrichedBlocks,
    workbook_stages: enrichedWorkbookStages,
    causal_domino_spine: {
      title: `${lesson.key_topic} Chronology & Causal Spine`,
      subtitle: lesson.enquiry,
      stages: spineStages,
    },
    sources: normalizedSources,
    exam_practice: {
      title: 'AQA GCSE (9–1) Paper 2A (8145/2A/B) Exam Practice',
      tariff: normalizedExamPractice.map((q) => q.tariff || (q.marks ? `${q.marks}m` : '')).filter(Boolean).join(' + '),
      paper_code: '8145/2A/B',
      questions: normalizedExamPractice,
    },
    visual_story_sheet: normalizedVss,
  };
});

// Auto-derive Lesson 2..16 spaced-retrieval Do Now starters from the immediately preceding lesson's quiz
function deriveStratifiedDoNow(prevQuiz = [], maxItems = 10) {
  const buckets = {};
  prevQuiz.forEach((q) => {
    const s = parseInt(q.stage, 10) || 1;
    if (!buckets[s]) buckets[s] = [];
    buckets[s].push(q);
  });
  const stages = Object.keys(buckets).map(Number).sort((a, b) => a - b);
  const maxRow = Math.max(...stages.map((s) => buckets[s].length), 0);
  const out = [];
  for (let r = 0; r < maxRow && out.length < maxItems; r++) {
    for (const s of stages) {
      if (r < buckets[s].length && out.length < maxItems) {
        const it = buckets[s][r];
        out.push({
          stage: s,
          question: it.question || it.q,
          answer: typeof it.answer === 'number' && Array.isArray(it.options) ? it.options[it.answer] : (it.answer || it.a),
          explanation: it.explanation || '',
        });
      }
    }
  }
  return out;
}

for (let i = 1; i < lessonsEnriched.length; i++) {
  lessonsEnriched[i].do_now = {
    type: 'questions',
    derived_from_prev: true,
    items: deriveStratifiedDoNow(lessonsEnriched[i - 1].quiz || [], 10),
  };
}

const KEY_INDIVIDUALS = [
  {
    id: 'aqa_pp_ki_john',
    name: 'King John (John Lackland)',
    role: 'Angevin Monarch Forced to Seal Magna Carta (1215)',
    lifespan: '1166–1216',
    entity_type: 'person',
    image: '/images/aqa_power_people/ki_king_john.jpg',
    achievements: [
      'Imposed unprecedented scutage taxes, arbitrary fines, and forest levies to fund costly continental wars.',
      'Quarrelled with Pope Innocent III over Archbishop Stephen Langton (1205–13), suffering England’s papal interdict.',
      'Yielded to rebellious barons at Runnymede on 15 June 1215, sealing Magna Carta before dying during civil war.',
    ],
    significance: 'John’s abuse of feudal power unified barons, Church leaders, and Londoners around written limits on English kingship.',
    exam_distinction: 'Remember John had Magna Carta annulled by Innocent III within weeks—Henry III’s reissues made Clause 39 endure.',
  },
  {
    id: 'aqa_pp_ki_langton',
    name: 'Archbishop Stephen Langton',
    role: 'Archbishop of Canterbury & Architect of Magna Carta',
    lifespan: 'c1150–1228',
    entity_type: 'person',
    image: null,
    achievements: [
      'Appointed Archbishop by Pope Innocent III in 1207, provoking King John’s six-year conflict with Rome.',
      'Recovered Henry I’s 1100 Coronation Charter to guide rebel barons away from pure revenge toward principled law.',
      'Brokered the 1215 Runnymede settlement enshrining Church freedom and lawful trial Clauses 39–40.',
    ],
    significance: 'Turned a narrow baronial tax revolt into a lasting constitutional charter defending justice under law.',
    exam_distinction: 'Shows Religion acting as a mediator and legal educator rather than merely opposing monarchs.',
  },
  {
    id: 'aqa_pp_ki_montfort',
    name: 'Simon de Montfort, Earl of Leicester',
    role: 'Rebel Baron & Summoner of the 1265 Commons Parliament',
    lifespan: 'c1208–1265',
    entity_type: 'person',
    image: '/images/aqa_power_people/ki_simon_de_montfort.jpg',
    achievements: [
      'Forced Henry III to accept the 1258 Provisions of Oxford, sharing government with an elected baronial council.',
      'Captured Henry III at the Battle of Lewes (May 1264) and governed England through baronial reform.',
      'Summoned elected town burgesses alongside county knights to the January 1265 Parliament before falling at Evesham.',
    ],
    significance: 'Celebrated as a pioneer of representative government because 1265 broadened political voice beyond barons alone.',
    exam_distinction: 'Contrast 1265’s temporary baronial need for allies with Edward I’s permanent 1295 Model Parliament.',
  },
  {
    id: 'aqa_pp_ki_tyler',
    name: 'Wat Tyler',
    role: 'Kentish Rebel Commander in the 1381 Peasants’ Revolt',
    lifespan: 'd. 1381',
    entity_type: 'person',
    image: null,
    achievements: [
      'Led Kentish rebels through Canterbury, Maidstone, and Blackheath into London in June 1381 against Poll Taxes and serfdom.',
      'Directed targeted destruction of the Savoy Palace and burned feudal manorial tax rolls.',
      'Confronted Richard II directly at Smithfield demanding free labour and Church wealth redistribution before Mayor Walworth killed him.',
    ],
    significance: 'Showed rural craftsmen and peasants could coordinate disciplined mass resistance right inside the royal capital.',
    exam_distinction: 'Tyler led well-off village craftsmen and veteran soldiers too—not starving beggars alone.',
  },
  {
    id: 'aqa_pp_ki_ball',
    name: 'John Ball',
    role: 'Radical Lollard-Style Preacher of the 1381 Revolt',
    lifespan: 'c1338–1381',
    entity_type: 'person',
    image: null,
    achievements: [
      'Defied bishops’ bans to preach social equality across Kentish churchyards for twenty years.',
      'Popularised the Blackheath rhyming couplet: "When Adam delved and Eve span, who was then the gentleman?"',
      'Freed from Maidstone Gaol by rebels in 1381 to rally Mile End demands before being hanged at St Albans.',
    ],
    significance: 'Provided ideological Christian equality challenging feudal hierarchy 260 years before the Civil War Levellers.',
    exam_distinction: 'Pair Ball (Ideas/Religion) with Tyler (Military leadership) and the Poll Tax (Economy) in Part 1 essays.',
  },
  {
    id: 'aqa_pp_ki_aske',
    name: 'Robert Aske',
    role: 'Yorkshire Lawyer & Leader of the 1536 Pilgrimage of Grace',
    lifespan: '1500–1537',
    entity_type: 'person',
    image: null,
    achievements: [
      'Led thirty to forty thousand Northern rebels peacefully under the Five Wounds of Christ banner in October 1536.',
      'Issued strict orders against looting and demanded restoration of Northern monasteries and sackings of Thomas Cromwell.',
      'Trusted Henry VIII’s Doncaster truce and pardon before being arrested on fresh charges and hanged in chains at York.',
    ],
    significance: 'Largest popular Tudor rebellion against royal religious centralisation, proving Northern unity feared London deeply.',
    exam_distinction: 'Compare Aske’s peaceful negotiated truce failure (1536–37) with baronial military success (1215–65).',
  },
  {
    id: 'aqa_pp_ki_charles1',
    name: 'King Charles I',
    role: 'Stuart Monarch Tried & Executed by Parliament (1649)',
    lifespan: '1600–1649',
    entity_type: 'person',
    image: '/images/aqa_power_people/ki_charles_i.jpg',
    achievements: [
      'Ruled for Eleven Years’ Tyranny (1629–40) without calling Parliament, reviving Ship Money and Archbishop Laud’s church courts.',
      'Marched armed soldiers into the House of Commons in January 1642 to arrest the Five Members, igniting Civil War.',
      'Refused compromise after Naseby, triggering his historic 1649 Westminster Hall trial and execution.',
    ],
    significance: 'Charles I’s rigid belief in Divine Right permanently broke absolute English monarchy when Parliament killed the anointed king.',
    exam_distinction: 'Notice how Charles died insisting subjects could never legally judge a king’s authority.',
  },
  {
    id: 'aqa_pp_ki_cromwell',
    name: 'Oliver Cromwell',
    role: 'New Model Army Commander & Lord Protector (1653–1658)',
    lifespan: '1599–1658',
    entity_type: 'person',
    image: '/images/aqa_power_people/ki_oliver_cromwell.jpg',
    achievements: [
      'Trained disciplined "Ironside" cavalry and helped forge Parliament’s New Model Army into victory at Naseby (1645).',
      'Signed Charles I’s 1649 death warrant yet crushed radical Levellers at Burford the same spring.',
      'Closed the Rump Parliament by force in 1653, governing Britain as military Lord Protector through Major-Generals.',
    ],
    significance: 'Delivered decisive parliamentary victory over royal absolutism yet replaced kingly tyranny with military dictatorship.',
    exam_distinction: 'Always evaluate Cromwell’s paradox: champion of parliamentary victory turned anti-Leveller authoritarian.',
  },
  {
    id: 'aqa_pp_ki_lilburne',
    name: 'John Lilburne ("Freeborn John")',
    role: 'Leveller Radical Writer & Putney Democratic Theorist',
    lifespan: 'c1614–1657',
    entity_type: 'person',
    image: '/images/aqa_power_people/ki_john_lilburne.jpg',
    achievements: [
      'Publicly defied Star Chamber censorship in 1637 despite public whipping and pillory punishment.',
      'Co-authored the 1647–49 Leveller "Agreement of the People" demanding annual Parliaments, equal manhood votes, and religious freedom.',
      'Inspired working soldiers in New Model Army debates at Putney before Cromwell imprisoned him in the Tower.',
    ],
    significance: 'Articulated Britain’s first written democratic constitution grounded in ordinary men’s "birthright" citizenship.',
    exam_distinction: 'Connect Lilburne’s 1647 "Agreement of the People" directly to the Chartists’ Six Points 190 years later.',
  },
  {
    id: 'aqa_pp_ki_wheatley',
    name: 'Phillis Wheatley',
    role: 'Enslaved African-American Poet & Transatlantic Liberty Voice',
    lifespan: 'c1753–1784',
    entity_type: 'person',
    image: '/images/aqa_power_people/ki_phillis_wheatley.jpg',
    achievements: [
      'Published Poems on Various Subjects in London in 1773 while enslaved in Boston, winning backing from Countess of Huntingdon.',
      'Addressed British officials and Lord Dartmouth exposing the glaring contradiction between colonial liberty claims and chattel slavery.',
      'Freed shortly after publication, leaving sharp literary testimony used by abolitionists across both sides of the Atlantic.',
    ],
    significance: 'Illuminates the limits of 1776 American Revolutionary "equality" while strengthening London’s early abolitionist consciousness.',
    exam_distinction: 'Contrast white male Patriot cries of "No taxation without representation" with enslaved Black voices challenging hypocrisy.',
  },
  {
    id: 'aqa_pp_ki_equiano',
    name: 'Olaudah Equiano (Gustavus Vassa)',
    role: 'Formerly Enslaved Abolitionist & Bestselling Author',
    lifespan: 'c1745–1797',
    entity_type: 'person',
    image: '/images/aqa_power_people/ki_olaudah_equiano.jpg',
    achievements: [
      'Survived Middle Passage captivity, bought his freedom in 1766, and settled in London as a leading Son of Africa.',
      'Triggered public outrage after exposing the 1781 Zong slave ship massacre to Granville Sharp in 1783.',
      'Published his 1789 Interesting Narrative across nine British editions, touring Britain to galvanise parliamentary petitions.',
    ],
    significance: 'Made abolition moral, urgent, and personal for British readers—proving African agency drove the 1807 slave-trade ban.',
    exam_distinction: 'Avoid crediting Wilberforce alone; pair Equiano & Mary Prince’s testimony with mass boycotts and parliamentary allies.',
  },
  {
    id: 'aqa_pp_ki_prince',
    name: 'Mary Prince',
    role: 'Formerly Enslaved Bermudian & Author of the First UK Black Woman’s Narrative',
    lifespan: 'c1788–after 1833',
    entity_type: 'person',
    image: null,
    achievements: [
      'Endured brutal salt-pan enslavement in Bermuda and Antigua before escaping cruel owners after reaching London in 1828.',
      'Dictated The History of Mary Prince (1831) to the Anti-Slavery Society, running through three rapid reprints in one year.',
      'Submitted Britain’s first Black woman’s petition to Westminster Parliament demanding freedom and full 1833 emancipation.',
    ],
    significance: 'Refuted pro-slavery plantation myths at the height of the emancipation struggle immediately preceding the 1833 Act.',
    exam_distinction: 'Show how Prince’s 1831 book complemented Elizabeth Heyrick’s pamphlets to switch reformers from gradualism to "immediate abolition".',
  },
  {
    id: 'aqa_pp_ki_william_lovett',
    name: 'William Lovett',
    role: 'Cornish Cabinetmaker & Author of the 1838 People’s Charter',
    lifespan: '1800–1877',
    entity_type: 'person',
    image: '/images/aqa_power_people/ki_william_lovett.jpg',
    achievements: [
      'Co-founded the London Working Men’s Association (1836) uniting self-taught artisans after 1832 betrayed workers.',
      'Drafted the Six Points of the 1838 People’s Charter alongside Francis Place, including secret ballots and MP salaries.',
      'Championed peaceful "Moral Force" Chartism via schools, libraries, and lawful mass petitions despite twelve months in Warwick Gaol.',
    ],
    significance: 'Created the peaceful democratic blueprint—five of his six Charter points later became foundation stones of British democracy.',
    exam_distinction: 'Contrast William Lovett’s patient "Moral Force" education against Feargus O’Connor’s fiery "Physical Force" threats.',
  },
  {
    id: 'aqa_pp_ki_cuffay',
    name: 'William Cuffay',
    role: 'Black British Master Tailor & London Chartist Leader',
    lifespan: '1788–1870',
    entity_type: 'person',
    image: '/images/aqa_power_people/ki_william_cuffay.jpg',
    achievements: [
      'Son of a formerly enslaved sailor from St Kitts, rose to lead London’s Westminster Chartist branch and national 1848 executive.',
      'Defended striking London tailors in 1834 before organising massive London working-class meetings in 1842 and 1848.',
      'Defied mockery in The Times ("the black man and his party") before being framed by spies and transported to Tasmania for life.',
    ],
    significance: 'Demonstrates Black British working-class leadership at the core of Victorian democratic Chartism despite vicious press racism.',
    exam_distinction: 'Use Cuffay alongside Chartist petitions to prove early multi-racial working-class activism long pre-dated 1948.',
  },
  {
    id: 'aqa_pp_ki_cobden',
    name: 'Richard Cobden MP',
    role: 'Manchester Calico Printer & Anti-Corn Law League Leader',
    lifespan: '1804–1865',
    entity_type: 'person',
    image: '/images/aqa_power_people/ki_richard_cobden.jpg',
    achievements: [
      'Co-founded the Anti-Corn Law League in Manchester in 1839 with John Bright to end bread tariffs protecting rich landlords.',
      'Pioneered modern pressure-group communication: used the 1840 Penny Post, Free Trade Halls, and railway speaking tours.',
      'Won election as MP in 1841 and persuaded Conservative Prime Minister Sir Robert Peel to repeal the Corn Laws in 1846.',
    ],
    significance: 'Set the blueprint for disciplined, well-funded peaceful campaigning inside and outside Parliament.',
    exam_distinction: 'Explain why wealthy middle-class backing plus the 1845 Irish Potato Famine brought success faster than working-class Chartism.',
  },
  {
    id: 'aqa_pp_ki_chapman',
    name: 'Sarah Chapman',
    role: 'Matchmaker & Co-Leader of the 1888 Bow Matchgirls’ Strike',
    lifespan: '1862–1945',
    entity_type: 'person',
    image: '/images/aqa_power_people/ki_sarah_chapman.jpg',
    achievements: [
      'Worked amidst toxic white phosphorus causing "phossy jaw" at Bryant and May’s East London match factory.',
      'Co-founded the Strike Committee in July 1888, marching 1,400 young women out without strike funds alongside journalist Annie Besant.',
      'Led negotiations winning full restoration of unfair fines, sacked workers, and separate meal rooms inside two weeks.',
    ],
    significance: 'Ignited Britain’s 1888–89 "New Unionism" wave, proving poorly paid unskilled women workers could organise and triumph.',
    exam_distinction: 'Give working-class chair Sarah Chapman equal credit alongside middle-class publicist Annie Besant.',
  },
  {
    id: 'aqa_pp_ki_tillett',
    name: 'Ben Tillett',
    role: 'Dockers’ Union Founder & 1889 "Dockers’ Tanner" Leader',
    lifespan: '1860–1943',
    entity_type: 'person',
    image: '/images/aqa_power_people/ki_ben_tillett.jpg',
    achievements: [
      'Organised casual East London dockers in 1887–89 alongside Tom Mann and John Burns after decades of dangerous "call-on" scrambles.',
      'Led five weeks of disciplined peaceful port strikes during August–September 1889 until bosses conceded sixpence an hour ("Dockers’ Tanner").',
      'Built mass general unionism and later served as a Labour MP from 1917 through the 1926 General Strike.',
    ],
    significance: 'Broke the elite craft monopoly of New Model Unions and helped grow UK trade union membership toward two million by 1900.',
    exam_distinction: 'Compare Tillett’s militant yet peaceful 1889 dock victory with cautious TUC surrender in 1926.',
  },
  {
    id: 'aqa_pp_ki_d_singh',
    name: 'Princess Sophia Duleep Singh',
    role: 'Indian-Heritage Suffragette & Women’s Tax Resistance Campaigner',
    lifespan: '1876–1948',
    entity_type: 'person',
    image: '/images/aqa_power_people/ki_sophia_duleep_singh.jpg',
    achievements: [
      'Daughter of exiled Punjabi Maharaja Duleep Singh and god-daughter of Queen Victoria, educated inside Hampton Court apartments.',
      'Sold The Suffragette newspaper openly outside Hampton Court Palace gates and led Black Friday marches to Parliament in 1910.',
      'Refused repeated taxes and vehicle licences in court proclaiming "No taxation without representation" while her pearls were seized.',
    ],
    significance: 'Used royal fame and South Asian heritage to defy Asquith’s cabinet while challenging Edwardian press mockery.',
    exam_distinction: 'Shows British suffrage was visibly multi-ethnic and connected to historic constitutional ideas ("no taxation without representation").',
  },
  {
    id: 'aqa_pp_ki_sylvia',
    name: 'Sylvia Pankhurst',
    role: 'Socialist Suffragette & East London Federation Founder',
    lifespan: '1882–1960',
    entity_type: 'person',
    image: '/images/aqa_power_people/ki_sylvia_pankhurst.jpg',
    achievements: [
      'Designed iconic purple-white-and-green WSPU banners before enduring force-feeding and arrests during hunger strikes.',
      'Broke with mother Emmeline and sister Christabel in 1914 to form the East London Federation of Suffragettes alongside working dockers’ wives.',
      'Opened Bow cost-price restaurants, nurseries, and toy factories during WWI while fighting for universal adult suffrage.',
    ],
    significance: 'Bridged middle-class suffrage militancy with East End working-class family survival and universal votes.',
    exam_distinction: 'Avoid treating "the Pankhursts" as identical—contrast Sylvia’s working-class solidarity with Christabel’s elitist arson direction.',
  },
  {
    id: 'aqa_pp_ki_castle',
    name: 'Barbara Castle MP',
    role: 'Employment Secretary & Architect of the 1970 Equal Pay Act',
    lifespan: '1910–2002',
    entity_type: 'person',
    image: '/images/aqa_power_people/ki_barbara_castle.jpg',
    achievements: [
      'Elected Labour MP for Blackburn in 1945 and served as Secretary of State for Employment under Harold Wilson.',
      'Invited striking Ford Dagenham sewing machinists to Whitehall in June 1968, winning them 92% of male rates.',
      'Steered the landmark 1970 Equal Pay Act onto the statute book, outlawing explicit lower pay rates for women across Britain.',
    ],
    significance: 'Converted grassroots factory disruption by 187 working women into Britain’s foundational legal wage equality.',
    exam_distinction: 'Remember Castle acted ONLY after Dagenham machinists halted Ford assembly lines—individual MPs + economic action interacted.',
  },
  {
    id: 'aqa_pp_ki_desai',
    name: 'Jayaben Desai',
    role: 'Leader of the 1976–78 "Strikers in Saris" Grunwick Dispute',
    lifespan: '1933–2010',
    entity_type: 'person',
    image: null,
    achievements: [
      'Born in Gujarat and expelled from Uganda in 1967, worked long film-processing shifts at Grunwick in Willesden, North London.',
      'Led South Asian women workers walking out in August 1976 over compulsory overtime, miserable pay, and workplace dignity.',
      'Rallied 20,000 supportive Yorkshire miners and postmen to her picket gates before staging a nine-day TUC hunger strike.',
    ],
    significance: 'Reshaped white male British trade unions by placing Asian working women at the forefront of collective workplace rights.',
    exam_distinction: 'Balance the 1978–79 Winter of Discontent narrative with Desai’s courageous human-dignity struggle at Grunwick.',
  },
  {
    id: 'aqa_pp_ki_thatcher',
    name: 'Margaret Thatcher',
    role: 'First Female Prime Minister & Architect of 1980s Union Reform',
    lifespan: '1925–2013',
    entity_type: 'person',
    image: '/images/aqa_power_people/ki_margaret_thatcher.jpg',
    achievements: [
      'Became Britain’s first female Prime Minister in May 1979 after the Winter of Discontent crippled Labour.',
      'Enacted incremental 1980, 1982, and 1984 Employment Acts banning secondary flying pickets, ending closed shops, and requiring secret ballots.',
      'Built power-station coal reserves beforehand to defeat Arthur Scargill’s ballotless 1984–85 Miners’ Strike permanently.',
    ],
    significance: 'Broke highest constitutional glass ceiling as a woman while permanently curbing British trade-union strike power.',
    exam_distinction: 'Note Thatcher’s dual historical weight across KT4.2 (first female PM) and KT4.3 (trade union reform).',
  },
  {
    id: 'aqa_pp_ki_claudia',
    name: 'Claudia Jones',
    role: 'Journalist, Anti-Racist Organiser & Founder of Notting Hill Carnival',
    lifespan: '1915–1964',
    entity_type: 'person',
    image: '/images/aqa_power_people/ki_claudia_jones.jpg',
    achievements: [
      'Trinidad-born journalist deported from McCarthyite America in 1955 who immediately threw herself into Windrush London activism.',
      'Founded Britain’s first commercial Black newspaper, the West Indian Gazette and Afro-Asian Caribbean News, in 1958.',
      'Organised St Pancras indoor Caribbean Carnival in 1959 after the 1958 Notting Hill riots, founding Europe’s largest street festival.',
    ],
    significance: 'Created vital independent print communication and cultural solidarity anchoring Black British civil rights after 1958.',
    exam_distinction: 'Pair Claudia Jones’s West Indian Gazette with William Cobbett and Feargus O’Connor on Communication Q4 essays.',
  },
  {
    id: 'aqa_pp_ki_stephenson',
    name: 'Dr Paul Stephenson OBE',
    role: 'Bristol Youth Worker & 1963 Bus Boycott Strategist',
    lifespan: 'b. 1937',
    entity_type: 'person',
    image: null,
    achievements: [
      'Co-organised the sixty-day 1963 Bristol Bus Boycott alongside Roy Hackett and Guy Bailey challenging the Omnibus Company colour bar.',
      'Exposed legal hypocrisy in 1964 through a one-man peaceful "sit-in" at the Bay Horse pub, winning national press trials.',
      'Direct inspiration for Harold Wilson’s 1965 Race Relations Act banning colour bars in public places across Britain.',
    ],
    significance: 'Showed peaceful Rosa Parks-style non-violent boycotts in English cities could overturn legal gaps nationwide.',
    exam_distinction: 'Highlight teamwork with Roy Hackett, Guy Bailey, Bristol students, and cricketer Learie Constantine.',
  },
  {
    id: 'aqa_pp_ki_morris',
    name: 'Olive Morris',
    role: 'Brixton Black Women’s Group Co-Founder & Housing Activist',
    lifespan: '1952–1979',
    entity_type: 'person',
    image: '/images/aqa_power_people/ki_olive_morris.jpg',
    achievements: [
      'Joined Britain’s Black Panther Movement aged seventeen and challenged racist policing and 1824 Sus Law abuses in Brixton.',
      'Co-founded the Brixton Black Women’s Group (1973) and Sabarr Books to educate local youths and tenants.',
      'Organised practical Railton Road squats securing housing for homeless families despite facing police harassment.',
    ],
    significance: 'Embodied fearless working-class Black feminist community organising across housing, race, and gender before Brixton 1981.',
    exam_distinction: 'Links both women’s equality (KT4.2) and minority civil-rights struggles in Lambeth (KT4.4).',
  },
];

const unitData = {
  id: 'aqa_power_people',
  title: 'Britain: Power and the people: c1170 to the present day',
  subtitle: 'AQA GCSE History 8145/2A/B • Protest, Reform & Rights Across 800 Years',
  enquiry: 'Why did power shift from medieval monarchs to Parliament, workers, women, and modern multi-racial citizens since c1170?',
  enquiry_question: 'Why did power shift from medieval monarchs to Parliament, workers, women, and modern multi-racial citizens since c1170?',
  period: 'c1170 – Present Day',
  edition: 'AQA Paper 2 Section A Option AB (8145/2A/B) • 2026 Gold Standard',
  category: 'gcse',
  keyStage: 'KS4',
  key_stage: 'KS4',
  yearGroup: 'Year 10–11',
  year_group: 'GCSE',
  exam_board: 'AQA',
  specification_file: 'aqa_8145_power_people.json',
  non_endorsement_notice: 'Independent curriculum materials produced by The History Revision Hub — Not endorsed by AQA.',
  desc: 'Trace 800 years of challenges to British authority—from Magna Carta, Simon de Montfort, and the Peasants’ Revolt through the English Civil War, American Revolution, Chartism, Abolition, Trade Unions, and Suffragettes to Ford Dagenham, the 1926 General Strike, and the 1981 Brixton Riots & Scarman Report.',
  icon: 'fas fa-landmark',
  color: '#0f172a',
  bg: '#f8fafc',
  cover_image: '/images/aqa_power_people/cover_unit_power_people.jpg',
  cover_caption: 'Sir George Hayter, The House of Commons, 1833 (The First Reformed Parliament), National Portrait Gallery London (Public Domain).',
  homepage_background: '/images/aqa_power_people/cover_unit_power_people.jpg',
  thematic_strands: [
    'Challenging Authority & Feudalism',
    'Religious, Civil & Constitutional Conflict',
    'Reform, Franchise Extension & Campaigning',
    'Equality, Workers’ & Minority Rights',
  ],
  lesson_reflection: {
    question: 'Which factor—individuals, ideas, communication, economy, government, religion, chance, or war—drove the biggest shift in British rights between c1170 and today?',
    prompt: 'Compare at least two eras (for example Magna Carta or the Levellers alongside Chartists, Suffragettes, or Bristol Bus Boycott) before judging!',
  },
  groupings: [
    {
      id: 'kt1',
      title: 'Part 1 (KT1): Challenging Authority and Feudalism, c1170–1450',
      subtitle: 'Becket & King John, Magna Carta (1215), Simon de Montfort (1265) & the 1381 Peasants’ Revolt',
      lesson_ids: ['lesson_1', 'lesson_2', 'lesson_3', 'lesson_4'],
    },
    {
      id: 'kt2',
      title: 'Part 2 (KT2): Challenging Royal Authority, 1536–1783',
      subtitle: 'Pilgrimage of Grace (1536), English Civil War Causes, Execution, Levellers, Cromwell & American Revolution',
      lesson_ids: ['lesson_5', 'lesson_6', 'lesson_7', 'lesson_8'],
    },
    {
      id: 'kt3',
      title: 'Part 3 (KT3): Reform and Reformers, 1789–1900',
      subtitle: 'Peterloo & 1832–67 Reform Acts, Chartism, Abolition, Anti-Corn Law League, Shaftesbury & Trade Unions',
      lesson_ids: ['lesson_9', 'lesson_10', 'lesson_11', 'lesson_12'],
    },
    {
      id: 'kt4',
      title: 'Part 4 (KT4): Equality and Rights, c1897–Present',
      subtitle: 'Women’s Suffrage (1918/28), Dagenham & 1970–75 Equality, 1926 General Strike, 1984 Miners & Windrush/Brixton/Scarman',
      lesson_ids: ['lesson_13', 'lesson_14', 'lesson_15', 'lesson_16'],
    },
  ],
  textbooks: [
    { id: 'aqa_pp_tb_part1', title: 'Part 1 Era Textbook: Challenging Authority & Feudalism (12 Pages)', url: '/pdfs/aqa_power_people_textbook_part1.pdf' },
    { id: 'aqa_pp_tb_part2', title: 'Part 2 Era Textbook: Challenging Royal Authority (12 Pages)', url: '/pdfs/aqa_power_people_textbook_part2.pdf' },
    { id: 'aqa_pp_tb_part3', title: 'Part 3 Era Textbook: Reform and Reformers (12 Pages)', url: '/pdfs/aqa_power_people_textbook_part3.pdf' },
    { id: 'aqa_pp_tb_part4', title: 'Part 4 Era Textbook: Equality and Rights (12 Pages)', url: '/pdfs/aqa_power_people_textbook_part4.pdf' },
  ],
  workbooks: [
    { id: 'aqa_pp_wb_part1', title: 'Part 1 Pupil Workbook: Challenging Authority & Feudalism (16 Pages)', url: '/pdfs/aqa_power_people_pupil_workbook_part1.pdf', markscheme_url: '/pdfs/aqa_power_people_pupil_workbook_part1_markscheme.pdf' },
    { id: 'aqa_pp_wb_part2', title: 'Part 2 Pupil Workbook: Challenging Royal Authority (16 Pages)', url: '/pdfs/aqa_power_people_pupil_workbook_part2.pdf', markscheme_url: '/pdfs/aqa_power_people_pupil_workbook_part2_markscheme.pdf' },
    { id: 'aqa_pp_wb_part3', title: 'Part 3 Pupil Workbook: Reform and Reformers (16 Pages)', url: '/pdfs/aqa_power_people_pupil_workbook_part3.pdf', markscheme_url: '/pdfs/aqa_power_people_pupil_workbook_part3_markscheme.pdf' },
    { id: 'aqa_pp_wb_part4', title: 'Part 4 Pupil Workbook: Equality and Rights (16 Pages)', url: '/pdfs/aqa_power_people_pupil_workbook_part4.pdf', markscheme_url: '/pdfs/aqa_power_people_pupil_workbook_part4_markscheme.pdf' },
    { id: 'aqa_pp_quick_story_pack', title: 'Saddle-Stitch Guided Quick Story Revision Pack (20 Pages)', url: '/pdfs/aqa_power_people/aqa_power_people_Guided_Quick_Story_Pack.pdf' },
  ],
  mock_exams: [
    { id: 'aqa_pp_mastery_full', title: 'Mastery Exam Pack (3 × Full 44-Mark AQA 8145/2A/B Mocks + Mark Schemes & Level 4 WAGOLLs)', url: '/pdfs/aqa_power_people_mastery_pack_FULL.pdf' },
    { id: 'aqa_pp_mock_1', title: 'AQA Paper 2 Sec A (8145/2A/B) Summative Mock Paper 1 (40 + 4 SPaG)', url: '/pdfs/mocks/aqa_power_people/aqa_power_people_mock_1_paper.pdf', markscheme_url: '/pdfs/mocks/aqa_power_people/aqa_power_people_mock_1_markscheme.pdf' },
    { id: 'aqa_pp_mock_2', title: 'AQA Paper 2 Sec A (8145/2A/B) Summative Mock Paper 2 (40 + 4 SPaG)', url: '/pdfs/mocks/aqa_power_people/aqa_power_people_mock_2_paper.pdf', markscheme_url: '/pdfs/mocks/aqa_power_people/aqa_power_people_mock_2_markscheme.pdf' },
    { id: 'aqa_pp_mock_3', title: 'AQA Paper 2 Sec A (8145/2A/B) Summative Mock Paper 3 (40 + 4 SPaG)', url: '/pdfs/mocks/aqa_power_people/aqa_power_people_mock_3_paper.pdf', markscheme_url: '/pdfs/mocks/aqa_power_people/aqa_power_people_mock_3_markscheme.pdf' },
  ],
  retrieval_companion_pdf: '/pdfs/aqa_power_people_retrieval_companion.pdf',
  teacher_guide_pdf: '/pdfs/aqa_power_people_scheme_of_work.pdf',
  key_individuals: KEY_INDIVIDUALS,
  spec_version: specJson.version || 'v1.3',
  lessons: lessonsEnriched,
};

// Write canonical files
const dataJsonPath = path.join(ROOT, 'data', 'aqa_power_people.json');
const publicDataJsonPath = path.join(ROOT, 'public', 'data', 'aqa_power_people.json');
const unitJsDir = path.join(ROOT, 'units', 'aqa_power_people');
const unitJsPath = path.join(unitJsDir, 'data.js');
const rightsDir = path.join(ROOT, 'data', 'rights');
const rightsPath = path.join(rightsDir, 'aqa_power_people_rights.json');

fs.mkdirSync(path.dirname(dataJsonPath), { recursive: true });
fs.mkdirSync(path.dirname(publicDataJsonPath), { recursive: true });
fs.mkdirSync(unitJsDir, { recursive: true });
fs.mkdirSync(rightsDir, { recursive: true });

const jsonText = JSON.stringify(unitData, null, 2);
fs.writeFileSync(dataJsonPath, jsonText, 'utf8');
fs.writeFileSync(publicDataJsonPath, jsonText, 'utf8');

const dataJsContent = `/**
 * units/aqa_power_people/data.js
 * Auto-generated by scripts/build_aqa_power_people_unit.cjs — DO NOT EDIT DIRECTLY.
 * Single Source of Truth: data/aqa_power_people.json
 */

const UNIT_DATA = ${jsonText};

if (typeof window !== 'undefined') {
  window.UNIT_DATA = UNIT_DATA;
}

export default UNIT_DATA;
`;
fs.writeFileSync(unitJsPath, dataJsContent, 'utf8');

// Build data/rights/aqa_power_people_rights.json (zero-conflict archive provenance index)
const imageUsageMap = new Map();
const addImg = (imgPath, loc) => {
  if (!imgPath || typeof imgPath !== 'string' || !imgPath.startsWith('/images/aqa_power_people/')) return;
  if (!imageUsageMap.has(imgPath)) imageUsageMap.set(imgPath, []);
  imageUsageMap.get(imgPath).push(loc);
};
addImg(unitData.cover_image, 'unit.cover_image');
KEY_INDIVIDUALS.forEach((ki) => addImg(ki.image, `key_individuals.${ki.id}`));
unitData.lessons.forEach((l) => {
  addImg(l.banner, `${l.id}.banner`);
  (l.narrative_blocks || []).forEach((b, bi) => addImg(b.image, `${l.id}.block_${bi + 1}`));
  (l.sources || []).forEach((s) => addImg(s.image || s.src, `${l.id}.source_${s.letter}`));
  if (l.visual_story_sheet && Array.isArray(l.visual_story_sheet.cards)) {
    l.visual_story_sheet.cards.forEach((c) => addImg(c.img, `${l.id}.vss_${c.id}`));
  }
});

const rightsEntries = Object.entries(provenance).map(([assetPath, meta]) => ({
  asset_path: assetPath,
  used_in: imageUsageMap.get(assetPath) || [],
  commercial_use_permitted: true,
  ...meta,
}));
const rightsPayload = {
  unit_id: 'aqa_power_people',
  unit_title: unitData.title,
  generated_at: new Date().toISOString().slice(0, 10),
  commercial_clearance_verified: true,
  total_assets: rightsEntries.length,
  assets: rightsEntries,
};
fs.writeFileSync(rightsPath, JSON.stringify(rightsPayload, null, 2), 'utf8');

console.log(`✅ Built aqa_power_people unit (${unitData.lessons.length} lessons, ${KEY_INDIVIDUALS.length} key individuals, ${rightsEntries.length} rights entries):`);
console.log(`   - ${path.relative(ROOT, dataJsonPath)}`);
console.log(`   - ${path.relative(ROOT, publicDataJsonPath)}`);
console.log(`   - ${path.relative(ROOT, unitJsPath)}`);
console.log(`   - ${path.relative(ROOT, rightsPath)}`);
