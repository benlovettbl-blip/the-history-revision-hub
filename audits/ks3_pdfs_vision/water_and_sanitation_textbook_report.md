# KS3 Print Vision Proofread — Water & Sanitation Master Textbook

- **Slug:** `water_and_sanitation_textbook`
- **Stage:** KS3
- **Kind:** `textbook`
- **Pages Audited:** 16 pp.
- **Totals:** **3 HIGH** · **9 MED** · **6 LOW** (18 total)
- **Tokens:** In `20,395` · Out `2,477` · Thoughts `12,270`

## Summary
Clean layout across pages 1–8, but requires fixes for leaked internal production labels on page 1, wrong date ranges on Enquiry 01 and Enquiry 03 Stage 1, a 1348 quarantine anachronism, a New River length contradiction, and three US spellings. The slice is cleanly typeset with no school anonymity leaks or layout overflows, but contains two US spellings, a chronological error regarding William Harvey, date-range inconsistencies, and two quiz-to-text alignment errors on page 16.

## Findings (18)

| Sev | Page | Category | Finding | Suggested Fix |
| :--- | :--- | :--- | :--- | :--- |
| **HIGH** | 1 | `historical_fact_error` | In the Table of Contents, Enquiry 01 ('Roman Water Engineering: Aqueducts, Baths & Sewers') lists its period as 'AD 43–1900' instead of the Roman Britain period. | Change the Enquiry 01 period in the Table of Contents from 'AD 43–1900' to 'AD 43–410'. |
| **HIGH** | 4 | `historical_fact_error` | The Enquiry 01 header date pill reads 'AD 43–1900' instead of the Roman period covered by the enquiry. | Change the header date pill on Page 4 from 'AD 43–1900' to 'AD 43–410'. |
| **HIGH** | 5 | `historical_fact_error` | The Enquiry 01 (Continued) header date pill reads 'AD 43–1900' instead of the period for Stages 3–5. | Change the header date pill on Page 5 from 'AD 43–1900' to 'c. AD 100–410' (or 'AD 43–410'). |
| **MED** | 1 | `house_style_or_typo` | Internal production and curriculum-architecture labels appear on the student-facing cover: 'PURE NARRATIVE CLASSROOM TEXTBOOK · STAGE 1–5 EDITION', '5 Canonical Enquiries', 'Stage 1–5 Aligned', '100% Verbatim Curriculum Narrative', 'CANONICAL ENQUIRY TABLE OF CONTENTS', and 'Stage 1–5 Narrative Architecture'. | Replace with student-facing labels (e.g., 'KS3 CLASSROOM TEXTBOOK', '5 Enquiries', 'TABLE OF CONTENTS') and remove '100% Verbatim Curriculum Narrative' and 'Stage 1–5 Narrative Architecture'. |
| **MED** | 2 | `historical_fact_error` | Hugh Myddelton's entry states he engineered the '38-mile New River channel', contradicting Page 3 which describes it as a '40-mile artificial channel'. | Standardise the length across Pages 2 and 3 (e.g., '38-mile' or 'nearly 40-mile'). |
| **MED** | 4 | `house_style_or_typo` | Stage 2 contains the US spelling 'toward' ('along a gentle downward slope toward each town'). | Change 'toward' to UK spelling 'towards'. |
| **MED** | 6 | `house_style_or_typo` | Stage 2 contains the US spelling 'shoveled' ('They shoveled out raw filth'). | Change 'shoveled' to UK spelling 'shovelled'. |
| **MED** | 7 | `historical_fact_error` | Stage 4 anachronistically states that councils fighting the 1348 Black Death 'enforced forty-day port quarantines'; forty-day maritime quarantine was introduced in Venice/Ragusa decades later (1377–1448) and was not enforced in 1348 England. | Remove 'enforced forty-day port quarantines' from the 1348 English response (or replace with accurate 1348 measures such as clearing street filth and banning infected travellers). |
| **MED** | 8 | `historical_fact_error` | Stage 1 ('Tudor & Stuart London’s Population Boom') is dated '1500–1600' in both the top ribbon and stage pill, even though the Stuart era began in 1603 and the paragraph covers 1500–1700 including the 1666 Great Fire. | Update the Stage 1 date range from '1500–1600' to '1500–1700' (or '1500–1666'). |
| **MED** | 9 | `historical_fact_error` | Stage 5 states: "English scientists such as William Harvey and Robert Hooke studied blood flow and lenses in the 1660s." William Harvey died in 1657 and published his work on blood circulation in 1628, not the 1660s. | Separate the dates, e.g.: "English scientists such as William Harvey (who explained blood circulation in 1628) and Robert Hooke (who studied lenses in the 1660s) made major breakthroughs." |
| **MED** | 14 | `house_style_or_typo` | The "Cholera" glossary card uses the US spelling "diarrhea" in "causing rapid dehydration, diarrhea, and death within hours." | Change "diarrhea" to UK spelling "diarrhoea". |
| **MED** | 16 | `historical_fact_error` | Question 29 ("Which chief engineer designed brick intercepting sewers and embankments across London after 1858?") is placed under E5 (Enquiry 05, pp. 12–13), whereas Joseph Bazalgette is taught in Enquiry 04 on page 11 and does not appear on pp. 12–13. | Move Question 29 to the E4 (pp. 10–11) section and replace it in E5 with a question retrievable from pp. 12–13 (e.g., on Reverend Henry Whitehead or the 1867 vote). |
| **LOW** | 2 | `house_style_or_typo` | Terminology box uses the archaic spelling 'Rakers & Gong Fermors', whereas Page 6 uses 'Gong Farmers' / 'gong farmers'. | Standardise to 'Gong Farmers' across both pages (or note 'gong farmers / fermors' on Page 2). |
| **LOW** | 5 | `house_style_or_typo` | Stage 5 uses the US verb form 'pried' ('Scavengers pried up lead pipes'). | Change 'pried' to UK English 'prised'. |
| **LOW** | 11 | `house_style_or_typo` | Stage 5 uses the US spelling "toward" in "lifted sewage out toward the falling tide." | Change "toward" to UK spelling "towards". |
| **LOW** | 11 | `historical_fact_error` | Stage 5 date badge reads "1858–1865" (matching the p. 10 timeline), but the opening sentence states Bazalgette "spent sixteen years rebuilding London underground" (1859–1875). | Update the Stage 5 date badge (and p. 10 timeline) to "1858–1875", or clarify in the text that the main system opened in 1865 and was fully completed in 1875. |
| **LOW** | 12 | `historical_fact_error` | Enquiry 05 header date badge reads "1854–1875" (repeated on p. 13), which excludes Robert Koch's 1884 cholera microbe discovery covered in Stage 4 ("1861–1884" in the timeline). | Update the Enquiry 05 header date badge on pages 12 and 13 to "1854–1884". |
| **LOW** | 16 | `historical_fact_error` | Question 24 under E4 (pp. 10–11) asks: "Why did the 'Dirty Party' of local ratepayers block early clean-water projects?" The term "Dirty Party" does not appear anywhere on the referenced pages 10–11. | Either introduce the "Dirty Party" of ratepayers in Stage 3 on page 11, or reword Question 24 to match the page 11 text (e.g., "Why did stingy town councils refuse to pay for sewers after the 1848 Act?"). |
