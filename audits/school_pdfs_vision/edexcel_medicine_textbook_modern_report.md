# School-Print Vision Proofread — Medicine in Britain — Modern Master Textbook

- **Slug:** `edexcel_medicine_textbook_modern`
- **Board / Stage:** Edexcel GCSE 1HI0/11
- **Kind:** `textbook`
- **Pages Audited:** 16 pp.
- **Totals:** **0 HIGH** · **8 MED** · **8 LOW** (16 total)
- **Tokens:** In `20,793` · Out `2,066` · Thoughts `13,879`

## Summary
Clean, well-laid-out slice with no anonymity leaks or overflow defects, but contains several UK/US spelling slips ('toward'), mismatched header date pills, one meta-label leak, and internal factual inconsistencies between pages. Generally clean print layout with no anonymity leaks or overflow, but contains mismatched header date pills on continuation pages, minor US spellings, a 2015/2016 legislation date conflation, and duplicate quiz questions on page 16.

## Findings (16)

| Sev | Page | Category | Finding | Suggested Fix |
| :--- | :--- | :--- | :--- | :--- |
| **MED** | 3 | `historical_fact_error` | Timeline entry 10 states '18-country team maps all 3 billion human base pairs', which directly contradicts Page 5 Stage 4 ('teams across six nations worked together'). Entry 9 also dates CT scans as 'CT (1972)' while Page 7 Stage 3 dates Hounsfield's CT scanner to '1971'. | Harmonise the Human Genome Project country count across pages 3 and 5 (e.g. 'six-nation core consortium' or 'international team across 18 countries') and align the CT scanner date (1971 prototype / 1972 launch). |
| **MED** | 5 | `historical_fact_error` | The top-right date pill reads '1953–2000', which excludes Stage 4's completion ('1990–2003') and Stage 5 ('2000s–Present') and contradicts Page 4's 'c.1953–present' pill. | Update the top-right date pill on Page 5 to 'c.1953–present'. |
| **MED** | 8 | `historical_fact_error` | The Enquiry 03 date pill reads '1909–1948' (also on Page 1 TOC), contradicting the stage bar immediately below which spans '1906–1909' through '1950S–PRESENT' (High-Tech Care, Surgical Milestones & Escalating Costs). | Update the Enquiry 03 period label on Pages 1 and 8 to 'c.1906–present' (or '1909–present'). |
| **MED** | 8 | `historical_fact_error` | Stage 2 ends by describing sulphonamide pills as 'opening the age of antibiotics', contradicting the Edexcel distinction defined on Page 2 ('Magic Bullet' vs Antibiotic) where Prontosil/sulphonamides are synthetic chemical magic bullets rather than antibiotics. | Reword to 'opening the age of chemical antimicrobials' or 'paving the way for the age of antibiotics' to preserve the magic bullet vs antibiotic distinction. |
| **MED** | 9 | `historical_fact_error` | Top-right header date pill reads '1942–1950', contradicting the page's actual span across Stage 3 (1911–1945), Stage 4 (1945–1948), and Stage 5 (1950s–Present, including 1962 hip replacements). | Update the top-right date pill to '1911–Present'. |
| **MED** | 11 | `historical_fact_error` | Top-right header date pill reads '1940–1944', omitting Stage 5 ('1944–Present', which covers the 1945 Nobel Prize, 1948 NHS rollout, and modern MRSA superbugs). | Update the top-right date pill to '1940–Present'. |
| **MED** | 13 | `historical_fact_error` | Stage 5 states 'In 2016, Parliament enforced drab plain tobacco packs... alongside banning smoking in cars with children', conflating dates; the ban on smoking in cars with children took effect in England and Wales in October 2015. | Distinguish the dates (e.g., 'following the 2015 ban on smoking in cars with children in England and Wales'). |
| **MED** | 16 | `house_style_or_typo` | Duplicate/near-duplicate quiz questions: Q21 ('Why did penicillin remain unused as a medicine for nearly ten years after Fleming published his paper in 1929?') and Q22 ('Why did ten years pass before mould broth became a usable clinical injection?') ask the same thing; Q26 and Q27 similarly overlap on why early lung tumours go unnoticed, leaving pp. 11 and 13 untested. | Replace Q22 and Q27 with distinct questions testing Stages 3–5 on pp. 11 and 13 (e.g., US mass production/MRSA and CyberKnife/2007 smoking ban). |
| **LOW** | 1 | `house_style_or_typo` | The Big Story box header displays internal/meta phrasing '100% Verbatim Curriculum Narrative'. | Remove or replace '100% Verbatim Curriculum Narrative' with a student-facing subtitle (e.g. 'Era 4 Overview'). |
| **LOW** | 1 | `house_style_or_typo` | US spelling 'toward' appears in the Enquiry 02 table of contents question: 'How did the shift toward lifestyle diseases...'. | Change 'toward' to UK spelling 'towards'. |
| **LOW** | 5 | `house_style_or_typo` | US spelling 'toward' appears in Stage 5: 'Gene testing pushed care away from late rescue toward spotting personal risk years ahead.' | Change 'toward' to UK spelling 'towards'. |
| **LOW** | 6 | `house_style_or_typo` | US spelling 'toward' appears twice: in the Key Enquiry ('shift toward lifestyle diseases') and in The Big Picture ('medicine shifted toward spotting hidden tumours'). | Change both instances of 'toward' to UK spelling 'towards'. |
| **LOW** | 9 | `house_style_or_typo` | Stage 4 uses the US spelling 'percent' ('Over ninety percent of doctors') instead of UK house style. | Change 'percent' to 'per cent'. |
| **LOW** | 13 | `house_style_or_typo` | Stage 4 uses the US spelling 'toward' ('beyond blunt drugs toward targeted care'). | Change 'toward' to UK spelling 'towards'. |
| **LOW** | 14 | `house_style_or_typo` | The 'Penicillin' glossary definition contains awkward phrasing: 'derived from the fungus green Penicillium mould'. | Revise to 'derived from the green Penicillium mould fungus'. |
| **LOW** | 16 | `house_style_or_typo` | Header title reads 'Knowledge Retrieval Quiz · Part II (Questions 19–30)', omitting 'Master' and breaking consistency with Page 15 ('Master Knowledge Retrieval Quiz · Part I (Questions 1–18)'). | Change the header title to 'Master Knowledge Retrieval Quiz · Part II (Questions 19–30)'. |
