# School-Print Vision Proofread — Edexcel Medicine Mock A (2026 Predict) Paper + Mark Scheme

- **Slug:** `mock_pair_edexcel_medicine_a`
- **Board / Stage:** Edexcel GCSE 1HI0/11 (52 marks total = 48 + 4 SPaG)
- **Kind:** `mock_pair`
- **Pages Audited:** 25 pp.
- **Totals:** **0 HIGH** · **2 MED** · **3 LOW** (5 total)
- **Tokens:** In `22,943` · Out `873` · Thoughts `5,325`

## Summary
Strong overall parity between the Exam Paper (18 pp.) and Mark Scheme (7 pp.): all question stems, source labels, mark allocations (52 marks = 48 + 4 SPaG), and Edexcel 1HI0/11 structures align accurately with no anonymity leaks or image defects. Main issues are duplicated stimulus boxes on Paper pp. 7 and 10, plus minor wording/precision slips in the Mark Scheme.

## Findings (5)

| Sev | Page | Category | Finding | Suggested Fix |
| :--- | :--- | :--- | :--- | :--- |
| **MED** | Paper p. 7 | `layout_overflow` | In Question 4, the stimulus text ('You may use the following in your answer: • Howard Florey and Ernst Chain • US Government funding and the Second World War You must also use information of your own.') is run inline into the bold question stem (missing a full stop after 'World War') and then duplicated verbatim in the grey box directly beneath it. | Remove the inline stimulus text from the bold Question 4 stem so it ends after 'c1900–present.' and retain only the formatted grey stimulus box below. |
| **MED** | Paper p. 10 | `layout_overflow` | Both Question 5 and Question 6 duplicate the 'You may use the following in your answer... You must also use information of your own.' stimulus block—once in bold text under the stem and again immediately below inside a grey box. | Delete the redundant bold stimulus lines under Questions 5 and 6, keeping only the grey stimulus boxes. |
| **LOW** | MS p. 3 | `exam_spec_or_mark_math_error` | The Question 2(b) Marking Rule refers to 'Part (a)' and 'Part (c)' ('Part (a) must come from source content... Part (c) must name a specific existing archival record'), whereas the table and prompt directly above label the four steps '1' to '4'. | Update the Marking Rule to refer to 'Step 1' and 'Step 3' to match the numbered table. |
| **LOW** | MS p. 6 | `historical_fact_error` | Question 6 Indicative Content (and the model answer on MS p. 7) states that 'Doll and Hill tracked 40,000 British doctors in 1950 and 1954'. Their 1950 study was a hospital case-control study; the British Doctors Study tracking ~40,000 doctors began in 1951 with initial results published in 1954. | Revise to 'Doll and Hill published smoking–lung cancer studies in 1950 and 1954 (tracking 40,000 British doctors from 1951)' on MS pp. 6–7. |
| **LOW** | Paper p. 10 | `house_style_or_typo` | In the Question 6 grey stimulus box, 'Lifestyle factors (e.g., smoking and lung cancer)' uses a US-style comma after 'e.g.', conflicting with UK style '(e.g. smoking and lung cancer)' used above it and on MS p. 6. | Change '(e.g., smoking and lung cancer)' to '(e.g. smoking and lung cancer)'. |
