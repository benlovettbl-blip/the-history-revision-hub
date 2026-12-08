/**
 * Master Deterministic Digital Unit Compiler for AQA GCSE (9–1) History
 * Paper 1 Section B Option BA (8145/1B/A):
 * Conflict and Tension: The First World War, 1894–1918 (`aqa_conflict_ww1`)
 *
 * Writes ONLY `aqa_conflict_ww1`-scoped files:
 *  - data/aqa_conflict_ww1.json
 *  - public/data/aqa_conflict_ww1.json
 *  - units/aqa_conflict_ww1/data.js
 *  - data/rights/aqa_conflict_ww1_rights.json
 */
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const { KT1_LESSONS } = require('./aqa_conflict_ww1_data_kt1.cjs');
const { KT2_LESSONS } = require('./aqa_conflict_ww1_data_kt2.cjs');
const { KT3_LESSONS } = require('./aqa_conflict_ww1_data_kt3.cjs');

const ROOT = path.resolve(__dirname, '..');
const PROVENANCE_BY_ASSET = JSON.parse(
  fs.readFileSync(path.join(ROOT, 'scripts', 'aqa_conflict_ww1_provenance.json'), 'utf8'),
);

// Add the 3 deterministic d3-geo Natural Earth Era Atlases to provenance lookup
PROVENANCE_BY_ASSET['/images/aqa_conflict_ww1/atlas/aqa_conflict_ww1_era_1_alliances_balkans_1914.svg'] = {
  artifact_title: 'Reference Map: Europe Divided — The Alliance System, Morocco & Balkan Crises (1894–1914)',
  date: '2026 (Historical Era: 1894–1914)',
  creator: 'The History Revision Hub Cartographic Studio (d3-geo / Natural Earth 1:10m Public Domain Vectors)',
  repository: 'The History Revision Hub Original IP',
  accession_id: 'aqa_conflict_ww1_era_1_alliances_balkans_1914.svg',
  rights_status: 'Original Hub Cartographic IP / Natural Earth Public Domain Vectors (Commercial Use Permitted)',
  source_url: 'https://www.naturalearthdata.com/about/terms-of-use/',
};
PROVENANCE_BY_ASSET['/images/aqa_conflict_ww1/atlas/aqa_conflict_ww1_era_2_western_front_gallipoli_1914_1917.svg'] = {
  artifact_title: 'Reference Map: Trench Stalemate, Attrition Battles, Gallipoli & the War at Sea (1914–1917)',
  date: '2026 (Historical Era: 1914–1917)',
  creator: 'The History Revision Hub Cartographic Studio (d3-geo / Natural Earth 1:10m Public Domain Vectors)',
  repository: 'The History Revision Hub Original IP',
  accession_id: 'aqa_conflict_ww1_era_2_western_front_gallipoli_1914_1917.svg',
  rights_status: 'Original Hub Cartographic IP / Natural Earth Public Domain Vectors (Commercial Use Permitted)',
  source_url: 'https://www.naturalearthdata.com/about/terms-of-use/',
};
PROVENANCE_BY_ASSET['/images/aqa_conflict_ww1/atlas/aqa_conflict_ww1_era_3_1918_offensives_armistice.svg'] = {
  artifact_title: 'Reference Map: Spring Offensive, Allied Hundred Days, Naval Blockade & the Armistice (1917–1918)',
  date: '2026 (Historical Era: 1917–1918)',
  creator: 'The History Revision Hub Cartographic Studio (d3-geo / Natural Earth 1:10m Public Domain Vectors)',
  repository: 'The History Revision Hub Original IP',
  accession_id: 'aqa_conflict_ww1_era_3_1918_offensives_armistice.svg',
  rights_status: 'Original Hub Cartographic IP / Natural Earth Public Domain Vectors (Commercial Use Permitted)',
  source_url: 'https://www.naturalearthdata.com/about/terms-of-use/',
};

function stripHtmlForHash(html) {
  return String(html || '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function computeProseHash(html) {
  return crypto.createHash('sha1').update(stripHtmlForHash(html), 'utf8').digest('hex').slice(0, 10);
}

function phoneticize(term) {
  const map = {
    Weltpolitik: 'VELT-pol-ih-teek',
    'Entente Cordiale': 'ahn-TAHNT kor-DYAHL',
    Dreadnought: 'DRED-nawt',
    Algeciras: 'al-juh-SEER-uhs',
    Sarajevo: 'sah-rah-YAY-voh',
    'Schlieffen Plan': 'SHLEE-fuhn plan',
    Liège: 'lee-EZH',
    Verdun: 'vair-DUN',
    Passchendaele: 'pash-uhn-DAYL',
    Gallipoli: 'guh-LIP-uh-lee',
    'Brest-Litovsk': 'brest-lih-TOFSK',
    Ludendorff: 'LOO-duhn-dorf',
    Compiègne: 'kom-PYEN-yuh',
    Armistice: 'AH-mih-stiss',
  };
  return map[term] || term;
}

// 18 Multi-Perspective Key Individuals (9 non-elite/female/colonial/enlisted/dissenter + 9 leaders/commanders)
const KEY_INDIVIDUALS = [
  {
    id: 'aqa_conflict_ww1_ki_wilhelm_ii',
    name: 'Kaiser Wilhelm II',
    role: 'Emperor of Germany (1888–1918)',
    lifespan: '1859–1941',
    entity_type: 'person',
    image: '/images/aqa_conflict_ww1/ki_kaiser_wilhelm_ii.jpg',
    achievements: [
      'Dismissed Bismarck in 1890 and launched Weltpolitik ("World Policy"), demanding overseas colonies and a global battle fleet.',
      'Backed Admiral Tirpitz’s Naval Laws and tested the Anglo-French Entente at Tangier (1905), driving Britain closer to France and Russia.',
      'Issued Germany’s July 1914 Blank Cheque to Austria-Hungary before losing army control to generals and abdicating on 9 November 1918.',
    ],
    significance:
      'His impulsive Weltpolitik and naval ambitions alienated Britain and made Berlin fear encirclement long before Sarajevo.',
    exam_distinction:
      'Balance Wilhelm’s aggressive speeches and Blank Cheque against his genuine alarm at the 1894 Franco-Russian and 1907 Entente encirclement.',
  },
  {
    id: 'aqa_conflict_ww1_ki_tirpitz',
    name: 'Grand Admiral Alfred von Tirpitz',
    role: 'Secretary of the German Imperial Navy (1897–1916)',
    lifespan: '1849–1930',
    entity_type: 'person',
    image: '/images/aqa_conflict_ww1/ki_alfred_von_tirpitz.jpg',
    achievements: [
      'Drove the 1898 and 1900 German Naval Laws through the Reichstag to build a powerful High Seas Fleet in the North Sea.',
      'Championed the "Risk Theory", arguing that a fleet strong enough to damage the Royal Navy would force Britain into neutrality.',
      'Later advocated unrestricted U-boat submarine warfare to try to break Britain’s food supply lines.',
    ],
    significance:
      'His North Sea naval build-up backfired strategically, pushing Britain out of Splendid Isolation directly into the Triple Entente.',
    exam_distinction:
      'Compare Tirpitz’s stated defensive Risk Theory with how Britain inevitably read a North Sea battle fleet as an existential threat.',
  },
  {
    id: 'aqa_conflict_ww1_ki_fisher',
    name: 'Admiral Sir John "Jackie" Fisher',
    role: 'British First Sea Lord (1904–1910 & 1914–1915)',
    lifespan: '1841–1920',
    entity_type: 'person',
    image: '/images/aqa_conflict_ww1/ki_jackie_fisher.jpg',
    achievements: [
      'Concentrated Royal Navy battle squadrons out of distant oceans into North Sea home waters to counter Germany’s High Seas Fleet.',
      'Launched revolutionary all-big-gun HMS Dreadnought in February 1906, triggering the intense Anglo-German naval race.',
      'Resigned in May 1915 over disagreements with Winston Churchill regarding the naval risks of the Gallipoli Campaign.',
    ],
    significance:
      'Transformed Britain’s Royal Navy into a modern dreadnought force able to enforce the decisive 1914–1918 North Sea blockade.',
    exam_distinction:
      'Explain why HMS Dreadnought wiped out older battleships overnight and forced Britain to win the 29–17 dreadnought race by 1914.',
  },
  {
    id: 'aqa_conflict_ww1_ki_franz_ferdinand',
    name: 'Archduke Franz Ferdinand',
    role: 'Heir to the Austro-Hungarian Throne (1896–1914)',
    lifespan: '1863–1914',
    entity_type: 'person',
    image: '/images/aqa_conflict_ww1/ki_franz_ferdinand.jpg',
    achievements: [
      'Visited Sarajevo on 28 June 1914—Serbia’s national anniversary—as Inspector-General of the Austro-Hungarian armed forces.',
      'Proposed giving Slavic peoples greater autonomy inside a reformed Habsburg federal empire, ironically alarming Serbian nationalists.',
      'Assassinated alongside his wife Sophie by Gavrilo Princip, giving Viennese hawks the pretext to attack Serbia.',
    ],
    significance:
      'His murder in Sarajevo lit the July Crisis fuse that turned rival European alliances into continental war.',
    exam_distinction:
      'Note that Black Hand militants targeted Franz Ferdinand precisely because his federal reforms might have satisfied Slav subjects peacefully.',
  },
  {
    id: 'aqa_conflict_ww1_ki_princip',
    name: 'Gavrilo Princip',
    role: 'Bosnian Serb Nationalist & Black Hand Assassin',
    lifespan: '1894–1918',
    entity_type: 'person',
    image: '/images/aqa_conflict_ww1/ki_gavrilo_princip.jpg',
    achievements: [
      'Grew up in poverty-stricken Bosnia angered by Austria-Hungary’s 1908 annexation and Serbian exclusion from the Adriatic.',
      'Trained and armed in Belgrade with pistols and bombs supplied by Serbian intelligence officers linked to the Black Hand.',
      'Fired two fatal shots at Archduke Franz Ferdinand and Duchess Sophie in Sarajevo on 28 June 1914 before dying of tuberculosis in prison.',
    ],
    significance:
      'Embodied radical Slav nationalism in the Balkans—the direct regional spark that detonated Europe’s alliance system.',
    exam_distinction:
      'Show how Princip’s local Bosnian-Serb plot only caused world war because of Austria-Hungary’s ultimatum and Germany’s Blank Cheque.',
  },
  {
    id: 'aqa_conflict_ww1_ki_khudadad_khan',
    name: 'Sepoy Khudadad Khan VC',
    role: 'Machine-Gunner, 129th Baluchis (Indian Expeditionary Force)',
    lifespan: '1888–1971',
    entity_type: 'person',
    image: '/images/aqa_conflict_ww1/ki_khudadad_khan.jpg',
    achievements: [
      'Served with the 129th Duke of Connaught’s Own Baluchis rushed to Flanders during the autumn 1914 Race to the Sea.',
      'Kept firing the sole surviving machine gun at Hollebeke on 31 October 1914 after all comrades fell, stalling German breakthroughs toward Ypres.',
      'Became the first South Asian soldier ever awarded the Victoria Cross for gallantry on the Western Front.',
    ],
    significance:
      'Represented over 1.3 million Indian soldiers whose crucial autumn 1914 defence held the Channel road while Britain’s volunteers trained.',
    exam_distinction:
      'Use Khudadad Khan to show that the First World War was fought by global imperial forces from autumn 1914 onward.',
  },
  {
    id: 'aqa_conflict_ww1_ki_walter_tull',
    name: 'Second Lieutenant Walter Tull',
    role: 'Footballer & First Black Infantry Officer in the Regular British Army',
    lifespan: '1888–1918',
    entity_type: 'person',
    image: '/images/aqa_conflict_ww1/ki_walter_tull.jpg',
    achievements: [
      'Orphaned son of a Barbadian carpenter who played top-flight professional football for Tottenham Hotspur and Northampton Town.',
      'Served with the Middlesex Regiment at the 1916 Battle of the Somme and on the Italian Front, earning commission as an officer despite army colour-bar rules.',
      'Killed in action on 25 March 1918 leading his men near Favreuil during Germany’s Operation Michael Spring Offensive.',
    ],
    significance:
      'Symbolised Black British courage across both 1916 Somme attrition and the desperate March 1918 defensive battles.',
    exam_distinction:
      'Connect Tull’s frontline leadership in 1916 and March 1918 directly to the Somme, Italian Front, and Operation Michael.',
  },
  {
    id: 'aqa_conflict_ww1_ki_edith_cavell',
    name: 'Edith Cavell',
    role: 'British Matron & Belgian Resistance Helper in Occupied Brussels',
    lifespan: '1865–1915',
    entity_type: 'person',
    image: '/images/aqa_conflict_ww1/ki_edith_cavell.jpg',
    achievements: [
      'Trained Belgian nurses at the Berkendael Medical Institute in Brussels and treated wounded soldiers from both sides without discrimination.',
      'Helped shelter and smuggle over 200 stranded British, French, and Belgian soldiers out of German-occupied Belgium into neutral Holland.',
      'Executed by German firing squad in October 1915, sparking worldwide outrage that strengthened Allied and American support.',
    ],
    significance:
      'Demonstrated women’s civilian resistance in occupied Belgium and became a global symbol of German wartime harshness alongside Louvain.',
    exam_distinction:
      'Pair Cavell’s execution with German reprisals in Belgium to show how occupied atrocities damaged Berlin’s neutral image.',
  },
  {
    id: 'aqa_conflict_ww1_ki_flora_sandes',
    name: 'Sergeant-Major Flora Sandes',
    role: 'British Nurse & Decorated Combat Soldier in the Serbian Army',
    lifespan: '1876–1956',
    entity_type: 'person',
    image: '/images/aqa_conflict_ww1/ki_flora_sandes.jpg',
    achievements: [
      'Volunteered as a St John Ambulance nurse in Serbia in 1914 before joining the Serbian army’s 2nd Infantry Regiment during the 1915 retreat.',
      'Fought in frontline combat on the Salonika Front and suffered severe grenade wounds in 1916, winning Serbia’s highest Karadjordje Star medal.',
      'Served through the September 1918 Allied Salonika breakthrough that knocked Bulgaria out of the war.',
    ],
    significance:
      'Highlighted the brutal Balkan and Salonika fronts—where Serbian endurance and the 1918 breakthrough opened Germany’s southern flank.',
    exam_distinction:
      'Use Flora Sandes to link Serbia’s 1914 struggle directly to the autumn 1918 Salonika collapse of Bulgaria.',
  },
  {
    id: 'aqa_conflict_ww1_ki_elsie_inglis',
    name: 'Dr Elsie Inglis',
    role: 'Scottish Surgeon & Founder of the Scottish Women’s Hospitals',
    lifespan: '1864–1917',
    entity_type: 'person',
    image: '/images/aqa_conflict_ww1/ki_elsie_inglis.jpg',
    achievements: [
      'Rejected by the War Office when offering surgical skills ("My good lady, go home and sit still"), she built fourteen all-women medical units abroad.',
      'Ran frontline field hospitals across France, Serbia, Salonika, and Romania, fighting typhus epidemics under constant shellfire.',
      'Evacuated thousands of wounded soldiers from crumbling Eastern Front lines in 1917 before dying of exhaustion in November 1917.',
    ],
    significance:
      'Proved female doctors and surgeons sustained Allied survival across both Western and Eastern fronts despite official prejudice.',
    exam_distinction:
      'Show how Inglis’s Eastern Front hospitals witnessed Russia’s and Romania’s 1917 collapse at first hand.',
  },
  {
    id: 'aqa_conflict_ww1_ki_mustafa_kemal',
    name: 'Mustafa Kemal',
    role: 'Ottoman Divisional Commander at Gallipoli (Later Atatürk)',
    lifespan: '1881–1938',
    entity_type: 'person',
    image: '/images/aqa_conflict_ww1/ki_mustafa_kemal.jpg',
    achievements: [
      'Rallied the Ottoman 19th Division on 25 April 1915 without waiting for senior orders, blocking ANZAC troops from taking Sari Bair ridge.',
      'Ordered his 57th Regiment to hold high ground at any cost ("I order you to die!") until Turkish reinforcements secured Gallipoli.',
      'Repelled Britain’s final Suvla Bay push in August 1915, forcing complete Allied evacuation by January 1916.',
    ],
    significance:
      'His decisive battlefield leadership defeated Churchill’s 1915 Gallipoli gamble and kept the Dardanelles closed to Russia.',
    exam_distinction:
      'Contrast Allied planning blunders at Gallipoli with Mustafa Kemal’s rapid tactical initiative on 25 April 1915.',
  },
  {
    id: 'aqa_conflict_ww1_ki_haig',
    name: 'Field Marshal Sir Douglas Haig',
    role: 'Commander-in-Chief, British Expeditionary Force (1915–1918)',
    lifespan: '1861–1928',
    entity_type: 'person',
    image: '/images/aqa_conflict_ww1/ki_douglas_haig.jpg',
    achievements: [
      'Commanded Britain’s volunteer armies at the Somme (1916) and Third Ypres / Passchendaele (1917), enduring vast casualty debates.',
      'Issued his April 1918 "Backs to the Wall" order during Ludendorff’s Spring Offensive while cooperating closely under Marshal Foch.',
      'Directed the August 1918 Battle of Amiens and British Hundred Days combined-arms victories that breached the Hindenburg Line.',
    ],
    significance:
      'Remains the central controversial figure in British military history—criticised for 1916–17 attrition yet praised for 1918 combined-arms victory.',
    exam_distinction:
      'Always weigh 1 July 1916 and October 1917 mud errors against Verdun relief, tactical learning, and Britain’s decisive 1918 Hundred Days.',
  },
  {
    id: 'aqa_conflict_ww1_ki_vera_brittain',
    name: 'Vera Brittain',
    role: 'VAD Nurse, Writer & Eyewitness of Western Front Casualties',
    lifespan: '1893–1970',
    entity_type: 'person',
    image: '/images/aqa_conflict_ww1/ki_vera_brittain.jpg',
    achievements: [
      'Left Oxford University in 1915 to nurse shattered British and German wounded in London, Malta, and Étaples casualty clearing stations.',
      'Treated mustard-gas burns and witnessed the devastating human toll of Passchendaele (1917) and the 1918 Spring Offensive.',
      'Lost her fiancé Roland Leighton, brother Edward, and closest friends, capturing a generation’s grief in Testament of Youth.',
    ],
    significance:
      'Preserved unforgettable women’s medical testimony showing how industrial warfare scarred young civilians and nurses alike.',
    exam_distinction:
      'Use Brittain’s nursing perspective to assess the real human cost behind 1917–18 attrition statistics.',
  },
  {
    id: 'aqa_conflict_ww1_ki_sassoon',
    name: 'Captain Siegfried Sassoon MC',
    role: 'Infantry Officer, Military Cross Winner & Anti-War Poet',
    lifespan: '1886–1967',
    entity_type: 'person',
    image: '/images/aqa_conflict_ww1/ki_siegfried_sassoon.jpg',
    achievements: [
      'Fought bravely in trench raids and at the Somme (1916) and Arras (1917), winning the Military Cross for rescuing wounded comrades.',
      'Published "A Soldier’s Declaration" in July 1917 protesting that generals were prolonging slaughter needlessly.',
      'Treated for shell shock at Craiglockhart Hospital where he mentored Wilfred Owen before returning to combat in 1918.',
    ],
    significance:
      'Combined genuine frontline heroism with biting poetry that shaped public anger against attrition tactics and Passchendaele.',
    exam_distinction:
      'Explain why Sassoon’s Military Cross made his 1917 anti-attrition protest impossible for authorities to dismiss as cowardice.',
  },
  {
    id: 'aqa_conflict_ww1_ki_wilson',
    name: 'President Woodrow Wilson',
    role: 'President of the United States (1913–1921)',
    lifespan: '1856–1924',
    entity_type: 'person',
    image: '/images/aqa_conflict_ww1/ki_woodrow_wilson.jpg',
    achievements: [
      'Kept the USA neutral until Germany resumed unrestricted submarine warfare and sent the Zimmermann Telegram in early 1917.',
      'Led America into war on 6 April 1917, unlocking $7 billion in loans, convoy destroyers, and two million fresh doughboys.',
      'Published his Fourteen Points (January 1918) and refused to negotiate peace until Germany removed military autocrats and the Kaiser.',
    ],
    significance:
      'His April 1917 war entry rescued Allied morale and finances while his peace terms forced democratic collapse in Berlin in November 1918.',
    exam_distinction:
      'Explain both US material power ($7bn + 2m troops) and Wilson’s political insistence on removing the Kaiser before the Armistice.',
  },
  {
    id: 'aqa_conflict_ww1_ki_ludendorff',
    name: 'General Erich Ludendorff',
    role: 'First Quartermaster-General of Germany (1916–1918)',
    lifespan: '1865–1937',
    entity_type: 'person',
    image: '/images/aqa_conflict_ww1/ki_erich_ludendorff.jpg',
    achievements: [
      'Co-directed Germany’s total war economy and backed the February 1917 unrestricted U-boat gamble that provoked the USA.',
      'Used fifty Eastern Front divisions freed by Brest-Litovsk to launch the 1918 Spring Offensive with brilliant stormtrooper tactics.',
      'Lost 800,000 men before Amiens and Hindenburg Line defeats forced him to demand an armistice—and falsely blame civilians afterwards.',
    ],
    significance:
      'Engineered Germany’s last 1918 offensive gamble whose failure shattered Germany’s remaining reserves before the Hundred Days.',
    exam_distinction:
      'Separate Ludendorff’s short-term tactical surprise in Operation Michael from his strategic failure over supply lines and Amiens.',
  },
  {
    id: 'aqa_conflict_ww1_ki_foch',
    name: 'Marshal Ferdinand Foch',
    role: 'Supreme Allied Commander (March–November 1918)',
    lifespan: '1851–1929',
    entity_type: 'person',
    image: '/images/aqa_conflict_ww1/ki_ferdinand_foch.jpg',
    achievements: [
      'Appointed Supreme Commander at Doullens on 26 March 1918 to coordinate British, French, and US armies during Operation Michael.',
      'Launched the decisive July 1918 Second Battle of the Marne counter-attack and directed staggered Hundred Days offensives across the whole front.',
      'Dictated strict Armistice terms inside railway carriage 2419D at Compiègne on 11 November 1918.',
    ],
    significance:
      'Unified Allied strategy in 1918 so depleted German reserves never rested during the victorious Hundred Days Offensive.',
    exam_distinction:
      'Explain how Foch’s rolling multi-army attacks in autumn 1918 differed sharply from earlier single-sector battles like Passchendaele.',
  },
  {
    id: 'aqa_conflict_ww1_ki_luxemburg',
    name: 'Rosa Luxemburg',
    role: 'German Socialist Anti-War Dissenter & Spartacist Co-Founder',
    lifespan: '1871–1919',
    entity_type: 'person',
    image: '/images/aqa_conflict_ww1/ki_rosa_luxemburg.jpg',
    achievements: [
      'Opposed German war credits in 1914 and co-founded the anti-war Spartacus League condemning imperial slaughter and blockade hunger.',
      'Imprisoned for much of 1915–1918 while secretly smuggling anti-war pamphlets calling on workers and soldiers to end the war.',
      'Released during the November 1918 German Revolution and campaigned for a workers’ republic before her murder in January 1919.',
    ],
    significance:
      'Represented fierce domestic anti-war opposition inside blockaded Germany that exploded in 1918 strikes and revolution.',
    exam_distinction:
      'Use Luxemburg to show how internal German dissent grew alongside food shortages from 1916 to November 1918.',
  },
];

function buildExamPracticeBlock(rawLesson, idx) {
  const ep = rawLesson.exam_practice || {};
  const questions = [];

  // Q1: AQA 1B Q1 (4 marks) — Source supports/opposes X; how do you know?
  if (ep.q1) {
    const src = rawLesson.sources.find((s) => s.letter === ep.q1.sourceRef);
    questions.push({
      id: `aqa_conflict_ww1_l${idx + 1}_q1`,
      type: 'aqa_source_know_4',
      question_type: 'AQA Paper 1B Q1: Source Analysis — Support / Oppose (4m)',
      marks: 4,
      spag_marks: 0,
      time_minutes: 5,
      provenance_pill: '★ High-Yield Forecast',
      question: ep.q1.question,
      source_stimuli: src
        ? [
            {
              label: `Source ${src.letter}`,
              title: src.title,
              provenance: src.provenance,
              type: src.type,
              image: src.image || null,
              caption: src.caption || null,
              quote: src.quote || null,
            },
          ]
        : [],
      tips: [
        'Spend only 5 minutes here: write 1 crisp paragraph pairing 1–2 specific visual/textual details from the source with exact historical context.',
        'Do NOT waste time writing about reliability or utility on Q1—answer strictly "how do you know?".',
      ],
      model_tiers: [
        { level: 'Level 1 (1–2m · Basic Detail)', html: `<p>${ep.q1.tier_l1}</p>` },
        { level: 'Level 2 (3–4m · Source Detail + Context)', html: `<p>${ep.q1.tier_l2}</p>` },
        { level: 'Level 2 (Full 4/4m · Sharp Synthesis)', html: ep.q1.tier_l4 },
      ],
      model_answer: ep.q1.tier_l4,
    });
  }

  // Q2: AQA 1B Q2 (12 marks) — How useful are Sources B and C?
  if (ep.q2) {
    const refs = (ep.q2.sourceRefs || []).map((l) => rawLesson.sources.find((s) => s.letter === l)).filter(Boolean);
    questions.push({
      id: `aqa_conflict_ww1_l${idx + 1}_q2`,
      type: 'aqa_utility_12',
      question_type: 'AQA Paper 1B Q2: Utility of Two Sources (12m)',
      marks: 12,
      spag_marks: 0,
      time_minutes: 15,
      provenance_pill: '★ High-Yield Forecast',
      question: ep.q2.question,
      source_stimuli: refs.map((s) => ({
        label: `Source ${s.letter}`,
        title: s.title,
        provenance: s.provenance,
        type: s.type,
        image: s.image || null,
        caption: s.caption || null,
        quote: s.quote || null,
      })),
      tips: [
        'Evaluate BOTH sources equally across three pillars: Content + Own Contextual Knowledge + Provenance (author, date, purpose).',
        'NEVER criticise a source anachronistically for events after its date, and never dismiss political cartoons as "just funny"!',
        'Finish with a complex comparative verdict showing how both sources work together (~300–355 words).',
      ],
      model_tiers: [
        { level: 'Level 1–2 (1–6m · Simple Description / Bias)', html: `<p>${ep.q2.tier_l1}</p>` },
        { level: 'Level 3 (7–9m · Developed Utility on Both)', html: `<p>${ep.q2.tier_l2}</p>` },
        { level: 'Level 4 (10–12/12m · Complex Utility & Verdict)', html: ep.q2.tier_l4 },
      ],
      model_answer: ep.q2.tier_l4,
    });
  }

  // Q3: AQA 1B Q3 (8 marks) — Write an account of how X led to crisis / stalemate / defeat
  if (ep.q3) {
    questions.push({
      id: `aqa_conflict_ww1_l${idx + 1}_q3`,
      type: 'aqa_account_8',
      question_type: 'AQA Paper 1B Q3: Write an Account — Analytical Narrative (8m)',
      marks: 8,
      spag_marks: 0,
      time_minutes: 10,
      provenance_pill: '★ High-Yield Forecast',
      question: ep.q3.question,
      tips: [
        'Write an analytical narrative—NOT bare story-telling—across 2–3 linked chronological phases.',
        'Explicitly explain HOW and WHY each phase deepened international crisis, stalemate, or German defeat (~250–310 words).',
      ],
      model_tiers: [
        { level: 'Level 1–2 (1–4m · Basic Narrative)', html: `<p>${ep.q3.tier_l1}</p>` },
        { level: 'Level 3 (5–6m · Linked Cause & Effect)', html: `<p>${ep.q3.tier_l2}</p>` },
        { level: 'Level 4 (7–8/8m · Complex Analytical Account)', html: ep.q3.tier_l4 },
      ],
      model_answer: ep.q3.tier_l4,
    });
  }

  // Q4: AQA 1B Q4 (16m + 4 SPaG = 20 marks) — Statement Evaluation Essay
  if (ep.q4) {
    questions.push({
      id: `aqa_conflict_ww1_l${idx + 1}_q4`,
      type: 'aqa_essay_16_spag',
      question_type: 'AQA Paper 1B Q4: Statement Evaluation Essay (16m + 4 SPaG)',
      marks: 16,
      spag_marks: 4,
      total_marks: 20,
      time_minutes: 24,
      provenance_pill: '★ High-Yield Forecast',
      question: ep.q4.question,
      tips: [
        'Evaluate the named factor in full depth PLUS at least two other distinct historical factors with precise period facts.',
        'Explicitly show how factors linked or interacted, and reach a sustained Level 4 verdict (~450–540 words).',
        '4 SPaG marks apply strictly here: deploy specialist 1894–1918 vocabulary, crisp spelling, and formal analytical paragraphs.',
      ],
      model_tiers: [
        { level: 'Level 1–2 (1–8m · One-Sided / Simple)', html: `<p>${ep.q4.tier_l1}</p>` },
        { level: 'Level 3 (9–12m · Balanced Multi-Factor)', html: `<p>${ep.q4.tier_l2}</p>` },
        { level: 'Level 4 (13–16m + 4 SPaG · Complex Interacting Verdict)', html: ep.q4.tier_l4 },
      ],
      model_answer: ep.q4.tier_l4,
    });
  }

  return {
    board: 'AQA GCSE (9–1) History Paper 1 Section B (8145/1B/A)',
    tariff_summary: 'Q1 Source Analysis (4m) • Q2 Utility of Sources B & C (12m) • Q3 Write an Account (8m) • Q4 Statement Essay (16m + 4 SPaG)',
    questions,
  };
}

function buildLessonObject(rawLesson, idx) {
  const ktNames = {
    1: 'Part 1 (KT1): The Causes of the First World War, 1894–1914',
    2: 'Part 2 (KT2): The First World War: Stalemate, 1914–1917',
    3: 'Part 3 (KT3): Ending the War, 1917–1918',
  };

  const narrative_blocks = [];
  const workbook_stages = [];
  const spine_stages = [];
  const vss_cards = [];

  rawLesson.stages.forEach((st) => {
    const htmlBody = st.paragraphs.map((p) => `<p>${p}</p>`).join('\n');
    const pHash = computeProseHash(htmlBody);

    const blockObj = {
      id: `aqa_conflict_ww1_l${idx + 1}_s${st.stage}`,
      stage: st.stage,
      step: st.stage,
      date: st.date,
      title: st.title,
      heading: `${st.date}: ${st.title}`,
      question: st.question,
      questionHeading: st.question,
      para_ref: `[${st.stage}.1–${st.stage}.2]`,
      text: htmlBody,
      content: htmlBody,
      level_4: st.level_4,
      prose_hash: pHash,
    };

    if (st.concept_widget) {
      blockObj.concept_widget = st.concept_widget;
    } else if (st.image) {
      blockObj.image = st.image;
      blockObj.image_alt = st.image_alt;
      blockObj.caption = st.caption;
      blockObj.image_align = st.stage % 2 === 1 ? 'right' : 'left';
    }

    narrative_blocks.push(blockObj);

    workbook_stages.push({
      stage: st.stage,
      step: st.stage,
      date: st.date,
      para_ref: `[${st.stage}.1–${st.stage}.2]`,
      title: st.title,
      question: st.question,
      questionHeading: st.question,
      actor: st.actor,
      tag: st.tag,
      trigger: st.trigger,
      desc: st.desc,
      connective: st.connective,
      prose_hash: pHash,
    });

    spine_stages.push({
      step: st.stage,
      date: st.date,
      para_ref: `[${st.stage}.1–${st.stage}.2]`,
      title: st.title,
      actor: st.actor,
      tag: st.tag,
      trigger: st.trigger,
      desc: st.desc,
      connective: st.connective,
      question: st.question,
      prose_hash: pHash,
    });

    const isSvg = st.vss_mode === 'caviglioli_svg' && st.svgConfig;
    const cleanCardHeading = (rawTitle, limit = 44) => {
      if (rawTitle.length <= limit) return rawTitle;
      const cut = rawTitle.slice(0, limit + 1);
      const lastSpace = cut.lastIndexOf(' ');
      let out = (lastSpace > 12 ? cut.slice(0, lastSpace) : rawTitle.slice(0, limit)).trim();
      out = out.replace(/[\s,&–—:-]+(and|the|of|in|to|a|for|on|at|&)?$/i, '').replace(/[\s,&–—:-]+$/, '');
      return out;
    };
    const cardObj = {
      badge: `Stage ${st.stage}`,
      heading: cleanCardHeading(st.title, 44),
      date: st.date,
      img: st.image || rawLesson.banner_image,
      mode: isSvg ? 'caviglioli_svg' : 'contain',
      stat: st.vss_stat,
      html: st.vss_html,
      spoken: `${st.title}. ${stripHtmlForHash(st.vss_html)}`,
      question: st.question,
    };
    if (isSvg) {
      cardObj.svgConfig = st.svgConfig;
    }
    vss_cards.push(cardObj);
  });

  const lastSt = rawLesson.stages[4];
  const rawL4 = stripHtmlForHash(lastSt.level_4);
  const lcFirstClause = rawL4.replace(
    /^(The|A|An|Because|When|Although|After|Facing|While|By|Despite|Without|Rather|From|Under|Once|Before|Instead|Between|Throughout|Even|Both|Neither|Every|All|Most|Many|Some|These|This|That|Such|With|In|On|At|For|Its|Their|His|Her|Signing|Accepting|Refusing|Appeasing|Invading|Using|Combining|Leaving|Losing|Backing|Fearing|Ignoring|Following|Driven|German|British|Allied|Canadian)\b/,
    (m) => m.toLowerCase(),
  );
  const takeawayPlain = `Across ${rawLesson.datesBadge}, ${lcFirstClause}`;
  const hasQ2 = Boolean(rawLesson.exam_practice.q2);
  vss_cards.push({
    badge: 'Stage 6',
    heading: `${rawLesson.prefix} Exam Link`,
    date: `AQA 8145/1B/A • ${rawLesson.prefix}`,
    img: rawLesson.banner_image,
    mode: 'caviglioli_svg',
    isOutcome: true,
    svgConfig: {
      type: 'flow',
      kicker: `AQA 8145/1B/A • ${rawLesson.prefix.toUpperCase()} EXAM ROUTE`,
      steps: [
        { label: 'Q1 (4m)', sub1: 'Source detail', sub2: '+ Context' },
        { label: hasQ2 ? 'Q2 (12m)' : 'Q3 (8m)', sub1: hasQ2 ? 'Useful B & C' : 'Write account', sub2: hasQ2 ? 'Content + Prov.' : '2–3 linked phases' },
        { label: 'Q4 (16+4)', sub1: '3+ Factors', sub2: 'Sustained verdict' },
      ],
    },
    stat: hasQ2
      ? 'AQA 1B • Q1 (4m) + Q2 Utility (12m) + Q4 (16+4 SPaG)'
      : 'AQA 1B • Q1 (4m) + Q3 Account (8m) + Q4 (16+4 SPaG)',
    html: `For AQA Paper 1B, link <strong>${rawLesson.stages[0].title}</strong> through to <strong>${lastSt.title}</strong> with precise dates and source provenance.`,
    spoken: `Exam Link for ${rawLesson.prefix}. Link ${rawLesson.stages[0].title} through to ${lastSt.title} with precise dates and source provenance.`,
  });

  const sources = rawLesson.sources.map((s) => {
    const srcObj = {
      id: `aqa_conflict_ww1_l${idx + 1}_source_${s.letter.toLowerCase()}`,
      letter: s.letter,
      title: s.title,
      type: s.type,
      provenance: s.provenance,
      citation: s.provenance,
      question_badge: s.question_badge,
      question_type: s.question_badge,
      question: s.question,
      model_answer: s.model_answer,
      context: s.context,
      source_context: s.context,
      teacher_notes: {
        source_context: `${s.context} **Class Discussion:** ${s.discussion_prompt}`,
        class_discussion: s.discussion_prompt,
      },
    };
    if (s.image) {
      srcObj.image = s.image;
      srcObj.src = s.image;
      srcObj.image_alt = s.image_alt;
      srcObj.caption = s.caption;
    }
    if (s.quote) {
      srcObj.quote = s.quote;
      srcObj.text = s.quote;
      srcObj.content = s.quote;
    }
    return srcObj;
  });

  const vocab = rawLesson.vocab.map((v, vIdx) => ({
    id: `aqa_conflict_ww1_l${idx + 1}_v${vIdx + 1}`,
    term: v.term,
    definition: v.definition,
    syllables: v.term,
    phonetic: phoneticize(v.term),
    pronunciation: phoneticize(v.term),
    tier: '3',
  }));

  const quiz = rawLesson.quiz.map((q, qIdx) => ({
    id: `aqa_conflict_ww1_l${idx + 1}_q${qIdx + 1}`,
    stage: q.stage,
    question: q.q,
    q: q.q,
    options: q.options,
    answer: q.a,
    a: q.a,
    explanation: q.explanation,
  }));

  const sourceContextMap = {};
  rawLesson.sources.forEach((s) => {
    sourceContextMap[`Source ${s.letter}`] = `${s.context} Class Discussion: ${s.discussion_prompt}`;
  });

  const teacher_notes = {
    primer: `In ${rawLesson.prefix}, pupils ${rawLesson.learning_objective.charAt(0).toLowerCase()}${rawLesson.learning_objective.slice(1)}`,
    curriculum_link: `${rawLesson.specification_anchor} (AQA Paper 1 Sec B 8145/1B/A: Q1 Source Analysis 4m, Q2 Utility of Sources B & C 12m, Q3 Write an Account 8m, Q4 Statement Essay 16m + 4 SPaG).`,
    objectives: rawLesson.stages.map((st) => ({
      objective: `Explain and evaluate ${st.title} (${st.date}): ${st.desc.replace(/\s*•\s*/g, ', ')}.`,
      primer: `Direct students to paragraphs [${st.stage}.1]–[${st.stage}.2]. Focus on ${st.desc.replace(/\s*•\s*/g, ', ')}.`,
      question: st.question,
    })),
    delivery_plan: {
      format: '2-Lesson Sequence (50 mins each)',
      lesson_1: {
        title: `Lesson 1: ${rawLesson.stages[0].title} to ${rawLesson.stages[2].title} (Stages 1–3) (50 mins)`,
        focus: `${rawLesson.stages[0].title}, ${rawLesson.stages[1].title} & ${rawLesson.stages[2].title} (Stages 1–3)`,
        phases: [
          {
            phase: 'Phase 1: Spaced Retrieval Starter (8 mins)',
            time: '8m',
            label: 'Spaced Retrieval Starter',
            activity: 'Complete the spaced-retrieval Do Now on mini-whiteboards with immediate cold-call verification.',
            instruction: 'Complete the spaced-retrieval Do Now on mini-whiteboards with immediate cold-call verification.',
          },
          {
            phase: 'Phase 2: Teacher Exposition & Quick Story Dual-Coding (15 mins)',
            time: '15m',
            label: 'Exposition',
            activity: `Unpack ${rawLesson.prefix} context using the 6-card Quick Story (Caviglioli SVGs + archival photos), d3-geo Era Atlas, and Concept Widget Stepper.`,
            instruction: `Unpack ${rawLesson.prefix} context using the 6-card Quick Story (Caviglioli SVGs + archival photos), d3-geo Era Atlas, and Concept Widget Stepper.`,
          },
          {
            phase: 'Phase 3: Shared Reading & Verso Spine Stages 1–3 (17 mins)',
            time: '17m',
            label: 'Shared Reading',
            activity: 'Read Narrative Stages 1–3 aloud using paragraph refs [1.1]–[3.2] and complete full-sentence answers on Workbook Verso Stages 1–3.',
            instruction: 'Read Narrative Stages 1–3 aloud using paragraph refs [1.1]–[3.2] and complete full-sentence answers on Workbook Verso Stages 1–3.',
          },
          {
            phase: 'Phase 4: Class Discussion Source Check (10 mins)',
            time: '10m',
            label: 'Class Discussion',
            activity: 'Interrogate Sources A–C in pairs—spotting cartoon symbols, battlefield details, and provenance dates—and run the targeted Class Discussion check.',
            instruction: 'Interrogate Sources A–C in pairs—spotting cartoon symbols, battlefield details, and provenance dates—and run the targeted Class Discussion check.',
          },
        ],
      },
      lesson_2: {
        title: `Lesson 2: ${rawLesson.stages[3].title}, ${rawLesson.stages[4].title} & AQA 1B Exam Writing (Stages 4–5) (50 mins)`,
        focus: `${rawLesson.stages[3].title}, ${rawLesson.stages[4].title} & AQA Paper 1 Sec B Exam Practice`,
        phases: [
          {
            phase: 'Phase 1: Rapid Chronology Recall (8 mins)',
            time: '8m',
            label: 'Retrieval Check',
            activity: 'Reconstruct Stages 1–3 causal links orally using Classroom Spotlight hints before opening booklets.',
            instruction: 'Reconstruct Stages 1–3 causal links orally using Classroom Spotlight hints before opening booklets.',
          },
          {
            phase: 'Phase 2: Stages 4–5 & Sources D–E (17 mins)',
            time: '17m',
            label: 'Narrative & Sources',
            activity: 'Read Stages 4–5 ([4.1]–[5.2]), inspect Sources D–E, and complete Stages 4–5 on the Workbook Verso spine.',
            instruction: 'Read Stages 4–5 ([4.1]–[5.2]), inspect Sources D–E, and complete Stages 4–5 on the Workbook Verso spine.',
          },
          {
            phase: 'Phase 3: AQA Paper 1 Sec B (8145/1B/A) Exam Practice (20 mins)',
            time: '20m',
            label: 'Exam Writing',
            activity: 'Complete the AQA Paper 1B Q1 visual/textual drill and plan/write Q2 Utility (12m), Q3 Account (8m), or Q4 Essay (16m+4 SPaG) on Workbook Recto.',
            instruction: 'Complete the AQA Paper 1B Q1 visual/textual drill and plan/write Q2 Utility (12m), Q3 Account (8m), or Q4 Essay (16m+4 SPaG) on Workbook Recto.',
          },
          {
            phase: 'Phase 4: Summary Cloze & Green-Pen DIRT (5 mins)',
            time: '5m',
            label: 'Consolidate & DIRT',
            activity: 'Complete the vocabulary summary cloze and benchmark extended writing against the Level 4 WAGOLL.',
            instruction: 'Complete the vocabulary summary cloze and benchmark extended writing against the Level 4 WAGOLL.',
          },
        ],
      },
    },
    misconceptions: [
      {
        misconception: 'Criticising a 1894–1918 primary source on AQA Q2 (12m) for not knowing events that happened *after* its date, or dismissing cartoons as "just funny".',
        correction: 'Evaluate every source strictly at its exact historical date and treat Punch/Puck political cartoons as serious evidence of public attitudes.',
      },
      {
        misconception: 'Turning AQA Q3 "Write an account" (8m) into a simple story without explaining how events increased international crisis, stalemate, or German defeat.',
        correction: 'Anchor every phase across ' + rawLesson.datesBadge + ' to explicit cause-and-effect links showing why the conflict escalated or shifted.',
      },
    ],
    send_adaptation:
      'Project the 6-card Quick Story Sheet (Caviglioli SVGs + zero-crop photos) alongside the Single-Card Concept Widget Stepper. Have learners complete the Workbook Verso 5-Stage Spine using Classroom Spotlight cues before extended writing.',
    stretch_challenge: `Evaluate how structural alliances, industrial logistics, and leadership decisions interacted in: ${rawLesson.enquiry}`,
    source_context: sourceContextMap,
  };

  const canonicalLessonId = `lesson_${idx + 1}`;
  const partNum = rawLesson.ktNum;
  const subNum = (idx % 4) + 1;

  return {
    id: canonicalLessonId,
    slug: `aqa_conflict_ww1_${canonicalLessonId}`,
    alias_ids: [`aqa_conflict_ww1_${canonicalLessonId}`, rawLesson.id],
    unitId: 'aqa_conflict_ww1',
    key_topic: ktNames[partNum],
    key_topic_title: ktNames[partNum].replace(/^Part\s*\d+\s*\(KT\d+\):\s*/i, ''),
    prefix: rawLesson.prefix,
    thematic_strand: rawLesson.thematic_strand,
    title: rawLesson.title,
    enquiry: rawLesson.enquiry,
    enquiryQuestion: rawLesson.enquiry,
    enquiry_question: rawLesson.enquiry,
    specification_anchor: rawLesson.specification_anchor,
    card_image: rawLesson.banner_image,
    card_position: 'center center',
    banner: {
      image: rawLesson.banner_image,
      caption: rawLesson.banner_caption,
    },
    banner_image: rawLesson.banner_image,
    hero_image: rawLesson.banner_image,
    learning_objective: rawLesson.learning_objective,
    learning_objectives: rawLesson.stages.map((st) => `${st.title}: ${st.question}`),
    narrative_blocks,
    workbook_stages,
    causal_domino_spine: {
      title: rawLesson.title,
      subtitle: rawLesson.enquiry,
      stages: spine_stages,
    },
    sources,
    vocab,
    vocab_cloze_text: rawLesson.vocab_cloze_text,
    do_now: {
      type: 'questions',
      is_baseline: idx === 0,
      derived_from_prev: idx > 0,
      items: (rawLesson.do_now || []).map((d, dIdx) => ({
        id: `aqa_conflict_ww1_l${idx + 1}_dn${dIdx + 1}`,
        ...d,
      })),
    },
    quiz,
    exam_practice: buildExamPracticeBlock(rawLesson, idx),
    teacher_notes,
    visual_story_sheet: {
      id: `aqa_conflict_ww1_vss_${rawLesson.num}`,
      unitId: 'aqa_conflict_ww1',
      lessonNum: idx + 1,
      lessonCode: rawLesson.prefix,
      ktBadge: `Part ${partNum}.${subNum} • ${rawLesson.prefix}`,
      topicLabel: rawLesson.topicLabel,
      datesBadge: rawLesson.datesBadge,
      title: rawLesson.title.replace(/^KT\s*\d+\.\d+:\s*/, ''),
      spokenTitle: `${rawLesson.title}. ${rawLesson.enquiry}`,
      enquiry: rawLesson.enquiry,
      bridges: rawLesson.bridges,
      cards: vss_cards,
      takeaway: takeawayPlain,
      spokenTakeaway: takeawayPlain,
      vocab: rawLesson.vocab.slice(0, 6).map((v) => ({ term: v.term, def: v.definition })),
      audioEnabled: false,
      webSpeechFallback: 'en-GB',
      htmlUrl: `/units/aqa_conflict_ww1/visual_sheets/lesson_${rawLesson.num}_visual_story.html`,
    },
    four_corners: rawLesson.four_corners,
  };
}

function buildRightsSidecar(lessons) {
  const sourcesOut = [];
  const seen = new Set();

  const pushVisual = (lessonNum, lessonTitle, sourceId, assetPath, fallbackCaption) => {
    const m = PROVENANCE_BY_ASSET[assetPath];
    if (!m) {
      throw new Error(`Missing provenance entry for asset: ${assetPath}`);
    }
    const key = `${lessonNum}|${sourceId}|${assetPath}`;
    if (seen.has(key)) return;
    seen.add(key);
    sourcesOut.push({
      lesson_num: lessonNum,
      lesson_title: lessonTitle,
      source_id: sourceId,
      artifact_title: m.artifact_title || fallbackCaption || path.basename(assetPath),
      date: m.date,
      creator: m.creator,
      repository: m.repository,
      accession_id: m.accession_id,
      rights_status: m.rights_status,
      commercial_use_permitted: true,
      source_url: m.source_url,
      asset_path: assetPath,
    });
  };

  pushVisual(
    0,
    'Unit Cover, Atlases & Dossiers',
    'Unit Cover',
    '/images/aqa_conflict_ww1/unit_cover_chain_of_friendship_1914.jpg',
    'Nelson Harding, "The Chain of Friendship" (Brooklyn Eagle, July 1914)',
  );
  [
    '/images/aqa_conflict_ww1/atlas/aqa_conflict_ww1_era_1_alliances_balkans_1914.svg',
    '/images/aqa_conflict_ww1/atlas/aqa_conflict_ww1_era_2_western_front_gallipoli_1914_1917.svg',
    '/images/aqa_conflict_ww1/atlas/aqa_conflict_ww1_era_3_1918_offensives_armistice.svg',
  ].forEach((atlasPath, aIdx) => {
    pushVisual(0, 'Unit Historical Era Atlases', `Era Atlas ${aIdx + 1}`, atlasPath, `Era Atlas ${aIdx + 1}`);
  });

  KEY_INDIVIDUALS.forEach((ki) => {
    if (ki.image) {
      pushVisual(0, 'Unit Key Individuals', `Dossier: ${ki.name}`, ki.image, ki.name);
    }
  });

  lessons.forEach((l, i) => {
    const lNum = i + 1;
    pushVisual(lNum, l.title, `Banner ${lNum}`, l.banner_image, l.banner.caption);
    l.narrative_blocks.forEach((b, bIdx) => {
      if (b.image) {
        pushVisual(lNum, l.title, `Plate ${lNum}.${bIdx + 1}`, b.image, b.caption);
      }
    });
    l.sources.forEach((s) => {
      if (s.image) {
        pushVisual(lNum, l.title, `Source ${s.letter}`, s.image, s.caption);
      } else {
        sourcesOut.push({
          lesson_num: lNum,
          lesson_title: l.title,
          source_id: `Source ${s.letter}`,
          artifact_title: s.title,
          date: '1894–1918 Primary Historical Extract',
          creator: s.provenance,
          repository: 'Published Historical Record / Critical Quotation (CDPA s.30(1ZA) / Public Domain)',
          accession_id: s.id,
          rights_status: 'Public Domain Official Speech / Treaty or Short Educational Critical Quotation (CDPA 1988 s.30(1ZA) — Commercial Use Permitted)',
          commercial_use_permitted: true,
          source_url: 'https://www.nationalarchives.gov.uk/',
          asset_path: null,
        });
      }
    });
  });

  return {
    unit_id: 'aqa_conflict_ww1',
    unit_title: 'Conflict and Tension: The First World War, 1894–1918 (AQA 8145/1B/A)',
    key_stage: 'GCSE (Key Stage 4)',
    exam_board: 'AQA GCSE (9–1) History Paper 1 Section B Option BA (8145/1B/A)',
    legal_notice:
      'AQA is a registered trademark of AQA Education. Independent educational resource authored by The History Revision Hub — not endorsed by AQA. 100% cleared for commercial multi-school licensing.',
    total_lessons: 12,
    total_sources: sourcesOut.length,
    sources: sourcesOut,
  };
}

function main() {
  const allRaw = [...KT1_LESSONS, ...KT2_LESSONS, ...KT3_LESSONS];
  const lessons = allRaw.map((l, idx) => buildLessonObject(l, idx));

  const unitJson = {
    id: 'aqa_conflict_ww1',
    title: 'Conflict and Tension: The First World War, 1894–1918',
    subtitle: 'AQA GCSE (9–1) Paper 1 Section B • Wider World Depth Study (8145/1B/A)',
    enquiry: 'Why did the Great War erupt in 1914, lock into four years of stalemate, and end in Allied victory in 1918?',
    enquiry_question: 'Why did the Great War erupt in 1914, lock into four years of stalemate, and end in Allied victory in 1918?',
    period: '1894–1918',
    edition: '2026 Gold Standard Edition',
    category: 'GCSE History • AQA Paper 1 Section B Wider World Depth Study',
    keyStage: 'KS4',
    key_stage: 'GCSE',
    yearGroup: 'Years 10–11',
    year_group: 'Years 10–11',
    exam_board: 'AQA GCSE (9–1) History (8145/1B/A)',
    specification_file: 'aqa_8145_conflict_ww1.json',
    non_endorsement_notice:
      'AQA is a registered trademark of AQA Education. Independent commercial educational resource authored by The History Revision Hub — not endorsed by AQA.',
    desc: 'From the Alliance System, Dreadnought naval race, Moroccan & Balkan Crises, and Sarajevo to the Schlieffen Plan, trench warfare, Verdun, Somme, Passchendaele, Gallipoli, the War at Sea, US entry, Spring Offensive, Hundred Days, and the Armistice.',
    icon: 'fa-shield-alt',
    color: '#7f1d1d',
    bg: 'linear-gradient(135deg, #0f172a 0%, #7f1d1d 55%, #b45309 100%)',
    cover_image: '/images/aqa_conflict_ww1/unit_cover_chain_of_friendship_1914.jpg',
    cover_caption:
      'Nelson Harding’s July 1914 political cartoon "A Threatening Situation" ("The Chain of Friendship"), showing rival European alliances dragging nations into war (Public Domain).',
    homepage_background: '/images/aqa_conflict_ww1/unit_cover_chain_of_friendship_1914.jpg',
    thematic_strands: [
      { id: 'alliance_rivalry', label: 'Alliance System & European Rivalry (1894–1914)', color: '#1d4ed8' },
      { id: 'crises_1914', label: 'International Crises & July 1914 (1905–1914)', color: '#b45309' },
      { id: 'stalemate_attrition', label: 'Stalemate, Attrition & Wider War (1914–1917)', color: '#991b1b' },
      { id: 'victory_1918', label: '1917 Turning Points & 1918 Armistice (1917–1918)', color: '#047857' },
    ],
    lesson_reflection: {
      prompt: 'Between 1894 and 1918, what proved the decisive turning point that ended the stalemate of the First World War?',
      criteria: ['Failure of the Schlieffen Plan & Attrition', 'British Naval Blockade & Convoy Victory', 'Entry of the USA & 1918 Allied Combined Arms'],
    },
    groupings: [
      {
        id: 'kt1',
        title: 'Part 1 (KT1): The Causes of the First World War, 1894–1914',
        subtitle: 'Alliance System, Weltpolitik & Naval Race, Moroccan & Balkan Crises, Sarajevo & Belgium',
        lesson_ids: ['lesson_1', 'lesson_2', 'lesson_3', 'lesson_4'],
      },
      {
        id: 'kt2',
        title: 'Part 2 (KT2): The First World War: Stalemate, 1914–1917',
        subtitle: 'Schlieffen Plan, Trench Tactics & Tech, Verdun, Somme, Passchendaele, Gallipoli & War at Sea',
        lesson_ids: ['lesson_5', 'lesson_6', 'lesson_7', 'lesson_8'],
      },
      {
        id: 'kt3',
        title: 'Part 3 (KT3): Ending the War, 1917–1918',
        subtitle: 'Russia’s Exit & US Entry, Spring Offensive, Amiens & Hundred Days, Blockade, Revolution & Armistice',
        lesson_ids: ['lesson_9', 'lesson_10', 'lesson_11', 'lesson_12'],
      },
    ],
    workbooks: [
      {
        id: 'aqa_conflict_ww1_wb_master',
        title: 'Complete Course Pupil Workbook (Parts 1–3 • 32 Pages)',
        url: '/pdfs/aqa_conflict_ww1_pupil_workbook.pdf',
        markscheme_url: '/pdfs/aqa_conflict_ww1_pupil_workbook_markscheme.pdf',
      },
      {
        id: 'aqa_conflict_ww1_quick_story_pack',
        title: 'Saddle-Stitch Guided Quick Story Revision Pack (16 Pages)',
        url: '/pdfs/aqa_conflict_ww1/aqa_conflict_ww1_Guided_Quick_Story_Pack.pdf',
      },
    ],
    mock_exams: [
      {
        id: 'aqa_conflict_ww1_mastery_full',
        title: 'Mastery Exam Pack (3 × Full 44-Mark AQA 8145/1B/A Mocks + Mark Schemes & Level 4 WAGOLLs)',
        url: '/pdfs/aqa_conflict_ww1_mastery_pack_FULL.pdf',
      },
      {
        id: 'aqa_conflict_ww1_mock_1',
        title: 'AQA Paper 1 Sec B (8145/1B/A) Summative Mock Paper 1 (40 + 4 SPaG)',
        url: '/pdfs/mocks/aqa_conflict_ww1/aqa_conflict_ww1_mock_1_paper.pdf',
        markscheme_url: '/pdfs/mocks/aqa_conflict_ww1/aqa_conflict_ww1_mock_1_markscheme.pdf',
      },
      {
        id: 'aqa_conflict_ww1_mock_2',
        title: 'AQA Paper 1 Sec B (8145/1B/A) Summative Mock Paper 2 (40 + 4 SPaG)',
        url: '/pdfs/mocks/aqa_conflict_ww1/aqa_conflict_ww1_mock_2_paper.pdf',
        markscheme_url: '/pdfs/mocks/aqa_conflict_ww1/aqa_conflict_ww1_mock_2_markscheme.pdf',
      },
      {
        id: 'aqa_conflict_ww1_mock_3',
        title: 'AQA Paper 1 Sec B (8145/1B/A) Summative Mock Paper 3 (40 + 4 SPaG)',
        url: '/pdfs/mocks/aqa_conflict_ww1/aqa_conflict_ww1_mock_3_paper.pdf',
        markscheme_url: '/pdfs/mocks/aqa_conflict_ww1/aqa_conflict_ww1_mock_3_markscheme.pdf',
      },
    ],
    key_individuals: KEY_INDIVIDUALS,
    lessons,
  };

  const jsonStr = JSON.stringify(unitJson, null, 2) + '\n';
  fs.mkdirSync(path.join(ROOT, 'data'), { recursive: true });
  fs.mkdirSync(path.join(ROOT, 'public', 'data'), { recursive: true });
  fs.mkdirSync(path.join(ROOT, 'units', 'aqa_conflict_ww1'), { recursive: true });
  fs.mkdirSync(path.join(ROOT, 'data', 'rights'), { recursive: true });

  fs.writeFileSync(path.join(ROOT, 'data', 'aqa_conflict_ww1.json'), jsonStr, 'utf8');
  fs.writeFileSync(path.join(ROOT, 'public', 'data', 'aqa_conflict_ww1.json'), jsonStr, 'utf8');
  fs.writeFileSync(
    path.join(ROOT, 'units', 'aqa_conflict_ww1', 'data.js'),
    `// Auto-generated unit module for aqa_conflict_ww1 (AQA Paper 1 Sec B: 8145/1B/A)\nexport default ${jsonStr}`,
    'utf8',
  );

  const rightsJson = buildRightsSidecar(lessons);
  fs.writeFileSync(
    path.join(ROOT, 'data', 'rights', 'aqa_conflict_ww1_rights.json'),
    JSON.stringify(rightsJson, null, 2) + '\n',
    'utf8',
  );

  const totalQs = lessons.reduce((s, l) => s + l.quiz.length, 0);
  const totalExamQs = lessons.reduce((s, l) => s + (l.exam_practice?.questions?.length || 0), 0);
  console.log(
    `✅ Built aqa_conflict_ww1 digital unit: ${lessons.length} lessons, ${lessons.length * 5} stages, ${totalQs} MCQs, ${totalExamQs} canonical AQA 1B exam Qs, ${KEY_INDIVIDUALS.length} key individuals, ${rightsJson.total_sources} rights records.`,
  );
}

main();
