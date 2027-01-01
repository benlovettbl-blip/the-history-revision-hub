# KS2 Print Vision Proofread — Kingdom of Benin Illustrated Textbook

- **Slug:** `ks2_kingdom_of_benin_textbook`
- **Stage:** KS2 (Upper, Y4–6)
- **Kind:** `ks2_textbook`
- **Pages Audited:** 16 pp.
- **Totals:** **1 HIGH** · **6 MED** · **1 LOW** (8 total)
- **Tokens:** In `17,852` · Out `1,171` · Thoughts `11,913`

## Summary
High-quality KS2 textbook slice with clean typography, strong safeguarding compliance, and accurate history, marred by two visual defects: overflowing map label boxes on page 2 and a severely cropped brass pendant image on page 5. Overall a well-structured, age-appropriate KS2 textbook slice with clean Lexend typography and British English, marred mainly by an uncropped museum ruler/calibration bar on the manilla photo (pp. 11 and 15), a mismatched question on p. 14, and a non-red bronze thumbnail for Coral Beads on p. 15.

## Findings (8)

| Sev | Page | Category | Finding | Suggested Fix |
| :--- | :--- | :--- | :--- | :--- |
| **HIGH** | 5 | `image_crop_or_mismatch` | The bottom image ('Royal Benin cast brass waist pendant (Brooklyn Museum)') is severely cropped at the top and bottom, slicing off the faces and crowns of all three figures; this also conflicts with its caption 'showing the woven coral crown and high collar worn at court ceremonies.' | Use an uncropped, full-height view of the Brooklyn Museum brass waist pendant (fitted with object-contain rather than cropping vertically) so the Oba's face, woven coral crown, and full pendant silhouette are clearly visible. |
| **MED** | 2 | `layout_overflow` | On the Reference Map, several callout text labels overflow the borders of their white pill boxes: 'Note: Modern Benin ≠ Old Benin' (left 'N' crosses border), 'Gwato River Port (AD 1485)' (left 'G' crosses border), and 'Savanna Caravan Route' (right 'e' crosses border). | Increase horizontal padding/width of the SVG map label pill boxes (or slightly reduce label font size) so all callout text fits cleanly inside its container. |
| **MED** | 11 | `image_crop_or_mismatch` | The Part 2 photograph of the horseshoe brass manilla includes an uncropped museum metric ruler along the bottom edge and a black-and-white calibration bar down the entire left side. | Crop out the museum ruler and calibration bar, or replace with a clean studio photograph of a brass manilla. |
| **MED** | 14 | `historical_fact_error` | Quick Partner Check 5 asks 'Why did Dutch writer Olfert Dapper compare Benin’s streets to Amsterdam? (p. 11)', but page 11 never mentions Amsterdam—it states Dapper compared Benin's walled palace to Haarlem and contrasts Benin with Stuart London. | Rewrite Question 5 to match page 11 (e.g., asking why Dapper compared Benin's palace to Haarlem and its streets to Stuart London). |
| **MED** | 14 | `image_crop_or_mismatch` | The thumbnail image for section 1 ('Ogiso Earthworks & Towns') is split vertically down the centre by a stark white gutter strip, looking like an uncropped two-page scan. | Replace with a single clean, unsplit photograph of Benin's red laterite earthwork walls (iya). |
| **MED** | 15 | `image_crop_or_mismatch` | The 'Manillas' Picture Word Bank card reuses the uncropped museum photograph with a visible bottom ruler and left-hand black-and-white scale bar. | Use a cleanly cropped photograph of a brass manilla with the ruler and scale bar removed. |
| **MED** | 15 | `image_crop_or_mismatch` | The 'Coral Beads' Picture Word Bank entry describes 'Bright red sea-coral collars & crowns', but its thumbnail shows a dull grey-brown cast brass plaque with no visible red coral beads. | Replace the thumbnail with a full-colour photograph clearly depicting bright red Edo sea-coral beads or coral regalia. |
| **LOW** | 16 | `historical_fact_error` | Timeline entry 5 states British troops shipped 'nearly 4,000 royal bronzes and ivories to Europe', contradicting page 13 Part 2 ('More than four thousand artworks'). | Standardise the phrasing across pages 13, 14, and 16 (e.g., 'more than 4,000' or 'around 4,000'). |
