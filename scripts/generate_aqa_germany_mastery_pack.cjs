/**
 * scripts/generate_aqa_germany_mastery_pack.cjs
 *
 * Compiles 3 Complete Unseen 40-Mark AQA GCSE (9–1) History Paper 1 Section A (8145/1A/B)
 * Summative Mock Papers, 3 Paired Teacher Mark Schemes & Level 4 Grade 9 WAGOLLs,
 * and the unified Complete Course Mastery Exam Pack (`public/pdfs/aqa_germany_mastery_pack_FULL.pdf`).
 *
 * Strictly calibrated to AQA Paper 1 Section A (8145/1A/B) Tariffs (40 Marks Total • 60 Mins • 0 SPaG):
 *  - Q1: How does Interpretation B differ from Interpretation A? (4m — Content ONLY)
 *  - Q2: Why might the authors of Interpretations A and B have a different interpretation? (4m — Provenance ONLY)
 *  - Q3: Which interpretation gives the more convincing opinion? (8m — Own Knowledge + Verdict)
 *  - Q4: Describe two problems / features / ways... (4m — 2 × 2m)
 *  - Q5: In what ways were the lives of ... affected by ...? (8m — Developed Impact)
 *  - Q6: Which of the following was the more important reason why ...? (12m — Two Bullets + Link + Verdict; 0 SPaG)
 *
 * Outputs:
 *  - public/pdfs/mocks/aqa_germany/aqa_germany_mock_{1..3}_paper.pdf (exact 12p each via pdf-parse)
 *  - public/pdfs/mocks/aqa_germany/aqa_germany_mock_{1..3}_markscheme.pdf
 *  - public/pdfs/aqa_germany_mastery_pack_FULL.pdf
 *  - HTML mirrors in public/units/aqa_germany/ & units/aqa_germany/
 */

const fs = require('fs');
const path = require('path');
const { pathToFileURL } = require('url');
const puppeteer = require('puppeteer');
const pdfParse = require('pdf-parse');
const { PDFDocument } = require('pdf-lib');

const ROOT = path.resolve(__dirname, '..');
const PUB_UNIT_DIR = path.join(ROOT, 'public', 'units', 'aqa_germany');
const ROOT_UNIT_DIR = path.join(ROOT, 'units', 'aqa_germany');
const MOCK_PDF_DIR = path.join(ROOT, 'public', 'pdfs', 'mocks', 'aqa_germany');
const PUB_PDF_DIR = path.join(ROOT, 'public', 'pdfs');

function esc(s) {
  return String(s || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

const BARCODE_SVG = `
  <div style="display: flex; flex-direction: column; align-items: center; gap: 2px;">
    <svg width="220" height="26" viewBox="0 0 220 26" xmlns="http://www.w3.org/2000/svg">
      <rect x="0" y="0" width="220" height="26" fill="#ffffff"/>
      <rect x="6" y="0" width="3" height="26" fill="#000000"/>
      <rect x="12" y="0" width="2" height="26" fill="#000000"/>
      <rect x="19" y="0" width="4" height="21" fill="#000000"/>
      <rect x="27" y="0" width="2" height="21" fill="#000000"/>
      <rect x="33" y="0" width="5" height="21" fill="#000000"/>
      <rect x="42" y="0" width="2" height="21" fill="#000000"/>
      <rect x="49" y="0" width="4" height="21" fill="#000000"/>
      <rect x="57" y="0" width="2" height="21" fill="#000000"/>
      <rect x="64" y="0" width="5" height="21" fill="#000000"/>
      <rect x="74" y="0" width="3" height="21" fill="#000000"/>
      <rect x="82" y="0" width="2" height="21" fill="#000000"/>
      <rect x="89" y="0" width="4" height="21" fill="#000000"/>
      <rect x="98" y="0" width="5" height="21" fill="#000000"/>
      <rect x="108" y="0" width="2" height="21" fill="#000000"/>
      <rect x="115" y="0" width="4" height="21" fill="#000000"/>
      <rect x="124" y="0" width="3" height="21" fill="#000000"/>
      <rect x="132" y="0" width="5" height="21" fill="#000000"/>
      <rect x="142" y="0" width="2" height="21" fill="#000000"/>
      <rect x="149" y="0" width="4" height="21" fill="#000000"/>
      <rect x="158" y="0" width="3" height="21" fill="#000000"/>
      <rect x="166" y="0" width="5" height="21" fill="#000000"/>
      <rect x="176" y="0" width="2" height="21" fill="#000000"/>
      <rect x="183" y="0" width="4" height="21" fill="#000000"/>
      <rect x="192" y="0" width="3" height="21" fill="#000000"/>
      <rect x="200" y="0" width="2" height="26" fill="#000000"/>
      <rect x="206" y="0" width="4" height="26" fill="#000000"/>
    </svg>
    <div style="font-family: 'Courier New', monospace; font-size: 6.8pt; font-weight: bold; letter-spacing: 1.4px;">
      INDEPENDENT PRACTICE PAPER &bull; NOT ENDORSED BY AQA
    </div>
  </div>`;

const MOCK_PAPERS = [
  {
    num: 1,
    paperId: 'aqa_germany_mock_1_paper',
    msId: 'aqa_germany_mock_1_markscheme',
    seriesLabel: 'Hub Summative Mock Paper 1',
    subtitle: 'Weimar Recovery (1924–29), Kaiser Wilhelm II, Women under the Nazis & Dictatorship (1933–34)',
    interpTopic: 'the recovery of the Weimar Republic between 1924 and 1929',
    interpA: {
      label: 'Interpretation A',
      author: 'British Trade Delegate (1927 Report)',
      provenance: 'Adapted from a commercial report written by a British trade delegate after visiting Berlin and the Ruhr in autumn 1927.',
      text: 'Germany has staged a remarkable recovery since the chaos of 1923. New factories hum across the Ruhr, the new currency holds firm, and Berlin dazzles visitors with modern cinemas, theatres, and gleaming housing estates. Foreign business confidence has returned completely, and the Republic looks set for lasting prosperity.',
    },
    interpB: {
      label: 'Interpretation B',
      author: 'Modern Economic Historian (2018)',
      provenance: 'Adapted from a 2018 academic textbook on interwar Europe written using German treasury and agricultural records.',
      text: 'Beneath Berlin’s sparkling surface, Weimar prosperity rested on dangerous foundations. German industry depended heavily on short-term American loans that could be recalled overnight, while farm prices slumped from 1927 and two million workers remained unemployed even before Wall Street crashed. Traditionalists hated modern city culture, leaving democracy fragile.',
    },
    q1: {
      stem: 'How does Interpretation B differ from Interpretation A about the recovery of the Weimar Republic between 1924 and 1929? Explain your answer based on what it says in Interpretations A and B.',
      model:
        '<p>Interpretation A presents Weimar’s 1924–29 recovery as a genuine, durable triumph, claiming that Ruhr factories hummed, the currency held firm, Berlin dazzled with cinemas and housing, and the Republic looked set for “lasting prosperity”. By contrast, Interpretation B argues that Weimar prosperity was superficial and fragile, insisting that industry rested on “dangerous foundations” of short-term American loans while farm prices slumped from 1927, two million people stayed unemployed, and traditionalists resented modern urban culture.</p>',
    },
    q2: {
      stem: 'Why might the authors of Interpretations A and B have a different interpretation about the recovery of the Weimar Republic between 1924 and 1929? Explain your answer using Interpretations A and B and your contextual knowledge.',
      model:
        '<p>The two interpretations differ because of their contrasting dates, locations, purposes, and access to hindsight. The author of Interpretation A was a British trade delegate visiting industrial cities (Berlin and the Ruhr) in autumn 1927—at the height of the Dawes Plan boom and two years before the October 1929 Wall Street Crash—writing a commercial report focused on visible urban output and investment confidence. Conversely, the modern economic historian wrote in 2018 with full hindsight of Weimar’s 1929–33 collapse and access to nationwide German treasury and rural agricultural records, allowing them to look beyond Berlin’s theatres to expose short-term US loan dependence and hidden rural distress.</p>',
    },
    q3: {
      stem: 'Which interpretation gives the more convincing opinion about the recovery of the Weimar Republic between 1924 and 1929? Explain your answer based on your contextual knowledge and what it says in Interpretations A and B.',
      model:
        '<p>Interpretation A is convincing in capturing real achievements during the Stresemann years (1924–29). After Gustav Stresemann and Hjalmar Schacht ended 1923 hyperinflation with the Rentenmark, the 1924 Dawes Plan brought 800 million gold marks in US loans and secured French withdrawal from the Ruhr, lifting industrial output past 1913 levels. Internationally, the 1925 Locarno Pact, 1926 League of Nations Council seat, and 1928 Kellogg-Briand Pact restored respect, while Bauhaus architecture, Fritz Lang’s <em>Metropolis</em>, and Marlene Dietrich made Berlin Europe’s cultural capital—and moderate parties won the May 1928 election while Nazis sank to just 12 seats.</p><p>However, Interpretation B is more convincing overall because it accurately identifies the structural weaknesses that proved fatal in 1929. As Stresemann himself warned shortly before his October 1929 death, Germany was “dancing on a volcano” because short-term US loans could be—and were—recalled within ninety days after Wall Street crashed. Furthermore, rural farm incomes plunged from 1927 onwards, pushing northern Protestant farmers toward extreme nationalism, conservative traditionalists despised Berlin cabaret as “degenerate”, and monarchist Field Marshal Hindenburg held the presidency with Article 48 powers. Therefore, while Interpretation A reflects genuine urban optimism in 1927, Interpretation B provides the fuller, more convincing assessment of Weimar’s hidden fragility.</p>',
    },
    q4: {
      tag: 'Part 1.1: Kaiser Wilhelm II & Imperial Germany (1890–1914)',
      stem: 'Describe two problems faced by Kaiser Wilhelm II in governing Germany between 1890 and 1914.',
      f1: 'One problem was the rapid rise of socialism and the Social Democratic Party (SPD). As Ruhr industrialisation expanded the urban working class, millions joined trade unions and elected 110 SPD deputies in 1912—making socialists the largest Reichstag party demanding welfare reforms and blocking military taxes.',
      f2: 'A second problem was the mounting financial debt and foreign encirclement caused by Weltpolitik and Admiral Tirpitz’s five Navy Laws (1898–1912). Racing Britain’s HMS Dreadnought drove imperial debt to five billion marks by 1913 while pushing Britain into the Triple Entente alongside France and Russia.',
    },
    q5: {
      tag: 'Part 3.2: Social Policy — Women in Nazi Germany (1933–45)',
      stem: 'In what ways were the lives of German women affected by Nazi policies between 1933 and 1945? Explain your answer.',
      model:
        '<p>Between 1933 and 1937, Nazi policies sought to remove women from professional public life and confine them to domestic motherhood summed up by <em>Kinder, Küche, Kirche</em> (Children, Kitchen, Church). Female doctors, lawyers, and civil servants were dismissed, university places for women were capped at 10%, and 1,000-mark marriage loans rewarded brides who left work—with a quarter of the loan cancelled for each child born, alongside bronze, silver, and gold Mother’s Cross medals for large “Aryan” families. At the same time, Jewish, Roma, disabled, and politically dissenting women faced brutal persecution, forced sterilisation, and later genocide.</p><p>However, military needs steadily overturned early Nazi gender ideals between 1937 and 1945. As Göring’s Four-Year Plan rearmament drained male factory labour, the regime dropped the marriage-loan work ban in 1937; female employment rose from 11.6 million in 1933 to 14.6 million by 1939. During the Second World War—especially after Goebbels declared Total War in February 1943—three million additional women were mobilised into munitions plants, tram driving, and anti-aircraft auxiliaries while enduring strict rationing and Allied bombing firestorms, proving that Nazi policy toward women shifted sharply from domestic exclusion to wartime mobilisation.</p>',
    },
    q6: {
      tag: 'Part 2.4: Establishing the Nazi Dictatorship (1933–34)',
      stem: 'Which of the following was the more important reason why Adolf Hitler was able to establish a complete dictatorship in Germany between January 1933 and August 1934:',
      bullets: ['the Reichstag Fire and the Enabling Act (February–March 1933)', 'the Night of the Long Knives and the death of Hindenburg (June–August 1934)'],
      model:
        '<p>The Reichstag Fire (27 February 1933) and the Enabling Act (23 March 1933) were crucial because they legally destroyed Weimar parliamentary democracy and crushed all external political opposition inside six months. Exploiting Dutch communist Marinus van der Lubbe’s arrest, Hitler persuaded Hindenburg to sign the Reichstag Fire Decree suspending free speech, press freedom, and assembly, allowing Göring’s Prussian police to arrest 4,000 Communists before the March election. Then, with armed SA stormtroopers intimidating deputies inside the Kroll Opera House and Communists barred, the Enabling Act passed 444–94 (defied solely by Otto Wels’s brave SPD)—granting Hitler power to pass laws without the Reichstag for four years. Under <em>Gleichschaltung</em>, Hitler swiftly banned independent trade unions in May 1933 and outlawed all rival political parties by July 1933.</p><p>However, the Night of the Long Knives (30 June 1934) and President Hindenburg’s death (2 August 1934) eliminated the final two internal obstacles still capable of removing Hitler: Ernst Röhm’s restless three-million-man SA and the regular German Army. Regular generals had threatened martial law if Röhm’s brownshirts absorbed the army; by using Himmler’s SS to execute Röhm, SA commanders, and conservative rivals like General Schleicher on 30 June 1934, Hitler won the grateful loyalty of Germany’s officer corps. Five weeks later, when ageing President Hindenburg died on 2 August 1934, Hitler merged Chancellor and President into absolute Führer, and every German soldier swore a personal oath of unconditional obedience to Adolf Hitler.</p><p>These two phases reinforced one another directly: without the Enabling Act’s legal dictatorship in 1933, Hitler could never have ordered the 1934 SS purge with cabinet approval declaring the murders “legal self-defence”. Overall, while the Night of the Long Knives and Army Oath completed total control over the armed forces, the Reichstag Fire and Enabling Act were the more important foundation because they dismantled the Weimar constitution, silenced parliament, and abolished every rival party and union within weeks of January 1933.</p>',
    },
  },
  {
    num: 2,
    paperId: 'aqa_germany_mock_2_paper',
    msId: 'aqa_germany_mock_2_markscheme',
    seriesLabel: 'Hub Summative Mock Paper 2',
    subtitle: 'Nazi Economy (1933–39), 1923 Crisis, Youth & Education, and Why Voters Backed the Nazis (1929–32)',
    interpTopic: 'the impact of Nazi economic policies on German workers between 1933 and 1939',
    interpA: {
      label: 'Interpretation A',
      author: 'German Labour Front Booklet (1938)',
      provenance: 'Adapted from a celebratory booklet published in 1938 by Robert Ley’s German Labour Front (DAF) marking five years of Nazi rule.',
      text: 'Five years ago six million Germans stood hopeless outside factory gates. Today every willing hand holds steady work building grand autobahns and defending the nation. Through Strength Through Joy, ordinary factory families enjoy sunlit Baltic cruises, theatre outings, and cleaner workplaces once reserved only for the wealthy.',
    },
    interpB: {
      label: 'Interpretation B',
      author: 'Modern Social Historian (2020)',
      provenance: 'Adapted from a 2020 scholarly study of working-class living standards in pre-war Nazi Germany based on wage and Gestapo morale records.',
      text: 'Official jobless figures hid the true price workers paid for Nazi recovery. Jews, married women, and political prisoners were erased from unemployment counts while conscription and RAD camps masked joblessness. Stripped of trade unions by the DAF, workers laboured forty-nine hours a week at frozen wage rates as rearmament drove up food prices.',
    },
    q1: {
      stem: 'How does Interpretation B differ from Interpretation A about the impact of Nazi economic policies on German workers between 1933 and 1939? Explain your answer based on what it says in Interpretations A and B.',
      model:
        '<p>Interpretation A portrays Nazi economic policies as an unqualified triumph for German workers, claiming that unemployment vanished through autobahn and defence work while Strength Through Joy brought ordinary families Baltic cruises, theatre tickets, and cleaner workplaces. By contrast, Interpretation B argues that headline job figures hid severe losses for workers, stating that unemployment counts were manipulated by excluding Jews, women, and prisoners, while the DAF stripped trade unions, lengthened working weeks to forty-nine hours at frozen wage rates, and let rearmament push up food prices.</p>',
    },
    q2: {
      stem: 'Why might the authors of Interpretations A and B have a different interpretation about the impact of Nazi economic policies on German workers between 1933 and 1939? Explain your answer using Interpretations A and B and your contextual knowledge.',
      model:
        '<p>Their interpretations differ because of their contrasting authors, purposes, and evidence. Interpretation A was produced in 1938 by Robert Ley’s German Labour Front (DAF)—the Nazi state’s own monopoly labour organisation—specifically as celebratory propaganda to glorify five years of Nazi rule, highlight popular KdF leisure perks, and hide workplace coercion under censorship. Conversely, Interpretation B was written in 2020 by an independent modern social historian analysing statistical wage data and confidential Gestapo morale reports, allowing an objective exposure of hidden unemployment, frozen wages, and worker grumbling over rising food prices.</p>',
    },
    q3: {
      stem: 'Which interpretation gives the more convincing opinion about the impact of Nazi economic policies on German workers between 1933 and 1939? Explain your answer based on your contextual knowledge and what it says in Interpretations A and B.',
      model:
        '<p>Interpretation A is convincing in highlighting why many pre-war German families felt genuine relief after the trauma of the Great Depression. Public works projects building autobahns, Hjalmar Schacht’s New Plan controlling imports, and Hermann Göring’s 1936 Four-Year Plan rearmament slashed recorded unemployment from six million in 1933 to under one million by 1938. Moreover, Strength Through Joy (KdF) genuinely reached millions with subsidised holidays, concerts, and Beauty of Labour factory canteens—winning real pre-war gratitude among formerly jobless workers.</p><p>Nevertheless, Interpretation B is substantially more convincing overall because it reveals both the statistical manipulation and everyday hardships behind Nazi propaganda. Official jobless totals indeed excluded dismissed Jewish citizens, married women pushed out by marriage loans, and concentration camp inmates, while six-month compulsory National Labour Service (RAD) camps and 1935 military conscription absorbed hundreds of thousands of young men. Furthermore, after outlawing independent trade unions in May 1933, the DAF banned strikes, lengthened average shifts to 49 hours a week, and delivered zero Volkswagen “People’s Cars” to saving workers once factories pivoted to war. Because Göring’s “guns before butter” rearmament squeezed meat, butter, and consumer goods, Interpretation B offers the far more accurate, balanced evaluation of workers’ lives.</p>',
    },
    q4: {
      tag: 'Part 1.3: The 1923 Crisis in the Weimar Republic',
      stem: 'Describe two problems faced by the Weimar Republic in 1923.',
      f1: 'One problem was the Franco-Belgian Occupation of the Ruhr (January 1923) and resulting hyperinflation. After Germany missed reparations deliveries, 60,000 troops occupied the Ruhr coalfields; Berlin funded striking workers by printing trillions of paper marks, driving a loaf of bread to 200 billion marks by November and wiping out middle-class savings.',
      f2: 'A second problem was armed political extremism culminating in Hitler’s Munich (Beer Hall) Putsch in November 1923. Backed by wartime general Erich Ludendorff and armed SA stormtroopers, Hitler tried to seize power in Bavaria; though police crushed the march, Hitler turned his 1924 treason trial into nationwide nationalist publicity.',
    },
    q5: {
      tag: 'Part 3.2: Youth & Education in Nazi Germany (1933–45)',
      stem: 'In what ways were the lives of young people in Germany affected by Nazi control of schools and youth organisations between 1933 and 1945? Explain your answer.',
      model:
        '<p>Inside schools, Nazi rule transformed daily education from academic learning into racial and military indoctrination. With 97% of German teachers enrolled in the Nazi Teachers’ League and Jewish or dissenting staff dismissed, textbooks were rewritten across every subject: Biology taught racist eugenics and skull measurement, History glorified German military pride and blamed “November Criminals”, Maths calculated the cost of caring for disabled people, and PE tripled to train future soldiers—while Jewish pupils suffered humiliation before total expulsion from state schools after Kristallnacht (1938).</p><p>Outside the classroom, the regime absorbed teenagers’ spare time through the Hitler Youth (HJ) for boys and the League of German Maidens (BDM) for girls, reaching eight million members after membership became compulsory in 1936–39. Boys practised map-reading, rifle shooting, and forced marches—before wartime conscription sent teenagers into flak batteries and the 1945 Volkssturm—while girls trained in athletics, nursing, and domestic motherhood. Yet youth experiences were not uniform: while many enjoyed camping and comradeship initially, growing boredom with endless military drills pushed thousands during the war into rebellious groups like the working-class Edelweiss Pirates and middle-class Swing Youth.</p>',
    },
    q6: {
      tag: 'Part 2.1–2.2: Rise of the Nazi Party (1929–32)',
      stem: 'Which of the following was the more important reason why the Nazi Party grew from 12 seats in 1928 to 230 seats in July 1932:',
      bullets: ['the economic and political impact of the Great Depression (1929–32)', 'Hitler’s personal appeal, Goebbels’s propaganda, and SA organisation'],
      model:
        '<p>The Great Depression triggered by the October 1929 Wall Street Crash was vital because it shattered the economic stability that had kept the Nazis on the fringes with just 12 seats in May 1928. Once American banks recalled short-term Dawes Plan loans, German industrial production plunged over 40%, major banks collapsed in July 1931, and unemployment soared to six million with widespread homelessness. As Hermann Müller’s coalition broke apart in March 1930 and “Hunger Chancellor” Heinrich Brüning cut benefits via 66 Article 48 presidential decrees, desperate Protestant middle-class savers, indebted northern farmers, and fearful tycoons abandoned moderate Weimar parties—while the surging Communist KPD (rising to 89 seats in July 1932 and 100 in November) terrified property owners into backing the strongest anti-Communist force.</p><p>Equally, however, economic crisis alone did not guarantee voters would choose the Nazis over traditional conservatives or the KPD; Adolf Hitler’s leadership, Joseph Goebbels’s modern propaganda, and the 400,000-strong SA turned despair into Nazi ballots. Adapting the 25-Point Programme into flexible slogans like “Work and Bread”, Hitler offered simple scapegoats (Versailles, Weimar politicians, Communists, and Jews) tailored to each audience. Goebbels pioneered modern campaigning—flying Hitler to fifty cities during the 1932 “Hitler Over Germany” tour alongside posters, rallies, and films—while Ernst Röhm’s uniformed SA projected crisp order on parade even as brownshirts beat up Socialist and Communist rivals in the streets.</p><p>These two factors were deeply interdependent: Hitler and Goebbels had already refined their slogans and SA organisation before 1929 yet won only 2.6% of votes during Stresemann’s calm years. Overall, therefore, the Great Depression was the more important root cause because it created the mass misery, anti-Weimar fury, and fear of Communism that finally made millions of ordinary Germans willing to listen to Nazi propaganda.</p>',
    },
  },
  {
    num: 3,
    paperId: 'aqa_germany_mock_3_paper',
    msId: 'aqa_germany_mock_3_markscheme',
    seriesLabel: 'Hub Summative Mock Paper 3',
    subtitle: 'Control & Resistance, WWI Collapse, Racial Persecution & Impact of WWII on Civilians (1939–45)',
    interpTopic: 'why most Germans did not openly oppose Nazi rule between 1933 and 1945',
    interpA: {
      label: 'Interpretation A',
      author: 'Former German Schoolteacher (1978 Interview)',
      provenance: 'Adapted from a 1978 oral-history interview with a retired German teacher who lived in Munich throughout the 1930s and Second World War.',
      text: 'People abroad ask why we did not march against Hitler, but they forget the paralyzing fear of the Gestapo. One careless joke about rationing in a stairwell or baker’s queue could bring a midnight knock from secret police or a neighbour’s denunciation, sending your entire family to Dachau concentration camp.',
    },
    interpB: {
      label: 'Interpretation B',
      author: 'Modern Historian of Nazi Germany (2021)',
      provenance: 'Adapted from a 2021 scholarly history of everyday consent and terror in the Third Reich using Gestapo case files and local diaries.',
      text: 'Fear alone cannot explain compliance because the Gestapo had far fewer officers than legend suggests—relying heavily on voluntary denunciations from ordinary neighbours. Many Germans conformed before 1939 because Goebbels’s propaganda, full employment, restored national pride, and hatred of Communism won genuine approval, leaving courageous resisters isolated.',
    },
    q1: {
      stem: 'How does Interpretation B differ from Interpretation A about why most Germans did not openly oppose Nazi rule between 1933 and 1945? Explain your answer based on what it says in Interpretations A and B.',
      model:
        '<p>Interpretation A argues that ordinary Germans stayed silent primarily because of “paralyzing fear” of the Gestapo and Dachau concentration camp, where a single careless joke could destroy an entire family. By contrast, Interpretation B argues that fear alone cannot explain compliance because the Gestapo actually had relatively few officers and relied on voluntary denunciations from ordinary citizens—claiming instead that Goebbels’s propaganda, full employment, restored national pride, and anti-Communism won genuine pre-war approval that left resisters isolated.</p>',
    },
    q2: {
      stem: 'Why might the authors of Interpretations A and B have a different interpretation about why most Germans did not openly oppose Nazi rule between 1933 and 1945? Explain your answer using Interpretations A and B and your contextual knowledge.',
      model:
        '<p>Their views diverge because of personal involvement, memory, and historical sources. The retired Munich teacher in Interpretation A was recalling their own wartime survival in 1978—after the full horror of Nazi crimes was exposed—giving them a strong human motive to emphasise helpless terror under the Gestapo rather than remembering pre-war conformity or enthusiasm among ordinary citizens. Conversely, the modern historian writing in 2021 had no personal guilt to defend and examined archival Gestapo staffing files alongside contemporary 1930s diaries, revealing both the small size of the Gestapo workforce and the extent of voluntary citizen denunciations and genuine pre-war support.</p>',
    },
    q3: {
      stem: 'Which interpretation gives the more convincing opinion about why most Germans did not openly oppose Nazi rule between 1933 and 1945? Explain your answer based on your contextual knowledge and what it says in Interpretations A and B.',
      model:
        '<p>Interpretation A is convincing in stressing the genuine terror that enforced outward obedience, especially during the Second World War. Himmler’s SS ran concentration camps from Dachau (1933) onwards, biased People’s Courts executed thousands for “defeatism”, and open resisters paid with their lives: Munich students Sophie and Hans Scholl of the White Rose were guillotined in February 1943, Pastor Dietrich Bonhoeffer was hanged in April 1945, and Gestapo reprisals killed roughly 5,000 suspects after Stauffenberg’s failed 20 July 1944 July Bomb Plot.</p><p>However, Interpretation B is more convincing overall because historians’ studies of Gestapo files confirm the secret police employed fewer than 30,000 officers across a nation of 65 million—meaning surveillance worked largely because ordinary citizens volunteered denunciations and block wardens policed neighbours. Equally, before 1939 Goebbels’s censorship, cheap <em>Volksempfänger</em> radios in 70% of homes, Nuremberg rallies, and the 1936 Berlin Olympics blended seamlessly with real appreciation for falling unemployment and overturning Versailles. Because compliance rested on a mixture of real pre-war consent, citizen informing, AND escalating wartime terror—not Gestapo omni-presence alone—Interpretation B provides the deeper, more convincing explanation.</p>',
    },
    q4: {
      tag: 'Part 1.2: Impact of the First World War on Germany (1914–18)',
      stem: 'Describe two ways in which the First World War weakened Imperial Germany by November 1918.',
      f1: 'One way was catastrophic human and economic exhaustion: over two million German soldiers were killed and four million wounded while national debt tripled to 150 billion marks, leaving factories short of fuel and morale collapsing after the failed 1918 Spring Offensive.',
      f2: 'A second way was severe home-front starvation caused by the British naval blockade, which caused over 400,000 civilian deaths from malnutrition and flu during crises like the 1916–17 Turnip Winter—igniting the October 1918 Kiel naval mutiny, workers’ councils, and Kaiser Wilhelm II’s abdication on 9 November.',
    },
    q5: {
      tag: 'Part 3.3: Nazi Racial Policy & Persecution (1933–45)',
      stem: 'In what ways were the lives of Jewish people and other persecuted minorities affected by Nazi racial policies between 1933 and 1945? Explain your answer.',
      model:
        '<p>Between 1933 and 1939, Nazi racial theory systematically stripped minorities of citizenship, livelihoods, and bodily safety. Under eugenics laws, 350,000 disabled people were forcibly sterilised before the 1939 Aktion T4 programme murdered over 70,000 disabled children and adults—only slowed by Catholic Bishop Clemens von Galen’s brave sermons—while Roma, Sinti, gay men, and Jehovah’s Witnesses were arrested into camps. Against Germany’s Jewish citizens, persecution escalated from the April 1933 shop boycott and professional bans to the September 1935 Nuremberg Laws stripping citizenship and forbidding intermarriage, culminating in the 9–10 November 1938 Kristallnacht pogrom that burned over 250 synagogues, wrecked 7,500 shops, jailed 30,000 Jewish men, and forced 10,000 children to flee via the Kindertransport.</p><p>During the Second World War (1939–45), persecution escalated into continent-wide industrial genocide. Conquering Poland trapped three million Jews inside starving, disease-ridden walled ghettos such as Warsaw and Łódź; invading the USSR in June 1941 unleashed SS <em>Einsatzgruppen</em> mobile killing squads shooting over one million Jewish men, women, and children in mass graves. Following Reinhard Heydrich’s January 1942 Wannsee Conference, ministries and railways coordinated the “Final Solution”, deporting Jews and Roma across occupied Europe to extermination camps such as Auschwitz-Birkenau and Treblinka—murdering six million European Jews alongside millions of Roma, Poles, Soviet prisoners, and disabled victims before Allied liberation in 1945.</p>',
    },
    q6: {
      tag: 'Part 3.1: Impact of the Second World War on German Civilians (1939–45)',
      stem: 'Which of the following had the greater impact on ordinary German civilians during the Second World War (1939–45):',
      bullets: ['wartime rationing, Total War, and labour mobilisation', 'Allied bombing raids and the wartime refugee crisis'],
      model:
        '<p>Wartime rationing, Total War, and labour mobilisation reshaped everyday survival for almost every German household from September 1939 right through to May 1945. Strict food, soap, coal, and clothing ration cards immediately cut meat, coffee, and hot water, fostering a tense black market even during early Nazi victories. Following catastrophic defeat at Stalingrad in February 1943, Joseph Goebbels’s “Total War” decree closed non-essential shops, theatres, and hairdressers, pushed factory weeks past 60 hours, reversed gender ideology by drawing three million additional women into war plants and flak units, and relied on Albert Speer’s brutal exploitation of over seven million forced foreign workers and prisoners—before conscripting teenage boys and elderly men into the desperate 1944–45 <em>Volkssturm</em> militia.</p><p>By contrast, Allied strategic bombing and the 1944–45 eastern refugee crisis inflicted direct physical devastation, mass death, and total displacement during the war’s final two years. RAF night area-bombing and USAAF daylight raids flattened industrial hubs from the Ruhr to Hamburg (July 1943 firestorm killing ~40,000) and Dresden (February 1945), killing roughly 500,000 German civilians, destroying 3.6 million homes, and forcing millions of urban families into air-raid bunkers or rural evacuations. Simultaneously, as Soviet Red Army forces pushed west in 1944–45, millions of desperate eastern German refugees trekked through freezing winter snow to escape fighting, overwhelming shattered towns right before unconditional surrender in May 1945.</p><p>Both factors interacted catastrophically: Total War stripped fire brigades and repair crews just as bombing intensified, while bombed railways crippled food distribution. Overall, while rationing and Total War steadily ground down living standards across all six years of war, Allied bombing and the refugee crisis had the greater shattering impact on ordinary civilians’ lives and morale because they literally destroyed people’s homes, families, and cities, leaving Germany in physical ruin by May 1945.</p>',
    },
  },
];

function buildMockQuestionBookletHtml(mock) {
  const renderRuledLines = (n) => Array(n).fill('<div class="ruled-line"></div>').join('');

  const renderInteriorPage = (pageNum, innerHtml, turnOver) => `
    <div class="page">
      <div class="corner-reg-mark"></div>
      <div class="scanner-margin-zone">
        <div class="scanner-text">DO NOT WRITE IN THIS AREA</div>
        <div class="scanner-text">DO NOT WRITE IN THIS AREA</div>
        <div class="scanner-text">DO NOT WRITE IN THIS AREA</div>
      </div>
      <div class="exam-frame">${innerHtml}</div>
      <div class="exam-page-footer">
        <div class="exam-page-num">${pageNum}</div>
        <div class="exam-barcode-block">${BARCODE_SVG}</div>
        <div class="exam-footer-right">
          ${turnOver ? '<span class="exam-turn-over">Turn over &#9654;</span>' : '<span class="reg-squares">&#9632; &#9632; &#9632;</span>'}
        </div>
      </div>
    </div>`;

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <title>${esc(mock.seriesLabel)}: Germany, 1890–1945 (AQA 8145/1A/B) | The History Revision Hub</title>
  <style>
    * { box-sizing: border-box; }
    body { margin: 0; padding: 0; background: #f1f5f9; color: #000000; font-family: Arial, Helvetica, sans-serif; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
    .page {
      width: 210mm; height: 296.8mm; max-height: 296.8mm;
      background: #ffffff; margin: 0 auto; position: relative; overflow: hidden;
      page-break-after: always; break-after: page;
    }
    .page:last-of-type { page-break-after: avoid !important; break-after: avoid !important; }
    .corner-reg-mark { position: absolute; top: 8mm; left: 8mm; width: 5mm; height: 5mm; border-top: 2px solid #000; border-left: 2px solid #000; }
    .scanner-margin-zone {
      position: absolute; top: 22mm; bottom: 22mm; left: 3mm; width: 11mm;
      display: flex; flex-direction: column; justify-content: space-around; align-items: center;
    }
    .scanner-text { writing-mode: vertical-rl; transform: rotate(180deg); font-size: 6.5pt; font-weight: 700; color: #555; letter-spacing: 1px; }
    .exam-frame { position: absolute; top: 14mm; left: 17mm; right: 14mm; bottom: 20mm; display: flex; flex-direction: column; }
    .exam-page-footer {
      position: absolute; bottom: 6mm; left: 17mm; right: 14mm; height: 12mm;
      display: flex; justify-content: space-between; align-items: flex-end; border-top: 1px solid #000; padding-top: 2px;
    }
    .exam-page-num { font-size: 10pt; font-weight: 700; }
    .exam-turn-over { font-size: 9pt; font-weight: 700; }
    .reg-squares { font-size: 9pt; letter-spacing: 3px; }
    .q-banner { background: #000000; color: #ffffff; padding: 4px 10px; font-size: 9.5pt; font-weight: 700; margin-bottom: 6px; display: flex; justify-content: space-between; }
    .q-stem { font-size: 10.5pt; line-height: 1.38; margin-bottom: 6px; }
    .q-marks { text-align: right; font-weight: 700; font-size: 10pt; margin: 2px 0 6px 0; }
    .ruled-wrap { flex: 1; display: flex; flex-direction: column; justify-content: flex-start; }
    .ruled-line { height: 8.5mm; border-bottom: 1px dotted #000000; width: 100%; }
    .interp-box { border: 1.5px solid #000000; padding: 10px 13px; margin-bottom: 14px; background: #fafafa; }
    .interp-head { font-size: 10pt; font-weight: 700; border-bottom: 1px solid #000; padding-bottom: 4px; margin-bottom: 6px; }
    .interp-prov { font-size: 9pt; font-style: italic; margin-bottom: 7px; color: #111; }
    .interp-body { font-family: Georgia, serif; font-size: 10.5pt; line-height: 1.48; }
    .bullet-box { border: 1.2px solid #000; padding: 7px 12px; margin: 6px 0; background: #f8f8f8; font-size: 10pt; line-height: 1.45; }
    .total-box { border: 1.5px solid #000; padding: 3px 10px; font-weight: 700; font-size: 9.5pt; align-self: flex-end; margin-top: 6px; }
    @page { size: A4 portrait; margin: 0; }
    @media print { body { background: #fff; } }
  </style>
</head>
<body>
  <!-- PAGE 1: AUTHENTIC EXAM COVER -->
  <div class="page">
    <div style="padding: 14mm 16mm; height: 100%; display: flex; flex-direction: column; justify-content: space-between;">
      <div>
        <div data-department-name="The History Department" style="display: flex; justify-content: space-between; align-items: center; border-bottom: 3px solid #000; padding-bottom: 6px; margin-bottom: 12px;">
          <div style="font-size: 10.5pt; font-weight: 700;"><span class="school-brand-target">The History Department</span> &bull; THE HISTORY REVISION HUB</div>
          <div style="font-size: 10pt; font-weight: 700; border: 1.5px solid #000; padding: 2px 8px;">8145/1A/B</div>
        </div>

        <table style="width: 100%; border-collapse: collapse; margin-bottom: 16px; font-size: 9.5pt;">
          <tr>
            <td style="border: 1.2px solid #000; padding: 6px 8px; width: 50%;"><strong>Surname:</strong></td>
            <td style="border: 1.2px solid #000; padding: 6px 8px; width: 50%;"><strong>Other names:</strong></td>
          </tr>
          <tr>
            <td style="border: 1.2px solid #000; padding: 6px 8px;"><strong>Centre / Class:</strong></td>
            <td style="border: 1.2px solid #000; padding: 6px 8px;"><strong>Date:</strong></td>
          </tr>
        </table>

        <div style="border: 2px solid #000; padding: 12px 16px; margin-bottom: 14px;">
          <div style="display: flex; justify-content: space-between; align-items: center; gap: 8px; flex-wrap: wrap;">
            <span style="font-size: 9.5pt; font-weight: 700; text-transform: uppercase; letter-spacing: 0.5px;">GCSE (9–1) History Practice Examination &bull; ${esc(mock.seriesLabel)}</span>
            <span style="font-size: 7.8pt; font-weight: 700; text-transform: uppercase; border: 1.2px solid #000; padding: 1.5px 6px; letter-spacing: 0.4px;">Independent Practice Paper &bull; Not Endorsed by AQA</span>
          </div>
          <h1 style="font-size: 20pt; margin: 6px 0 4px 0;">Paper 1 Section A: Period Study</h1>
          <div style="font-size: 13pt; font-weight: 700; margin-bottom: 6px;">Option AB: Germany, 1890–1945: Democracy and dictatorship</div>
          <div style="font-size: 9.5pt; color: #222;">Focus: ${esc(mock.subtitle)}</div>
          <div style="margin-top: 12px; display: flex; justify-content: space-between; border-top: 1.5px solid #000; padding-top: 8px; font-size: 10.5pt; font-weight: 700;">
            <span>Time allowed: 1 hour (60 minutes)</span>
            <span>Total marks: 40 (0 SPaG marks)</span>
          </div>
        </div>

        <div style="border: 1.2px solid #000; padding: 10px 14px; margin-bottom: 12px; font-size: 9.5pt; line-height: 1.48;">
          <div style="font-weight: 700; margin-bottom: 4px; text-transform: uppercase;">Instructions</div>
          <ul style="margin: 0; padding-left: 18px;">
            <li>Use black ink or black ball-point pen.</li>
            <li>Answer <strong>ALL SIX questions</strong> (Questions 01 to 06).</li>
            <li>Read <strong>Interpretations A and B</strong> on Page 2 carefully before answering Questions 01, 02 and 03.</li>
            <li>Write your answers in the spaces provided in this booklet.</li>
          </ul>
        </div>

        <div style="border: 1.2px solid #000; padding: 10px 14px; font-size: 9.5pt; line-height: 1.48;">
          <div style="font-weight: 700; margin-bottom: 4px; text-transform: uppercase;">Information &amp; Mark Allocation</div>
          <table style="width: 100%; border-collapse: collapse; font-size: 9pt; margin-top: 4px;">
            <tr style="background: #f1f5f9;">
              <th style="border: 1px solid #000; padding: 4px 6px; text-align: left;">Question</th>
              <th style="border: 1px solid #000; padding: 4px 6px; text-align: left;">AQA Paper 1A Skill Focus</th>
              <th style="border: 1px solid #000; padding: 4px 6px; text-align: center;">Marks</th>
              <th style="border: 1px solid #000; padding: 4px 6px; text-align: center;">Score</th>
            </tr>
            <tr><td style="border: 1px solid #000; padding: 3px 6px;"><strong>01</strong></td><td style="border: 1px solid #000; padding: 3px 6px;">How Interpretation B differs from A (Content ONLY)</td><td style="border: 1px solid #000; padding: 3px 6px; text-align: center;">4</td><td style="border: 1px solid #000; padding: 3px 6px;"></td></tr>
            <tr><td style="border: 1px solid #000; padding: 3px 6px;"><strong>02</strong></td><td style="border: 1px solid #000; padding: 3px 6px;">Why authors have a different interpretation (Provenance ONLY)</td><td style="border: 1px solid #000; padding: 3px 6px; text-align: center;">4</td><td style="border: 1px solid #000; padding: 3px 6px;"></td></tr>
            <tr><td style="border: 1px solid #000; padding: 3px 6px;"><strong>03</strong></td><td style="border: 1px solid #000; padding: 3px 6px;">Which interpretation is more convincing (Contextual Knowledge)</td><td style="border: 1px solid #000; padding: 3px 6px; text-align: center;">8</td><td style="border: 1px solid #000; padding: 3px 6px;"></td></tr>
            <tr><td style="border: 1px solid #000; padding: 3px 6px;"><strong>04</strong></td><td style="border: 1px solid #000; padding: 3px 6px;">Describe two problems / features / ways (2 &times; 2m)</td><td style="border: 1px solid #000; padding: 3px 6px; text-align: center;">4</td><td style="border: 1px solid #000; padding: 3px 6px;"></td></tr>
            <tr><td style="border: 1px solid #000; padding: 3px 6px;"><strong>05</strong></td><td style="border: 1px solid #000; padding: 3px 6px;">In what ways were lives affected (Change &amp; Impact)</td><td style="border: 1px solid #000; padding: 3px 6px; text-align: center;">8</td><td style="border: 1px solid #000; padding: 3px 6px;"></td></tr>
            <tr><td style="border: 1px solid #000; padding: 3px 6px;"><strong>06</strong></td><td style="border: 1px solid #000; padding: 3px 6px;">Two-Bullet Evaluative Essay (0 SPaG marks)</td><td style="border: 1px solid #000; padding: 3px 6px; text-align: center;">12</td><td style="border: 1px solid #000; padding: 3px 6px;"></td></tr>
            <tr style="font-weight: 700; background: #f1f5f9;"><td colspan="2" style="border: 1px solid #000; padding: 4px 6px;">TOTAL FOR PAPER 1 SECTION A</td><td style="border: 1px solid #000; padding: 4px 6px; text-align: center;">40</td><td style="border: 1px solid #000; padding: 4px 6px;"></td></tr>
          </table>
        </div>
      </div>

      <div style="text-align: center; border-top: 1px solid #000; padding-top: 8px;">
        ${BARCODE_SVG}
        <div style="font-size: 7.2pt; color: #333; margin-top: 6px;">
          AQA is a registered trademark of AQA Education. The History Revision Hub is an independent educational publisher and is not affiliated with or endorsed by AQA.
        </div>
      </div>
    </div>
  </div>

  <!-- PAGE 2: INTERPRETATIONS INSERT -->
  ${renderInteriorPage(
    2,
    `
    <div class="q-banner"><span>INTERPRETATIONS BOOKLET INSERT</span><span>USE FOR QUESTIONS 01, 02 AND 03</span></div>
    <div style="font-size: 9.5pt; margin-bottom: 12px;">Read <strong>Interpretations A and B</strong> carefully. They give two different views about <strong>${esc(mock.interpTopic)}</strong>.</div>
    <div class="interp-box">
      <div class="interp-head">${esc(mock.interpA.label)} &mdash; ${esc(mock.interpA.author)}</div>
      <div class="interp-prov">${esc(mock.interpA.provenance)}</div>
      <div class="interp-body">&ldquo;${esc(mock.interpA.text)}&rdquo;</div>
    </div>
    <div class="interp-box">
      <div class="interp-head">${esc(mock.interpB.label)} &mdash; ${esc(mock.interpB.author)}</div>
      <div class="interp-prov">${esc(mock.interpB.provenance)}</div>
      <div class="interp-body">&ldquo;${esc(mock.interpB.text)}&rdquo;</div>
    </div>
    <div style="border: 1px dashed #000; padding: 8px 10px; font-size: 8.8pt; margin-top: auto;">
      <strong>Exam Reminder:</strong> Question 01 tests <em>content only</em>. Question 02 tests <em>provenance only</em> (author, date, purpose, audience). Question 03 tests <em>how convincing</em> both interpretations are using your own contextual knowledge.
    </div>`,
    true,
  )}

  <!-- PAGE 3: Q1 (4m) + Q2 (4m) -->
  ${renderInteriorPage(
    3,
    `
    <div class="q-banner"><span>SECTION A: INTERPRETATIONS</span><span>ANSWER ALL QUESTIONS</span></div>
    <div class="q-stem"><strong>0 1</strong> &nbsp;&nbsp;${esc(mock.q1.stem)}</div>
    <div class="q-marks">[4 marks]</div>
    <div class="ruled-wrap" style="flex: 0 0 auto; margin-bottom: 8px;">${renderRuledLines(10)}</div>
    <div class="q-stem" style="border-top: 1.5px solid #000; padding-top: 8px;"><strong>0 2</strong> &nbsp;&nbsp;${esc(mock.q2.stem)}</div>
    <div class="q-marks">[4 marks]</div>
    <div class="ruled-wrap">${renderRuledLines(10)}</div>`,
    true,
  )}

  <!-- PAGE 4: Q3 (8m) PART 1 -->
  ${renderInteriorPage(
    4,
    `
    <div class="q-banner"><span>QUESTION 03</span><span>INTERPRETATIONS EVALUATION</span></div>
    <div class="q-stem"><strong>0 3</strong> &nbsp;&nbsp;${esc(mock.q3.stem)}</div>
    <div class="q-marks">[8 marks]</div>
    <div class="ruled-wrap">${renderRuledLines(24)}</div>`,
    true,
  )}

  <!-- PAGE 5: Q3 CONTINUATION + Q4 (4m) -->
  ${renderInteriorPage(
    5,
    `
    <div style="font-size: 8.5pt; font-weight: 700; margin-bottom: 4px;">Question 03 continued...</div>
    <div class="ruled-wrap" style="flex: 0 0 auto; margin-bottom: 10px;">${renderRuledLines(10)}</div>
    <div class="q-banner"><span>QUESTION 04</span><span>KNOWLEDGE DESCRIPTION</span></div>
    <div class="q-stem"><strong>0 4</strong> &nbsp;&nbsp;${esc(mock.q4.stem)}</div>
    <div class="q-marks">[4 marks]</div>
    <div class="ruled-wrap">${renderRuledLines(11)}</div>`,
    true,
  )}

  <!-- PAGE 6: Q5 (8m) PART 1 -->
  ${renderInteriorPage(
    6,
    `
    <div class="q-banner"><span>QUESTION 05</span><span>CHANGE &amp; IMPACT ANALYSIS</span></div>
    <div class="q-stem"><strong>0 5</strong> &nbsp;&nbsp;${esc(mock.q5.stem)}</div>
    <div class="q-marks">[8 marks]</div>
    <div class="ruled-wrap">${renderRuledLines(24)}</div>`,
    true,
  )}

  <!-- PAGE 7: Q5 CONTINUATION -->
  ${renderInteriorPage(
    7,
    `
    <div style="font-size: 8.5pt; font-weight: 700; margin-bottom: 4px;">Question 05 continued...</div>
    <div class="ruled-wrap">${renderRuledLines(24)}</div>
    <div class="total-box">End of Question 05 [8 marks]</div>`,
    true,
  )}

  <!-- PAGE 8: Q6 (12m) PART 1 -->
  ${renderInteriorPage(
    8,
    `
    <div class="q-banner"><span>QUESTION 06</span><span>TWO-BULLET EVALUATIVE ESSAY (0 SPaG)</span></div>
    <div class="q-stem"><strong>0 6</strong> &nbsp;&nbsp;${esc(mock.q6.stem)}</div>
    <div class="bullet-box">
      <div>&bull; ${esc(mock.q6.bullets[0])}</div>
      <div>&bull; ${esc(mock.q6.bullets[1])}</div>
      <div style="margin-top: 4px;"><strong>Explain your answer with reference to both bullet points.</strong></div>
    </div>
    <div class="q-marks">[12 marks]</div>
    <div class="ruled-wrap">${renderRuledLines(20)}</div>`,
    true,
  )}

  <!-- PAGE 9: Q6 CONTINUATION 1 -->
  ${renderInteriorPage(
    9,
    `
    <div style="font-size: 8.5pt; font-weight: 700; margin-bottom: 4px;">Question 06 continued...</div>
    <div class="ruled-wrap">${renderRuledLines(26)}</div>`,
    true,
  )}

  <!-- PAGE 10: Q6 CONTINUATION 2 -->
  ${renderInteriorPage(
    10,
    `
    <div style="font-size: 8.5pt; font-weight: 700; margin-bottom: 4px;">Question 06 continued...</div>
    <div class="ruled-wrap">${renderRuledLines(26)}</div>`,
    true,
  )}

  <!-- PAGE 11: EXTRA SPACE / CONTINUATION -->
  ${renderInteriorPage(
    11,
    `
    <div class="q-banner"><span>EXTRA SPACE</span><span>CLEARLY NUMBER ANY CONTINUED ANSWERS</span></div>
    <div class="ruled-wrap">${renderRuledLines(26)}</div>`,
    true,
  )}

  <!-- PAGE 12: END OF PAPER / CHECKLIST -->
  ${renderInteriorPage(
    12,
    `
    <div class="q-banner"><span>END OF QUESTIONS</span><span>TOTAL FOR SECTION A = 40 MARKS</span></div>
    <div class="ruled-wrap" style="flex: 0 0 auto; margin-bottom: 14px;">${renderRuledLines(14)}</div>
    <div style="border: 1.5px solid #000; padding: 12px 14px; font-size: 9.5pt; line-height: 1.5; margin-top: auto;">
      <div style="font-weight: 700; text-transform: uppercase; margin-bottom: 6px;">Final 5-Minute Proofreading Checklist</div>
      <div>&#9633; <strong>Q1 (4m):</strong> Did I compare CONTENT only from BOTH Interpretation A and Interpretation B?</div>
      <div>&#9633; <strong>Q2 (4m):</strong> Did I explain WHY they differ using PROVENANCE (author, date, purpose, hindsight)?</div>
      <div>&#9633; <strong>Q3 (8m):</strong> Did I test BOTH A and B with precise own knowledge and choose the more convincing one?</div>
      <div>&#9633; <strong>Q4 (4m):</strong> Did I write TWO distinct points, each backed by specific factual detail?</div>
      <div>&#9633; <strong>Q5 (8m):</strong> Did I explain multiple impacts across groups or across time (e.g., pre-war vs wartime)?</div>
      <div>&#9633; <strong>Q6 (12m):</strong> Did I analyse BOTH printed bullets in depth, link them, and sustain a clear judgement?</div>
    </div>`,
    false,
  )}
</body>
</html>`;
}

function buildMockMarkSchemeHtml(mock) {
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <title>${esc(mock.seriesLabel)} Mark Scheme &amp; Level 4 WAGOLLs — AQA 8145/1A/B</title>
  <style>
    @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;600;700;800&display=swap');
    * { box-sizing: border-box; font-family: 'Inter', Arial, sans-serif; }
    body { margin: 0 auto; padding: 20px; background: #f8fafc; color: #0f172a; max-width: 900px; }
    .banner { background: linear-gradient(135deg, #0f172a 0%, #1e3a5f 100%); color: #fff; padding: 18px 22px; border-radius: 8px; margin-bottom: 16px; }
    .card { background: #fff; border: 1.5px solid #cbd5e1; border-radius: 7px; padding: 14px 18px; margin-bottom: 14px; break-inside: avoid; }
    .q-head { display: flex; justify-content: space-between; align-items: center; border-bottom: 1.5px solid #1e3a5f; padding-bottom: 5px; margin-bottom: 8px; }
    .q-title { font-weight: 800; font-size: 0.95rem; color: #1e3a5f; text-transform: uppercase; }
    .marks { background: #e0f2fe; color: #0369a1; border: 1px solid #bae6fd; padding: 2px 8px; border-radius: 4px; font-size: 0.78rem; font-weight: 800; }
    .stem { font-weight: 700; font-size: 0.92rem; margin-bottom: 8px; }
    .ladder { background: #f0f9ff; border-left: 4px solid #0284c7; padding: 7px 10px; font-size: 0.8rem; line-height: 1.45; margin-bottom: 8px; }
    .wagoll { background: #f8fafc; border: 1px solid #cbd5e1; padding: 10px 13px; border-radius: 5px; font-size: 0.86rem; line-height: 1.56; }
    .wagoll p { margin: 0 0 8px 0; }
    .wagoll p:last-child { margin-bottom: 0; }
    .w-label { font-size: 0.74rem; font-weight: 800; text-transform: uppercase; color: #1e3a5f; margin-bottom: 4px; }
    @page { size: A4 portrait; margin: 12mm; }
    @media print { body { padding: 0; background: #fff; max-width: none; } }
  </style>
</head>
<body>
  <div class="banner" data-department-name="The History Department">
    <div style="font-size: 0.75rem; font-weight: 800; text-transform: uppercase; color: #fcd34d; letter-spacing: 0.06em;">
      <span class="school-brand-target">The History Department</span> &bull; The History Revision Hub &bull; Independent Practice Paper (Not Endorsed by AQA)
    </div>
    <h1 style="margin: 4px 0; font-size: 1.35rem;">${esc(mock.seriesLabel)} &mdash; AQA Paper 1A (8145/1A/B)</h1>
    <div style="font-size: 0.86rem; color: #e2e8f0;">Germany, 1890–1945: Democracy and Dictatorship &bull; 40 Marks Total (0 SPaG) &bull; ${esc(mock.subtitle)}</div>
  </div>

  <div class="card">
    <div class="q-head"><span class="q-title">Question 01 &bull; How Does Interpretation B Differ From A?</span><span class="marks">4 Marks (AO4)</span></div>
    <div class="stem">${esc(mock.q1.stem)}</div>
    <div class="ladder"><strong>Level 1 (1–2m):</strong> Simple content difference. <strong>Level 2 (3–4m):</strong> Developed analysis of how B differs from A using explicit content detail from BOTH interpretations (zero provenance credited).</div>
    <div class="wagoll"><div class="w-label">Level 2 Top Model Answer (4 / 4 Marks):</div>${mock.q1.model}</div>
  </div>

  <div class="card">
    <div class="q-head"><span class="q-title">Question 02 &bull; Why Might the Authors Have a Different Interpretation?</span><span class="marks">4 Marks (AO4)</span></div>
    <div class="stem">${esc(mock.q2.stem)}</div>
    <div class="ladder"><strong>Level 1 (1–2m):</strong> Simple provenance remark. <strong>Level 2 (3–4m):</strong> Developed explanation linking author, date, purpose, audience, or hindsight of BOTH interpretations directly to why their views differ.</div>
    <div class="wagoll"><div class="w-label">Level 2 Top Model Answer (4 / 4 Marks):</div>${mock.q2.model}</div>
  </div>

  <div class="card">
    <div class="q-head"><span class="q-title">Question 03 &bull; Which Interpretation Is More Convincing?</span><span class="marks">8 Marks (AO4)</span></div>
    <div class="stem">${esc(mock.q3.stem)}</div>
    <div class="ladder"><strong>Level 1 (1–2m):</strong> Basic judgement with minimal knowledge. <strong>Level 2 (3–4m):</strong> One interpretation evaluated with knowledge. <strong>Level 3 (5–6m):</strong> Both tested against contextual knowledge. <strong>Level 4 (7–8m):</strong> Complex contextual evaluation of BOTH interpretations reaching a sustained judgement on which is more convincing (zero provenance).</div>
    <div class="wagoll"><div class="w-label">Level 4 Grade 9 Model Answer (8 / 8 Marks):</div>${mock.q3.model}</div>
  </div>

  <div class="card">
    <div class="q-head"><span class="q-title">Question 04 &bull; Describe Two Problems / Ways (${esc(mock.q4.tag)})</span><span class="marks">4 Marks (AO1)</span></div>
    <div class="stem">${esc(mock.q4.stem)}</div>
    <div class="ladder"><strong>Marking Rule (2 &times; 2m):</strong> Award 1m for each valid point identified + 1m for accurate supporting factual detail (4/4 total).</div>
    <div class="wagoll">
      <div class="w-label">Point 1 (2 / 2 Marks):</div><p>${esc(mock.q4.f1)}</p>
      <div class="w-label" style="margin-top: 8px;">Point 2 (2 / 2 Marks):</div><p>${esc(mock.q4.f2)}</p>
    </div>
  </div>

  <div class="card">
    <div class="q-head"><span class="q-title">Question 05 &bull; In What Ways Were Lives Affected? (${esc(mock.q5.tag)})</span><span class="marks">8 Marks (AO1/AO2)</span></div>
    <div class="stem">${esc(mock.q5.stem)}</div>
    <div class="ladder"><strong>Level 1 (1–2m):</strong> Basic identification of a change. <strong>Level 2 (3–4m):</strong> Simple explanation of one change. <strong>Level 3 (5–6m):</strong> Developed explanation of multiple changes. <strong>Level 4 (7–8m):</strong> Complex explanation across contrasting groups and changing time periods with precise factual knowledge.</div>
    <div class="wagoll"><div class="w-label">Level 4 Grade 9 Model Answer (8 / 8 Marks):</div>${mock.q5.model}</div>
  </div>

  <div class="card">
    <div class="q-head"><span class="q-title">Question 06 &bull; Two-Bullet Evaluative Essay (${esc(mock.q6.tag)})</span><span class="marks">12 Marks (0 SPaG)</span></div>
    <div class="stem">${esc(mock.q6.stem)} &bull; ${esc(mock.q6.bullets[0])} &bull; ${esc(mock.q6.bullets[1])}</div>
    <div class="ladder"><strong>Level 1 (1–3m):</strong> Basic points on one or both bullets. <strong>Level 2 (4–6m):</strong> Explains one bullet. <strong>Level 3 (7–9m):</strong> Developed analysis of both bullets. <strong>Level 4 (10–12m):</strong> Complex evaluation of BOTH bullets, explicit interaction between them, and a decisive sustained judgement on which was more important (0 SPaG).</div>
    <div class="wagoll"><div class="w-label">Level 4 Grade 9 Model Answer (12 / 12 Marks):</div>${mock.q6.model}</div>
  </div>

  <footer style="text-align: center; font-size: 0.72rem; color: #64748b; border-top: 1px solid #cbd5e1; padding-top: 8px;">
    AQA is a registered trademark of AQA Education. The History Revision Hub is an independent educational publisher and is not affiliated with, endorsed by, or approved by AQA Education.
  </footer>
</body>
</html>`;
}

async function main() {
  console.log('======================================================================');
  console.log('📝 COMPILING 3× 40-MARK AQA PAPER 1A MASTERY EXAM PACK (8145/1A/B)');
  console.log('======================================================================\n');

  fs.mkdirSync(PUB_UNIT_DIR, { recursive: true });
  fs.mkdirSync(ROOT_UNIT_DIR, { recursive: true });
  fs.mkdirSync(MOCK_PDF_DIR, { recursive: true });
  fs.mkdirSync(PUB_PDF_DIR, { recursive: true });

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

  const mergedPaths = [];

  try {
    for (const mock of MOCK_PAPERS) {
      const paperHtml = buildMockQuestionBookletHtml(mock);
      const msHtml = buildMockMarkSchemeHtml(mock);

      const pHtmlPub = path.join(PUB_UNIT_DIR, `${mock.paperId}.html`);
      const pHtmlRoot = path.join(ROOT_UNIT_DIR, `${mock.paperId}.html`);
      const mHtmlPub = path.join(PUB_UNIT_DIR, `${mock.msId}.html`);
      const mHtmlRoot = path.join(ROOT_UNIT_DIR, `${mock.msId}.html`);

      fs.writeFileSync(pHtmlPub, paperHtml, 'utf8');
      fs.writeFileSync(pHtmlRoot, paperHtml, 'utf8');
      fs.writeFileSync(mHtmlPub, msHtml, 'utf8');
      fs.writeFileSync(mHtmlRoot, msHtml, 'utf8');

      const paperPdfPath = path.join(MOCK_PDF_DIR, `${mock.paperId}.pdf`);
      const msPdfPath = path.join(MOCK_PDF_DIR, `${mock.msId}.pdf`);

      const page1 = await browser.newPage();
      await page1.goto(pathToFileURL(pHtmlPub).href, { waitUntil: 'networkidle0' });
      await page1.pdf({ path: paperPdfPath, format: 'A4', printBackground: true, margin: { top: 0, right: 0, bottom: 0, left: 0 } });
      await page1.close();

      const parsedPaper = await pdfParse(fs.readFileSync(paperPdfPath));
      if (parsedPaper.numpages !== 12) {
        throw new Error(`❌ Mock ${mock.num} paper expected 12 pages, got ${parsedPaper.numpages}!`);
      }

      const page2 = await browser.newPage();
      await page2.goto(pathToFileURL(mHtmlPub).href, { waitUntil: 'networkidle0' });
      await page2.evaluateHandle('document.fonts.ready');
      await page2.pdf({ path: msPdfPath, format: 'A4', printBackground: true, preferCSSPageSize: true });
      await page2.close();

      const parsedMs = await pdfParse(fs.readFileSync(msPdfPath));
      console.log(`✅ Mock ${mock.num}: Paper (${parsedPaper.numpages}/12p) + Mark Scheme (${parsedMs.numpages}p) compiled.`);
      mergedPaths.push(paperPdfPath, msPdfPath);
    }
  } finally {
    await browser.close();
  }

  const mergedDoc = await PDFDocument.create();
  for (const pdfFile of mergedPaths) {
    const src = await PDFDocument.load(fs.readFileSync(pdfFile));
    const copied = await mergedDoc.copyPages(src, src.getPageIndices());
    copied.forEach((pg) => mergedDoc.addPage(pg));
  }
  const fullPackPath = path.join(PUB_PDF_DIR, 'aqa_germany_mastery_pack_FULL.pdf');
  fs.writeFileSync(fullPackPath, await mergedDoc.save());

  const parsedFull = await pdfParse(fs.readFileSync(fullPackPath));
  const mb = (fs.statSync(fullPackPath).size / (1024 * 1024)).toFixed(2);
  console.log(`✅ Merged Complete Mastery Exam Pack: ${parsedFull.numpages}p (${mb} MB) -> ${fullPackPath}`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
