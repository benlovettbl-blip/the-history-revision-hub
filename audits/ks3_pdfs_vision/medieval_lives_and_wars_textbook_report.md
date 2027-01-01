# KS3 Print Vision Proofread — Medieval Lives & Wars Master Textbook

- **Slug:** `medieval_lives_and_wars_textbook`
- **Stage:** KS3 (Y7)
- **Kind:** `textbook`
- **Pages Audited:** 16 pp.
- **Totals:** **2 HIGH** · **4 MED** · **5 LOW** (11 total)
- **Tokens:** In `19,492` · Out `1,635` · Thoughts `13,686`

## Summary
Overall clean print layout and strong KS3 historical narrative across pages 1–8, with one prominent HTML entity leak in the page 3 title, internal production labels on page 1, one factual inaccuracy regarding Joan of Arc on page 3, and two US spelling slips ('toward'). Generally clean print quality across pp. 9–16, but requires fixes for a factual error on Henry VIII's accession date (p. 13), a broken stage number in the Enquiry 04 progress bar (p. 10), a large empty void on p. 16, and minor quiz inconsistencies.

## Findings (11)

| Sev | Page | Category | Finding | Suggested Fix |
| :--- | :--- | :--- | :--- | :--- |
| **HIGH** | 3 | `house_style_or_typo` | Unescaped HTML entity '&amp;' is printed literally in the main page heading: 'Ten Key Moments Across Late Medieval Britain &amp; France'. | Replace '&amp;' with a plain ampersand '&' so the heading reads 'Ten Key Moments Across Late Medieval Britain & France'. |
| **HIGH** | 13 | `historical_fact_error` | Stage 4 ('Leicester Car Park and the 1485–1517 Bridge') states Henry VII was 'building the calm throne Henry VIII gained by 1517.' Henry VIII acceded to the throne in 1509, not 1517. | Revise to 'building the calm throne Henry VIII inherited in 1509' (or clarify that 1517 marks the start of the European Reformation rather than Henry VIII's accession). |
| **MED** | 1 | `house_style_or_typo` | Internal production/architecture labels appear on the student-facing cover: 'PURE NARRATIVE CLASSROOM TEXTBOOK · STAGE 1–5 EDITION' (top header), '5 Canonical Enquiries' and 'Stage 1–5 Aligned' (badges), '100% Verbatim Curriculum Narrative' (The Big Story box), and 'CANONICAL ENQUIRY TABLE OF CONTENTS' / 'Stage 1–5 Narrative Architecture' (contents header). | Replace internal production jargon with student-friendly labels (e.g. 'KS3 Classroom Textbook', '5 Enquiries', 'Contents', and remove '100% Verbatim Curriculum Narrative' and 'Stage 1–5 Narrative Architecture'). |
| **MED** | 3 | `historical_fact_error` | Timeline entry 7 (1429–1431) states 'Teenage Joan lifts the siege of Orléans and crowns Charles VII', which is factually inaccurate and contradicts page 2 ('guided Charles VII to Reims'); the Archbishop of Reims performed the coronation. | Revise to 'Teenage Joan lifts the siege of Orléans and escorts Charles VII to his coronation at Reims before her heresy trial and execution in 1431.' |
| **MED** | 10 | `house_style_or_typo` | In the Enquiry 04 top progress ribbon, the third box displays '1429' instead of '3' (reading '1', '2', '1429', '4', '5'), breaking the sequential stage numbering used in other enquiries. | Replace '1429' with '3' in the third progress-bar box to match the '1–5' sequence. |
| **MED** | 16 | `layout_overflow` | There is an unintended empty white void covering roughly 40% of the page height below the E5 quiz box. | Balance the quiz pagination across pp. 15–16 (e.g., 15 questions per page) or add a structured recap/extension box to eliminate the >30% empty void. |
| **LOW** | 3 | `house_style_or_typo` | US spelling 'toward' appears in timeline entry 10 ('test Tudor myths leading toward Henry VIII'). | Change 'toward' to UK spelling 'towards'. |
| **LOW** | 4 | `house_style_or_typo` | US spelling 'toward' appears in Stage 1 ('angels led saved souls toward golden towers'), inconsistent with 'towards' used in The Big Picture directly above. | Change 'toward' to UK spelling 'towards'. |
| **LOW** | 15 | `historical_fact_error` | E3 Question 13 asks 'Why is studying Wales, Scotland, and England separately called Four Nations?', naming only three nations and omitting Ireland (which is included in the 'Four Nations' glossary definition on p. 14). | Amend Question 13 to include Ireland: 'Why is studying England, Wales, Scotland, and Ireland together called Four Nations?' |
| **LOW** | 16 | `house_style_or_typo` | E5 Question 28 ('Which bloody 1461 battle is marked today by Dacre’s Cross?') references 'Dacre’s Cross', which is never mentioned on the cited pages (pp. 12–13 only describe 'Snowy slaughter at Towton in 1461'). | Reword Question 28 to align with p. 12 (e.g., 'Which bloody 1461 battle saw snowy slaughter that killed thousands?') or add a brief mention of Dacre's Cross on p. 12. |
| **LOW** | 16 | `house_style_or_typo` | The top-left 'QUIZ BANK' badge wraps onto two lines ('QUIZ' / 'BANK') and the main heading drops 'Master' ('Knowledge Retrieval Quiz · Part II'), inconsistently differing from the single-line badge and 'Master Knowledge Retrieval Quiz · Part I' heading on p. 15. | Widen the top-left badge to keep 'QUIZ BANK' on one line and restore 'Master Knowledge Retrieval Quiz · Part II (Questions 19–30)' to match p. 15. |
