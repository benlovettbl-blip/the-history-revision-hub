#!/usr/bin/env node
/**
 * scripts/patch_aqa_germany_cinema.mjs
 *
 * Updates `data/quick_story_cinema/aqa_germany.json` (12 lessons, 120 beats)
 * to the HistoryStep Cinema v3 Spoken-Clarity & Rotating Cast A/B Standard:
 *   - avgWps <= 14.5, maxSentWords <= 24, Reading Age <= 14.5
 *   - Zero camera-only deictics (100% phone-in-pocket AND on-screen ready)
 *   - Zero spoken "Source A-F" labels or banned brand/school tokens
 *   - 100% Grade 9 names, dates, stats, and causal detail retained
 *   - Graphic headline stats aligned verbatim with spoken beat text
 *   - Rotating Cast A (Part 1: lesson_1..lesson_4; Part 3: lesson_9..lesson_12)
 *     and Cast B (Part 2: lesson_5..lesson_8)
 *   - Resolves all 11 b7.image --strict-visuals repeat violations with
 *     Eyes-First inspected, commercially cleared archival assets
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { HISTORYSTEP_REVISION_VOICES } from './studio_voice_registry.mjs';
import { expandBritishDatesForSpeech } from './spoken_date_normalizer.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const SPEC_PATH = path.join(ROOT, 'data', 'quick_story_cinema', 'aqa_germany.json');

const COVER_FIXES = {
  lesson_1: {
    hookSub:
      'Press Play to explore Imperial Berlin as two historians unpack personal rule, booming factories, socialism, and the naval race.',
  },
  lesson_2: {
    hookSub:
      'Press Play to explore revolutionary Berlin in November 1918 as two historians trace blockade, mutiny, abdication, and rebirth.',
  },
  lesson_3: {
    hookSub:
      'Press Play to explore French troops patrolling Dortmund as two historians unpack Versailles, uprisings, hyperinflation, and Munich.',
  },
  lesson_4: {
    hookSub:
      'Press Play to explore sunlit Locarno in 1925 as two historians weigh Stresemann’s recovery, bold culture, and hidden cracks.',
  },
  lesson_5: {
    hookSub:
      'Press Play to explore Berlin’s 1931 bank run as two historians trace loan recalls, six million jobless, and rule by decree.',
  },
  lesson_6: {
    hookSub:
      'Press Play to explore a 1932 Nazi rally at Potsdam as two historians unpack Goebbels’s propaganda, SA power, and fear of Communism.',
  },
  lesson_7: {
    hookSub:
      'Press Play to explore the torchlight parade of 30 January 1933 as two historians unpack deadlock, Papen’s deal, and Hindenburg’s miscalculation.',
  },
  lesson_8: {
    hookSub:
      'Press Play to explore the gutted Reichstag chamber as two historians trace fire, the Enabling Act, terror, and the Army Oath.',
  },
  lesson_9: {
    hookSub:
      'Press Play to explore a Strength Through Joy holiday ship as two historians weigh jobs, rearmament, lost freedoms, and total war.',
  },
  lesson_10: {
    hookSub:
      'Press Play to explore a Hitler Youth inspection at Nuremberg as two historians weigh ideology against wartime reversals and faith.',
  },
};

const B7_IMAGE_FIXES = {
  lesson_1: {
    image: '/images/great_war/gw1_gr5_wilhelm_moltke_general_staff.jpg',
    caption:
      'Kaiser Wilhelm II and General Staff officers riding in an open military car, capturing Imperial autocracy beside booming industry and naval rivalry.',
    sourceTag: 'THREE-WAY SYNTHESIS · 1890–1914',
    sourceMeta: 'Imperial Autocracy, Industry, Parliament & Fleet',
  },
  lesson_2: {
    image: '/images/weimar_scheidemann_proclamation_1918.jpg',
    caption:
      'Philipp Scheidemann proclaiming the German Republic from a Reichstag balcony before cheering Berlin crowds on 9 November 1918.',
    sourceTag: 'THREE-WAY SYNTHESIS · 1918–1919',
    sourceMeta: 'Kiel Mutiny, Armistice & Proclamation of Republic',
  },
  lesson_3: {
    image: '/images/upgraded/gcse-p3/weimar_l02_b4_hyperinflation_berlin_bread_1923.jpg',
    caption:
      'Berliners passing thick bundles of paper marks to buy bread during the autumn 1923 hyperinflation crisis.',
    sourceTag: 'THREE-WAY SYNTHESIS · 1919–1923',
    sourceMeta: 'Versailles, Armed Coups & Hyperinflation',
  },
  lesson_4: {
    image: '/images/upgraded/gcse-p3/weimar_l04_s4_dnvp_election_poster_1928.jpg',
    caption:
      'A 1928 nationalist DNVP campaign lorry in Berlin reading "Vorwärts mit Hugenberg", reflecting right-wing opposition beneath Weimar’s calm.',
    sourceTag: 'THREE-WAY SYNTHESIS · 1924–1929',
    sourceMeta: 'Dawes Loans, Geneva Diplomacy & Nationalist Backlash',
  },
  lesson_5: {
    image: '/images/weimar_nazi_germany/museum/museum_03_reichstag_ballot_nov1932.jpg',
    caption:
      'An authentic 1932 Weimar Reichstag ballot paper listing over twenty rival parties as Depression voters abandoned moderates.',
    sourceTag: 'THREE-WAY SYNTHESIS · 1929–1932',
    sourceMeta: 'Wall Street Crash, Jobless Queues & Parliamentary Paralysis',
  },
  lesson_6: {
    image: '/images/weimar_nazi_germany/kt2/wng_l2_1_b2_nsdap_thierschstrasse_hq_munich.jpg',
    caption:
      'Nazi Party offices and Völkischer Beobachter headquarters in Munich, reflecting the organisation behind Hitler’s 1932 electoral surge.',
    sourceTag: 'THREE-WAY SYNTHESIS · 1929–1932',
    sourceMeta: 'Propaganda Machine, SA Power & Fear of Communism',
  },
  lesson_7: {
    image: '/images/aqa_germany/l05_b4_papen_schleicher_cabinet_1932.jpg',
    caption:
      'Franz von Papen seated with General Kurt von Schleicher standing behind left—the rival conservative insiders whose deadlock brought Hitler to power.',
    sourceTag: 'THREE-WAY SYNTHESIS · 1932–1933',
    sourceMeta: 'Deadlock, Conservative Intrigue & First Cabinet',
  },
  lesson_8: {
    image: '/images/weimar_nazi_germany/kt3/wng_l10_b2_nazi_court_1930s.jpg',
    caption:
      'Nazi judges raising the Hitler salute beneath a swastika banner and bust of Hitler, showing justice and state institutions brought into line.',
    sourceTag: 'THREE-WAY SYNTHESIS · 1933–1934',
    sourceMeta: 'Fire Decree, Enabling Act & Nazified Justice',
  },
  lesson_10: {
    image: '/images/weimar_nazi_germany/kt4/wng_kt4_l14_s2_bdm_sportfest_1937.jpg',
    caption:
      'League of German Maidens girls saluting at a 1937 sports rally, capturing youth conformity alongside wartime limits.',
    sourceTag: 'THREE-WAY SYNTHESIS · 1933–1945',
    sourceMeta: 'Women, Youth & Christian Churches',
  },
  lesson_11: {
    image: '/images/the_shoah/shoah_l5_b3_warsaw_ghetto_uprising_burning_1943.jpg',
    caption:
      'Smoke rising above the Warsaw Ghetto during the 1943 uprising, marking wartime escalation from ghettos to extermination and defiance.',
    sourceTag: 'THREE-WAY SYNTHESIS · 1933–1945',
    sourceMeta: 'Nuremberg Laws, Wartime Ghettos & Wannsee Protocol',
  },
  lesson_12: {
    image: '/images/aqa_germany/l12_b4_white_rose_memorial_munich.jpg',
    caption:
      'Munich pavement memorial reproducing White Rose leaflets, standing beside Gestapo terror and Nuremberg spectacle.',
    sourceTag: 'THREE-WAY SYNTHESIS · 1933–1945',
    sourceMeta: 'Gestapo Terror, Nuremberg Spectacle & White Rose',
  },
};

const BEATS_BY_LESSON = {
  lesson_1: [
    'Step into Berlin between 1890 and 1914. Why was Imperial Germany so difficult for Kaiser Wilhelm II to govern?',
    'Imagine an 1898 Berlin postcard of the Reichstag building, topped by a soaring glass dome and Prussian eagle. <short pause> Men over twenty-five elected deputies inside. Yet the Kaiser picked ministers alone, and the Prussian-led Bundesrat could veto democratic bills.',
    'Restless and impulsive, Wilhelm II sacked veteran Chancellor Bismarck in 1890 to rule personally. <short pause> In Tangier in 1905, he rode out in military dress chasing Weltpolitik. He hoped overseas glory would unite Germans behind his throne.',
    'Meanwhile, giant firms like Krupp doubled Britain’s steel output as population passed sixty-five million. <short pause> Yet twelve-hour shifts and cramped flats angered factory workers. At the same time, rich Prussian Junkers guarded low taxes and old privileges.',
    'Factory growth flooded Reichstag benches with socialists. Led by August Bebel, the SPD had three million union backers. <short pause> In 1912, they won 110 seats, becoming the largest party and alarming conservative elites.',
    'To rally nationalists, Wilhelm leaned on Prussian militarism. Officers escaped punishment after the 1913 Zabern Affair. <short pause> Admiral Tirpitz passed five Navy Laws between 1898 and 1912. Battleships like SMS Nassau challenged British sea power.',
    'Yet the naval race backfired, as a 1909 Puck cartoon mocked. Britain launched HMS Dreadnought and formed the Triple Entente. <short pause> Warships pushed German debt to five billion marks, forcing Wilhelm to beg an SPD-led Reichstag for taxes.',
    'Three forces collided across Germany. Steelworks swelled an angry working class while the SPD surged to 110 seats. <short pause> Meanwhile, Tirpitz’s five Navy Laws emptied the treasury and alarmed foreign rivals.',
    'Return to that Berlin Reichstag postcard. Imperial Germany was an economic giant trapped inside an aristocratic system. <short pause> Every factory created more socialist voters, yet Wilhelm II and Prussian Junkers refused to share power.',
    'By 1914, Weltpolitik and the Navy Laws had failed to unite Germany at home. They had also isolated Berlin abroad. <short pause> Kaiser Wilhelm II ruled a rich, heavily armed empire locked in stalemate as war approached.',
  ],
  lesson_2: [
    'Step into packed Berlin streets in November 1918. How did the First World War destroy the Kaiser’s empire and create Weimar?',
    'Picture a marching crowd behind a brass band and a bold white placard. It read: For the Ebert–Scheidemann government, against terror. <short pause> Ordinary Berliners were rallying to protect a brand-new republic just days after imperial rule collapsed.',
    'Four years of trench war killed two million German soldiers and wounded four million more. <short pause> Britain’s naval blockade brought the freezing Turnip Winter of 1916–17. Debt tripled to 150 billion marks, and over 400,000 civilians died.',
    'By October 1918, General Ludendorff knew Germany was beaten. Still, admirals ordered the fleet out for one suicidal battle. <short pause> Sailors at Wilhelmshaven and Kiel mutinied, raising red flags and sparking councils from Hamburg to Munich.',
    'On 9 November 1918, generals warned Wilhelm his army would not fight to save his crown. Chancellor Max von Baden announced abdication early. <short pause> Wilhelm fled to Holland, while Philipp Scheidemann proclaimed a German Republic.',
    'Two days later, civilian Matthias Erzberger signed the armistice at Compiègne as Germany’s front collapsed. <short pause> Dishonest generals spread a hateful stab-in-the-back myth. They called democrats November Criminals and falsely blamed socialists and Jews.',
    'To survive chaos, Friedrich Ebert made the secret Ebert–Groener Pact, trading army backing for officers’ authority. He also promised unions an eight-hour day. <short pause> In January 1919, eighty-three per cent voted, sending moderates to peaceful Weimar.',
    'Track that four-month whirlwind. The Kiel Mutiny broke imperial grip, and civilians took blame for an unavoidable armistice. <short pause> Then free elections in Weimar built a republic from the ruins of total war.',
    'Return to those Berlin marchers. War defeat, hunger, and mutiny destroyed the Kaiser’s empire, not civilian betrayal. <short pause> Moderate democrats stepped forward bravely to prevent full-scale civil war.',
    'Yet generals escaped signing surrender and kept their old power under Ebert’s pact. That poisoned Weimar from birth. <short pause> Right-wingers would use the stab-in-the-back lie against democracy for the next fourteen years.',
  ],
  lesson_3: [
    'Step into a Dortmund street in 1923. Why did the Weimar Republic almost collapse between 1919 and 1923?',
    'Imagine a French armoured car parked across Dortmund’s tramlines beside steel-helmeted troops. <short pause> Sixty thousand French and Belgian soldiers marched into Germany’s industrial Ruhr to seize unpaid reparations. That shock pushed the young republic to breaking point.',
    'The 1919 Weimar Constitution gave every adult over twenty equal votes and free speech. <short pause> Yet proportional representation let tiny parties into parliament, toppling nine governments in four years. Worse still, Article 48 allowed rule by decree.',
    'Then came the hated Treaty of Versailles in June 1919, signed as a forced Diktat. Germany lost thirteen per cent of land and its colonies. <short pause> Its army dropped to 100,000, and Article 231 imposed £6.6 billion in reparations.',
    'Armed extremists attacked from both sides. In January 1919, Freikorps troops crushed Rosa Luxemburg’s communist Spartacist Uprising. <short pause> Then in March 1920, five thousand Freikorps seized Berlin under Wolfgang Kapp until a workers’ strike stopped them.',
    'To pay striking Ruhr workers in 1923, Berlin printed trillions of paper marks. Old notes were stamped over as one billion. <short pause> By November, bread cost 200 billion marks. Children stacked worthless cash while middle-class savers lost everything.',
    'At peak hyperinflation in November 1923, Adolf Hitler and General Ludendorff launched the Munich Putsch. Armed Bavarian police killed sixteen marching Nazis. <short pause> Yet lenient judges gave Hitler publicity and nine months in prison to write Mein Kampf.',
    'Notice how three blows fed one another. Versailles reparations triggered the Ruhr invasion and hyperinflation. <short pause> Public fury then fuelled armed coups from communists, Freikorps veterans, and Hitler’s Nazis.',
    'Return to that Dortmund high street. Foreign punishment, economic meltdown, and constitutional flaws struck Weimar all at once. <short pause> Yet divided extremists failed, while Berlin workers and Bavarian police kept the republic standing.',
    'Democracy survived 1923, yet deep scars remained. Millions of ruined savers never forgave Weimar for hyperinflation. <short pause> Meanwhile, Hitler left prison determined to destroy democracy legally through the ballot box.',
  ],
  lesson_4: [
    'Step into sunlit Swiss gardens at Locarno in October 1925. Were 1924 to 1929 a genuine Golden Age for Weimar?',
    'Picture Foreign Minister Gustav Stresemann standing beside Chancellor Hans Luther in dark civilian suits. <short pause> European leaders welcomed them as equals at Locarno. Just two years earlier, French armoured cars had occupied the Ruhr.',
    'Becoming Chancellor for one hundred days in August 1923, Stresemann ended the Ruhr strike and reopened talks. <short pause> With banker Hjalmar Schacht, he launched the Rentenmark, backed by land and factories. Hyperinflation stopped dead, though lost savings never returned.',
    'Next, the 1924 Dawes Plan cut yearly payments and cleared French troops from the Ruhr. Some twenty-five billion marks in foreign loans rebuilt industry. <short pause> In 1929, the Young Plan cut total debt to £2 billion, yet relied on US credit.',
    'Abroad, Stresemann rebuilt trust step by step. Locarno in 1925 guaranteed western borders, winning him the Nobel Peace Prize and a League seat in 1926. <short pause> Germany signed the 1928 Kellogg–Briand Pact, and Nazi seats fell to twelve.',
    'Without imperial censorship, Berlin buzzed with electric trams, jazz clubs, and independent New Women. <short pause> Walter Gropius led sleek Bauhaus architecture. Meanwhile, UFA studios produced bold films like Fritz Lang’s Metropolis and The Cabinet of Dr Caligari.',
    'Yet rural towns and churches condemned Berlin nightlife as moral decay. In 1925, voters made monarchist Field Marshal Hindenburg President, while farm prices slumped from 1927. <short pause> Angry 1929 anti-Young Plan campaigns showed nationalist fury boiling beneath the calm.',
    'Weigh all three sides of the era. American bonds rebuilt factories, and Geneva restored diplomatic respect. <short pause> Yet nationalist posters and right-wing parties raged against every deal, revealing how fragile support stayed.',
    'Return to Locarno’s gardens. Stresemann achieved real currency calm, European peace, brilliant art, and shrinking extremist votes. <short pause> Yet he himself warned Germany was dancing on a volcano powered by recallable American loans.',
    'Gustav Stresemann died suddenly in October 1929, just three weeks before Wall Street crashed. <short pause> The Golden Twenties had steadied Weimar on the surface without winning over its oldest conservative enemies.',
  ],
  lesson_5: [
    'Step onto a desperate Berlin street in July 1931. How did the Great Depression destroy faith in Weimar democracy?',
    'Picture panicked Berliners crowding the locked iron gates of the city savings bank behind uniformed police. <short pause> After the giant Danat Bank collapsed, ordinary savers who lost everything in 1923 watched their money vanish again.',
    'The shock began on Wall Street in New York in October 1929. Panicked American banks gave German firms just ninety days to repay Dawes loans. <short pause> As foreign tariffs choked exports, German industrial output plunged by over forty per cent.',
    'Factories bolted their gates nationwide. By 1932, six million Germans, nearly one in three workers, stood in queues from Berlin to Hamburg docks. <short pause> Evicted families slept in parks and shantytowns, turning economic pain into political rage.',
    'Democratic cabinets broke under the strain. SPD Chancellor Hermann Müller resigned in March 1930 over unemployment benefits. <short pause> His successor, Heinrich Brüning, feared 1923 inflation. He raised taxes and cut benefits, earning hatred as the Hunger Chancellor.',
    'When deputies rejected Brüning’s cuts, President Hindenburg used Article 48. Emergency decrees jumped from five in 1930 to sixty-six in 1932, while parliamentary laws fell to five. <short pause> Unelected insiders Franz von Papen and Kurt von Schleicher sidelined voters.',
    'As unemployment climbed, election results tracked misery line for line. Desperate workers scanned extremist papers on park benches. <short pause> Nazis jumped from twelve to 107 seats in 1930. By July 1932, Nazis and Communists held over half the Reichstag.',
    'Follow that brutal chain reaction. Wall Street pulled Germany’s credit plug, and six million workers lost their livelihoods. <short pause> Reichstag paralysis then handed rule to Article 48 decrees, convincing voters democracy could not rescue them.',
    'Return to that 1931 bank run. The Great Depression did not automatically doom democracy, yet four cabinets failed to save jobs or savings. <short pause> Brüning’s austerity deepened misery while Article 48 accustomed Germans to authoritarian rule.',
    'By 1932, moderate democracy had been hollowed out from within. Parliament sat just thirteen days all year. <short pause> Millions of desperate citizens now turned to radical extremes promising decisive action.',
  ],
  lesson_6: [
    'Step into a packed Nazi rally at Potsdam in October 1932. Why did millions of Germans vote for Adolf Hitler?',
    'Imagine Adolf Hitler striding between cheering girls and young stewards in a plain brown uniform and First World War Iron Cross. <short pause> He sold himself not as a stiff Berlin politician, but as an ordinary veteran offering national revival.',
    'Hitler’s fiery speeches offered simple scapegoats: Versailles, Weimar, communists, and Jews. <short pause> The 1920 25-Point Programme mixed nationalism with pensions and shopkeeper aid. Yet Hitler softened land-seizure threats in 1928 whenever they scared rich donors.',
    'Propaganda chief Joseph Goebbels ran modern campaigns from 1929. He flooded towns with posters, films, and loudspeakers. <short pause> In 1932, his Hitler Over Germany plane tour hit fifty cities in fifteen days, making rivals look slow.',
    'Ernst Röhm’s SA grew to 400,000 brownshirts by giving jobless youths uniforms, hostels, and soup. <short pause> Clean street marches suggested discipline and strength. Off parade, SA thugs smashed rival rallies, killing nearly one hundred Germans in July 1932.',
    'Campaign posters pitched Hitler as Our Last Hope across class lines. Protestant middle classes and indebted farmers backed him strongly, while bosses like Fritz Thyssen donated cash. <short pause> Even young jobless workers trusted his promise of Work and Bread.',
    'Meanwhile, Ernst Thälmann’s Communist Party, the KPD, rose from fifty-four to one hundred seats. <short pause> Fear of Russian-style revolution drove farmers, bosses, and churches toward Hitler. Crucially, the KPD refused to unite with the SPD.',
    'Put all three engines together. Goebbels tailored vague hope for every class, while 400,000 SA men projected raw force. <short pause> At the same time, fear of communism pushed anxious property owners into Nazi ranks.',
    'Return to Potsdam’s rally. No single slogan won 13.7 million votes—it was clever flexibility. <short pause> Middle-class savers, northern farmers, steel bosses, and jobless youths each heard exactly what they wanted to hear.',
    'Yet remember one vital limit. Devout Catholics and unionised socialist or communist workers largely stayed loyal to their parties. <short pause> Even at their 37.3 per cent peak in July 1932, the Nazis never won half the vote.',
  ],
  lesson_7: [
    'Step out onto a blazing night at Berlin’s Brandenburg Gate on 30 January 1933. Why did Hitler become Chancellor as Nazi votes fell?',
    'Picture tens of thousands of SA and SS stormtroopers pouring beneath the stone columns with burning torches. <short pause> They celebrated a legal Chancellorship. Yet Hitler had not won it through an election landslide, but through ruthless backroom deals.',
    'In July 1932, voters carried the Nazis to a free-election peak of 230 seats and thirty-seven per cent. <short pause> Hitler demanded the Chancellorship. Yet eighty-four-year-old President Hindenburg despised that Bohemian corporal and kept Franz von Papen.',
    'On 12 September 1932, Reichstag deputies crushed Papen by 512 votes to 42. <short pause> Fresh November elections saw Nazi votes drop by two million to 196 seats. Hitler was nearly bankrupt, yet parliament remained deadlocked.',
    'Warning that unpopular Papen risked civil war, General Kurt von Schleicher became Chancellor in December 1932. <short pause> His plan to woo unions and split the Nazis through Gregor Strasser failed. Angry landowners forced Schleicher out in January.',
    'Bent on revenge, Franz von Papen met Hitler secretly in Cologne on 4 January 1933, backed by Hugenberg and Oskar von Hindenburg. <short pause> With only three Nazis in twelve cabinet seats, Papen boasted they would box Hitler in until he squeaked.',
    'On 30 January 1933, Hindenburg swore Hitler in. Papen’s trap failed at once because Wilhelm Frick held the Interior Ministry and Hermann Göring ran Prussia’s police. <short pause> Bowing humbly at Potsdam, Hitler soon called fresh elections to break democracy.',
    'Trace the sequence clearly. Parliamentary deadlock ruined Papen and Schleicher, and conservative plotters hoisted Hitler onto their shoulders. <short pause> Inside that first coalition cabinet, three Nazi posts controlling the police outweighed nine conservative suits.',
    'Return to that blazing Brandenburg Gate. Mass votes in 1932 made Hitler impossible to ignore, even after dropping to 196 seats. <short pause> Yet conservative backstairs intrigue, not voters, finally unlocked the Chancellery door.',
    'Franz von Papen and Hindenburg gambled they could tame Hitler’s movement inside a conservative coalition. <short pause> Within weeks, Hitler would use his grip on state power and police to smash Weimar democracy completely.',
  ],
  lesson_8: [
    'Step inside Berlin’s smoking parliamentary ruins in February 1933. How did Hitler turn a coalition into total dictatorship in eighteen months?',
    'Imagine uniformed policemen guarding blackened benches and flooded aisles inside the gutted Reichstag chamber. <short pause> Overnight, the home of German democracy lay in ash. That fire handed Hitler the exact crisis excuse he needed to crush opponents.',
    'When Dutch communist Marinus van der Lubbe was caught inside on 27 February, Hitler claimed a communist plot. Next morning, Hindenburg signed the Reichstag Fire Decree suspending freedoms. <short pause> Police jailed 4,000 communists, yet Nazis won only 43.9 per cent on 5 March.',
    'Inside the Kroll Opera House on 23 March, Hitler barred all eighty-one communists while armed SA lined the aisles. <short pause> Only Otto Wels and ninety-four SPD deputies voted no. Passing 444 to 94, the Enabling Act let Hitler rule without parliament.',
    'Hitler immediately began Gleichschaltung, bringing every German institution into line. Himmler opened Dachau concentration camp for political prisoners in 1933. <short pause> On 2 May, SA squads smashed trade unions, and a 14 July decree banned all rival parties.',
    'One threat remained: SA chief Ernst Röhm, whose three million stormtroopers alarmed regular army generals. <short pause> Choosing the army, Hitler unleashed Himmler’s SS on 30 June 1934. In the Night of the Long Knives, they murdered Röhm, Schleicher, and over eighty-five rivals.',
    'One month later, on 2 August 1934, President Hindenburg died. Within hours, Hitler merged President and Chancellor into supreme Führer. <short pause> Grateful officers ordered every soldier to swear a personal oath of unconditional obedience to Adolf Hitler.',
    'Compare those decisive stepping stones. The Fire Decree legalised mass arrests, while the Enabling Act killed parliamentary rule. <short pause> Then Nazified courts, purges, and the Army Oath removed every check left standing.',
    'Return to that burned chamber. Hitler moved so fast because he combined Weimar’s legal tools with relentless terror. <short pause> Emergency decrees reassured conservatives while Dachau and SS bullets wiped out anyone who stood in his way.',
    'In eighteen ruthless months, Weimar’s fragile coalition became an absolute dictatorship. <short pause> Backed by ninety per cent in a managed plebiscite, Hitler now stood above law, parliament, and army alike.',
  ],
  lesson_9: [
    'Step aboard a cheerful Strength Through Joy liner in 1934. Did Nazi economic policies truly improve German living standards?',
    'Picture a white-jacketed brass band playing for smiling German factory workers crowded onto an open cruise deck. <short pause> Cheap concerts and rare holidays made recovery look miraculous. Yet the hidden cost lay in factories, barracks, and coming war.',
    'Early Nazi schemes built 7,000 kilometres of autobahns and sent young men to six months of compulsory RAD labour camps. <short pause> Hjalmar Schacht’s 1934 New Plan used secret Mefo bills, cutting joblessness under one million while hiding fired women and Jews.',
    'The biggest job engine was rearmament. Conscription in 1935 grew forces to 1.4 million, while arms spending jumped from two billion to twenty-six billion marks. <short pause> Göring’s 1936 Four-Year Plan chased self-sufficiency, yet Germany still imported one-third of raw materials.',
    'With unions banned, Robert Ley’s German Labour Front outlawed strikes, froze wages, and stretched weeks from forty-three to forty-nine hours. <short pause> Beauty of Labour improved canteens unpaid. Savers paying weekly stamps on KdF-Wagen cards never received a civilian car.',
    'War in 1939 brought instant rationing for meat, soap, and clothes, with hot water twice a week. <short pause> After Stalingrad in 1943, Total War shut shops, forced sixty-hour weeks, and used three million women plus seven million enslaved foreigners.',
    'From 1942, Allied bombing brought firestorms to Hamburg and Dresden, killing 500,000 civilians and wrecking 3.6 million homes. <short pause> Freezing refugees fled west while boys and old men fought in the Volkssturm until surrender in May 1945.',
    'Weigh all twelve years together. Public works and rearmament brought jobs back by 1937, yet civilian promises like the People’s Car went into war machines. <short pause> By 1945, Hitler’s war had reduced German cities to ash.',
    'Return to that 1934 cruise deck. For families scarred by the Great Depression, steady paychecks brought genuine short-term relief. <short pause> Yet workers paid heavily with longer hours, frozen pay, and lost trade unions.',
    'Once Hitler’s rearmament economy plunged Germany into world war, every peacetime gain vanished. <short pause> By 1945, rationing, bombing, forced labour, and ruin left living standards far worse than in 1933.',
  ],
  lesson_10: [
    'Step beside rows of uniformed Hitler Youth boys at Nuremberg in 1935. How deeply did the Nazis reshape families, youth, and churches?',
    'Imagine Adolf Hitler and youth leader Baldur von Schirach striding past straight ranks in matching khaki shirts and belt knives. <short pause> The regime wanted every German mind, home, and pulpit moulded just as uniformly.',
    'Rejecting Weimar’s New Woman, Nazis preached Kinder, Küche, Kirche—children, kitchen, church. Female doctors and judges were sacked, while 1,000-mark marriage loans cancelled a quarter per baby. <short pause> From 1938, gold Mother’s Crosses helped lift births to 1.41 million.',
    'Yet ideology clashed with labour shortages. Rearmament forced the regime to drop the marriage-loan work ban in 1937. <short pause> By 1939, 14.6 million women worked, and from 1943 war pulled three million more into factories and trams.',
    'In schools, Minister Bernhard Rust purged dissenting staff until ninety-seven per cent joined the Nazi Teachers’ League. <short pause> Lessons opened with Heil Hitler. Biology taught Race Studies, maths used bombing sums, and PE took fifteen per cent of timetables.',
    'After rival clubs closed and membership became compulsory by 1939, eight million teenagers joined. Boys trained in marching and rifles, while BDM girls mixed sport with nursing. <short pause> Yet harsh drill left many bored teens drifting away.',
    'With ninety per cent of Germans Christian, Hitler signed the 1933 Catholic Concordat, then broke it until Pope Pius XI protested in 1937. <short pause> Against the Nazi Reich Church, Martin Niemöller’s six thousand Confessional pastors kept Christian faith alive.',
    'Weigh all three social fronts. Awards praised motherhood yet war pushed women into factories, and eight million youths often resented drill. <short pause> Meanwhile, church networks proved Christian loyalty never completely surrendered.',
    'Return to that Nuremberg parade. The Nazis achieved their deepest grip on young minds through rewritten schools and compulsory youth groups. <short pause> That training shaped a generation that fought fanatically even in 1945.',
    'Elsewhere, reality repeatedly defeated Nazi slogans. Economic survival overturned Kinder, Küche, Kirche, and bored teenagers resisted strict control. <short pause> Catholic and Confessional Christians remained major institutions the regime never wholly conquered.',
  ],
  lesson_11: [
    'Step inside the burned-out interior of Aachen Synagogue in November 1938. How did Nazi racial persecution escalate into the Final Solution?',
    'Imagine jagged, blackened timbers piled beside scorched brick walls inside a ruined house of worship. <short pause> In November 1938, state-backed arson turned legal exclusion into open violence. That terror set Germany onto the dark road toward genocide.',
    'Preaching a false Aryan master race, the Nazis targeted disabled citizens first. Over 350,000 were forcibly sterilised. Over seventy thousand more were murdered in the secret T4 programme. <short pause> Roma, Sinti, and over fifty thousand gay men suffered brutal persecution too.',
    'German Jews made up under one per cent of the population. On 1 April 1933, SA pickets boycotted Jewish shops before job bans hit. <short pause> In September 1935, the Nuremberg Laws stripped citizenship and banned mixed marriages based on grandparents.',
    'On 9–10 November 1938, Goebbels unleashed Kristallnacht. Mobs killed nearly one hundred Jews and burned 250 synagogues. They smashed 7,500 shops and jailed 30,000 Jewish men in camps. <short pause> Ten thousand children escaped to Britain on the Kindertransport.',
    'Invading Poland in 1939 trapped three million Polish Jews in walled ghettos like Warsaw on starvation rations. <short pause> Invading the Soviet Union in June 1941 unleashed SS Einsatzgruppen squads. They shot over one million people in open pits.',
    'On 20 January 1942, Reinhard Heydrich led fifteen officials at Wannsee. They planned the murder of eleven million European Jews. <short pause> Across six Polish death camps, including Auschwitz-Birkenau and Treblinka, gas chambers murdered six million Jews.',
    'Trace that escalation across three stages. The 1935 Nuremberg Laws stripped legal rights, and war trapped families behind ghetto walls. <short pause> Then the 1942 Wannsee Conference turned state clerks into a machine for continent-wide murder.',
    'Return to that burned Aachen synagogue. Racial hatred drove Nazi policy from the first boycotts and sterilisations of 1933. <short pause> Yet wartime conquest put millions under SS rule and triggered industrial mass murder.',
    'From quiet decrees to ghettos, Einsatzgruppen shootings, and gas chambers, every stage lowered moral barriers further. <short pause> Despite brave resistance like the Warsaw Ghetto Uprising, Nazi policy murdered six million Jews and millions of others.',
  ],
  lesson_12: [
    'Imagine a packed Hamburg shipyard in June 1936. How did the Nazis keep control, and why was resistance so hard?',
    'In a crowd of hundreds of outstretched Nazi salutes, one solitary worker kept his arms folded tightly across his chest. <short pause> That quiet refusal captures both wide conformity and the huge courage defiance demanded.',
    'Heinrich Himmler’s 240,000-strong SS ran camps like Dachau and Buchenwald. They jailed over 225,000 political prisoners before 1939. <short pause> Under thirty thousand Gestapo officers relied on informers. Meanwhile, Roland Freisler’s People’s Court executed critics without juries.',
    'Yet terror worked alongside Goebbels’s propaganda. Albert Speer’s dazzling Nuremberg Cathedral of Light won awe, while newsreels shaped cinema crowds. <short pause> Cheap Volksempfänger radios reached seventy per cent of homes, built short-range to block the BBC.',
    'At the 1936 Berlin Olympics, Nazis hid anti-Jewish signs and won thirty-three golds. Still, Jesse Owens’s four golds mocked race myths. <short pause> At home, students burned twenty-five thousand books in 1933 and banned jazz.',
    'Still, defiance survived. Working-class Edelweiss Pirates fought Hitler Youth, and twelve were hanged in 1944. Hamburg Swing Youth danced to banned jazz. <short pause> Pastor Dietrich Bonhoeffer smuggled Jews to Switzerland and joined coup plots before dying in 1945.',
    'In Munich, Sophie and Hans Scholl printed six White Rose leaflets exposing mass murder. Both faced the guillotine in 1943. <short pause> On 20 July 1944, Colonel Stauffenberg’s bomb missed Hitler at Wolf’s Lair, triggering 5,000 executions.',
    'Hold all three realities in mind. Gestapo spies stopped neighbours trusting one another, while Nuremberg rallies and radio built consent. <short pause> Brave resisters like the White Rose stayed desperately isolated inside a police state.',
    'Return to that Hamburg shipyard. Nazi control held because Goebbels’s propaganda and pre-war recovery won real backing. <short pause> Meanwhile, Himmler’s SS, Gestapo spies, and rigged courts terrified doubters into silence.',
    'Opposition parties were banned and block wardens watched every street. Resisters like Sophie Scholl, Bonhoeffer, and Stauffenberg could never spark a mass revolt. <short pause> Only Allied military victory in May 1945 ended Nazi rule.',
  ],
};

function applyGermanyPhonetics(raw) {
  let t = String(raw || '');

  // Pre-expand concise year ranges so voices speak smoothly
  t = t
    .replace(/\b1916–17\b/g, 'nineteen sixteen to seventeen')
    .replace(/\b1890–1914\b/g, '1890 to 1914')
    .replace(/\b1914–19\b/g, '1914 to 1919')
    .replace(/\b1919–23\b/g, '1919 to 1923')
    .replace(/\b1924–29\b/g, '1924 to 1929')
    .replace(/\b1933–45\b/g, '1933 to 1945');

  const pairs = [
    // Roman numerals, titles & abbreviations
    [/\bWilhelm\s+II(['’]s)?\b/g, (_, s) => `Wilhelm the Second${s || ''}`],
    [/\bPope\s+Pius\s+XI(['’]s)?\b/g, (_, s) => `Pope Pius the Eleventh${s || ''}`],
    [/\b25-Point Programme\b/g, 'Twenty-Five Point Programme'],
    [/\bEbert[–-]Scheidemann\b/g, 'Ebert Shy-duh-mahn'],
    [/\bEbert[–-]Groener\b/g, 'Ebert Gruh-ner'],
    [/\bDr\s+/g, 'Doctor '],
    [/\bHMS\b/g, 'H M S'],
    [/\bSMS\b/g, 'S M S'],
    [/\bSPD\b/g, 'S P D'],
    [/\bKPD\b/g, 'K P D'],
    [/\bDNVP\b/g, 'D N V P'],
    [/\bNSDAP\b/g, 'N S D A P'],
    [/\bRAD\b/g, 'R A D'],
    [/\bDAF\b/g, 'D A F'],
    [/\bKdF-Wagen\b/g, 'K D F Vah-gen'],
    [/\bKdF\b/g, 'K D F'],
    [/\bBDM\b/g, 'B D M'],
    [/\bUFA\b/g, 'U F A'],
    [/\bRAF\b/g, 'R A F'],
    [/\bBBC\b/g, 'B B C'],
    [/\bPE\b/g, 'P E'],
    [/\bSA\b/g, 'S A'],
    [/\bSS\b/g, 'S S'],
    [/\bT4\b/g, 'T four'],

    // Currency & decimals
    [/£6\.6\s+billion\b/gi, 'six point six billion pounds'],
    [/£2\s+billion\b/gi, 'two billion pounds'],
    [/\b43\.9\s+per\s+cent\b/gi, 'forty-three point nine per cent'],
    [/\b37\.3\s+per\s+cent\b/gi, 'thirty-seven point three per cent'],
    [/\b1\.41\s+million\b/gi, 'one point four one million'],
    [/\b1\.4\s+million\b/gi, 'one point four million'],
    [/\b3\.6\s+million\b/gi, 'three point six million'],
    [/\b13\.7\s+million\b/gi, 'thirteen point seven million'],
    [/\b14\.6\s+million\b/gi, 'fourteen point six million'],

    // German & French historical names, places, and concepts
    [/\bReichstag\b/g, 'Rykes-tahg'],
    [/\bReichsmark\b/g, 'Rykes-mark'],
    [/\bReich\b/g, 'Ryke'],
    [/\bBundesrat\b/g, 'Boon-des-raht'],
    [/\bWeltpolitik\b/g, 'Velt-pol-i-teek'],
    [/\bKrupp(['’]s)?\b/g, (_, s) => `Kroop${s || ''}`],
    [/\bZabern\b/g, 'Tsah-bern'],
    [/\bTirpitz(['’]s)?\b/g, (_, s) => `Teer-pitz${s || ''}`],
    [/\bScheidemann\b/g, 'Shy-duh-mahn'],
    [/\bGroener\b/g, 'Gruh-ner'],
    [/\bErzberger\b/g, 'Ertz-ber-ger'],
    [/\bCompiègne\b/g, 'Com-pyen'],
    [/\bLudendorff\b/g, 'Loo-den-dorf'],
    [/\bDiktat\b/g, 'Dik-taht'],
    [/\bFreikorps\b/g, 'Fry-kore'],
    [/\bMein Kampf\b/g, 'Mine Kahmpf'],
    [/\bStresemann(['’]s)?\b/g, (_, s) => `Shtray-zuh-mahn${s || ''}`],
    [/\bSchacht(['’]s)?\b/g, (_, s) => `Shahkht${s || ''}`],
    [/\bGropius\b/g, 'Groh-pee-oos'],
    [/\bBauhaus\b/g, 'Bow-house'],
    [/\bKellogg[–-]Briand\b/g, 'Kellogg Bree-ahnd'],
    [/\bBrüning(['’]s)?\b/g, (_, s) => `Bryoo-ning${s || ''}`],
    [/\bSchleicher(['’]s)?\b/g, (_, s) => `Shlye-kher${s || ''}`],
    [/\bRöhm(['’]s)?\b/g, (_, s) => `Rurm${s || ''}`],
    [/\bThälmann(['’]s)?\b/g, (_, s) => `Tail-mahn${s || ''}`],
    [/\bGöring(['’]s)?\b/g, (_, s) => `Gur-ing${s || ''}`],
    [/\bGleichschaltung\b/g, 'Glyke-shahl-toong'],
    [/\bFührer\b/g, 'Fyoor-er'],
    [/\bVolkssturm\b/g, 'Folks-shtoorm'],
    [/\bSchirach\b/g, 'Shee-rahkh'],
    [/\bKinder, Küche, Kirche\b/g, 'Kin-der, Kyoo-khuh, Keer-khuh'],
    [/\bNiemöller(['’]s)?\b/g, (_, s) => `Nee-mur-ler${s || ''}`],
    [/\bAachen\b/g, 'Ah-khen'],
    [/\bKristallnacht\b/g, 'Kri-stahl-nahkt'],
    [/\bKindertransport\b/g, 'Kin-der-trans-port'],
    [/\bEinsatzgruppen\b/g, 'Ine-zahts-groop-en'],
    [/\bWannsee\b/g, 'Vahn-zay'],
    [/\bAuschwitz-Birkenau\b/g, 'Owsh-vitz Beer-keh-now'],
    [/\bTreblinka\b/g, 'Treb-link-ah'],
    [/\bVolksempfänger\b/g, 'Folks-emp-feng-er'],
    [/\bFreisler(['’]s)?\b/g, (_, s) => `Fryss-ler${s || ''}`],
    [/\bBonhoeffer\b/g, 'Bon-hur-fer'],
    [/\bStauffenberg(['’]s)?\b/g, (_, s) => `Shtow-fen-berg${s || ''}`],
  ];

  for (const [re, rep] of pairs) {
    t = t.replace(re, rep);
  }
  return t;
}

function countSyllables(word) {
  const w = String(word || '').toLowerCase().replace(/[^a-z]/g, '');
  if (!w) return 0;
  if (w.length <= 3) return 1;
  const cleaned = w
    .replace(/(?:[^laeiouy]es|ed|[^laeiouy]e)$/, '')
    .replace(/^y/, '');
  const m = cleaned.match(/[aeiouy]{1,2}/g);
  return Math.max(1, m ? m.length : 1);
}

function measureReadability(text) {
  const clean = String(text || '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/[—–]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  const sentenceWords = (s) => (s.match(/[A-Za-z0-9][A-Za-z0-9'’-]*/g) || []);
  const sents = clean
    .split(/[.!?]+/)
    .map((s) => s.trim())
    .filter((s) => sentenceWords(s).length >= 2);
  const words = clean.match(/[A-Za-z][A-Za-z'’-]*/g) || [];
  let syls = 0;
  for (const w of words) syls += countSyllables(w);
  const wps = words.length / Math.max(1, sents.length);
  const spw = syls / Math.max(1, words.length);
  const fkGrade = 0.39 * wps + 11.8 * spw - 15.59;
  const maxSentWords = sents.reduce((mx, s) => Math.max(mx, sentenceWords(s).length), 0);
  return {
    words: words.length,
    sents: sents.length,
    avgWps: Number(wps.toFixed(1)),
    maxSentWords,
    readingAge: Number((fkGrade + 5).toFixed(1)),
  };
}

function main() {
  const spec = JSON.parse(fs.readFileSync(SPEC_PATH, 'utf8'));
  if (!Array.isArray(spec.lessons) || spec.lessons.length !== 12) {
    throw new Error(`Expected 12 lessons in aqa_germany.json, found ${spec.lessons?.length}`);
  }

  const badBeats = [];
  const deicticRe =
    /\b(zoom|move\s+in|move\s+close|look\s+closely|look\s+at|look\s+right|look\s+back|pull\s+back|step\s+back|shown\s+here|seen\s+here|captured\s+right\s+here|standing\s+here|here\s+on\s+the|this\s+photo|this\s+poster|this\s+postcard|this\s+placard|this\s+decree|this\s+card)\b/i;

  spec.lessons.forEach((lesson, lIdx) => {
    const lid = lesson.lessonId;
    const rewritten = BEATS_BY_LESSON[lid];
    if (!rewritten || rewritten.length !== lesson.beats.length) {
      throw new Error(`Beat mismatch for ${lid}: got ${rewritten?.length}, expected ${lesson.beats.length}`);
    }

    if (COVER_FIXES[lid] && lesson.cover) {
      lesson.cover = { ...lesson.cover, ...COVER_FIXES[lid] };
    }

    // Cast A (Olivia + Arthur): Part 1 (lIdx 0..3) & Part 3 (lIdx 8..11)
    // Cast B (Isla + Harry): Part 2 (lIdx 4..7)
    const useCastA = lIdx < 4 || lIdx >= 8;
    const femaleKey = useCastA ? 'rev_female_modern_gb' : 'rev_female_scottish_gb';
    const maleKey = useCastA ? 'rev_male_northern_gb' : 'rev_male_modern_gb';

    lesson.beats = lesson.beats.map((b, bIdx) => {
      const isFemale = bIdx === 0 || bIdx % 2 === 1;
      const voiceKey = isFemale ? femaleKey : maleKey;
      const speaker = isFemale ? 'Presenter A' : 'Presenter B';
      const style = HISTORYSTEP_REVISION_VOICES[voiceKey].style;
      const text = rewritten[bIdx];
      const ttsText = expandBritishDatesForSpeech(applyGermanyPhonetics(text));

      if (deicticRe.test(text)) {
        badBeats.push(`${lid}/b${bIdx}: camera deictic -> "${text}"`);
      }
      if (/\bSource\s+[A-F]\b/i.test(text) || /\bSource\s+[A-F]\b/i.test(ttsText)) {
        badBeats.push(`${lid}/b${bIdx}: spoken Source X label`);
      }

      const nextBeat = {
        ...b,
        speaker,
        voiceKey,
        style,
        pauseBeforeSec: bIdx === 0 ? 0.12 : 0.08,
        pauseAfterSec: bIdx === lesson.beats.length - 1 ? 1.5 : 0.16,
        text,
        ttsText,
      };

      if (bIdx === 7 && B7_IMAGE_FIXES[lid]) {
        const fx = B7_IMAGE_FIXES[lid];
        nextBeat.image = fx.image;
        nextBeat.caption = fx.caption;
        nextBeat.sourceTag = fx.sourceTag;
        nextBeat.sourceMeta = fx.sourceMeta;
      }

      return nextBeat;
    });
  });

  if (badBeats.length) {
    throw new Error(`Deictic/label violations:\n  - ${badBeats.join('\n  - ')}`);
  }

  const allText = spec.lessons.flatMap((l) => l.beats.map((b) => b.text)).join(' ');
  const stats = measureReadability(allText);
  console.log('📊 AQA Germany 12-Lesson Cinema Readability Stats:', stats);
  spec.lessons.forEach((l) => {
    const ls = measureReadability(l.beats.map((b) => b.text).join(' '));
    console.log(
      `  ${l.lessonId.padEnd(10)} | avgW/s: ${String(ls.avgWps).padEnd(4)} | maxSent: ${String(ls.maxSentWords).padEnd(2)} | RA: ${ls.readingAge}`,
    );
    if (ls.maxSentWords > 24) {
      badBeats.push(`${l.lessonId}: maxSentWords=${ls.maxSentWords} (>24)`);
    }
  });

  if (badBeats.length) {
    throw new Error(`Sentence length violations:\n  - ${badBeats.join('\n  - ')}`);
  }
  if (stats.avgWps > 14.5 || stats.maxSentWords > 24 || stats.readingAge > 14.5) {
    throw new Error(`Readability gate failed: avgWps=${stats.avgWps}, maxSent=${stats.maxSentWords}, RA=${stats.readingAge}`);
  }

  fs.writeFileSync(SPEC_PATH, JSON.stringify(spec, null, 2) + '\n', 'utf8');
  console.log('\n✅ Saved updated 120-beat AQA Germany Cinema JSON (Cast A Part 1/3 & Cast B Part 2).');
}

main();
