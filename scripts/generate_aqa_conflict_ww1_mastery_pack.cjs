/**
 * scripts/generate_aqa_conflict_ww1_mastery_pack.cjs
 *
 * Compiles 3 Complete Unseen 44-Mark (40 + 4 SPaG) AQA GCSE (9–1) History Paper 1 Section B Option BA (8145/1B/A)
 * Summative Mock Papers, 3 Paired Teacher Mark Schemes & Level 4 Grade 9 WAGOLLs,
 * and the unified Complete Course Mastery Exam Pack (`public/pdfs/aqa_conflict_ww1_mastery_pack_FULL.pdf`).
 *
 * Strictly calibrated to AQA Paper 1 Section B (8145/1B/A) Tariffs (40 + 4 SPaG = 44 Marks • 60 Mins):
 *  - Q01: Source A supports/opposes/criticises... How do you know? (4m — AO3)
 *  - Q02: How useful are Sources B and C to a historian studying...? (12m — AO3 Content + Provenance + Own Knowledge)
 *  - Q03: Write an account of how [event] led to crisis/stalemate/defeat. (8m — AO1/AO2 2–3 linked causal phases)
 *  - Q04: "[Statement]." How far do you agree with this statement? (16m + 4 SPaG = 20m — AO1/AO2)
 *
 * Outputs:
 *  - public/pdfs/mocks/aqa_conflict_ww1/aqa_conflict_ww1_mock_{1..3}_paper.pdf (exact 12p each via pdf-parse)
 *  - public/pdfs/mocks/aqa_conflict_ww1/aqa_conflict_ww1_mock_{1..3}_markscheme.pdf
 *  - public/pdfs/aqa_conflict_ww1_mastery_pack_FULL.pdf
 *  - HTML mirrors in public/units/aqa_conflict_ww1/ & units/aqa_conflict_ww1/
 */

const fs = require('fs');
const path = require('path');
const { pathToFileURL } = require('url');
const puppeteer = require('puppeteer');
const pdfParse = require('pdf-parse');
const { PDFDocument } = require('pdf-lib');

const ROOT = path.resolve(__dirname, '..');
const PUB_UNIT_DIR = path.join(ROOT, 'public', 'units', 'aqa_conflict_ww1');
const ROOT_UNIT_DIR = path.join(ROOT, 'units', 'aqa_conflict_ww1');
const MOCK_PDF_DIR = path.join(ROOT, 'public', 'pdfs', 'mocks', 'aqa_conflict_ww1');
const PUB_PDF_DIR = path.join(ROOT, 'public', 'pdfs');
const SCRATCH_PREVIEWS =
  'C:\\Users\\fives\\.gemini\\antigravity\\brain\\8225f17c-28b2-4961-9ed8-3501badd57e4\\scratch\\print_previews';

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
  <div style="font-size: 7pt; font-weight: 700; color: #52525b; letter-spacing: 0.4px; text-align: center;">
    The History Revision Hub &bull; Independent Practice Paper &bull; Not endorsed by AQA
  </div>`;

const MOCK_PAPERS = [
  {
    num: 1,
    paperId: 'aqa_conflict_ww1_mock_1_paper',
    msId: 'aqa_conflict_ww1_mock_1_markscheme',
    seriesLabel: 'Hub Summative Mock Paper 1',
    subtitle: 'Alliance Rivalry (1894–1914), Moroccan & Balkan Crises, Schlieffen Plan Failure & Causes of WWI',
    sourceA: {
      label: 'Source A',
      title: 'Jean-Jacques Henner, “L’Alsace. Elle attend” (“Alsace: She Waits”, 1871)',
      provenance: 'Oil painting by Alsatian-born French artist Jean-Jacques Henner in 1871, immediately after Germany annexed Alsace-Lorraine following the Franco-Prussian War.',
      image: '/images/aqa_conflict_ww1/l01_src_c_alsace_1871.jpg',
      caption: 'An Alsatian woman dressed in black mourning wears a traditional Alsatian bow pinned with a tiny French tricolour cockade under the words “1871 — ELLE ATTEND”.',
    },
    sourceB: {
      label: 'Source B',
      title: 'Leonard Raven-Hill, “The Boiling Point” (Punch, 2 October 1912)',
      provenance: 'Political cartoon by Leonard Raven-Hill published in British satirical magazine Punch on 2 October 1912, on the eve of the First Balkan War.',
      image: '/images/aqa_conflict_ww1/l03_src_b_punch_boiling_point_1912.jpg',
      caption: 'Five European Great Powers desperately sit on a simmering cauldron labelled “Balkan Troubles” as steam erupts underneath.',
    },
    sourceC: {
      label: 'Source C',
      title: 'Sir Edward Grey Explains British Entry Into the War (3 August 1914)',
      provenance: 'Adapted from British Foreign Secretary Sir Edward Grey’s speech to the House of Commons on 3 August 1914, hours after Germany demanded passage through neutral Belgium.',
      quote:
        'If, in a crisis like this, we run away from obligations of honour and interest as regards the Belgian Treaty, I doubt whether whatever material force we might have at the end would be of much value in the face of the respect we should have lost. We have great interests in Belgium’s independence along the Channel coast, and we cannot stand idly by while Europe falls under one military power.',
    },
    q1: {
      stem: 'Study Source A. Source A shows bitter French grief and hostility toward Germany over lost border lands. How do you know? Explain your answer using Source A and your contextual knowledge.',
      model:
        '<p>Source A vividly demonstrates lasting French grief and hostility toward Germany over Alsace-Lorraine because Alsatian artist Jean-Jacques Henner dresses a young Alsatian woman in stark black mourning clothes while pinning a small French tricolour cockade inside her traditional black Alsatian bow beneath the inscription “1871 — ELLE ATTEND” (“She Waits”). From contextual knowledge, France lost iron-rich Alsace-Lorraine after defeat by Prussia in 1871; Bismarck then forged the 1882 Triple Alliance to isolate France, pushing Paris to escape encirclement through the 1894 Franco-Russian Alliance and 1904 Entente Cordiale with Britain.</p>',
    },
    q2: {
      stem: 'Study Sources B and C. How useful are Sources B and C to a historian studying why European crises led to war in August 1914? Explain your answer using Sources B and C and your contextual knowledge.',
      model:
        '<p>Source B is highly useful for showing how clearly British observers recognised before 1914 that Balkan nationalism threatened to detonate a general European war. In content, Raven-Hill shows the five rival European leaders (Germany, Austria-Hungary, Britain, France, and Russia) straining to keep the lid tightly clamped over a boiling cauldron labelled “Balkan Troubles”—matching contextual knowledge of how Austria-Hungary’s 1908 Bosnian annexation and Serbia’s rapid expansion during the 1912–13 Balkan Wars frightened Vienna while leaving Russia determined never to back down again. Published in <em>Punch</em> on 2 October 1912 right before the First Balkan War, its provenance as an authoritative contemporary British satire proves pre-war diplomats understood the danger—though focusing on great-power containment overlooks local Serbian Black Hand plots inside Bosnia.</p><p>Source C provides crucial primary insight into why Britain finally joined the July Crisis war on 4 August 1914 rather than staying neutral. In content, Sir Edward Grey cites both national honour under the 1839 Belgian Treaty (“obligations of honour”) and Britain’s strategic safety along the Channel ports against German domination—matching contextual knowledge that Germany’s Schlieffen Plan required marching through neutral Belgium, violating a treaty Berlin dismissed as a “scrap of paper”. Spoken to Parliament on 3 August 1914 to win urgent bipartisan support for war, Grey’s provenance is carefully persuasive and naturally leaves aside earlier 1912 Anglo-French naval talks and fears of Germany’s Dreadnought fleet, yet it exposes the exact diplomatic trigger for British intervention.</p><p>Together, Sources B and C are deeply useful: Source B illuminates the simmering Balkan powder keg of 1912–13, while Source C explains how Germany’s 1914 violation of Belgian neutrality pulled Britain into continental war.</p>',
    },
    q3: {
      tag: 'Part 2.1: Failure of the Schlieffen Plan (1914)',
      stem: 'Write an account of how the failure of Germany’s Schlieffen Plan led to trench stalemate on the Western Front in 1914.',
      model:
        '<p>Between August and November 1914, the unravelling of Count Alfred von Schlieffen’s rigid six-week war plan turned mobile conflict into permanent trench deadlock across three phases. First, Germany’s timetable broke down from the opening days of invasion: Commander Helmuth von Moltke had already weakened the decisive Belgian right wing before 1914, then faced eleven days of heroic Belgian resistance around Liège behind demolished bridges. Marching far ahead of rail supplies, German columns met devastatingly rapid BEF rifle fire at Mons (23 August), before ten-day Russian mobilisation panicked Moltke into pulling two corps eastward.</p><p>Second, exhaustion and weakened numbers forced General Alexander von Kluck to swing east short of Paris, exposing a thirty-mile gap spotted by Allied scout planes. Between 5 and 12 September at the Battle of the Marne, General Joffre’s French armies—rushed partly in Paris taxis—and the BEF drove into the breach, forcing Germany forty miles back to high ground above the River Aisne where German soldiers dug deep trenches.</p><p>Finally, autumn attempts by both armies to outflank each other northward during the Race to the Sea collided at First Ypres (October–November 1914). Protected by Sepoy Khudadad Khan VC’s Indian defenders alongside British, French, and Belgian troops, Ypres held the Channel ports while both sides wired a continuous 475-mile trench wall from Belgium to Switzerland.</p>',
    },
    q4: {
      tag: 'Part 1.1–1.4: Causes of the First World War (1894–1914)',
      stem: '“The Alliance System was the main reason the First World War broke out in August 1914.” How far do you agree with this statement? Explain your answer.',
      model:
        '<p>There is a strong case that Europe’s rival Alliance System turned a regional Balkan murder into continental catastrophe in August 1914. By 1907 Europe was split between the Triple Alliance (Germany, Austria-Hungary, and Italy, forged in 1882) and the Triple Entente linking Britain with the 1894 Franco-Russian Alliance. Fearing hostile encirclement, German generals drafted the rigid Schlieffen Plan while France drew up Plan XVII. Once Austria-Hungary struck Serbia after Sarajevo on 28 July 1914, alliance commitments drew Russia to shield Serbia, tied Germany to backing Vienna, and dragged France and Britain into the conflict through linked mobilisation schedules.</p><p>However, alliances had existed for years without starting war during the 1905/1911 Moroccan Crises or 1912–13 Balkan Wars—proving urgent crises and individual choices in June–July 1914 mattered at least as much. When Bosnian Serb Black Hand assassin Gavrilo Princip killed Archduke Franz Ferdinand on 28 June, it was Germany’s reckless 5 July “Blank Cheque” that emboldened Vienna to issue an impossible 48-hour ultimatum and bombard Belgrade despite Serbian concessions. Likewise, Tsar Nicholas II’s 30 July general mobilisation and Germany’s Schlieffen Plan invasion of neutral Belgium on 4 August locked war in place far faster than diplomats could pause.</p><p>Longer-term imperial and naval competition also poisoned European trust before 1914. Kaiser Wilhelm II’s aggressive <em>Weltpolitik</em>, Admiral Tirpitz’s Navy Laws, and the post-1906 Dreadnought race (29–17 by 1914) alienated British voters, while Germany’s gunboat threats at Tangier (1905) and Agadir (1911) drove Britain and France into secret 1912 naval plans. Simultaneously, Austria’s 1908 Bosnian annexation and Slav nationalism boiled inside the Balkans.</p><p>Overall, while the Alliance System provided the deadly transmission belt that widened war across five Great Powers once mobilisations began, I only partially agree that it was the main cause. Alliances did not pull their own triggers: explosive Balkan nationalism, Anglo-German naval and colonial rivalry, and above all the reckless 1914 choices in Vienna, Berlin, and St Petersburg turned rival blocs into world war.</p>',
    },
  },
  {
    num: 2,
    paperId: 'aqa_conflict_ww1_mock_2_paper',
    msId: 'aqa_conflict_ww1_mock_2_markscheme',
    seriesLabel: 'Hub Summative Mock Paper 2',
    subtitle: 'Anglo-German Naval Race, Western Front Attrition (1914–17), War at Sea & Gallipoli (1915)',
    sourceA: {
      label: 'Source A',
      title: 'Louis M. Glackens, “No Limit” (Puck Magazine, 22 September 1909)',
      provenance: 'Cover cartoon by American illustrator Louis M. Glackens in Puck magazine, 22 September 1909, commenting on the pre-war Dreadnought arms race.',
      image: '/images/aqa_conflict_ww1/l02_src_c_naval_race_cartoon_1909.jpg',
      caption: 'Britain, Germany, France, Japan, and Uncle Sam gamble ever-larger Dreadnought battleships as chips across a card table marked “International Naval Race”.',
    },
    sourceB: {
      label: 'Source B',
      title: 'British Vickers Machine-Gunners Wearing Gas Helmets at the Somme (July 1916)',
      provenance: 'Official British War Photograph (IWM Q 3995) taken near Ovillers-la-Boisselle during the Battle of the Somme, July 1916 (Public Domain).',
      image: '/images/aqa_conflict_ww1/l06_src_c_vickers_machine_gun_1916.jpg',
      caption: 'Two soldiers wearing early cloth PH anti-gas hoods and goggles operate a belt-fed Vickers machine gun from a shell-torn trench.',
    },
    sourceC: {
      label: 'Source C',
      title: 'Frontline Infantryman Describes the Somme Bombardment & Mud (1916)',
      provenance: 'Adapted from a private letter written home by a British New Army volunteer serving in a Pals Battalion during summer 1916.',
      quote:
        'For seven days our big guns roared until the sky shook, yet when we scrambled out over the parapet at dawn, enemy machine guns opened smoothly from thirty-foot chalk dugouts untouched by shrapnel. Boys from our street fell along unbroken barbed wire inside five minutes. Worse still are the flooded shell-holes, bloated rats, and cold mud that steals our boots and sanity alike.',
    },
    q1: {
      stem: 'Study Source A. Source A criticises the pre-1914 naval arms race among European powers. How do you know? Explain your answer using Source A and your contextual knowledge.',
      model:
        '<p>Source A criticises the naval race as a reckless, escalating gamble because rival nations including Britain and Kaiser Wilhelm II’s Germany sit around a poker table tossing miniature Dreadnought battleships instead of money into a towering centre pile beneath the title “No Limit”. From contextual knowledge, Admiral Tirpitz’s 1898 and 1900 Navy Laws pushed Britain to launch the all-big-gun <em>HMS Dreadnought</em> in 1906, igniting fierce tax and press pressure (“We want eight and we won’t wait”) that left Britain leading 29 to 17 by 1914.</p>',
    },
    q2: {
      stem: 'Study Sources B and C. How useful are Sources B and C to a historian studying why trench warfare became a brutal war of attrition (1914–1917)? Explain your answer using Sources B and C and your contextual knowledge.',
      model:
        '<p>Source B is highly useful for showing how defensive machine-gun firepower combined with terrifying new chemical weapons on the Western Front. Visually, the July 1916 Somme photograph captures two British soldiers wearing early cloth PH gas hoods and goggles while operating a belt-fed Vickers machine gun capable of firing hundreds of rounds per minute—accurately matching contextual knowledge that Germany introduced chlorine gas at Ypres (April 1915) and later burning mustard gas, forcing rapid respirator inventions. Taken as an official British War Photograph near Ovillers (IWM Q 3995), its provenance naturally avoids showing dead British wounded to protect home-front morale, yet reliably captures the real protective kit and machine-gun technology that locked trenches down.</p><p>Source C complements Source B powerfully by capturing the human reality facing attacking Pals Battalion volunteers during the 1916 Battle of the Somme. In content, the letter explains why Britain’s week-long preliminary bombardment failed—relying on shrapnel shells that left forty-foot German chalk dugouts and thick barbed wire intact before mowing down waves on 1 July (when Britain suffered 57,470 day-one casualties)—alongside daily misery from flooded craters and rats. Written privately by a frontline volunteer in summer 1916, its candid provenance reveals unvarnished grief and tactical breakdown absent from official bulletins, though one battalion’s sector cannot capture later creeping barrages or Cambrai tank breakthroughs.</p><p>Together, Sources B and C are exceptionally useful: Source B illustrates the defensive machine-gun and gas technology of 1915–16, while Source C exposes how unbroken wire, deep dugouts, and Somme mud turned infantry assaults into tragic attrition.</p>',
    },
    q3: {
      tag: 'Part 2.4: The Wider War & Gallipoli Campaign (1915)',
      stem: 'Write an account of how the Gallipoli Campaign (1915) ended in failure for the Allies.',
      model:
        '<p>Launched early in 1915 to break the Western Front deadlock, the Gallipoli Campaign collapsed across three linked stages into an Allied defeat. First, First Lord of the Admiralty Winston Churchill persuaded the War Cabinet to send British and French warships through the narrow Dardanelles straits to knock the Ottoman Empire out of the war and open a sea supply route to Russia. However, when hidden Ottoman sea mines sank three Allied battleships in March 1915, naval commanders called off the assault—fatally alerting Turkish defenders to fortify the cliffs for weeks.</p><p>Second, when British, French, Indian, and ANZAC (Australian and New Zealand) troops stormed narrow rocky beaches on 25 April 1915, they walked beneath steep cliffs ringed by Turkish trenches. Rallying Ottoman troops with famous courage, commander Mustafa Kemal pinned Allied soldiers onto crowded coves before reinforcements arrived.</p><p>Finally, stifling summer heat, swarming flies, scarce fresh water, and dysentery turned Gallipoli into another trench stalemate after renewed August landings also failed—forcing complete night evacuations by January 1916 after 250,000 Allied casualties and costing Churchill his Admiralty post.</p>',
    },
    q4: {
      tag: 'Part 2.2–2.3: Reasons for Western Front Stalemate (1914–1917)',
      stem: '“Barbed wire and machine guns were the main reason fighting locked into stalemate on the Western Front between 1914 and 1917.” How far do you agree with this statement? Explain your answer.',
      model:
        '<p>There is strong evidence that the deadly defensive combination of barbed wire and machine guns made breaking Western Front trenches nearly impossible between 1914 and 1917. Protected inside deep zig-zagging three-line trench networks and forty-foot concrete or chalk dugouts, German and Allied gunners waited out artillery fire before rushing up steps to set up belt-fed Maxim or Vickers guns. Capable of firing 500–600 rounds per minute, just two machine guns could sweep away entire battalions forced to funnel through narrow gaps or caught on tangled rusted barbed wire in shell-cratered no man’s land—catastrophically shown when Britain suffered 57,470 casualties on 1 July 1916.</p><p>However, stalemate also owed much to the limits of 1914–17 offensive weapons and rigid command tactics before mature combined-arms warfare emerged. Week-long warning bombardments gave defenders days to rush reserves behind the target sector while churning fields into waterlogged mud, as happened tragically during 1917 Passchendaele when British shells shattered ancient drainage ditches. Meanwhile, poison gas at Ypres (1915) shifted unpredictably with wind and met effective respirators, early 1916 Somme tanks broke down or sank in mud, and radios did not yet exist for pilots to guide moving infantry.</p><p>Geographically and strategically, the sheer scale of the 475-mile trench wall built after the 1914 Battle of the Marne and Race to the Sea also prevented any open flank after First Ypres. Both sides drew upon vast industrial factories and millions of imperial troops—from India, Canada, Australia, and West Indian regiments—enabling high-casualty attrition battles like Falkenhayn’s 1916 attack on Verdun (over 700,000 casualties) to absorb huge losses without collapsing before 1918.</p><p>Overall, I strongly agree that barbed wire and machine guns formed the decisive mechanical backbone of stalemate, though they only kept the front locked because offensive artillery, early tanks, and command methods took until 1918 to synchronise into a combined-arms breakthrough.</p>',
    },
  },
  {
    num: 3,
    paperId: 'aqa_conflict_ww1_mock_3_paper',
    msId: 'aqa_conflict_ww1_mock_3_markscheme',
    seriesLabel: 'Hub Summative Mock Paper 3',
    subtitle: 'US Entry (1917), 1918 Spring Offensive, Hundred Days Victory, Blockade & German Collapse',
    sourceA: {
      label: 'Source A',
      title: 'President Woodrow Wilson Addressing Congress to Request War (2 April 1917)',
      provenance: 'Contemporary archival print depicting President Woodrow Wilson addressing a crowded Joint Session of the US Congress on 2 April 1917 (Public Domain).',
      image: '/images/aqa_conflict_ww1/l09_src_c_wilson_congress_war_1917.jpg',
      caption: 'Woodrow Wilson asks Senators and Representatives to declare war on Germany to make “the world safe for democracy”.',
    },
    sourceB: {
      label: 'Source B',
      title: 'Deutscher Reichsanzeiger Official Gazette Announcing Abdication (9 November 1918)',
      provenance: 'Evening issue Nr. 267 of the official German Imperial Government Gazette, published in Berlin on 9 November 1918 (Public Domain).',
      image: '/images/aqa_conflict_ww1/l12_src_b_abdication_decree_1918.jpg',
      caption: 'Prince Max of Baden’s urgent official notice announces Kaiser Wilhelm II’s abdication and transfers government to Friedrich Ebert.',
    },
    sourceC: {
      label: 'Source C',
      title: 'Field Marshal Paul von Hindenburg Demands an Immediate Armistice (3 October 1918)',
      provenance: 'Adapted from a confidential letter sent by German military Supreme Commander Paul von Hindenburg to Germany’s new civilian government on 3 October 1918—four weeks before the Kiel Mutiny.',
      quote:
        'Because of the collapse of Macedonia and the irreplaceable losses suffered by our armies on the Western Front, there remains no human prospect of forcing peace upon the enemy. Every twenty-four hours could worsen our position and enable the enemy to break through our remaining lines. The Army insists that an immediate peace offer be sent to President Wilson.',
    },
    q1: {
      stem: 'Study Source A. Source A shows that entering the war in April 1917 had major national significance for the USA. How do you know? Explain your answer using Source A and your contextual knowledge.',
      model:
        '<p>Source A highlights the historic national importance of American war entry because President Woodrow Wilson stands formally beneath a giant Stars and Stripes flag addressing packed floor seats and galleries of cheering Senators and Representatives on 2 April 1917. From contextual knowledge, Wilson had campaigned for peace in 1916 until Germany resumed unrestricted submarine warfare in February 1917 and British intelligence revealed the Zimmermann Telegram urging Mexico to invade US states—uniting Congress to declare war on 6 April 1917 and rush loans, convoy destroyers, and two million doughboys to France.</p>',
    },
    q2: {
      stem: 'Study Sources B and C. How useful are Sources B and C to a historian studying why Germany collapsed and surrendered in autumn 1918? Explain your answer using Sources B and C and your contextual knowledge.',
      model:
        '<p>Source B is extremely useful for pinning down the exact moment Germany’s imperial monarchy disintegrated under domestic revolution on 9 November 1918. In content, Chancellor Prince Max of Baden announces publicly that Kaiser Wilhelm II has decided to renounce the throne and hands government leadership to Social Democrat Friedrich Ebert to prevent chaos—accurately matching contextual knowledge that four years of naval blockade hunger (the Turnip Winter and 750,000+ civilian deaths) and the late-October Kiel Mutiny had sparked revolutionary councils across German cities while army leaders refused to shoot citizens. Published that very evening in the official <em>Deutscher Reichsanzeiger</em>, its provenance is authentic emergency state communication aimed at calming Berlin streets and heading off a Russian-style Bolshevik takeover.</p><p>Source C is priceless insider military evidence that completely destroys the post-war right-wing myth that German soldiers were “stabbed in the back” by 1918 civilians. In content, Supreme Commander Hindenburg concedes flatly that Bulgaria’s surrender (“collapse of Macedonia”) and irreplaceable Western Front losses left “no human prospect of forcing peace”—directly reflecting Amiens (8 August) and British/Allied forces breaching the Hindenburg Line at St Quentin Canal on 29 September. Written privately on 3 October 1918—a full month <em>before</em> the Kiel Mutiny and Kaiser’s abdication—its provenance carries immense reliability, though Hindenburg shrewdly shifts political responsibility for surrendering onto civilian politicians.</p><p>Taken together, Sources B and C are exceptionally useful: Hindenburg in early October proves military collapse came first, while Source B reveals how home-front mutiny and revolution ended imperial rule one month later.</p>',
    },
    q3: {
      tag: 'Part 3.2: Defeat of Ludendorff’s 1918 Spring Offensive',
      stem: 'Write an account of how Ludendorff’s 1918 Spring Offensive achieved huge early breakthroughs before collapsing by July 1918.',
      model:
        '<p>Between March and July 1918, General Erich Ludendorff staked Germany’s last chance on smashing British and French armies before two million fresh US doughboys arrived, yet watched triumph turn into decisive defeat across three phases. First, using over fifty divisions freed from the Eastern Front by the March 1918 Treaty of Brest-Litovsk, Ludendorff opened Operation Michael on 21 March 1918 with short five-hour hurricane barrages, morning fog, and elite <em>Sturmtruppen</em> (stormtroopers). Bypassing strongpoints, Germans advanced forty miles toward Amiens, restoring open warfare for the first time since 1914.</p><p>Second, rapid advance immediately exposed crippling supply exhaustion caused by four years of Britain’s naval blockade. Outrunning heavy artillery across cratered 1916 Somme fields without petrol lorries or rubber tyres, starving German stormtroopers lost 800,000 irreplaceable troops—often halting inside captured British depots to loot tinned beef and wine.</p><p>Finally, crisis united Allied command: on 26 March, Britain and France appointed French Marshal Ferdinand Foch as unified Supreme Commander. Backed by fresh American divisions fighting bravely at Château-Thierry and Belleau Wood alongside French and British reserves, Foch smashed Ludendorff’s final lunge at the July 1918 Second Battle of the Marne, permanently handing the initiative to the Allies.</p>',
    },
    q4: {
      tag: 'Part 3.3–3.4: Why Germany Lost the First World War in 1918',
      stem: '“The Allied Hundred Days Offensive was the main reason Germany lost the First World War in 1918.” How far do you agree with this statement? Explain your answer.',
      model:
        '<p>The August–November 1918 Allied Hundred Days Offensive was indisputably the decisive military campaign that physically defeated Germany’s army in the field. After Ludendorff bled out 800,000 stormtroopers at the Second Marne, Supreme Commander Marshal Ferdinand Foch and Sir Douglas Haig unleashed mature combined-arms tactics at the surprise Battle of Amiens on 8 August 1918. Using silent sound-ranged creeping barrages, 500 Mark V and Whippet tanks, RAF ground-attack planes, and crack Dominion infantry, Allies gained seven miles and captured 16,000 surrendering Germans on what Ludendorff admitted was “the black day of the German army”. Staggered whole-front punches backed by US lorries and 140,000 Chinese Labour Corps workers then smashed the concrete Hindenburg Line across the St Quentin Canal on 29 September—convincing Hindenburg on 3 October that Germany was beaten militarily.</p><p>However, the Hundred Days could not have delivered knockout victory so rapidly without Britain’s four-year naval blockade and the entry of the United States in April 1917. Maintained after the 1916 Battle of Jutland, the blockade cut off grain, nitrates for explosives, oil, and rubber—inflicting the Turnip Winter and over 750,000 civilian deaths, starving Germany’s 1918 stormtroopers of petrol lorries, and igniting million-strong January strikes and the November Kiel Mutiny that forced Kaiser Wilhelm II’s abdication on 9 November. Simultaneously, triggered by unrestricted U-boats and the Zimmermann Telegram, US intervention rescued Britain with $7 billion in loans, strengthened May 1917 convoys, and poured two million fresh doughboys into France, destroying all German hope of outlasting the West.</p><p>Finally, Germany’s own military failures and collapsing coalition partners sealed defeat in autumn 1918. Ludendorff’s rushed Spring Offensive exhausted remaining reserves, while the September–November surrenders of Bulgaria, the Ottoman Empire, and Austria-Hungary exposed Germany’s southern flank completely.</p><p>Overall, while the British blockade hollowed out Germany’s home front and transport from 1914 and US entry guaranteed long-term Allied dominance, I strongly agree that the Hundred Days Offensive was the decisive finishing blow—proving on the battlefield that Germany’s army was beaten before Matthias Erzberger signed the 11 November Armistice.</p>',
    },
  },
];

function buildMockQuestionBookletHtml(mock) {
  const renderRuledLines = (n) => Array(n).fill('<div class="ruled-line"></div>').join('');

  const srcAB64 = getBase64Image(mock.sourceA.image);
  const srcBB64 = getBase64Image(mock.sourceB.image);

  const renderInteriorPage = (pageNum, innerHtml, turnOver) => `
    <div class="page" id="page-${pageNum}">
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
  <title>${esc(mock.seriesLabel)}: Conflict and Tension, 1894–1918 (AQA 8145/1B/A) | The History Revision Hub</title>
  <style>
    * { box-sizing: border-box; }
    body { margin: 0; padding: 0; background: #f1f5f9; color: #000000; font-family: Arial, Helvetica, sans-serif; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
    .page {
      width: 210mm; height: 296.8mm; max-height: 296.8mm;
      background: #ffffff; margin: 0 auto; position: relative; overflow: hidden;
      page-break-after: always; break-after: page;
    }
    .page:last-of-type { page-break-after: avoid !important; break-after: avoid !important; }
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
          <div style="font-size: 10pt; font-weight: 700; border: 1.5px solid #000; padding: 2px 8px;">8145/1B/A</div>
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
          <div style="font-size: 12.5pt; font-weight: 700; margin-bottom: 6px;">Option BA: Conflict and tension: the First World War, 1894–1918</div>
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
            <tr><td style="border: 1px solid #000; padding: 4px 6px;"><strong>03</strong></td><td style="border: 1px solid #000; padding: 4px 6px;">Write an account of how an event escalated crisis, stalemate, or defeat (AO1/AO2)</td><td style="border: 1px solid #000; padding: 4px 6px; text-align: center;">8</td><td style="border: 1px solid #000; padding: 4px 6px;"></td></tr>
            <tr><td style="border: 1px solid #000; padding: 4px 6px;"><strong>04</strong></td><td style="border: 1px solid #000; padding: 4px 6px;">Extended statement evaluation essay + Spelling, Punctuation &amp; Grammar (SPaG)</td><td style="border: 1px solid #000; padding: 4px 6px; text-align: center;">16 + 4</td><td style="border: 1px solid #000; padding: 4px 6px;"></td></tr>
            <tr style="background: #f1f5f9; font-weight: 700;"><td colspan="2" style="border: 1px solid #000; padding: 4px 6px;">TOTAL FOR PAPER 1 SECTION B (8145/1B/A)</td><td style="border: 1px solid #000; padding: 4px 6px; text-align: center;">44</td><td style="border: 1px solid #000; padding: 4px 6px;"></td></tr>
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

  <!-- PAGE 2: SOURCES INSERT (SOURCES A, B & C WITH REAL PRINTED MONOCHROME ART/CARTOONS/PHOTOS) -->
  ${renderInteriorPage(
    2,
    `
    <div class="q-banner"><span>SOURCES INSERT &bull; OPTION BA (8145/1B/A)</span><span>STUDY SOURCES A, B AND C</span></div>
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
      <div>&#9633; <strong>Q03 (8m):</strong> Did I trace 2–3 logically sequenced causal phases showing how the event escalated into crisis, stalemate, or victory?</div>
      <div>&#9633; <strong>Q04 (16m + 4 SPaG):</strong> Did I evaluate the named factor alongside alternative factor(s), explain how they interacted, sustain a clear judgement, and spell specialist terms (<em>Schlieffen Plan, Dreadnought, attrition, Verdun, Passchendaele, Armistice</em>) accurately?</div>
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
  <title>${esc(mock.seriesLabel)} Mark Scheme &amp; Level 4 WAGOLLs — AQA 8145/1B/A</title>
  <style>
    @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;600;700;800&display=swap');
    * { box-sizing: border-box; font-family: 'Inter', Arial, sans-serif; }
    body { margin: 0 auto; padding: 20px; background: #f8fafc; color: #0f172a; max-width: 900px; }
    .banner { background: linear-gradient(135deg, #0f172a 0%, #7f1d1d 100%); color: #fff; padding: 18px 22px; border-radius: 8px; margin-bottom: 16px; }
    .card { background: #fff; border: 1.5px solid #cbd5e1; border-radius: 7px; padding: 14px 18px; margin-bottom: 14px; break-inside: avoid; }
    .q-head { display: flex; justify-content: space-between; align-items: center; border-bottom: 1.5px solid #7f1d1d; padding-bottom: 5px; margin-bottom: 8px; }
    .q-title { font-weight: 800; font-size: 0.95rem; color: #7f1d1d; text-transform: uppercase; }
    .marks { background: #fef2f2; color: #7f1d1d; border: 1px solid #fecaca; padding: 2px 8px; border-radius: 4px; font-size: 0.78rem; font-weight: 800; }
    .stem { font-weight: 700; font-size: 0.92rem; margin-bottom: 8px; }
    .ladder { background: #fef2f2; border-left: 4px solid #991b1b; padding: 7px 10px; font-size: 0.8rem; line-height: 1.45; margin-bottom: 8px; }
    .wagoll { background: #f8fafc; border: 1px solid #cbd5e1; padding: 10px 13px; border-radius: 5px; font-size: 0.86rem; line-height: 1.56; }
    .wagoll p { margin: 0 0 8px 0; }
    .wagoll p:last-child { margin-bottom: 0; }
    .w-label { font-size: 0.74rem; font-weight: 800; text-transform: uppercase; color: #7f1d1d; margin-bottom: 4px; }
    @page { size: A4 portrait; margin: 12mm; }
    @media print { body { padding: 0; background: #fff; max-width: none; } }
  </style>
</head>
<body>
  <div class="banner" data-department-name="The History Department">
    <div style="font-size: 0.75rem; font-weight: 800; text-transform: uppercase; color: #fcd34d; letter-spacing: 0.06em;">
      <span class="school-brand-target">The History Department</span> &bull; The History Revision Hub &bull; Independent Practice Paper &bull; Not endorsed by AQA
    </div>
    <h1 style="margin: 4px 0; font-size: 1.35rem;">${esc(mock.seriesLabel)} &mdash; AQA Paper 1B (8145/1B/A)</h1>
    <div style="font-size: 0.86rem; color: #e2e8f0;">Conflict and Tension: The First World War, 1894–1918 &bull; 40 + 4 SPaG = 44 Marks Total &bull; ${esc(mock.subtitle)}</div>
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
    <div class="ladder"><strong>Level 1 (1–2m):</strong> Basic outline of isolated facts. <strong>Level 2 (3–4m):</strong> Simple sequenced narrative of the event. <strong>Level 3 (5–6m):</strong> Developed causal explanation linking events to rising tension or escalation. <strong>Level 4 (7–8m):</strong> Complex, logically sequenced causal analysis across 2–3 phases explicitly showing how and why the event escalated crisis, stalemate, or victory.</div>
    <div class="wagoll"><div class="w-label">Level 4 Grade 9 Model Answer (8 / 8 Marks):</div>${mock.q3.model}</div>
  </div>

  <div class="card">
    <div class="q-head"><span class="q-title">Question 04 &bull; Statement Evaluation Essay (${esc(mock.q4.tag)})</span><span class="marks">16 Marks + 4 SPaG</span></div>
    <div class="stem">${esc(mock.q4.stem)}</div>
    <div class="ladder"><strong>Level 1 (1–4m):</strong> Basic points on the topic with limited focus. <strong>Level 2 (5–8m):</strong> Explains one factor clearly. <strong>Level 3 (9–12m):</strong> Developed explanation of named factor plus at least one other factor. <strong>Level 4 (13–16m):</strong> Complex evaluation of the named factor and alternative factor(s) in depth, explicit interaction links between factors, and a sustained overall judgement.<br><strong>SPaG (0–4 Marks):</strong> Threshold (1m): reasonable accuracy; Intermediate (2–3m): considerable accuracy &amp; good range of terms; <strong>High Performance (4m): consistent spelling, punctuation, grammar, and effective specialist military/diplomatic terminology throughout.</strong></div>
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
  console.log('📝 COMPILING 3× 44-MARK AQA PAPER 1B MASTERY EXAM PACK (8145/1B/A)');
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
              path: path.join(SCRATCH_PREVIEWS, `aqa_conflict_ww1_mock1_p${String(pNum).padStart(2, '0')}.png`),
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
  const fullPackPath = path.join(PUB_PDF_DIR, 'aqa_conflict_ww1_mastery_pack_FULL.pdf');
  fs.writeFileSync(fullPackPath, await mergedDoc.save());

  const parsedFull = await pdfParse(fs.readFileSync(fullPackPath));
  const mb = (fs.statSync(fullPackPath).size / (1024 * 1024)).toFixed(2);
  console.log(`✅ Merged Complete Mastery Exam Pack: ${parsedFull.numpages}p (${mb} MB) -> ${fullPackPath}`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
