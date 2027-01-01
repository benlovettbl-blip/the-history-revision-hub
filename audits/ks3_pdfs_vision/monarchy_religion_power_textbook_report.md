# KS3 Print Vision Proofread — Monarchy, Religion & Power Master Textbook

- **Slug:** `monarchy_religion_power_textbook`
- **Stage:** KS3 (Y8)
- **Kind:** `textbook`
- **Pages Audited:** 8 pp.
- **Totals:** **1 HIGH** · **7 MED** · **6 LOW** (14 total)
- **Tokens:** In `12,813` · Out `2,039` · Thoughts `10,705`

## Summary
Clean visual layout with no school anonymity leaks, but contains exposed internal production labels on page 1, US spellings ('toward') on pages 5 and 8, date mismatches between timeline ribbons and stage headers, and several historical inaccuracies including placing Charles I in London as king in 1603.

## Findings (14)

| Sev | Page | Category | Finding | Suggested Fix |
| :--- | :--- | :--- | :--- | :--- |
| **HIGH** | 7 | `historical_fact_error` | Stage 3 states 'Tudor harmony broke down when the Stuart kings, James I and Charles I, reached London in 1603.' Charles I was a two-year-old child in Scotland in 1603, did not move to England until 1604, and did not become king until 1625. | Revise to: 'Tudor harmony broke down when the Stuart dynasty took the English throne under James I in 1603, followed by his son Charles I in 1625.' |
| **MED** | 1 | `house_style_or_typo` | Internal production labels appear in student-facing copy: 'PURE NARRATIVE CLASSROOM TEXTBOOK · STAGE 1–5 EDITION' (top right), '100% Verbatim Curriculum Narrative' (Big Story header), '5 Canonical Enquiries' (badge), and 'CANONICAL ENQUIRY TABLE OF CONTENTS' / 'Stage 1–5 Narrative Architecture' (contents header). | Remove all internal production metadata and replace with student-facing labels (e.g., 'KEY STAGE 3 CLASSROOM TEXTBOOK', '5 Enquiries', 'Enquiry Contents'). |
| **MED** | 2 | `historical_fact_error` | Timeline entry 2 (1534, Act of Supremacy) states 'Henry VIII declares himself Supreme Head of the Church of England to wed Anne Boleyn', reversing chronology: Henry married Anne Boleyn in January 1533 and his first marriage was annulled in May 1533, well before the November 1534 Act of Supremacy. | Revise to: 'Following his 1533 marriage to Anne Boleyn, Parliament passes the Act of Supremacy making Henry VIII Supreme Head of the Church of England.' |
| **MED** | 3 | `historical_fact_error` | Stage 5 states 'Seventeen years after defending the Pope against Luther, Henry had shattered Rome’s rule in England.' Stage 1 dates Henry's defence to 1521, which is 13 years before 1534 and 19 years before 1540 (17 appears miscalculated from 1517). | Change 'Seventeen years' to 'Nineteen years' (to match 1540) or 'Thirteen years' (if referring specifically to 1534). |
| **MED** | 5 | `house_style_or_typo` | US spelling 'toward' in Stage 4 ('steered eight blazing fireships packed with pitch and gunpowder toward Calais'), conflicting with UK 'towards' in The Big Picture on the same page. | Change 'toward' to UK spelling 'towards'. |
| **MED** | 5 | `historical_fact_error` | Stage 5 states 'Joyful Elizabeth struck a medal reading "God blew and they were scattered"'. That famous medal (Flavit Jehovah et dissipati sunt) was struck by the Dutch States of Zeeland, not by Elizabeth I. | Revise to attribute the medal accurately (e.g., 'A famous Dutch commemorative medal read "God blew and they were scattered"') or reference an Elizabethan medal. |
| **MED** | 7 | `historical_fact_error` | Stage 5 anachronistically states that the 1689 Bill of Rights built a constitutional monarchy 'in Britain' and that 'Britain was ruled by King-in-Parliament'. England and Scotland remained separate kingdoms until the 1707 Act of Union, and the 1689 Bill of Rights applied to England and Wales (Scotland passed its own Claim of Right). | Replace 'Britain' with 'England' (or clarify that the 1689 Bill of Rights applied to England and Wales alongside Scotland's Claim of Right). |
| **MED** | 8 | `house_style_or_typo` | US spelling 'toward' appears in Q4 ('attitude toward the Pope') and Q8 ('leniency toward ordinary subjects'); straight apostrophes ('VIII's', 'I's', 'Drake's') are also mixed with curly apostrophes ('Spain’s' in Q11). | Change 'toward' to 'towards' in Q4 and Q8, and standardise all apostrophes to curly typographic apostrophes. |
| **LOW** | 1 | `layout_overflow` | Cover title date range splits awkwardly across two lines ('CROWN, CHURCH & PARLIAMENT 1517–' / '1689'). | Keep '1517–1689' together on a single line using a non-breaking en-dash or a forced line break before '1517–1689'. |
| **LOW** | 3 | `house_style_or_typo` | Date mismatch between the top timeline ribbon for Stage 5 ('1534') and the Stage 5 body header ('1534–1540'). | Update the top timeline ribbon for Stage 5 to '1534–1540'. |
| **LOW** | 6 | `historical_fact_error` | Stage 1 states 'Crowned in 1625, Stuart monarch King Charles I...'. Charles I acceded in March 1625 but was crowned in February 1626. | Change 'Crowned in 1625' to 'Becoming king in 1625'. |
| **LOW** | 6 | `house_style_or_typo` | Date mismatch between the top timeline ribbon for Stage 3 ('1645–1648') and the Stage 3 body header ('1642–1648'). | Align both Stage 3 date labels to '1642–1648'. |
| **LOW** | 7 | `house_style_or_typo` | Date mismatches between the top timeline ribbon and body Stage headers: Stage 1 ('1517–1534' vs '1517–1547'), Stage 2 ('1559–1588' vs '1558–1603'), and Stage 5 ('1660–1689' vs '1689'). | Standardise the date ranges between the top timeline ribbon and Stages 1, 2, and 5. |
| **LOW** | 8 | `historical_fact_error` | Q14 asks about Drake destroying 'over thirty transports' at Cadiz, contradicting Page 5 Stage 2 ('thirty Spanish warships'). Q17 also states Charles I 'illegally' forced inland towns to pay Ship Money, which conflicts with Page 6 Stage 1 noting John Hampden's court defeat (judges ruled it lawful in 1637 before Parliament outlawed it in 1640). | Align Q14 with Page 5 ('thirty Spanish warships') and rephrase Q17 to 'forced inland towns to pay without Parliament’s consent'. |
