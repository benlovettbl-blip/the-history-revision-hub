/**
 * scripts/generate_aqa_conflict_interwar_mastery_pack.cjs
 *
 * Compiles 3 Complete Unseen 44-Mark (40 + 4 SPaG) AQA GCSE (9–1) History Paper 1 Section B Option BB (8145/1B/B)
 * Summative Mock Papers, 3 Paired Teacher Mark Schemes & Level 4 Grade 9 WAGOLLs,
 * and the unified Complete Course Mastery Exam Pack (`public/pdfs/aqa_conflict_interwar_mastery_pack_FULL.pdf`).
 *
 * Strictly calibrated to AQA Paper 1 Section B (8145/1B/B) Tariffs (40 + 4 SPaG = 44 Marks • 60 Mins):
 *  - Q01: Source A supports/opposes/criticises... How do you know? (4m — AO3)
 *  - Q02: How useful are Sources B and C to a historian studying...? (12m — AO3 Content + Provenance + Own Knowledge)
 *  - Q03: Write an account of how [event] became an international crisis. (8m — AO1/AO2 2–3 linked causal phases)
 *  - Q04: "[Statement]." How far do you agree with this statement? (16m + 4 SPaG = 20m — AO1/AO2)
 *
 * Outputs:
 *  - public/pdfs/mocks/aqa_conflict_interwar/aqa_conflict_interwar_mock_{1..3}_paper.pdf (exact 12p each via pdf-parse)
 *  - public/pdfs/mocks/aqa_conflict_interwar/aqa_conflict_interwar_mock_{1..3}_markscheme.pdf
 *  - public/pdfs/aqa_conflict_interwar_mastery_pack_FULL.pdf
 *  - HTML mirrors in public/units/aqa_conflict_interwar/ & units/aqa_conflict_interwar/
 */

const fs = require('fs');
const path = require('path');
const { pathToFileURL } = require('url');
const puppeteer = require('puppeteer');
const pdfParse = require('pdf-parse');
const { PDFDocument } = require('pdf-lib');

const ROOT = path.resolve(__dirname, '..');
const PUB_UNIT_DIR = path.join(ROOT, 'public', 'units', 'aqa_conflict_interwar');
const ROOT_UNIT_DIR = path.join(ROOT, 'units', 'aqa_conflict_interwar');
const MOCK_PDF_DIR = path.join(ROOT, 'public', 'pdfs', 'mocks', 'aqa_conflict_interwar');
const PUB_PDF_DIR = path.join(ROOT, 'public', 'pdfs');
const SCRATCH_PREVIEWS =
  'C:\\Users\\fives\\.gemini\\antigravity\\brain\\5fd903ed-8895-405e-897d-dbb2f9a1bb1b\\scratch\\print_previews';

function esc(s) {
  return String(s || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function getBase64Image(relPath) {
  if (!relPath) return '';
  const clean = String(relPath).replace(/^\//, '');
  const full = path.join(ROOT, 'public', clean);
  if (!fs.existsSync(full)) throw new Error('Missing mock image asset: ' + full);
  const ext = path.extname(full).toLowerCase();
  const mime = ext === '.png' ? 'image/png' : 'image/jpeg';
  return `data:${mime};base64,${fs.readFileSync(full).toString('base64')}`;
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
    paperId: 'aqa_conflict_interwar_mock_1_paper',
    msId: 'aqa_conflict_interwar_mock_1_markscheme',
    seriesLabel: 'Hub Summative Mock Paper 1',
    subtitle: 'Peacemaking (1919), Reactions to Versailles, Manchurian Crisis (1931–33) & Outbreak of WWII',
    sourceA: {
      label: 'Source A',
      title: '“Overweighted” — Punch Cartoon on Woodrow Wilson (26 March 1919)',
      provenance: 'A British cartoon by Leonard Raven-Hill published in Punch magazine on 26 March 1919 during the Paris Peace Conference (Public Domain).',
      image: '/images/aqa_conflict_interwar/l01_src_c_wilson_overweighted_punch_1919.jpg',
      caption: 'President Woodrow Wilson offers an enormous olive branch labelled “League of Nations” to a small dove of peace.',
    },
    sourceB: {
      label: 'Source B',
      title: '“Peace and Future Cannon Fodder” — Daily Herald Cartoon (17 May 1919)',
      provenance: 'A political cartoon by Australian-born artist Will Dyson published in the British socialist newspaper the Daily Herald on 17 May 1919, just after draft terms of the Treaty of Versailles were presented to Germany (Public Domain).',
      image: '/images/aqa_conflict_interwar/l04_src_b_dyson_cannon_fodder_1919.jpg',
      caption: 'Clemenceau (“The Tiger”) walks out of the Paris conference with Lloyd George, Wilson, and Orlando, noticing a weeping child labelled “1940 Class”.',
    },
    sourceC: {
      label: 'Source C',
      title: 'Georges Clemenceau Defends French Security at Versailles (1920)',
      provenance: 'Adapted from a public defence of the Paris settlement written in 1920 by French Prime Minister Georges Clemenceau, responding to British and American critics who argued the Treaty of Versailles was too harsh.',
      quote:
        'Our critics in London and New York sit safely behind seas and oceans, forgetting whose farmland and coalmines were flooded and blown to rubble between 1914 and 1918. France lost nearly one and a half million young men repelling a second German invasion inside fifty years. Stripping Germany of offensive weapons, recovering Alsace-Lorraine, and demanding honest reparations to rebuild our devastated north is not cruelty—it is simple justice and survival.',
    },
    q1: {
      stem: 'Study Source A. Source A criticises Woodrow Wilson’s plans for the League of Nations. How do you know? Explain your answer using Source A and your contextual knowledge.',
      model:
        '<p>Source A criticises Woodrow Wilson’s League of Nations plan as unrealistic and overly burdensome by depicting President Wilson holding an enormous, heavy olive branch labelled “League of Nations” toward a tiny, anxious dove of peace—implying the fragile bird will be crushed rather than helped by the sheer size of his idealistic scheme. From contextual knowledge, by March 1919 many British observers and French Prime Minister Georges Clemenceau doubted Wilson’s Fourteen Points could keep European peace on moral goodwill alone, fearing the new League lacked a standing army and would struggle to enforce collective security in a devastated post-war continent.</p>',
    },
    q2: {
      stem: 'Study Sources B and C. How useful are Sources B and C to a historian studying reactions to the Treaty of Versailles in 1919–1920? Explain your answer using Sources B and C and your contextual knowledge.',
      model:
        '<p>Source B is highly useful for showing immediate left-wing British fears that the Treaty of Versailles would store up revenge and trigger another world war. In content, Will Dyson’s cartoon depicts Clemenceau (“The Tiger”), Lloyd George, Wilson, and Orlando stepping out of Paris while ignoring a naked, weeping child labelled “1940 Class”—capturing the widespread anxiety that humiliating Germany with Article 231 War Guilt, £6.6 billion reparations, and 13% territorial losses would condemn the next generation to fight again. Published on 17 May 1919 in the British socialist <em>Daily Herald</em> just days after the draft treaty was handed to Germany, its provenance gives valuable insight into early British liberal and socialist unease—echoed later by John Maynard Keynes’s December 1919 critique—though as a partisan cartoon its purpose is to attack the Big Four rather than reflect the intense French and British public pressure demanding German punishment.</p><p>Source C provides an essential counterbalance by revealing why French leaders and voters viewed Versailles as justified self-defence rather than excessive revenge. In content, Clemenceau highlights France’s 1.4 million war dead, two German invasions (1870 and 1914), and ruined northern coalmines and farmland—matching contextual knowledge that retreating German troops deliberately flooded French mines and that France’s war debt was crippling. Written in 1920 by Clemenceau himself to answer Anglo-American critics, its provenance is naturally self-justifying and omits how Clemenceau had actually been forced to compromise by dropping an independent Rhineland buffer state; yet that defensive tone makes it priceless evidence of the bitter Allied split between French security fears and growing British guilt.</p><p>Taken together, Sources B and C are exceptionally useful because they capture the exact contemporary clash of 1919–20: Dyson exposes British fears of future war, while Clemenceau explains the raw French trauma that made a softer treaty politically impossible in Paris.</p>',
    },
    q3: {
      tag: 'Part 2.4: The Manchurian Crisis (1931–1933)',
      stem: 'Write an account of how the Japanese invasion of Manchuria (1931–1933) became an international crisis that weakened the League of Nations.',
      model:
        '<p>The crisis began on 18 September 1931 when Japan’s Kwantung Army staged an explosion on the Japanese-owned South Manchurian Railway near Mukden and blamed Chinese troops. Driven by the 1929 Great Depression—which collapsed Japan’s silk exports and fuelled military demands for Manchuria’s coal, iron, and farmland—Japanese forces swiftly overran all of Manchuria and installed a puppet state called Manchukuo in February 1932, directly violating the League Covenant.</p><p>Tension escalated into a damaging international crisis because the League responded with crippling slowness and hesitation. When China appealed to Geneva, Britain and France refused to impose economic sanctions—fearing lost Asian trade during the Depression and unwilling to risk their distant Pacific colonies without United States support. Instead, the League sent Lord Victor Lytton’s five-nation inquiry commission by sea, taking a full twelve months to publish the October 1932 Lytton Report. Although Lytton honestly judged Japan the aggressor and the Assembly voted 42–1 to adopt his report in February 1933, Japan simply ignored the verdict, walked out of the League in March 1933, and pushed deeper into China.</p><p>Consequently, the Manchurian Crisis fatally undermined collective security: it proved to ambitious European dictators Mussolini and Hitler that a permanent League Council member could conquer a weaker neighbour by force without facing sanctions or military resistance.</p>',
    },
    q4: {
      tag: 'Part 3.4: Causes of the Second World War (1933–1939)',
      stem: '“The main reason the Second World War broke out in September 1939 was Hitler’s aggressive foreign policy.” How far do you agree with this statement? Explain your answer.',
      model:
        '<p>Adolf Hitler’s aggressive, expansionist foreign policy was unquestionably the primary driving force behind the outbreak of the Second World War in September 1939. From his 1925 manifesto <em>Mein Kampf</em> onwards, Hitler aimed to destroy the Treaty of Versailles, unite German speakers into <em>Grossdeutschland</em>, crush Communism, and conquer <em>Lebensraum</em> (living space) in Eastern Europe. Between 1933 and 1939 he pursued this timetable relentlessly: leaving the Disarmament Conference (1933), launching open conscription (1935), remilitarising the Rhineland (March 1936), testing Blitzkrieg tactics at Guernica in Spain (1937), annexing Austria in the March 1938 Anschluss, demanding the Sudetenland, and tearing up the Munich Agreement by occupying non-German Prague in March 1939. When German troops crossed Poland’s border on 1 September 1939, it was Hitler’s deliberate decision to wage a war of conquest that triggered British and French declarations of war two days later.</p><p>However, Hitler’s aggression succeeded for six years largely because of British and French Appeasement and the collapse of the League of Nations. The League’s failure to stop Japan in Manchuria (1931–33) and Britain and France’s cynical Hoare-Laval Pact during Italy’s 1935–36 invasion of Abyssinia destroyed collective security and pushed Mussolini into the Rome-Berlin Axis. Thereafter, Anglo-French inaction when 22,000 German troops marched into the Rhineland in March 1936—and Neville Chamberlain’s surrender of Czechoslovakia’s fortified Sudetenland at the September 1938 Munich Conference—convinced Hitler that Western democracies were too weak and war-weary to honour their March 1939 guarantee to Poland.</p><p>Long-term grievances from the 1919 Treaty of Versailles, the 1929 Great Depression, and Stalin’s August 1939 Nazi-Soviet Pact also interacted decisively with Hitler’s ambitions. Versailles gave Hitler propaganda fuel and made many British politicians feel guilty about enforcing its terms, while the Depression wrecked international cooperation and helped bring Hitler to power. Finally, excluded from Munich and distrusting slow Anglo-French talks in summer 1939, Joseph Stalin signed the 23 August 1939 Nazi-Soviet Pact secretly partitioning Poland—removing Hitler’s fear of a two-front war and providing the immediate spark for invasion nine days later.</p><p>Overall, I strongly agree with the statement. While Versailles created grievances, the League’s collapse and Appeasement lowered the barriers to aggression, and the Nazi-Soviet Pact timed the invasion, none of those factors would have produced a European war without Adolf Hitler’s unwavering determination to conquer Eastern Europe by force.</p>',
    },
  },
  {
    num: 2,
    paperId: 'aqa_conflict_interwar_mock_2_paper',
    msId: 'aqa_conflict_interwar_mock_2_markscheme',
    seriesLabel: 'Hub Summative Mock Paper 2',
    subtitle: 'League Membership & Abyssinia (1920–36), Rhineland Gamble (1936) & Why the League Failed',
    sourceA: {
      label: 'Source A',
      title: '“The Gap in the Bridge” — Punch Cartoon on the League (10 December 1919)',
      provenance: 'A British cartoon by Leonard Raven-Hill published in Punch magazine on 10 December 1919 after the US Senate voted against ratifying the Treaty of Versailles (Public Domain).',
      image: '/images/aqa_conflict_interwar/l05_src_b_gap_in_the_bridge_1919.jpg',
      caption: 'The stone arch labelled “League of Nations” stands unfinished because Uncle Sam leans casually against its missing central keystone labelled “USA”.',
    },
    sourceB: {
      label: 'Source B',
      title: 'Emperor Haile Selassie I Addressing the League Assembly in Geneva (30 June 1936)',
      provenance: 'Photograph of Ethiopian Emperor Haile Selassie I speaking to fifty-two nations at the League of Nations Assembly in Geneva on 30 June 1936, after Italy’s conquest of Abyssinia (Public Domain).',
      image: '/images/aqa_conflict_interwar/l08_src_b_haile_selassie_geneva_1936.jpg',
      caption: 'Haile Selassie warned delegates: “God and history will remember your judgement. It is us today. It will be you tomorrow.”',
    },
    sourceC: {
      label: 'Source C',
      title: 'Sir Samuel Hoare Defends the Hoare-Laval Pact (19 December 1935)',
      provenance: 'Adapted from British Foreign Secretary Sir Samuel Hoare’s resignation speech to the House of Commons on 19 December 1935, defending the leaked Anglo-French plan to cede two-thirds of Abyssinia to Italy.',
      quote:
        'I have been terrified at the thought that our country might be dragged into an isolated war with Italy while no other League member moved a single ship or soldier to support us. Without American oil bans, full sanctions could trigger an immediate Mediterranean conflict that leaves Britain weakened while Germany rearms across the North Sea. A negotiated compromise seemed the only realistic way to halt bloodshed and keep Italy away from Hitler.',
    },
    q1: {
      stem: 'Study Source A. Source A suggests the League of Nations was fatally weakened by the absence of the United States. How do you know? Explain your answer using Source A and your contextual knowledge.',
      model:
        '<p>Source A portrays America’s absence as fatal to the League by showing the stone bridge labelled “League of Nations” missing its central keystone marked “USA”, while a relaxed Uncle Sam leans against that keystone smoking a cigar—implying the entire arch built by Belgium, France, Britain, and Italy will collapse without American support. From contextual knowledge, although Woodrow Wilson designed the League Covenant, isolationist US Senators led by Henry Cabot Lodge rejected the Treaty of Versailles in November 1919 and March 1920, depriving Geneva of the world’s strongest economy and making League trade sanctions far easier for aggressors to bypass.</p>',
    },
    q2: {
      stem: 'Study Sources B and C. How useful are Sources B and C to a historian studying why the League of Nations failed during the Abyssinian Crisis (1935–1936)? Explain your answer using Sources B and C and your contextual knowledge.',
      model:
        '<p>Source B is powerfully useful for illustrating both the moral authority of Ethiopia’s appeal and the complete bankruptcy of League collective security by June 1936. Visually, the dignified photograph of Emperor Haile Selassie I standing alone before the crowded Geneva Assembly—coupled with his famous warning “It is us today. It will be you tomorrow”—exposes how a sovereign African League member had been abandoned despite Mussolini’s unprovoked October 1935 invasion and illegal mustard-gas attacks. Taken on 30 June 1936 at the exact moment Italian forces held Addis Ababa and just days before Geneva lifted its weak sanctions in July, its provenance captures an authentic eyewitness turning point, though as a formal diplomatic appeal by a defeated ruler it naturally highlights League betrayal rather than the strategic anxieties of British and French ministers.</p><p>Source C directly supplies that missing Anglo-French strategic perspective, making it highly useful for explaining <em>why</em> Britain and France undermined the League from within. In content, Sir Samuel Hoare openly admits Britain feared fighting an “isolated war” against Mussolini without US oil bans while Nazi Germany rearmed across the North Sea—accurately matching contextual knowledge that London and Paris kept the Suez Canal open, excluded oil from sanctions, and secretly negotiated the December 1935 Hoare-Laval Pact to keep Italy inside the anti-Hitler Stresa Front. Spoken in Parliament on 19 December 1935 during his forced resignation after public outrage over the leaked pact, Hoare’s provenance is clearly self-defensive and tries to present betrayal as realistic statesmanship, yet his candour proves great-power self-interest killed the Covenant.</p><p>Combined, Sources B and C are extraordinarily useful: Haile Selassie’s dignity in Geneva exposes the moral collapse of collective security, while Hoare’s parliamentary defence reveals the exact fear of Hitler and lack of US backing that led Britain and France to sacrifice Ethiopia.</p>',
    },
    q3: {
      tag: 'Part 3.1: Remilitarisation of the Rhineland (March 1936)',
      stem: 'Write an account of how Hitler’s remilitarisation of the Rhineland (March 1936) became an international crisis that shattered the Treaty of Versailles.',
      model:
        '<p>The crisis began on 7 March 1936 when Adolf Hitler ordered 22,000 German troops to march across the Rhine bridges into the Rhineland, directly violating both the 1919 Treaty of Versailles and Germany’s voluntary 1925 Locarno Treaties. Exploiting the distraction of the Abyssinian Crisis and using the newly ratified Franco-Soviet Pact as an excuse that Germany felt “encircled”, Hitler took a huge gamble: his generals later admitted they had orders to retreat immediately if French troops resisted.</p><p>The crisis escalated into a major diplomatic disaster for Europe because Britain and France failed to act. France was paralysed by a domestic election campaign and overestimated German troop numbers, refusing to march without British support. In London, many politicians echoed Lord Lothian’s view that Hitler was merely walking into his “own backyard”, while Britain’s overstretched armed forces were focused on Mussolini in the Mediterranean and the League did nothing beyond passing a hollow condemnation.</p><p>As a direct consequence, Hitler’s bloodless triumph smashed the Versailles security barrier on France’s border, boosted his popularity at home, shattered French alliances with smaller eastern states, and convinced Hitler that Britain and France would never fight to stop his next gambles in Austria and Czechoslovakia.</p>',
    },
    q4: {
      tag: 'Part 2.4: Why the League of Nations Failed in the 1930s',
      stem: '“Structural weaknesses in its membership and organisation were the main reason the League of Nations failed in the 1930s.” How far do you agree with this statement? Explain your answer.',
      model:
        '<p>Structural weaknesses built into the League of Nations from January 1920 played a fundamental role in its 1930s collapse. Because the US Senate rejected Versailles, the League never included the world’s richest economy, while Germany (excluded until 1926, leaving in 1933) and the USSR (excluded until 1934) were absent during key years. Organisationally, the Assembly met only once a year, required unanimous votes for major decisions, and gave permanent Council members veto power—while the League possessed zero standing army. As a result, slow fact-finding missions like the 12-month Lytton Commission in Manchuria (1931–32) left aggressors free to consolidate conquests while US businesses continued selling oil and steel.</p><p>However, structural flaws alone cannot explain why the League had functioned reasonably well during the 1920s—settling the Aaland Islands (1921), Upper Silesia (1921), and Bulgarian (1925) disputes while Fridtjof Nansen and Dame Rachel Crowdy led vital humanitarian commissions—before collapsing suddenly after 1931. The decisive external shock was the October 1929 Great Depression. Collapsing world trade threw millions out of work, led Britain and France to slash defence budgets and reject costly trade sanctions, and fuelled aggressive militarism in Japan (invading Manchuria for coal and farmland) and Nazi Germany (quitting the 1932–34 Disarmament Conference and rearming).</p><p>Even more damagingly, the self-interest of Britain and France—the League’s two leading Council powers—deliberately wrecked collective security when tested by European dictators. During the 1935–36 Abyssinian Crisis, Britain and France already possessed the naval power to close the Suez Canal and ban oil shipments to Italy, yet refused to act for fear of losing Mussolini from the anti-Hitler Stresa Front. By secretly drafting the December 1935 Hoare-Laval Pact to carve up Ethiopia behind Geneva’s back, London and Paris exposed their own hypocrisy, alienated small nations, and drove Mussolini into the 1936 Rome-Berlin Axis.</p><p>Overall, while structural weaknesses were an important underlying handicap from 1920, I only partially agree with the statement. Structural flaws did not stop the League succeeding in the 1920s; it was the deadly combination of the 1929 Great Depression creating ruthless military aggressors AND Britain and France’s self-interested betrayal during Abyssinia that ultimately killed the League as a peacekeeping body by 1936.</p>',
    },
  },
  {
    num: 3,
    paperId: 'aqa_conflict_interwar_mock_3_paper',
    msId: 'aqa_conflict_interwar_mock_3_markscheme',
    seriesLabel: 'Hub Summative Mock Paper 3',
    subtitle: 'Anschluss (1938), Munich & Nazi-Soviet Pact (1938–39), 1923 Ruhr Crisis & Appeasement',
    sourceA: {
      label: 'Source A',
      title: 'Official Austrian Anschluss Plebiscite Ballot Paper (10 April 1938)',
      provenance: 'Official Nazi voting paper issued across Austria on 10 April 1938, four weeks after German troops entered Vienna, asking voters whether they approved reunion with Adolf Hitler’s Reich (Public Domain).',
      image: '/images/aqa_conflict_interwar/l10_src_c_anschluss_ballot_1938.jpg',
      caption: 'The central “Ja” (Yes) circle is printed dramatically larger than the small “Nein” (No) circle off to the right.',
    },
    sourceB: {
      label: 'Source B',
      title: '“Wonder How Long the Honeymoon Will Last?” — Washington Star Cartoon (1939)',
      provenance: 'An American political cartoon by Clifford Berryman published in the Washington Star shortly after the signing of the Nazi-Soviet Pact on 23 August 1939 (Public Domain).',
      image: '/images/aqa_conflict_interwar/l12_src_a_berryman_honeymoon_1939.jpg',
      caption: 'Adolf Hitler and Joseph Stalin walk down the wedding aisle arm-in-arm in bridal attire while observers question how long their unlikely marriage can survive.',
    },
    sourceC: {
      label: 'Source C',
      title: 'Winston Churchill Condemns the Munich Agreement (5 October 1938)',
      provenance: 'Adapted from a speech by Conservative backbench MP Winston Churchill in the House of Commons on 5 October 1938, five days after Neville Chamberlain returned from Munich.',
      quote:
        'We have sustained a total and unmitigated defeat, and France has suffered even more than we have. Without firing a single shot, we have surrendered the mountain fortresses and modern army of democratic Czechoslovakia, leaving Central Europe open to Nazi domination while pushing Soviet Russia away in bitter suspicion. Do not suppose that this is the end: this is only the first sip of a bitter cup that will be proffered to us year by year unless we recover our moral health and martial vigour.',
    },
    q1: {
      stem: 'Study Source A. Source A suggests the April 1938 Anschluss plebiscite was rigged to favour Adolf Hitler. How do you know? Explain your answer using Source A and your contextual knowledge.',
      model:
        '<p>Source A clearly shows the ballot was manipulated to intimidate Austrian voters into approving union because the circle for “Ja” (Yes) is dramatically larger and centred directly beneath Adolf Hitler’s bold oversized name, whereas the “Nein” (No) circle is tiny and pushed awkwardly to the right edge. From contextual knowledge, German forces had already occupied Austria on 12 March 1938 after Hitler bullied Chancellor Kurt Schuschnigg into resigning; by 10 April, Gestapo and SS squads had arrested 70,000 Austrian opponents and barred Jewish citizens while armed Stormtroopers watched polling stations—producing a stage-managed 99.75% “Yes” vote.</p>',
    },
    q2: {
      stem: 'Study Sources B and C. How useful are Sources B and C to a historian studying why diplomacy collapsed into war between October 1938 and September 1939? Explain your answer using Sources B and C and your contextual knowledge.',
      model:
        '<p>Source B is highly useful for showing international shock and cynicism over the sudden August 1939 Nazi-Soviet Pact that triggered war. In content, Clifford Berryman mocks Hitler and Stalin as an absurd bride and groom walking arm-in-arm down the aisle beneath the caption “Wonder How Long the Honeymoon Will Last?”—accurately capturing contextual knowledge that fascism and Communism were mortal ideological enemies who signed the 23 August 1939 Ribbentrop-Molotov Pact purely out of ruthless short-term calculation (buying Stalin time to rearm and freeing Hitler from a two-front war). Published in the <em>Washington Star</em> right after the pact, its neutral American provenance captures contemporary outside scepticism without yet knowing the full secret protocol partitioning Poland—making it accurate at its exact August 1939 date rather than flawed.</p><p>Source C is equally valuable for showing how British anti-Appeasers predicted as early as October 1938 that Munich would lead straight to wider war and alienate Moscow. In content, Winston Churchill warns that surrendering Czechoslovakia’s mountain fortresses and Skoda arms works without Czech or Soviet representation was “only the first sip of a bitter cup” that pushed Stalin away in suspicion—a warning borne out when Hitler seized Prague in March 1939 and Stalin signed the August 1939 pact with Hitler instead of Britain. Spoken in Parliament on 5 October 1938 by Chamberlain’s leading Conservative critic, its provenance is passionately partisan and omits Chamberlain’s genuine military case for buying a year to build Spitfires and radar, yet Churchill’s foresight highlights the exact strategic cost of Munich.</p><p>Together, Sources B and C form a powerful complementary pair: Churchill in October 1938 explains the strategic breakdown of trust after Munich, while Berryman in August 1939 illustrates its shocking consequence—the cynical Hitler-Stalin alliance that unleashed war in Poland.</p>',
    },
    q3: {
      tag: 'Part 1.2–1.3: Versailles & the 1923 Ruhr Crisis',
      stem: 'Write an account of how German opposition to the Treaty of Versailles and the 1923 Ruhr Crisis became an international crisis across Europe.',
      model:
        '<p>The crisis grew directly out of bitter German resentment toward the June 1919 Treaty of Versailles, branded a humiliating <em>Diktat</em> because Germany was excluded from talks, forced to accept Article 231 War Guilt, stripped of 13% of its territory, and billed £6.6 billion in reparations in 1921. Nationalist myths of a “stab in the back” (<em>Dolchstoss</em>) destabilised the young Weimar Republic, while war-damaged France under Raymond Poincaré insisted on full, punctual reparations to pay its own war debts.</p><p>Tension erupted into an acute international crisis in January 1923 when Germany fell behind on timber and coal deliveries and 60,000 French and Belgian troops marched into the industrial Ruhr valley to seize goods by force. The Weimar government ordered passive resistance—paying striking workers by printing trillions of paper marks—which triggered catastrophic hyperinflation where bread cost 200 billion marks by November 1923, wiping out middle-class savings and sparking armed revolts including Hitler’s Munich Putsch.</p><p>Internationally, the Ruhr Crisis shattered Allied unity because Britain condemned France’s harsh occupation as damaging European trade, forcing the United States to step in with the 1924 Dawes Plan loans—leaving European stability dangerously dependent on fragile American credit.</p>',
    },
    q4: {
      tag: 'Part 3.1–3.3: Evaluating Appeasement & Hitler’s Expansion (1935–1939)',
      stem: '“British and French Appeasement was the main reason Adolf Hitler was able to expand Nazi Germany between 1935 and 1939.” How far do you agree with this statement? Explain your answer.',
      model:
        '<p>British and French Appeasement gave Adolf Hitler repeated, bloodless diplomatic openings to dismantle Versailles and expand German power between 1935 and 1939. Driven by horror at First World War casualties, fears of Guernica-style aerial bombing, economic strain after the Great Depression, and suspicion of Soviet Communism, London and Paris yielded step by step: Britain signed the June 1935 Anglo-German Naval Agreement without consulting France, neither ally opposed 22,000 German troops entering the Rhineland in March 1936, both stood by during the March 1938 Anschluss, and Neville Chamberlain handed Czechoslovakia’s fortified Sudetenland to Hitler at Munich in September 1938 without consulting Prague or Moscow. Each concession strengthened Germany’s military position and convinced Hitler the democracies would never fight.</p><p>However, Appeasement was only one side of the equation; Hitler’s own audacious opportunism, military build-up, and fascist alliances actively created every single crisis. Between 1935 and 1938 Hitler reintroduced conscription, built the Luftwaffe, won 90% legally in the 1935 Saar Plebiscite, forged the 1936 Rome-Berlin Axis and Anti-Comintern Pact, tested modern warfare in Spain, and used Austrian and Sudeten Nazi agitators like Konrad Henlein to manufacture crises from inside neighbouring states. Crucially, when Hitler broke his Munich pledge by occupying non-German Prague in March 1939, he acted regardless of Western protests—forcing Chamberlain to abandon Appeasement and guarantee Poland.</p><p>Furthermore, the prior collapse of the League of Nations, American isolationism, and mutual Western-Soviet distrust left Britain and France with few strong alternatives before 1939. With the USA locked in Neutrality Acts, Dominions reluctant to fight a European war in 1938, and British radar and Spitfire factories still incomplete, defenders of Chamberlain argue Munich bought Britain a vital twelve months to rearm—even though excluding the USSR from Munich fatally pushed Stalin toward the August 1939 Nazi-Soviet Pact.</p><p>Overall, I partly agree with the statement. While Hitler’s relentless opportunism and rearmament drove the expansion, British and French Appeasement was the decisive enabler between 1935 and 1938—especially at the Rhineland in 1936 when Hitler’s army was still weak enough to stop—allowing Germany to absorb Austria and Czechoslovakia’s arms works before war finally began in 1939.</p>',
    },
  },
];

function buildMockQuestionBookletHtml(mock) {
  const renderRuledLines = (n) => Array(n).fill('<div class="ruled-line"></div>').join('');

  const srcAB64 = getBase64Image(mock.sourceA.image);
  const srcBB64 = getBase64Image(mock.sourceB.image);

  const renderInteriorPage = (pageNum, innerHtml, turnOver) => `
    <div class="page" id="page-${pageNum}">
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
  <title>${esc(mock.seriesLabel)}: Conflict and Tension, 1918–1939 (AQA 8145/1B/B) | The History Revision Hub</title>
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
    .src-box { border: 1.5px solid #000000; padding: 7px 10px; margin-bottom: 8px; background: #fafafa; }
    .src-head { font-size: 9.2pt; font-weight: 700; border-bottom: 1px solid #000; padding-bottom: 3px; margin-bottom: 4px; text-transform: uppercase; }
    .src-prov { font-size: 8.0pt; font-style: italic; margin-bottom: 5px; color: #111; line-height: 1.25; }
    .src-img-wrap { height: 54mm; background: #ffffff; border: 1px solid #000; display: flex; align-items: center; justify-content: center; overflow: hidden; padding: 3px; }
    .src-img-wrap img { max-width: 100%; max-height: 100%; object-fit: contain; filter: grayscale(100%) contrast(1.12); }
    .src-cap { font-size: 7.8pt; color: #222; margin-top: 3px; line-height: 1.22; }
    .src-body { font-family: Georgia, serif; font-size: 9.4pt; line-height: 1.42; }
    .total-box { border: 1.5px solid #000; padding: 3px 10px; font-weight: 700; font-size: 9.5pt; align-self: flex-end; margin-top: 6px; }
    @page { size: A4 portrait; margin: 0; }
    @media print { body { background: #fff; } }
  </style>
</head>
<body>
  <!-- PAGE 1: AUTHENTIC EXAM COVER -->
  <div class="page" id="page-1">
    <div style="padding: 14mm 16mm; height: 100%; display: flex; flex-direction: column; justify-content: space-between;">
      <div>
        <div data-department-name="The History Department" style="display: flex; justify-content: space-between; align-items: center; border-bottom: 3px solid #000; padding-bottom: 6px; margin-bottom: 12px;">
          <div style="font-size: 10.5pt; font-weight: 700;"><span class="school-brand-target">The History Department</span> &bull; THE HISTORY REVISION HUB</div>
          <div style="font-size: 10pt; font-weight: 700; border: 1.5px solid #000; padding: 2px 8px;">8145/1B/B</div>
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
          <h1 style="font-size: 19pt; margin: 6px 0 4px 0;">Paper 1 Section B: Wider World Depth Study</h1>
          <div style="font-size: 12.5pt; font-weight: 700; margin-bottom: 6px;">Option BB: Conflict and tension: the inter-war years, 1918–1939</div>
          <div style="font-size: 9.2pt; color: #222;">Focus: ${esc(mock.subtitle)}</div>
          <div style="margin-top: 12px; display: flex; justify-content: space-between; border-top: 1.5px solid #000; padding-top: 8px; font-size: 10.5pt; font-weight: 700;">
            <span>Time allowed: 1 hour (60 minutes)</span>
            <span>Total marks: 40 + 4 SPaG = 44 marks</span>
          </div>
        </div>

        <div style="border: 1.2px solid #000; padding: 10px 14px; margin-bottom: 12px; font-size: 9.5pt; line-height: 1.48;">
          <div style="font-weight: 700; margin-bottom: 4px; text-transform: uppercase;">Instructions</div>
          <ul style="margin: 0; padding-left: 18px;">
            <li>Use black ink or black ball-point pen.</li>
            <li>Answer <strong>ALL FOUR questions</strong> (Questions 01 to 04).</li>
            <li>Study <strong>Sources A, B and C</strong> printed on Page 2 carefully before answering Questions 01 and 02.</li>
            <li>Write your answers in the spaces provided in this booklet.</li>
          </ul>
        </div>

        <div style="border: 1.2px solid #000; padding: 10px 14px; font-size: 9.5pt; line-height: 1.48;">
          <div style="font-weight: 700; margin-bottom: 4px; text-transform: uppercase;">Information &amp; Mark Allocation</div>
          <table style="width: 100%; border-collapse: collapse; font-size: 9pt; margin-top: 4px;">
            <tr style="background: #f1f5f9;">
              <th style="border: 1px solid #000; padding: 4px 6px; text-align: left;">Question</th>
              <th style="border: 1px solid #000; padding: 4px 6px; text-align: left;">AQA Paper 1B Skill Focus</th>
              <th style="border: 1px solid #000; padding: 4px 6px; text-align: center;">Marks</th>
              <th style="border: 1px solid #000; padding: 4px 6px; text-align: center;">Score</th>
            </tr>
            <tr><td style="border: 1px solid #000; padding: 4px 6px;"><strong>01</strong></td><td style="border: 1px solid #000; padding: 4px 6px;">Source A analysis &amp; contextual knowledge (AO3)</td><td style="border: 1px solid #000; padding: 4px 6px; text-align: center;">4</td><td style="border: 1px solid #000; padding: 4px 6px;"></td></tr>
            <tr><td style="border: 1px solid #000; padding: 4px 6px;"><strong>02</strong></td><td style="border: 1px solid #000; padding: 4px 6px;">How useful are Sources B and C? (Content + Provenance + Own Knowledge)</td><td style="border: 1px solid #000; padding: 4px 6px; text-align: center;">12</td><td style="border: 1px solid #000; padding: 4px 6px;"></td></tr>
            <tr><td style="border: 1px solid #000; padding: 4px 6px;"><strong>03</strong></td><td style="border: 1px solid #000; padding: 4px 6px;">Write an account of how an event became an international crisis (AO1/AO2)</td><td style="border: 1px solid #000; padding: 4px 6px; text-align: center;">8</td><td style="border: 1px solid #000; padding: 4px 6px;"></td></tr>
            <tr><td style="border: 1px solid #000; padding: 4px 6px;"><strong>04</strong></td><td style="border: 1px solid #000; padding: 4px 6px;">Extended statement evaluation essay + Spelling, Punctuation &amp; Grammar (SPaG)</td><td style="border: 1px solid #000; padding: 4px 6px; text-align: center;">16 + 4</td><td style="border: 1px solid #000; padding: 4px 6px;"></td></tr>
            <tr style="background: #f1f5f9; font-weight: 700;"><td colspan="2" style="border: 1px solid #000; padding: 4px 6px;">TOTAL FOR PAPER 1 SECTION B (8145/1B/B)</td><td style="border: 1px solid #000; padding: 4px 6px; text-align: center;">44</td><td style="border: 1px solid #000; padding: 4px 6px;"></td></tr>
          </table>
        </div>
      </div>

      <div style="border-top: 1.5px solid #000; padding-top: 8px; display: flex; flex-direction: column; align-items: center; gap: 6px;">
        ${BARCODE_SVG}
        <div style="font-size: 7.4pt; color: #333; text-align: center; line-height: 1.35;">
          <strong>Independent Practice Paper &bull; Not endorsed by AQA.</strong> AQA is a registered trademark of AQA Education. The History Revision Hub (historyrevisionhub.co.uk) is an independent educational publisher and is not affiliated with or approved by AQA Education.
        </div>
      </div>
    </div>
  </div>

  <!-- PAGE 2: SOURCES INSERT (SOURCES A, B & C WITH REAL PRINTED MONOCHROME CARTOONS/PHOTOS) -->
  ${renderInteriorPage(
    2,
    `
    <div class="q-banner"><span>SOURCES INSERT &bull; OPTION BB (8145/1B/B)</span><span>STUDY SOURCES A, B AND C</span></div>
    <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 8px; margin-bottom: 8px;">
      <div class="src-box" style="margin-bottom: 0;">
        <div class="src-head">${esc(mock.sourceA.label)} &bull; ${esc(mock.sourceA.title)}</div>
        <div class="src-prov">${esc(mock.sourceA.provenance)}</div>
        <div class="src-img-wrap"><img src="${srcAB64}" alt="${esc(mock.sourceA.title)}"></div>
        <div class="src-cap">${esc(mock.sourceA.caption)}</div>
      </div>
      <div class="src-box" style="margin-bottom: 0;">
        <div class="src-head">${esc(mock.sourceB.label)} &bull; ${esc(mock.sourceB.title)}</div>
        <div class="src-prov">${esc(mock.sourceB.provenance)}</div>
        <div class="src-img-wrap"><img src="${srcBB64}" alt="${esc(mock.sourceB.title)}"></div>
        <div class="src-cap">${esc(mock.sourceB.caption)}</div>
      </div>
    </div>
    <div class="src-box" style="flex: 1; display: flex; flex-direction: column; justify-content: flex-start;">
      <div class="src-head">${esc(mock.sourceC.label)} &bull; ${esc(mock.sourceC.title)}</div>
      <div class="src-prov">${esc(mock.sourceC.provenance)}</div>
      <div class="src-body">&ldquo;${esc(mock.sourceC.quote)}&rdquo;</div>
    </div>
    <div style="font-size: 8.5pt; font-weight: 700; text-align: center; margin-top: 2px;">
      END OF SOURCES INSERT &bull; TURN TO PAGE 3 FOR QUESTION 01
    </div>`,
    true,
  )}

  <!-- PAGE 3: QUESTION 01 (4 MARKS) -->
  ${renderInteriorPage(
    3,
    `
    <div class="q-banner"><span>QUESTION 01 &bull; SOURCE A ANALYSIS</span><span>4 MARKS &bull; 5 MINUTES</span></div>
    <div class="q-stem"><strong>01</strong> &nbsp;${esc(mock.q1.stem)}</div>
    <div class="q-marks">[4 marks]</div>
    <div class="ruled-wrap">${renderRuledLines(20)}</div>
    <div class="total-box">Mark for Question 01: &nbsp;&nbsp;&nbsp;&nbsp;&nbsp; / 4</div>`,
    true,
  )}

  <!-- PAGE 4: QUESTION 02 PART I (12 MARKS) -->
  ${renderInteriorPage(
    4,
    `
    <div class="q-banner"><span>QUESTION 02 &bull; UTILITY OF SOURCES B AND C</span><span>12 MARKS &bull; 15 MINUTES</span></div>
    <div class="q-stem"><strong>02</strong> &nbsp;${esc(mock.q2.stem)}</div>
    <div class="q-marks">[12 marks]</div>
    <div class="ruled-wrap">${renderRuledLines(21)}</div>`,
    true,
  )}

  <!-- PAGE 5: QUESTION 02 PART II -->
  ${renderInteriorPage(
    5,
    `
    <div class="q-banner"><span>QUESTION 02 (CONTINUED)</span><span>12 MARKS</span></div>
    <div class="ruled-wrap">${renderRuledLines(25)}</div>`,
    true,
  )}

  <!-- PAGE 6: QUESTION 02 PART III -->
  ${renderInteriorPage(
    6,
    `
    <div class="q-banner"><span>QUESTION 02 (CONTINUED)</span><span>12 MARKS</span></div>
    <div class="ruled-wrap">${renderRuledLines(22)}</div>
    <div class="total-box">Mark for Question 02: &nbsp;&nbsp;&nbsp;&nbsp;&nbsp; / 12</div>`,
    true,
  )}

  <!-- PAGE 7: QUESTION 03 PART I (8 MARKS) -->
  ${renderInteriorPage(
    7,
    `
    <div class="q-banner"><span>QUESTION 03 &bull; WRITE AN ACCOUNT</span><span>8 MARKS &bull; 10 MINUTES</span></div>
    <div class="q-stem"><strong>03</strong> &nbsp;${esc(mock.q3.stem)}</div>
    <div class="q-marks">[8 marks]</div>
    <div class="ruled-wrap">${renderRuledLines(21)}</div>`,
    true,
  )}

  <!-- PAGE 8: QUESTION 03 PART II -->
  ${renderInteriorPage(
    8,
    `
    <div class="q-banner"><span>QUESTION 03 (CONTINUED)</span><span>8 MARKS</span></div>
    <div class="ruled-wrap">${renderRuledLines(22)}</div>
    <div class="total-box">Mark for Question 03: &nbsp;&nbsp;&nbsp;&nbsp;&nbsp; / 8</div>`,
    true,
  )}

  <!-- PAGE 9: QUESTION 04 PART I (16 MARKS + 4 SPaG) -->
  ${renderInteriorPage(
    9,
    `
    <div class="q-banner"><span>QUESTION 04 &bull; EXTENDED STATEMENT ESSAY</span><span>16 MARKS + 4 SPaG &bull; 25 MINUTES</span></div>
    <div class="q-stem"><strong>04</strong> &nbsp;${esc(mock.q4.stem)}</div>
    <div class="q-marks">[16 marks] [SPaG: 4 marks]</div>
    <div class="ruled-wrap">${renderRuledLines(20)}</div>`,
    true,
  )}

  <!-- PAGE 10: QUESTION 04 PART II -->
  ${renderInteriorPage(
    10,
    `
    <div class="q-banner"><span>QUESTION 04 (CONTINUED)</span><span>16 MARKS + 4 SPaG</span></div>
    <div class="ruled-wrap">${renderRuledLines(25)}</div>`,
    true,
  )}

  <!-- PAGE 11: QUESTION 04 PART III -->
  ${renderInteriorPage(
    11,
    `
    <div class="q-banner"><span>QUESTION 04 (CONTINUED)</span><span>16 MARKS + 4 SPaG</span></div>
    <div class="ruled-wrap">${renderRuledLines(22)}</div>
    <div class="total-box">Mark for Question 04: &nbsp;&nbsp;&nbsp;&nbsp; / 16 &nbsp;+&nbsp; &nbsp;&nbsp;&nbsp; / 4 SPaG</div>`,
    true,
  )}

  <!-- PAGE 12: EXTRA SPACE & PROOFREADING CHECKLIST -->
  ${renderInteriorPage(
    12,
    `
    <div class="q-banner"><span>EXTRA SPACE &amp; END OF QUESTIONS</span><span>TOTAL FOR SECTION B = 40 + 4 SPaG = 44 MARKS</span></div>
    <div class="ruled-wrap" style="flex: 0 0 auto; margin-bottom: 12px;">${renderRuledLines(14)}</div>
    <div style="border: 1.5px solid #000; padding: 11px 14px; font-size: 9.2pt; line-height: 1.5; margin-top: auto;">
      <div style="font-weight: 700; text-transform: uppercase; margin-bottom: 5px;">Final 5-Minute AQA Paper 1B Proofreading &amp; SPaG Checklist</div>
      <div>&#9633; <strong>Q01 (4m):</strong> Did I decode specific visual/textual details in Source A AND connect them to my own contextual knowledge?</div>
      <div>&#9633; <strong>Q02 (12m):</strong> Did I evaluate Content + Provenance + Own Knowledge for BOTH Source B and Source C without criticising them for later events?</div>
      <div>&#9633; <strong>Q03 (8m):</strong> Did I trace 2–3 logically sequenced causal phases showing how the event escalated into a wider international crisis?</div>
      <div>&#9633; <strong>Q04 (16m + 4 SPaG):</strong> Did I evaluate the named factor alongside alternative factor(s), explain how they interacted, sustain a clear judgement, and spell specialist terms (<em>Versailles, Anschluss, Appeasement, Manchuria, Abyssinia, Lebensraum</em>) accurately?</div>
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
  <title>${esc(mock.seriesLabel)} Mark Scheme &amp; Level 4 WAGOLLs — AQA 8145/1B/B</title>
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
      <span class="school-brand-target">The History Department</span> &bull; The History Revision Hub &bull; Independent Practice Paper &bull; Not endorsed by AQA
    </div>
    <h1 style="margin: 4px 0; font-size: 1.35rem;">${esc(mock.seriesLabel)} &mdash; AQA Paper 1B (8145/1B/B)</h1>
    <div style="font-size: 0.86rem; color: #e2e8f0;">Conflict and Tension: The Inter-War Years, 1918–1939 &bull; 40 + 4 SPaG = 44 Marks Total &bull; ${esc(mock.subtitle)}</div>
  </div>

  <div class="card">
    <div class="q-head"><span class="q-title">Question 01 &bull; Source A Analysis (${esc(mock.sourceA.title)})</span><span class="marks">4 Marks (AO3)</span></div>
    <div class="stem">${esc(mock.q1.stem)}</div>
    <div class="ladder"><strong>Level 1 (1–2m):</strong> Simple analysis identifying a basic source detail or general inference. <strong>Level 2 (3–4m):</strong> Developed analysis linking specific visual/textual details from Source A directly to accurate contextual knowledge or provenance.</div>
    <div class="wagoll"><div class="w-label">Level 2 Top Model Answer (4 / 4 Marks):</div>${mock.q1.model}</div>
  </div>

  <div class="card">
    <div class="q-head"><span class="q-title">Question 02 &bull; How Useful Are Sources B and C?</span><span class="marks">12 Marks (AO3)</span></div>
    <div class="stem">${esc(mock.q2.stem)}</div>
    <div class="ladder"><strong>Level 1 (1–3m):</strong> Basic comment or paraphrase on one or both sources. <strong>Level 2 (4–6m):</strong> Simple analysis of content/provenance of one or both sources. <strong>Level 3 (7–9m):</strong> Developed evaluation of content, provenance, and own knowledge on BOTH sources. <strong>Level 4 (10–12m):</strong> Complex evaluation of BOTH Sources B and C (Content + Provenance + Own Knowledge) reaching a sustained comparative utility judgement—never penalising a source anachronistically for events after its date.</div>
    <div class="wagoll"><div class="w-label">Level 4 Grade 9 Model Answer (12 / 12 Marks):</div>${mock.q2.model}</div>
  </div>

  <div class="card">
    <div class="q-head"><span class="q-title">Question 03 &bull; Write an Account (${esc(mock.q3.tag)})</span><span class="marks">8 Marks (AO1/AO2)</span></div>
    <div class="stem">${esc(mock.q3.stem)}</div>
    <div class="ladder"><strong>Level 1 (1–2m):</strong> Basic outline of isolated facts. <strong>Level 2 (3–4m):</strong> Simple sequenced narrative of the event. <strong>Level 3 (5–6m):</strong> Developed causal explanation linking events to rising tension. <strong>Level 4 (7–8m):</strong> Complex, logically sequenced causal analysis across 2–3 phases explicitly showing how and why the event escalated into a wider international crisis.</div>
    <div class="wagoll"><div class="w-label">Level 4 Grade 9 Model Answer (8 / 8 Marks):</div>${mock.q3.model}</div>
  </div>

  <div class="card">
    <div class="q-head"><span class="q-title">Question 04 &bull; Statement Evaluation Essay (${esc(mock.q4.tag)})</span><span class="marks">16 Marks + 4 SPaG</span></div>
    <div class="stem">${esc(mock.q4.stem)}</div>
    <div class="ladder"><strong>Level 1 (1–4m):</strong> Basic points on the topic with limited focus. <strong>Level 2 (5–8m):</strong> Explains one factor clearly. <strong>Level 3 (9–12m):</strong> Developed explanation of named factor plus at least one other factor. <strong>Level 4 (13–16m):</strong> Complex evaluation of the named factor and alternative factor(s) in depth, explicit interaction links between factors, and a sustained overall judgement.<br><strong>SPaG (0–4 Marks):</strong> Threshold (1m): reasonable accuracy; Intermediate (2–3m): considerable accuracy &amp; good range of terms; <strong>High Performance (4m): consistent spelling, punctuation, grammar, and effective specialist diplomatic terminology throughout.</strong></div>
    <div class="wagoll"><div class="w-label">Level 4 Grade 9 Model Answer (16 / 16 + 4 / 4 SPaG Marks):</div>${mock.q4.model}</div>
  </div>

  <footer style="text-align: center; font-size: 0.72rem; color: #64748b; border-top: 1px solid #cbd5e1; padding-top: 8px;">
    <strong>Independent Practice Paper &bull; Not endorsed by AQA.</strong> AQA is a registered trademark of AQA Education. The History Revision Hub is an independent educational publisher and is not affiliated with, endorsed by, or approved by AQA Education.
  </footer>
</body>
</html>`;
}

async function main() {
  console.log('======================================================================');
  console.log('📝 COMPILING 3× 44-MARK AQA PAPER 1B MASTERY EXAM PACK (8145/1B/B)');
  console.log('======================================================================\n');

  fs.mkdirSync(PUB_UNIT_DIR, { recursive: true });
  fs.mkdirSync(ROOT_UNIT_DIR, { recursive: true });
  fs.mkdirSync(MOCK_PDF_DIR, { recursive: true });
  fs.mkdirSync(PUB_PDF_DIR, { recursive: true });
  fs.mkdirSync(SCRATCH_PREVIEWS, { recursive: true });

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

      if (mock.num === 1) {
        await page1.setViewport({ width: 1122, height: 1587, deviceScaleFactor: 2 });
        for (const pNum of [1, 2]) {
          const el = await page1.$('#page-' + pNum);
          if (el) {
            await el.screenshot({
              path: path.join(SCRATCH_PREVIEWS, `aqa_conflict_interwar_mock1_p${String(pNum).padStart(2, '0')}.png`),
            });
          }
        }
      }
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
  const fullPackPath = path.join(PUB_PDF_DIR, 'aqa_conflict_interwar_mastery_pack_FULL.pdf');
  fs.writeFileSync(fullPackPath, await mergedDoc.save());

  const parsedFull = await pdfParse(fs.readFileSync(fullPackPath));
  const mb = (fs.statSync(fullPackPath).size / (1024 * 1024)).toFixed(2);
  console.log(`✅ Merged Complete Mastery Exam Pack: ${parsedFull.numpages}p (${mb} MB) -> ${fullPackPath}`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
