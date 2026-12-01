/**
 * Part 4 (KT4) Lesson Data (Lessons 13–16)
 * AQA GCSE (9–1) History Paper 2 Section A (8145/2A/A):
 * Britain: Health and the People, c1000 to the Present Day
 * Part Four: Modern Medicine, c1900–Present
 */

const KT4_LESSONS = [
  // ==========================================================================
  // LESSON 13 (KT 4.1): Penicillin, Pharmaceuticals & Antibiotic Resistance
  // ==========================================================================
  {
    id: 'lesson_4_1',
    num: '13',
    ktNum: 4,
    prefix: 'KT 4.1',
    thematic_strand: 'Disease & Infection',
    title: 'KT 4.1: Modern Pharmaceutical Breakthroughs: Fleming, Florey, Chain, Penicillin & Antibiotic Resistance',
    enquiry: 'How did chance, teamwork, and the Second World War turn penicillin into a global medical revolution?',
    datesBadge: '1928–Present',
    topicLabel: 'Part 4 (KT4): Modern Medicine, c1900–Present',
    specification_anchor:
      '4.1 Modern treatment of disease: Discovery and development of penicillin: Alexander Fleming (1928), Howard Florey, Ernst Chain, and US wartime mass production; Development of the pharmaceutical industry, antibiotic resistance, and alternative treatments.',
    learning_objective:
      'Explain how Alexander Fleming (1928), Howard Florey, Ernst Chain, and US wartime mass production created penicillin, and evaluate the pharmaceutical industry, antibiotic resistance, and alternative treatments.',
    banner_image: '/images/aqa_health_people/l13_banner_penicillin_production.jpg',
    banner_caption:
      'Wartime British laboratory technicians purifying penicillin culture bottles during the Second World War (1944; IWM Public Domain).',
    bridges: ['Fleming’s 1928 Mould', 'Florey & Chain (Oxford)', 'US Mass Production', 'Pharma & Thalidomide', 'Resistance & Alternatives'],
    stages: [
      {
        stage: 1,
        date: 'Sep 1928',
        title: 'Alexander Fleming’s Chance Discovery (1928)',
        vss_heading: 'Fleming’s Chance Discovery (1928)',
        tag: '🧫 CHANCE DISCOVERY',
        actor: 'Dr Alexander Fleming (1881–1955)',
        trigger: 'A stray mould spore landing on an unwashed laboratory dish at St Mary’s Hospital, London.',
        desc: 'Alexander Fleming (1928) • Penicillium notatum • Staphylococcus • 1929 paper • failed to purify',
        connective: 'Revealed a natural bacteria-killer by chance, yet sat forgotten for a decade because Fleming lacked chemical skills and funding.',
        question: 'How did Fleming find penicillin in 1928, and why was it ignored for ten years?',
        level_4:
          'Returning from holiday in 1928, Alexander Fleming spotted Penicillium mould killing Staphylococcus bacteria on an unwashed dish; yet because he could not purify pure penicillin or win funding, his 1929 paper lay ignored for ten years.',
        image: '/images/aqa_health_people/l13_b1_fleming_lab_plates.jpg',
        image_alt: 'Archival photograph of Sir Alexander Fleming working with glass culture petri dishes in his laboratory at St Mary Hospital, London',
        caption:
          'Alexander Fleming inspecting glass bacterial culture plates inside his St Mary’s Hospital laboratory, London (Public Domain).',
        vss_mode: 'photo',
        vss_stat: '1928 London • Ignored for 10 Years',
        vss_html:
          '<strong>Alexander Fleming (1928)</strong> spotted penicillin mould killing bacteria by chance, yet lacked funds and chemistry to purify it.',
        paragraphs: [
          '<span class="para-ref">[1.1]</span> Haunted by WWI soldiers dying of infected wounds, Scottish bacteriologist <strong>Alexander Fleming</strong> spent the 1920s hunting natural germ-killers at St Mary’s Hospital, London. In September 1928, returning from holiday to a messy lab bench, Fleming noticed a fuzzy blue-green mould—<em>Penicillium notatum</em>—growing on an unwashed glass dish. Around the mould stood a clear ring where deadly <em>Staphylococcus</em> bacteria had completely dissolved.',
          '<span class="para-ref">[1.2]</span> Fleming named the mould juice <strong>penicillin</strong> and published his findings in 1929. Crucially, however, chance alone was not enough. Fleming was a bacteriologist, not a chemist, so he could not extract stable pure penicillin. He also failed to test it in living animals and lacked funding, so his paper gathered dust for ten years.',
        ],
      },
      {
        stage: 2,
        date: '1938–1941',
        title: 'Howard Florey, Ernst Chain & the Oxford Team',
        vss_heading: 'Florey, Chain & Oxford Trials',
        tag: '🧪 TEAMWORK AT OXFORD',
        actor: 'Howard Florey, Ernst Chain, Norman Heatley & Albert Alexander',
        trigger: 'Oxford scientists rediscovering Fleming’s article and purifying penicillin in makeshift laboratory vessels.',
        desc: 'Howard Florey • Ernst Chain • Norman Heatley • 8 mice (1940) • Albert Alexander (1941) • purification',
        connective: 'Proved penicillin cured deadly bacterial infections inside living humans—if only factories could produce enough.',
        question: 'How did Howard Florey, Ernst Chain, and their Oxford team prove penicillin worked?',
        level_4:
          'Oxford scientists Howard Florey, Ernst Chain, and Norman Heatley purified penicillin in makeshift bedpans, proved it saved four infected mice in 1940, and saw policeman Albert Alexander recover in 1941 before supplies ran out.',
        image: '/images/aqa_health_people/l13_b2_oxford_penicillin_vessel.jpg',
        image_alt: 'Archival museum photograph of an original glass penicillin fermentation culture vessel used by Howard Florey and Ernst Chain team at Oxford',
        caption:
          'Early Oxford surface-culture vessel used by Florey, Chain, and Heatley’s team to grow and extract tiny drops of pure penicillin (Wellcome Collection, CC BY 4.0).',
        vss_mode: 'caviglioli_svg',
        svgConfig: {
          type: 'flow',
          kicker: 'FROM OXFORD BEDPANS TO HUMAN PROOF',
          steps: [
            { label: '1938 Team', sub1: 'Florey & Chain', sub2: 'Heatley’s vessels' },
            { label: '1940 Mice', sub1: '4 treated lived', sub2: '4 untreated died' },
            { label: '1941 Human', sub1: 'Albert Alexander', sub2: 'Ran out of supply' },
          ],
        },
        vss_stat: '1940 Mice Lived • 1941 First Human Trial',
        vss_html:
          '<strong>Howard Florey</strong> and <strong>Ernst Chain</strong> purified penicillin at Oxford, proving it saved mice (1940) and nearly cured Albert Alexander (1941).',
        paragraphs: [
          '<span class="para-ref">[2.1]</span> In 1938, Australian pathologist <strong>Howard Florey</strong> and German-Jewish refugee biochemist <strong>Ernst Chain</strong> spotted Fleming’s forgotten 1929 article at Oxford University. Backed by modest grants and assisted by ingenious biochemist Norman Heatley, the team grew mould inside milk churns, bath tubs, and ceramic bedpans to extract pure brown penicillin powder. In May 1940, they injected eight mice with lethal bacteria: all four untreated mice died, while all four given penicillin survived.',
          '<span class="para-ref">[2.2]</span> In February 1941 came the first human test. Oxford policeman <strong>Albert Alexander</strong> was dying from blood poisoning after scratching his face on a rose thorn. Within days of penicillin injections, his fever dropped and wounds cleared dramatically. Tragically, even after the team recycled penicillin from his urine, their tiny handmade supply ran out and Alexander died—proving penicillin worked brilliantly, yet desperately needed industrial mass production.',
        ],
      },
      {
        stage: 3,
        date: '1941–1945',
        title: 'US Wartime Mass Production & D-Day',
        vss_heading: 'US Wartime Mass Production (1941–44)',
        tag: '🏭 WAR + GOVERNMENT',
        actor: 'Howard Florey, US Government & American Drug Firms',
        trigger: 'Second World War casualty needs persuading the US government to invest $80m in deep-tank fermentation.',
        desc: 'US wartime mass production • WWII • $80m US loans • Pfizer & Merck • corn-steep liquor • 2.3 million doses for D-Day',
        connective: 'Turned a rare laboratory powder into an abundant wonder drug that saved hundreds of thousands of Allied troops.',
        question: 'Why was US wartime mass production essential to penicillin’s success?',
        level_4:
          'Because bombed British factories were busy making weapons, Florey flew to the USA in 1941; after Pearl Harbor, US government funding backed Pfizer and Merck to mass-produce 2.3 million doses in deep tanks for D-Day (1944).',
        image: '/images/aqa_health_people/l13_b3_penicillin_ww2_poster.jpg',
        image_alt: 'Second World War Allied poster titled Penicillin Saves Soldiers Lives showing a wounded soldier alongside industrial production messaging',
        caption:
          'Second World War Allied campaign poster celebrating penicillin’s life-saving impact on battlefield wounds (Wellcome Collection, Public Domain).',
        vss_mode: 'photo',
        vss_stat: '2.3 Million Doses Ready for D-Day (1944)',
        vss_html:
          '<strong>US wartime mass production</strong> backed by government loans delivered 2.3 million doses of penicillin for D-Day in June 1944.',
        paragraphs: [
          '<span class="para-ref">[3.1]</span> Wartime Britain under Nazi Blitz bombing could not spare factories to brew mould, so Florey flew to America in July 1941. When the United States entered the Second World War in December 1941, saving wounded soldiers from gangrene became an urgent priority. The US government offered interest-free loans worth $80 million to giant American chemical companies including Pfizer, Merck, and Squibb to solve <strong>US wartime mass production</strong>.',
          '<span class="para-ref">[3.2]</span> American engineers replaced tiny bottles with giant deep-tank fermentation vats, fed the mould cheap corn-steep liquor, and discovered a super-yielding mould growing on a rotten Peoria cantaloupe melon. By June 1944, Allied medics carried <strong>2.3 million doses</strong> onto the D-Day beaches, saving roughly 15% of wounded troops who would otherwise have died. In 1945 Fleming, Florey, and Chain shared the Nobel Prize—having refused to patent penicillin so it belonged to humanity.',
        ],
      },
      {
        stage: 4,
        date: '1932–1990',
        title: 'The Pharmaceutical Industry & Drug Safety',
        vss_heading: 'Pharma Industry & Drug Safety',
        tag: '💊 BIG PHARMA & SAFETY',
        actor: 'Gerhard Domagk, Drug Companies & Medicines Regulators',
        trigger: 'Post-war explosion of antibiotics and synthetic drugs tempered by the 1957–61 thalidomide disaster.',
        desc: 'pharmaceutical industry • Prontosil (1932) • streptomycin (1943) • thalidomide tragedy • 1968 Medicines Act',
        connective: 'Delivered vaccines and cures for TB and infections while forcing strict government testing laws to protect patients.',
        question: 'How did the pharmaceutical industry grow, and what changed after thalidomide?',
        level_4:
          'Following Prontosil (1932), penicillin, and streptomycin for TB (1943), a global pharmaceutical industry produced hundreds of vaccines and antibiotics—yet the 1957–61 thalidomide birth-defect tragedy forced strict testing under the 1968 Medicines Act.',
        image: '/images/aqa_health_people/l13_b4_prontosil_ampoules.jpg',
        image_alt: 'Archival museum photograph of a 1930s box of five glass ampoules of Prontosil antibacterial sulphonamide drug',
        caption:
          'Box of Prontosil ampoules (1936–1940)—Gerhard Domagk’s 1932 sulphonamide "magic bullet" that helped launch the modern pharmaceutical industry (Wellcome Collection, CC BY 4.0).',
        vss_mode: 'caviglioli_svg',
        svgConfig: {
          type: 'balance',
          kicker: 'THE MODERN PHARMACEUTICAL INDUSTRY',
          leftTitle: 'LIFE-SAVING TRIUMPHS',
          leftPoints: ['Prontosil & penicillin', 'Streptomycin cured TB', 'Polio & measles vaccines'],
          rightTitle: 'RISKS & REGULATION',
          rightPoints: ['Thalidomide (1957–61)', '10,000 babies harmed', '1968 Medicines Act safety'],
        },
        vss_stat: '1943 Streptomycin • 1968 Safety Act',
        vss_html:
          'The <strong>pharmaceutical industry</strong> delivered antibiotics and vaccines, while the thalidomide tragedy forced strict 1968 testing laws.',
        paragraphs: [
          '<span class="para-ref">[4.1]</span> Penicillin’s wartime triumph—building on German scientist Gerhard Domagk’s 1932 sulphonamide drug <strong>Prontosil</strong>—triggered a massive global <strong>pharmaceutical industry</strong>. Funded by profits and university labs, firms developed streptomycin (1943, the first cure for tuberculosis), tetracycline, insulin, heart drugs, and mass childhood vaccines against polio, diphtheria, and measles. Everyday cuts and chest infections ceased to be death sentences.',
          '<span class="para-ref">[4.2]</span> Yet rapid drug production also exposed terrifying risks. Between 1957 and 1961, thousands of pregnant mothers were prescribed a poorly tested morning-sickness pill called <strong>thalidomide</strong>, leaving over 10,000 babies worldwide born with severely shortened or missing limbs. Public outrage forced governments to tighten regulation permanently: Britain’s <strong>1968 Medicines Act</strong> required years of rigorous clinical trials before any new drug could reach pharmacies.',
        ],
      },
      {
        stage: 5,
        date: '1980–Present',
        title: 'Antibiotic Resistance & Alternative Treatments',
        vss_heading: 'Antibiotic Resistance & Alternatives',
        tag: '🦠 SUPERBUGS & HOLISTIC CARE',
        actor: 'Modern NHS Doctors, Patients & Complementary Therapists',
        trigger: 'Over-prescribing antibiotics breeding resistant superbugs while patients also explore complementary therapies.',
        desc: 'antibiotic resistance • MRSA superbugs • unfinished courses • alternative treatments • acupuncture & homeopathy',
        connective: 'Reminded modern medicine that bacteria constantly evolve, pushing stricter prescribing alongside holistic patient choices.',
        question: 'Why are antibiotic resistance and alternative treatments modern health debates?',
        level_4:
          'Over-prescribing and unfinished pill courses bred antibiotic resistance such as MRSA superbugs, while fears of chemical side-effects and stress led many Britons to try alternative treatments like acupuncture and herbalism alongside NHS care.',
        image: '/images/aqa_health_people/l13_b5_mrsa_superbug_sem.jpg',
        image_alt: 'Coloured scanning electron micrograph showing clusters of MRSA methicillin-resistant Staphylococcus aureus superbug bacteria',
        caption:
          'Scanning electron micrograph of MRSA superbug bacteria—which evolved resistance to standard antibiotics through overuse (CDC / Public Domain).',
        vss_mode: 'caviglioli_svg',
        svgConfig: {
          type: 'flow',
          kicker: 'HOW ANTIBIOTIC RESISTANCE DEVELOPS',
          steps: [
            { label: 'Overuse', sub1: 'Prescribed for colds', sub2: 'Unfinished courses' },
            { label: 'Survival', sub1: 'Strongest bacteria', sub2: 'Survive & mutate' },
            { label: 'Superbugs', sub1: 'MRSA spreads', sub2: 'Harder to cure' },
          ],
        },
        vss_stat: 'MRSA Superbugs • Holistic Choices',
        vss_html:
          'Overuse bred <strong>antibiotic resistance</strong> (MRSA), while many modern patients also explore <strong>alternative treatments</strong> like acupuncture.',
        paragraphs: [
          '<span class="para-ref">[5.1]</span> In his 1945 Nobel speech, Alexander Fleming already warned of a looming danger: <strong>antibiotic resistance</strong>. Whenever doctors over-prescribed antibiotics for viral colds (which antibiotics cannot kill), farmers fed them to livestock, or patients stopped taking pills early, the toughest mutated bacteria survived and multiplied. By the late twentieth century, hospital "superbugs" like <strong>MRSA</strong> resisted standard penicillin, forcing strict NHS hand-hygiene rules and careful prescribing.',
          '<span class="para-ref">[5.2]</span> Alongside high-tech pharmaceuticals, late twentieth-century Britain also saw growing interest in <strong>alternative treatments</strong>—including acupuncture, aromatherapy, osteopathy, herbalism, and homeopathy. Worried by chemical side-effects or seeking calm relief for chronic pain and stress, millions tried complementary therapies. While scientists warn that unproven remedies must never replace life-saving antibiotics or cancer care, many NHS clinics now accept proven complementary options like acupuncture for pain management.',
        ],
      },
    ],
    sources: [
      {
        letter: 'A',
        title: 'Alexander Fleming’s Original Penicillium Notatum Culture Plate (1928)',
        type: 'image',
        image: '/images/aqa_health_people/l13_s1_fleming_petri_dish.jpg',
        image_alt: 'Archival photograph of Alexander Fleming original glass culture dish showing a white mould colony surrounded by a clear germ-free zone killing Staphylococcus bacteria',
        caption:
          'Alexander Fleming’s preserved 1928 culture dish showing the white Penicillium mould creating a clear bacteria-free halo (Wellcome Collection, CC BY 4.0).',
        provenance: 'Original glass bacterial culture plate preserved from Alexander Fleming’s laboratory at St Mary’s Hospital, London, September 1928.',
        question_badge: 'AQA Visual Utility',
        question: 'How useful is Source A to a historian studying the role of chance in the discovery of penicillin?',
        model_answer:
          'Source A is highly useful because it shows the literal physical moment of chance—a stray mould colony creating a clear ring where deadly Staphylococcus died—while contextual knowledge reminds us it took Fleming’s trained eye plus Florey and Chain’s later teamwork to turn chance into a cure.',
        context:
          'Fleming preserved this exact glass dish in formalin as a keepsake—yet for ten years nobody turned the mould into an injectable medicine.',
        discussion_prompt:
          'Would penicillin have changed medicine if Fleming had simply washed out Source A in September 1928—or if Florey and Chain had never read his 1929 paper?',
      },
      {
        letter: 'B',
        title: 'Oxford University Makeshift Penicillin Extraction Plant (1940)',
        type: 'image',
        image: '/images/aqa_health_people/l13_s2_florey_chain_apparatus.jpg',
        image_alt: '1940 archival photograph of Norman Heatley makeshift laboratory apparatus at Oxford combining milk churns, glass bottles, rubber tubing, and bookshelves to extract penicillin',
        caption:
          'Norman Heatley’s improvised 1940 Oxford penicillin extraction apparatus built from milk churns, glass jars, and bookshelves (Wellcome Collection, CC BY 4.0).',
        provenance: 'Photograph taken inside the Sir William Dunn School of Pathology, Oxford University, 1940.',
        question_badge: 'Teamwork & Limits',
        question: 'What does Source B reveal about the difficulties facing Florey and Chain in Oxford in 1940?',
        model_answer:
          'The tangled glass jars, rubber tubes, and milk churns stacked on makeshift wooden shelves show how desperately underfunded the Oxford team were in wartime Britain—explaining why supplies ran out during Albert Alexander’s 1941 trial and why US industrial mass production was essential.',
        context:
          'Six "Penicillin Girls" worked long shifts tending hundreds of ceramic bedpans at Oxford to harvest just a few grams of pure brown powder.',
        discussion_prompt:
          'Why does Source B prove that Alexander Fleming alone should never get 100% of the credit for penicillin?',
      },
      {
        letter: 'C',
        title: 'Howard Florey Reflects on Why US Wartime Production Was Essential (1944)',
        type: 'text',
        quote:
          'In 1941 British chemical companies were stretched to the limit making explosives and aircraft fuel under nightly German air raids. Only when American government laboratories in Peoria and giant firms like Pfizer poured millions of dollars into deep-tank fermentation did our Oxford curiosity become a flood of life-saving medicine for every Allied soldier.',
        provenance: 'Adapted from wartime reflections by Professor Howard Florey on the Anglo-American penicillin partnership, 1944.',
        question_badge: 'War & Government',
        question: 'How does Source C explain the interaction between War, Government, and Science in developing penicillin?',
        model_answer:
          'Florey explains that while British scientists proved penicillin worked, WWII bombing left British firms unable to scale it; American government funding and pharmaceutical technology turned a laboratory discovery into mass-produced wartime medicine.',
        context:
          'US wartime output jumped from enough penicillin to treat just 100 patients in early 1943 to 2.3 million doses by D-Day in June 1944.',
        discussion_prompt:
          'How long might penicillin have taken to reach ordinary British patients if the Second World War had never happened?',
      },
      {
        letter: 'D',
        title: 'Alexander Fleming’s Nobel Prize Warning on Antibiotic Resistance (11 December 1945)',
        type: 'text',
        quote:
          'The time may come when penicillin can be bought by anyone in the shops. Then there is the danger that the ignorant man may easily underdose himself and, by exposing his microbes to non-lethal quantities of the drug, make them resistant.',
        provenance: 'Adapted from Sir Alexander Fleming’s Nobel Prize Lecture delivered in Stockholm, 11 December 1945.',
        question_badge: 'Foresight & Continuity',
        question: 'Why does Source D sound remarkably relevant to twenty-first-century NHS doctors?',
        model_answer:
          'In 1945 itself, Fleming accurately predicted that misusing antibiotics or stopping courses early would train bacteria to evolve antibiotic resistance—the exact mechanism behind modern hospital superbugs like MRSA.',
        context:
          'Britain quickly restricted antibiotics to doctor prescriptions, yet decades of global overuse in medicine and farming still produced dangerous resistant strains.',
        discussion_prompt:
          'Why do modern NHS campaigns tell patients to finish every prescribed antibiotic course and never demand antibiotics for viral colds?',
      },
      {
        letter: 'E',
        title: 'British Medical Association Statement on Complementary & Alternative Treatments (1993)',
        type: 'text',
        quote:
          'Millions of British patients now seek relief through acupuncture, osteopathy, and herbalism alongside NHS treatment, particularly for chronic back pain or stress. While doctors must insist that life-threatening diseases receive scientifically proven medicine, constructive dialogue with properly regulated complementary therapists benefits patient wellbeing.',
        provenance: 'Adapted from a British Medical Association (BMA) report on Complementary Medicine, London, 1993.',
        question_badge: 'Modern Debates',
        question: 'What does Source E show about changing medical attitudes towards alternative treatments by the 1990s?',
        model_answer:
          'Source E shows that rather than dismissing all non-drug approaches as quackery, Britain’s BMA acknowledged growing public demand for regulated complementary therapies alongside evidence-based NHS medicine, provided serious illnesses still receive proven scientific care.',
        context:
          'Modern British patients often combine NHS pharmaceuticals with osteopathy or acupuncture for chronic conditions that pills alone cannot easily resolve.',
        discussion_prompt:
          'How do regulated modern complementary therapies differ from eighteenth-century unregulated quackery?',
      },
    ],
    vocab: [
      { term: 'Penicillin', definition: 'World’s first mass-produced antibiotic, discovered by Alexander Fleming (1928) and purified by Florey and Chain (1940).' },
      { term: 'Alexander Fleming', definition: 'Scottish bacteriologist who spotted Penicillium mould killing Staphylococcus bacteria by chance at St Mary’s Hospital in 1928.' },
      { term: 'Howard Florey & Ernst Chain', definition: 'Oxford scientists who rediscovered Fleming’s paper, purified penicillin with Norman Heatley, and ran 1940–41 animal and human trials.' },
      { term: 'Mass production', definition: 'US wartime government-funded deep-tank fermentation (1941–44) producing 2.3 million penicillin doses for D-Day.' },
      { term: 'Pharmaceutical industry', definition: 'Global commercial drug-making sector that expanded rapidly after 1945 producing antibiotics, vaccines, and synthetic medicines.' },
      { term: 'Thalidomide', definition: 'Poorly tested morning-sickness pill (1957–61) that caused 10,000 birth defects and led to strict drug testing under the 1968 Medicines Act.' },
      { term: 'Antibiotic resistance', definition: 'Evolution of bacteria such as MRSA superbugs that survive standard antibiotics due to over-prescribing and unfinished courses.' },
      { term: 'Alternative treatments', definition: 'Non-conventional therapies such as acupuncture, homeopathy, osteopathy, and herbalism used alongside or outside drug medicine.' },
    ],
    vocab_cloze_text:
      'In 1928, [Alexander Fleming] spotted [Penicillin] mould by chance, yet it took [Howard Florey & Ernst Chain] at Oxford and US wartime [Mass production] to deliver millions of doses for D-Day. Afterwards, the global [Pharmaceutical industry] boomed—though the [Thalidomide] disaster forced strict 1968 testing laws—while modern doctors battle [Antibiotic resistance] alongside growing interest in [Alternative treatments].',
    quiz: [
      { stage: 1, q: 'In what year did Alexander Fleming notice Penicillium mould killing bacteria on an unwashed dish?', a: '1928', options: ['1928', '1941', '1909', '1948'], explanation: 'Fleming spotted Penicillium notatum killing Staphylococcus at St Mary’s Hospital in September 1928.' },
      { stage: 1, q: 'Which deadly bacteria had dissolved around the blue-green mould on Fleming’s dish?', a: 'Staphylococcus bacteria', options: ['Staphylococcus bacteria', 'Cholera bacilli', 'Anthrax spores', 'Smallpox virus'], explanation: 'A clear bacteria-free halo surrounded the mould where Staphylococcus germs had died.' },
      { stage: 1, q: 'Why did Fleming’s 1929 penicillin paper sit ignored for ten years?', a: 'He could not extract stable pure penicillin and lacked funding', options: ['He could not extract stable pure penicillin and lacked funding', 'Penicillin killed every test mouse', 'The government banned mould research', 'Antibiotics were already sold everywhere'], explanation: 'Fleming could not extract stable pure penicillin and never tested it inside infected animals.' },
      { stage: 1, q: 'At which London hospital did Alexander Fleming make his 1928 discovery?', a: 'St Mary’s Hospital, London', options: ['St Mary’s Hospital, London', 'St George’s Hospital', 'Park Hospital, Manchester', 'Glasgow Royal Infirmary'], explanation: 'Fleming worked in a cluttered laboratory at St Mary’s Hospital in Paddington, London.' },
      { stage: 2, q: 'Which two Oxford scientists led the team that purified penicillin from 1938?', a: 'Howard Florey and Ernst Chain', options: ['Howard Florey and Ernst Chain', 'James Watson and Francis Crick', 'Paul Ehrlich and Sahachiro Hata', 'Harold Gillies and Archibald McIndoe'], explanation: 'Pathologist Howard Florey, biochemist Ernst Chain, and Norman Heatley purified pure penicillin powder.' },
      { stage: 2, q: 'What happened in the Oxford team’s landmark May 1940 test on eight infected mice?', a: 'All four treated mice lived while four untreated mice died', options: ['All four treated mice lived while four untreated mice died', 'All eight mice recovered naturally', 'Only one treated mouse survived', 'Penicillin failed completely'], explanation: 'The 1940 mouse trial proved purified penicillin cured deadly bacterial infections inside living bodies.' },
      { stage: 2, q: 'Who was the Oxford policeman who became the first human tested with penicillin in February 1941?', a: 'Albert Alexander', options: ['Albert Alexander', 'James Phipps', 'Jamie Greenlees', 'Joseph Meister'], explanation: 'Dying from a scratched face infection, Albert Alexander recovered rapidly until Oxford’s tiny supply ran out.' },
      { stage: 2, q: 'What makeshift containers did Norman Heatley’s Oxford team use to grow mould?', a: 'Milk churns, bath tubs, and ceramic bedpans', options: ['Milk churns, bath tubs, and ceramic bedpans', 'Steel brewery vats', 'Swan-neck glass flasks', 'Steam autoclaves'], explanation: 'Short of wartime equipment, Heatley improvised ceramic bedpans and milk churns to harvest tiny drops.' },
      { stage: 3, q: 'Why did Howard Florey fly to the United States in July 1941?', a: 'Bombed British factories could not mass-produce penicillin', options: ['Bombed British factories could not mass-produce penicillin', 'British doctors refused antibiotics', 'Fleming lived in New York', 'Only America grew mould'], explanation: 'With British industry focused on war production under the Blitz, Florey sought American industrial backing.' },
      { stage: 3, q: 'How much in interest-free loans did the US government offer firms like Pfizer and Merck?', a: '$80 million in US government loans', options: ['$80 million in US government loans', '$50,000 total', 'Nothing at all', '$1 billion'], explanation: 'Following Pearl Harbor, US government loans scaled deep-tank fermentation rapidly.' },
      { stage: 3, q: 'How many doses of penicillin were ready for Allied troops on D-Day in June 1944?', a: '2.3 million doses', options: ['2.3 million doses', '12,000 doses', '500 doses', '100 million doses'], explanation: 'US mass production delivered 2.3 million doses for D-Day, saving roughly 15% of wounded soldiers.' },
      { stage: 3, q: 'Why did Fleming, Florey, and Chain refuse to patent penicillin?', a: 'They wanted the life-saving drug to belong to humanity', options: ['They wanted the life-saving drug to belong to humanity', 'They forgot to apply in time', 'The US government forbade patents', 'It could not be manufactured cheaply'], explanation: 'Sharing the 1945 Nobel Prize, the trio refused personal patent royalties for ethical reasons.' },
      { stage: 4, q: 'Which 1932 sulphonamide drug discovered by Gerhard Domagk preceded penicillin?', a: 'Prontosil', options: ['Prontosil', 'Salvarsan 606', 'Chloroform', 'Thalidomide'], explanation: 'Domagk’s red dye Prontosil (1932) was the second magic bullet, curing blood poisoning.' },
      { stage: 4, q: 'Which 1943 antibiotic became the first effective cure for tuberculosis (TB)?', a: 'Streptomycin', options: ['Streptomycin', 'Carbolic acid', 'Cinchona bark', 'Aspirin'], explanation: 'The post-war pharmaceutical boom produced streptomycin (1943), conquering deadly TB.' },
      { stage: 4, q: 'What devastating 1957–1961 drug disaster caused over 10,000 babies to be born with limb defects?', a: 'The thalidomide tragedy', options: ['The thalidomide tragedy', 'The Hannah Greener overdose', 'The Salvarsan scare', 'The Black Period'], explanation: 'Poorly tested morning-sickness pill thalidomide harmed over 10,000 infants worldwide.' },
      { stage: 4, q: 'Which British law forced years of strict clinical safety testing after thalidomide?', a: 'The 1968 Medicines Act', options: ['The 1968 Medicines Act', 'The 1946 NHS Act', 'The 1875 Public Health Act', 'The 1853 Vaccination Act'], explanation: 'Britain’s 1968 Medicines Act imposed strict clinical trials before any new drug could be licensed.' },
      { stage: 5, q: 'What causes dangerous antibiotic resistance to evolve in bacteria?', a: 'Over-prescribing antibiotics and patients stopping courses early', options: ['Over-prescribing antibiotics and patients stopping courses early', 'Washing hands too frequently', 'Using X-ray scanners', 'Receiving childhood vaccines'], explanation: 'Under-dosing and unnecessary prescriptions let the toughest mutated bacteria survive and multiply.' },
      { stage: 5, q: 'What well-known hospital "superbug" evolved resistance to standard penicillin?', a: 'MRSA', options: ['MRSA', 'Smallpox', 'Bubonic plague', 'Rickets'], explanation: 'MRSA resisted standard antibiotics, prompting strict NHS hygiene and careful prescribing.' },
      { stage: 5, q: 'Why can antibiotics never cure common colds or influenza?', a: 'Colds and flu are caused by viruses, not bacteria', options: ['Colds and flu are caused by viruses, not bacteria', 'Colds mutate inside bones', 'Antibiotics only work in summer', 'Doctors reserve them for surgery only'], explanation: 'Antibiotics kill bacteria only; prescribing them for viral colds wastes drugs and drives resistance.' },
      { stage: 5, q: 'What are two common examples of modern alternative or complementary treatments in Britain?', a: 'Acupuncture and homeopathy', options: ['Acupuncture and homeopathy', 'Bloodletting and cauterisation', 'Chloroform and carbolic acid', 'CT scans and heart transplants'], explanation: 'Many Britons try acupuncture, herbalism, osteopathy, or homeopathy alongside conventional NHS care.' },
    ],
    exam_practice: {
      q2: {
        question: 'Explain the significance of penicillin in the development of modern medicine. [8 marks]',
        tier_l1: 'Penicillin was very important because Alexander Fleming found it in 1928 and Florey and Chain made it into a drug that saved soldiers in WWII.',
        tier_l2: 'In the short term, once Florey and Chain purified Fleming’s 1928 mould and US wartime mass production delivered 2.3 million doses for D-Day (1944), penicillin saved roughly 15% of wounded Allied troops from deadly battlefield infections. In the long term, penicillin launched the global antibiotic revolution and modern pharmaceutical industry (leading to streptomycin for TB), making everyday cuts and complex transplant surgery safe—though overuse later created the modern crisis of antibiotic resistance (MRSA).',
        tier_l4:
          '<p>Penicillin was one of the most significant breakthroughs in the entire history of medicine, transforming both wartime survival in the 1940s and everyday global healthcare across the twentieth and twenty-first centuries. In the short term (1940–1945), penicillin overcame the great gap left by nineteenth-century Germ Theory: although Pasteur and Koch had proved bacteria caused disease, doctors still lacked a safe, broad-spectrum cure for infected wounds. Once Oxford scientists <strong>Howard Florey, Ernst Chain, and Norman Heatley</strong> purified Alexander Fleming’s forgotten 1928 mould and <strong>US wartime mass production</strong> delivered 2.3 million doses for D-Day (June 1944), penicillin saved an estimated 15% of wounded Allied soldiers from gas gangrene and septicaemia who would otherwise have died.</p><p>In the longer term, penicillin’s significance reshaped modern medicine completely. Its wartime triumph sparked the rapid growth of the global <strong>pharmaceutical industry</strong>, directly inspiring further antibiotics such as streptomycin (1943, curing tuberculosis) and tetracycline. In peacetime Britain, free access to antibiotics through the <strong>NHS (1948)</strong> meant routine cuts, sore throats, childbirth infections, and pneumonia ceased to be killers, while preventing post-operative infection made complex organ transplants and open-heart surgery viable. Even in the twenty-first century, penicillin’s significance has evolved into an urgent new challenge: exactly as Fleming warned in his 1945 Nobel speech, overuse and unfinished courses have driven <strong>antibiotic resistance</strong> (such as MRSA superbugs), reminding modern doctors how vital—and fragile—the antibiotic era remains.</p>',
      },
      q1: {
        sourceRef: 'B',
        question: 'How useful is Source B to a historian studying the development of penicillin between 1928 and 1945? Explain your answer using Source B and your contextual knowledge. [8 marks]',
        tier_l1: 'Source B is useful because it shows the bottles, tubes, and milk churns Florey and Chain used to make penicillin at Oxford in 1940.',
        tier_l2: 'Source B is useful because it visually proves how improvised and underfunded Florey, Chain, and Heatley’s Oxford lab was in 1940, using milk churns, glass jars, and rubber pipes on bookshelves to extract tiny drops of penicillin. From contextual knowledge, this explains why supplies ran out during policeman Albert Alexander’s 1941 trial and why Howard Florey had to fly to the USA for $80 million wartime mass production. As a real 1940 Oxford photograph, it is authentic evidence of the purification stage, though it does not show Fleming’s 1928 discovery or US deep-tank factories.',
        tier_l4:
          '<p>Source B is highly useful to a historian studying the development of penicillin because it visually demolishes the myth that Alexander Fleming solved antibiotics single-handedly, revealing instead the painstaking wartime laboratory struggle at Oxford. The photograph shows Norman Heatley’s improvised 1940 extraction setup cobbled together from milk churns, glass bottles, rubber tubing, and wooden bookshelves inside Oxford’s Dunn School of Pathology. From contextual knowledge, this accurately illustrates how <strong>Howard Florey, Ernst Chain, and Heatley</strong> rescued Fleming’s forgotten 1929 paper, brewed mould in ceramic bedpans, and proved purified penicillin saved four infected mice (May 1940). Crucially, the cramped, makeshift scale of Source B explains directly why their tiny hand-made supply ran out during policeman <strong>Albert Alexander’s</strong> tragic February 1941 trial—and why Florey flew to America in July 1941 to secure $80 million in US government loans for Pfizer and Merck’s deep-tank mass production.</p><p>The provenance of Source B strengthens its value. Taken as a genuine documentary photograph inside the Oxford laboratory in 1940—not staged for commercial advertising—it captures the raw wartime resource shortages facing British scientists during the Blitz. Naturally, judged strictly at its 1940 date, Source B captures only the crucial middle chapter of the story: it shows neither Fleming’s chance 1928 St Mary’s Hospital mould dish nor the giant American industrial fermentation tanks that later supplied 2.3 million doses for D-Day in June 1944.</p><p>Overall, Source B is exceptionally useful primary evidence proving that teamwork, biochemistry, and industrial scaling—not just Fleming’s chance discovery—made penicillin a medical revolution.</p>',
      },
    },
    four_corners: {
      prompt: 'Which AQA factor was most decisive in turning penicillin into a life-saving wonder drug by 1944?',
      corners: [
        { label: 'Chance (1928)', text: 'Without a stray Penicillium spore landing on Fleming’s unwashed dish, the story never starts.' },
        { label: 'Teamwork & Science (1938–41)', text: 'Florey, Chain, and Heatley did the hard biochemistry to purify powder and prove it saved lives.' },
        { label: 'War & Government (1941–44)', text: 'WWII urgency and $80m in US government loans turned tiny Oxford drops into 2.3 million D-Day doses.' },
        { label: 'Communication (1929)', text: 'If Fleming had not published his 1929 journal article, Oxford scientists would never have found it.' },
      ],
    },
  },

  // ==========================================================================
  // LESSON 14 (KT 4.2): War & Technology: WWI/WWII Surgery, X-Rays, DNA & Keyhole Surgery
  // ==========================================================================
  {
    id: 'lesson_4_2',
    num: '14',
    ktNum: 4,
    prefix: 'KT 4.2',
    thematic_strand: 'Surgery & Anatomy',
    title: 'KT 4.2: Impact of War & Technology: WWI/WWII Surgery (Gillies, McIndoe), X-Rays, DNA & Keyhole Surgery',
    enquiry: 'How did two world wars and modern technology transform diagnosis, surgery, and human survival?',
    datesBadge: '1900–Present',
    topicLabel: 'Part 4 (KT4): Modern Medicine, c1900–Present',
    specification_anchor:
      '4.2 The impact of war and technology on surgery and health: First and Second World Wars: plastic surgery (Harold Gillies, Archibald McIndoe), blood transfusions, X-rays, and shell shock; Modern surgical and diagnostic technology: radiation therapy, keyhole surgery, transplants, CT/MRI scanners, and genetics.',
    learning_objective:
      'Explain how the First and Second World Wars advanced plastic surgery (Harold Gillies, Archibald McIndoe), blood transfusions, X-rays, and shell shock care, and evaluate modern radiation therapy, keyhole surgery, transplants, CT/MRI scanners, and genetics.',
    banner_image: '/images/aqa_health_people/l14_banner_ww1_operating_theatre.jpg',
    banner_caption:
      'Operating theatre inside No. 34 Casualty Clearing Station during the First World War, where surgeons innovated rapidly under extreme pressure (Wellcome Collection, CC BY 4.0).',
    bridges: ['WWI X-Rays & Blood', 'Gillies & McIndoe', 'DNA & Genetics', 'Scanners & Radiation', 'Transplants & Keyhole'],
    stages: [
      {
        stage: 1,
        date: '1914–1918',
        title: 'WWI Surgery: X-Rays, Blood Banks & Shell Shock',
        vss_heading: 'WWI: X-Rays, Blood & Shell Shock',
        tag: '🪖 FIRST WORLD WAR',
        actor: 'Wilhelm Röntgen, Karl Landsteiner, Oswald Robertson & RAMC',
        trigger: 'Industrial trench warfare forcing rapid scaling of X-rays, stored blood transfusions, and trauma psychology.',
        desc: 'First World War • X-rays • blood transfusions • Karl Landsteiner • Oswald Robertson • Thomas Splint • shell shock',
        connective: 'Conquered surgery’s third historic killer—blood loss—while forcing medicine to recognise psychological war trauma.',
        question: 'What medical advances did WWI spark in X-rays, blood, and shell shock?',
        level_4:
          'WWI deployed mobile X-rays to locate shrapnel, used Landsteiner’s blood groups and sodium citrate in Robertson’s 1917 blood banks to conquer blood loss, adopted the Thomas Splint, and forced doctors to treat shell shock at hospitals like Craiglockhart.',
        image: '/images/aqa_health_people/l14_b1_robertson_blood_kit.jpg',
        image_alt: 'Archival museum photograph of Captain Oswald Robertson portable wooden First World War stored blood transfusion apparatus',
        caption:
          'Captain Oswald Robertson’s portable 1917 blood transfusion apparatus used to store chilled citrated blood at the Battle of Cambrai (Wellcome Collection, CC BY 4.0).',
        vss_mode: 'caviglioli_svg',
        svgConfig: {
          type: 'flow',
          kicker: 'HOW WWI CONQUERED BLOOD LOSS',
          steps: [
            { label: '1901 Groups', sub1: 'Landsteiner found', sub2: 'ABO blood types' },
            { label: '1914–16', sub1: 'Sodium citrate', sub2: 'Stopped clotting' },
            { label: '1917 Depot', sub1: 'Robertson chilled', sub2: '1st blood bank!' },
          ],
        },
        vss_stat: '1917 Cambrai Blood Bank • Mobile X-Rays',
        vss_html:
          'The First World War scaled mobile <strong>X-rays</strong>, stored <strong>blood transfusions</strong> (1917), the Thomas Splint, and recognition of <strong>shell shock</strong>.',
        paragraphs: [
          '<span class="para-ref">[1.1]</span> Industrial warfare in the <strong>First World War</strong> (1914–1918) flooded British surgeons with horrific shrapnel wounds, forcing rapid innovation. Building on Wilhelm Röntgen’s 1895 discovery, mobile <strong>X-rays</strong> mounted in lorries helped surgeons spot deep bullets and broken bones before cutting. Meanwhile, the Thomas Splint slashed deaths from broken thigh bones from 80% down to 20%.',
          '<span class="para-ref">[1.2]</span> Crucially, WWI conquered surgery’s third great barrier: blood loss. Karl Landsteiner’s 1901 ABO blood groups and sodium citrate stopped clotting. Captain Oswald Robertson then created the first chilled blood bank at Cambrai in 1917, making life-saving <strong>blood transfusions</strong> routine. War also forced reluctant generals to recognise <strong>shell shock</strong>, treating traumatised soldiers at hospitals like Craiglockhart rather than calling them cowards.',
        ],
      },
      {
        stage: 2,
        date: '1917–1945',
        title: 'Plastic Surgery: Harold Gillies & Archibald McIndoe',
        vss_heading: 'Plastic Surgery: Gillies & McIndoe',
        tag: '🩹 RECONSTRUCTIVE CARE',
        actor: 'Sir Harold Gillies & Sir Archibald McIndoe',
        trigger: 'Shattered trench faces in WWI and horrific fighter-pilot burns in WWII inspiring skin-graft reconstruction.',
        desc: 'plastic surgery • Harold Gillies • Queen’s Hospital Sidcup • tubed pedicle • Archibald McIndoe • East Grinstead • Guinea Pig Club',
        connective: 'Created modern reconstructive plastic surgery and pioneered psychological rehabilitation for disfigured patients.',
        question: 'How did Gillies and McIndoe pioneer plastic surgery in WWI and WWII?',
        level_4:
          'In WWI, Harold Gillies pioneered tubed pedicle skin grafts for shattered faces at Sidcup; in WWII, his cousin Archibald McIndoe used saline baths, skin grafts, and the "Guinea Pig Club" to rebuild burned RAF pilots’ faces and confidence at East Grinstead.',
        image: '/images/aqa_health_people/l14_b2_gillies_tubed_pedicle.jpg',
        image_alt: 'Six-stage clinical diagram from Sir Harold Gillies showing tubed pedicle facial plastic surgery skin grafting stages',
        caption:
          'Clinical diagram illustrating Sir Harold Gillies’s pioneering "tubed pedicle" skin graft developed at Queen’s Hospital, Sidcup (Wellcome Collection, CC BY 4.0).',
        vss_mode: 'caviglioli_svg',
        svgConfig: {
          type: 'pact',
          leftTitle: 'WWI: HAROLD GILLIES',
          leftSub1: 'Queen’s Hosp., Sidcup',
          leftSub2: 'Tubed pedicle grafts',
          rightTitle: 'WWII: ARCHIBALD MCINDOE',
          rightSub1: 'East Grinstead burns',
          rightSub2: 'Saline baths & Guinea Pigs',
          bottomBadge: 'BOTH REBUILT PHYSICAL FEATURES AND MENTAL CONFIDENCE',
        },
        vss_stat: '11,000+ WWI Ops • WWII Guinea Pig Club',
        vss_html:
          '<strong>Harold Gillies</strong> (WWI) and <strong>Archibald McIndoe</strong> (WWII) pioneered <strong>plastic surgery</strong> using tubed pedicles and burns care.',
        paragraphs: [
          '<span class="para-ref">[2.1]</span> Two New Zealand-born cousins pioneered modern <strong>plastic surgery</strong> across the First and Second World Wars. In 1917, army surgeon <strong>Harold Gillies</strong> opened Queen’s Hospital in Sidcup specifically for men with jaws and noses torn apart by shrapnel. Gillies invented the <strong>tubed pedicle</strong>, rolling living skin into a tube linked to its own blood supply. His team carried out over 11,000 facial operations.',
          '<span class="para-ref">[2.2]</span> During the <strong>Second World War</strong>, Gillies’s cousin <strong>Archibald McIndoe</strong> treated badly burned RAF pilots at Queen Victoria Hospital, East Grinstead. Observing that airmen rescued from seawater healed cleaner, McIndoe replaced painful tannic acid with gentle saline baths and delicate eyelid and hand grafts. He let patients wear normal uniforms, welcomed them into town, and backed their "Guinea Pig Club" to rebuild shattered confidence.',
        ],
      },
      {
        stage: 3,
        date: '1953–2003',
        title: 'DNA, Genetics & Targeted Medicine',
        vss_heading: 'DNA & Modern Genetics (1953–2003)',
        tag: '🧬 GENETIC REVOLUTION',
        actor: 'Rosalind Franklin, Francis Crick, James Watson & Genome Teams',
        trigger: 'Unlocking the molecular blueprint of human inheritance through X-ray crystallography and computing.',
        desc: 'genetics • DNA double helix (1953) • Rosalind Franklin • Crick & Watson • Human Genome Project (1990–2003) • gene screening',
        connective: 'Explained inherited diseases that Germ Theory could never explain and unlocked genetic screening and tailored therapies.',
        question: 'How did DNA and modern genetics change understanding and prevention of disease?',
        level_4:
          'Building on Rosalind Franklin’s X-ray images, Crick and Watson discovered the DNA double helix in 1953; mapping human genes in the Human Genome Project (1990–2003) enabled genetic screening for cystic fibrosis and breast-cancer risk.',
        image: '/images/aqa_health_people/l14_b3_dna_double_helix_1953.jpg',
        image_alt: 'Archival museum photograph of the original 1953 metal demonstration model of the DNA double helix built at Cambridge',
        caption:
          'The 1953 Cambridge metal model of the DNA double helix—built using Rosalind Franklin’s vital X-ray diffraction data (Public Domain).',
        vss_mode: 'photo',
        vss_stat: '1953 DNA • 2003 Human Genome Mapped',
        vss_html:
          'Franklin’s X-rays and Crick & Watson’s 1953 DNA model launched modern <strong>genetics</strong>, unlocking the Human Genome Project and gene screening.',
        paragraphs: [
          '<span class="para-ref">[3.1]</span> While Germ Theory explained infectious diseases, doctors still could not explain inherited illnesses like cystic fibrosis or Down’s syndrome. In 1953 at Cambridge, Francis Crick and James Watson uncovered the twisted double-helix structure of <strong>DNA</strong>, the chemical code carrying human heredity. Their breakthrough relied crucially on sharp X-ray diffraction images (Photograph 51) taken by chemist <strong>Rosalind Franklin</strong> and Maurice Wilkins in London.',
          '<span class="para-ref">[3.2]</span> Rapid computing power later mapped all three billion letters of human DNA in the <strong>Human Genome Project (1990–2003)</strong>. Modern <strong>genetics</strong> transformed prevention and diagnosis. Doctors can now screen embryos for inherited conditions and test women for high-risk BRCA breast-cancer genes so they can choose preventative care. Researchers also design personalised gene therapies tailored to a patient’s exact DNA.',
        ],
      },
      {
        stage: 4,
        date: '1950–Present',
        title: 'Diagnostic Scanners & Radiation Therapy',
        vss_heading: 'CT/MRI Scanners & Radiation Therapy',
        tag: '🖥️ SEEING INSIDE',
        actor: 'Godfrey Hounsfield, Marie Curie’s Legacy & Oncologists',
        trigger: 'Harnessing computers, magnets, sound waves, and targeted beams to diagnose and destroy tumours without cutting.',
        desc: 'CT/MRI scanners • Godfrey Hounsfield (1971) • ultrasound • endoscopes • radiation therapy • chemotherapy',
        connective: 'Eliminated risky exploratory operations and turned many once-fatal cancers into treatable conditions.',
        question: 'How have CT/MRI scanners and radiation therapy transformed diagnosis and care?',
        level_4:
          'Godfrey Hounsfield’s CT scanner (1971), MRI magnetic scanners, ultrasound, and fibre-optic endoscopes let doctors inspect internal organs cleanly without cutting, while targeted radiation therapy and chemotherapy destroy tumours precisely.',
        image: '/images/aqa_health_people/l14_b4_emi_ct_scanner.jpg',
        image_alt: 'Archival photograph showing a clinician positioning a patient inside the original British clinical EMI CT brain scanner in the early 1970s',
        caption:
          'The world’s first clinical CT brain scanner developed in Britain by Sir Godfrey Hounsfield at EMI (1971; Wellcome Collection, CC BY 4.0).',
        vss_mode: 'caviglioli_svg',
        svgConfig: {
          type: 'flow',
          kicker: 'MODERN NON-INVASIVE DIAGNOSIS & CANCER CARE',
          steps: [
            { label: 'Scan Inside', sub1: 'CT (1971) & MRI', sub2: 'Zero risky cutting' },
            { label: 'Pinpoint', sub1: '3D tumour & brain', sub2: 'Ultrasound & scope' },
            { label: 'Target', sub1: 'Radiation therapy', sub2: 'Shrinks cancer cells' },
          ],
        },
        vss_stat: '1971 British CT Scanner • MRI & Radiotherapy',
        vss_html:
          'Modern diagnostic technology like <strong>CT/MRI scanners</strong> maps 3D organs without cutting, while <strong>radiation therapy</strong> destroys cancer cells.',
        paragraphs: [
          '<span class="para-ref">[4.1]</span> Before the 1970s, surgeons often had to cut patients open just to discover what was wrong inside. Modern diagnostic technology ended blind exploratory surgery. In 1971, British engineer Sir Godfrey Hounsfield invented the <strong>CT scanner</strong>, combining X-rays with computers to build crisp 3D slices. Soon <strong>MRI scanners</strong> used magnets and radio waves to map brain tissues without radiation, joined by ultrasound and flexible endoscopes.',
          '<span class="para-ref">[4.2]</span> High-tech physics also revolutionised cancer treatment. Building on Marie Curie’s work on radium, modern hospitals deploy computer-guided <strong>radiation therapy</strong> (radiotherapy). Linear accelerators fire tightly focused energy beams straight at tumours while sparing healthy organs. Paired with chemical chemotherapy and modern immunotherapy, early-detected cancers that once killed swiftly now have high long-term survival rates.',
        ],
      },
      {
        stage: 5,
        date: '1967–Present',
        title: 'Transplants, Keyhole & Robotic Surgery',
        vss_heading: 'Transplants & Keyhole Surgery',
        tag: '🤖 PRECISION SURGERY',
        actor: 'Christiaan Barnard, Transplant Teams & Laparoscopic Surgeons',
        trigger: 'Anti-rejection drugs, micro-cameras, lasers, and robotic arms minimising physical trauma.',
        desc: 'transplants • Christiaan Barnard (1967) • cyclosporine • keyhole surgery • laser microsurgery • robotic arms',
        connective: 'Allowed failing hearts and kidneys to be replaced and turned weeks-long hospital stays into same-day recovery.',
        question: 'How have transplants and keyhole operations transformed modern surgery?',
        level_4:
          'Following Christiaan Barnard’s 1967 heart transplant and 1980s anti-rejection drugs like cyclosporine, kidney, liver, and heart transplants became routine, while keyhole and robotic surgery cut through tiny incisions to slash infection and recovery times.',
        image: '/images/aqa_health_people/l14_b5_keyhole_robotic_surgery.jpg',
        image_alt: 'Clinical photograph of a multi-arm surgical robotic keyhole surgery system operating in a modern hospital theatre',
        caption:
          'Modern robotic keyhole surgery console allowing surgeons to operate through centimetre-wide openings with microscopic precision (CC BY-SA 3.0).',
        vss_mode: 'photo',
        vss_stat: '1967 1st Heart Transplant • Tiny Incisions',
        vss_html:
          'Modern surgical advances include organ <strong>transplants</strong> and <strong>keyhole surgery</strong>, slashing scars, infection, and recovery.',
        paragraphs: [
          '<span class="para-ref">[5.1]</span> Modern surgical care achieved feats unimaginable in 1900. After kidney transplants began in the 1950s, South African surgeon Christiaan Barnard performed the world’s first human heart transplant in 1967. Early patients died quickly as their immune systems rejected donor organs. In the 1980s, the anti-rejection drug <strong>cyclosporine</strong> turned heart, kidney, liver, and lung <strong>transplants</strong> into routine life-saving NHS procedures.',
          '<span class="para-ref">[5.2]</span> Equally dramatic was the rise of minimally invasive <strong>keyhole surgery</strong>. Guided by tiny fibre-optic cameras and video screens, surgeons slip slender tools through tiny centimetre-wide cuts instead of slicing open the abdomen. Paired with laser eye surgery and tremor-free robotic arms, keyhole surgery slashes blood loss and infection risk. Patients suffer minimal scarring and return home within days rather than weeks.',
        ],
      },
    ],
    sources: [
      {
        letter: 'A',
        title: 'Wilhelm Röntgen’s First Human X-Ray Radiograph (22 December 1895)',
        type: 'image',
        image: '/images/aqa_health_people/l14_s1_rontgen_first_xray.jpg',
        image_alt: '1895 glass photographic X-ray radiograph showing the skeletal hand bones and wedding ring of Anna Bertha Rontgen',
        caption:
          'Wilhelm Röntgen’s historic 1895 X-ray radiograph of his wife Anna Bertha’s hand and wedding ring—allowing doctors to see inside living bodies without cutting (Public Domain).',
        provenance: 'Original X-ray plate produced by German physicist Wilhelm Conrad Röntgen, Würzburg, 22 December 1895.',
        question_badge: 'Science & Technology',
        question: 'Why did Source A cause an immediate global sensation across British hospitals in 1896?',
        model_answer:
          'For the first time in history, Source A showed living bones and metal (the wedding ring) clearly through intact skin, allowing hospitals within months—and mobile WWI vans by 1914—to pinpoint bullets and fractures without painful blind probing.',
        context:
          'Early X-ray machines delivered dangerous radiation doses and broke fragile glass tubes easily until WWI forced rapid engineering improvements.',
        discussion_prompt:
          'How did the First World War turn Röntgen’s 1895 laboratory breakthrough into an everyday battlefield tool?',
      },
      {
        letter: 'B',
        title: 'Craiglockhart War Hospital for Neurasthenic Officers, Edinburgh (c. 1917)',
        type: 'image',
        image: '/images/aqa_health_people/l14_s2_craiglockhart_shell_shock.jpg',
        image_alt: 'Archival exterior photograph of the grand stone building of Craiglockhart War Hospital in Edinburgh during the First World War',
        caption:
          'Craiglockhart War Hospital, Edinburgh—where doctors like W. H. R. Rivers pioneered "talking cures" for WWI officers suffering from shell shock, including poet Wilfred Owen (Public Domain).',
        provenance: 'Archival photograph of Craiglockhart War Hospital, Edinburgh, c. 1917.',
        question_badge: 'Mental Health & War',
        question: 'What does Source B reveal about how the First World War changed medical attitudes towards mental trauma?',
        model_answer:
          'Dedicated military hospitals like Craiglockhart show that over 80,000 British shell-shock cases forced doctors to move beyond dismissing terrified soldiers as cowards and begin recognising psychological war trauma (later PTSD) as a real medical condition.',
        context:
          'Sadly, treatment remained unequal: officers at Craiglockhart received humane therapy, while hundreds of ordinary private soldiers were still court-martialled or treated harshly early in the war.',
        discussion_prompt:
          'Why was society so much slower to understand invisible mental wounds like shell shock than physical shrapnel injuries?',
      },
      {
        letter: 'C',
        title: 'Sir Archibald McIndoe Operating at East Grinstead (Anna Zinkeisen, 1944)',
        type: 'image',
        image: '/images/aqa_health_people/l14_s3_mcindoe_east_grinstead.jpg',
        image_alt: '1944 oil painting by Anna Zinkeisen depicting Sir Archibald McIndoe and his green-capped surgical team operating on a burned RAF pilot beneath a bright theatre lamp at East Grinstead',
        caption:
          'Anna Zinkeisen, "Archibald McIndoe Operating at Queen Victoria Plastic and Jaw Injury Centre, East Grinstead" (1944; IWM ART LD 6001, Public Domain).',
        provenance: 'Official British War Artist oil painting by Anna Zinkeisen commissioned in 1944 (Imperial War Museum, ART LD 6001).',
        question_badge: 'AQA Visual Utility',
        question: 'How useful is Source C to a historian studying surgical advances during the Second World War?',
        model_answer:
          'Source C is highly useful because it shows full modern aseptic teamwork—sterile green caps, masks, gas-anaesthetic trolley, overhead shadowless lamps, and McIndoe’s specialist reconstructive team rebuilding burned RAF airmen at East Grinstead.',
        context:
          'Anna Zinkeisen served as a wartime nurse herself before painting medical scenes from direct observation inside British hospitals.',
        discussion_prompt:
          'Compare Source C (1944) with nineteenth-century operating scenes: what four visual clues prove surgery had transformed completely?',
      },
      {
        letter: 'D',
        title: 'Modern Hospital Radiotherapy Linear Accelerator Gantry',
        type: 'image',
        image: '/images/aqa_health_people/l14_s4_radiotherapy_linac.jpg',
        image_alt: 'Clinical photograph of a precision computer-controlled medical linear accelerator radiotherapy gantry inside a modern hospital treatment room',
        caption:
          'Modern hospital linear accelerator used to deliver pinpoint radiation therapy beams directly to cancerous tumours (CC BY-SA 3.0).',
        provenance: 'Clinical medical photograph of an Elekta radiotherapy linear accelerator treatment suite.',
        question_badge: 'High-Tech Cancer Care',
        question: 'How does Source D show the growing role of physics and computing in modern medical treatment?',
        model_answer:
          'Source D shows a giant computer-steered radiation beam machine that shrinks internal cancers accurately without making a single surgical cut, proving modern medicine relies heavily on physics, engineering, and expensive hospital technology.',
        context:
          'Precision scanners and linear accelerators save thousands of lives every year—yet also drive up modern NHS equipment budgets dramatically.',
        discussion_prompt:
          'What new challenge does ultra-expensive machinery like Source D create for a tax-funded health service like the NHS?',
      },
      {
        letter: 'E',
        title: 'RAF Pilot Richard Hillary Recalls Archibald McIndoe’s Care at East Grinstead (1942)',
        type: 'text',
        quote:
          'When I arrived at East Grinstead my hands were claws and my eyelids were gone. McIndoe never treated us like hopeless cripples hidden behind hospital curtains. He grafted new eyelids and lips patiently, let us wear our RAF blues into the local pubs, and made the whole town welcome the Guinea Pig Club back into normal life.',
        provenance: 'Adapted from accounts of RAF Fighter Command burn survivors treated by Sir Archibald McIndoe at East Grinstead, 1941–1943.',
        question_badge: 'Patient Voice',
        question: 'Why did Archibald McIndoe’s approach in Source E go beyond physical surgical skill alone?',
        model_answer:
          'Source E shows that McIndoe treated psychological recovery as equal to skin grafts—encouraging burned airmen to wear uniforms, socialise in East Grinstead ("the town that didn’t stare"), and form the supportive Guinea Pig Club.',
        context:
          'Over 600 severely burned Allied airmen joined the Guinea Pig Club, proving holistic mental and physical rehabilitation worked together.',
        discussion_prompt:
          'How did WWII aircraft technology create brand-new injuries that pushed McIndoe beyond even Gillies’s WWI methods?',
      },
    ],
    vocab: [
      { term: 'Blood transfusions', definition: 'Transferring compatible blood using Landsteiner’s 1901 ABO blood groups and sodium citrate, scaled via Robertson’s 1917 WWI blood banks.' },
      { term: 'Shell shock', definition: 'Severe psychological trauma suffered by WWI trench soldiers, forcing doctors to begin recognising mental illness at hospitals like Craiglockhart.' },
      { term: 'Harold Gillies', definition: 'WWI plastic surgery pioneer at Queen’s Hospital, Sidcup, who invented tubed pedicle skin grafts to rebuild shattered faces.' },
      { term: 'Archibald McIndoe', definition: 'WWII plastic surgeon at East Grinstead who rebuilt burned RAF pilots using saline baths, skin grafts, and the Guinea Pig Club.' },
      { term: 'DNA double helix', definition: 'The twisted molecular blueprint of human inheritance discovered in 1953 by Crick and Watson using Rosalind Franklin’s X-ray images.' },
      { term: 'CT & MRI scanners', definition: 'Computerised X-ray (Hounsfield, 1971) and magnetic resonance imaging machines revealing crisp 3D internal organs without cutting.' },
      { term: 'Radiation therapy', definition: 'Targeting high-energy beams precisely at cancerous tumours to destroy malignant cells while sparing surrounding healthy tissue.' },
      { term: 'Keyhole surgery', definition: 'Minimally invasive operations using tiny incisions, micro-cameras, and slim instruments or robotic arms to cut infection and recovery time.' },
    ],
    vocab_cloze_text:
      'During the First World War, chilled [Blood transfusions] conquered blood loss, hospitals began treating [Shell shock], and [Harold Gillies] pioneered facial skin grafts—work expanded on burned WWII pilots by [Archibald McIndoe]. Since 1953, the [DNA double helix], 3D [CT & MRI scanners], targeted [Radiation therapy], and minimally invasive [Keyhole surgery] have transformed modern survival.',
    quiz: [
      { stage: 1, q: 'Which 1901 discovery made safe blood transfusions possible by matching donor and patient blood?', a: 'Karl Landsteiner’s ABO blood groups', options: ['Karl Landsteiner’s ABO blood groups', 'Louis Pasteur’s Germ Theory', 'James Simpson’s chloroform', 'Wilhelm Röntgen’s X-rays'], explanation: 'Landsteiner identified blood groups A, B, and O in 1901, stopping fatal clumping reactions.' },
      { stage: 1, q: 'What chemical added to blood during WWI stopped it clotting in storage bottles?', a: 'Sodium citrate', options: ['Sodium citrate', 'Carbolic acid', 'Chloride of lime', 'Penicillin'], explanation: 'Adding sodium citrate stopped clotting, letting Captain Oswald Robertson chill stored blood at Cambrai (1917).' },
      { stage: 1, q: 'How sharply did the Thomas Splint reduce deaths from broken thigh bones on the Western Front?', a: 'From 80% down to 20%', options: ['From 80% down to 20%', 'From 46% down to 15%', 'From 50% down to 45%', 'It had zero effect'], explanation: 'Stabilising fractured femurs with the Thomas Splint slashed shock and bleeding mortality dramatically.' },
      { stage: 1, q: 'At which Edinburgh hospital were traumatised WWI officers treated for shell shock?', a: 'Craiglockhart War Hospital', options: ['Craiglockhart War Hospital', 'Guy’s Hospital', 'Park Hospital', 'St George’s Hospital'], explanation: 'Craiglockhart pioneered humane psychological treatment for officers with shell shock.' },
      { stage: 2, q: 'What pioneering skin-graft technique did Harold Gillies invent at Queen’s Hospital, Sidcup?', a: 'The tubed pedicle skin graft', options: ['The tubed pedicle skin graft', 'Keyhole laparoscopy', 'Silk artery ligatures', 'Saline eye drops'], explanation: 'Rolling skin into a living tube kept its own blood supply alive while moving grafts onto shattered faces.' },
      { stage: 2, q: 'Who treated horribly burned WWII RAF fighter pilots at Queen Victoria Hospital, East Grinstead?', a: 'Sir Archibald McIndoe', options: ['Sir Archibald McIndoe', 'Sir Alexander Fleming', 'Sir Joseph Lister', 'Dr John Hunter'], explanation: 'Gillies’s cousin Archibald McIndoe pioneered burns reconstruction and psychological care at East Grinstead.' },
      { stage: 2, q: 'What gentle treatment did Archibald McIndoe adopt after noticing pilots rescued from seawater healed better?', a: 'Saline (salt-water) baths instead of painful tannic acid', options: ['Saline (salt-water) baths instead of painful tannic acid', 'Carbolic acid steam sprays', 'Boiling elderberry oil', 'Cold mud poultices'], explanation: 'Saline baths kept delicate burned skin supple for grafting instead of hardening scars like tannic acid.' },
      { stage: 2, q: 'What famous supportive club was formed by Archibald McIndoe’s burned WWII airmen?', a: 'The Guinea Pig Club', options: ['The Guinea Pig Club', 'The Royal Jennerian Society', 'The Dirty Party', 'The Guild of Surgeons'], explanation: 'Over 600 burned Allied airmen formed the Guinea Pig Club to support one another’s recovery.' },
      { stage: 3, q: 'In what year was the double-helix structure of DNA discovered at Cambridge?', a: '1953', options: ['1953', '1928', '1971', '1967'], explanation: 'Francis Crick and James Watson built the DNA double-helix model in 1953.' },
      { stage: 3, q: 'Whose sharp X-ray diffraction image (Photograph 51) was vital to uncovering DNA’s structure?', a: 'Rosalind Franklin', options: ['Rosalind Franklin', 'Elizabeth Garrett Anderson', 'Florence Nightingale', 'Lady Mary Montagu'], explanation: 'Chemist Rosalind Franklin’s X-ray images at King’s College London gave essential proof of DNA’s double helix.' },
      { stage: 3, q: 'What international scientific project mapped all three billion letters of human DNA between 1990 and 2003?', a: 'The Human Genome Project', options: ['The Human Genome Project', 'The Beveridge Report', 'The Grand Experiment', 'The Royal Society Atlas'], explanation: 'Mapping the entire human genome unlocked genetic screening and personalised treatments.' },
      { stage: 3, q: 'How does modern genetic screening help patients with high-risk BRCA genes?', a: 'It identifies inherited breast-cancer risk early for preventative care', options: ['It identifies inherited breast-cancer risk early for preventative care', 'It cures bacterial cholera instantly', 'It sterilises operating rooms', 'It replaces broken bones'], explanation: 'Genetic screening allows early monitoring or preventative action before cancer develops.' },
      { stage: 4, q: 'Which British engineer invented the CT scanner in 1971 by combining X-rays with computers?', a: 'Sir Godfrey Hounsfield', options: ['Sir Godfrey Hounsfield', 'Sir Joseph Bazalgette', 'Sir Harold Gillies', 'Sir Richard Doll'], explanation: 'Godfrey Hounsfield developed the first clinical CT brain scanner at EMI in 1971.' },
      { stage: 4, q: 'How do MRI scanners create detailed 3D images of soft brain and spinal tissue safely?', a: 'Using powerful magnets and radio waves without radiation', options: ['Using powerful magnets and radio waves without radiation', 'Using high-dose radium needles', 'Using open exploratory incisions', 'Using chemical dyes alone'], explanation: 'MRI scanners image soft tissues sharply without exposing patients to X-ray radiation.' },
      { stage: 4, q: 'What modern cancer treatment fires tightly focused energy beams at tumours from linear accelerators?', a: 'Radiation therapy (radiotherapy)', options: ['Radiation therapy (radiotherapy)', 'Homeopathy', 'Inoculation', 'Cauterisation'], explanation: 'Computer-guided radiation therapy destroys tumour cells accurately while sparing healthy tissue.' },
      { stage: 4, q: 'What thin flexible camera device lets doctors inspect inside the stomach or lungs without major cuts?', a: 'A flexible endoscope', options: ['A flexible endoscope', 'A glass urine matula', 'A brass carbolic spray', 'A swan-neck flask'], explanation: 'Flexible endoscopes and ultrasound ended much risky blind exploratory surgery.' },
      { stage: 5, q: 'Who performed the world’s first human heart transplant in 1967?', a: 'Christiaan Barnard', options: ['Christiaan Barnard', 'Joseph Lister', 'Archibald McIndoe', 'Howard Florey'], explanation: 'South African surgeon Christiaan Barnard carried out the first human heart transplant in 1967.' },
      { stage: 5, q: 'Which 1980s anti-rejection drug made routine organ transplants far more successful?', a: 'Cyclosporine', options: ['Cyclosporine', 'Salvarsan 606', 'Prontosil', 'Chloroform'], explanation: 'Cyclosporine stopped patients’ immune systems rejecting donor kidneys, livers, and hearts.' },
      { stage: 5, q: 'How is modern keyhole (laparoscopic) surgery carried out?', a: 'Through tiny centimetre-wide cuts using fibre-optic cameras and slender tools', options: ['Through tiny centimetre-wide cuts using fibre-optic cameras and slender tools', 'By opening the entire chest wall', 'Without any anaesthetic at all', 'Only using leeches and ligatures'], explanation: 'Tiny centimetre-wide incisions slash blood loss, scarring, infection risk, and hospital recovery time.' },
      { stage: 5, q: 'What additional precision benefit do modern surgical robotic arms give keyhole surgeons?', a: 'Tremor-free robotic arms slashing blood loss and scarring', options: ['Tremor-free robotic arms slashing blood loss and scarring', 'They replace human doctors completely', 'They eliminate the need for electricity', 'They manufacture antibiotics during surgery'], explanation: 'Robotic consoles filter out tiny hand tremors so surgeons operate with extreme precision.' },
    ],
    exam_practice: {
      q1: {
        sourceRef: 'C',
        question: 'How useful is Source C to a historian studying how the Second World War advanced British surgery? Explain your answer using Source C and your contextual knowledge. [8 marks]',
        tier_l1: 'Source C is useful because it shows Archibald McIndoe and nurses operating in a clean theatre during WWII.',
        tier_l2: 'Source C is useful because it shows Archibald McIndoe and his aseptic surgical team in masks, caps, and gowns operating under bright theatre lamps with an anaesthetic trolley at East Grinstead in 1944, illustrating how WWII accelerated specialist plastic surgery for burned RAF pilots. Painted from direct observation by official War Artist Anna Zinkeisen (a wartime nurse), its details are highly authentic—though it does not show McIndoe’s psychological Guinea Pig Club rehabilitation or wartime penicillin mass production.',
        tier_l4:
          '<p>Source C is very useful to a historian studying how the Second World War advanced British surgery because its rich visual details capture both high-tech aseptic surgical practice and specialist wartime burns reconstruction. The painting depicts <strong>Sir Archibald McIndoe</strong> and his surgical team wearing sterile caps, face masks, and gowns, working under a shadowless overhead lamp beside a modern gas-anaesthetic trolley inside Queen Victoria Hospital, East Grinstead. From contextual knowledge, WWII fighter-aircraft cockpit fires confronted surgeons with horrific burns on a brand-new scale; building on his cousin Harold Gillies’s WWI tubed pedicle grafts, McIndoe replaced painful tannic acid with gentle saline baths and delicate eyelid and hand reconstructions, backed by newly mass-produced <strong>penicillin</strong> (1944) and national blood transfusion services.</p><p>The provenance of Source C strengthens its reliability significantly. Painted in 1944 by official British War Artist <strong>Anna Zinkeisen</strong>—who served as a wartime St John Ambulance nurse herself—it records authentic clinical equipment and teamwork observed first-hand rather than romantic guesswork. At its 1944 wartime date, however, historians must recognise its official commission purpose: War Artist paintings aimed to document and boost British morale, showcasing calm heroic efficiency rather than the agonising months of repeated operations patients endured. Moreover, a single operating-room scene cannot show McIndoe’s pioneering psychological rehabilitation through the <strong>Guinea Pig Club</strong>, or wider WWII medical advances like the Emergency Medical Service.</p><p>Overall, Source C is highly useful visual evidence of specialist aseptic wartime surgery, best paired with burned airmen’s personal accounts.</p>',
      },
      q4: {
        question: 'Has war been the main factor in the development of surgery and treatment in Britain since c1000? Explain your answer with reference to war and other factors. [16 marks + 4 SPaG]',
        tier_l1: 'War was very important because Ambroise Paré treated soldiers in 1536, and WWI and WWII brought X-rays, blood banks, plastic surgery, and penicillin. Science and individuals were also important.',
        tier_l2: 'War repeatedly accelerated surgery across eras: John of Arderne gained skill in the Hundred Years’ War, Ambroise Paré invented gentle wound ointment in 1536, WWI scaled mobile X-rays, Robertson’s 1917 blood banks, and Gillies’s plastic surgery, and WWII drove McIndoe’s burns surgery and US penicillin mass production (1944). Yet war could also disrupt civilian research and depended heavily on peacetime Science & Technology (Vesalius, Simpson’s 1847 chloroform, Pasteur’s 1861 Germ Theory, Lister’s 1865 carbolic acid, 1953 DNA, 1971 CT scanners, keyhole surgery) and Government funding. Overall, Science & Technology produced the core breakthroughs while War acted as a powerful accelerator.',
        tier_l4:
          '<p><strong>War</strong> has repeatedly acted as a powerful accelerator of surgery and treatment in Britain since c1000—forcing governments to spend urgently and giving surgeons intense hands-on trauma experience—yet war was rarely the original creator of medical breakthroughs, which depended far more deeply on peacetime <strong>Science and Technology</strong>, <strong>Role of the Individual</strong>, and <strong>Government</strong>. Across every era, combat drove surgical adaptation. In the Middle Ages, battlefield wounds taught barber-surgeons and John of Arderne practical skills during the Hundred Years’ War. In the Renaissance, army surgeon <strong>Ambroise Paré</strong> ran out of boiling oil during the 1536 Siege of Turin, inspiring soothing wound ointment and silk ligatures. In the twentieth century, industrial total war transformed emergency care: the <strong>First World War</strong> scaled Röntgen’s mobile X-rays, adopted the Thomas Splint (slashing femur mortality from 80% to 20%), created Captain Oswald Robertson’s chilled 1917 blood banks, forced recognition of shell shock, and launched <strong>Harold Gillies’s</strong> tubed pedicle plastic surgery at Sidcup. In the <strong>Second World War</strong>, cockpit burns spurred <strong>Archibald McIndoe’s</strong> saline-bath reconstruction at East Grinstead, while wartime urgency prompted $80 million in US government loans to mass-produce 2.3 million doses of penicillin for D-Day (1944).</p><p>Crucially, however, war almost always scaled discoveries that peacetime <strong>Science and Technology</strong> and <strong>Individuals</strong> had already created. WWI blood banks and mobile X-rays were only possible because Karl Landsteiner discovered ABO blood groups in 1901 and Wilhelm Röntgen discovered X-rays in 1895. Similarly, WWII mass-produced penicillin only because Alexander Fleming spotted the mould in 1928 and Oxford scientists Howard Florey and Ernst Chain purified it in 1940. Even more strikingly, Britain’s greatest surgical revolution—conquering pain and infection—occurred entirely in peacetime: James Simpson discovered chloroform in 1847, Louis Pasteur proved Germ Theory in 1861, Joseph Lister applied carbolic acid in 1865, and Bergmann and Halsted created aseptic operating theatres (1886–1889). Likewise, since 1945, peacetime science and computing have produced the 1953 DNA double helix, Godfrey Hounsfield’s 1971 CT scanner, MRI, radiation therapy, organ transplants (1967), and robotic keyhole surgery.</p><p>Furthermore, <strong>Government</strong> and <strong>Communication</strong> were vital to sustain wartime lessons in peacetime. War also carried negative costs—destroying hospitals, diverting factories under the Blitz, and killing millions. It took peacetime governments funding universities, passing the 1968 Medicines Act, and building the tax-funded <strong>NHS (1948)</strong> to make penicillin, scanners, transplants, and blood transfusions freely available to every British family rather than solely to soldiers.</p><p>In conclusion, War has been an extraordinary short-term <em>catalyst</em> for surgery and mass production—especially between 1914 and 1945—but it has not been the main overall factor since c1000. <strong>Science and Technology</strong> (driven by pioneering Individuals and funded by Government) has been the true main factor, creating the underlying discoveries in anatomy, anaesthetics, Germ Theory, genetics, and scanning that war merely accelerated.</p>',
      },
    },
    four_corners: {
      prompt: 'Which twentieth-century medical advance has done the most to extend modern British lifespans?',
      corners: [
        { label: 'WWI Blood Banks & Surgery', text: 'Conquering fatal blood loss and perfecting plastic surgery turned lethal injuries into survivable ones.' },
        { label: 'DNA & Genetics (1953–2003)', text: 'Unlocked inherited diseases, gene screening, and targeted personalised therapies.' },
        { label: 'CT/MRI Scanners & Radiotherapy', text: 'Ended blind exploratory cuts and let doctors pinpoint and shrink tumours accurately.' },
        { label: 'Transplants & Keyhole Surgery', text: 'Replaced failing hearts and kidneys while tiny incisions slashed recovery and infection.' },
      ],
    },
  },

  // ==========================================================================
  // LESSON 15 (KT 4.3): Booth & Rowntree, Liberal Social Reforms & Beveridge Report (1942)
  // ==========================================================================
  {
    id: 'lesson_4_3',
    num: '15',
    ktNum: 4,
    prefix: 'KT 4.3',
    thematic_strand: 'Public Health',
    title: 'KT 4.3: Welfare State Origins: Booth & Rowntree, Liberal Social Reforms (1906–11) & Beveridge Report (1942)',
    enquiry: 'How did poverty surveys and two wars transform British expectations of the state from laissez-faire to the Welfare State?',
    datesBadge: '1889–1945',
    topicLabel: 'Part 4 (KT4): Modern Medicine, c1900–Present',
    specification_anchor:
      '4.3 Liberal Social Reforms and the Beveridge Report: Booth and Rowntree’s poverty surveys, Boer War fitness crisis, and the Liberal Social Reforms (1906–11: Free School Meals, Old Age Pensions, 1911 National Insurance); Impact of the Second World War, the 1942 Beveridge Report (Five Giants), and changing expectations of state welfare.',
    learning_objective:
      'Explain how Booth and Rowntree’s poverty surveys and the Boer War fitness crisis led to the Liberal Social Reforms (1906–11), and how the Second World War and 1942 Beveridge Report (Five Giants) transformed expectations of state welfare.',
    banner_image: '/images/aqa_health_people/l15_banner_workhouse_queue.jpg',
    banner_caption:
      'Destitute Victorian citizens queuing outside St Marylebone Workhouse dispensary in London—before state welfare replaced the harsh Poor Law (Wellcome Collection, CC BY 4.0).',
    bridges: ['Booth, Rowntree & Boer War', '1906–09 Liberal Reforms', '1911 National Insurance', 'WWII Social Solidarity', '1942 Beveridge Report'],
    stages: [
      {
        stage: 1,
        date: '1889–1902',
        title: 'Booth, Rowntree & the Boer War Crisis',
        vss_heading: 'Booth, Rowntree & Boer War Crisis',
        tag: '📊 SHOCKING EVIDENCE',
        actor: 'Charles Booth, Seebohm Rowntree & Boer War Volunteers',
        trigger: 'Scientific poverty surveys and army medical rejections destroying the myth that poverty was laziness.',
        desc: 'Booth and Rowntree’s poverty surveys • 30% London • 28% York • poverty line • Boer War fitness crisis (40% unfit)',
        connective: 'Alarmed politicians that hunger and sickness threatened both Britain’s morality and its ability to defend the Empire.',
        question: 'Why did Booth, Rowntree, and the Boer War push politicians to welfare reform?',
        level_4:
          'Charles Booth found 30% of Londoners in poverty and Seebohm Rowntree proved 28% in York fell below the poverty line through low pay, illness, or old age—not laziness—while 40% of Boer War recruits failed army medicals, sparking a national fitness panic.',
        image: '/images/aqa_health_people/l15_b1_charles_booth_poverty_map.jpg',
        image_alt: 'Framed 1889 Charles Booth Descriptive Map of London Poverty colour-coding East London streets alongside its social class key',
        caption:
          'Charles Booth’s 1889 Descriptive Map of London Poverty with its colour-coded street key—proving 30% of Londoners lived in stark deprivation (CC0).',
        vss_mode: 'photo',
        vss_stat: '30% London • 28% York • 40% Unfit Recruits',
        vss_html:
          '<strong>Booth and Rowntree’s poverty surveys</strong> and the <strong>Boer War fitness crisis</strong> proved low wages and illness—not laziness—caused poverty.',
        paragraphs: [
          '<span class="para-ref">[1.1]</span> By 1900, clean sewers had ended cholera, yet many wealthy Britons still assumed poor families stayed poor through drunkenness or laziness. Two landmark investigations shattered that myth. Between 1889 and 1903, shipowner <strong>Charles Booth</strong> colour-coded London’s streets and proved thirty per cent lived in abject poverty. In 1901, <strong>Seebohm Rowntree</strong> surveyed York and defined a scientific "poverty line." He proved twenty-eight per cent lacked enough for basic food and rent because of low wages, sickness, and old age.',
          '<span class="para-ref">[1.2]</span> Simultaneously, war turned poverty into a national security alarm. During the <strong>Boer War (1899–1902)</strong> fitness crisis in South Africa, army doctors rejected roughly forty per cent of British volunteers as physically unfit—stunted by rickets, bad teeth, and malnutrition. Fearing Britain could not defend its empire against Germany, politicians realised the state had to tackle hunger and illness directly.',
        ],
      },
      {
        stage: 2,
        date: '1906–1909',
        title: 'Liberal Reforms: School Meals & Pensions',
        vss_heading: 'School Meals & Pensions (1906–09)',
        tag: '🏛️ WELFARE BEGINS',
        actor: 'David Lloyd George, Winston Churchill & the Liberal Government',
        trigger: '1906 Liberal landslide launching Britain’s first national welfare laws protecting children and the elderly.',
        desc: 'Liberal Social Reforms (1906–11) • Free School Meals (1906) • School Medical Inspections (1907) • Old Age Pensions (1908)',
        connective: 'Broke Victorian Poor Law attitudes permanently by helping vulnerable children and pensioners outside the workhouse.',
        question: 'How did the 1906–1909 Liberal Reforms help poor children and older Britons?',
        level_4:
          'Driven by David Lloyd George and Winston Churchill, the Liberal government introduced Free School Meals (1906), School Medical Inspections (1907), and Old Age Pensions (1908) paying five shillings weekly to over-70s outside the workhouse.',
        image: '/images/aqa_health_people/l15_b2_old_age_pension_1909.jpg',
        image_alt: '1911 British Liberal Publication Department leaflet titled The Dawn of Hope showing David Lloyd George beside a sick worker under rays reading National Insurance Against Sickness and Disablement',
        caption:
          'Liberal government reform leaflet "The Dawn of Hope" (June 1911), promoting David Lloyd George’s social welfare legislation (Public Domain).',
        vss_mode: 'caviglioli_svg',
        svgConfig: {
          type: 'flow',
          kicker: 'LIBERAL SOCIAL REFORMS (1906–1909)',
          steps: [
            { label: '1906 Meals', sub1: 'Free School Meals', sub2: '14m served by 1914' },
            { label: '1907 Checks', sub1: 'School doctors', sub2: 'Clinics by 1912' },
            { label: '1908 Pension', sub1: '5s/week over 70', sub2: 'Saved from workhouse' },
          ],
        },
        vss_stat: '1906 Meals • 1908 5s/Week Pensions',
        vss_html:
          'The <strong>Liberal Social Reforms</strong> introduced <strong>Free School Meals</strong> (1906), medical checks (1907), and <strong>Old Age Pensions</strong> (1908).',
        paragraphs: [
          '<span class="para-ref">[2.1]</span> After a 1906 landslide—and facing Labour competition—New Liberals including <strong>David Lloyd George</strong> and Winston Churchill launched the <strong>Liberal Social Reforms (1906–11)</strong>. First they targeted Britain’s children. The <strong>1906 Free School Meals</strong> Act let councils feed hungry pupils, serving 14 million meals yearly by 1914. Next came <strong>1907 School Medical Inspections</strong>, followed by free school clinics in 1912 to catch childhood illnesses early.',
          '<span class="para-ref">[2.2]</span> Next, the Liberals rescued the elderly from the hated workhouse. The <strong>1908 Old Age Pensions Act</strong> paid five shillings weekly to poor Britons aged over seventy, or seven shillings and sixpence for married couples. Higher land taxes in Lloyd George’s 1909 "People’s Budget" funded the scheme. Though over-70 was a high threshold when many workers died younger, pensions marked a revolutionary shift away from laissez-faire.',
        ],
      },
      {
        stage: 3,
        date: '1911',
        title: 'The 1911 National Insurance Act & Its Limits',
        vss_heading: '1911 National Insurance & Limits',
        tag: '🎟️ 9d FOR 4d',
        actor: 'David Lloyd George, Insured Male Workers & Excluded Families',
        trigger: 'Creating Britain’s first contributory sick-pay and free-doctor scheme for low-paid workers.',
        desc: '1911 National Insurance • 4d worker, 3d employer, 2d state • free GP & 10s sick pay • excluded wives & children',
        connective: 'Gave millions of wage-earners free doctors for the first time, yet left wives, children, and hospital bills uncovered.',
        question: 'What did 1911 National Insurance achieve, and who did it still exclude?',
        level_4:
          'Under the 1911 National Insurance Act ("ninepence for fourpence"), workers paid 4d, employers 3d, and the state 2d for free GP visits and 10s weekly sick pay—yet it excluded wives, children, hospital stays, and the long-term unemployed.',
        image: '/images/aqa_health_people/l15_b3_national_insurance_1911.jpg',
        image_alt: '1913 Liberal Party poster titled The Right Ticket for You showing a hand holding a ticket reading Male Worker Pays 4d, Employer Pays 3d, State Pays 2d for 10 shillings sick pay and free doctor',
        caption:
          '1913 Liberal poster "The Right Ticket for You!" advertising the 1911 National Insurance Act’s 4d+3d+2d scheme—note it explicitly says "Male Worker" (Public Domain).',
        vss_mode: 'photo',
        vss_stat: '1911 • 10s/Week & Free GP for Insured Workers',
        vss_html:
          'The <strong>1911 National Insurance</strong> Act gave insured workers sick pay and a free doctor—yet left wives, children, and hospital care out.',
        paragraphs: [
          '<span class="para-ref">[3.1]</span> In 1911, Lloyd George introduced the boldest Liberal measure yet: the <strong>1911 National Insurance Act</strong>. Famously sold as "ninepence for fourpence," it created a compulsory insurance scheme for workers earning under £160 a year. Each week, the worker paid 4d, the employer paid 3d, and the state added 2d. In return, sick workers received ten shillings a week for up to twenty-six weeks, a 30-shilling maternity grant, and free visits to a local "panel" doctor.',
          '<span class="para-ref">[3.2]</span> Yet the scheme still fell far short of universal healthcare. It covered only the insured wage-earner—mainly working men—leaving their wives, children, and elderly relatives paying hefty doctors’ fees or going untreated. It did not cover hospital operations, spectacles, or dental care, and Part II unemployment benefit covered only seven industries for fifteen weeks. During the 1930s Great Depression, millions of British families still suffered severe untreated illness.',
        ],
      },
      {
        stage: 4,
        date: '1939–1945',
        title: 'Impact of the Second World War on Welfare',
        vss_heading: 'WWII & Changing State Expectations',
        tag: '🇬🇧 SHARED SACRIFICE',
        actor: 'Evacuated Children, Host Families & Emergency Medical Service',
        trigger: 'Total war exposing urban slum poverty and proving national state-run hospitals and rationing worked.',
        desc: 'Second World War • evacuation • Emergency Medical Service • rationing • Blitz solidarity • changing expectations of state welfare',
        connective: 'Convinced British voters across all social classes that the nation must never return to 1930s poverty after victory.',
        question: 'How did the Second World War transform British attitudes towards state welfare?',
        level_4:
          'WWII evacuation shocked middle-class hosts by exposing slum children’s lice and rickets, rationing improved working-class nutrition, the Emergency Medical Service ran hospitals nationally, and shared Blitz sacrifice built huge demand for universal state welfare.',
        image: '/images/aqa_health_people/l15_b4_ww2_evacuees_1941.jpg',
        image_alt: '1941 British wartime photograph of evacuated city schoolchildren carrying cardboard gas-mask boxes visiting a countryside farm in Devon',
        caption:
          'Evacuated city schoolchildren in Devon (1941)—evacuation shocked middle-class countryside hosts by exposing urban childhood deprivation (IWM D 3106, Public Domain).',
        vss_mode: 'caviglioli_svg',
        svgConfig: {
          type: 'flow',
          kicker: 'HOW WWII RESHAPED EXPECTATIONS OF STATE WELFARE',
          steps: [
            { label: 'Evacuation', sub1: 'Middle class saw', sub2: 'Slum lice & rickets' },
            { label: 'State Run', sub1: 'EMS free hospitals', sub2: 'Fair food rationing' },
            { label: 'New Demand', sub1: 'Shared Blitz toll', sub2: 'Never back to 1930s' },
          ],
        },
        vss_stat: '1.5m Evacuees • Wartime EMS Hospitals',
        vss_html:
          'The <strong>Second World War</strong>—evacuation, rationing, and free EMS hospitals—transformed <strong>changing expectations of state welfare</strong>.',
        paragraphs: [
          '<span class="para-ref">[4.1]</span> The <strong>Second World War</strong> (1939–1945) shattered old class barriers and permanently reshaped <strong>changing expectations of state welfare</strong>. In September 1939, over 1.5 million city children were evacuated to rural villages. Shocked middle-class host families discovered inner-city children arriving barefoot, undernourished, riddled with head lice, and suffering from rickets—making urban poverty impossible to ignore.',
          '<span class="para-ref">[4.2]</span> Equally important, total war proved that bold government intervention worked brilliantly. Wartime food rationing with free cod-liver oil and orange juice actually <em>improved</em> working-class children’s health. Meanwhile, the government’s <strong>Emergency Medical Service (EMS)</strong> took over voluntary and council hospitals to treat Blitz casualties free of charge. Having endured bombing and sacrifice side by side, Britons from every class demanded a fairer, healthier Britain after victory.',
        ],
      },
      {
        stage: 5,
        date: 'Dec 1942',
        title: 'The 1942 Beveridge Report & the Five Giants',
        vss_heading: '1942 Beveridge Report (Five Giants)',
        tag: '📘 CRADLE TO GRAVE',
        actor: 'Sir William Beveridge & Post-War Voters',
        trigger: 'A bestselling 1942 government blueprint declaring total war on Britain’s five social evils.',
        desc: '1942 Beveridge Report • 600,000 copies • Five Giants (Want, Disease, Ignorance, Squalor, Idleness) • cradle to the grave • free NHS',
        connective: 'Inspired Labour’s 1945 landslide victory and laid the exact blueprint for Britain’s Welfare State and NHS.',
        question: 'What did the 1942 Beveridge Report propose, and why did voters welcome it?',
        level_4:
          'Sir William Beveridge’s 1942 Report sold 600,000 copies by declaring war on Five Giants—Want, Disease, Ignorance, Squalor, and Idleness—proposing cradle-to-the-grave social security and a free National Health Service for all.',
        image: '/images/aqa_health_people/l15_b5_beveridge_report_1942.jpg',
        image_alt: 'Original December 1942 HMSO printed title page of Social Insurance and Allied Services Report by Sir William Beveridge',
        caption:
          'Title page of the December 1942 Beveridge Report (Cmd. 6404), which sold over 600,000 copies as wartime Britons queued for a blueprint of post-war fairness (Public Domain).',
        vss_mode: 'caviglioli_svg',
        svgConfig: {
          type: 'gauge',
          percent: 96,
          statText: '600k',
          gaugeLabel: 'SOLD',
          ringColor: '#1d4ed8',
          fromTitle: 'BEVERIDGE’S FIVE GIANTS (1942)',
          fromSub: 'Want • Disease • Ignorance • Squalor • Idleness',
          toTitle: 'WELFARE STATE BLUEPRINT',
          toSub: 'Free NHS, social security & 1945 Labour win',
        },
        vss_stat: '600,000 Sold • 5 Giants Blueprint',
        vss_html:
          'The <strong>1942 Beveridge Report</strong> targeted the <strong>Five Giants</strong>—proposing cradle-to-the-grave welfare and a free NHS.',
        paragraphs: [
          '<span class="para-ref">[5.1]</span> In December 1942, civil servant <strong>Sir William Beveridge</strong> published the <strong>1942 Beveridge Report</strong> (<em>Social Insurance and Allied Services</em>). Britons queued outside bookshops and bought over 600,000 copies, while summaries were dropped to inspire Allied troops. Beveridge declared Britain must slay <strong>Five Giants</strong> blocking progress: Want (poverty), Disease, Ignorance, Squalor (slums), and Idleness (unemployment).',
          '<span class="para-ref">[5.2]</span> To defeat Disease and Want permanently, Beveridge proposed a universal "cradle to the grave" welfare system funded by weekly National Insurance payments. It would provide family allowances, pensions, decent council housing, and full employment. Above all, it demanded a comprehensive <strong>National Health Service</strong> free at the point of use for everyone. Vowing to build Beveridge’s vision immediately, Clement Attlee’s Labour Party won a stunning 1945 general election landslide.',
        ],
      },
    ],
    sources: [
      {
        letter: 'A',
        title: 'Seebohm Rowntree’s Poverty Survey of York (1901)',
        type: 'text',
        quote:
          'Nearly twenty-eight per cent of the entire population of York are living in poverty—unable to afford the minimum food, clothing, and shelter needed merely for physical efficiency. Over half of this primary poverty is caused simply by low regular wages paid to sober, hard-working fathers, alongside the sickness or death of the chief wage-earner.',
        provenance: 'Adapted from B. Seebohm Rowntree, Poverty: A Study of Town Life, published in London, 1901.',
        question_badge: 'Social Investigation',
        question: 'How did Rowntree’s findings in Source A challenge nineteenth-century laissez-faire attitudes?',
        model_answer:
          'Rowntree proved scientifically that even in a quiet cathedral city like York, 28% lived below the poverty line—mainly because "sober, hard-working" workers received tiny wages or fell ill, destroying the Victorian myth that poverty was caused by laziness.',
        context:
          'Politicians had dismissed Charles Booth’s earlier London survey as unique to the giant capital; Rowntree’s York study proved poverty was a nationwide crisis.',
        discussion_prompt:
          'Why was a survey of York—a relatively small, historic city—even more shocking to MPs than Booth’s survey of London’s East End?',
      },
      {
        letter: 'B',
        title: 'British Soldiers Awaiting Medical Aid During the Boer War (Lance Calkin, 1900)',
        type: 'image',
        image: '/images/aqa_health_people/l15_s2_boer_war_recruits.jpg',
        image_alt: '1900 wash illustration by Lance Calkin showing a British soldier in pith helmet supporting an injured comrade beside a South African stream during the Boer War',
        caption:
          'British soldiers during the Second Boer War (1899–1902)—when 40% of working-class British recruits failed army medicals, shocking Parliament into welfare reform (Wellcome Collection, CC BY 4.0).',
        provenance: 'Contemporary monochrome wash illustration by Lance Calkin depicting British soldiers in the Second Boer War, 1900.',
        question_badge: 'War & Fitness Crisis',
        question: 'Why did the Boer War (1899–1902) persuade even conservative British politicians to support child health reforms?',
        model_answer:
          'When roughly 40% of volunteers from industrial cities like Manchester failed army medical exams due to rickets, bad teeth, and malnutrition, politicians feared Britain could lose future European wars unless the state improved working-class nutrition and children’s health.',
        context:
          'In 1904 an official Inter-Departmental Committee on Physical Deterioration confirmed poverty and poor diets—not hereditary weakness—made young men unfit.',
        discussion_prompt:
          'How did imperial war worries in 1900 combine with Booth and Rowntree’s moral evidence to trigger the 1906–11 Liberal Reforms?',
      },
      {
        letter: 'C',
        title: 'Unemployed Shipbuilders on the Jarrow March to Westminster (October 1936)',
        type: 'image',
        image: '/images/aqa_health_people/l15_s3_jarrow_marchers_1936.jpg',
        image_alt: '1936 archival photograph of unemployed Tyneside shipbuilders marching behind the Jarrow Crusade banner along a British road',
        caption:
          'Unemployed Tyneside shipbuilders on the 1936 Jarrow Crusade—highlighting the severe limits of pre-WWII welfare during the 1930s Depression (Public Domain).',
        provenance: 'Archival news photograph of the Jarrow March from County Durham to London, October 1936.',
        question_badge: 'Limits of 1911 Act',
        question: 'What does Source C reveal about why the 1911 National Insurance Act was no longer enough by the 1930s?',
        model_answer:
          'Source C illustrates mass long-term unemployment during the 1930s Depression—when short-term 1911 insurance ran out, forcing desperate families onto humiliating Means Tests and leaving wives and children unable to afford doctors.',
        context:
          'Memories of the 1930s Means Test and unpaid doctors’ bills convinced millions of voters in 1945 to embrace the Beveridge Report wholeheartedly.',
        discussion_prompt:
          'How did memories of scenes like Source C shape what British voters demanded from Clement Attlee’s government in 1945?',
      },
      {
        letter: 'D',
        title: 'Sir William Beveridge Preparing His Broadcast at Oxford (1943)',
        type: 'image',
        image: '/images/aqa_health_people/l15_s4_beveridge_study_1943.jpg',
        image_alt: '1943 Imperial War Museum photograph of Sir William Beveridge seated at his desk in University College Oxford holding notes for his report',
        caption:
          'Sir William Beveridge at University College, Oxford (1943)—his December 1942 report sold 600,000 copies and defined Britain’s post-war Welfare State (IWM D 13008, Public Domain).',
        provenance: 'Official Ministry of Information photograph of Sir William Beveridge at Oxford, 1943 (Imperial War Museum, D 13008).',
        question_badge: 'AQA Visual Utility',
        question: 'Why did the British government distribute photographs like Source D and publish Beveridge’s report during the middle of WWII?',
        model_answer:
          'Publishing the Beveridge Report in December 1942—shortly after Britain’s victory at El Alamein—boosted wartime morale by showing tired civilians and soldiers that victory would bring a fairer Britain free from poverty and untreated disease.',
        context:
          'Churchill initially worried Beveridge’s promises would cost too much in wartime, yet huge public enthusiasm made the Five Giants impossible to ignore.',
        discussion_prompt:
          'Why did Beveridge’s catchy image of slaying "Five Giants" capture ordinary voters’ imaginations so powerfully?',
      },
      {
        letter: 'E',
        title: 'A Country Host Mother Recalls Wartime Evacuees Arriving in September 1939',
        type: 'text',
        quote:
          'When the train from London emptied onto our village platform, I could scarcely believe my eyes. Little children of eight wore torn plimsolls with no socks, pale thin faces, sores around their mouths, and hair crawling with nits. Until that morning, we comfortable country folk had no idea such misery still existed in twentieth-century Britain.',
        provenance: 'Adapted from a Women’s Voluntary Service (WVS) host-family recollection recorded during the 1939 evacuation.',
        question_badge: 'Eyewitness Evidence',
        question: 'How does Source E explain why wartime evacuation changed middle-class attitudes towards state welfare?',
        model_answer:
          'Source E shows comfortable rural middle-class families confronting inner-city malnutrition, untreated sores, and poor clothing inside their own homes for the first time, shattering complacency and building cross-class support for universal welfare.',
        context:
          'Over 1.5 million children and mothers were evacuated from industrial towns in September 1939, bringing Britain’s hidden class health gap into public view.',
        discussion_prompt:
          'How did evacuation reinforce the exact same lesson that Booth and Rowntree had tried to prove forty years earlier?',
      },
    ],
    vocab: [
      { term: 'Charles Booth', definition: 'Wealthy shipowner whose 1889–1903 London poverty maps proved 30% of Londoners lived in stark poverty.' },
      { term: 'Seebohm Rowntree', definition: 'York reformer whose 1901 survey defined a scientific poverty line and proved 28% lived in poverty due to low pay, illness, or old age.' },
      { term: 'Boer War fitness crisis', definition: 'National shock during 1899–1902 when roughly 40% of British working-class army recruits failed medical exams.' },
      { term: 'Liberal Social Reforms', definition: '1906–1911 welfare laws including Free School Meals, School Medical Inspections, Old Age Pensions, and National Insurance.' },
      { term: 'Old Age Pensions Act', definition: '1908 Liberal law paying 5 shillings a week to poor Britons aged over 70, helping rescue elderly workers from the workhouse.' },
      { term: '1911 National Insurance', definition: 'Contributory scheme ("ninepence for fourpence") providing insured workers sick pay and free GP visits, though excluding wives and children.' },
      { term: 'Emergency Medical Service', definition: 'WWII national state-run hospital network providing free treatment for Blitz casualties, proving a unified health service worked.' },
      { term: 'Beveridge Report', definition: 'Sir William Beveridge’s bestselling December 1942 blueprint declaring war on Five Giants and proposing a free National Health Service.' },
    ],
    vocab_cloze_text:
      'Surveys by [Charles Booth] and [Seebohm Rowntree], alongside the [Boer War fitness crisis], inspired the [Liberal Social Reforms]—bringing the 1908 [Old Age Pensions Act] and [1911 National Insurance]. During WWII, evacuation and the free [Emergency Medical Service] reshaped attitudes before the 1942 [Beveridge Report] laid the blueprint for Britain’s Welfare State.',
    quiz: [
      { stage: 1, q: 'What percentage of Londoners did Charles Booth’s 1889–1903 survey find living in poverty?', a: 'Thirty per cent', options: ['Thirty per cent', 'Five per cent', 'Seventy per cent', 'Ten per cent'], explanation: 'Booth’s colour-coded London maps proved 30% lived in poverty despite Victorian prosperity.' },
      { stage: 1, q: 'In which city did Seebohm Rowntree conduct his 1901 poverty survey proving 28% fell below the poverty line?', a: 'York', options: ['York', 'Manchester', 'Liverpool', 'Edinburgh'], explanation: 'Rowntree proved poverty was nationwide, not confined to London, blaming low wages, sickness, and old age.' },
      { stage: 1, q: 'Roughly what proportion of British volunteers failed army medicals during the 1899–1902 Boer War?', a: 'Forty per cent', options: ['Forty per cent', 'Five per cent', 'Ninety per cent', 'Fifteen per cent'], explanation: 'Around 40% of working-class volunteers were rejected due to rickets, bad teeth, and malnutrition.' },
      { stage: 1, q: 'What Victorian myth did Booth and Rowntree’s surveys destroy?', a: 'That poverty was caused mainly by laziness or drunkenness', options: ['That poverty was caused mainly by laziness or drunkenness', 'That cholera came from bad water', 'That vaccines prevented smallpox', 'That London had brick sewers'], explanation: 'Both reformers proved structural causes—low pay, illness, and old age—trapped sober working families.' },
      { stage: 2, q: 'Which two leading New Liberal ministers drove the 1906–1911 Liberal Social Reforms?', a: 'David Lloyd George and Winston Churchill', options: ['David Lloyd George and Winston Churchill', 'Benjamin Disraeli and Edwin Chadwick', 'Aneurin Bevan and Clement Attlee', 'Robert Walpole and John Hunter'], explanation: 'David Lloyd George and Winston Churchill led Britain’s first national welfare legislation.' },
      { stage: 2, q: 'Which 1906 Liberal reform allowed local councils to feed hungry working-class schoolchildren?', a: 'The Free School Meals Act', options: ['The Free School Meals Act', 'The Artisans’ Dwellings Act', 'The National Health Service Act', 'The Public Health Act'], explanation: 'By 1914 councils were serving 14 million free school meals yearly to improve child nutrition.' },
      { stage: 2, q: 'What did the 1908 Old Age Pensions Act pay to poor Britons aged over seventy?', a: 'Five shillings a week (7s 6d for couples)', options: ['Five shillings a week (7s 6d for couples)', 'Free hospital surgery for everyone', 'Ten pounds a month from age fifty', 'Free university places'], explanation: 'Non-contributory pensions paid 5s weekly to over-70s, rescuing elderly people from the workhouse.' },
      { stage: 2, q: 'What 1907 Liberal law checked pupils’ health at school to catch childhood illnesses early?', a: 'School Medical Inspections', options: ['School Medical Inspections', 'Compulsory Vaccination Officers', 'The Emergency Medical Service', 'Factory Safety Boards'], explanation: 'School medical checks started in 1907, followed by free school treatment clinics from 1912.' },
      { stage: 3, q: 'What catchy slogan did David Lloyd George use to sell the 1911 National Insurance Act?', a: 'Ninepence for fourpence', options: ['Ninepence for fourpence', 'Care, not cure', 'Cradle to the grave', 'Don’t think, try'], explanation: 'Workers paid 4d, employers 3d, and the state 2d—giving workers 9d of protection for 4d.' },
      { stage: 3, q: 'What two main health benefits did the 1911 National Insurance Act give insured workers?', a: '10s weekly sick pay and free visits to a panel doctor', options: ['10s weekly sick pay and free visits to a panel doctor', 'Free hospital operations and spectacles', 'Free council houses and pensions', 'Free antibiotics and CT scans'], explanation: 'Insured workers received sick pay for 26 weeks, a maternity grant, and free GP consultations.' },
      { stage: 3, q: 'Who was notably excluded from free doctor visits under the 1911 National Insurance Act?', a: 'Insured workers’ wives, children, and elderly relatives', options: ['Insured workers’ wives, children, and elderly relatives', 'All male factory workers', 'All skilled shipbuilders', 'Doctors and nurses'], explanation: 'Because only the wage-earner was insured, wives and children still had to pay doctors’ fees.' },
      { stage: 3, q: 'What major medical cost did the 1911 National Insurance Act still fail to cover?', a: 'Hospital treatment, dental care, and spectacles', options: ['Hospital treatment, dental care, and spectacles', 'Basic panel GP consultations', 'A 30-shilling maternity grant', 'Short-term 26-week sick pay'], explanation: 'Hospital operations, opticians, and dentists remained unpaid until the NHS launched in 1948.' },
      { stage: 4, q: 'How did September 1939 wartime evacuation shock middle-class rural families?', a: 'City children arrived barefoot, undernourished, and with lice or rickets', options: ['City children arrived barefoot, undernourished, and with lice or rickets', 'City children refused free school meals', 'Rural villages had no schools at all', 'Evacuees brought cholera epidemics'], explanation: 'Housing 1.5 million urban evacuees exposed inner-city deprivation directly to middle-class Britain.' },
      { stage: 4, q: 'How did Second World War food rationing unexpectedly affect working-class children’s health?', a: 'Fair shares, cod-liver oil, and orange juice improved nutrition', options: ['Fair shares, cod-liver oil, and orange juice improved nutrition', 'It caused widespread famine in cities', 'It ended all school meals', 'It increased childhood rickets'], explanation: 'Equitable wartime rationing gave poor families healthier balanced diets than in the 1930s.' },
      { stage: 4, q: 'What national wartime hospital system treated Blitz casualties free and served as a trial run for the NHS?', a: 'The Emergency Medical Service (EMS)', options: ['The Emergency Medical Service (EMS)', 'The Central Board of Health', 'The Royal Jennerian Society', 'The Voluntary Hospital League'], explanation: 'Running voluntary and council hospitals together under the EMS proved a unified national system worked.' },
      { stage: 4, q: 'Why did shared wartime sacrifice transform post-war British voter expectations?', a: 'All classes demanded a fairer Britain free from 1930s poverty', options: ['All classes demanded a fairer Britain free from 1930s poverty', 'Voters demanded a return to laissez-faire', 'Voters rejected all national taxes', 'Soldiers opposed state pensions'], explanation: 'Enduring the Blitz and total war side by side created overwhelming support for universal state welfare.' },
      { stage: 5, q: 'Who authored the bestselling December 1942 blueprint for Britain’s post-war Welfare State?', a: 'Sir William Beveridge', options: ['Sir William Beveridge', 'Edwin Chadwick', 'Benjamin Disraeli', 'Seebohm Rowntree'], explanation: 'Sir William Beveridge’s 1942 Report sold over 600,000 copies across wartime Britain.' },
      { stage: 5, q: 'What were the "Five Giants" the 1942 Beveridge Report vowed to slay?', a: 'Want, Disease, Ignorance, Squalor, and Idleness', options: ['Want, Disease, Ignorance, Squalor, and Idleness', 'Pain, Blood Loss, Infection, Cholera, and Plague', 'War, Religion, Chance, Print, and Tax', 'Rats, Fleas, Miasma, Smog, and Filth'], explanation: 'Beveridge targeted poverty, illness, poor schooling, slum housing, and unemployment.' },
      { stage: 5, q: 'What famous phrase described Beveridge’s vision of universal state protection from birth to old age?', a: 'Cradle to the grave', options: ['Cradle to the grave', 'Leave it alone', 'Care, not cure', 'Ninepence for fourpence'], explanation: 'Beveridge proposed universal social security and free healthcare supporting every citizen from cradle to grave.' },
      { stage: 5, q: 'Which political party won a 1945 general election landslide pledging to build Beveridge’s Welfare State?', a: 'Clement Attlee’s Labour Party', options: ['Clement Attlee’s Labour Party', 'Benjamin Disraeli’s Conservatives', 'David Lloyd George’s Liberals', 'The Dirty Party'], explanation: 'Voters elected Clement Attlee’s Labour government in July 1945 to build the NHS and Welfare State.' },
    ],
    exam_practice: {
      q1: {
        sourceRef: 'B',
        question: 'How useful is Source B to a historian studying why the Liberal government introduced social reforms between 1906 and 1911? Explain your answer using Source B and your contextual knowledge. [8 marks]',
        tier_l1: 'Source B is useful because it shows British soldiers fighting in the Boer War in 1900, and lots of soldiers were too unhealthy to fight.',
        tier_l2: 'Source B is useful because it highlights Britain’s struggle in the Second Boer War (1899–1902), when roughly 40% of working-class recruits failed army medicals due to malnutrition and rickets—alarming politicians about national efficiency. From contextual knowledge, this fitness crisis directly inspired 1906 Free School Meals and 1907 School Medical Inspections. As a 1900 contemporary illustration of frontline soldiers, however, it focuses on battlefield courage rather than Booth and Rowntree’s poverty surveys or political fear of the rising Labour Party.',
        tier_l4:
          '<p>Source B is useful to a historian studying why the Liberal government passed social reforms between 1906 and 1911 because it anchors the crucial <strong>Boer War fitness crisis</strong> in its real 1900 imperial setting. Depicting a British soldier tending a wounded comrade on the South African veld during the gruelling Second Boer War (1899–1902), Source B reminds historians how shocking it was that Britain struggled to defeat small Boer farming republics. From contextual knowledge, the war exposed an alarming domestic crisis: army medical officers rejected roughly forty per cent of working-class British volunteers from industrial towns due to rickets, poor eyesight, bad teeth, and stunted growth. Fearing Britain could not defend its empire against rivals like Germany, even conservative-minded politicians accepted state action—directly prompting the <strong>1906 Free School Meals Act</strong> and <strong>1907 School Medical Inspections</strong>.</p><p>However, evaluating Source B’s provenance and 1900 date reveals clear limits on its utility. Drawn by illustrator Lance Calkin in 1900 for a British wartime audience, its purpose was to portray patriotic comradeship on the battlefield—not to investigate domestic poverty back home in London or York. Consequently, Source B alone omits the equally decisive domestic triggers of the <strong>Liberal Social Reforms (1906–11)</strong>: Charles Booth’s 1889 London maps (30% in poverty) and Seebohm Rowntree’s 1901 York survey (28% below the poverty line), New Liberal compassion under David Lloyd George, and electoral pressure from the growing Labour Party that drove 1908 Old Age Pensions and 1911 National Insurance.</p><p>Overall, Source B is moderately useful for illuminating the imperial military shock of 1899–1902, provided it is combined with poverty surveys and political sources.</p>',
      },
      q3: {
        question: 'Explain two ways in which the 1911 National Insurance Act and the 1942 Beveridge Report proposals were different. [8 marks]',
        tier_l1: 'The 1911 Act only helped working men pay for a doctor, whereas the 1942 Beveridge Report wanted a free NHS for everyone.',
        tier_l2: 'Firstly, coverage differed sharply: the 1911 National Insurance Act covered mainly insured low-paid male wage-earners (leaving wives, children, and elderly relatives paying doctors’ fees), whereas the 1942 Beveridge Report proposed universal "cradle to the grave" welfare and a free NHS covering every man, woman, and child. Secondly, the scope of treatment differed: 1911 covered only GP panel visits and 26 weeks of sick pay without hospital stays, dentists, or spectacles, whereas Beveridge aimed to slay all Five Giants including free hospital operations, pensions, and housing.',
        tier_l4:
          '<p>One major difference between the <strong>1911 National Insurance Act</strong> and the <strong>1942 Beveridge Report</strong> lay in <em>who</em> qualified for protection. Passed by David Lloyd George’s Liberal government at a time when Victorian laissez-faire resistance remained strong, the 1911 Act ("ninepence for fourpence") covered only insured low-paid wage-earners earning under £160 a year—predominantly working men. Their wives, children, self-employed workers, and elderly relatives remained excluded and still had to pay unaffordable doctors’ fees or endure untreated illness. By contrast, written during the shared national sacrifice of the Second World War, Sir William Beveridge’s 1942 Report proposed universal <strong>"cradle to the grave"</strong> protection covering every British citizen—men, women, and children regardless of income or employment status.</p><p>A second crucial difference lay in the <strong>depth of medical and social provision</strong>. The 1911 Act acted as a narrow safety net offering ten shillings weekly sick pay for twenty-six weeks and visits to a local "panel" GP, while failing to cover hospital stays, surgery, dental care, spectacles, or long-term 1930s unemployment (as seen during the Jarrow March). In the broader wartime context of 1942—after evacuation exposed slum misery and the Emergency Medical Service proved state-run hospitals worked—Beveridge proposed an ambitious coordinated attack on all <strong>Five Giants</strong> (Want, Disease, Ignorance, Squalor, and Idleness), directly inspiring Clement Attlee’s Labour government to create a comprehensive, tax-funded <strong>National Health Service (1948)</strong> free at the point of use.</p>',
      },
    },
    four_corners: {
      prompt: 'Which turning point did the most to convince Britain that the state owed every citizen healthcare?',
      corners: [
        { label: 'Booth & Rowntree (1889–1901)', text: 'Proved scientifically that low wages and illness—not laziness—caused nearly 30% poverty.' },
        { label: 'Liberal Reforms (1906–11)', text: 'Pioneered Free School Meals, Old Age Pensions, and National Insurance for the first time.' },
        { label: 'Second World War (1939–45)', text: 'Evacuation, rationing, Blitz solidarity, and free EMS hospitals transformed public expectations.' },
        { label: 'Beveridge Report (1942)', text: 'Sold 600,000 copies and turned wartime hopes into a clear Five Giants blueprint for the NHS.' },
      ],
    },
  },

  // ==========================================================================
  // LESSON 16 (KT 4.4): Creation of the NHS (1948), Modern Public Health & Weighing AQA's 7 Factors
  // ==========================================================================
  {
    id: 'lesson_4_4',
    num: '16',
    ktNum: 4,
    prefix: 'KT 4.4',
    thematic_strand: 'Public Health',
    title: 'KT 4.4: Creation of the NHS (1948), Modern Public Health Debates & Weighing AQA’s 7 Factors',
    enquiry: 'How did the NHS transform British life after 1948, and which AQA factors shaped health most since c1000?',
    datesBadge: '1948–Present',
    topicLabel: 'Part 4 (KT4): Modern Medicine, c1900–Present',
    specification_anchor:
      '4.4 The NHS and modern public health challenges: Creation of the National Health Service (1948) under Aneurin Bevan and opposition from the BMA; Impact of the NHS, rising healthcare costs, ageing population, and modern public health campaigns (smoking, obesity, epidemics); Weighing AQA’s 7 Factors (War, Superstition & Religion, Chance, Government, Communication, Science & Technology, Role of the Individual).',
    learning_objective:
      'Explain the creation of the NHS (1948) under Aneurin Bevan and BMA opposition, evaluate its impact alongside rising healthcare costs, an ageing population, and modern public health campaigns, and weigh AQA’s 7 Factors across c1000–Present.',
    banner_image: '/images/aqa_health_people/l16_banner_nhs_hospital_ward.jpg',
    banner_caption:
      'Uniformed nurses caring for patients on a British hospital ward at St Bartholomew’s Hospital, London—one of over 2,600 hospitals brought into the NHS in 1948 (Wellcome Collection, CC BY 4.0).',
    bridges: ['Bevan vs BMA (1948)', 'Immediate NHS Impact', 'Costs & Ageing Britain', 'Modern Health Campaigns', '7 AQA Factors'],
    stages: [
      {
        stage: 1,
        date: '1945–1948',
        title: 'Aneurin Bevan, BMA Opposition & the NHS',
        vss_heading: 'Bevan, BMA Opposition & NHS (1948)',
        tag: '🏥 5 JULY 1948',
        actor: 'Aneurin Bevan, Clement Attlee & the British Medical Association',
        trigger: 'Labour’s 1946 NHS Act colliding with furious doctors’ protests before Bevan’s compromise launched free healthcare.',
        desc: 'National Health Service (1948) • Aneurin Bevan • opposition from the BMA • private beds • Park Hospital Manchester',
        connective: 'Created Britain’s first universal healthcare system free at the point of use for every resident.',
        question: 'Why did the BMA oppose Bevan’s NHS plans before July 1948?',
        level_4:
          'The BMA feared doctors would lose income and independence as state employees, voting 90% against Bevan; he overcame opposition by allowing private pay-beds and generous consultant merit awards—launching the NHS on 5 July 1948.',
        image: '/images/aqa_health_people/l16_b1_bevan_first_day_nhs_1948.jpg',
        image_alt: '5 July 1948 archival photograph of Health Minister Aneurin Bevan greeting thirteen-year-old first NHS patient Sylvia Beckingham at Park Hospital, Manchester',
        caption:
          'Health Minister Aneurin Bevan greeting thirteen-year-old Sylvia Beckingham—the first NHS patient—at Park Hospital, Manchester on 5 July 1948 (Public Domain).',
        vss_mode: 'photo',
        vss_stat: '5 July 1948 • 2,600+ Hospitals Nationalised',
        vss_html:
          '<strong>Aneurin Bevan</strong> overcame fierce <strong>opposition from the BMA</strong> to launch the <strong>National Health Service (1948)</strong> on 5 July 1948.',
        paragraphs: [
          '<span class="para-ref">[1.1]</span> Former Welsh coalminer <strong>Aneurin Bevan</strong> became Health Minister in Clement Attlee’s 1945 Labour government. He drafted the 1946 National Health Service Act to nationalise over 2,600 hospitals and make healthcare completely free at the point of use. Immediately, Bevan faced fierce <strong>opposition from the BMA</strong> (British Medical Association). Doctors feared losing private fees and becoming salaried state employees; in February 1948, nearly ninety per cent voted against Bevan.',
          '<span class="para-ref">[1.2]</span> Refusing to back down, Bevan combined firmness with shrewd compromise. He allowed hospital consultants private fee-paying beds inside NHS hospitals and paid generous merit awards, joking he "stuffed their mouths with gold." He also let GPs remain independent contractors paid per patient. Resistance crumbled: on <strong>5 July 1948</strong>, Bevan launched the <strong>National Health Service (1948)</strong> at Park Hospital, Manchester, greeting thirteen-year-old Sylvia Beckingham.',
        ],
      },
      {
        stage: 2,
        date: '1948–1970',
        title: 'Immediate Impact of the NHS on British Health',
        vss_heading: 'Immediate Impact of the NHS',
        tag: '👓 FREE AT POINT OF USE',
        actor: 'Working-Class Women, Families, GPs & Windrush Nurses',
        trigger: 'Removing upfront medical fees unleashing huge pent-up demand for doctors, spectacles, and maternity care.',
        desc: 'impact of the NHS • free GPs, hospitals, dentists, opticians • working-class women • 1951 charges • rising life expectancy',
        connective: 'Dramatically raised working-class health and life expectancy while revealing how costly universal care would become.',
        question: 'How did the creation of the NHS immediately transform everyday British health?',
        level_4:
          'The NHS gave working-class women, children, and families free GPs, hospitals, maternity care, dentists, and spectacles for the first time—unleashing massive demand that forced modest 1951 prescription and dental charges while life expectancy jumped.',
        image: '/images/aqa_health_people/l16_b2_nhs_household_leaflet_1948.jpg',
        image_alt: '1948 official UK Ministry of Health leaflet delivered to every British household titled The New National Health Service explaining free medical care from 5 July 1948',
        caption:
          'Official 1948 leaflet sent to every British home explaining that the new NHS was free to all regardless of income—not charity, but a citizen’s right (Crown Copyright / OGL).',
        vss_mode: 'caviglioli_svg',
        svgConfig: {
          type: 'gauge',
          percent: 88,
          statText: '8.5m',
          gaugeLabel: 'DENTAL',
          ringColor: '#047857',
          fromTitle: 'HUGE PENT-UP NEED (1948)',
          fromSub: 'Women & children finally saw doctors free',
          toTitle: 'TRANSFORMED NATION',
          toSub: '5m spectacles; maternal deaths plunged',
        },
        vss_stat: '5m Spectacles • 8.5m Dental Treatments (Yr 1)',
        vss_html:
          'The <strong>impact of the NHS</strong> transformed working-class women’s and children’s health, though surging demand brought 1951 charges.',
        paragraphs: [
          '<span class="para-ref">[2.1]</span> The immediate <strong>impact of the NHS</strong> was breathtaking—especially for working-class women and children left out of 1911 National Insurance. Millions visited doctors, dentists, and opticians for the first time. In year one, the NHS dispensed over five million pairs of free spectacles, 8.5 million dental treatments, and 187 million prescriptions. Later decades relied heavily on thousands of dedicated nurses recruited from the Caribbean Windrush generation and Commonwealth.',
          '<span class="para-ref">[2.2]</span> Free maternity care, vaccinations, and antibiotics drove maternal and infant deaths to historic lows. British life expectancy climbed from around sixty-six in 1948 to over eighty today. Yet soaring demand smashed government budgets instantly. In 1951 ministers added small charges for dentures and spectacles, plus prescriptions in 1952. Bevan resigned in protest over eroding his free-service principle.',
        ],
      },
      {
        stage: 3,
        date: '1970–Present',
        title: 'Rising Healthcare Costs & Ageing Population',
        vss_heading: 'Rising Costs & Ageing Population',
        tag: '📈 MODERN PRESSURES',
        actor: 'NHS Trusts, Older Citizens & UK Treasuries',
        trigger: 'Medical success extending human life alongside expensive modern scanners, drugs, and chronic care.',
        desc: 'rising healthcare costs • ageing population • expensive scanners & drugs • waiting lists • funding debates',
        connective: 'Created a modern paradox where the NHS’s own success in keeping people alive makes funding healthcare ever harder.',
        question: 'Why do rising healthcare costs and an ageing population strain the modern NHS?',
        level_4:
          'Medical triumphs created an ageing population needing decades of chronic care for dementia, arthritis, and heart disease, while advanced CT/MRI scanners, cancer drugs, and keyhole robots sent rising healthcare costs soaring past £180 billion yearly.',
        image: '/images/aqa_health_people/l16_b3_modern_mri_scanner.jpg',
        image_alt: 'Clinical photograph of a high-tech 3-Tesla hospital MRI diagnostic scanner suite',
        caption:
          'Modern 3-Tesla MRI diagnostic scanner—representing both life-saving NHS technology and steeply rising healthcare equipment costs (CC BY-SA 3.0).',
        vss_mode: 'caviglioli_svg',
        svgConfig: {
          type: 'flow',
          kicker: 'THE MODERN NHS FUNDING PARADOX',
          steps: [
            { label: 'Longer Life', sub1: 'Ageing population', sub2: 'Chronic care rises' },
            { label: 'High Tech', sub1: 'MRI, cancer drugs', sub2: 'Robotic surgery ££' },
            { label: 'Cost Strain', sub1: '£180bn+ budget', sub2: 'Waiting list debate' },
          ],
        },
        vss_stat: 'Life Expectancy 80+ • £180bn+ Budget',
        vss_html:
          '<strong>Rising healthcare costs</strong> from high-tech drugs and scanners collide with an <strong>ageing population</strong> needing long-term care.',
        paragraphs: [
          '<span class="para-ref">[3.1]</span> Ironically, the NHS became a victim of its own extraordinary success. Vaccines, antibiotics, and heart care produced an <strong>ageing population</strong>: whereas few Britons reached eighty in 1948, millions now live into their eighties and nineties. Longer lives bring complex long-term conditions—dementia, arthritis, hip replacements, and heart failure—requiring years of costly hospital wards and social care.',
          '<span class="para-ref">[3.2]</span> Simultaneously, modern science drove steeply <strong>rising healthcare costs</strong>. In 1948, a GP’s bag held basic aspirin and penicillin. Today, hospitals rely on multi-million-pound CT/MRI scanners, linear accelerators, robotic theatres, and targeted cancer drugs. Annual UK health spending climbed from £437 million in 1948 to over £180 billion today. This sparked fierce debates over taxes, waiting lists, "postcode lotteries," and private-sector partnerships.',
        ],
      },
      {
        stage: 4,
        date: '1950–Present',
        title: 'Modern Public Health: Smoking, Obesity & Epidemics',
        vss_heading: 'Smoking, Obesity & Epidemics',
        tag: '🚭 PREVENTION CAMPAIGNS',
        actor: 'Sir Richard Doll, UK Governments & Public Health Campaigns',
        trigger: 'Rising lifestyle diseases and sudden global pandemics demanding active twenty-first-century state prevention.',
        desc: 'modern public health campaigns • smoking (Richard Doll 1950, 2007 ban) • obesity (sugar tax) • epidemics (HIV/AIDS, COVID-19)',
        connective: 'Expanded British public health from cleaning drains into shaping everyday personal habits and rapid pandemic defence.',
        question: 'How have modern public health campaigns fought smoking, obesity, and epidemics?',
        level_4:
          'Following Richard Doll’s 1950 lung-cancer proof, governments banned tobacco ads, outlawed indoor smoking (2007), and introduced plain packs; they fought obesity via the 2018 sugar tax and Change4Life, and met HIV/AIDS and COVID-19 with mass warnings and vaccines.',
        image: '/images/aqa_health_people/l16_b4_plain_cigarette_packaging.jpg',
        image_alt: 'Photograph of standardised dark green plain UK cigarette packaging covered in graphic anti-smoking health warnings',
        caption:
          'Standardised UK plain cigarette packaging with graphic health warnings—part of modern British public health campaigns against smoking (CC BY-SA 4.0).',
        vss_mode: 'photo',
        vss_stat: '2007 Smoking Ban • 2018 Sugar Tax',
        vss_html:
          '<strong>Modern public health campaigns</strong> combated <strong>smoking</strong> (2007 ban), <strong>obesity</strong> (sugar tax), and <strong>epidemics</strong> like HIV and COVID-19.',
        paragraphs: [
          '<span class="para-ref">[4.1]</span> Preventing illness proved far cheaper than curing it, driving ambitious <strong>modern public health campaigns</strong>. In 1950, British epidemiologist Sir Richard Doll proved <strong>smoking</strong> caused lung cancer. Overcoming tobacco lobbying, governments added packet warnings (1971), banned adverts (2003), outlawed indoor smoking (2007), and enforced plain packs (2016), cutting UK smoking below fifteen per cent. Against <strong>obesity</strong>, ministers launched <em>Change4Life</em>, food labels, and the 2018 Soft Drinks Sugar Tax.',
          '<span class="para-ref">[4.2]</span> Modern Britain also faced sudden global <strong>epidemics</strong>. When HIV/AIDS emerged in the 1980s, the 1987 "Don’t Die of Ignorance" leaflet campaign educated every household. In 2020, COVID-19 triggered national lockdowns, Test and Trace, and Britain’s rapid NHS vaccination rollout using Oxford-AstraZeneca and mRNA vaccines. These measures echoed 1665 quarantine and Jenner’s 1796 vaccines with twenty-first-century science.',
        ],
      },
      {
        stage: 5,
        date: 'c1000–Present',
        title: 'Weighing AQA’s 7 Factors Across 1,000 Years',
        vss_heading: 'Weighing AQA’s 7 Factors (c1000–Now)',
        tag: '🧭 SYNOPTIC MASTERY',
        actor: 'All 7 AQA Factors Interacting Across Four Eras',
        trigger: 'Synthesising a thousand years of British health to master AQA Paper 2A Q4 (16m + 4 SPaG) factor essays.',
        desc: 'War • Superstition & Religion • Chance • Government • Communication • Science & Technology • Role of the Individual',
        connective: 'Proves top AQA historians never isolate one factor alone—they show how factors enabled, accelerated, or blocked each other across centuries.',
        question: 'How have AQA’s seven factors interacted to transform British health since c1000?',
        level_4:
          'No single factor worked alone: Science & Technology unlocked core breakthroughs (Germ Theory, DNA), Individuals pioneered them (Jenner, Lister, Bevan), Communication spread them, War and Chance accelerated them, Religion shifted from dominant to limited, and Government scaled them nationwide.',
        concept_widget: {
          type: 'causal_stepper',
          eyebrow: 'AQA Paper 2A Q4 Master Framework',
          title: 'Weighing All Seven AQA Factors Across c1000–Present',
          default_index: 0,
          caption: 'Review how AQA’s 7 named factors supported or hindered one another across all four Parts of the course.',
          steps: [
            {
              tab_label: '1. Science & Tech',
              date: 'Core Driver',
              badge: 'Breakthroughs',
              color: '#047857',
              title: 'Science & Technology Unlocked True Causes & Cures',
              prose:
                'Microscopes enabled Pasteur (1861) and Koch (1876–83), Portland cement built Bazalgette’s sewers, and physics/computing delivered X-rays, DNA (1953), CT/MRI scanners, and keyhole robots.',
            },
            {
              tab_label: '2. Government',
              date: 'National Scale',
              badge: 'Funding & Law',
              color: '#1d4ed8',
              title: 'Government Turned Breakthroughs Into Universal Care',
              prose:
                'Moving from weak 1388 laws and Victorian laissez-faire to the 1853 Vaccination Act, compulsory 1875 Public Health Act, 1906–11 Liberal Reforms, 1948 NHS, and 2007 smoking ban.',
            },
            {
              tab_label: '3. Individuals & Comm.',
              date: 'Sparks & Spread',
              badge: 'Catalysts',
              color: '#b45309',
              title: 'Role of the Individual & Communication',
              prose:
                'Pioneers (Arderne, Vesalius, Harvey, Hunter, Jenner, Snow, Lister, Fleming, Bevan) relied on communication—Islamic translations, printing press, Royal Society, The Lancet, and Punch.',
            },
            {
              tab_label: '4. War, Chance & Religion',
              date: 'Accelerators & Limits',
              badge: 'Context',
              color: '#b91c1c',
              title: 'War, Chance & Superstition / Religion',
              prose:
                'Religion built 1,100 medieval hospitals yet froze Galen; Chance sparked Paré (1536), Pasteur (1879), and Fleming (1928); War drove Paré, Boer reforms, WWI blood banks, WWII penicillin, and Beveridge.',
            },
          ],
        },
        vss_mode: 'caviglioli_svg',
        svgConfig: {
          type: 'flow',
          kicker: 'HOW AQA’S 7 FACTORS INTERLOCK (Q4)',
          steps: [
            { label: 'Spark', sub1: 'Individuals + Chance', sub2: 'Print & Comm.' },
            { label: 'Proof', sub1: 'Science & Tech', sub2: 'War accelerates' },
            { label: 'Nationwide', sub1: 'Government funds', sub2: '& passes laws' },
          ],
        },
        vss_stat: '7 Factors Interlocking Across 4 Eras',
        vss_html:
          'Top AQA Q4 essays weigh <strong>Science, Government, Individuals, War, Communication, Chance & Religion</strong>—showing how they enabled each other.',
        paragraphs: [
          '<span class="para-ref">[5.1]</span> Looking back across a thousand years shows that none of AQA’s seven factors acted in isolation. In medieval Britain, <strong>Superstition and Religion</strong> preserved books and built hospitals yet kept Galen unchallenged. From 1500 onwards, <strong>Role of the Individual</strong> (Vesalius, Paré, Harvey, Hunter, Jenner, Snow, Lister, Fleming, Bevan) shattered old dogmas. They relied on <strong>Communication</strong>—the printing press, <em>The Lancet</em>, and <em>Punch</em>—to spread discoveries.',
          '<span class="para-ref">[5.2]</span> Above all, four modern forces interlocked to transform British health. <strong>Chance</strong> supplied lucky sparks (Paré’s oil, Pasteur’s weak germs, Fleming’s mould), while <strong>War</strong> acted as a fierce accelerator (WWI blood banks, Gillies, McIndoe, WWII penicillin). Yet <strong>Science and Technology</strong> supplied the decisive breakthroughs from Germ Theory to DNA and scanners. Finally, <strong>Government</strong> provided the compulsory laws and funding (1875 Act, 1948 NHS) that delivered modern medicine to all.',
        ],
      },
    ],
    sources: [
      {
        letter: 'A',
        title: 'Health Minister Aneurin Bevan Addressing a Public Rally (1949)',
        type: 'image',
        image: '/images/aqa_health_people/l16_s1_bevan_speaking_1949.jpg',
        image_alt: 'Archival black-and-white photograph of Health Minister Aneurin Bevan gesturing passionately while addressing a public meeting',
        caption:
          'Aneurin "Nye" Bevan speaking publicly in Wales—the passionate Labour Health Minister who steered the NHS through bitter BMA opposition into law in 1948 (National Library of Wales, Public Domain).',
        provenance: 'Archival press photograph of Minister of Health Aneurin Bevan addressing a public meeting, c. 1949.',
        question_badge: 'Role of the Individual',
        question: 'Why was Aneurin Bevan’s personal determination vital to creating the NHS on 5 July 1948?',
        model_answer:
          'Facing a 90% hostile BMA doctors’ vote and post-war bankruptcy, Bevan combined fierce political willpower with pragmatic compromise—allowing consultants private beds and merit awards—to break resistance and launch universal free care on schedule.',
        context:
          'Growing up in a Welsh mining valley, Bevan had watched working-class miners pool pennies into the Tredegar Medical Aid Society, which inspired his vision for a national NHS.',
        discussion_prompt:
          'Did Bevan betray socialist principles by letting consultants keep private beds, or was compromise essential to save the NHS?',
      },
      {
        letter: 'B',
        title: 'Standard Issue 1948 NHS Pink Spectacles (Wellcome Collection)',
        type: 'image',
        image: '/images/aqa_health_people/l16_s2_nhs_spectacles.jpg',
        image_alt: 'Archival museum photograph of standard-issue 1948 British NHS pink plastic-framed spectacles with metal coil earpieces',
        caption:
          'Standard-issue early NHS spectacles—over five million pairs were issued in the NHS’s very first year to working-class Britons who had previously squinted without glasses (Wellcome Collection, CC BY 4.0).',
        provenance: 'Surviving early NHS issue spectacles preserved in the Wellcome Collection medical archive, c. 1948–1952.',
        question_badge: 'Material Culture',
        question: 'What does Source B reveal about the immediate everyday impact of the NHS in 1948?',
        model_answer:
          'Simple, mass-produced NHS spectacles like Source B transformed everyday life for millions of working-class adults and schoolchildren who had previously bought cheap Woolworths magnifying lenses or gone without glasses—while also showing why first-year costs soared.',
        context:
          'Unexpectedly high demand for free spectacles and dentures led Labour Chancellor Hugh Gaitskell to introduce modest NHS charges in 1951.',
        discussion_prompt:
          'Why do ordinary objects like Source B often tell historians more about working-class life than parliamentary speeches alone?',
      },
      {
        letter: 'C',
        title: '1948 Cigarette Advertisement: "More Doctors Smoke Camels Than Any Other Cigarette"',
        type: 'image',
        image: '/images/aqa_health_people/l16_s3_cigarette_ad_1948.jpg',
        image_alt: '1948 magazine advertisement depicting a smiling physician holding a lit cigarette beneath the headline More Doctors Smoke Camels than any other cigarette',
        caption:
          '1948 tobacco advertisement invoking doctors’ authority to promote smoking—just two years before Sir Richard Doll linked cigarettes to lung cancer (Public Domain).',
        provenance: 'Commercial magazine advertisement published by R. J. Reynolds Tobacco Company, 1948.',
        question_badge: 'AQA Visual Utility',
        question: 'How useful is Source C to a historian studying why modern public health campaigns against smoking took decades to succeed?',
        model_answer:
          'Source C is highly useful because it shows powerful tobacco companies actively using white-coated doctors to market cigarettes as harmless and fashionable in 1948, illustrating the massive commercial resistance governments and scientists faced even after Richard Doll’s 1950 lung-cancer proof.',
        context:
          'In 1948 over 80% of British men smoked, and tobacco taxes raised huge Treasury revenue—delaying Britain’s full indoor smoking ban until 2007.',
        discussion_prompt:
          'Why did British governments hesitate for over fifty years between Richard Doll’s 1950 discovery and the 2007 indoor smoking ban?',
      },
      {
        letter: 'D',
        title: 'British Medical Association Leader Attacks Bevan’s NHS Plan (February 1948)',
        type: 'text',
        quote:
          'Mr Bevan demands that Britain’s independent family doctors surrender their practices to become obedient salaried servants of a Whitehall ministry. Under such bureaucratic dictatorship, patients will lose personal choice and the proud clinical freedom of British medicine will be destroyed.',
        provenance: 'Adapted from public campaign statements issued by the British Medical Association (BMA) before its February 1948 doctors’ ballot.',
        question_badge: 'BMA Opposition',
        question: 'Why did 90% of British doctors initially vote against the NHS in February 1948 according to Source D?',
        model_answer:
          'Source D reveals that BMA leaders feared losing their financial independence and clinical freedom under state control—painting Bevan as a "Whitehall dictator" until his compromises on private beds and GP contracts reassured them.',
        context:
          'Conservative newspapers echoed BMA warnings, yet once Bevan assured GPs they would remain independent contractors, over 90% signed up by July 1948.',
        discussion_prompt:
          'Were BMA doctors mainly protecting patient freedom in Source D, or mainly protecting their own private incomes?',
      },
      {
        letter: 'E',
        title: 'Modern Photograph of St Thomas’ Hospital on the Thames, London',
        type: 'image',
        image: '/images/aqa_health_people/l16_b5_nhs_modern_hospital.jpg',
        image_alt: 'Modern architectural photograph of the multi-storey facade of St Thomas Hospital NHS teaching hospital in central London',
        caption:
          'St Thomas’ Hospital, London—founded as a medieval monastic infirmary, rebuilt by Florence Nightingale’s pavilion reforms, and now a flagship twenty-first-century NHS teaching hospital (CC BY 2.0).',
        provenance: 'Contemporary photograph of St Thomas’ Hospital NHS Foundation Trust, London.',
        question_badge: '1,000 Years of Continuity',
        question: 'How does St Thomas’ Hospital’s history symbolise a thousand years of British healthcare change?',
        model_answer:
          'Beginning as a twelfth-century monastic hospice offering prayer, evolving into an eighteenth-century voluntary hospital, adopting Florence Nightingale’s hygienic pavilion wards in the 1860s, and joining the free tax-funded NHS in 1948, St Thomas’ embodies Britain’s entire journey from charity to universal modern medicine.',
        context:
          'Standing directly across the River Thames from the Houses of Parliament, St Thomas’ remains a visual reminder of the link between government and public health.',
        discussion_prompt:
          'If a medieval monk from 1150 walked into St Thomas’ Hospital today, what would shock him most?',
      },
    ],
    vocab: [
      { term: 'National Health Service', definition: 'Britain’s universal, tax-funded healthcare system launched on 5 July 1948 providing free GPs, hospitals, maternity care, and prescriptions.' },
      { term: 'Aneurin Bevan', definition: 'Labour Minister of Health (1945–51) who overcame BMA opposition to pass the 1946 NHS Act and launch the NHS in 1948.' },
      { term: 'British Medical Association', definition: 'Doctors’ union (BMA) that initially voted 90% against the NHS over fears of losing private fees and clinical independence.' },
      { term: 'Ageing population', definition: 'Growing proportion of Britons living into their eighties and nineties thanks to modern medicine, increasing long-term chronic care needs.' },
      { term: 'Rising healthcare costs', definition: 'Steep growth in NHS spending driven by longer lifespans, expensive CT/MRI scanners, robotic surgery, and targeted cancer drugs.' },
      { term: 'Smoking ban', definition: 'Britain’s 2007 law prohibiting smoking in enclosed public spaces, following Richard Doll’s 1950 lung-cancer proof and 2003 advert ban.' },
      { term: 'Sugar tax', definition: 'The 2018 UK Soft Drinks Industry Levy designed to cut childhood obesity and Type 2 diabetes by encouraging low-sugar recipes.' },
      { term: 'Seven AQA factors', definition: 'War, Superstition & Religion, Chance, Government, Communication, Science & Technology, and Role of the Individual.' },
    ],
    vocab_cloze_text:
      'On 5 July 1948, Health Minister [Aneurin Bevan] overcame fierce resistance from the [British Medical Association] to launch the [National Health Service]. Today the service faces [Rising healthcare costs] alongside Britain’s [Ageing population], prompting preventative campaigns like the 2007 [Smoking ban] and 2018 [Sugar tax]—bringing together all [Seven AQA factors].',
    quiz: [
      { stage: 1, q: 'Who was the Labour Minister of Health who steered the NHS into existence in 1948?', a: 'Aneurin Bevan', options: ['Aneurin Bevan', 'David Lloyd George', 'Benjamin Disraeli', 'Edwin Chadwick'], explanation: 'Former Welsh miner Aneurin Bevan passed the 1946 NHS Act and launched the service on 5 July 1948.' },
      { stage: 1, q: 'Which doctors’ organisation initially voted nearly 90% against Aneurin Bevan’s NHS plan?', a: 'The British Medical Association (BMA)', options: ['The British Medical Association (BMA)', 'The Royal Society', 'The Anti-Vaccination League', 'The Guinea Pig Club'], explanation: 'The BMA feared doctors would lose private fees and independence as salaried state employees.' },
      { stage: 1, q: 'How did Aneurin Bevan win over hospital consultants ("stuffing their mouths with gold")?', a: 'He allowed private pay-beds in NHS hospitals and merit awards', options: ['He allowed private pay-beds in NHS hospitals and merit awards', 'He banned all private medicine completely', 'He let consultants avoid taxes', 'He gave them seats in Parliament'], explanation: 'Shrewd concessions on private beds, merit pay, and independent GP contracts ended BMA resistance.' },
      { stage: 1, q: 'On what exact date—and at which Manchester hospital—did the NHS officially launch?', a: '5 July 1948 at Park Hospital, Manchester', options: ['5 July 1948 at Park Hospital, Manchester', '11 November 1918 at Guy’s Hospital', '1 January 1909 at St George’s', '6 June 1944 at East Grinstead'], explanation: 'Bevan launched the NHS on 5 July 1948 at Park Hospital, greeting first patient Sylvia Beckingham.' },
      { stage: 2, q: 'Which groups saw the biggest immediate health boost when the NHS opened in 1948?', a: 'Working-class women and children excluded from 1911 insurance', options: ['Working-class women and children excluded from 1911 insurance', 'Only wealthy hospital consultants', 'Only retired soldiers', 'Only London university students'], explanation: 'Women and children gained free doctors, maternity care, dentists, and glasses for the very first time.' },
      { stage: 2, q: 'Roughly how many pairs of free spectacles did the NHS issue in its very first year?', a: 'Over five million pairs', options: ['Over five million pairs', 'Around 50,000 pairs', 'Exactly 100,000 pairs', 'Under 10,000 pairs'], explanation: 'Pent-up working-class need saw over 5 million spectacles and 8.5 million dental treatments in year one.' },
      { stage: 2, q: 'Why did the Labour government introduce modest charges for dentures and spectacles in 1951?', a: 'Soaring demand smashed government budgets instantly', options: ['Soaring demand smashed government budgets instantly', 'Spectacles were no longer needed', 'The BMA demanded free glasses', 'The NHS had too much spare cash'], explanation: 'Unexpected demand strained post-war finances, prompting 1951 charges over which Bevan resigned.' },
      { stage: 2, q: 'Which Commonwealth generation helped staff and sustain expanding NHS hospitals after 1948?', a: 'Caribbean Windrush nurses and Commonwealth medics', options: ['Caribbean Windrush nurses and Commonwealth medics', 'Medieval monastic sisters', 'Eighteenth-century apothecaries', 'Prussian army surgeons'], explanation: 'Thousands of dedicated Caribbean and Commonwealth nurses and doctors became the backbone of the NHS.' },
      { stage: 3, q: 'Why does Britain’s ageing population increase financial pressure on the modern NHS?', a: 'Millions living into their eighties and nineties need years of costly care', options: ['Millions living into their eighties and nineties need years of costly care', 'Older citizens refuse all vaccinations', 'Life expectancy fell below 50', 'Hospitals closed all maternity wards'], explanation: 'Longer lifespans increase demand for dementia, arthritis, heart failure, and joint-replacement care.' },
      { stage: 3, q: 'Roughly how much has annual UK healthcare spending grown since 1948 (£437 million)?', a: 'To over £180 billion a year', options: ['To over £180 billion a year', 'To around £1 billion a year', 'To £500 million a year', 'It stayed flat at £437 million'], explanation: 'High-tech scanners, targeted cancer drugs, and longer lives pushed UK spending past £180 billion.' },
      { stage: 3, q: 'What phrase describes unfair regional differences in whether local NHS trusts fund expensive drugs?', a: 'A postcode lottery', options: ['A postcode lottery', 'A laissez-faire crisis', 'A Black Period', 'A sanitary cordon'], explanation: 'Expensive new cancer and genetic drugs sparked debates over unequal regional NHS access.' },
      { stage: 3, q: 'Why is the NHS’s modern funding challenge described as a paradox of success?', a: 'Longer lives and modern science drive steeply rising healthcare costs', options: ['Longer lives and modern science drive steeply rising healthcare costs', 'Modern drugs are worse than medieval herbs', 'People no longer visit doctors', 'British lifespans have dropped sharply'], explanation: 'The better the NHS keeps citizens alive with cutting-edge tools, the more expensive care becomes.' },
      { stage: 4, q: 'Which British epidemiologist proved in 1950 that smoking caused lung cancer?', a: 'Sir Richard Doll', options: ['Sir Richard Doll', 'Sir William Beveridge', 'Sir Godfrey Hounsfield', 'Dr John Snow'], explanation: 'Richard Doll’s 1950 research proved smoking caused lung cancer, launching decades of anti-smoking action.' },
      { stage: 4, q: 'In what year did Britain outlaw smoking inside enclosed public spaces?', a: '2007', options: ['2007', '1950', '1987', '2018'], explanation: 'The 2007 indoor smoking ban—followed by 2016 plain packs—slashed UK smoking rates below 15%.' },
      { stage: 4, q: 'What 2018 British government measure aimed to curb childhood obesity and Type 2 diabetes?', a: 'The Soft Drinks Sugar Tax', options: ['The Soft Drinks Sugar Tax', 'The Sale of Food and Drugs Act', 'The National Insurance Act', 'The Compulsory Vaccination Act'], explanation: 'Alongside Change4Life and food labels, the 2018 sugar tax pushed drinks makers to cut sugar.' },
      { stage: 4, q: 'How did Britain respond to modern epidemics like HIV/AIDS (1987) and COVID-19 (2020)?', a: 'Mass public information campaigns, lockdowns, and rapid vaccines', options: ['Mass public information campaigns, lockdowns, and rapid vaccines', 'Ignoring epidemics under laissez-faire', 'Relying solely on herbal posies', 'Closing all hospitals permanently'], explanation: 'From 1987 HIV leaflets to 2020 COVID-19 lockdowns and NHS mass vaccines, state prevention stayed vital.' },
      { stage: 5, q: 'Which AQA factor preserved medieval books and built 1,100 hospitals yet kept Galen unchallenged?', a: 'Superstition and Religion', options: ['Superstition and Religion', 'Science and Technology', 'War', 'Chance'], explanation: 'Medieval Christianity was double-edged: charitable hospitals and libraries alongside strict orthodoxy.' },
      { stage: 5, q: 'Which three breakthroughs best illustrate the AQA factor of Chance working alongside skill?', a: 'Paré’s oil (1536), Pasteur’s weak germs (1879), and Fleming’s mould (1928)', options: ['Paré’s oil (1536), Pasteur’s weak germs (1879), and Fleming’s mould (1928)', 'Bazalgette’s sewers, 1875 Act, and NHS', 'Beveridge Report, 1908 Pensions, and 1867 Act', 'Galen, Vesalius, and Harvey'], explanation: 'Lucky accidents sparked breakthroughs only when observant scientists recognised their meaning.' },
      { stage: 5, q: 'Which AQA factor provided the underlying intellectual proofs from Germ Theory to DNA and CT scanners?', a: 'Science and Technology', options: ['Science and Technology', 'Superstition and Religion', 'Chance alone', 'Laissez-faire'], explanation: 'Science and Technology drove the core understanding of disease causes, surgery, and diagnostics.' },
      { stage: 5, q: 'Why do top AQA Paper 2A Q4 essays never argue that one single factor worked alone?', a: 'Because none of AQA’s seven factors acted in isolation', options: ['Because none of AQA’s seven factors acted in isolation', 'Because AQA bans reaching a final verdict', 'Because only medieval eras matter', 'Because all seven factors had equal zero impact'], explanation: 'Level 4 essays show how AQA’s seven factors enabled and reinforced one another across centuries.' },
    ],
    exam_practice: {
      q1: {
        sourceRef: 'C',
        question: 'How useful is Source C to a historian studying modern public health challenges in Britain since 1948? Explain your answer using Source C and your contextual knowledge. [8 marks]',
        tier_l1: 'Source C is useful because it shows an advert from 1948 saying doctors smoke Camel cigarettes, before people knew smoking caused cancer.',
        tier_l2: 'Source C is useful because it shows tobacco companies in 1948 using smiling white-coated doctors to claim cigarettes were healthy and respectable—explaining why 80% of British men smoked and why anti-smoking campaigns took decades after Sir Richard Doll proved smoking caused lung cancer in 1950. Published as a commercial magazine advert in 1948, its persuasive sales motive reveals tobacco industry power, though at its 1948 date it cannot show later breakthroughs like the 2007 smoking ban, obesity campaigns, or COVID-19.',
        tier_l4:
          '<p>Source C is highly useful to a historian studying modern public health challenges because it reveals the extraordinary cultural respectability and commercial power of smoking just as the NHS was born in 1948. Visually, the advertisement places a trustworthy, white-coated doctor holding a lit cigarette beneath the bold claim "More Doctors Smoke Camels than any other cigarette." From contextual knowledge, over eighty per cent of British men smoked in 1948—and even after British epidemiologist <strong>Sir Richard Doll</strong> published landmark scientific proof linking smoking to lung cancer in 1950, powerful tobacco advertising and massive Treasury cigarette tax revenues delayed decisive government action for half a century. Only gradually did <strong>modern public health campaigns</strong> overcome this resistance through packet warnings (1971), banning tobacco adverts (2003), outlawing indoor public smoking (2007), and plain packaging (2016).</p><p>The provenance of Source C adds vital insight. Produced as a commercial 1948 magazine advertisement by a giant American tobacco manufacturer (R. J. Reynolds), its explicit purpose was to reassure anxious smokers and maximise sales by hijacking medical authority—making it biased as medical truth, yet extraordinarily authentic as evidence of the commercial obstacle public health campaigners faced. Evaluated strictly at its 1948 date, however, Source C cannot reveal how decisively public attitudes later shifted once science won out—or cover other major modern public health challenges such as rising <strong>obesity</strong> (tackled via the 2018 sugar tax), an <strong>ageing population</strong>, and twenty-first-century <strong>epidemics</strong> like HIV/AIDS and COVID-19.</p><p>Overall, Source C is very useful primary proof of why lifestyle diseases demanded sustained twentieth-century government intervention.</p>',
      },
      q4: {
        question: 'Has science and technology been the main factor in the development of medicine in Britain since c1000? Explain your answer with reference to science and technology and other factors. [16 marks + 4 SPaG]',
        tier_l1: 'Science and technology was very important because microscopes found germs, DNA was discovered in 1953, and CT scanners and keyhole surgery help patients today. Government and war were also important.',
        tier_l2: 'Science and Technology drove Britain’s biggest leaps: the printing press spread Vesalius and Harvey; Victorian microscopes enabled Pasteur’s Germ Theory (1861) and Koch’s microbes (1876–83), unlocking Lister’s antiseptics (1865) and Ehrlich’s Salvarsan 606 (1909); and modern physics and computing produced X-rays, DNA (1953), CT/MRI scanners (1971), and keyhole surgery. Yet Science depended on other factors: Government ended laissez-faire through the 1853 Vaccination Act, 1875 Public Health Act, and 1948 NHS; Individuals like Jenner, Snow, and Bevan drove change; and War accelerated Paré’s surgery, WWI blood banks, and WWII penicillin mass production. Overall, Science and Technology has been the main driver of breakthroughs, partnered closely with Government to deliver them.',
        tier_l4:
          '<p><strong>Science and Technology</strong> has been the single most decisive factor in unlocking medical breakthroughs in Britain since c1000—repeatedly turning blind guesswork into proven cures—yet across a thousand years scientific discoveries could only transform the nation’s health when partnered with <strong>Government</strong>, <strong>Role of the Individual</strong>, and <strong>War</strong>. Whenever science and technology stood still, medicine stagnated. Throughout the Middle Ages (c1000–c1500), lacking printing presses or microscopes, doctors clung to Hippocrates, Galen’s Four Humours, miasma, and astrology, leaving Britons helpless against the 1348 Black Death. Change began only when Gutenberg’s <strong>printing press</strong> spread Andreas Vesalius’s 1543 dissections and William Harvey’s 1628 circulation proofs, alongside the Royal Society’s experimental scientific method (1660). Even then, Harvey could not spot capillaries until stronger lenses arrived in 1661, and Edward Jenner’s 1796 cowpox vaccine remained an unexplained one-off for eighty years.</p><p>In the nineteenth and twentieth centuries, Science and Technology triggered a complete revolution. High-powered microscopes and chemical dyes enabled <strong>Louis Pasteur’s Germ Theory (1861)</strong> and <strong>Robert Koch’s microbe hunting</strong> (anthrax 1876, TB 1882, cholera 1883), smashing two millennia of miasma and unlocking Joseph Lister’s carbolic antiseptics (1865), Bergmann’s steam autoclaves (1886), new vaccines, and Paul Ehrlich’s Salvarsan 606 (1909). Simultaneously, Portland cement and steam pumps made Joseph Bazalgette’s London sewers feasible. Since 1900, physics, biochemistry, and computing have transformed diagnosis and survival completely: Röntgen’s X-rays, Karl Landsteiner’s 1901 blood groups, Franklin, Crick, and Watson’s 1953 DNA double helix, the Human Genome Project (2003), Godfrey Hounsfield’s 1971 CT scanner, MRI, radiotherapy, cyclosporine for organ transplants, and robotic keyhole surgery.</p><p>Crucially, however, Science and Technology never operated alone—it depended heavily on <strong>Government</strong>, <strong>Individuals</strong>, and <strong>War</strong> to reach ordinary Britons. Scientific proofs like John Snow’s 1854 Broad Street pump map were ignored until the 1858 Great Stink, 1867 Reform Act, and Benjamin Disraeli’s compulsory <strong>1875 Public Health Act</strong> ended <em>laissez-faire</em>. Likewise, chance laboratory discoveries—such as Alexander Fleming’s 1928 penicillin mould—sat unused until Oxford teamwork (Florey and Chain) met the urgency of the <strong>Second World War</strong> and $80 million in US government mass-production loans for D-Day (1944). War also accelerated WWI blood banks and Gillies and McIndoe’s plastic surgery, while Booth and Rowntree’s poverty surveys and WWII solidarity propelled Clement Attlee and Aneurin Bevan to launch the tax-funded <strong>National Health Service (1948)</strong>—guaranteeing working-class families free access to modern science and twenty-first-century anti-smoking and vaccination campaigns.</p><p>In conclusion, <strong>Science and Technology</strong> has been the main factor in the development of medicine since c1000 because without microscopes, Germ Theory, chemistry, genetics, and scanners, even the wealthiest government could only fight disease in the dark. Nevertheless, Science achieved its full human triumph only because pioneering <strong>Individuals</strong> challenged orthodoxy, <strong>War</strong> accelerated innovation, and <strong>Government</strong> provided the compulsory laws and NHS funding needed to protect the entire British public.</p>',
      },
    },
    four_corners: {
      prompt: 'Across the entire thousand years from c1000 to the present, which single AQA factor shaped British health the most?',
      corners: [
        { label: 'Science & Technology', text: 'From printing and microscopes to Germ Theory, DNA, and CT/MRI scanners, science unlocked real cures.' },
        { label: 'Government', text: 'Only the state had the tax money and laws to build sewers (1875), fund vaccines (1853), and run the NHS (1948).' },
        { label: 'Role of the Individual', text: 'Brave pioneers—Vesalius, Jenner, Snow, Lister, Pasteur, Bevan—challenged dogma and sparked every breakthrough.' },
        { label: 'War', text: 'From Paré’s battlefield surgery and Boer fitness shocks to WWI blood banks, WWII penicillin, and Beveridge.' },
      ],
    },
  },
];

module.exports = { KT4_LESSONS };
