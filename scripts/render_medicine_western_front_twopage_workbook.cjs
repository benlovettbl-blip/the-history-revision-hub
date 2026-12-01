const fs = require('fs');
const path = require('path');
const QRCode = require('qrcode');
const { renderStandardBackCover, renderVersoLessonQr } = require('./components/render_standard_cover.cjs');

const ROOT_DIR = path.resolve(__dirname, '..');

function esc(s) {
  return String(s ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/**
 * Robust Base64 Image Inliner
 * Resolves local image files from public/ or units/ assets and embeds them as data URIs
 * to prevent broken image icons when rendering via Puppeteer or standalone HTML files.
 */
function getBase64Image(relPath) {
  if (!relPath) return null;
  const clean = relPath.replace(/^\//, '');
  const candidates = [
    path.join(ROOT_DIR, 'public', clean),
    path.join(ROOT_DIR, clean),
    path.join(ROOT_DIR, 'public', 'images', path.basename(clean)),
    path.join(ROOT_DIR, 'images', path.basename(clean)),
    path.join(ROOT_DIR, 'units', 'edexcel_medicine', 'assets', path.basename(clean)),
    path.join(ROOT_DIR, 'public', 'units', 'edexcel_medicine', 'assets', path.basename(clean)),
  ];

  for (const cand of candidates) {
    if (fs.existsSync(cand) && fs.statSync(cand).isFile()) {
      const ext = path.extname(cand).toLowerCase();
      let mime = 'image/jpeg';
      if (ext === '.png') mime = 'image/png';
      else if (ext === '.webp') mime = 'image/webp';
      else if (ext === '.svg') mime = 'image/svg+xml';
      const buf = fs.readFileSync(cand);
      return `data:${mime};base64,${buf.toString('base64')}`;
    }
  }
  return null;
}

function generateQrSvg(url) {
  const qr = QRCode.create(url, { margin: 1 });
  const size = qr.modules.size;
  const data = qr.modules.data;
  let pathD = '';
  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      if (data[r * size + c]) {
        pathD += `M${c},${r}h1v1h-1z `;
      }
    }
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${size} ${size}" shape-rendering="crispEdges" style="width: 100%; height: 100%;"><path fill="#ffffff" d="M0,0h${size}v${size}H0z"/><path fill="#000000" d="${pathD.trim()}"/></svg>`;
}

// 16 APPROVED RISQUÉ / CHEEKY BLACKADDER-STYLE QUIPS
const quipList = [
  'Western Front Revision Hub • The History Department', // Page 1
  'If you think your walk to period 1 is rough, try carrying a 14-stone sergeant through 4 miles of knee-deep Flanders clay.', // Page 2
  'Living Timeline complete: 4 years of static trench warfare, mud, and rapid medical innovation summarised in 6 chronological milestones.', // Page 3
  'Welcome to Flanders: 500 square miles of fermented pig manure, liquid mud, and artillery with terrifying accuracy.', // Page 4
  'Trench drainage tip: If your duckboards are floating, you are no longer in an infantry trench; you are commanding a submarine.', // Page 5
  'Whale oil smells like dead fish and regrets, but it beats having your toes amputated by an RAMC surgeon with a bone-saw.', // Page 6
  "Body lice: The only creatures on the Western Front that didn't care about King, Kaiser, or your personal hygiene.", // Page 7
  'The Brodie helmet: Looks like an upside-down soup bowl, but prevents your skull from becoming one.', // Page 8
  'Chlorine gas: If it smells like rotten pineapple and bleaches the grass, do NOT inhale—unless you fancy drowning in your own lungs.', // Page 9
  'The Regimental Aid Post: 200 yards from the German front line, lit by candle-ends, and smelling entirely of iodine and panic.', // Page 10
  'Motor ambulances: Guaranteed to rattle every uninjured bone in your body while speeding you to the Casualty Clearing Station.', // Page 11
  'The Thomas Splint: Before Robert Jones introduced it, an 80% chance of death; after Jones, an 80% chance of living to complain about the food.', // Page 12
  'Carrel-Dakin solution: If it burns like liquid fire and smells like a Victorian washhouse, congratulations—it is killing the gas gangrene.', // Page 13
  "Robertson's Blood Depot: Ice chests, sodium citrate, and refrigerated blood at Cambrai—proof that cold beer isn't the only thing worth chilling.", // Page 14
  'Harold Gillies at Sidcup: Turning shattered faces into men again with tubed pedicle skin grafts, while patients politely pretended not to notice.', // Page 15
  'Western Front Spec Complete: 16 marks in the bag, zero gangrene, and not a single complaint to the War Office.', // Page 16
];

// FOOTER STRIP HELPER
function renderFooterStrip(pageNum, quipText, totalPages = 28) {
  const isEven = pageNum % 2 === 0;
  if (isEven) {
    return `
      <div class="page-footer-strip">
        <span class="footer-page-num" style="margin-right: 8px;">${pageNum}/${totalPages}</span>
        <span class="footer-quip" style="text-align: right; flex: 1;"><em>${quipText}</em></span>
      </div>`;
  } else {
    return `
      <div class="page-footer-strip">
        <span class="footer-quip" style="text-align: left; flex: 1; margin-right: 8px;"><em>${quipText}</em></span>
        <span class="footer-page-num">${pageNum}/${totalPages}</span>
      </div>`;
  }
}

// ============================================================================
// 6 DEDICATED WESTERN FRONT ENQUIRY LESSON CONFIGURATIONS
// Full Edexcel Specification Coverage & Environmental Inquiry Spines
// ============================================================================
const wfConfigs = [
  {
    lessonIndex: 20,
    lessonNum: 1,
    id: 'lesson_5_1',
    keyTopicBadge: 'KEY TOPIC 5.1',
    title: 'KT5.1: The Theatre of War: The British Sector, Trench Geography & Battles',
    enquiryQuestion:
      'How did the physical terrain and trench architecture of the British sector dictate medical evacuation and care?',
    specAnchor:
      'The British sector of the Western Front: theatre of war in Flanders and northern France; Ypres, Somme, Arras, Cambrai; trench system (frontline, support, reserve, communication trenches; saps); terrain, clay, water table, mud; underground systems at Arras (Thompson’s Cave).',
    sourceIndex: 0,
    sourceBadge: 'SOURCE A',
    sourceSubtitle: 'Contemporary Aerial Reconnaissance • Flanders Sector',
    sourceDate: '3 January 1918',
    workbookSource: {
      src: '/images/aerial_trench_ypres.jpg',
      caption:
        'Belgian Military Aviation vertical aerial reconnaissance photograph of the Flanders front ("Tranchée du Cimetière", 3 January 1918, altitude 1,500m), revealing zig-zagging communication trenches, traverses, and water-filled artillery shell craters across the Ypres sector.',
      provenance:
        'Belgian State Archives / Aviation Militaire Belge Aerial Reconnaissance Plate Z 2842 (3 January 1918).',
    },
    secondarySource: {
      badge: 'SOURCE B',
      subtitle: 'Official RAMC Field Ambulance War Diary • Ypres Salient',
      date: 'October 1917',
      extract:
        '“The state of the ground defies description. The communication trenches have ceased to exist, having been obliterated by continuous heavy shelling and turned into channels of liquid clay three to four feet deep. Relieving stretcher squads took six hours to convey a single severely wounded casualty over a distance of barely two miles from the frontline aid post to the dressing station. Four bearers carried the stretcher while two accompanied them with poles to haul the bearers out when they sank to their waists.”',
      provenance:
        'RAMC Field Ambulance War Diaries, Ypres Sector, The National Archives, Kew (WO 95), October 1917.',
    },
    q1Features: {
      a: {
        q: 'Describe one feature of the system of communication trenches on the Western Front.',
        hint: 'Identify one specific feature of communication trenches and add a factual detail about its design or purpose.',
      },
      b: {
        q: 'Describe one feature of the underground hospital at Arras (Thompson’s Cave).',
        hint: 'Identify one physical feature of Thompson’s Cave and explain its medical purpose.',
      },
    },
    tariff: 'Question 2(a): Dual-Source Utility [8 marks &bull; 12 mins]',
    examStem:
      'Study Sources A and B. How useful are Sources A and B for an enquiry into the challenges of trench terrain and medical evacuation on the Western Front? Explain your answer, using Sources A and B and your knowledge of the historical context. [8 marks]',
    provenanceClue:
      'Compare an overhead military aerial reconnaissance photo (Source A, Jan 1918) with a frontline RAMC Field Ambulance war diary (Source B, Oct 1917): what does each reveal about trench layout vs ground-level mud, and how typical were Ypres conditions of the wider British sector?',
    structureStrip: [
      {
        col: '1. CONTENT & UTILITY',
        text: 'Explain how the aerial photograph clearly shows the zig-zag traverse design, communication lines, and water-filled craters.',
      },
      {
        col: '2. PROVENANCE & MOTIVE',
        text: 'Evaluate military aerial reconnaissance: highly accurate for tactical mapping, but taken from 1,500m altitude above ground level.',
      },
      {
        col: '3. CONTEXT & LIMITATIONS',
        text: 'Cross-reference with knowledge of mud, water tables at Ypres, and the difficulty stretcher bearers faced turning sharp right-angle corners.',
      },
    ],
    connectives:
      'Source A is useful for an enquiry into this topic because... &bull; Specifically, the source reveals... &bull; In terms of provenance, considering the author and date... &bull; However, the utility is limited because... &bull; Therefore...',
    wordBank:
      'aerial reconnaissance &bull; zig-zag traverses &bull; communication trench &bull; Ypres Salient &bull; Messines Ridge &bull; water table &bull; duckboards &bull; parapet &bull; parados &bull; fire-step',
    timelineMission:
      'Open the Consolidate Station in the app and branch out KT5.1 on Pages 2–3: map Ypres mud and zig-zag traverses (left) against Thompson’s Cave at Arras (right).',
    leftPageQuip:
      'Welcome to Flanders: 500 square miles of fermented pig manure, liquid mud, and artillery with terrifying accuracy.',
    rightPageQuip:
      'Trench drainage tip: If your duckboards are floating, you are no longer in an infantry trench; you are commanding a submarine.',
    linedLeftQuip:
      'Ypres Salient: surrounded on three sides by German artillery on Messines Ridge; duckboards were life preservers.',
    linedRightQuip:
      'Under Arras, 25,000 British soldiers waited in lit chalk tunnels with running water and electric power.',
    stages: [
      {
        dates: '1914–1915',
        title: 'Flanders Terrain & Ypres Salient',
        bullets: [
          'Ypres Salient waterlogged',
          'Clay soil drainage destruction',
          'Deep mud stretcher crisis',
        ],
        focusClue: 'Why was the low-lying topography of Ypres a tactical and medical nightmare?',
      },
      {
        dates: '1914–1918',
        title: 'Trench Architecture & Traverses',
        bullets: [
          'Zig-zag traverse construction',
          'Duckboards & sump drainage',
          'Frontline firing step',
        ],
        focusClue:
          'How did zig-zag traverses limit shrapnel injuries and contain shell explosions?',
      },
      {
        dates: '1915–1918',
        title: 'Trench System: Front to Rear',
        bullets: [
          'Three-line trench system',
          'Communication trench transit',
          'Narrow stretcher passages',
        ],
        focusClue: 'Why did narrow communication trenches create acute bottlenecks for stretchers?',
      },
      {
        dates: 'Nov 1916–1917',
        title: 'Thompson’s Cave & Arras Tunnels',
        bullets: [
          'Arras chalk caverns (1916)',
          'Thompson\'s Cave hospital',
          '700 underground beds',
        ],
        focusClue: 'How did the chalk geology at Arras allow safe, sterile surgical conditions?',
      },
      {
        dates: '1916–1917',
        title: 'Mass Trauma: Somme & Cambrai',
        bullets: [
          '1916 Somme casualty flood',
          '57,000 first-day casualties',
          '1917 Cambrai tank battle',
        ],
        focusClue: 'Why did mass-casualty offensives force the RAMC to reorganize evacuation?',
      },
    ],
  },
  {
    lessonIndex: 21,
    lessonNum: 2,
    id: 'lesson_5_2',
    keyTopicBadge: 'KEY TOPIC 5.2',
    title: 'KT5.2: The Trench Environment: Mud, Vermin & Non-Combat Illnesses',
    enquiryQuestion:
      'Why were environmental pathogens and vermin as dangerous to British troops as enemy artillery?',
    specAnchor:
      'Ill health arising from the trench environment: trench foot (pathology, gangrene, prevention, whale oil, sock inspection); trench fever (body lice, Pediculus humanus, delousing stations, Serbian barrels); shell shock (symptoms, NYDN, rest treatment); dysentery (water chlorination, chloride of lime, latrines); underground shelter conditions.',
    sourceIndex: 0,
    sourceBadge: 'SOURCE A',
    sourceSubtitle: 'Contemporary Photographic Evidence • Somme Sector',
    sourceDate: 'July 1916',
    workbookSource: {
      src: '/images/cheshire_regiment_trench_opt.jpg',
      caption:
        'Soldiers of the 1st Battalion, Cheshire Regiment occupying a captured German trench at Ovillers-la-Boisselle during the Battle of the Somme (July 1916). A sentry stands watch while exhausted infantrymen sleep huddled in waterproof groundsheets on the damp trench floor.',
      provenance:
        'Official British War Photographer Second Lieutenant Ernest Brooks • Imperial War Museum (IWM Q 3990), July 1916.',
    },
    q1Features: {
      a: {
        q: 'Describe one feature of the methods used to prevent trench foot on the Western Front.',
        hint: 'Identify one routine used by soldiers and explain how it protected feet from wet mud.',
      },
      b: {
        q: 'Describe one feature of the causes of trench fever among British troops.',
        hint: 'Identify the creature that spread trench fever and explain how soldiers caught it.',
      },
    },
    tariff: 'Question 2(b): 2&times; Follow-Up Enquiries [2&times;4 = 8 marks &bull; 10 mins]',
    examStem:
      'Study Source A. How could you follow up Source A to find out more about the living conditions and non-combat illnesses experienced by British soldiers in frontline trenches? [4 marks]',
    q2bSecond: {
      badge: 'SOURCE B',
      subtitle: '2nd Battalion Routine Standing Orders • Trench Foot',
      date: 'December 1915',
      extract:
        '“1. Every man before entering the frontline trenches must grease his feet thoroughly with whale oil provided at company stores. 2. Company commanders will ensure that every soldier carries two pairs of dry socks in his haversack. A dry pair must be put on every twenty-four hours under the supervision of a platoon officer.”',
      provenance:
        '2nd Battalion Routine Standing Orders on Trench Foot (Dec 1915), The National Archives, Kew (WO 95).',
      stem: 'Study Source B. How could you follow up Source B to find out more about how effectively the British Army prevented trench foot on the Western Front? [4 marks]',
    },
    q2bData: {
      sourceLetter: 'A',
      detailPrompt:
        'Soldiers huddled asleep on the damp trench floor wrapped in waterproof groundsheets.',
      questionPrompt:
        'What proportion of frontline infantry casualties were evacuated due to non-combat illnesses like trench fever and exhaustion rather than enemy action?',
      sourceTypePrompt:
        'RAMC Divisional Medical Officer monthly sickness returns and battalion casualty logs for the Somme sector in 1916.',
      helpPrompt:
        'This would provide official statistical data proving how many soldiers were incapacitated by trench living conditions, vermin, and exhaustion compared to battle wounds.',
    },
    connectives:
      'A key detail to follow up is... &bull; The question I would ask is... &bull; The specific historical source type needed is... &bull; This source would help answer my question because...',
    wordBank:
      'trench foot &bull; whale oil &bull; buddy-system &bull; gangrene &bull; trench fever &bull; body lice (Pediculus humanus) &bull; delousing stations &bull; Serbian barrels &bull; shell shock &bull; NYDN &bull; dysentery &bull; chloride of lime',
    timelineMission:
      'Open the Consolidate Station in the app and branch out KT5.2 on Pages 2–3: map trench foot, lice, and shell shock (left) against whale oil, delousing, and water chlorination (right).',
    leftPageQuip:
      'Whale oil smells like dead fish and regrets, but it beats having your toes amputated by an RAMC surgeon with a bone-saw.',
    rightPageQuip:
      "Body lice: The only creatures on the Western Front that didn't care about King, Kaiser, or your personal hygiene.",
    linedLeftQuip:
      'Trench foot required 3 pairs of dry socks and rubbing with whale oil; negligence resulted in court martial.',
    linedRightQuip:
      'Body lice lived in uniform seams; delousing machines reduced typhus and trench fever across the British Expeditionary Force.',
    stages: [
      {
        dates: '1914–1915',
        title: 'Trench Foot Pathology',
        bullets: [
          'Trench foot fungal infection',
          'Constricted circulation numbness',
          'Amputation gangrene risk',
        ],
        focusClue: 'How did prolonged cold water immersion destroy tissue and produce gangrene?',
      },
      {
        dates: '1915–1918',
        title: 'Prevention: Whale Oil & Socks',
        bullets: [
          'Whale oil rubbing',
          'Dry sock changes',
          'Daily officer foot inspections',
        ],
        focusClue:
          'Why did mandatory officer inspections succeed where voluntary advice had failed?',
      },
      {
        dates: '1914–1918',
        title: 'Trench Fever, Lice & Delousing',
        bullets: [
          'Trench fever pyrexia',
          'Body lice transmission',
          'Delousing bathhouses',
        ],
        focusClue:
          'Why did trench fever persist until the body louse insect vector was proven in 1918?',
      },
      {
        dates: '1914–1918',
        title: 'Dysentery & Water Chlorination',
        bullets: [
          'Bacterial dysentery illness',
          'Latrine chloride-of-lime',
          'Purified water chlorination',
        ],
        focusClue: 'How did strict sanitation and chemical water chlorination prevent epidemics?',
      },
      {
        dates: '1914–1918',
        title: 'Shell Shock & Psychological Trauma',
        bullets: [
          'Shell shock (NYDN)',
          'Artillery concussive trauma',
          'Craiglockhart mental convalescence',
        ],
        focusClue:
          'Why was shell shock initially stigmatised as cowardice before being treated medically?',
      },
    ],
  },
  {
    lessonIndex: 22,
    lessonNum: 3,
    id: 'lesson_5_3',
    keyTopicBadge: 'KEY TOPIC 5.3',
    title: 'KT5.3: Battlefield Trauma: High Explosive Shrapnel, Gas Attacks & Infection',
    enquiryQuestion:
      'How did high-explosive artillery trauma and chemical poison gas transform surgical treatment?',
    specAnchor:
      'Wounds, injuries and diseases: high-explosive artillery shells, shrapnel fragments; infection (gas gangrene, Clostridium welchii, tetanus); head trauma and the Brodie helmet; chemical gas attacks (chlorine, phosgene, mustard gas) and respirators.',
    sourceIndex: 4, // Source E in JSON (PH Anti-Gas Helmet, Vickers Machine Gun Crew)
    sourceBadge: 'SOURCE A',
    sourceSubtitle: 'Official War Photograph • Machine Gun Corps',
    sourceDate: 'July 1916',
    workbookSource: {
      src: '/images/british_ph_gas_helmet.jpg',
      caption:
        'British Vickers machine-gun crew wearing Phenate-Hexamine (PH) anti-gas helmets with glass eyepieces and exhalation valves near Ovillers during the Battle of the Somme (July 1916).',
      provenance:
        'Official British War Photographer Ernest Brooks • Imperial War Museum Photographic Archive (IWM Q 3995), July 1916.',
    },
    secondarySource: {
      badge: 'SOURCE B',
      subtitle: 'RAMC Medical Officer Account • Second Ypres',
      date: '22 April 1915',
      extract:
        '“At 5 p.m. a strange, greenish-yellow vapour was seen creeping toward the Allied trenches near Langemarck. Within minutes, hundreds of soldiers staggered through our lines coughing violently, clutching their throats and tearing open their tunics in agony. Men collapsed on the roads in convulsions as their lungs rapidly filled with fluid. We had no anti-gas respirators of any kind. Medical officers desperately ordered men to tie handkerchiefs soaked in urine or bicarbonate of soda solution across their mouths and noses, but dozens suffocated before dawn.”',
      provenance:
        'Account by an RAMC Medical Officer at Second Ypres (22 April 1915), British Medical Journal / Wellcome Collection.',
    },
    q1Features: {
      a: {
        q: 'Describe one feature of the effects of poison gas attacks on soldiers on the Western Front.',
        hint: 'Identify one specific type of gas and describe its physical effect on the human body.',
      },
      b: {
        q: 'Describe one feature of the design of the British Brodie steel helmet.',
        hint: 'Identify one physical feature of the Brodie helmet and explain how it protected the soldier.',
      },
    },
    tariff: 'Question 2(a): Dual-Source Utility [8 marks &bull; 12 mins]',
    examStem:
      'Study Sources A and B. How useful are Sources A and B for an enquiry into the impact of poison gas attacks and British anti-gas protection on the Western Front? Explain your answer, using Sources A and B and your knowledge of the historical context. [8 marks]',
    provenanceClue:
      'Compare an official British War Office photograph (Source A, July 1916) with an eyewitness RAMC Medical Officer account of the first chlorine attack (Source B, April 1915): how do purpose and date affect what each source reveals about gas defences (and later threats like mustard gas)?',
    structureStrip: [
      {
        col: '1. CONTENT & ARTIFACT UTILITY',
        text: 'Explain how the PH hood protected against chlorine and phosgene, featuring glass eyepieces and an exhalation valve.',
      },
      {
        col: '2. PROVENANCE & MOTIVE',
        text: 'Evaluate the artifact: official War Office standard issue, demonstrating rapid British industrial response to chemical warfare.',
      },
      {
        col: '3. CONTEXT & COMBAT LIMITS',
        text: 'Cross-reference with knowledge: hot, suffocating, prone to fogging, and completely ineffective against mustard gas introduced in 1917.',
      },
    ],
    connectives:
      'Source B is useful for investigating this topic because... &bull; Specifically, the source provides evidence that... &bull; In terms of provenance, considering the nature and purpose... &bull; However, the source is limited because... &bull; Consequently...',
    wordBank:
      'high-explosive artillery &bull; shrapnel balls &bull; gas gangrene &bull; Clostridium welchii &bull; Brodie steel helmet &bull; chlorine gas (1915) &bull; phosgene &bull; mustard gas (1917) &bull; PH helmet &bull; Small Box Respirator (1916)',
    timelineMission:
      'Open the Consolidate Station in the app and branch out KT5.3 on Pages 2–3: map shrapnel, gas gangrene, and gas attacks (left) against the Brodie helmet and Box Respirators (right).',
    leftPageQuip:
      'The Brodie helmet: Looks like an upside-down soup bowl, but prevents your skull from becoming one.',
    rightPageQuip:
      'Chlorine gas: If it smells like rotten pineapple and bleaches the grass, do NOT inhale—unless you fancy drowning in your own lungs.',
    linedLeftQuip:
      'The 1915 Brodie helmet slashed penetrating head wounds by 75%; shrapnel helmets became universal equipment.',
    linedRightQuip:
      'Small Box Respirators with charcoal filters neutralised chlorine and phosgene, though mustard gas still blistered through clothing.',
    stages: [
      {
        dates: '1914–1918',
        title: 'Artillery & Shrapnel Trauma',
        bullets: [
          'Artillery shrapnel (58%)',
          'High explosive fragments',
          'Embedded uniform cloth',
        ],
        focusClue:
          'Why did jagged shrapnel fragments cause far worse infections than rifle bullets?',
      },
      {
        dates: '1914–1918',
        title: 'Soil Bacteria & Gas Gangrene',
        bullets: [
          'Manured agricultural soil',
          'Clostridium gas gangrene',
          'Dead tissue bacteria',
        ],
        focusClue: 'Why was Clostridium welchii so lethal in deep, airless shrapnel wounds?',
      },
      {
        dates: 'Apr–Dec 1915',
        title: 'Chlorine & Phosgene Attacks',
        bullets: [
          'Chlorine gas Ypres (1915)',
          'Phosgene suffocation gas',
          'Urine-soaked pad protection',
        ],
        focusClue: 'How did the rapid evolution of chemical respirators counter suffocating gases?',
      },
      {
        dates: 'Late 1915–1916',
        title: 'Head Trauma & Brodie Helmet',
        bullets: [
          'Brodie steel helmet (1915)',
          'Shrapnel deflection rim',
          'Fatal head wounds halved',
        ],
        focusClue:
          'Why did the introduction of the Brodie helmet cause an apparent rise in hospital head cases?',
      },
      {
        dates: '1916–1918',
        title: 'Mustard Gas & Box Respirators',
        bullets: [
          'Mustard blistering agent (1917)',
          'Persistent chemical soil vapour',
          'Small Box Respirator',
        ],
        focusClue: 'Why was mustard gas far harder to counter than chlorine or phosgene?',
      },
    ],
  },
  {
    lessonIndex: 23,
    lessonNum: 4,
    id: 'lesson_5_4',
    keyTopicBadge: 'KEY TOPIC 5.4',
    title: 'KT5.4: The Chain of Evacuation: Stretcher Bearers, RAP, Dressing Stations & CCS',
    enquiryQuestion:
      'How did the Chain of Evacuation move wounded soldiers from frontline trenches to hospitals?',
    specAnchor:
      'The work of the RAMC and FANY: the Chain of Evacuation (stretcher bearers, Regimental Aid Posts, Field Ambulances and Dressing Stations, Casualty Clearing Stations, Base Hospitals); triage systems; transport methods (motor ambulances, ambulance trains, canal barges).',
    sourceIndex: 0,
    sourceBadge: 'SOURCE A',
    sourceSubtitle: 'Contemporary Photographic Evidence • Western Front',
    sourceDate: 'August 1917',
    q1Features: {
      a: {
        q: 'Describe one feature of the triage system used at Casualty Clearing Stations on the Western Front.',
        hint: 'Identify one category of casualty at the CCS and explain how medical staff prioritised treatment.',
      },
      b: {
        q: 'Describe one feature of the work of the First Aid Nursing Yeomanry (FANY) on the Western Front.',
        hint: 'Identify one role carried out by FANY volunteers and describe their work near the front line.',
      },
    },
    tariff: 'Question 2(b): 2&times; Follow-Up Enquiries [2&times;4 = 8 marks &bull; 10 mins]',
    examStem:
      'Study Source A. How could you follow up Source A to find out more about the difficulties stretcher bearers faced evacuating casualties from the Western Front? [4 marks]',
    q2bSecond: {
      badge: 'SOURCE B',
      subtitle: 'QAIMNS Surgical Sister’s Journal • No. 10 CCS, Remy Siding',
      date: 'August 1917',
      extract:
        '“In the reception marquee, the Triage Officer sorts every ambulance load swiftly into three streams: lightly wounded men dressed and sent straight to the ambulance train; urgent abdominal, chest, and compound-fracture cases carried to the warmed resuscitation ward and operating theatres; and moribund cases made comfortable with morphia.”',
      provenance:
        'Wartime nursing journal of a QAIMNS Sister at No. 10 Casualty Clearing Station, Remy Siding, Third Ypres (August 1917).',
      stem: 'Study Source B. How could you follow up Source B to find out more about how triage and surgical treatment operated at Casualty Clearing Stations? [4 marks]',
    },
    q2bData: {
      sourceLetter: 'A',
      detailPrompt:
        'A team of six stretcher bearers struggling through deep, liquid mud to evacuate a wounded soldier on a wooden stretcher near Boesinghe.',
      questionPrompt:
        'What was the average time taken to evacuate a casualty from the frontline sap to the RAP and Dressing Station during the Third Battle of Ypres?',
      sourceTypePrompt:
        'RAMC Battalion Medical Officer war diaries and Field Ambulance stretcher bearer logs from the Ypres sector in autumn 1917.',
      helpPrompt:
        'This would reveal exact transport durations, bearer casualty rates, and whether delays caused fatal haemorrhagic shock.',
    },
    connectives:
      'A key detail to follow up is... &bull; The question I would ask is... &bull; The specific historical source type needed is... &bull; This source would help answer my question because...',
    wordBank:
      'RAMC &bull; FANY &bull; Regimental Aid Post &bull; Advanced Dressing Station &bull; Casualty Clearing Station &bull; Base Hospital &bull; triage system &bull; motor ambulance &bull; hospital train &bull; canal barge',
    timelineMission:
      'Open the Consolidate Station in the app and branch out KT5.4 on Pages 2–3: map stretcher bottlenecks and Somme casualties (left) against RAP, ADS, CCS triage, and FANY transport (right).',
    leftPageQuip:
      'The Regimental Aid Post: 200 yards from the German front line, lit by candle-ends, and smelling entirely of iodine and panic.',
    rightPageQuip:
      'Motor ambulances: Guaranteed to rattle every uninjured bone in your body while speeding you to the Casualty Clearing Station.',
    linedLeftQuip:
      'From Stretcher Bearer to RAP, ADS, and CCS: the 1917 evacuation chain prioritised speed to combat wound sepsis.',
    linedRightQuip:
      'Casualty Clearing Stations performed triage and emergency abdominal surgery before infection overwhelmed damaged organs.',
    stages: [
      {
        dates: '1914–1918',
        title: 'Stretcher Bearers & RAP',
        bullets: [
          'Four-man stretcher teams',
          'Regimental Aid Post (RAP)',
          'First aid & tourniquets',
        ],
        focusClue:
          'Why was rapid evacuation by stretcher bearers vital to prevent irreversible shock?',
      },
      {
        dates: '1914–1918',
        title: 'Field Ambulances & ADS/MDS',
        bullets: [
          'Advanced Dressing Stations (ADS)',
          'Field Ambulance RAMC',
          'Tetanus anti-toxin serum',
        ],
        focusClue: 'What was the tactical role of Dressing Stations in preventing CCS congestion?',
      },
      {
        dates: '1914–1918',
        title: 'CCS & The Triage System',
        bullets: [
          'Casualty Clearing Station (CCS)',
          'Three-tier triage sorting',
          'Immediate life-saving surgery',
        ],
        focusClue: 'How did the 3-tier triage system maximise survival during mass offensives?',
      },
      {
        dates: '1914–1918',
        title: 'Base Hospitals on French Coast',
        bullets: [
          'Coastal Base Hospitals',
          'Boulogne & Étaples centres',
          'Specialised surgery & convalescence',
        ],
        focusClue: 'Why were Base Hospitals situated near major coastal rail terminals and ports?',
      },
      {
        dates: '1914–1918',
        title: 'Motor Ambulances & Barges',
        bullets: [
          'Horse-drawn ambulance delays',
          'Motor ambulances introduced',
          'Canal barges head-trauma',
        ],
        focusClue: 'Why were canal barges preferred over trains for head and chest trauma?',
      },
    ],
  },
  {
    lessonIndex: 24,
    lessonNum: 5,
    id: 'lesson_5_5',
    keyTopicBadge: 'KEY TOPIC 5.5',
    title: 'KT5.5: Surgical Breakthroughs: The Thomas Splint, Wound Debridement & Mobile X-Rays',
    enquiryQuestion:
      'Why were the Thomas Splint, debridement, and mobile X-rays decisive surgical breakthroughs?',
    specAnchor:
      'Medical advances on the Western Front: the Thomas Splint (Hugh Owen Thomas, Robert Jones) reducing compound femur mortality; wound debridement and delayed primary closure; the Carrel-Dakin antiseptic irrigation method; mobile X-ray units and radiology.',
    sourceIndex: 0,
    sourceBadge: 'SOURCE A',
    sourceSubtitle: 'Contemporary Surgical Manual Diagram • RAMC Training',
    sourceDate: 'c.1916',
    workbookSource: {
      src: '/images/thomas_splint_authentic.jpg',
      objectFit: 'contain',
      caption:
        'Contemporary surgical training diagram illustrating the application of the Thomas Splint to a compound femur fracture: a padded iron groin ring anchors the hip while an orderly pulls the traction bandage taut along steel side-bars to keep the broken bone ends apart.',
      provenance:
        'RAMC Military Surgical Instruction Manual Illustration (after Sir Robert Jones, c.1916).',
    },
    secondarySource: {
      badge: 'SOURCE B',
      subtitle: 'Official Medical Report • Sir Robert Jones',
      date: '1917',
      extract:
        '“In 1914 and 1915, fractured thigh bones (compound fractures of the femur) resulted in a mortality rate exceeding 80 per cent. The jagged bone ends, vibrating freely in transit over rutted roads, lacerated muscles and severed the femoral artery. Since the universal introduction of my late uncle Hugh Owen Thomas’s knee splint to field ambulances in 1916, every stretcher bearer is trained to apply the splint before moving a man. Today, the mortality rate for compound femur fractures stands at less than 20 per cent.”',
      provenance:
        'Official Report by Sir Robert Jones on the Thomas Splint (1917), British Medical Journal / RAMC Records.',
    },
    q1Features: {
      a: {
        q: 'Describe one feature of the Thomas Splint used on the Western Front.',
        hint: "Identify one part of the splint's design and explain how it supported the injured leg.",
      },
      b: {
        q: 'Describe one feature of the Carrel-Dakin method of treating infected wounds.',
        hint: 'Identify one feature of how the chemical solution was delivered into deep wounds.',
      },
    },
    tariff: 'Question 2(a): Dual-Source Utility [8 marks &bull; 12 mins]',
    examStem:
      'Study Sources A and B. How useful are Sources A and B for an enquiry into the methods used to treat wounded soldiers with fractured limbs on the Western Front? Explain your answer, using Sources A and B and your knowledge of the historical context. [8 marks]',
    provenanceClue:
      'Compare an idealised RAMC training manual diagram (Source A, c.1916) with Sir Robert Jones’s official statistical report (Source B, 1917): why is Jones’s mortality data (80% to under 20%) so valuable, yet why might his personal pride in his uncle’s invention require careful evaluation?',
    structureStrip: [
      {
        col: '1. CONTENT & UTILITY',
        text: 'Explain how Source A illustrates the Thomas Splint: groin ring, steel framework, and traction cord pulling the leg taut to prevent bone grinding.',
      },
      {
        col: '2. PROVENANCE & PURPOSE',
        text: 'Evaluate the diagram: produced for RAMC surgical training manuals, clearly demonstrating correct mechanical application in controlled conditions.',
      },
      {
        col: '3. CONTEXT & LIMITS',
        text: 'Cross-reference with knowledge: Robert Jones Dec 1915, mortality cut from 80% to under 20%; diagram omits frontline mud and stretcher transport.',
      },
    ],
    connectives:
      'Source A is useful for an enquiry into this topic because... &bull; Specifically, the source demonstrates that... &bull; In terms of provenance, considering the contemporary context... &bull; However, the utility is limited because... &bull; Therefore...',
    wordBank:
      'Thomas Splint &bull; Hugh Owen Thomas &bull; Robert Jones &bull; compound fracture &bull; femoral artery &bull; mechanical traction &bull; wound debridement &bull; Carrel-Dakin solution &bull; delayed primary closure &bull; mobile X-ray unit',
    timelineMission:
      'Open the Consolidate Station in the app and branch out KT5.5 on Pages 2–3: map compound femur fractures and deep sepsis (left) against the Thomas Splint, Carrel-Dakin, and mobile X-rays (right).',
    leftPageQuip:
      'The Thomas Splint: Before Robert Jones introduced it, an 80% chance of death; after Jones, an 80% chance of living to complain about the food.',
    rightPageQuip:
      'Carrel-Dakin solution: If it burns like liquid fire and smells like a Victorian washhouse, congratulations—it is killing the gas gangrene.',
    linedLeftQuip:
      'The Thomas Splint immobilised compound femur fractures; mortality dropped from 80% to 20% in two years.',
    linedRightQuip:
      'Mobile X-ray units located shrapnel; Carrel-Dakin saline irrigation prevented anaerobic gas gangrene in massive wounds.',
    stages: [
      {
        dates: '1914–1918',
        title: 'Wound Debridement & Excision',
        bullets: [
          'Wound surgical debridement',
          'Dead tissue excision',
          'Delayed primary closure',
        ],
        focusClue:
          'Why was surgical excision of dead tissue more effective than chemical antiseptics?',
      },
      {
        dates: '1915–1918',
        title: 'Carrel-Dakin Antiseptic Flush',
        bullets: [
          'Carrel-Dakin antiseptic irrigation',
          'Sodium hypochlorite bleach',
          'Rubber perfusion tubes',
        ],
        focusClue:
          'How did continuous chemical irrigation solve the problem of deep wound infection?',
      },
      {
        dates: 'Dec 1915–1916',
        title: 'The Thomas Splint Breakthrough',
        bullets: [
          'Thomas splint (1915)',
          'Compound femur traction',
          'Mortality reduced (80% to 20%)',
        ],
        focusClue: 'How did rigid traction prevent fatal haemorrhage and shock from broken femurs?',
      },
      {
        dates: '1914–1918',
        title: 'Mobile X-Rays & Marie Curie',
        bullets: [
          'Mobile radiographic vans',
          'Van dynamo generators',
          'Locating embedded shrapnel',
        ],
        focusClue: 'Why was locating shrapnel on an X-ray vital before operating on gas gangrene?',
      },
      {
        dates: '1914–1918',
        title: 'X-Ray Limits in Combat',
        bullets: [
          'Fragile vacuum tubes',
          'Overheating radiation limits',
          'Undetected cloth fragments',
        ],
        focusClue:
          'Why did undetected cloth fragments remain the primary cause of post-op gangrene?',
      },
    ],
  },
  {
    lessonIndex: 25,
    lessonNum: 6,
    id: 'lesson_5_6',
    keyTopicBadge: 'KEY TOPIC 5.6',
    title: 'KT5.6: Lifesaving Innovations: Blood Storage, Brain Surgery & Plastic Reconstruction',
    enquiryQuestion:
      'How did Western Front casualties drive lifesaving breakthroughs in blood storage and specialist surgery?',
    specAnchor:
      'Medical advances on the Western Front: blood transfusions and storage (Landsteiner, Hustin, Rous and Turner, Captain Oswald Robertson and the Cambrai blood bank); specialised neurosurgery (Harvey Cushing); plastic and facial reconstruction (Harold Gillies, Queen’s Hospital Sidcup, tubed pedicle).',
    sourceIndex: 2,
    sourceBadge: 'SOURCE A',
    sourceSubtitle: 'Primary Medical Artifact • Blood Transfusion Kit',
    sourceDate: '1917',
    workbookSource: {
      src: '/images/robertson_blood_depot_1917.jpg',
      objectFit: 'contain',
      caption:
        'Portable wooden blood transfusion and storage case used on the Western Front (1917), fitted with a graduated glass collection bottle, rubber stopper and delivery tubing, cannulae/needles, and printed War Office "Directions for Use" for citrated blood.',
      provenance:
        'British Army Medical Services Transfusion Kit • Science Museum / Wellcome Collection, London (c.1917).',
    },
    q1Features: {
      a: {
        q: 'Describe one feature of Harvey Cushing’s surgical techniques in operating on head wounds on the Western Front.',
        hint: 'Identify one surgical technique used by Cushing and explain how it improved patient survival.',
      },
      b: {
        q: 'Describe one feature of the surgical methods used by Harold Gillies at Queen’s Hospital, Sidcup.',
        hint: 'Identify one method used by Gillies and explain how it helped reconstruct facial injuries.',
      },
    },
    tariff: 'Question 2(b): 2&times; Follow-Up Enquiries [2&times;4 = 8 marks &bull; 10 mins]',
    examStem:
      'Study Source A. How could you follow up Source A to find out more about the success of stored blood transfusions at the Battle of Cambrai in 1917? [4 marks]',
    q2bSecond: {
      badge: 'SOURCE B',
      subtitle: 'War Diary of Major Harvey Cushing • CCS No. 46, Mendinghem',
      date: 'August 1917',
      extract:
        '“At Casualty Clearing Station 46 near Ypres, the influx of head injuries during the Passchendaele offensive is continuous. Hitherto, penetrating wounds of the skull carried a mortality of over 50 to 60 per cent, largely because rough probing tore healthy brain tissue. By using an electromagnet to draw out metal fragments and operating under local anaesthetic, survival has improved dramatically.”',
      provenance:
        'Major Harvey Cushing, From a Surgeon’s Journal: 1915–1918 (CCS No. 46, Mendinghem, August 1917).',
      stem: 'Study Source B. How could you follow up Source B to find out more about developments in brain surgery on the Western Front? [4 marks]',
    },
    q2bData: {
      sourceLetter: 'A',
      detailPrompt:
        'Portable wooden blood transfusion kit containing a graduated glass bottle, tubing, and printed War Office instructions.',
      questionPrompt:
        'What percentage of severely shocked casualties survived after receiving stored blood transfusions at Cambrai?',
      sourceTypePrompt:
        'RAMC Third Army medical report and clinical case records authored by Captain Oswald Robertson in November 1917.',
      helpPrompt:
        'This would provide empirical survival data comparing outcomes of refrigerated citrated blood versus direct donor transfusions.',
    },
    connectives:
      'A key detail to follow up is... &bull; The question I would ask is... &bull; The specific historical source type needed is... &bull; This source would help answer my question because...',
    wordBank:
      'Karl Landsteiner &bull; ABO blood groups &bull; sodium citrate (Hustin 1914) &bull; glucose preservative (Rous & Turner 1916) &bull; Oswald Robertson &bull; Battle of Cambrai (1917) &bull; blood depot &bull; Harvey Cushing &bull; silver clips &amp; surgical magnets &bull; Harold Gillies &bull; Queen’s Hospital Sidcup &bull; tubed pedicle graft',
    timelineMission:
      'Open the Consolidate Station in the app and branch out KT5.6 on Pages 2–3: map blood loss and facial trauma (left) against Robertson’s Cambrai Blood Depot, Cushing, and Gillies’ grafts (right).',
    leftPageQuip:
      "Robertson's Blood Depot: Ice chests, sodium citrate, and refrigerated blood at Cambrai—proof that cold beer isn't the only thing worth chilling.",
    rightPageQuip:
      'Harold Gillies at Sidcup: Turning shattered faces into men again with tubed pedicle skin grafts, while patients politely pretended not to notice.',
    linedLeftQuip:
      'Oswald Robertson stored blood in iced chests with sodium citrate and glucose at Cambrai in 1917, saving dying men from shock.',
    linedRightQuip:
      'At Queen’s Hospital Sidcup, Harold Gillies designed pedicle skin tubes to reconstruct faces shattered by artillery shrapnel.',
    stages: [
      {
        dates: '1914–1915',
        title: 'Sodium Citrate & Clotting',
        bullets: [
          'Richard Lewisohn sodium citrate',
          'Uncoupled indirect transfusion',
          'Preventing blood clotting',
        ],
        focusClue:
          'How did sodium citrate liberate blood transfusion from donor-to-patient tubing?',
      },
      {
        dates: '1916–1917',
        title: 'Citrate-Glucose Blood Storage',
        bullets: [
          'Rous & Turner citrate-glucose',
          'Stored refrigerated blood',
          'Four-week viability window',
        ],
        focusClue: 'Why was glucose addition essential to prevent red blood cell breakdown?',
      },
      {
        dates: 'Nov 1917',
        title: 'Cambrai Blood Bank Depot',
        bullets: [
          'Oswald Robertson (1917)',
          'Cambrai blood depot',
          'Type O universal donors',
        ],
        focusClue: 'Why did pre-stored blood transform surgical survival during surprise assaults?',
      },
      {
        dates: '1917–1918',
        title: 'Harvey Cushing’s Brain Surgery',
        bullets: [
          'Harvey Cushing neurosurgery',
          'Local anaesthetic brain operations',
          'Magnet shrapnel extraction',
        ],
        focusClue: 'Why was local anaesthesia superior to general anaesthetic in head trauma?',
      },
      {
        dates: '1917–1918',
        title: 'Harold Gillies at Sidcup',
        bullets: [
          'Harold Gillies Sidcup (1917)',
          'Queen\'s Hospital facial surgery',
          'Tubed pedicle skin grafting',
        ],
        focusClue:
          'How did the tubed pedicle technique prevent skin grafts from rotting and dying?',
      },
    ],
  },
];
require('./components/resolve_unit_enquiries.cjs').syncWorkbookEnquiryConfigs('edexcel_medicine', wfConfigs, { slice: [20, 26] });

// Full 4-Page-Per-Lesson Paper 1 Section A Parity:
// Every lesson (KT5.1–KT5.6) has:
//   Page 1 (Verso): Exercise-book Notes
//   Page 2 (Recto): Dual-Source Sources A & B Q2(a) Utility [8m]
//   Page 3 (Verso): Q2(a) Continued + 3x Q1 Feature Drills (1a, 1b, 1c) [6m]
//   Page 4 (Recto): 2x Official Edexcel Q2(b) Follow-Up Enquiries (Source C & Source D) [8m]
const WF_LESSON_EXAM_EXTRAS = {
  1: {
    q1c: 'Describe one feature of the terrain and mud in the Ypres Salient.',
    followUpC: {
      badge: 'SOURCE C',
      type: 'visual',
      src: '/images/edexcel_medicine/kt5/med_kt5_l51_s2_chateau_wood_hurley_1917.jpg',
      subtitle: 'Official Wartime Photograph • Chateau Wood, Ypres Salient',
      date: '29 October 1917',
      caption:
        'Official photograph by Captain Frank Hurley at Chateau Wood during the Third Battle of Ypres (Passchendaele, 29 October 1917), showing troops filing along a narrow raised wooden duckboard track across waterlogged shell craters.',
      provenance: 'Australian War Memorial / Imperial War Museum (AWM E01220 / IWM E(AUS) 1220), October 1917.',
      stem: 'Study Source C. How could you follow up Source C to find out more about how waterlogged terrain affected the movement of troops and casualties at Ypres? [4 marks]',
    },
    followUpD: {
      badge: 'SOURCE D',
      type: 'written',
      subtitle: 'British Army Medical Officer Account • Arras Underground Hospital',
      date: 'April 1917',
      extract:
        '“Beneath the ruined city of Arras lies a subterranean city carved out of ancient chalk quarries by the New Zealand Tunnelling Company. Here, thirty feet below ground, safe from the heaviest German artillery, the RAMC has established Thompson’s Cave: 700 hospital beds in long chalk galleries, operating theatres with electric lighting, a mortuary, and piped water.”',
      provenance: 'Account by a British Army Medical Officer at Arras (April 1917), Wellcome Collection / RAMC Historical Records.',
      stem: 'Study Source D. How could you follow up Source D to find out more about the effectiveness of underground hospitals on the Western Front? [4 marks]',
    },
  },
  2: {
    q1c: 'Describe one feature of the symptoms or treatment of shell shock (NYDN) on the Western Front.',
    q2aSecondarySource: {
      badge: 'SOURCE B',
      subtitle: '2nd Battalion Routine Standing Orders • Trench Foot',
      date: 'December 1915',
      extract:
        '“1. Every man before entering the frontline trenches must grease his feet thoroughly with whale oil provided at company stores. 2. Company commanders will ensure that every soldier carries two pairs of dry socks in his haversack. A dry pair must be put on every twenty-four hours under the supervision of a platoon officer.”',
      provenance: '2nd Battalion Routine Standing Orders on Trench Foot (Dec 1915), The National Archives, Kew (WO 95).',
    },
    q2aStem:
      'Study Sources A and B. How useful are Sources A and B for an enquiry into the causes and prevention of trench illnesses on the Western Front? Explain your answer, using Sources A and B and your knowledge of the historical context. [8 marks]',
    q2aProvenanceClue:
      'Compare an official war photograph of exhausted soldiers on a damp trench floor (Source A, July 1916) with formal Battalion Standing Orders on whale oil and dry socks (Source B, Dec 1915): what does each show about ideal army regulations vs harsh frontline reality?',
    followUpC: {
      badge: 'SOURCE C',
      type: 'written',
      subtitle: 'War Office Committee Report • Trench Fever',
      date: 'February 1918',
      extract:
        '“Trench Fever (Pyrexia of Unknown Origin) has been responsible for the loss of more rifle strength than any other single disease on the Western Front. Over 15% of all non-combat hospital admissions are due to this relapsing 5-day fever, which causes severe headaches, high temperature, and agonising pain in the shins and back. Our laboratory investigations confirm it is transmitted by the body louse.”',
      provenance: 'Report by the British War Office Committee on Trench Fever (Feb 1918), British Medical Journal.',
      stem: 'Study Source C. How could you follow up Source C to find out more about how the British Army tackled trench fever and body lice? [4 marks]',
    },
    followUpD: {
      badge: 'SOURCE D',
      type: 'written',
      subtitle: 'RAMC Medical Officer Case Notes • Shellshock (NYDN)',
      date: '1917',
      extract:
        '“Private J. H., aged 21. Admitted to casualty post classified as NYDN (Not Yet Diagnosed, Nervous). The patient was subjected to forty-eight hours of ceaseless drumfire barrage in a dugout near Sanctuary Wood that was twice buried by high-explosive shell bursts. On arrival, he was incapable of speech, exhibited violent tremors of both hands, and flinched in terror at the slightest sound.”',
      provenance: 'Medical Case Notes of an RAMC Medical Officer (1917), Wellcome Collection / RAMC Clinical Archives.',
      stem: 'Study Source D. How could you follow up Source D to find out more about how British army doctors treated soldiers suffering from shell shock? [4 marks]',
    },
  },
  3: {
    q1c: 'Describe one feature of the causes of gas gangrene in battlefield wounds on the Western Front.',
    followUpC: {
      badge: 'SOURCE C',
      type: 'written',
      subtitle: 'RAMC Surgical Report • Wound Infections in Flanders',
      date: '1916',
      extract:
        '“Flanders farmland is saturated with animal manure through centuries of intensive cultivation, containing dense spores of tetanus and anaerobic gas gangrene bacilli. When a shell splinter tears into a thigh or buttock, it drives fragments of mud-caked serge uniform deep into the lacerated muscle, where the bacteria multiply with terrifying speed.”',
      provenance: 'RAMC Surgical Report on Wound Infections in Flanders (1916), The National Archives, Kew (WO 222).',
      stem: 'Study Source C. How could you follow up Source C to find out more about why gas gangrene was so difficult for RAMC surgeons to prevent? [4 marks]',
    },
    followUpD: {
      badge: 'SOURCE D',
      type: 'written',
      subtitle: 'RAMC Consulting Surgeons’ Report • Steel Helmets',
      date: '1916',
      extract:
        '“Prior to the general issue of the protective steel helmet in the spring of 1916, low-velocity shrapnel balls and jagged shell splinters striking the soft cloth service cap almost invariably fractured the skull and drove infected cloth and bone fragments into the brain. Since every frontline battalion was equipped with the Brodie steel helmet, fatal head wounds have fallen dramatically.”',
      provenance: 'Report of RAMC Consulting Surgeons to the War Office Medical Department (1916).',
      stem: 'Study Source D. How could you follow up Source D to find out more about the impact of the Brodie helmet on reducing head injuries? [4 marks]',
    },
  },
  4: {
    q1c: 'Describe one feature of the role played by FANY women ambulance drivers on the Western Front.',
    q2aSecondarySource: {
      badge: 'SOURCE B',
      subtitle: 'Diary of Captain J. C. Dunn • Battalion Medical Officer (RAP)',
      date: '1916',
      extract:
        '“The Regimental Aid Post was set up in a collapsed German dugout 200 yards behind the frontline trench. Throughout the bombardment, casualties poured in in an unending stream. My duty as Battalion Medical Officer is not to perform operations, but to execute rapid triage: stop severe arterial haemorrhage with tourniquets, dress wounds with sterile gauze, inject antitetanic serum, and administer morphine.”',
      provenance: 'Captain J. C. Dunn, Medical Officer, 2nd Bn Royal Welch Fusiliers (1916), The War the Infantry Knew.',
    },
    q2aStem:
      'Study Sources A and B. How useful are Sources A and B for an enquiry into the work of stretcher bearers and Regimental Aid Posts in the chain of evacuation? Explain your answer, using Sources A and B and your knowledge of the historical context. [8 marks]',
    q2aProvenanceClue:
      'Compare an official war photograph of stretcher bearers in Passchendaele mud (Source A, Aug 1917) with a Battalion Medical Officer’s personal diary from an RAP (Source B, 1916): what does each reveal about the first two stages of evacuation, and what later stages (ADS, CCS, Base Hospitals) do they omit?',
    followUpC: {
      badge: 'SOURCE C',
      type: 'written',
      subtitle: 'Surgical Sister’s Journal • No. 10 CCS, Remy Siding',
      date: 'August 1917',
      extract:
        '“In the reception marquee, the Triage Officer sorts every ambulance load swiftly into three streams: lightly wounded men dressed and sent straight to the ambulance train; urgent abdominal, chest, and compound-fracture cases carried to the warmed resuscitation ward and operating theatres; and moribund cases made comfortable with morphia.”',
      provenance: 'Wartime nursing journal of a Surgical Sister at No. 10 Casualty Clearing Station, Third Ypres (August 1917).',
      stem: 'Study Source C. How could you follow up Source C to find out more about how triage and surgery operated at Casualty Clearing Stations? [4 marks]',
    },
    followUpD: {
      badge: 'SOURCE D',
      type: 'written',
      subtitle: 'Memoir of a FANY Ambulance Driver • Calais Sector',
      date: '1917',
      extract:
        '“In the winter of 1916, our FANY convoy took over the transport of casualties between the railway siding and the coastal Base Hospitals in Calais. The British military authorities had initially refused to allow women drivers near the front, claiming the work was too harrowing and dangerous for females. We drive heavy motor ambulances through blizzards and pitch-black nights without headlights.”',
      provenance: 'Memoir of an Ambulance Driver in the First Aid Nursing Yeomanry (FANY), Calais Sector (1917), IWM Documents.',
      stem: 'Study Source D. How could you follow up Source D to find out more about the contribution of FANY women volunteers to medical transport and care? [4 marks]',
    },
  },
  5: {
    q1c: 'Describe one feature of the mobile X-ray units used on the Western Front.',
    followUpC: {
      badge: 'SOURCE C',
      type: 'visual',
      src: '/images/edexcel_medicine/kt5/med_kt5_l55_s3_voiture_radiologique_exterior_1914.jpg',
      subtitle: 'Contemporary Photograph • Mobile Field Radiography Van',
      date: 'c.1915',
      caption:
        'Allied Mobile Field Radiography Van ("Voiture Radiologique" / "Petite Curie", 1914–15). Organised alongside six British Sector mobile X-ray lorries, these petrol-dynamo vans brought X-ray tubes and darkrooms directly to Casualty Clearing Stations to locate embedded shrapnel.',
      provenance: 'Curie Institute Archive / Bibliothèque nationale de France / Wellcome Collection (c.1915).',
      stem: 'Study Source C. How could you follow up Source C to find out more about how mobile X-ray units helped surgeons locate shrapnel before operating? [4 marks]',
    },
    followUpD: {
      badge: 'SOURCE D',
      type: 'written',
      subtitle: 'Paper by Dr Alexis Carrel & Dr Henry Dakin • Wound Treatment',
      date: '1916',
      extract:
        '“Traditional antiseptic treatment failed completely in war wounds because chemical agents like carbolic acid killed healthy white blood cells without reaching bacteria sheltered in deep muscle crevices. Our method involves two vital steps: first, complete surgical debridement of all dead muscle; second, continuous irrigation with sterilised sodium hypochlorite solution through rubber tubes.”',
      provenance: 'Dr Alexis Carrel & Dr Henry Dakin, Paper on Wound Treatment (1916), The Lancet / British Medical Journal.',
      stem: 'Study Source D. How could you follow up Source D to find out more about how effectively the Carrel-Dakin method reduced fatal wound infections? [4 marks]',
    },
  },
  6: {
    q1c: 'Describe one feature of Harvey Cushing’s advances in brain surgery on the Western Front.',
    q2aSecondarySource: {
      badge: 'SOURCE B',
      subtitle: 'Report by Capt. Oswald Robertson • Stored Blood at Cambrai',
      date: 'November 1917',
      extract:
        '“During the Battle of Cambrai in November 1917, we established an experimental ‘blood depot’ at Casualty Clearing Station No. 48. Twenty-two units of universal Group O blood were collected in advance from healthy walking-wounded donors into glass bottles containing sodium citrate to prevent clotting and dextrose to nourish the red blood cells, packed in insulated ice chests.”',
      provenance: 'Captain Oswald H. Robertson, Report on Stored Blood Transfusions at Cambrai (BMJ, June 1918).',
    },
    q2aStem:
      'Study Sources A and B. How useful are Sources A and B for an enquiry into the development of blood transfusions and blood storage on the Western Front? Explain your answer, using Sources A and B and your knowledge of the historical context. [8 marks]',
    q2aProvenanceClue:
      'Compare a surviving British Army blood transfusion kit (Source A, 1917) with Captain Oswald Robertson’s published medical report on his Cambrai blood depot (Source B, 1918): how does each prove the breakthrough in portable stored blood, and what earlier problems (clotting, blood groups) had to be solved first?',
    followUpC: {
      badge: 'SOURCE C',
      type: 'written',
      subtitle: 'War Diary of Major Harvey Cushing • CCS No. 46, Mendinghem',
      date: 'August 1917',
      extract:
        '“At Casualty Clearing Station 46 near Ypres, the influx of head injuries during the Passchendaele offensive is continuous. Hitherto, penetrating wounds of the skull carried a mortality of over 50 to 60 per cent, largely because rough probing tore healthy brain tissue. By using an electromagnet to draw out metal fragments and operating under local anaesthetic, survival has improved dramatically.”',
      provenance: 'Major Harvey Cushing, From a Surgeon’s Journal: 1915–1918 (CCS No. 46, Mendinghem, August 1917).',
      stem: 'Study Source C. How could you follow up Source C to find out more about how new surgical techniques improved survival rates for brain injuries? [4 marks]',
    },
    followUpD: {
      badge: 'SOURCE D',
      type: 'written',
      subtitle: 'Account by Sir Harold Gillies • Queen’s Hospital, Sidcup',
      date: '1920',
      extract:
        '“The men who came to us from the front had faces shattered by bullet and shell fragments: noses blown away, jaws pulverised, eyelids burned off by chemical gas. At Queen’s Hospital in Sidcup, opened in 1917, we established an institution designed entirely for their rehabilitation, developing the ‘tubed pedicle’ skin graft to rebuild damaged features without tissue dying.”',
      provenance: 'Sir Harold Gillies, Plastic Surgery of the Face (Oxford University Press, 1920).',
      stem: 'Study Source D. How could you follow up Source D to find out more about the work of Queen’s Hospital, Sidcup in facial reconstruction? [4 marks]',
    },
  },
};

wfConfigs.forEach((cfg) => {
  const ex = WF_LESSON_EXAM_EXTRAS[cfg.lessonNum];
  if (!ex) return;
  if (ex.q1c) {
    cfg.q1Features.c = { q: ex.q1c };
  }
  if (ex.q2aSecondarySource) {
    cfg.secondarySource = ex.q2aSecondarySource;
    cfg.tariff = 'Question 2(a): Dual-Source Utility [8 marks &bull; 12 mins]';
    cfg.examStem = ex.q2aStem;
    cfg.provenanceClue = ex.q2aProvenanceClue;
    cfg.connectives =
      'Source A is useful for an enquiry into this topic because... &bull; Specifically, the source shows... &bull; In terms of provenance, considering the author and purpose... &bull; Similarly, Source B is useful because... &bull; However, both sources are limited because...';
  }
  cfg.followUpC = ex.followUpC;
  cfg.followUpD = ex.followUpD;
});

const { applyCanonicalStageOverrides } = require('./components/canonical_stage_loader.cjs');
applyCanonicalStageOverrides('edexcel_medicine', wfConfigs);

// ============================================================================
// HELPER: RENDER ENVIRONMENTAL INQUIRY SPINE PAGE (PAGE 1 OF LESSON)
// ============================================================================
function renderWfSpinePage(cfg, pageNum) {
  const { keyTopicBadge, enquiryQuestion, title, stages, leftPageQuip, spineMode, wordBank } = cfg;
  const isThematic = spineMode === 'thematic';

  const roadmapRowsHtml = stages
    .map((st, sIdx) => {
      const questionText = st.questionHeading || st.focusClue || st.title;
      const stageDate = isThematic
        ? st.theme || st.dates || st.date || ''
        : st.dates || st.date || '';
      return `
            <div style="display: flex; align-items: baseline; gap: 6px; font-family: 'Inter', sans-serif; font-size: 8.1pt; line-height: 1.24; border-bottom: ${sIdx < stages.length - 1 ? '0.65px dotted #71717a' : 'none'}; padding-bottom: ${sIdx < stages.length - 1 ? '1.8px' : '0'};">
              <span style="font-weight: 900; font-size: 7.7pt; min-width: 18px; color: #000000;">Q${st.step || sIdx + 1}.</span>
              <span style="font-weight: 800; font-size: 7.4pt; min-width: 66px; color: #000000; white-space: nowrap;">${esc(stageDate)}</span>
              <span style="font-weight: 700; color: #000000; flex: 1;">${questionText}</span>
            </div>`;
    })
    .join('\n');

  const workedAttr =
    pageNum === 4
      ? `data-worked-cue="Q1. 1914–15" data-worked-note="[MODELLED Q1 NOTE] Low-lying Flanders clay + high water table &rarr; flooded shell craters &rarr; deep mud slows stretchers"`
      : '';

  const vocabTerms = String(wordBank || '')
    .split(/&bull;|•/)
    .map((t) => t.trim())
    .filter(Boolean)
    .slice(0, 10);

  const vocabItemsHtml = vocabTerms
    .map(
      (term) => `
        <div style="display: flex; align-items: center; gap: 3.5px; font-family: 'Inter', sans-serif; font-size: 6.2pt; font-weight: 700; color: #000000; line-height: 1.15; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;">
          <span style="display: inline-block; width: 8.5px; height: 8.5px; border: 1.2px solid #000000; border-radius: 1px; flex-shrink: 0; background: #ffffff;"></span>
          <span style="overflow: hidden; text-overflow: ellipsis;">${term}</span>
        </div>`,
    )
    .join('\n');

  const subTitleClean = String(title || '').replace(/^KT5\.\d+:\s*/i, '');

  return `
  <!-- ------------------------------------------------------------------ -->
  <!-- LESSON ENVIRONMENTAL INQUIRY NOTEBOOK (PAGE ${pageNum})            -->
  <!-- ------------------------------------------------------------------ -->
  <div class="page page-container verso-page" id="page-${pageNum}">
    <div class="page-body-full" style="display: flex; flex-direction: column; height: 100%;">
      <!-- Verso Header with Verified Lesson QR -->
      <div style="display: flex; justify-content: space-between; align-items: flex-start; gap: 8px; border-bottom: 2px solid #000000; padding-bottom: 2.5px; margin-bottom: 3.5px; flex-shrink: 0;">
        <div style="flex: 1; min-width: 0;">
          <div style="display: flex; align-items: center; gap: 6px; margin-bottom: 2px; flex-wrap: wrap;">
            <span style="font-family: 'Inter', sans-serif; font-size: 7.0pt; font-weight: 900; letter-spacing: 0.45px; text-transform: uppercase; background: #000000; color: #ffffff; padding: 1px 6px; border-radius: 2px;">
              ${keyTopicBadge} &bull; Start Here
            </span>
            <span style="font-family: 'Inter', sans-serif; font-size: 6.8pt; font-weight: 800; text-transform: uppercase; color: #000000;">
              Edexcel GCSE (9&ndash;1) &bull; Paper 1 Section A
            </span>
          </div>
          <h2 style="font-family: 'Playfair Display', Georgia, serif; font-size: 11.0pt; color: #000000; margin: 0 0 1px 0; font-weight: 900; line-height: 1.15;">
            ${enquiryQuestion}
          </h2>
          <div style="font-family: 'Inter', sans-serif; font-size: 6.9pt; font-weight: 600; color: #000000; line-height: 1.15;">
            ${subTitleClean}
          </div>
        </div>
        <div style="flex-shrink: 0;">
          ${renderVersoLessonQr({ unitId: 'edexcel_medicine', lessonId: cfg.id, label: 'Audio &bull; Quiz', sizeMm: 13.0 })}
        </div>
      </div>

      <!-- Top Narrative Questions 1-5 Roadmap Box -->
      <div style="border: 1.4px solid #000000; border-radius: 3px; margin-bottom: 3.5px; background: #ffffff; overflow: hidden; flex-shrink: 0;">
        <div style="background: #000000; color: #ffffff; padding: 2.5px 7px; display: flex; justify-content: space-between; align-items: center; font-family: 'Inter', sans-serif; font-size: 6.7pt; font-weight: 900; text-transform: uppercase; letter-spacing: 0.35px;">
          <span>Narrative Questions 1&ndash;5</span>
          <span style="color: #ffffff;">Jot Q1&ndash;Q5 &amp; Dates in Margin &bull; Write Notes Below</span>
        </div>
        <div style="padding: 3.5px 7px; display: flex; flex-direction: column; gap: 2px;">
          ${roadmapRowsHtml}
        </div>
      </div>

      <!-- Borderless Open Exercise-Book Ruled Note-Taking Canvas (~8.5mm Pitch) -->
      <div style="flex: 1; min-height: 0; background: #ffffff; display: flex; flex-direction: column; overflow: hidden; margin-bottom: 4px; position: relative;">
        <div style="position: absolute; top: 0; bottom: 0; left: 16mm; width: 1.2px; background: #000000; pointer-events: none; z-index: 2;"></div>
        <div data-auto-lines data-line-height="8.5" ${workedAttr} style="flex: 1; min-height: 0; display: flex; flex-direction: column;"></div>
      </div>

      <!-- 2x5 Specification Vocabulary Checklist -->
      ${
        vocabItemsHtml
          ? `
      <div style="border: 1.3px solid #000000; border-radius: 2.5px; background: #ffffff; overflow: hidden; flex-shrink: 0; margin-bottom: 2px;">
        <div style="background: #000000; color: #ffffff; padding: 1.5px 6px; font-family: 'Inter', sans-serif; font-size: 6.1pt; font-weight: 900; text-transform: uppercase; letter-spacing: 0.4px; display: flex; justify-content: space-between;">
          <span>Key Specification Terms &bull; Tick Each Term Used in Your Notes</span>
          <span style="color: #ffffff;">${vocabTerms.length} Core Terms</span>
        </div>
        <div style="padding: 3px 6px; display: grid; grid-template-columns: repeat(5, 1fr); gap: 2.5px 6px;">
          ${vocabItemsHtml}
        </div>
      </div>`
          : ''
      }

      ${renderFooterStrip(pageNum, leftPageQuip, 28)}
    </div>
  </div>`;
}

function renderWfExamQuestionPage(cfg, pageNum, primarySource, b64Img) {
  const isQ2a = cfg.tariff.includes('2(a)');
  const markTotal = isQ2a ? 8 : 4;

  // Official Pearson Edexcel Paper 1 Q2(b) Exact Exam Paper Layout (2 contrasting sources: Source A Visual + Source B Written)
  if (!isQ2a && cfg.q2bSecond) {
    const renderEdexcelFollowUpBlock = (sourceLetter) => `
      <div style="display: flex; flex-direction: column; flex: 1; justify-content: space-between; gap: 4px; font-family: 'Inter', sans-serif;">
        <div>
          <div style="font-size: 7.9pt; font-weight: 800; color: #000000; margin-bottom: 1px;">Detail in Source ${sourceLetter} that I would follow up:</div>
          <div style="height: 8.5mm; border-bottom: 1.0px solid #000000;"></div>
          <div style="height: 8.5mm; border-bottom: 1.0px solid #000000;"></div>
        </div>
        <div>
          <div style="font-size: 7.9pt; font-weight: 800; color: #000000; margin-bottom: 1px;">Question I would ask:</div>
          <div style="height: 8.5mm; border-bottom: 1.0px solid #000000;"></div>
          <div style="height: 8.5mm; border-bottom: 1.0px solid #000000;"></div>
        </div>
        <div>
          <div style="font-size: 7.9pt; font-weight: 800; color: #000000; margin-bottom: 1px;">What type of source I could use:</div>
          <div style="height: 8.5mm; border-bottom: 1.0px solid #000000;"></div>
          <div style="height: 8.5mm; border-bottom: 1.0px solid #000000;"></div>
        </div>
        <div>
          <div style="font-size: 7.9pt; font-weight: 800; color: #000000; margin-bottom: 1px;">How this might help answer my question:</div>
          <div style="height: 8.5mm; border-bottom: 1.0px solid #000000;"></div>
          <div style="height: 8.5mm; border-bottom: 1.0px solid #000000;"></div>
        </div>
      </div>`;

    return `
  <!-- ------------------------------------------------------------------ -->
  <!-- LESSON EXAM QUESTION: 2x OFFICIAL EDEXCEL Q2(b) FOLLOW-UP (PAGE ${pageNum}) -->
  <!-- ------------------------------------------------------------------ -->
  <div class="page page-container recto-page" id="page-${pageNum}">
    <div class="page-body-full" style="display: flex; flex-direction: column; height: 100%;">
      <!-- Running Header -->
      <div style="display: flex; justify-content: space-between; align-items: center; border-bottom: 2px solid #000000; padding-bottom: 2.5px; margin-bottom: 5px; flex-shrink: 0;">
        <span style="font-family: 'Inter', sans-serif; font-size: 7.4pt; font-weight: 900; letter-spacing: 0.4px; text-transform: uppercase; background: #000000; color: #ffffff; padding: 1.5px 7px; border-radius: 2px;">
          ${cfg.keyTopicBadge} &bull; Paper 1 Section A Follow-Up Practice
        </span>
        <span style="font-family: 'Inter', sans-serif; font-size: 7.2pt; font-weight: 800; text-transform: uppercase; color: #000000;">
          ${cfg.tariff}
        </span>
      </div>

      <div style="flex: 1; min-height: 0; display: flex; flex-direction: column; justify-content: space-between; gap: 7px; margin-bottom: 3px;">
        <!-- FOLLOW-UP 1: SOURCE A (VISUAL) -->
        <div style="flex: 1; display: flex; flex-direction: column; padding-bottom: 7px; border-bottom: 1.6px dashed #000000;">
          <div style="border: 1.3px solid #000000; border-radius: 3px; padding: 4px 7px; background: #ffffff; margin-bottom: 5px; flex-shrink: 0;">
            <div style="display: flex; justify-content: space-between; align-items: baseline; border-bottom: 1px solid #000000; padding-bottom: 1.5px; margin-bottom: 3px;">
              <span style="font-family: 'Inter', sans-serif; font-size: 7.3pt; font-weight: 900; text-transform: uppercase; color: #000000;">
                ${cfg.sourceBadge} &bull; ${cfg.sourceSubtitle}
              </span>
              <span style="font-family: 'Inter', sans-serif; font-size: 6.9pt; font-weight: 800; color: #333333;">
                ${cfg.sourceDate}
              </span>
            </div>
            <div style="display: flex; gap: 8px; align-items: center;">
              <div style="width: 38mm; height: 26mm; border: 1px solid #000000; border-radius: 2px; overflow: hidden; flex-shrink: 0; background: #ffffff; display: flex; align-items: center; justify-content: center;">
                <img src="${b64Img}" alt="${primarySource.caption || 'Primary Source Evidence'}" style="width: 100%; height: 100%; object-fit: contain; filter: grayscale(100%); display: block;">
              </div>
              <div style="flex: 1; display: flex; flex-direction: column; justify-content: space-between; min-height: 26mm;">
                <div style="font-family: 'Inter', sans-serif; font-size: 7.8pt; line-height: 1.3; color: #000000;">
                  ${primarySource.caption || ''}
                </div>
                <div style="border-top: 1px dashed #000000; padding-top: 2px; font-family: 'Inter', sans-serif; font-size: 6.3pt; color: #333333;">
                  <strong>Provenance:</strong> ${primarySource.provenance || primarySource.citation || 'Official British War Photographer Lt. John Warwick Brooke • Imperial War Museum (IWM Q 5935), August 1917.'}
                </div>
              </div>
            </div>
          </div>

          <div style="display: flex; justify-content: space-between; align-items: flex-start; gap: 10px; margin-bottom: 4px; flex-shrink: 0;">
            <div style="font-family: 'Playfair Display', Georgia, serif; font-size: 9.8pt; font-weight: 800; color: #000000; line-height: 1.2; flex: 1;">
              2(b)(i) ${cfg.examStem}
            </div>
            <span style="font-family: 'Inter', sans-serif; font-size: 7.5pt; font-weight: 900; color: #000000; white-space: nowrap; flex-shrink: 0;">Mark: &nbsp;&nbsp;&nbsp;&nbsp;&nbsp; / 4</span>
          </div>

          ${renderEdexcelFollowUpBlock('A')}
        </div>

        <!-- FOLLOW-UP 2: SOURCE B (WRITTEN PRIMARY EXTRACT) -->
        <div style="flex: 1; display: flex; flex-direction: column;">
          <div style="border: 1.3px solid #000000; border-radius: 3px; padding: 4.5px 8px; background: #ffffff; margin-bottom: 5px; flex-shrink: 0;">
            <div style="display: flex; justify-content: space-between; align-items: baseline; border-bottom: 1px solid #000000; padding-bottom: 1.5px; margin-bottom: 3px;">
              <span style="font-family: 'Inter', sans-serif; font-size: 7.3pt; font-weight: 900; text-transform: uppercase; color: #000000;">
                ${cfg.q2bSecond.badge} &bull; ${cfg.q2bSecond.subtitle}
              </span>
              <span style="font-family: 'Inter', sans-serif; font-size: 6.9pt; font-weight: 800; color: #333333;">
                ${cfg.q2bSecond.date}
              </span>
            </div>
            <div style="font-family: 'Inter', sans-serif; font-size: 8.5pt; line-height: 1.34; color: #000000; font-weight: 500; margin-bottom: 3px;">
              ${cfg.q2bSecond.extract}
            </div>
            <div style="border-top: 1px dashed #000000; padding-top: 2px; font-family: 'Inter', sans-serif; font-size: 6.3pt; color: #333333;">
              <strong>Provenance:</strong> ${cfg.q2bSecond.provenance}
            </div>
          </div>

          <div style="display: flex; justify-content: space-between; align-items: flex-start; gap: 10px; margin-bottom: 4px; flex-shrink: 0;">
            <div style="font-family: 'Playfair Display', Georgia, serif; font-size: 9.8pt; font-weight: 800; color: #000000; line-height: 1.2; flex: 1;">
              2(b)(ii) ${cfg.q2bSecond.stem}
            </div>
            <span style="font-family: 'Inter', sans-serif; font-size: 7.5pt; font-weight: 900; color: #000000; white-space: nowrap; flex-shrink: 0;">Mark: &nbsp;&nbsp;&nbsp;&nbsp;&nbsp; / 4</span>
          </div>

          ${renderEdexcelFollowUpBlock('B')}
        </div>
      </div>

      ${renderFooterStrip(pageNum, cfg.rightPageQuip, 28)}
    </div>
  </div>`;
  }

  let writingAreaHtml = '';
  if (isQ2a) {
    writingAreaHtml = `
      <!-- Question 2(a) Open Ruled Writing Lines (~8.5mm Pitch) -->
      <div style="font-family: 'Inter', sans-serif; font-size: 7.0pt; font-style: italic; color: #222222; margin: 2px 0 1px 0; display: flex; justify-content: space-between; flex-shrink: 0;">
        <span><strong>Write your response to Question 2(a) below:</strong></span>
        <span style="font-size: 6.6pt; color: #555555;">(Response continues on facing page &rarr;)</span>
      </div>
      <div data-auto-lines data-line-height="8.5" style="flex: 1; min-height: 0; display: flex; flex-direction: column; margin: 1px 0 3px 0;"></div>
    `;
  } else {
    writingAreaHtml = `
      <!-- Question 2(b) 4-Prompt Follow-Up Matrix [4 marks] -->
      <div style="font-family: 'Inter', sans-serif; font-size: 7.0pt; font-style: italic; color: #222222; margin: 2px 0 1px 0; display: flex; justify-content: space-between; flex-shrink: 0;">
        <span><strong>Complete the 4-prompt historical enquiry matrix below:</strong></span>
        <span style="font-size: 6.6pt; color: #555555;">(Response continues on facing page &rarr;)</span>
      </div>
      <table style="width: 100%; border-collapse: collapse; border: 1.5px solid #000000; font-family: 'Inter', sans-serif; font-size: 7.2pt; margin-bottom: 4px; flex-shrink: 0;">
        <tbody>
          <tr style="border-bottom: 1.2px solid #000000;">
            <td style="width: 35%; padding: 4px 7px; font-weight: 800; background: #f9f9f9; border-right: 1.2px solid #000000; vertical-align: top;">
              Detail in Source ${cfg.q2bData.sourceLetter} that I would follow up:
            </td>
            <td style="padding: 0 6px;">
              <div style="height: 8.2mm; border-bottom: 1.0px solid #000000;"></div>
              <div style="height: 8.2mm;"></div>
            </td>
          </tr>
          <tr style="border-bottom: 1.2px solid #000000;">
            <td style="padding: 4px 7px; font-weight: 800; background: #f9f9f9; border-right: 1.2px solid #000000; vertical-align: top;">
              Question I would ask:
            </td>
            <td style="padding: 0 6px;">
              <div style="height: 8.2mm; border-bottom: 1.0px solid #000000;"></div>
              <div style="height: 8.2mm;"></div>
            </td>
          </tr>
          <tr style="border-bottom: 1.2px solid #000000;">
            <td style="padding: 4px 7px; font-weight: 800; background: #f9f9f9; border-right: 1.2px solid #000000; vertical-align: top;">
              Type of source I would use:
            </td>
            <td style="padding: 0 6px;">
              <div style="height: 8.2mm; border-bottom: 1.0px solid #000000;"></div>
              <div style="height: 8.2mm;"></div>
            </td>
          </tr>
          <tr>
            <td style="padding: 4px 7px; font-weight: 800; background: #f9f9f9; border-right: 1.2px solid #000000; vertical-align: top;">
              How this would help me find out more:
            </td>
            <td style="padding: 0 6px;">
              <div style="height: 8.2mm; border-bottom: 1.0px solid #000000;"></div>
              <div style="height: 8.2mm;"></div>
            </td>
          </tr>
        </tbody>
      </table>
      <div style="font-family: 'Inter', sans-serif; font-size: 6.6pt; font-weight: 800; color: #333333; margin: 1px 0; flex-shrink: 0;">
        Disciplinary Commentary &bull; Justification of Chosen Source Type:
      </div>
      <div data-auto-lines data-line-height="8.5" style="flex: 1; min-height: 0; display: flex; flex-direction: column; margin: 0 0 3px 0;"></div>
    `;
  }

  return `
  <!-- ------------------------------------------------------------------ -->
  <!-- LESSON EXAM QUESTION & SOURCE INVESTIGATION (PAGE ${pageNum})      -->
  <!-- ------------------------------------------------------------------ -->
  <div class="page page-container recto-page" id="page-${pageNum}">
    <div class="page-body-full" style="display: flex; flex-direction: column; height: 100%;">
      <div style="flex-shrink: 0;">
        <!-- Running Header -->
        <div style="display: flex; justify-content: space-between; align-items: center; border-bottom: 2px solid #000000; padding-bottom: 2.5px; margin-bottom: 3.5px;">
          <span style="font-family: 'Inter', sans-serif; font-size: 7.4pt; font-weight: 900; letter-spacing: 0.4px; text-transform: uppercase; background: #000000; color: #ffffff; padding: 1.5px 7px; border-radius: 2px;">
            ${cfg.keyTopicBadge} &bull; Paper 1 Section A Exam Practice
          </span>
          <span style="font-family: 'Inter', sans-serif; font-size: 7.2pt; font-weight: 800; text-transform: uppercase; color: #000000;">
            ${cfg.tariff}
          </span>
        </div>

        <!-- Primary Archival Source Investigation Box(es): Exact Pearson Edexcel Exam Paper Source Layout -->
        ${
          cfg.secondarySource
            ? `
        <div style="display: grid; grid-template-columns: 0.96fr 1.04fr; gap: 6px; margin-bottom: 4px;">
          <!-- Source A (Visual — Edexcel Exam Paper Layout: Bold Source A + top provenance header + clean image) -->
          <div style="border: 1.3px solid #000000; padding: 5px 7px; background: #ffffff; display: flex; flex-direction: column; gap: 4px;">
            <div style="font-family: 'Inter', sans-serif; font-size: 7.7pt; line-height: 1.28; color: #000000;">
              <strong>Source A:</strong> ${primarySource.caption || `${cfg.sourceSubtitle} (${cfg.sourceDate}).`}
            </div>
            <div style="flex: 1; min-height: 31mm; max-height: 36mm; display: flex; align-items: center; justify-content: center; overflow: hidden; background: #ffffff;">
              <img src="${b64Img}" alt="Source A" style="max-width: 100%; max-height: 100%; object-fit: contain; filter: grayscale(100%); display: block;">
            </div>
          </div>

          <!-- Source B (Written — Edexcel Exam Paper Layout: Bold Source B + top provenance header + clean extract) -->
          <div style="border: 1.3px solid #000000; padding: 5px 8px; background: #ffffff; display: flex; flex-direction: column; gap: 4px;">
            <div style="font-family: 'Inter', sans-serif; font-size: 7.7pt; line-height: 1.28; color: #000000;">
              <strong>Source B:</strong> From ${cfg.secondarySource.subtitle.replace(/\s*•\s*/g, ', ')} (${cfg.secondarySource.date}).
            </div>
            <div style="font-family: 'Inter', sans-serif; font-size: 8.4pt; line-height: 1.35; color: #000000; font-weight: 400;">
              ${cfg.secondarySource.extract}
            </div>
          </div>
        </div>`
            : ''
        }

        <!-- Question Stem & Strategy Box (Larger 10.0pt Stem + Unboxed Mark Label) -->
        <div style="border: 1.3px solid #000000; border-left: 3.5px solid #000000; border-radius: 3px; padding: 3.5px 7px; background: #ffffff; margin-bottom: 3.5px;">
          <div style="display: flex; justify-content: space-between; align-items: flex-start; gap: 10px; margin-bottom: 2.5px;">
            <div style="font-family: 'Playfair Display', Georgia, serif; font-size: 9.8pt; font-weight: 800; color: #000000; line-height: 1.2; flex: 1;">
              ${cfg.examStem}
            </div>
            <span style="font-family: 'Inter', sans-serif; font-size: 7.4pt; font-weight: 900; color: #000000; white-space: nowrap; flex-shrink: 0;">
              Mark: &nbsp;&nbsp;&nbsp;&nbsp;&nbsp; / ${markTotal}
            </span>
          </div>
          <div style="background: #f4f4f5; border-left: 2.5px solid #000000; padding: 2px 6px; font-family: 'Inter', sans-serif; font-size: 6.6pt; line-height: 1.18;">
            ${
              isQ2a
                ? `<strong>Provenance Clue:</strong> ${cfg.provenanceClue}`
                : `<strong>Examiner Strategy:</strong> Follow up an exact quotation or visual detail. Your question must directly target your chosen detail. Your named source type must be authentic and specific (e.g. RAMC casualty returns, battalion war diaries).`
            }
          </div>
        </div>

        <!-- Analytical Connectives -->
        <div style="border: 1.1px solid #000000; border-radius: 3px; padding: 2.5px 6px; background: #ffffff; margin-bottom: 3px;">
          <strong style="font-family: 'Inter', sans-serif; font-size: 6.8pt; text-transform: uppercase; display: inline-block; margin-right: 4px; color: #000000;">Analytical Connectives:</strong>
          <span style="font-family: 'Inter', sans-serif; font-size: 6.5pt; font-style: italic; color: #222222; line-height: 1.2;">${cfg.connectives}</span>
        </div>
      </div>

      <!-- Writing / Answering Area -->
      ${writingAreaHtml}

      ${renderFooterStrip(pageNum, cfg.rightPageQuip, 28)}
    </div>
  </div>`;
}

// ============================================================================
// HELPER: RENDER Q2(a) CONTINUED + 3x QUESTION 1 FEATURE DRILLS (PAGE 3, VERSO)
// ============================================================================
function renderWfExamContinuationPage(cfg, pageNum) {
  const featureList = [
    { label: '1(a)', q: cfg.q1Features.a.q },
    { label: '1(b)', q: cfg.q1Features.b.q },
    ...(cfg.q1Features.c ? [{ label: '1(c)', q: cfg.q1Features.c.q }] : []),
  ];
  const featureTotalMarks = featureList.length * 2;

  const featuresHtml = featureList
    .map(
      (f, idx) => `
        <div style="margin-bottom: ${idx < featureList.length - 1 ? '6px' : '0'};">
          <div style="display: flex; justify-content: space-between; align-items: baseline; gap: 10px; margin-bottom: 1px;">
            <span style="font-family: 'Playfair Display', Georgia, serif; font-size: 9.6pt; font-weight: 800; color: #000000; line-height: 1.18;">
              ${f.label} ${f.q}
            </span>
            <span style="font-family: 'Inter', sans-serif; font-size: 7.4pt; font-weight: 900; white-space: nowrap; flex-shrink: 0;">Mark: &nbsp;&nbsp;&nbsp;&nbsp;&nbsp; / 2</span>
          </div>
          <div style="display: flex; align-items: flex-end; gap: 6px;">
            <span style="font-family: 'Inter', sans-serif; font-size: 6.8pt; font-weight: 800; text-transform: uppercase; width: 15mm; padding-bottom: 1.5px;">Feature:</span>
            <div style="flex: 1; border-bottom: 1.05px solid #000000; height: 8.0mm;"></div>
          </div>
          <div style="display: flex; align-items: flex-end; gap: 6px;">
            <span style="font-family: 'Inter', sans-serif; font-size: 6.8pt; font-weight: 800; text-transform: uppercase; width: 15mm; padding-bottom: 1.5px;">Detail:</span>
            <div style="flex: 1; border-bottom: 1.05px solid #000000; height: 8.0mm;"></div>
          </div>
        </div>`,
    )
    .join('\n');

  return `
  <!-- ------------------------------------------------------------------ -->
  <!-- LESSON Q2(a) CONTINUED + 3x Q1 FEATURE DRILLS (PAGE ${pageNum})    -->
  <!-- ------------------------------------------------------------------ -->
  <div class="page page-container verso-page" id="page-${pageNum}">
    <div class="page-body-full" style="display: flex; flex-direction: column; height: 100%;">
      <div style="flex-shrink: 0;">
        <!-- Running Header -->
        <div style="display: flex; justify-content: space-between; align-items: baseline; border-bottom: 2px solid #000000; padding-bottom: 2.5px; margin-bottom: 3px;">
          <h2 style="font-family: 'Playfair Display', Georgia, serif; font-size: 10.6pt; color: #000000; margin: 0; font-weight: 800;">
            ${cfg.title}
          </h2>
          <span style="font-family: 'Inter', sans-serif; font-size: 7.2pt; font-weight: 800; text-transform: uppercase; letter-spacing: 0.4px;">
            Question 2(a) Continued &amp; Q1 Feature Drills
          </span>
        </div>

        <div style="font-family: 'Inter', sans-serif; font-size: 7.0pt; font-style: italic; color: #333333; margin-bottom: 2px;">
          Complete your Dual-Source Question 2(a) evaluation (Sources A &amp; B) below:
        </div>
      </div>

      <!-- Q2(a) Continuation Lines (~12 Open 8.5mm Lines) -->
      <div data-auto-lines data-line-height="8.5" style="flex: 1; min-height: 0; display: flex; flex-direction: column; margin: 1px 0 8px 0;"></div>

      <!-- 3x Question 1 Feature Drills [3 x 2 = 6 marks] -->
      <div style="flex-shrink: 0; margin-bottom: 3px;">
        <div style="border: 1.3px solid #000000; border-left: 3.5px solid #000000; border-radius: 3px; padding: 3.5px 7px; background: #ffffff; margin-bottom: 5px;">
          <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 2px;">
            <strong style="font-family: 'Inter', sans-serif; font-size: 7.5pt; font-weight: 900; text-transform: uppercase; letter-spacing: 0.4px;">
              Edexcel Section A: Question 1 Feature Drills [${featureTotalMarks} marks &bull; 7 mins]
            </strong>
            <span style="font-family: 'Inter', sans-serif; font-size: 7.0pt; font-weight: 800; text-transform: uppercase;">
              ${featureList.length} Separate Questions &bull; 2 Marks Each
            </span>
          </div>
          <div style="font-family: 'Inter', sans-serif; font-size: 6.5pt; line-height: 1.18; color: #000000; border-top: 0.8px dashed #000000; padding-top: 2px;">
            <strong>Mark Scheme:</strong> 1 mark for identifying a valid historical feature + 1 mark for supporting factual detail that develops that feature.
          </div>
        </div>

        ${featuresHtml}
      </div>

      ${renderFooterStrip(pageNum, cfg.linedLeftQuip, 28)}
    </div>
  </div>`;
}

// ============================================================================
// HELPER: RENDER 2x OFFICIAL EDEXCEL Q2(b) FOLLOW-UP ENQUIRIES (PAGE 4, RECTO)
// ============================================================================
function renderWfExamSynthesisAndFeaturesPage(cfg, pageNum) {
  const srcC = cfg.followUpC;
  const srcD = cfg.followUpD;

  const renderEdexcelFollowUpBlock = (sourceLetter) => `
      <div style="display: flex; flex-direction: column; flex: 1; justify-content: space-between; gap: 4px; font-family: 'Inter', sans-serif;">
        <div>
          <div style="font-size: 7.9pt; font-weight: 800; color: #000000; margin-bottom: 1px;">Detail in Source ${sourceLetter} that I would follow up:</div>
          <div style="height: 8.5mm; border-bottom: 1.0px solid #000000;"></div>
          <div style="height: 8.5mm; border-bottom: 1.0px solid #000000;"></div>
        </div>
        <div>
          <div style="font-size: 7.9pt; font-weight: 800; color: #000000; margin-bottom: 1px;">Question I would ask:</div>
          <div style="height: 8.5mm; border-bottom: 1.0px solid #000000;"></div>
          <div style="height: 8.5mm; border-bottom: 1.0px solid #000000;"></div>
        </div>
        <div>
          <div style="font-size: 7.9pt; font-weight: 800; color: #000000; margin-bottom: 1px;">What type of source I could use:</div>
          <div style="height: 8.5mm; border-bottom: 1.0px solid #000000;"></div>
          <div style="height: 8.5mm; border-bottom: 1.0px solid #000000;"></div>
        </div>
        <div>
          <div style="font-size: 7.9pt; font-weight: 800; color: #000000; margin-bottom: 1px;">How this might help answer my question:</div>
          <div style="height: 8.5mm; border-bottom: 1.0px solid #000000;"></div>
          <div style="height: 8.5mm; border-bottom: 1.0px solid #000000;"></div>
        </div>
      </div>`;

  const renderSourceCard = (src) => {
    const labelClean = src.badge.replace(/^SOURCE\s+/i, 'Source ');
    if (src.type === 'visual') {
      const imgB64 = getBase64Image(src.src) || '';
      return `
          <div style="border: 1.3px solid #000000; padding: 5px 8px; background: #ffffff; margin-bottom: 5px; flex-shrink: 0; display: flex; gap: 9px; align-items: center;">
            <div style="width: 40mm; height: 27mm; overflow: hidden; flex-shrink: 0; background: #ffffff; display: flex; align-items: center; justify-content: center;">
              <img src="${imgB64}" alt="${esc(src.caption)}" style="max-width: 100%; max-height: 100%; object-fit: contain; filter: grayscale(100%); display: block;">
            </div>
            <div style="flex: 1; font-family: 'Inter', sans-serif; font-size: 8.1pt; line-height: 1.32; color: #000000;">
              <strong>${labelClean}:</strong> ${src.caption}
            </div>
          </div>`;
    }
    return `
          <div style="border: 1.3px solid #000000; padding: 5px 9px; background: #ffffff; margin-bottom: 5px; flex-shrink: 0;">
            <div style="font-family: 'Inter', sans-serif; font-size: 7.8pt; line-height: 1.28; color: #000000; margin-bottom: 3.5px;">
              <strong>${labelClean}:</strong> From ${src.subtitle.replace(/\s*•\s*/g, ', ')} (${src.date}).
            </div>
            <div style="font-family: 'Inter', sans-serif; font-size: 8.5pt; line-height: 1.35; color: #000000; font-weight: 400;">
              ${src.extract}
            </div>
          </div>`;
  };

  return `
  <!-- ------------------------------------------------------------------ -->
  <!-- LESSON 2x OFFICIAL EDEXCEL Q2(b) FOLLOW-UP ENQUIRIES (PAGE ${pageNum}) -->
  <!-- ------------------------------------------------------------------ -->
  <div class="page page-container recto-page" id="page-${pageNum}">
    <div class="page-body-full" style="display: flex; flex-direction: column; height: 100%;">
      <!-- Running Header -->
      <div style="display: flex; justify-content: space-between; align-items: center; border-bottom: 2px solid #000000; padding-bottom: 2.5px; margin-bottom: 5px; flex-shrink: 0;">
        <span style="font-family: 'Inter', sans-serif; font-size: 7.4pt; font-weight: 900; letter-spacing: 0.4px; text-transform: uppercase; background: #000000; color: #ffffff; padding: 1.5px 7px; border-radius: 2px;">
          ${cfg.keyTopicBadge} &bull; Paper 1 Section A Follow-Up Practice
        </span>
        <span style="font-family: 'Inter', sans-serif; font-size: 7.2pt; font-weight: 800; text-transform: uppercase; color: #000000;">
          Question 2(b): 2&times; Follow-Up Enquiries [2&times;4 = 8 marks &bull; 10 mins]
        </span>
      </div>

      <div style="flex: 1; min-height: 0; display: flex; flex-direction: column; justify-content: space-between; gap: 7px; margin-bottom: 3px;">
        <!-- FOLLOW-UP 1: SOURCE C -->
        <div style="flex: 1; display: flex; flex-direction: column; padding-bottom: 7px; border-bottom: 1.6px dashed #000000;">
          ${renderSourceCard(srcC)}
          <div style="display: flex; justify-content: space-between; align-items: flex-start; gap: 10px; margin-bottom: 4px; flex-shrink: 0;">
            <div style="font-family: 'Playfair Display', Georgia, serif; font-size: 9.8pt; font-weight: 800; color: #000000; line-height: 1.2; flex: 1;">
              2(b)(i) ${srcC.stem}
            </div>
            <span style="font-family: 'Inter', sans-serif; font-size: 7.5pt; font-weight: 900; color: #000000; white-space: nowrap; flex-shrink: 0;">Mark: &nbsp;&nbsp;&nbsp;&nbsp;&nbsp; / 4</span>
          </div>
          ${renderEdexcelFollowUpBlock('C')}
        </div>

        <!-- FOLLOW-UP 2: SOURCE D -->
        <div style="flex: 1; display: flex; flex-direction: column;">
          ${renderSourceCard(srcD)}
          <div style="display: flex; justify-content: space-between; align-items: flex-start; gap: 10px; margin-bottom: 4px; flex-shrink: 0;">
            <div style="font-family: 'Playfair Display', Georgia, serif; font-size: 9.8pt; font-weight: 800; color: #000000; line-height: 1.2; flex: 1;">
              2(b)(ii) ${srcD.stem}
            </div>
            <span style="font-family: 'Inter', sans-serif; font-size: 7.5pt; font-weight: 900; color: #000000; white-space: nowrap; flex-shrink: 0;">Mark: &nbsp;&nbsp;&nbsp;&nbsp;&nbsp; / 4</span>
          </div>
          ${renderEdexcelFollowUpBlock('D')}
        </div>
      </div>

      ${renderFooterStrip(pageNum, cfg.linedRightQuip, 28)}
    </div>
  </div>`;
}
// ============================================================================
// HELPER: RENDER EXPANDED ASSESSMENT RECORD & BACK COVER (PAGE 28)
// ============================================================================
function renderWfBackCover(cfgList, quipText) {
  const assessmentRows = [
    {
      enquiry: 'KT5.1',
      title: 'Trench Geography & Battles',
      q1: '<strong>Q1:</strong> Describe Two Features of Trenches / Arras [4m]',
      p1: 'p. 7',
      max1: 4,
      q2: '<strong>Q2(a):</strong> Source Utility Assessment (Trench Design) [8m]',
      p2: 'p. 5–7',
      max2: 8,
    },
    {
      enquiry: 'KT5.2',
      title: 'Trench Environment & Illnesses',
      q1: '<strong>Q1:</strong> Describe Two Features of Trench Foot / Fever [4m]',
      p1: 'p. 11',
      max1: 4,
      q2: '<strong>Q2(b):</strong> 4-Prompt Follow-Up Matrix (Living Conditions) [4m]',
      p2: 'p. 9–11',
      max2: 4,
    },
    {
      enquiry: 'KT5.3',
      title: 'Trauma, Shrapnel & Gas Attacks',
      q1: '<strong>Q1:</strong> Describe Two Features of Shrapnel / Poison Gas [4m]',
      p1: 'p. 15',
      max1: 4,
      q2: '<strong>Q2(a):</strong> Source Utility Assessment (Artillery Trauma) [8m]',
      p2: 'p. 13–15',
      max2: 8,
    },
    {
      enquiry: 'KT5.4',
      title: 'The Evacuation Chain & Transport',
      q1: '<strong>Q1:</strong> Describe Two Features of Dressing Station / FANY [4m]',
      p1: 'p. 19',
      max1: 4,
      q2: '<strong>Q2(b):</strong> 4-Prompt Follow-Up Matrix (Stretcher Transport) [4m]',
      p2: 'p. 17–19',
      max2: 4,
    },
    {
      enquiry: 'KT5.5',
      title: 'Splints, Antiseptics & Mobile X-Rays',
      q1: '<strong>Q1:</strong> Describe Two Features of Thomas Splint / X-Rays [4m]',
      p1: 'p. 23',
      max1: 4,
      q2: '<strong>Q2(a):</strong> Source Utility Assessment (Mobile X-Rays) [8m]',
      p2: 'p. 21–23',
      max2: 8,
    },
    {
      enquiry: 'KT5.6',
      title: 'Blood Storage, Brain & Plastic Surgery',
      q1: '<strong>Q1:</strong> Describe Two Features of Cushing / Gillies Surgery [4m]',
      p1: 'p. 27',
      max1: 4,
      q2: '<strong>Q2(b):</strong> 4-Prompt Follow-Up Matrix (Cambrai Blood Bank) [4m]',
      p2: 'p. 25–27',
      max2: 4,
    },
  ];

  const tableBodyHtml = assessmentRows
    .map(
      (item) => `
      <!-- ${item.enquiry}: ${item.title} -->
      <tr style="border-bottom: 1px dashed #cbd5e1;">
        <td rowspan="2" style="padding: 10px 4px; text-align: center; font-weight: 900; font-size: 9pt; border-right: 1.2px solid #cbd5e1; background: #f0f4f9; color: #0f284e; vertical-align: middle;">
          ${item.enquiry}
        </td>
        <td style="padding: 10px 8px; font-weight: 600; line-height: 1.35; border-right: 1.2px solid #cbd5e1; font-size: 7.8pt; color: #0f284e;">
          ${item.q1}
        </td>
        <td style="padding: 10px 4px; text-align: center; font-weight: 800; font-size: 8pt; border-right: 1.2px solid #cbd5e1; white-space: nowrap; color: #0f284e;">
          ${item.p1}
        </td>
        <td style="padding: 10px 4px; text-align: center; font-size: 9pt; font-weight: 900; border-right: 1.2px solid #cbd5e1; white-space: nowrap; color: #0f284e;">
          &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp; / ${item.max1}
        </td>
        <td rowspan="2" style="padding: 6px 8px; vertical-align: top; font-size: 7pt; background: #ffffff;">
          <div style="font-family: 'Inter', sans-serif; font-size: 6pt; color: #475569; font-weight: 700; text-transform: uppercase; margin-bottom: 2px;">
            Marking Feedback &bull; Targets:
          </div>
          <div style="display: flex; flex-direction: column; justify-content: space-around; height: 18.5mm;">
            <div style="border-bottom: 1px dotted #cbd5e1; height: 4.5mm;"></div>
            <div style="border-bottom: 1px dotted #cbd5e1; height: 4.5mm;"></div>
            <div style="border-bottom: 1px dotted #cbd5e1; height: 4.5mm;"></div>
            <div style="border-bottom: 1px dotted #cbd5e1; height: 4.5mm;"></div>
          </div>
        </td>
      </tr>
      <tr style="border-bottom: 1.5px solid #0f284e;">
        <td style="padding: 10px 8px; font-weight: 600; line-height: 1.35; border-right: 1.2px solid #cbd5e1; font-size: 7.8pt; color: #0f284e;">
          ${item.q2}
        </td>
        <td style="padding: 10px 4px; text-align: center; font-weight: 800; font-size: 8pt; border-right: 1.2px solid #cbd5e1; white-space: nowrap; color: #0f284e;">
          ${item.p2}
        </td>
        <td style="padding: 10px 4px; text-align: center; font-size: 9pt; font-weight: 900; border-right: 1.2px solid #cbd5e1; white-space: nowrap; color: #0f284e;">
          &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp; / ${item.max2}
        </td>
      </tr>
    `,
    )
    .join('');

  return `
  <!-- ------------------------------------------------------------------ -->
  <!-- PAGE 28: OUTSIDE BACK COVER & EXPANDED ASSESSMENT RECORD           -->
  <!-- ------------------------------------------------------------------ -->
  <div class="page page-container" id="page-28" style="padding: 4mm 6mm;">
    <div class="page-body-full">
      <!-- Top Departmental Branding -->
      <div style="display: flex; justify-content: space-between; align-items: center; border-bottom: 2px solid #0f284e; padding-bottom: 3px; margin-bottom: 4px;">
        <div data-department-name="The History Department">
          <span style="font-family: 'Inter', sans-serif; font-size: 9.5pt; font-weight: 900; color: #0f284e; text-transform: uppercase; letter-spacing: 0.8px;">
            <span class="school-brand-target">The History Department</span>
          </span>
        </div>
        <div style="font-family: 'Inter', sans-serif; font-size: 8.2pt; font-weight: 800; color: #0f284e;">
          KEY TOPIC 5 ASSESSMENT RECORD &bull; 6 CURRICULUM HOURS &bull; 1914–1918
        </div>
      </div>

      <!-- Student Target Grade Strip -->
      <div style="border: 1.5px solid #0f284e; border-radius: 4px; padding: 7px 12px; background: #ffffff; display: grid; grid-template-columns: 2fr 1fr 1fr; gap: 14px; align-items: center; margin-bottom: 4px;">
        <div style="display: flex; align-items: baseline;">
          <strong style="font-family: 'Inter', sans-serif; font-size: 8pt; color: #0f284e; text-transform: uppercase; margin-right: 8px;">Pupil Name:</strong>
          <div style="flex: 1; border-bottom: 1.5px solid #0f284e; height: 14px;"></div>
        </div>
        <div style="display: flex; align-items: baseline;">
          <strong style="font-family: 'Inter', sans-serif; font-size: 8pt; color: #0f284e; text-transform: uppercase; margin-right: 8px;">Target:</strong>
          <div style="flex: 1; border-bottom: 1.5px solid #0f284e; height: 14px;"></div>
        </div>
        <div style="display: flex; align-items: baseline;">
          <strong style="font-family: 'Inter', sans-serif; font-size: 8pt; color: #0f284e; text-transform: uppercase; margin-right: 8px;">Current Grade:</strong>
          <div style="flex: 1; border-bottom: 1.5px solid #0f284e; height: 14px;"></div>
        </div>
      </div>

      <!-- Expanded Key Topic 5 Assessment Record Table (12 Exam Tasks) -->
      <div style="border: 1.5px solid #0f284e; border-radius: 4px; overflow: hidden; margin-bottom: 4px;">
        <table style="width: 100%; border-collapse: collapse; font-family: 'Inter', sans-serif;">
          <thead>
            <tr style="background: #0f284e; color: #ffffff; text-transform: uppercase; letter-spacing: 0.5px;">
              <th style="padding: 6px 4px; text-align: center; width: 8%; font-size: 7.2pt; font-weight: 800;">Enquiry</th>
              <th style="padding: 6px 8px; text-align: left; width: 42%; font-size: 7.2pt; font-weight: 800; border-left: 1px solid rgba(255,255,255,0.25);">Assessment Component Focus</th>
              <th style="padding: 6px 4px; text-align: center; width: 8%; font-size: 7.2pt; font-weight: 800; border-left: 1px solid rgba(255,255,255,0.25);">Page</th>
              <th style="padding: 6px 4px; text-align: center; width: 10%; font-size: 7.2pt; font-weight: 800; border-left: 1px solid rgba(255,255,255,0.25);">Score</th>
              <th style="padding: 6px 8px; text-align: left; width: 32%; font-size: 7.2pt; font-weight: 800; border-left: 1px solid rgba(255,255,255,0.25);">Teacher Comment &amp; Next Steps</th>
            </tr>
          </thead>
          <tbody>
            ${tableBodyHtml}
          </tbody>
        </table>
      </div>

      <!-- 6 Verified Micro-QR Codes with Dual QR (Lesson + Quiz) -->
      <div style="border: 1.5px solid #0f284e; border-radius: 4px; padding: 4px 6px; background: #f0f4f9;">
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 3px;">
          <strong style="font-family: 'Inter', sans-serif; font-size: 7.2pt; text-transform: uppercase; letter-spacing: 0.5px; color: #0f284e;">
            &bull; Digital Learning &amp; Retrieval Hub &bull; Interactive Lessons &amp; Quizzes
          </strong>
          <span style="font-family: 'Inter', sans-serif; font-size: 6.6pt; font-weight: 700; color: #475569;">
            Interactive Textbook &bull; 10/20 Questions Per Enquiry
          </span>
        </div>
        <div style="display: grid; grid-template-columns: repeat(6, 1fr); gap: 4px;">
          ${cfgList
            .map((cfg, idx) => {
              const lessonUrl = `https://historyrevisionhub.co.uk/?unit=edexcel_medicine&lesson=${cfg.id}&view=lessons`;
              const quizUrl = `https://historyrevisionhub.co.uk/?unit=edexcel_medicine&lesson=${cfg.id}&quiz=true`;
              const lessonQrSvg = generateQrSvg(lessonUrl);
              const quizQrSvg = generateQrSvg(quizUrl);
              const shortLabels = [
                'Trenches & Mud',
                'Trench Illness',
                'Trauma & Gas',
                'Evacuation Chain',
                'Splints & X-Rays',
                'Blood & Plastic',
              ];
              return `
          <div style="border: 1.2px solid #0f284e; border-radius: 3px; padding: 3px 2px; background: #ffffff; display: flex; flex-direction: column; align-items: center; justify-content: space-between;">
            <div style="font-family: 'Inter', sans-serif; font-size: 7.2pt; font-weight: 900; text-transform: uppercase; margin-bottom: 1px; color: #0f284e;">
              KT5.${cfg.lessonNum}
            </div>
            <div style="font-family: 'Inter', sans-serif; font-size: 5.6pt; font-weight: 700; color: #475569; margin-bottom: 2px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; max-width: 100%;">
              ${shortLabels[idx]}
            </div>

            <!-- Top QR: Interactive Lesson Hub -->
            <div style="display: flex; flex-direction: column; align-items: center; margin-bottom: 3px; width: 100%;">
              <div style="width: 16.5mm; height: 16.5mm; margin: 0 auto 1px auto;">
                ${lessonQrSvg}
              </div>
              <span style="font-family: 'Inter', sans-serif; font-size: 5.2pt; font-weight: 800; text-transform: uppercase; background: #0f284e; color: #ffffff; padding: 1px 3px; border-radius: 2px; letter-spacing: 0.2px; white-space: nowrap;">
                Lesson Hub
              </span>
            </div>

            <!-- Bottom QR: Practice Quiz -->
            <div style="display: flex; flex-direction: column; align-items: center; width: 100%;">
              <div style="width: 16.5mm; height: 16.5mm; margin: 0 auto 1px auto;">
                ${quizQrSvg}
              </div>
              <span style="font-family: 'Inter', sans-serif; font-size: 5.2pt; font-weight: 800; text-transform: uppercase; background: #0f284e; color: #ffffff; padding: 1px 3px; border-radius: 2px; letter-spacing: 0.2px; white-space: nowrap;">
                Practice Quiz
              </span>
            </div>

            <div style="font-family: 'Inter', sans-serif; font-size: 7.2pt; font-weight: 900; color: #0f284e; margin-top: 2px; white-space: nowrap; border: 1px solid #0f284e; border-radius: 2px; padding: 1px 3px; background: #f0f4f9;">
              Score: [ &nbsp;&nbsp;&nbsp;&nbsp; <strong>/ 10</strong> ]
            </div>
          </div>
          `;
            })
            .join('')}
        </div>
      </div>

      ${renderFooterStrip(28, quipText, 28)}
    </div>
  </div>`;
}

// ============================================================================
// MAIN GENERATOR FUNCTION: 28-PAGE TWO-PAGE SPREAD WORKBOOK
// ============================================================================
function buildWesternFrontTwoPageWorkbook(unitData, period) {
  const lessons = unitData.lessons;

  // Resolve cover image base64
  const coverImgBase64 =
    getBase64Image('/images/stretcher_bearers_gilbert_rogers.jpg') ||
    getBase64Image('/units/edexcel_medicine/assets/authentic_western_front.jpg') ||
    '';

  let html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <title>Key Topic 5: The British Sector of the Western Front Workbook</title>
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800;900&family=Playfair+Display:ital,wght@0,700;0,800;0,900;1,700&display=swap" rel="stylesheet">
  <style>
    *, *:before, *:after { box-sizing: border-box; }
    /* Single-Layer Mirrored Narrow Margins (6mm Outer / 9mm Spine Gutter / 7mm Top-Bottom) */
    @page {
      size: A4 portrait;
      margin: 0;
    }
    body {
      font-family: 'Georgia', 'Garamond', serif;
      font-size: 8.5pt;
      line-height: 1.32;
      color: #000000;
      margin: 0;
      padding: 0;
      background: #ffffff;
      -webkit-print-color-adjust: exact !important;
      print-color-adjust: exact !important;
    }
    h1, h2, h3, h4, h5, h6, strong, th, .sans {
      font-family: 'Inter', -apple-system, sans-serif;
    }
    /* Full A4 Page Container with Mirrored Padding */
    .page, .page-container {
      width: 210mm;
      height: 297mm;
      max-height: 297mm;
      overflow: hidden;
      box-sizing: border-box;
      position: relative;
      page-break-after: always;
      break-after: page;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      padding: 7mm 7.5mm;
      background: #ffffff;
    }
    .page.verso-page {
      padding: 7mm 9mm 7mm 6mm !important;
    }
    .page.recto-page {
      padding: 7mm 6mm 7mm 9mm !important;
    }
    .page:last-of-type, .page-container:last-of-type {
      page-break-after: avoid !important;
      break-after: avoid !important;
    }
    /* Full flex section container for interior distribution */
    .page-body-full {
      flex: 1;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
    }
    .spine-stage-row {
      display: flex;
      flex: 1;
      min-height: 0;
      align-items: stretch;
      margin: 0;
    }
    /* Clean Task Section Spacing */
    .task-section {
      margin-bottom: 5px;
      padding-bottom: 0;
    }
    .task-section-divider {
      border-bottom: 1.2px solid #000000;
      padding-bottom: 4px;
      margin-bottom: 4px;
    }
    /* Standard Handwriting Writing Lines */
    .spine-stage-block {
      display: flex;
      flex-direction: column;
      flex: 1;
      min-height: 0;
      margin-bottom: 2.5px;
      border: 1.2px solid #000000;
      border-radius: 2px;
      overflow: hidden;
      background: #ffffff;
    }
    .stage-banner {
      background: #000000;
      color: #ffffff;
      padding: 2px 7px;
      display: flex;
      align-items: center;
      border-bottom: 1.2px solid #000000;
      min-height: 20px;
      box-sizing: border-box;
    }
    .task-line {
      border-bottom: 1.2px solid #000000;
      height: 7.4mm;
      width: 100%;
      box-sizing: border-box;
      margin: 0;
    }
    .task-line-dotted {
      border-bottom: 1.2px dotted #000000;
      height: 7.2mm;
      width: 100%;
      box-sizing: border-box;
      margin: 0;
    }
    .ruled-lines-block {
      display: flex;
      flex-direction: column;
      gap: 0;
      margin: 1px 0;
    }
    /* Clean Lined Paper Grid for Extended Writing Pages (Ruled lines across 100% width) */
    .lined-page-grid {
      display: flex;
      flex-direction: column;
      margin: 2px 0 3px 0;
      border-top: 1.2px solid #000000;
      width: 100%;
    }
    .lined-row {
      display: flex;
      align-items: center;
      width: 100%;
      height: 7.2mm;
      border-bottom: 1.2px solid #000000;
      box-sizing: border-box;
      padding-left: 2px;
      padding-right: 2px;
    }
    .page-footer-strip {
      display: flex;
      justify-content: space-between;
      align-items: center;
      border-top: 0.5px solid #d0d0d0;
      padding-top: 1.5px;
      margin-top: 2px;
      font-family: 'Inter', sans-serif;
      font-size: 6.4pt;
      line-height: 1.15;
      color: #666666;
    }
    .footer-quip {
      font-style: italic;
      color: #666666;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }
    .footer-page-num {
      font-family: 'Inter', sans-serif;
      font-weight: 700;
      white-space: nowrap;
      color: #000000;
      font-size: 6.8pt;
    }
      .stage-writing-col {
      flex: 1;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      background: #ffffff;
      box-sizing: border-box;
    }
    .ruled-line {
      height: 8.2mm;
      border-bottom: 0.8px solid #000000;
      box-sizing: border-box;
    }
    .ruled-line:last-child {
      border-bottom: none;
    }
  </style>
</head>
<body>
`;

  // ====================================================================
  // PAGE 1: FRONT COVER
  // ====================================================================
  html += `
  <div class="page page-container recto-page" id="page-1">
    <div class="page-body-full">
      
      <!-- Top Department & Specification Header Strip -->
      <div style="display: flex; justify-content: space-between; align-items: center; border-bottom: 2px solid #0f284e; padding-bottom: 4px; margin-bottom: 6px;">
        <span data-department-name="The History Department" style="font-family: 'Inter', sans-serif; font-size: 8.5pt; font-weight: 900; letter-spacing: 0.5px; text-transform: uppercase; color: #0f284e;">
          <span class="school-brand-target">The History Department</span> &bull; GCSE Revision Hub
        </span>
        <span style="font-family: 'Inter', sans-serif; font-size: 8.5pt; font-weight: 800; text-transform: uppercase; color: #0f284e;">
          Edexcel GCSE (9-1) History &bull; Paper 1 Section A
        </span>
      </div>

      <!-- Pupil Identification Card -->
      <div style="border: 1.5px solid #000; border-radius: 4px; padding: 5.5px 14px; background: #fff; margin-bottom: 3px;">
        <div style="display: grid; grid-template-columns: 2.2fr 1.1fr 1.3fr; gap: 18px; font-family: 'Inter', sans-serif; font-size: 8.0pt;">
          <div style="display: flex; align-items: baseline;">
            <strong style="text-transform: uppercase; width: 50px; font-size: 7.6pt; color: #000; font-weight: 800; letter-spacing: 0.5px;">Name:</strong>
            <div style="flex: 1; border-bottom: 1.4px solid #000; height: 15px;"></div>
          </div>
          <div style="display: flex; align-items: baseline;">
            <strong style="text-transform: uppercase; width: 46px; font-size: 7.6pt; color: #000; font-weight: 800; letter-spacing: 0.5px;">Class:</strong>
            <div style="flex: 1; border-bottom: 1.4px solid #000; height: 15px;"></div>
          </div>
          <div style="display: flex; align-items: baseline;">
            <strong style="text-transform: uppercase; width: 62px; font-size: 7.6pt; color: #000; font-weight: 800; letter-spacing: 0.5px;">Teacher:</strong>
            <div style="flex: 1; border-bottom: 1.4px solid #000; height: 15px;"></div>
          </div>
        </div>
      </div>

      <!-- Main Title Block -->
      <div style="text-align: center; margin: 2px 0 4px 0;">
        <div style="display: inline-block; border: 1.5px solid #0f284e; color: #0f284e; font-family: 'Inter', sans-serif; font-size: 7.8pt; font-weight: 800; padding: 1.5px 10px; border-radius: 3px; text-transform: uppercase; letter-spacing: 1px; margin-bottom: 2px; background: #ffffff;">
          Key Topic 5 &bull; 6 Enquiry Hours &bull; 1914–1918
        </div>
        <h1 style="font-family: 'Playfair Display', serif; font-size: 20pt; line-height: 1.12; color: #0f284e; margin: 1px 0 1px 0; font-weight: 900;">
          The British Sector of the Western Front, 1914–1918
        </h1>
        <div style="font-family: 'Georgia', serif; font-size: 9.5pt; color: #334155; font-style: italic; font-weight: 600;">
          Injuries, Treatment and the Trenches in the British Sector
        </div>
      </div>

      <!-- Master Colour Painting Plate + Historical Overview (Clean Split Layout — Zero Black Sidebars) -->
      <div style="margin: 2px 0 4px 0; border: 1.5px solid #0f284e; border-radius: 4px; overflow: hidden; background: #ffffff;">
        <div style="display: grid; grid-template-columns: 94mm 1fr; height: 96mm; background: #ffffff;">
          <div style="background: #ffffff; border-right: 1.4px solid #0f284e; display: flex; justify-content: center; align-items: center; overflow: hidden;">
            <img src="${coverImgBase64}" alt="Stretcher Bearers of the Royal Army Medical Corps (RAMC) Lifting a Wounded Man out of a Trench by Gilbert Rogers (c1919)" style="width: 100%; height: 100%; object-fit: cover; object-position: center center; display: block;">
          </div>
          <div style="padding: 11px 14px; display: flex; flex-direction: column; justify-content: space-between; background: #ffffff;">
            <div>
              <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 5px;">
                <span style="font-family: 'Inter', sans-serif; font-size: 7.4pt; font-weight: 900; letter-spacing: 0.8px; text-transform: uppercase; color: #0f284e;">Historic Environment Overview</span>
                <span style="font-family: 'Inter', sans-serif; font-size: 7.2pt; font-weight: 800; color: #0f284e; background: #f1f5f9; padding: 1.5px 7px; border-radius: 2px;">1914&ndash;1918</span>
              </div>
              <h2 style="font-family: 'Playfair Display', Georgia, serif; font-size: 13.4pt; font-weight: 900; color: #0f284e; margin: 0 0 8px 0; line-height: 1.15;">
                Surgery &amp; Survival in the Mud of Flanders
              </h2>
              <p style="font-family: 'Georgia', serif; font-size: 9.5pt; line-height: 1.46; color: #1e293b; margin: 0 0 9px 0;">
                Across the waterlogged clay of Ypres, the Somme, Arras, and Cambrai, industrialised artillery, shrapnel, poison gas, and manure-soaked soil confronted British doctors with wounds and infections on an unprecedented scale.
              </p>
              <p style="font-family: 'Georgia', serif; font-size: 9.5pt; line-height: 1.46; color: #1e293b; margin: 0;">
                Between 1914 and 1918, the RAMC and FANY volunteers forged a six-stage chain of evacuation and pioneered the Thomas Splint, Carrel-Dakin irrigation, mobile X-rays, blood banks, brain surgery, and facial reconstruction.
              </p>
            </div>
            <div style="border-left: 3.5px solid #b91c1c; background: #f8fafc; padding: 6.5px 10px; font-family: 'Inter', sans-serif; font-size: 8.3pt; line-height: 1.36; color: #0f172a;">
              <strong style="color: #b91c1c; text-transform: uppercase;">Key Question:</strong> <em>How did the physical challenges of the Western Front force British military medicine to transform surgery and evacuation by 1918?</em>
            </div>
          </div>
        </div>
        <div style="display: flex; justify-content: space-between; align-items: center; font-family: 'Inter', sans-serif; font-size: 7.0pt; color: #0f284e; padding: 3px 8px; border-top: 1.5px solid #0f284e; background: #ffffff;">
          <span><strong>Primary Visual Evidence:</strong> <em>Stretcher Bearers of the RAMC Lifting a Wounded Man out of a Trench</em> &bull; Gilbert Rogers (c. 1919)</span>
          <span style="font-weight: 700; color: #475569;">OFFICIAL EDEXCEL SOURCE ARCHIVE &bull; IWM ART 2485 / RAMC HISTORIC COLLECTION</span>
        </div>
      </div>

      <!-- Edexcel Paper 1 Section A Examination Targeting Matrix -->
      <div style="border: 1.4px solid #0f284e; border-radius: 4px; overflow: hidden; background: #ffffff; margin: 2px 0 3px 0;">
        <div style="background: linear-gradient(135deg, #0f284e 0%, #1e3a5f 100%); color: #ffffff; padding: 2.5px 8px; display: flex; justify-content: space-between; align-items: center;">
          <div style="display: flex; align-items: center; gap: 6px;">
            <span style="background: #0284c7; color: #ffffff; font-family: 'Inter', sans-serif; font-size: 6.2pt; font-weight: 900; padding: 1px 5px; border-radius: 2px; text-transform: uppercase; letter-spacing: 0.6px;">Exam Matrix</span>
            <span style="font-family: 'Inter', sans-serif; font-size: 6.8pt; font-weight: 800; text-transform: uppercase; letter-spacing: 0.5px; color: #f8fafc;">
              Edexcel Paper 1 Section A Examination Targeting Matrix &bull; Historic Environment [16 Marks &bull; 25 Mins]
            </span>
          </div>
          <span style="font-family: 'Inter', sans-serif; font-size: 6.2pt; font-weight: 700; color: #94a3b8; text-transform: uppercase;">
            Specification 1HI0/11
          </span>
        </div>
        <div style="padding: 4px 6px; display: grid; grid-template-columns: repeat(3, 1fr); gap: 5px; background: #f8fafc;">
          <!-- Card 1: Question 1 -->
          <div style="background: #ffffff; border: 1.2px solid #cbd5e1; border-top: 2.5px solid #0284c7; border-radius: 3px; padding: 4px 6px; display: flex; flex-direction: column; justify-content: space-between; box-sizing: border-box;">
            <div>
              <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 1.5px;">
                <span style="background: #0f172a; color: #38bdf8; font-family: 'Inter', sans-serif; font-size: 6.4pt; font-weight: 900; padding: 1px 5px; border-radius: 2px;">Q1 &bull; 4 MARKS</span>
                <span style="font-family: 'Inter', sans-serif; font-size: 5.8pt; font-weight: 800; color: #0369a1; text-transform: uppercase;">AO1 Historic Site</span>
              </div>
              <div style="font-family: 'Playfair Display', Georgia, serif; font-size: 7.3pt; font-weight: 900; color: #0f172a; line-height: 1.15; margin-bottom: 2px;">
                Describe Two Features of [Site Focus]
              </div>
              <div style="font-family: 'Inter', sans-serif; font-size: 6.1pt; line-height: 1.24; color: #334155;">
                <strong>Format:</strong> Two distinct feature pairs (2m + 2m).<br>
                <strong>Rule:</strong> State 1 valid feature + add 1 specific supporting factual detail per feature (5 mins).
              </div>
            </div>
            <div style="margin-top: 3px; padding: 1.5px 4px; background: #e0f2fe; border-left: 2px solid #0284c7; border-radius: 2px; font-family: 'Inter', sans-serif; font-size: 5.8pt; font-weight: 800; color: #0369a1;">
              Practice: In-Workbook Feature Drills
            </div>
          </div>
          <!-- Card 2: Question 2(a) -->
          <div style="background: #ffffff; border: 1.2px solid #cbd5e1; border-top: 2.5px solid #2563eb; border-radius: 3px; padding: 4px 6px; display: flex; flex-direction: column; justify-content: space-between; box-sizing: border-box;">
            <div>
              <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 1.5px;">
                <span style="background: #0f172a; color: #60a5fa; font-family: 'Inter', sans-serif; font-size: 6.4pt; font-weight: 900; padding: 1px 5px; border-radius: 2px;">Q2(a) &bull; 8 MARKS</span>
                <span style="font-family: 'Inter', sans-serif; font-size: 5.8pt; font-weight: 800; color: #1d4ed8; text-transform: uppercase;">AO3 Dual Source Utility</span>
              </div>
              <div style="font-family: 'Playfair Display', Georgia, serif; font-size: 7.3pt; font-weight: 900; color: #0f172a; line-height: 1.15; margin-bottom: 2px;">
                How Useful Are Sources A and B?
              </div>
              <div style="font-family: 'Inter', sans-serif; font-size: 6.1pt; line-height: 1.24; color: #334155;">
                <strong>Format:</strong> Evaluate both sources systematically.<br>
                <strong>Rule:</strong> Assess Content detail, Provenance (Nature, Origin, Motive), and contextual accuracy (12 mins).
              </div>
            </div>
            <div style="margin-top: 3px; padding: 1.5px 4px; background: #eff6ff; border-left: 2px solid #2563eb; border-radius: 2px; font-family: 'Inter', sans-serif; font-size: 5.8pt; font-weight: 800; color: #1e40af;">
              Practice: Dual-Source Utility Evaluation Pages
            </div>
          </div>
          <!-- Card 3: Question 2(b) -->
          <div style="background: #ffffff; border: 1.2px solid #cbd5e1; border-top: 2.5px solid #d97706; border-radius: 3px; padding: 4px 6px; display: flex; flex-direction: column; justify-content: space-between; box-sizing: border-box;">
            <div>
              <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 1.5px;">
                <span style="background: #0f172a; color: #fbbf24; font-family: 'Inter', sans-serif; font-size: 6.4pt; font-weight: 900; padding: 1px 5px; border-radius: 2px;">Q2(b) &bull; 4 MARKS</span>
                <span style="font-family: 'Inter', sans-serif; font-size: 5.8pt; font-weight: 800; color: #b45309; text-transform: uppercase;">AO3 Historical Enquiry</span>
              </div>
              <div style="font-family: 'Playfair Display', Georgia, serif; font-size: 7.3pt; font-weight: 900; color: #0f172a; line-height: 1.15; margin-bottom: 2px;">
                4-Prompt Follow-Up Matrix
              </div>
              <div style="font-family: 'Inter', sans-serif; font-size: 6.1pt; line-height: 1.24; color: #334155;">
                <strong>Format:</strong> 4-step tabular enquiry.<br>
                <strong>Rule:</strong> (1) Detail to follow up, (2) Question to ask, (3) Source type to use, (4) Clinical/military value (8 mins).
              </div>
            </div>
            <div style="margin-top: 3px; padding: 1.5px 4px; background: #fefce8; border-left: 2px solid #d97706; border-radius: 2px; font-family: 'Inter', sans-serif; font-size: 5.8pt; font-weight: 800; color: #854d0e;">
              Practice: 4-Prompt Tabular Follow-Up Matrix
            </div>
          </div>
        </div>
      </div>

      <!-- Course Specification Curriculum Tracking Table -->
      <div style="border: 1.5px solid #0f284e; border-radius: 4px; overflow: hidden; margin: 2px 0 2px 0;">
        <table style="width: 100%; border-collapse: collapse; font-family: 'Inter', sans-serif;">
          <thead>
            <tr style="border-bottom: 1.5px solid #0f284e; background: #0f284e; color: #ffffff;">
              <th style="padding: 6px 10px; text-align: left; font-size: 8pt; font-weight: 900; text-transform: uppercase; letter-spacing: 0.5px; border-right: 1.2px solid rgba(255,255,255,0.25);">
                Course Specification &bull; Key Enquiry Sequence (1914–1918)
              </th>
              <th style="padding: 4px; width: 68px; text-align: center; font-size: 7.6pt; font-weight: 900; text-transform: uppercase; letter-spacing: 0.5px; border-right: 1.2px solid rgba(255,255,255,0.25);">
                Learnt
              </th>
              <th style="padding: 4px; width: 68px; text-align: center; font-size: 7.6pt; font-weight: 900; text-transform: uppercase; letter-spacing: 0.5px;">
                Revised
              </th>
            </tr>
          </thead>
          <tbody>
            <tr style="border-bottom: 1px solid #cbd5e1;">
              <td style="padding: 6px 10px; border-right: 1.2px solid #cbd5e1;">
                <div style="font-size: 8.2pt; font-weight: 800; color: #0f284e; line-height: 1.2;">
                  Key Topic 5.1: The Theatre of War: The British Sector, Trench Geography &amp; Battles
                </div>
                <div style="font-family: 'Georgia', serif; font-size: 7.5pt; font-style: italic; color: #334155; margin-top: 1px; line-height: 1.2;">
                  Why were trenches designed in zig-zag traverses, and how did terrain at Ypres, Somme, and Arras affect medical treatment?
                </div>
              </td>
              <td style="text-align: center; vertical-align: middle; border-right: 1.2px solid #cbd5e1;">
                <div style="width: 14px; height: 14px; border: 1.5px solid #0f284e; border-radius: 2px; margin: 0 auto; background: #ffffff;"></div>
              </td>
              <td style="text-align: center; vertical-align: middle;">
                <div style="width: 14px; height: 14px; border: 1.5px solid #0f284e; border-radius: 2px; margin: 0 auto; background: #ffffff;"></div>
              </td>
            </tr>
            <tr style="border-bottom: 1px solid #cbd5e1;">
              <td style="padding: 6px 10px; border-right: 1.2px solid #cbd5e1;">
                <div style="font-size: 8.2pt; font-weight: 800; color: #0f284e; line-height: 1.2;">
                  Key Topic 5.2: The Trench Environment: Mud, Vermin &amp; Non-Combat Illnesses
                </div>
                <div style="font-family: 'Georgia', serif; font-size: 7.5pt; font-style: italic; color: #334155; margin-top: 1px; line-height: 1.2;">
                  How did frontline conditions cause trench foot, trench fever, and dysentery, and what preventive routines were enforced?
                </div>
              </td>
              <td style="text-align: center; vertical-align: middle; border-right: 1.2px solid #cbd5e1;">
                <div style="width: 14px; height: 14px; border: 1.5px solid #0f284e; border-radius: 2px; margin: 0 auto; background: #ffffff;"></div>
              </td>
              <td style="text-align: center; vertical-align: middle;">
                <div style="width: 14px; height: 14px; border: 1.5px solid #0f284e; border-radius: 2px; margin: 0 auto; background: #ffffff;"></div>
              </td>
            </tr>
            <tr style="border-bottom: 1px solid #cbd5e1;">
              <td style="padding: 6px 10px; border-right: 1.2px solid #cbd5e1;">
                <div style="font-size: 8.2pt; font-weight: 800; color: #0f284e; line-height: 1.2;">
                  Key Topic 5.3: Battlefield Trauma: High Explosive Shrapnel, Gas Attacks &amp; Infection
                </div>
                <div style="font-family: 'Georgia', serif; font-size: 7.5pt; font-style: italic; color: #334155; margin-top: 1px; line-height: 1.2;">
                  Why did explosive artillery produce gas gangrene, and how did the Brodie steel helmet and respirators reduce fatalities?
                </div>
              </td>
              <td style="text-align: center; vertical-align: middle; border-right: 1.2px solid #cbd5e1;">
                <div style="width: 14px; height: 14px; border: 1.5px solid #0f284e; border-radius: 2px; margin: 0 auto; background: #ffffff;"></div>
              </td>
              <td style="text-align: center; vertical-align: middle;">
                <div style="width: 14px; height: 14px; border: 1.5px solid #0f284e; border-radius: 2px; margin: 0 auto; background: #ffffff;"></div>
              </td>
            </tr>
            <tr style="border-bottom: 1px solid #cbd5e1;">
              <td style="padding: 6px 10px; border-right: 1.2px solid #cbd5e1;">
                <div style="font-size: 8.2pt; font-weight: 800; color: #0f284e; line-height: 1.2;">
                  Key Topic 5.4: The Chain of Evacuation: Stretcher Bearers, RAP, Dressing Stations &amp; CCS
                </div>
                <div style="font-family: 'Georgia', serif; font-size: 7.5pt; font-style: italic; color: #334155; margin-top: 1px; line-height: 1.2;">
                  How did the RAMC and FANY evacuate wounded soldiers through six stations, and why was triage critical at CCSs?
                </div>
              </td>
              <td style="text-align: center; vertical-align: middle; border-right: 1.2px solid #cbd5e1;">
                <div style="width: 14px; height: 14px; border: 1.5px solid #0f284e; border-radius: 2px; margin: 0 auto; background: #ffffff;"></div>
              </td>
              <td style="text-align: center; vertical-align: middle;">
                <div style="width: 14px; height: 14px; border: 1.5px solid #0f284e; border-radius: 2px; margin: 0 auto; background: #ffffff;"></div>
              </td>
            </tr>
            <tr style="border-bottom: 1px solid #cbd5e1;">
              <td style="padding: 6px 10px; border-right: 1.2px solid #cbd5e1;">
                <div style="font-size: 8.2pt; font-weight: 800; color: #0f284e; line-height: 1.2;">
                  Key Topic 5.5: Surgical Breakthroughs: The Thomas Splint, Wound Debridement &amp; Mobile X-Rays
                </div>
                <div style="font-family: 'Georgia', serif; font-size: 7.5pt; font-style: italic; color: #334155; margin-top: 1px; line-height: 1.2;">
                  How did the Thomas Splint slash femur mortality from 80% to 20%, and why was Carrel-Dakin irrigation necessary?
                </div>
              </td>
              <td style="text-align: center; vertical-align: middle; border-right: 1.2px solid #cbd5e1;">
                <div style="width: 14px; height: 14px; border: 1.5px solid #0f284e; border-radius: 2px; margin: 0 auto; background: #ffffff;"></div>
              </td>
              <td style="text-align: center; vertical-align: middle;">
                <div style="width: 14px; height: 14px; border: 1.5px solid #0f284e; border-radius: 2px; margin: 0 auto; background: #ffffff;"></div>
              </td>
            </tr>
            <tr>
              <td style="padding: 6px 10px; border-right: 1.2px solid #cbd5e1;">
                <div style="font-size: 8.2pt; font-weight: 800; color: #0f284e; line-height: 1.2;">
                  Key Topic 5.6: Lifesaving Innovations: Blood Storage, Brain Surgery &amp; Plastic Reconstruction
                </div>
                <div style="font-family: 'Georgia', serif; font-size: 7.5pt; font-style: italic; color: #334155; margin-top: 1px; line-height: 1.2;">
                  How did Oswald Robertson establish the first blood bank at Cambrai, and how did Gillies rebuild shattered faces at Sidcup?
                </div>
              </td>
              <td style="text-align: center; vertical-align: middle; border-right: 1.2px solid #cbd5e1;">
                <div style="width: 14px; height: 14px; border: 1.5px solid #0f284e; border-radius: 2px; margin: 0 auto; background: #ffffff;"></div>
              </td>
              <td style="text-align: center; vertical-align: middle;">
                <div style="width: 14px; height: 14px; border: 1.5px solid #0f284e; border-radius: 2px; margin: 0 auto; background: #ffffff;"></div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      ${renderFooterStrip(1, quipList[0], 28)}
    </div>
  </div>
`;

  // ====================================================================
  // PAGES 2–3: CHRONOLOGY REVISION ANCHOR & CENTER-SPINE MIND-MAP CANVAS
  // (2 Pages, Milestones 1–6: Pure Headings, Zero Giveaways, Edge-to-Edge)
  // ====================================================================
  html += `
  <!-- PAGE 2: CHRONOLOGY REVISION ANCHOR PART 1 (MILESTONES 1–3: 1914–1915) -->
  <div class="page page-container verso-page" id="page-2" style="padding: 4mm 6mm;">
    <div class="page-body-full" style="position: relative;">
      
      <!-- Top Spread Masthead -->
      <div style="border-bottom: 2px solid #000000; padding-bottom: 2px; margin-bottom: 4px;">
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 1.5px;">
          <span style="font-family: 'Inter', sans-serif; font-size: 8.2pt; font-weight: 900; letter-spacing: 0.5px; text-transform: uppercase; background: #000000; color: #ffffff; padding: 1.5px 7px; border-radius: 2px;">
            CHRONOLOGY SPREAD &bull; PART 1
          </span>
          <span style="font-family: 'Inter', sans-serif; font-size: 8.2pt; font-weight: 800; text-transform: uppercase; color: #000000;">
            THE WESTERN FRONT &bull; CAUSAL TURNING POINTS (1914–1915)
          </span>
        </div>
        <h2 style="font-family: 'Playfair Display', serif; font-size: 11.5pt; color: #000000; margin: 1px 0 2px 0; font-weight: 900; line-height: 1.15;">
          Frontline Terrain, Acute Trauma &amp; Early Medical Responses
        </h2>
        <div style="border: 1.2px solid #000000; border-radius: 2.5px; background: #ffffff; padding: 2px 6px; font-family: 'Inter', sans-serif; font-size: 7.4pt; color: #000000; line-height: 1.22;">
          <strong>REVISION MIND-MAP CANVAS:</strong> At the end of each lesson, use the app's <em>Consolidate Station</em> to retrieve your keywords and branch out your mind-map across the open page (Conditions &amp; Trauma to the left &bull; RAMC Treatments to the right).
        </div>
      </div>

      <!-- Central Vertical Spine Highway Container -->
      <div style="position: relative; flex: 1; display: flex; flex-direction: column; justify-content: space-between; min-height: 0; margin: 6px 0 2px 0;">
        
        <!-- Continuous Vertical Center Spine Line -->
        <div style="position: absolute; left: 50%; top: 15px; bottom: 15px; width: 2.5px; background: #000000; transform: translateX(-50%); z-index: 1;"></div>

        <!-- Milestone 1: OCT 1914 -->
        <div style="position: relative; z-index: 2; flex: 1; display: flex; flex-direction: column; justify-content: center; align-items: center; min-height: 0; padding: 8px 0;">
          <div style="display: flex; align-items: center; justify-content: center; gap: 12px; width: 100%;">
            <div style="flex: 1; text-align: right; font-family: 'Inter', sans-serif; font-size: 7.0pt; font-weight: 700; color: #000000; text-transform: uppercase; letter-spacing: 0.3px;">
              ◂ Conditions, Mud &amp; Trauma
            </div>
            <div style="background: #000000; color: #ffffff; padding: 5px 16px; border-radius: 20px; font-family: 'Inter', sans-serif; font-size: 8.8pt; font-weight: 900; text-align: center; white-space: nowrap; display: inline-flex; align-items: center; gap: 8px; box-shadow: 0 0 0 6px #ffffff; border: 1.5px solid #000000;">
              <span style="background: #ffffff; color: #000000; padding: 1.5px 7px; border-radius: 10px; font-size: 7.4pt; font-weight: 900;">OCT 1914</span>
              <span>1st Battle of Ypres &bull; Flanders Mud &amp; Terrain</span>
              <span style="font-size: 7.0pt; font-weight: 700; color: #ffffff;">(Enquiry 5.1)</span>
            </div>
            <div style="flex: 1; text-align: left; font-family: 'Inter', sans-serif; font-size: 7.0pt; font-weight: 700; color: #000000; text-transform: uppercase; letter-spacing: 0.3px;">
              RAMC Treatments &amp; Care ▸
            </div>
          </div>
        </div>

        <!-- Milestone 2: APR 1915 -->
        <div style="position: relative; z-index: 2; flex: 1; display: flex; flex-direction: column; justify-content: center; align-items: center; min-height: 0; padding: 8px 0;">
          <div style="display: flex; align-items: center; justify-content: center; gap: 12px; width: 100%;">
            <div style="flex: 1; text-align: right; font-family: 'Inter', sans-serif; font-size: 7.0pt; font-weight: 700; color: #000000; text-transform: uppercase; letter-spacing: 0.3px;">
              ◂ Gas Symptoms &amp; Pulmonary Trauma
            </div>
            <div style="background: #000000; color: #ffffff; padding: 5px 16px; border-radius: 20px; font-family: 'Inter', sans-serif; font-size: 8.8pt; font-weight: 900; text-align: center; white-space: nowrap; display: inline-flex; align-items: center; gap: 8px; box-shadow: 0 0 0 6px #ffffff; border: 1.5px solid #000000;">
              <span style="background: #ffffff; color: #000000; padding: 1.5px 7px; border-radius: 10px; font-size: 7.4pt; font-weight: 900;">APR 1915</span>
              <span>2nd Battle of Ypres &bull; Poison Gas Attacks</span>
              <span style="font-size: 7.0pt; font-weight: 700; color: #ffffff;">(Enquiry 5.2)</span>
            </div>
            <div style="flex: 1; text-align: left; font-family: 'Inter', sans-serif; font-size: 7.0pt; font-weight: 700; color: #000000; text-transform: uppercase; letter-spacing: 0.3px;">
              Respirators &amp; Gas Defences ▸
            </div>
          </div>
        </div>

        <!-- Milestone 3: DEC 1915 -->
        <div style="position: relative; z-index: 2; flex: 1; display: flex; flex-direction: column; justify-content: center; align-items: center; min-height: 0; padding: 8px 0;">
          <div style="display: flex; align-items: center; justify-content: center; gap: 12px; width: 100%;">
            <div style="flex: 1; text-align: right; font-family: 'Inter', sans-serif; font-size: 7.0pt; font-weight: 700; color: #000000; text-transform: uppercase; letter-spacing: 0.3px;">
              ◂ Shrapnel Splinters &amp; Fractures
            </div>
            <div style="background: #000000; color: #ffffff; padding: 5px 16px; border-radius: 20px; font-family: 'Inter', sans-serif; font-size: 8.8pt; font-weight: 900; text-align: center; white-space: nowrap; display: inline-flex; align-items: center; gap: 8px; box-shadow: 0 0 0 6px #ffffff; border: 1.5px solid #000000;">
              <span style="background: #ffffff; color: #000000; padding: 1.5px 7px; border-radius: 10px; font-size: 7.4pt; font-weight: 900;">DEC 1915</span>
              <span>The Thomas Splint &amp; Brodie Steel Helmet</span>
              <span style="font-size: 7.0pt; font-weight: 700; color: #ffffff;">(Enquiry 5.3 &bull; 5.5)</span>
            </div>
            <div style="flex: 1; text-align: left; font-family: 'Inter', sans-serif; font-size: 7.0pt; font-weight: 700; color: #000000; text-transform: uppercase; letter-spacing: 0.3px;">
              Splint Traction &amp; Head Protection ▸
            </div>
          </div>
        </div>

      </div>

      <div style="display: flex; justify-content: flex-end; align-items: center; padding: 0 2px 1px 0;">
        <span style="font-family: 'Inter', sans-serif; font-size: 6.8pt; font-weight: 800; color: #000000; text-transform: uppercase;">
          Causal Highway Continues to 1916–1917 (Page 3) ➔
        </span>
      </div>

      ${renderFooterStrip(2, quipList[1], 28)}
    </div>
  </div>

  <!-- PAGE 3: CHRONOLOGY REVISION ANCHOR PART 2 (MILESTONES 4–6: 1916–1917) -->
  <div class="page page-container recto-page" id="page-3" style="padding: 4mm 6mm;">
    <div class="page-body-full" style="position: relative;">
      
      <!-- Top Spread Masthead -->
      <div style="border-bottom: 2px solid #000000; padding-bottom: 2px; margin-bottom: 4px;">
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 1.5px;">
          <span style="font-family: 'Inter', sans-serif; font-size: 8.2pt; font-weight: 900; letter-spacing: 0.5px; text-transform: uppercase; background: #000000; color: #ffffff; padding: 1.5px 7px; border-radius: 2px;">
            CHRONOLOGY SPREAD &bull; PART 2
          </span>
          <span style="font-family: 'Inter', sans-serif; font-size: 8.2pt; font-weight: 800; text-transform: uppercase; color: #000000;">
            THE WESTERN FRONT &bull; CAUSAL TURNING POINTS (1916–1917)
          </span>
        </div>
        <h2 style="font-family: 'Playfair Display', serif; font-size: 11.5pt; color: #000000; margin: 1px 0 2px 0; font-weight: 900; line-height: 1.15;">
          Mass Attrition, The Triage Crisis &amp; Clinical Innovation
        </h2>
        <div style="border: 1.2px solid #000000; border-radius: 2.5px; background: #ffffff; padding: 2px 6px; font-family: 'Inter', sans-serif; font-size: 7.4pt; color: #000000; line-height: 1.22;">
          <strong>REVISION MIND-MAP CANVAS:</strong> At the end of each lesson, use the app's <em>Consolidate Station</em> to retrieve your keywords and branch out your mind-map across the open page (Attrition &amp; Logistics to the left &bull; Surgical Innovations to the right).
        </div>
      </div>

      <!-- Central Vertical Spine Highway Container -->
      <div style="position: relative; flex: 1; display: flex; flex-direction: column; justify-content: space-between; min-height: 0; margin: 6px 0 2px 0;">
        
        <!-- Continuous Vertical Center Spine Line -->
        <div style="position: absolute; left: 50%; top: 15px; bottom: 15px; width: 2.5px; background: #000000; transform: translateX(-50%); z-index: 1;"></div>

        <!-- Milestone 4: JULY 1916 -->
        <div style="position: relative; z-index: 2; flex: 1; display: flex; flex-direction: column; justify-content: center; align-items: center; min-height: 0; padding: 8px 0;">
          <div style="display: flex; align-items: center; justify-content: center; gap: 12px; width: 100%;">
            <div style="flex: 1; text-align: right; font-family: 'Inter', sans-serif; font-size: 7.0pt; font-weight: 700; color: #000000; text-transform: uppercase; letter-spacing: 0.3px;">
              ◂ Mass Casualties &amp; Transport Gridlock
            </div>
            <div style="background: #000000; color: #ffffff; padding: 5px 16px; border-radius: 20px; font-family: 'Inter', sans-serif; font-size: 8.8pt; font-weight: 900; text-align: center; white-space: nowrap; display: inline-flex; align-items: center; gap: 8px; box-shadow: 0 0 0 6px #ffffff; border: 1.5px solid #000000;">
              <span style="background: #ffffff; color: #000000; padding: 1.5px 7px; border-radius: 10px; font-size: 7.4pt; font-weight: 900;">JULY 1916</span>
              <span>Battle of the Somme &bull; The Triage Crisis</span>
              <span style="font-size: 7.0pt; font-weight: 700; color: #ffffff;">(Enquiry 5.4)</span>
            </div>
            <div style="flex: 1; text-align: left; font-family: 'Inter', sans-serif; font-size: 7.0pt; font-weight: 700; color: #000000; text-transform: uppercase; letter-spacing: 0.3px;">
              Three-Tier Triage &amp; CCS Surgery ▸
            </div>
          </div>
        </div>

        <!-- Milestone 5: APR–NOV 1917 -->
        <div style="position: relative; z-index: 2; flex: 1; display: flex; flex-direction: column; justify-content: center; align-items: center; min-height: 0; padding: 8px 0;">
          <div style="display: flex; align-items: center; justify-content: center; gap: 12px; width: 100%;">
            <div style="flex: 1; text-align: right; font-family: 'Inter', sans-serif; font-size: 7.0pt; font-weight: 700; color: #000000; text-transform: uppercase; letter-spacing: 0.3px;">
              ◂ Liquid Mud &amp; Evacuation Delays
            </div>
            <div style="background: #000000; color: #ffffff; padding: 5px 16px; border-radius: 20px; font-family: 'Inter', sans-serif; font-size: 8.8pt; font-weight: 900; text-align: center; white-space: nowrap; display: inline-flex; align-items: center; gap: 8px; box-shadow: 0 0 0 6px #ffffff; border: 1.5px solid #000000;">
              <span style="background: #ffffff; color: #000000; padding: 1.5px 7px; border-radius: 10px; font-size: 7.4pt; font-weight: 900;">APR–NOV 1917</span>
              <span>Arras Underground Hospital &amp; Passchendaele</span>
              <span style="font-size: 7.0pt; font-weight: 700; color: #ffffff;">(Enquiry 5.1 &bull; 5.4)</span>
            </div>
            <div style="flex: 1; text-align: left; font-family: 'Inter', sans-serif; font-size: 7.0pt; font-weight: 700; color: #000000; text-transform: uppercase; letter-spacing: 0.3px;">
              Thompson’s Cave Underground Wards ▸
            </div>
          </div>
        </div>

        <!-- Milestone 6: NOV 1917 -->
        <div style="position: relative; z-index: 2; flex: 1; display: flex; flex-direction: column; justify-content: center; align-items: center; min-height: 0; padding: 8px 0;">
          <div style="display: flex; align-items: center; justify-content: center; gap: 12px; width: 100%;">
            <div style="flex: 1; text-align: right; font-family: 'Inter', sans-serif; font-size: 7.0pt; font-weight: 700; color: #000000; text-transform: uppercase; letter-spacing: 0.3px;">
              ◂ Severe Blood Loss &amp; Facial Trauma
            </div>
            <div style="background: #000000; color: #ffffff; padding: 5px 16px; border-radius: 20px; font-family: 'Inter', sans-serif; font-size: 8.8pt; font-weight: 900; text-align: center; white-space: nowrap; display: inline-flex; align-items: center; gap: 8px; box-shadow: 0 0 0 6px #ffffff; border: 1.5px solid #000000;">
              <span style="background: #ffffff; color: #000000; padding: 1.5px 7px; border-radius: 10px; font-size: 7.4pt; font-weight: 900;">NOV 1917</span>
              <span>Oswald Robertson's Blood Depot &amp; Plastic Surgery</span>
              <span style="font-size: 7.0pt; font-weight: 700; color: #ffffff;">(Enquiry 5.6)</span>
            </div>
            <div style="flex: 1; text-align: left; font-family: 'Inter', sans-serif; font-size: 7.0pt; font-weight: 700; color: #000000; text-transform: uppercase; letter-spacing: 0.3px;">
              Stored Blood Banks &amp; Tubed Pedicles ▸
            </div>
          </div>
        </div>

      </div>

      <div style="display: flex; justify-content: flex-end; align-items: center; padding: 0 2px 1px 0;">
        <span style="font-family: 'Inter', sans-serif; font-size: 6.8pt; font-weight: 800; color: #000000; text-transform: uppercase;">
          Western Front Chronological Mastery Complete ➔
        </span>
      </div>

      ${renderFooterStrip(3, quipList[2], 28)}
    </div>
  </div>
`;

  // ====================================================================
  // PAGES 4–27: 6 DEDICATED FOUR-PAGE SPREADS (LESSONS 5.1 TO 5.6)
  // Each lesson = 4 pages:
  //   Page 1: Environmental Inquiry Spine (5 Stages • Full Spec Coverage)
  //   Page 2: Section A Exam Blueprint & Source Investigation
  //   Page 3: Official Exam Response (Q1 Features [4m] + Q2 Start)
  //   Page 4: Official Exam Response Continued (Sustained Analysis [26 lines])
  // ====================================================================
  wfConfigs.forEach((cfg) => {
    const lesson = lessons[cfg.lessonIndex];
    const leftPageNum = (cfg.lessonNum - 1) * 4 + 4; // Pages 4, 8, 12, 16, 20, 24
    const rightPageNum = (cfg.lessonNum - 1) * 4 + 5; // Pages 5, 9, 13, 17, 21, 25
    const linedLeftPageNum = (cfg.lessonNum - 1) * 4 + 6; // Pages 6, 10, 14, 18, 22, 26
    const linedRightPageNum = (cfg.lessonNum - 1) * 4 + 7; // Pages 7, 11, 15, 19, 23, 27

    // Select primary source (prefer explicit workbookSource so JSON array index shifts never break visual sources)
    const sIdx = cfg.sourceIndex !== undefined ? cfg.sourceIndex : 0;
    const primarySource =
      cfg.workbookSource ||
      (lesson && lesson.sources && lesson.sources[sIdx]
        ? lesson.sources[sIdx]
        : {
            caption: 'Contemporary primary visual source from the Western Front.',
            provenance: 'Imperial War Museum Photographic Archive (1914–1918).',
          });

    // Resolve base64 image
    const rawSrc = primarySource.src || primarySource.image || primarySource.image_url || '';
    const b64Img = rawSrc ? getBase64Image(rawSrc) || rawSrc : '';

    // Page 1: Environmental Inquiry Spine (5 Stages • Full Spec Coverage)
    html += renderWfSpinePage(cfg, leftPageNum);

    // Page 2: Section A Exam Question & Primary Source Investigation
    html += renderWfExamQuestionPage(cfg, rightPageNum, primarySource, b64Img);

    // Page 3: Official Exam Continuation Page (31 Ruled Lines)
    html += renderWfExamContinuationPage(cfg, linedLeftPageNum);

    // Page 4: Official Exam Synthesis & Question 1 Feature Drills
    html += renderWfExamSynthesisAndFeaturesPage(cfg, linedRightPageNum);
  });

  // ====================================================================
  // PAGE 28: MASTER BACK COVER (Student Assessment Record & Digital Quizzing Hub)
  // ====================================================================
  const wfEnquiries = wfConfigs.map((cfg) => ({
    num: cfg.lessonNum,
    code: `KT5.${cfg.lessonNum}`,
    title: cfg.title.replace(/^KT5\.\d+:\s*/, ''),
    enquiryQuestion: cfg.enquiryQuestion,
    doNowMarks: 10,
    q1Marks: 4,
    q2Type: [1, 3, 5].includes(cfg.lessonNum) ? 'Q2(a) Utility' : 'Q2(b) Follow-up',
    q2Marks: [1, 3, 5].includes(cfg.lessonNum) ? 8 : 4,
    totalMarks: [1, 3, 5].includes(cfg.lessonNum) ? 22 : 18,
  }));

  const wfQrLessons = wfConfigs.map((cfg) => ({
    label: `KT 5.${cfg.lessonNum}`,
    url: `https://historyrevisionhub.co.uk/?view=reading&unit=edexcel_medicine&lesson=5.${cfg.lessonNum}`,
  }));

  // ====================================================================
  // PAGE 28: EDITORIAL BACK COVER (Progress, DIRT Review & Home Hub)
  // ====================================================================
  const wfUnitHubQr = generateQrSvg('https://historyrevisionhub.co.uk/?view=lessons&unit=edexcel_medicine');
  const wfAnchorDates = [
    { date: 'Oct 1914', event: 'First Battle of Ypres; trench stalemate begins &amp; RAMC evacuation chain forms' },
    { date: 'Apr 1915', event: 'Second Battle of Ypres: first German chlorine gas attack &amp; Brodie helmet issued' },
    { date: 'Late 1915', event: 'Thomas Splint adopted (femur survival jumps from 20% to 80%); mobile X-rays' },
    { date: 'July 1916', event: 'Battle of the Somme (57,000 first-day casualties); Carrel-Dakin &amp; blood trials' },
    { date: 'Apr 1917', event: 'Battle of Arras: Thompson&rsquo;s Cave underground hospital (700 beds, electric power)' },
    { date: 'Nov 1917', event: 'Battle of Cambrai: Oswald Robertson&rsquo;s first refrigerated Blood Bank deployed' },
  ];

  const shortBackCoverTitles = {
    1: 'The Theatre of War: British Sector, Trench Geography &amp; Battles',
    2: 'The Trench Environment: Mud, Vermin &amp; Non-Combat Illnesses',
    3: 'Battlefield Trauma: Shrapnel, Poison Gas &amp; Infection',
    4: 'The Chain of Evacuation: Stretcher Bearers, RAP, ADS &amp; CCS',
    5: 'Surgical Breakthroughs: Thomas Splint, Debridement &amp; X-Rays',
    6: 'Lifesaving Innovations: Blood Bank, Brain &amp; Plastic Surgery',
  };

  const wfLessonCardsHtml = wfConfigs
    .map((cfg) => {
      const startPage = 4 + (cfg.lessonNum - 1) * 4;
      const endPage = startPage + 3;
      const cleanTitle =
        shortBackCoverTitles[cfg.lessonNum] || cfg.title.replace(/^KT5\.\d+:\s*/, '');
      const isQ2a = [1, 3, 5].includes(cfg.lessonNum);
      const q2Label = isQ2a ? 'Q2(a) Utility' : '2&times;Q2(b) Follow-Up';
      const q2Max = 8;
      const qrSvg = generateQrSvg(
        `https://historyrevisionhub.co.uk/?unit=edexcel_medicine&lesson=${cfg.id}&quiz=true&count=10`,
      );

      return `
      <div style="display: flex; align-items: center; gap: 9px; border: 1.2px solid #cbd5e1; border-left: 3.5px solid #0f284e; border-radius: 3.5px; padding: 4.5px 8px; background: #ffffff;">
        <div style="flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 2.5px;">
          <div style="display: flex; justify-content: space-between; align-items: center; gap: 6px;">
            <div style="display: flex; align-items: center; gap: 5px; min-width: 0;">
              <span style="background: #0f284e; color: #ffffff; font-family: 'Inter', sans-serif; font-size: 7.2pt; font-weight: 900; padding: 1px 6px; border-radius: 2px; flex-shrink: 0;">KT5.${cfg.lessonNum}</span>
              <span style="font-family: 'Inter', sans-serif; font-size: 8.7pt; font-weight: 800; color: #0f172a; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;">${cleanTitle}</span>
              <span style="font-family: 'Inter', sans-serif; font-size: 6.9pt; font-weight: 700; color: #475569; background: #f1f5f9; padding: 1px 5px; border-radius: 2px; flex-shrink: 0;">pp. ${startPage}&ndash;${endPage}</span>
            </div>
            <div style="display: flex; gap: 8px; font-family: 'Inter', sans-serif; font-size: 7.0pt; font-weight: 700; color: #334155; flex-shrink: 0;">
              <span>Set: <span style="display: inline-block; width: 12mm; border-bottom: 0.9px solid #64748b; height: 8px;"></span></span>
              <span>Due: <span style="display: inline-block; width: 12mm; border-bottom: 0.9px solid #64748b; height: 8px;"></span></span>
            </div>
          </div>
          <div style="display: flex; align-items: center; justify-content: space-between; background: #f8fafc; border-top: 0.9px solid #cbd5e1; border-bottom: 0.9px solid #cbd5e1; padding: 3.5px 6px; font-family: 'Inter', sans-serif;">
            <div style="display: flex; align-items: baseline; gap: 4px; font-size: 7.1pt;"><span style="font-weight: 800; text-transform: uppercase; color: #0f284e; font-size: 6.5pt;">Do Now</span><span style="font-weight: 800; color: #0f172a; min-width: 9mm; text-align: right;">/ 10</span></div>
            <div style="width: 1px; height: 10px; background: #cbd5e1;"></div>
            <div style="display: flex; align-items: baseline; gap: 4px; font-size: 7.1pt;"><span style="font-weight: 800; text-transform: uppercase; color: #0f284e; font-size: 6.5pt;">3&times;Q1</span><span style="font-weight: 800; color: #0f172a; min-width: 8mm; text-align: right;">/ 6</span></div>
            <div style="width: 1px; height: 10px; background: #cbd5e1;"></div>
            <div style="display: flex; align-items: baseline; gap: 4px; font-size: 7.1pt;"><span style="font-weight: 800; text-transform: uppercase; color: #0f284e; font-size: 6.5pt;">Q2(a)</span><span style="font-weight: 800; color: #0f172a; min-width: 8mm; text-align: right;">/ 8</span></div>
            <div style="width: 1px; height: 10px; background: #cbd5e1;"></div>
            <div style="display: flex; align-items: baseline; gap: 4px; font-size: 7.1pt;"><span style="font-weight: 800; text-transform: uppercase; color: #0f284e; font-size: 6.5pt;">2&times;Q2(b)</span><span style="font-weight: 800; color: #0f172a; min-width: 8mm; text-align: right;">/ 8</span></div>
            <div style="width: 1px; height: 10px; background: #cbd5e1;"></div>
            <div style="display: flex; align-items: baseline; gap: 4px; font-size: 7.1pt;"><span style="font-weight: 800; text-transform: uppercase; color: #b91c1c; font-size: 6.5pt;">10-Q Quiz</span><span style="font-weight: 800; color: #0f172a; min-width: 9mm; text-align: right;">/ 10</span></div>
          </div>
        </div>
        <div style="width: 15.5mm; flex-shrink: 0; display: flex; flex-direction: column; align-items: center; justify-content: center; border-left: 1px dashed #cbd5e1; padding-left: 6px;">
          <div style="width: 12.5mm; height: 12.5mm; padding: 1px; border: 1px solid #0f284e; background: #ffffff;">${qrSvg}</div>
          <div style="font-family: 'Inter', sans-serif; font-size: 5.2pt; font-weight: 900; letter-spacing: 0.3px; color: #0f284e; margin-top: 1.5px; text-align: center;">10-Q QUIZ</div>
        </div>
      </div>`;
    })
    .join('\n');

  const wfAnchorDatesHtml = wfAnchorDates
    .map(
      (d) => `
      <div style="display: flex; align-items: baseline; gap: 6px; font-family: 'Inter', sans-serif; font-size: 7.3pt; line-height: 1.24;">
        <span style="background: #f1f5f9; border: 0.9px solid #0f284e; color: #0f284e; font-weight: 900; font-size: 6.7pt; padding: 0.5px 5px; border-radius: 2px; white-space: nowrap; flex-shrink: 0;">${d.date}</span>
        <span style="color: #1e293b; font-weight: 600;">${d.event}</span>
      </div>`,
    )
    .join('\n');

  const wfOpenLines = (n) =>
    Array.from({ length: n })
      .map(() => `<div style="height: 7.4mm; border-bottom: 0.85px solid #475569;"></div>`)
      .join('');

  html += `
  <div class="page page-container verso-page" id="page-28" data-department-name="The History Department">
    <div class="page-body-full" style="display: flex; flex-direction: column; justify-content: space-between; height: 100%; font-family: 'Inter', sans-serif; color: #0f172a;">
      <div>
        <!-- Editorial Header Masthead -->
        <div style="display: flex; justify-content: space-between; align-items: flex-end; border-bottom: 2.5px solid #0f284e; padding-bottom: 4px; margin-bottom: 6px;">
          <div>
            <div style="font-size: 7.2pt; font-weight: 800; letter-spacing: 1.1px; text-transform: uppercase; color: #b91c1c; margin-bottom: 1.5px;">
              Key Topic 5 &bull; Progress, Homework &amp; Home Revision
            </div>
            <h1 style="font-family: 'Playfair Display', Georgia, serif; font-size: 15.5pt; font-weight: 900; color: #0f284e; margin: 0; line-height: 1.06;">
              The Western Front, 1914&ndash;18
            </h1>
          </div>
          <div style="text-align: right;">
            <div style="font-size: 9.8pt; font-weight: 900; letter-spacing: 0.8px; text-transform: uppercase; color: #0f284e;">
              <span class="school-brand-target">The History Department</span>
            </div>
            <div style="font-size: 7.2pt; font-weight: 600; color: #475569;">
              The History Revision Hub &bull; Edexcel GCSE (1HI0/11)
            </div>
          </div>
        </div>

        <!-- Pupil Identity Bar -->
        <div style="display: grid; grid-template-columns: 2.2fr 1fr 0.9fr 0.9fr; gap: 10px; background: #f8fafc; border: 1.2px solid #cbd5e1; border-left: 3.5px solid #0f284e; border-radius: 3px; padding: 5.5px 10px; margin-bottom: 7px;">
          <div style="display: flex; align-items: baseline; gap: 6px; font-size: 8.0pt; font-weight: 800; text-transform: uppercase; color: #0f284e;"><span>Name:</span><span style="flex: 1; border-bottom: 1px solid #64748b; height: 11px;"></span></div>
          <div style="display: flex; align-items: baseline; gap: 6px; font-size: 8.0pt; font-weight: 800; text-transform: uppercase; color: #0f284e;"><span>Class:</span><span style="flex: 1; border-bottom: 1px solid #64748b; height: 11px;"></span></div>
          <div style="display: flex; align-items: baseline; gap: 6px; font-size: 8.0pt; font-weight: 800; text-transform: uppercase; color: #0f284e;"><span>Target:</span><span style="flex: 1; border-bottom: 1px solid #64748b; height: 11px;"></span></div>
          <div style="display: flex; align-items: baseline; gap: 6px; font-size: 8.0pt; font-weight: 800; text-transform: uppercase; color: #0f284e;"><span>CWA:</span><span style="flex: 1; border-bottom: 1px solid #64748b; height: 11px;"></span></div>
        </div>

        <!-- Section 1: 6 Lesson Progress Cards -->
        <div style="display: flex; justify-content: space-between; align-items: baseline; margin-bottom: 4px;">
          <h2 style="font-size: 8.6pt; font-weight: 900; text-transform: uppercase; letter-spacing: 0.55px; color: #0f284e; margin: 0;">
            Lesson Progress &amp; Home Quiz Tracker
          </h2>
          <span style="font-size: 7.2pt; font-weight: 600; color: #475569;">
            Scan any QR on a phone for a 2-minute 10-question quiz &amp; audio summary
          </span>
        </div>
        <div style="display: flex; flex-direction: column; gap: 5px; margin-bottom: 7px;">
          ${wfLessonCardsHtml}
        </div>
      </div>

      <!-- Section 2: Whole-Topic Teacher Feedback & Green-Pen Action (DIRT) -->
      <div style="border: 1.3px solid #0f284e; border-radius: 4px; overflow: hidden; margin-bottom: 7px; flex: 1; min-height: 0; display: flex; flex-direction: column;">
        <div style="background: #0f284e; color: #ffffff; padding: 4.5px 10px; display: flex; justify-content: space-between; align-items: center; flex-shrink: 0;">
          <span style="font-size: 8.0pt; font-weight: 900; letter-spacing: 0.5px; text-transform: uppercase;">
            Whole-Topic Teacher Feedback &amp; Green-Pen Action (DIRT)
          </span>
          <div style="display: flex; gap: 14px; font-size: 7.4pt; font-weight: 800;">
            <span>Section A Mock: <span style="display: inline-block; width: 10mm; border-bottom: 1px solid rgba(255,255,255,0.85); margin-left: 3px;"></span> / 16</span>
            <span>Topic Grade: <span style="display: inline-block; width: 12mm; border-bottom: 1px solid rgba(255,255,255,0.85); margin-left: 3px;"></span></span>
          </div>
        </div>
        <div style="padding: 6px 10px; display: flex; flex-direction: column; justify-content: flex-start; gap: 7px; flex: 1; min-height: 0;">
          <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 14px;">
            <div>
              <div style="font-size: 7.4pt; font-weight: 900; text-transform: uppercase; color: #0f284e; margin-bottom: 1px;">What Went Well (WWW)</div>
              ${wfOpenLines(2)}
            </div>
            <div>
              <div style="font-size: 7.4pt; font-weight: 900; text-transform: uppercase; color: #b91c1c; margin-bottom: 1px;">Priority Next Step (EBI)</div>
              ${wfOpenLines(2)}
            </div>
          </div>
          <div>
            <div style="font-size: 7.4pt; font-weight: 900; text-transform: uppercase; color: #0f284e; margin-bottom: 1px;">Pupil Green-Pen Response (What I will improve in my next exam answer)</div>
            ${wfOpenLines(4)}
          </div>
          <div style="display: grid; grid-template-columns: 1.2fr 1.2fr 0.7fr; gap: 12px; margin-top: auto; padding-top: 5px; border-top: 1px dashed #cbd5e1; font-size: 7.2pt; font-weight: 800; color: #334155; text-transform: uppercase;">
            <div style="display: flex; align-items: baseline; gap: 5px;"><span>Teacher:</span><span style="flex: 1; border-bottom: 1px solid #475569; height: 10px;"></span></div>
            <div style="display: flex; align-items: baseline; gap: 5px;"><span>Parent / Carer Sign:</span><span style="flex: 1; border-bottom: 1px solid #475569; height: 10px;"></span></div>
            <div style="display: flex; align-items: baseline; gap: 5px;"><span>Date:</span><span style="flex: 1; border-bottom: 1px solid #475569; height: 10px;"></span></div>
          </div>
        </div>
      </div>

      <div>
        <!-- Section 3: Six Anchor Dates to Know Cold -->
        <div style="border: 1.2px solid #cbd5e1; border-top: 2px solid #0f284e; border-radius: 3.5px; padding: 5.5px 9px; background: #ffffff; margin-bottom: 6px;">
          <div style="font-size: 7.6pt; font-weight: 900; text-transform: uppercase; letter-spacing: 0.5px; color: #0f284e; margin-bottom: 4.5px; display: flex; justify-content: space-between; align-items: baseline;">
            <span>Western Front &bull; Six Anchor Dates to Know Cold</span>
            <span style="font-weight: 600; text-transform: none; letter-spacing: 0; color: #64748b; font-size: 6.9pt;">Cover the events and test yourself from the dates</span>
          </div>
          <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 4px 12px;">
            ${wfAnchorDatesHtml}
          </div>
        </div>

        <!-- Section 4: Calm Parent & Home Revision Banner -->
        <div style="display: flex; align-items: center; justify-content: space-between; gap: 10px; background: #f8fafc; border: 1.2px solid #0f284e; border-left: 4px solid #b91c1c; border-radius: 3.5px; padding: 5.5px 10px; margin-bottom: 4px;">
          <div style="flex: 1;">
            <div style="font-size: 7.6pt; font-weight: 900; text-transform: uppercase; color: #0f284e; margin-bottom: 1.5px;">How Parents &amp; Carers Can Help in 5 Minutes a Week</div>
            <p style="font-size: 7.1pt; line-height: 1.3; color: #334155; margin: 0;">Point any phone camera at a lesson QR above to open a <strong>10-question retrieval quiz</strong>, <strong>audio narration</strong>, and <strong>key-term flashcards</strong> &mdash; no login needed. Ask your child to talk through the living timeline (pp. 2&ndash;3) before assessments.</p>
          </div>
          <div style="display: flex; align-items: center; gap: 7px; flex-shrink: 0; padding-left: 10px; border-left: 1px solid #cbd5e1;">
            <div style="text-align: right; font-size: 6.6pt; line-height: 1.24; color: #0f284e;">
              <strong style="display: block; font-size: 7.2pt; text-transform: uppercase;">Full KT5 Hub</strong>
              Audio &bull; Sources &bull; Quizzes<br/>
              historyrevisionhub.co.uk
            </div>
            <div style="width: 14.5mm; height: 14.5mm; border: 1px solid #0f284e; padding: 1.5px; background: #ffffff;">${wfUnitHubQr}</div>
          </div>
        </div>

        ${renderFooterStrip(28, 'Western Front Spec Complete: 16 marks in the bag, zero gangrene, and not a single complaint to the War Office.', 28)}
      </div>
    </div>
  </div>`;

  html += `
  <script>
    function autoFillWritingLines() {
      document.querySelectorAll('[data-auto-lines]').forEach(function (el) {
        el.innerHTML = '';
        var availablePx = el.clientHeight;
        var lineHMm = parseFloat(el.dataset.lineHeight || '8.5');
        var lineHPx = lineHMm * (96 / 25.4);
        var count = Math.max(2, Math.floor(availablePx / lineHPx));
        var workedCue = el.dataset.workedCue || '';
        var workedNote = el.dataset.workedNote || '';
        var rows = [];
        for (var i = 0; i < count; i++) {
          if (i === 0 && workedNote) {
            rows.push(
              '<div class="task-line" style="flex: 1; min-height: 0; border-bottom: 1.0px solid #000000; box-sizing: border-box; display: flex; align-items: flex-end; padding-bottom: 2px; font-family: Inter, sans-serif; font-style: italic; color: #404040;">' +
                '<span style="width: 16mm; flex-shrink: 0; padding: 0 2.5px 0 0; font-size: 6.1pt; font-weight: 800; color: #000000; white-space: nowrap; overflow: hidden;">' +
                workedCue +
                '</span>' +
                '<span style="flex: 1; padding: 0 6px; font-size: 7.1pt; font-weight: 600; white-space: nowrap; overflow: hidden;">' +
                workedNote +
                '</span></div>',
            );
          } else {
            rows.push(
              '<div class="task-line" style="flex: 1; min-height: 0; border-bottom: 1.0px solid #000000; box-sizing: border-box;"></div>',
            );
          }
        }
        el.innerHTML = rows.join('');
      });
    }
    window.addEventListener('DOMContentLoaded', autoFillWritingLines);
    if (document.readyState !== 'loading') autoFillWritingLines();
  </script>
</body>
</html>
`;

  return html;
}

module.exports = {
  buildWesternFrontTwoPageWorkbook,
};

async function main() {
  console.log(
    'Rendering 28-Page A4 Pupil Workbook (Dual QR & Assessment Portfolio): Key Topic 5: Western Front (1914–1918)...',
  );
  const puppeteer = require('puppeteer');
  const { pathToFileURL } = require('url');
  global.window = global;
  const mod = await import(
    pathToFileURL(path.resolve(__dirname, '../units/edexcel_medicine/data.js')).href
  );
  const unitData = mod.default || mod.unitData || global.unitData;
  const customHtml = buildWesternFrontTwoPageWorkbook(unitData, { name: 'western_front' });

  const unitDir = path.resolve(__dirname, '../units/edexcel_medicine');
  const publicUnitDir = path.resolve(__dirname, '../public/units/edexcel_medicine');
  const pdfsDir = path.resolve(__dirname, '../public/pdfs');

  const unitHtmlPath = path.join(unitDir, 'pupil_workbook_western_front.html');
  const pubHtmlPath = path.join(publicUnitDir, 'pupil_workbook_western_front.html');
  const outPdfPath = path.join(pdfsDir, 'edexcel_medicine_pupil_workbook_western_front.pdf');
  const pubPdfCopy = path.join(publicUnitDir, 'pupil_workbook_western_front.pdf');

  fs.writeFileSync(unitHtmlPath, customHtml, 'utf8');
  fs.writeFileSync(pubHtmlPath, customHtml, 'utf8');
  console.log(`[OK] HTML written to: ${pubHtmlPath}`);

  console.log('Launching Puppeteer to generate high-resolution print PDF...');
  const chromePath =
    process.env.PUPPETEER_EXECUTABLE_PATH ||
    (fs.existsSync('C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe')
      ? 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe'
      : undefined);

  const browser = await puppeteer.launch({
    headless: 'new',
    executablePath: chromePath,
    args: ['--allow-file-access-from-files', '--disable-web-security', '--no-sandbox'],
  });

  const page = await browser.newPage();
  await page.setViewport({ width: 794, height: 1123, deviceScaleFactor: 2 });
  await page.goto(pathToFileURL(pubHtmlPath).href, { waitUntil: 'networkidle0', timeout: 60000 });
  await page.evaluateHandle('document.fonts.ready');
  await page.evaluate(() => {
    if (typeof window.autoFillWritingLines === 'function') window.autoFillWritingLines();
  });

  await page.pdf({
    path: outPdfPath,
    format: 'A4',
    printBackground: true,
    preferCSSPageSize: true,
    margin: {
      top: '0mm',
      bottom: '0mm',
      left: '0mm',
      right: '0mm',
    },
  });

  await browser.close();

  // Mandatory Skia PDF physical page count gate (strictly 28 pages)
  delete global.window;
  const pdfParse = require('pdf-parse');
  const parsed = await pdfParse(fs.readFileSync(outPdfPath));
  if (parsed.numpages !== 28) {
    throw new Error(`[Skia Spillover Gate Failed] Western Front compiled to ${parsed.numpages} pages (expected strictly 28)!`);
  }
  console.log(`[OK] PDF successfully compiled & verified (28/28 Skia pages): ${outPdfPath}`);

  fs.copyFileSync(outPdfPath, pubPdfCopy);
  console.log(`[OK] PDF copy written: ${pubPdfCopy}`);
}

if (require.main === module) {
  main().catch((err) => {
    console.error('❌ Error compiling Western Front workbook:', err);
    process.exit(1);
  });
}
