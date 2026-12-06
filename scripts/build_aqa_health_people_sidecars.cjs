/**
 * Deterministic Sidecar & Engine Bank Compiler for `aqa_health_people` (AQA 8145/2A/A)
 * Britain: Health and the People, c1000 to the Present Day
 *
 * Writes ONLY `aqa_health_people`-scoped files:
 *  1. data/timelines/aqa_health_people.json (+ public/data/timelines/...) — 28 curated milestones w/ AQA 7-factor tags & Q3 bridges
 *  2. data/stage_answers/aqa_health_people.json (+ public/data/stage_answers/...) — 80 Spotlight stage answers
 *  3. data/mindmaps/aqa_health_people.json (+ public/data/mindmaps/...) — v9-5ring-twigs 100% Spec Word-Locked
 *  4. data/spec_trees/aqa_health_people.json (+ public/data/spec_trees/...)
 *  5. data/glossary/aqa_health_people.json (+ public/data/glossary/...)
 *  6. data/teacher_guidance/aqa_health_people.json (+ public/data/teacher_guidance/...)
 *  7. src/engine/arena_corners/aqa_health_people.js
 *  8. src/engine/arena_standoffs/aqa_health_people.js
 *  9. src/engine/mock_exam_bank_aqa_health_people.js
 */
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const ROOT = path.resolve(__dirname, '..');
const UNIT_ID = 'aqa_health_people';

const unitData = JSON.parse(fs.readFileSync(path.join(ROOT, 'data', `${UNIT_ID}.json`), 'utf8'));
const specData = JSON.parse(
  fs.readFileSync(path.join(ROOT, 'public', 'data', 'specifications', 'aqa_8145_health_people.json'), 'utf8'),
);

function cleanSpecText(s) {
  return String(s || '')
    .replace(/^\d+\.\s*/, '')
    .trim();
}

function stripHtmlNormalized(html) {
  return String(html || '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\*\*([^*]+)\*\*/g, '$1')
    .replace(/\s+/g, ' ')
    .trim();
}

function stripProseRefs(html) {
  return stripHtmlNormalized(html).replace(/\[\d+\.\d+\]\s*/g, '').trim();
}

function getStageLevel4(lesson, stageIdx) {
  return (
    lesson?.workbook_stages?.[stageIdx]?.level_4 ||
    lesson?.causal_domino_spine?.stages?.[stageIdx]?.summary ||
    lesson?.narrative_blocks?.[stageIdx]?.level_4 ||
    stripProseRefs(lesson?.narrative_blocks?.[stageIdx]?.text || '').split(/(?<=[.!?])\s+/).slice(0, 2).join(' ')
  );
}

function stripParens(str) {
  return String(str || '')
    .replace(/\s*\([^)]*\)/g, '')
    .replace(/[()]/g, '')
    .replace(/\s{2,}/g, ' ')
    .replace(/\s+([,.;:!?])/g, '$1')
    .trim();
}

function capWords(str, maxW = 19) {
  const words = stripParens(str).split(/\s+/).filter(Boolean);
  if (words.length <= maxW) return words.join(' ').replace(/[,;:\-–—]+$/, '');
  return words.slice(0, maxW).join(' ').replace(/[,;:\-–—]+$/, '');
}

function computeHash(text) {
  return crypto
    .createHash('sha1')
    .update(stripHtmlNormalized(text).toLowerCase(), 'utf8')
    .digest('hex')
    .slice(0, 10);
}

function quickFingerprint(text) {
  const s = stripHtmlNormalized(text).toLowerCase();
  let h = 5381;
  for (let i = 0; i < s.length; i++) {
    h = ((h << 5) + h + s.charCodeAt(i)) >>> 0;
  }
  return h.toString(16).padStart(8, '0');
}

function writeDualJson(relSubdir, obj) {
  const str = JSON.stringify(obj, null, 2) + '\n';
  const pData = path.join(ROOT, 'data', relSubdir, `${UNIT_ID}.json`);
  const pPub = path.join(ROOT, 'public', 'data', relSubdir, `${UNIT_ID}.json`);
  fs.mkdirSync(path.dirname(pData), { recursive: true });
  fs.mkdirSync(path.dirname(pPub), { recursive: true });
  fs.writeFileSync(pData, str, 'utf8');
  fs.writeFileSync(pPub, str, 'utf8');
}

// ============================================================================
// 1. LIVING TIMELINE (28 Curated Milestones across 4 Eras & 4 Thematic Streams)
// ============================================================================
const ERA_MAPS = {
  kt1: {
    url: '/images/aqa_health_people/atlas/aqa_health_people_era_1_medieval.svg',
    caption: 'Reference Map: Medieval British Medicine & Public Health — Canterbury, St Bartholomew’s, St Leonard’s, Melcombe Regis, Oxford & Newark (c1000–c1500).',
  },
  kt2: {
    url: '/images/aqa_health_people/atlas/aqa_health_people_era_2_renaissance.svg',
    caption: 'Reference Map: Renaissance & Enlightenment Medicine — London (Harvey, 1665 Plague, Guy’s, Coram, Hunter), Edinburgh & Berkeley (c1500–c1800).',
  },
  kt3: {
    url: '/images/aqa_health_people/atlas/aqa_health_people_era_3_nineteenth.svg',
    caption: 'Reference Map: Nineteenth-Century Medical & Sanitary Revolution — Sunderland (1831 Cholera), Manchester, Edinburgh (Simpson), Glasgow (Lister), Soho & Crossness (c1800–c1900).',
  },
  kt4: {
    url: '/images/aqa_health_people/atlas/aqa_health_people_era_4_modern.svg',
    caption: 'Reference Map: Modern Medicine & the NHS — York (Rowntree), St Mary’s & Oxford (Penicillin), Sidcup & East Grinstead (Plastic Surgery), Cambridge (DNA) & Park Hospital Manchester (1948 NHS).',
  },
};

const RAW_MILESTONES = [
  // PART 1 (KT1): Medicine Stands Still, c1000–c1500 (7 milestones)
  {
    era: 'kt1', stream: 'disease_infection', date: 'c1000–1500', shortDate: 'c1000',
    shortTitle: 'Four Humours & Church',
    title: 'Supernatural Faith, Hippocrates’s Four Humours & Galenic Authority',
    specTag: 'Part 1.1 • Superstition & Religion', lessonIndex: 0, stageNum: 3,
    factorTags: ['Superstition & Religion', 'Communication'],
    q3Compare: 'Compare medieval Galenic continuity with Vesalius (1543) & Harvey (1628) challenging Galen.',
    catalyst: 'The medieval Christian Church taught that God sent sickness for sin and endorsed Galen’s belief in one Creator.',
    turningPoint: 'Universities like Oxford taught Hippocrates’s Four Humours, Galen’s Theory of Opposites, astrology, and urine charts unchallenged.',
    impact: 'Bloodletting, purging, and miasma fears dominated British medicine for five centuries while discouraging experiments.',
    bridgeToNext: 'Meanwhile, Islamic scholars preserved and advanced Greek medicine across Baghdad and Córdoba.',
    keyAgents: ['Hippocrates & Galen', 'Christian Church', 'University Physicians'],
    vocabIdx: [0, 1, 2],
  },
  {
    era: 'kt1', stream: 'individuals_institutions', date: 'c865–1250', shortDate: 'c1025',
    shortTitle: 'Islamic Medicine & Surgery',
    title: 'Rhazes, Avicenna’s Canon & Abulcasis’s 200 Surgical Tools',
    specTag: 'Part 1.2 • Religion & Communication', lessonIndex: 1, stageNum: 1,
    factorTags: ['Superstition & Religion', 'Communication', 'Role of the Individual'],
    q3Compare: 'Compare Islamic bimaristan bedside training with 18th-century voluntary teaching hospitals.',
    catalyst: 'Islamic teachings encouraged charity, public bimaristan hospitals, and preserving ancient Greek texts.',
    turningPoint: 'Rhazes separated smallpox from measles, Avicenna wrote the million-word Canon of Medicine, and Abulcasis designed 200 tools and catgut stitches.',
    impact: 'Trade and the Crusades carried Latin translations straight into Oxford and Cambridge medical curricula.',
    bridgeToNext: 'In Britain, practical surgery fell to apprentice-trained barber-surgeons and battlefield pioneers.',
    keyAgents: ['Rhazes (Al-Razi)', 'Avicenna (Ibn Sina)', 'Abulcasis (Al-Zahrawi)'],
    vocabIdx: [0, 1, 2],
  },
  {
    era: 'kt1', stream: 'surgery_anatomy', date: '1307–1392', shortDate: '1376',
    shortTitle: 'John of Arderne’s Practica',
    title: 'Medieval Barber-Surgeons, Wound Men & John of Arderne',
    specTag: 'Part 1.2 • War & Individual', lessonIndex: 1, stageNum: 4,
    factorTags: ['War', 'Role of the Individual', 'Communication'],
    q3Compare: 'Compare John of Arderne’s 1376 fistula surgery with Ambroise Paré’s 1536 battlefield innovations.',
    catalyst: 'Constant warfare in the Hundred Years’ War exposed English surgeons to horrific arrow and riding injuries.',
    turningPoint: 'John of Arderne brewed a painkilling ointment, achieved over 50% survival on anal fistulas, wrote Practica (1376), and co-founded the Guild of Surgeons.',
    impact: 'Proved hands-on skill beat blind textbook obedience—yet without anaesthetics or germ theory, most surgery stayed risky.',
    bridgeToNext: 'Outside battlefields, monasteries built England’s earliest hospitals and clean waterworks.',
    keyAgents: ['John of Arderne', 'Barber-Surgeons', 'Wise Women & Apothecaries'],
    vocabIdx: [3, 4, 5],
  },
  {
    era: 'kt1', stream: 'individuals_institutions', date: '1123–1500', shortDate: '1123',
    shortTitle: '1,100 Christian Hospitals',
    title: 'Christian Hospitals ("Care, Not Cure") & Roger Bacon’s Limits',
    specTag: 'Part 1.3 • Superstition & Religion', lessonIndex: 2, stageNum: 2,
    factorTags: ['Superstition & Religion'],
    q3Compare: 'Compare medieval monastic care-not-cure infirmaries with 1700s Guy’s Hospital and the 1948 NHS.',
    catalyst: 'Christian charity funded over 1,100 English hospitals including St Bartholomew’s (1123) and St Leonard’s in York.',
    turningPoint: 'Monks and nuns provided clean linen, broth, rest, and prayer while excluding contagious sufferers—yet the Church restricted dissection and jailed Roger Bacon.',
    impact: 'Showed religion was double-edged: compassionate care paired with strict blocks on questioning Galen.',
    bridgeToNext: 'Inside abbeys themselves, monks engineered Britain’s cleanest medieval water systems.',
    keyAgents: ['Monks & Nuns', 'Roger Bacon', 'Leper Houses'],
    vocabIdx: [6, 7],
  },
  {
    era: 'kt1', stream: 'public_health', date: 'c1165', shortDate: '1165',
    shortTitle: 'Canterbury Monastic Pipes',
    title: 'Monastic Hygiene Systems vs Crowded Medieval Town Sanitation',
    specTag: 'Part 1.3 • Public Health Contrast', lessonIndex: 2, stageNum: 3,
    factorTags: ['Superstition & Religion', 'Science & Technology'],
    q3Compare: 'Compare Canterbury’s 1165 monastic conduits with medieval town cesspits and Victorian 1840s slums.',
    catalyst: 'Wealthy abbeys stood beside fast rivers and linked physical cleanliness directly to godliness.',
    turningPoint: 'Canterbury Priory’s 1165 plan mapped lead pipes, settling tanks, lavatorium wash-basins, and flushing rere-dorters—contrasting starkly with leaking town cesspits.',
    impact: 'Proved medieval engineers possessed real sanitary skill, even while underfunded town rakers and gong farmers struggled.',
    bridgeToNext: 'All medieval beliefs and towns were soon overwhelmed by Europe’s deadliest pandemic.',
    keyAgents: ['Christ Church Priory Monks', 'Town Rakers', 'Gong Farmers'],
    vocabIdx: [0, 1, 2, 3],
  },
  {
    era: 'kt1', stream: 'disease_infection', date: 'Jun 1348–50', shortDate: '1348',
    shortTitle: 'Black Death Strikes Britain',
    title: 'Arrival of the Black Death (1348–50): Flagellants, Posies & Quarantine',
    specTag: 'Part 1.4 • Black Death', lessonIndex: 3, stageNum: 3,
    factorTags: ['Superstition & Religion', 'Government'],
    q3Compare: 'Compare 1348 Black Death responses (flagellants, posies) with 1665 Great Plague Lord Mayor’s Orders and 2020 COVID-19.',
    catalyst: 'Rat fleas aboard trading ships landed bubonic and pneumonic plague at Melcombe Regis in June 1348.',
    turningPoint: 'Blaming God, 1345 planets, and miasma, Britons turned to flagellants, herbal posies, lancing buboes, and early 40-day quarantine.',
    impact: 'Killed 30–40% of Britain’s population (1.5–2m), triggering labour shortages, higher wages, and the 1381 Peasants’ Revolt.',
    bridgeToNext: 'Alarmed monarchs issued royal ordinances trying to clean filthy urban streets.',
    keyAgents: ['Flagellants', 'Parish Priests', 'Surviving Peasants'],
    vocabIdx: [0, 1, 3, 5],
  },
  {
    era: 'kt1', stream: 'public_health', date: '1349 & 1388', shortDate: '1388',
    shortTitle: '1388 Statute of Cambridge',
    title: 'Edward III’s Ordinances & Parliament’s 1388 Statute of Cambridge',
    specTag: 'Part 1.3 • Medieval Government', lessonIndex: 2, stageNum: 5,
    factorTags: ['Government'],
    q3Compare: 'Compare the weak 1388 Statute of Cambridge with the voluntary 1848 and compulsory 1875 Public Health Acts.',
    catalyst: 'Plague stench and rotting butchers’ waste pushed kings and Parliament into early sanitary legislation.',
    turningPoint: 'Edward III’s 1349 writ ordered London streets cleared, and the 1388 Statute of Cambridge fined anyone dumping animal guts into town rivers.',
    impact: 'Without regular local taxes, sanitary inspectors, or germ theory, enforcement faded once epidemics passed.',
    bridgeToNext: 'From 1500, printing and Renaissance curiosity finally cracked Galen’s 1,300-year monopoly.',
    keyAgents: ['King Edward III', 'English Parliament', 'Medieval Town Councils'],
    vocabIdx: [7, 4, 5],
  },

  // PART 2 (KT2): The Beginnings of Change, c1500–c1800 (7 milestones)
  {
    era: 'kt2', stream: 'surgery_anatomy', date: '1543', shortDate: '1543',
    shortTitle: 'Vesalius Rebuilds Anatomy',
    title: 'Gutenberg’s Printing Press & Andreas Vesalius’s Fabric of the Human Body',
    specTag: 'Part 2.1 • Communication & Individual', lessonIndex: 4, stageNum: 2,
    factorTags: ['Communication', 'Role of the Individual', 'Science & Technology'],
    q3Compare: 'Compare Vesalius’s 1543 human dissections with medieval university lectures reading Galen aloud.',
    catalyst: 'Renaissance questioning and Gutenberg’s movable-type printing press freed medical books from monastic copying.',
    turningPoint: 'Dissecting executed criminals at Padua, Andreas Vesalius published On the Fabric of the Human Body (1543), exposing over 300 errors in Galen’s animal anatomy.',
    impact: 'Shattered blind loyalty to ancient books and made direct visual dissection the foundation of European anatomy.',
    bridgeToNext: 'On Renaissance battlefields, war and chance reshaped surgical wound care simultaneously.',
    keyAgents: ['Andreas Vesalius', 'Johannes Gutenberg', 'Thomas Geminus'],
    vocabIdx: [1, 4],
  },
  {
    era: 'kt2', stream: 'surgery_anatomy', date: '1536–1575', shortDate: '1536',
    shortTitle: 'Paré: Ointment & Ligatures',
    title: 'Ambroise Paré’s Battlefield Ointment, Silk Ligatures & Prosthetics',
    specTag: 'Part 2.1 • War & Chance', lessonIndex: 4, stageNum: 3,
    factorTags: ['War', 'Chance', 'Role of the Individual'],
    q3Compare: 'Compare Paré’s 1536 battlefield innovations with medieval cauterisation and WWI Gillies/McIndoe surgery.',
    catalyst: 'Gunpowder warfare at the 1536 Siege of Turin caused Paré to run out of boiling elderberry oil by chance.',
    turningPoint: 'Paré improvised an egg-yolk, rose-oil, and turpentine ointment that healed wounds cleanly, replaced hot cautery with silk ligatures, and designed mechanical limbs.',
    impact: 'Published in Works on Surgery (1575), Paré eased patient agony—though unwashed silk still risked wound infection.',
    bridgeToNext: 'Next, an English royal physician overturned Galen’s theory of how blood worked.',
    keyAgents: ['Ambroise Paré', 'Renaissance Army Surgeons'],
    vocabIdx: [5, 7],
  },
  {
    era: 'kt2', stream: 'surgery_anatomy', date: '1628 & 1660', shortDate: '1628',
    shortTitle: 'Harvey & Royal Society',
    title: 'William Harvey’s Blood Circulation (1628) & the Royal Society (1660)',
    specTag: 'Part 2.1 • Science & Method', lessonIndex: 4, stageNum: 4,
    factorTags: ['Science & Technology', 'Role of the Individual', 'Communication'],
    q3Compare: 'Compare Harvey’s 1628 scientific method with John Hunter’s 1785 experiments and Pasteur’s 1861 flasks.',
    catalyst: 'Mechanical water pumps and Fabricius’s vein valves inspired Harvey to measure heart output mathematically.',
    turningPoint: 'De Motu Cordis (1628) proved the heart pumped one fixed blood supply in a closed loop; in 1660 London’s Royal Society championed experimental science.',
    impact: 'Conservative doctors mocked Harvey and bleeding continued, yet Malpighi spotted capillaries (1661) and modern physiology was born.',
    bridgeToNext: 'Yet when plague returned to London in 1665, everyday medical cures still lagged far behind.',
    keyAgents: ['William Harvey', 'King Charles II', 'Robert Hooke'],
    vocabIdx: [2, 3, 6],
  },
  {
    era: 'kt2', stream: 'disease_infection', date: '1665', shortDate: '1665',
    shortTitle: 'Great Plague & Mayor Orders',
    title: 'Great Plague of London (1665), Plague Doctors & Lord Mayor’s Orders',
    specTag: 'Part 2.2 • Continuity & Local Action', lessonIndex: 5, stageNum: 4,
    factorTags: ['Government', 'Superstition & Religion'],
    q3Compare: 'Compare 1665 Lord Mayor’s Orders (red crosses, searchers, bans) with 1348 Black Death and 1854 cholera.',
    catalyst: 'A scorching summer brought bubonic plague back to London, killing up to 100,000 citizens in 1665.',
    turningPoint: 'Beliefs stayed stuck on miasma and beak masks, yet the Lord Mayor enforced strict 40-day red-cross quarantine, female searchers, crowd bans, and animal culls.',
    impact: 'Showed stronger local government organisation than 1348—even while slaughtering cats and dogs helped plague rats thrive.',
    bridgeToNext: 'Outside epidemics, Enlightenment charity rebuilt Britain’s hospital system in the 1700s.',
    keyAgents: ['Lord Mayor of London', 'Female Searchers', 'Thomas Sydenham'],
    vocabIdx: [2, 3, 4],
  },
  {
    era: 'kt2', stream: 'individuals_institutions', date: '1724–1741', shortDate: '1741',
    shortTitle: 'Voluntary Hospitals & Coram',
    title: 'Voluntary Hospitals (Guy’s 1724) & Thomas Coram’s Foundling Hospital (1741)',
    specTag: 'Part 2.2 • Enlightenment Charity', lessonIndex: 5, stageNum: 5,
    factorTags: ['Role of the Individual', 'Individuals & Institutions'],
    q3Compare: 'Compare 1700s voluntary curing/teaching hospitals with medieval prayer hospices and the 1948 NHS.',
    catalyst: 'Wealthy merchants and philanthropists moved to replace monastic hospices destroyed by Henry VIII while quackery boomed.',
    turningPoint: 'Private donors opened Guy’s Hospital (1724), St George’s (1733), and Captain Thomas Coram’s Foundling Hospital (1741) for abandoned babies.',
    impact: 'Transformed British hospitals from religious rest homes into medical centres dedicated to curing patients and training ward students.',
    bridgeToNext: 'Inside these new hospital wards, British surgery began rising into a respected scientific profession.',
    keyAgents: ['Thomas Guy', 'Captain Thomas Coram', 'Hospital Students'],
    vocabIdx: [5, 6, 7],
  },
  {
    era: 'kt2', stream: 'surgery_anatomy', date: '1745–1793', shortDate: '1785',
    shortTitle: 'John Hunter’s Scientific Surgery',
    title: '1745 Company of Surgeons, John Hunter’s 1785 Operation & 14,000 Specimens',
    specTag: 'Part 2.3 • Surgical Science', lessonIndex: 6, stageNum: 2,
    factorTags: ['Role of the Individual', 'Science & Technology'],
    q3Compare: 'Compare John Hunter’s 1785 limb-saving surgery with Joseph Lister’s 1865 antiseptics and modern keyhole surgery.',
    catalyst: 'Surgeons split from barbers in 1745 (Royal College, 1800) as Scottish anatomist John Hunter championed "Don’t think, try."',
    turningPoint: 'Using animal experiments, Hunter saved a coachman’s leg from a knee aneurysm in 1785, amassed 14,000 specimens, and mentored Edward Jenner.',
    impact: 'Elevated surgery into a respected science—yet without anaesthetics or germ theory, operations remained agonising and women were excluded.',
    bridgeToNext: 'Hunter’s most famous pupil soon applied experimental proof to conquer Britain’s deadliest virus.',
    keyAgents: ['John Hunter', 'Company of Surgeons', 'Resurrection Men'],
    vocabIdx: [0, 1, 2],
  },
  {
    era: 'kt2', stream: 'disease_infection', date: '14 May 1796', shortDate: '1796',
    shortTitle: 'Jenner’s Smallpox Vaccine',
    title: 'Edward Jenner’s Cowpox Vaccination (1796) & 1853 Compulsory Act',
    specTag: 'Part 2.4 • Prevention Revolution', lessonIndex: 7, stageNum: 2,
    factorTags: ['Role of the Individual', 'Government', 'Communication'],
    q3Compare: 'Compare Jenner’s 1796 one-off cowpox vaccine with Pasteur’s 1880s Germ-Theory vaccines and 2020 COVID-19 vaccines.',
    catalyst: 'Lady Mary Montagu’s 1721 Turkish smallpox inoculation still killed 1 in 50 because it used live smallpox.',
    turningPoint: 'Jenner vaccinated James Phipps with Sarah Nelmes’s mild cowpox (1796); despite Gillray’s satire and inoculator backlash, Parliament funded clinics and passed the 1853 compulsory Act.',
    impact: 'Created the world’s first safe vaccine, cracked Victorian laissez-faire, and launched smallpox’s global eradication (1980).',
    bridgeToNext: 'By 1800, Britain stood on the brink of a total revolution in surgery, microbiology, and public health.',
    keyAgents: ['Edward Jenner', 'Lady Mary Montagu', 'James Phipps & Sarah Nelmes'],
    vocabIdx: [1, 3, 4, 6],
  },

  // PART 3 (KT3): A Revolution in Medicine, c1800–c1900 (7 milestones)
  {
    era: 'kt3', stream: 'public_health', date: '1831–1848', shortDate: '1842',
    shortTitle: 'Cholera, Chadwick & 1848 Act',
    title: 'Industrial Slums, Cholera, Chadwick’s 1842 Report & 1848 Public Health Act',
    specTag: 'Part 3.3 • Industrial Crisis', lessonIndex: 10, stageNum: 3,
    factorTags: ['Role of the Individual', 'Government', 'Communication'],
    q3Compare: 'Compare 1840s industrial slum sanitation with medieval towns and 1900s Booth/Rowntree poverty.',
    catalyst: 'Rapid factory crowding packed workers into damp back-to-back slums where 1831 and 1848 cholera waves killed tens of thousands.',
    turningPoint: 'Edwin Chadwick’s 1842 Report proved filth raised poor rates, leading to the 1848 Public Health Act—yet voluntary loopholes let the "Dirty Party" sack him in 1854.',
    impact: 'Exposed the fatal weakness of Victorian laissez-faire and proved voluntary sanitary laws could not clean Britain.',
    bridgeToNext: 'Just weeks after Chadwick’s sacking, a Soho doctor exposed cholera’s true killer.',
    keyAgents: ['Edwin Chadwick', 'The Dirty Party', 'Industrial Workers'],
    vocabIdx: [0, 1, 3, 4],
  },
  {
    era: 'kt3', stream: 'surgery_anatomy', date: '1847–1853', shortDate: '1847',
    shortTitle: 'Simpson & Chloroform',
    title: 'James Simpson’s Chloroform (1847), John Snow’s Inhaler & Queen Victoria',
    specTag: 'Part 3.2 • Anaesthetics', lessonIndex: 8, stageNum: 2,
    factorTags: ['Chance', 'Role of the Individual', 'Science & Technology'],
    q3Compare: 'Compare 1847 chloroform conquering pain with medieval herbal sponges and 1865 carbolic acid conquering sepsis.',
    catalyst: 'Early 1846 ether burned lungs and risked explosions near Victorian operating-theatre candles.',
    turningPoint: 'James Simpson discovered smooth chloroform in 1847; after Hannah Greener’s 1848 death, John Snow’s inhaler and Queen Victoria’s 1853 birth secured acceptance.',
    impact: 'Conquered surgical pain—yet paradoxically triggered the deadly "Black Period of Surgery" as deeper cuts spread infection.',
    bridgeToNext: 'Meanwhile, John Snow also solved London’s deadly Soho cholera mystery.',
    keyAgents: ['James Simpson', 'Dr John Snow', 'Queen Victoria'],
    vocabIdx: [0, 1, 2],
  },
  {
    era: 'kt3', stream: 'public_health', date: 'Aug–Sep 1854', shortDate: '1854',
    shortTitle: 'John Snow: Broad St Pump',
    title: 'Dr John Snow’s 1854 Broad Street Pump Spot Map & Grand Experiment',
    specTag: 'Part 3.3 • Epidemiology', lessonIndex: 10, stageNum: 5,
    factorTags: ['Role of the Individual', 'Science & Technology'],
    q3Compare: 'Compare John Snow’s 1854 statistical mapping with Edwin Chadwick’s 1842 miasma report and Koch’s 1883 cholera microbe.',
    catalyst: 'Cholera killed over 500 Soho residents in ten days while authorities still insisted miasma caused it.',
    turningPoint: 'Plotting deaths on his spot map around the Broad Street pump, Snow had the handle removed, exposed a leaking cesspit, and proved Southwark & Vauxhall water killed 14x faster.',
    impact: 'Proved cholera was waterborne seven years before Germ Theory—though Parliament ignored him until Pasteur arrived.',
    bridgeToNext: 'Four summers later, a scorching heatwave forced Westminster itself to act.',
    keyAgents: ['Dr John Snow', 'Soho Residents', 'Lion Brewery Workers'],
    vocabIdx: [6, 7],
  },
  {
    era: 'kt3', stream: 'public_health', date: '1858–1865', shortDate: '1858',
    shortTitle: 'Great Stink & Bazalgette',
    title: 'The 1858 Great Stink & Sir Joseph Bazalgette’s London Sewer Network',
    specTag: 'Part 3.4 • Engineering Triumph', lessonIndex: 11, stageNum: 2,
    factorTags: ['Government', 'Science & Technology', 'Communication'],
    q3Compare: 'Compare Bazalgette’s £3m London sewers with Canterbury’s 1165 monastic drains and the 1875 national Act.',
    catalyst: 'In July 1858, raw Thames sewage baked outside Parliament while Punch’s Father Thames cartoon shamed MPs.',
    turningPoint: 'Parliament approved £3 million in 18 days; Joseph Bazalgette built 83 miles of oval brick interceptor sewers, 1,100 miles of drains, and Abbey Mills & Crossness pumping stations.',
    impact: 'Permanently separated sewage from drinking water and eliminated cholera from London after 1866.',
    bridgeToNext: 'Simultaneously, French and German laboratories discovered the invisible cause of infectious disease.',
    keyAgents: ['Sir Joseph Bazalgette', 'Benjamin Disraeli', 'Punch Satirists'],
    vocabIdx: [0, 1, 2],
  },
  {
    era: 'kt3', stream: 'disease_infection', date: '1861–1883', shortDate: '1861',
    shortTitle: 'Pasteur & Koch: Germ Theory',
    title: 'Louis Pasteur’s Germ Theory (1861), Robert Koch’s Microbes & Vaccines',
    specTag: 'Part 3.1 • Intellectual Turning Point', lessonIndex: 9, stageNum: 1,
    factorTags: ['Science & Technology', 'War', 'Chance', 'Role of the Individual'],
    q3Compare: 'Compare Germ Theory (1861) overturning miasma with Vesalius/Harvey overturning Galen and 1953 DNA explaining heredity.',
    catalyst: 'French brewers asked Pasteur why beer soured; Franco-Prussian War rivalry then supercharged French vs German science.',
    turningPoint: 'Pasteur’s swan-neck flasks (1861) proved Germ Theory and unlocked anthrax/rabies vaccines (1881–85), while Koch’s agar plates and dyes isolated anthrax, TB (1882), and cholera (1883).',
    impact: 'Destroyed 2,000 years of humours and miasma, vindicated Snow and Lister, and launched modern microbiology.',
    bridgeToNext: 'A Glasgow surgeon immediately turned Pasteur’s theory into life-saving operating-room practice.',
    keyAgents: ['Louis Pasteur', 'Robert Koch', 'John Tyndall'],
    vocabIdx: [0, 1, 2, 3],
  },
  {
    era: 'kt3', stream: 'surgery_anatomy', date: '1865–1900', shortDate: '1865',
    shortTitle: 'Lister & Aseptic Theatres',
    title: 'Joseph Lister’s Carbolic Acid (1865), Aseptic Surgery & Women Doctors',
    specTag: 'Part 3.2 • Antiseptics & Asepsis', lessonIndex: 8, stageNum: 3,
    factorTags: ['Science & Technology', 'Role of the Individual'],
    q3Compare: 'Compare Lister’s 1865 chemical antiseptics with 1890s steam-sterilised aseptic theatres and 21st-century keyhole robotics.',
    catalyst: 'Shocked by 46% amputation gangrene deaths during the Black Period, Joseph Lister read Pasteur’s 1861 paper.',
    turningPoint: 'Carbolic acid saved Jamie Greenlees (1865) and slashed deaths to 15%; despite fierce opposition, Bergmann’s steam autoclaves (1886) and Halsted’s rubber gloves (1889) built aseptic theatres.',
    impact: 'Conquered surgical infection as Elizabeth Garrett Anderson (1865) broke male medical college bans for women.',
    bridgeToNext: 'Armed with Germ Theory and 1867 working-class votes, Parliament finally ended laissez-faire.',
    keyAgents: ['Joseph Lister', 'Ernst von Bergmann', 'Elizabeth Garrett Anderson'],
    vocabIdx: [3, 4, 5, 7],
  },
  {
    era: 'kt3', stream: 'public_health', date: '1867 & 1875', shortDate: '1875',
    shortTitle: 'Compulsory 1875 Health Act',
    title: '1867 Reform Act, Compulsory 1875 Public Health Act & End of Laissez-Faire',
    specTag: 'Part 3.4 • Compulsory State Duty', lessonIndex: 11, stageNum: 4,
    factorTags: ['Government', 'Science & Technology'],
    q3Compare: 'Compare the compulsory 1875 Public Health Act with the voluntary 1848 Act and the 1948 National Health Service.',
    catalyst: 'Germ Theory removed scientific excuses while the 1867 Reform Act gave over one million urban working men the vote.',
    turningPoint: 'Prime Minister Disraeli’s compulsory 1875 Public Health Act forced every council to supply clean water, sewers, rubbish collection, and Medical Officers—backed by slum and food laws.',
    impact: 'Marked the permanent end of laissez-faire in public health, eliminating cholera and pushing life expectancy toward 50 by 1900.',
    bridgeToNext: 'Yet clean streets could not feed hungry families or pay medical bills—sparking twentieth-century welfare reform.',
    keyAgents: ['Benjamin Disraeli', 'Medical Officers of Health', 'Joseph Chamberlain'],
    vocabIdx: [3, 4, 5, 7],
  },

  // PART 4 (KT4): Modern Medicine, c1900–Present (7 milestones)
  {
    era: 'kt4', stream: 'disease_infection', date: '1909 & 1932', shortDate: '1909',
    shortTitle: 'Salvarsan 606 & Prontosil',
    title: 'Paul Ehrlich’s Salvarsan 606 (1909) & Domagk’s Prontosil (1932)',
    specTag: 'Part 3.1 / 4.1 • Magic Bullets', lessonIndex: 9, stageNum: 4,
    factorTags: ['Science & Technology', 'Role of the Individual'],
    q3Compare: 'Compare Ehrlich’s synthetic chemical magic bullets (1909) with Fleming/Florey’s natural antibiotic penicillin (1940–44).',
    catalyst: 'Watching chemical dyes cling selectively to bacteria inspired Paul Ehrlich to hunt targeted germ-killing compounds.',
    turningPoint: 'In 1909 Ehrlich and Sahachiro Hata cured syphilis with Salvarsan 606, followed in 1932 by Gerhard Domagk’s sulphonamide Prontosil for blood poisoning.',
    impact: 'Launched modern targeted chemotherapy and proved internal bacterial infections could be cured chemically inside living bodies.',
    bridgeToNext: 'Meanwhile, poverty surveys and the Boer War pushed Britain’s government into social welfare.',
    keyAgents: ['Paul Ehrlich', 'Sahachiro Hata', 'Gerhard Domagk'],
    vocabIdx: [5, 6, 7],
  },
  {
    era: 'kt4', stream: 'public_health', date: '1889–1911', shortDate: '1906–11',
    shortTitle: 'Booth, Rowntree & Liberals',
    title: 'Poverty Surveys, Boer War Crisis & Liberal Social Reforms (1906–1911)',
    specTag: 'Part 4.3 • Welfare Origins', lessonIndex: 14, stageNum: 2,
    factorTags: ['Government', 'War', 'Role of the Individual'],
    q3Compare: 'Compare 1906–11 Liberal Social Reforms (partial insurance) with the universal 1948 NHS.',
    catalyst: 'Booth (30% London), Rowntree (28% York), and 40% unfit Boer War recruits proved low pay and sickness—not laziness—caused poverty.',
    turningPoint: 'Lloyd George and Churchill passed Free School Meals (1906), School Medical Inspections (1907), Old Age Pensions (1908), and 1911 National Insurance ("9d for 4d").',
    impact: 'Broke Victorian Poor Law attitudes forever—yet 1911 insurance still excluded wives, children, and hospital operations.',
    bridgeToNext: 'Three years later, industrial world war violently accelerated modern trauma surgery.',
    keyAgents: ['Charles Booth', 'Seebohm Rowntree', 'David Lloyd George'],
    vocabIdx: [0, 1, 2, 5],
  },
  {
    era: 'kt4', stream: 'surgery_anatomy', date: '1914–1945', shortDate: '1917–44',
    shortTitle: 'WWI/WWII Blood & Plastic',
    title: 'WWI Blood Banks, X-Rays, Shell Shock & Gillies/McIndoe Plastic Surgery',
    specTag: 'Part 4.2 • Impact of War', lessonIndex: 13, stageNum: 2,
    factorTags: ['War', 'Science & Technology', 'Role of the Individual'],
    q3Compare: 'Compare WWI/WWII military surgical leaps with Ambroise Paré’s 1536 battlefield innovations.',
    catalyst: 'Trench shrapnel in WWI and cockpit fires in WWII confronted British surgeons with devastating mass trauma.',
    turningPoint: 'WWI scaled mobile X-rays, Thomas Splints, Robertson’s 1917 chilled blood banks, shell shock care, and Gillies’s tubed pedicles; WWII brought McIndoe’s saline burns care and Guinea Pig Club.',
    impact: 'Conquered surgery’s third historic killer (blood loss) and created modern reconstructive and psychological rehabilitation.',
    bridgeToNext: 'World War II simultaneously turned a forgotten 1928 laboratory mould into a global wonder drug.',
    keyAgents: ['Oswald Robertson', 'Sir Harold Gillies', 'Sir Archibald McIndoe'],
    vocabIdx: [0, 1, 2, 3],
  },
  {
    era: 'kt4', stream: 'disease_infection', date: '1928–1945', shortDate: '1928–44',
    shortTitle: 'Penicillin & Mass Production',
    title: 'Fleming (1928), Florey & Chain (1940) & US Wartime Mass Production (1944)',
    specTag: 'Part 4.1 • Chance, Science & War', lessonIndex: 12, stageNum: 3,
    factorTags: ['Chance', 'Science & Technology', 'War', 'Government', 'Role of the Individual'],
    q3Compare: 'Compare penicillin’s 4-factor chain (Chance + Teamwork + War + US Government) with Jenner’s 1796 vaccine.',
    catalyst: 'Alexander Fleming spotted Penicillium mould killing bacteria by chance in 1928, yet lacked chemistry and funds to purify it.',
    turningPoint: 'Oxford scientists Florey, Chain, and Heatley proved it worked (1940–41); after Pearl Harbor, $80m in US government loans drove deep-tank mass production of 2.3 million doses for D-Day.',
    impact: 'Saved ~15% of wounded Allied troops, launched the global pharmaceutical industry, and later faced MRSA antibiotic resistance.',
    bridgeToNext: 'At home, Blitz solidarity and wartime planning transformed public expectations of state healthcare.',
    keyAgents: ['Alexander Fleming', 'Howard Florey & Ernst Chain', 'Norman Heatley'],
    vocabIdx: [0, 1, 2, 3],
  },
  {
    era: 'kt4', stream: 'public_health', date: 'Dec 1942 & 1948', shortDate: '1948',
    shortTitle: 'Beveridge & Birth of NHS',
    title: '1942 Beveridge Report (Five Giants) & Aneurin Bevan’s NHS (5 July 1948)',
    specTag: 'Part 4.3 & 4.4 • Universal Healthcare', lessonIndex: 15, stageNum: 1,
    factorTags: ['Government', 'War', 'Role of the Individual'],
    q3Compare: 'Compare Bevan’s universal 1948 NHS with 1911 National Insurance, 1700s voluntary hospitals, and medieval infirmaries.',
    catalyst: 'WWII evacuation, rationing, and free EMS hospitals led 600,000 Britons to buy Beveridge’s 1942 Five Giants blueprint.',
    turningPoint: 'Overcoming 90% BMA doctors’ opposition with private-bed compromises, Aneurin Bevan launched the free National Health Service on 5 July 1948 at Park Hospital, Manchester.',
    impact: 'Gave working-class women and children free doctors, spectacles, and maternity care—lifting British life expectancy past 80.',
    bridgeToNext: 'Post-war science next decoded human heredity and rebuilt diagnosis and surgery from the inside out.',
    keyAgents: ['Sir William Beveridge', 'Aneurin Bevan', 'Windrush NHS Nurses'],
    vocabIdx: [0, 1, 2],
  },
  {
    era: 'kt4', stream: 'surgery_anatomy', date: '1953–2003', shortDate: '1953–71',
    shortTitle: 'DNA, Scanners & Keyhole',
    title: 'DNA (1953), CT/MRI Scanners (1971), Transplants (1967) & Keyhole Surgery',
    specTag: 'Part 4.2 • High-Tech Medicine', lessonIndex: 13, stageNum: 4,
    factorTags: ['Science & Technology', 'Role of the Individual'],
    q3Compare: 'Compare 1971 CT/MRI non-invasive scanning & robotic keyhole surgery with 1800 speed-amputations and 1895 X-rays.',
    catalyst: 'Computing, physics, and X-ray crystallography enabled scientists to peer inside living genes and organs without cutting.',
    turningPoint: 'Franklin’s X-rays unlocked Crick & Watson’s 1953 DNA helix (Human Genome 2003); Hounsfield built the 1971 CT scanner; Barnard’s 1967 heart transplant, cyclosporine, radiotherapy, and keyhole robotics followed.',
    impact: 'Ended blind exploratory surgery, explained inherited illnesses, and turned weeks-long recovery into rapid precision care.',
    bridgeToNext: 'Yet medical triumphs created brand-new twenty-first-century pressures over costs, ageing, and lifestyles.',
    keyAgents: ['Rosalind Franklin', 'Sir Godfrey Hounsfield', 'Christiaan Barnard'],
    vocabIdx: [4, 5, 6, 7],
  },
  {
    era: 'kt4', stream: 'public_health', date: '1950–Present', shortDate: '2007–Now',
    shortTitle: 'Modern NHS & Campaigns',
    title: 'Rising NHS Costs, Smoking Ban (2007), Sugar Tax (2018) & Modern Epidemics',
    specTag: 'Part 4.4 • 21st-Century Public Health', lessonIndex: 15, stageNum: 4,
    factorTags: ['Government', 'Science & Technology', 'Communication'],
    q3Compare: 'Compare modern anti-smoking, sugar-tax & COVID-19 state campaigns with 1665 quarantine, 1853 vaccination & 1875 Act.',
    catalyst: 'Longer lifespans and £180bn+ high-tech costs combined with smoking, obesity, HIV/AIDS, MRSA, and COVID-19.',
    turningPoint: 'Following Richard Doll’s 1950 cancer proof, governments passed the 2007 smoking ban, 2016 plain packs, 2018 sugar tax, and rapid 2020–21 NHS COVID-19 mass vaccination.',
    impact: 'Proves all seven AQA factors still interlock today—balancing personal liberty, scientific innovation, and state responsibility.',
    bridgeToNext: 'Synthesise all 1,000 years (c1000–Present) to weigh AQA’s 7 factors cleanly in Paper 2A Question 4.',
    keyAgents: ['Sir Richard Doll', 'NHS Clinical Staff', 'UK Public Health Ministers'],
    vocabIdx: [3, 4, 5, 6, 7],
  },
];

function buildTimelineSidecar() {
  const milestones = RAW_MILESTONES.map((m, i) => {
    const lesson = unitData.lessons[m.lessonIndex];
    const blk = lesson.narrative_blocks[m.stageNum - 1];
    const st = lesson.workbook_stages[m.stageNum - 1];
    const eraMap = ERA_MAPS[m.era];
    const resolvedImg = blk.image || lesson.banner_image;
    const keyTerms = (m.vocabIdx || [])
      .map((vi) => lesson.vocab[vi])
      .filter(Boolean)
      .map((v) => ({ term: v.term, definition: v.definition || v.def || '' }));
    if (keyTerms.length < 2) {
      lesson.vocab.slice(0, 2).forEach((v) => {
        if (!keyTerms.some((k) => k.term === v.term)) {
          keyTerms.push({ term: v.term, definition: v.definition || v.def || '' });
        }
      });
    }
    return {
      id: `aqa_health_people_ms_${String(i + 1).padStart(2, '0')}`,
      num: i + 1,
      order: i + 1,
      era: m.era,
      stream: m.stream,
      date: m.date,
      shortDate: m.shortDate,
      shortTitle: m.shortTitle,
      title: m.title,
      specTag: m.specTag,
      factorTags: m.factorTags || [],
      q3Compare: m.q3Compare || '',
      lessonId: lesson.id,
      lessonIndex: m.lessonIndex,
      stageNum: m.stageNum,
      imageUrl: resolvedImg,
      image: resolvedImg,
      caption: blk.caption || lesson.banner.caption,
      mapUrl: eraMap.url,
      mapCaption: eraMap.caption,
      catalyst: m.catalyst,
      turningPoint: m.turningPoint,
      impact: m.impact,
      bridgeToNext: m.bridgeToNext,
      keyAgents: m.keyAgents,
      keyTerms,
      vocabTerms: keyTerms.map((k) => k.term),
      stageQuestion: st.question,
    };
  });

  return {
    unitId: UNIT_ID,
    schemaVersion: 'v1-curated-living-timeline',
    courseTitle: 'Britain: Health and the People, c1000 to the Present Day',
    eyebrow: 'AQA GCSE 8145/2A/A (PAPER 2A) • 1,000-YEAR THEMATIC & 7-FACTOR TIMELINE • 28 MILESTONES',
    beatLabels: {
      catalyst: '1. Context / Factor Catalyst',
      turningPoint: '2. Breakthrough / Turning Point',
      impact: '3. Short & Long-Term Impact (Q2/Q3/Q4)',
      bridgeBadge: '🔗 Millennial Change Bridge',
    },
    streamFilters: [
      { id: 'disease_infection', label: 'Disease, Causes & Treatment' },
      { id: 'surgery_anatomy', label: 'Surgery & Anatomy' },
      { id: 'public_health', label: 'Public Health & Welfare' },
      { id: 'individuals_institutions', label: 'Hospitals, Religion & Institutions' },
    ],
    eras: [
      {
        id: 'kt1',
        code: 'Part 1',
        badge: 'PART 1 (KT1)',
        pillLabel: 'Part 1: Medieval (c1000–c1500)',
        title: 'Part 1: Medicine Stands Still, c1000–c1500',
        color: '#92400e',
        accent: '#b45309',
        softBg: '#fffbeb',
        softBorder: '#fde68a',
      },
      {
        id: 'kt2',
        code: 'Part 2',
        badge: 'PART 2 (KT2)',
        pillLabel: 'Part 2: Renaissance (c1500–c1800)',
        title: 'Part 2: The Beginnings of Change, c1500–c1800',
        color: '#1d4ed8',
        accent: '#2563eb',
        softBg: '#eff6ff',
        softBorder: '#bfdbfe',
      },
      {
        id: 'kt3',
        code: 'Part 3',
        badge: 'PART 3 (KT3)',
        pillLabel: 'Part 3: Revolution (c1800–c1900)',
        title: 'Part 3: A Revolution in Medicine, c1800–c1900',
        color: '#047857',
        accent: '#059669',
        softBg: '#ecfdf5',
        softBorder: '#a7f3d0',
      },
      {
        id: 'kt4',
        code: 'Part 4',
        badge: 'PART 4 (KT4)',
        pillLabel: 'Part 4: Modern (c1900–Present)',
        title: 'Part 4: Modern Medicine, c1900–Present',
        color: '#b91c1c',
        accent: '#dc2626',
        softBg: '#fef2f2',
        softBorder: '#fecaca',
      },
    ],
    milestones,
  };
}

// ============================================================================
// 2. CLASSROOM SPOTLIGHT STAGE ANSWERS (80 Stages, 0 (), <= 20w Clauses)
// ============================================================================
const STEM_FAMILIES = [
  [
    { badge: 'CAUSAL FACTOR', stem: 'Driven by ____________, medical practice in Britain' },
    { badge: 'KEY BREAKTHROUGH', stem: 'Through ____________ and ____________, understanding shifted' },
    { badge: 'LONG-TERM IMPACT', stem: 'Over later centuries, ____________ proved significant because' },
  ],
  [
    { badge: 'CHANGE VS CONTINUITY', stem: 'Whereas ____________ kept old ideas alive, ____________ instead' },
    { badge: 'TURNING POINT', stem: 'Once ____________ was proven, doctors and councils' },
    { badge: 'LIMITS AT THE TIME', stem: 'Even so, immediate progress stayed limited because' },
  ],
  [
    { badge: 'FACTOR LINK', stem: 'Connecting ____________ with ____________ explains why' },
    { badge: 'PUBLIC HEALTH SHIFT', stem: 'Faced with ____________, British authorities moved from' },
    { badge: 'SIGNIFICANCE', stem: 'In the short term ____________ mattered, yet long term' },
  ],
  [
    { badge: 'CROSS-ERA COMPARE', stem: 'Unlike ____________ in an earlier era, ____________ showed' },
    { badge: 'BARRIER BROKEN', stem: 'Before ____________, ordinary Britons struggled because' },
    { badge: 'HUMAN OUTCOME', stem: 'For working-class families and patients, ____________ meant' },
  ],
  [
    { badge: '7-FACTOR WEIGH', stem: 'Although ____________ sparked change, ____________ was essential to' },
    { badge: 'SCIENTIFIC PROOF', stem: 'By testing ____________ through observation, ____________ overturned' },
    { badge: 'Q4 VERDICT', stem: 'Ultimately, ____________ mattered most across centuries because' },
  ],
];

function extractBoldTermsFromHtml(html) {
  const out = [];
  const re = /<strong>([^<]+)<\/strong>/gi;
  let m;
  while ((m = re.exec(String(html || ''))) !== null) {
    const t = stripParens(m[1]).trim();
    if (t && !out.includes(t)) out.push(t);
  }
  return out;
}

function buildStageAnswersSidecar() {
  const lessonsMap = {};
  unitData.lessons.forEach((lesson, lIdx) => {
    const stageEntries = lesson.narrative_blocks.map((block, sIdx) => {
      const stageNum = sIdx + 1;
      const wb = lesson.workbook_stages[sIdx];
      const spine = lesson.causal_domino_spine.stages[sIdx];
      const rawProse = block.text || block.content || '';
      const plainProse = stripParens(stripProseRefs(rawProse));
      const sentences = plainProse
        .split(/(?<=[.!?])\s+/)
        .map((s) => s.replace(/[.!?]+$/, '').trim())
        .filter(Boolean);

      const boldTerms = extractBoldTermsFromHtml(rawProse);
      const descParts = String(wb.desc || '')
        .split('•')
        .map((x) => stripParens(x).trim())
        .filter(Boolean);

      const cueTerms = [];
      for (const cand of [...boldTerms, ...descParts]) {
        const cleanCand = cand.replace(/["'“”‘’]/g, '').trim();
        const words = cleanCand.split(/\s+/).filter(Boolean);
        const cleanHint = words.length > 4 ? words.slice(0, 4).join(' ') : cleanCand;
        if (cleanHint && !cueTerms.some((c) => c.toLowerCase() === cleanHint.toLowerCase())) {
          cueTerms.push(cleanHint);
        }
      }
      while (cueTerms.length < 4) cueTerms.push(`Key point ${cueTerms.length + 1}`);

      const passage = [];
      const cueSources = [
        stripParens(wb.trigger || '').replace(/\.$/, ''),
        sentences[0] || '',
        sentences[1] || sentences[0] || '',
        stripParens(wb.connective || sentences[sentences.length - 1] || '').replace(/\.$/, ''),
      ];
      for (let i = 0; i < 4; i++) {
        const hint = capWords(cueTerms[i], 5);
        const cue = capWords(stripParens(cueSources[i] || '').replace(/^\[\d+\.\d+\]\s*/, ''), 18);
        passage.push({ hint, bullet: `${hint} → ${cue}` });
      }

      const nextWb = lesson.workbook_stages[sIdx + 1];
      const prevWb = sIdx > 0 ? lesson.workbook_stages[sIdx - 1] : null;
      const context = [];
      if (nextWb) {
        context.push({
          hint: `Leads to Stage ${stageNum + 1}`,
          bullet: `${capWords(nextWb.title, 6)} → ${capWords(nextWb.question, 16)}`,
        });
      } else if (lIdx + 1 < unitData.lessons.length) {
        const nextL = unitData.lessons[lIdx + 1];
        context.push({
          hint: `Bridges to ${nextL.prefix}`,
          bullet: `${stripParens(nextL.prefix)} → ${capWords(nextL.enquiry, 16)}`,
        });
      } else {
        context.push({
          hint: 'Millennial Synthesis',
          bullet: 'Completes the 1,000-year arc from medieval humours and monasteries to the modern NHS and seven AQA factors',
        });
      }

      if (prevWb) {
        context.push({
          hint: `Builds on Stage ${stageNum - 1}`,
          bullet: `Links back to ${capWords(prevWb.title, 6)} → trace change, continuity, and key factors`,
        });
      } else {
        context.push({
          hint: `AQA Paper 2A ${lesson.prefix}`,
          bullet: `Anchor exact names, dates, and AQA factors from ${stripParens(wb.date)} for Level 4 marks`,
        });
      }

      const stems = STEM_FAMILIES[(lIdx * 2 + sIdx) % STEM_FAMILIES.length];
      const watchOut = capWords(
        `Anchor ${wb.date} clearly and weigh both short-term limits and long-term impact for ${cueTerms[0]}`,
        19,
      );

      return {
        stage: stageNum,
        passage,
        context,
        stems,
        watch_out: watchOut,
        prose_hash: computeHash(rawProse),
        prose_fp: quickFingerprint(rawProse),
        question_hash: computeHash(wb.question || spine.question),
      };
    });
    lessonsMap[lesson.id] = stageEntries;
  });

  return { unit_id: UNIT_ID, lessons: lessonsMap };
}

// ============================================================================
// 3. 5-RING MIND MAP (`v9-5ring-twigs`, 100% 4-Part Spec Word-Lock)
// ============================================================================
function trunc(s, max) {
  const clean = stripParens(cleanSpecText(s)).replace(/\s+/g, ' ').trim();
  if (clean.length <= max) return clean;
  const cut = clean.slice(0, max);
  const sp = cut.lastIndexOf(' ');
  return (sp > 18 ? cut.slice(0, sp) : cut).replace(/[,;:\-–—]+$/, '').trim();
}

function buildMindmapSidecar() {
  const ktLabels = {
    1: { label: 'Part 1: Medieval c1000–c1500', dateChip: 'c1000–c1500', side: 'left', color: '#92400e', search: 'Galen' },
    2: { label: 'Part 2: Renaissance c1500–c1800', dateChip: 'c1500–c1800', side: 'right', color: '#1d4ed8', search: 'Vesalius' },
    3: { label: 'Part 3: Revolution c1800–c1900', dateChip: 'c1800–c1900', side: 'left', color: '#047857', search: 'Germ Theory' },
    4: { label: 'Part 4: Modern c1900–Present', dateChip: 'c1900–Present', side: 'right', color: '#b91c1c', search: 'NHS' },
  };

  const ktChildren = specData.sections.map((sec, sIdx) => {
    const ktNum = sec.keyTopicNumber || sIdx + 1;
    const meta = ktLabels[ktNum];
    const secTitleClean = cleanSpecText(sec.title || sec.keyTopic);
    const fullKtSpecDump = sec.topics
      .map((t) => `${cleanSpecText(t.title)}: ${t.points.map(cleanSpecText).join('; ')}`)
      .join(' | ')
      .replace(/\(incl\.\s*/gi, '')
      .replace(/[()]/g, '');

    const subChildren = sec.topics.map((top, tIdx) => {
      const lessonIdx = (ktNum - 1) * 4 + tIdx;
      const lesson = unitData.lessons[lessonIdx];
      const code = `${ktNum}.${tIdx + 1}`;
      const cleanTopTitle = cleanSpecText(top.title);
      const shortSubTitle = trunc(`${code} ${cleanTopTitle}`, 38);
      const q2Chain = lesson.workbook_stages
        .slice(0, 3)
        .map((s) => trunc(s.title, 24))
        .join(' → ');

      const groups = [
        { idSuffix: 's1', stages: [0, 1], label: trunc(`${lesson.workbook_stages[0].title} & ${lesson.workbook_stages[1].title}`, 40) },
        { idSuffix: 's2', stages: [2, 3, 4], label: trunc(`${lesson.workbook_stages[2].title} to ${lesson.workbook_stages[4].title}`, 40) },
      ];

      const ring3Nodes = groups.map((g) => {
        const ring4Nodes = g.stages.map((stIdx, cIdx) => {
          const st = lesson.workbook_stages[stIdx];
          const blk = lesson.narrative_blocks[stIdx];
          const bolds = extractBoldTermsFromHtml(blk.text);
          const descItems = String(st.desc || '')
            .split('•')
            .map((x) => stripParens(x).trim())
            .filter(Boolean);
          const tagPool = ['Q1 Utility', 'Q2 Significance', 'Q3 Compare', 'Q4 Factors'];
          const r4Label =
            cIdx === 0
              ? trunc(`${descItems[0] || st.title} → ${descItems[1] || 'Impact'}`, 46)
              : trunc(st.title, 46);

          const twig1 = trunc(`${descItems[0] || bolds[0] || st.date}: ${stripParens(st.trigger).split(',')[0]}`, 44);
          const twig2 = trunc(`${descItems[1] || bolds[1] || 'Impact'}: ${stripParens(st.connective).split(',')[0]}`, 44);

          return {
            id: `kt${ktNum}_${tIdx + 1}_${g.idSuffix}_c${cIdx + 1}`,
            tier: 4,
            tag: tagPool[(stIdx + tIdx) % tagPool.length],
            label: r4Label,
            lessonIndex: lessonIdx,
            stageIndex: stIdx,
            searchTerm: bolds[0] || descItems[0] || st.title,
            gloss: `${stripParens(st.trigger)} ${stripParens(st.connective)}`,
            children: [
              {
                id: `kt${ktNum}_${tIdx + 1}_${g.idSuffix}_c${cIdx + 1}_t1`,
                tier: 5,
                label: twig1,
                lessonIndex: lessonIdx,
                stageIndex: stIdx,
                searchTerm: bolds[0] || st.title,
                gloss: twig1,
              },
              {
                id: `kt${ktNum}_${tIdx + 1}_${g.idSuffix}_c${cIdx + 1}_t2`,
                tier: 5,
                label: twig2,
                lessonIndex: lessonIdx,
                stageIndex: stIdx,
                searchTerm: bolds[1] || bolds[0] || st.title,
                gloss: twig2,
              },
            ],
          };
        });

        return {
          id: `kt${ktNum}_${tIdx + 1}_${g.idSuffix}`,
          tier: 3,
          label: g.label,
          dateChip: lesson.workbook_stages[g.stages[0]].date,
          lessonIndex: lessonIdx,
          stageIndex: g.stages[0],
          searchTerm: lesson.vocab[0].term,
          gloss: g.stages.map((si) => lesson.narrative_blocks[si].level_4 || '').join(' '),
          children: ring4Nodes,
        };
      });

      return {
        id: `kt${ktNum}_${tIdx + 1}`,
        code,
        tier: 2,
        label: shortSubTitle,
        dateChip: lesson.visual_story_sheet.datesBadge,
        lessonIndex: lessonIdx,
        stageIndex: 0,
        searchTerm: lesson.vocab[0].term,
        q2Chain,
        gloss: `${cleanTopTitle}: ${top.points.map(cleanSpecText).join('; ').replace(/\(incl\.\s*/gi, '').replace(/[()]/g, '')}`,
        children: ring3Nodes,
      };
    });

    return {
      id: `kt${ktNum}`,
      keyTopicNumber: ktNum,
      tier: 1,
      side: meta.side,
      color: meta.color,
      label: meta.label,
      dateChip: meta.dateChip,
      lessonIndex: (ktNum - 1) * 4,
      stageIndex: 0,
      searchTerm: meta.search,
      gloss: `${secTitleClean} — ${fullKtSpecDump}`,
      children: subChildren,
    };
  });

  return {
    unitId: UNIT_ID,
    schemaVersion: 'v9-5ring-twigs',
    optionCode: '8145/2A/A',
    paperType: 'AQA Paper 2A',
    paperLabel: 'AQA Paper 2 · Section A (Thematic Study)',
    courseTitle: 'Britain: Health and the People, c1000 to the Present Day',
    examDateBoundary: 'c1000–Present',
    disclaimer: 'Aligned to AQA GCSE (9–1) History (8145/2A/A). Independent educational resource — not endorsed by AQA.',
    contextBoundaryNote:
      'Traces 1,000 years of British disease, surgery, and public health across four eras (Medieval, Renaissance, 19th-Century Revolution, Modern) weighed through AQA’s 7 named factors.',
    root: {
      id: 'root',
      tier: 0,
      label: 'Health & the People',
      subLabel: 'AQA 8145/2A/A',
      dateChip: 'c1000–Present',
      gloss:
        'A thousand-year thematic study of how War, Superstition & Religion, Chance, Government, Communication, Science & Technology, and Role of the Individual shaped British medicine and public health.',
      children: ktChildren,
    },
  };
}

// ============================================================================
// 4. SPECIFICATION TREE (`spec_trees/aqa_health_people.json`)
// ============================================================================
function buildSpecTreeSidecar() {
  const rescueTop10 = [
    {
      year: 'c1000–c1500',
      event: 'Four Humours, Galen, Islamic Medicine & John of Arderne',
      significance:
        'Church-backed Galenic ideas dominated medieval training, while Rhazes, Avicenna, Abulcasis, and English surgeon John of Arderne preserved and advanced practical skill.',
    },
    {
      year: '1165–1388',
      event: 'Monastic Hygiene, Towns, Black Death (1348) & Statute of Cambridge',
      significance:
        'Monasteries built lead pipes and flushing drains while crowded towns suffered leaking cesspits; the 1348–50 Black Death killed 30–40% without changing medical theory.',
    },
    {
      year: '1536–1660',
      event: 'Vesalius (1543), Paré (1536), Harvey (1628) & Royal Society (1660)',
      significance:
        'Printing and direct experiments broke Galenic anatomy and physiology—though conservative doctors and lack of germ theory limited immediate everyday cures.',
    },
    {
      year: '1665–1796',
      event: 'Great Plague (1665), Voluntary Hospitals, John Hunter & Edward Jenner',
      significance:
        'Tougher 1665 quarantine, 1700s voluntary hospitals (Guy’s, Coram), Hunter’s scientific surgery, and Jenner’s 1796 smallpox vaccine launched Enlightenment change.',
    },
    {
      year: '1847–1900',
      event: 'Simpson’s Chloroform (1847), Lister (1865) & Aseptic Theatres',
      significance:
        'Anaesthetics conquered pain yet triggered the Black Period until Lister’s carbolic acid (1865) and 1890s steam-sterilised aseptic theatres conquered wound infection.',
    },
    {
      year: '1861–1909',
      event: 'Pasteur’s Germ Theory (1861), Koch’s Microbes & Ehrlich’s Salvarsan 606',
      significance:
        'Proving specific microbes caused disease overturned 2,000 years of miasma and unlocked vaccines (anthrax, rabies, typhoid) and targeted chemical magic bullets.',
    },
    {
      year: '1842–1875',
      event: 'Chadwick, John Snow (1854), Great Stink, Bazalgette & 1875 Health Act',
      significance:
        'Snow’s Soho spot map, Bazalgette’s London sewers, Germ Theory, and 1867 urban votes ended laissez-faire permanently in Disraeli’s compulsory 1875 Public Health Act.',
    },
    {
      year: '1928–1945',
      event: 'Penicillin (Fleming, Florey, Chain, US WWII) & Pharmaceutical Boom',
      significance:
        'Chance, Oxford biochemistry, and $80m US wartime loans produced 2.3 million doses for D-Day—sparking antibiotics, the 1968 Medicines Act, and modern MRSA debates.',
    },
    {
      year: '1914–2003',
      event: 'WWI/WWII Surgery (Gillies, McIndoe), DNA (1953), CT/MRI & Keyhole',
      significance:
        'World wars scaled blood banks, X-rays, and plastic surgery; peacetime computing delivered DNA genetics, 1971 CT/MRI scanners, radiotherapy, transplants, and keyhole robotics.',
    },
    {
      year: '1906–Present',
      event: 'Liberal Reforms (1906–11), Beveridge (1942), 1948 NHS & Modern Campaigns',
      significance:
        'Poverty surveys and two world wars drove Britain from laissez-faire to Bevan’s universal 1948 NHS, now balancing £180bn+ costs, ageing, smoking bans, sugar tax, and epidemics.',
    },
  ];

  const fences = {
    1: {
      fence: 'c1000–c1500',
      warn: 'Part 1 focuses strictly on Medieval Britain (c1000–c1500): supernatural/humoral ideas, Islamic medicine, barber-surgeons, John of Arderne, monasteries vs towns, and the 1348 Black Death.',
    },
    2: {
      fence: 'c1500–c1800',
      warn: 'Part 2 tracks Renaissance & Enlightenment change (c1500–c1800): Vesalius, Paré, Harvey, quackery, 1665 Great Plague, voluntary hospitals, John Hunter, and Edward Jenner (plus 1853 vaccination legacy).',
    },
    3: {
      fence: 'c1800–c1900',
      warn: 'Part 3 covers the 19th-Century Revolution (c1800–c1900): Simpson, Lister, aseptic surgery, Pasteur, Koch, Ehrlich, industrial slums, cholera, Chadwick, Snow, Great Stink, Bazalgette, and 1875 Act.',
    },
    4: {
      fence: 'c1900–Present',
      warn: 'Part 4 covers Modern Medicine (c1900–Present): penicillin, pharma & resistance, WWI/WWII surgery, DNA/scanners/keyhole, Booth & Rowntree, Liberal Reforms, Beveridge, 1948 NHS, and 21st-century public health.',
    },
  };

  const keyTopics = specData.sections.map((sec, sIdx) => {
    const ktNum = sec.keyTopicNumber || sIdx + 1;
    const f = fences[ktNum];
    const secTitleClean = cleanSpecText(sec.title || sec.keyTopic);
    const subTopics = sec.topics.map((top, tIdx) => {
      // Spec 3.1 (Germ Theory) aligns with Lesson 10 (idx 9); 3.2 (Surgery) aligns with Lesson 9 (idx 8)
      const lessonIdx = ktNum === 3 && tIdx === 0 ? 9 : ktNum === 3 && tIdx === 1 ? 8 : (ktNum - 1) * 4 + tIdx;
      const lesson = unitData.lessons[lessonIdx];
      const code = `${ktNum}.${tIdx + 1}`;
      const cleanTopTitle = cleanSpecText(top.title);
      const cleanPoints = top.points.map(cleanSpecText);
      const anchors = [
        {
          id: `kt${ktNum}_${tIdx + 1}_a1`,
          title: `${lesson.workbook_stages[0].title} & ${lesson.workbook_stages[1].title}`,
          dateTag: lesson.workbook_stages[0].date,
          lessonIndex: lessonIdx,
          recallPrompt: lesson.workbook_stages[0].question,
          facts: [
            getStageLevel4(lesson, 0),
            getStageLevel4(lesson, 1),
            `Specification focus: ${cleanPoints.slice(0, Math.ceil(cleanPoints.length / 2)).join('; ').replace(/[()]/g, '')}.`,
          ],
          examLens: {
            lensType: 'AQA Paper 2 Sec A (8145/2A/A)',
            points: [
              { label: 'Q1 Source Utility (8m)', text: `Evaluate visual/written details, exact-date provenance, and contextual knowledge on ${lesson.workbook_stages[0].title.toLowerCase()}.` },
              { label: 'Q2 Explain Significance (8m)', text: `Weigh BOTH short-term impact at the time AND long-term significance across later centuries.` },
              { label: 'Q3 Compare Two Periods (8m)', text: `Develop two explicit thematic comparisons grounded in both periods’ broader historical context.` },
            ],
          },
          questionSearchTerm: lesson.vocab[0].term.toLowerCase(),
        },
        {
          id: `kt${ktNum}_${tIdx + 1}_a2`,
          title: `${lesson.workbook_stages[2].title}, ${lesson.workbook_stages[3].title} & ${lesson.workbook_stages[4].title}`,
          dateTag: lesson.workbook_stages[3].date,
          lessonIndex: lessonIdx,
          recallPrompt: lesson.workbook_stages[3].question,
          facts: [
            getStageLevel4(lesson, 2),
            getStageLevel4(lesson, 3),
            `${getStageLevel4(lesson, 4)} (${cleanPoints.slice(Math.ceil(cleanPoints.length / 2)).join('; ').replace(/[()]/g, '')}).`,
          ],
          examLens: {
            lensType: 'AQA Paper 2 Sec A (8145/2A/A)',
            points: [
              { label: 'Q1 Utility Trap', text: `Never criticise a source for events after its date; analyse cartoons’ serious satirical purpose.` },
              { label: 'Q3 Cross-Era Bridge', text: `Link ${lesson.visual_story_sheet.datesBadge} directly to another era to prove thematic mastery.` },
              { label: 'Q4 Factor Essay (16m + 4 SPaG)', text: `Weigh the named AQA factor against alternative factor(s) across 2+ chronological eras with explicit factor links and a sustained verdict.` },
            ],
          },
          questionSearchTerm: lesson.vocab[2].term.toLowerCase(),
        },
      ];

      return {
        id: `kt${ktNum}_${tIdx + 1}`,
        code,
        title: cleanTopTitle,
        dateFence: lesson.visual_story_sheet.datesBadge,
        outsideFenceTrap: f.warn,
        linkedLessonIndices: [lessonIdx],
        anchors,
      };
    });

    return {
      id: `kt${ktNum}`,
      number: ktNum,
      title: secTitleClean,
      dateFence: f.fence,
      outsideFenceWarning: f.warn,
      subTopics,
    };
  });

  return {
    unitId: UNIT_ID,
    optionCode: '8145/2A/A',
    paperLabel: 'AQA Paper 2 · Section A (Thematic Study)',
    courseTitle: 'Britain: Health and the People, c1000 to the Present Day',
    examDateBoundary: 'c1000–Present',
    disclaimer: 'Aligned to AQA GCSE (9–1) History (8145/2A/A). Independent educational resource — not endorsed by AQA.',
    nonExaminedContextNote:
      'Ancient Greek (Hippocrates) and Roman (Galen) ideas provide essential foundational context; every exam answer must stay rooted in British medicine and public health from c1000 to the present day.',
    rescueTop10,
    keyTopics,
  };
}

// ============================================================================
// 5. COURSE GLOSSARY & TEACHER GUIDANCE SIDECARS
// ============================================================================
function buildGlossarySidecar() {
  const seen = new Set();
  const out = [];
  for (const lesson of unitData.lessons) {
    for (const v of lesson.vocab) {
      const key = v.term.toLowerCase();
      if (seen.has(key)) continue;
      seen.add(key);
      out.push({
        term: v.term,
        pronunciation: v.pronunciation || v.term,
        definition: v.definition,
      });
    }
  }
  return out;
}

function buildTeacherGuidanceSidecar() {
  const lessonsObj = {};
  unitData.lessons.forEach((l, idx) => {
    const pitfallByLesson = {
      0: {
        misconception: 'Blurring natural (Four Humours) and supernatural (God, prayer, astrology) causes and cures in medieval medicine.',
        correction: 'Contrast physical humoral treatments (bloodletting, purging) with spiritual/astrological practices (Zodiac charts, pilgrimages).'
      },
      1: {
        misconception: 'Overestimating medieval surgical capabilities or assuming pre-1100 England lacked herbal tradition.',
        correction: 'Emphasise shock, haemorrhage, and sepsis barriers alongside early English manuals like Bald’s Leechbook (c950–1000) and John of Arderne’s 50%+ survival rate.'
      },
      5: {
        misconception: 'Writing Q3 comparisons as two chronological paragraphs rather than thematic similarities across 1348 and 1665, or ignoring 18th-century hospital shifts.',
        correction: 'Compare causes (miasma), civic orders, and cures side-by-side, and note how 18th-century voluntary hospitals began shifting from medieval care toward cure.'
      },
      7: {
        misconception: 'Confusing smallpox inoculation with Jenner’s cowpox vaccination or treating Gillray’s 1802 cow-sprouting cartoon literally on Q1.',
        correction: 'Teach Gillray as Anti-Vaccine Society satire reflecting fears of injecting animal matter, decades before Pasteur proved why immunity worked.'
      },
      8: {
        misconception: 'Confusing anaesthetics (pain relief: chloroform 1847) with antiseptics (germ control: carbolic acid 1865) and the "Black Period of Surgery".',
        correction: 'Explain why painless chloroform initially allowed deeper, longer cuts with unwashed hands—spiking post-operative gangrene until Lister applied Pasteur’s Germ Theory.'
      },
      9: {
        misconception: 'Chronological blurring—claiming Edward Jenner or Florence Nightingale discovered germs or knew Germ Theory.',
        correction: 'Anchor Germ Theory strictly to Louis Pasteur (1861) and Robert Koch’s microbe staining (1876–83), 65+ years after Jenner’s 1796 vaccine.'
      },
      10: {
        misconception: 'Treating Edwin Chadwick and Dr John Snow as agreeing on causes of cholera or confusing the permissive 1848 Act with the 1875 Act.',
        correction: 'Contrast Chadwick’s miasma view and the voluntary 1848 Act with Snow’s waterborne Broad Street pump proof (1854) and Bazalgette/1875 compulsion.'
      },
      11: {
        misconception: 'Mixing up medicine/surgery breakthroughs (e.g. penicillin or plastic surgery) into Q4 essays specifically asking about Public Health.',
        correction: 'Warn pupils that citing penicillin or Gillies/McIndoe inside a Q4 Public Health essay scores 0 marks for those paragraphs; skip long zero-mark intros too.'
      },
      14: {
        misconception: 'Describing Winston Churchill literally in the 1942 Beveridge cartoon on Q1 rather than analysing wartime welfare demand and political motive.',
        correction: 'Model Q1 attribution and wartime context: Britain’s public demanded post-war security against the Five Giants after Blitz solidarity.'
      }
    };
    const mergedMisconceptions = [...(l.teacher_notes.misconceptions || [])];
    if (pitfallByLesson[idx]) mergedMisconceptions.push(pitfallByLesson[idx]);
    lessonsObj[l.id] = {
      curriculum_link: l.teacher_notes.curriculum_link,
      discussion_question: l.enquiry,
      discussion_guidance: getStageLevel4(l, 4),
      misconceptions: mergedMisconceptions,
      send_adaptation: l.teacher_notes.send_adaptation,
      stretch_challenge: l.teacher_notes.stretch_challenge,
      safeguarding_impartiality:
        idx === 3 || idx === 5
          ? 'Handle epidemic mass mortality (1348 Black Death, 1665 Great Plague) with calm historical sensitivity, noting antisemitic scapegoating on mainland Europe without graphic sensationalism.'
          : idx === 12 || idx === 13
            ? 'Teach wartime facial injuries (Gillies/McIndoe), shell shock, and the 1957–61 thalidomide tragedy with dignified clinical focus on medical care, rehabilitation, and drug-safety ethics.'
            : idx === 15
              ? 'Ensure balanced, non-partisan discussion of modern NHS funding, private partnerships, and public-health campaigns (smoking, sugar tax, COVID-19 vaccines).'
              : null,
      source_context: l.teacher_notes.source_context,
    };
  });

  return {
    unit_id: UNIT_ID,
    unit_overview: {
      curriculum_focus:
        'AQA GCSE (9–1) History Paper 2 Section A Option AA: Britain: Health and the People, c1000 to the Present Day (8145/2A/A).',
      disciplinary_threads:
        'Strict AQA Paper 2A Tariffs (40 marks + 4 SPaG = 44 marks, 60 mins): Q1 How useful is Source A? (8m), Q2 Explain the significance of X (8m), Q3 Compare X and Y in two ways (8m), Q4 Factor evaluation essay across eras (16m + 4 SPaG) weighing War, Superstition & Religion, Chance, Government, Communication, Science & Technology, and Role of the Individual.',
      non_specialist_summary:
        'AQA Option 2A/A spans 1,000 years across four balanced Parts: Part 1 Medicine Stands Still (c1000–c1500), Part 2 The Beginnings of Change (c1500–c1800), Part 3 A Revolution in Medicine (c1800–c1900), and Part 4 Modern Medicine (c1900–Present).',
    },
    lessons: lessonsObj,
  };
}

// ============================================================================
// 6. PLENARY ARENA CORNERS, STANDOFFS & 16-QUESTION UNSEEN MOCK BANK
// ============================================================================
const CORNER_STYLES = [
  { corner: 'Corner 1', location: 'Front Left', color: '#dc2626', bg: '#fef2f2', border: '#fca5a5', badgeBg: '#fee2e2' },
  { corner: 'Corner 2', location: 'Front Right', color: '#2563eb', bg: '#eff6ff', border: '#93c5fd', badgeBg: '#dbeafe' },
  { corner: 'Corner 3', location: 'Back Left', color: '#d97706', bg: '#fffbeb', border: '#fcd34d', badgeBg: '#fef3c7' },
  { corner: 'Corner 4', location: 'Back Right', color: '#059669', bg: '#f0fdf4', border: '#86efac', badgeBg: '#dcfce7' },
];

function buildArenaCornersJs() {
  const out = {};
  unitData.lessons.forEach((l) => {
    const fc = l.four_corners;
    out[l.id] = {
      enquiry: fc.prompt,
      corners: fc.corners.map((c, idx) => {
        const body = c.summary || c.text || '';
        return {
          ...CORNER_STYLES[idx],
          label: c.label.toUpperCase(),
          title: c.label,
          detail: body,
          starter: `&ldquo;Our corner (${c.label}) mattered most because ${body.charAt(0).toLowerCase()}${body.slice(1).replace(/\.$/, '')}.&rdquo;`,
        };
      }),
    };
  });
  return `/**
 * ARENA FOUR CORNERS: Britain: Health and the People, c1000–Present (aqa_health_people)
 * 16 Curated Evaluative Historical Debates across Parts 1–4 (AQA 8145/2A/A).
 */
export const AQA_HEALTH_PEOPLE_CORNERS = ${JSON.stringify(out, null, 2)};\n`;
}

const STANDOFF_DEBATES = [
  {
    prompt: 'What held medieval medical theory back more: Church Orthodoxy or Lack of Scientific Tools?',
    left: { name: 'Historian A: Religious Control', title: 'Church Protection of Galen', points: ['The Church approved Galen’s belief in one Creator, restricted human dissection, and imprisoned Roger Bacon.', 'Treating Latin textbooks as sacred discouraged physicians from questioning humoral dogma.'] },
    right: { name: 'Historian B: Material Limits', title: 'No Microscopes or Printing', points: ['Without microscopes, nobody could see invisible microbes—making miasma and humours seem logical.', 'Without the printing press, hand-copied manuscripts stayed rare and slow to compare across Europe.'] },
  },
  {
    prompt: 'Who contributed more to practical medieval healing: Islamic Scholars or Everyday British Healers?',
    left: { name: 'Historian A: Islamic Scholarship', title: 'Rhazes, Avicenna & Abulcasis', points: ['Bimaristans, the Canon of Medicine, and 200 surgical tools preserved Greek texts and transformed European universities.', 'Abulcasis’s catgut stitches and Rhazes’s measles-smallpox distinction outpaced Western Europe for centuries.'] },
    right: { name: 'Historian B: Local British Care', title: 'Arderne, Apothecaries & Wise Women', points: ['Ordinary English villagers relied on wise women’s genuinely effective honey, garlic, and willow-bark cures.', 'John of Arderne’s 50% fistula survival rate and English Practica proved local surgical ingenuity.'] },
  },
  {
    prompt: 'Why were medieval towns so much dirtier than monasteries: Lack of Money or Lack of Knowledge?',
    left: { name: 'Historian A: Financial & Civic Limits', title: 'No Tax Base or Inspectors', points: ['Canterbury’s 1165 lead conduits prove medieval engineers knew how to build clean water systems.', 'Towns lacked monastic wealth, regular local taxation, and inspectors to enforce the 1388 Statute of Cambridge.'] },
    right: { name: 'Historian B: Scientific Ignorance', title: 'Miasma Blindness', points: ['Believing only foul smells caused disease meant towns dug cesspits straight beside clear-looking drinking wells.', 'Even royal writs like Edward III’s 1349 ordinance fought bad air rather than waterborne germs.'] },
  },
  {
    prompt: 'Was the Black Death (1348–50) a Catalyst for Change or Proof of Medical Stagnation?',
    left: { name: 'Historian A: Social & Civic Shift', title: 'Wages, Quarantine & Ordinances', points: ['Losing 30–40% of Britons shattered feudal serfdom, raised wages, and sparked the 1381 Peasants’ Revolt.', 'Ports introduced 40-day quarantine while Edward III and Parliament passed anti-pollution ordinances.'] },
    right: { name: 'Historian B: Medical Continuity', title: 'Unshaken Humours & Faith', points: ['Flagellants, herbal posies, and bleeding completely failed to stop mortality.', 'Astrology, miasma, and Galenic bloodletting survived almost untouched for another three centuries.'] },
  },
  {
    prompt: 'Did Renaissance Pioneers (Vesalius, Paré, Harvey) Transform Medicine Immediately or Only Long Term?',
    left: { name: 'Historian A: Immediate Limits', title: 'Bleeding Still Dominated', points: ['Conservative doctors mocked Harvey, his practice shrank, and royal physicians still bled Charles II in 1685.', 'Better anatomy and blood circulation could not explain or cure wound infection or epidemic plague.'] },
    right: { name: 'Historian B: Decisive Turning Point', title: 'Galen Broken Forever', points: ['Vesalius exposed 300+ Galenic errors (1543), Paré ended hot oil (1536), and Harvey proved circulation (1628).', 'Backed by the printing press and Royal Society (1660), they launched the modern scientific method.'] },
  },
  {
    prompt: 'How much had everyday healthcare really improved by 1750: Genuine Progress or Persistent Continuity?',
    left: { name: 'Historian A: Genuine Progress', title: 'Voluntary Hospitals & Sydenham', points: ['Guy’s (1724) and Coram’s Foundling Hospital (1741) shifted care from prayer to medical cure and ward training.', 'Cinchona bark genuinely cured malaria while 1665 Lord Mayor’s Orders tightened civic quarantine.'] },
    right: { name: 'Historian B: Stubborn Continuity', title: 'Quacks & 1665 Miasma', points: ['Unregulated quackery flooded newspapers with alcoholic and mercury-laced patent medicines.', 'During the 1665 Great Plague, beak masks and killing 200,000 cats showed causes stayed misunderstood.'] },
  },
  {
    prompt: 'Was John Hunter the True Father of Scientific Surgery, or Did 18th-Century Limits Hold Him Back?',
    left: { name: 'Historian A: Scientific Pioneer', title: '1785 Aneurysm & 14,000 Specimens', points: ['Hunter’s 1785 operation saved a coachman’s leg through animal-experiment logic instead of amputation.', 'Training hundreds of pupils like Edward Jenner permanently raised surgeons’ scientific status.'] },
    right: { name: 'Historian B: Pre-Victorian Reality', title: 'Pain, Sepsis & Exclusion', points: ['Without anaesthetics or germ theory, nearly half of hospital amputation patients still died of sepsis.', 'Professionalisation via male colleges pushed experienced female midwives and healers out of practice.'] },
  },
  {
    prompt: 'What mattered more in conquering smallpox: Edward Jenner’s 1796 Discovery or Government Compulsion?',
    left: { name: 'Historian A: Individual Genius', title: 'Jenner’s Experimental Proof', points: ['Testing Sarah Nelmes’s cowpox on James Phipps (1796) replaced risky live inoculation with safe vaccination.', 'Publishing his 1798 Inquiry overcame Royal Society snobbery and inspired global adoption.'] },
    right: { name: 'Historian B: State Action', title: '£30,000 Grants & 1853/1871 Laws', points: ['Gillray’s satire, religious fears, and inoculator hostility stalled voluntary uptake for decades.', 'Only Parliament’s 1840 free Act, 1853 compulsory Act, and 1871 Vaccination Officers made deaths plummet.'] },
  },
  {
    prompt: 'Which Victorian Breakthrough Transformed Surgery More: Simpson’s Chloroform or Lister’s Carbolic Acid?',
    left: { name: 'Historian A: Conquering Pain', title: 'Chloroform (1847) & Snow’s Inhaler', points: ['Ended terrifying speed-amputations and let surgeons perform delicate, unhurried internal procedures.', 'Queen Victoria’s 1853 endorsement made modern pain-free childbirth and surgery respectable.'] },
    right: { name: 'Historian B: Conquering Sepsis', title: 'Lister (1865) & Asepsis', points: ['Anaesthetics alone worsened deaths during the Black Period until Lister cut mortality from 46% to 15%.', 'Lister’s link to Germ Theory led directly to Bergmann’s steam autoclaves and sterile 1890s theatres.'] },
  },
  {
    prompt: 'Who did more to build modern microbiology: Louis Pasteur or Robert Koch?',
    left: { name: 'Historian A: Theoretical Genius', title: 'Pasteur’s Germ Theory & Vaccines', points: ['Pasteur’s 1861 swan-neck flasks smashed spontaneous generation and directly inspired Joseph Lister.', 'His weakened-germ principle (1879–85) created vaccines for chicken cholera, anthrax, and human rabies.'] },
    right: { name: 'Historian B: Practical Method', title: 'Koch’s Agar, Dyes & Specific Germs', points: ['Koch invented solid agar plates and chemical staining to isolate specific human killers: anthrax, TB (1882), cholera (1883).', 'Koch’s dye methods directly inspired Paul Ehrlich’s Salvarsan 606 and silenced British Lister critics.'] },
  },
  {
    prompt: 'Who deserves more credit for exposing Britain’s sanitary crisis: Edwin Chadwick or Dr John Snow?',
    left: { name: 'Historian A: National Reformer', title: 'Chadwick’s 1842 Report & 1848 Act', points: ['Chadwick’s bestseller used stark Manchester vs Rutland tables to persuade taxpayers filth raised poor rates.', 'He drove Britain’s very first national Public Health Act (1848) despite fierce laissez-faire opposition.'] },
    right: { name: 'Historian B: Scientific Detective', title: 'Snow’s 1854 Waterborne Proof', points: ['Chadwick still believed in miasma; Snow’s Broad Street spot map and Grand Experiment proved cholera was waterborne.', 'Snow founded modern epidemiology and showed why clean drinking water—not just sweeping smells—saved lives.'] },
  },
  {
    prompt: 'What finally killed Victorian Laissez-Faire in 1875: Science (Germ Theory) or Politics (1867 Votes)?',
    left: { name: 'Historian A: Scientific Proof', title: 'Pasteur (1861) & Bazalgette', points: ['Once Germ Theory proved sewage carried lethal microbes, Dirty Party excuses collapsed completely.', 'Bazalgette’s London sewers (1858–65) gave visible proof that engineering permanently wiped out cholera.'] },
    right: { name: 'Historian B: Democratic Pressure', title: 'Great Stink & 1867 Reform Act', points: ['Parliament ignored Snow in 1854 and only funded London sewers when the 1858 Great Stink choked MPs.', 'Giving over one million urban working men the vote in 1867 forced Disraeli to pass the compulsory 1875 Act.'] },
  },
  {
    prompt: 'What was the decisive factor in penicillin’s triumph: Chance & Science or WWII & US Government?',
    left: { name: 'Historian A: Lab Discovery & Purification', title: 'Fleming, Florey & Chain', points: ['Without Fleming’s observant 1928 eye and Florey, Chain, and Heatley’s 1940 Oxford purification, no drug existed.', 'Their mouse and Albert Alexander trials proved pure penicillin cured lethal internal sepsis.'] },
    right: { name: 'Historian B: Wartime Scaling', title: 'WWII & $80m US Loans', points: ['Fleming’s paper sat ignored for ten years, and bombed British factories could not mass-produce penicillin.', 'Only WWII casualty urgency and $80m US government loans delivered 2.3 million doses for D-Day.'] },
  },
  {
    prompt: 'Did Two World Wars or Post-1945 Peacetime Science Transform Modern Surgery More?',
    left: { name: 'Historian A: Wartime Catalyst', title: 'Blood Banks & Plastic Surgery', points: ['WWI scaled mobile X-rays, Thomas Splints, 1917 blood banks, shell shock care, and Gillies’s facial grafts.', 'WWII drove McIndoe’s saline burns care and psychological rehabilitation via the Guinea Pig Club.'] },
    right: { name: 'Historian B: Peacetime Revolution', title: 'DNA, CT/MRI & Keyhole Robotics', points: ['WWI blood banks still depended on peacetime Landsteiner (1901) and Röntgen (1895).', 'Since 1945, peacetime science unlocked DNA (1953), Hounsfield’s CT (1971), transplants (1967), and keyhole robotics.'] },
  },
  {
    prompt: 'Which milestone mattered more in creating the Welfare State: 1906–11 Liberal Reforms or WWII & Beveridge?',
    left: { name: 'Historian A: Breaking the Ice', title: 'Liberal Social Reforms (1906–11)', points: ['Prompted by Booth, Rowntree, and the Boer War, Free School Meals, 1908 Pensions, and 1911 National Insurance ended pure Poor Law rules.', 'Established the vital precedent of state-backed sick pay and panel doctors.'] },
    right: { name: 'Historian B: Universal Vision', title: 'WWII & 1942 Beveridge Report', points: ['1911 insurance excluded wives, children, and hospital stays, leaving 1930s families suffering.', 'WWII evacuation, free EMS hospitals, and Beveridge’s 600,000-copy Five Giants blueprint won universal care for all.'] },
  },
  {
    prompt: 'Across 1,000 years (c1000–Present), has Science & Technology or Government been the main driver of health?',
    left: { name: 'Historian A: Science & Technology', title: 'Core Breakthrough Engine', points: ['Government could not cure what science did not understand—from medieval ordinances to Chadwick’s miasma.', 'Microscopes, Germ Theory (1861), anaesthetics, penicillin, DNA, and CT/MRI created every genuine medical leap.'] },
    right: { name: 'Historian B: Government Delivery', title: 'Nationwide Scale & Access', points: ['Discoveries stayed limited to the rich until states enforced them—Jenner needed 1853/1871 laws, Snow needed 1875 Act.', 'Only US wartime loans scaled penicillin and only Bevan’s 1948 NHS delivered modern science free to every Briton.'] },
  },
];

function buildArenaStandoffsJs() {
  const out = {};
  unitData.lessons.forEach((l, idx) => {
    const st = STANDOFF_DEBATES[idx];
    out[l.id] = {
      title: st.prompt,
      subtitle: l.title,
      roleA: {
        name: st.left.name,
        title: st.left.title,
        objective: st.left.points.join(' '),
        starter: `&ldquo;As ${st.left.name}, the historical evidence shows ${st.left.title.toLowerCase()} mattered most because...&rdquo;`,
        keyTerms: l.vocab.slice(0, 4).map((v) => v.term),
      },
      roleB: {
        name: st.right.name,
        title: st.right.title,
        objective: st.right.points.join(' '),
        starter: `&ldquo;As ${st.right.name}, ${st.right.title.toLowerCase()} is far more convincing because...&rdquo;`,
        keyTerms: l.vocab.slice(4, 8).map((v) => v.term),
      },
    };
  });
  return `/**
 * ARENA STANDOFFS: Britain: Health and the People, c1000–Present (aqa_health_people)
 * 16 Respectful Historiographical Evaluation Debates across Parts 1–4 (AQA 8145/2A/A).
 */
export const AQA_HEALTH_PEOPLE_STANDOFFS = ${JSON.stringify(out, null, 2)};\n`;
}

// 16 Unseen AQA Paper 2A Additional Practice Questions across Lessons 1–16 (Strict Object model_tiers!)
const EXTRA_BANK_ITEMS = [
  {
    lessonId: 'lesson_1_1', qCode: 'Q2', type: 'aqa_significance_8', marks: 8, targetMins: 10,
    questionText: 'Explain the significance of the Christian Church in the development of medieval medicine (c1000–c1500).',
    l1: 'The Church ran over 1,100 hospitals and copied old medical books, but it also stopped doctors questioning Galen.',
    l2: 'In the medieval era, the Christian Church was positively significant for founding over 1,100 hospitals like St Bartholomew’s (1123), setting up early universities, and preserving Greek and Arabic manuscripts in monasteries. However, its significance was also negative because backing Galen’s belief in one Creator, restricting human dissection, and imprisoning Roger Bacon froze medical theory until the Renaissance.',
    l4: '<p>The Christian Church was doubly significant in medieval British medicine, acting simultaneously as the main provider of charitable care and the chief barrier to theoretical progress. In the short term, Christian teaching that caring for the sick honoured God drove the founding of over 1,100 hospitals across England—including St Bartholomew’s in London (1123) and St Leonard’s in York—where monks and nuns provided clean bedding, broth, rest, and spiritual comfort. Monastic scriptoria also preserved ancient Greek and translated Islamic texts by hand, while the Church founded Europe’s earliest universities at Oxford, Cambridge, and Paris and built advanced monastic waterworks like Canterbury Priory’s 1165 lead pipes.</p><p>Yet across five centuries, the Church’s intellectual authority held back scientific breakthroughs severely. Because Claudius Galen taught that one intelligent Creator designed the human body, Church-run universities promoted his animal-based anatomy as unquestionable fact, restricted routine human dissection, and imprisoned critics like Franciscan monk Roger Bacon in the 1260s. Teaching that God sent disease to punish sin also encouraged pilgrimages and flagellants during the 1348 Black Death instead of investigating natural causes. In the longer term, breaking free from Church control through printing and Henry VIII’s closure of monasteries became essential before Renaissance pioneers like Vesalius and Harvey could rebuild medical science.</p>',
  },
  {
    lessonId: 'lesson_1_2', qCode: 'Q2', type: 'aqa_significance_8', marks: 8, targetMins: 10,
    questionText: 'Explain the significance of Islamic medicine and surgery in the development of medicine in medieval Britain.',
    l1: 'Islamic doctors like Rhazes, Avicenna, and Abulcasis wrote big medical books and made surgical tools that later came to Europe.',
    l2: 'In the medieval period, Islamic scholars preserved Greek texts lost in Europe and pushed knowledge further: Rhazes distinguished smallpox from measles, Avicenna wrote the million-word Canon of Medicine, and Abulcasis designed 200 surgical tools and catgut stitches. Translated into Latin via Spain and Italy after trade and the Crusades, Avicenna’s Canon became a core textbook at Oxford and Cambridge for centuries.',
    l4: '<p>Islamic medicine and surgery were hugely significant for medieval Britain because they rescued classical learning from collapse and supplied European universities with their most advanced medical textbooks for over five centuries. While Western Europe lost many ancient manuscripts after Rome fell, caliphs in Baghdad, Cairo, and Córdoba funded libraries and clean public <em>bimaristan</em> hospitals that trained students at the bedside. Leading scholars went far beyond copying: <strong>Rhazes</strong> (Al-Razi) emphasised clinical observation and became the first physician to distinguish smallpox clearly from measles, while <strong>Avicenna</strong> (Ibn Sina) compiled the million-word <em>Canon of Medicine</em> cataloguing 760 drugs and hundreds of illnesses. In surgery, <strong>Abulcasis</strong> (Al-Zahrawi) illustrated over two hundred instruments in <em>Al-Tasrif</em> and pioneered dissolving catgut stitches and silk artery ligatures centuries before Western Europe.</p><p>In the longer term, communication through Mediterranean trade, Spanish translation centres like Toledo, and Crusades contact carried Latin translations of Rhazes, Avicenna, and Abulcasis directly into Oxford and Cambridge. Avicenna’s <em>Canon</em> remained standard university reading across Britain until the seventeenth century. Although Islamic medicine’s survival also kept Galenic humoral theory authoritative, its insistence on clinical observation, practical surgery, and hospital organisation laid vital foundations for later Renaissance medical inquiry.</p>',
  },
  {
    lessonId: 'lesson_1_3', qCode: 'Q3', type: 'aqa_compare_8', marks: 8, targetMins: 10,
    questionText: 'Explain two ways in which public health in medieval towns and public health in early nineteenth-century industrial towns were similar.',
    l1: 'Both medieval towns and 19th-century industrial towns had dirty streets, leaking toilets near drinking water, and governments that did not stop pollution.',
    l2: 'Firstly, both periods suffered from human waste contaminating drinking water: medieval town cesspits leaked into shallow wells, while early industrial back-to-back courts shared overflowing privies right beside communal water pumps. Secondly, both lacked effective scientific knowledge and compulsory national laws: rulers believed in miasma rather than germs, and weak measures like the 1388 Statute of Cambridge or voluntary 1848 Public Health Act failed to force lasting cleanliness.',
    l4: '<p>One striking similarity between public health in medieval towns (c1200–1500) and early nineteenth-century industrial towns (c1800–1850) lay in the <strong>contamination of drinking water by human waste</strong>. In medieval London and York, residents drew water from polluted rivers and shallow wells dug immediately beside stone-lined cesspits that seeped sewage underground, while butchers and tanners dumped blood and chemicals into gutters. Five centuries later, despite Britain’s Industrial Revolution, exploding mill cities like Manchester and Leeds reproduced the exact same hazard on a deadlier scale: twenty or thirty cramped back-to-back houses shared one overflowing courtyard privy positioned right next to the neighbourhood water pump, driving Manchester labourers’ life expectancy down to just seventeen years.</p><p>A second fundamental similarity lay in <strong>scientific ignorance and weak government enforcement</strong>. In both eras, authorities blamed disease on foul-smelling <strong>miasma</strong> rather than invisible waterborne bacteria, meaning clear-looking polluted well water went unchecked until Dr John Snow (1854) and Louis Pasteur (1861). Politically, both periods resisted raising local taxes for expensive urban drainage: medieval town councils lacked funds or inspectors to enforce Edward III’s 1349 writ or the 1388 Statute of Cambridge permanently, just as Victorian laissez-faire MPs and the "Dirty Party" blocked compulsory reform under the weak voluntary 1848 Public Health Act until the compulsory 1875 Act.</p>',
  },
  {
    lessonId: 'lesson_1_4', qCode: 'Q3', type: 'aqa_compare_8', marks: 8, targetMins: 10,
    questionText: 'Explain two ways in which reactions to the Black Death (1348) and the Great Plague of London (1665) were similar.',
    l1: 'In both 1348 and 1665 people blamed God and bad smells (miasma), carried herbs, and locked sick people inside their houses.',
    l2: 'Firstly, beliefs about causes showed deep continuity: in both 1348 and 1665 Britons blamed an angry God, unusual planetary alignments or comets, and poisonous miasma air—knowing nothing about fleas or bacteria. Secondly, preventative methods remained very similar: citizens carried sweet-smelling herbs (posies in 1348; plague doctors’ beak masks in 1665), lit street fires, wealthy families fled to the countryside, and authorities imposed 40-day quarantine.',
    l4: '<p>One major similarity between reactions to the 1348 Black Death and the 1665 Great Plague of London lay in <strong>continuity of beliefs about what caused plague</strong>. Despite three hundred years separating the outbreaks—and despite Renaissance breakthroughs in anatomy by Vesalius (1543) and blood circulation by Harvey (1628)—ordinary Britons and educated physicians in 1665 still had no knowledge of bacteria or rat fleas. Just as medieval parishioners and Paris professors in 1348 blamed God punishing sin, planetary alignments, and corrupted air, Londoners in 1665 blamed divine wrath, comets, unbalanced humours, and foul <strong>miasma</strong>—filling weekly Bills of Mortality while still begging "Lord have mercy upon us."</p><p>A second clear similarity lay in <strong>practical attempts to block bad air and separate the sick</strong>. In both crises, wealthy landowners and monarchs fled crowded towns into the countryside while poor families stayed trapped inside. Remaining citizens tried to filter supposed miasma using sweet-smelling herbs—carrying medieval lavender posies in 1348 and hiring beak-masked plague doctors stuffed with herbs and vinegar in 1665—while town councils lit smoky street fires. Crucially, both outbreaks relied on <strong>forty-day quarantine</strong> to isolate suspected households, even though London’s 1665 Lord Mayor’s Orders enforced quarantine far more strictly with red crosses, female searchers, and armed watchmen than medieval councils had achieved.</p>',
  },
  {
    lessonId: 'lesson_2_1', qCode: 'Q2', type: 'aqa_significance_8', marks: 8, targetMins: 10,
    questionText: 'Explain the significance of Andreas Vesalius in the development of medicine in Britain.',
    l1: 'Andreas Vesalius dissected real human bodies and wrote a famous book in 1543 proving Galen made over 300 mistakes.',
    l2: 'In the short term, Vesalius’s 1543 book On the Fabric of the Human Body exposed over 300 errors in Galen’s animal-based anatomy (such as the one-piece jawbone and solid heart septum) and was copied in England by Thomas Geminus, though everyday cures barely changed. In the long term, Vesalius shattered blind obedience to ancient textbooks and established hands-on human dissection as the foundation of British anatomical training under William Harvey and John Hunter.',
    l4: '<p>Andreas Vesalius was profoundly significant in the development of British medicine because he delivered the first decisive scientific blow against ancient Galenic authority—even though his immediate impact on everyday patient survival remained limited. In the short term, Vesalius transformed anatomical study at the University of Padua by stepping down from the medieval lecturer’s chair to dissect executed human criminals with his own hands. Publishing <em>On the Fabric of the Human Body</em> (1543) with crisp Renaissance woodcuts reproduced cheaply by the printing press, he exposed over three hundred errors Galen had made by dissecting pigs and apes—proving the human jawbone was one bone, the breastbone had three parts, and the heart’s dividing wall contained no invisible holes. Copied rapidly in England by Thomas Geminus, his illustrations corrected university anatomy across Britain, although knowing exact bone structure did not yet cure infection or stop bloodletting.</p><p>In the longer term, Vesalius’s significance reshaped British medical methodology permanently. By proving that direct observation of real human bodies overruled ancient Greek texts, Vesalius unlocked the experimental mindset adopted by William Harvey (1628) and the Royal Society (1660), inspired eighteenth-century hospital dissection under John Hunter, and made accurate anatomical knowledge the essential prerequisite for nineteenth-century anaesthetics, antiseptics, and modern transplant surgery.</p>',
  },
  {
    lessonId: 'lesson_2_2', qCode: 'Q3', type: 'aqa_compare_8', marks: 8, targetMins: 10,
    questionText: 'Explain two ways in which eighteenth-century voluntary hospitals and medieval Christian hospitals were different.',
    l1: 'Medieval hospitals were run by monks and focused on prayer ("care, not cure"), whereas 18th-century voluntary hospitals employed real doctors to cure people.',
    l2: 'Firstly, their funding and management differed: medieval hospitals like St Bartholomew’s were run by monks and nuns as religious charities until Henry VIII closed monasteries, whereas 18th-century voluntary hospitals like Guy’s (1724) and Coram’s Foundling Hospital (1741) were funded by wealthy Enlightenment merchants and private subscriptions. Secondly, their medical purpose differed sharply: medieval hospices offered food, rest, and Mass ("care, not cure") without physicians, whereas voluntary hospitals employed doctors and surgeons to treat patients and train medical students on wards.',
    l4: '<p>One fundamental difference between medieval Christian hospitals (c1000–1500) and eighteenth-century voluntary hospitals lay in their <strong>core medical purpose</strong>. Medieval hospitals—such as St Leonard’s in York and most of England’s 1,100 small monastic hospices—operated strictly on the principle of "care, not cure." Rarely employing trained physicians or surgeons, monks and nuns offered clean sheets, wholesome broth, warmth, and seven daily church services so frail elderly residents or travellers could rest and prepare their souls. By contrast, Enlightenment voluntary hospitals such as Guy’s (1724), St George’s (1733), and Bristol Infirmary were founded explicitly to <em>treat and cure</em> sick working-class patients, employing skilled doctors, apothecaries, and surgeons—while Thomas Coram’s Foundling Hospital (1741) provided dedicated nursing and schooling for abandoned infants.</p><p>A second major difference lay in <strong>funding and medical training</strong>. Medieval hospitals were Church-run charities funded by abbey estates until Henry VIII’s Dissolution of the Monasteries wiped almost all of them out in the 1530s. In the booming commercial context of eighteenth-century Britain, voluntary hospitals were funded instead by wealthy merchants, philanthropists, and public subscribers. Crucially, these new wards evolved into Britain’s first practical teaching schools—allowing students to walk the wards beside pioneers like John Hunter rather than memorising medieval Latin manuscripts.</p>',
  },
  {
    lessonId: 'lesson_2_3', qCode: 'Q2', type: 'aqa_significance_8', marks: 8, targetMins: 10,
    questionText: 'Explain the significance of the 1745 separation of surgeons from barbers and the work of John Hunter in eighteenth-century Britain.',
    l1: 'Surgeons split from barbers in 1745 and John Hunter did experiments like saving a coachman’s leg in 1785 and collecting 14,000 specimens.',
    l2: 'In the short term, leaving barbers to form the Company of Surgeons (1745, Royal College 1800) and John Hunter’s scientific surgery—such as saving a coachman’s leg from a knee aneurysm in 1785 and preserving 14,000 anatomical specimens—lifted British surgery from a manual trade into a respected profession, though pain and infection remained deadly. In the long term, Hunter’s motto "Don’t think, try" trained hundreds of surgeons including Edward Jenner and laid the scientific groundwork for Victorian surgical breakthroughs.',
    l4: '<p>The 1745 split from barbers and the career of Scottish pioneer <strong>John Hunter</strong> were deeply significant in transforming British surgery from a lowly manual craft into an evidence-based medical science. In the short term, forming the independent <strong>Company of Surgeons (1745)</strong>—later chartered as the Royal College of Surgeons (1800)—replaced casual apprenticeships with hospital ward study and formal examinations. Hunter embodied this transformation: serving as an army surgeon in the Seven Years’ War, dissecting hundreds of cadavers, and assembling nearly <strong>14,000 preserved human and animal specimens</strong> (the Hunterian Museum), he proved careful anatomical experimentation saved lives. Most famously, in 1785 he applied animal-experiment findings on collateral blood flow to tie an artery above a coachman’s swollen knee aneurysm, saving the man’s leg without risky amputation. Even so, in the short term surgery stayed terrifyingly painful and lethal from sepsis until anaesthetics and antiseptics arrived, while professional male colleges excluded women healers.</p><p>In the longer term, Hunter’s teaching legacy reshaped British medicine across generations. Lecturing at St George’s Hospital and serving King George III, he instilled his experimental motto—<em>"Why think? Why not try the experiment?"</em>—into hundreds of British and American pupils, most famously <strong>Edward Jenner</strong> (1796). By uniting anatomy, pathology, and clinical observation, Hunter established the scientific culture that made Victorian and modern British surgery possible.</p>',
  },
  {
    lessonId: 'lesson_2_4', qCode: 'Q2', type: 'aqa_significance_8', marks: 8, targetMins: 10,
    questionText: 'Explain the significance of Edward Jenner’s 1796 vaccination in the prevention of disease in Britain.',
    l1: 'Edward Jenner used cowpox on James Phipps in 1796 to prevent smallpox, which saved lots of lives and was made compulsory in 1853.',
    l2: 'In the short term, Jenner’s 1796 cowpox vaccination replaced Lady Mary Montagu’s dangerous live smallpox inoculation with safe lifelong immunity, winning £30,000 in Parliamentary grants and cutting London deaths via the 1803 Royal Jennerian Society despite Gillray’s satire and inoculator opposition. In the long term, it led to Britain’s first compulsory health law (1853 Vaccination Act), inspired Pasteur’s 1880s Germ-Theory vaccines, and enabled the WHO to eradicate smallpox globally in 1980.',
    l4: '<p>Edward Jenner’s 1796 discovery of cowpox vaccination was extraordinarily significant, launching the entire era of safe preventative medicine—even though its scientific mechanism remained a mystery for decades. In the short term, Jenner offered Britain a dramatic breakthrough against smallpox, a virus killing roughly thirty per cent of victims. Whereas Lady Mary Wortley Montagu’s 1721 Turkish inoculation used live smallpox pus and still killed around one in fifty patients, Jenner proved on eight-year-old <strong>James Phipps</strong> (using milkmaid Sarah Nelmes’s cowpox) and twenty-three further cases that harmless cowpox gave safe immunity. Despite fierce backlash from profit-driven inoculators, religious critics, James Gillray’s 1802 <em>Cow-Pock</em> satire, and Royal Society scepticism, Parliament awarded Jenner £30,000 and the 1803 <strong>Royal Jennerian Society</strong> vaccinated 12,000 Londoners in eighteen months, slashing capital smallpox deaths by two-thirds.</p><p>In the longer term, Jenner’s significance expanded across both politics and global science. His vaccine drove Parliament’s first cracks in Victorian <em>laissez-faire</em>: the 1840 Act banned risky inoculation and funded free infant doses, while the <strong>1853 compulsory Vaccination Act</strong> (strictly enforced from 1871) made vaccination a legal public duty. Although Jenner’s vaccine remained a one-off triumph until Louis Pasteur’s Germ Theory explained immunity in the 1870s and unlocked anthrax, rabies, and modern vaccines, Jenner’s direct legacy culminated in 1980 when the World Health Organization declared smallpox the first human disease completely eradicated worldwide.</p>',
  },
  {
    lessonId: 'lesson_3_1', qCode: 'Q3', type: 'aqa_compare_8', marks: 8, targetMins: 10,
    questionText: 'Explain two ways in which nineteenth-century antiseptic surgery under Joseph Lister and late nineteenth-century aseptic surgery were different.',
    l1: 'Lister sprayed carbolic acid during operations to kill germs, while aseptic surgery boiled tools and wore rubber gloves to keep germs out completely.',
    l2: 'Firstly, their core strategy against microbes differed: Joseph Lister’s 1865 antiseptic method killed germs already inside the operating room using harsh carbolic acid dressings and steam sprays, whereas 1890s aseptic surgery prevented any microbes entering the theatre beforehand. Secondly, equipment and working conditions improved dramatically: Lister’s carbolic mist cracked surgeons’ skin and stung eyes, whereas aseptic theatres used Ernst von Bergmann’s steam autoclaves (1886), white tiled walls, boiled gowns, masks, and William Halsted’s rubber gloves (1889).',
    l4: '<p>One key difference between Joseph Lister’s 1865 <strong>antiseptic surgery</strong> and late nineteenth-century <strong>aseptic surgery</strong> lay in their underlying method of fighting surgical infection. Working immediately after Louis Pasteur’s 1861 Germ Theory during the deadly "Black Period of Surgery," Lister focused on actively <em>killing</em> microbes present on wounds, hands, and air during an operation by soaking bandages and spraying carbolic acid mist over the table—slashing Glasgow ward deaths from 46% to 15%. By contrast, once Robert Koch’s 1878 bacteriological proofs ended doubts over microbes, 1890s aseptic pioneers shifted from killing germs mid-cut to <em>excluding every microbe beforehand</em> so the entire theatre started completely germ-free.</p><p>A second major difference lay in <strong>theatre technology and surgical comfort</strong>. Lister’s carbolic acid smelled foul, burned and cracked surgeons’ hands, stung eyes, and made steel knives slippery—provoking fierce British opposition throughout the 1870s. Aseptic operating theatres eliminated those harsh chemical drawbacks through rapid late-Victorian technology: German surgeon Ernst von Bergmann introduced pressurised <strong>steam sterilisers (autoclaves, 1886)</strong> to boil instruments and dressings clean, American surgeon William Halsted introduced thin <strong>rubber gloves (1889)</strong>, and wooden blood-stained rooms were replaced by washable white-tiled theatres, sterilised gowns, caps, and gauze masks—making safe internal chest and abdominal surgery routine by 1900.</p>',
  },
  {
    lessonId: 'lesson_3_2', qCode: 'Q4', type: 'aqa_factors_16_spag', marks: 16, spag: 4, spag_marks: 4, targetMins: 25,
    questionText: 'Has Science and Technology been the main factor in understanding and treating disease in Britain since c1000? Explain your answer with reference to Science and Technology and other factors.',
    l1: 'Science and technology like microscopes, Germ Theory, DNA, and scanners helped doctors find out what caused disease and how to cure it. Individuals, war, and government were also very important.',
    l2: 'Science and Technology drove Britain’s biggest intellectual breakthroughs: microscopes enabled Pasteur’s 1861 Germ Theory and Koch’s microbe staining, chemical research built Ehrlich’s Salvarsan 606 (1909), and modern physics/computing delivered X-rays, DNA (1953), and CT/MRI scanners (1971). However, Science depended heavily on other factors: pioneering Individuals like Vesalius, Harvey, Jenner, Lister, and Fleming; War accelerating Paré’s surgery, WWI blood banks, and WWII penicillin mass production; and Government providing compulsory laws and funding through the 1853 Vaccination Act, 1875 Public Health Act, and 1948 NHS. Overall, Science and Technology was the primary engine of discovery, while Government and Individuals turned science into national survival.',
    l4: '<p><strong>Science and Technology</strong> has been the most decisive single factor in transforming how Britons understood and treated disease since c1000—because until scientific tools exposed the true biological causes of illness, even well-meaning doctors and governments worked in the dark—yet science only achieved nationwide impact when combined with <strong>Role of the Individual</strong>, <strong>War</strong>, and <strong>Government</strong>. In the medieval era (c1000–c1500), the total absence of scientific instruments locked Britain into Hippocrates’s Four Humours, Galen’s Theory of Opposites, astrology, and miasma. The first break came during the Renaissance via technology and method: Gutenberg’s printing press spread accurate anatomical plates by Vesalius (1543) and Harvey’s physiological heart-pump proof (1628), while the 1660 Royal Society and early microscopes (Robert Hooke’s 1665 <em>Micrographia</em>) began revealing unseen nature.</p><p>In the nineteenth and twentieth centuries, Science and Technology delivered medicine’s greatest revolutions. Powerful Victorian microscopes enabled <strong>Louis Pasteur</strong> to prove <strong>Germ Theory (1861)</strong> using curved swan-neck flasks and <strong>Robert Koch</strong> to stain and isolate anthrax, TB (1882), and cholera (1883) on solid agar—smashing two thousand years of miasma and spontaneous generation. Science immediately unlocked clinical cures: Joseph Lister applied Germ Theory to carbolic acid surgery (1865), Ernst von Bergmann engineered steam autoclaves (1886), and Paul Ehrlich used chemical dye research to craft <strong>Salvarsan 606 (1909)</strong>. After 1945, X-ray crystallography and computing uncovered the 1953 DNA double helix (Rosalind Franklin, Crick, Watson), Godfrey Hounsfield’s 1971 CT scanner, MRI, radiation therapy, cyclosporine transplants, and robotic keyhole surgery.</p><p>Crucially, however, Science and Technology never operated alone. First, <strong>Role of the Individual</strong> and <strong>Chance</strong> sparked vital breakthroughs long before full scientific theory existed: Edward Jenner proved cowpox vaccination in 1796 sixty years before Germ Theory, while Alexander Fleming spotted penicillin mould by chance in 1928 and Howard Florey, Ernst Chain, and Norman Heatley purified it at Oxford (1940). Second, <strong>War</strong> acted as a relentless accelerator—scaling mobile X-rays, Captain Oswald Robertson’s 1917 blood banks, Harold Gillies and Archibald McIndoe’s plastic surgery, and $80 million in US wartime deep-tank mass production of 2.3 million penicillin doses for D-Day (1944). Third, <strong>Government</strong> supplied the compulsory laws and funding needed to reach every British citizen: passing the 1853 compulsory Vaccination Act, the compulsory 1875 Public Health Act, the 1968 Medicines Act after thalidomide, and Aneurin Bevan’s universal tax-funded <strong>NHS (1948)</strong>.</p><p>In conclusion, Science and Technology has indeed been the primary factor driving breakthroughs in understanding and treating disease since c1000: without Germ Theory, anaesthetics, antibiotics, and DNA, neither governments nor armies could conquer infection or hereditary illness. Yet Science was always a necessary rather than sufficient force—it relied directly upon pioneering Individuals to discover, War to accelerate, and Government to deliver its life-saving triumphs to the British people.</p>',
  },
  {
    lessonId: 'lesson_3_3', qCode: 'Q2', type: 'aqa_significance_8', marks: 8, targetMins: 10,
    questionText: 'Explain the significance of Edwin Chadwick and Dr John Snow in improving nineteenth-century British public health.',
    l1: 'Edwin Chadwick wrote the 1842 Sanitary Report leading to the 1848 Act, and John Snow proved in 1854 that the Broad Street pump spread cholera.',
    l2: 'In the short term, Chadwick’s 1842 Report proved slum filth raised workhouse poor rates and led to the 1848 Public Health Act, while Snow’s 1854 Broad Street spot map and Grand Experiment proved cholera spread via polluted water—yet laissez-faire MPs sacked Chadwick in 1854 and ignored Snow before Germ Theory. In the long term, both men laid the intellectual and statistical foundations for Bazalgette’s London sewers, modern epidemiology, and Disraeli’s compulsory 1875 Public Health Act.',
    l4: '<p>Edwin Chadwick and Dr John Snow were profoundly significant pioneers whose work transformed Victorian public health—even though both suffered fierce immediate rejection during the 1850s before achieving lasting long-term triumph. In the short term, <strong>Edwin Chadwick’s 1842 Sanitary Report</strong> (selling over 10,000 copies) dealt the first major blow to Victorian <em>laissez-faire</em> by proving through stark life-expectancy tables (seventeen years for a Manchester labourer versus thirty-eight in Rutland) that filthy slums killed young breadwinners and forced families onto expensive poor rates. Panic over the 1848 cholera epidemic turned Chadwick’s ideas into Britain’s first national <strong>1848 Public Health Act</strong>. Six years later, during Soho’s deadly August 1854 outbreak, <strong>Dr John Snow</strong> went beyond Chadwick’s mistaken miasma theory: plotting 500 victims on his spot map around the Broad Street pump, exposing a leaking cesspit, and proving Southwark & Vauxhall water killed fourteen times faster than Lambeth’s in his Grand Experiment.</p><p>Crucially, both men faced stark short-term limits: "Dirty Party" ratepayers forced Parliament to sack Chadwick in 1854, while the Board of Health rejected Snow’s waterborne proof because he could not yet show invisible bacteria under a microscope. In the longer term, however, their significance proved decisive. Once Louis Pasteur’s 1861 Germ Theory and Robert Koch’s 1883 cholera microbe vindicated Snow completely, Chadwick’s blueprint of piped water and glazed sewers combined with Snow’s epidemiology to justify Joseph Bazalgette’s London sewer network and Parliament’s compulsory <strong>1875 Public Health Act</strong>—eliminating cholera from Britain permanently.</p>',
  },
  {
    lessonId: 'lesson_3_4', qCode: 'Q2', type: 'aqa_significance_8', marks: 8, targetMins: 10,
    questionText: 'Explain the significance of the 1875 Public Health Act in the development of public health in Britain.',
    l1: 'The 1875 Public Health Act forced every town council to build sewers, supply clean water, and hire a Medical Officer of Health, ending laissez-faire.',
    l2: 'In the short term, Prime Minister Disraeli’s compulsory 1875 Public Health Act overcame the voluntary failure of 1848 by forcing every British council to provide clean piped water, underground sewers, rubbish collection, street lighting, and paid Medical Officers—backed by the Artisans’ Dwellings and Food and Drugs Acts. In the long term, it marked the permanent end of laissez-faire in public health, wiped out cholera, lifted life expectancy towards 50 by 1900, and paved the way for twentieth-century social welfare and the NHS.',
    l4: '<p>The <strong>1875 Public Health Act</strong> was a monumental turning point in British public health, marking both the immediate legal defeat of urban squalor and the permanent long-term end of Victorian <em>laissez-faire</em>. In the short term, Conservative Prime Minister Benjamin Disraeli—competing for one million newly enfranchised urban working-class voters after the 1867 Reform Act and armed with Pasteur’s 1861 Germ Theory—replaced the weak, permissive 1848 Act with strict national compulsion. Every local council across Britain was legally ordered ("shall") to supply clean piped water, proper underground sewers, paved and lit streets, regular rubbish collection, public toilets, and a qualified <strong>Medical Officer of Health</strong> with sanitary inspectors. Paired immediately with the 1875 Artisans’ Dwellings Act (slum clearance) and Sale of Food and Drugs Act (pure food), the law transformed provincial northern towns just as Bazalgette’s sewers had transformed London.</p><p>In the longer term, the Act’s significance reshaped both British survival and state responsibility. Cholera disappeared permanently from Britain, typhoid and scarlet fever deaths fell sharply, and average life expectancy climbed from roughly forty in 1850 to nearly fifty by 1900. Politically, by establishing that national government had a binding duty to protect citizens’ health over slum landlords’ profits, the 1875 Act opened the direct path to the 1906–11 Liberal Social Reforms, the 1948 NHS, and twenty-first-century public health legislation.</p>',
  },
  {
    lessonId: 'lesson_4_1', qCode: 'Q3', type: 'aqa_compare_8', marks: 8, targetMins: 10,
    questionText: 'Explain two ways in which the discovery and development of penicillin (1928–1944) and Edward Jenner’s smallpox vaccination (1796–1853) were similar.',
    l1: 'Both penicillin and Jenner’s vaccine started with observant individuals noticing clues, faced delays at first, and needed government money to reach millions of people.',
    l2: 'Firstly, both relied on observant individuals building on lucky clues or local evidence—Jenner testing Gloucestershire milkmaid folklore in 1796 and Fleming spotting stray mould in 1928—yet both stalled initially because one doctor alone could not scale the breakthrough. Secondly, both depended decisively on Government funding and action to achieve national impact: Parliament’s £30,000 grants and 1840/1853 Vaccination Acts scaled cowpox across Britain, just as $80m in US wartime government loans scaled Florey and Chain’s penicillin into 2.3 million D-Day doses.',
    l4: '<p>One compelling similarity between Edward Jenner’s smallpox vaccination (1796–1853) and the development of penicillin (1928–1944) lay in the <strong>interplay between individual observation and initial scientific limits</strong>. In 1796, Gloucestershire doctor Edward Jenner used John Hunter’s experimental habits to test local milkmaid folklore on James Phipps, yet faced years of Royal Society scepticism and resistance because he could not explain immunity before Germ Theory. Similarly, in September 1928, bacteriologist Alexander Fleming spotted a chance <em>Penicillium</em> spore dissolving deadly <em>Staphylococcus</em> on an unwashed dish at St Mary’s Hospital, yet his 1929 paper sat ignored for a full decade because Fleming lacked chemical skills to purify stable penicillin or test it inside living animals—requiring Oxford’s Howard Florey, Ernst Chain, and Norman Heatley to unlock clinical proof in 1940–41.</p><p>A second fundamental similarity lay in the <strong>indispensable role of Government backing and funding</strong> to turn individual breakthroughs into mass life-saving medicine. Left to private markets alone, both discoveries remained scarce: Jenner’s clinic required £30,000 in Parliamentary grants, the 1840 free Act, and the 1853 compulsory Vaccination Act to slash British smallpox deaths. Likewise, after Oxford’s tiny hand-made supply ran out during Albert Alexander’s 1941 trial, only $80 million in US wartime government loans to Pfizer and Merck scaled deep-tank fermentation to deliver 2.3 million doses for D-Day (1944).</p>',
  },
  {
    lessonId: 'lesson_4_2', qCode: 'Q3', type: 'aqa_compare_8', marks: 8, targetMins: 10,
    questionText: 'Explain two ways in which twentieth-century surgery and Renaissance surgery were different.',
    l1: 'Twentieth-century surgeons had anaesthetics, sterile theatres, blood banks, X-rays, and keyhole robots, whereas Renaissance surgeons had no pain relief, no germ theory, and high death rates.',
    l2: 'Firstly, control over surgery’s three historic killers differed totally: Renaissance pioneers like Ambroise Paré still operated on wide-awake patients with unwashed silk threads that caused fatal sepsis, whereas twentieth-century surgeons combined Victorian anaesthetics and aseptic theatres with WWI blood banks (1917) and penicillin (1944) to conquer pain, blood loss, and infection. Secondly, diagnostic and surgical technology transformed scope: whereas Vesalius mapped anatomy from corpses, modern surgeons use 1971 CT/MRI scanners to see inside living patients and perform heart transplants (1967) and robotic keyhole operations.',
    l4: '<p>One monumental difference between Renaissance surgery (c1500–c1660) and twentieth-century surgery lay in <strong>mastery over pain, blood loss, and infection</strong>. Even brilliant Renaissance innovators faced brutal barriers: although Ambroise Paré replaced boiling oil with soothing ointment (1536) and tied vessels with silk ligatures, operations remained agonisingly fast races on conscious patients whose wounds frequently rotted from invisible microbes. By contrast, twentieth-century British surgeons built on Victorian chloroform and aseptic operating theatres to conquer blood loss—via Karl Landsteiner’s 1901 ABO blood groups and Captain Oswald Robertson’s 1917 chilled WWI blood banks—and conquered wound sepsis permanently once mass-produced <strong>penicillin (1944)</strong> arrived, allowing intricate multi-hour operations like Harold Gillies’s and Archibald McIndoe’s reconstructive plastic surgery.</p><p>A second dramatic difference lay in <strong>non-invasive diagnosis and internal precision</strong>. Renaissance anatomists such as Andreas Vesalius (1543) could only inspect human organs by dissecting executed corpses after death, and deep chest or abdominal surgery remained virtually fatal. In the twentieth century, high-tech physics and computing—from Wilhelm Röntgen’s mobile WWI X-rays to Sir Godfrey Hounsfield’s <strong>1971 CT scanner</strong>, MRI magnets, and flexible endoscopes—ended blind exploratory cuts, enabling surgeons to replace failing hearts with cyclosporine-protected <strong>organ transplants</strong> and operate through tiny centimetre-wide cuts using tremor-free <strong>robotic keyhole surgery</strong>.</p>',
  },
  {
    lessonId: 'lesson_4_3', qCode: 'Q2', type: 'aqa_significance_8', marks: 8, targetMins: 10,
    questionText: 'Explain the significance of the Liberal Social Reforms (1906–1911) and the 1942 Beveridge Report in the development of British public health.',
    l1: 'The Liberal Reforms started Free School Meals, Old Age Pensions, and 1911 National Insurance, and the 1942 Beveridge Report planned the Welfare State and NHS.',
    l2: 'In the short term, spurred by Booth and Rowntree’s poverty surveys and the Boer War fitness crisis, the 1906–11 Liberal Reforms broke Victorian Poor Law rules with Free School Meals (1906), School Medical Inspections (1907), Old Age Pensions (1908), and 1911 National Insurance, though wives, children, and hospital stays were left out. In the long term, wartime solidarity and Sir William Beveridge’s 1942 Report attacking the Five Giants transformed public expectations and led directly to Labour’s 1945 landslide and the universal 1948 NHS.',
    l4: '<p>The <strong>Liberal Social Reforms (1906–1911)</strong> and the <strong>1942 Beveridge Report</strong> were pivotal milestones that shifted Britain from nineteenth-century sanitary laws into a comprehensive twentieth-century Welfare State. In the short term, spurred by Charles Booth and Seebohm Rowntree’s scientific poverty surveys (proving 28–30% lived in poverty through low pay and sickness, not laziness) and the shock of 40% of Boer War volunteers failing army medicals, David Lloyd George and Winston Churchill dismantled Victorian Poor Law assumptions. Free School Meals (1906), School Medical Inspections (1907), 5-shilling Old Age Pensions (1908), and the <strong>1911 National Insurance Act</strong> ("ninepence for fourpence") gave millions of insured male wage-earners sick pay and a free panel doctor for the first time—even though excluding wives, children, and hospital operations left major gaps throughout the 1930s Depression.</p><p>In the longer term, the Second World War turned those partial reforms into a universal national demand. Wartime evacuation exposed slum rickets to middle-class hosts while rationing and the free Emergency Medical Service proved national planning worked. Selling over 600,000 copies, <strong>Sir William Beveridge’s December 1942 Report</strong> declared war on the <strong>Five Giants</strong>—Want, Disease, Ignorance, Squalor, and Idleness—proposing "cradle to the grave" welfare and a free health service for all. Inspiring Labour’s 1945 landslide, Beveridge’s blueprint led directly to Aneurin Bevan’s <strong>National Health Service (1948)</strong>, transforming healthcare permanently from charity into a universal right.</p>',
  },
  {
    lessonId: 'lesson_4_4', qCode: 'Q4', type: 'aqa_factors_16_spag', marks: 16, spag: 4, spag_marks: 4, targetMins: 25,
    questionText: 'Has Government been the main factor in improving public health in Britain since c1000? Explain your answer with reference to Government and other factors.',
    l1: 'Government passed the 1875 Public Health Act, the Liberal Reforms, the 1948 NHS, and the 2007 smoking ban. Individuals like Chadwick and Snow and Science like Germ Theory also helped.',
    l2: 'Government proved essential whenever national scale and compulsory enforcement were needed: while medieval ordinances (1388) and the voluntary 1848 Act failed without funding, Parliament’s £3m sewer grant (1858), compulsory 1875 Public Health Act, 1906–11 Liberal Reforms, 1948 NHS, and 2007 smoking ban transformed survival. Yet Government often acted slowly until forced by other factors: pioneering Individuals (Chadwick, Snow, Booth, Rowntree, Bevan), Science & Technology (Pasteur’s 1861 Germ Theory, Bazalgette’s Portland cement, Richard Doll’s 1950 cancer proof), War (Boer War, WWII evacuation & Beveridge), and Communication (Punch, newspapers). Overall, Government was the decisive factor in scaling public health nationwide, though only after Science and Individuals showed what to do.',
    l4: '<p><strong>Government</strong> has been the single most decisive factor in delivering nationwide improvements to British public health since c1000—because only the state possessed the legal compulsion and tax revenue required to clean cities and fund universal care—yet across most of this millennium governments acted reluctantly until pushed by <strong>Science and Technology</strong>, <strong>Role of the Individual</strong>, and <strong>War</strong>. In the medieval and early modern eras (c1000–c1800), limited central government meant urban public health stayed fragile: monarchs issued reactive clean-up commands like Edward III’s 1349 London writ and the 1388 Statute of Cambridge, and London’s Lord Mayor enforced tougher 40-day quarantine during the 1665 Great Plague, yet without regular taxes or permanent inspectors towns stayed far dirtier than wealthy monasteries like Canterbury Priory.</p><p>During the nineteenth and twentieth centuries, shifts in government attitude drove Britain’s greatest public health leaps. Initially, Victorian MPs clung to <em>laissez-faire</em>, leaving the 1848 Public Health Act purely voluntary and sacking Edwin Chadwick in 1854. Once the 1858 Great Stink choked Westminster and the 1867 Reform Act enfranchised urban working men, however, Parliament funded Joseph Bazalgette’s £3 million London sewers and passed Benjamin Disraeli’s compulsory <strong>1875 Public Health Act</strong>—legally forcing every council to supply clean water, sewers, and Medical Officers and ending cholera forever. In the twentieth century, government expanded from clean streets into direct personal welfare: passing the 1906–11 Liberal Social Reforms, launching Aneurin Bevan’s free tax-funded <strong>National Health Service (1948)</strong>, regulating drugs via the 1968 Medicines Act, and leading modern lifestyle campaigns including the 2007 indoor smoking ban, 2018 sugar tax, and 2020–21 COVID-19 vaccination rollout.</p><p>Crucially, however, Government rarely invented sanitary solutions on its own; it depended constantly on interacting factors. <strong>Role of the Individual</strong> and <strong>Communication</strong> shamed reluctant MPs into acting—from Edwin Chadwick’s bestselling 1842 Report, Dr John Snow’s 1854 Broad Street pump map, and <em>Punch’s</em> 1858 <em>Father Thames</em> cartoon to Charles Booth, Seebohm Rowntree, and Sir William Beveridge’s 600,000-copy 1942 Report. Equally vital, <strong>Science and Technology</strong> told governments what actually worked: Louis Pasteur’s <strong>1861 Germ Theory</strong> destroyed "Dirty Party" miasma excuses, Portland cement enabled Bazalgette’s tunnels, and Sir Richard Doll’s 1950 lung-cancer research underpinned fifty years of anti-smoking laws. Finally, <strong>War</strong> repeatedly broke political inertia—from the Boer War fitness crisis (40% unfit recruits) triggering Liberal Reforms to WWII evacuation, rationing, and Blitz solidarity making the universal NHS unstoppable.</p><p>In conclusion, Government was the indispensable main factor in transforming public health across Britain since c1000: scientific proof alone did not build sewers in 1854, and charity alone could not cure working-class families in 1938. Only compulsory state laws and taxation—guided by Science, pushed by Individuals, and accelerated by War—delivered clean cities and universal healthcare to every British citizen.</p>',
  },
];

function buildMockExamBankJs() {
  const lessonsObj = {};
  EXTRA_BANK_ITEMS.forEach((item, idx) => {
    const canonId = `lesson_${idx + 1}`;
    if (item.marks === 8) {
      lessonsObj[canonId] = [
        {
          id: `${UNIT_ID}_${canonId}_extra_${item.qCode.toLowerCase()}`,
          mockId: `${UNIT_ID}_2a_practice`,
          qCode: item.qCode,
          mockTitle: 'AQA Paper 2 Sec A (8145/2A/A) Practice Station',
          paperCode: 'AQA Paper 2A (8145/2A/A)',
          type: item.type,
          marks: 8,
          targetMins: item.targetMins,
          examiner_tip: item.qCode === 'Q2'
            ? 'AQA Paper 2A Q2 (8m • 10 mins): Significance is not biography—evaluate short-term limits alongside long-term transformation across centuries.'
            : 'AQA Paper 2A Q3 (8m • 10 mins): Compare BOTH periods side-by-side inside thematic paragraphs rather than writing two separate stories.',
          questionText: item.questionText,
          stimulus: [],
          sourceExtract: '',
          modelAnswer: item.l4,
          model_tiers: {
            tier_2m: {
              title: '2/8 Basic Explanation',
              score: '2 / 8 Marks',
              level: 'Level 1 (Simple Statements)',
              text: `<p>${item.l1}</p>`,
              verdict: 'Level 1 (2/8) — Basic identification; develop short-term vs long-term significance or two explicit cross-era comparisons.',
            },
            tier_5m: {
              title: '5/8 Developed Explanation',
              score: '5 / 8 Marks',
              level: 'Level 3 (Developed Analysis)',
              text: `<p>${item.l2}</p>`,
              verdict: 'Level 3 (5/8) — Clear factual analysis; add broader historical context and explicit short/long-term shifts for 8/8.',
            },
            tier_8m: {
              title: '8/8 Grade 9 Exam ★',
              score: '8 / 8 Marks',
              level: 'Level 4 Top (Complex AQA 2A)',
              badge: 'AQA 2A Benchmark',
              text: item.l4,
              verdict: 'Level 4 (8/8) — Complex, contextually grounded AQA Paper 2A evaluation (~230–280w).',
            },
          },
          pdfUrl: `/pdfs/${UNIT_ID}_mastery_pack_FULL.pdf`,
          mockUrl: `/pdfs/${UNIT_ID}_mastery_pack_FULL.pdf`,
        },
      ];
    } else {
      lessonsObj[canonId] = [
        {
          id: `${UNIT_ID}_${canonId}_extra_q4`,
          mockId: `${UNIT_ID}_2a_practice`,
          qCode: 'Q4',
          mockTitle: 'AQA Paper 2 Sec A (8145/2A/A) Practice Station',
          paperCode: 'AQA Paper 2A (8145/2A/A)',
          type: item.type,
          marks: 16,
          spag: 4,
          spag_marks: 4,
          targetMins: item.targetMins,
          examiner_tip: 'AQA Paper 2A Q4 (16+4 SPaG • 25 mins): Weigh the named factor against alternative factor(s) in depth across 2+ chronological eras, explain interactions, and skip long zero-mark introductions.',
          questionText: item.questionText,
          stimulus: [],
          sourceExtract: '',
          modelAnswer: item.l4,
          model_tiers: {
            tier_4m: {
              title: '4/16 (+1 SPaG) Basic Factor',
              score: '4 / 16 (+1 SPaG)',
              level: 'Level 1 (Simple Factor Recall)',
              text: `<p>${item.l1}</p>`,
              verdict: 'Level 1 (4/16) — Basic recall; compare the named factor against alternative AQA factors across 2+ eras.',
            },
            tier_10m: {
              title: '10/16 (+3 SPaG) Developed Essay',
              score: '10 / 16 (+3 SPaG)',
              level: 'Level 3 (Multi-Factor Analysis)',
              text: `<p>${item.l2}</p>`,
              verdict: 'Level 3 (10/16) — Balanced factors across eras; link how factors enabled each other for Level 4.',
            },
            tier_16m: {
              title: '16/16 (+4 SPaG) Grade 9 ★',
              score: '16 / 16 (+4 SPaG)',
              level: 'Level 4 Top (Sustained Factor Judgement)',
              badge: 'AQA 2A Benchmark',
              text: item.l4,
              verdict: 'Level 4 (16+4 SPaG) — Named factor + alternative AQA factors across 2+ eras, causal links, sustained verdict (~460–560w).',
            },
          },
          pdfUrl: `/pdfs/${UNIT_ID}_mastery_pack_FULL.pdf`,
          mockUrl: `/pdfs/${UNIT_ID}_mastery_pack_FULL.pdf`,
        },
      ];
    }
  });

  return `/**
 * AQA GCSE (9–1) Paper 2 Section A Option AA (8145/2A/A):
 * Britain: Health and the People, c1000 to the Present Day
 * Unseen Additional Practice Question Bank across Lessons 1–16.
 *
 * Strictly calibrated to AQA 8145/2A/A tariffs (Q2 8m, Q3 8m, Q4 16m+4 SPaG) with Object model_tiers.
 */
export const MOCK_BANK_AQA_HEALTH_PEOPLE = ${JSON.stringify({ aqa_health_people: lessonsObj }, null, 2)};\n`;
}

function main() {
  const tl = buildTimelineSidecar();
  writeDualJson('timelines', tl);

  const sa = buildStageAnswersSidecar();
  writeDualJson('stage_answers', sa);

  const mm = buildMindmapSidecar();
  writeDualJson('mindmaps', mm);

  const st = buildSpecTreeSidecar();
  writeDualJson('spec_trees', st);

  const gl = buildGlossarySidecar();
  writeDualJson('glossary', gl);

  const tg = buildTeacherGuidanceSidecar();
  writeDualJson('teacher_guidance', tg);

  fs.mkdirSync(path.join(ROOT, 'src', 'engine', 'arena_corners'), { recursive: true });
  fs.mkdirSync(path.join(ROOT, 'src', 'engine', 'arena_standoffs'), { recursive: true });
  fs.writeFileSync(path.join(ROOT, 'src', 'engine', 'arena_corners', `${UNIT_ID}.js`), buildArenaCornersJs(), 'utf8');
  fs.writeFileSync(path.join(ROOT, 'src', 'engine', 'arena_standoffs', `${UNIT_ID}.js`), buildArenaStandoffsJs(), 'utf8');
  fs.writeFileSync(path.join(ROOT, 'src', 'engine', `mock_exam_bank_${UNIT_ID}.js`), buildMockExamBankJs(), 'utf8');

  console.log(
    `✅ Built all aqa_health_people sidecars & engine banks: ${tl.milestones.length} timeline milestones, 80 Spotlight stages, 5-ring mindmap, spec tree, ${gl.length} glossary terms, teacher guidance, arena corners/standoffs & unseen mock bank.`,
  );
}

main();
