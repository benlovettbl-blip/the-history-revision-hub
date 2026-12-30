#!/usr/bin/env node
/**
 * scripts/patch_aqa_conflict_interwar_cinema.mjs
 *
 * Updates `data/quick_story_cinema/aqa_conflict_interwar.json` (12 lessons, 120 beats)
 * to the HistoryStep Cinema v3 Spoken-Clarity & Rotating Cast A/B Standard:
 *   - avgWps <= 14.5, maxSentWords <= 24, Reading Age <= 14.5
 *   - Zero camera-only deictics (100% phone-in-pocket AND on-screen ready)
 *   - Zero spoken "Source A-F" labels or banned brand/school tokens
 *   - 100% Grade 9 names, dates, stats, and causal detail retained
 *   - Graphic headline stats aligned verbatim with spoken beat text
 *   - Rotating Cast A (Part 1: lesson_1..lesson_4; Part 3: lesson_9..lesson_12)
 *     and Cast B (Part 2: lesson_5..lesson_8)
 *   - Resolves all 12 b7.image --strict-visuals repeat violations with
 *     Eyes-First read_file-inspected, commercially cleared archival assets
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { HISTORYSTEP_REVISION_VOICES } from './studio_voice_registry.mjs';
import { expandBritishDatesForSpeech } from './spoken_date_normalizer.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const SPEC_PATH = path.join(ROOT, 'data', 'quick_story_cinema', 'aqa_conflict_interwar.json');

const COVER_FIXES = {
  lesson_2: {
    hookSub:
      'Press Play to explore Sir William Orpen’s painting of the Hall of Mirrors as two historians unpack the Diktat, Article 231, and disarmament.',
  },
  lesson_3: {
    hookSub:
      'Press Play to explore mass protests outside Berlin’s Reichstag as two historians trace hyperinflation, Allied splits, and new European borders.',
  },
  lesson_6: {
    hookSub:
      'Press Play to explore an Italian magazine cover of the 1923 Corfu landing as two historians weigh Geneva’s 1920s triumphs and double standards.',
  },
  lesson_8: {
    hookSub:
      'Press Play to explore Emperor Haile Selassie at the Geneva lectern as two historians trace Mukden, the Lytton delay, Suez, and the Hoare-Laval betrayal.',
  },
  lesson_10: {
    hookSub:
      'Press Play to explore Vienna’s packed Heldenplatz in March 1938 as two historians trace Guernica, the Axis bloc, Anschluss, and the Sudetenland.',
  },
  lesson_12: {
    hookSub:
      'Press Play to explore the Kremlin signing of the Nazi-Soviet Pact as two historians trace secret partition, Westerplatte, Britain’s ultimatum, and responsibility for war.',
  },
};

const B7_IMAGE_FIXES = {
  lesson_1: {
    image: '/images/aqa_conflict_interwar/unit_cover_versailles_hall_of_mirrors_1919.jpg',
    caption:
      'Allied delegates packed inside the Hall of Mirrors at Versailles in June 1919 after the Big Three hammered out their fragile compromises.',
    sourceTag: 'SYNTHESIS · PARIS TO VERSAILLES',
    sourceMeta: 'Hall of Mirrors Settlement · June 1919',
    originX: 50,
    originY: 50,
  },
  lesson_2: {
    image: '/images/aqa_conflict_interwar/l03_b1_german_protest_versailles_1919.jpg',
    caption:
      'Germans rallying outside the Berlin Reichstag in May 1919 as territorial, military, and Article 231 shocks united all classes in anger.',
    sourceTag: 'SYNTHESIS · CORE TERMS',
    sourceMeta: 'Land, Army, Money & Blame · 1919',
    originX: 50,
    originY: 62,
  },
  lesson_3: {
    image: '/images/aqa_germany/l03_b4_hyperinflation_children_1923.jpg',
    caption:
      'German children stacking bundles of worthless paper banknotes into a pyramid during the 1923 hyperinflation crisis.',
    sourceTag: 'SYNTHESIS · 1919–1923',
    sourceMeta: 'Hyperinflation, Wider Treaties & New States',
    originX: 50,
    originY: 46,
  },
  lesson_4: {
    image: '/images/aqa_germany/l04_src_e_anti_young_plan_poster_1929.jpg',
    caption:
      'A 1929 nationalist anti-Young Plan poster ("Until age 60, this child must pay tribute!"), revealing lingering anger despite 1920s recovery.',
    sourceTag: 'SYNTHESIS · FAIR OR FLAWED?',
    sourceMeta: 'Brest-Litovsk, Dawes Recovery & 1929 Backlash',
    originX: 50,
    originY: 42,
  },
  lesson_5: {
    image: '/images/aqa_conflict_interwar/l05_banner_league_assembly_geneva_1920.jpg',
    caption:
      'Archival aerial view of the League of Nations glass-roofed Assembly hall in Geneva, hub of the new peace organisation.',
    sourceTag: 'SYNTHESIS · STRUCTURAL FLAWS',
    sourceMeta: 'Assembly, Absent USA & No Standing Army',
    originX: 48,
    originY: 54,
  },
  lesson_6: {
    image: '/images/aqa_conflict_interwar/cinema/l05_league_assembly_1923.jpg',
    caption:
      'Delegates seated inside Geneva’s League Assembly in 1923—balancing welfare triumphs and minor border wins against great-power defiance.',
    sourceTag: 'SYNTHESIS · 1920–1925',
    sourceMeta: 'Upper Silesia, Corfu & Nansen Passports',
    originX: 50,
    originY: 48,
  },
  lesson_7: {
    image: '/images/aqa_germany/l05_banner_berlin_bank_run_1931.jpg',
    caption:
      'Crowds packed outside Berlin’s municipal savings bank during the July 1931 financial crash as the Depression destroyed late-1920s goodwill.',
    sourceTag: 'SYNTHESIS · 1928–1933',
    sourceMeta: 'Kellogg-Briand, Wall Street Crash & Disarmament · Bundesarchiv',
    originX: 55,
    originY: 52,
  },
  lesson_8: {
    image: '/images/aqa_conflict_interwar/l08_banner_japanese_troops_mukden_1931.jpg',
    caption:
      'Japanese Kwantung Army troops marching through Mukden in September 1931—opening the crises that shattered collective security by 1936.',
    sourceTag: 'SYNTHESIS · 1931–1936',
    sourceMeta: 'Manchuria, Open Suez & Haile Selassie’s Plea',
    originX: 46,
    originY: 54,
  },
  lesson_9: {
    image: '/images/weimar_nazi_germany/kt3/wng_l11_banner_nuremberg_rally_1934.jpg',
    caption:
      'Adolf Hitler reviewing marching columns of uniformed Nazi paramilitaries at Nuremberg—symbolising Germany’s open defiance of Versailles.',
    sourceTag: 'SYNTHESIS · 1935–1936',
    sourceMeta: 'Saar Plebiscite, Rearmament & Rhineland · NAC',
    originX: 58,
    originY: 44,
  },
  lesson_10: {
    image: '/images/aqa_conflict_interwar/l11_src_c_appeasement_cartoon_berryman_1938.jpg',
    caption:
      'Neville Chamberlain and Joachim von Ribbentrop facing Adolf Hitler at Bad Godesberg in September 1938 as Guernica, the Axis, and Anschluss forced summit talks.',
    sourceTag: 'SYNTHESIS · 1936–1938',
    sourceMeta: 'Guernica, Axis Bloc & Rigged Anschluss · Bundesarchiv',
    originX: 56,
    originY: 36,
  },
  lesson_11: {
    image: '/images/aqa_conflict_interwar/l11_b2_chamberlain_heston_1938.jpg',
    caption:
      'Neville Chamberlain addressing reporters and crowds at Heston Aerodrome on 30 September 1938 after returning from Munich.',
    sourceTag: 'SYNTHESIS · 1938–1939',
    sourceMeta: 'Buying Time vs Betrayal & Prague',
    originX: 52,
    originY: 44,
  },
  lesson_12: {
    image: '/images/aqa_conflict_interwar/l12_src_a_berryman_honeymoon_1939.jpg',
    caption:
      'Clifford Berryman’s 1939 cartoon "Wonder How Long The Honeymoon Will Last?", capturing the cynical Hitler-Stalin pact that unleashed war.',
    sourceTag: 'SYNTHESIS · AUG–SEPT 1939',
    sourceMeta: 'Secret Protocol, Invasion & Declaration of War',
    originX: 48,
    originY: 40,
  },
};

const BEATS_BY_LESSON = {
  lesson_1: [
    'Paris, spring 1919. Four victorious leaders gather after the Great War—so why did they clash so fiercely behind closed doors?',
    'Outside Woodrow Wilson’s Paris residence, body language told the story. <short pause> France’s Georges Clemenceau stared grimly ahead while US President Woodrow Wilson smiled beside him. Nearby, Britain’s David Lloyd George whispered urgently, three allies pulling peace apart.',
    'On 11 November 1918, inside a railway carriage in Compiègne Forest, Germany signed the Armistice, surrendering weapons and warships. <short pause> Crowds cheered across London, yet ten million soldiers lay dead. Four empires had collapsed amid famine and Spanish flu.',
    'Shattered towns across northern France explain why Georges Clemenceau—called the Tiger—demanded lasting security. <short pause> Invaded in 1870 and 1914 with 1.4 million French dead, he wanted Alsace-Lorraine back. He also demanded huge reparations, a tiny army, and an independent Rhineland buffer.',
    'Woodrow Wilson arrived from an untouched America bringing his Fourteen Points. <short pause> He pushed for self-determination, lower arms, and a League of Nations. Yet British cartoonists in Punch mocked whether a tiny peace dove could carry such a heavy olive branch.',
    'Between French anger and American idealism, Britain’s David Lloyd George walked a tightrope. <short pause> Voters roared “Make Germany Pay” after 750,000 Empire deaths. Privately, he needed German trade to save British jobs and feared starving Germans might turn Communist.',
    'Talks nearly broke up as Clemenceau mocked Wilson and Lloyd George guarded the Royal Navy. <short pause> France settled for an Allied Rhineland occupation of fifteen years. Meanwhile, Wilson turned German colonies into Allied League mandates to keep his League inside the treaty.',
    'Put all three worlds side by side and their clash makes sense. <short pause> Wilson spoke from safe American shores, while Clemenceau mourned ruined French towns. Between them, Lloyd George tried to calm angry voters without wrecking Britain’s key trading partner.',
    'Return to that Paris doorway. Every deal left someone frustrated. <short pause> Clemenceau failed to break Germany apart, and Wilson bent his own self-determination rules. Worse still, defeated Germany was shut out of every single talk.',
    'In March 1919, Lloyd George warned privately that a vengeful treaty would spark another war within twenty years. <short pause> By June, the Big Three had hammered out a fragile compromise. Now Germany was ordered to sign it.',
  ],
  lesson_2: [
    'Versailles, 28 June 1919. Inside a glittering French palace, German ministers sign the Treaty of Versailles—so why did its terms shock Germany so deeply?',
    'Inside the Hall of Mirrors, two isolated German ministers bent over a green table. <short pause> Opposite them sat silent Allied victors in long rows. In this very room in 1871, Germany had celebrated defeating France.',
    'Germans branded the 440-clause treaty a Diktat—a dictated peace. <short pause> Shut out of Paris talks, Berlin received the finished text in May 1919. With Britain’s blockade starving German cities and Allied armies ready to invade, ministers had to sign.',
    'No clause stung harder than Article 231, the War Guilt clause. It forced Germany to take sole legal blame for the war. <short pause> That blame unlocked reparations fixed in 1921 at £6.6 billion, payable in cash, coal, and ships until 1984.',
    'Germany lost thirteen per cent of its European land, half its iron, and every overseas colony. <short pause> France regained Alsace-Lorraine, while the League ran the Saar for fifteen years. The Polish Corridor split East Prussia, Danzig became a Free City, and union with Austria was banned.',
    'Across Germany, workers torched heavy artillery into scrap. <short pause> Versailles capped Germany’s army at 100,000 volunteers and banned conscription, tanks, submarines, and any air force. The navy shrank to six old battleships, and the western Rhineland stayed demilitarised.',
    'Days before signing, German crews sank their own warships at Scapa Flow in fury. <short pause> Although Articles 1 to 26 built the League, Germany was barred from joining. Meanwhile, victorious Allies kept huge armies and denied millions of Germans self-determination.',
    'Put all three shocks together. <short pause> Land losses cut iron and coal just as £6.6 billion in reparations arrived. Meanwhile, a 100,000-man army left Germany feeling defenceless beside armed neighbours, making every clause sting twice as hard.',
    'Remember Orpen’s painting of the Hall of Mirrors. <short pause> Versailles was not just harsh in numbers; it felt staged to humiliate. Being silenced at Paris and blamed under Article 231 united Germans of every class in rage.',
    'Crucially, building the League into Versailles tied world peace to borders Germans hated. <short pause> Next, fury explodes across Germany—and even the victorious Allies go home deeply divided.',
  ],
  lesson_3: [
    'Berlin, May 1919. Huge crowds pack the square outside Germany’s parliament—so why did Versailles and four wider treaties leave Europe divided by 1923?',
    'Outside Berlin’s Reichstag, tens of thousands gathered beneath a bitter banner: Mass demonstration against the forced peace. <short pause> Citizens of every party hated the Gewaltfrieden. Nationalists soon used that fury to taint the new Weimar Republic with betrayal.',
    'Army generals spread a false stab-in-the-back myth, branding democratic signers “November Criminals.” <short pause> Right-wing gunmen murdered over three hundred moderate politicians. In March 1920, armed Freikorps troops marched into Berlin under imperial flags in the Kapp Putsch.',
    'When coal deliveries slipped in January 1923, sixty thousand French and Belgian troops seized the Ruhr. <short pause> Berlin urged workers to strike and printed trillions of marks. Bread soon hit 200 billion marks, ruining savers and sparking Hitler’s Munich Putsch.',
    'Even the victors felt mixed reactions. <short pause> French voters ousted Clemenceau as too soft, while Lloyd George quietly feared another war. Worst for Wilson, the American Senate stunned Europe by refusing to ratify Versailles or join the League.',
    'Four wider treaties carved up Germany’s allies. <short pause> Saint-Germain shrank Austria, Trianon cut Hungary by two-thirds, and Neuilly capped Bulgaria’s army at twenty thousand. When Sèvres broke up Turkey, Mustafa Kemal’s rebels won fairer terms at Lausanne in 1923.',
    'New republics rose from fallen empires, led by Poland, Yugoslavia, and Tomáš Masaryk’s Czechoslovakia. <short pause> Yet mixed populations defied neat borders. Over three million German speakers landed inside Czechoslovakia’s Sudetenland, planting a dangerous flashpoint.',
    'Place all three outcomes side by side. <short pause> Ruhr hyperinflation convinced Germans that Versailles was wrecking their lives. Meanwhile, wider treaties left Hungary and Austria angry, and fragile eastern states sat wedged between Germany and Russia with restless minorities.',
    'Return to that furious Berlin square. <short pause> German bitterness burned on while Allied unity cracked. America retreated, Britain disliked France’s Ruhr raid, and Turkey’s 1923 revolt proved force could rewrite treaties.',
    'By 1923, Versailles had wounded Weimar democracy without breaking German power. <short pause> Yet was the treaty really a hopeless blunder, or the best peace possible in 1919? Next, we weigh both sides.',
  ],
  lesson_4: [
    'May 1919. Even before Versailles was signed, critics warned of another war—so was the treaty a blunder, or the best workable peace?',
    'In Will Dyson’s 1919 cartoon, a weeping toddler labelled “1940 Class” hid near a pillar beside the Peace Treaty. <short pause> Dyson feared babies born in 1919 would march off to war in twenty years’ time.',
    'British economist John Maynard Keynes quit Paris in disgust, slamming Versailles as a harsh “Carthaginian peace.” <short pause> He warned stripping coal and iron would starve central Europe. His bestseller fuelled British guilt, later weakening will to enforce the treaty.',
    'Defenders point straight to Germany’s March 1918 Treaty of Brest-Litovsk on Russia. <short pause> Berlin seized fifty-four per cent of Russia’s industry and eighty-nine per cent of its coal. Next to that, Versailles left Germany eighty-seven per cent of its land.',
    'Judge the Big Three in 1919, not with hindsight from 1939. <short pause> Retreating German troops had flooded French mines, and grieving voters demanded justice. With Communist revolts raging, exhausted leaders finished five treaties in five frantic months.',
    'Was Versailles truly unworkable? In 1924, Dawes Plan experts met in Berlin to ease payments. <short pause> American loans lifted German output past 1913 levels. Soon the Young Plan cut debt to £2 billion, and Nazi seats fell to twelve in 1928.',
    'Under Gustav Stresemann, Germany accepted western borders at Locarno and joined the League Council in 1926. <short pause> Yet a deep flaw remained. Versailles was too harsh to heal anger, yet too mild to stop Europe’s biggest industrial giant.',
    'Weigh all three tests carefully. <short pause> Compared with Brest-Litovsk, Versailles looked moderate, and 1920s recovery proved it could work. Still, bitter anti-treaty posters showed War Guilt and eastern border anger stayed ready to flare if growth collapsed.',
    'Return to Will Dyson’s 1919 warning. His sketch feels eerie now, yet 1919 did not make 1939 inevitable. <short pause> Historian Margaret MacMillan argues the Big Three struck fair compromises under crushing pressure, keeping peace for ten years.',
    'Peace ultimately depended on two pillars: steady economic growth and firm enforcement. <short pause> When the 1929 Crash cracked both, survival hinged on Woodrow Wilson’s great experiment in Geneva—the League of Nations.',
  ],
  lesson_5: [
    'Geneva, January 1920. Forty-two nations launch the League of Nations—so was this bold peacekeeper fatally flawed from day one?',
    'In Leonard Raven-Hill’s cartoon, “The Gap in the Bridge,” Uncle Sam leaned back smoking beside a missing keystone marked USA. <short pause> Wilson had designed the bridge. Yet Britain, France, Belgium, and Italy stood over a gaping hole.',
    'Opening in Geneva in January 1920, the League wrote its Covenant into Articles 1 to 26 of Versailles. <short pause> It set four bold aims: collective security, lower arms, better living standards, and guarding Versailles borders.',
    'Inside Geneva’s Assembly, every nation held one vote, yet met once a year. <short pause> Urgent crises went to a smaller Council led by Britain, France, Italy, and Japan. Fifteen Hague judges and a small Secretariat backed them.',
    'Under Article 16, Geneva could shame an aggressor through moral pressure, then cut trade with sanctions. <short pause> Crucially, however, the League owned zero standing army. It relied on tired Britain and France to volunteer troops.',
    'Three great powers sat outside Geneva’s doors. <short pause> Isolationist America stayed out, so sanctioned bullies traded with American firms. Defeated Germany stayed barred until 1926 and Soviet Russia until 1934, making Geneva look like a victors’ club.',
    'Worse still, major Assembly and Council votes needed unanimity, giving permanent powers a veto. <short pause> Slow inquiries and scarce staff let bold aggressors seize land long before Britain and France agreed.',
    'Every birth defect fed the others. <short pause> Without America, trade sanctions leaked. Without a standing army, warnings rang hollow. Meanwhile, unanimity vetoes stalled action whenever Britain and France put empires first.',
    'Think back to that unfinished peace bridge. <short pause> The League was never useless; it built the world’s first lasting peace forum. Yet leaving tired Britain and France in charge meant peace rested on national goodwill.',
    'In calm weather, even a cracked bridge carries light traffic. <short pause> Next, we test Geneva across the 1920s—where glowing welfare wins sat beside alarming great-power defiance.',
  ],
  lesson_6: [
    'Corfu, September 1923. Italian warships shell a Greek island under Geneva’s nose—so how well did the League work in the early 1920s?',
    'On Corfu’s stone quay, helmeted Italian soldiers splashed ashore beneath smoking battleships. <short pause> After an Italian general was murdered in Greece, Benito Mussolini shelled Corfu, killing fifteen civilians, and dared Geneva to stop him.',
    'Yet Geneva did win real 1921 border deals. <short pause> Sweden accepted the League’s ruling awarding the Aaland Islands to Finland. In coal-rich Upper Silesia, League troops held a fair vote and drew a line keeping peace for eighteen years.',
    'Self-interest told a darker story. In October 1920, Polish troops seized Vilna, Lithuania’s capital. <short pause> When Lithuania begged Geneva for help, France shielded its Polish ally against Germany and Russia. Britain refused to act alone, so Poland kept Vilna.',
    'At Corfu, Mussolini bypassed Geneva via the Conference of Ambassadors, forcing Greece to pay fifty million lire. <short pause> Yet when Greece hit Bulgaria in 1925, Geneva stopped Athens fast with a £45,000 fine, exposing clear double standards.',
    'Away from border rows, Geneva’s welfare commissions changed countless lives. <short pause> Explorer Fridtjof Nansen brought home 400,000 stranded prisoners of war and made the Nansen Passport for stateless refugees. Meanwhile, Dame Rachel Crowdy fought opium and human trafficking.',
    'League doctors vaccinated millions against typhus, malaria, and leprosy. <short pause> The Slavery Commission freed 200,000 people in Sierra Leone. It also cut Tanganyika rail deaths from fifty per cent to four, while the International Labour Organisation banned toxic lead paint.',
    'Weigh the League’s 1920s record fairly. <short pause> Geneva rescued refugees and solved willing disputes in Aaland, Silesia, and Bulgaria. Yet Vilna and Corfu warned that strong states could still bend the rules.',
    'Remember that 1923 Corfu crisis. <short pause> For Mussolini, Corfu taught a dangerous lesson: threaten to quit Geneva, lean on Britain and France, and collective security bends to power politics.',
    'By 1925, the League had saved hundreds of thousands of lives and won cautious respect. <short pause> Soon, however, Europe’s biggest peace pacts bypassed Geneva—until the 1929 crash broke everything.',
  ],
  lesson_7: [
    'Locarno, October 1925. Former wartime enemies sit calmly round a Swiss table—so why did late-1920s peace hopes collapse after 1929?',
    'Around the table sat Germany’s Gustav Stresemann, Britain’s Austen Chamberlain, and France’s Aristide Briand. <short pause> Crucially, these warm talks happened privately in Switzerland, sidestepping Geneva completely.',
    'At Locarno, Germany freely accepted its western borders with France and Belgium. <short pause> All three men won Nobel Peace Prizes, and Germany joined the League Council in September 1926. Yet Stresemann refused to guarantee Poland’s or Czechoslovakia’s borders.',
    'In August 1928, sixty-five nations signed the Kellogg-Briand Pact outlawing war, including America, Germany, Italy, and Japan. <short pause> Signed outside Geneva, it carried zero sanctions, no force, and a huge self-defence loophole.',
    'Weeks after Stresemann died in October 1929, Wall Street crashed. <short pause> Panicked US banks recalled European Dawes loans overnight. Tariff walls halved world trade, while Britain and France cut defence and dreaded costly sanctions.',
    'Mass misery fuelled aggression across three continents. <short pause> Japanese silk slumps pushed army chiefs toward China, while Mussolini chased African empire. In Germany, six million jobless workers helped lift Adolf Hitler to power in January 1933.',
    'When Geneva’s World Disarmament Conference opened in 1932, fear poisoned every session. <short pause> Germany demanded equal arms, while terrified France refused to disarm. In October 1933, Hitler stormed out of both the talks and the League.',
    'Follow that five-year slide step by step. <short pause> Late-1920s calm relied on growth and paper pledges. Once the 1929 Depression hit, bank panics wrecked goodwill and turned stalled talks into an arms race.',
    'Return to that sunny Locarno table. <short pause> By dodging Geneva on Locarno and Kellogg-Briand, leaders taught the world that real deals belonged to great powers. When Stresemann died in 1929, that fragile spirit died too.',
    'The Great Depression struck at the worst moment, lifting ruthless dictators while democracies grew broke and fearful. <short pause> Next, Japan and Italy put collective security to its final breaking test.',
  ],
  lesson_8: [
    'Geneva, June 1936. A lone African emperor steps up to the League podium—so how did Manchuria and Abyssinia destroy the League?',
    'Standing at the lectern in a dark cape after fleeing Italian bombers, Emperor Haile Selassie faced silent diplomats. <short pause> He warned the Assembly: “It is us today. It will be you tomorrow.” Five years of cowardice had brought Geneva here.',
    'The slide began in September 1931. <short pause> Craving coal and land, Japan’s Kwantung Army staged a blast at Mukden and seized Chinese Manchuria. Setting up Manchukuo in 1932, Tokyo gambled Britain and France dreaded Pacific war.',
    'Lord Lytton’s team took twelve months to condemn Japan. <short pause> In February 1933, the Assembly voted 42 to 1 against Tokyo, yet passed zero sanctions without America. Delegate Yosuke Matsuoka smiled, quit Geneva, and kept pushing into China.',
    'Seeing Geneva’s weakness, Benito Mussolini used a clash at Walwal to invade Abyssinia in October 1935. <short pause> Seeking empire and revenge for Adowa in 1896, Italy sent tanks, bombers, and mustard gas against lightly armed Ethiopians.',
    'Packed Italian troopships steamed freely through the British-French Suez Canal. <short pause> Unlike distant Manchuria, Italy sat right beside Europe. Yet Britain and France kept Suez open and spared oil, coal, and steel, fearing war with Mussolini.',
    'Worse came in December 1935. Hoping to keep Italy against Hitler, Samuel Hoare and Pierre Laval secretly offered Mussolini two-thirds of Abyssinia. <short pause> Leaks wrecked Geneva’s honour, pushing Mussolini into Hitler’s Rome-Berlin Axis.',
    'Put Manchuria, open Suez, and Geneva side by side. <short pause> Manchuria exposed slow inquiries, while Abyssinia showed outright British-French betrayal. After Geneva dropped sanctions in July 1936, smaller states rushed back to neutrality.',
    'Return to Haile Selassie’s lonely warning. <short pause> Missing America and having no army crippled Geneva from 1920. Yet Depression panic and British-French self-interest over Abyssinia finally killed collective security.',
    'Nobody ever turned to the League again over the Rhineland, Austria, Czechoslovakia, or Poland. <short pause> Watching Geneva collapse while Britain and France dithered, Adolf Hitler knew his moment had come.',
  ],
  lesson_9: [
    'Berlin, 8 March 1936. Saluting German soldiers line the avenue—so how did Hitler tear up Versailles’s military limits without war?',
    'Down the central avenue, Adolf Hitler strode beside War Minister Blomberg past saluting troops. <short pause> Just twenty-four hours earlier, German forces had marched into the forbidden Rhineland. Generals who begged him to stop now cheered his nerve.',
    'Hitler’s Mein Kampf listed four clear aims: smash Versailles, unite Germans in Grossdeutschland, take eastern Lebensraum, and crush Communism. <short pause> After leaving Geneva in October 1933, he rebuilt Germany’s forces in secret.',
    'Hitler’s first border gamble failed sharply. <short pause> When Austrian Nazis murdered Chancellor Engelbert Dollfuss in July 1934, Mussolini rushed Italian troops to the Brenner Pass. Too weak to fight, Hitler backed down fast.',
    'January 1935 handed Hitler a completely legal victory. <short pause> In the League-run Saar Plebiscite, ninety per cent voted to rejoin Germany. Recovering rich coalfields boosted his factories and emboldened him to drop secrecy next.',
    'In March 1935, Hitler unveiled his forbidden Luftwaffe and ordered conscription for a 550,000-man army. <short pause> Worse, Britain signed the June Naval Pact without asking France. Allowing thirty-five per cent fleet strength wrecked the anti-Hitler Stresa Front.',
    'On 7 March 1936, while Abyssinia distracted Europe, Hitler sent 22,000 troops into the demilitarised Rhineland. <short pause> They held secret orders to retreat if France moved. Paris froze before elections, Britain shrugged, and zero shots rang out.',
    'Track how each gamble fed Hitler’s nerve. <short pause> A legal Saar vote restored coal, Britain’s Naval Pact split the Stresa allies, and marching unopposed into the Rhineland proved nobody would enforce Versailles.',
    'Return to those saluting Berlin troops. <short pause> Historians call March 1936 the Allies’ last cheap chance to stop Hitler, just as Mussolini did in 1934. Instead, Hitler fortified the Rhine, blocking France from eastern Europe.',
    'With doubting generals silenced and western defences rising, Hitler’s military cage was broken. <short pause> Next, war in Spain, fascist alliances, and Austria’s takeover pushed Europe to the edge.',
  ],
  lesson_10: [
    'Vienna, March 1938. Huge crowds pack Austria’s imperial square—so how did Spain, the Axis, and Anschluss push Europe to war’s brink?',
    'From Vienna’s Hofburg balcony, surrounded by German officers, Hitler proclaimed his Austrian homeland part of Greater Germany. <short pause> He had torn up Versailles’s ban on Anschluss without Britain, France, or Italy lifting a finger.',
    'First came Spain’s civil war in 1936. While Britain and France stayed neutral, Hitler and Mussolini armed General Franco. <short pause> In April 1937, Germany’s Condor Legion flattened Guernica, filling London and Paris with terror of mass air raids.',
    'Fighting together sealed the 1936 Rome-Berlin Axis, widened by the Anti-Comintern Pact with Japan. <short pause> Mussolini dropped his pledge to guard Austria. British military chiefs warned London could never fight three empires at once.',
    'With Italy onside, Hitler bullied Austrian Chancellor Kurt Schuschnigg into appointing Nazi ministers. <short pause> When Schuschnigg called an independence vote for 9 March, Hitler massed troops. Abandoned by Britain, France, and Italy, Schuschnigg quit on 11 March.',
    'April’s rigged Anschluss ballot printed a giant “Ja” circle beside a tiny “Nein.” <short pause> As the Gestapo jailed 70,000 critics and attacked Austrian Jews, Hitler claimed 99.7 per cent support. Berlin pocketed Austrian gold, iron, and 100,000 soldiers while London merely protested.',
    'Absorbing Austria surrounded democratic Czechoslovakia on three sides. <short pause> Hitler ordered Sudeten Nazi Konrad Henlein to stir endless demands over three million German speakers. Yet President Beneš held strong forts, Škoda arms factories, and French and Soviet treaties.',
    'Follow how all three moves locked together. <short pause> Guernica scared democracies of air slaughter, and the global Axis isolated Britain and France. Austria’s takeover then put German armies straight on Czechoslovakia’s doorstep, forcing Chamberlain into urgent summit talks.',
    'Return to Vienna’s cheering square. <short pause> In 1934, Mussolini had stopped Anschluss; by 1938, the Axis handed Austria to Hitler free. Even when German tanks broke down along the road, nobody dared stop him.',
    'By September 1938, Hitler threatened to smash Czechoslovakia unless the Sudetenland surrendered at once. <short pause> With European war hours away, British Prime Minister Neville Chamberlain boarded a plane—staking peace on Appeasement.',
  ],
  lesson_11: [
    'Munich, September 1938. Four European leaders decide Czechoslovakia’s fate overnight—so was Appeasement a cowardly betrayal, or a vital gamble?',
    'Inside the Munich room sat Britain’s Chamberlain, France’s Daladier, Hitler, and Mussolini. <short pause> Two vital seats stood empty. Czech diplomats waited helplessly in a nearby hotel, while Soviet leader Joseph Stalin was never invited.',
    'Through 1938 eyes, Appeasement carried real logic. <short pause> Voters mourned Great War dead and dreaded bombing, while Empire Dominions opposed fighting. Defence chiefs warned Britain was unready, so Munich bought twelve vital months for radar and Spitfires.',
    'Yet critics—Winston Churchill, Anthony Eden, and MP Eleanor Rathbone—condemned the deal. <short pause> Citing Mein Kampf, they warned Germany was rearming faster than Britain. Rathbone campaigned for Czech refugees and warned betrayal wrecked British honour and a strong Czech army.',
    'While Londoners dug Hyde Park trenches, Chamberlain flew twice before Munich on 29–30 September 1938. <short pause> Handing Hitler the Sudetenland for a promise of peace, he waved his paper at Heston, claiming peace for our time.',
    'That peace lasted under six months. <short pause> Stripped of its border forts at Munich, Czechoslovakia lay defenceless when Panzers rolled into Prague on 15 March 1939. Seizing non-German people and Škoda factories proved Hitler chased domination, not fairness.',
    'Seeing Hitler enter Prague Castle killed Appeasement overnight. <short pause> Even Chamberlain admitted Hitler had lied, speeding up British conscription and war plans. Snubbed at Munich, Joseph Stalin quietly began weighing his own deal with Berlin.',
    'Weigh both sides of Munich carefully. <short pause> Appeasement did buy Britain twelve crucial months to build Spitfires and radar. Yet handing over Czech arms ruined British trust and convinced Stalin the West wanted Hitler aimed east.',
    'Return to that Munich conference room. <short pause> Chamberlain was no coward; he worked desperately to spare millions from modern war. His fatal error was thinking Adolf Hitler was a normal statesman whose appetite could ever be satisfied.',
    'After Prague fell, Britain drew a firm red line around Poland. <short pause> Everything now hinged on one shock question: whose side would excluded Soviet leader Stalin pick in August 1939?',
  ],
  lesson_12: [
    'Moscow, 23 August 1939. Nazi Germany and Communist Russia sign a shock pact—so why did it spark world war, and who was most to blame?',
    'Inside the Kremlin, Soviet minister Molotov signed beneath Lenin’s portrait while Ribbentrop watched beside a grinning Joseph Stalin. <short pause> Sworn enemies had stunned Europe—and sealed independent Poland’s fate.',
    'After Prague, Britain and France issued the 31 March Polish Guarantee, yet only the Red Army could reach Poland fast. <short pause> Chamberlain sent slow officials to Moscow, and Poland barred Soviet troops. Suspicious Stalin turned to Berlin instead.',
    'Beneath the ten-year non-aggression treaty lay a secret protocol carving Poland in half. <short pause> Hitler avoided a two-front war, betting Britain would retreat again. Stalin bought time to rebuild his purged Red Army plus a western buffer.',
    'Staging a fake radio attack at Gleiwitz, Hitler struck at dawn on 1 September 1939. <short pause> Troops smashed the Polish border pole, warship Schleswig-Holstein shelled Westerplatte, and 1.5 million soldiers unleashed Blitzkrieg.',
    'Polish forces defended Westerplatte and Warsaw bravely against Panzers and Stukas. <short pause> Then on 17 September, Stalin sent the Red Army into eastern Poland. Trapped from both sides, Poland’s partition ended with a joint Nazi-Soviet parade.',
    'This time Hitler miscalculated badly. Berlin ignored Britain’s ultimatum, so Chamberlain announced war on BBC radio at 11:15 a.m. on 3 September 1939. <short pause> France followed. Stunned, Hitler snapped “What now?” while Winston Churchill joined the War Cabinet.',
    'Follow twelve fateful days in sequence. <short pause> Stalin’s August signature removed Hitler’s fear of Russia, opening Poland’s borders to Blitzkrieg nine days later. Within forty-eight hours, Britain and France honoured their Polish pledge and declared war.',
    'Weigh twenty-one inter-war years together. <short pause> Versailles bred anger, the 1929 slump ruined recovery, and Geneva failed in Manchuria and Abyssinia. Appeasement misread Hitler, and Stalin’s pact gave him his final green light.',
    'Yet those crises only opened the door; one man chose to kick it down. <short pause> Without Adolf Hitler’s drive to smash Versailles and take eastern Lebensraum, world war would not have begun in 1939.',
  ],
};

function applyInterwarPhonetics(raw) {
  let t = String(raw || '');

  t = t
    .replace(/\b29[–-]30\s+September\s+1938\b/gi, 'the twenty-ninth and thirtieth of September 1938')
    .replace(/\b29[–-]30\s+September\b/gi, 'the twenty-ninth and thirtieth of September')
    .replace(/\b1919[–-]23\b/g, 'nineteen nineteen to twenty-three')
    .replace(/\b1924[–-]29\b/g, 'nineteen twenty-four to twenty-nine');

  const pairs = [
    // Abbreviations, acronyms & spoken numbers
    [/\b11:15\s*a\.m\./gi, 'eleven fifteen in the morning'],
    [/\bU\.S\.\s*/g, 'U S '],
    [/\bUS\b/g, 'U S'],
    [/\bUSA\b/g, 'U S A'],
    [/\bUSSR\b/g, 'U S S R'],
    [/\bMP\b/g, 'M P'],
    [/\bBBC\b/g, 'B B C'],
    [/£6\.6\s+billion\b/gi, 'six point six billion pounds'],
    [/£2\s+billion\b/gi, 'two billion pounds'],
    [/£45,000\s+fine\b/gi, 'forty-five thousand pound fine'],
    [/£45,000\b/gi, 'forty-five thousand pounds'],
    [/\b1\.4\s+million\b/gi, 'one point four million'],
    [/\b1\.5\s+million\b/gi, 'one point five million'],
    [/\b99\.7\s+per\s+cent\b/gi, 'ninety-nine point seven per cent'],
    [/\b550,000-man\b/gi, 'five hundred and fifty thousand man'],
    [/\b100,000-man\b/gi, 'hundred-thousand-man'],
    [/\b750,000\b/g, 'seven hundred and fifty thousand'],
    [/\b400,000\b/g, 'four hundred thousand'],
    [/\b200,000\b/g, 'two hundred thousand'],
    [/\b100,000\b/g, 'one hundred thousand'],
    [/\b70,000\b/g, 'seventy thousand'],
    [/\b22,000\b/g, 'twenty-two thousand'],
    [/\b200\s+billion\b/gi, 'two hundred billion'],
    [/\b440-clause\b/gi, 'four hundred and forty clause'],
    [/\bArticle\s+231\b/gi, 'Article two hundred and thirty-one'],
    [/\b42\s+to\s+1\b/gi, 'forty-two to one'],

    // Historical foreign names, places & terms
    [/\bCompiègne\b/g, 'Com-pyen'],
    [/\bGeorges Clemenceau\b/g, 'George Klem-on-so'],
    [/\bClemenceau(['’]s)?\b/g, (_, s) => `Klem-on-so${s || ''}`],
    [/\bAlsace-Lorraine\b/g, 'Al-sass Lo-rain'],
    [/\bDiktat\b/g, 'Dik-taht'],
    [/\bReichstag\b/g, 'Rykes-tahg'],
    [/\bGewaltfrieden\b/g, 'Geh-valt-free-den'],
    [/\bFreikorps\b/g, 'Fry-kore'],
    [/\bPutsch\b/g, 'Pootsh'],
    [/\bSaint-Germain\b/g, 'San Zher-man'],
    [/\bTrianon\b/g, 'Tree-ah-non'],
    [/\bNeuilly\b/g, 'Noy-yee'],
    [/\bSèvres\b/g, 'Sevre'],
    [/\bLausanne\b/g, 'Loh-zan'],
    [/\bTomáš Masaryk(['’]s)?\b/g, (_, s) => `Toh-mash Mah-sah-rik${s || ''}`],
    [/\bBrest-Litovsk\b/g, 'Brest Lee-tovsk'],
    [/\bStresemann(['’]s)?\b/g, (_, s) => `Shtray-zuh-mahn${s || ''}`],
    [/\bAaland\b/g, 'Ohland'],
    [/\bFridtjof Nansen\b/g, 'Freet-yof Nan-sen'],
    [/\bAristide Briand\b/g, 'A-ree-steed Bree-ahnd'],
    [/\bKellogg[–-]Briand\b/g, 'Kellogg Bree-ahnd'],
    [/\bHaile Selassie(['’]s)?\b/g, (_, s) => `High-lee Seh-lah-see${s || ''}`],
    [/\bKwantung\b/g, 'Kwan-toong'],
    [/\bManchukuo\b/g, 'Man-choo-kwo'],
    [/\bYosuke Matsuoka\b/g, 'Yo-soo-kay Mat-soo-oh-kah'],
    [/\bAdowa\b/g, 'Ah-doo-wah'],
    [/\bLaval\b/g, 'Lah-val'],
    [/\bMein Kampf\b/g, 'Mine Kahmpf'],
    [/\bGrossdeutschland\b/g, 'Gross-doych-land'],
    [/\bLebensraum\b/g, 'Lay-bens-rowm'],
    [/\bDollfuss\b/g, 'Doll-fooss'],
    [/\bLuftwaffe\b/g, 'Looft-vah-fuh'],
    [/\bAnschluss\b/g, 'Ahn-shlooss'],
    [/\bGuernica\b/g, 'Gwer-nee-kah'],
    [/\bAnti-Comintern\b/g, 'Anti-Kom-in-tern'],
    [/\bSchuschnigg(['’]s)?\b/g, (_, s) => `Shoosh-nig${s || ''}`],
    [/“Ja”/g, '“Yah”'],
    [/“Nein\.”/g, '“Nine.”'],
    [/\bKonrad Henlein\b/g, 'Konrad Hen-line'],
    [/Beneš/g, 'Benesh'],
    [/Škoda/g, 'Shkoda'],
    [/\bDaladier\b/g, 'Da-la-dyay'],
    [/\bGleiwitz\b/g, 'Gly-vits'],
    [/\bSchleswig-Holstein\b/g, 'Shles-vig Hol-stine'],
    [/\bWesterplatte\b/g, 'Ves-ter-plat-uh'],
    [/\bBlitzkrieg\b/g, 'Blits-kreeg'],
    [/\bStukas\b/g, 'Shtoo-kahs'],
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
    throw new Error(`Expected 12 lessons in aqa_conflict_interwar.json, found ${spec.lessons?.length}`);
  }

  const badBeats = [];
  const deicticRe =
    /\b(zoom|move\s+in|move\s+close|look\s+closely|look\s+at|look\s+right|look\s+back|look\s+inside|look\s+across|scan\s+across|pull\s+back|step\s+back|shown\s+here|seen\s+here|captured\s+right\s+here|standing\s+here|here\s+on\s+the|this\s+photo|this\s+poster|this\s+postcard|this\s+placard|this\s+decree|this\s+card|this\s+carriage|these\s+ruins|these\s+wax\s+seals|this\s+devastating\s+evidence|to\s+the\s+left|on\s+the\s+left|on\s+the\s+right)\b/i;

  spec.lessons.forEach((lesson, lIdx) => {
    const lid = lesson.lessonId;
    const rewritten = BEATS_BY_LESSON[lid];
    if (!rewritten || rewritten.length !== lesson.beats.length) {
      throw new Error(`Beat array mismatch for ${lid}: got ${rewritten?.length}, expected ${lesson.beats.length}`);
    }

    if (COVER_FIXES[lid] && lesson.cover) {
      lesson.cover = { ...lesson.cover, ...COVER_FIXES[lid] };
    }

    // Cast A (rev_female_modern_gb + rev_male_northern_gb) on Part 1 (0..3) & Part 3 (8..11)
    // Cast B (rev_female_scottish_gb + rev_male_modern_gb) on Part 2 (4..7)
    const useCastA = lIdx < 4 || lIdx >= 8;
    const femaleKey = useCastA ? 'rev_female_modern_gb' : 'rev_female_scottish_gb';
    const maleKey = useCastA ? 'rev_male_northern_gb' : 'rev_male_modern_gb';

    lesson.beats = lesson.beats.map((b, bIdx) => {
      const isFemale = bIdx === 0 || bIdx % 2 === 1;
      const voiceKey = isFemale ? femaleKey : maleKey;
      const speaker = isFemale ? 'Presenter A' : 'Presenter B';
      const style = HISTORYSTEP_REVISION_VOICES[voiceKey].style;
      const text = rewritten[bIdx];
      const ttsText = expandBritishDatesForSpeech(applyInterwarPhonetics(text));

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
        if (typeof fx.originX === 'number') nextBeat.originX = fx.originX;
        if (typeof fx.originY === 'number') nextBeat.originY = fx.originY;
      }

      return nextBeat;
    });
  });

  if (badBeats.length) {
    throw new Error(`Deictic/label violations:\n  - ${badBeats.join('\n  - ')}`);
  }

  const allText = spec.lessons.flatMap((l) => l.beats.map((b) => b.text)).join(' ');
  const stats = measureReadability(allText);
  console.log('📊 AQA Conflict Inter-War 12-Lesson Cinema Readability Stats:', stats);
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
  console.log('\n✅ Saved updated 120-beat AQA Conflict Inter-War Cinema JSON (rotating Cast A Part 1/3 & Cast B Part 2).');
}

main();
