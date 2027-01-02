# UK GCSE Print Vision Proofread — AQA Migration, Empires & the People — Part 3 Master Textbook

- **Slug:** `aqa_migration_empires_textbook_part3`
- **Board / Option:** AQA GCSE 8145/2A/C
- **Kind:** `textbook`
- **Wave:** `aqa-tb`
- **Pages Audited:** 12 pp.
- **Totals:** **0 HIGH** · **14 MED** · **4 LOW** (18 total)
- **Tokens:** In `16,586` · Out `2,361` · Thoughts `13,238`

## Summary
Cleanly designed GCSE textbook slice with no anonymity leaks or major layout breaks, but it contains repeated bracketed stage-code leaks, internal continuation labels, a US spelling, and a few historical inaccuracies on pages 5 and 8. This slice is generally clear and well-structured, but contains bracketed section pill leaks, two US spellings, minor historical/geographical inaccuracies, an internal production footer label, and large empty voids on pages 11 and 12.

## Findings (18)

| Sev | Page | Category | Finding | Suggested Fix |
| :--- | :--- | :--- | :--- | :--- |
| **MED** | 3 | `house_style_or_typo` | Bracketed internal section codes ('[3.1]', '[3.2]', continuing as '[3.3]'–'[3.5]' on p. 4) appear in narrative subheadings, and the exact same '[3.1]'–'[3.5]' numbers are duplicated across KT 3.1 (pp. 3–4), KT 3.2 (pp. 5–6), and KT 3.3 (pp. 7–8). | Remove the bracketed codes from narrative subheadings (or use unique non-bracketed numbering per Key Topic such as 3.1.1–3.1.5). |
| **MED** | 4 | `house_style_or_typo` | Top-left badge 'CONTINUED · STAGES 3–5 • KT 3.1' (also repeated on pp. 6 and 8 for KT 3.2 and KT 3.3) exposes internal 'STAGES 3–5' production terminology. | Replace with a clean student-facing header badge such as 'KT 3.1 · CONTINUED'. |
| **MED** | 5 | `historical_fact_error` | Section '[3.1]' implies Oudh was annexed under the Doctrine of Lapse ('the Doctrine of Lapse allowed Britain to seize princely kingdoms lacking natural male heirs. Britain took Satara, Jhansi, and the wealthy Muslim kingdom of Oudh'), whereas Oudh was annexed in 1856 on the pretext of misgovernment. | Clarify that Britain seized Satara and Jhansi under the Doctrine of Lapse, and annexed the wealthy Muslim kingdom of Oudh in 1856 on the grounds of alleged misrule. |
| **MED** | 5 | `historical_fact_error` | Section '[3.2]' states 'On 9 May 1857, 85 sepoys in Meerut refused those cartridges and outraged officers marched them away in public chains', conflating the refusal (24 April 1857) with the public shackling after court-martial (9 May 1857). | Revise to: 'After 85 sepoys in Meerut refused those cartridges, outraged officers court-martialled them and on 9 May 1857 marched them away in public chains.' |
| **MED** | 9 | `house_style_or_typo` | Bracketed section pill leaks appear in the subheadings '[3.1] RURAL TO URBAN SETTINGS AND NAVVIES' and '[3.2] IRISH MIGRATION TO BRITAIN'. | Remove the '[3.1]' and '[3.2]' prefixes or style them cleanly without raw bracketed pill tags. |
| **MED** | 10 | `house_style_or_typo` | Bracketed section pill leaks appear in the subheadings '[3.3] JEWISH MIGRATION AND THE 1905 ALIENS ACT', '[3.4] CONVICT TRANSPORTATION TO AUSTRALIA', and '[3.5] MIGRATION WITHIN THE EMPIRE: ASIANS TO AFRICA'. | Remove the '[3.3]', '[3.4]', and '[3.5]' raw bracket prefixes to match pure-narrative textbook house style. |
| **MED** | 10 | `historical_fact_error` | In section [3.3], the sentence 'crowded East End streets like Whitechapel, Leeds, and Manchester' erroneously classifies the northern cities of Leeds and Manchester as London East End streets. | Revise to 'crowded East End streets like Whitechapel, as well as districts in Leeds and Manchester'. |
| **MED** | 10 | `house_style_or_typo` | US spelling 'toward' appears in section [3.3]: 'fascist blackshirts marched toward the East End'. | Change 'toward' to UK spelling 'towards'. |
| **MED** | 10 | `historical_fact_error` | Section [3.5] states builders sailed west 'to lay Britain's Uganda Railway from Mombasa to Nairobi'; the Uganda Railway actually ran from Mombasa to Kisumu (Port Florence) on Lake Victoria, passing through Nairobi. | Revise to 'from Mombasa to Lake Victoria (via Nairobi)'. |
| **MED** | 11 | `historical_fact_error` | KT 3.2 Step 1 states 'Doctrine of Lapse grabs Oudh'; Oudh (Awadh) was annexed in 1856 on the pretext of alleged misgovernment, not under the Doctrine of Lapse. | Change to 'Doctrine of Lapse & Oudh annexed' or 'Doctrine of Lapse grabs Jhansi; Oudh annexed for misrule'. |
| **MED** | 11 | `house_style_or_typo` | The bottom-left footer displays an internal production label: 'Part 3 Pure Narrative Synthesis'. | Replace with the standard student-facing footer, e.g. 'Britain: Migration, Empires & the People • Part 3 Thematic Synthesis (c1800–c1900)'. |
| **MED** | 11 | `layout_overflow` | An unintended empty white void covering roughly one-third of the page height separates the KT 3.4 summary box from the bottom 'Paper 2A Thematic Transfer Note'. | Distribute vertical spacing evenly across the four KT boxes or expand the thematic transfer/comparison section to eliminate the >30% empty void. |
| **MED** | 12 | `house_style_or_typo` | US spelling 'toward' appears in KT 3.3 Question 6: 'change domestic opinion toward empire after 1902?'. | Change 'toward' to UK spelling 'towards'. |
| **MED** | 12 | `layout_overflow` | An unintended empty white void covering roughly 35–38% of the page height sits below the 2x2 retrieval quiz grid with no write-in lines or scoring area. | Add a student score/self-check tracker, write-in space, or increase box spacing so the bottom third of the page is not left blank. |
| **LOW** | 2 | `layout_overflow` | The main heading 'Part 3: Geographical Atlas & Chronological Spine (c1800–c1900)' wraps mid-range, leaving 'c1900)' orphaned on a second line. | Tighten the heading font size or tracking slightly, or use a non-breaking en-dash so '(c1800–c1900)' stays together on one line. |
| **LOW** | 8 | `house_style_or_typo` | US spelling 'toward' in section '[3.3]': 'pushed southern Africa toward open war.' | Change 'toward' to UK spelling 'towards'. |
| **LOW** | 8 | `historical_fact_error` | Section '[3.5]' refers to 'blind pride in Victoria’s empire by 1902', which is slightly anachronistic since Queen Victoria died in January 1901. | Change 'Victoria’s empire by 1902' to 'Britain’s empire by 1902' (or 'the British Empire by 1902'). |
| **LOW** | 12 | `house_style_or_typo` | KT 3.4 Question 6 uses 'beside' instead of 'besides' ('Which African colony beside Mauritius and Kenya absorbed large numbers of Indian workers?'), and 'Kenya' is not explicitly named on the cited spread (pp. 9–10). | Change 'beside' to 'besides' and align the wording with pp. 9–10 (e.g. 'besides Mauritius and East Africa'). |
