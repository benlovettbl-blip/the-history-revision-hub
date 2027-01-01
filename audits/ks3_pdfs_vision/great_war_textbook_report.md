# KS3 Print Vision Proofread — The Great War (Part 1) Master Textbook

- **Slug:** `great_war_textbook`
- **Stage:** KS3 (Y9)
- **Kind:** `textbook`
- **Pages Audited:** 16 pp.
- **Totals:** **1 HIGH** · **9 MED** · **3 LOW** (13 total)
- **Tokens:** In `20,940` · Out `1,951` · Thoughts `15,265`

## Summary
Cleanly typeset 8-page slice with no layout overflows or anonymity leaks, but requires fixes for leaked internal production labels on page 1, several factual inaccuracies (pages 2, 3, 4, 6, 7), and one US spelling on page 8. Generally clean, well-formatted print slice with a few genuine defects: an anachronistic Russian capital reference on p. 11, an incomplete header date range and US spellings on p. 13, self-spoiling quiz questions on pp. 15–16, and a large empty void on p. 16.

## Findings (13)

| Sev | Page | Category | Finding | Suggested Fix |
| :--- | :--- | :--- | :--- | :--- |
| **HIGH** | 3 | `historical_fact_error` | Timeline entry 1 (1862–1871) states 'Prussia unifies 39 German states'; the 1815 German Confederation had 39 states (including Austria), whereas the 1871 German Empire unified 25 federal states and excluded Austria. | Change 'unifies 39 German states' to 'unifies 25 German states (excluding Austria) into the German Empire'. |
| **MED** | 1 | `house_style_or_typo` | Internal production and curriculum-architecture labels appear on the student-facing cover: 'PURE NARRATIVE CLASSROOM TEXTBOOK · STAGE 1–5 EDITION', '5 Canonical Enquiries', 'Stage 1–5 Aligned', '100% Verbatim Curriculum Narrative', and 'CANONICAL ENQUIRY TABLE OF CONTENTS \| Two-Page Spreads · Stage 1–5 Narrative Architecture'. | Replace with student-facing textbook labels (e.g., 'KS3 Classroom Textbook', '5 Enquiries', 'Contents') and remove '100% Verbatim Curriculum Narrative' and 'Stage 1–5 Narrative Architecture'. |
| **MED** | 2 | `historical_fact_error` | Under Admiral Sir John Fisher, the text states HMS Dreadnought (1906) rendered 'all earlier wooden and iron battleships obsolete'; by 1906, modern fleets consisted of steel pre-dreadnought battleships, while wooden battleships had been obsolete since the 1860s. | Change 'wooden and iron battleships' to 'pre-dreadnought steel battleships' (or 'earlier battleships'). |
| **MED** | 4 | `historical_fact_error` | The second box in the top enquiry roadmap strip dates 'Sedan Debacle & Proclamation at Versailles' as 'SEPT 1870', contradicting Stage 2 (1870–1871) because the Proclamation at Versailles occurred on 18 January 1871. | Update the roadmap strip date from 'SEPT 1870' to '1870–1871' (or 'SEPT 1870–JAN 1871'). |
| **MED** | 6 | `historical_fact_error` | Stage 2 describes Kaiser Wilhelm II as 'Germany's fiery twenty-nine-year-old emperor' when he dismissed Bismarck in March 1890; born in January 1859 (as stated on p. 2), Wilhelm II was 31 in March 1890 (he was 29 when he ascended the throne in 1888). | Change 'twenty-nine-year-old' to 'thirty-one-year-old'. |
| **MED** | 7 | `historical_fact_error` | Stage 4 states that at the 1906 Algeciras Conference, other powers 'outvoted Germany twelve nations to two'; only 13 nations attended the conference in total, making a 12-to-2 vote (14 nations) impossible. | Change to 'outvoted Germany eleven nations to two' or 'overwhelmingly outvoted Germany, leaving only Austria-Hungary by Berlin's side'. |
| **MED** | 11 | `historical_fact_error` | Stage 3 ('Vienna and Moscow locked horns over Balkan control') and Stage 4 ('Humiliated leaders in Moscow swore never to cave to German threats again') anachronistically name Moscow as Russia's capital in 1900–1908, contradicting p. 10 ('St Petersburg'). St Petersburg remained the Imperial Russian capital until 1918. | Replace 'Moscow' with 'St Petersburg' in both Stage 3 and Stage 4. |
| **MED** | 13 | `historical_fact_error` | Top-right header date pill reads '23–28 July 1914', which only covers Stage 3 rather than all three stages on the page (Stages 3–5 run from 23 July to 4 August 1914). | Update the top-right header date pill to '23 July–4 August 1914'. |
| **MED** | 13 | `house_style_or_typo` | US spelling 'toward' appears twice: Stage 4 ('Shipping millions of troops toward borders') and Stage 5 ('millions marching toward industrialised slaughter'). | Change both instances of 'toward' to UK spelling 'towards'. |
| **MED** | 16 | `layout_overflow` | Large unintended empty white void covering roughly 35% of the lower page below the Enquiry 05 quiz box, as Part II holds only 12 questions compared to 18 on p. 15. | Rebalance the quiz split across pp. 15–16 (e.g. 15 questions per page) or add a self-assessment/scoring summary box in the lower third of p. 16. |
| **LOW** | 8 | `house_style_or_typo` | Stage 1 uses the US spelling 'percent' ('imported over sixty percent of its daily food by sea'). | Change 'sixty percent' to UK house style 'sixty per cent' (or '60%'). |
| **LOW** | 15 | `house_style_or_typo` | Question 5 ('...unite 39 German states into one powerful empire?') gives away the exact answer to Question 1 ('How many independent states existed in Central Europe before 1871?'). Question 18 also uses the US spelling 'buildup'. | Remove '39' from Question 5 (e.g. 'unite the German states') and change 'buildup' to UK hyphenated 'build-up' in Question 18. |
| **LOW** | 16 | `house_style_or_typo` | Question 25 ('Who assassinated Archduke Franz Ferdinand?') immediately gives away the answer to Question 26 ('Who was the heir to the Austro-Hungarian throne that visited Sarajevo?'). | Replace Question 26 with a distinct recall question (e.g. the date of the assassination or the name of the Archduke's wife) so Question 25 does not spoil it. |
