/**
 * Part 1 (KT1) Lesson Data (Lessons 1–4)
 * AQA GCSE (9–1) History Paper 1 Section B (8145/1B/A):
 * Conflict and Tension: The First World War, 1894–1918
 */

const KT1_LESSONS = [
  // ==========================================================================
  // LESSON 1 (KT 1.1): The Alliance System & Two Armed Camps (1894–1914)
  // ==========================================================================
  {
    id: 'lesson_1_1',
    num: '01',
    ktNum: 1,
    prefix: 'KT 1.1',
    thematic_strand: 'Alliance System & European Rivalry',
    title: 'KT 1.1: The Alliance System: Triple Alliance, Franco-Russian Alliance & Triple Entente (1894–1914)',
    enquiry: 'How did the Alliance System divide Europe into two armed camps between 1894 and 1914?',
    datesBadge: '1894–1914',
    topicLabel: 'Part 1 (KT1): The Causes of the First World War, 1894–1914',
    specification_anchor:
      '1.1 The Alliance System: the Triple Alliance (Germany, Austria-Hungary, Italy) and the Franco-Russian Alliance (1894); Relations between the Entente powers: ending Splendid Isolation via the Entente Cordiale (1904) and Anglo-Russian Agreement (1907) to form the Triple Entente; Fear of encirclement, mutual suspicion, and the danger of a two-front war.',
    learning_objective:
      'Explain how Europe split into the Triple Alliance and the Triple Entente between 1894 and 1907, creating German fears of encirclement and a two-front war.',
    banner_image: '/images/aqa_conflict_ww1/l01_banner_triple_entente_1914.jpg',
    banner_caption:
      '1914 Russian chromolithograph allegory "Soglasie" (Concord), depicting France, Russia, and Britain standing united in the Triple Entente (Public Domain).',
    bridges: ['Triple Alliance', 'Franco-Russian 1894', 'Splendid Isolation', 'Triple Entente', 'Two-Front Fear'],
    stages: [
      {
        stage: 1,
        date: '1882–1894',
        title: 'The Triple Alliance & Franco-Russian Pact',
        tag: '🛡️ RIVAL PACTS',
        actor: 'Germany, Austria-Hungary, Italy, France & Russia',
        trigger: 'Franco-Russian Alliance (1894), binding France and Russia against Germany.',
        desc: 'Triple Alliance • Franco-Russian Alliance (1894) • Alsace-Lorraine • two-front war',
        connective: 'Replaced flexible nineteenth-century diplomacy with two suspicious military blocs.',
        question: 'Why did the Triple Alliance and Franco-Russian pact raise tension in Europe?',
        level_4:
          'Germany, Austria-Hungary, and Italy formed the Triple Alliance in 1882 to isolate France, but France and Russia responded with the 1894 Franco-Russian Alliance, forcing Germany to fear a dangerous two-front war.',
        image: '/images/aqa_conflict_ww1/l01_b3_nine_sovereigns_1910.jpg',
        image_alt: 'Nine European monarchs photographed together at Windsor Castle in May 1910 including Kaiser Wilhelm II and King George V',
        caption:
          'Nine European monarchs at Windsor in May 1910, showing the royal family ties that masked bitter national rivalries (Public Domain).',
        vss_mode: 'photo',
        vss_stat: '1882 vs 1894 • Two Armed Blocs',
        vss_html:
          'The <strong>Triple Alliance</strong> (Germany, Austria-Hungary, Italy) clashed with the <strong>Franco-Russian Alliance</strong> of <strong>1894</strong>, creating the danger of a two-front war.',
        paragraphs: [
          '<span class="para-ref">[1.1]</span> By the 1890s, Europe’s great powers were bound together by the <strong>Alliance System</strong>. In 1882, Germany, Austria-Hungary, and Italy had signed the defensive <strong>Triple Alliance</strong>. Germany’s leaders wanted to keep France isolated after taking French Alsace-Lorraine in 1871. However, Austria-Hungary and Russia competed fiercely for influence in south-eastern Europe, while France burned for revenge.',
          '<span class="para-ref">[1.2]</span> Everything shifted in <strong>1894</strong> when France and Russia signed the <strong>Franco-Russian Alliance</strong>. French banks poured loans into Russian railways and factories, while both armies promised to fight if Germany attacked either partner. For Berlin, this pact created an existential nightmare: the danger of fighting a <strong>two-front war</strong> against France in the west and Russia in the east.',
        ],
      },
      {
        stage: 2,
        date: '1894–1904',
        title: 'Ending Splendid Isolation & the Entente Cordiale',
        tag: '🇬🇧🇫🇷 ENTENTE CORDIALE',
        actor: 'Britain & France',
        trigger: 'Entente Cordiale (1904), ending centuries of Anglo-French colonial hostility.',
        desc: 'Splendid Isolation • Boer War • Entente Cordiale (1904) • colonial settlement',
        connective: 'Drew Britain away from global neutrality toward close diplomatic partnership with France.',
        question: 'Why did Britain abandon Splendid Isolation and sign the Entente Cordiale in 1904?',
        level_4:
          'After diplomatic loneliness during the Boer War and rising German naval building, Britain ended Splendid Isolation and signed the 1904 Entente Cordiale to settle colonial disputes with France.',
        image: '/images/aqa_conflict_ww1/l01_b2_entente_cordiale_1904.jpg',
        image_alt: '1904 Punch political cartoon showing John Bull walking away with French Marianne while Kaiser Wilhelm II looks on angrily',
        caption:
          'Bernard Partridge’s 1904 Punch cartoon celebrating the Entente Cordiale between Britain and France while Germany watches resentfully (Public Domain).',
        vss_mode: 'caviglioli_svg',
        svgConfig: {
          type: 'flow',
          kicker: 'BRITAIN LEAVES SPLENDID ISOLATION',
          steps: [
            { label: 'Isolation', sub1: 'No European', sub2: 'allies before 1902' },
            { label: 'Boer War', sub1: 'Exposed British', sub2: 'diplomatic loneliness' },
            { label: '1904 Entente', sub1: 'Settled Egypt', sub2: '& Morocco ties' },
          ],
        },
        vss_stat: '1904 • Friendly Understanding',
        vss_html:
          'Britain ended <strong>Splendid Isolation</strong> by signing the <strong>Entente Cordiale</strong> with France in <strong>1904</strong>.',
        paragraphs: [
          '<span class="para-ref">[2.1]</span> Throughout the late nineteenth century, Britain had avoided European alliances under a policy called <strong>Splendid Isolation</strong>. Protected by the Royal Navy and its vast empire, Britain focused on trade rather than continental quarrels. Yet the 1899–1902 Boer War in South Africa exposed how lonely and unpopular Britain had become across Europe.',
          '<span class="para-ref">[2.2]</span> Alarmed by Germany’s growing navy and sympathy for the Boers, Britain first allied with Japan in 1902, then approached France. In April <strong>1904</strong>, London and Paris signed the <strong>Entente Cordiale</strong>, meaning "friendly agreement". Britain recognised French interests in Morocco, while France accepted British control in Egypt. Although not a strict military treaty, it began regular Anglo-French army talks.',
        ],
      },
      {
        stage: 3,
        date: '1907',
        title: 'The Anglo-Russian Agreement & Triple Entente',
        tag: '🤝 TRIPLE ENTENTE',
        actor: 'Britain, France & Russia',
        trigger: 'Anglo-Russian Agreement (1907), completing the Triple Entente.',
        desc: 'Anglo-Russian Agreement (1907) • Triple Entente • Persia & Afghanistan • Entente powers',
        connective: 'Locked Britain, France, and Russia into a counter-bloc facing Germany and Austria-Hungary.',
        question: 'How did the 1907 Anglo-Russian Agreement complete the Triple Entente?',
        level_4:
          'Settling imperial rivalries over Persia and Afghanistan in the 1907 Anglo-Russian Agreement linked Britain, France, and Russia into the Triple Entente against German expansion.',
        concept_widget: {
          type: 'causal_stepper',
          eyebrow: 'Alliance Architecture (1882–1907)',
          title: 'How Two Opposing European Blocs Formed',
          default_index: 0,
          caption: 'Tap each pact to see how rival defensive treaties trapped Europe into two armed camps.',
          steps: [
            {
              tab_label: '1. Triple Alliance',
              date: '1882',
              badge: 'Central Powers',
              color: '#b91c1c',
              title: 'Germany, Austria-Hungary & Italy (1882)',
              prose: 'Germany and Austria-Hungary formed a tight core in Central Europe, joined by Italy, though Italian loyalty remained shaky because Italy also wanted Austrian-ruled lands.',
              so_what: 'Forced France to seek a powerful eastern partner so Germany could never bully Europe alone.',
            },
            {
              tab_label: '2. Franco-Russian Pact',
              date: '1894',
              badge: 'Two-Front Fear',
              color: '#0284c7',
              title: 'France & Russia Unite (1894)',
              prose: 'France and Russia pledged mutual military aid if Germany attacked, using French loans to modernise Russian railways along the German border.',
              so_what: 'Made Germany plan for a fast knock-out war against France before Russia could gather its giant army.',
            },
            {
              tab_label: '3. Triple Entente',
              date: '1904–1907',
              badge: 'Entente Powers',
              color: '#1d4ed8',
              title: 'Britain Joins via 1904 & 1907 Ententes',
              prose: 'Settling colonial disputes with France (1904) and Russia (1907) formed the Triple Entente. Though less binding on paper, regular military talks tied Britain to Paris.',
              so_what: 'Left Berlin convinced that hostile neighbours were closing an iron ring around Germany.',
            },
          ],
        },
        vss_mode: 'caviglioli_svg',
        svgConfig: {
          type: 'balance',
          leftHeader: 'TRIPLE ALLIANCE (1882)',
          rightHeader: 'TRIPLE ENTENTE (1907)',
          leftItems: [
            { title: 'Germany & Austria', sub: 'Core Central Powers' },
            { title: 'Italy (1882)', sub: 'Shaky southern ally' },
          ],
          rightItems: [
            { title: 'France & Russia (1894)', sub: 'Firm military pact' },
            { title: 'Britain (1904 & 1907)', sub: 'Naval & colonial ties' },
          ],
        },
        vss_stat: '1907 • Persia & Afghanistan Settled',
        vss_html:
          'The <strong>1907 Anglo-Russian Agreement</strong> united Britain, France, and Russia inside the <strong>Triple Entente</strong>.',
        paragraphs: [
          '<span class="para-ref">[3.1]</span> For decades, Britain and Russia had clashed over Central Asia, especially threats to British India. Yet Russia’s humiliating defeat by Japan in 1905 weakened Russian power and alarmed London about Germany’s rising influence in the Ottoman Empire. Encouraged by France, British and Russian diplomats met to settle old colonial quarrels.',
          '<span class="para-ref">[3.2]</span> In August <strong>1907</strong>, they signed the <strong>Anglo-Russian Agreement</strong>, dividing influence in Persia and promising respect for Afghanistan and Tibet. Together with the 1904 Entente Cordiale and the 1894 Franco-Russian Alliance, this pact created the <strong>Triple Entente</strong>. Relations between the <strong>Entente</strong> powers remained informal on paper, yet joint naval and military planning grew tighter each year.',
        ],
      },
      {
        stage: 4,
        date: '1907–1914',
        title: 'Fear of Encirclement & Mutual Suspicion',
        tag: '⭕ ENCIRCLEMENT FEAR',
        actor: 'German High Command & European Cabinets',
        trigger: 'German Encirclement Panic, viewing the Triple Entente as an offensive ring.',
        desc: 'fear of encirclement • mutual suspicion • two-front war • secret war plans',
        connective: 'Encouraged generals to prepare rapid mobilisation plans rather than flexible diplomacy.',
        question: 'Why did German leaders fear encirclement by Britain, France, and Russia?',
        level_4:
          'German leaders viewed the Triple Entente as deliberate encirclement by Britain, France, and Russia, deepening mutual suspicion and forcing generals to rely on rigid two-front war timetables.',
        image: '/images/aqa_conflict_ww1/atlas/aqa_conflict_ww1_era_1_alliances_balkans_1914.svg',
        image_alt: 'Reference map showing Europe divided between the Triple Alliance and the Triple Entente in 1914',
        caption:
          'Reference Map: Europe divided into the Triple Alliance and Triple Entente, illustrating Germany’s fear of encirclement on two fronts.',
        vss_mode: 'caviglioli_svg',
        svgConfig: {
          type: 'gauge',
          percent: 82,
          statText: '2 FRONTS',
          gaugeLabel: 'ENCIRCLEMENT',
          ringColor: '#b91c1c',
          fromTitle: 'GERMAN PERSPECTIVE',
          fromSub: 'Russia east, France west, Royal Navy north',
          toTitle: 'MILITARY CONSEQUENCE',
          toSub: 'Rigid railway mobilisation timetables',
        },
        vss_stat: '1907–1914 • Encirclement & Timetables',
        vss_html:
          'German fear of <strong>encirclement</strong> and <strong>mutual suspicion</strong> locked armies into rigid war plans.',
        paragraphs: [
          '<span class="para-ref">[4.1]</span> While London and Paris claimed their agreements were purely defensive, Berlin saw a deliberate trap. From Kaiser Wilhelm II’s viewpoint, France, Russia, and Britain were tightening an iron ring around Germany—what Germans called <strong>fear of encirclement</strong>. With Italy’s loyalty doubtful, Germany felt increasingly reliant on a fragile Austria-Hungary.',
          '<span class="para-ref">[4.2]</span> This <strong>mutual suspicion</strong> poisoned every diplomatic meeting between 1907 and 1914. Because governments trusted treaties more than negotiation, generals drew up strict railway timetables for mobilisation. In Berlin, commanders believed any delay would allow France and Russia to crush Germany in a <strong>two-front war</strong>, turning future crises into hair-trigger emergencies.',
        ],
      },
      {
        stage: 5,
        date: '1914',
        title: 'How Alliances Turned Local Crises Global',
        tag: '⛓️ ALLIANCE DOMINOES',
        actor: 'Triple Alliance vs Triple Entente',
        trigger: 'Chain-Reaction Commitments, turning regional quarrels into continental standoffs.',
        desc: 'blank-cheque loyalty • prestige • alliance domino effect • continental war',
        connective: 'Meant no great power dared back down in a crisis without losing its allies.',
        question: 'How did rival alliances make a major war across Europe harder to contain?',
        level_4:
          'Because great powers feared losing prestige and abandoning vital allies, any local quarrel between Austria-Hungary and Russia risked pulling France, Germany, and Britain into general war.',
        concept_widget: {
          type: 'causal_stepper',
          eyebrow: 'Historical Debate Check',
          title: 'Did Alliances Keep Peace or Cause War?',
          default_index: 0,
          caption: 'Compare the two sides of the alliance debate before reading primary sources A–E.',
          steps: [
            {
              tab_label: '1. Deterrence View',
              date: 'Pre-1914 Hopes',
              badge: 'Balance of Power',
              color: '#047857',
              title: 'Why Leaders Signed Defensive Treaties',
              prose: 'Politicians argued that balanced alliances deterred bullying because no single nation would dare attack a united coalition.',
              so_what: 'Between 1871 and 1914, no major war broke out between Western Europe’s great powers.',
            },
            {
              tab_label: '2. Escalation Trap',
              date: 'Crisis Reality',
              badge: 'Chain Reaction',
              color: '#b91c1c',
              title: 'How Pacts Turned Sparks into Infernos',
              prose: 'Once Europe split into two rival camps, backing down in a small crisis risked losing an ally’s trust, forcing powers to issue reckless promises.',
              so_what: 'Any Balkan or colonial dispute could now drag all six great powers into war together.',
            },
          ],
        },
        vss_mode: 'caviglioli_svg',
        svgConfig: {
          type: 'flow',
          kicker: 'THE ALLIANCE ESCALATION CHAIN',
          steps: [
            { label: 'Local Dispute', sub1: 'Balkans or', sub2: 'colonial clash' },
            { label: 'Ally Pride', sub1: 'Cannot abandon', sub2: 'sole partner' },
            { label: 'Bloc Mobilises', sub1: 'Whole continent', sub2: 'pulled to war' },
          ],
        },
        vss_stat: 'Two Blocs • Local Sparks Escalate',
        vss_html:
          'The <strong>Alliance System</strong> bound allies so tightly that neither bloc dared lose face in a crisis.',
        paragraphs: [
          '<span class="para-ref">[5.1]</span> Before 1914, many politicians claimed that two equal alliances deterred war through a balance of power. Yet in reality, alliances bred recklessness. Germany feared losing Austria-Hungary, its only reliable partner, while France feared losing Russian support against Germany’s huge army.',
          '<span class="para-ref">[5.2]</span> Consequently, leaders often backed reckless allies instead of restraining them. Secret military pledges—such as Britain’s 1912 naval agreement guarding France’s Atlantic coast—created expectations of automatic support even without formal parliamentary votes. When a real spark struck in summer 1914, Europe’s rival alliances snapped shut like a steel trap.',
        ],
      },
    ],
    sources: [
      {
        letter: 'A',
        title: 'Terms of the Franco-Russian Military Convention (August 1892, ratified 1894)',
        type: 'text',
        quote:
          'If France is attacked by Germany, or by Italy supported by Germany, Russia shall employ all her available forces to attack Germany. If Russia is attacked by Germany, or by Austria supported by Germany, France shall employ all her available forces to fight Germany.',
        provenance: 'Adapted from the Franco-Russian Military Convention, drafted 1892 and ratified 1894.',
        question_badge: 'Source Inference',
        question: 'What does Source A reveal about Germany’s strategic dilemma after 1894?',
        model_answer:
          'Source A commits France and Russia to attack Germany simultaneously if either is attacked, confirming Berlin’s fear that any war would immediately become a two-front conflict.',
        context:
          'Signed secretly in 1894, this convention ended Germany’s long effort under Bismarck to keep France isolated from eastern allies.',
        discussion_prompt:
          'Why was a secret military promise to deploy "all available forces" more dangerous than an open diplomatic friendship?',
      },
      {
        letter: 'B',
        title: 'Sir Eyre Crowe’s Foreign Office Memorandum on Britain and Germany (1 January 1907)',
        type: 'text',
        quote:
          'No state has ever been more fiercely determined to extend its power than Germany today. If England stands aside and allows Germany to dominate France and the Continent, British independence and our maritime empire will soon lie at Berlin’s mercy.',
        provenance: 'Adapted from a confidential Foreign Office memorandum by senior British official Sir Eyre Crowe, January 1907.',
        question_badge: 'AQA Visual/Text Support',
        question: 'Source B supports British cooperation with France and Russia. How do you know?',
        model_answer:
          'Source B warns that if Britain stands aside while Germany dominates France, Britain’s independence and maritime empire will be at risk, showing why officials ended Splendid Isolation.',
        context:
          'Written eight months before the Anglo-Russian Agreement, Eyre Crowe’s memorandum shaped British Foreign Office thinking under Sir Edward Grey.',
        discussion_prompt:
          'Why might a confidential government memorandum give a sharper view of British motives than a public speech?',
      },
      {
        letter: 'C',
        title: 'Jean-Jacques Henner, "L’Alsace. Elle attend" ("Alsace: She Waits", 1871)',
        type: 'image',
        image: '/images/aqa_conflict_ww1/l01_src_c_alsace_1871.jpg',
        image_alt: '1871 oil painting by Jean-Jacques Henner depicting an Alsatian woman dressed in black mourning garments wearing a traditional black Alsatian bow headdress with a tiny French tricolour cockade, inscribed 1871 and ELLE ATTEND',
        caption:
          'Jean-Jacques Henner, "L’Alsace. Elle attend" ("Alsace: She Waits", 1871), depicting Alsace in black mourning with a tiny French tricolour cockade under the words "Elle attend" (Public Domain).',
        provenance: 'Oil painting by Alsatian-born French artist Jean-Jacques Henner, 1871 (Musée national Jean-Jacques Henner, Paris).',
        question_badge: 'AQA Source Utility',
        question: 'How is Source C useful to a historian studying why France sought allies against Germany before 1914?',
        model_answer:
          'Source C is useful because Henner depicts France’s lost province of Alsace as a mourning woman in black wearing a traditional Alsatian bow pinned with a tiny French tricolour cockade beneath the inscription "1871 — ELLE ATTEND", showing how public longing for revanche helped motivate France’s 1894 alliance with Russia.',
        context:
          'After losing Alsace-Lorraine to the new German Empire in 1871, French paintings and public culture kept hope alive for the eventual return of the lost eastern provinces.',
        discussion_prompt:
          'How does looking at a symbolic mourning painting add something different from reading a diplomatic treaty?',
      },
      {
        letter: 'D',
        title: 'Kaiser Wilhelm II Complains of Encirclement (July 1908)',
        type: 'text',
        quote:
          'The net has been drawn over our heads with skill and cunning! King Edward of England visits Paris, Rome, and St Petersburg, weaving threads to isolate Germany completely. Yet we shall not surrender without drawing our sword.',
        provenance: 'Adapted from Kaiser Wilhelm II’s handwritten marginal note on a German diplomatic dispatch, July 1908.',
        question_badge: 'Tone & Perception',
        question: 'What does Source D reveal about how Germany’s ruler interpreted the Triple Entente?',
        model_answer:
          'Source D reveals that Kaiser Wilhelm II saw Britain’s 1904 and 1907 agreements not as defensive deals but as an aggressive plot led by King Edward VII to encircle and isolate Germany.',
        context:
          'Wilhelm II’s impulsive margin notes often exaggerated personal slights, yet German ministers and generals shared his anxiety over encirclement.',
        discussion_prompt:
          'Does Source D suggest Germany was planning war out of ambition or reacting out of fear—or both?',
      },
      {
        letter: 'E',
        title: 'British Foreign Secretary Sir Edward Grey on the Entente (August 1914)',
        type: 'text',
        quote:
          'We were bound by no written treaty forcing us to send an army to France. Yet years of naval talks left France’s northern coast undefended on the understanding that the British fleet would protect her. Could we honourably stand aside?',
        provenance: 'Adapted from Sir Edward Grey’s memoirs recalling Britain’s position on the eve of war in 1914.',
        question_badge: 'Provenance & Hindsight',
        question: 'Why must a historian treat Source E carefully when assessing Britain’s pre-war commitments?',
        model_answer:
          'While Source E rightly explains that joint naval talks created a moral duty to France even without a formal treaty, it was written years later after 1918 to defend Grey’s wartime decisions.',
        context:
          'Grey’s 1912 naval arrangement left the Royal Navy guarding the English Channel while the French fleet moved to the Mediterranean.',
        discussion_prompt:
          'Were secret naval talks just as binding in practice as a signed military alliance?',
      },
    ],
    vocab: [
      { term: 'Alliance System', definition: 'The web of formal military and diplomatic agreements dividing Europe into rival armed camps before 1914.' },
      { term: 'Triple Alliance', definition: 'The 1882 defensive military pact between Germany, Austria-Hungary, and Italy.' },
      { term: 'Franco-Russian Alliance', definition: 'The 1894 military and financial treaty binding France and Russia to fight Germany together if attacked.' },
      { term: 'Splendid Isolation', definition: 'Britain’s nineteenth-century foreign policy of avoiding permanent European alliances while relying on its navy and empire.' },
      { term: 'Entente Cordiale', definition: 'The 1904 friendly diplomatic agreement settling colonial disputes between Britain and France.' },
      { term: 'Triple Entente', definition: 'The diplomatic grouping of Britain, France, and Russia completed by the 1907 Anglo-Russian Agreement.' },
      { term: 'Encirclement', definition: 'Germany’s fear that rival powers—France, Russia, and Britain—were surrounding and trapping it.' },
      { term: 'Two-front war', definition: 'Germany’s strategic nightmare of fighting simultaneous wars against France in the west and Russia in the east.' },
    ],
    vocab_cloze_text:
      'Before 1914, the [Alliance System] split Europe into rival camps. Germany, Austria-Hungary, and Italy formed the [Triple Alliance], while France and Russia signed the 1894 [Franco-Russian Alliance]. Ending [Splendid Isolation], Britain signed the 1904 [Entente Cordiale] and 1907 Russian pact to complete the [Triple Entente]. In Berlin, fear of [Encirclement] raised terror of a [Two-front war].',
    do_now: [
      { stage: 1, question: 'Which country unified into a powerful empire in 1871 after defeating France?', answer: 'Germany', explanation: 'Prussia united Germany in 1871 at Versailles after defeating France.' },
      { stage: 1, question: 'Which industrial region did France lose to Germany in 1871?', answer: 'Alsace-Lorraine', explanation: 'France’s loss of Alsace-Lorraine fuelled lasting bitterness against Germany.' },
      { stage: 2, question: 'What made Britain the richest global power during the nineteenth century?', answer: 'Its empire and Royal Navy', explanation: 'Global trade, colonies, and unmatched sea power protected British wealth.' },
      { stage: 2, question: 'Which region of south-eastern Europe was ruled partly by Austria-Hungary and the Ottoman Empire?', answer: 'The Balkans', explanation: 'Rival empires and nationalist movements competed across the Balkans.' },
      { stage: 3, question: 'Which giant eastern empire bordered both Germany and Austria-Hungary?', answer: 'Russia', explanation: 'Tsarist Russia shared long eastern borders with Germany and Austria-Hungary.' },
      { stage: 3, question: 'Why were European armies able to move millions of men quickly by 1900?', answer: 'Dense railway networks', explanation: 'Industrial railways transformed military mobilisation speed.' },
      { stage: 4, question: 'Which European empire controlled Bosnia in central south-eastern Europe by 1908?', answer: 'Austria-Hungary', explanation: 'Austria-Hungary administered and later annexed Bosnia.' },
      { stage: 4, question: 'Which sea separated Britain from Germany and northern Europe?', answer: 'The North Sea', explanation: 'Naval dominance in the North Sea was vital for British food imports.' },
      { stage: 5, question: 'What is a military alliance between two or more nations?', answer: 'A mutual defence promise', explanation: 'Allies pledge diplomatic or military support if another power attacks.' },
      { stage: 5, question: 'Which European war took place in South Africa between 1899 and 1902?', answer: 'The Boer War', explanation: 'Britain’s struggle against Boer republics revealed its diplomatic isolation.' },
    ],
    quiz: [
      { stage: 1, q: 'Which three powers formed the defensive Triple Alliance in 1882?', options: ['Germany, Austria-Hungary, and Italy', 'Britain, France, and Russia', 'Germany, Russia, and Spain', 'France, Italy, and Belgium'], a: 'Germany, Austria-Hungary, and Italy', explanation: 'Germany, Austria-Hungary, and Italy signed the Triple Alliance in 1882.' },
      { stage: 1, q: 'Which French province had Germany seized in 1871, fuelling French desire for revenge?', options: ['Alsace-Lorraine', 'Normandy', 'Provence', 'Brittany'], a: 'Alsace-Lorraine', explanation: 'Germany’s annexation of Alsace-Lorraine left France determined to find allies.' },
      { stage: 1, q: 'In which year was the Franco-Russian Alliance finally ratified?', options: ['1894', '1871', '1904', '1914'], a: '1894', explanation: 'The Franco-Russian Alliance was ratified in 1894.' },
      { stage: 1, q: 'What military nightmare did the Franco-Russian Alliance create for Germany?', options: ['Fighting a two-front war', 'Losing its Italian colonies', 'Fighting at sea against Spain', 'Invading Switzerland'], a: 'Fighting a two-front war', explanation: 'Germany now faced simultaneous wars against France in the west and Russia in the east.' },
      { stage: 2, q: 'What was Britain’s traditional policy of avoiding permanent European alliances called?', options: ['Splendid Isolation', 'Weltpolitik', 'Appeasement', 'Collective Security'], a: 'Splendid Isolation', explanation: 'Britain avoided European alliances under Splendid Isolation.' },
      { stage: 2, q: 'Which 1899–1902 conflict exposed Britain’s diplomatic loneliness across Europe?', options: ['The Boer War', 'The Crimean War', 'The Franco-Prussian War', 'The Balkan War'], a: 'The Boer War', explanation: 'European hostility during the Boer War convinced Britain it needed friends.' },
      { stage: 2, q: 'Which non-European power signed a treaty with Britain in 1902 before France did?', options: ['Japan', 'The United States', 'Brazil', 'China'], a: 'Japan', explanation: 'Britain signed the Anglo-Japanese Alliance in 1902.' },
      { stage: 2, q: 'Which two colonial regions were settled in the April 1904 Entente Cordiale?', options: ['Morocco and Egypt', 'India and Burma', 'Algeria and Libya', 'Sudan and Kenya'], a: 'Morocco and Egypt', explanation: 'Britain backed French interests in Morocco while France accepted British rule in Egypt.' },
      { stage: 3, q: 'Which 1905 defeat weakened Russia and led London to seek talks with St Petersburg?', options: ['Russia’s defeat by Japan', 'Russia’s defeat by Spain', 'Russia’s defeat by Italy', 'Russia’s defeat by Sweden'], a: 'Russia’s defeat by Japan', explanation: 'Japan’s victory over Russia in 1905 eased British fears of Russian invasion of India.' },
      { stage: 3, q: 'In which year did Britain and Russia sign the Anglo-Russian Agreement?', options: ['1907', '1894', '1904', '1911'], a: '1907', explanation: 'The Anglo-Russian Agreement was signed in August 1907.' },
      { stage: 3, q: 'Which regions were covered in the 1907 Anglo-Russian Agreement?', options: ['Persia, Afghanistan, and Tibet', 'Morocco, Tunisia, and Egypt', 'Bosnia, Serbia, and Greece', 'Belgium, Holland, and Denmark'], a: 'Persia, Afghanistan, and Tibet', explanation: 'Britain and Russia settled rivalries over Persia, Afghanistan, and Tibet.' },
      { stage: 3, q: 'What diplomatic grouping did the 1904 and 1907 agreements complete alongside France?', options: ['The Triple Entente', 'The Triple Alliance', 'The Central Powers', 'The League of Nations'], a: 'The Triple Entente', explanation: 'Britain, France, and Russia now formed the Triple Entente.' },
      { stage: 4, q: 'What German phrase described Berlin’s panic that France, Russia, and Britain were trapping Germany?', options: ['Fear of encirclement', 'Splendid Isolation', 'Blank Cheque', 'War of attrition'], a: 'Fear of encirclement', explanation: 'German leaders saw the Triple Entente as deliberate encirclement.' },
      { stage: 4, q: 'Why did Germany worry deeply about relying on Italy inside the Triple Alliance?', options: ['Italy’s loyalty was doubtful', 'Italy had no army', 'Italy bordered Russia', 'Italy refused to sign in 1882'], a: 'Italy’s loyalty was doubtful', explanation: 'Italy had competing territorial claims against Austria-Hungary.' },
      { stage: 4, q: 'What did army commanders build across Europe between 1907 and 1914 that made crises hard to pause?', options: ['Strict railway timetables for mobilisation', 'Concrete trenches along Belgium', 'Nuclear submarines', 'League peace courts'], a: 'Strict railway timetables for mobilisation', explanation: 'Generals built rigid railway mobilisation schedules that left little time for diplomacy.' },
      { stage: 4, q: 'Why did German commanders insist any delay in a crisis was fatal?', options: ['France and Russia would crush Germany in a two-front war', 'Britain would invade Berlin first', 'Italy would attack Vienna', 'America would block German trade'], a: 'France and Russia would crush Germany in a two-front war', explanation: 'Berlin feared losing a two-front war if Russia mobilised before France fell.' },
      { stage: 5, q: 'What argument did some pre-1914 politicians use to defend the Alliance System?', options: ['Balanced alliances deterred bullying', 'Alliances abolished all armies', 'Alliances guaranteed colonial freedom', 'Alliances banned railways'], a: 'Balanced alliances deterred bullying', explanation: 'Supporters claimed a balance of power stopped any one state attacking.' },
      { stage: 5, q: 'Why did Germany feel forced to back Austria-Hungary almost unconditionally?', options: ['Austria-Hungary was Germany’s only reliable partner', 'Austria-Hungary controlled the Royal Navy', 'Germany owed Austria-Hungary war loans', 'Austria-Hungary ruled Alsace-Lorraine'], a: 'Austria-Hungary was Germany’s only reliable partner', explanation: 'With Italy uncertain, Germany felt unable to lose Vienna’s backing.' },
      { stage: 5, q: 'What 1912 arrangement quietly committed Britain closer to France without a formal treaty?', options: ['A naval agreement guarding France’s Atlantic coast', 'A joint invasion of Austria', 'A shared German railway', 'A peace treaty with Russia'], a: 'A naval agreement guarding France’s Atlantic coast', explanation: 'Britain agreed to protect France’s northern and Atlantic coasts while French ships moved to the Mediterranean.' },
      { stage: 5, q: 'Why could neither bloc easily step back during a minor diplomatic clash?', options: ['Fear of losing an ally', 'Treaties expired after one week', 'Parliament banned diplomacy', 'The United States forbade peace talks'], a: 'Fear of losing an ally', explanation: 'Fear of appearing weak to partners pushed cabinets toward reckless loyalty.' },
    ],
    exam_practice: {
      q1: {
        type: 'aqa_source_know_4',
        marks: 4,
        sourceRef: 'B',
        question: 'Source B supports British cooperation with France and Russia. How do you know? Explain your answer using Source B and your contextual knowledge. [4 marks]',
        tier_l1: 'Source B says Britain cannot let Germany dominate France or the British Empire will be in danger. This shows Britain wanted to work with France.',
        tier_l2: 'Source B supports cooperation because Sir Eyre Crowe warns that allowing Germany to dominate France would put British independence and its maritime empire "at Berlin’s mercy". From contextual knowledge, Britain had already ended Splendid Isolation via the 1904 Entente Cordiale with France and signed the 1907 Anglo-Russian Agreement shortly afterwards.',
        tier_l4:
          '<p>Source B clearly supports British cooperation with France and Russia by portraying German expansion as a direct threat to Britain’s survival. Sir Eyre Crowe warns that if Britain stands aside and lets Germany dominate France and the Continent, British independence and its maritime empire will lie "at Berlin’s mercy." From contextual knowledge, this fear drove Britain away from nineteenth-century Splendid Isolation after the Boer War. London had already signed the 1904 Entente Cordiale with France and, eight months after Crowe’s January 1907 memorandum, sealed the Anglo-Russian Agreement to complete the Triple Entente.</p>',
      },
      q3: {
        type: 'aqa_account_8',
        marks: 8,
        question: 'Write an account of how the Alliance System divided Europe into rival camps between 1894 and 1914. [8 marks]',
        tier_l1: 'In 1894 France and Russia signed an alliance against the Triple Alliance. Then Britain left Splendid Isolation and joined them in the Triple Entente, making Germany feel surrounded.',
        tier_l2: 'First, France and Russia signed the 1894 Franco-Russian Alliance to counter the 1882 Triple Alliance of Germany, Austria-Hungary, and Italy, giving Germany fear of a two-front war. Second, Britain ended Splendid Isolation through the 1904 Entente Cordiale with France and the 1907 Anglo-Russian Agreement, forming the Triple Entente. Finally, German fears of encirclement and rigid war plans made European crises far more dangerous.',
        tier_l4:
          '<p>Between 1894 and 1914, European diplomacy hardened from flexible agreements into two mutually suspicious armed camps. First, France broke out of the diplomatic isolation imposed by the 1882 Triple Alliance of Germany, Austria-Hungary, and Italy by signing the 1894 Franco-Russian Alliance. Backed by French loans, France and Russia pledged mutual military action against German attack, immediately confronting Berlin with the nightmare of a two-front war.</p><p>Second, Britain abandoned its nineteenth-century policy of Splendid Isolation after diplomatic loneliness during the Boer War and rising German naval ambitions. London settled colonial disputes with France through the 1904 Entente Cordiale—trading recognition in Egypt and Morocco—and resolved Asian rivalries with Russia in the 1907 Anglo-Russian Agreement, completing the Triple Entente. Although informal on paper, Anglo-French staff talks and the 1912 naval arrangement tied British security tightly to Paris.</p><p>Finally, this division worsened European tension by breeding mutual suspicion and German fear of encirclement. Because Berlin felt trapped between France and Russia with only Austria-Hungary as a dependable ally, generals built rigid railway mobilisation timetables while cabinets backed allies recklessly—ensuring that any regional dispute could trigger a continent-wide war.</p>',
      },
      q4: {
        type: 'aqa_essay_16_spag',
        marks: 20,
        question: '"The Alliance System was the main cause of rising international tension in Europe before 1914." How far do you agree with this statement? Explain your answer. [16 marks + 4 SPaG]',
        tier_l1: 'I agree partly because the Triple Alliance and Triple Entente divided Europe into two sides. However, Germany’s naval race and crises in Morocco and the Balkans also raised tension.',
        tier_l2: 'The Alliance System was a major cause of tension because the 1894 Franco-Russian Alliance and the 1904–1907 Triple Entente made Germany fear encirclement and a two-front war against the Triple Alliance. However, Kaiser Wilhelm II’s Weltpolitik and the Anglo-German naval race after 1906 created direct hostility with Britain. Meanwhile, crises in Morocco and Slav nationalism in the Balkans repeatedly pushed those alliances toward conflict. Overall, alliances turned underlying rivalries into a dangerous system.',
        tier_l4:
          '<p>The Alliance System was certainly a primary driver of European tension before 1914 because it locked great powers into rigid, suspicious blocs. Once the 1894 Franco-Russian Alliance countered the 1882 Triple Alliance of Germany, Austria-Hungary, and Italy, Berlin faced the strategic nightmare of a two-front war. Britain’s decision to abandon Splendid Isolation through the 1904 Entente Cordiale and 1907 Anglo-Russian Agreement created the Triple Entente, convincing Kaiser Wilhelm II and his generals that Germany suffered from deliberate encirclement. Because neither Germany nor France dared lose its chief partner, alliances turned local disputes into tests of survival.</p><p>Nevertheless, alliances alone did not generate hostility out of thin air; Anglo-German imperial and naval rivalry poisoned relations just as severely. Kaiser Wilhelm II’s aggressive pursuit of Weltpolitik demanded overseas colonies and a global fleet through the German Naval Laws under Admiral Tirpitz. Britain’s 1906 launch of HMS Dreadnought triggered a fierce naval race that alarmed the British public and pushed London out of Splendid Isolation into Paris and St Petersburg’s arms in the first place.</p><p>Equally important were acute regional flashpoints in Morocco and the Balkans, where mutual suspicion repeatedly boiled over. Germany challenged French influence in Morocco in 1905 and 1911 only to tighten Anglo-French military ties, while Austria-Hungary’s 1908 annexation of Bosnia and the 1912–13 Balkan Wars inflamed Slav nationalism between Serbia, Austria-Hungary, and Russia.</p><p>Crucially, these three forces interacted: naval and colonial ambitions drove Britain into the Entente, while Balkan nationalism provided the spark that alliances amplified. Rigid railway mobilisation plans meant generals could not pause once allies pledged backing.</p><p>Overall, while naval rivalry and Balkan nationalism created the hatreds and flashpoints, the Alliance System was the decisive multiplier of tension before 1914 because it linked every great power together so that no regional crisis could stay local.</p>',
      },
    },
    four_corners: {
      prompt: 'Which step most decisively hardened Europe into two hostile camps before 1914?',
      corners: [
        { label: '1894 Franco-Russian Pact', summary: 'Created Germany’s nightmare of a two-front war.' },
        { label: '1904 Entente Cordiale', summary: 'Ended Britain’s Splendid Isolation alongside France.' },
        { label: '1907 Anglo-Russian Pact', summary: 'Completed the Triple Entente and sparked encirclement panic.' },
        { label: 'Secret Staff & Naval Talks', summary: 'Bound Britain morally to France even without a formal treaty.' },
      ],
    },
  },

  // ==========================================================================
  // LESSON 2 (KT 1.2): Anglo-German Rivalry: Weltpolitik & the Naval Race
  // ==========================================================================
  {
    id: 'lesson_1_2',
    num: '02',
    ktNum: 1,
    prefix: 'KT 1.2',
    thematic_strand: 'Alliance System & European Rivalry',
    title: 'KT 1.2: Anglo-German Rivalry: Weltpolitik, Colonial Tensions & the Naval Race (1897–1912)',
    enquiry: 'Why did Kaiser Wilhelm II’s Weltpolitik and the naval race turn Britain into Germany’s rival?',
    datesBadge: '1897–1912',
    topicLabel: 'Part 1 (KT1): The Causes of the First World War, 1894–1914',
    specification_anchor:
      '1.2 Anglo-German Rivalry: Challenges to Splendid Isolation and Kaiser Wilhelm II’s foreign policy (Weltpolitik); Colonial tensions and European rearmament; The Anglo-German naval race: German Naval Laws, Admiral Tirpitz, and HMS Dreadnought (1906).',
    learning_objective:
      'Analyse how Kaiser Wilhelm II’s Weltpolitik, colonial tensions, European rearmament, and the Dreadnought naval race created intense Anglo-German rivalry.',
    banner_image: '/images/aqa_conflict_ww1/l02_banner_dreadnought_squadron_1910.jpg',
    banner_caption:
      'Royal Navy Dreadnoughts of the First Battle Squadron steaming in line ahead in 1910 during the height of the Anglo-German naval race (Public Domain).',
    bridges: ['Kaiser’s Weltpolitik', 'Colonial Clashes', 'Tirpitz Naval Laws', 'HMS Dreadnought', 'Arms Race'],
    stages: [
      {
        stage: 1,
        date: '1897–1904',
        title: 'Kaiser Wilhelm II & Weltpolitik',
        tag: '🌍 WELTPOLITIK',
        actor: 'Kaiser Wilhelm II (Germany)',
        trigger: 'Weltpolitik ("World Policy"), demanding colonies and global prestige for Germany.',
        desc: 'Kaiser Wilhelm II • Weltpolitik • place in the sun • challenge to Splendid Isolation',
        connective: 'Replaced Bismarck’s cautious continental diplomacy with unpredictable global ambition.',
        question: 'What did Kaiser Wilhelm II aim to achieve through Weltpolitik?',
        level_4:
          'Kaiser Wilhelm II launched Weltpolitik to win Germany colonies, overseas trade, and great-power status equal to Britain, ending Bismarck’s cautious diplomacy and alarming London.',
        image: '/images/aqa_conflict_ww1/ki_kaiser_wilhelm_ii.jpg',
        image_alt: 'Formal studio portrait photograph of German Emperor Kaiser Wilhelm II in military uniform (1902)',
        caption:
          'Kaiser Wilhelm II of Germany, whose ambitious Weltpolitik ("World Policy") demanded colonies and a mighty battle fleet (Public Domain).',
        vss_mode: 'photo',
        vss_stat: '1897 • "A Place in the Sun"',
        vss_html:
          '<strong>Kaiser Wilhelm II</strong> launched <strong>Weltpolitik</strong> to win colonies and global prestige, challenging Britain’s <strong>Splendid Isolation</strong>.',
        paragraphs: [
          '<span class="para-ref">[1.1]</span> Until 1890, Chancellor Otto von Bismarck kept Germany focused on European security rather than overseas expansion. That caution ended when young <strong>Kaiser Wilhelm II</strong> dismissed Bismarck and took personal charge. Proud, impulsive, and envious of his British cousins’ global empire, the Kaiser adopted <strong>Weltpolitik</strong>—"World Policy"—declaring that Germany deserved "a place in the sun".',
          '<span class="para-ref">[1.2]</span> Under <strong>Kaiser Wilhelm II’s foreign policy</strong>, Germany demanded colonial territory, overseas trade markets, and global respect equal to Britain. Wilhelm’s boastful speeches, including his 1896 telegram congratulating Boer rebels fighting British influence, convinced London that <strong>Splendid Isolation</strong> was no longer safe while an aggressive, unpredictable Germany sought world power.',
        ],
      },
      {
        stage: 2,
        date: '1884–1911',
        title: 'Colonial Tensions & Imperial Competition',
        tag: '🗺️ COLONIAL RIVALRY',
        actor: 'Britain, France & Germany',
        trigger: 'Scramble for Remaining Colonies, sparking suspicion across Africa and the Pacific.',
        desc: 'colonial tensions • German latecomer empire • Tanganyika & Namibia • Berlin-Baghdad Railway',
        connective: 'Turned distant overseas frontiers into constant friction between European cabinets.',
        question: 'Why did colonial tensions grow between Germany, Britain, and France?',
        level_4:
          'Arriving late to imperial expansion, Germany sought African and Pacific colonies and backed projects like the Berlin-Baghdad Railway, clashing directly with established British and French empires.',
        image: '/images/aqa_conflict_ww1/l02_b1_spithead_fleet_1897.jpg',
        image_alt: 'British Royal Navy pre-Dreadnought battleship HMS Majestic firing a salute at the 1897 Spithead Fleet Review',
        caption:
          'Royal Navy warships assembled at the 1897 Spithead Fleet Review, displaying the global maritime supremacy Berlin sought to rival (Public Domain).',
        vss_mode: 'caviglioli_svg',
        svgConfig: {
          type: 'balance',
          leftHeader: 'GERMAN AMBITION',
          rightHeader: 'BRITISH & FRENCH FEARS',
          leftItems: [
            { title: 'Latecomer Empire', sub: 'Wanted rich colonies' },
            { title: 'Baghdad Railway', sub: 'Middle East influence' },
          ],
          rightItems: [
            { title: 'Cape-to-Cairo', sub: 'Blocked in East Africa' },
            { title: 'Route to India', sub: 'Threatened Suez & Gulf' },
          ],
        },
        vss_stat: '1884–1911 • Latecomer Empire Clashes',
        vss_html:
          '<strong>Colonial tensions</strong> flared as Germany pursued African lands and the Berlin-Baghdad Railway, alarming Britain and France.',
        paragraphs: [
          '<span class="para-ref">[2.1]</span> Because Germany unified only in 1871, it arrived late to Europe’s scramble for empires. Britain and France already controlled vast, wealthy territories across Africa and Asia, leaving Germany with smaller, less profitable colonies in East Africa, South-West Africa, and the Pacific. Yet <strong>colonial tensions</strong> flared whenever Berlin pushed for more.',
          '<span class="para-ref">[2.2]</span> German diplomats meddled in southern Africa, contested Pacific islands, and championed a German-built Berlin-Baghdad Railway into the Ottoman Empire. London feared that German railways and naval bases could threaten Suez and routes to India. Instead of winning Britain’s friendship, Germany’s colonial probing drove Britain closer to France.',
        ],
      },
      {
        stage: 3,
        date: '1898–1905',
        title: 'Admiral Tirpitz & the German Naval Laws',
        tag: '⚓ TIRPITZ’S FLEET',
        actor: 'Grand Admiral Alfred von Tirpitz & the Reichstag',
        trigger: 'German Naval Laws (1898 & 1900), ordering a massive North Sea battle fleet.',
        desc: 'Admiral Tirpitz • German Naval Laws • Risk Theory • High Seas Fleet',
        connective: 'Directly challenged Britain’s island survival and two-power naval standard.',
        question: 'Why did Admiral Tirpitz’s German Naval Laws alarm Britain so deeply?',
        level_4:
          'Admiral Tirpitz’s 1898 and 1900 Naval Laws built a huge High Seas Fleet stationed in the North Sea, threatening Britain’s island food supplies and forcing London into an arms race.',
        image: '/images/aqa_conflict_ww1/l02_b3_sms_nassau_fleet.jpg',
        image_alt: 'Imperial German Navy battleship SMS Nassau steaming in line with the High Seas Fleet',
        caption:
          'SMS Nassau, Germany’s first dreadnought battleship built under Admiral Tirpitz’s expanded Naval Laws (Public Domain).',
        vss_mode: 'caviglioli_svg',
        svgConfig: {
          type: 'flow',
          kicker: 'TIRPITZ’S "RISK THEORY" GAMBLE',
          steps: [
            { label: '1898 & 1900', sub1: 'German Naval', sub2: 'Laws passed' },
            { label: 'North Sea', sub1: 'Fleet stationed', sub2: 'near British coasts' },
            { label: 'British Panic', sub1: 'Island food', sub2: '& trade at risk' },
          ],
        },
        vss_stat: '1898 & 1900 • North Sea Threat',
        vss_html:
          '<strong>Admiral Tirpitz</strong> passed the <strong>German Naval Laws</strong> to build a battle fleet capable of challenging the Royal Navy.',
        paragraphs: [
          '<span class="para-ref">[3.1]</span> Nothing alarmed Britain more than Germany’s decision to challenge the seas. In 1898 and 1900, <strong>Admiral Tirpitz</strong> persuaded the German Reichstag to pass the <strong>German Naval Laws</strong>, ordering dozens of modern battleships. Tirpitz argued that if Germany built a fleet strong enough to cripple the Royal Navy, Britain would yield to German demands rather than risk battle.',
          '<span class="para-ref">[3.2]</span> To Britain, however, a German High Seas Fleet packed into the North Sea looked like a loaded pistol aimed straight at English ports. As an island importing most of its food and raw materials, Britain relied on the Royal Navy for survival. First Sea Lord Jackie Fisher moved British squadrons out of distant oceans to guard home waters against Germany.',
        ],
      },
      {
        stage: 4,
        date: '1906–1912',
        title: 'HMS Dreadnought & the Anglo-German Naval Race',
        tag: '🚢 DREADNOUGHT RACE',
        actor: 'Britain (Jackie Fisher) & Germany (Tirpitz)',
        trigger: 'Launch of HMS Dreadnought (1906), wiping out every older battleship overnight.',
        desc: 'HMS Dreadnought (1906) • Anglo-German naval race • We Want Eight • British 29–17 lead',
        connective: 'Turned battleship construction into a bitter public contest that soured British opinion.',
        question: 'How did HMS Dreadnought intensify the Anglo-German naval race after 1906?',
        level_4:
          'Launching HMS Dreadnought in 1906 made older ships obsolete, allowing Germany to compete on equal footing and sparking a costly building race in which Britain built 29 dreadnoughts to Germany’s 17.',
        image: '/images/aqa_conflict_ww1/l02_b4_hms_neptune_1909.jpg',
        image_alt: '1909 photograph showing the launch of Royal Navy dreadnought battleship HMS Neptune at Portsmouth',
        caption:
          'Launch of the British dreadnought HMS Neptune in 1909, built during the height of public cries of "We want eight, and we won’t wait!" (Public Domain).',
        vss_mode: 'photo',
        vss_stat: '1906 • 29 British vs 17 German',
        vss_html:
          'Launching <strong>HMS Dreadnought</strong> in <strong>1906</strong> restarted the <strong>Anglo-German naval race</strong> at zero, ending with 29 British ships to 17 German.',
        paragraphs: [
          '<span class="para-ref">[4.1]</span> In February <strong>1906</strong>, Britain launched <strong>HMS Dreadnought</strong>, a revolutionary all-big-gun, turbine-powered battleship faster and deadlier than anything afloat. Yet Dreadnought unexpectedly wiped out Britain’s huge lead in older warships overnight. Both nations now started a brand-new contest almost from zero.',
          '<span class="para-ref">[4.2]</span> The resulting <strong>Anglo-German naval race</strong> gripped public imagination. In 1909, fears of secret German building sparked British crowds to chant "We want eight, and we won’t wait!". Parliament funded eight new dreadnoughts in one year. By 1914, Britain led by 29 dreadnoughts to 17, yet bitter distrust lingered.',
        ],
      },
      {
        stage: 5,
        date: '1907–1914',
        title: 'European Rearmament on Land & Sea',
        tag: '🔫 LAND ARMS RACE',
        actor: 'Germany, Russia, France & Britain',
        trigger: 'Continental Conscription & Defence Spending Surge (1910–1914).',
        desc: 'European rearmament • Krupp artillery • Russian railways • Three-Year Service Law',
        connective: 'Left every major army expanded, armed, and eager to strike before rivals grew stronger.',
        question: 'How did European rearmament by 1914 increase the likelihood of war?',
        level_4:
          'Massive defence spending created huge conscript armies in France, Russia, and Germany, leaving German generals convinced they had to fight by 1914 before Russian rearmament made Germany unbeatable.',
        concept_widget: {
          type: 'causal_stepper',
          eyebrow: 'Rearmament Numbers (1910–1914)',
          title: 'How Spending and Armies Surged Across Europe',
          default_index: 0,
          caption: 'Step through how sea and land rearmament reinforced one another before August 1914.',
          steps: [
            {
              tab_label: '1. Defence Budgets',
              date: '+50% to +73%',
              badge: 'Spending Boom',
              color: '#b45309',
              title: 'Taxpayers Funded Record Military Budgets',
              prose: 'Between 1910 and 1914, military spending jumped by over 70% in Germany and nearly 40% in Russia, enriching heavy steelworks like Krupp.',
              so_what: 'Made governments impatient to show results for massive tax bills.',
            },
            {
              tab_label: '2. Giant Conscript Armies',
              date: 'Millions Trained',
              badge: 'Manpower',
              color: '#0284c7',
              title: 'France, Russia & Germany Expanded Ranks',
              prose: 'France extended military service to three years in 1913, while Russia’s "Great Programme" planned a peacetime army of 1.7 million soldiers by 1917.',
              so_what: 'Convinced German generals that waiting past 1914 would leave Germany outnumbered.',
            },
          ],
        },
        vss_mode: 'caviglioli_svg',
        svgConfig: {
          type: 'gauge',
          percent: 78,
          statText: '29 vs 17',
          gaugeLabel: 'DREADNOUGHTS',
          ringColor: '#1d4ed8',
          fromTitle: 'NAVAL & LAND ARMS RACE',
          fromSub: 'German Naval Laws + Krupp guns + Russian growth',
          toTitle: '1914 MENTALITY',
          toSub: 'Berlin feared Russia would be too strong by 1917',
        },
        vss_stat: '1910–1914 • Armies & Budgets Surge',
        vss_html:
          '<strong>European rearmament</strong> poured millions into conscript armies and artillery, convincing Berlin to strike before Russia grew stronger.',
        paragraphs: [
          '<span class="para-ref">[5.1]</span> Alongside warships, <strong>European rearmament</strong> exploded across the continent on land. Between 1910 and 1914, military spending jumped by 73% in Germany and roughly 40% in Russia. France extended compulsory military service from two years to three in 1913 to match Germany’s larger population, while German Krupp factories forged heavy siege cannons.',
          '<span class="para-ref">[5.2]</span> Worst of all, Russia launched a "Great Programme" in 1913—financed by French loans—to build strategic railways and expand its army by 1917. German commanders warned the Kaiser that Germany’s advantage was shrinking fast. Rather than creating safety, rearmament bred a fatal "now or never" mindset in Berlin.',
        ],
      },
    ],
    sources: [
      {
        letter: 'A',
        title: 'Kaiser Wilhelm II Demands "A Place in the Sun" (Hamburg, June 1901)',
        type: 'text',
        quote:
          'We have conquered for ourselves a place in the sun. It will now be my task to see that this place in the sun remains our undisputed possession, so that the sun’s rays may fall fruitfully upon our trade and our shipping across all oceans.',
        provenance: 'Adapted from a public speech by Kaiser Wilhelm II to the North German Regatta Association in Hamburg, 18 June 1901.',
        question_badge: 'Weltpolitik Aims',
        question: 'How does Source A reflect the goals of Kaiser Wilhelm II’s Weltpolitik?',
        model_answer:
          'Source A shows the Kaiser demanding overseas colonies ("a place in the sun") alongside growing global trade and shipping, signalling that Germany would no longer stay confined to continental Europe.',
        context:
          'Delivered a year after the 1900 German Naval Law, speeches like this convinced British politicians that Germany wanted to rival Britain’s global empire.',
        discussion_prompt:
          'Why did a speech claiming "a place in the sun" sound reasonable to Germans yet threatening to British readers?',
      },
      {
        letter: 'B',
        title: 'Bismarck Presiding Over the Berlin West Africa Conference (1884)',
        type: 'image',
        image: '/images/aqa_conflict_ww1/l02_src_b_berlin_colonial.jpg',
        image_alt: '1884 engraving of Chancellor Otto von Bismarck presiding over European diplomats dividing Africa at the Berlin Conference',
        caption:
          'Engraving of European statesmen gathered at the 1884–85 Berlin Conference to carve up African colonies (Public Domain).',
        provenance: 'Contemporary German engraving from Über Land und Meer depicting the Berlin Conference, 1884–85.',
        question_badge: 'Colonial Context',
        question: 'How does Source B help explain why Germany later felt frustrated in colonial affairs?',
        model_answer:
          'Source B shows European diplomats carving up Africa at Berlin in 1884–85; because Germany unified late, Britain and France took most of the richest territories, leaving Berlin eager for more colonies under Weltpolitik.',
        context:
          'Colonial disputes rarely caused war between European powers directly, yet they created recurring diplomatic friction between London, Paris, and Berlin.',
        discussion_prompt:
          'Who is completely missing from the negotiating table in Source B, and what does that reveal about European attitudes in the Scramble for Africa?',
      },
      {
        letter: 'C',
        title: 'Louis M. Glackens, "No Limit" (Puck Magazine, 22 September 1909)',
        type: 'image',
        image: '/images/aqa_conflict_ww1/l02_src_c_naval_race_cartoon_1909.jpg',
        image_alt: '1909 American Puck cartoon showing Britain, Germany, USA, France, and Japan gambling at a table piled with toy dreadnought battleships',
        caption:
          'Louis M. Glackens, "No Limit" (Puck, 22 September 1909), depicting world powers gambling with dreadnought battleships (Public Domain).',
        provenance: 'Cover cartoon by Louis M. Glackens in American satirical magazine Puck, 22 September 1909.',
        question_badge: 'AQA Visual Source Utility',
        question: 'Source C criticises the pre-1914 naval arms race. How do you know?',
        model_answer:
          'The cartoon shows Kaiser Wilhelm II, John Bull, Uncle Sam, and Japan gambling at a poker table overflowing with dreadnought models under the caption "No Limit", mocking how recklessly nations were pouring wealth into ever-bigger warships.',
        context:
          'Published in New York during the 1909 British "We want eight!" dreadnought scare, American commentators watched Europe’s naval race escalate out of control.',
        discussion_prompt:
          'Why is an American cartoon from 1909 especially useful for judging how outside observers viewed European rearmament?',
      },
      {
        letter: 'D',
        title: 'British Admiralty Argument for Eight Dreadnoughts (1909)',
        type: 'text',
        quote:
          'Germany has no long coastline and no vast overseas empire needing protection. Why then does she construct a battle fleet of dreadnoughts stationed only a day’s steaming from London? We must build two ships for every German keel.',
        provenance: 'Adapted from British Parliamentary and press arguments during the 1909 naval scare.',
        question_badge: 'Security vs Threat',
        question: 'Why did British writers in Source D view Germany’s fleet differently from Britain’s Royal Navy?',
        model_answer:
          'Source D argues that Britain needed a huge navy to defend a scattered empire and island food imports, whereas Germany had a tiny coastline and empire, making its North Sea fleet look purely offensive.',
        context:
          'Britain abandoned its costly Two-Power Standard in favour of maintaining at least a 60% dreadnought lead over Germany.',
        discussion_prompt:
          'How might Admiral Tirpitz have replied to the question asked in Source D?',
      },
      {
        letter: 'E',
        title: 'Admiral Tirpitz Defends the German Naval Laws (Memoirs, 1919)',
        type: 'text',
        quote:
          'Our fleet was never built to attack England. We sought only a defensive Risk Fleet so powerful that even the Royal Navy would hesitate before blockading German trade, forcing Britain to treat Germany as an equal partner.',
        provenance: 'Adapted from Grand Admiral Alfred von Tirpitz’s post-war memoirs, My Memoirs, published 1919.',
        question_badge: 'Reliability & Provenance',
        question: 'Why might a historian question the reliability of Source E regarding Germany’s naval aims?',
        model_answer:
          'Although Tirpitz accurately describes his "Risk Theory", he wrote these memoirs in 1919 after Germany’s defeat and blamed Britain to defend his own reputation and shift war guilt away from his Naval Laws.',
        context:
          'In practice, Tirpitz’s fleet failed to intimidate Britain into friendship—instead driving London directly into the 1904 and 1907 Ententes.',
        discussion_prompt:
          'Even if Tirpitz truly meant his fleet to be defensive, why did his strategy produce the exact opposite result?',
      },
    ],
    vocab: [
      { term: 'Weltpolitik', definition: 'Kaiser Wilhelm II’s "World Policy" from 1897, aiming to make Germany a global colonial and naval power.' },
      { term: 'German Naval Laws', definition: 'Laws passed in 1898 and 1900 (and expanded later) to build a large German battle fleet in the North Sea.' },
      { term: 'Admiral Tirpitz', definition: 'German Navy Secretary who designed and drove through the expansion of Germany’s High Seas Fleet.' },
      { term: 'HMS Dreadnought', definition: 'Revolutionary 1906 British all-big-gun battleship that made all earlier warships obsolete overnight.' },
      { term: 'Anglo-German naval race', definition: 'The fierce, costly competition between Britain and Germany (1906–1912) to outbuild each other in dreadnought battleships.' },
      { term: 'Rearmament', definition: 'The rapid expansion of armies, conscription, railways, and heavy weaponry across Europe before 1914.' },
      { term: 'Risk Theory', definition: 'Tirpitz’s belief that a German fleet large enough to damage the Royal Navy would deter Britain from war.' },
      { term: 'Krupp', definition: 'Germany’s giant armaments manufacturer in the Ruhr that supplied heavy artillery and naval armour.' },
    ],
    vocab_cloze_text:
      'Under [Weltpolitik], Kaiser Wilhelm II sought colonies and world power. [Admiral Tirpitz] used his [Risk Theory] to pass the [German Naval Laws], alarming Britain. When Britain launched [HMS Dreadnought] in 1906, the fierce [Anglo-German naval race] began. Meanwhile, land [Rearmament] expanded giant armies supplied by steelworks like [Krupp].',
    do_now: [
      { stage: 1, question: 'Which 1882 defensive alliance linked Germany, Austria-Hungary, and Italy?', answer: 'The Triple Alliance', explanation: 'Germany, Austria-Hungary, and Italy formed the Triple Alliance in 1882.' },
      { stage: 1, question: 'Which 1894 treaty gave Germany fear of fighting a two-front war?', answer: 'The Franco-Russian Alliance', explanation: 'France and Russia promised mutual military aid against German attack.' },
      { stage: 2, question: 'What policy of avoiding European alliances did Britain follow before 1904?', answer: 'Splendid Isolation', explanation: 'Britain stayed aloof from continental pacts until the Boer War exposed its loneliness.' },
      { stage: 2, question: 'Which 1904 agreement settled colonial disputes between Britain and France?', answer: 'The Entente Cordiale', explanation: 'Britain and France agreed over Egypt and Morocco in April 1904.' },
      { stage: 3, question: 'Which 1907 pact completed the Triple Entente alongside France and Britain?', answer: 'The Anglo-Russian Agreement', explanation: 'Britain and Russia resolved Asian disputes in August 1907.' },
      { stage: 3, question: 'Which French province had Germany annexed in 1871?', answer: 'Alsace-Lorraine', explanation: 'French resentment over Alsace-Lorraine kept Franco-German tension high.' },
      { stage: 4, question: 'What German phrase described Berlin’s fear of being surrounded by Britain, France, and Russia?', answer: 'Fear of encirclement', explanation: 'Berlin viewed the Triple Entente as a hostile ring.' },
      { stage: 4, question: 'What transport infrastructure made pre-1914 mobilisation plans rigid?', answer: 'Railway timetables', explanation: 'Armies depended on strict rail schedules that could not easily pause.' },
      { stage: 5, question: 'Which 1912 agreement saw Britain guard France’s Atlantic coast?', answer: 'The Anglo-French naval agreement', explanation: 'Even without a formal treaty, naval plans tied Britain to France.' },
      { stage: 5, question: 'Why was Italy seen as an uncertain partner in the Triple Alliance?', answer: 'Competing claims against Austria-Hungary', explanation: 'Italy coveted Austrian-ruled borderlands.' },
    ],
    quiz: [
      { stage: 1, q: 'Which German leader ended Otto von Bismarck’s cautious policy in 1890?', options: ['Kaiser Wilhelm II', 'Admiral Tirpitz', 'Count Schlieffen', 'Erich Ludendorff'], a: 'Kaiser Wilhelm II', explanation: 'Wilhelm II dismissed Bismarck and took personal charge.' },
      { stage: 1, q: 'What did Kaiser Wilhelm II’s policy of "Weltpolitik" mean in English?', options: ['World Policy', 'Splendid Isolation', 'Two-Front War', 'Collective Security'], a: 'World Policy', explanation: 'Weltpolitik ("World Policy") aimed to make Germany a global imperial power.' },
      { stage: 1, q: 'What famous phrase did Kaiser Wilhelm II use to demand overseas territory for Germany?', options: ['A place in the sun', 'Peace in our time', 'Splendid Isolation', 'Rule Britannia'], a: 'A place in the sun', explanation: 'Wilhelm II declared Germany deserved "a place in the sun".' },
      { stage: 1, q: 'Which 1896 event soured British opinion of Kaiser Wilhelm II?', options: ['His telegram congratulating Boer rebels', 'His invasion of Belgium', 'His sinking of the Lusitania', 'His treaty with Russia'], a: 'His telegram congratulating Boer rebels', explanation: 'Wilhelm II’s Kruger telegram angered London by backing Boer leaders.' },
      { stage: 2, q: 'Why had Britain and France taken richer colonies than Germany before 1890?', options: ['Germany unified late in 1871', 'Germany had no ships at all', 'Germany banned overseas trade', 'Germany refused to attend conferences'], a: 'Germany unified late in 1871', explanation: 'As a new empire from 1871, Germany entered colonial expansion late.' },
      { stage: 2, q: 'In which regions did Germany hold smaller colonies before 1914?', options: ['East Africa, South-West Africa, and the Pacific', 'India, Canada, and Australia', 'Egypt, Morocco, and Tunisia', 'Brazil, Mexico, and Peru'], a: 'East Africa, South-West Africa, and the Pacific', explanation: 'Germany held colonies in East Africa, South-West Africa, and the Pacific.' },
      { stage: 2, q: 'Which German railway project worried London about routes to India and Suez?', options: ['The Berlin-Baghdad Railway', 'The Trans-Siberian Railway', 'The Paris-Lyon Railway', 'The Orient Express'], a: 'The Berlin-Baghdad Railway', explanation: 'British officials feared German influence reaching the Persian Gulf.' },
      { stage: 2, q: 'How did Germany’s colonial probing affect British foreign policy?', options: ['It drove Britain closer to France', 'It persuaded Britain to join Germany', 'It restored Splendid Isolation', 'It ended the Boer War'], a: 'It drove Britain closer to France', explanation: 'German pressure pushed Britain toward the Entente Cordiale.' },
      { stage: 3, q: 'Which German admiral drove through the 1898 and 1900 German Naval Laws?', options: ['Admiral Tirpitz', 'Admiral Fisher', 'Count Moltke', 'Admiral Jellicoe'], a: 'Admiral Tirpitz', explanation: 'Grand Admiral Alfred von Tirpitz designed Germany’s naval expansion.' },
      { stage: 3, q: 'What did Tirpitz argue a strong German battle fleet would force Britain to do?', options: ['Yield to German demands rather than risk battle', 'Give Gibraltar to France', 'Abolish the Royal Navy completely', 'Join the Franco-Russian Alliance'], a: 'Yield to German demands rather than risk battle', explanation: 'Tirpitz’s Risk Theory assumed Britain would avoid risking its fleet.' },
      { stage: 3, q: 'Why did Britain view a German fleet in the North Sea as an existential threat?', options: ['Britain relied on sea imports for food and raw materials', 'Germany bordered Scotland directly', 'Britain had no land army at all', 'British ports were frozen all winter'], a: 'Britain relied on sea imports for food and raw materials', explanation: 'An island nation depended on open sea lanes to feed its population.' },
      { stage: 3, q: 'Who reorganised Royal Navy squadrons into home waters to face Germany?', options: ['First Sea Lord Jackie Fisher', 'Sir Edward Grey', 'Georges Clemenceau', 'Woodrow Wilson'], a: 'First Sea Lord Jackie Fisher', explanation: 'Admiral Fisher concentrated British warships in the North Sea.' },
      { stage: 4, q: 'In which year did Britain launch the revolutionary battleship HMS Dreadnought?', options: ['1906', '1898', '1911', '1914'], a: '1906', explanation: 'HMS Dreadnought launched in February 1906.' },
      { stage: 4, q: 'Why did HMS Dreadnought unexpectedly help Germany catch up in the naval race?', options: ['It made all older battleships obsolete overnight', 'Germany invented the Dreadnought first', 'Britain sold Dreadnought blueprints to Berlin', 'It banned submarines across Europe'], a: 'It made all older battleships obsolete overnight', explanation: 'Because pre-1906 ships were outclassed, both countries restarted near zero.' },
      { stage: 4, q: 'What slogan did British crowds chant during the 1909 naval scare?', options: ['We want eight, and we won’t wait!', 'Hang the Kaiser!', 'No taxation without representation!', 'Homes fit for heroes!'], a: 'We want eight, and we won’t wait!', explanation: 'Public pressure forced Parliament to fund eight dreadnoughts in 1909.' },
      { stage: 4, q: 'What was the dreadnought score between Britain and Germany by 1914?', options: ['29 British to 17 German', '17 British to 29 German', '50 British to 5 German', '10 British to 10 German'], a: '29 British to 17 German', explanation: 'Britain stayed ahead 29–17, though tension remained bitter.' },
      { stage: 5, q: 'By roughly what percentage did German military spending jump between 1910 and 1914?', options: ['73%', '10%', '2%', '200%'], a: '73%', explanation: 'German defence expenditure rose by 73% between 1910 and 1914.' },
      { stage: 5, q: 'How did France expand its army in 1913 to match Germany’s larger population?', options: ['Extended military service from two years to three', 'Conscripted British teenagers', 'Recruited German deserters', 'Halved its artillery batteries'], a: 'Extended military service from two years to three', explanation: 'France’s Three-Year Law increased active frontline manpower.' },
      { stage: 5, q: 'Which German industrial giant forged heavy siege cannons for land warfare?', options: ['Krupp', 'Siemens', 'Mercedes', 'IG Farben'], a: 'Krupp', explanation: 'Krupp steelworks produced Germany’s heaviest artillery.' },
      { stage: 5, q: 'Why did Russia’s 1913 "Great Programme" create a "now or never" panic in Berlin?', options: ['German commanders warned Germany’s advantage was shrinking fast', 'Russia planned to surrender to Japan', 'France cancelled all Russian loans', 'Britain promised to disarm in 1917'], a: 'German commanders warned Germany’s advantage was shrinking fast', explanation: 'Berlin feared losing its mobilisation edge once Russian railways finished.' },
    ],
    exam_practice: {
      q1: {
        type: 'aqa_source_know_4',
        marks: 4,
        sourceRef: 'C',
        question: 'Source C criticises the pre-1914 naval arms race. How do you know? Explain your answer using Source C and your contextual knowledge. [4 marks]',
        tier_l1: 'Source C shows world leaders playing poker with toy battleships. This shows people thought the naval race was dangerous and never-ending.',
        tier_l2: 'Source C criticises the naval race because it shows Kaiser Wilhelm II, John Bull, Uncle Sam, and Japan gambling at a table piled with battleships under the title "No Limit". From contextual knowledge, the 1906 launch of HMS Dreadnought sparked an escalating Anglo-German naval race that hit fever pitch in 1909 when British crowds chanted "We want eight, and we won’t wait!".',
        tier_l4:
          '<p>Source C criticises the pre-1914 naval arms race by portraying great-power leaders as reckless gamblers unable to stop raising the stakes. Cartoonist Louis M. Glackens draws Kaiser Wilhelm II, Britain’s John Bull, Uncle Sam, and Japan crowded around a poker table overflowing with battleship models under the mocking headline "No Limit" and caption "I see your Cruisers and raise you a Dreadnought!". Published in <em>Puck</em> in September 1909, the cartoon reflects the real escalation triggered by Admiral Tirpitz’s German Naval Laws and Britain’s 1906 launch of HMS Dreadnought—reaching crisis point in 1909 when Britain ordered eight dreadnoughts in a single year.</p>',
      },
      q2: {
        type: 'aqa_utility_12',
        marks: 12,
        sourceRefs: ['C', 'E'],
        question: 'Study Sources C and E. How useful are Sources C and E to a historian studying the causes and nature of the Anglo-German naval race? Explain your answer using Sources C and E and your contextual knowledge. [12 marks]',
        tier_l1: 'Source C is useful because it is a 1909 cartoon showing countries gambling with dreadnoughts. Source E is useful because Admiral Tirpitz explains Germany’s fleet, though he might be biased because he wrote after the war.',
        tier_l2: 'Source C is useful as a contemporary 1909 American cartoon showing how the launch of HMS Dreadnought in 1906 created an uncontrolled "No Limit" building contest, though as satire it exaggerates poker imagery and ignores British island reliance on food imports. Source E is useful because Admiral Tirpitz—author of the 1898 and 1900 German Naval Laws—explains his defensive "Risk Theory", though his 1919 memoirs try to excuse German failure after defeat. Together they show both international alarm and Germany’s stated naval rationale.',
        tier_l4:
          '<p>Both Sources C and E offer significant value to a historian studying the Anglo-German naval race, though each reflects a distinct viewpoint and time period.</p><p>Source C is highly useful for capturing contemporary international perception at the height of the race in September 1909. Its content rightly highlights how HMS Dreadnought (1906) transformed naval competition into an open-ended escalation—"No Limit"—where nations kept outbidding one another in modern capital ships. Its provenance as a cover cartoon in the American magazine <em>Puck</em> adds detachment from European propaganda, reflecting 1909 reality when Britain’s "We want eight!" campaign accelerated construction toward an eventual 29–17 lead. However, its satirical poker metaphor treats all powers as equally greedy, omitting Britain’s vital strategic need to protect island food imports.</p><p>Source E is equally valuable because it comes directly from Grand Admiral Alfred von Tirpitz, the architect of the 1898 and 1900 German Naval Laws. Its content accurately summarises his "Risk Fleet" concept: building enough battleships in the North Sea to deter a Royal Navy blockade. However, its provenance demands caution: written in 1919 immediately after Germany’s defeat and the Versailles War Guilt debate, Tirpitz had a strong personal motive to insist Germany’s fleet was purely defensive and deny Kaiser Wilhelm II’s aggressive <em>Weltpolitik</em>. Contextual knowledge confirms Tirpitz’s policy misfired badly, pushing Britain out of Splendid Isolation into the 1904 and 1907 Ententes.</p><p>Taken together, Sources C and E are strongly complementary: Source C reveals the public escalation and global alarm of 1909, while Source E exposes the self-justifying logic of Berlin’s chief naval strategist.</p>',
      },
      q4: {
        type: 'aqa_essay_16_spag',
        marks: 20,
        question: '"The Anglo-German naval race was the main reason relations between Britain and Germany worsened between 1897 and 1912." How far do you agree with this statement? Explain your answer. [16 marks + 4 SPaG]',
        tier_l1: 'I agree because Germany built big ships under Tirpitz and Britain launched HMS Dreadnought in 1906. However, Kaiser Wilhelm II’s Weltpolitik and colonial clashes also made Britain angry.',
        tier_l2: 'The naval race was a huge reason Britain and Germany became rivals, because Admiral Tirpitz’s 1898 and 1900 Naval Laws threatened Britain’s island food supplies, and the 1906 launch of HMS Dreadnought led to a bitter race ending 29–17. However, Kaiser Wilhelm II’s Weltpolitik, colonial clashes such as the Kruger telegram and Berlin-Baghdad Railway, and Britain’s shift into the 1904 Entente Cordiale and 1907 Triple Entente also worsened ties. Overall, the naval race turned suspicion into direct British security panic.',
        tier_l4:
          '<p>The Anglo-German naval race was arguably the single most decisive factor turning Britain against Germany between 1897 and 1912 because it struck directly at Britain’s island survival. Before 1898, Britain had no natural quarrel with Berlin. Yet Admiral Tirpitz’s 1898 and 1900 German Naval Laws constructed a modern High Seas Fleet concentrated in the North Sea—a day’s steaming from English ports. Because Britain imported most of its food and depended on the Royal Navy to protect global trade, London read Tirpitz’s "Risk Fleet" as an existential threat. Once HMS Dreadnought launched in 1906, wiping out older fleets and sparking the 1909 "We want eight!" scare, British and German voters alike came to see each other as inevitable enemies.</p><p>However, the naval race was itself driven by a wider shift: Kaiser Wilhelm II’s aggressive foreign policy of Weltpolitik from 1897. Dismissing Bismarck’s continental restraint, the Kaiser demanded "a place in the sun", insulted Britain during the Boer War through his 1896 Kruger telegram, and clashed over African and Pacific spheres. Projects like the Berlin-Baghdad Railway alarmed British strategists guarding the Suez Canal and India long before dreadnought construction peaked.</p><p>Furthermore, Britain’s decision to abandon Splendid Isolation through the 1904 Entente Cordiale with France and the 1907 Anglo-Russian Agreement worsened Anglo-German relations from Berlin’s side. Kaiser Wilhelm II viewed the resulting Triple Entente as deliberate encirclement, pushing Germany to rely even more heavily on its military and naval build-up—while Moroccan confrontations in 1905 and 1911 tested Anglo-French solidarity against Berlin.</p><p>In truth, these causes fed one another: Weltpolitik created colonial friction and justified Tirpitz’s Naval Laws, while the Dreadnought race forced Britain to move naval squadrons into the North Sea and rely on France’s fleet in the Mediterranean via the 1912 naval agreement.</p><p>Overall, while Weltpolitik and colonial ambitions planted the seeds of distrust, the Anglo-German naval race was the primary reason relations broke down irreparably, because only a rival North Sea battle fleet threatened Britain’s survival directly enough to end Splendid Isolation permanently.</p>',
      },
    },
    four_corners: {
      prompt: 'What worried Britain most about Germany between 1897 and 1912?',
      corners: [
        { label: 'Tirpitz’s North Sea Fleet', summary: 'Directly threatened Britain’s food supply and island defence.' },
        { label: 'HMS Dreadnought Race', summary: 'Wiped out older warships and inflamed British public opinion.' },
        { label: 'Kaiser’s Weltpolitik', summary: 'Boastful speeches and Kruger telegram showed hostile ambition.' },
        { label: 'Baghdad Railway & Colonies', summary: 'Threatened Suez routes and British imperial trade.' },
      ],
    },
  },

  // ==========================================================================
  // LESSON 3 (KT 1.3): International Crises: Morocco & the Balkans (1905–1913)
  // ==========================================================================
  {
    id: 'lesson_1_3',
    num: '03',
    ktNum: 1,
    prefix: 'KT 1.3',
    thematic_strand: 'International Crises 1905–1913',
    title: 'KT 1.3: International Crises: Morocco (1905 & 1911) & the Balkans (1908–1913)',
    enquiry: 'How did crises in Morocco and the Balkans push Europe closer to general war between 1905 and 1913?',
    datesBadge: '1905–1913',
    topicLabel: 'Part 1 (KT1): The Causes of the First World War, 1894–1914',
    specification_anchor:
      '1.3 International Crises: The Moroccan Crises (Tangier 1905, Algeciras 1906, Agadir 1911) and their impact on international relations; The Balkan Crises (Bosnian Crisis 1908–09, First and Second Balkan Wars 1912–13) and rising Slav nationalism.',
    learning_objective:
      'Explain how the Moroccan Crises (1905, 1911) and Balkan Crises (1908–09, 1912–13) strengthened the Entente, humiliated Russia, and inflamed Slav nationalism.',
    banner_image: '/images/aqa_conflict_ww1/l03_banner_algeciras_1906.jpg',
    banner_caption:
      'European diplomats seated at the 1906 Algeciras Conference, where Germany’s attempt to split the Entente Cordiale backfired completely (Public Domain).',
    bridges: ['Tangier 1905', 'Agadir 1911', 'Bosnian Crisis 1908', 'Balkan Wars', 'Powder Keg 1913'],
    stages: [
      {
        stage: 1,
        date: '1905–1906',
        title: 'First Moroccan Crisis: Tangier & Algeciras',
        tag: '🇲🇦 TANGIER & ALGECIRAS',
        actor: 'Kaiser Wilhelm II, France & Britain',
        trigger: 'Kaiser’s Tangier Landing (1905), testing the new Entente Cordiale.',
        desc: 'Moroccan Crises • Tangier 1905 • Algeciras 1906 • Entente Cordiale strengthened',
        connective: 'Left Germany diplomatically isolated and pushed Britain and France into secret military talks.',
        question: 'Why did the First Moroccan Crisis (1905–06) backfire on Germany?',
        level_4:
          'When Kaiser Wilhelm II rode into Tangier in 1905 to challenge French control and split the Entente, the 1906 Algeciras Conference backed France with British and Russian support, isolating Germany.',
        image: '/images/aqa_conflict_ww1/l03_b1_wilhelm_tangier_1905.jpg',
        image_alt: '1905 press photograph of Kaiser Wilhelm II riding a white horse through the streets of Tangier, Morocco',
        caption:
          'Kaiser Wilhelm II riding into Tangier in March 1905 to declare support for Moroccan independence against France (Public Domain).',
        vss_mode: 'photo',
        vss_stat: '1905–06 • Germany Outvoted 10–3',
        vss_html:
          'Germany tried to break the Entente at <strong>Tangier (1905)</strong>, but Britain backed France at <strong>Algeciras (1906)</strong>.',
        paragraphs: [
          '<span class="para-ref">[1.1]</span> In 1905, Germany launched the first of two <strong>Moroccan Crises</strong> to test whether Britain would truly stand by France. Riding a white horse into the port of <strong>Tangier (1905)</strong>, Kaiser Wilhelm II declared Morocco an independent nation and demanded an international conference. Berlin hoped Britain would abandon France and shatter the year-old Entente Cordiale.',
          '<span class="para-ref">[1.2]</span> Instead, Germany’s bullying backfired at the <strong>Algeciras (1906)</strong> Conference. Britain, Russia, Spain, and even Italy backed French rights in Morocco; only Austria-Hungary stood firmly with Berlin. Humiliated and feeling encircled, Germany watched Britain and France begin secret army staff talks—turning a friendly colonial deal into a real military understanding.',
        ],
      },
      {
        stage: 2,
        date: '1911',
        title: 'Second Moroccan Crisis: The Agadir Gunboat',
        tag: '🚢 AGADIR 1911',
        actor: 'Germany (SMS Panther), France & Britain (Lloyd George)',
        trigger: 'Dispatch of SMS Panther to Agadir (July 1911), triggering war scares in London.',
        desc: 'Agadir 1911 • SMS Panther • Mansion House speech • 1912 naval pact',
        connective: 'Convinced Britain that Germany sought Atlantic naval bases and hardened Anglo-French planning.',
        question: 'How did the 1911 Agadir crisis unite Britain and France against Germany?',
        level_4:
          'Germany sent the gunboat SMS Panther to Agadir in 1911 demanding French Congo territory, sparking David Lloyd George’s Mansion House war warning and leading directly to the 1912 Anglo-French naval pact.',
        image: '/images/aqa_conflict_ww1/l03_b2_sms_panther_agadir_1911.jpg',
        image_alt: 'Archival photograph of the Imperial German Navy gunboat SMS Panther steaming at sea',
        caption:
          'The German gunboat SMS Panther, sent to the Atlantic port of Agadir in July 1911 during the Second Moroccan Crisis (Public Domain).',
        vss_mode: 'caviglioli_svg',
        svgConfig: {
          type: 'flow',
          kicker: 'AGADIR GUNBOAT CRISIS (1911)',
          steps: [
            { label: 'July 1911', sub1: 'SMS Panther', sub2: 'sent to Agadir' },
            { label: 'British Alarm', sub1: 'Lloyd George', sub2: 'Mansion House warning' },
            { label: '1912 Pact', sub1: 'Royal Navy guards', sub2: 'Channel for France' },
          ],
        },
        vss_stat: '1911 • Gunboat Diplomacy Fails',
        vss_html:
          'Sending <em>SMS Panther</em> to <strong>Agadir (1911)</strong> alarmed Britain and triggered closer Anglo-French naval planning.',
        paragraphs: [
          '<span class="para-ref">[2.1]</span> Six years later, a revolt against Morocco’s Sultan saw French troops enter Fez. Germany immediately sent the gunboat <em>SMS Panther</em> to the Moroccan Atlantic port of <strong>Agadir (1911)</strong>, demanding huge chunks of the French Congo in compensation. Berlin expected Britain to stay neutral over a dusty African harbour.',
          '<span class="para-ref">[2.2]</span> Instead, London panicked that Germany wanted an Atlantic naval base threatening British shipping lanes. Chancellor of the Exchequer David Lloyd George warned publicly in his Mansion House speech that Britain would fight rather than accept humiliation. Germany settled for tiny Congo swamps, while Britain and France sealed the 1912 naval pact to guard France’s northern coast.',
        ],
      },
      {
        stage: 3,
        date: '1908–1909',
        title: 'The Bosnian Crisis: Austria Annexes Bosnia',
        tag: '🗺️ BOSNIA 1908',
        actor: 'Austria-Hungary, Serbia, Russia & Germany',
        trigger: 'Austrian Annexation of Bosnia-Herzegovina (1908), humiliating Serbia and Russia.',
        desc: 'Bosnian Crisis (1908–09) • Slavic peoples • Serbian fury • Russian humiliation',
        connective: 'Left Russia determined never to back down again and pushed Serbian nationalists into terror plots.',
        question: 'Why did the Bosnian Crisis (1908–09) leave Russia and Serbia bitterly resentful?',
        level_4:
          'Austria-Hungary annexed Bosnia in 1908 with German backing, forcing an unprepared Russia to back down while blocking Serbia’s dream of uniting Slavs, creating vows never to retreat again.',
        image: '/images/aqa_conflict_ww1/l03_b3_bosnian_crisis_1908.jpg',
        image_alt: '1908 French newspaper Le Petit Journal cover showing Emperor Franz Joseph grabbing Bosnia while European rivals watch',
        caption:
          'Cover of Le Petit Journal (October 1908) showing Austria-Hungary seizing Bosnia while the Ottoman Sultan and rival powers react (Public Domain).',
        vss_mode: 'photo',
        vss_stat: '1908–09 • Russia Forced to Retreat',
        vss_html:
          'In the <strong>Bosnian Crisis (1908–09)</strong>, Austria-Hungary seized Bosnia with German backing, humiliating Serbia and Russia.',
        paragraphs: [
          '<span class="para-ref">[3.1]</span> While Morocco poisoned western Europe, explosive <strong>Balkan Crises</strong> tore at the south-east. As the old Ottoman Empire weakened, Austria-Hungary and Russia both coveted the Balkan crossroads. Meanwhile, independent <strong>Serbia</strong> championed <strong>Slav nationalism</strong>, hoping to unite Serbs, Croats, and Bosnians—including millions living inside Austria-Hungary.',
          '<span class="para-ref">[3.2]</span> In October 1908, Austria-Hungary sparked the <strong>Bosnian Crisis (1908–09)</strong> by formally annexing Bosnia-Herzegovina, shattering Serbian dreams of a Greater Serbia. Serbia appealed to Russia, fellow Slavs, for help. Yet when Germany threatened war alongside Vienna, a still-recovering Russia was forced to back down in humiliation—vowing silently never to yield again.',
        ],
      },
      {
        stage: 4,
        date: '1912–1913',
        title: 'First & Second Balkan Wars',
        tag: '⚔️ BALKAN WARS',
        actor: 'Serbia, Bulgaria, Greece, Montenegro & Ottoman Empire',
        trigger: 'Two Balkan Wars (1912–13), doubling Serbia’s size and alarm in Vienna.',
        desc: 'First and Second Balkan Wars (1912–13) • Balkan League • Serbia doubled • Austrian dread',
        connective: 'Turned Serbia into an emboldened regional rival determined to challenge Austria-Hungary next.',
        question: 'How did the Balkan Wars of 1912–13 alarm Austria-Hungary?',
        level_4:
          'Serbia emerged from the First and Second Balkan Wars with twice its territory and battle-hardened confidence, convincing Austria-Hungary that Serbian nationalism had to be crushed soon.',
        image: '/images/aqa_conflict_ww1/l03_b4_serbian_infantry_1912.jpg',
        image_alt: '1912 archival photograph of Serbian infantry soldiers on a skirmish line during the First Balkan War',
        caption:
          'Serbian infantrymen in action during the First Balkan War (1912), which doubled Serbia’s territory and alarmed Vienna (Public Domain).',
        vss_mode: 'caviglioli_svg',
        svgConfig: {
          type: 'flow',
          kicker: 'THE TWO BALKAN WARS (1912–13)',
          steps: [
            { label: '1912 War', sub1: 'Balkan League', sub2: 'drove out Ottomans' },
            { label: '1913 War', sub1: 'Allies fought', sub2: 'Bulgaria for land' },
            { label: 'Serbia Grows', sub1: 'Doubled size;', sub2: 'Vienna alarmed' },
          ],
        },
        vss_stat: '1912–13 • Serbia Doubles in Size',
        vss_html:
          'Victory in the <strong>First and Second Balkan Wars (1912–13)</strong> doubled Serbia’s size and convinced Vienna Serbia must be stopped.',
        paragraphs: [
          '<span class="para-ref">[4.1]</span> Chaos deepened during the <strong>First and Second Balkan Wars (1912–13)</strong>. First, Serbia, Greece, Bulgaria, and Montenegro formed the Balkan League and drove Ottoman forces from nearly all of Europe in 1912. Months later in 1913, the victors quarrelled over spoils, and Bulgaria lost territory to Serbia and Greece.',
          '<span class="para-ref">[4.2]</span> Serbia emerged as the big winner: its territory and population nearly doubled, and its army stood battle-hardened and proud. Yet Austria-Hungary blocked Serbia from winning an Adriatic seaport by backing a new state, Albania. Across Vienna, generals warned that triumphant Serbia would soon try to tear Bosnia away from the Habsburg Empire.',
        ],
      },
      {
        stage: 5,
        date: '1913–1914',
        title: 'Impact on International Relations by 1914',
        tag: '🌋 THE POWDER KEG',
        actor: 'Triple Entente vs Central Powers',
        trigger: 'Moroccan gambles and Balkan wars cemented British-French planning while binding Berlin to Austria-Hungary.',
        desc: 'impact on international relations • Russian rearmament • Entente solidarity • Austrian urgency',
        connective: 'International relations hardened from 1905 to 1913, leaving Europe braced for the next spark.',
        question: 'How did the Moroccan and Balkan crises change relations from 1905 to 1913?',
        level_4:
          'Repeated crises between 1905 and 1913 forged tighter Anglo-French defence ties, left Russia determined to defend Serbia, and convinced Austria-Hungary and Germany that a reckoning was near.',
        concept_widget: {
          type: 'causal_stepper',
          eyebrow: 'Crisis Impact Comparison',
          title: 'Morocco vs the Balkans: Who Gained and Who Lost?',
          default_index: 0,
          caption: 'Compare how Western colonial clashes and Eastern Balkan wars pushed both camps closer to conflict.',
          steps: [
            {
              tab_label: '1. Morocco (West)',
              date: '1905 & 1911',
              badge: 'Entente Hardens',
              color: '#1d4ed8',
              title: 'Germany’s Tactics Unified Britain & France',
              prose: 'Twice trying to split the Entente at Tangier and Agadir backfired, leaving Germany isolated while Britain and France launched army and naval plans.',
              so_what: 'Turned Britain from a lukewarm friend into France’s likely wartime partner.',
            },
            {
              tab_label: '2. Balkans (East)',
              date: '1908 & 1912–13',
              badge: 'Slav Flashpoint',
              color: '#b91c1c',
              title: 'Serbia & Austria Locked on a Collision Course',
              prose: 'Bosnia’s annexation humiliated Russia, while Serbia’s 1912–13 victories terrified Vienna into wanting a decisive blow against Belgrade.',
              so_what: 'Created the exact regional spark—Austro-Serbian hatred—that erupted in Sarajevo.',
            },
          ],
        },
        vss_mode: 'caviglioli_svg',
        svgConfig: {
          type: 'balance',
          leftHeader: 'MOROCCAN IMPACT',
          rightHeader: 'BALKAN IMPACT',
          leftItems: [
            { title: 'Entente Tightened', sub: 'UK-French military talks' },
            { title: 'Berlin Isolated', sub: 'Only Austria stood firm' },
          ],
          rightItems: [
            { title: 'Russia Humiliated', sub: 'Vowed never to yield' },
            { title: 'Serbia Emboldened', sub: 'Vienna sought showdown' },
          ],
        },
        vss_stat: '1905–13 • No Margin Left for Peace',
        vss_html:
          'Together, the Moroccan and Balkan crises tightened alliances, fired rising <strong>Slav nationalism</strong>, and left Europe on a knife-edge.',
        paragraphs: [
          '<span class="para-ref">[5.1]</span> Looking back across 1905 to 1913, the <strong>impact on international relations</strong> was unmistakable. Germany’s Moroccan gambles failed to split Britain and France; instead, they accelerated joint British-French army and navy planning. Meanwhile, Berlin felt forced to stand ever closer behind Austria-Hungary, its sole remaining dependable ally.',
          '<span class="para-ref">[5.2]</span> In eastern Europe, the Balkan powder keg simmered dangerously. Serbia’s secret nationalist groups smuggled weapons across the Bosnian border, while Russia vowed never to endure another 1908 humiliation. By the end of 1913, diplomats across Europe openly wondered not whether war would come, but where the next fatal spark would fall.',
        ],
      },
    ],
    sources: [
      {
        letter: 'A',
        title: 'French Diplomat Watches the 1906 Algeciras Conference',
        type: 'text',
        quote:
          'Germany came to Algeciras expecting to scatter our friends like autumn leaves. Instead, England stood squarely beside France at every vote, Russia backed us, and even Italy slipped quietly from Berlin’s grasp.',
        provenance: 'Adapted from a private letter by a French diplomat attending the Algeciras Conference, March 1906.',
        question_badge: 'Diplomatic Outcome',
        question: 'What does Source A reveal about Germany’s failure at Algeciras in 1906?',
        model_answer:
          'Source A shows that Germany’s plan to break the Entente Cordiale backfired completely, because Britain, Russia, and even Italy supported France, leaving Germany isolated alongside Austria-Hungary.',
        context:
          'Germany received only Austria-Hungary’s and Morocco’s support in key Algeciras votes, deepening Berlin’s fear of encirclement.',
        discussion_prompt:
          'Why did Italy’s vote at Algeciras worry German military planners so much?',
      },
      {
        letter: 'B',
        title: 'Leonard Raven-Hill, "The Boiling Point" (Punch, 2 October 1912)',
        type: 'image',
        image: '/images/aqa_conflict_ww1/l03_src_b_punch_boiling_point_1912.jpg',
        image_alt: 'October 1912 Punch cartoon showing the Great Powers sitting desperately on the lid of a steaming cauldron labelled Balkan Troubles',
        caption:
          'Leonard Raven-Hill, "The Boiling Point" (Punch, 2 October 1912), depicting Britain, Germany, Russia, France, and Austria trying to hold down the Balkan cauldron (Public Domain).',
        provenance: 'Political cartoon by Leonard Raven-Hill in Punch, 2 October 1912, on the eve of the First Balkan War.',
        question_badge: 'AQA Visual Source Utility',
        question: 'Source B shows that the Balkans threatened European peace in 1912. How do you know?',
        model_answer:
          'The cartoon depicts the great powers straining desperately to sit on the lid of a furiously steaming pot labelled "Balkan Troubles", warning that rising nationalism in the Balkans could explode and engulf all Europe.',
        context:
          'Published days before Serbia, Greece, Bulgaria, and Montenegro attacked the Ottoman Empire in October 1912, Britain feared Balkan wars would drag Russia and Austria into conflict.',
        discussion_prompt:
          'Notice how the great powers are shown working together to hold the lid down in 1912—why had that cooperation vanished by July 1914?',
      },
      {
        letter: 'C',
        title: 'David Lloyd George’s Mansion House Speech (21 July 1911)',
        type: 'text',
        quote:
          'I would make great sacrifices to preserve peace. But if a situation were forced upon us in which peace could only be preserved by allowing Britain to be treated where her interests are vitally affected as if she were of no account, peace at that price would be a humiliation intolerable for a great country to endure.',
        provenance: 'Adapted from Chancellor David Lloyd George’s Mansion House speech in London during the Agadir Crisis, 21 July 1911.',
        question_badge: 'Warning & Deterrence',
        question: 'How does Source C show Britain’s reaction to the Agadir Crisis of 1911?',
        model_answer:
          'Source C shows a senior British minister publicly warning Germany that Britain would rather go to war than be bullied or ignored after Berlin sent SMS Panther to Agadir.',
        context:
          'Lloyd George had previously been seen as a peaceful Liberal reformer, so his tough warning shocked Berlin and forced Germany to settle for small Congo land.',
        discussion_prompt:
          'Why did a tough warning from a known pacifist-leaning politician carry extra weight in Berlin?',
      },
      {
        letter: 'D',
        title: 'Serbian Prime Minister Nikola Pašić After the Balkan Wars (1913)',
        type: 'text',
        quote:
          'The first round is won; now we must prepare for the second round against Austria. Bosnia cannot remain forever under Vienna’s rule while millions of Serbs look to Belgrade for their freedom.',
        provenance: 'Adapted from remarks attributed to Serbian Prime Minister Nikola Pašić following the Second Balkan War, 1913.',
        question_badge: 'Slav Nationalism',
        question: 'What does Source D suggest about Serbian aims after the 1912–13 Balkan Wars?',
        model_answer:
          'Source D reveals that after defeating the Ottomans and Bulgaria, Serbian leaders saw conflict with Austria-Hungary as the next inevitable step to liberate Slavs in Bosnia.',
        context:
          'Austria-Hungary’s blocking of Serbia’s Adriatic port and annexation of Bosnia turned Serbian-Austrian relations into a bitter feud.',
        discussion_prompt:
          'How does Source D help explain why Austrian generals feared Serbia so deeply by 1914?',
      },
      {
        letter: 'E',
        title: 'Austrian Foreign Minister Count Berchtold to German Ambassadors (1913)',
        type: 'text',
        quote:
          'Every month that passes strengthens Serbia and weakens our Empire’s hold over its southern Slav subjects. Unless Vienna speaks with steel and finality next time Belgrade challenges us, Austria-Hungary will break apart.',
        provenance: 'Adapted from Austro-Hungarian diplomatic correspondence reflecting Count Berchtold’s views after the Balkan Wars, 1913.',
        question_badge: 'Austrian Urgency',
        question: 'Why did Austrian leaders feel in Source E that they could no longer compromise with Serbia?',
        model_answer:
          'Source E shows Vienna feared Serbian nationalism would inspire its own Slav minorities to rebel and break up the Austro-Hungarian Empire unless Serbia was crushed decisively.',
        context:
          'By late 1913, hawks in Vienna—led by Chief of Staff Conrad von Hötzendorf—were actively looking for an excuse to crush Serbia once and for all.',
        discussion_prompt:
          'When both Serbia (Source D) and Austria-Hungary (Source E) believed conflict was unavoidable, how much room remained for diplomacy?',
      },
    ],
    vocab: [
      { term: 'Moroccan Crises', definition: 'Two international confrontations in 1905–06 and 1911 when Germany challenged French control in Morocco.' },
      { term: 'Tangier', definition: 'Moroccan port where Kaiser Wilhelm II landed in 1905 to oppose France and test the Entente Cordiale.' },
      { term: 'Algeciras', definition: '1906 Spanish conference where Britain and Russia backed France over Morocco, leaving Germany isolated.' },
      { term: 'Agadir', definition: 'Moroccan Atlantic port where Germany sent the gunboat SMS Panther in 1911, alarming Britain.' },
      { term: 'Bosnian Crisis', definition: 'The 1908–09 crisis caused when Austria-Hungary annexed Bosnia, humiliating Serbia and Russia.' },
      { term: 'Balkan Wars', definition: 'Two wars in 1912 and 1913 that drove out most Ottoman rule and doubled Serbia’s size.' },
      { term: 'Slav nationalism', definition: 'The desire of Slavic peoples in the Balkans, led by Serbia, to unite in independent states free from Austrian rule.' },
      { term: 'Mansion House speech', definition: 'David Lloyd George’s July 1911 London speech warning Germany that Britain would fight rather than face humiliation.' },
    ],
    vocab_cloze_text:
      'During the [Moroccan Crises], Kaiser Wilhelm II visited [Tangier] in 1905, only to see Germany isolated at [Algeciras] in 1906. Sending a gunboat to [Agadir] in 1911 sparked Lloyd George’s [Mansion House speech]. Meanwhile, Austria’s [Bosnian Crisis] and the 1912–13 [Balkan Wars] inflamed [Slav nationalism] across south-eastern Europe.',
    do_now: [
      { stage: 1, question: 'Which 1904 agreement settled colonial disputes between Britain and France?', answer: 'The Entente Cordiale', explanation: 'Britain and France resolved Moroccan and Egyptian disputes in 1904.' },
      { stage: 1, question: 'Which 1907 treaty completed the Triple Entente alongside Britain and France?', answer: 'The Anglo-Russian Agreement', explanation: 'Britain and Russia settled Asian differences in August 1907.' },
      { stage: 2, question: 'What was Kaiser Wilhelm II’s aggressive "World Policy" called?', answer: 'Weltpolitik', explanation: 'Weltpolitik demanded colonies and global naval prestige for Germany.' },
      { stage: 2, question: 'Which German gunboat project threatened Britain in the North Sea?', answer: 'Admiral Tirpitz’s Naval Laws', explanation: 'The 1898 and 1900 Naval Laws funded Germany’s High Seas Fleet.' },
      { stage: 3, question: 'Which 1906 British battleship made all older warships obsolete overnight?', answer: 'HMS Dreadnought', explanation: 'HMS Dreadnought sparked an intense Anglo-German building contest.' },
      { stage: 3, question: 'What fear did German commanders feel when facing France in the west and Russia in the east?', answer: 'A two-front war', explanation: 'The 1894 Franco-Russian Alliance forced Germany to plan for two fronts.' },
      { stage: 4, question: 'Which European empire controlled Alsace-Lorraine after 1871?', answer: 'Germany', explanation: 'France’s loss of Alsace-Lorraine kept Franco-German tension alive.' },
      { stage: 4, question: 'Which British policy did London abandon after the Boer War?', answer: 'Splendid Isolation', explanation: 'Britain sought European partnerships after 1902.' },
      { stage: 5, question: 'What final score did Britain and Germany reach in dreadnought battleships by 1914?', answer: '29 British to 17 German', explanation: 'Britain outbuilt Germany despite bitter public anxiety.' },
      { stage: 5, question: 'Why did German generals panic over Russia’s 1913 "Great Programme"?', answer: 'Russia would be stronger by 1917', explanation: 'New railways and troops threatened to erase Germany’s mobilisation lead.' },
    ],
    quiz: [
      { stage: 1, q: 'Where did Kaiser Wilhelm II land in March 1905 to challenge French influence in Morocco?', options: ['Tangier', 'Agadir', 'Algeciras', 'Sarajevo'], a: 'Tangier', explanation: 'The Kaiser rode a white horse into Tangier in 1905.' },
      { stage: 1, q: 'What did Germany hope the First Moroccan Crisis would do to Britain and France?', options: ['Split the Entente Cordiale', 'Create a Franco-German alliance', 'End the Franco-Russian pact', 'Give Morocco to Italy'], a: 'Split the Entente Cordiale', explanation: 'Berlin hoped Britain would abandon France over Morocco.' },
      { stage: 1, q: 'Which 1906 Spanish conference left Germany diplomatically isolated?', options: ['Algeciras', 'Versailles', 'Brest-Litovsk', 'Vienna'], a: 'Algeciras', explanation: 'Britain, Russia, Spain, and Italy backed France at Algeciras.' },
      { stage: 1, q: 'What new step did Britain and France take immediately after Algeciras?', options: ['Secret army staff talks', 'Signed the Triple Alliance', 'Disbanded their navies', 'Partitioned Belgium'], a: 'Secret army staff talks', explanation: 'Algeciras pushed London and Paris into joint military planning.' },
      { stage: 2, q: 'Which German gunboat arrived at Agadir in July 1911?', options: ['SMS Panther', 'HMS Dreadnought', 'SMS Nassau', 'RMS Lusitania'], a: 'SMS Panther', explanation: 'Germany sent SMS Panther to Agadir demanding French Congo land.' },
      { stage: 2, q: 'Why did London panic over Germany sending a warship to Agadir?', options: ['Britain feared a German Atlantic naval base', 'Morocco bordered Scotland', 'Agadir held British coal mines', 'France declared war on Britain'], a: 'Britain feared a German Atlantic naval base', explanation: 'A German port on the Atlantic threatened British shipping lanes.' },
      { stage: 2, q: 'Which British minister delivered the Mansion House war warning in July 1911?', options: ['David Lloyd George', 'Woodrow Wilson', 'Sir Douglas Haig', 'Winston Churchill'], a: 'David Lloyd George', explanation: 'Lloyd George warned Britain would fight rather than suffer humiliation.' },
      { stage: 2, q: 'What did Britain and France sign in 1912 as a result of the Agadir Crisis?', options: ['An Anglo-French naval pact', 'The Treaty of London', 'The Franco-Russian Alliance', 'The Treaty of Berlin'], a: 'An Anglo-French naval pact', explanation: 'Britain agreed to guard France’s northern coast.' },
      { stage: 3, q: 'Which Balkan region did Austria-Hungary formally annex in October 1908?', options: ['Bosnia-Herzegovina', 'Serbia', 'Bulgaria', 'Greece'], a: 'Bosnia-Herzegovina', explanation: 'Austria’s annexation of Bosnia triggered the Bosnian Crisis.' },
      { stage: 3, q: 'Which independent Balkan nation championed Slav nationalism and dreamed of uniting Serbs?', options: ['Serbia', 'Italy', 'Belgium', 'Ottoman Turkey'], a: 'Serbia', explanation: 'Serbia aimed to unite Slav peoples living under Austrian rule.' },
      { stage: 3, q: 'Why was Russia forced to back down during the 1908–09 Bosnian Crisis?', options: ['Germany threatened war alongside Vienna while Russia was still weak', 'Britain invaded Moscow', 'France ordered Russia to surrender', 'Serbia joined Austria-Hungary'], a: 'Germany threatened war alongside Vienna while Russia was still weak', explanation: 'Russia had not yet recovered from its 1905 defeat by Japan.' },
      { stage: 3, q: 'What did humiliated Russia resolve after the Bosnian Crisis?', options: ['Never to retreat before Vienna and Berlin again', 'To leave the Triple Entente', 'To abolish Slav nationalism', 'To sign the Triple Alliance'], a: 'Never to retreat before Vienna and Berlin again', explanation: 'Russia poured money into rearmament and vowed never to back down again.' },
      { stage: 4, q: 'Which coalition drove Ottoman forces from most of Europe in the First Balkan War (1912)?', options: ['The Balkan League', 'The Triple Alliance', 'The Entente Cordiale', 'The Black Hand'], a: 'The Balkan League', explanation: 'Serbia, Greece, Bulgaria, and Montenegro united as the Balkan League.' },
      { stage: 4, q: 'Which member of the Balkan League lost territory in the Second Balkan War (1913)?', options: ['Bulgaria', 'Austria-Hungary', 'France', 'Russia'], a: 'Bulgaria', explanation: 'Bulgaria quarrelled over spoils and lost land to Serbia and Greece.' },
      { stage: 4, q: 'How did the two Balkan Wars change Serbia’s position?', options: ['Serbia’s territory and population nearly doubled', 'Serbia lost Belgrade to Austria', 'Serbia became an Austrian province', 'Serbia disbanded its army'], a: 'Serbia’s territory and population nearly doubled', explanation: 'Serbia emerged larger, confident, and eager to challenge Austria.' },
      { stage: 4, q: 'Which new state did Austria-Hungary back to block Serbia from reaching the Adriatic Sea?', options: ['Albania', 'Poland', 'Belgium', 'Romania'], a: 'Albania', explanation: 'Creating Albania kept landlocked Serbia off the Adriatic coast.' },
      { stage: 5, q: 'What overall effect did the 1905 and 1911 Moroccan Crises have on the Entente?', options: ['They tightened Anglo-French army and navy planning', 'They broke the Entente Cordiale', 'They ended British fear of Germany', 'They united Britain and Berlin'], a: 'They tightened Anglo-French army and navy planning', explanation: 'German pressure made Britain and France cooperate far more closely.' },
      { stage: 5, q: 'Which country remained Germany’s only dependable great-power ally by 1913?', options: ['Austria-Hungary', 'Italy', 'Russia', 'Britain'], a: 'Austria-Hungary', explanation: 'Feeling isolated, Berlin clung tightly to Vienna.' },
      { stage: 5, q: 'What did secret Serbian nationalist groups do across the Bosnian border by 1913?', options: ['Smuggled weapons into Bosnia', 'Signed peace with Vienna', 'Supported Austrian taxes', 'Built German railways'], a: 'Smuggled weapons into Bosnia', explanation: 'Nationalist groups armed Bosnian Serb militants against Austrian rule.' },
      { stage: 5, q: 'Why did diplomats by late 1913 view European peace as hanging on a knife-edge?', options: ['Openly wondered where the next fatal spark would fall', 'All alliances had expired', 'Britain had disbanded the Royal Navy', 'Germany had annexed Belgium'], a: 'Openly wondered where the next fatal spark would fall', explanation: 'Cumulative crises left governments expecting another spark to explode.' },
    ],
    exam_practice: {
      q1: {
        type: 'aqa_source_know_4',
        marks: 4,
        sourceRef: 'B',
        question: 'Source B suggests that European leaders saw the Balkans as a dangerous threat to peace in 1912. How do you know? Explain your answer using Source B and your contextual knowledge. [4 marks]',
        tier_l1: 'Source B shows the great powers sitting on top of a boiling pot labelled Balkan Troubles. This shows they were scared it would explode into war.',
        tier_l2: 'Source B warns of danger because cartoonist Leonard Raven-Hill shows leaders of Britain, Germany, Russia, France, and Austria sitting desperately on the lid of a steaming cauldron labelled "Balkan Troubles". From contextual knowledge, the 1908–09 Bosnian Crisis had already humiliated Russia, and the First Balkan War broke out in October 1912, risking conflict between Austria-Hungary and Russia.',
        tier_l4:
          '<p>Source B clearly portrays the Balkans as a severe threat to European peace through its metaphor of an overheating pressure cooker. In Leonard Raven-Hill’s October 1912 <em>Punch</em> cartoon, the five European great powers perch anxiously atop a steaming cauldron labelled "Balkan Troubles," trying to stop the lid blowing off. From contextual knowledge, Austria-Hungary’s 1908 annexation of Bosnia had already angered Slav nationalists in Serbia and humiliated Russia; as the First Balkan War began in October 1912, statesmen feared any local clash between Serbia and Austria could pull all rival alliances into war.</p>',
      },
      q3: {
        type: 'aqa_account_8',
        marks: 8,
        question: 'Write an account of how the Moroccan Crises of 1905 and 1911 increased international tension in Europe. [8 marks]',
        tier_l1: 'In 1905 the Kaiser went to Tangier to challenge France, and in 1911 Germany sent a gunboat to Agadir. Both crises made Britain and France angry and work together against Germany.',
        tier_l2: 'First, Kaiser Wilhelm II landed at Tangier in 1905 hoping to split the new Entente Cordiale, but at the 1906 Algeciras Conference Britain and Russia backed France, isolating Germany and starting Anglo-French military talks. Second, in July 1911 Germany sent the gunboat SMS Panther to Agadir demanding French Congo land, alarming London into Lloyd George’s Mansion House war warning. Finally, the crisis hardened hostility and led directly to the 1912 Anglo-French naval agreement.',
        tier_l4:
          '<p>Between 1905 and 1911, Germany triggered two Moroccan Crises that badly misfired, hardening the division of Europe. First, in March 1905 Kaiser Wilhelm II rode into Tangier to champion Moroccan independence and test whether Britain would stand by its 1904 Entente Cordiale with France. Rather than splitting London and Paris, Berlin’s pressure backfired at the 1906 Algeciras Conference, where Britain, Russia, and even Italy voted with France. Left isolated with only Austria-Hungary, Germany deepened its encirclement fears while Britain and France launched secret army staff talks.</p><p>Second, tension flared more sharply in July 1911 when Germany sent the gunboat <em>SMS Panther</em> to the Atlantic port of Agadir, claiming to protect German citizens during Moroccan unrest while demanding French Congo territory. British ministers feared Germany was seeking an Atlantic naval base overlooking British trade routes, prompting Chancellor David Lloyd George’s tough Mansion House speech warning that Britain would fight rather than tolerate German bullying.</p><p>Ultimately, although Germany backed down for minor Congo swamps, both crises transformed international relations: they left Berlin bitterly humiliated while binding Britain and France into the 1912 naval agreement, ensuring British sea power stood ready alongside Paris before 1914.</p>',
      },
      q4: {
        type: 'aqa_essay_16_spag',
        marks: 20,
        question: '"The Balkan Crises were more dangerous to European peace than the Moroccan Crises between 1905 and 1913." How far do you agree with this statement? Explain your answer. [16 marks + 4 SPaG]',
        tier_l1: 'I agree because the Bosnian Crisis and Balkan Wars led straight to Sarajevo in 1914. However, the Moroccan Crises in 1905 and 1911 made Britain and France team up against Germany.',
        tier_l2: 'The Balkan Crises were more dangerous because the 1908–09 Bosnian Crisis humiliated Russia and inflamed Serbian Slav nationalism against Austria-Hungary, and the 1912–13 Balkan Wars doubled Serbia’s size until Vienna wanted war. However, the Moroccan Crises of 1905 (Tangier) and 1911 (Agadir) brought Britain close to war with Germany via Lloyd George’s Mansion House speech and created Anglo-French military and naval plans. Overall, Morocco hardened the Western Entente, while the Balkans supplied the deadly trigger.',
        tier_l4:
          '<p>There is strong evidence that the Balkan Crises between 1908 and 1913 posed the deadliest threat to European peace because they pitted the survival of an entire empire directly against Slav nationalism. When Austria-Hungary annexed Bosnia-Herzegovina in 1908, Serbia was outraged and Russia suffered a stinging diplomatic defeat under German threat, vowing never to yield again. By the end of the First and Second Balkan Wars (1912–13), victorious Serbia had nearly doubled in size and population, leaving Austrian leaders convinced their multi-ethnic empire would collapse unless Belgrade was crushed. Unlike colonial quarrels in Africa, neither Vienna nor Belgrade felt able to compromise in the Balkans.</p><p>Yet the Moroccan Crises of 1905 and 1911 were profoundly dangerous in a different way: they turned Britain from an uncommitted colonial partner into France’s active military ally against Germany. Kaiser Wilhelm II’s 1905 Tangier stunt failed at the 1906 Algeciras Conference, triggering secret Anglo-French army staff talks. When Germany sent <em>SMS Panther</em> to Agadir in 1911, David Lloyd George’s Mansion House speech warned publicly of war, and the resulting 1912 naval pact committed the Royal Navy to protect France’s northern coast.</p><p>Both sets of crises also intersected with the wider Alliance System and European rearmament. Moroccan humiliations convinced German generals they faced encirclement, making Berlin cling recklessly to Austria-Hungary, while Balkan defeats pushed Russia into its 1913 Great Programme of army expansion.</p><p>In conclusion, while the Moroccan Crises built the Western diplomatic and military fuse by locking Britain, France, and Germany into confrontation, the Balkan Crises were ultimately more dangerous to peace because they generated an irreconcilable life-or-death struggle between Serbia and Austria-Hungary that could not be bought off with colonial swaps.</p>',
      },
    },
    four_corners: {
      prompt: 'Which pre-1914 crisis did the most damage to European peace?',
      corners: [
        { label: 'Tangier & Algeciras (1905–06)', summary: 'Isolated Germany and launched secret Anglo-French army talks.' },
        { label: 'Bosnian Crisis (1908–09)', summary: 'Humiliated Russia and enraged Serbian nationalists.' },
        { label: 'Agadir Crisis (1911)', summary: 'Brought Britain to the brink of war and sealed the 1912 naval pact.' },
        { label: 'Balkan Wars (1912–13)', summary: 'Doubled Serbia and convinced Vienna Serbia had to be crushed.' },
      ],
    },
  },

  // ==========================================================================
  // LESSON 4 (KT 1.4): Outbreak of War: Sarajevo, July Crisis & Belgium (1914)
  // ==========================================================================
  {
    id: 'lesson_1_4',
    num: '04',
    ktNum: 1,
    prefix: 'KT 1.4',
    thematic_strand: 'International Crises 1905–1913',
    title: 'KT 1.4: Outbreak of War: Sarajevo, the July Crisis, Schlieffen Plan & Belgium (1914)',
    enquiry: 'How did the assassination in Sarajevo escalate through the July Crisis into a European war in August 1914?',
    datesBadge: 'June–Aug 1914',
    topicLabel: 'Part 1 (KT1): The Causes of the First World War, 1894–1914',
    specification_anchor:
      '1.4 Outbreak of war: Slav nationalism and relations between Serbia and Austria-Hungary; The assassination of Archduke Franz Ferdinand in Sarajevo (28 June 1914) by Gavrilo Princip and the Black Hand; The July Crisis, German Blank Cheque, mobilisation, the Schlieffen Plan, and the invasion of neutral Belgium (1839 Treaty of London) and declarations of war.',
    learning_objective:
      'Trace how the 28 June 1914 assassination of Archduke Franz Ferdinand triggered the July Crisis, Blank Cheque, Russian mobilisation, the Schlieffen Plan, and Britain’s entry over neutral Belgium.',
    banner_image: '/images/aqa_conflict_ww1/l04_banner_sarajevo_arrest_1914.jpg',
    banner_caption:
      'Austro-Hungarian police arresting a suspect in Sarajevo moments after the assassination of Archduke Franz Ferdinand on 28 June 1914 (Public Domain).',
    bridges: ['Sarajevo Murder', 'Blank Cheque', 'July Ultimatum', 'Mobilisation Chain', 'Neutral Belgium'],
    stages: [
      {
        stage: 1,
        date: '28 Jun 1914',
        title: 'Sarajevo: Assassination of Franz Ferdinand',
        tag: '🔫 SARAJEVO 1914',
        actor: 'Archduke Franz Ferdinand, Gavrilo Princip & the Black Hand',
        trigger: 'Assassination on 28 June 1914, killing the Austrian heir in Bosnia’s capital.',
        desc: 'Slav nationalism • Archduke Franz Ferdinand • Sarajevo • 28 June 1914 • Gavrilo Princip • Black Hand',
        connective: 'Gave Vienna the long-sought pretext to settle scores with Serbia by force.',
        question: 'Why did the Black Hand target Archduke Franz Ferdinand on 28 June 1914?',
        level_4:
          'Driven by Slav nationalism against Austrian rule, Bosnian Serb Gavrilo Princip of the Black Hand shot Archduke Franz Ferdinand in Sarajevo on 28 June 1914 to stop Austrian reforms and unite Bosnia with Serbia.',
        image: '/images/aqa_conflict_ww1/l04_b2_franz_ferdinand_car_1914.jpg',
        image_alt: 'Archduke Franz Ferdinand and Duchess Sophie boarding their open-top motorcar in Sarajevo on 28 June 1914',
        caption:
          'Archduke Franz Ferdinand and his wife Sophie stepping into their open-top car in Sarajevo shortly before Gavrilo Princip fired the fatal shots (Public Domain).',
        vss_mode: 'photo',
        vss_stat: '28 June 1914 • Sarajevo Murder',
        vss_html:
          'On <strong>28 June 1914</strong>, <strong>Gavrilo Princip</strong> of the <strong>Black Hand</strong> shot <strong>Archduke Franz Ferdinand</strong> in <strong>Sarajevo</strong>.',
        paragraphs: [
          '<span class="para-ref">[1.1]</span> By 1914, <strong>Slav nationalism</strong> had poisoned relations between Serbia and Austria-Hungary. In Belgrade, Serbian officers secretly funded the <strong>Black Hand</strong>, sworn to tear Bosnia from Vienna. Heir to the Austrian throne <strong>Archduke Franz Ferdinand</strong> announced a visit to Sarajevo on 28 June 1914. Because it was Serbia’s proudest national anniversary, Bosnian Serb militants saw an opportunity.',
          '<span class="para-ref">[1.2]</span> That morning, one Black Hand bomb bounced off the Archduke’s car, wounding officers behind him. Later, while visiting the injured men in hospital, Franz Ferdinand’s driver took a wrong turn and stalled right outside a café. Nineteen-year-old <strong>Gavrilo Princip</strong> stepped forward and fired two pistol shots, killing both the Archduke and his wife Sophie.',
        ],
      },
      {
        stage: 2,
        date: '5–23 Jul 1914',
        title: 'The German Blank Cheque & Austrian Ultimatum',
        tag: '📝 BLANK CHEQUE',
        actor: 'Kaiser Wilhelm II, Austria-Hungary & Serbia',
        trigger: 'German Blank Cheque (5 July) and Vienna’s impossible July Ultimatum.',
        desc: 'July Crisis • Blank Cheque • 48-hour ultimatum • Austria declares war',
        connective: 'Encouraged Vienna to reject diplomacy and launch a punitive war against Serbia.',
        question: 'How did the German Blank Cheque push Austria-Hungary into war with Serbia?',
        level_4:
          'Germany’s 5 July Blank Cheque promised unconditional military support to Austria-Hungary, emboldening Vienna to send Serbia an impossible ultimatum and declare war on 28 July despite Serbia accepting nearly every demand.',
        image: '/images/aqa_conflict_ww1/l04_b3_blank_cheque_allies.jpg',
        image_alt: 'German Kaiser Wilhelm II and Austro-Hungarian Emperor Franz Joseph I standing side by side in military uniform',
        caption:
          'Kaiser Wilhelm II and Austro-Hungarian Emperor Franz Joseph I; Germany’s 5 July 1914 "Blank Cheque" promised unconditional backing against Serbia (Public Domain).',
        vss_mode: 'caviglioli_svg',
        svgConfig: {
          type: 'flow',
          kicker: 'THE JULY CRISIS TIMELINE',
          steps: [
            { label: '5 July', sub1: 'German Blank', sub2: 'Cheque to Vienna' },
            { label: '23 July', sub1: 'Impossible 48-hr', sub2: 'ultimatum to Serbia' },
            { label: '28 July', sub1: 'Austria declares', sub2: 'war on Serbia' },
          ],
        },
        vss_stat: '5–28 July 1914 • Point of No Return',
        vss_html:
          'Germany’s <strong>Blank Cheque</strong> emboldened Austria to hand Serbia an impossible ultimatum during the <strong>July Crisis</strong>.',
        paragraphs: [
          '<span class="para-ref">[2.1]</span> Shocked monarchs across Europe expected Austria-Hungary to punish the Black Hand. Yet Vienna delayed for nearly a month to secure German backing first. On 5 July, Kaiser Wilhelm II issued the famous <strong>Blank Cheque</strong>, promising full German military support for whatever action Austria-Hungary took against Serbia—even if Russia intervened.',
          '<span class="para-ref">[2.2]</span> Emboldened during the <strong>July Crisis</strong>, Vienna delivered an intentionally humiliating 48-hour ultimatum to Belgrade on 23 July, demanding Austrian police operate inside Serbia. Desperate for peace, Serbia accepted nine of ten demands—yet Austria rejected the reply and declared war on 28 July, shelling Belgrade the next day.',
        ],
      },
      {
        stage: 3,
        date: '29 Jul–1 Aug 1914',
        title: 'Mobilisation & Germany’s Two-Front Gamble',
        tag: '🚂 MOBILISATION CHAIN',
        actor: 'Russia, Germany & France',
        trigger: 'Russian General Mobilisation (30 July), activating Germany’s Schlieffen timetable.',
        desc: 'Russian mobilisation • German declarations of war • France • Schlieffen Plan',
        connective: 'Put military railway schedules in charge of politics across Berlin, Paris, and St Petersburg.',
        question: 'Why did Russian mobilisation in July trigger German declarations of war?',
        level_4:
          'When Russia ordered full mobilisation on 30 July to protect Serbia, German generals insisted mobilisation meant war, forcing Germany to activate the Schlieffen Plan and declare war on Russia and France.',
        image: '/images/aqa_conflict_ww1/l04_b4_mobilisation_trains_1914.jpg',
        image_alt: '1914 press photograph of cheering French soldiers boarding mobilisation trains departing Paris in August 1914',
        caption:
          'Soldiers boarding mobilisation trains in Paris in August 1914 as rigid railway timetables swept Europe into war (Public Domain).',
        vss_mode: 'photo',
        vss_stat: '30 Jul – 3 Aug • Timetables Take Over',
        vss_html:
          'Russian <strong>mobilisation</strong> forced Germany to trigger the <strong>Schlieffen Plan</strong> and issue <strong>declarations of war</strong> on Russia and France.',
        paragraphs: [
          '<span class="para-ref">[3.1]</span> Remembering its 1908 Bosnian humiliation, Russia refused to abandon Serbia. On 30 July, Tsar Nicholas II ordered full Russian <strong>mobilisation</strong>—calling millions of reservists to railway stations. In Berlin, generals panicked: Germany’s entire strategy rested on striking France first while slow Russian railways were still gathering troops.',
          '<span class="para-ref">[3.2]</span> Because German commanders insisted mobilisation meant war, diplomacy collapsed within hours. Germany demanded Russia halt mobilisation, then issued rapid <strong>declarations of war</strong> against Russia on 1 August and France on 3 August. Now Berlin’s generals put their master war blueprint—the <strong>Schlieffen Plan</strong>—into immediate motion.',
        ],
      },
      {
        stage: 4,
        date: '4 Aug 1914',
        title: 'The Schlieffen Plan & Neutral Belgium',
        tag: '🇧🇪 BELGIAN NEUTRALITY',
        actor: 'Germany, Belgium & Britain',
        trigger: 'German Invasion of Neutral Belgium (4 August 1914), violating the 1839 Treaty of London.',
        desc: 'invasion of neutral Belgium • 1839 Treaty of London • scrap of paper • Britain enters war',
        connective: 'United a divided British Cabinet behind entering a continental war.',
        question: 'Why did Germany’s invasion of neutral Belgium bring Britain into the war?',
        level_4:
          'To swing rapidly around French border forts under the Schlieffen Plan, Germany invaded neutral Belgium on 4 August 1914, breaking the 1839 Treaty of London and forcing Britain to declare war.',
        concept_widget: {
          type: 'causal_stepper',
          eyebrow: 'Britain’s Decision (August 1914)',
          title: 'Why Did Britain Finally Declare War on 4 August?',
          default_index: 0,
          caption: 'Step through the three linked reasons Britain entered the First World War.',
          steps: [
            {
              tab_label: '1. 1839 Treaty of London',
              date: '4 August 1914',
              badge: 'Moral & Legal Trigger',
              color: '#b91c1c',
              title: 'Defending Neutral Belgium ("A Scrap of Paper")',
              prose: 'Britain had guaranteed Belgian neutrality in the 1839 Treaty of London. When Germany invaded Belgium—mocking the treaty as a "scrap of paper"—wavering British ministers united.',
              so_what: 'Gave Britain an unmistakable moral cause backed by Parliament and public opinion.',
            },
            {
              tab_label: '2. Channel Coast Security',
              date: 'Strategic Defence',
              badge: 'Island Safety',
              color: '#1d4ed8',
              title: 'Stopping Germany Holding Belgian Ports',
              prose: 'Britain could never allow a hostile power to seize Antwerp or Ostend directly across the narrow English Channel.',
              so_what: 'Protected Britain’s home ports and shipping lanes.',
            },
            {
              tab_label: '3. Entente Obligations',
              date: '1904–1912 Ties',
              badge: 'France & Russia',
              color: '#047857',
              title: 'Could Britain Abandon France?',
              prose: 'Under the 1912 naval agreement, France had left its northern coast unguarded trusting the Royal Navy—and Britain dared not face a German-dominated Europe alone.',
              so_what: 'Turned a five-nation continental crisis into a global British Empire war.',
            },
          ],
        },
        vss_mode: 'caviglioli_svg',
        svgConfig: {
          type: 'flow',
          kicker: 'HOW BELGIUM BROUGHT BRITAIN IN',
          steps: [
            { label: 'Schlieffen Plan', sub1: 'Swept through', sub2: 'neutral Belgium' },
            { label: '1839 Treaty', sub1: 'Germany mocked', sub2: '"scrap of paper"' },
            { label: '4 Aug 1914', sub1: 'Britain declared', sub2: 'war on Germany' },
          ],
        },
        vss_stat: '4 Aug 1914 • 1839 Treaty Violated',
        vss_html:
          'Germany’s <strong>invasion of neutral Belgium</strong> broke the <strong>1839 Treaty of London</strong>, bringing Britain into the war.',
        paragraphs: [
          '<span class="para-ref">[4.1]</span> Under the <strong>Schlieffen Plan</strong>, Germany aimed to defeat France in six weeks by bypassing heavy French border forts through <strong>neutral Belgium</strong>. On 2 August, Berlin demanded free passage for German troops. Brave King Albert I of Belgium refused, declaring his country was "a nation, not a road".',
          '<span class="para-ref">[4.2]</span> Germany’s <strong>invasion</strong> of neutral Belgium on 4 August gave Britain its decisive legal and moral trigger. Under the <strong>1839 Treaty of London</strong>, Britain had sworn to defend Belgian neutrality. German Chancellor Bethmann-Hollweg furiously called the treaty a mere "scrap of paper", yet Britain sent an ultimatum—and declared war at 11 p.m. that night.',
        ],
      },
      {
        stage: 5,
        date: 'Aug 1914',
        title: 'Who Was Most to Blame for the Outbreak?',
        tag: '⚖️ RESPONSIBILITY DEBATE',
        actor: 'All Five European Great Powers',
        trigger: 'August Guns & Cheering Crowds, plunging Europe into four years of world war.',
        desc: 'Fischer thesis vs Sleepwalkers • Blank Cheque • Russian mobilisation • shared blame',
        connective: 'Set the Central Powers against the Triple Entente across every continent by late August.',
        question: 'Why do historians still disagree over who was most to blame for war?',
        level_4:
          'Some historians blame Germany’s Blank Cheque and Schlieffen timetable most, while others argue Austria-Hungary’s attack on Serbia, Russian mobilisation, and the Entente’s misjudgements mean all powers sleepwalked into war.',
        vss_mode: 'caviglioli_svg',
        svgConfig: {
          type: 'balance',
          leftHeader: 'GERMAN & AUSTRIAN BLAME',
          rightHeader: 'SHARED / SYSTEM BLAME',
          leftItems: [
            { title: 'Blank Cheque (5 Jul)', sub: 'Berlin pushed Vienna' },
            { title: 'Belgian Invasion', sub: 'Widened war to Britain' },
          ],
          rightItems: [
            { title: 'Black Hand & Serbia', sub: 'Lit the Sarajevo fuse' },
            { title: 'Russian Mobilisation', sub: 'Locked timetables in' },
          ],
        },
        vss_stat: 'Aug 1914 • Germany vs Sleepwalkers',
        vss_html:
          'Historians debate whether Germany’s <strong>Blank Cheque</strong> and <strong>Schlieffen Plan</strong> caused war or whether all powers stumbled in together.',
        paragraphs: [
          '<span class="para-ref">[5.1]</span> Within weeks of Sarajevo, five great powers and their global empires were locked in war. Historians still argue fiercely over blame. One school stresses German responsibility: issuing the Blank Cheque, declaring war on Russia and France, and invading Belgium under an inflexible Schlieffen Plan.',
          '<span class="para-ref">[5.2]</span> Other historians argue Europe "sleepwalked" into disaster together. Serbian intelligence officers armed the Black Hand; Austria-Hungary chose war on 28 July; Russia escalated first to general mobilisation; and British ambiguity failed to deter Berlin until too late. Across London, Paris, Berlin, and Vienna, cheering crowds greeted August—expecting victory by Christmas.',
        ],
      },
    ],
    sources: [
      {
        letter: 'A',
        title: 'The Black Hand Constitution & Oath (Belgrade, 1911)',
        type: 'text',
        quote:
          'To realise the national ideal—the union of all Serbs—this organisation prefers revolutionary struggle to cultural work. Any member joining swears before God and Serbia to carry out every order unconditionally and to take any secret into the grave.',
        provenance: 'Adapted from the Constitution of Ujedinjenje ili Smrt ("Unification or Death", the Black Hand), 1911.',
        question_badge: 'Slav Nationalism',
        question: 'What does Source A reveal about the methods and goals of the Black Hand?',
        model_answer:
          'Source A reveals that the Black Hand sought the union of all Serbs through secret, violent "revolutionary struggle" rather than peaceful politics, demanding total obedience from recruits like Gavrilo Princip.',
        context:
          'Headed by Serbian military intelligence chief Dragutin Dimitrijević ("Apis"), the Black Hand armed young Bosnian Serbs for the 28 June 1914 Sarajevo plot.',
        discussion_prompt:
          'Why did Source A’s goal of uniting "all Serbs" make peaceful compromise with Austria-Hungary almost impossible?',
      },
      {
        letter: 'B',
        title: 'F. H. Townsend, "Bravo, Belgium!" (Punch, 12 August 1914)',
        type: 'image',
        image: '/images/aqa_conflict_ww1/l04_src_b_punch_bravo_belgium_1914.jpg',
        image_alt: 'August 1914 Punch cartoon showing a young Belgian boy with a stick blocking a towering German soldier from passing a gate marked No Thoroughfare',
        caption:
          'F. H. Townsend, "Bravo, Belgium!" (Punch, 12 August 1914), depicting tiny Belgium blocking giant Germany at the border gate (Public Domain).',
        provenance: 'Political cartoon by F. H. Townsend published in Punch magazine, 12 August 1914.',
        question_badge: 'AQA Visual Source Support',
        question: 'Source B supports British anger at Germany’s invasion of Belgium. How do you know?',
        model_answer:
          'The cartoon shows a brave young Belgian boy standing before a gate marked "No Thoroughfare" against a heavily armed German bully trampling crops, glorifying Belgian resistance and backing Britain’s 4 August decision to defend the 1839 Treaty of London.',
        context:
          'Published eight days after Britain declared war, Punch rallied public support behind the war effort by framing Germany as an oath-breaking aggressor.',
        discussion_prompt:
          'How does Source B use emotion and age difference to persuade British readers that entering the war was a moral duty?',
      },
      {
        letter: 'C',
        title: 'Serbia’s Official Reply to the Austrian Ultimatum (25 July 1914)',
        type: 'text',
        quote:
          'The Royal Serbian Government condemns all propaganda directed against Austria-Hungary and will arrest any accomplice on Serbian soil. However, we cannot allow Austro-Hungarian officials to sit inside Serbian courts, as this violates Serbia’s constitution and sovereignty.',
        provenance: 'Adapted from Serbia’s official written response to Austria-Hungary’s July Ultimatum, 25 July 1914.',
        question_badge: 'Crisis Diplomacy',
        question: 'What does Source C show about why war still broke out even after Serbia’s moderate reply?',
        model_answer:
          'Source C shows Serbia accepted almost every Austrian demand—condemning propaganda and promising arrests—refusing only foreign police in Serbian courts, proving Vienna used the ultimatum as a pretext for war.',
        context:
          'Even Kaiser Wilhelm II remarked on reading Serbia’s reply that "every reason for war drops away", yet Austria declared war three days later.',
        discussion_prompt:
          'If even Kaiser Wilhelm thought Serbia’s reply removed the reason for war, why did Germany not stop Austria on 28 July?',
      },
      {
        letter: 'D',
        title: 'German Chancellor Bethmann-Hollweg Meets the British Ambassador (4 August 1914)',
        type: 'text',
        quote:
          'Just for a word—"neutrality"—just for a scrap of paper, Great Britain is going to make war on a kindred nation who desires nothing better than to be friends with her!',
        provenance: 'Adapted from British Ambassador Sir Edward Goschen’s official dispatch to London reporting his final meeting with Chancellor Bethmann-Hollweg, 4 August 1914.',
        question_badge: 'AQA Source Utility',
        question: 'How useful is Source D for understanding German and British attitudes at the outbreak of war?',
        model_answer:
          'Source D is highly useful because it shows Berlin’s shock that Britain fought over a "scrap of paper" (the 1839 Treaty of London), though as a British diplomatic dispatch it emphasises German cynicism to justify Britain’s declaration of war.',
        context:
          'Bethmann-Hollweg’s "scrap of paper" phrase became Britain’s most famous wartime recruiting slogan.',
        discussion_prompt:
          'Why did Germany genuinely gamble that Britain would stay neutral despite the 1839 Treaty of London?',
      },
      {
        letter: 'E',
        title: 'Diary of a German Student in Berlin (1 August 1914)',
        type: 'text',
        quote:
          'Wild crowds pack Unter den Linden singing patriotic songs before the palace. Everyone believes Russia forced the sword into our hands and that our brave boys will march home before the autumn leaves fall.',
        provenance: 'Adapted from contemporary Berlin eyewitness accounts and press diaries recorded on 1 August 1914.',
        question_badge: 'Public Mood 1914',
        question: 'What does Source E reveal about how ordinary citizens viewed the outbreak of war in August 1914?',
        model_answer:
          'Source E reveals widespread patriotic enthusiasm and the mistaken belief that Germany was fighting defensively against Russia in a short war ending before autumn.',
        context:
          'Similar cheering crowds gathered outside Buckingham Palace and in Paris—governments on every side convinced citizens they were fighting a defensive war.',
        discussion_prompt:
          'How did the universal belief in a short "home by Christmas" war make leaders less afraid of mobilisation in July 1914?',
      },
    ],
    vocab: [
      { term: 'Black Hand', definition: 'Secret Serbian nationalist terrorist organisation that armed Gavrilo Princip to assassinate Archduke Franz Ferdinand.' },
      { term: 'Gavrilo Princip', definition: 'Nineteen-year-old Bosnian Serb nationalist who shot Archduke Franz Ferdinand and Duchess Sophie on 28 June 1914.' },
      { term: 'July Crisis', definition: 'The month of escalating ultimatums, threats, and mobilisations between 28 June and 4 August 1914.' },
      { term: 'Blank Cheque', definition: 'Germany’s 5 July 1914 promise of unconditional military support to Austria-Hungary against Serbia.' },
      { term: 'Ultimatum', definition: 'A final demand backed by threat of war; Austria gave Serbia an impossible 48-hour ultimatum on 23 July 1914.' },
      { term: 'Mobilisation', definition: 'Calling up army reserves and transporting troops to borders by railway for active war.' },
      { term: 'Schlieffen Plan', definition: 'Germany’s strategy to knock out France in six weeks via neutral Belgium before turning east against Russia.' },
      { term: '1839 Treaty of London', definition: 'International treaty guaranteeing Belgian neutrality, used by Britain as its legal trigger to declare war on 4 August 1914.' },
    ],
    vocab_cloze_text:
      'On 28 June 1914, [Gavrilo Princip] of the [Black Hand] shot Archduke Franz Ferdinand in Sarajevo. During the [July Crisis], Germany’s [Blank Cheque] encouraged Austria’s harsh [Ultimatum] to Serbia. Russian [Mobilisation] triggered Germany’s [Schlieffen Plan], whose attack on Belgium broke the [1839 Treaty of London].',
    do_now: [
      { stage: 1, question: 'Where did Kaiser Wilhelm II land in 1905 to challenge French control of Morocco?', answer: 'Tangier', explanation: 'The Kaiser’s visit to Tangier sparked the First Moroccan Crisis.' },
      { stage: 1, question: 'Which conference in 1906 left Germany isolated with only Austria-Hungary’s backing?', answer: 'The Algeciras Conference', explanation: 'Britain, Russia, and Italy backed France against Berlin.' },
      { stage: 2, question: 'Which German gunboat arrived at Agadir in July 1911?', answer: 'SMS Panther', explanation: 'Sending SMS Panther alarmed Britain over Atlantic naval bases.' },
      { stage: 2, question: 'Which 1908–09 crisis humiliated Russia when Austria annexed a Balkan province?', answer: 'The Bosnian Crisis', explanation: 'Austria-Hungary annexed Bosnia-Herzegovina with German support.' },
      { stage: 3, question: 'How did the 1912–13 Balkan Wars affect Serbia?', answer: 'Doubled Serbia’s size and population', explanation: 'Victorious Serbia looked next toward Bosnian Serbs under Austrian rule.' },
      { stage: 3, question: 'What 1912 pact pledged Britain to guard France’s northern coast?', answer: 'The Anglo-French naval agreement', explanation: 'Resulted directly from the 1911 Agadir Crisis.' },
      { stage: 4, question: 'Which 1906 battleship wiped out older warships and fuelled the naval race?', answer: 'HMS Dreadnought', explanation: 'Britain led Germany 29–17 in dreadnoughts by 1914.' },
      { stage: 4, question: 'What German policy launched in 1897 demanded overseas colonies and world influence?', answer: 'Weltpolitik', explanation: 'Kaiser Wilhelm II declared Germany deserved "a place in the sun".' },
      { stage: 5, question: 'Which 1894 alliance gave Germany fear of a two-front war?', answer: 'The Franco-Russian Alliance', explanation: 'France and Russia agreed to attack Germany together if attacked.' },
      { stage: 5, question: 'Which three powers made up the Triple Entente by 1907?', answer: 'Britain, France, and Russia', explanation: 'Formed via the 1904 Entente Cordiale and 1907 Anglo-Russian Agreement.' },
    ],
    quiz: [
      { stage: 1, q: 'On what exact date was Archduke Franz Ferdinand assassinated in Sarajevo?', options: ['28 June 1914', '4 August 1914', '23 July 1914', '11 November 1918'], a: '28 June 1914', explanation: 'He was shot in Sarajevo on 28 June 1914.' },
      { stage: 1, q: 'Which secret Serbian terrorist group armed the assassins in Sarajevo?', options: ['The Black Hand', 'The Bolsheviks', 'The Stormtroopers', 'The Red Guards'], a: 'The Black Hand', explanation: 'Serbian officers armed the Black Hand to tear Bosnia from Austria.' },
      { stage: 1, q: 'Who fired the two fatal shots killing Franz Ferdinand and his wife Sophie?', options: ['Gavrilo Princip', 'Nikola Pašić', 'Erich Ludendorff', 'Alfred von Schlieffen'], a: 'Gavrilo Princip', explanation: 'Nineteen-year-old Bosnian Serb Gavrilo Princip shot them outside a café.' },
      { stage: 1, q: 'Why did the Archduke’s car stop right in front of Gavrilo Princip?', options: ['His driver took a wrong turn and stalled', 'Princip blew up the bridge', 'Austrian police waved him down', 'The car ran out of fuel'], a: 'His driver took a wrong turn and stalled', explanation: 'Taking a wrong turn while visiting wounded officers brought the car before Princip.' },
      { stage: 2, q: 'What was Germany’s 5 July 1914 "Blank Cheque" to Austria-Hungary?', options: ['Promise of full military support for whatever Austria did', 'A loan to pay French reparations', 'An offer to buy Bosnia', 'A pledge to stay neutral'], a: 'Promise of full military support for whatever Austria did', explanation: 'Kaiser Wilhelm II promised unconditional German backing against Serbia.' },
      { stage: 2, q: 'What did Austria’s 23 July ultimatum demand that Serbia refused to accept?', options: ['Austrian police operating inside Serbian courts', 'Serbia disarming its navy', 'Serbia giving Belgrade to Bulgaria', 'Serbia joining the Triple Entente'], a: 'Austrian police operating inside Serbian courts', explanation: 'Serbia accepted nine demands but refused foreign police inside its courts.' },
      { stage: 2, q: 'In which month and year did Austria-Hungary declare war on Serbia and shell Belgrade?', options: ['July 1914', 'June 1914', 'September 1914', 'October 1908'], a: 'July 1914', explanation: 'Austria-Hungary declared war on Serbia on 28 July 1914.' },
      { stage: 2, q: 'Why did Austria-Hungary wait nearly a month after Sarajevo before sending its ultimatum?', options: ['To secure German backing first', 'To wait for winter snow', 'To consult the League of Nations', 'To ask Britain’s permission'], a: 'To secure German backing first', explanation: 'Vienna waited to make sure Berlin would deter or fight Russia.' },
      { stage: 3, q: 'Which power ordered full general mobilisation on 30 July 1914 to defend Serbia?', options: ['Russia', 'Britain', 'Italy', 'Belgium'], a: 'Russia', explanation: 'Remembering 1908, Tsar Nicholas II ordered full Russian mobilisation.' },
      { stage: 3, q: 'Why did Russian mobilisation panic German army commanders?', options: ['Germany needed to beat France before slow Russian railways gathered troops', 'Russia already held Berlin', 'France had already invaded Munich', 'Italy attacked Austria'], a: 'Germany needed to beat France before slow Russian railways gathered troops', explanation: 'German generals believed any delay ruined their Schlieffen Plan timetable.' },
      { stage: 3, q: 'Against which two countries did Germany issue declarations of war in early August 1914?', options: ['Russia and France', 'Britain and Italy', 'Spain and Switzerland', 'Serbia and Greece'], a: 'Russia and France', explanation: 'Germany declared war on Russia (1 August) and France (3 August).' },
      { stage: 3, q: 'What did German generals insist mobilisation automatically meant?', options: ['War', 'Peace talks', 'Disarmament', 'A six-month truce'], a: 'War', explanation: 'Rigid railway plans left zero pause between mobilising and attacking.' },
      { stage: 4, q: 'Why did Germany’s Schlieffen Plan send troops through neutral Belgium?', options: ['To bypass heavy French border forts and encircle Paris', 'To capture London first', 'To attack Italy from the north', 'To avoid the Alps'], a: 'To bypass heavy French border forts and encircle Paris', explanation: 'Germany aimed to knock out France in six weeks by swinging through Belgium.' },
      { stage: 4, q: 'What did Belgian King Albert I declare when Germany demanded free passage?', options: ['Belgium was "a nation, not a road"', 'Belgium would join Germany', 'Belgium surrendered Brussels', 'Belgium was part of France'], a: 'Belgium was "a nation, not a road"', explanation: 'Belgium refused German passage and resisted fiercely.' },
      { stage: 4, q: 'Which international treaty had committed Britain to defend Belgian neutrality?', options: ['The 1839 Treaty of London', 'The 1904 Entente Cordiale', 'The 1894 Franco-Russian Alliance', 'The 1871 Treaty of Frankfurt'], a: 'The 1839 Treaty of London', explanation: 'Britain had guaranteed Belgian neutrality since 1839.' },
      { stage: 4, q: 'What dismissive phrase did German Chancellor Bethmann-Hollweg use for the 1839 Treaty?', options: ['A scrap of paper', 'A place in the sun', 'Splendid Isolation', 'A Blank Cheque'], a: 'A scrap of paper', explanation: 'He expressed disbelief Britain would fight over "a scrap of paper".' },
      { stage: 5, q: 'Which two German actions do critics cite as chief proof of Berlin’s blame in 1914?', options: ['The Blank Cheque and invading Belgium', 'Building the Berlin-Baghdad Railway and Algeciras', 'The 1904 Entente and Balkan League', 'Supporting Albanian independence'], a: 'The Blank Cheque and invading Belgium', explanation: 'Germany pushed Vienna forward and widened war by attacking Belgium.' },
      { stage: 5, q: 'What metaphor do historians use when arguing all great powers stumbled into war together?', options: ['Sleepwalking into war', 'Building a bridge', 'Splendid Isolation', 'Peace in our time'], a: 'Sleepwalking into war', explanation: 'The "sleepwalkers" view stresses shared misjudgements across every capital.' },
      { stage: 5, q: 'How did Serbian officials contribute to the July Crisis?', options: ['Serbian officers armed the Black Hand', 'Serbia invaded Germany first', 'Serbia rejected all ten ultimatum terms', 'Serbia annexed Austria'], a: 'Serbian officers armed the Black Hand', explanation: 'Belgrade intelligence officers supplied weapons for the Sarajevo plot.' },
      { stage: 5, q: 'What mistaken belief did cheering crowds across European capitals share in August 1914?', options: ['That victory would arrive before Christmas', 'That trenches would last four years', 'That America would invade France', 'That tanks would end war in September'], a: 'That victory would arrive before Christmas', explanation: 'Almost everyone expected a swift, decisive campaign by autumn or Christmas.' },
    ],
    exam_practice: {
      q1: {
        type: 'aqa_source_know_4',
        marks: 4,
        sourceRef: 'B',
        question: 'Source B supports Britain’s decision to go to war in August 1914. How do you know? Explain your answer using Source B and your contextual knowledge. [4 marks]',
        tier_l1: 'Source B shows a little Belgian boy blocking a giant German bully. This shows Britain felt it had to help poor Belgium.',
        tier_l2: 'Source B supports Britain’s entry because F. H. Townsend portrays tiny Belgium bravely blocking a towering, armed German soldier at a gate marked "No Thoroughfare". From contextual knowledge, Germany invaded neutral Belgium on 4 August 1914 under the Schlieffen Plan, breaking the 1839 Treaty of London and giving Britain its clear moral and legal trigger to declare war.',
        tier_l4:
          '<p>Source B strongly supports Britain’s entry into the First World War by framing the conflict as a righteous defence of a helpless small nation. Cartoonist F. H. Townsend depicts tiny Belgium standing resolutely before a border gate marked "No Thoroughfare" against a towering, heavily armed German bully trampling crops. Published in <em>Punch</em> on 12 August 1914, the cartoon reflects the outrage caused when Germany violated neutral Belgium on 4 August to execute the Schlieffen Plan—breaking the 1839 Treaty of London (which Berlin dismissed as a "scrap of paper") and uniting Parliament behind war.</p>',
      },
      q2: {
        type: 'aqa_utility_12',
        marks: 12,
        sourceRefs: ['C', 'D'],
        question: 'Study Sources C and D. How useful are Sources C and D to a historian studying why the July Crisis escalated into a general European war? Explain your answer using Sources C and D and your contextual knowledge. [12 marks]',
        tier_l1: 'Source C shows Serbia said yes to almost everything Austria asked. Source D shows the German Chancellor called the Belgian treaty a scrap of paper, which made Britain fight.',
        tier_l2: 'Source C is useful as Serbia’s official 25 July 1914 reply showing Belgrade accepted nine of ten demands and refused only Austrian police inside Serbian courts, proving Vienna wanted war anyway after Germany’s 5 July Blank Cheque—though it omits Serbian officers’ secret backing for the Black Hand. Source D is useful as the British Ambassador’s 4 August account showing German shock that Britain honoured the 1839 Treaty of London, though British framing highlights German arrogance. Together they show how Vienna and Berlin’s miscalculations triggered wider war.',
        tier_l4:
          '<p>Both Sources C and D are highly valuable contemporary diplomatic records revealing why diplomacy collapsed during the July Crisis, though each leaves out part of the wider picture.</p><p>Source C is exceptionally useful for exposing Austro-Hungarian aggression after Sarajevo. Its content shows Serbia’s 25 July 1914 reply condemning anti-Austrian propaganda and promising arrests, rejecting only Austrian officials operating inside Serbian courts. Contextual knowledge confirms even Kaiser Wilhelm II felt this removed all reason for war, yet Germany’s 5 July Blank Cheque had already emboldened Vienna to declare war on 28 July. However, its provenance as an official Serbian diplomatic note means Belgrade naturally hides the role of Serbian military intelligence in arming the Black Hand before 28 June.</p><p>Source D is equally valuable for explaining why a continental Balkan conflict dragged Britain into war on 4 August 1914. Its content captures German Chancellor Bethmann-Hollweg’s genuine disbelief that Britain would fight over "a scrap of paper"—showing Berlin’s fatal miscalculation that London would remain neutral while the Schlieffen Plan swept through Belgium. While Ambassador Sir Edward Goschen’s dispatch naturally spotlights German treaty-breaking to justify Britain’s declaration of war—ignoring Britain’s 1912 naval obligations to France—it preserves the decisive clash over the 1839 Treaty of London.</p><p>Together, Sources C and D complement each other strongly: Source C demonstrates Austria’s refusal to take yes for an answer in Belgrade, while Source D reveals Germany’s reckless misreading of British honour in Brussels.</p>',
      },
      q4: {
        type: 'aqa_essay_16_spag',
        marks: 20,
        question: '"The German Blank Cheque was the main reason the assassination of Archduke Franz Ferdinand escalated into a European war in August 1914." How far do you agree with this statement? Explain your answer. [16 marks + 4 SPaG]',
        tier_l1: 'I agree because Germany gave Austria a Blank Cheque on 5 July, which made Austria attack Serbia. However, Gavrilo Princip shooting Franz Ferdinand, Russia mobilising, and the Schlieffen Plan going through Belgium also caused war.',
        tier_l2: 'Germany’s 5 July Blank Cheque was vital because it gave Austria-Hungary unconditional backing to hand Serbia an impossible ultimatum on 23 July and declare war on 28 July. However, Slav nationalism and the Black Hand’s 28 June murder in Sarajevo created the crisis, while Russia’s 30 July general mobilisation locked in Germany’s Schlieffen Plan and triggered the 4 August invasion of neutral Belgium. Overall, the Blank Cheque turned a Balkan murder into a great-power war, though rigid mobilisation plans finished it.',
        tier_l4:
          '<p>Germany’s 5 July 1914 Blank Cheque was arguably the decisive turning point that transformed a regional assassination into a great-power war. Without unconditional German military backing, cautious Austrian statesmen would almost certainly have hesitated to risk war against Russia’s giant army. Emboldened by Berlin’s pledge, Vienna delayed nearly a month before delivering a 48-hour ultimatum engineered to be rejected—and declared war on 28 July even after Serbia conceded nine of ten terms.</p><p>Nevertheless, blame cannot rest on the Blank Cheque alone when Slav nationalism and Austro-Serbian hatred provided the original spark. After the 1908 Bosnian Crisis and 1912–13 Balkan Wars doubled Serbia’s territory, Serbian intelligence officers armed Gavrilo Princip and the Black Hand to murder Archduke Franz Ferdinand in Sarajevo on 28 June 1914. Vienna believed its multi-national empire would break apart unless Serbia was punished decisively.</p><p>Furthermore, Russia’s full mobilisation on 30 July and Germany’s rigid Schlieffen Plan made compromise impossible once fighting began in Serbia. Determined to avoid another 1908 humiliation, Tsar Nicholas II mobilised millions of troops; in Berlin, generals insisted mobilisation meant war because Germany had to defeat France within six weeks before Russian railways finished assembling. That timetable forced Germany to declare war on Russia and France and invade neutral Belgium on 4 August—violating the 1839 Treaty of London and bringing Britain into the conflict.</p><p>Clearly, these decisions chained together: Sarajevo created the pretext, the Blank Cheque emboldened Vienna’s ultimatum, Russian mobilisation panicked Berlin, and the Schlieffen Plan ensured Belgium dragged Britain in.</p><p>Overall, while Serbian terrorism lit the fuse and Russian mobilisation locked the railway timetables, Germany’s Blank Cheque was the single most important escalator because it gave Austria-Hungary the confidence to choose war over diplomacy in July 1914.</p>',
      },
    },
    four_corners: {
      prompt: 'Which moment during the July Crisis made European war unavoidable?',
      corners: [
        { label: '28 June: Sarajevo Murder', summary: 'Gave Vienna the excuse to crush Serbian nationalism.' },
        { label: '5 July: German Blank Cheque', summary: 'Guaranteed German backing for Austrian aggression.' },
        { label: '30 July: Russian Mobilisation', summary: 'Forced German generals to trigger the Schlieffen Plan.' },
        { label: '4 August: Belgium Invaded', summary: 'Violated the 1839 Treaty and brought Britain in.' },
      ],
    },
  },
];

module.exports = { KT1_LESSONS };
