/**
 * scripts/render_ks2_ww2_workbook_markschemes.cjs
 *
 * Compiles BOTH Page-Matched KS2 World War II & The Home Front (1933–1945) Teacher Copies:
 *  1. Copy A — Illustrated Mission Workbook Teacher Copy (28p)
 *     - HTML: public/units/ks2_ww2/workbook_markscheme_illustrated.html & units/ks2_ww2/workbook_markscheme_illustrated.html
 *     - PDF:  public/pdfs/ks2_ww2_pupil_workbook_markscheme.pdf
 *  2. Copy B — Structured Spine Workbook Teacher Copy (28p)
 *     - HTML: public/units/ks2_ww2/workbook_markscheme_spine.html & units/ks2_ww2/workbook_markscheme_spine.html
 *     - PDF:  public/pdfs/ks2_ww2_pupil_workbook_spine_markscheme.pdf
 *
 * Matches printed pupil workbooks page-for-page with clearly spaced multi-paragraph WAGOLLs,
 * verbatim parsed prompts, factual crib tables, 44-Q Knowledge Check key, Vocab/Chronology keys,
 * and Centrefold Mind-Map Teacher Key.
 */

const fs = require('fs');
const path = require('path');
const puppeteer = require('puppeteer');
const { LESSON_WRITING_CONFIGS } = require('./render_ks2_ww2_spine_workbook.cjs');

const ROOT_DIR = path.resolve(__dirname, '..');
const PUBLIC_UNIT_DIR = path.join(ROOT_DIR, 'public', 'units', 'ks2_ww2');
const UNIT_DIR = path.join(ROOT_DIR, 'units', 'ks2_ww2');
const PDFS_DIR = path.join(ROOT_DIR, 'public', 'pdfs');

const UNIT_DATA = JSON.parse(fs.readFileSync(path.join(ROOT_DIR, 'data', 'ks2_ww2.json'), 'utf8'));
const STAGE_ANSWERS_JSON = JSON.parse(
  fs.readFileSync(path.join(ROOT_DIR, 'public', 'data', 'stage_answers', 'ks2_ww2.json'), 'utf8'),
);

function esc(s) {
  return String(s ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function decodeHtmlEntities(s) {
  return String(s ?? '')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&rsquo;/g, '’')
    .replace(/&lsquo;/g, '‘')
    .replace(/&ldquo;/g, '“')
    .replace(/&rdquo;/g, '”')
    .replace(/&ndash;/g, '–')
    .replace(/&mdash;/g, '—')
    .replace(/&bull;/g, '•')
    .replace(/&nbsp;/g, ' ');
}

function stripTags(s) {
  return decodeHtmlEntities(String(s ?? '').replace(/<[^>]+>/g, ' '))
    .replace(/\s+/g, ' ')
    .trim();
}

function sanitizeInlineModelHtml(html) {
  let s = String(html || '').trim();
  if (!s) return '';
  const tokens = [];
  const keepTag = (tag) => {
    const idx = tokens.length;
    tokens.push(tag);
    return `__SAFE_TAG_${idx}__`;
  };
  s = s.replace(/<\/?(strong|em|b|i)\s*>/gi, (m) => keepTag(m.toLowerCase()));
  s = s.replace(/<br\s*\/?>/gi, () => keepTag('<br>'));
  s = s.replace(/<[^>]+>/g, ' ');
  s = s.replace(/\s+/g, ' ').trim();
  s = s.replace(/\s+([.,;:!?])/g, '$1');
  s = esc(s);
  s = s.replace(/__SAFE_TAG_(\d+)__/g, (_, i) => tokens[Number(i)] || '');
  return s.replace(/(?:\s*<br>\s*){3,}/g, '<br><br>').trim();
}

function renderParagraphCards(paragraphs, labels) {
  const clean = (paragraphs || []).map(sanitizeInlineModelHtml).filter(Boolean);
  if (!clean.length) return '';
  if (clean.length === 1) {
    return `<p class="wagoll-single-p">${clean[0]}</p>`;
  }
  return clean
    .map((p, idx) => {
      const lbl = (labels && labels[idx]) || `Paragraph ${idx + 1}`;
      return `
      <div class="wagoll-para">
        <div class="wagoll-para-tag">${esc(lbl)}</div>
        <p>${p}</p>
      </div>`;
    })
    .join('\n');
}

// ============================================================================
// ILLUSTRATED WORKBOOK PARSER (reads exact prompts from pupil_workbook.html)
// ============================================================================
function parseIllustratedWorkbook() {
  const html = fs.readFileSync(path.join(PUBLIC_UNIT_DIR, 'pupil_workbook.html'), 'utf8');
  const pages = html.split(/<div class="wb-page" id="wb-page-(\d+)">/i);
  const pageMap = {};
  for (let i = 1; i < pages.length; i += 2) {
    pageMap[Number(pages[i])] = pages[i + 1];
  }

  const missions = [];
  for (let m = 1; m <= 11; m++) {
    const pLeft = 2 + (m - 1) * 2 + 1; // 3, 5, ..., 23
    const pRight = pLeft + 1; // 4, 6, ..., 24
    const left = pageMap[pLeft] || '';
    const right = pageMap[pRight] || '';

    const title = stripTags((left.match(/<div class="mission-title-wrap">[\s\S]*?<h2>([\s\S]*?)<\/h2>/i) || [])[1]);
    const eq = stripTags((left.match(/<div class="mission-eq">([\s\S]*?)<\/div>/i) || [])[1]).replace(
      /^Enquiry Question:\s*/i,
      '',
    );

    const t1Head = stripTags((left.match(/<span>(Task 1:[^<]+)<\/span>/i) || [])[1]);
    const t1Qs = [...left.matchAll(/<p class="q-item">([\s\S]*?)<\/p>/gi)].map((x) => stripTags(x[1]));

    const t2Head = stripTags((left.match(/<span>(Task 2:[^<]+)<\/span>/i) || [])[1]);
    const t2Steps = [...left.matchAll(/<div class="timeline-step-card">([\s\S]*?)<\/div>\s*<\/div>\s*(?=<div class="timeline-step-card">|<\/div>\s*<\/div>)/gi)].map(
      (x) => {
        const c = x[1];
        return {
          badge: stripTags((c.match(/class="step-badge">([\s\S]*?)<\/div>/i) || [])[1]),
          title: stripTags((c.match(/class="step-title">([\s\S]*?)<\/div>/i) || [])[1]),
          prompt: stripTags((c.match(/class="step-prompt">([\s\S]*?)<\/p>/i) || [])[1]),
        };
      },
    );

    const t3Head = stripTags((right.match(/<span>(Task 3:[^<]+)<\/span>/i) || [])[1]);
    const t3Rows = [...right.matchAll(/<div class="ledger-item-title">([\s\S]*?)<\/div>\s*<p class="ledger-reason-prompt">([\s\S]*?)<\/p>/gi)].map(
      (x) => ({
        title: stripTags(x[1]),
        prompt: stripTags(x[2]),
      }),
    );

    const t4Heads = [...right.matchAll(/<span class="head-name">([\s\S]*?)<\/span>[\s\S]*?<p class="thought-prompt">([\s\S]*?)<\/p>/gi)].map(
      (x) => ({
        name: stripTags(x[1]),
        prompt: stripTags(x[2]),
      }),
    );

    const t5Q = stripTags((right.match(/<p class="synthesis-header">([\s\S]*?)<\/p>/i) || [])[1]);
    const t5Scaffold = stripTags((right.match(/<div class="wb-scaffold-strip">([\s\S]*?)<\/div>/i) || [])[1]);

    missions.push({
      mNum: m,
      pLeft,
      pRight,
      title,
      eq,
      t1Head,
      t1Qs,
      t2Head,
      t2Steps,
      t3Head,
      t3Rows,
      t4Heads,
      t5Q,
      t5Scaffold,
    });
  }

  // Parse Page 25 & 26 Knowledge Check (44 Questions)
  const kcRaw = (pageMap[25] || '') + '\n' + (pageMap[26] || '');
  const kcQuestions = [...kcRaw.matchAll(/<div class="kc-q">([\s\S]*?)<\/div>/gi)].map((x) => stripTags(x[1]));

  // Parse Page 27 Part A Vocab Match & Part B Chronology Order
  const p27 = pageMap[27] || '';
  const vocabRows = [...p27.matchAll(/<tr><td><strong>(\d+)\.\s*([\s\S]*?)<\/strong><\/td><td>_____<\/td><td><strong>([A-N])\.<\/strong>\s*([\s\S]*?)<\/td><\/tr>/gi)].map(
    (x) => ({
      num: Number(x[1]),
      term: stripTags(x[2]),
      letter: x[3].toUpperCase(),
      def: stripTags(x[4]),
    }),
  );
  const chronoItems = [...p27.matchAll(/\[\s*___\s*\]\s*<strong>([\s\S]*?)<\/strong>([\s\S]*?)<\/div>/gi)].map(
    (x, idx) => ({
      slot: idx + 1,
      title: stripTags(x[1]),
      detail: stripTags(x[2]),
    }),
  );

  return { missions, kcQuestions, vocabRows, chronoItems };
}

// ============================================================================
// GROUNDED KS2 WWII TEACHER CRIB & MODEL ANSWERS (100% aligned to data/ks2_ww2.json)
// ============================================================================
const ILLUSTRATED_KEYS = {
  1: {
    t1: [
      'The rubber face piece sealed tightly over the nose and mouth, the clear eyepiece let the wearer see out, and the green metal filter tin cleaned poison gas out of the air before it was breathed in.',
      'An air raid or poison gas attack could happen suddenly at any time of day, so carrying the mask in a labelled cardboard box kept the rubber safe and ready within reach.',
    ],
    t2: [
      'At 11:15am on Sunday 3 September 1939, families gathered around wooden wireless radios to hear Prime Minister Neville Chamberlain announce Britain was at war—followed 15 minutes later by a false-alarm air raid siren.',
      'Remembering poison gas from the First World War, the government feared bombers might gas towns and issued 38 million free rubber gas masks in cardboard boxes (plus Mickey Mouse masks for toddlers and baby gas helmets).',
      'Families hung thick black curtains and dimmed headlamps while councils painted white kerb stripes and 1.4 million volunteer ARP wardens patrolled dark streets calling "Put that light out!" so bombers could not spot towns.',
    ],
    t3: [
      'The stiff cardboard box protected the fragile rubber and clear eyepiece from scratches or squashing, while the string strap left children’s hands free to walk safely.',
      'Rubbing anti-dimming soap inside the eyepiece stopped warm breath from misting up the clear window so the wearer could still see clearly.',
      'Sticky brown paper strips held shattered glass together so sharp splinters would not fly across the room if a nearby bomb blast shook the windows.',
      'National Identity Cards helped officials and police identify every adult and child quickly during emergencies, evacuations, and ration registration.',
    ],
    t4: [
      'The mask smells strongly of rubber, feels hot and tight around my chin, and clicks when I breathe, though practising drills together with my classmates and teacher makes me feel braver.',
      'Every chink of unshaded light could guide enemy bombers straight to our street, so calling "Put that light out!" and checking curtains helps keep every neighbour safe.',
    ],
    t5Paras: [
      'In September 1939, ordinary British families carried cardboard boxes and taped their windows because <strong>Britain was at war with Germany</strong> and feared sudden air raids and poison gas. Remembering gas attacks from the First World War, the government gave out <strong>38 million gas masks</strong> in protective cardboard boxes so every adult and child could carry one everywhere.',
      'At home, families also hung thick <strong>Blackout curtains</strong> and stuck <strong>criss-cross tape</strong> over glass panes to stop deadly splinters flying indoors during blasts. Supported by 1.4 million volunteer ARP wardens, these quick preparations helped the <strong>Home Front</strong> stay safe and ready before heavy bombing began.',
    ],
    discussion:
      'Class Discussion: Why do you think the government ordered families to carry gas masks every single day even though poison gas was never dropped on Britain?',
  },
  2: {
    t1: [
      'Every evacuee wore a brown paper luggage label tied to their coat showing their name, school, and destination so they would not get lost; schoolteachers guided lines of children safely onto the trains.',
      'Devon, Cornwall, and Wales lay far to the west away from German airfields across the English Channel, whereas Kent was directly on the bombing route towards London.',
    ],
    t2: [
      'Operation Pied Piper moved 1.5 million schoolchildren, teachers, and mothers with young toddlers out of crowded ports and factory cities to protect them from expected heavy bombing.',
      'Children stood tired and nervous with brown cardboard luggage labels tied to their coats waiting in village halls to be chosen by strangers through a local Billeting Officer.',
      'City children were amazed by green fields, sheep, cows, and orchards—and while many loved country life and formed lifelong bonds, others felt terribly homesick or faced strict hosts.',
    ],
    t3: [
      'Even in quiet country villages, nobody knew for certain whether German planes or poison gas might reach smaller towns, so every child had to keep their gas mask ready.',
      'Country lanes were muddy and cottages had fewer heated rooms, so evacuees needed warm woollen jumpers and sturdy boots for walking to village schools.',
      'Host families already had extra mouths to feed and wash for, so bringing a personal toothbrush, comb, towel, and soap kept children clean and healthy.',
      'Parents in the cities worried terribly after waving goodbye at the station; a pre-addressed stamped postcard let children send news straight back to Mum and Dad on arrival.',
    ],
    t4: [
      'I felt sad waving goodbye to Mum on the station platform, amazed looking out at green fields and cows from the steam train, and nervous standing in the village hall waiting to be chosen.',
      'We have aired spare beds, prepared hot soup and bread, and swept the bedrooms so the tired, homesick children arriving from the city feel safe and welcomed tonight.',
    ],
    t5Paras: [
      'Evacuation from the city felt both scary and strange for children sent away in September 1939. Dear Mum and Dad, I arrived safely in the countryside after a long <strong>steam train</strong> ride with my school class, keeping my brown <strong>luggage label</strong> tied to my coat and my gas mask box over my shoulder.',
      'At the village hall, I waited nervously while the <strong>Billeting Officer</strong> matched everyone to strangers, until I met my new <strong>host family</strong>. Today I saw green fields and farm animals for the first time—I feel safe here, though I miss home terribly!',
    ],
    discussion:
      'Class Discussion: Why might two children from the very same city street tell completely different stories about being evacuated?',
  },
  3: {
    t1: [
      'Source A proves that Jewish communities were proud, active citizens who loved everyday sport, teamwork, and local clubs just like their neighbours across Europe.',
      'Studying pre-war photographs first reminds us that Jewish families had rich, happy everyday lives and belonged to their towns long before unfair Nazi laws took their rights away.',
    ],
    t2: [
      'Before Hitler took power in 1933, Jewish children across Europe lived settled everyday lives—carrying sweet Schultüte cones to school, playing in football clubs, and belonging to local towns.',
      'Step by step between 1933 and 1937, Nazi exclusion signs shut Jewish families out of parks, pools, and shops, before the 1935 Nuremberg Laws stripped away their German citizenship.',
      'During Kristallnacht (9–10 November 1938), Nazi mobs burned synagogues, smashed shops, and arrested around 30,000 Jewish men—and days later on 15 November all Jewish children were expelled from German state schools.',
    ],
    t3: [
      'Before 1933, Jewish children shared ordinary state classrooms and friendships with all neighbours; on 15 November 1938, the Nazi government banned Jewish children from attending German state schools altogether.',
      'Step-by-step rules banned Jewish children from football teams, swimming pools, parks, and scout groups, cutting them off from everyday play and hobbies.',
      'The 1935 Nuremberg Laws stripped Jewish parents and neighbours of German citizenship, took away civil rights, and barred Jewish adults from public jobs.',
      'During Kristallnacht on 9–10 November 1938, Nazi mobs smashed Jewish shops and burned synagogues while arresting around 30,000 Jewish men, proving families were in immediate danger.',
    ],
    t4: [
      'Before 1933, I loved carrying my cone-shaped Schultüte to school and playing football with my friends, so seeing "No Jews Allowed" signs at the park and being sent home from school feels cruel and baffling.',
      'My heart aches watching my child lose friends and school lessons, so after Kristallnacht my partner and I must search urgently for any visa or rescue train to reach safety abroad.',
    ],
    t5Paras: [
      'Before 1933, over <strong>9 million</strong> Jewish people lived across Europe, and Jewish children enjoyed the same schools, parks, and sports clubs as their classmates. Once Adolf Hitler took power in January 1933, unfair laws took away Jewish rights <strong>step by step</strong>.',
      'First, children were shut out of clubs and parks; then the <strong>1935 Nuremberg Laws</strong> stripped away German citizenship. Finally, after the terror of <strong>Kristallnacht</strong> and the 15 November 1938 school ban, terrified parents realised their families could only stay safe by leaving.',
    ],
    discussion:
      'Class Discussion: Why is it important for historians to remember how Jewish families lived BEFORE 1933 as well as how their rights were taken away?',
  },
  4: {
    t1: [
      'Numbered cardboard tags on string helped British volunteers and foster families match nearly 10,000 unaccompanied children—many too young to explain in English—to their official travel papers at Harwich and Liverpool Street.',
      'Once the train crossed into the Netherlands, Nazi guards left the carriages and kind Dutch volunteers welcomed frightened children with hot chocolate and white bread.',
    ],
    t2: [
      'Days after Kristallnacht, Parliament agreed to admit unaccompanied refugee children under 17 if British families or charities promised a £50 guarantee per child, though parents were refused visas.',
      'Allowed just one small suitcase and no money or valuables, Vera’s parents packed slightly larger warm clothes to grow into, a family photo, her porcelain doll, and her signed autograph diary.',
      'Sealed trains carried children across the Dutch border at Bentheim (where Dutch volunteers served warm cocoa) to Hook of Holland, overnight by ferry to Harwich, and on to London Liverpool Street Station.',
    ],
    t3: [
      'Vera’s parents knew she would grow quickly while separated from them and might not have spare money for new clothes in England.',
      'Travelling alone without her parents, a family photograph was the only way Vera could keep Mum, Dad, and Grandmother’s faces close by every day.',
      'Holding a familiar toy brought comfort on frightening two-day train and night ferry journeys far away from home.',
      'Vera’s autograph diary held her parents’ loving handwritten wishes in their own ink, keeping their bond alive for the rest of her life.',
    ],
    t4: [
      'I feel brave trying to keep my promise not to cry as Mum and Dad wave on the Prague platform, clutching my porcelain doll and my signed diary as the train rolls towards England.',
      'I will greet her warmly with a gentle smile, a cosy bed, and a hot meal, using patient gestures and picture words while she learns English slowly in our home.',
    ],
    t5Paras: [
      'The <strong>Kindertransport</strong> of 1938–1939 brought both life-saving safety and deep heartbreak because it rescued nearly <strong>10,000 children</strong> to Britain while forcing them to leave their parents behind. Each refugee needed a British sponsor’s <strong>£50 guarantee</strong> and could pack only one small suitcase.',
      'Nine-year-old <strong>Vera Schaufeld</strong> travelled from Prague through the Netherlands to Harwich and London <strong>Liverpool Street</strong> with her doll and signed diary. Although British foster families kept the children safe from Nazi persecution, many never saw their parents again.',
    ],
    discussion:
      'Class Discussion: If you could pack only one small suitcase like Vera, what single personal object would matter most to you and why?',
  },
  5: {
    t1: [
      'Every Kindertransport child needed a British sponsor and a £50 guarantee before Parliament would grant a travel permit, so printing children’s photographs in local papers persuaded ordinary families to come forward.',
      'Accurate scrapbook records matched each child safely to foster homes in 1939 and later reunited survivors with their hidden rescue story—and each other—in 1988.',
    ],
    t2: [
      'Hearing how thousands of endangered refugee children were trapped in freezing Prague camps without British visas, 29-year-old Nicholas Winton cancelled his Swiss ski holiday and set up a desk at the Hotel Alcron.',
      'Winton and his mother Babette secured £50 British foster guarantees and permits in London while Trevor Chadwick and Doreen Warriner gathered papers in Prague and got 669 children safely onto eight trains before war began.',
      'Winton kept his 1939 scrapbook quietly in his attic for 50 years until his wife Grete found it in 1988, leading to the emotional BBC That’s Life! reunion with grown-up survivors.',
    ],
    t3: [
      'Winton worked his regular London stockbroking job by day and stayed up late typing letters, raising £50 sponsor funds, and chasing Home Office permits at night.',
      'Winton saw himself simply as an ordinary citizen doing what was needed rather than a hero seeking fame or medals.',
      'An "upstander" is someone who notices unfairness or danger to others and chooses to take practical action to help instead of looking away.',
      'Without ordinary British foster parents opening their spare bedrooms and putting up £50 guarantees, British visas could never have been issued for the 669 children.',
    ],
    t4: [
      'I stay focused checking each child’s visa and luggage tag on the crowded Prague platform, comforting weeping parents while armed guards watch every step onto the train.',
      'I keep typing sponsor appeals and Home Office letters late into the night because every extra £50 guarantee means one more child can board the next train out of Prague before war closes the border.',
    ],
    t5Paras: [
      'Ordinary volunteers like Nicholas Winton and Trevor Chadwick rescued 669 children from Prague because they chose to be upstanders when refugee families were trapped in danger. Setting up a rescue desk in Prague’s <strong>Hotel Alcron</strong>, Winton cancelled his ski holiday to build a lifeline back to London.',
      'In Britain, Winton and his mother Babette secured Home Office visas and <strong>£50 guarantees</strong> from foster families, while <strong>Trevor Chadwick</strong> and Doreen Warriner safely boarded children onto <strong>eight trains</strong> in Prague. Their teamwork saved 669 young lives before war stopped the ninth train.',
    ],
    discussion:
      'Class Discussion: Why do we call all the people in this chain—from Winton and Chadwick to the foster parents—upstanders rather than bystanders?',
  },
  6: {
    t1: [
      'Garden Anderson shelters used curved corrugated steel buried under 15 inches of soil to cushion bomb blasts, while deep London Underground platforms placed over 150,000 sleepers far beneath heavy explosives.',
      'Many city families lived in flats or terraces with no back garden, so from 1941 they used indoor Morrison table shelters or Underground stations, keeping spirits up with singing, card games, books, and WVS tea.',
    ],
    t2: [
      'Starting on 7 September 1940 ("Black Saturday"), Hitler bombed London for 57 consecutive nights plus ports and factory cities like Coventry, Liverpool, and Clydebank to try to break British supplies and morale.',
      'Families with gardens buried curved steel Anderson shelters under 15 inches of soil, while households without gardens sheltered indoors beneath strong steel-mesh Morrison table cages.',
      'Over 150,000 Londoners sheltered deep underground on Tube platforms with WVS tea and community songs while above ground ARP wardens, fire watchers, and Auxiliary Firefighters smothered blazing bombs.',
    ],
    t3: [
      'Curved steel distributed blast pressure evenly, and 15 inches of soil absorbed shockwaves and stopped deadly flying shrapnel from piercing the roof.',
      'The strong steel-mesh cage held up falling brick ceilings and heavy upstairs furniture so families sleeping underneath survived even if their house collapsed.',
      'Anderson shelters were sunk three feet into damp earth with no indoor heating, so families needed thick blankets and hot flasks through autumn and winter nights.',
      'Playing quiet card games, knitting, and singing together distracted terrified children from the roar of bombers and anti-aircraft guns outside.',
    ],
    t4: [
      'I can hear the drone of engines and thud of explosions through the damp earth roof, yet huddled under warm blankets singing songs with Mum and Dad helps me feel calmer.',
      'Out in the smoky dark street, sparks and falling masonry are a constant danger as we pump water onto blazing dockland warehouses to stop fires devouring whole streets.',
    ],
    t5Paras: [
      'During the Blitz of 1940–1941, ordinary British families and emergency volunteers protected their communities through practical shelter and brave teamwork. Each evening when the <strong>wailing siren</strong> sounded, families hurried into <strong>Anderson and Morrison shelters</strong> or deep Tube station platforms.',
      'Above ground, <strong>ARP wardens</strong> guided neighbours safely through dark streets while <strong>Auxiliary Firefighters</strong> and rooftop firewatchers risked their lives battling blazing incendiary bombs. Together, ordinary citizens kept cities like London, Coventry, Liverpool, and Belfast standing.',
    ],
    discussion:
      'Class Discussion: Which shelter—Anderson, Morrison, or a Tube station—would you have chosen for your family in 1941, and why?',
  },
  7: {
    t1: [
      'Every shopper had to hand over registered coupons at their local grocer for exact weekly amounts of bacon, butter, and sugar, stopping wealthy buyers from stockpiling scarce food.',
      'Colourful "Dig for Victory" posters showed spades, wheelbarrows, and fresh vegetables as wartime weapons, helping children feel proud that weeding garden plots helped beat the U-boat blockade.',
    ],
    t2: [
      'Because Britain imported over two-thirds of its food by ship, German U-boat submarine attacks on Atlantic convoys forced the country to cut imports and share food fairly.',
      'From January 1940, registered coupon ration books guaranteed everyone equal weekly allowances (like 1 egg and 2oz butter) plus green priority books with extra milk and vitamins for expectant mothers and toddlers.',
      'Growing unrationed potatoes and carrots across 1.4 million "Dig for Victory" allotments, eating far less sugar, and getting free school milk helped wartime children grow taller and healthier.',
    ],
    t3: [
      'Cooks mixed yellow dried egg powder with water for scrambling or baking, and used naturally sweet grated carrots in cakes and puddings instead of scarce sugar and butter.',
      'Potatoes, carrots, cabbages, and swedes were unrationed and grew easily in British soil, turning 1.4 million gardens, allotments, and parks into vital food plots.',
      'Lord Woolton Pie was a meatless wartime pie filled with diced potatoes, carrots, swedes, cauliflower, and oatmeal-thickened vegetable gravy topped with potato pastry.',
      'Example pupil menu: Starter — vegetable broth; Main — Lord Woolton Pie with allotment cabbages; Pudding — steamed carrot pudding with sweet custard.',
    ],
    t4: [
      'I must snip every customer’s registered ration coupons fairly so young parents and elderly neighbours receive the same share of bacon, butter, and tea as wealthier families.',
      'Digging potatoes and carrots from our back allotment lets me stretch our weekly meat and butter rations into filling soups, stews, and Woolton Pie for the children.',
    ],
    t5Paras: [
      'The British government rationed food from January 1940 and asked families to "Dig for Victory" because island Britain relied on <strong>Atlantic convoys</strong> for over 70% of its food. When German <strong>U-boats</strong> sank merchant supply ships, Britain had to cut food imports and share fairly.',
      'Every citizen used a coupon <strong>ration book</strong> limiting weekly eggs, butter, and sugar so nobody starved while rich shoppers hoarded supplies. Meanwhile, 1.4 million allotments grew unrationed vegetables under <strong>Dig for Victory</strong>, helping wartime children grow up surprisingly healthy.',
    ],
    discussion:
      'Class Discussion: Why do historians say that wartime rationing actually made poorer British children healthier than they had been in the 1930s?',
  },
  8: {
    t1: [
      'The paintings and photographs show sturdy dungarees, heavy boots, headscarves, pitchforks, and protective overalls suited to muddy farm fields and noisy factory lathes.',
      'With millions of men serving overseas, Britain would have run short of home-grown food, coal-mine timber, ammunition, and fighter planes without millions of skilled women stepping in.',
    ],
    t2: [
      'With millions of men away in the armed forces leaving acute shortages on farms and in factories, Parliament passed the December 1941 National Service Act calling up unmarried women aged 20–30 for essential war work.',
      'Over 80,000 Women’s Land Army workers milked cows, ploughed fields, and harvested crops, while Lumberjills in the Women’s Timber Corps felled trees to keep coal mines open.',
      '"Canary Girls" risked toxic yellow TNT powder packing shells in munitions factories, uniformed women operated radar screens and naval bases, and 168 ATA female pilots ferried Spitfires and bombers to airfields.',
    ],
    t3: [
      'Land Girls got up around 5:00am in freezing mud to milk cows, plough heavy fields, harvest crops, and catch farm rats.',
      'Lumberjills felled tall pine trees and sawed pit props needed to hold up coal-mine tunnels and build railway sleepers.',
      'Handling yellow TNT explosive powder stained munitions workers’ skin bright yellow ("Canary Girls") and carried constant risks of toxic fumes and factory explosions.',
      'Women in the ATS, WAAF, and WRNS operated anti-aircraft radar, decoded secret messages, and maintained aircraft, while 166 brave ATA female pilots ferried new Spitfires and bombers without radios.',
    ],
    t4: [
      'We wear thick gloves, tie back our hair, and check every fuse carefully around dangerous TNT powder that turns our skin yellow—knowing our shells keep soldiers supplied keeps us proud.',
      'My hands are calloused from muddy tractor wheels and heavy timber saws instead of typewriter keys, yet working outdoors with fellow Land Girls makes me feel stronger and truly independent.',
    ],
    t5Paras: [
      'Women kept Britain fighting during the Second World War by stepping into skilled, essential jobs across farms, forests, factories, and the armed forces. Passed in December 1941, the <strong>1941 National Service Act</strong> called up unmarried women aged 20–30 to fill urgent wartime shortages.',
      'Around 80,000 <strong>Land Girls</strong> produced vital home-grown food, while <strong>Canary Girls</strong> packed artillery shells despite toxic TNT stains. Meanwhile, uniformed women operated <strong>radar and Spitfires</strong>, proving women could master every tough job once reserved for men.',
    ],
    discussion:
      'Class Discussion: Why do you think it felt unfair to many women when they were expected to give up skilled factory and farm jobs after 1945?',
  },
  9: {
    t1: [
      'Spinning rotors and a front plugboard created over 150 million million million possible settings—and German operators changed them every midnight, making pencil-and-paper checking impossible in time.',
      'Alan Turing and Gordon Welchman’s Bombe machine used electrical circuits to test thousands of rotor settings at high speed each morning, cutting out impossible combinations in minutes.',
    ],
    t2: [
      'Enigma’s spinning wired rotors and plugboard created over 158 million million million possible settings that German operators reset every midnight, making pencil-and-paper decoding impossible in time.',
      'Building on earlier Polish mathematics breakthroughs at Station X (Bletchley Park), Alan Turing and Gordon Welchman designed the spinning Bombe machine to test predictable daily clues ("cribs") fast.',
      'Around 7,500 women (mostly Wrens—75% of Station X’s 10,000 staff) ran Bombe machines and kept total silence under the Official Secrets Act for 30 years, sending Ultra clues that helped shorten the war by ~2 years.',
    ],
    t3: [
      'Every key press clicked one rotor forward by one step, changing the electrical path completely so pressing the same letter twice lit up two different coded letters.',
      'Around 75% of Bletchley Park’s 10,000 workers were women—especially Wrens operating clattering Bombe machines, sorting index cards, and translating thousands of messages daily.',
      'If Germany had guessed Britain could read Enigma, German commanders would immediately have changed their cipher machines and cut off Britain’s lifesaving intelligence.',
      'Even after Germany surrendered in 1945, Britain kept Bletchley’s breaking methods top secret during the Cold War, so staff honoured the Official Secrets Act for thirty years.',
    ],
    t4: [
      'Every minute lost after midnight means German U-boats are hunting merchant convoys in the dark Atlantic, so designing a logical electrical machine to rule out wrong settings fast is a race for lives.',
      'Checking spinning Bombe drums all night is deafening and exhausting, and telling Mum I only do "ordinary office filing" is hard—yet knowing we save sailors at sea makes silence worth it.',
    ],
    t5Paras: [
      'Secret codebreakers at Bletchley Park helped shorten the Second World War and save countless lives by cracking the supposedly unbreakable German <strong>Enigma cipher</strong>. Because German operators reset Enigma’s spinning rotors every midnight, human teams needed speed and clever logical shortcuts.',
      'Using <strong>Alan Turing’s Bombe</strong> machine and predictable weather-report clues, thousands of dedicated <strong>Wrens</strong> and mathematicians broke daily enemy orders. Their Ultra intelligence safely guided <strong>Atlantic convoys</strong> around U-boats and helped shorten the European war by at least two years.',
    ],
    discussion:
      'Class Discussion: Why is it so important for historians today to credit the 7,500 women at Bletchley Park alongside famous mathematicians like Alan Turing?',
  },
  10: {
    t1: [
      'Families pulled down blackout curtains, hung red-white-and-blue bunting, carried trestle tables into the streets, lit bonfires, and danced together after Winston Churchill’s 3:00pm broadcast.',
      'Many street parties stood right beside bomb-damaged rubble because whole streets had been hit during the Blitz; neighbours pooled saved sugar, jam, and margarine coupons so every child had party food.',
    ],
    t2: [
      'On 8 May 1945 (VE Day), Winston Churchill broadcast peace in Europe at 3:00pm and neighbours tore down blackout curtains, lit bonfires, and pooled saved coupons for joyful street parties.',
      'Over 450,000 British lives had been lost, fighting against Japan continued until VJ Day (15 August 1945), food rationing lasted until July 1954, and Britain rebuilt homes and launched the free NHS in July 1948.',
      'Every November, families and leaders gather at The Cenotaph in London and local war memorials wearing red poppies and keeping a two-minute silence to honour British and Commonwealth sacrifice.',
    ],
    t3: [
      'Neighbours shared their small saved coupons for sugar, margarine, and jam so streets could bake sponge cakes and cut sandwiches for every child together.',
      'Over 380,000 British service personnel and 67,000 civilians (450,000+ in total) had died in the war, leaving empty chairs at many family dinner tables.',
      'Seeing everyone pull together in wartime convinced Britain to build a fairer peacetime country with council homes, prefab houses, and the free National Health Service (NHS) in 1948.',
      'Wearing red poppies and keeping the two-minute silence at The Cenotaph honours ordinary courage across Britain and the Commonwealth and reminds each generation to protect peace.',
    ],
    t4: [
      'Staying up late under bright glowing streetlamps, waving flags, and eating jam sandwiches around the bonfire without listening for an air raid siren feels like magic!',
      'I smile seeing the children dance under the bunting, yet my eyes fill with quiet tears thinking of loved ones who did not come home and soldiers still fighting far away in Asia.',
    ],
    t5Paras: [
      'VE Day on 8 May 1945 was a day of both joyful celebration and quiet sadness across Britain because six years of European war ended at a terrible human cost. After <strong>Winston Churchill</strong> announced peace at 3:00pm, neighbours threw cheerful <strong>street parties</strong> under bright lights.',
      'Yet alongside relief, grieving families remembered over <strong>450,000 fallen</strong> service members and civilians, while loved ones continued fighting in Asia until <strong>VJ Day</strong> in August 1945. Out of shared sacrifice, Britain rebuilt bombed streets and founded the NHS in 1948.',
    ],
    discussion:
      'Class Discussion: How did the wartime spirit of sharing and teamwork help inspire the creation of the NHS in 1948?',
  },
  11: {
    t1: [
      'The children’s warm smiles and the care worker holding them close show genuine relief, kindness, and trust after years of cruelty in Nazi camps.',
      'After surviving starvation in Nazi camps, newly arrived children could not quite believe food would still be there in the morning; patient staff left extra bread quietly without scolding them.',
    ],
    t2: [
      'Short Stirling bombers had been built to drop bombs during the war; using ten of them in August 1945 to carry 300 orphaned children safely to peace turned weapons of war into lifelines.',
      'Dr Oscar Friedman and art teacher Marie Paneth let the children paint, play football, swim in Lake Windermere, and ride donated red bicycles without forcing painful memories before they felt ready.',
      'Survivors became doctors, teachers, parents, and Olympic weightlifter Sir Ben Helfgott, forming the ’45 Aid Society in 1963 to thank Britain and teach schoolchildren.',
    ],
    t3: [
      'Seeing warm, plentiful breakfasts waiting reliably every morning without guards or hunger slowly convinced the children they were finally safe.',
      'Painting with Marie Paneth gave children a gentle way to express feelings beyond words, while learning English opened doors to school, jobs, and new futures in Britain.',
      'After years trapped behind barbed wire, riding shiny donated bicycles freely along quiet Cumbrian lanes gave the teenagers pure joy, independence, and trust.',
      'Having lost their own families in the Holocaust, the 300 survivors became a lifelong family ("The Boys") and created the ’45 Aid Society to support charities and share oral history.',
    ],
    t4: [
      'Sleeping between clean white sheets with no barbed wire outside, tasting warm breakfast, and pedalling a red bicycle beside quiet Lake Windermere makes me feel free at last.',
      'Patience, warm meals, English lessons, and quiet art sessions let these young survivors rebuild trust at their own pace without ever forcing them to relive painful memories.',
    ],
    t5Paras: [
      'In August 1945, 300 orphaned child survivors began to rebuild their lives by Lake Windermere through patient kindness, community generosity, and friendship. Flown from Prague to Cumbria in <strong>10 RAF Stirling bombers</strong>, the children settled into wooden huts on the <strong>Calgarth Estate</strong>.',
      'Carers like Dr Oscar Friedman and art teacher <strong>Marie Paneth</strong> gave them time to heal with hot breakfasts, football, art, and donated red bicycles. Staying lifelong friends, the survivors founded the <strong>’45 Aid Society</strong> in 1963 to thank Britain and preserve their memories.',
    ],
    discussion:
      'Class Discussion: Why did simple gestures—like leaving extra bread and donating red bicycles—matter just as much as big speeches after 1945?',
  },
};

// 44-Question Master Knowledge Check Answers (1-to-1 matched to pp. 25–26 of pupil_workbook.html)
const KNOWLEDGE_CHECK_ANSWERS = [
  'Sunday 3 September 1939 (at 11:15am).',
  '1 September 1939 (at sunset).',
  '38 million civilian gas masks.',
  'To stop shattered glass flying into sharp splinters if bombs exploded nearby.',
  'Operation Pied Piper.',
  'A brown cardboard luggage label showing their name, school, and destination.',
  'The Billeting Officer.',
  'Any two from: Devon, Cornwall, Wales (or rural counties/countryside villages).',
  'January 1933.',
  'The Nuremberg Laws.',
  'Nazi mobs smashed Jewish shops and homes, burned synagogues, and arrested ~30,000 Jewish men.',
  'Jewish children were banned from attending German state schools.',
  'Nearly 10,000 children (mostly Jewish, under 17).',
  '£50 per child.',
  'Harwich (port in Essex) and London Liverpool Street Station.',
  'Any two from: warm clothes (coat/dresses), a black-and-white family photo, her English porcelain doll, or her signed autograph diary.',
  '669 children.',
  'Trevor Chadwick (alongside Doreen Warriner in Prague).',
  'Nazi Germany invaded Poland on 1 September 1939 and war closed the borders.',
  'In his attic (for 50 years until his wife Grete found it in 1988).',
  'Saturday 7 September 1940 ("Black Saturday").',
  'At least 15 inches of garden soil.',
  'A Morrison shelter.',
  'Any two from: Coventry, Liverpool, Plymouth, Clydebank, Belfast (or Birmingham, Bristol, Hull, Sheffield, Portsmouth).',
  'Britain imported over 70% of its food by sea, and German U-boats torpedoed merchant ships.',
  'January 1940.',
  '1 fresh egg per week.',
  'Dig for Victory.',
  'December 1941.',
  'Around 80,000 Land Girls.',
  'Lumberjills.',
  'Handling yellow TNT explosive powder stained their skin and hair bright yellow.',
  'Bletchley Park (near Milton Keynes, Buckinghamshire).',
  'The Enigma machine.',
  'The Bombe machine.',
  'Around three-quarters (75% — ~7,500 of 10,000 staff), kept silent by the Official Secrets Act.',
  'Tuesday 8 May 1945.',
  'Winston Churchill.',
  '15 August 1945.',
  'NHS opened in 1948 (July 1948); food rationing ended in 1954 (July 1954).',
  '10 RAF Short Stirling bombers.',
  'The Calgarth Estate.',
  'They had survived severe starvation in Nazi camps and feared food might disappear again.',
  'The ’45 Aid Society; author Tom Palmer wrote After the War with survivors.',
];

// Page 27 Part B Chronology Order (exact slot 1..10 order printed on Page 27 -> chronological rank 1..10)
const CHRONOLOGY_ORDER_NUMS = [
  { rank: 8, note: '8 May 1945' },
  { rank: 2, note: 'Sept 1935' },
  { rank: 4, note: 'Sept 1939' },
  { rank: 10, note: 'July 1954' },
  { rank: 1, note: 'Jan 1933' },
  { rank: 9, note: 'Aug 1945' },
  { rank: 6, note: '7 Sept 1940' },
  { rank: 3, note: 'Dec 1938' },
  { rank: 5, note: 'Jan 1940' },
  { rank: 7, note: 'July 1948' },
];

// Programmatic Vocab Match Key matching Page 27 terms 1..14 to printed definitions A..N
const VOCAB_EXPECTED_LETTER = {
  1: 'D', // Blackout
  2: 'K', // ARP Warden
  3: 'A', // Evacuation
  4: 'G', // Billeting Officer
  5: 'C', // Nuremberg Laws
  6: 'B', // Kindertransport
  7: 'L', // Sponsor Guarantee
  8: 'E', // Upstander
  9: 'H', // The Blitz
  10: 'F', // Rationing
  11: 'M', // Land Girls
  12: 'J', // Enigma
  13: 'N', // NHS (1948)
  14: 'I', // Windermere Children
};

// ============================================================================
// STRUCTURED SPINE WORKBOOK MODEL ANSWERS (Copy B — 11 Enquiries)
// Uses exact LESSON_WRITING_CONFIGS Task 1 + Task 2 prompts & connectives
// ============================================================================
const SPINE_KEYS = {
  1: {
    taskAParas: [
      'First, families carried their <strong>gas mask</strong> inside a stiff cardboard box on a string shoulder strap so the delicate rubber face mask, clear eyepiece, and green <strong>filter tin</strong> stayed undamaged and ready for a sudden gas alert.',
      'After dark, people also followed strict <strong>Blackout</strong> rules by hanging heavy curtains, painting <strong>white stripes</strong> on kerbs, and tapping out lights when an ARP warden called—stopping enemy bombers spotting towns from above.',
    ],
    taskBParas: [
      'In September 1939, British families carried gas masks and blacked out windows because Prime Minister <strong>Neville Chamberlain</strong> declared war after Germany invaded Poland, triggering an immediate <strong>air raid siren</strong> alert.',
      'One important reason was memory of poison gas in the First World War, leading officials to issue <strong>38 million gas masks</strong>. Furthermore, over 1.4 million volunteer <strong>ARP wardens</strong> checked dark streets, making the Home Front safer before bombing began.',
    ],
    discussion:
      'Class Discussion: Which September 1939 precaution—carrying gas masks, taping windows, or the Blackout—changed daily family routines the most?',
  },
  2: {
    taskAParas: [
      'The government launched <strong>Operation Pied Piper</strong> on 1 September 1939 because officials feared German <strong>air raids</strong> would bomb crowded cities, moving 1.5 million children, mothers, and teachers onto special <strong>steam trains</strong> bound for countryside <strong>reception areas</strong>.',
      'Each evacuee wore a brown cardboard <strong>luggage label</strong> tied to their coat showing their name, school, and town so teachers and station helpers could keep groups together and prevent young children getting lost.',
    ],
    taskBParas: [
      'For many evacuated children, leaving home was exciting yet unsettling. On the one hand, some felt anxious waiting in a crowded <strong>village hall</strong> to be picked by a <strong>Billeting Officer</strong> and meeting an unfamiliar <strong>host family</strong>.',
      'On the other hand, others enjoyed fresh country air, animals on <strong>countryside farms</strong>, and warm kindness from hosts. Overall, evacuees experienced very different childhoods depending on where they were placed.',
    ],
    discussion:
      'Class Discussion: Why do historians find letters and diaries from evacuees so useful alongside official government posters?',
  },
  3: {
    taskAParas: [
      'Before 1933, Jewish families lived as equal citizens and children shared classrooms, parks, and <strong>sports clubs</strong>—even carrying a colourful <strong>Schultüte</strong> on their first day of school.',
      'However, after 1933 Nazi <strong>exclusion signs</strong> shut children out of pools and parks. By 1935 and 1938, the <strong>Nuremberg Laws</strong> stripped citizenship and Jewish children were expelled from ordinary <strong>state schools</strong>.',
    ],
    taskBParas: [
      'Step by step after 1933, the Nazi government stole Jewish children’s everyday <strong>Civil Rights</strong>. First, unfair rules encouraged <strong>discrimination</strong> in clubs, shops, and playgrounds.',
      'Worse still, in <strong>November 1938</strong> violent Kristallnacht attacks burned synagogues and banned Jewish pupils from school altogether, showing how systematic <strong>persecution</strong> forced desperate parents to seek safety abroad.',
    ],
    discussion:
      'Class Discussion: Why did Nazi persecution happen step by step over five years rather than all on a single day?',
  },
  4: {
    taskAParas: [
      'After November 1938, Kindertransport refugees could pack only <strong>one small suitcase</strong> and ten Reichsmarks, so parents packed warm clothes alongside treasured photos or diaries to remember home.',
      'Children travelled by train across Germany into the Netherlands, boarded the overnight ferry from the <strong>Hook of Holland</strong> to <strong>Harwich</strong>, and reached <strong>London Liverpool Street</strong> where a <strong>£50 sponsor</strong> guaranteed their care.',
    ],
    taskBParas: [
      'Between December 1938 and August 1939, the <strong>Kindertransport</strong> rescued nearly <strong>10,000 children</strong> like nine-year-old <strong>Vera Löwyová</strong> to safety with British <strong>foster families</strong>.',
      'Although every young <strong>refugee</strong> escaped Nazi camps by crossing to Britain, parents were barred from travelling too, leaving children separated from their families and often speaking no English on arrival.',
    ],
    discussion:
      'Class Discussion: How did ordinary British sponsors and foster families make the Kindertransport possible?',
  },
  5: {
    taskAParas: [
      'In December 1938, London stockbroker Nicholas Winton cancelled his ski holiday to visit Prague refugees, setting up an office in the <strong>Hotel Alcron</strong> to compile rescue lists.',
      'Back in London, Winton secured Home Office permits, <strong>£50 guarantees</strong>, and British <strong>foster homes</strong>, while in Prague <strong>Trevor Chadwick</strong> and Doreen Warriner put 669 children safely onto <strong>eight trains</strong>.',
    ],
    taskBParas: [
      'Ordinary volunteers proved that choosing to be an <strong>upstander</strong> instead of standing by could save <strong>669 children</strong> from occupied Prague before war shut the borders.',
      '<strong>Nicholas Winton</strong> and <strong>Doreen Warriner</strong> never boasted about their wartime work; only when Winton’s wife found his <strong>1939 scrapbook</strong> in their attic in 1988 did survivors learn who had saved them.',
    ],
    discussion:
      'Class Discussion: Why did Nicholas Winton wait fifty years before anyone outside his family knew about the Prague scrapbook?',
  },
  6: {
    taskAParas: [
      'Families with gardens built curved corrugated-steel <strong>Anderson shelters</strong> buried under <strong>15 inches of soil</strong> to absorb bomb blasts and stop flying shrapnel.',
      'Indoors, families without gardens sheltered beneath steel-mesh <strong>Morrison shelters</strong> that doubled as dining tables, while up to 177,000 Londoners slept deep underground on <strong>Tube platforms</strong>.',
    ],
    taskBParas: [
      'During <strong>The Blitz</strong> of 1940–1941, British families protected themselves inside garden, indoor, and Underground <strong>air raid shelters</strong> during 57 consecutive nights of bombing on London and raids on ports like Coventry and Liverpool.',
      'Above ground, brave <strong>ARP wardens</strong>, rooftop firewatchers, and <strong>Auxiliary Firefighters</strong> tackled glowing <strong>incendiary bombs</strong> through the dark to save homes, docks, and landmarks like St Paul’s Cathedral.',
    ],
    discussion:
      'Class Discussion: What qualities did volunteers like firewatchers and WVS canteen helpers need night after night during the Blitz?',
  },
  7: {
    taskAParas: [
      'Before the war, island Britain imported over 70% of its food on <strong>merchant ships</strong>. When <strong>Atlantic U-boats</strong> began torpedoing convoys, Britain faced dangerous food shortages.',
      'In <strong>January 1940</strong>, the Ministry of Food introduced <strong>ration coupons</strong> so wealthy shoppers could not hoard scarce bacon, butter, and sugar, guaranteeing <strong>fair shares</strong> for every household.',
    ],
    taskBParas: [
      'Britain kept everyone fed in two ways during the war. First, the coupon <strong>ration book</strong> limited adults to <strong>1 fresh egg a week</strong> and small allowances of butter and meat while giving extra milk to toddlers.',
      'Second, <strong>Dig for Victory</strong> turned <strong>1.4 million allotments</strong> into vegetable plots growing unrationed potatoes and carrots for dishes like <strong>Lord Woolton Pie</strong>, helping wartime children grow up healthier.',
    ],
    discussion:
      'Class Discussion: Why was "fair shares" such an important slogan for keeping British morale strong during rationing?',
  },
  8: {
    taskAParas: [
      'Across the countryside, <strong>80,000 Land Girls</strong> milked cows, ploughed muddy fields, and harvested vital crops. In British forests, <strong>Lumberjills</strong> felled tall pine trees for coal-mine pit props and railway sleepers.',
      'Inside dangerous munitions factories, <strong>Canary Girls</strong> packed explosive <strong>artillery shells</strong> despite TNT dust staining their hands and faces <strong>yellow</strong>.',
    ],
    taskBParas: [
      'From December 1941 onwards, the <strong>1941 National Service Act</strong> introduced <strong>conscription</strong> for unmarried women aged 20–30, bringing millions into farms and <strong>munitions</strong> work.',
      'Furthermore, women in uniform served in the <strong>ATS & WAAF</strong> operating radar and anti-aircraft plotters, while <strong>ATA Spitfire pilots</strong> ferried brand-new fighter planes from factories to airfields without radios.',
    ],
    discussion:
      'Class Discussion: How did wartime jobs change what people across Britain believed women were capable of achieving?',
  },
  9: {
    taskAParas: [
      'The German Enigma machine scrambled messages using spinning <strong>Enigma rotors</strong> and <strong>plugboard wires</strong>, creating millions of combinations before a <strong>midnight reset</strong> changed the code again.',
      'To beat the clock, <strong>Alan Turing</strong> and Gordon Welchman built the electrical <strong>Bombe machine</strong> to test rotor settings at speed and find daily keys in minutes.',
    ],
    taskBParas: [
      'Secret work at <strong>Bletchley Park</strong>—known as <strong>Station X</strong>—helped shorten the European war by at least two years. Over 7,500 <strong>WRNS ("Wrens")</strong> operated Bombe machines and sorted signals under the <strong>Official Secrets Act</strong>.',
      'By reading decoded German U-boat messages, the Royal Navy steered vulnerable <strong>Atlantic convoys</strong> safely past submarine packs, saving sailors’ lives and protecting Britain’s food.',
    ],
    discussion:
      'Class Discussion: Why was keeping Bletchley Park a complete secret until the 1970s just as important as cracking the Enigma code?',
  },
  10: {
    taskAParas: [
      'On <strong>8 May 1945</strong>, families pulled down blackout curtains and cheered <strong>Winston Churchill</strong> on BBC radio, pooling <strong>shared coupons</strong> for sugar and jam so neighbours could hold joyful street parties.',
      'After the war, Britain rebuilt bombed streets with <strong>prefab homes</strong> and launched the free <strong>National Health Service (1948)</strong> while food rationing lasted until 1954.',
    ],
    taskBParas: [
      '<strong>VE Day</strong> brought huge relief because six years of bombing and blackout in Europe were over, sparked by joyful <strong>street parties</strong> and bonfires.',
      'Yet amid the bunting and music, <strong>empty chairs</strong> reminded families of over 450,000 dead and fighting continued in the <strong>Far East (VJ Day)</strong> until August 1945. Today, gathering at <strong>The Cenotaph & poppies</strong> keeps that remembrance alive.',
    ],
    discussion:
      'Class Discussion: Why does "laughter through tears" describe VE Day better than simple celebration alone?',
  },
  11: {
    taskAParas: [
      'In August 1945, ten <strong>RAF Stirling bombers</strong> flew 300 orphaned child survivors from Prague to Cumbria, bringing them to wooden huts at the <strong>Calgarth Estate</strong> beside Lake Windermere.',
      'Staff showed patience when traumatised children hid <strong>bread crusts</strong> under pillows; <strong>Dr Oscar Friedman</strong> and <strong>Marie Paneth</strong> gently offered hot breakfasts, art, and calm care without rushing painful talk.',
    ],
    taskBParas: [
      'By Lake Windermere, the <strong>Windermere Children</strong> slowly regained trust through warm meals, football matches, <strong>English lessons</strong>, and <strong>donated bicycles</strong> ridden along quiet country lanes.',
      'Decades later, survivors like Sir Ben Helfgott formed the <strong>’45 Aid Society</strong> in 1963 to thank Britain and preserve their <strong>oral history</strong> memories for schoolchildren.',
    ],
    discussion:
      'Class Discussion: How do the Windermere Children show the difference ordinary community kindness can make to refugees?',
  },
};

// ============================================================================
// HTML WRAPPER (shared clean aesthetic, well-spaced paragraph cards)
// ============================================================================
function wrapMarkSchemeHtml(docTitle, subtitle, accentHex, accentLightHex, accentBorderHex, innerBodyHtml) {
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${esc(docTitle)}</title>
  <style>
    @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;600;700;800&display=swap');
    * { box-sizing: border-box; font-family: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif; }
    body { margin: 0 auto; padding: 22px; background: #f8fafc; color: #0f172a; max-width: 940px; }
    .banner { background: linear-gradient(135deg, ${accentHex} 0%, #1e293b 100%); color: #ffffff; padding: 20px 24px; border-radius: 10px; margin-bottom: 18px; }
    .q-card { background: #ffffff; border: 1.5px solid #cbd5e1; border-radius: 8px; padding: 16px 18px; margin-bottom: 16px; }
    .page-pill-row { display: flex; justify-content: space-between; align-items: center; gap: 8px; flex-wrap: wrap; margin-bottom: 8px; }
    .page-pill { background: #0f172a; color: #ffffff; font-size: 0.72rem; font-weight: 800; text-transform: uppercase; letter-spacing: 0.04em; padding: 3px 9px; border-radius: 4px; }
    .spec-pill { background: #f1f5f9; color: #334155; border: 1px solid #cbd5e1; font-size: 0.72rem; font-weight: 700; padding: 2px 8px; border-radius: 4px; }
    .q-title { font-weight: 800; font-size: 1.08rem; color: #0f172a; margin-bottom: 5px; }
    .sub-q-block { border-top: 1px solid #e2e8f0; padding-top: 10px; margin-top: 10px; }
    .sub-q-header { display: flex; justify-content: space-between; align-items: center; font-size: 0.80rem; font-weight: 800; color: ${accentHex}; text-transform: uppercase; margin-bottom: 4px; gap: 8px; flex-wrap: wrap; }
    .tariff-chip { background: ${accentLightHex}; color: ${accentHex}; border: 1px solid ${accentBorderHex}; padding: 1px 7px; border-radius: 4px; font-size: 0.71rem; font-weight: 700; text-transform: none; }
    .stem-line { font-weight: 700; font-size: 0.90rem; color: #0f172a; margin-bottom: 7px; line-height: 1.40; }
    .clue-box { background: #fffbeb; border-left: 4px solid #b45309; padding: 8px 11px; border-radius: 4px; font-size: 0.80rem; line-height: 1.46; margin-bottom: 8px; color: #1e293b; }
    .disc-box { background: #f0fdf4; border-left: 4px solid #047857; padding: 7px 11px; border-radius: 4px; font-size: 0.80rem; line-height: 1.45; margin-top: 8px; color: #064e3b; }
    .model-box { background: #f8fafc; border: 1px solid #cbd5e1; padding: 12px 14px; border-radius: 7px; font-size: 0.86rem; line-height: 1.58; color: #0f172a; }
    .wagoll-label { font-size: 0.75rem; font-weight: 800; text-transform: uppercase; color: ${accentHex}; margin-bottom: 8px; padding-bottom: 5px; border-bottom: 1px solid #e2e8f0; letter-spacing: 0.03em; }
    .wagoll-para { background: #ffffff; border: 1px solid #e2e8f0; border-left: 3.5px solid ${accentHex}; border-radius: 5px; padding: 8px 11px; margin: 0 0 9px 0; break-inside: avoid; page-break-inside: avoid; }
    .wagoll-para:last-child { margin-bottom: 0; }
    .wagoll-para-tag { font-size: 0.68rem; font-weight: 800; text-transform: uppercase; letter-spacing: 0.04em; color: ${accentHex}; margin-bottom: 4px; }
    .wagoll-para p, .wagoll-single-p { margin: 0; line-height: 1.58; }
    .level-table { width: 100%; border-collapse: collapse; margin-top: 6px; font-size: 0.79rem; line-height: 1.42; }
    .level-table th, .level-table td { border: 1px solid #cbd5e1; padding: 6px 8px; text-align: left; vertical-align: top; }
    .level-table th { background: #f1f5f9; color: #0f172a; font-weight: 800; }
    .print-btn { background: ${accentHex}; color: #ffffff; border: none; padding: 8px 16px; border-radius: 6px; cursor: pointer; font-weight: 700; font-size: 0.85rem; }
    @page { size: A4 portrait; margin: 11mm; }
    @media print {
      .no-print { display: none !important; }
      body { padding: 0; background: #ffffff; max-width: none; }
      .banner, .clue-box, .disc-box, .wagoll-para, tr { break-inside: avoid; page-break-inside: avoid; }
      .sub-q-header, .stem-line { break-after: avoid; page-break-after: avoid; }
    }
  </style>
</head>
<body>
  <div class="no-print" style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 14px;">
    <a href="/?unit=ks2_ww2&view=lessons" style="color: ${accentHex}; text-decoration: none; font-weight: 700; font-size: 0.9rem;">&larr; Back to KS2 World War II Hub</a>
    <button class="print-btn" onclick="window.print()">Print Teacher Copy &amp; Answer Key</button>
  </div>
  ${innerBodyHtml}
  <footer style="margin-top: 22px; padding-top: 10px; border-top: 1px solid #cbd5e1; font-size: 0.73rem; color: #64748b; text-align: center; line-height: 1.5;">
    HistoryStep &bull; ${esc(subtitle)} &bull; Independent Primary Curriculum Resource
  </footer>
</body>
</html>`;
}

// ============================================================================
// BUILDER A: ILLUSTRATED MISSION WORKBOOK TEACHER COPY
// ============================================================================
function buildIllustratedTeacherHtml() {
  const parsed = parseIllustratedWorkbook();

  let body = `
    <div class="banner">
      <div style="font-size: 0.78rem; text-transform: uppercase; letter-spacing: 0.08em; color: #fde68a; font-weight: 800;">
        HistoryStep &bull; Page-Matched KS2 Teacher Copy &amp; WAGOLLs
      </div>
      <h1 style="margin: 5px 0 4px 0; font-size: 1.40rem;">
        KS2 World War II &amp; The Home Front — Illustrated Mission Workbook Teacher Copy
      </h1>
      <div style="font-size: 0.88rem; color: #f8fafc;">
        Matches the 28-Page Illustrated Pupil Workbook Page-for-Page (Missions 01–11 pp. 3–24 &bull; 44-Q Check pp. 25–26 &bull; Vocab/Chronology p. 27)
      </div>
    </div>

    <div class="q-card" style="padding: 12px 18px;">
      <div class="page-pill-row">
        <span class="page-pill" style="background: #334155;">Printed Pages 1–2 &amp; 28 &bull; Teacher Overview</span>
        <span class="spec-pill">Years 5 &amp; 6 &bull; 11 Chronological Enquiries (1933–1945)</span>
      </div>
      <div style="font-size: 0.84rem; line-height: 1.52; color: #334155;">
        <strong>How to Use This Teacher Copy:</strong> Each Mission below matches the pupil booklet facing pages (e.g. pp. 3–4 for Mission 01). Task 5 Mission Challenges are formatted into <strong>two clearly spaced Year 5/6 model paragraphs</strong> incorporating the printed Starter and Word Bank for live modelling or visualiser feedback.
      </div>
    </div>`;

  for (const m of parsed.missions) {
    const key = ILLUSTRATED_KEYS[m.mNum];
    if (!key) throw new Error(`Missing ILLUSTRATED_KEYS for Mission ${m.mNum}`);

    const t1Rows = m.t1Qs
      .map(
        (q, i) => `
        <tr>
          <td style="width: 36px; font-weight: 800;">Q${i + 1}</td>
          <td style="width: 40%; font-weight: 600;">${esc(q)}</td>
          <td>${esc(key.t1[i] || '')}</td>
        </tr>`,
      )
      .join('\n');

    const t2Rows = m.t2Steps
      .map(
        (st, i) => `
        <tr>
          <td style="width: 120px; font-weight: 800;">${esc(st.badge)}<div style="font-weight: 600; color: #475569;">${esc(st.title)}</div></td>
          <td style="width: 34%; font-weight: 600;">${esc(st.prompt)}</td>
          <td>${esc(key.t2[i] || '')}</td>
        </tr>`,
      )
      .join('\n');

    const cipherBanner =
      m.mNum === 9
        ? `<div class="clue-box"><strong>Task 3 Cipher Challenge Key (+1 Shift: B=A, C=B):</strong> Code <code>I V U &nbsp; F J H I U</code> &rarr; Decoded: <strong>H U T &nbsp; E I G H T</strong> (Alan Turing’s wooden office at Bletchley Park!)</div>`
        : '';

    const t3Rows = m.t3Rows
      .map(
        (r, i) => `
        <tr>
          <td style="width: 28%; font-weight: 700;">${esc(r.title)}</td>
          <td style="width: 30%; font-weight: 600;">${esc(r.prompt)}</td>
          <td>${sanitizeInlineModelHtml(key.t3[i] || '')}</td>
        </tr>`,
      )
      .join('\n');

    const t4Rows = m.t4Heads
      .map(
        (h, i) => `
        <tr>
          <td style="width: 26%; font-weight: 700;">Viewpoint ${i + 1}: ${esc(h.name)}</td>
          <td style="width: 30%; font-weight: 600;">${esc(h.prompt)}</td>
          <td><em>&ldquo;${esc(key.t4[i] || '')}&rdquo;</em></td>
        </tr>`,
      )
      .join('\n');

    body += `
    <div class="q-card">
      <div class="page-pill-row">
        <span class="page-pill">Printed Workbook pp. ${m.pLeft}–${m.pRight}</span>
        <span class="spec-pill">Mission ${String(m.mNum).padStart(2, '0')} of 11 &bull; Illustrated Edition</span>
      </div>
      <div class="q-title">Mission ${String(m.mNum).padStart(2, '0')}: ${esc(m.title)}</div>
      <div style="font-size: 0.85rem; color: #334155; margin-bottom: 10px;">
        <strong>Enquiry Question (Page ${m.pLeft}):</strong> ${esc(m.eq)}
      </div>

      <div class="sub-q-block" style="margin-top: 0;">
        <div class="sub-q-header">
          <span>Page ${m.pLeft} &bull; ${esc(m.t1Head)} &amp; ${esc(m.t2Head)}</span>
          <span class="tariff-chip">Source &amp; Chronology Key</span>
        </div>
        <table class="level-table" style="margin-bottom: 8px;">
          <thead><tr><th>Item</th><th>Printed Question</th><th>Expected Pupil Answer</th></tr></thead>
          <tbody>${t1Rows}</tbody>
        </table>
        <table class="level-table">
          <thead><tr><th>Timeline Step</th><th>Printed Prompt</th><th>Expected Pupil Explanation</th></tr></thead>
          <tbody>${t2Rows}</tbody>
        </table>
      </div>

      <div class="sub-q-block">
        <div class="sub-q-header">
          <span>Page ${m.pRight} &bull; ${esc(m.t3Head)}</span>
          <span class="tariff-chip">Visual Investigation Key</span>
        </div>
        ${cipherBanner}
        <table class="level-table">
          <thead><tr><th>Investigation Focus</th><th>Printed Prompt</th><th>Expected Pupil Answer</th></tr></thead>
          <tbody>${t3Rows}</tbody>
        </table>
      </div>

      <div class="sub-q-block">
        <div class="sub-q-header">
          <span>Page ${m.pRight} &bull; Task 4: Thinking Heads (Two Viewpoints)</span>
          <span class="tariff-chip">Historical Perspectives</span>
        </div>
        <table class="level-table">
          <thead><tr><th>Historical Role</th><th>Printed Prompt</th><th>Model Viewpoint Response</th></tr></thead>
          <tbody>${t4Rows}</tbody>
        </table>
      </div>

      <div class="sub-q-block">
        <div class="sub-q-header">
          <span>Page ${m.pRight} &bull; Task 5: Historian Mission Challenge</span>
          <span class="tariff-chip">2-Paragraph KS2 WAGOLL</span>
        </div>
        <div class="stem-line">${esc(m.t5Q)}</div>
        <div style="font-size: 0.79rem; color: #475569; margin-bottom: 7px;"><strong>Printed Scaffold:</strong> ${esc(m.t5Scaffold)}</div>
        <div class="model-box">
          <div class="wagoll-label">Expected / Greater Depth Model Answer (2 Paragraphs):</div>
          ${renderParagraphCards(key.t5Paras, [
            'Paragraph 1 — Historical Context & Starter',
            'Paragraph 2 — Evidence, Impact & Word Bank Link',
          ])}
        </div>
        <div class="disc-box"><strong>${esc(key.discussion.split(':')[0])}:</strong>${esc(key.discussion.split(':').slice(1).join(':'))}</div>
      </div>
    </div>`;
  }

  // Pages 25–26: 44-Question Master Knowledge Check Key
  const kcRows = parsed.kcQuestions
    .map((qText, idx) => {
      const qNum = idx + 1;
      const ans = KNOWLEDGE_CHECK_ANSWERS[idx] || '';
      const pageNum = qNum <= 24 ? 25 : 26;
      return `
        <tr>
          <td style="width: 58px; font-weight: 800; white-space: nowrap;">p.${pageNum} #${qNum}</td>
          <td style="width: 50%; font-weight: 600;">${esc(qText.replace(/^\d+\.\s*/, ''))}</td>
          <td><strong>${esc(ans)}</strong></td>
        </tr>`;
    })
    .join('\n');

  body += `
    <div class="q-card" style="border-color: #1d4ed8;">
      <div class="page-pill-row">
        <span class="page-pill" style="background: #1d4ed8;">Printed Workbook Pages 25–26 &bull; Master Knowledge Check Key</span>
        <span class="spec-pill">44 Quick-Mark Questions (Missions 01–11)</span>
      </div>
      <div class="q-title">Pages 25–26 Answer Key &bull; Questions 1 to 44</div>
      <table class="level-table">
        <thead><tr><th>Ref</th><th>Printed Question</th><th>Verified Answer</th></tr></thead>
        <tbody>${kcRows}</tbody>
      </table>
    </div>`;

  // Page 27: Vocab Match & Chronology Order Key
  const defByLetter = Object.fromEntries(parsed.vocabRows.map((r) => [r.letter, r.def]));
  const vocabRowsHtml = parsed.vocabRows
    .map((r) => {
      const correctLetter = VOCAB_EXPECTED_LETTER[r.num];
      const matchedDef = defByLetter[correctLetter] || '';
      return `
        <tr>
          <td style="width: 24%; font-weight: 700;">${r.num}. ${esc(r.term)}</td>
          <td style="width: 66px; text-align: center; font-weight: 800; color: #92400e;">${correctLetter}</td>
          <td>${esc(matchedDef)}</td>
        </tr>`;
    })
    .join('\n');

  const chronoRowsHtml = parsed.chronoItems
    .map((c, idx) => {
      const ans = CHRONOLOGY_ORDER_NUMS[idx];
      return `
        <tr>
          <td style="width: 64px; text-align: center; font-weight: 800; color: #1d4ed8;">#${ans.rank}</td>
          <td style="font-weight: 700; width: 34%;">${esc(c.title)}</td>
          <td>${esc(c.detail)}</td>
        </tr>`;
    })
    .join('\n');

  body += `
    <div class="q-card" style="border-color: #047857;">
      <div class="page-pill-row">
        <span class="page-pill" style="background: #047857;">Printed Workbook Page 27 &bull; Vocabulary &amp; Chronology Key</span>
        <span class="spec-pill">Part A (14 Terms) &bull; Part B (1933–1954 Order)</span>
      </div>
      <div class="q-title">Page 27 Part A &bull; Historical Vocabulary Match Key (A–N)</div>
      <table class="level-table" style="margin-bottom: 14px;">
        <thead><tr><th>Term</th><th>Match</th><th>Correct Definition</th></tr></thead>
        <tbody>${vocabRowsHtml}</tbody>
      </table>
      <div class="q-title">Page 27 Part B &bull; Chronology Order Key (In Exact Printed Grid Order)</div>
      <table class="level-table">
        <thead><tr><th>Order (1–10)</th><th>Printed Event</th><th>Full Printed Card &amp; Date</th></tr></thead>
        <tbody>${chronoRowsHtml}</tbody>
      </table>
    </div>`;

  return wrapMarkSchemeHtml(
    'Teacher Copy — KS2 World War II Illustrated Mission Workbook (28p)',
    'KS2 World War II Illustrated Workbook Teacher Copy',
    '#b45309',
    '#fffbeb',
    '#fde68a',
    body,
  );
}

// ============================================================================
// BUILDER B: STRUCTURED SPINE WORKBOOK TEACHER COPY
// ============================================================================
function buildSpineTeacherHtml() {
  const lessons = UNIT_DATA.lessons || [];
  if (lessons.length !== 11 || LESSON_WRITING_CONFIGS.length !== 11) {
    throw new Error(`Expected 11 KS2 WWII lessons & writing configs`);
  }

  let body = `
    <div class="banner">
      <div style="font-size: 0.78rem; text-transform: uppercase; letter-spacing: 0.08em; color: #bae6fd; font-weight: 800;">
        HistoryStep &bull; Page-Matched KS2 Teacher Copy &amp; WAGOLLs
      </div>
      <h1 style="margin: 5px 0 4px 0; font-size: 1.40rem;">
        KS2 World War II &amp; The Home Front — Structured Spine Workbook Teacher Copy
      </h1>
      <div style="font-size: 0.88rem; color: #f8fafc;">
        Matches the 28-Page B&amp;W Structured Spine Workbook Page-for-Page (Enquiries 1–6 pp. 2–13 &bull; Centrefold pp. 14–15 &bull; Enquiries 7–11 pp. 16–25 &bull; Assessment p. 28) &bull; Also Answers All 33 Pause &amp; Check &amp; Big Questions in the 28-Page Illustrated Textbook (pp. 2–23)
      </div>
    </div>

    <div class="q-card" style="padding: 12px 18px;">
      <div class="page-pill-row">
        <span class="page-pill" style="background: #334155;">Printed Cover (p.1) &amp; Exercise Notes Spread (pp. 26–27)</span>
        <span class="spec-pill">KS3-Bridge Spine Edition &bull; 3-Stage Spine + Tasks 1–2</span>
      </div>
      <div style="font-size: 0.84rem; line-height: 1.52; color: #334155;">
        <strong>How to Use This Teacher Copy:</strong> Left-page tables match the <strong>3-Stage Spotlight Spine</strong> AND every <strong>Pause &amp; Check</strong> question in the <strong>28-Page Illustrated Classroom Textbook (pp. 2–23)</strong> verbatim. Right-page WAGOLLs split Task 1 and Task 2 into <strong>two clearly spaced paragraphs</strong> using the exact printed connectives and key terms.
      </div>
    </div>`;

  // Render Enquiries 1..6 (pp.2-13), then Centrefold (pp.14-15), then Enquiries 7..11 (pp.16-25)
  const renderEnquiryCard = (idx) => {
    const lesson = lessons[idx];
    const wCfg = LESSON_WRITING_CONFIGS[idx];
    const key = SPINE_KEYS[wCfg.lessonNum];
    const versoPage = idx < 6 ? 2 + idx * 2 : 16 + (idx - 6) * 2;
    const rectoPage = versoPage + 1;
    const tbLeft = 2 + idx * 2;
    const tbRight = tbLeft + 1;
    const eq = lesson.enquiry_question || lesson.inquiry_question || '';
    const subTitle = (lesson.title || '').replace(/^Enquiry\s+\d+:\s*/i, '').trim();

    const stageCribArr = (STAGE_ANSWERS_JSON.lessons && STAGE_ANSWERS_JSON.lessons[lesson.id]) || [];
    const wbStages = lesson.workbook_stages || [];
    const spineRows = [0, 1, 2]
      .map((sIdx) => {
        const wbs = wbStages[sIdx] || {};
        const cribObj = stageCribArr[sIdx] || {};
        const bullets = (cribObj.passage || []).map((p) => `<li>${esc(p.bullet)}</li>`).join('');
        const qText = wbs.questionHeading || wbs.question || wbs.title || '';
        const dateBadge = wbs.date || wbs.theme || '';
        return `
          <tr>
            <td style="width: 112px; font-weight: 800;">Stage ${sIdx + 1}<div style="font-size: 0.72rem; color: #475569; font-weight: 600;">${esc(stripTags(dateBadge))}</div></td>
            <td style="width: 34%; font-weight: 700;">${esc(stripTags(qText))}</td>
            <td><ul style="margin: 0; padding-left: 16px;">${bullets}</ul></td>
          </tr>`;
      })
      .join('\n');

    return `
    <div class="q-card">
      <div class="page-pill-row">
        <span class="page-pill">Workbook pp. ${versoPage}–${rectoPage} &bull; Illustrated Textbook pp. ${tbLeft}–${tbRight}</span>
        <span class="spec-pill">Enquiry ${wCfg.lessonNum} of 11 &bull; Structured Spine Edition</span>
      </div>
      <div class="q-title">Enquiry ${wCfg.lessonNum}: ${esc(subTitle)}</div>
      <div style="font-size: 0.85rem; color: #334155; margin-bottom: 10px;">
        <strong>Big Enquiry Question (Pages ${versoPage}–${rectoPage}):</strong> ${esc(eq)}
      </div>

      <div class="sub-q-block" style="margin-top: 0;">
        <div class="sub-q-header">
          <span>Workbook p. ${versoPage} &bull; Textbook pp. ${tbLeft}–${tbRight} Pause &amp; Check &amp; 3-Stage Crib Sheet</span>
          <span class="tariff-chip">1-to-1 Stage Notes Key</span>
        </div>
        <table class="level-table">
          <thead><tr><th>Stage</th><th>Printed Stage Question</th><th>Expected Pupil Notes &amp; Facts</th></tr></thead>
          <tbody>${spineRows}</tbody>
        </table>
      </div>

      <div class="sub-q-block">
        <div class="sub-q-header">
          <span>Page ${rectoPage} &bull; ${esc(wCfg.taskA.heading)}</span>
          <span class="tariff-chip">${esc(wCfg.taskA.badge)}</span>
        </div>
        <div class="stem-line">${esc(wCfg.taskA.question)}</div>
        <div style="font-size: 0.78rem; color: #475569; margin-bottom: 7px;">
          <strong>Connectives:</strong> ${esc(stripTags(wCfg.taskA.connectives))} &nbsp;&bull;&nbsp; <strong>Key Terms:</strong> ${esc(stripTags(wCfg.taskA.keyTerms))}
        </div>
        <div class="model-box">
          <div class="wagoll-label">Model Response (2 Structured Paragraphs):</div>
          ${renderParagraphCards(key.taskAParas, [
            'Paragraph 1 — First Reason / Mechanism',
            'Paragraph 2 — Second Point / Consequence',
          ])}
        </div>
      </div>

      <div class="sub-q-block">
        <div class="sub-q-header">
          <span>Page ${rectoPage} &bull; Task 2: Answer Today&rsquo;s Big Enquiry Question</span>
          <span class="tariff-chip">${esc(wCfg.taskB.badge)}</span>
        </div>
        <div class="stem-line">${esc(eq)}</div>
        <div style="font-size: 0.78rem; color: #475569; margin-bottom: 7px;">
          <strong>Connectives:</strong> ${esc(stripTags(wCfg.taskB.connectives))} &nbsp;&bull;&nbsp; <strong>Key Terms:</strong> ${esc(stripTags(wCfg.taskB.keyTerms))}
        </div>
        <div class="model-box">
          <div class="wagoll-label">Expected / Greater Depth WAGOLL (2 Structured Paragraphs):</div>
          ${renderParagraphCards(key.taskBParas, [
            'Paragraph 1 — Core Cause & Evidence',
            'Paragraph 2 — Impact & Deeper Judgement',
          ])}
        </div>
        <div class="disc-box"><strong>${esc(key.discussion.split(':')[0])}:</strong>${esc(key.discussion.split(':').slice(1).join(':'))}</div>
      </div>
    </div>`;
  };

  for (let i = 0; i < 6; i++) {
    body += renderEnquiryCard(i);
  }

  // Centrefold Pages 14–15 Mind-Map Teacher Key
  const centrefoldRows = LESSON_WRITING_CONFIGS.map((wCfg, idx) => {
    const lesson = lessons[idx];
    const eq = lesson.enquiry_question || lesson.inquiry_question || '';
    const cribArr = (STAGE_ANSWERS_JSON.lessons && STAGE_ANSWERS_JSON.lessons[lesson.id]) || [];
    const anchorFact = cribArr[0]?.passage?.[0]?.bullet || '';
    const pageTag = idx < 6 ? 'p.14' : 'p.15';
    return `
      <tr>
        <td style="width: 72px; font-weight: 800; white-space: nowrap;">${pageTag} #${wCfg.lessonNum}</td>
        <td style="width: 30%; font-weight: 700;">${esc(wCfg.mindMapNode.replace(/\s*\(Page \d+\)/i, ''))}</td>
        <td style="width: 34%; font-size: 0.77rem;">${esc(eq)}</td>
        <td>${esc(anchorFact)}</td>
      </tr>`;
  }).join('\n');

  body += `
    <div class="q-card" style="border-color: #0284c7;">
      <div class="page-pill-row">
        <span class="page-pill" style="background: #0284c7;">Printed Workbook Pages 14–15 &bull; Centrefold Mind-Map Teacher Key</span>
        <span class="spec-pill">11-Node Chronological Spine (1933–1945)</span>
      </div>
      <div class="q-title">Pages 14–15 Centrefold Mind-Map Spine &amp; Key Anchor Facts</div>
      <table class="level-table">
        <thead><tr><th>Node</th><th>Mind-Map Branch Title</th><th>Enquiry Focus</th><th>Core Anchor Recall Point</th></tr></thead>
        <tbody>${centrefoldRows}</tbody>
      </table>
    </div>`;

  for (let i = 6; i < 11; i++) {
    body += renderEnquiryCard(i);
  }

  // Page 28 Assessment & Progress Guide
  body += `
    <div class="q-card" style="border-color: #334155;">
      <div class="page-pill-row">
        <span class="page-pill" style="background: #334155;">Printed Workbook Page 28 &bull; Back Cover Assessment Guide</span>
        <span class="spec-pill">5-Band KS2 Progress Scale (Emerging &rarr; Greater Depth)</span>
      </div>
      <div class="q-title">Page 28 Assessment Descriptors &amp; Teacher Marking Checkpoints</div>
      <table class="level-table">
        <thead><tr><th>Band</th><th>Short Code</th><th>What to Look For in Pupils&rsquo; Task 1 &amp; Task 2 Writing</th></tr></thead>
        <tbody>
          <tr><td><strong>Emerging</strong></td><td>Em</td><td>Recalls key words and dates; writes clear simple sentences using the printed starter stems.</td></tr>
          <tr><td><strong>Emerging+</strong></td><td>Em+</td><td>Describes historical events accurately using key terms and factual details from the 3-Stage Spine.</td></tr>
          <tr><td><strong>Expected</strong></td><td>Ex</td><td>Writes two clear paragraphs explaining why events happened with accurate dates and evidence.</td></tr>
          <tr><td><strong>Expected+</strong></td><td>Ex+</td><td>Connects causes and consequences smoothly; compares different historical experiences across sources.</td></tr>
          <tr><td><strong>Greater Depth</strong></td><td>GD</td><td>Writes fluent, independent historical explanations weaving precise evidence across the whole unit.</td></tr>
        </tbody>
      </table>
    </div>`;

  return wrapMarkSchemeHtml(
    'Teacher Copy — KS2 World War II Structured Spine Workbook (28p)',
    'KS2 World War II Structured Spine Workbook Teacher Copy',
    '#1e3a8a',
    '#eff6ff',
    '#bfdbfe',
    body,
  );
}

// ============================================================================
// PUPPETEER COMPILATION
// ============================================================================
async function compilePdf(browser, htmlPath, pdfPath, label) {
  const page = await browser.newPage();
  await page.goto('file:///' + htmlPath.replace(/\\/g, '/'), { waitUntil: 'networkidle0', timeout: 60000 });
  const pdfBuf = await page.pdf({
    format: 'A4',
    printBackground: true,
    preferCSSPageSize: true,
    timeout: 120000,
  });
  await page.close();

  const tmpPdf = `${pdfPath}.tmp.${process.pid}`;
  fs.writeFileSync(tmpPdf, pdfBuf);
  try { fs.unlinkSync(pdfPath); } catch (_) {}
  fs.renameSync(tmpPdf, pdfPath);

  const szMiB = fs.statSync(pdfPath).size / (1024 * 1024);
  if (szMiB >= 18) {
    throw new Error(`❌ ${label} PDF exceeded 18 MiB (${szMiB.toFixed(2)} MiB)!`);
  }
  console.log(`✅ Compiled ${label} (${szMiB.toFixed(2)} MiB) -> ${pdfPath}`);
}

async function run() {
  const parsedCheck = parseIllustratedWorkbook();
  if (parsedCheck.missions.length !== 11) {
    throw new Error(`Expected 11 missions parsed from pupil_workbook.html, got ${parsedCheck.missions.length}`);
  }
  const badSteps = parsedCheck.missions.filter((m) => m.t2Steps.length !== 3);
  if (badSteps.length > 0) {
    throw new Error(`Expected 3 Task 2 timeline steps on every mission; failed on missions: ${badSteps.map((m) => m.mNum).join(', ')}`);
  }
  if (parsedCheck.kcQuestions.length !== 44 || parsedCheck.vocabRows.length !== 14 || parsedCheck.chronoItems.length !== 10) {
    throw new Error(
      `Workbook parser mismatch: kc=${parsedCheck.kcQuestions.length}/44, vocab=${parsedCheck.vocabRows.length}/14, chrono=${parsedCheck.chronoItems.length}/10`
    );
  }
  console.log(`🔎 Parsed 28p pupil_workbook.html cleanly: 11/11 missions, 33/33 Task 2 steps, 44 KC Qs, 14 vocab, 10 chronology.`);

  fs.mkdirSync(PUBLIC_UNIT_DIR, { recursive: true });
  fs.mkdirSync(UNIT_DIR, { recursive: true });
  fs.mkdirSync(PDFS_DIR, { recursive: true });

  const illHtml = buildIllustratedTeacherHtml();

  const pubIllHtml = path.join(PUBLIC_UNIT_DIR, 'workbook_markscheme_illustrated.html');
  const unitIllHtml = path.join(UNIT_DIR, 'workbook_markscheme_illustrated.html');
  const illPdf = path.join(PDFS_DIR, 'ks2_ww2_pupil_workbook_markscheme.pdf');

  fs.writeFileSync(pubIllHtml, illHtml, 'utf8');
  fs.writeFileSync(unitIllHtml, illHtml, 'utf8');

  const chromePath =
    process.env.PUPPETEER_EXECUTABLE_PATH ||
    (fs.existsSync('C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe')
      ? 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe'
      : undefined);

  const browser = await puppeteer.launch({
    headless: 'new',
    executablePath: chromePath,
    args: ['--no-sandbox', '--disable-setuid-sandbox'],
  });

  try {
    await compilePdf(browser, pubIllHtml, illPdf, 'KS2 WWII Illustrated Teacher Copy');
  } finally {
    await browser.close();
  }
}

if (require.main === module) {
  run().catch((err) => {
    console.error('❌ Fatal error in KS2 WWII Teacher Copy generator:', err);
    process.exit(1);
  });
}

module.exports = { run };
