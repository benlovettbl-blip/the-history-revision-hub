/**
 * scripts/generate_maos_china_mock_papers.cjs
 *
 * Generates 4 Complete Unseen Pearson Edexcel GCSE (9–1) History Paper 3 Option 32 (1HI0/32)
 * Exam-Hall Mock Suites for Mao's China, 1945–76:
 *   - maos_china_mock_a (Civil War, Consolidation & Hundred Flowers, 1945–57)
 *   - maos_china_mock_b (First Five-Year Plan, Great Leap Forward & Famine, 1949–65)
 *   - maos_china_mock_c (Economic Recovery 1962–65 & Cultural Revolution Turmoil, 1962–76)
 *   - maos_china_mock_radar (Overdue Cross-Topic Radar: Education, Health, Religion & Women, 1949–76)
 *
 * Outputs per mock suite:
 *   - 16p Question Booklet (PDF + HTML mirrors)
 *   - 4p Loose Sources & Interpretations Insert (PDF + HTML mirrors)
 *   - 20p Collated Pack (PDF + HTML mirrors)
 *   - Separate Teacher Mark Scheme & Grade 9 WAGOLL (PDF + HTML mirrors)
 */

const fs = require('fs');
const path = require('path');
const { compilePaper3MockSuite } = require('./components/edexcel_paper3_mock_builder.cjs');

const ROOT = path.resolve(__dirname, '..');
const PREVIEW_DIR =
  'C:\\Users\\fives\\.gemini\\antigravity\\brain\\bf029460-bb4c-4ab1-8e73-df30f3a2a5fa\\scratch\\mock_previews';

const META = {
  unitId: 'maos_china',
  syllabusCode: '1HI0/32',
  optionTitle: 'Option 32: Mao’s China, 1945–76',
  timeText: '1 hour 30 minutes',
  msAccent: '#7f1d1d',
};

const MOCK_SUITES = [
  {
    id: 'maos_china_mock_a',
    paperLabel: 'Mock Paper A',
    title: 'Paper 3 Option 32 Mock Paper A: Civil War, Consolidating Rule & Hundred Flowers (1945–57)',
    enquiryTopic: 'how the Chinese Communist Party consolidated its hold on power, 1949–54',
    sourceA: {
      title: 'A speech at a student discussion forum in Peking University during the Hundred Flowers campaign (May 1957)',
      provenance:
        'From a transcript recorded on campus in Beijing in May 1957 during Chairman Mao’s Hundred Flowers campaign inviting constructive criticism of the Party.',
      text: '“When the Communist Party urged us to let a hundred flowers bloom, we hoped officials would finally listen. Instead, every factory, university department, and street committee is run by Party secretaries who know nothing of science or literature yet punish anyone who questions their orders. Ordinary lecturers whisper behind closed doors because praising Soviet textbooks brings promotion while honest debate invites an accusation of disloyalty.”',
    },
    q1: {
      stem: 'Give two things you can infer from Source A about how the Chinese Communist Party governed China in 1957.',
      note: 'Accept inferences supported by quotes on inexperienced Party control and fear of political punishment (0 own knowledge).',
      model:
        '<p><strong>(i) Inference:</strong> Party officials exercised rigid control over education and workplaces even when they lacked specialist expertise. <em>Detail:</em> Source A notes that “every factory, university department, and street committee is run by Party secretaries who know nothing of science or literature yet punish anyone who questions their orders.”</p><p><strong>(ii) Inference:</strong> Critics were afraid to speak openly because questioning CCP officials carried political danger. <em>Detail:</em> The speaker states that “Ordinary lecturers whisper behind closed doors” because “honest debate invites an accusation of disloyalty.”</p>',
    },
    q2: {
      stem: 'Explain why Mao launched the Hundred Flowers campaign in 1956–57 and then reversed it with the Anti-Rightist purge.',
      bullets: [
        'Fear of anti-communist uprisings in Hungary and Eastern Europe (1956)',
        'Harsh student and intellectual criticism of CCP rule in spring 1957',
      ],
      note: 'Reward 3 distinct developed factors covering fear of Soviet-style unrest, Mao’s surprise/trap over sweeping attacks on Party monopoly, and Liu/Deng/Party bureaucracy self-defence.',
      model:
        '<p>One major reason Mao launched the Hundred Flowers campaign in 1956 was his fear that authoritarian Party bureaucracy might provoke anti-communist unrest in China like the 1956 Hungarian Uprising. After Nikita Khrushchev denounced Stalin’s purges in February 1956 and Polish and Hungarian protesters rebelled against rigid Soviet control, Mao worried that Chinese cadres were growing arrogant and detached from urban intellectuals and workers. By urging intellectuals to “let a hundred flowers bloom, a hundred schools of thought contend” in February 1957, Mao hoped mild, constructive criticism would expose petty local corruption and keep educated technicians loyal to the Five-Year Plan. Therefore, foreign unrest initially convinced Mao to open limited debate to strengthen Communist legitimacy.</p><p>However, the unexpected ferocity of criticism during May–June 1957 directly caused Mao to reverse course and unleash the Anti-Rightist campaign. Rather than offering gentle suggestions, university students at Peking University pasted <em>dazibao</em> posters accusing the CCP of creating a privileged one-party dictatorship, while newspapers and Democratic League figures called for free elections and an end to Party censorship. Mao felt personally betrayed when speakers attacked socialism itself rather than minor officials. Launching the Anti-Rightist purge in June 1957 enabled Mao to denounce over 500,000 intellectuals as bourgeois traitors, silence opposition voices, and reimpose strict ideological obedience.</p><p>Finally, resistance inside the CCP leadership also shaped both the launch and the swift reversal. Senior leaders like Liu Shaoqi and Deng Xiaoping disliked exposing Party mistakes in public, while intellectuals’ complaints threatened CCP control over ministries and universities. Turning criticism into the Anti-Rightist crackdown restored unity inside the Party hierarchy by demonstrating Mao’s decisive authority over both intellectuals and cautious colleagues, ensuring total CCP dominance before the Great Leap Forward began.</p>',
    },
    sourceB: {
      provenance:
        'A photograph taken inside Shanghai’s Daxin Machine Works in 1952 during the Five Antis campaign, showing workers and officials inspecting heavy industrial castings beside an anti-bribery wall poster.',
      image: '/images/maos_china/l03_s4_shanghai_daxin_factory_1952.jpg',
      imageAlt: 'Workers and cadres inspecting industrial castings in Shanghai during the Five Antis campaign, 1952',
      caption: 'Shanghai Daxin Machine Works placed under state scrutiny during the Five Antis movement (1952, Public Domain).',
      text: 'During the 1952 Five Antis campaign, CCP work teams entered private factories in coastal cities like Shanghai, urging employees to expose former owners for bribery, tax evasion, and theft of state property.',
    },
    sourceC: {
      provenance:
        'From the private diary of a British resident living in Shanghai, March 1952, recalling the Three Antis and Five Antis campaigns.',
      text: '“Every lane now has its neighbourhood street committee checking who visits each house and demanding self-criticism confessions. Loudspeaker vans blast slogans condemning bribery and counter-revolutionaries until midnight. Last week two former factory managers in our district committed suicide rather than face another screaming struggle session, while frightened merchants handed over their ledgers and family gold willingly to Party cadres to prove loyalty.”',
    },
    q3a: {
      stem: 'How useful are Sources B and C for an enquiry into how the Chinese Communist Party consolidated its hold on power, 1949–54?',
      note: 'Balance Shanghai state inspection/work-team control (Source B) with eyewitness terror, danwei/street committees & forced compliance (Source C), plus NOP and own knowledge.',
      model:
        '<p>Source B is useful for showing how the CCP extended its authority into private urban industry during the 1952 Five Antis campaign. The photograph captures industrial managers and workers under close inspection inside Shanghai’s Daxin Machine Works with an anti-corruption poster visibly displayed on the wall, illustrating how the regime mobilised class struggle and workplace supervision to break the independence of city capitalists. Because it was an archival industrial photograph selected to document approved campaign progress, it omits the fear and coercion felt by factory owners; yet contextual knowledge confirms that the Three Antis (1951) and Five Antis (1952) campaigns forced 76% of Shanghai businesses to pay crippling fines, bringing private industry firmly under state control.</p><p>Source C is exceptionally useful for revealing the psychological terror and grassroots surveillance behind CCP consolidation in cities. Writing a private contemporary diary in March 1952, a foreign Shanghai observer candidly describes neighbourhood street committees tracking visitors, relentless loudspeaker propaganda, and factory managers driven to suicide by public struggle sessions. Although one Shanghai resident’s diary cannot measure genuine rural popularity created by land reform across northern villages, its private, uncensored origin makes it highly credible evidence of urban intimidation—complementing context on the Campaign to Suppress Counter-revolutionaries (1951–52), which executed over 700,000 suspected opponents and embedded fear alongside democratic centralism.</p>',
    },
    interp1: {
      provenance: 'From a political history of modern China, published in 2008.',
      text: '“Mao consolidated Communist power between 1949 and 1954 above all through organised state terror and relentless mass campaigns. After defeating the Guomindang in 1949, the CCP hunted down suspected traitors in the 1951 Campaign to Suppress Counter-revolutionaries, smashed independent Party officials and capitalists in the Three Antis and Five Antis drives, and locked society inside neighbourhood committees and Laogai prison camps.”',
    },
    interp2: {
      provenance: 'From a historical study of the early People’s Republic, published in 1999.',
      text: '“Fear alone could never have unified a war-torn nation of five hundred million people so rapidly. The CCP secured genuine authority between 1949 and 1954 because Mao’s disciplined government ended decades of runaway inflation, cleared foreign humiliations, redistributed landlords’ fields to poor peasants, and drew enthusiastic citizens into mass organisations, literacy drives, and national reconstruction.”',
    },
    q3b: {
      stem: 'What is the main difference between these views?',
      note: 'Award 3–4m for identifying coerced terror vs genuine popularity/economic stabilisation supported by brief quotes from both.',
      model:
        '<p>The main difference between the two interpretations concerns whether the CCP consolidated power through fear and repression or through genuine popular support. Interpretation 1 argues the regime held power “above all through organised state terror”, highlighting executions of suspected traitors, the Three Antis and Five Antis purges, and <em>Laogai</em> prison camps. By contrast, Interpretation 2 contends “fear alone” cannot explain rapid stability, crediting popularity gained by ending “runaway inflation”, redistributing land, and uniting citizens behind national reconstruction.</p>',
    },
    q3c: {
      stem: 'Suggest one reason why Interpretations 1 and 2 give different views about how the CCP consolidated power, 1949–54.',
      note: 'Link Sources B & C directly to each interpretation’s evidence base and historical focus.',
      model:
        '<p>The interpretations differ because the historians placed weight on contrasting types of primary evidence. Interpretation 1 focuses on coercive urban campaigns and surveillance—matching Source B’s evidence of state inspectors entering Shanghai factories during the Five Antis drive and Source C’s private eyewitness record of street committees, public struggle sessions, and suicides. Interpretation 2 instead concentrates on wider social popularity and economic recovery across China’s vast countryside—perspectives absent from Sources B and C’s narrow focus on 1952 Shanghai campaigns.</p>',
    },
    q3d: {
      focusInterp: 'Interpretation 1',
      stem: 'How far do you agree with Interpretation 1 about how the Chinese Communist Party consolidated its hold on power, 1949–54?',
      note: 'Test both Interpretation 1 (terror/surveillance) and Interpretation 2 (legitimacy/reforms/nationalism) with rich own knowledge + explicit comment on how tone/wording conveys each view.',
      model:
        '<p>Interpretation 1 offers a compelling explanation for how Mao crushed organised resistance inside China’s towns and cities between 1949 and 1954. The 2008 history uses forceful, uncompromising nouns such as “organised state terror” and “hunted down” to underline the systematic nature of CCP repression. After proclaiming the People’s Republic in October 1949, Mao’s new regime set up the <em>danwei</em> (work-unit) and household registration systems alongside neighbourhood street committees that monitored citizens’ daily movements. During the 1951 Campaign to Suppress Counter-revolutionaries—intensified during the Korean War—at least 700,000 former Guomindang officials, landlords, and secret society members were executed, often after public denunciations. Similarly, the Three Antis (1951) purged corrupt Party cadres while the Five Antis (1952) targeted private business owners through heavy fines and humiliating struggle sessions, sending thousands of political prisoners to forced-labour <em>Laogai</em> camps. Terror clearly broke urban opposition within three years.</p><p>However, Interpretation 2 reveals a crucial truth that Interpretation 1’s language obscures: terror would have failed without widespread positive support built through practical reform and disciplined governance. The 1999 study writes in measured, sociological terms—“ended decades of runaway inflation” and “enthusiastic citizens”—to stress constructive state-building alongside coercion. Unlike Chiang Kai-shek’s corrupt Guomindang, Mao’s honest People’s Liberation Army troops earned respect in cities like Shanghai by paying fair prices and stabilising the new Renminbi currency, halting hyperinflation by 1951. In the countryside, the June 1950 Agrarian Reform Law transferred roughly 40 per cent of China’s cultivated land to 300 million poor peasants, binding village majorities directly to Communist survival even when landlord trials turned brutal. Moreover, the 1950 Marriage Law liberated young women from arranged marriages and concubinage, while the Korean War (1950–53) rallied fierce patriotic pride behind Mao for standing up to the United States.</p><p>Overall, I partly agree with Interpretation 1, though terror and consent operated as two blades of the same strategy. Violent mass campaigns like the Three Antis, Five Antis, and <em>Laogai</em> system destroyed the CCP’s class enemies and silenced potential dissent under democratic centralism and the 1954 Constitution. Yet the Communist Party consolidated durable control across five hundred million people just as much because ending inflation, redistributing land, and restoring national pride persuaded millions of ordinary Chinese that life after 1949 was fairer and more orderly than under the Guomindang.</p>',
    },
  },

  {
    id: 'maos_china_mock_b',
    paperLabel: 'Mock Paper B',
    title: 'Paper 3 Option 32 Mock Paper B: Civil War Victory, Five-Year Plan & Great Leap Forward (1945–65)',
    enquiryTopic: 'the reasons for the failure of the Great Leap Forward and the Great Famine, 1958–62',
    sourceA: {
      title: 'Soviet-trained and Chinese industrial technicians examining iron-ore specimens at Anshan (1953)',
      provenance:
        'A contemporary photograph published in China Pictorial in 1953 showing industrial researchers inspecting iron-ore rocks beside a laboratory microscope during the First Five-Year Plan.',
      image: '/images/maos_china/l06_s1_anshan_engineers_ore.jpg',
      imageAlt: 'Two technicians examining iron-ore samples beside a microscope at the Anshan laboratory, 1953',
      caption: 'Technicians testing mineral samples at the Anshan Iron and Steel Complex during the First Five-Year Plan (1953, Public Domain).',
      text: 'With technical blueprints and machinery supplied by Soviet advisers under the First Five-Year Plan (1953–57), China’s northern industrial centres focused intensely on steel, coal, and heavy engineering.',
    },
    q1: {
      stem: 'Give two things you can infer from Source A about industrial policy under China’s First Five-Year Plan (1953–57).',
      note: 'Accept inferences about scientific/technical testing and priority on raw heavy-industry minerals like iron ore (0 own knowledge).',
      model:
        '<p><strong>(i) Inference:</strong> China’s First Five-Year Plan relied on trained scientific testing and careful technical inspection rather than guesswork. <em>Detail:</em> The photograph shows two technicians working closely beside a laboratory microscope and writing detailed notes while inspecting mineral specimens.</p><p><strong>(ii) Inference:</strong> Building heavy industry and metal production was a top national priority in the mid-1950s. <em>Detail:</em> Source A shows technicians testing “iron-ore specimens at Anshan” for steel production.</p>',
    },
    q2: {
      stem: 'Explain why the CCP defeated the Guomindang in the Civil War, 1945–49.',
      bullets: [
        'People’s Liberation Army tactics and Lin Biao’s campaigns in Manchuria',
        'Guomindang hyperinflation and unrest in the towns and cities',
      ],
      note: 'Must develop both stimulus bullets + a distinct 3rd factor (e.g. peasant land reform support/CCP leadership vs GMD corruption & forced conscription).',
      model:
        '<p>One decisive reason for CCP victory was the tactical brilliance of Mao Zedong and commanders like Lin Biao in turning the People’s Liberation Army (PLA) from guerrilla fighters into conventional winners. When Chiang Kai-shek’s larger, US-armed Nationalist forces captured cities across northern China in 1946–47, Mao avoided costly pitched defences and even abandoned Yan’an temporarily to preserve his troops. In Manchuria during 1948, Lin Biao cut railway links, trapped 470,000 Guomindang troops inside isolated cities in the Liaoshen campaign, and captured modern American artillery. By the Huaihai campaign (November 1948–January 1949), disciplined PLA armies encircled and destroyed Chiang’s remaining core divisions, clearing the road south to Beijing and Nanjing.</p><p>A second vital cause was Guomindang economic mismanagement and hyperinflation, which sparked fatal unrest in the towns and cities. To pay war expenses without taxing rich supporters, Chiang’s government printed worthless paper Gold Yuan notes, sending prices soaring hundreds of times in 1948. Urban middle-class savings evaporated, shopkeepers hoarded rice, and unpaid factory workers and university students staged angry strikes and anti-war marches—only to be beaten or shot by Nationalist secret police. When disciplined PLA troops entered Shanghai in May 1949 without looting, exhausted townspeople welcomed stability.</p><p>Finally, Mao won crucial rural backing through popular land reform and strict troop discipline, whereas Chiang’s brutal methods destroyed Nationalist morale. Across northern liberated areas, the PLA abolished crushing landlord rents, mobilising millions of grateful peasants to carry ammunition, pull grain carts, and fight. By contrast, Guomindang officers dragged starving peasant conscripts in ropes, embezzled American supplies, and watched whole divisions desert to the Communists, making defeat irreversible by October 1949.</p>',
    },
    sourceB: {
      provenance:
        'A contemporary photograph from rural China in late 1958 showing peasants operating clusters of hand-built clay backyard blast furnaces connected by timber walkways.',
      image: '/images/maos_china/l07_b2_soil_blast_furnaces_1958.jpg',
      imageAlt: 'Rural villagers working on hillside clay backyard blast furnaces linked by timber scaffolding, 1958',
      caption: 'Commune villagers feeding scrap iron and fuel into backyard clay furnaces across hillside terraces (1958, Public Domain).',
      text: 'Under Mao’s 1958 drive to overtake British steel output in fifteen years, millions of rural villagers left harvest work to build primitive mud and brick chimneys using door hinges, woks, and felled fruit trees as fuel.',
    },
    sourceC: {
      provenance:
        'From an internal CCP inspection report from Xinyang Prefecture, Henan province, late 1960, investigating grain shortages after the 1959 harvests.',
      text: '“Cadres terrified of being labelled Right-Opportunists reported grain yields three times larger than what actually grew in the fields. State requisition squads seized not only surplus rice but the peasants’ own seed grain to meet Beijing’s paper quotas. Anyone who admitted people were starving in our villages was beaten or branded a counter-revolutionary, while commune canteens shut their doors completely in winter.”',
    },
    q3a: {
      stem: 'How useful are Sources B and C for an enquiry into the reasons for the failure of the Great Leap Forward and the Great Famine, 1958–62?',
      note: 'Evaluate Source B (visual scale of backyard smelting/wasted rural labour/propaganda limits) and Source C (confidential inspection confession of terror & quota lies post-Lushan).',
      model:
        '<p>Source B is highly useful for illustrating how impractical mass mobilisation sabotaged agricultural output in 1958. The photograph visually captures dozens of crude mud and brick backyard furnaces packed across hillside fields, showing fit labourers climbing timber walkways with heavy baskets instead of harvesting autumn grain. Although an official 1958 photograph was taken by state photographers to celebrate collective socialist enthusiasm—hiding peasant exhaustion, melted family woks, and the fact that smelted metal was brittle, unusable “pig iron”—it directly confirms historical context that pulling 90 million farmers into primitive steel-making and felling fruit orchards wasted vital labour, fuel, and tools.</p><p>Source C adds invaluable insider proof of how political fear transformed these economic mistakes into mass starvation by 1960. Written as a confidential late-1960 CCP inspection report from devastated Xinyang Prefecture rather than public propaganda, its frank admission that cadres tripled harvest claims out of terror and seized family seed grain gives unusually reliable evidence of state-enforced famine. Historical context confirms that Mao’s purge of Defence Minister Peng Dehuai at the July 1959 Lushan Conference silenced all honest warnings of hunger, leading terrified officials to enforce absurd quotas, abolish private plots inside 26,000 oversized people’s communes, and export scarce food abroad while thirty million Chinese perished.</p>',
    },
    interp1: {
      provenance: 'From a political biography and history of Mao’s China, published in 2005.',
      text: '“Mao alone bore primary responsibility for the catastrophic failure of the Great Leap Forward. Determined to achieve industrial superpower status faster than the USSR, Mao imposed fantasy targets, embraced flawed Soviet Lysenkoist farming theories, and crushed critics like Peng Dehuai at Lushan in 1959—forcing terrified officials to seize peasants’ food even as millions starved.”',
    },
    interp2: {
      provenance: 'From an economic study of China’s Great Leap Forward, published in 2009.',
      text: '“While central planning targets were deeply flawed, collapse stemmed equally from administrative chaos inside oversized communes and severe external shocks. Untrained village leaders lacked accountants to manage 5,000-household communes, severe droughts and floods struck northern and central grain belts between 1959 and 1961, and Nikita Khrushchev’s sudden 1960 withdrawal of 1,400 Soviet experts paralysed modern industrial projects.”',
    },
    q3b: {
      stem: 'What is the main difference between these views?',
      note: 'Award 3–4m for identifying personal political responsibility of Mao vs structural commune management & external shocks (weather/Soviet withdrawal).',
      model:
        '<p>The main difference is whether personal political coercion by Mao or administrative and external crises primarily doomed the Great Leap Forward. Interpretation 1 places blame squarely on Mao for imposing “fantasy targets”, adopting Lysenkoist methods, and purging critics like Peng Dehuai so food continued to be seized. Interpretation 2 argues failure resulted just as much from inexperienced management inside giant communes, severe droughts and floods (1959–61), and the 1960 withdrawal of 1,400 Soviet specialists.</p>',
    },
    q3c: {
      stem: 'Suggest one reason why Interpretations 1 and 2 give different views about the failure of the Great Leap Forward, 1958–62.',
      note: 'Connect Source C (political terror/Lushan quotas) to Interp 1 and Source B (untrained mass commune labour/technical weakness) to Interp 2.',
      model:
        '<p>The two historians give different views because they focused on contrasting elements of the crisis visible in Sources B and C. Interpretation 1 focuses on political coercion, impossible Beijing targets, and cadres falsifying grain yields out of fear of being branded “Right-Opportunists”—matching the confidential Xinyang report in Source C. Interpretation 2 instead examines grassroots organisational and technical weaknesses across rural communes, reflected in Source B’s picture of peasants abandoning farming to run primitive backyard furnaces without skilled training.</p>',
    },
    q3d: {
      focusInterp: 'Interpretation 1',
      stem: 'How far do you agree with Interpretation 1 about the reasons for the failure of the Great Leap Forward and the Great Famine, 1958–62?',
      note: 'Evaluate both Interpretation 1 (Mao’s personal responsibility, Lushan, Lysenkoism) and Interpretation 2 (weather, untrained commune accounts, 1960 Sino-Soviet split), analysing tone & delivering clear judgement.',
      model:
        '<p>Interpretation 1 carries decisive weight in explaining why economic miscalculations escalated into the devastating Great Famine of 1959–62. The 2005 history use sharp, accusatory language—“fantasy targets” and “crushed critics”—to spotlight Mao’s direct political culpability. Seeking to surpass Khrushchev’s Soviet Union and overtake Britain in fifteen years, Mao rejected the cautious technical planning of the First Five-Year Plan (1953–57) and forced 750,000 cooperatives into 26,000 giant people’s communes in 1958, abolishing private plots and urging free eating in communal canteens. Worse still, Mao imposed Trofim Lysenko’s untested close-planting and deep-ploughing slogans, ruining topsoil, and wasted sixty million tonnes of rural grain-harvest labour on backyard furnaces producing brittle iron. Crucially, when Marshal Peng Dehuai presented sober evidence of rural starvation at the 1959 Lushan Conference, Mao accused him of forming an anti-party clique and launched an “anti-rightist” purge—frightening provincial leaders like Wu Zhipu in Henan into inflating crop statistics and exporting grain abroad while peasants starved to death.</p><p>Nevertheless, Interpretation 2 provides vital balance by showing that structural weaknesses and external disasters compounded Mao’s ideological rigidity. The 2009 economic study’s more analytical phrasing—“administrative chaos” and “external shocks”—points to forces beyond Beijing speeches. Rapidly formed communes merged up to 5,000 households overnight without trained bookkeepers, grain stores, or agronomists, eroding work incentives when food distribution ignored individual effort. Simultaneously, genuine natural calamities struck key agricultural provinces: prolonged Yellow River droughts parched northern wheatlands in 1959–60 while severe Yangtze floods drowned southern rice harvests. On top of rural distress, the widening Sino-Soviet split prompted Khrushchev to pull out 1,400 Soviet engineers in July 1960 and tear up 250 factory contracts, leaving major steelworks and dams half-finished right as heavy Soviet loan repayments fell due.</p><p>Overall, I largely agree with Interpretation 1. Although severe weather, inexperienced commune bookkeeping, and Khrushchev’s 1960 withdrawal worsened economic disruption across China, droughts alone did not kill thirty million citizens. Only Mao’s ideological stubbornness in ignoring Lushan warnings in 1959—and ruthlessly punishing cadres who told the truth—kept failed communes, food seizures, and grain exports operating long after starvation became undeniable, until Liu Shaoqi and Deng Xiaoping finally rescued output in 1962.</p>',
    },
  },

  {
    id: 'maos_china_mock_c',
    paperLabel: 'Mock Paper C',
    title: 'Paper 3 Option 32 Mock Paper C: Liu & Deng’s Reforms & Cultural Revolution Turmoil (1962–76)',
    enquiryTopic: 'the impact of the Red Guards and the Cultural Revolution on China, 1966–71',
    sourceA: {
      title: 'From the memoir of a former Beijing secondary-school Red Guard reflecting on August 1966',
      provenance:
        'From an autobiographical memoir published decades later by a woman who was fifteen years old in Beijing during the summer of 1966.',
      text: '“Classes stopped completely in June 1966. We put on green cotton armbands stamped with ‘Red Guard’ and copied Chairman Mao’s words calling rebellion justified onto huge white sheets pasted down school corridors. In August we boarded packed free trains to Tiananmen Square and wept with joy when Mao appeared high on the gate waving to a million screaming youths. Afterwards older boys smashed stone lions outside old houses and ordered our headteacher to kneel in a dunce cap for favouring bourgeois exams.”',
    },
    q1: {
      stem: 'Give two things you can infer from Source A about how the Cultural Revolution affected young people in 1966.',
      note: 'Accept inferences about devotion/hero-worship towards Mao and sudden youth power/violence turning against school authority (0 own knowledge).',
      model:
        '<p><strong>(i) Inference:</strong> Many young students felt intense personal devotion and emotional loyalty to Chairman Mao. <em>Detail:</em> The former student recalls boarding free trains to Tiananmen Square and writing that “we wept with joy when Mao appeared high on the gate waving to a million screaming youths.”</p><p><strong>(ii) Inference:</strong> Ordinary schooling collapsed as teenagers gained power to humiliate teachers and destroy historic property. <em>Detail:</em> Source A records that “Classes stopped completely” while boys “smashed stone lions outside old houses and ordered our headteacher to kneel in a dunce cap.”</p>',
    },
    q2: {
      stem: 'Explain why Liu Shaoqi and Deng Xiaoping introduced economic reforms in China between 1962 and 1965.',
      bullets: [
        'Collapse of grain output and famine inside people’s communes',
        'Restoration of private farming plots and rural markets',
      ],
      note: 'Reward 3 distinct developed factors: catastrophic agricultural failure/Great Famine recovery, pragmatic economic incentives (private plots/industrial bonuses), and Zhou Enlai/7,000 Cadres pressure overriding Mao temporarily.',
      model:
        '<p>The primary reason Liu Shaoqi and Deng Xiaoping introduced reforms in 1962 was to rescue China from catastrophic agricultural collapse after the Great Famine (1958–62). By 1961, commune mismanagement, Lysenkoist deep-ploughing, and backyard furnaces had caused grain production to plummet and left roughly thirty million people dead. Addressing the Seven Thousand Cadres Conference in January 1962, Liu Shaoqi bluntly warned that the famine was “thirty per cent natural disaster and seventy per cent human error”. Pragmatic emergency reform was therefore essential to raise urgent calories and prevent social breakdown or peasant rebellion across central provinces like Anhui and Henan.</p><p>A second crucial cause was the urgent need to restore practical work incentives by reviving private farming and rural markets. Under the household responsibility schemes (“Sanzi Yibao”) backed by Deng Xiaoping and Chen Yun, rural communes were broken down into smaller 20-household production teams, peasants regained up to seven per cent of village land for private vegetable plots and pigs, and surplus grain could be sold legally at local free markets. As Deng famously remarked, “It does not matter whether a cat is black or white, as long as it catches mice”—reflecting their conviction that practical incentives outperformed ideological slogans in reviving output quickly.</p><p>Finally, urban industrial crisis and Mao’s partial retreat to the “Second Line” enabled Liu and Deng to push reforms across towns too. With Soviet technicians gone and factories short of coal and parts, Liu and Deng closed wasteful backyard steelworks, cut excessive targets, and paid skilled technicians cash bonuses and piecework wages. With Zhou Enlai backing balanced budgets and Mao temporarily sidelined after the Lushan backlash, pragmatists rescued grain harvests to 1957 levels by 1965—even though Mao later attacked these exact policies as “capitalist road” betrayal.</p>',
    },
    sourceB: {
      provenance:
        'A colour photograph taken in 1966–67 showing crowds of students and city residents packed along tree-lined avenues reading handwritten big-character posters (dazibao) covering wooden street walls.',
      image: '/images/maos_china/l10_s3_dazibao_wall_posters_1967.jpg',
      imageAlt: 'Crowds in peaked caps reading densely covered big-character dazibao posters along street walls, 1966–67',
      caption: 'Citizens and uniformed Red Guards gathering along dazibao poster walls during the Cultural Revolution (1966–67, Public Domain).',
      text: 'Giant handwritten posters called <em>dazibao</em> plastered school walls, factories, and city streets across China, publicly denouncing teachers, factory managers, and senior Party officials as “capitalist roaders”.',
    },
    sourceC: {
      provenance:
        'From an account by a Western journalist stationed in Hong Kong interviewing refugees from Guangdong and Beijing, late 1967.',
      text: '“Universities have been shut for eighteen months, and rival Red Guard factions now fight pitched battles with rifles seized from army depots in Wuhan and Guangzhou. Veteran Party secretaries—even Head of State Liu Shaoqi—are paraded in dunce caps, temples and libraries lie in ash, and urban factories stall as railway lines carry wandering youth brigades rather than coal. Now the People’s Liberation Army is stepping in to disarm factions and ship sixteen million school leavers to remote farms.”',
    },
    q3a: {
      stem: 'How useful are Sources B and C for an enquiry into the impact of the Red Guards and the Cultural Revolution on China, 1966–71?',
      note: 'Analyse Source B (visual scale of mass dazibao mobilisation & public political attack + staging/absence of violence) and Source C (external refugee-sourced journalism capturing factory disruption, armed factional fighting, Liu purge & PLA intervention).',
      model:
        '<p>Source B is very useful for showing the extraordinary scale of urban public mobilisation triggered by the Red Guards in 1966–67. Visually, the photograph captures dense crowds in green Mao-style caps packing wide tree-lined avenues beside wall-to-wall <em>dazibao</em> posters, revealing how Mao’s call to “bombard the headquarters” bypassed normal Party newspapers and pulled ordinary youths into street politics. As an officially permitted press photograph of public participation, it avoids depicting street beatings or smashed temples; nonetheless, context confirms that <em>dazibao</em> denunciations humiliated teachers, factory directors, and local officials overnight.</p><p>Source C adds critical breadth by exposing the destructive political, economic, and educational chaos that followed across 1966–71. Compiled in Hong Kong in late 1967 from eyewitness refugees fleeing mainland turmoil, the journalist’s report documents university closures, armed battles between rival Red Guard factions using stolen rifles in cities like Wuhan and Guangzhou, and the brutal downfall of Head of State Liu Shaoqi alongside cultural destruction of the “Four Olds”. While a Hong Kong dispatch relying on refugees in 1967 could overgeneralise regional violence before Lin Biao’s 1971 fall, historical context strongly corroborates its core account: factories lost skilled technicians, China’s rail network clogged, an entire generation lost formal schooling, and Mao used the PLA in 1968 to disband Red Guards through the “Up to the Mountains and Down to the Villages” campaign.</p>',
    },
    interp1: {
      provenance: 'From a history of the Cultural Revolution, published in 2016.',
      text: '“Between 1966 and 1971 the Cultural Revolution plunged China into state-sponsored anarchy and catastrophic human waste. Unleashed by Mao and Jiang Qing to destroy Party rivals like Liu Shaoqi and Deng Xiaoping, Red Guard terror shattered China’s universities, wrecked ancient heritage in the assault on the Four Olds, crippled industrial railways, and turned cities into violent battlegrounds until the army forcibly deported youths to impoverished villages.”',
    },
    interp2: {
      provenance: 'From a social history of Mao’s China, published in 2008.',
      text: '“To view 1966–71 solely as senseless Red Guard madness ignores why millions of young people joined so eagerly and what changed beneath urban turmoil. Many students rebelled sincerely against entrenched Party privilege and elitist city exam systems, while sending urban youths to the countryside helped expand rural primary schools and train a million barefoot doctors who brought basic healthcare to neglected peasant villages.”',
    },
    q3b: {
      stem: 'What is the main difference between these views?',
      note: 'Award 3–4m for pure anarchy/educational & economic ruin vs sincere youth idealism against elitism & rural social benefits.',
      model:
        '<p>The main difference concerns whether the Cultural Revolution between 1966 and 1971 brought purely destructive chaos or also genuine anti-elitist and rural social gains. Interpretation 1 condemns the era as “state-sponsored anarchy” that purged rivals like Liu Shaoqi, ruined universities and railways, and destroyed ancient heritage. By contrast, Interpretation 2 argues students rebelled against “entrenched Party privilege” and claims sending youths to villages widened rural schooling and trained “a million barefoot doctors.”</p>',
    },
    q3c: {
      stem: 'Suggest one reason why Interpretations 1 and 2 give different views about the impact of the Red Guards and the Cultural Revolution, 1966–71.',
      note: 'Link Sources B & C directly to each interpretation (Source C focus on urban/economic collapse & violence vs Source B focus on mass student grassroots mobilisation/social challenge).',
      model:
        '<p>The historians reach opposing views because they focus on sharply different evidence and groups inside China. Interpretation 1 builds on reports of urban anarchy, closed universities, purged leaders, and armed factional warfare—matching the chaos recorded by Hong Kong refugees in Source C. Interpretation 2 instead emphasises the massive grassroots enthusiasm of student campaigners (reflected in the packed public crowds around <em>dazibao</em> walls in Source B) alongside long-term improvements in rural clinics and village primary education far outside Beijing’s campuses.</p>',
    },
    q3d: {
      focusInterp: 'Interpretation 1',
      stem: 'How far do you agree with Interpretation 1 about the impact of the Red Guards and the Cultural Revolution on China, 1966–71?',
      note: 'Weigh Interpretation 1 (terror, purges of Liu/Deng/Lin, education collapse, Four Olds destruction, Sent-Down Youth trauma) against Interpretation 2 (anti-bureaucratic motive, rural barefoot doctors & Pinyin/primary schooling expansion).',
      model:
        '<p>Interpretation 1 is overwhelmingly persuasive about the political violence, economic disruption, and cultural trauma inflicted across China between 1966 and 1971. The 2016 study employs stark, damning language—“state-sponsored anarchy” and “catastrophic human waste”—to strip away revolutionary slogans and expose the true human cost. Egged on by Mao’s mass August 1966 Tiananmen rallies and Jiang Qing’s Central Cultural Revolution Group, teenage Red Guards humiliated teachers, beat respected authors like Lao She to death, and ransacked shrines, libraries, ancestral tablets, and historic sites like Qufu’s Confucian sanctuary during the ruthless assault on the “Four Olds”. Politically, Head of State Liu Shaoqi died unattended in prison in 1969, Deng Xiaoping was banished to work in a Jiangxi tractor repair shop, and Defence Minister Lin Biao’s rise ended in a mysterious 1971 plane crash after an alleged coup plot. Meanwhile, schools and universities closed for years, technicians were purged from factories, railways clogged with travelling youths, and over twelve million urban graduates—a “lost generation” forcibly dispatched on “Up to the Mountains and Down to the Villages” trains—lost secondary education and family stability.</p><p>However, Interpretation 2 offers an important reminder that urban chaos did not tell the entire story of China’s vast countryside. The 2008 social history adopts a more sympathetic, nuanced tone—“rebelled sincerely” and “neglected peasant villages”—to explain why Mao’s slogans initially resonated with idealistic teenagers who resented senior officials’ children winning elite university places through exam privilege. Once sent-down educated youths arrived in impoverished brigades after 1968, many taught peasant children basic literacy using simplified characters and Pinyin, helped run fair village accounts, and supported rapid expansion of commune barefoot doctor clinics after Mao’s June 1965 directive to prioritise rural public health.</p><p>Overall, I strongly agree with Interpretation 1. While barefoot medicine, basic village vaccinations, and rural primary schools brought real practical relief to isolated villagers who had been largely neglected before 1965, those localised rural gains could easily have been achieved through ordinary investment without shutting China’s universities for years, purging industrial specialists, destroying priceless cultural heritage, and unleashing armed factional terror that deeply traumatised society until Mao’s death in September 1976.</p>',
    },
  },

  {
    id: 'maos_china_mock_radar',
    paperLabel: 'Predicted Radar Paper',
    title: 'Paper 3 Option 32 Radar Mock Paper: Health, Culture & Status of Women (1949–76)',
    enquiryTopic: 'the extent of improvements in the lives and status of Chinese women under Mao, 1949–76',
    sourceA: {
      title: 'A photograph of a female barefoot doctor treating a villager inside a rural home (late 1960s)',
      provenance:
        'From an archival photograph taken during the expansion of rural commune health teams in the late 1960s, showing a trained barefoot doctor applying acupuncture to a peasant worker.',
      image: '/images/maos_china/l15_banner_barefoot_doctor.jpg',
      imageAlt: 'A female barefoot doctor applying an acupuncture needle to the leg of a seated villager wearing a woven straw hat',
      caption: 'A village barefoot doctor performing acupuncture inside a peasant home during the late 1960s (Public Domain).',
      text: 'Following Mao’s June 1965 criticism of urban hospitals, rural brigades selected young peasants—many of them women—for three to six months of practical training in basic hygiene, herbal medicine, vaccinations, and acupuncture.',
    },
    q1: {
      stem: 'Give two things you can infer from Source A about healthcare reform under Mao.',
      note: 'Accept inferences regarding direct rural home delivery / low-cost accessible treatment using acupuncture & humble setting, or women working as trained medical practitioners (0 own knowledge).',
      model:
        '<p><strong>(i) Inference:</strong> Medical treatment was brought directly to ordinary peasants inside simple rural homes rather than restricted to distant city hospitals. <em>Detail:</em> The photograph shows a farmer still wearing his woven straw hat seated inside a modest earthen-wall room while receiving care.</p><p><strong>(ii) Inference:</strong> Health teams used cheap, traditional Chinese methods such as acupuncture alongside trained female medical workers. <em>Detail:</em> Source A depicts a woman barefoot doctor carefully placing an acupuncture needle below the villager’s knee.</p>',
    },
    q2: {
      stem: 'Explain why the CCP launched sustained attacks on Buddhism, Confucianism, ancestor worship and traditional culture between 1949 and 1976.',
      bullets: [
        'Confucianism, Buddhism and ancestor worship seen as feudal loyalties',
        'Jiang Qing’s revolutionary art and Red Guard attacks on the ‘Four Olds’',
      ],
      note: 'Develop both stimulus bullets + distinct 3rd factor (e.g. foreign religion suspicion / Christianity & Islam loyalty fears + cult of Mao replacing traditional belief).',
      model:
        '<p>One fundamental reason the CCP attacked traditional belief systems was that Marxism viewed Confucianism, Buddhism, and ancestor worship as feudal superstitions protecting inequality and rival family loyalty. Confucian hierarchy demanded strict obedience from wives to husbands and sons to elders rather than total loyalty to Chairman Mao and the Party, while Buddhist monasteries owned extensive farmland redistributed during the 1950 Agrarian Reform Law. Similarly, village ancestral shrines reinforced clan power in southern provinces. Attacking ancestor tablets and closing temples therefore broke conservative authority inside the countryside so communes and Party branches could command unchallenged allegiance.</p><p>A second driving force—intensifying sharply from 1963 to 1976—was Jiang Qing’s campaign to replace traditional culture with pure proletarian revolutionary art and smash the “Four Olds”. Convinced that old Beijing operas glorifying emperors and scholars secretly mocked Mao and poisoned young minds, Jiang Qing banned traditional theatre and mandated eight sanctioned Revolutionary Model Operas such as <em>The Red Detachment of Women</em>. Once Red Guards erupted in 1966, Mao’s call to erase “Old Ideas, Old Culture, Old Customs, and Old Habits” saw youths wreck the Temple of Confucius at Qufu, burn classical books, and smash Buddhist statues across cities and villages.</p><p>Finally, the regime targeted Christianity and Islam out of intense political suspicion toward foreign imperialism and border separatism. After 1950, foreign missionaries were expelled as alleged Western spies, and Chinese Christians were pushed into state-monitored “Three-Self Patriotic” churches unless jailed in <em>Laogai</em> camps. Likewise, during the Cultural Revolution mosques in Hui and Uyghur regions—including Xinjiang—and Tibetan monasteries were shut or desecrated because the CCP treated religious identity as a dangerous barrier to absolute ideological loyalty under the Cult of Mao.</p>',
    },
    sourceB: {
      provenance:
        'An official 1966 China Pictorial photograph showing female textile operatives tending rows of mechanical spinning machines inside Wuhan’s state No. 2 Cotton Mill.',
      image: '/images/maos_china/l14_b3_wuhan_women_textile_1966.jpg',
      imageAlt: 'Three uniformed women in white work caps operating long rows of white cotton-spinning bobbins inside Wuhan No. 2 Cotton Mill, 1966',
      caption: 'Female workers operating spinning frames at Wuhan No. 2 Cotton Mill in 1966 (Public Domain).',
      text: 'Alongside Mao’s slogan that “Women hold up half the sky”, state newspapers spotlighted model women factory operatives earning personal wages after the 1950 Marriage Law outlawed child brides and concubines.',
    },
    sourceC: {
      provenance:
        'From a recorded oral interview with a rural Sichuan village woman, 1988, looking back on her youth under Mao in the 1950s and 1960s.',
      text: '“Before Liberation my aunt’s feet were broken and bound, and my father promised me at twelve to a stranger’s family for a sack of grain. After the 1950 Marriage Law, Party work teams helped girls refuse forced marriages and let my sister attend winter night school to learn Pinyin. Still, inside our collective brigade a man earned ten work points a day while women doing the same heavy hoeing received seven—and when commune kitchens closed in the famine, we still boiled supper and mended shoes after dark while men talked politics.”',
    },
    q3a: {
      stem: 'How useful are Sources B and C for an enquiry into the extent of improvements in the lives and status of Chinese women under Mao, 1949–76?',
      note: 'Evaluate Source B (visual urban factory liberation + China Pictorial propaganda gloss) and Source C (balanced 1988 oral testimony confirming Marriage Law/Pinyin gains yet revealing unequal work-points and domestic double burden).',
      model:
        '<p>Source B is useful for demonstrating how Communist economic policy opened skilled urban employment to younger Chinese women. Visually, the 1966 photograph shows uniformed female operatives managing huge banks of modern industrial spinning frames at the Wuhan Cotton Mill—confirming that millions entered state factories and gained independent personal wages rather than remaining restricted to patriarchal family compounds. However, because it was published in the official state magazine <em>China Pictorial</em> to celebrate Mao’s slogan “Women hold up half the sky”, its purpose was heroic propaganda: showcasing spotless urban machinery while concealing lower average wages, factory childcare strains, and male dominance over senior management and Party committees.</p><p>Source C adds invaluable balance by revealing both genuine legal emancipation and persistent rural inequality through lived personal testimony. Spoken privately long after Mao’s era in 1988, this Sichuan peasant woman confirms how the 1950 Marriage Law ended childhood foot binding and bride-buying while winter night classes taught rural girls Pinyin literacy. Yet she candidly exposes real limits unseen in official newspapers: collective brigades still awarded women just seven work points against men’s ten for identical heavy field work, and wives shouldered the exhausting double burden of evening cooking and mending after commune canteens collapsed. While one Sichuan village memory cannot speak for urban specialists like model textile worker Hao Jianxiu, its uncensored honesty makes it exceptionally credible.</p>',
    },
    interp1: {
      provenance: 'From a social history of modern China, published in 1996.',
      text: '“Maoist rule achieved one of the swiftest legal and educational transformations of women’s status in modern history. Outlawing foot binding, concubinage, and arranged marriages in 1950 gave Chinese women control over their own bodies and legal equality, while expanding state childcare, barefoot healthcare, female factory work, and Pinyin literacy campaigns integrated tens of millions of women into public economic life.”',
    },
    interp2: {
      provenance: 'From a historical study of gender and socialism in China, published in 1983.',
      text: '“Legal decrees could not erase centuries of rural patriarchy because the Communist Party valued women primarily as extra agricultural and industrial labour rather than equal political decision-makers. Male villagers fiercely resisted divorce rights after 1953, communes paid women fewer daily work points, families still prized sons to support aged parents, and apart from Mao’s wife Jiang Qing, women remained shut out of high Party power.”',
    },
    q3b: {
      stem: 'What is the main difference between these views?',
      note: 'Identify rapid legal/economic/educational liberation vs persistent rural patriarchy, pay gaps & political exclusion supported by quotes from both.',
      model:
        '<p>The main difference concerns how deeply Maoist rule truly changed women’s equality in practice. Interpretation 1 argues Mao’s laws achieved a dramatic transformation by banning foot binding and arranged marriages, raising literacy, and bringing women into paid factory and public life. Interpretation 2 argues deeper change stalled because the CCP treated women mainly as “extra agricultural and industrial labour”, leaving male villagers resisting divorce, brigades paying “fewer daily work points”, and men monopolising political power.</p>',
    },
    q3c: {
      stem: 'Suggest one reason why Interpretations 1 and 2 give different views about the lives and status of women in Mao’s China, 1949–76.',
      note: 'Connect Source B’s urban industrial progress & Marriage Law gains to Interp 1 vs Source C’s rural double-burden & 7/10 work-points reality to Interp 2.',
      model:
        '<p>The historians reach contrasting judgements because they examine different spheres of evidence reflected in Sources B and C. Interpretation 1 highlights formal urban achievements, industrial jobs, and national laws—matching Source B’s official 1966 Wuhan Cotton Mill photograph and Source C’s praise for ending foot binding and teaching Pinyin. Interpretation 2 focuses instead on grassroots rural resistance and everyday unfairness, drawing on lived village testimony like Source C’s account of lower seven-point pay and domestic housework burdens.</p>',
    },
    q3d: {
      focusInterp: 'Interpretation 2',
      stem: 'How far do you agree with Interpretation 2 about the extent of improvements in the lives and status of Chinese women under Mao, 1949–76?',
      note: 'Weigh Interpretation 2 (7/10 work-points, 1953 divorce backlash, double burden, sons preference, Politburo glass ceiling) against Interpretation 1 (1950 Marriage Law, end of concubines/foot binding, Pinyin literacy & 1/3 workforce, Hao Jianxiu).',
      model:
        '<p>Interpretation 2 convincingly highlights the deep structural barriers that limited women’s equality in Mao’s China, especially across traditional villages. The 1983 study employs pointed, realistic phrasing—“valued women primarily as extra agricultural and industrial labour” and “shut out of high Party power”—to look behind legal slogans. Once male peasant cadres protested that easy divorces undermined family stability and war veterans’ loyalty in 1953, CCP officials scaled back enforcement of the Marriage Law so many unhappy wives still faced social ostracism. Inside people’s communes after 1958, male brigade leaders routinely awarded women only seven or eight work points against men’s ten even for transplanting rice all day. When communal canteens and crèches failed during the 1959–61 Great Famine, wives returned to carrying a crushing “double burden” of cooking, sewing, and childcare at night. Moreover, traditional preference for sons persisted because daughters married out of their birth village, while the upper CCP Politburo remained overwhelmingly male—aside from Jiang Qing, whose prominence stemmed largely from being Mao’s wife.</p><p>However, Interpretation 1 exposes a crucial flaw in treating those persistent limits as total failure, because pre-1949 Chinese women endured severe legal oppression. The 1996 social history’s sweeping yet grounded wording—“swiftest legal and educational transformations”—captures monumental real-world gains. The May 1950 Marriage Law legally abolished concubinage, child betrothal, bride-selling, and dowries for the first time, giving mothers joint land-deed rights and legal equality with husbands. State drives eradicated painful foot binding permanently among younger generations, while Pinyin script reform and evening schools lifted female literacy sharply from under ten per cent in 1949 before 1966’s disruption. Equally, women moved from 600,000 urban jobs in 1949 to nearly a third of China’s industrial workforce by 1976, symbolised by model spinner Hao Jianxiu, barefoot doctors, and Iron Girls brigades.</p><p>Overall, I only partly agree with Interpretation 2. Politically and domestically, deep patriarchal habits and unequal work points endured because the CCP never tolerated independent feminist movements challenging Party bosses. Yet measured against the misery of bound feet, child brides, and zero legal rights before 1949, Mao’s reforms undeniably raised the daily dignity, literacy, healthcare, and economic independence of tens of millions of Chinese women by 1976.</p>',
    },
  },
];

// Validate word budgets against examiner_memory_bank targets before compiling
function wc(s) {
  return String(s || '').replace(/<[^>]+>/g, ' ').trim().split(/\s+/).filter(Boolean).length;
}
function validateBudgets() {
  const limits = {
    q1: [55, 95],
    q2: [240, 320],
    q3a: [205, 275],
    q3b: [60, 105],
    q3c: [65, 110],
    q3d: [345, 445],
  };
  for (const m of MOCK_SUITES) {
    for (const [k, [min, max]] of Object.entries(limits)) {
      const count = wc(m[k].model);
      if (count < min || count > max) {
        console.warn(`⚠️ Word budget notice on ${m.id}.${k}: ${count}w (target ${min}–${max}w)`);
      } else {
        console.log(`  ✓ ${m.id}.${k}: ${count}w`);
      }
    }
    // Enforce zero intra-mock duplicate images
    const imgs = [m.sourceA.image, m.sourceB.image, m.sourceC.image].filter(Boolean);
    if (new Set(imgs).size !== imgs.length) {
      throw new Error(`Intra-mock duplicate image detected in ${m.id}: ${imgs.join(', ')}`);
    }
    for (const img of imgs) {
      const disk = path.join(ROOT, 'public', img.replace(/^\/+/, ''));
      if (!fs.existsSync(disk)) throw new Error(`Missing image asset: ${disk}`);
    }
  }
}

async function main() {
  console.log('=== VALIDATING & COMPILING MAO\'S CHINA (1HI0/32) MOCK SUITES ===');
  validateBudgets();

  await compilePaper3MockSuite(META, MOCK_SUITES, PREVIEW_DIR);

  // Remove old temporary bridge PDFs (maos_china_mock_kt1..4.pdf)
  const pdfDir = path.join(ROOT, 'public', 'pdfs', 'maos_china'); // sanity check untouched
  const mockPdfDir = path.join(ROOT, 'public', 'pdfs', 'mocks', 'maos_china');
  for (let kt = 1; kt <= 4; kt++) {
    const oldBridge = path.join(mockPdfDir, `maos_china_mock_kt${kt}.pdf`);
    if (fs.existsSync(oldBridge)) {
      fs.unlinkSync(oldBridge);
      console.log(`🗑️ Deleted temporary bridge file: public/pdfs/mocks/maos_china/maos_china_mock_kt${kt}.pdf`);
    }
  }

  // Update data/maos_china.json + public/data/maos_china.json + data.js mirrors
  const newMocksMeta = MOCK_SUITES.map((m) => ({
    id: m.id,
    title: m.title,
    url: `/units/maos_china/${m.id}.html`,
    question_booklet_url: `/units/maos_china/${m.id}_question_booklet.html`,
    sources_booklet_url: `/units/maos_china/${m.id}_sources_booklet.html`,
    paper_pdf_url: `/pdfs/mocks/maos_china/${m.id}.pdf`,
    has_mark_scheme: true,
    mark_scheme_url: `/units/maos_china/${m.id}_mark_scheme.html`,
    mark_scheme_pdf_url: `/pdfs/mocks/maos_china/${m.id}_mark_scheme.pdf`,
    paper_reference: '1HI0/32 (Paper 3)',
    total_marks: 52,
    time_minutes: 80,
    spag_marks: 4,
  }));

  const dataPath = path.join(ROOT, 'data', 'maos_china.json');
  const pubDataPath = path.join(ROOT, 'public', 'data', 'maos_china.json');
  const unitData = JSON.parse(fs.readFileSync(dataPath, 'utf8'));
  unitData.mock_exams = newMocksMeta;
  const formattedJson = JSON.stringify(unitData, null, 2) + '\n';
  fs.writeFileSync(dataPath, formattedJson, 'utf8');
  fs.writeFileSync(pubDataPath, formattedJson, 'utf8');

  // Preserve exact header comments + window.UNIT_DATA wrapper on data.js mirrors
  const bannerHeader =
    '/**\n * units/maos_china/data.js\n * Browser payload wrapper synchronized cleanly with data/maos_china.json\n */\n';
  const jsBody = `${bannerHeader}window.UNIT_DATA = ${JSON.stringify(unitData, null, 2)};\n`;
  fs.writeFileSync(path.join(ROOT, 'units', 'maos_china', 'data.js'), jsBody, 'utf8');
  fs.writeFileSync(path.join(ROOT, 'public', 'units', 'maos_china', 'data.js'), jsBody, 'utf8');
  console.log('✅ Wired data/maos_china.json, public/data/maos_china.json, units/maos_china/data.js, public/units/maos_china/data.js');
}

main().catch((err) => {
  console.error('❌ Mao\'s China mock generation failed:', err);
  process.exit(1);
});
