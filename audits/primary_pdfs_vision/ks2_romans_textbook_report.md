# KS2 Print Vision Proofread — The Romans in Britain Illustrated Textbook

- **Slug:** `ks2_romans_textbook`
- **Stage:** KS2 (Lower, Y3–4)
- **Kind:** `ks2_textbook`
- **Pages Audited:** 16 pp.
- **Totals:** **0 HIGH** · **5 MED** · **4 LOW** (9 total)
- **Tokens:** In `17,803` · Out `1,320` · Thoughts `13,115`

## Summary
Clean, age-appropriate KS2 Lexend layout with UK spelling throughout, but four media-cropping and historical-chronology defects require fixes on pages 4, 6, and 7. Overall very clean, well-typeset KS2 illustrated textbook slice with crisp maps and UK spelling, marred only by a glossary syllable-label fallback leak, a mismatched Rebellion thumbnail, minor punctuation, and Words-to-Spot cross-reference gaps.

## Findings (9)

| Sev | Page | Category | Finding | Suggested Fix |
| :--- | :--- | :--- | :--- | :--- |
| **MED** | 4 | `image_crop_or_mismatch` | The Roman coin photograph includes a vertical black-and-white museum photographic scale ruler along the left edge inside the image frame. | Crop out the museum scale ruler and excess white margin so only the two coin faces are shown cleanly. |
| **MED** | 6 | `caption_photo_conflict` | The photograph shows Norman Colchester Castle, but the caption reads 'Colchester (Camulodunum), standing above the stone base of the Roman Temple of Claudius', omitting that the visible structure is a medieval castle and risking a chronological misconception. | Revise the caption to 'Norman Colchester Castle, built centuries later above the stone base of the Roman Temple of Claudius burned during Boudicca's AD 60 rebellion.' |
| **MED** | 7 | `historical_fact_error` | Part 3 states 'Rome won, Boudicca died soon after, and Rome built mighty stone walls around the rebuilt city of Londinium', and the bottom caption describes the 'Surviving Roman stone wall at Verulamium (modern St Albans), rebuilt after Queen Boudicca's rebel army burned the early town', implying the stone walls were built immediately after AD 61 when Londinium's stone wall (c. AD 200) and Verulamium's stone wall (c. AD 265–270) were built over a century later. | Clarify in Part 3 that Rome rebuilt Londinium (and later enclosed it with stone walls around AD 200), and revise the Verulamium caption to state that the town was rebuilt after AD 60 and later protected by stone walls in the third century AD. |
| **MED** | 15 | `house_style_or_typo` | On the Picture Word Bank 'Hoard' card (bottom left), the top-right syllable helper slot displays 'Lesson 6' in grey instead of a red syllable label matching the other 11 cards. | Replace 'Lesson 6' with a consistent red syllable/pronunciation label (e.g. 'Hoard' or '1 syllable') matching the styling of the other cards. |
| **MED** | 15 | `image_crop_or_mismatch` | On the Picture Word Bank 'Rebellion' card (row 3, right), the thumbnail shows medieval Norman Colchester Castle with modern railings rather than depicting an armed uprising or AD 60 Roman Britain. | Replace the Colchester Castle photo with an age-appropriate historical illustration or heritage artefact/statue directly representing Boudicca's uprising or Roman-era rebellion. |
| **LOW** | 7 | `image_crop_or_mismatch` | The Balkerne Gate engraving retains uncropped book-plate margins and tiny publisher text ('PLATE ...' and 'PARISH'S PORTFOLIO OF ANTIQUITIES. Roman Arch at the Balkerne Gate, Colchester.') inside the image box. | Crop the engraving tightly to the illustration to remove the plate number and archival publication caption. |
| **LOW** | 10 | `house_style_or_typo` | The 'Words to Spot' box points pupils to 'Picture Word Bank • Page 15', but three of the five listed words ('Forum', 'Aqueduct', 'Strigil') are absent from Page 15. | Either clarify the sub-label (e.g. 'Key words in bold on Page 15') or align the 'Words to Spot' pills with the entries present on Page 15. |
| **LOW** | 12 | `house_style_or_typo` | The 'Words to Spot' box points pupils to 'Picture Word Bank • Page 15', but three of the five listed words ('Legacy', 'Latin', 'Roman Numerals') are absent from Page 15. | Either clarify the sub-label so it does not imply every word is on Page 15, or mark which words appear in the Picture Word Bank. |
| **LOW** | 16 | `house_style_or_typo` | In 'Two Big Ideas to Talk About', item 1 contains double punctuation: '1. How Much Did Britain Really Change?:' | Remove the trailing colon so the heading reads '1. How Much Did Britain Really Change?'. |
