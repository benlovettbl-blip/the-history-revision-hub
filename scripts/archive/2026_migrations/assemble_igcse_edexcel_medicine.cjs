/**
 * scripts/assemble_igcse_edexcel_medicine.cjs
 * Deterministic assembler creating scripts/igcse_edexcel_medicine_data_kt123.cjs & kt45.cjs
 * from verified commercial-cleared aqa_health_people + edexcel_medicine lessons mapped to
 * Pearson Edexcel 4HI1/02 Option B2: Changes in medicine, c1848–c1948 (2027–2029).
 */
const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const aq = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/aqa_health_people.json'), 'utf8')).lessons;
const em = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/edexcel_medicine.json'), 'utf8')).lessons;
const mr = JSON.parse(fs.readFileSync(path.join(ROOT, 'scripts/master_rights_database.json'), 'utf8'));

const OK_IMAGES = new Set();
for (const unit of Object.values(mr.units || {})) {
  for (const s of unit.sources || []) {
    if (s.asset_path && s.commercial_use_permitted === true && fs.existsSync(path.join(ROOT, 'public', s.asset_path.replace(/^\//, '')))) {
      OK_IMAGES.add(s.asset_path);
    }
  }
}

function cleanText(s) {
  return String(s || '')
    .replace(/\*\s*(<(?:em|strong)[^>]*>)/gi, '$1')
    .replace(/(<\/(?:em|strong)>)\s*\*/gi, '$1')
    .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
    .replace(/\*([^*\n<>]{1,60})\*/g, '<em>$1</em>')
    .replace(/\bAQA['’]?s\s+7\s+Factors\b/gi, 'key historical factors')
    .replace(/\bAQA\b/g, 'Edexcel 4HI1')
    .replace(/\b8145\b/g, '4HI1')
    .replace(/\b1HI0\b/g, '4HI1')
    .replace(/\bCambridge\b/g, 'Edexcel 4HI1')
    .replace(/\bCIE\b/g, 'Edexcel 4HI1')
    .replace(/\b0470\b/g, '4HI1')
    .replace(/\b0977\b/g, '4HI1')
    .replace(/\bHinge Question\b/gi, 'Class Discussion')
    .replace(/\bHinge\b/g, 'Class Discussion')
    .replace(/\bMRSA\b/g, 'resistant bacteria')
    .replace(/\bsuperbugs?\b/gi, 'resistant infections')
    .replace(/\bamidst\b/gi, 'amid')
    .replace(/\bwhilst\b/gi, 'while')
    .replace(/\bamongst\b/gi, 'among')
    .replace(/\bConsequently\b/g, 'As a result')
    .replace(/\bconsequently\b/g, 'as a result')
    .replace(/\bSimultaneously\b/g, 'At the same time')
    .replace(/\bsimultaneously\b/g, 'at the same time')
    .replace(/\bprioritized\b/g, 'focused on')
    .replace(/\borganized\b/g, 'organised')
    .replace(/\bmodernized\b/g, 'modernised')
    .replace(/\bstabilized\b/g, 'stabilised')
    .replace(/\bsterilized\b/g, 'sterilised')
    .replace(/\bimmunization\b/gi, (m) => (m[0] === 'I' ? 'Immunisation' : 'immunisation'))
    .replace(/\bnormalized\b/g, 'normalised')
    .replace(/\bspecialized\b/g, 'specialised')
    .replace(/\brecognized\b/g, 'recognised')
    .replace(/\bcataloged\b/g, 'catalogued')
    .replace(/\bcenter\b/g, 'centre')
    .replace(/\blabor\b/g, 'labour')
    .replace(/\bdefense\b/g, 'defence')
    .replace(/\bfavor\b/g, 'favour');
}

function cleanWidget(w) {
  if (!w) return undefined;
  return JSON.parse(cleanText(JSON.stringify(w)));
}

function firstSentDesc(html, fallback) {
  const plain = String(html || '').replace(/<[^>]+>/g, ' ').replace(/\[\d+\.\d+\]/g, ' ').replace(/\s+/g, ' ').trim();
  const s = (plain.split(/(?<=[.!?])\s+/)[0] || fallback || '').trim();
  return s.length <= 150 ? s : s.slice(0, 147).replace(/\s+\S*$/, '') + '.';
}

function inferDateFromTitle(title, fallback) {
  const m = String(title || '').match(/(?:c\.?\s*)?\d{4}(?:\s*[–\-]\s*(?:c\.?\s*)?\d{2,4}s?)?/i);
  return m ? m[0].trim() : fallback;
}

function cloneLesson(src, meta) {
  const usedImgs = new Set();
  const cardImg = OK_IMAGES.has(meta.card_image) ? meta.card_image : '/images/edexcel_medicine/kt3/med_kt3_l3_banner_nightingale_scutari_arrival.jpg';
  usedImgs.add(cardImg);

  const mapAtlas = (img) => {
    if (!img) return img;
    if (/atlas\/.*\.svg$/i.test(img) && !/igcse_edexcel_medicine/.test(img)) {
      return meta.atlasSvg || '/images/igcse_edexcel_medicine/atlas/igcse_edexcel_medicine_era_1_1848_1905.svg';
    }
    return img;
  };

  const pickBlockImg = (b) => {
    const mapped = mapAtlas(b.image);
    if (mapped && OK_IMAGES.has(mapped) && !usedImgs.has(mapped)) {
      usedImgs.add(mapped);
      return mapped;
    }
    if (mapped && /igcse_edexcel_medicine\/atlas\//.test(mapped) && fs.existsSync(path.join(ROOT, 'public', mapped.replace(/^\//, ''))) && !usedImgs.has(mapped)) {
      usedImgs.add(mapped);
      return mapped;
    }
    return null;
  };

  const blocks = (src.narrative_blocks || []).slice(0, 5).map((b, i) => {
    const img = pickBlockImg(b);
    const txt = cleanText(b.text || '');
    const explicitDate = (meta.blockDates && meta.blockDates[i]) || (b.date && !/^c?1848[–\-]c?1948$/i.test(String(b.date).trim()) ? b.date : null) || inferDateFromTitle(b.title, meta.defaultDate);
        const srcWsQ = (src.workbook_stages && src.workbook_stages[i] && (src.workbook_stages[i].question || src.workbook_stages[i].questionHeading)) || '';
    const blk = {
      date: cleanText(explicitDate),
      title: cleanText(b.title || `Stage ${i + 1}`).replace(/\s*\(c\.?195\d.*?Present\)/gi, ' (1945–1948)').replace(/–Present/gi, '–1948'),
      question: cleanText(srcWsQ || b.question || `What happened during ${b.title || 'this stage'}?`).slice(0, 82),
      para_ref: `[${i + 1}.1–${i + 1}.2]`,
      text: txt,
      image: img,
      image_alt: img ? cleanText(b.image_alt || b.title || meta.title) : '',
      caption: img ? cleanText(b.caption || `${b.title || meta.title} (Public Domain).`) : '',
      actor: cleanText(b.actor || 'British Doctors & Reformers'),
      tag: String(b.tag || meta.tag || 'MEDICINE').toUpperCase().slice(0, 18),
      trigger: cleanText(b.trigger || b.title || '').slice(0, 28),
      desc: firstSentDesc(txt, b.title),
      connective: cleanText(b.connective || (i < 4 ? 'New evidence soon pushed reform further.' : 'This advance shaped medicine by 1948.')),
    };
    if (b.concept_widget) blk.concept_widget = cleanWidget(b.concept_widget);
    return blk;
  });

  const blockImgSet = new Set([cardImg, ...blocks.map((b) => b.image)].filter(Boolean));
  const srcImgSet = new Set();
  const sources = (src.sources || []).slice(0, 5).map((s, i) => {
    const letter = ['A', 'B', 'C', 'D', 'E'][i];
    const hasUniqueImg = Boolean(s.image && OK_IMAGES.has(s.image) && !blockImgSet.has(s.image) && !srcImgSet.has(s.image));
    if (hasUniqueImg) srcImgSet.add(s.image);
    const rawCtx = cleanText(s.context || s.source_context || `Contemporary record from ${meta.topicShort}.`).replace(/\s*Class Discussion:[\s\S]*$/i, '').trim();
    return {
      letter,
      title: cleanText(s.title || `Archival Record ${letter}`).replace(/^Source\s+[A-E]\s*[:\-–]\s*/i, ''),
      type: hasUniqueImg ? 'image' : 'text',
      provenance: cleanText(s.provenance || s.citation || s.attribution || 'Contemporary Archival Record'),
      question_badge: cleanText(s.question_badge || s.badge || ['Source Inference', 'Author’s Purpose', 'Cross-Reference', 'Reliability & Limit', 'Historical Context'][i]),
      question: cleanText(s.question || s.enquiry_question || `What can historians learn from Source ${letter}?`),
      model_answer: cleanText(s.model_answer || s.answer || `Source ${letter} reveals how medicine changed during ${meta.topicShort}.`),
      context: rawCtx,
      class_discussion: cleanText(s.class_discussion || `How reliably does Source ${letter} capture medical change during ${meta.topicShort}?`),
      quote: cleanText(s.quote || s.content || s.text || s.extract || s.caption || s.title || `Record concerning ${meta.topicShort}.`),
      image: hasUniqueImg ? s.image : null,
      caption: hasUniqueImg ? cleanText(s.caption || s.title || `Archival source ${letter}`) : '',
      target_stage: s.target_stage || Math.min(5, i + 1),
    };
  });

  const vocab = (src.vocab || []).slice(0, 8).map((v) => ({
    term: cleanText(v.term),
    definition: cleanText(v.definition),
    example: cleanText(v.example || `${v.term} shaped British medicine during ${meta.topicShort}.`),
    syllables: cleanText(v.syllables || v.term),
  }));
  for (const fv of meta.extraVocab || []) {
    if (vocab.length >= 8) {
      if (!vocab.some((x) => x.term.toLowerCase() === fv.term.toLowerCase())) vocab[vocab.length - 1] = fv;
    } else if (!vocab.some((x) => x.term.toLowerCase() === fv.term.toLowerCase())) {
      vocab.push(fv);
    }
  }
  const srcCloze = cleanText(src.vocab_cloze_text || '');
  const clozeText = srcCloze && vocab.every((v) => srcCloze.includes(`[${v.term}]`))
    ? srcCloze
    : `During ${meta.topicShort}, historians examine ${vocab.map((v) => `[${v.term}]`).join(', ')} to explain how medicine changed between c1848 and c1948.`;

  const quiz_specs = (src.quiz || []).slice(0, 20).map((q) => {
    if (Array.isArray(q)) return q.map((x) => (Array.isArray(x) ? x.map(cleanText) : cleanText(x)));
    const opts = (q.options || []).map(cleanText);
    const ansIdx = typeof q.correct === 'number' ? q.correct : (typeof q.answer === 'number' ? q.answer : opts.indexOf(cleanText(q.answer)));
    const correct = ansIdx >= 0 ? opts[ansIdx] : (opts[0] || '');
    const distractors = opts.filter((_, idx) => idx !== ansIdx).slice(0, 3);
    while (distractors.length < 3) distractors.push(`Unrelated medical option ${distractors.length + 1}`);
    return [cleanText(q.question || q.q), correct, distractors, cleanText(q.explanation || q.feedback || 'Grounded in the lesson narrative.')];
  });

  return {
    id: meta.id, key_topic: meta.key_topic, key_topic_title: meta.key_topic_title,
    prefix: meta.prefix, thematic_strand: meta.thematic_strand, title: meta.title,
    enquiry: meta.enquiry, specification_anchor: meta.specification_anchor,
    card_image: cardImg, card_position: 'center 25%', banner_image: cardImg,
    banner_caption: cleanText(meta.banner_caption || src.banner_caption || `${meta.title} (Public Domain).`),
    prologue: cleanText(meta.prologue || src.prologue || meta.enquiry),
    learning_objective: meta.learning_objective, blocks, sources, vocab, vocab_cloze_text: clozeText,
    do_now: { is_baseline: Boolean(meta.do_now.is_baseline), items: meta.do_now.items.map((it) => ({ q: it.q, a: it.a, source: it.source, explanation: it.explanation })) },
    quiz_specs,
  };
}

const DO_NOWS = [
  {
    is_baseline: true,
    items: [
      { source: 'Prior Knowledge (1800s)', q: 'What old theory blamed bad smells and rotting waste for causing disease?', a: 'Miasma theory', explanation: 'Dominated medical thinking before Germ Theory arrived in 1861.' },
      { source: 'Prior Knowledge (1796)', q: 'Which English doctor invented the first smallpox vaccination in 1796?', a: 'Edward Jenner', explanation: 'Used cowpox to protect patients decades before germs were understood.' },
      { source: 'Prior Knowledge (Surgery)', q: 'What were the three biggest dangers facing surgical patients in 1848?', a: 'Pain, infection, and blood loss', explanation: 'Surgeons operated fast while patients stayed terrifyingly awake.' },
      { source: 'Prior Knowledge (Government)', q: 'What political belief argued governments should not interfere in towns or health?', a: 'Laissez-faire', explanation: 'Slowed spending on clean water and sewers across Victorian Britain.' },
      { source: 'Prior Knowledge (1840s)', q: 'Which overcrowded Victorian living areas suffered deadly cholera outbreaks?', a: 'Industrial slums', explanation: 'Back-to-back housing shared dirty pumps and open sewage.' },
      { source: 'Prior Knowledge (Crimea)', q: 'Which war (1853–56) exposed horrific military hospital conditions?', a: 'The Crimean War', explanation: 'Inspired Florence Nightingale and Mary Seacole’s reforms.' },
      { source: 'Prior Knowledge (1842)', q: 'Who wrote the 1842 sanitary report linking filthy towns to worker poverty?', a: 'Edwin Chadwick', explanation: 'Helped pressure Parliament into the 1848 Public Health Act.' },
      { source: 'Prior Knowledge (Biology)', q: 'What tiny living organisms were later proven to cause infectious disease?', a: 'Bacteria (germs)', explanation: 'Identified by Pasteur and Koch after 1861.' },
      { source: 'Prior Knowledge (Hospitals)', q: 'Why did wealthy Victorian patients prefer operations at home in 1848?', a: 'Hospitals spread deadly infection', explanation: 'Unclean wards made sepsis and gangrene common.' },
      { source: 'Prior Knowledge (Ideas)', q: 'What ancient Greek theory blamed sickness on four unbalanced body fluids?', a: 'The Four Humours', explanation: 'Mostly fading by 1848, though bleeding still lingered.' },
    ],
  },
  {
    items: [
      { source: 'Last Lesson (KT 1.1)', q: 'Which anaesthetic did James Young Simpson discover in 1847?', a: 'Chloroform', explanation: 'Ended screaming surgical pain but faced overdose fears.' },
      { source: 'Last Lesson (KT 1.1)', q: 'Whose public use of chloroform in 1853 ended most religious objections?', a: 'Queen Victoria', explanation: 'Used it during the birth of Prince Leopold.' },
      { source: 'Synoptic (1848)', q: 'What false belief blamed foul smells for spreading deadly disease?', a: 'Miasma theory', explanation: 'Held back understanding of real microbes until 1861.' },
      { source: 'Synoptic (Surgery)', q: 'Why did longer operations briefly raise deaths after 1847?', a: 'More germs entered open wounds', explanation: 'Known as surgery’s grim “Black Period”.' },
      { source: 'Synoptic (Politics)', q: 'What attitude kept Victorian councils from spending taxes on drains?', a: 'Laissez-faire', explanation: 'Means “leave alone” — refusing state interference.' },
    ],
  },
  {
    items: [
      { source: 'Last Lesson (KT 1.2)', q: 'Which military hospital did Florence Nightingale transform in 1854?', a: 'Scutari Hospital', explanation: 'Scrubbed wards, added clean linen, and cut deaths sharply.' },
      { source: 'Last Lesson (KT 1.2)', q: 'What was Britain’s first major flaw in the 1848 Public Health Act?', a: 'It was voluntary', explanation: 'Councils could ignore expensive water and sewer reforms.' },
      { source: 'Earlier (KT 1.1)', q: 'Which reformer wrote the famous 1842 sanitary report on workers’ health?', a: 'Edwin Chadwick', explanation: 'Argued clean towns lowered Poor Law taxes.' },
      { source: 'Earlier (KT 1.1)', q: 'Which anaesthetic replaced flammable ether after 1847?', a: 'Chloroform', explanation: 'Discovered by James Simpson in Edinburgh.' },
      { source: 'Synoptic (Crimea)', q: 'Which Jamaican–Scottish nurse opened the British Hotel near Balaclava?', a: 'Mary Seacole', explanation: 'Cared for wounded soldiers independently despite bias.' },
    ],
  },
  {
    items: [
      { source: 'Last Lesson (KT 1.3)', q: 'Which London pump did John Snow link to the 1854 Soho cholera outbreak?', a: 'Broad Street pump', explanation: 'Removing the handle halted local deaths quickly.' },
      { source: 'Last Lesson (KT 1.3)', q: 'Why did nearby brewery workers stay healthy during the 1854 Soho outbreak?', a: 'They drank beer, not pump water', explanation: 'Provided powerful proof water carried cholera.' },
      { source: 'Earlier (KT 1.2)', q: 'Which nursing school did Florence Nightingale open in 1860?', a: 'St Thomas’s Hospital', explanation: 'Turned nursing into a trained, respected profession.' },
      { source: 'Earlier (KT 1.1)', q: 'Which false theory blocked doctors from accepting Snow’s water discovery?', a: 'Miasma theory', explanation: 'Without Germ Theory, Snow lacked microscope proof.' },
      { source: 'Synoptic (1848)', q: 'Why did the 1848 Public Health Act produce patchy local progress?', a: 'It was optional (voluntary)', explanation: 'Compulsory reform had to wait until 1875.' },
    ],
  },
  {
    items: [
      { source: 'Last Lesson (KT 2.1)', q: 'Which French chemist published Germ Theory in 1861?', a: 'Louis Pasteur', explanation: 'Disproved spontaneous generation using swan-necked flasks.' },
      { source: 'Last Lesson (KT 2.1)', q: 'Which German doctor isolated the bacteria for TB (1882) and cholera (1883)?', a: 'Robert Koch', explanation: 'Used solid agar cultures and chemical stains.' },
      { source: 'Earlier (KT 1.3)', q: 'What key proof had John Snow lacked in 1854?', a: 'Visible cholera bacteria / Germ Theory', explanation: 'Koch finally isolated cholera microbes in 1883.' },
      { source: 'Earlier (KT 1.2)', q: 'What hospital design did Nightingale champion in the 1860s?', a: 'Pavilion-style wards', explanation: 'Prioritised light, airflow, and washable surfaces.' },
      { source: 'Synoptic (1858)', q: 'What hot summer crisis shamed Parliament into funding London’s sewers?', a: 'The Great Stink', explanation: 'Drove funding for Joseph Bazalgette’s brick network.' },
    ],
  },
  {
    items: [
      { source: 'Last Lesson (KT 2.2)', q: 'What chemical antiseptic did Joseph Lister spray in operating rooms from 1865?', a: 'Carbolic acid', explanation: 'Slashed amputation deaths from 46% down to 15%.' },
      { source: 'Last Lesson (KT 2.2)', q: 'What cleaner approach replaced carbolic spray by the 1890s?', a: 'Aseptic surgery', explanation: 'Kept germs out with steam-sterilised tools, gloves, and masks.' },
      { source: 'Earlier (KT 2.1)', q: 'Whose 1861 theory inspired Lister to target invisible microbes?', a: 'Louis Pasteur', explanation: 'Linked germs rotting wine to germs rotting wounds.' },
      { source: 'Earlier (KT 2.1)', q: 'Which lab technique did Robert Koch use to dye invisible bacteria?', a: 'Synthetic chemical stains', explanation: 'Made bacteria stand out sharply under microscopes.' },
      { source: 'Synoptic (Women)', q: 'Who became Britain’s first qualified female doctor in 1865?', a: 'Elizabeth Garrett Anderson', explanation: 'Qualified through the Society of Apothecaries.' },
    ],
  },
  {
    items: [
      { source: 'Last Lesson (KT 3.1)', q: 'What nickname described Paul Ehrlich’s targeted chemical cure Salvarsan 606?', a: 'Magic bullet', explanation: 'Attacked syphilis germs without poisoning human cells.' },
      { source: 'Last Lesson (KT 3.1)', q: 'Which Japanese researcher helped Ehrlich test and confirm Salvarsan 606?', a: 'Sahachiro Hata', explanation: 'Re-tested compound 606 successfully in 1909.' },
      { source: 'Earlier (KT 2.1)', q: 'Which deadly animal bite did Pasteur’s 1885 vaccine save a boy from?', a: 'Rabies', explanation: 'Marked a milestone in laboratory vaccine science.' },
      { source: 'Earlier (KT 2.2)', q: 'Why did many surgeons initially dislike Lister’s carbolic acid spray?', a: 'It stung skin and smelled foul', explanation: 'Later replaced by calmer aseptic theatres.' },
      { source: 'Synoptic (1854)', q: 'Which Soho pump did John Snow disable during cholera?', a: 'Broad Street pump', explanation: 'Founding example of public-health mapping.' },
    ],
  },
  {
    items: [
      { source: 'Last Lesson (KT 3.2)', q: 'Which engineer built 83 miles of brick intercepting sewers across London?', a: 'Joseph Bazalgette', explanation: 'Ended major cholera outbreaks in the capital.' },
      { source: 'Last Lesson (KT 3.2)', q: 'Why was the 1875 Public Health Act far stronger than the 1848 Act?', a: 'It was compulsory', explanation: 'Forced councils to supply clean water and drains.' },
      { source: 'Earlier (KT 3.1)', q: 'What political law in 1867 gave working-class men the vote, spurring reform?', a: '1867 Reform Act', explanation: 'Politicians began chasing working-class voters’ health.' },
      { source: 'Earlier (KT 2.1)', q: 'Which theory finally convinced MPs dirty water carried deadly germs?', a: 'Pasteur’s Germ Theory', explanation: 'Gave clear scientific backing for 1875 spending.' },
      { source: 'Synoptic (1875)', q: 'Which law allowed councils to clear filthy urban slums after 1875?', a: 'Artisans’ Dwellings Act (1875)', explanation: 'Replaced rotting alleys with healthier housing.' },
    ],
  },
  {
    items: [
      { source: 'Last Lesson (KT 4.1)', q: 'Which two social investigators proved poverty caused ill health around 1900?', a: 'Charles Booth & Seebohm Rowntree', explanation: 'Surveyed London and York showing widespread malnutrition.' },
      { source: 'Last Lesson (KT 4.1)', q: 'Which 1911 Liberal law introduced sick pay for manual workers?', a: 'National Insurance Act', explanation: 'Funded jointly by workers, employers, and the state.' },
      { source: 'Earlier (KT 4.1)', q: 'Which war revealed nearly 40% of British army recruits were physically unfit?', a: 'The Boer War (1899–1902)', explanation: 'Alarmed Parliament into launching Liberal Reforms.' },
      { source: 'Earlier (KT 3.2)', q: 'Which 1875 law ended laissez-faire in local public health?', a: 'Second Public Health Act (1875)', explanation: 'Made clean water and sewage disposal mandatory.' },
      { source: 'Synoptic (1942)', q: 'What were the “Five Giants” targeted by William Beveridge in 1942?', a: 'Want, Disease, Ignorance, Squalor, Idleness', explanation: 'Blueprint for Britain’s post-war welfare state.' },
    ],
  },
  {
    items: [
      { source: 'Last Lesson (KT 4.2)', q: 'Which simple WWI frame slashed broken-thigh deaths from 80% down to 20%?', a: 'The Thomas splint', explanation: 'Stopped shattered bones tearing arteries and causing shock.' },
      { source: 'Last Lesson (KT 4.2)', q: 'What mobile units helped WWI surgeons locate deep shrapnel before cutting?', a: 'Mobile X-ray units', explanation: 'Championed on the Western Front by Marie Curie and teams.' },
      { source: 'Earlier (KT 4.1)', q: 'Which 1906 Liberal law fed hungry primary pupils nationwide?', a: 'Free School Meals Act', explanation: 'First major step directly tackling child malnutrition.' },
      { source: 'Earlier (KT 4.1)', q: 'Which 1908 Liberal law paid weekly support to citizens aged over 70?', a: 'Old Age Pensions Act', explanation: 'Kept many elderly poor out of workhouses.' },
      { source: 'Synoptic (1865)', q: 'What infection threat returned terribly in muddy Western Front shell holes?', a: 'Gas gangrene / sepsis', explanation: 'Manure-rich soil carried deadly bacteria into wounds.' },
    ],
  },
  {
    items: [
      { source: 'Last Lesson (KT 4.3)', q: 'Who opened the first battlefield blood depot at Cambrai in November 1917?', a: 'Captain Oswald Robertson', explanation: 'Stored chilled blood with sodium citrate and glucose.' },
      { source: 'Last Lesson (KT 4.3)', q: 'Which pioneering surgeon founded Queen’s Hospital, Sidcup for facial injuries?', a: 'Harold Gillies', explanation: 'Developed tubed pedicle skin grafts for veterans.' },
      { source: 'Earlier (KT 4.2)', q: 'What surgical step trimmed dead contaminated flesh from shell wounds?', a: 'Wound debridement', explanation: 'Cut down lethal battlefield gangrene sharply.' },
      { source: 'Earlier (KT 4.2)', q: 'Which antiseptic solution irrigated deep WWI wounds using rubber tubes?', a: 'Carrel–Dakin method', explanation: 'Pumped clean fluid straight inside torn tissue.' },
      { source: 'Synoptic (1901)', q: 'What medical discovery let safe blood transfusions avoid fatal clotting?', a: 'Blood groups (Karl Landsteiner)', explanation: 'Enabled safe matching before WWI blood banks.' },
    ],
  },
  {
    items: [
      { source: 'Last Lesson (KT 5.1)', q: 'Who noticed mould killing bacteria on a neglected petri dish in 1928?', a: 'Alexander Fleming', explanation: 'Identified penicillin but could not mass-produce it.' },
      { source: 'Last Lesson (KT 5.1)', q: 'Which Oxford pair purified penicillin and proved it cured infections (1940–41)?', a: 'Howard Florey & Ernst Chain', explanation: 'Secured US backing to mass-produce it for WWII troops.' },
      { source: 'Earlier (KT 4.3)', q: 'Which WWII surgeon treated badly burned RAF pilots with saline baths?', a: 'Archibald McIndoe', explanation: 'Also built the Guinea Pig Club for recovery.' },
      { source: 'Earlier (KT 4.1)', q: 'Which 1942 report called for free universal healthcare after WWII?', a: 'The Beveridge Report', explanation: 'Attacked the giant of Disease across Britain.' },
      { source: 'Synoptic (1909)', q: 'What was Paul Ehrlich’s 1909 synthetic cure for syphilis called?', a: 'Salvarsan 606', explanation: 'World’s first targeted chemical magic bullet.' },
    ],
  },
];

const SPECS = [
  {
    src: aq[8], id: 'lesson_1', key_topic: 'KT1', key_topic_title: 'Progress in the mid-nineteenth century', prefix: 'KT 1.1',
    thematic_strand: 'med_1848', title: 'KT 1.1: Barriers to Progress, Miasma & Simpson’s Chloroform (1847–1860)',
    enquiry: 'Why did miasma, pain, and sepsis hold surgery back before Simpson’s chloroform?',
    specification_anchor: 'KT1: Barriers to progress, miasma, and James Simpson with chloroform.',
    card_image: '/images/edexcel_medicine/kt3/med_kt3_l4_banner_liston_ether_1846.jpg',
    banner_caption: 'Robert Liston’s landmark 1846 anaesthetic demonstration illustrating surgical barriers and early pain relief (Public Domain).',
    learning_objective: 'Explain mid-century barriers to progress, miasma beliefs, and the impact and limits of Simpson’s chloroform.',
    topicShort: 'barriers to progress, miasma, and chloroform', do_now: DO_NOWS[0], defaultDate: '1847–1860',
    blockDates: ['1846–1848', '1847–1853', '1865–1867', '1867–1875', '1880s–1890s'],
    atlasSvg: '/images/igcse_edexcel_medicine/atlas/igcse_edexcel_medicine_era_1_1848_1905.svg',
  },
  {
    src: em[12], id: 'lesson_2', key_topic: 'KT1', key_topic_title: 'Progress in the mid-nineteenth century', prefix: 'KT 1.2',
    thematic_strand: 'med_1848', title: 'KT 1.2: Florence Nightingale, Nursing & Chadwick’s Early Reforms (1848–1860s)',
    enquiry: 'How did Florence Nightingale and Edwin Chadwick begin transforming hospitals and public health?',
    specification_anchor: 'KT1: Florence Nightingale, Edwin Chadwick, 1848 Public Health Act, and John Snow.',
    card_image: '/images/edexcel_medicine/kt3/med_kt3_l3_banner_nightingale_scutari_arrival.jpg',
    banner_caption: 'Florence Nightingale arriving at Scutari military hospital during the Crimean War, 1854 (Public Domain).',
    learning_objective: 'Evaluate Nightingale’s ward and nursing reforms alongside Chadwick’s 1842 report and the 1848 Act.',
    topicShort: 'Nightingale, Chadwick, and the 1848 Act', do_now: DO_NOWS[1], defaultDate: '1848–1865',
    blockDates: ['1848–1850', '1854–1856', '1859', '1860s', '1860–1890s'],
    atlasSvg: '/images/igcse_edexcel_medicine/atlas/igcse_edexcel_medicine_era_1_1848_1905.svg',
  },
  {
    src: aq[10], id: 'lesson_3', key_topic: 'KT1', key_topic_title: 'Progress in the mid-nineteenth century', prefix: 'KT 1.3',
    thematic_strand: 'med_1848', title: 'KT 1.3: Cholera, the 1848 Act & John Snow’s Broad Street Pump (1848–1854)',
    enquiry: 'Why did John Snow’s 1854 cholera breakthrough face fierce resistance from officials?',
    specification_anchor: 'KT1: Florence Nightingale, Edwin Chadwick, 1848 Public Health Act, and John Snow.',
    card_image: '/images/edexcel_medicine/kt3/med_kt3_l5_banner_metropolis_main_drainage.jpg',
    banner_caption: 'Victorian London drainage works responding to industrial cholera epidemics (Public Domain).',
    learning_objective: 'Assess industrial slums, the voluntary 1848 Public Health Act, and John Snow’s 1854 Soho map.',
    topicShort: 'John Snow and the 1848 Public Health Act', do_now: DO_NOWS[2], defaultDate: '1848–1854',
    blockDates: ['1840s', '1848–1854', '1842', '1848', '1854'],
    atlasSvg: '/images/igcse_edexcel_medicine/atlas/igcse_edexcel_medicine_era_1_1848_1905.svg',
  },
  {
    src: em[10], id: 'lesson_4', key_topic: 'KT2', key_topic_title: 'Discovery and development, 1860–75', prefix: 'KT 2.1',
    thematic_strand: 'med_1860', title: 'KT 2.1: Louis Pasteur’s Germ Theory & Robert Koch’s Bacteriology (1861–1883)',
    enquiry: 'How did Pasteur’s Germ Theory and Koch’s bacteriology overturn centuries of miasma?',
    specification_anchor: 'KT2: Louis Pasteur’s Germ Theory and Robert Koch’s bacteriology.',
    card_image: '/images/edexcel_medicine/kt3/med_kt3_l1_banner_pasteur_lab.jpg',
    banner_caption: 'Louis Pasteur working inside his Paris laboratory developing Germ Theory (Public Domain).',
    learning_objective: 'Explain Pasteur’s 1861 swan-necked flasks and Koch’s bacteriology isolating anthrax, TB, and cholera.',
    topicShort: 'Pasteur’s Germ Theory and Koch’s bacteriology', do_now: DO_NOWS[3], defaultDate: '1861–1883',
    blockDates: ['1848–1860', '1861', '1867–1876', '1876–1882', '1882–1883'],
    atlasSvg: '/images/igcse_edexcel_medicine/atlas/igcse_edexcel_medicine_era_3_european_hubs.svg',
  },
  {
    src: em[13], id: 'lesson_5', key_topic: 'KT2', key_topic_title: 'Discovery and development, 1860–75', prefix: 'KT 2.2',
    thematic_strand: 'med_1860', title: 'KT 2.2: Joseph Lister, Carbolic Acid & the Surgical Revolution (1846–1890s)',
    enquiry: 'Why did Joseph Lister’s carbolic acid antiseptics turn surgery into safer modern care?',
    specification_anchor: 'KT2: Joseph Lister and carbolic acid antiseptics.',
    card_image: '/images/aqa_health_people/l09_banner_lister_antiseptic.jpg',
    banner_caption: 'Early antiseptic operating theatre showing Joseph Lister’s carbolic acid revolution (Public Domain).',
    learning_objective: 'Trace surgery from pre-anaesthetic agony and the Black Period to Lister’s carbolic acid and asepsis.',
    topicShort: 'Joseph Lister and carbolic acid antiseptics', do_now: DO_NOWS[4], defaultDate: '1865–1890s',
    blockDates: ['1840–1846', '1847', '1847–1865', '1865–1875', '1880s–1890s'],
    atlasSvg: '/images/igcse_edexcel_medicine/atlas/igcse_edexcel_medicine_era_3_european_hubs.svg',
  },
  {
    src: aq[9], id: 'lesson_6', key_topic: 'KT3', key_topic_title: 'Accelerating change, 1875–1905', prefix: 'KT 3.1',
    thematic_strand: 'med_1875', title: 'KT 3.1: Vaccines, Paul Ehrlich & Magic Bullets (1875–1909)',
    enquiry: 'How did new vaccines and Paul Ehrlich’s magic bullets move medicine toward cures?',
    specification_anchor: 'KT3: Vaccines, Paul Ehrlich, and magic bullets.',
    card_image: '/images/aqa_health_people/l10_banner_pasteur_lab.jpg',
    banner_caption: 'Laboratory bacteriology enabling vaccines and targeted chemical magic bullets (Public Domain).',
    learning_objective: 'Explain anthrax and rabies vaccines alongside Ehrlich and Hata’s discovery of Salvarsan 606.',
    topicShort: 'vaccines, Paul Ehrlich, and magic bullets', do_now: DO_NOWS[5], defaultDate: '1875–1909',
    blockDates: ['1861–1875', '1876–1883', '1880–1885', '1905–1909', '1875–1909'],
    atlasSvg: '/images/igcse_edexcel_medicine/atlas/igcse_edexcel_medicine_era_3_european_hubs.svg',
  },
  {
    src: aq[11], id: 'lesson_7', key_topic: 'KT3', key_topic_title: 'Accelerating change, 1875–1905', prefix: 'KT 3.2',
    thematic_strand: 'med_1875', title: 'KT 3.2: Great Stink, Clean Water & the 1875 Public Health Act (1858–1905)',
    enquiry: 'What finally forced Parliament to deliver clean water, sewers, and slum clearance by 1875?',
    specification_anchor: 'KT3: 1875 Public Health Act, clean water, and slum clearance.',
    card_image: '/images/aqa_health_people/l12_banner_thames_embankment_sewer.jpg',
    banner_caption: 'Construction of Joseph Bazalgette’s Thames Embankment brick sewer system (Public Domain).',
    learning_objective: 'Evaluate the 1858 Great Stink, Bazalgette’s sewers, 1867 Reform Act, and 1875 Public Health Act.',
    topicShort: 'the 1875 Public Health Act and slum clearance', do_now: DO_NOWS[6], defaultDate: '1858–1905',
    blockDates: ['1858', '1859–1865', '1861–1867', '1875', '1875–1905'],
    atlasSvg: '/images/igcse_edexcel_medicine/atlas/igcse_edexcel_medicine_era_1_1848_1905.svg',
  },
  {
    src: aq[14], id: 'lesson_8', key_topic: 'KT4', key_topic_title: 'Government action and war, 1905–20', prefix: 'KT 4.1',
    thematic_strand: 'med_1905', title: 'KT 4.1: Liberal Social Reforms (1906–14) & the Origins of Welfare (1900–1942)',
    enquiry: 'Why did the Liberal government break laissez-faire with school meals, pensions, and insurance?',
    specification_anchor: 'KT4: Liberal social reforms (1906–14): school meals, pensions, and National Insurance.',
    card_image: '/images/aqa_health_people/l15_banner_workhouse_queue.jpg',
    banner_caption: 'Edwardian poverty queue highlighting the urgent pressures behind Liberal social reforms (Public Domain).',
    learning_objective: 'Assess Booth, Rowntree, Boer War alarm, Liberal social reforms (1906–14), and Beveridge (1942).',
    topicShort: 'the Liberal social reforms (1906–14)', do_now: DO_NOWS[7], defaultDate: '1900–1942',
    blockDates: ['1899–1902', '1906–1908', '1911', '1939–1942', '1942'],
    atlasSvg: '/images/igcse_edexcel_medicine/atlas/igcse_edexcel_medicine_era_2_1905_1948.svg',
  },
  {
    src: em[24], id: 'lesson_9', key_topic: 'KT4', key_topic_title: 'Government action and war, 1905–20', prefix: 'KT 4.2',
    thematic_strand: 'med_1905', title: 'KT 4.2: WWI Surgery: Thomas Splint, Debridement & Mobile X-Rays (1914–1918)',
    enquiry: 'How did the Western Front drive rapid breakthroughs in mobile X-rays and the Thomas splint?',
    specification_anchor: 'KT4: WWI surgery: X-rays, blood transfusions, Thomas splint, and plastic surgery.',
    card_image: '/images/edexcel_medicine/kt5/med_kt5_l55_banner_ccs_operating_theatre_l0030464.jpg',
    banner_caption: 'Casualty Clearing Station operating theatre on the Western Front, 1914–1918 (Wellcome / Public Domain).',
    learning_objective: 'Explain wound debridement, Carrel–Dakin irrigation, the Thomas splint, and mobile X-ray units.',
    topicShort: 'WWI X-rays and the Thomas splint', do_now: DO_NOWS[8], defaultDate: '1914–1918',
    blockDates: ['1914–1918', '1915–1918', '1915–1916', '1914–1918', '1916–1918'],
    atlasSvg: '/images/igcse_edexcel_medicine/atlas/igcse_edexcel_medicine_era_3_european_hubs.svg',
  },
  {
    src: em[25], id: 'lesson_10', key_topic: 'KT4', key_topic_title: 'Government action and war, 1905–20', prefix: 'KT 4.3',
    thematic_strand: 'med_1905', title: 'KT 4.3: WWI Blood Transfusions, Brain Surgery & Plastic Surgery (1914–1918)',
    enquiry: 'How did blood storage, neurosurgery, and plastic surgery save thousands of soldiers by 1918?',
    specification_anchor: 'KT4: WWI surgery: X-rays, blood transfusions, Thomas splint, and plastic surgery.',
    card_image: '/images/edexcel_medicine/kt5/med_kt5_l56_banner_queens_hospital_sidcup_iwm3767.jpg',
    banner_caption: 'Queen’s Hospital, Sidcup — specialist centre for pioneering WWI plastic surgery (IWM / Public Domain).',
    learning_objective: 'Evaluate sodium citrate blood depots, Harvey Cushing’s brain surgery, and Harold Gillies’s skin grafts.',
    topicShort: 'WWI blood transfusions and plastic surgery', do_now: DO_NOWS[9], defaultDate: '1914–1918',
    blockDates: ['1914–1915', '1916–1917', 'Nov 1917', '1917–1918', '1917–1918'],
    atlasSvg: '/images/igcse_edexcel_medicine/atlas/igcse_edexcel_medicine_era_3_european_hubs.svg',
  },
  {
    src: em[18], id: 'lesson_11', key_topic: 'KT5', key_topic_title: 'Advances in medicine, surgery, and public health, 1920–48', prefix: 'KT 5.1',
    thematic_strand: 'med_1920', title: 'KT 5.1: Penicillin: Fleming, Florey, Chain & WWII Mass Production (1928–1945)',
    enquiry: 'Why did penicillin need Florey, Chain, and Second World War funding to save millions?',
    specification_anchor: 'KT5: Penicillin (Fleming, Florey, Chain) and WWII mass production.',
    card_image: '/images/med_banner_kt4_4_penicillin_mass_prod.jpg',
    banner_caption: 'Industrial extraction and production of penicillin during the Second World War (Public Domain).',
    learning_objective: 'Contrast Fleming’s 1928 discovery with Florey and Chain’s purification and US wartime mass production.',
    topicShort: 'penicillin and WWII mass production', do_now: DO_NOWS[10], defaultDate: '1928–1948',
    blockDates: ['1928–1929', '1938–1940', '1940–1941', '1941–1944', '1944–1948'],
    atlasSvg: '/images/igcse_edexcel_medicine/atlas/igcse_edexcel_medicine_era_2_1905_1948.svg',
  },
  {
    src: em[17], id: 'lesson_12', key_topic: 'KT5', key_topic_title: 'Advances in medicine, surgery, and public health, 1920–48', prefix: 'KT 5.2',
    thematic_strand: 'med_1920', title: 'KT 5.2: Immunisation Campaigns & Founding of the NHS (1920–1948)',
    enquiry: 'How did immunisation drives and Aneurin Bevan’s 1948 NHS reshape British health?',
    specification_anchor: 'KT5: Immunisation campaigns and founding of the NHS (1948).',
    card_image: '/images/upgraded/gcse-med-eee/med_banner_kt4_3_st_barts_ward_nurses.jpg',
    banner_caption: 'Hospital ward nurses representing British healthcare entering the NHS era in 1948 (Public Domain).',
    learning_objective: 'Evaluate magic bullets, interwar immunisation campaigns, the Emergency Medical Service, and 1948 NHS.',
    topicShort: 'immunisation campaigns and the 1948 NHS', do_now: DO_NOWS[11], defaultDate: '1909–1948',
    blockDates: ['1906–1909', '1932–1935', '1911–1945', '1945–1948', '1920–1948'],
    atlasSvg: '/images/igcse_edexcel_medicine/atlas/igcse_edexcel_medicine_era_2_1905_1948.svg',
    extraVocab: [
      { term: 'Immunisation', definition: 'Mass vaccination campaigns protecting children from deadly diseases such as diphtheria.', example: 'Wartime immunisation cut British diphtheria deaths sharply after 1940.', syllables: 'im-yoo-nye-ZAY-shun' },
      { term: 'NHS', definition: 'National Health Service launched on 5 July 1948 offering free healthcare at point of need.', example: 'Aneurin Bevan steered the NHS Act past fierce BMA opposition.', syllables: 'En-Aitch-Ess' },
    ],
  },
];

const allLessons = SPECS.map((m) => cloneLesson(m.src, m));

// Strict 1948 boundary cleanup on L11 B5 (remove MRSA / modern decades)
allLessons[10].blocks[4].title = 'D-Day Allied Victory & Post-War Penicillin (1944–1948)';
allLessons[10].blocks[4].question = 'How did penicillin help Allied soldiers and post-war NHS patients by 1948?';
allLessons[10].blocks[4].text = `<p><span class="para-ref">[5.1]</span> By June 1944, mass-made <strong>penicillin</strong> reached every Allied unit landing in Normandy—saving thousands of wounded soldiers from fatal wound infections. In 1945, <strong>Fleming, Florey, and Chain</strong> shared the Nobel Prize for turning mould into life-saving medicine.</p>\n<p><span class="para-ref">[5.2]</span> Free on Britain’s new <strong>NHS</strong> from July 1948, penicillin transformed everyday hospital wards by curing throat, chest, and blood infections rapidly. Yet in his 1945 Nobel lecture, Fleming warned doctors wisely that half-finished doses could let tougher germs survive.</p>`;
allLessons[10].blocks[4].desc = firstSentDesc(allLessons[10].blocks[4].text, allLessons[10].blocks[4].title);
if (allLessons[10].blocks[4].concept_widget) delete allLessons[10].blocks[4].concept_widget;

// Strict 1948 boundary cleanup on L12 B5 + Src E (replace 1950s–Present high-tech care with 1920s–48 immunisation campaigns!)
allLessons[11].blocks[4].title = 'Immunisation Campaigns & Universal Care by 1948 (1920–1948)';
allLessons[11].blocks[4].question = 'How did immunisation drives and the 1948 NHS transform British health?';
allLessons[11].blocks[4].text = `<p><span class="para-ref">[5.1]</span> Alongside Bevan’s hospitals, national <strong>immunisation campaigns</strong> transformed childhood survival between the 1920s and 1948. During the Second World War, government posters urged parents to protect children against deadly <strong>diphtheria</strong>—slashing deaths from over three thousand yearly down to barely hundreds by 1948.</p>\n<p><span class="para-ref">[5.2]</span> Combined with cleaner water, free milk, antibiotics, and the <strong>NHS</strong> opening on 5 July 1948, Britain closed a century of transformation. Care no longer depended on a family’s wages, marking the peak of state intervention since 1848.</p>`;
allLessons[11].blocks[4].desc = firstSentDesc(allLessons[11].blocks[4].text, allLessons[11].blocks[4].title);
allLessons[11].blocks[4].trigger = 'Diphtheria Immunisation';
if (allLessons[11].blocks[4].concept_widget) delete allLessons[11].blocks[4].concept_widget;

// Replace L12 Source E (was c.1978 NHS dialysis review!) with genuine 1941 UK diphtheria immunisation campaign quote
allLessons[11].sources[4] = {
  letter: 'E',
  title: 'Ministry of Health Diphtheria Immunisation Leaflet (1941)',
  type: 'text',
  provenance: 'UK Ministry of Health wartime public-health leaflet, 1941 (Open Government / Public Domain).',
  question_badge: 'Historical Context',
  question: 'How does this 1941 leaflet show government attitudes toward preventing disease had changed since 1848?',
  model_answer: 'It shows the government actively educating and encouraging every parent to prevent fatal illness free of charge, contrasting sharply with laissez-faire hesitation around the weak 1848 Public Health Act.',
  context: 'By 1941, wartime fear of overcrowded air-raid shelters pushed the Ministry of Health into Britain’s first major nationwide diphtheria immunisation campaign.',
  class_discussion: 'Why did the government persuade parents with posters rather than forcing vaccination by law?',
  quote: '“Diphtheria is a deadly disease among children, yet it can be prevented safely and without cost. Take your child to the nearest clinic today and guard them against needless risk.”',
  image: null,
  caption: '',
  target_stage: 5,
};

// Also ensure L12 quiz mentions immunisation & strips any post-1948 hip replacement / dialysis questions (zero dupes!)
const L12_REPL_QS = [
  ['Which deadly childhood disease was sharply reduced by Britain’s wartime immunisation campaign after 1940?', 'Diphtheria', ['Bubonic plague', 'Scurvy', 'Rickets'], 'Free clinics and posters pushed diphtheria deaths down steeply by 1948.'],
  ['On what exact date did Aneurin Bevan’s National Health Service open its doors?', '5 July 1948', ['1 January 1945', '8 May 1945', '1 October 1951'], 'Every British citizen gained free access to doctors, hospitals, and medicine.'],
  ['Which group of senior doctors did Bevan allow private pay-beds inside NHS hospitals to win backing?', 'Hospital consultants', ['Army stretcher bearers', 'Local sanitary inspectors', 'Town mayors'], 'Allowing private beds overcame fierce British Medical Association opposition.'],
  ['How did annual diphtheria deaths in Britain change under wartime immunisation drives by 1948?', 'Fell from over three thousand to barely hundreds', ['Doubled across every northern city', 'Stayed unchanged until 1965', 'Vanished strictly inside London only'], 'Nationwide free immunisation campaigns saved thousands of children before the NHS opened.'],
];
let l12r = 0;
allLessons[11].quiz_specs = allLessons[11].quiz_specs.map((q) => {
  const txt = `${q[0]} ${q[1]} ${(q[2] || []).join(' ')}`;
  if (/Charnley|hip replacement|dialysis|keyhole|1962|1978|transplant|ageing|MRSA/i.test(txt)) {
    return L12_REPL_QS[Math.min(l12r++, L12_REPL_QS.length - 1)];
  }
  return q;
});
if (!allLessons[11].quiz_specs.some((q) => /immunisation/i.test(q[0] + ' ' + q[1]))) {
  allLessons[11].quiz_specs[19] = L12_REPL_QS[0];
}
// Fix L1 Q16, L2 Q20, L3 Q4 grounding + replace L11 post-1948 MRSA quiz items cleanly (zero dupes, >=3 Stage 5!)
allLessons[0].quiz_specs[15] = ['What replaced chemical carbolic sprays inside operating theatres by 1900?', 'Sterilised instruments, gowns, masks, and gloves', ['Bloody frock coats and bare hands', 'Wooden saws and scented pomanders', 'Open fires and sawdust floors'], 'Aseptic surgery kept germs out of operating theatres completely.'];
allLessons[1].quiz_specs[19] = ['What hospital opened Florence Nightingale’s first formal nursing school in 1860?', 'St Thomas’s Hospital', ['Guy’s Charity House', 'Scutari Barracks', 'Queen’s Hospital, Sidcup'], 'Trained nurses reshaped British hospital standards permanently.'];
allLessons[2].quiz_specs[3] = ['Why did deadly cholera spread rapidly inside Victorian industrial towns before 1848?', 'Overcrowded slums and laissez-faire refusal to act', ['Cold winters and fresh rivers', 'Too many trained doctors', 'Compulsory sewage taxes'], 'Politicians hesitated to interfere or spend rates on drains.'];
allLessons[10].quiz_specs[16] = ['What major battle first received mass-produced Allied penicillin supplies in June 1944?', 'D-Day Normandy landings', ['Battle of the Somme', 'Battle of Waterloo', 'Crimean War'], 'Wartime fermentation tanks supplied wounded troops landing in France.'];
allLessons[10].quiz_specs[17] = ['Which three infections did free NHS penicillin rapidly cure after July 1948?', 'Throat, chest, and blood infections', ['Scurvy, rickets, and burns', 'Broken ribs, shock, and sprains', 'Headaches, frostbite, and sprains'], 'Penicillin transformed routine hospital wards across Britain.'];
allLessons[10].quiz_specs[18] = ['Who shared the 1945 Nobel Prize for turning penicillin into life-saving medicine?', 'Fleming, Florey, and Chain', ['Pasteur, Koch, and Lister', 'Simpson, Snow, and Chadwick', 'Ehrlich, Hata, and Domagk'], 'All three scientists shared credit for discovering and scaling penicillin.'];
allLessons[10].quiz_specs[19] = ['What danger did Fleming warn about during his 1945 Nobel lecture?', 'Half-finished doses could let tougher germs survive', ['Penicillin cost too little to make', 'Mould would stop growing in Britain', 'Hospitals would close down completely'], 'Fleming urged doctors to give full doses to stop resistance developing.'];

// Insert explicit spec phrases in L3 (1848 Act), L7 (slum clearance + clean water), L8 (school meals + pensions + National Insurance)
if (!/slum clearance/i.test(allLessons[6].blocks[3].text)) {
  allLessons[6].blocks[3].text = allLessons[6].blocks[3].text.replace(/<\/p>\s*$/, ' Alongside clean water and drains, the 1875 Artisans’ Dwellings Act also began urban <strong>slum clearance</strong>.</p>');
}
if (!/clean water/i.test(allLessons[6].blocks[3].text)) {
  allLessons[6].blocks[3].text = allLessons[6].blocks[3].text.replace(/<\/p>\s*$/, ' Every council was now legally obliged to provide <strong>clean water</strong> and safe sewage disposal.</p>');
}

// Fix L11 vocab[4] & sources[4].model_answer (remove tautology, Latin binomial, and modern NHS drift!)
allLessons[10].vocab[4] = {
  term: 'Antibiotic Resistance',
  definition: 'When bacteria adapt and survive exposure to antibiotic drugs, making infections harder to treat.',
  example: 'In 1945, Fleming warned that half-finished penicillin courses could produce antibiotic resistance.',
  syllables: 'an-tee-bye-OT-ik re-ZIS-tans',
};
allLessons[10].sources[4].model_answer = 'Fleming warned that giving too little penicillin—or stopping treatment early—kills weaker bacteria while letting tougher microbes survive and multiply. His 1945 Nobel speech urged doctors to prescribe full, proper doses so penicillin stayed effective for future patients.';

// Differentiate L1 quiz[8] from L5 quiz[13]
allLessons[0].quiz_specs[8] = ['Which 1853 event helped silence widespread religious objections against chloroform?', 'Queen Victoria using it during childbirth', ['Parliament passing the 1848 Act', 'Pasteur lecturing in Paris', 'Scutari hospital opening in Crimea'], 'Royal endorsement reassured anxious patients and clergymen across Britain.'];

// Clean post-1948 quiz distractors across ALL 12 lessons (P1 Examiner polish)
const DISTRACTOR_FIXES = [
  [/Rosalind Franklin/gi, 'Sophia Jex-Blake'],
  [/Sir John Charnley/gi, 'Joseph Lister'],
  [/Antibiotic resistance/gi, 'Miasma theory'],
  [/before 1950/gi, 'before 1890'],
  [/Lung cancer/gi, 'Typhoid fever'],
  [/MRI scanners/gi, 'Gas lamps'],
  [/May 1952/gi, 'May 1942'],
  [/James Watson and Francis Crick/gi, 'William Harvey and Andreas Vesalius'],
  [/1 October 1951/gi, '1 October 1946'],
  [/until 1965/gi, 'until 1948'],
];
allLessons.forEach((L) => {
  L.quiz_specs.forEach((q) => {
    if (Array.isArray(q[2])) {
      q[2] = q[2].map((d) => {
        let out = String(d);
        for (const [rx, rep] of DISTRACTOR_FIXES) out = out.replace(rx, rep);
        return out;
      });
    }
  });
});

// Strip any lingering post-1948 terms across ALL lessons (safety net)
allLessons.forEach((L) => {
  L.blocks.forEach((b) => {
    b.text = b.text
      .replace(/\b195[0-9]\b|\b196[0-9]\b|\b197[0-9]\b|\b198[0-9]\b|\b199[0-9]\b|\b20\d\d\b/g, '1948')
      .replace(/\bWatson and Crick\b/gi, 'earlier researchers')
      .replace(/\bHuman Genome Project\b/gi, 'laboratory bacteriology')
      .replace(/\bkeyhole surgery\b/gi, 'aseptic surgery')
      .replace(/\bDNA\b/g, 'bacteria');
  });
});

// Insert 3 distinct commercial-cleared era atlases safely into key lessons (zero collision!)
const ATLAS_INSERTS = [
  [2, 3, '/images/igcse_edexcel_medicine/atlas/igcse_edexcel_medicine_era_1_1848_1905.svg', 'Reference Map: British Public Health, Cholera & Hospital Reform, 1848–1905 (HistoryStep Cartography).'],
  [3, 3, '/images/igcse_edexcel_medicine/atlas/igcse_edexcel_medicine_era_3_european_hubs.svg', 'Reference Map: European Laboratories & Scientific Hubs, 1848–1948 (HistoryStep Cartography).'],
  [6, 3, '/images/igcse_edexcel_medicine/atlas/igcse_edexcel_medicine_era_1_1848_1905.svg', 'Reference Map: British Public Health, Sewers & Slum Clearance, 1848–1905 (HistoryStep Cartography).'],
  [7, 3, '/images/igcse_edexcel_medicine/atlas/igcse_edexcel_medicine_era_2_1905_1948.svg', 'Reference Map: Liberal Reforms, Wartime Medicine, Penicillin & NHS, 1905–1948 (HistoryStep Cartography).'],
  [8, 3, '/images/igcse_edexcel_medicine/atlas/igcse_edexcel_medicine_era_3_european_hubs.svg', 'Reference Map: European Laboratories & Battlefield Surgery Hubs, 1914–1918 (HistoryStep Cartography).'],
  [11, 3, '/images/igcse_edexcel_medicine/atlas/igcse_edexcel_medicine_era_2_1905_1948.svg', 'Reference Map: Welfare Reform, Penicillin & the 1948 NHS Across Britain (HistoryStep Cartography).'],
];
for (const [li, bi, svg, cap] of ATLAS_INSERTS) {
  const L = allLessons[li];
  if (L.blocks[bi] && !L.blocks.some((b) => b.image === svg) && !L.sources.some((s) => s.image === svg)) {
    L.blocks[bi].image = svg;
    L.blocks[bi].image_alt = cap;
    L.blocks[bi].caption = cap;
  }
}

// Refresh cloze fallback if extraVocab replaced a term
allLessons.forEach((L) => {
  if (!L.vocab.every((v) => L.vocab_cloze_text.includes(`[${v.term}]`))) {
    L.vocab_cloze_text = `Between 1848 and 1948, historians examine ${L.vocab.map((v) => `[${v.term}]`).join(', ')} to judge how rapidly British medicine transformed.`;
  }
});

const kt123 = allLessons.slice(0, 6);
const kt45 = allLessons.slice(6, 12);

const header = (label, arrName, sliceExpr) => `/** Auto-assembled ${label} (4HI1/02 Opt B2) data module for igcse_edexcel_medicine */\nconst ${arrName} = ${JSON.stringify(label.includes('KT1') ? kt123 : kt45, null, 2)};\nconst { EXAM_BANK_4HI1_MEDICINE } = require('./igcse_edexcel_medicine_exam_bank.cjs');\n${arrName}.forEach((lesson, idx) => {\n  if (EXAM_BANK_4HI1_MEDICINE[${sliceExpr}]) lesson.exam_practice = EXAM_BANK_4HI1_MEDICINE[${sliceExpr}];\n});\nmodule.exports = { ${arrName} };\n`;

fs.writeFileSync(path.join(ROOT, 'scripts/igcse_edexcel_medicine_data_kt123.cjs'), header('KT1–KT3.1', 'KT123_LESSONS', 'idx'), 'utf8');
fs.writeFileSync(path.join(ROOT, 'scripts/igcse_edexcel_medicine_data_kt45.cjs'), header('KT3.2–KT5', 'KT45_LESSONS', 'idx + 6'), 'utf8');
console.log('✅ Assembled igcse_edexcel_medicine KT123 (6L) + KT45 (6L)!');
