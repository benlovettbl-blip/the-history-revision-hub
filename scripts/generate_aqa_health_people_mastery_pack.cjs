/**
 * scripts/generate_aqa_health_people_mastery_pack.cjs
 *
 * Compiles 3 Complete Unseen 44-Mark (40 + 4 SPaG) AQA GCSE (9–1) History Paper 2 Section A (8145/2A/A)
 * Summative Mock Papers, 3 Paired Teacher Mark Schemes & Level 4 Grade 9 WAGOLLs,
 * and the unified Complete Course Mastery Exam Pack (`public/pdfs/aqa_health_people_mastery_pack_FULL.pdf`).
 *
 * Strictly calibrated to AQA Paper 2 Section A (8145/2A/A) Tariffs (40 + 4 SPaG = 44 Marks • 60 Mins):
 *  - Q01: How useful is Source A to a historian studying...? (8m — AO3 Content + Provenance + Own Knowledge)
 *  - Q02: Explain the significance of [X] in the development of medicine in Britain. (8m — AO1/AO2 Short + Long-term)
 *  - Q03: Explain two ways in which [X] and [Y] were similar / different. (8m — AO1/AO2 Wider Context)
 *  - Q04: Has [Named Factor] been the main factor in...? (16m + 4 SPaG = 20m — Named + 2+ other AQA factors across 3+ eras)
 *
 * Mandatory Non-Endorsement Notice printed on EVERY cover, page footer, and mark scheme:
 *   "Independent Practice Paper • Not endorsed by AQA"
 */
const fs = require('fs');
const path = require('path');
const { pathToFileURL } = require('url');
const puppeteer = require('puppeteer');
const pdfParse = require('pdf-parse');
const { PDFDocument } = require('pdf-lib');

const ROOT = path.resolve(__dirname, '..');
const PUB_UNIT_DIR = path.join(ROOT, 'public', 'units', 'aqa_health_people');
const ROOT_UNIT_DIR = path.join(ROOT, 'units', 'aqa_health_people');
const MOCK_PDF_DIR = path.join(ROOT, 'public', 'pdfs', 'mocks', 'aqa_health_people');
const PUB_PDF_DIR = path.join(ROOT, 'public', 'pdfs');
const SCRATCH_PREVIEWS =
  'C:\\Users\\fives\\.gemini\\antigravity\\brain\\ea0aa66f-028e-4922-a94a-44855930614f\\scratch\\print_previews';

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
    <svg width="220" height="24" viewBox="0 0 220 24" xmlns="http://www.w3.org/2000/svg">
      <rect x="0" y="0" width="220" height="24" fill="#ffffff"/>
      <rect x="6" y="0" width="3" height="24" fill="#000000"/>
      <rect x="12" y="0" width="2" height="24" fill="#000000"/>
      <rect x="19" y="0" width="4" height="19" fill="#000000"/>
      <rect x="27" y="0" width="2" height="19" fill="#000000"/>
      <rect x="33" y="0" width="5" height="19" fill="#000000"/>
      <rect x="42" y="0" width="2" height="19" fill="#000000"/>
      <rect x="49" y="0" width="4" height="19" fill="#000000"/>
      <rect x="57" y="0" width="2" height="19" fill="#000000"/>
      <rect x="64" y="0" width="5" height="19" fill="#000000"/>
      <rect x="74" y="0" width="3" height="19" fill="#000000"/>
      <rect x="82" y="0" width="2" height="19" fill="#000000"/>
      <rect x="89" y="0" width="4" height="19" fill="#000000"/>
      <rect x="98" y="0" width="5" height="19" fill="#000000"/>
      <rect x="108" y="0" width="2" height="19" fill="#000000"/>
      <rect x="115" y="0" width="4" height="19" fill="#000000"/>
      <rect x="124" y="0" width="3" height="19" fill="#000000"/>
      <rect x="132" y="0" width="5" height="19" fill="#000000"/>
      <rect x="142" y="0" width="2" height="19" fill="#000000"/>
      <rect x="149" y="0" width="4" height="19" fill="#000000"/>
      <rect x="158" y="0" width="3" height="19" fill="#000000"/>
      <rect x="166" y="0" width="5" height="19" fill="#000000"/>
      <rect x="176" y="0" width="2" height="19" fill="#000000"/>
      <rect x="183" y="0" width="4" height="19" fill="#000000"/>
      <rect x="192" y="0" width="3" height="19" fill="#000000"/>
      <rect x="200" y="0" width="2" height="24" fill="#000000"/>
      <rect x="206" y="0" width="4" height="24" fill="#000000"/>
    </svg>
    <div style="font-family: 'Courier New', monospace; font-size: 6.8pt; font-weight: bold; letter-spacing: 1.3px;">
      INDEPENDENT PRACTICE PAPER &bull; NOT ENDORSED BY AQA
    </div>
  </div>`;

const MOCK_PAPERS = [
  {
    num: 1,
    paperId: 'aqa_health_people_mock_1_paper',
    msId: 'aqa_health_people_mock_1_markscheme',
    seriesLabel: 'Hub Summative Mock Paper 1',
    subtitle: 'Vaccination Opposition (1802), Germ Theory (1861–1909), Plague vs Black Death & Role of War',
    sourceA: {
      label: 'Source A',
      title: '“The Cow-Pock — or — the Wonderful Effects of the New Inoculation!” (James Gillray, 1802)',
      provenance:
        'A satirical etching by British caricaturist James Gillray, published in London on 12 June 1802 by the Anti-Vaccine Society—six years after Edward Jenner tested cowpox vaccination on James Phipps (Wellcome Collection / Public Domain).',
      image: '/images/aqa_health_people/l08_b3_gillray_cow_pock_1802.jpg',
      caption:
        'Dr Edward Jenner vaccinates a terrified woman at the Smallpox Hospital while previously vaccinated Londoners sprout miniature cows from their arms, cheeks, and noses beneath a painting of the biblical Golden Calf.',
    },
    q1: {
      stem: 'Study Source A. How useful is Source A to a historian studying opposition to Edward Jenner’s smallpox vaccination in the early nineteenth century? Explain your answer using Source A and your contextual knowledge.',
      model:
        '<p>Source A is highly useful to a historian studying early nineteenth-century opposition to vaccination because its vivid visual satire captures both the religious disgust and popular physical terror provoked by Edward Jenner’s 1796 breakthrough. In content, James Gillray depicts Jenner calmly cutting a frightened woman’s arm while surrounding patients sprout miniature cows from their limbs, cheeks, and noses beneath a painting of the biblical Golden Calf. From contextual knowledge, this accurately reflects widespread fears that injecting animal matter (cowpox from milkmaid Sarah Nelmes’s blisters) into human blood violated God’s natural order. Equally, the crowded clinic scenes reflect genuine alarm when early doctors like William Woodville accidentally contaminated cowpox lancets with live smallpox, and when Jenner could not scientifically explain <em>why</em> immunity worked sixty years before Pasteur’s Germ Theory.</p><p>The provenance of Source A adds crucial historical value. Published in London on 12 June 1802—the exact year Parliament awarded Jenner his first £10,000 grant—and commissioned with the backing of the Anti-Vaccine Society, its deliberate purpose was to ridicule Jenner and protect the lucrative fees of established smallpox inoculators threatened by cheap cowpox vaccination. Rather than making the cartoon “unreliable,” that clear bias makes it priceless primary evidence of how aggressively opponents campaigned in print. Naturally, evaluated strictly at its June 1802 date, Source A cannot show how rapidly opinion shifted once the 1803 Royal Jennerian Society vaccinated 12,000 Londoners and slashed capital deaths by two-thirds, leading to the compulsory 1853 Vaccination Act.</p><p>Overall, Source A is exceptionally useful for explaining the religious, scientific, and financial roots of anti-vaccination resistance in 1802.</p>',
    },
    q2: {
      tag: 'Part 3.2: Louis Pasteur, Robert Koch & Germ Theory',
      stem: 'Explain the significance of Louis Pasteur and Robert Koch in the development of medicine in Britain.',
      model:
        '<p>Louis Pasteur and Robert Koch were extraordinarily significant in the development of British medicine because together they overthrew two thousand years of miasma, Four Humours, and spontaneous generation, launching modern scientific medicine. In the short term, Pasteur’s 1861 curved swan-neck flask experiments proved that invisible airborne microorganisms caused decay rather than rotting matter creating germs spontaneously. Although conservative British physicians like Dr Henry Bastian initially resisted French theory during the 1860s–1870s, Glasgow surgeon Joseph Lister immediately applied Pasteur’s insight to pioneer carbolic acid antiseptic surgery in 1865—slashing amputation mortality from 46% to 15%. Building on Pasteur amid fierce Franco-Prussian War rivalry, German bacteriologist Robert Koch invented solid agar Petri plates and chemical dye staining to isolate the exact human microbes causing anthrax (1876), tuberculosis (1882), and cholera (1883). Koch’s undeniable bacteriological proof silenced remaining British sceptics, vindicated Dr John Snow’s 1854 Broad Street pump map, and removed all "Dirty Party" scientific excuses against compulsory clean-water reform.</p><p>In the longer term, Pasteur and Koch’s significance reshaped prevention, surgery, and pharmaceuticals across Britain permanently. Pasteur’s chance 1879 chicken-cholera discovery unlocked systematic laboratory vaccines—anthrax (1881), human rabies (1885), and Almroth Wright’s British typhoid vaccine (1896)—extending Jenner’s 1796 one-off breakthrough to dozens of killers. Simultaneously, Koch’s chemical staining inspired Paul Ehrlich and Sahachiro Hata’s Salvarsan 606 (1909), setting directly in motion the pharmaceutical research behind Prontosil (1932), penicillin (1940s), and sterile aseptic operating theatres by 1900.</p>',
    },
    q3: {
      tag: 'Part 1.4 vs Part 2.2: Black Death (1348) vs Great Plague (1665)',
      stem: 'Explain two ways in which responses to the Black Death (1348–1350) and the Great Plague of London (1665) were different.',
      model:
        '<p>One major difference between responses to the 1348 Black Death and the 1665 Great Plague of London lay in the <strong>scale and strictness of local government enforcement</strong>. In 1348–1350, England had no permanent local sanitary bureaucracy: while ports attempted early forty-day ship quarantine and King Edward III issued a 1349 writ ordering London’s Mayor to clear street filth, enforcement remained patchy and collapsed quickly once mortality eased. By contrast, in the far more organised civic context of seventeenth-century London, the <strong>Lord Mayor’s Orders (1665)</strong> imposed systematic municipal control. Parishes employed elderly female "searchers" to inspect corpses and compile weekly printed <em>Bills of Mortality</em>, nailed infected houses shut for forty days under armed watchmen with foot-tall red crosses on doors, banned theatres, fairs, and daytime funerals, and ordered daily street sweeping—even if culling 40,000 dogs and 200,000 cats unwittingly aided plague rats.</p><p>A second clear difference lay in the <strong>balance between extreme religious penance and organised civic medicine</strong>. In deeply Catholic medieval Britain (1348–49), terrified populations responded prominently through public supernatural penance, including bands of self-whipping <em>flagellants</em> marching between towns, barefoot relic processions, and tall votive candles. By 1665—following the Reformation, Gutenberg’s printing press, and the rise of London apothecaries—public flagellants had vanished; instead, civic authorities hired dedicated <strong>plague doctors</strong> wearing waxed leather coats and herb-stuffed beak masks, citizens read printed broadsides and bought commercial tobacco or quack remedies, and Samuel Pepys recorded rational parish mortality tables—even though the true microbial cause remained unknown until 1894.</p>',
    },
    q4: {
      tag: 'AQA 7-Factor Synoptic Essay: War',
      stem: 'Has war been the main factor in the development of surgery and treatment in Britain since c1000? Explain your answer with reference to war and other factors.',
      model:
        '<p><strong>War</strong> has repeatedly acted as a powerful short-term accelerator of British surgery and treatment since c1000—confronting doctors with massive casualty numbers and forcing governments to fund urgent innovation—yet war rarely created the underlying scientific breakthroughs, which depended far more deeply on peacetime <strong>Science and Technology</strong>, <strong>Role of the Individual</strong>, and <strong>Government</strong>. Across every era, military conflict spurred practical leaps. In the Middle Ages, the Hundred Years’ War taught English pioneer John of Arderne practical wound craft behind his 1376 <em>Practica</em>. In the Renaissance, running out of boiling oil by chance during the 1536 Siege of Turin led army surgeon <strong>Ambroise Paré</strong> to invent soothing egg-yolk and rose-oil ointment and silk artery ligatures. In the twentieth century, industrial total war transformed emergency care dramatically: the First World War scaled mobile X-rays, adopted the Thomas Splint (slashing thigh-fracture mortality from 80% to 20%), deployed Captain Oswald Robertson’s chilled 1917 blood banks at Cambrai, forced recognition of shell shock, and launched <strong>Harold Gillies’s</strong> tubed pedicle facial plastic surgery at Sidcup. In the Second World War, blazing RAF cockpits drove <strong>Archibald McIndoe’s</strong> saline-bath burns care and Guinea Pig Club at East Grinstead, while wartime urgency secured $80 million in US government loans to mass-produce 2.3 million doses of penicillin for D-Day (1944).</p><p>Crucially, however, war almost always scaled discoveries that peacetime <strong>Science and Technology</strong> and <strong>Role of the Individual</strong> had already unlocked. WWI blood banks and mobile X-rays depended completely on peacetime science—Karl Landsteiner’s 1901 ABO blood groups and Wilhelm Röntgen’s 1895 X-ray discovery. Likewise, WWII mass-produced penicillin only because Alexander Fleming spotted the mould in 1928 and Oxford scientists Howard Florey, Ernst Chain, and Norman Heatley purified it in 1940. Even more tellingly, Britain’s greatest surgical revolution—overcoming pain and hospital gangrene—happened entirely in peacetime: James Simpson discovered chloroform in 1847, Louis Pasteur proved Germ Theory in 1861, Joseph Lister applied carbolic acid in 1865, and Ernst von Bergmann and William Halsted perfected aseptic operating theatres (1886–1889). Since 1945, peacetime physics and computing—not war—have delivered the 1953 DNA double helix, Godfrey Hounsfield’s 1971 CT scanner, MRI, radiotherapy, cyclosporine organ transplants, and robotic keyhole surgery.</p><p>Furthermore, <strong>Government</strong> and <strong>Communication</strong> were indispensable to turn both wartime and peacetime discoveries into everyday British survival. War itself also destroyed hospitals and diverted civilian factories under the Blitz. It took peacetime parliamentary action—from the 1853 compulsory Vaccination Act and 1968 Medicines Act after thalidomide to Aneurin Bevan’s tax-funded <strong>National Health Service (1948)</strong>—to make blood transfusions, antibiotics, scanners, and safe surgery freely accessible to every British citizen.</p><p>In conclusion, War was an extraordinary catalyst that speeded up trauma surgery and antibiotic mass production—especially between 1914 and 1945—but it has not been the main factor overall since c1000. <strong>Science and Technology</strong> (pioneered by bold Individuals and delivered nationwide by Government) was the decisive primary factor, creating the scientific knowledge that wars merely accelerated.</p>',
    },
  },
  {
    num: 2,
    paperId: 'aqa_health_people_mock_2_paper',
    msId: 'aqa_health_people_mock_2_markscheme',
    seriesLabel: 'Hub Summative Mock Paper 2',
    subtitle: 'Industrial Slums & Cholera (1852), Joseph Lister (1865), 1848 vs 1875 Health Acts & Science & Technology',
    sourceA: {
      label: 'Source A',
      title: '“A Court for King Cholera” — Punch Magazine Engraving (John Leech, 25 September 1852)',
      provenance:
        'A satirical engraving by illustrator John Leech published in the middle-class British magazine Punch on 25 September 1852—three years after Britain’s deadly 1848–49 cholera epidemic (53,000 deaths) and four years after the voluntary 1848 Public Health Act (Public Domain).',
      image: '/images/aqa_health_people/l11_b2_king_cholera_punch_1852.jpg',
      caption:
        'Barefoot slum children play beside a steaming manure heap and open gutter while crowded lodging-house windows hang washing over a coffin carried through a narrow Victorian court.',
    },
    q1: {
      stem: 'Study Source A. How useful is Source A to a historian studying public health problems in nineteenth-century industrial British towns? Explain your answer using Source A and your contextual knowledge.',
      model:
        '<p>Source A is exceptionally useful to a historian studying nineteenth-century urban public health because its dense visual details document the exact squalor that bred deadly epidemic disease across industrial Britain. In content, John Leech depicts barefoot slum children playing on a rotting dunghill beside an open drain, overcrowded multi-storey lodging houses crammed wall-to-wall with zero ventilation, a woman rummaging in street rubbish, and a funeral coffin being hauled down a narrow alley. From contextual knowledge, this accurately reflects how explosive factory migration packed working-class families into damp back-to-back housing where twenty or thirty homes shared one overflowing courtyard privy next to drinking wells—dragging Manchester labourers’ average life expectancy down to seventeen years and fuelling lethal cholera waves in 1831–32 (30,000 dead) and 1848–49 (53,000 dead).</p><p>The provenance of Source A deepens its analytical utility significantly. Published in the influential middle-class satirical magazine <em>Punch</em> on 25 September 1852, this engraving was far more than comic entertainment: its serious campaigning purpose was to shock wealthy, voting readers out of Victorian <em>laissez-faire</em> complacency by showing that the voluntary <strong>1848 Public Health Act</strong> had failed to clean Britain’s slums. Judging Source A strictly at its 1852 date reveals one clear limitation: although it captures surface filth brilliantly, it cannot show Dr John Snow’s 1854 Broad Street pump proof that polluted water—rather than foul-smelling miasma—carried cholera, nor the later triumph of Bazalgette’s London sewers and Disraeli’s compulsory 1875 Public Health Act.</p><p>Overall, Source A is highly useful primary evidence of both industrial slum realities and mid-Victorian press pressure for sanitary reform.</p>',
    },
    q2: {
      tag: 'Part 3.1: Joseph Lister & Antiseptic/Aseptic Surgery',
      stem: 'Explain the significance of Joseph Lister’s work in the development of surgery in Britain.',
      model:
        '<p>Joseph Lister’s work was a decisive turning point in British surgery because it conquered post-operative wound infection—transforming James Simpson’s painless operations from a deadly hazard into life-saving medical care. In the short term, Lister solved the tragic paradox of the 1850s–1860s "Black Period of Surgery." Although chloroform (1847) ended surgical agony, deeper operations performed with unwashed hands and blood-stiffened coats caused hospital gangrene deaths to soar. Reading Louis Pasteur’s 1861 Germ Theory in Glasgow, Lister realised airborne microbes rotted wounds just as they soured beer. Testing sewage-clearing <strong>carbolic acid</strong> on eleven-year-old Jamie Greenlees’s crushed leg in August 1865, and introducing carbolic hand-washing, sterile catgut ligatures, and a brass carbolic mist spray, Lister slashed amputation mortality at Glasgow Royal Infirmary from 46% to 15% by 1867. Even so, his immediate adoption was slowed across the 1870s by fierce British opposition: carbolic mist burned and cracked surgeons’ hands, stung eyes, and relied on Germ Theory many senior doctors still doubted.</p><p>In the longer term, however, Lister’s antiseptic principle revolutionised operating rooms permanently. Once Robert Koch confirmed specific wound-sepsis bacteria in 1878, opposition crumbled and Lister’s chemical sprays evolved into germ-free <strong>aseptic operating theatres</strong> by 1900—combining Ernst von Bergmann’s steam autoclaves (1886), white-tiled washable rooms, boiled gowns, masks, and William Halsted’s rubber gloves (1889). By conquering infection alongside pain, Lister unlocked safe twentieth-century abdominal, chest, heart-transplant, and keyhole surgery.</p>',
    },
    q3: {
      tag: 'Part 3.3 vs Part 3.4: 1848 Public Health Act vs 1875 Public Health Act',
      stem: 'Explain two ways in which the 1848 Public Health Act and the 1875 Public Health Act were different.',
      model:
        '<p>One decisive difference between the 1848 and 1875 Public Health Acts lay in <strong>voluntary permission versus strict legal compulsion</strong>. Passed hurriedly during the 1848 cholera panic in the political context of Victorian <em>laissez-faire</em>, the 1848 Public Health Act allowed local towns to set up Local Boards of Health and raise rates—yet left action strictly <em>voluntary</em> unless death rates exceeded 23 per 1,000. As a result, rate-hating councillors and slum landlords (the "Dirty Party") simply ignored reform, forcing Parliament to sack Edwin Chadwick and abolish the Central Board of Health in 1854. By contrast, following the 1858 Great Stink and Joseph Bazalgette’s London sewer triumph, Prime Minister Benjamin Disraeli’s <strong>1875 Public Health Act</strong> used the binding legal word <em>"shall"</em>: every town council across Britain was legally forced to supply clean piped water, underground sewers, street lighting, rubbish collection, public toilets, and a paid Medical Officer of Health.</p><p>A second fundamental difference lay in the <strong>scientific and democratic context</strong> underpinning each law. In 1848, only wealthy property-owners could vote and even Chadwick still blamed bad smells (miasma), letting opponents dismiss clean-water spending as expensive "nanny-state" interference. By 1875, two revolutions had transformed Britain: Louis Pasteur’s <strong>1861 Germ Theory</strong> had proved sewage-fouled water carried lethal microbes, and the <strong>1867 Reform Act</strong> had granted the vote to over one million urban working-class men—forcing Conservative and Liberal parties to compete for working-class votes by delivering compulsory sanitary reform, backed by the 1875 Artisans’ Dwellings and Food and Drugs Acts.</p>',
    },
    q4: {
      tag: 'AQA 7-Factor Synoptic Essay: Science & Technology',
      stem: 'Has Science and Technology been the main factor in the development of medicine in Britain since c1000? Explain your answer with reference to Science and Technology and other factors.',
      model:
        '<p><strong>Science and Technology</strong> has been the single most powerful engine of medical breakthrough in Britain since c1000—because only scientific instruments and experimental method could expose the invisible causes of disease and invent genuine cures—yet scientific discoveries consistently depended on <strong>Role of the Individual</strong>, <strong>Government</strong>, and <strong>War</strong> to transform everyday British survival. Throughout the medieval era (c1000–c1500), the lack of printing presses and microscopes left physicians trapped inside Hippocrates’s Four Humours, Galen’s Theory of Opposites, astrology, and miasma. The first scientific turning point arrived in the Renaissance when Gutenberg’s printing press circulated Andreas Vesalius’s accurate human dissections (1543), mechanical water pumps inspired William Harvey’s proof of blood circulation (1628), and the 1660 Royal Society and early compound microscopes (Robert Hooke’s 1665 <em>Micrographia</em>) championed repeatable experiments over ancient authority.</p><p>In the nineteenth and twentieth centuries, Science and Technology delivered total transformation across disease, surgery, and diagnosis. High-magnification Victorian microscopes enabled <strong>Louis Pasteur</strong> to prove <strong>Germ Theory (1861)</strong> with swan-neck flasks and <strong>Robert Koch</strong> to isolate anthrax, TB (1882), and cholera (1883) on agar—directly unlocking Joseph Lister’s carbolic acid (1865), Ernst von Bergmann’s steam autoclaves (1886), sterile aseptic theatres, and Paul Ehrlich’s chemical magic bullet <strong>Salvarsan 606 (1909)</strong>. After 1945, X-ray crystallography, physics, and computing produced the 1953 DNA double helix (Rosalind Franklin, Crick, Watson), the Human Genome Project (2003), Sir Godfrey Hounsfield’s 1971 CT scanner, MRI magnets, targeted radiation therapy, cyclosporine organ transplants, and tremor-free robotic keyhole surgery.</p><p>Nevertheless, Science and Technology never operated in a vacuum. First, pioneering <strong>Individuals</strong> and <strong>Chance</strong> frequently opened doors before scientific explanations existed: Edward Jenner proved safe cowpox vaccination in 1796 sixty years before Germ Theory, Dr John Snow mapped Soho’s 1854 Broad Street pump without seeing cholera bacteria, and Alexander Fleming spotted penicillin mould by chance in 1928 before Oxford’s Florey, Chain, and Heatley purified it (1940). Second, <strong>War</strong> dramatically accelerated technological scaling—turning Landsteiner’s blood groups into Oswald Robertson’s 1917 WWI blood banks and pushing $80 million in US wartime loans to mass-produce 2.3 million penicillin doses for D-Day (1944). Third, <strong>Government</strong> was essential to enforce and fund science for ordinary Britons: passing the 1853 compulsory Vaccination Act, the compulsory 1875 Public Health Act, the 1968 Medicines Act after thalidomide, and Aneurin Bevan’s universal <strong>National Health Service (1948)</strong>.</p><p>In conclusion, Science and Technology has indeed been the main factor driving medical progress since c1000: without Germ Theory, anaesthetics, antibiotics, DNA, and modern scanners, neither governments nor armies could conquer deadly disease. Yet science always relied on bold Individuals to discover, War to accelerate, and Government to deliver its benefits to every citizen.</p>',
    },
  },
  {
    num: 3,
    paperId: 'aqa_health_people_mock_3_paper',
    msId: 'aqa_health_people_mock_3_markscheme',
    seriesLabel: 'Hub Summative Mock Paper 3',
    subtitle: 'Liberal Welfare (1911–13), Penicillin (1928–44), Voluntary Hospitals vs NHS & Role of Government',
    sourceA: {
      label: 'Source A',
      title: '“The Right Ticket for You!” — Liberal Party National Insurance Poster (1913)',
      provenance:
        'A political campaign poster issued by the Liberal Publication Department in 1913 explaining the benefits of Chancellor David Lloyd George’s 1911 National Insurance Act to British voters (Public Domain).',
      image: '/images/aqa_health_people/l15_b3_national_insurance_1911.jpg',
      caption:
        'A large railway ticket advertises: “Male Worker Pays 4d, Employer Pays 3d, State Pays 2d — Benefits: 10s a week sick pay, Free Doctor, 30s Maternity Benefit.”',
    },
    q1: {
      stem: 'Study Source A. How useful is Source A to a historian studying the achievements and limitations of the Liberal Social Reforms (1906–1911)? Explain your answer using Source A and your contextual knowledge.',
      model:
        '<p>Source A is extraordinarily useful to a historian studying the Liberal Social Reforms because its own text unwittingly reveals both the groundbreaking generosity and the glaring exclusions of David Lloyd George’s 1911 National Insurance Act. In content, the giant ticket details the famous "ninepence for fourpence" contribution formula—worker 4d, employer 3d, state 2d—delivering ten shillings weekly sick pay, a thirty-shilling maternity grant, and access to a free "panel" doctor. From contextual knowledge, spurred by Charles Booth and Seebohm Rowntree’s poverty surveys (proving 28–30% lived in deprivation) and the Boer War fitness crisis (40% unfit volunteers), this scheme alongside 1906 Free School Meals and 1908 Old Age Pensions marked a historic break with Victorian Poor Law <em>laissez-faire</em>. Crucially, however, reading Source A’s own fine print—"Male Worker Pays 4d"—exposes its major limitation: the scheme insured wage-earners only, leaving working-class wives, children, elderly relatives, and hospital operations completely uncovered.</p><p>The provenance of Source A strengthens its historical value. Published in 1913 by the Liberal Publication Department itself, its clear persuasive purpose was to defend an initially unpopular tax deduction ("licking stamps") and win working-class votes against the rising Labour Party. Because it is celebratory party propaganda, it omits harsh gaps—such as sick pay stopping after twenty-six weeks and 1930s Great Depression misery—which eventually drove demand for the 1942 Beveridge Report and universal 1948 NHS.</p><p>Overall, Source A is highly useful primary evidence capturing both the pride and the real boundaries of Edwardian welfare reform.</p>',
    },
    q2: {
      tag: 'Part 4.1: Discovery & Development of Penicillin (1928–1945)',
      stem: 'Explain the significance of penicillin in the development of modern medicine in Britain.',
      model:
        '<p>Penicillin was one of the most significant medical breakthroughs in British history because it provided medicine’s first safe, broad-spectrum cure for everyday bacterial infections, saving millions of lives in both war and peace. In the short term (1940–1945), penicillin closed the great clinical gap left by nineteenth-century Germ Theory: although Pasteur and Koch had proved bacteria caused wound sepsis, doctors still had no general cure until Oxford scientists <strong>Howard Florey, Ernst Chain, and Norman Heatley</strong> rescued Alexander Fleming’s forgotten 1928 mould paper, purified penicillin powder in makeshift bedpans, and proved it cured infected mice (1940) and nearly saved policeman Albert Alexander (1941). Scaled rapidly by $80 million in US wartime government loans to Pfizer and Merck, deep-tank fermentation delivered 2.3 million doses for D-Day in June 1944—saving roughly 15% of wounded Allied soldiers from fatal gas gangrene and septicaemia.</p><p>In the longer term, penicillin’s significance transformed peacetime healthcare and the modern economy. Its success launched the booming post-war <strong>pharmaceutical industry</strong>, directly inspiring streptomycin (1943, the first cure for tuberculosis) and dozens of new antibiotics—though the 1957–61 thalidomide disaster forced strict clinical testing under Britain’s 1968 Medicines Act. Delivered free through the <strong>NHS (1948)</strong>, penicillin made routine cuts, pneumonia, and childbirth sepsis curable while making complex heart transplants and keyhole surgery safe. Even today, penicillin’s legacy shapes urgent debate as overuse drives <strong>antibiotic resistance</strong> (such as MRSA superbugs), exactly as Fleming warned in his 1945 Nobel lecture.</p>',
    },
    q3: {
      tag: 'Part 2.2 vs Part 4.4: 18th-Century Voluntary Hospitals vs the 1948 NHS',
      stem: 'Explain two ways in which eighteenth-century voluntary hospitals and Britain’s National Health Service (1948) were different.',
      model:
        '<p>One fundamental difference between eighteenth-century voluntary hospitals and the 1948 National Health Service lay in <strong>funding and universal access</strong>. Following Henry VIII’s closure of monastic hospices, voluntary hospitals such as Guy’s (1724), St George’s (1733), and Thomas Coram’s Foundling Hospital (1741) relied entirely on private subscriptions from wealthy Enlightenment merchants and philanthropists. Consequently, patients generally needed a subscriber’s ticket of recommendation, and hospitals turned away infectious sufferers, pregnant women, and the "undeserving" poor. By contrast, born out of Second World War social solidarity and the 1942 Beveridge Report, Aneurin Bevan’s <strong>National Health Service (5 July 1948)</strong> nationalised over 2,600 hospitals and funded healthcare universally through general taxation and National Insurance—guaranteeing free hospital, GP, maternity, dental, and optical treatment at the point of use as a citizen’s right rather than charity.</p><p>A second dramatic difference lay in <strong>medical science and patient outcomes</strong>. Although eighteenth-century voluntary hospitals marked real progress over medieval prayer wards by employing doctors and teaching medical students like John Hunter’s pupils, they still operated without anaesthetics, Germ Theory, antiseptics, or antibiotics—meaning up to half of surgical patients died from sepsis and bloodletting remained common. In 1948, NHS hospitals immediately delivered modern aseptic operating theatres, blood transfusions, mass-produced penicillin, childhood vaccines, and later CT/MRI scanners and keyhole surgery—slashing maternal and infant deaths and helping British life expectancy climb from sixty-six in 1948 to over eighty today.</p>',
    },
    q4: {
      tag: 'AQA 7-Factor Synoptic Essay: Government',
      stem: 'Has Government been the main factor in improving public health in Britain since c1000? Explain your answer with reference to Government and other factors.',
      model:
        '<p><strong>Government</strong> has been the single most decisive factor in delivering nationwide improvements to British public health since c1000—because only parliamentary law and national taxation could force clean water, sewers, and universal care across every city—yet across most centuries governments hesitated until pushed into action by <strong>Science and Technology</strong>, <strong>Role of the Individual</strong>, and <strong>War</strong>. During the medieval and early modern periods (c1000–c1800), limited central government left urban public health weak: King Edward III’s 1349 writ and Parliament’s 1388 Statute of Cambridge lacked local tax funding or inspectors, leaving towns far dirtier than wealthy abbeys like Canterbury Priory (1165). Even when London’s 1665 Lord Mayor’s Orders tightened forty-day quarantine during the Great Plague, national action stayed temporary.</p><p>Across the nineteenth and twentieth centuries, transforming government attitudes drove Britain’s greatest public health leaps. Early Victorian MPs initially clung to <em>laissez-faire</em>, leaving the 1848 Public Health Act purely voluntary and sacking Edwin Chadwick in 1854. After the 1858 Great Stink choked Westminster and the 1867 Reform Act enfranchised one million urban working-class men, however, Parliament funded Joseph Bazalgette’s £3 million London sewers and passed Benjamin Disraeli’s compulsory <strong>1875 Public Health Act</strong>—legally forcing every council to supply clean piped water, underground sewers, rubbish collection, and Medical Officers of Health, eliminating British cholera forever. In the twentieth century, the state expanded from clean streets into direct citizen welfare: passing the 1906–11 Liberal Social Reforms (Free School Meals, 1908 Pensions, 1911 National Insurance), launching Aneurin Bevan’s free tax-funded <strong>National Health Service (5 July 1948)</strong>, enforcing drug testing via the 1968 Medicines Act, and leading modern preventative campaigns including the 2007 indoor smoking ban, 2018 sugar tax, and 2020–21 NHS COVID-19 mass vaccination.</p><p>Crucially, however, Government rarely invented solutions on its own; it depended constantly on interacting factors. <strong>Role of the Individual</strong> and <strong>Communication</strong> shamed MPs into acting—from Edwin Chadwick’s 1842 Report, Dr John Snow’s 1854 Broad Street pump map, and <em>Punch’s</em> 1852–58 cartoons to Charles Booth, Seebohm Rowntree, and Sir William Beveridge’s 600,000-copy 1942 Report. Equally vital, <strong>Science and Technology</strong> told governments what actually worked: Louis Pasteur’s <strong>1861 Germ Theory</strong> shattered miasma excuses, Portland cement enabled Bazalgette’s tunnels, and Sir Richard Doll’s 1950 lung-cancer proof underpinned fifty years of anti-smoking laws. Finally, <strong>War</strong> repeatedly broke political inertia—from the Boer War fitness crisis (40% unfit recruits) triggering Liberal Reforms to WWII evacuation, rationing, and Blitz solidarity making the universal NHS unstoppable.</p><p>In conclusion, Government was the indispensable main factor in improving public health across Britain since c1000: Snow’s 1854 map alone did not build sewers, and voluntary charity alone could not cure working-class families in 1938. Only compulsory state laws and tax funding—guided by Science, pushed by Individuals, and accelerated by War—finally delivered clean cities and universal healthcare to all.</p>',
    },
  },
];

function renderRuledLines(n) {
  return Array.from({ length: n })
    .map(() => '<div class="ruled-line"></div>')
    .join('');
}

function buildMockQuestionBookletHtml(mock) {
  const srcAB64 = getBase64Image(mock.sourceA.image);

  const renderInteriorPage = (pageNum, innerHtml, turnOver = true) => `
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
<html lang="en-GB">
<head>
  <meta charset="UTF-8">
  <title>${esc(mock.seriesLabel)}: Britain: Health and the People (AQA 8145/2A/A) | The History Revision Hub</title>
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
    .src-box { border: 1.5px solid #000000; padding: 10px 12px; margin-bottom: 10px; background: #fafafa; }
    .src-head { font-size: 10pt; font-weight: 700; border-bottom: 1.2px solid #000; padding-bottom: 4px; margin-bottom: 6px; text-transform: uppercase; }
    .src-prov { font-size: 8.8pt; font-style: italic; margin-bottom: 8px; color: #111; line-height: 1.35; }
    .src-img-wrap { height: 125mm; background: #ffffff; border: 1px solid #000; display: flex; align-items: center; justify-content: center; overflow: hidden; padding: 6px; }
    .src-img-wrap img { max-width: 100%; max-height: 100%; object-fit: contain; filter: grayscale(100%) contrast(1.1); }
    .src-cap { font-size: 8.8pt; color: #111; margin-top: 8px; line-height: 1.38; }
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
          <div style="font-size: 10pt; font-weight: 700; border: 1.5px solid #000; padding: 2px 8px;">8145/2A/A</div>
        </div>

        <table style="width: 100%; border-collapse: collapse; margin-bottom: 15px; font-size: 9.5pt;">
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
            <span style="font-size: 9.2pt; font-weight: 700; text-transform: uppercase; letter-spacing: 0.4px;">GCSE (9–1) History Practice Examination &bull; ${esc(mock.seriesLabel)}</span>
            <span style="font-size: 7.6pt; font-weight: 700; text-transform: uppercase; border: 1.2px solid #000; padding: 1.5px 6px; letter-spacing: 0.4px;">Independent Practice Paper &bull; Not Endorsed by AQA</span>
          </div>
          <h1 style="font-size: 18.5pt; margin: 6px 0 4px 0;">Paper 2 Section A: Thematic Study</h1>
          <div style="font-size: 12.2pt; font-weight: 700; margin-bottom: 6px;">Option AA: Britain: Health and the people: c1000 to the present day</div>
          <div style="font-size: 9.0pt; color: #222;">Focus: ${esc(mock.subtitle)}</div>
          <div style="margin-top: 12px; display: flex; justify-content: space-between; border-top: 1.5px solid #000; padding-top: 8px; font-size: 10.5pt; font-weight: 700;">
            <span>Time allowed: 1 hour (60 minutes)</span>
            <span>Total marks: 40 + 4 SPaG = 44 marks</span>
          </div>
        </div>

        <div style="border: 1.2px solid #000; padding: 10px 14px; margin-bottom: 12px; font-size: 9.4pt; line-height: 1.48;">
          <div style="font-weight: 700; margin-bottom: 4px; text-transform: uppercase;">Instructions</div>
          <ul style="margin: 0; padding-left: 18px;">
            <li>Use black ink or black ball-point pen.</li>
            <li>Answer <strong>ALL FOUR questions</strong> (Questions 01 to 04).</li>
            <li>Study <strong>Source A</strong> printed on Page 2 carefully before answering Question 01.</li>
            <li>Write your answers in the spaces provided in this booklet.</li>
          </ul>
        </div>

        <div style="border: 1.2px solid #000; padding: 10px 14px; font-size: 9.4pt; line-height: 1.48;">
          <div style="font-weight: 700; margin-bottom: 4px; text-transform: uppercase;">Information &amp; Mark Allocation</div>
          <table style="width: 100%; border-collapse: collapse; font-size: 9pt; margin-top: 4px;">
            <tr style="background: #f1f5f9;">
              <th style="border: 1px solid #000; padding: 4px 6px; text-align: left;">Question</th>
              <th style="border: 1px solid #000; padding: 4px 6px; text-align: left;">AQA Paper 2A Skill Focus</th>
              <th style="border: 1px solid #000; padding: 4px 6px; text-align: center;">Marks</th>
              <th style="border: 1px solid #000; padding: 4px 6px; text-align: center;">Score</th>
            </tr>
            <tr><td style="border: 1px solid #000; padding: 4px 6px;"><strong>01</strong></td><td style="border: 1px solid #000; padding: 4px 6px;">How useful is Source A? (Content + Provenance + Own Knowledge, AO3)</td><td style="border: 1px solid #000; padding: 4px 6px; text-align: center;">8</td><td style="border: 1px solid #000; padding: 4px 6px;"></td></tr>
            <tr><td style="border: 1px solid #000; padding: 4px 6px;"><strong>02</strong></td><td style="border: 1px solid #000; padding: 4px 6px;">Explain the significance of an individual, event or breakthrough (AO1/AO2)</td><td style="border: 1px solid #000; padding: 4px 6px; text-align: center;">8</td><td style="border: 1px solid #000; padding: 4px 6px;"></td></tr>
            <tr><td style="border: 1px solid #000; padding: 4px 6px;"><strong>03</strong></td><td style="border: 1px solid #000; padding: 4px 6px;">Explain two ways in which two periods were similar or different (AO1/AO2)</td><td style="border: 1px solid #000; padding: 4px 6px; text-align: center;">8</td><td style="border: 1px solid #000; padding: 4px 6px;"></td></tr>
            <tr><td style="border: 1px solid #000; padding: 4px 6px;"><strong>04</strong></td><td style="border: 1px solid #000; padding: 4px 6px;">Factor evaluation essay across eras + Spelling, Punctuation &amp; Grammar (SPaG)</td><td style="border: 1px solid #000; padding: 4px 6px; text-align: center;">16 + 4</td><td style="border: 1px solid #000; padding: 4px 6px;"></td></tr>
            <tr style="background: #f1f5f9; font-weight: 700;"><td colspan="2" style="border: 1px solid #000; padding: 4px 6px;">TOTAL FOR PAPER 2 SECTION A (8145/2A/A)</td><td style="border: 1px solid #000; padding: 4px 6px; text-align: center;">44</td><td style="border: 1px solid #000; padding: 4px 6px;"></td></tr>
          </table>
        </div>
      </div>

      <div style="border-top: 1.5px solid #000; padding-top: 8px; display: flex; flex-direction: column; align-items: center; gap: 6px;">
        ${BARCODE_SVG}
        <div style="font-size: 7.4pt; color: #333; text-align: center; line-height: 1.35;">
          <strong>Independent Practice Paper &bull; Not endorsed by AQA.</strong> AQA is a registered trademark of AQA Education. The History Revision Hub (historyrevisionhub.co.uk) is an independent educational publisher and is not affiliated with, endorsed by, or approved by AQA Education.
        </div>
      </div>
    </div>
  </div>

  <!-- PAGE 2: SOURCE A INSERT (FULL-PAGE CRISP MONOCHROME HISTORICAL SOURCE) -->
  ${renderInteriorPage(
    2,
    `
    <div class="q-banner"><span>SOURCES INSERT &bull; OPTION AA (8145/2A/A)</span><span>STUDY SOURCE A CAREFULLY</span></div>
    <div class="src-box" style="flex: 1; display: flex; flex-direction: column; justify-content: flex-start;">
      <div class="src-head">${esc(mock.sourceA.label)} &bull; ${esc(mock.sourceA.title)}</div>
      <div class="src-prov">${esc(mock.sourceA.provenance)}</div>
      <div class="src-img-wrap"><img src="${srcAB64}" alt="${esc(mock.sourceA.title)}"></div>
      <div class="src-cap"><strong>Visual Description:</strong> ${esc(mock.sourceA.caption)}</div>
    </div>
    <div style="font-size: 8.5pt; font-weight: 700; text-align: center; margin-top: 2px;">
      END OF SOURCES INSERT &bull; TURN TO PAGE 3 FOR QUESTION 01
    </div>`,
    true,
  )}

  <!-- PAGES 3–4: QUESTION 01 (8 MARKS) -->
  ${renderInteriorPage(
    3,
    `
    <div class="q-banner"><span>QUESTION 01 &bull; SOURCE A UTILITY</span><span>8 MARKS &bull; 10 MINUTES</span></div>
    <div class="q-stem"><strong>01</strong> &nbsp;${esc(mock.q1.stem)}</div>
    <div class="q-marks">[8 marks]</div>
    <div class="ruled-wrap">${renderRuledLines(21)}</div>`,
    true,
  )}
  ${renderInteriorPage(
    4,
    `
    <div class="q-banner"><span>QUESTION 01 (CONTINUED)</span><span>8 MARKS</span></div>
    <div class="ruled-wrap">${renderRuledLines(22)}</div>
    <div class="total-box">Mark for Question 01: &nbsp;&nbsp;&nbsp;&nbsp;&nbsp; / 8</div>`,
    true,
  )}

  <!-- PAGES 5–6: QUESTION 02 (8 MARKS) -->
  ${renderInteriorPage(
    5,
    `
    <div class="q-banner"><span>QUESTION 02 &bull; EXPLAIN SIGNIFICANCE</span><span>8 MARKS &bull; 10 MINUTES</span></div>
    <div class="q-stem"><strong>02</strong> &nbsp;${esc(mock.q2.stem)}</div>
    <div class="q-marks">[8 marks]</div>
    <div class="ruled-wrap">${renderRuledLines(21)}</div>`,
    true,
  )}
  ${renderInteriorPage(
    6,
    `
    <div class="q-banner"><span>QUESTION 02 (CONTINUED)</span><span>8 MARKS</span></div>
    <div class="ruled-wrap">${renderRuledLines(22)}</div>
    <div class="total-box">Mark for Question 02: &nbsp;&nbsp;&nbsp;&nbsp;&nbsp; / 8</div>`,
    true,
  )}

  <!-- PAGES 7–8: QUESTION 03 (8 MARKS) -->
  ${renderInteriorPage(
    7,
    `
    <div class="q-banner"><span>QUESTION 03 &bull; COMPARE TWO PERIODS</span><span>8 MARKS &bull; 10 MINUTES</span></div>
    <div class="q-stem"><strong>03</strong> &nbsp;${esc(mock.q3.stem)}</div>
    <div class="q-marks">[8 marks]</div>
    <div class="ruled-wrap">${renderRuledLines(21)}</div>`,
    true,
  )}
  ${renderInteriorPage(
    8,
    `
    <div class="q-banner"><span>QUESTION 03 (CONTINUED)</span><span>8 MARKS</span></div>
    <div class="ruled-wrap">${renderRuledLines(22)}</div>
    <div class="total-box">Mark for Question 03: &nbsp;&nbsp;&nbsp;&nbsp;&nbsp; / 8</div>`,
    true,
  )}

  <!-- PAGES 9–11: QUESTION 04 (16 MARKS + 4 SPaG) -->
  ${renderInteriorPage(
    9,
    `
    <div class="q-banner"><span>QUESTION 04 &bull; 7-FACTOR EXTENDED ESSAY</span><span>16 MARKS + 4 SPaG &bull; 25 MINUTES</span></div>
    <div class="q-stem"><strong>04</strong> &nbsp;${esc(mock.q4.stem)}</div>
    <div class="q-marks">[16 marks] [SPaG: 4 marks]</div>
    <div class="ruled-wrap">${renderRuledLines(20)}</div>`,
    true,
  )}
  ${renderInteriorPage(
    10,
    `
    <div class="q-banner"><span>QUESTION 04 (CONTINUED)</span><span>16 MARKS + 4 SPaG</span></div>
    <div class="ruled-wrap">${renderRuledLines(25)}</div>`,
    true,
  )}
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
    <div class="q-banner"><span>EXTRA SPACE &amp; END OF QUESTIONS</span><span>TOTAL FOR SECTION A = 40 + 4 SPaG = 44 MARKS</span></div>
    <div class="ruled-wrap" style="flex: 0 0 auto; margin-bottom: 12px;">${renderRuledLines(14)}</div>
    <div style="border: 1.5px solid #000; padding: 11px 14px; font-size: 9.2pt; line-height: 1.5; margin-top: auto;">
      <div style="font-weight: 700; text-transform: uppercase; margin-bottom: 5px;">Final 5-Minute AQA Paper 2A Proofreading &amp; SPaG Checklist</div>
      <div>&#9633; <strong>Q01 (8m):</strong> Did I evaluate Content, Provenance (strictly at its exact date), and Own Knowledge for Source A—without lazily dismissing cartoons?</div>
      <div>&#9633; <strong>Q02 (8m):</strong> Did I explain BOTH short-term impact at the time AND long-term significance across later centuries?</div>
      <div>&#9633; <strong>Q03 (8m):</strong> Did I develop two explicit comparisons grounded in the wider historical context of both periods?</div>
      <div>&#9633; <strong>Q04 (16m + 4 SPaG):</strong> Did I weigh the named factor against 2+ other AQA factors across 3+ eras, link how factors interacted, reach a sustained verdict, and spell terms (<em>Galen, Vesalius, vaccination, anaesthesia, carbolic, laissez-faire, penicillin, Beveridge</em>) accurately?</div>
    </div>`,
    false,
  )}
</body>
</html>`;
}

function buildMockMarkSchemeHtml(mock) {
  return `<!DOCTYPE html>
<html lang="en-GB">
<head>
  <meta charset="UTF-8">
  <title>${esc(mock.seriesLabel)} Mark Scheme &amp; Level 4 WAGOLLs — AQA 8145/2A/A</title>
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
    <h1 style="margin: 4px 0; font-size: 1.35rem;">${esc(mock.seriesLabel)} &mdash; AQA Paper 2A (8145/2A/A)</h1>
    <div style="font-size: 0.86rem; color: #e2e8f0;">Britain: Health and the People, c1000–Present &bull; 40 + 4 SPaG = 44 Marks Total &bull; ${esc(mock.subtitle)}</div>
  </div>

  <div class="card">
    <div class="q-head"><span class="q-title">Question 01 &bull; Source A Utility (${esc(mock.sourceA.title)})</span><span class="marks">8 Marks (AO3)</span></div>
    <div class="stem">${esc(mock.q1.stem)}</div>
    <div class="ladder"><strong>Level 2 (3–4m):</strong> Simple evaluation of content or provenance. <strong>Level 3 (5–6m):</strong> Developed evaluation combining content, provenance, and contextual knowledge. <strong>Level 4 (7–8m):</strong> Complex evaluation of content, exact-date provenance (nature/origin/purpose), and contextual knowledge reaching a reasoned utility judgement (~230–275w).</div>
    <div class="wagoll"><div class="w-label">Level 4 Grade 9 Model Answer (8 / 8 Marks):</div>${mock.q1.model}</div>
  </div>

  <div class="card">
    <div class="q-head"><span class="q-title">Question 02 &bull; Explain Significance (${esc(mock.q2.tag)})</span><span class="marks">8 Marks (AO1/AO2)</span></div>
    <div class="stem">${esc(mock.q2.stem)}</div>
    <div class="ladder"><strong>Level 2 (3–4m):</strong> Simple explanation of one aspect of significance. <strong>Level 3 (5–6m):</strong> Developed explanation covering two+ aspects of significance with specific evidence. <strong>Level 4 (7–8m):</strong> Complex explanation analysing how significance changed over time (short-term impact/limits AND long-term legacy across centuries, ~240–280w).</div>
    <div class="wagoll"><div class="w-label">Level 4 Grade 9 Model Answer (8 / 8 Marks):</div>${mock.q2.model}</div>
  </div>

  <div class="card">
    <div class="q-head"><span class="q-title">Question 03 &bull; Compare Two Periods (${esc(mock.q3.tag)})</span><span class="marks">8 Marks (AO1/AO2)</span></div>
    <div class="stem">${esc(mock.q3.stem)}</div>
    <div class="ladder"><strong>Level 2 (3–4m):</strong> Simple comparison identifying one similarity/difference. <strong>Level 3 (5–6m):</strong> Developed explanation of two explicit comparisons with factual detail. <strong>Level 4 (7–8m):</strong> Complex explanation of two thematic comparisons anchored in the broader historical context of both eras (~230–270w).</div>
    <div class="wagoll"><div class="w-label">Level 4 Grade 9 Model Answer (8 / 8 Marks):</div>${mock.q3.model}</div>
  </div>

  <div class="card">
    <div class="q-head"><span class="q-title">Question 04 &bull; 7-Factor Evaluation Essay (${esc(mock.q4.tag)})</span><span class="marks">16 Marks + 4 SPaG</span></div>
    <div class="stem">${esc(mock.q4.stem)}</div>
    <div class="ladder"><strong>Level 2 (5–8m):</strong> Explains named factor clearly. <strong>Level 3 (9–12m):</strong> Developed evaluation of named factor plus 1–2 other AQA factors across eras. <strong>Level 4 (13–16m):</strong> Complex evaluation of named factor + 2+ other AQA factors across 3+ eras, explicit interaction links between factors, and a sustained overall judgement (~460–560w).<br><strong>SPaG (0–4 Marks):</strong> Threshold (1m): reasonable accuracy; Intermediate (2–3m): considerable accuracy; <strong>High Performance (4m): consistent spelling, punctuation, grammar, and precise medical terminology throughout.</strong></div>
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
  console.log('📝 COMPILING 3× 44-MARK AQA PAPER 2A MASTERY EXAM PACK (8145/2A/A)');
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
              path: path.join(SCRATCH_PREVIEWS, `mock1_p${String(pNum).padStart(2, '0')}.png`),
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
  const fullPackPath = path.join(PUB_PDF_DIR, 'aqa_health_people_mastery_pack_FULL.pdf');
  fs.writeFileSync(fullPackPath, await mergedDoc.save());

  const parsedFull = await pdfParse(fs.readFileSync(fullPackPath));
  const mb = (fs.statSync(fullPackPath).size / (1024 * 1024)).toFixed(2);
  console.log(`✅ Merged Complete Mastery Exam Pack: ${parsedFull.numpages}p (${mb} MB) -> ${fullPackPath}`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
