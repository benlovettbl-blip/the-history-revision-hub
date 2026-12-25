/**
 * scripts/generate_russia_mock_papers.cjs
 *
 * Generates 4 Complete Unseen Pearson Edexcel GCSE (9–1) History Paper 3 Option 30 (1HI0/30)
 * Exam-Hall Mock Suites for Russia and the Soviet Union, 1917–41:
 *   - russia_soviet_union_mock_a (1917 Revolutions, Provisional Government & October Seizure)
 *   - russia_soviet_union_mock_b (Brest-Litovsk, Civil War, War Communism & NEP, 1917–24)
 *   - russia_soviet_union_mock_c (Stalin’s Rise, Purges, Show Trials & Great Terror, 1924–41)
 *   - russia_soviet_union_mock_radar (Overdue Cross-Topic Radar: Collectivisation, Five-Year Plans, Living Standards & Minorities, 1924–41)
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
  unitId: 'russia_soviet_union',
  syllabusCode: '1HI0/30',
  optionTitle: 'Option 30: Russia and the Soviet Union, 1917–41',
  timeText: '1 hour 30 minutes',
  msAccent: '#1e3a8a',
};

const MOCK_SUITES = [
  {
    id: 'russia_soviet_union_mock_a',
    paperLabel: 'Mock Paper A',
    title: 'Paper 3 Option 30 Mock Paper A: The 1917 Revolutions & Bolshevik Seizure of Power',
    enquiryTopic: 'the reasons why the Bolsheviks succeeded in seizing power in October 1917',
    sourceA: {
      title: 'Women workers and demonstrators marching through Petrograd on International Women’s Day (February 1917)',
      provenance:
        'A contemporary photograph taken on Nevsky Prospekt in Petrograd in February 1917, showing demonstrators marching beside stopped trams beneath a Russian banner reading “Comrades Workers and Soldiers, Support Our Demands”.',
      image: '/images/russia_soviet_union/l01_b2_womens_day_petrograd.jpg',
      imageAlt: 'Crowds of women and workers marching on Nevsky Prospekt behind a Russian banner reading Comrades Workers and Soldiers Support Our Demands, February 1917',
      caption: 'International Women’s Day demonstrators calling on soldiers and factory workers in Petrograd, February 1917 (Public Domain).',
      text: 'Strikes by female textile workers in Vyborg factories joined angry bread queues across central Petrograd on 23 February 1917, bringing trams to a halt as crowds appealed directly to garrison troops.',
    },
    q1: {
      stem: 'Give two things you can infer from Source A about the protests in Petrograd in February 1917.',
      note: 'Accept inferences supported by visual/banner details on women’s leadership and attempts to win soldiers’ support (0 own knowledge).',
      model:
        '<p><strong>(i) Inference:</strong> Ordinary working-class women played a central role in mobilising mass street demonstrations across central Petrograd. <em>Detail:</em> Source A shows crowds of women in headscarves packing the wide street alongside halted city trams during International Women’s Day protests.</p><p><strong>(ii) Inference:</strong> Protest leaders actively appealed for armed soldiers and male factory workers to join their movement. <em>Detail:</em> Demonstrators carry a prominent raised Russian banner reading “Comrades Workers and Soldiers, Support Our Demands.”</p>',
    },
    q2: {
      stem: 'Explain why the Provisional Government lost support in Russia between February and October 1917.',
      bullets: [
        'Continuation of the First World War and the June Offensive',
        '‘Dual Control’, Soviet Order Number 1 and the Kornilov Revolt',
      ],
      note: 'Develop both stimulus bullets plus a distinct 3rd factor (delayed land redistribution & urban bread/inflation crisis).',
      model:
        '<p>First, the Provisional Government fatally alienated front-line soldiers and townspeople by continuing an exhausting, unpopular First World War. Foreign Minister Pavel Milyukov promised Britain and France that Russia would fight on to victory, and Alexander Kerensky’s disastrous June Offensive against Germany collapsed within days amid heavy losses, mass mutinies, and desertions. Because families endured rising inflation and severe coal shortages while half a million men died or fled in summer 1917, deep war weariness turned army garrisons sharply against Kerensky’s coalition.</p><p>Second, structural weakness created by “Dual Control” and the August 1917 Kornilov Revolt wrecked Kerensky’s remaining authority. Forced to share Petrograd with the Petrograd Soviet—whose Soviet Order Number 1 stripped officers of unchecked discipline over garrison troops—ministers looked helpless whenever Soviet delegates vetoed government decrees. Worse still, when army commander General Lavr Kornilov marched cavalry toward Petrograd in August 1917, Kerensky panicked and issued 40,000 rifles to freed Bolshevik Red Guards. Defeating Kornilov discredited right-wing generals while leaving armed Bolshevik militias ready to strike inside the capital.</p><p>Finally, failing to solve peasant land hunger and daily urban bread shortages guaranteed opposition across countryside and factories alike. Insisting that only an elected Constituent Assembly could legalise land reform, middle-class Kadet ministers ordered rural villages to wait—prompting peasants to burn manor houses and seize nobles’ estates illegally anyway. Simultaneously, factory lockouts and shrinking daily bread rations drove hungry workers away from Mensheviks and Socialist Revolutionaries toward Bolshevik promises of immediate land, workers’ control, and peace.</p>',
    },
    sourceB: {
      provenance:
        'An official group photograph taken outside the Vulkan engineering works in Petrograd in October 1917 showing armed factory workers holding rifles and machine guns beneath their Red Guard banner.',
      image: '/images/russia_soviet_union/l03_b3_red_guards_factory.jpg',
      imageAlt: 'Armed factory workers at the Vulkan Works, Petrograd, holding Maxim machine guns and rifles beneath a Red Guard banner, October 1917',
      caption: 'Armed Red Guard militia unit of the Vulkan Factory in Petrograd prior to the October takeover (October 1917, Public Domain).',
      text: 'Trained and armed through Leon Trotsky’s Military Revolutionary Committee in October 1917, factory Red Guard detachments gave the Bolsheviks disciplined combat units inside Petrograd’s working-class districts.',
    },
    sourceC: {
      provenance:
        'From the diary and recollections of a Petrograd garrison soldier stationed near the Smolny Institute, written in November 1917.',
      text: '“Nobody inside our Pavlovsky barracks wanted to die for Kerensky after the failed June Offensive and bread cuts. At the Smolny meetings, Bolshevik speakers shouted Lenin’s clear promises: Peace immediately, Land for the villages, and Bread via the Soviets! Meanwhile our officers sat helplessly behind locked doors; when Trotsky’s Military Revolutionary Committee guards calmly marched across the bridges on 25 October, whole regiments simply stayed in barracks or joined the takeover without firing a shot.”',
    },
    q3a: {
      stem: 'How useful are Sources B and C for an enquiry into the reasons why the Bolsheviks succeeded in seizing power in October 1917?',
      note: 'Integrate Source B (visual proof of armed Vulkan Red Guards & MRC organisation vs staged unit photo limits) and Source C (candid garrison soldier insight into soldier morale, Lenin’s slogans & Provisional Government isolation).',
      model:
        '<p>Source B is very useful for showing the armed military readiness that enabled the Bolsheviks to seize Petrograd cleanly in October 1917. Visually, this photograph displays dozens of uniformed and civilian factory workers at the Vulkan engineering works armed with Maxim machine guns, revolvers, and long rifles beneath a bold painted Red Guard banner—proving workers held deadly modern weaponry rather than unorganised street mobs. Because a staged unit portrait naturally celebrates militia pride and cannot show overall reluctance across Petrograd’s wider population, historians cross-check context confirming Leon Trotsky’s Military Revolutionary Committee (MRC) commanded 20,000 armed Red Guards alongside Kronstadt sailors, seizing bridges and railway hubs smoothly.</p><p>Source C adds vital insight from the garrison troops whose neutrality decided the October takeover. Recorded in November 1917 by an ordinary Petrograd soldier immediately after events, it candidly reveals how Kerensky lost army loyalty following the June Offensive and shrinking bread rations, while Lenin’s punchy April Theses slogans (“Peace, Bread, and Land”) rallied soldiers inside the Smolny Institute. Although one barracks recollection omits rural peasant revolts across southern provinces, its informal testimony accurately verifies historical context: with regular regiments refusing to defend the Winter Palace against MRC guards, Kerensky fled in a borrowed car leaving military cadets isolated.</p>',
    },
    interp1: {
      provenance: 'From a political history of the Russian Revolution, published in 1995.',
      text: '“The October Revolution was not an inevitable mass uprising but a disciplined military coup driven by Lenin’s ruthless determination and Trotsky’s tactical organisation. While rival Mensheviks and Socialist Revolutionaries argued endlessly, Lenin’s April Theses gave Bolsheviks unforgettable slogans and forced hesitating comrades to act, while Trotsky used the Military Revolutionary Committee to seize key bridges, telegraphs, and stations overnight.”',
    },
    interp2: {
      provenance: 'From a social history of 1917, published in 1994.',
      text: '“Bolshevik triumph in October owed far less to master conspirators than to popular radicalisation and the total collapse of Provisional Government authority. Exhausted workers, starving city crowds, and rebellious garrison soldiers abandoned Kerensky after the June Offensive and Kornilov fiasco, turning the Petrograd Soviet and factory committees decisively leftward so power practically fell into Bolshevik hands.”',
    },
    q3b: {
      stem: 'What is the main difference between these views?',
      note: 'Identify organised coup leadership by Lenin & Trotsky vs structural Provisional Government collapse and popular radicalisation.',
      model:
        '<p>The main difference concerns whether Bolshevik victory came from deliberate party organisation or from government collapse and radicalised mass sentiment. Interpretation 1 describes October 1917 as a “disciplined military coup” achieved by Lenin’s leadership and Trotsky’s Military Revolutionary Committee seizing key buildings. By contrast, Interpretation 2 contends Bolshevik triumph stemmed primarily from “total collapse of Provisional Government authority” after the June Offensive and Kornilov crisis pushed workers and soldiers leftward.</p>',
    },
    q3c: {
      stem: 'Suggest one reason why Interpretations 1 and 2 give different views about why the Bolsheviks seized power in October 1917.',
      note: 'Link Source B (armed MRC Red Guard readiness) to Interp 1 and Source C (garrison refusal to fight for Kerensky + war/bread anger) to Interp 2.',
      model:
        '<p>The interpretations differ because each historian placed different emphasis on the primary evidence in Sources B and C. Interpretation 1 highlights armed tactical preparation and centralised Bolshevik leadership—matching Source B’s evidence of heavily armed Red Guard militias drilled under Trotsky’s Military Revolutionary Committee and Source C’s mention of decisive agitation at the Smolny. Interpretation 2 instead concentrates on Kerensky’s crumbling military support and soldier exhaustion seen across Source C, where entire regiments refused to defend the Provisional Government.</p>',
    },
    q3d: {
      focusInterp: 'Interpretation 1',
      stem: 'How far do you agree with Interpretation 1 about the reasons why the Bolsheviks succeeded in seizing power in October 1917?',
      note: 'Weigh Interpretation 1 (Lenin’s April Theses, overcoming Zinoviev/Kamenev, Trotsky’s MRC seizing bridges/telegraphs/Aurora) against Interpretation 2 (Dual Control, June Offensive, Kornilov arming Reds, peasant/worker desperation).',
      model:
        '<p>Interpretation 1 presents a persuasive case that Lenin and Trotsky’s political drive and organisational discipline proved indispensable on 24–25 October 1917. The 1995 study selects decisive, clinical terms—“disciplined military coup” and “ruthless determination”—to portray Bolshevik leadership acting purposefully while democratic rivals hesitated. Returning from exile to the Finland Station in April 1917, Lenin stunned even fellow Bolsheviks with his April Theses, halting cooperation with the Provisional Government and offering war-weary citizens an unmistakable rallying cry: “Peace, Bread and Land” and “All Power to the Soviets”. Even after the July Days fiasco forced Lenin briefly into Finland, he pressed relentlessly for immediate insurrection in October and overruled cautious Central Committee opponents Zinoviev and Kamenev. Equally decisive was Leon Trotsky: using his authority as chairman of both the Petrograd Soviet and its Military Revolutionary Committee, Trotsky deployed Red Guards and cruiser <em>Aurora</em> sailors methodically to occupy river bridges, telegraph exchanges, post offices, and railway termini before the Second All-Russian Congress of Soviets convened.</p><p>However, Interpretation 2 convincingly shows that Trotsky’s Red Guards could never have toppled a resilient state so cheaply without widespread popular radicalisation and Provisional Government self-destruction. The 1994 social history’s broader social phrasing—“power practically fell into Bolshevik hands”—highlights deep structural collapse beneath Lenin’s tactics. Under Dual Control and Soviet Order Number 1, ministers governed without dependable garrison command from March onwards. Kerensky alienated millions across villages and towns by stalling land reform for a distant Constituent Assembly, persisting in the catastrophic June Offensive, and failing to curb 300 per cent inflation in freezing bread queues. Crucially, when General Kornilov’s August march panicked Kerensky into releasing jailed Bolsheviks and handing factory workers 40,000 rifles, he armed the exact militias that later encircled the Winter Palace—leaving ministers nearly defenceless.</p><p>Overall, I partly agree with Interpretation 1. Provisional Government blunders and deep economic desperation hollowed out moderate authority in Petrograd by autumn 1917, explaining why Menshevik and Kadet support collapsed rapidly. Yet without Lenin’s urgent April Theses vision and Trotsky’s disciplined Military Revolutionary Committee timing the October seizure right before November elections, popular unrest might easily have dissolved into brief chaos rather than producing a durable Bolshevik regime.</p>',
    },
  },

  {
    id: 'russia_soviet_union_mock_b',
    paperLabel: 'Mock Paper B',
    title: 'Paper 3 Option 30 Mock Paper B: Brest-Litovsk, Civil War & Economic Shift (1917–24)',
    enquiryTopic: 'the reasons for the Bolshevik victory in the Russian Civil War, 1918–21',
    sourceA: {
      title: 'Map illustrating territories ceded or detached from Soviet Russia under the Treaty of Brest-Litovsk (March 1918)',
      provenance:
        'A contemporary 1918 historical map published in Britain showing borders fixed by the Treaty of Brest-Litovsk: lands ceded outright (solid black/red shading across Poland, Lithuania and Riga), hatched territories including Finland, Estonia and Ukraine, and eastern occupation limits.',
      image: '/images/russia_soviet_union/l05_src_a_brest_map_1918.png',
      imageAlt: 'Contemporary 1918 reference map displaying Russian western territories ceded or detached under the Treaty of Brest-Litovsk including Poland, Baltic states, Finland and Ukraine',
      caption: 'Map detailing Russia’s vast western territorial losses under the March 1918 Treaty of Brest-Litovsk (Public Domain).',
      text: 'Under terms forced by Imperial Germany on 3 March 1918, Lenin’s government surrendered vast populated provinces across eastern Europe, moving Russia’s frontier uncomfortably close to Petrograd.',
    },
    q1: {
      stem: 'Give two things you can infer from Source A about the impact of the Treaty of Brest-Litovsk (1918) on Russia.',
      note: 'Accept inferences on massive western territorial losses (Poland/Baltics/Ukraine/Finland) and strategic vulnerability of Petrograd right beside detached borderlands (0 own knowledge).',
      model:
        '<p><strong>(i) Inference:</strong> Russia lost control over vast stretches of territory and major cities along its entire western frontier. <em>Detail:</em> Source A shades Warsaw, Riga, and Lithuania as “Ceded area” while marking Finland, Estonia, and huge parts of Ukraine including Kiev and Kharkov as detached territories.</p><p><strong>(ii) Inference:</strong> The Soviet capital of Petrograd became dangerously exposed close to hostile German lines. <em>Detail:</em> The map places the “Line of occupation” immediately west of Petrograd near Narva and Pskov.</p>',
    },
    q2: {
      stem: 'Explain why Lenin replaced War Communism with the New Economic Policy (NEP) in 1921.',
      bullets: [
        'Unpopularity of War Communism and severe peasant resistance',
        'The Kronstadt Naval Mutiny (March 1921)',
      ],
      note: 'Develop both stimulus bullets + 3rd distinct factor (catastrophic collapse of factory output, rail transport & the 1921 famine threatening total economic collapse).',
      model:
        '<p>The central reason Lenin abandoned War Communism in March 1921 was widespread rural hostility triggered by forced grain requisitioning and the 1921 famine. Since 1918, armed Cheka and Red Army detachments had seized farmers’ surplus grain without fair payment to feed cities and soldiers. Furious peasants responded by slaughtering livestock and planting only enough food for their own families—causing grain harvests to collapse by 1921 just as drought struck the Volga basin, starving over five million people. Massive armed peasant insurrections such as the Tambov Rebellion convinced Lenin that seizing grain at gunpoint could no longer feed Russia or sustain Bolshevik rule.</p><p>A decisive political shock turning economic distress into immediate retreat was the March 1921 Kronstadt Naval Mutiny. Previously hailed by Trotsky as the “pride and glory of the Revolution” in 1917, Baltic sailors at the Kronstadt island fortress outside Petrograd rebelled, demanding “Soviets without Bolsheviks”, free speech, and an end to grain requisitioning. Although Tukhachevsky’s Red Army crushed the mutiny across melting Gulf ice with thousands of casualties, Lenin recognised that even loyal revolutionary veterans rejected War Communism, warning the Tenth Party Congress that Kronstadt was a “flash that lit up reality”.</p><p>Finally, urban industry and transport stood on the brink of ruin by winter 1920–21. Under War Communism, nationalising all factories with rigid state direction caused industrial output to slump to barely one-fifth of 1913 levels, while workers fled starving cities like Petrograd—losing half its population—to barter clothes for village bread. Introducing the New Economic Policy replaced requisitioning with a fixed grain tax, permitted private small trade and “Nepmen” markets, and offered workers wage incentives needed to revive factories and safeguard Communist Party power.</p>',
    },
    sourceB: {
      provenance:
        'An official RSFSR Red Army recruitment poster designed by graphic artist Dmitry Moor in June 1920, bearing the slogan “Have You Volunteered?” against red industrial factories.',
      image: '/images/russia_soviet_union/l06_src_a_bolshevik_poster_vrangel.jpg',
      imageAlt: 'Bolshevik 1920 propaganda poster by Dmitry Moor featuring a Red Army soldier pointing forward in front of smoking factories with Russian text Have you volunteered',
      caption: 'Dmitry Moor’s June 1920 Bolshevik Civil War poster urging workers to volunteer for the Red Army (Public Domain).',
      text: 'Distributed in hundreds of thousands of copies across railways, factories, and barracks in 1920, Moor’s bold crimson-and-black poster linked front-line Red Army service directly with defending revolutionary urban industry.',
    },
    sourceC: {
      provenance:
        'From a confidential dispatch sent in autumn 1919 to London by a British military liaison officer attached to Admiral Kolchak’s White Army in Siberia.',
      text: '“Disunity among White generals is fatal. Admiral Kolchak refuses to coordinate his Siberian drive with General Denikin in south Russia, while local Cossack commanders pursue private feuds and steal Allied coats and boots sent from Britain for resale. Worse still, returning White landowners drive peasants off estates seized in 1917, triggering savage partisan raids along our fragile Trans-Siberian railway supply line every week.”',
    },
    q3a: {
      stem: 'How useful are Sources B and C for an enquiry into the reasons for the Bolshevik victory in the Russian Civil War, 1918–21?',
      note: 'Evaluate Source B (visual agitation reach, central factory symbolism vs hiding forced conscription & desertions) and Source C (confidential Allied insider candidness exposing White disunity, corruption & peasant alienation).',
      model:
        '<p>Source B is very useful for showing how the Bolsheviks used relentless visual propaganda to build ideological unity and connect industrial workers with the Red Army. Printed in vivid red and black in June 1920, Dmitry Moor’s dramatic pointing soldier framed against smoking urban factories directly appeals to workers to volunteer to defend revolutionary gains. As official state propaganda produced by the Political Department of the Revolutionary Military Council, it deliberately hides widespread forced conscription, blocking units, and desertion; yet context confirms the Reds controlled central Moscow and Petrograd armaments factories alongside effective agitprop trains while White generals lacked any unifying slogan.</p><p>Source C provides highly credible counter-evidence from inside the opposing camp. Written privately in autumn 1919 by a British military liaison officer reporting confidentially to London rather than trying to impress journalists, its sharp critique of White corruption and political failure carries immense reliability. The officer reveals precisely why Admiral Kolchak and General Denikin failed: separated by thousands of miles, rival generals never coordinated offensives, looted Allied supplies, and alienated rural villages by restoring former landlords’ estates. Historical context validates this completely: unlike Lenin’s popular Decree on Land, anti-peasant White repression sparked partisan rebellions behind White lines while cautious British and French intervention weakened after late 1918.</p>',
    },
    interp1: {
      provenance: 'From a military history of the Russian Civil War, published in 1987.',
      text: '“The Bolsheviks triumphed between 1918 and 1921 fundamentally because they controlled Russia’s demographic, railway, and industrial core. Governing around seventy million people across central European Russia gave the Red Army overwhelming manpower, major tsarist weapons factories around Moscow and Petrograd, and radiating inner railway hubs to shuttle troops swiftly against scattered White opponents on distant fringes.”',
    },
    interp2: {
      provenance: 'From a political history of the Soviet Union, published in 1997.',
      text: '“Material advantages mattered, yet Bolshevik victory depended decisively on Leon Trotsky’s iron transformation of the Red Army and the political suicide of the Whites. From his armoured headquarters train, Trotsky conscripted five million men under harsh commissar supervision and deployed Felix Dzerzhinsky’s Cheka Red Terror ruthlessly, whereas divided White leaders alienated peasants and squandered limited Allied help.”',
    },
    q3b: {
      stem: 'What is the main difference between these views?',
      note: 'Contrast geographic/industrial heartland advantages vs Trotsky’s disciplined Red leadership/terror and White political blunders.',
      model:
        '<p>The main difference concerns whether material heartland geography or military leadership and White failures proved decisive in Bolshevik victory. Interpretation 1 credits central geographic and economic advantages, noting control of “seventy million people”, Moscow and Petrograd “weapons factories”, and central “railway hubs”. Conversely, Interpretation 2 stresses human leadership and White weaknesses: Trotsky rebuilding a “five million” man Red Army enforced by the Cheka Red Terror while “divided White leaders” alienated peasants.</p>',
    },
    q3c: {
      stem: 'Suggest one reason why Interpretations 1 and 2 give different views about why the Bolsheviks won the Russian Civil War, 1918–21.',
      note: 'Connect Source B’s factory/worker emphasis to Interp 1 and Source C’s White disunity & anti-peasant failures (plus Moor’s ideological drive) to Interp 2.',
      model:
        '<p>The historians reach different conclusions because they focus on separate causal evidence reflected in Sources B and C. Interpretation 1 highlights industrial output, urban worker support, and central communication hubs—visually symbolised by the smoking factories powering the Red Army behind the soldier in Source B. Interpretation 2 concentrates instead on Red command cohesion and the fatal political blunders inside White armies, directly mirroring the British officer’s inside diagnosis of Kolchak, Denikin, and angered peasants in Source C.</p>',
    },
    q3d: {
      focusInterp: 'Interpretation 2',
      stem: 'How far do you agree with Interpretation 2 about the reasons for the Bolshevik victory in the Russian Civil War, 1918–21?',
      note: 'Evaluate Interpretation 2 (Trotsky’s armoured train, 48k tsarist officers + commissars, Cheka Red Terror vs White disunity, restored landlords, tepid Allies) against Interpretation 1 (70m population, Petrograd-Moscow core, railways, War Communism logistics).',
      model:
        '<p>Interpretation 2 makes a compelling argument that human leadership, iron military discipline, and White blunders determined the outcome of the Russian Civil War. The 1997 study selects vivid, uncompromising phrasing—“iron transformation” and “political suicide”—to highlight how stark contrasts in command shaped the battlefield. Appointed War Commissar in 1918, Leon Trotsky converted chaotic volunteer Red Guards into a disciplined five-million-man army by travelling 65,000 miles aboard an armoured train, restoring capital punishment and blocking units against deserters, and conscripting 48,000 former tsarist officers watched closely by loyal Bolshevik commissars. Simultaneously, Felix Dzerzhinsky’s Cheka crushed rear-area strikes and anti-Bolshevik plots through the Red Terror—beginning with executing Tsar Nicholas II and his family at Yekaterinburg in July 1918—while bold agitprop posters like Moor’s rallied workers. Conversely, White armies had no unified political programme: Admiral Kolchak in Siberia, General Denikin in southern Russia, and General Yudenich near Petrograd fought uncoordinated campaigns, alienated national minorities by insisting on “Russia One and Indivisible”, and enraged rural villages by restoring noble estates, while weary Allied powers withdrew piecemeal after 1919.</p><p>However, Interpretation 1 reveals crucial structural advantages without which even Trotsky’s ruthless energy might easily have faltered. The 1987 military history’s strategic vocabulary—“demographic, railway, and industrial core”—points to geography heavily favouring the Reds from day one. Holding central European Russia meant the Bolsheviks governed 70 million inhabitants compared with sparsely populated White fringes, retained nearly all imperial munitions factories around Moscow, Petrograd, and Tula, and commanded a radiating railway network centred on Moscow. While Kolchak struggled along a single vulnerable Trans-Siberian track, Red divisions transferred rapidly between eastern and southern fronts on interior lines—backed by harsh War Communism nationalisation and Cheka grain requisitioning keeping Red armies fed and equipped.</p><p>Overall, I mostly agree with Interpretation 2, though central geography provided the indispensable foundation. Controlling central railways, weapons factories, and dense population gave the Bolsheviks vital raw survival capacity, yet resources alone do not win multi-front wars—Trotsky’s ruthless military organisation, Cheka coercion, and White leaders’ fatal inability to unite or win peasant loyalty proved decisive in turning Red survival into total victory by 1921.</p>',
    },
  },

  {
    id: 'russia_soviet_union_mock_c',
    paperLabel: 'Mock Paper C',
    title: 'Paper 3 Option 30 Mock Paper C: Stalin’s Rise & The Great Terror (1924–41)',
    enquiryTopic: 'the nature and reasons for the Purges and the Great Terror of the 1930s',
    sourceA: {
      title: 'From an Old Bolshevik’s recollections of Moscow Party debates during Stalin’s rise to power (1924–27)',
      provenance:
        'From an unpublished memoir written abroad in the 1930s by a former Bolshevik supporter who attended Moscow Party congresses during the 1920s leadership struggle.',
      text: '“While Leon Trotsky delivered dazzling theoretical speeches defending Permanent Revolution before restless students, Joseph Stalin worked quietly inside the Secretariat desk. Nobody noticed how Stalin appointed thousands of grateful provincial secretaries to local Party posts until Congress votes arrived. When Trotsky stayed silent over Lenin’s Testament and Zinoviev helped block its publication in 1924, Stalin smiled calmly, adopted moderate ‘Socialism in One Country’, and let his arrogant rivals tear each other down.”',
    },
    q1: {
      stem: 'Give two things you can infer from Source A about how Stalin defeated his rivals between 1924 and 1927.',
      note: 'Accept inferences about using patronage/Secretariat appointments to build voting loyalty and exploiting rivals’ misjudgements/ideological appeal (0 own knowledge).',
      model:
        '<p><strong>(i) Inference:</strong> Stalin used quiet administrative control over Communist Party jobs to pack Party Congresses with loyal supporters. <em>Detail:</em> Source A records that “Stalin worked quietly inside the Secretariat desk” and “appointed thousands of grateful provincial secretaries to local Party posts until Congress votes arrived.”</p><p><strong>(ii) Inference:</strong> Stalin’s political rivals weakened themselves through serious tactical misjudgements and disunity. <em>Detail:</em> The author notes that “Trotsky stayed silent over Lenin’s Testament” while Zinoviev “helped block its publication.”</p>',
    },
    q2: {
      stem: 'Explain why Stalin emerged as the supreme leader of the USSR between 1924 and 1928.',
      bullets: [
        'Stalin’s role as General Secretary of the Communist Party',
        '‘Socialism in One Country’ versus Trotsky’s ‘Permanent Revolution’',
      ],
      note: 'Develop both stimulus bullets + 3rd distinct factor (Stalin’s shifting tactical alliances removing Left Zinoviev/Kamenev then Right Bukharin + Trotsky’s personal aloofness/blunders).',
      model:
        '<p>First, Stalin’s unglamorous office as General Secretary—backed by the “Lenin Enrolment” of 1924–25—handed him decisive control over voting delegates inside the Communist Party. Because rivals dismissed him as a dull bureaucrat, Stalin used Secretariat powers to promote hundreds of thousands of young working-class recruits who owed their jobs and flats directly to him. Packing regional committees meant Stalin easily outvoted Trotsky, Zinoviev, and Kamenev at every Party Congress from 1924 onward—while keeping Zinoviev and Kamenev’s help in May 1924 to suppress Lenin’s Testament, which had urged removing him.</p><p>Second, Stalin’s pragmatic slogan “Socialism in One Country” held far greater emotional appeal for weary Soviet citizens than Trotsky’s “Permanent Revolution”. Exhausted by World War and Civil War, ordinary Party members welcomed Stalin’s reassuring claim that the USSR could modernise and defend itself peacefully alone without plunging into dangerous foreign revolutionary wars. Presenting himself as Lenin’s modest, practical disciple while casting Trotsky as a disruptive former Menshevik won Stalin deep loyalty among pragmatic officials.</p><p>Finally, Stalin outmanoeuvred every opponent individually through calculated shifting alliances and Trotsky’s own errors. Trotsky damaged himself badly in January 1924 by missing Lenin’s funeral after Stalin misled him over the date, appearing arrogant and ungrateful. Stalin first allied with Zinoviev and Kamenev in a Triumvirate to expel Trotsky from the War Commissariat (1925), then allied with Bukharin’s Rightists to crush Zinoviev and Kamenev’s United Opposition (1927), before finally turning against Bukharin over the 1928 grain crisis and Five-Year Plan—securing unchallenged dictatorship by 1929.</p>',
    },
    sourceB: {
      provenance:
        'An authentic extract from Protocol No. 2.23 of the Special NKVD Troika in Kharkiv Oblast, dated 8 November 1937, sentencing Ukrainian citizen Ivan Kuchuhura-Kucherenko to death by shooting (“RASSTRELYAT”) under Articles 54-2, 54-8, and 54-11.',
      image: '/images/russia_soviet_union/l10_b2_moscow_show_trials_1936.jpg',
      imageAlt: 'Archival 1937 extract from Protocol No. 2.23 of the Kharkiv Special NKVD Troika sentencing an accused man under Articles 54 to execution by shooting',
      caption: 'Kharkiv NKVD Special Troika Protocol No. 2.23 (8 November 1937), ordering execution by shooting (“RASSTRELYAT”) and confiscation of property (Public Domain).',
      text: 'Summary three-man NKVD commissions (“troikas”) tried accused citizens across provinces behind closed doors without defence lawyers, stamping mass lists for immediate firing squads or Arctic Gulag camps.',
    },
    sourceC: {
      provenance:
        'From a secret report written in March 1938 by a foreign correspondent attending the final Moscow Show Trial in the Hall of Columns.',
      text: '“In the bright courtroom spotlight, Nikolay Bukharin and former NKVD boss Yagoda quietly confessed before foreign journalists to absurd plots: poisoning wells, wrecking coal mines, and spying for Nazi Germany. Yet everyone outside this velvet-draped stage knows the real terror strikes silently at three in the morning—a knock on a factory apartment door, neighbours averting their eyes, and mothers queuing at Butyrka Prison never learning whether husbands were shot or sent to Kolyma.”',
    },
    q3a: {
      stem: 'How useful are Sources B and C for an enquiry into the nature and reasons for the Purges and the Great Terror of the 1930s?',
      note: 'Compare archival NKVD troika bureaucratic execution record (Source B — authentic archival administrative trace beyond Moscow elites) with uncensored eyewitness Moscow Show Trial & social terror report (Source C).',
      model:
        '<p>Source B is extraordinarily useful because this surviving archival NKVD Special Troika extract proves that the Great Terror operated routinely through rapid, closed bureaucratic death warrants far outside Moscow’s famous show-trial courtrooms. Dating from 8 November 1937 at the peak of Yezhov’s terror, Protocol 2.23 records Case 34 summarily sentencing a 63-year-old Ukrainian citizen to “RASSTRELYAT” (execution by firing squad) and total property confiscation under catch-all counter-revolutionary Articles 54-2, 54-8, and 54-11. Because it is a genuine internal NKVD administrative sheet rather than state propaganda, its authenticity is unimpeachable—even though a single Kharkiv verdict cannot reveal national arrest scales across 1937–38, which historians reconstruct from NKVD Order 00447 quota directives.</p><p>Source C adds invaluable complementary evidence by exposing both theatrical Show Trials and silent civilian fear in Moscow. Written covertly in March 1938 by an eyewitness correspondent watching Bukharin’s trial, its sharp contrast between staged public “confessions” of Nazi espionage and midnight NKVD knocks on apartment doors rings true against daily Soviet life—though one Moscow-based reporter could not observe distant Gulag camps directly. Context confirms how Yezhov’s “conveyor belt” torture broke Zinoviev, Kamenev (1936), and Bukharin (1938), while 90 per cent of Red Army generals (including Tukhachevsky) and millions of citizens vanished into Arctic Vorkuta and Kolyma camps.</p>',
    },
    interp1: {
      provenance: 'From a history of the Stalinist purges, published in 1990.',
      text: '“The Great Terror of 1934–38 was systematically masterminded from the Kremlin by a deeply suspicious dictator determined to eliminate every rival who remembered Lenin’s leadership. Seizing upon Sergei Kirov’s 1934 assassination as a pretext, Stalin engineered the Moscow Show Trials, decimated the Red Army high command, and personally approved hundreds of NKVD execution lists under Yezhov to cement absolute personal tyranny.”',
    },
    interp2: {
      provenance: 'From a revisionist historical study of Soviet terror, published in 1985.',
      text: '“Stalin did not control every arrest from a master Kremlin script. Fearing foreign war with Nazi Germany and blaming industrial managers for Five-Year Plan breakdowns, Moscow unleashed central quotas in 1937—yet regional Party bosses, ambitious juniors, and hostile neighbours hijacked denunciation drives to settle local scores and seize promoted apartments, spinning the purges violently out of central control.”',
    },
    q3b: {
      stem: 'What is the main difference between these views?',
      note: 'Contrast Kremlin top-down direction by Stalin’s paranoia vs bottom-up local chaos driven by war/industrial anxieties and local denunciations.',
      model:
        '<p>The main difference concerns whether Stalin strictly masterminded the Great Terror from Moscow or whether local pressures spun central campaigns out of control. Interpretation 1 claims the terror was “systematically masterminded from the Kremlin” by a suspicious Stalin approving execution lists to destroy rivals after Kirov’s murder. Interpretation 2 insists there was no “master Kremlin script”, arguing war fears and central quotas were hijacked by “regional Party bosses” and neighbours settling local grudges.</p>',
    },
    q3c: {
      stem: 'Suggest one reason why Interpretations 1 and 2 give different views about the Purges and the Great Terror of the 1930s.',
      note: 'Link Source C’s staged Moscow Show Trial of Bukharin to Interp 1 and Source B’s mass provincial NKVD troika bureaucracy & Article 54 charges to Interp 2.',
      model:
        '<p>The interpretations differ because each historian concentrated on different spheres of primary evidence preserved in Sources B and C. Interpretation 1 builds upon high-level Kremlin political theatre in Moscow—such as the 1938 public Show Trial of Old Bolshevik Bukharin observed in Source C. Interpretation 2 instead examines grassroots provincial enforcement and everyday denunciations across regions, illustrated by the closed Kharkiv NKVD troika sweeping up ordinary citizens in Source B.</p>',
    },
    q3d: {
      focusInterp: 'Interpretation 1',
      stem: 'How far do you agree with Interpretation 1 about the nature and reasons for the Purges and the Great Terror of the 1930s?',
      note: 'Weigh Interpretation 1 (Kirov 1934 decree, 1936-38 Show Trials destroying Old Bolsheviks, Tukhachevsky/Red Army purge, Yezhov lists & stopping terror in 1938) against Interpretation 2 (Shakhty/war paranoia, Order 00447 local quota inflation & grassroots informing).',
      model:
        '<p>Interpretation 1 captures the decisive political driving force at the apex of the Great Terror between 1934 and 1938. The 1990 study employs sharp, intentionalist phrasing—“systematically masterminded” and “cement absolute personal tyranny”—to highlight Stalin’s direct personal initiative. After popular Leningrad boss Sergei Kirov drew loud applause opposing rapid Five-Year Plan targets at the 1934 Party Congress, Kirov’s December 1934 assassination immediately handed Stalin justification to sign the Decree against Terrorist Acts, initiating widespread arrests. Between 1936 and 1938, three orchestrated Moscow Show Trials coerced surviving Old Bolshevik revolutionaries—Zinoviev, Kamenev, Radek, and Bukharin—through sleep-deprivation “conveyor belt” interrogations and threats to families into confessing ridiculous treason and industrial wrecking plots before firing squads. In 1937 Stalin also ordered Marshal Tukhachevsky and over half of senior Red Army commanders executed, and personally appointed—then purged—NKVD chief Nikolay Yezhov once mass arrests threatened state machinery. Without Stalin’s direct orders and signed death lists, no such destruction of Soviet elites could have occurred.</p><p>Nevertheless, Interpretation 2 adds essential institutional context explaining why arrests swept past political elites to engulf millions of ordinary citizens across factories and collective farms. The 1985 revisionist study uses sober structural language—“war fears” and “hijacked denunciation drives”—to show terror spiralling beyond Moscow blueprints. Genuine anxiety over Nazi Germany and militarist Japan led Stalin to suspect border “wreckers” and Fifth Columnists following breakdowns in Gosplan targets—continuing scapegoating begun at the 1928 Shakhty miners’ trial. Once NKVD Order 00447 issued numerical shooting and Gulag quotas in July 1937, terrified regional secretaries tried to prove zeal by expanding local targets, while ambitious factory workers, junior cadres, and schoolchildren (echoing state hero Pavlik Morozov) denounced bosses and neighbours to seize vacant apartments, settle grudges, or prove loyalty.</p><p>Overall, I largely agree with Interpretation 1. Although local rivalries, genuine fear of foreign war, and economic scapegoating inflated the Great Terror to over a million executions and seven million Gulag prisoners by 1938, Stalin started the purges, dictated their tempo through NKVD directives and Show Trials, and personally halted Yezhovschina under Lavrentiy Beria in late 1938—proving ultimate direction remained firmly inside Moscow.</p>',
    },
  },

  {
    id: 'russia_soviet_union_mock_radar',
    paperLabel: 'Predicted Radar Paper',
    title: 'Paper 3 Option 30 Radar Mock Paper: Collectivisation, Five-Year Plans & Daily Life (1924–41)',
    enquiryTopic: 'how far living standards and opportunities changed for Soviet citizens, women and minorities, 1924–41',
    sourceA: {
      title: 'Construction of the Dnieproges Hydroelectric Dam on the Dnieper River during the First Five-Year Plan (1932)',
      provenance:
        'An official 1932 construction photograph showing towering concrete dam buttresses, temporary railway tracks, timber scaffolding, and overhead cranes at the Dnieper Hydroelectric Station (Dnieproges).',
      image: '/images/russia_soviet_union/l14_b2_dnieproges_hydro_dam.jpg',
      imageAlt: 'Photograph of the curved Dnieproges hydroelectric dam under construction with concrete buttresses, cranes, and construction rail lines spanning the Dnieper River, 1932',
      caption: 'Massive concrete dam buttresses and rail tracks at Dnieproges hydroelectric station, Ukraine (1932, Public Domain).',
      text: 'Built under Gosplan’s First Five-Year Plan (1928–32), Dnieproges generated huge electrical power for new aluminium, steel, and tractor plants deep inside Soviet territory.',
    },
    q1: {
      stem: 'Give two things you can infer from Source A about Stalin’s First Five-Year Plan (1928–32).',
      note: 'Accept inferences on enormous scale of heavy engineering/power infrastructure and intensive construction transport/equipment (0 own knowledge).',
      model:
        '<p><strong>(i) Inference:</strong> Stalin’s Five-Year Plan prioritised gigantic heavy engineering and electricity projects across major rivers. <em>Detail:</em> Source A shows enormous concrete dam buttresses spanning across the river with towering multi-storey structures under construction.</p><p><strong>(ii) Inference:</strong> Industrial building relied on large-scale machinery and organised rail supply lines on site. <em>Detail:</em> The photograph shows cranes hoisted high above the dam wall and curved rail tracks running along the river embankment.</p>',
    },
    q2: {
      stem: 'Explain why Stalin launched the rapid collectivisation of Soviet agriculture between 1928 and 1933.',
      bullets: [
        'The grain procurement crisis of 1927–28 and failings of the NEP',
        'Eliminating the kulaks and paying for Five-Year Plan machinery',
      ],
      note: 'Develop both stimulus bullets + 3rd distinct factor (ideological socialism in the countryside + defeating Bukharin’s Right Opposition in 1928–29).',
      model:
        '<p>First, the 1927–28 grain procurement crisis convinced Stalin that the New Economic Policy (NEP) was failing to feed expanding industrial cities. Although peasant households recovered production after 1921, tiny strip farms lacked tractors and held back grain whenever state prices stayed too low or consumer goods like boots were scarce. By winter 1927–28, cities ran short of bread while state exports collapsed. Stalin believed forcing small farms into large, mechanised collective farms (<em>kolkhozy</em>) and state farms (<em>sovkhozy</em>) supplied by Motor Tractor Stations would finally raise efficiency and place grain reliably in state hands.</p><p>Second, collectivisation was driven both by urgent desire to finance Five-Year Plan machinery and by ruthless determination to destroy the “kulaks” as a class. Lacking foreign loans after 1917, the USSR could only pay for imported German and American steel furnaces by exporting millions of tonnes of requisitioned Soviet grain. Calling wealthier peasant farmers “kulak bloodsuckers”, Stalin launched Dekulakisation in late 1929—seizing livestock, arresting resistance leaders, and deporting nearly two million “kulak” families on cattle trains to Siberian settlements to terrify surviving villagers into signing collective membership forms.</p><p>Finally, rapid collectivisation served Stalin’s ideological and political triumph in Moscow. Marxist theory distrusted private peasant smallholding as petty capitalism blocking true communism, while Stalin weaponised the grain crisis in 1928–29 to defeat Nikolay Bukharin’s moderate defence of the NEP. Turning villages into state-supervised <em>kolkhozy</em> gave Communist Party plenipotentiaries direct control over rural life—even after ruthless grain seizures triggered devastating famine across Ukraine and Kazakhstan in 1932–33.</p>',
    },
    sourceB: {
      provenance:
        'An official 1935 photograph showing Joseph Stalin applauding alongside celebrated female agricultural Stakhanovites Maria Demchenko and Pasha Angelina at a Moscow Congress.',
      image: '/images/russia_soviet_union/l16_b1_soviet_women_factory_1930s.jpg',
      imageAlt: 'Joseph Stalin applauding between two female Soviet collective farm pioneers Maria Demchenko and Pasha Angelina at a Moscow Congress, 1935',
      caption: 'Stalin applauding celebrated collective farm pioneers Maria Demchenko and Pasha Angelina at a Congress in Moscow (1935, Public Domain).',
      text: 'During the 1930s, Soviet state publicity honoured exceptional female workers and tractor drivers like Pasha Angelina while expanding workplace creches, literacy classes, and industrial training.',
    },
    sourceC: {
      provenance:
        'From a confidential diplomatic memorandum compiled in Moscow (1937) summarising living conditions and minority policies reported from Urals steel towns and Central Asia.',
      text: '“In new factory towns like Magnitogorsk, workers cram entire families into freezing wooden barracks sharing one communal kitchen and single corridor tap per forty people. Bread, boots, and soap vanish from state shops while strict internal passports stop peasants leaving villages freely. Meanwhile, Party orders shut mosques and Orthodox churches alike, punish absenteeism with Gulag camps, and forcibly deport entire Korean and Polish border communities east in sealed freight cars.”',
    },
    q3a: {
      stem: 'How useful are Sources B and C for an enquiry into how far living standards and opportunities changed for Soviet citizens, women and minorities, 1924–41?',
      note: 'Evaluate Source B (official Congress photograph celebrating celebrated female Stakhanovites vs narrow regime showcase omitting urban overcrowding & Stalin’s 1936 Family Code conservatism) and Source C (candid confidential diplomatic summary revealing communal living strain, internal passports & minority persecution).',
      model:
        '<p>Source B is useful for demonstrating how Soviet state policy actively promoted educated women into public industrial and agricultural prominence during the 1930s. Photographing Joseph Stalin personally applauding celebrated female collective-farm heroines Maria Demchenko and Pasha Angelina in 1935 confirms that the regime rewarded women who drove tractors or broke Stakhanovite output records. However, because it is an official Moscow Congress press shot showcasing two famous state celebrities, it ignores ordinary mothers struggling with heavy factory shifts and zero senior Politburo power—and omits Stalin’s conservative 1936 Family Code banning abortion and tightening divorce after the 1920s freedoms under Zhenotdel.</p><p>Source C provides crucial balance from the opposite angle, revealing severe material hardship and repression across cities and border regions. Compiled privately in 1937 as confidential Moscow diplomatic intelligence rather than anti-Soviet newspaper agitation, its sharp account of overcrowded Magnitogorsk barracks, internal passports restricting peasant movement (1932), consumer shortages, and mass deportations of Korean and Polish minorities carries high credibility. Although one foreign memo overlooks genuine progress in urban literacy (reaching 94 per cent) and new Moscow Metro infrastructure, historical context corroborates that consumer real wages fell sharply after 1928 while over 172,000 Soviet Koreans and tens of thousands of border minorities faced forced deportation by 1937.</p>',
    },
    interp1: {
      provenance: 'From a social history of Stalinism by The 1994 social history (1999).',
      text: '“Between 1924 and 1941, rapid industrialisation and cultural expansion transformed opportunities for millions of previously excluded Soviet citizens. Free schooling pushed urban literacy past ninety per cent, state clinics cut infant mortality, women rose to make up forty per cent of industrial and engineering workforces supported by factory creches, and young workers who joined the Stakhanovite movement gained apartments, promotion, and genuine Soviet pride.”',
    },
    interp2: {
      provenance: 'From a history of everyday life under Stalin, published in 2007.',
      text: '“For the vast majority of Soviet workers, peasants, and non-Russian nationalities, 1928–41 brought falling living standards and tightening state repression. Real urban wages halved, families squeezed into single rooms inside crowded kommunalka flats lacking privacy, internal passports trapped villagers on starving collective farms, the 1936 Family Code pushed traditional motherhood onto overworked women, and ethnic minorities faced ruthless Russification and forced deportation.”',
    },
    q3b: {
      stem: 'What is the main difference between these views?',
      note: 'Contrast social mobility, literacy & female workplace advancement vs collapsed real wages, cramped living, Family Code reversals & minority deportation.',
      model:
        '<p>The main difference concerns whether Soviet social changes between 1924 and 1941 expanded opportunities or worsened hardship and control. Interpretation 1 stresses broad social mobility and progress: “urban literacy past ninety per cent”, state clinics, women reaching “forty per cent” of industry and engineering, and rewards for Stakhanovite workers. By contrast, Interpretation 2 argues living standards collapsed: “real urban wages halved”, families endured crowded <em>kommunalka</em> flats, internal passports trapped peasants, and ethnic minorities suffered deportation.</p>',
    },
    q3c: {
      stem: 'Suggest one reason why Interpretations 1 and 2 give different views about changes in Soviet living standards and society, 1924–41.',
      note: 'Connect Source B’s Stakhanovite/female pioneer showcase to Interp 1 and Source C’s Magnitogorsk barracks, internal passports & minority deportations to Interp 2.',
      model:
        '<p>The two historians give contrasting views because they examine different groups and evidence represented in Sources B and C. Interpretation 1 highlights upwardly mobile skilled workers, state childcare, and celebrated female achievers like Maria Demchenko and Pasha Angelina honoured alongside Stalin in Source B. Interpretation 2 instead centres on the daily privations of ordinary labourers, village families, and persecuted border nationalities, matching the grim living conditions and deportations recorded confidentially in Source C.</p>',
    },
    q3d: {
      focusInterp: 'Interpretation 2',
      stem: 'How far do you agree with Interpretation 2 about how far living standards and opportunities changed for Soviet citizens, women and minorities, 1924–41?',
      note: 'Weigh Interpretation 2 (kommunalki, falling wages, rationing, 1932 passports, 1936 Family Code burden, 1932–33 Ukraine/Kazakhstan famine & minority deportations) against Interpretation 2 (94% literacy, Moscow Metro, free clinics, women reaching 40% workforce/doctors, Stakhanovite advancement).',
      model:
        '<p>Interpretation 2 delivers a powerful corrective to Soviet propaganda by exposing the harsh material cost borne by workers, families, and minorities between 1928 and 1941. The 2007 study chooses bleak, concrete phrasing—“squeezed into single rooms” and “tightening state repression”—to spotlight daily exhaustion beneath Five-Year Plan steel statistics. Because Gosplan starved consumer textiles, shoes, and housing to build Magnitogorsk and Dnieproges, real urban wages plunged roughly fifty per cent after 1928 while queues haunted bread shops. Even in Moscow, families lived inside cramped communal apartments (<em>kommunalki</em>) sharing one kitchen and watching out for informers, while workers late by twenty minutes risked dismissal or Gulag sentences. After 1932 internal passports effectively barred peasants from fleeing starving collectives, where 1932–33 grain seizures killed millions in Ukraine and Kazakhstan. For women, Stalin closed Alexandra Kollontai’s Zhenotdel department in 1930 and passed the 1936 Family Code—outlawing abortion and hiking divorce fees—leaving working wives crushed by a double burden of factory shifts and housework. Meanwhile, Stalin’s “Terror” devastated ethnic minorities through forced <em>Hujum</em> veil-burning campaigns in Central Asia, shutting religious schools, and deporting entire Polish, German, and 172,000 Korean border families eastwards in 1937.</p><p>However, Interpretation 1 reveals why millions still felt loyalty and saw genuine advancement compared with tsarist poverty before 1917. The 1994 social history uses constructive, comparative terms—“transformed opportunities” and “genuine Soviet pride”—to capture dramatic structural gains. Free compulsory schooling eradicated adult illiteracy so over 94 per cent of urban citizens could read by 1939; workers enjoyed paid holidays, free factory clinics, and dazzling Moscow Metro marble stations built by 1935. Above all, women seized unprecedented professional roles—comprising 40 per cent of industrial workers, 70 per cent of Soviet doctors, and celebrated engineers or Stakhanovite heroines like Pasha Angelina—while the USSR abolished tsarist unemployment even during the global 1930s Great Depression.</p><p>Overall, I largely agree with Interpretation 2 on everyday material living standards and minority persecution. Stalin undeniably delivered rapid urban literacy, public healthcare, and extraordinary new career mobility for young female professionals and Stakhanovites; yet for most Soviet families and non-Russian minorities, those gains were outweighed by falling wages, cramped <em>kommunalki</em>, passport controls, double domestic burdens, and brutal state repression by 1941.</p>',
    },
  },
];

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
  console.log("=== VALIDATING & COMPILING RUSSIA & SOVIET UNION (1HI0/30) MOCK SUITES ===");
  validateBudgets();

  await compilePaper3MockSuite(META, MOCK_SUITES, PREVIEW_DIR);

  // Remove old temporary bridge PDFs (russia_soviet_union_mock_kt1..4.pdf)
  const mockPdfDir = path.join(ROOT, 'public', 'pdfs', 'mocks', 'russia_soviet_union');
  for (let kt = 1; kt <= 4; kt++) {
    const oldBridge = path.join(mockPdfDir, `russia_soviet_union_mock_kt${kt}.pdf`);
    if (fs.existsSync(oldBridge)) {
      fs.unlinkSync(oldBridge);
      console.log(`🗑️ Deleted temporary bridge file: public/pdfs/mocks/russia_soviet_union/russia_soviet_union_mock_kt${kt}.pdf`);
    }
  }

  const newMocksMeta = MOCK_SUITES.map((m) => ({
    id: m.id,
    title: m.title,
    url: `/units/russia_soviet_union/${m.id}.html`,
    question_booklet_url: `/units/russia_soviet_union/${m.id}_question_booklet.html`,
    sources_booklet_url: `/units/russia_soviet_union/${m.id}_sources_booklet.html`,
    paper_pdf_url: `/pdfs/mocks/russia_soviet_union/${m.id}.pdf`,
    has_mark_scheme: true,
    mark_scheme_url: `/units/russia_soviet_union/${m.id}_mark_scheme.html`,
    mark_scheme_pdf_url: `/pdfs/mocks/russia_soviet_union/${m.id}_mark_scheme.pdf`,
    paper_reference: '1HI0/30 (Paper 3)',
    total_marks: 52,
    time_minutes: 80,
    spag_marks: 4,
  }));

  const dataPath = path.join(ROOT, 'data', 'russia_soviet_union.json');
  const pubDataPath = path.join(ROOT, 'public', 'data', 'russia_soviet_union.json');
  const unitData = JSON.parse(fs.readFileSync(dataPath, 'utf8'));
  unitData.mock_exams = newMocksMeta;
  const formattedJson = JSON.stringify(unitData, null, 2) + '\n';
  fs.writeFileSync(dataPath, formattedJson, 'utf8');
  fs.writeFileSync(pubDataPath, formattedJson, 'utf8');

  const jsBody = `window.UNIT_DATA = ${JSON.stringify(unitData, null, 2)};\n`;
  fs.writeFileSync(path.join(ROOT, 'units', 'russia_soviet_union', 'data.js'), jsBody, 'utf8');
  fs.writeFileSync(path.join(ROOT, 'public', 'units', 'russia_soviet_union', 'data.js'), jsBody, 'utf8');
  console.log('✅ Wired data/russia_soviet_union.json, public/data/russia_soviet_union.json, units/russia_soviet_union/data.js, public/units/russia_soviet_union/data.js');
}

main().catch((err) => {
  console.error('❌ Russia mock generation failed:', err);
  process.exit(1);
});
