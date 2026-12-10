# Tier-1 Cross-Field Fidelity Audit Report

- **Units Scanned:** 52
- **Total Findings:** 167 across 25 unit(s)

## Summary by Finding Type

| Finding Type | Count | What It Checks |
| :--- | :---: | :--- |
| `MIRROR_DRIFT` | 0 | `narrative_blocks[i]` drift across `text`, `content`, `body`, and `paras` |
| `CASUALTY_STAT_CONFLICT` | 13 | Casualty figures in Visual Story Sheets / Spotlight conflicting with paired prose |
| `VSS_STAT_MISMATCH` | 31 | Large figures (`>= 10,000`) in Visual Story Sheets missing from lesson prose/sources |
| `DUPLICATE_CLUE` | 2 | Identical or near-identical `words[].clue` on different terms in a lesson |
| `CLUE_TERM_MISMATCH` | 4 | `words[].clue` matching a different term in the same lesson (copy-paste swap) |
| `SPELLING_DRIFT` | 0 | Rare capitalised variant within Levenshtein 1 of a common unit proper noun |
| `TRUNCATED_LABEL` | 117 | Mid-word ellipsis truncation (`…`) inside Visual Story Sheet headings, stats, or SVG labels |

## Findings by Unit

### `aqa_cold_war` (2)

- **`VSS_STAT_MISMATCH`** `L2.VSS "Mapping Europe’s Divided Spheres"`: Large figure "27m" (27,000,000) in Visual Story Sheet does not appear (within 15%) in lesson prose, stages, or sources
- **`CASUALTY_STAT_CONFLICT`** `L5.S5 (VSS "The 1953 Armistice & Global Impact")`: VSS describes "3m" as a casualty figure ("3m+ Dead & Korea Still Split"), whereas block [5.5] uses that number in non-casualty context

### `aqa_conflict_interwar` (1)

- **`VSS_STAT_MISMATCH`** `L4.VSS "1919 Context: Impossible Pressures"`: Large figure "10m" (10,000,000) in Visual Story Sheet does not appear (within 15%) in lesson prose, stages, or sources

### `aqa_conflict_ww1` (2)

- **`CASUALTY_STAT_CONFLICT`** `L7.S1 (VSS "Battle of Verdun: "Bleed France White"")`: VSS cites casualty stat "700,000" (700,000) in "700,000+ Total Casualties", while paired block [7.1] cites casualty stat(s): 337,000, 377,000
- **`VSS_STAT_MISMATCH`** `L12.VSS "Weighing the Main Reasons Why Germany Lost"`: Large figure "7bn" (7,000,000,000) in Visual Story Sheet does not appear (within 15%) in lesson prose, stages, or sources

### `aqa_germany` (3)

- **`VSS_STAT_MISMATCH`** `L6.VSS "KT 2.2 Exam Link"`: Large figure "13.7m" (13,700,000) in Visual Story Sheet does not appear (within 15%) in lesson prose, stages, or sources
- **`CASUALTY_STAT_CONFLICT`** `L11.S5 (VSS "Wannsee & the ‘Final Solution’")`: VSS describes "6 Million" as a casualty figure ("6 Million Jews Murdered"), whereas block [11.5] uses that number in non-casualty context
- **`VSS_STAT_MISMATCH`** `L12.VSS "Police State: SS, Gestapo & Camps"`: Large figure "225,000" (225,000) in Visual Story Sheet does not appear (within 15%) in lesson prose, stages, or sources

### `aqa_health_people` (2)

- **`CASUALTY_STAT_CONFLICT`** `L4.S5 (VSS "Social & Public Health Impact")`: VSS describes "1.5m" as a casualty figure ("1.5m-2m dead across Britain"), whereas block [4.5] uses that number in non-casualty context
- **`CASUALTY_STAT_CONFLICT`** `L6.S4 (VSS "Lord Mayor’s Orders (1665)")`: VSS describes "40,000" as a casualty figure ("40,000 Dogs Killed"), whereas block [6.4] uses that number in non-casualty context

### `aqa_power_people` (56)

- **`TRUNCATED_LABEL`** `L1.VSS[1] (svgConfig)`: Mid-word ellipsis truncation "Norm…" in "1204 loss of Norm…"
- **`TRUNCATED_LABEL`** `L1.VSS[1] (svgConfig)`: Mid-word ellipsis truncation "Anglo…" in "King John & Anglo…"
- **`TRUNCATED_LABEL`** `L1.VSS[1] (svgConfig)`: Mid-word ellipsis truncation "dissa…" in "The barons’ dissa…"
- **`TRUNCATED_LABEL`** `L1.VSS[3] (svgConfig)`: Mid-word ellipsis truncation "demand…" in "Written Articles demand…"
- **`TRUNCATED_LABEL`** `L2.VSS[1] (svgConfig)`: Mid-word ellipsis truncation "Unfre…" in "25 Barons & Unfre…"
- **`TRUNCATED_LABEL`** `L2.VSS[3] (svgConfig)`: Mid-word ellipsis truncation "Statute…" in "Lincoln 1217 · Statute…"
- **`TRUNCATED_LABEL`** `L2.VSS[3] (svgConfig)`: Mid-word ellipsis truncation "droppi…" in "1216/17 reissues droppi…"
- **`TRUNCATED_LABEL`** `L3.VSS[1] (svgConfig)`: Mid-word ellipsis truncation "Fiftee…" in "Council of Fiftee…"
- **`TRUNCATED_LABEL`** `L3.VSS[1] (svgConfig)`: Mid-word ellipsis truncation "Montfort…" in "Simon de Montfort…"
- **`TRUNCATED_LABEL`** `L4.VSS[1] (svgConfig)`: Mid-word ellipsis truncation "Poll…" in "1381 flat 1s Poll…"
- **`TRUNCATED_LABEL`** `L4.VSS[1] (svgConfig)`: Mid-word ellipsis truncation "economic…" in "Social, economic…"
- **`TRUNCATED_LABEL`** `L4.VSS[3] (svgConfig)`: Mid-word ellipsis truncation "Walworth…" in "Wat Tyler, Walworth…"
- **`TRUNCATED_LABEL`** `L5.VSS[1] (svgConfig)`: Mid-word ellipsis truncation "enclosu…" in "Harvests, enclosu…"
- **`TRUNCATED_LABEL`** `L5.VSS[3] (svgConfig)`: Mid-word ellipsis truncation "Norfolk…" in "Henry VIII, Norfolk…"
- **`TRUNCATED_LABEL`** `L6.VSS[1] (svgConfig)`: Mid-word ellipsis truncation "Money…" in "Inland Ship Money…"
- **`TRUNCATED_LABEL`** `L6.VSS[1] (svgConfig)`: Mid-word ellipsis truncation "bankr…" in "Cornered by bankr…"
- **`TRUNCATED_LABEL`** `L6.VSS[1] (svgConfig)`: Mid-word ellipsis truncation "economi…" in "Long-term economi…"
- **`TRUNCATED_LABEL`** `L6.VSS[3] (svgConfig)`: Mid-word ellipsis truncation "Merit…" in "22,000 Regulars · Merit…"
- **`TRUNCATED_LABEL`** `L6.VSS[3] (svgConfig)`: Mid-word ellipsis truncation "standin…" in "Taxpayer-funded standin…"
- **`TRUNCATED_LABEL`** `L7.VSS[1] (svgConfig)`: Mid-word ellipsis truncation "Hill…" in "St George’s Hill…"
- **`TRUNCATED_LABEL`** `L7.VSS[1] (svgConfig)`: Mid-word ellipsis truncation "Burford…" in "Diggers · Burford…"
- **`TRUNCATED_LABEL`** `L7.VSS[3] (svgConfig)`: Mid-word ellipsis truncation "Protecto…" in "Commonwealth · Protecto…"
- **`TRUNCATED_LABEL`** `L8.VSS[1] (svgConfig)`: Mid-word ellipsis truncation "betw…" in "Relationship betw…"
- **`TRUNCATED_LABEL`** `L8.VSS[3] (svgConfig)`: Mid-word ellipsis truncation "Washingt…" in "Jefferson, Washingt…"
- **`TRUNCATED_LABEL`** `L8.VSS[3] (svgConfig)`: Mid-word ellipsis truncation "Yorkt…" in "4 Jul 1776 · 1781 Yorkt…"
- **`TRUNCATED_LABEL`** `L8.VSS[3] (svgConfig)`: Mid-word ellipsis truncation "Declaration…" in "4 July 1776 Declaration…"
- **`TRUNCATED_LABEL`** `L9.VSS[1] (svgConfig)`: Mid-word ellipsis truncation "Radi…" in "Peterloo Radi…"
- **`TRUNCATED_LABEL`** `L9.VSS[1] (svgConfig)`: Mid-word ellipsis truncation "Cobbe…" in "Henry Hunt, Cobbe…"
- **`TRUNCATED_LABEL`** `L10.VSS[1] (svgConfig)`: Mid-word ellipsis truncation "Physical…" in "Moral vs Physical…"
- **`TRUNCATED_LABEL`** `L10.VSS[3] (svgConfig)`: Mid-word ellipsis truncation "Wellingto…" in "O’Connor, Wellingto…"
- **`TRUNCATED_LABEL`** `L10.VSS[3] (svgConfig)`: Mid-word ellipsis truncation "Cuffay…" in "85k Constables · Cuffay…"
- **`TRUNCATED_LABEL`** `L11.VSS[1] (svgConfig)`: Mid-word ellipsis truncation "fund…" in "Wealthy mill fund…"
- **`TRUNCATED_LABEL`** `L11.VSS[1] (svgConfig)`: Mid-word ellipsis truncation "want…" in "While bosses want…"
- **`TRUNCATED_LABEL`** `L11.VSS[3] (svgConfig)`: Mid-word ellipsis truncation "schools…" in "Newgate prison schools…"
- **`TRUNCATED_LABEL`** `L11.VSS[3] (svgConfig)`: Mid-word ellipsis truncation "four…" in "Looking across all four…"
- **`TRUNCATED_LABEL`** `L12.VSS[1] (svgConfig)`: Mid-word ellipsis truncation "setbac…" in "After 1834 setbac…"
- **`TRUNCATED_LABEL`** `L12.VSS[3] (svgConfig)`: Mid-word ellipsis truncation "Besa…" in "Sarah Chapman, Besa…"
- **`TRUNCATED_LABEL`** `L13.VSS[1] (svgConfig)`: Mid-word ellipsis truncation "NUWS…" in "Peaceful NUWS…"
- **`TRUNCATED_LABEL`** `L13.VSS[1] (svgConfig)`: Mid-word ellipsis truncation "petition…" in "Peaceful petition…"
- **`TRUNCATED_LABEL`** `L13.VSS[1] (svgConfig)`: Mid-word ellipsis truncation "Garrett…" in "Millicent Garrett…"
- **`TRUNCATED_LABEL`** `L13.VSS[1] (svgConfig)`: Mid-word ellipsis truncation "wore…" in "Yet patience wore…"
- **`TRUNCATED_LABEL`** `L13.VSS[1] (svgConfig)`: Mid-word ellipsis truncation "methods…" in "Peaceful methods…"
- **`TRUNCATED_LABEL`** `L14.VSS[1] (svgConfig)`: Mid-word ellipsis truncation "walkout…" in "Car-seat walkout…"
- **`TRUNCATED_LABEL`** `L14.VSS[1] (svgConfig)`: Mid-word ellipsis truncation "Lili…" in "Rose Boland, Lili…"
- **`TRUNCATED_LABEL`** `L14.VSS[3] (svgConfig)`: Mid-word ellipsis truncation "Liberation…" in "Women’s Liberation…"
- **`TRUNCATED_LABEL`** `L14.VSS[3] (svgConfig)`: Mid-word ellipsis truncation "Chisw…" in "4 Demands (1970), Chisw…"
- **`TRUNCATED_LABEL`** `L14.VSS[3] (svgConfig)`: Mid-word ellipsis truncation "cent…" in "Into the late 20th cent…"
- **`TRUNCATED_LABEL`** `L15.VSS[1] (svgConfig)`: Mid-word ellipsis truncation "Strikers…" in "1.7m TUC Strikers…"
- **`TRUNCATED_LABEL`** `L15.VSS[1] (svgConfig)`: Mid-word ellipsis truncation "strike…" in "Actions of strike…"
- **`TRUNCATED_LABEL`** `L15.VSS[3] (svgConfig)`: Mid-word ellipsis truncation "Edwa…" in "13m Unionists, Edwa…"
- **`TRUNCATED_LABEL`** `L15.VSS[3] (svgConfig)`: Mid-word ellipsis truncation "Heat…" in "1974 miners topple Heat…"
- **`TRUNCATED_LABEL`** `L16.VSS[1] (svgConfig)`: Mid-word ellipsis truncation "Jones…" in "Claudia Jones…"
- **`TRUNCATED_LABEL`** `L16.VSS[1] (svgConfig)`: Mid-word ellipsis truncation "Stephenso…" in "Dr Paul Stephenso…"
- **`TRUNCATED_LABEL`** `L16.VSS[1] (svgConfig)`: Mid-word ellipsis truncation "writt…" in "Yet despite writt…"
- **`TRUNCATED_LABEL`** `L16.VSS[3] (svgConfig)`: Mid-word ellipsis truncation "Youth…" in "Brixton Black Youth…"
- **`TRUNCATED_LABEL`** `L16.VSS[3] (svgConfig)`: Mid-word ellipsis truncation "unemployment…" in "50%+ youth unemployment…"

### `cme_new` (2)

- **`DUPLICATE_CLUE`** `L5.S2/2`: Terms "River Jordan headwaters" and "35%" share near-identical clues (100% overlap): "Engineers in Syria, Lebanon, and Jordan began constructing vast channels and canals to divert the Ri..."
- **`VSS_STAT_MISMATCH`** `L7.VSS "East Jerusalem Annexed"`: Large figure "one million" (1,000,000) in Visual Story Sheet does not appear (within 15%) in lesson prose, stages, or sources

### `cold_war` (2)

- **`CASUALTY_STAT_CONFLICT`** `L7.S2 (VSS "20 Million Dead in Proxy Wars")`: VSS cites casualty stat "20 Million" (20,000,000) in "20 Million Dead in Proxy Wars", while paired block [7.2] cites casualty stat(s): three million
- **`CASUALTY_STAT_CONFLICT`** `L7.S2 (Spotlight)`: Spotlight bullet cites casualty stat "twenty million" ("Over twenty million people died across the Global South → including three million in Korea and two million in Vietnam Competing for regional"), while block [7.2] cites: three million

### `crime_punishment` (2)

- **`VSS_STAT_MISMATCH`** `L7.VSS "North America, Not Australia"`: Large figure "160k" (160,000) in Visual Story Sheet does not appear (within 15%) in lesson prose, stages, or sources
- **`VSS_STAT_MISMATCH`** `L19.VSS "H Division Beat Constables"`: Large figure "76,000" (76,000) in Visual Story Sheet does not appear (within 15%) in lesson prose, stages, or sources

### `edexcel_medicine` (5)

- **`CASUALTY_STAT_CONFLICT`** `L10.S4 (VSS "Beaked Masks, Fires & Pet Culls")`: VSS describes "200,000" as a casualty figure ("200,000 Dogs & Cats Killed-Helping Rats!"), whereas block [10.4] uses that number in non-casualty context
- **`CASUALTY_STAT_CONFLICT`** `L12.S1 (VSS "Deadly Smallpox Inoculation")`: VSS describes "40,000" as a casualty figure ("Smallpox Killed ~40,000 Britons Yearly"), whereas block [12.1] uses that number in non-casualty context
- **`VSS_STAT_MISMATCH`** `L18.VSS "Unequal Care Before 1948"`: Large figure "600k" (600,000) in Visual Story Sheet does not appear (within 15%) in lesson prose, stages, or sources
- **`VSS_STAT_MISMATCH`** `L18.VSS "Wonder Drugs Plus Universal Care"`: Large figure "8m" (8,000,000) in Visual Story Sheet does not appear (within 15%) in lesson prose, stages, or sources
- **`VSS_STAT_MISMATCH`** `L19.VSS "Nobel Prize & MRSA Superbugs"`: Large figure "200m" (200,000,000) in Visual Story Sheet does not appear (within 15%) in lesson prose, stages, or sources

### `eee` (1)

- **`CLUE_TERM_MISMATCH`** `L12.S4 ("Chief Wingina")`: Clue for "Chief Wingina" has 0 tokens from its own term, yet matches S2 "Ralph Lane": "The local Secotan leader at Roanoke who initially traded with the English settlers before turning hostile afte"

### `gcse_cold_war` (2)

- **`VSS_STAT_MISMATCH`** `L10.VSS "The USSR’s Afghan Quagmire"`: Large figure "8bn" (8,000,000,000) in Visual Story Sheet does not appear (within 15%) in lesson prose, stages, or sources
- **`VSS_STAT_MISMATCH`** `L10.VSS "The USSR’s Afghan Quagmire"`: Large figure "15,000" (15,000) in Visual Story Sheet does not appear (within 15%) in lesson prose, stages, or sources

### `great_war` (1)

- **`DUPLICATE_CLUE`** `L2.S4/4`: Terms "Einkreisung" and "Great Powers at Algeciras" share near-identical clues (100% overlap): "He was now convinced that the Great Powers were conspiring to encircle Germany, a paranoid fear know..."

### `great_war_part2` (3)

- **`VSS_STAT_MISMATCH`** `L1.VSS "Innocence Meets Machine Guns"`: Large figure "two million" (2,000,000) in Visual Story Sheet does not appear (within 15%) in lesson prose, stages, or sources
- **`VSS_STAT_MISMATCH`** `L1.VSS "Innocence Meets Machine Guns"`: Large figure "2.4m" (2,400,000) in Visual Story Sheet does not appear (within 15%) in lesson prose, stages, or sources
- **`VSS_STAT_MISMATCH`** `L4.VSS "Stronger State & Women’s Vote"`: Large figure "8.4m" (8,400,000) in Visual Story Sheet does not appear (within 15%) in lesson prose, stages, or sources

### `ks2_romans` (1)

- **`CLUE_TERM_MISMATCH`** `L4.S3 ("Aurelian Moors")`: Clue for "Aurelian Moors" has 0 tokens from its own term, yet matches S2 "Hadrian's Wall": "A unit of North African soldiers stationed on Hadrian's Wall at Burgh-by-Sands."

### `maos_china` (51)

- **`TRUNCATED_LABEL`** `L1.VSS[1] (svgConfig)`: Mid-word ellipsis truncation "Leaders…" in "Mao’s Leaders…"
- **`TRUNCATED_LABEL`** `L1.VSS[1] (svgConfig)`: Mid-word ellipsis truncation "Rura…" in "Mao Zedong & Rura…"
- **`TRUNCATED_LABEL`** `L1.VSS[1] (svgConfig)`: Mid-word ellipsis truncation "battlefiel…" in "On the battlefiel…"
- **`TRUNCATED_LABEL`** `L1.VSS[1] (svgConfig)`: Mid-word ellipsis truncation "success…" in "Causes of success…"
- **`TRUNCATED_LABEL`** `L1.VSS[3] (svgConfig)`: Mid-word ellipsis truncation "Stud…" in "Urban Workers, Stud…"
- **`TRUNCATED_LABEL`** `L2.VSS[1] (svgConfig)`: Mid-word ellipsis truncation "Posi…" in "Dominant Posi…"
- **`TRUNCATED_LABEL`** `L2.VSS[1] (svgConfig)`: Mid-word ellipsis truncation "presti…" in "Long March presti…"
- **`TRUNCATED_LABEL`** `L2.VSS[1] (svgConfig)`: Mid-word ellipsis truncation "Poli…" in "Mao Zedong & Poli…"
- **`TRUNCATED_LABEL`** `L2.VSS[3] (svgConfig)`: Mid-word ellipsis truncation "committ…" in "danwei & street committ…"
- **`TRUNCATED_LABEL`** `L3.VSS[3] (svgConfig)`: Mid-word ellipsis truncation "Priva…" in "Shop Clerks & Priva…"
- **`TRUNCATED_LABEL`** `L4.VSS[1] (svgConfig)`: Mid-word ellipsis truncation "Intell…" in "Students & Intell…"
- **`TRUNCATED_LABEL`** `L4.VSS[3] (svgConfig)`: Mid-word ellipsis truncation "unmas…" in "Deng led 5% quota unmas…"
- **`TRUNCATED_LABEL`** `L4.VSS[3] (svgConfig)`: Mid-word ellipsis truncation "includin…" in "500,000 purged includin…"
- **`TRUNCATED_LABEL`** `L5.VSS[1] (svgConfig)`: Mid-word ellipsis truncation "Redistributio…" in "Redistributio…"
- **`TRUNCATED_LABEL`** `L5.VSS[1] (svgConfig)`: Mid-word ellipsis truncation "Bitterness…" in "Speak Bitterness…"
- **`TRUNCATED_LABEL`** `L5.VSS[1] (svgConfig)`: Mid-word ellipsis truncation "attac…" in "Features of attac…"
- **`TRUNCATED_LABEL`** `L5.VSS[3] (svgConfig)`: Mid-word ellipsis truncation "Planne…" in "Mao Zedong & Planne…"
- **`TRUNCATED_LABEL`** `L5.VSS[3] (svgConfig)`: Mid-word ellipsis truncation "volunt…" in "Under 15% joined volunt…"
- **`TRUNCATED_LABEL`** `L6.VSS[1] (svgConfig)`: Mid-word ellipsis truncation "Proje…" in "$300m • 156 Proje…"
- **`TRUNCATED_LABEL`** `L6.VSS[1] (svgConfig)`: Mid-word ellipsis truncation "Soviet…" in "Guided by Soviet…"
- **`TRUNCATED_LABEL`** `L8.VSS[1] (svgConfig)`: Mid-word ellipsis truncation "peasants…" in "Starving peasants…"
- **`TRUNCATED_LABEL`** `L8.VSS[1] (svgConfig)`: Mid-word ellipsis truncation "Pragma…" in "Peasants & Pragma…"
- **`TRUNCATED_LABEL`** `L8.VSS[1] (svgConfig)`: Mid-word ellipsis truncation "Surv…" in "Incentives & Surv…"
- **`TRUNCATED_LABEL`** `L8.VSS[1] (svgConfig)`: Mid-word ellipsis truncation "countr…" in "Across the countr…"
- **`TRUNCATED_LABEL`** `L8.VSS[1] (svgConfig)`: Mid-word ellipsis truncation "restora…" in "Causes of restora…"
- **`TRUNCATED_LABEL`** `L8.VSS[3] (svgConfig)`: Mid-word ellipsis truncation "Daqing…" in "Engineers & Daqing…"
- **`TRUNCATED_LABEL`** `L8.VSS[3] (svgConfig)`: Mid-word ellipsis truncation "shut…" in "25,000 weak plants shut…"
- **`TRUNCATED_LABEL`** `L9.VSS[1] (svgConfig)`: Mid-word ellipsis truncation "Purification…" in "Purification…"
- **`TRUNCATED_LABEL`** `L9.VSS[1] (svgConfig)`: Mid-word ellipsis truncation "Unive…" in "Mao & Urban Unive…"
- **`TRUNCATED_LABEL`** `L9.VSS[3] (svgConfig)`: Mid-word ellipsis truncation "Peng…" in "Mao, Wu Han & Peng…"
- **`TRUNCATED_LABEL`** `L10.VSS[1] (svgConfig)`: Mid-word ellipsis truncation "sign…" in "Smashed shop sign…"
- **`TRUNCATED_LABEL`** `L10.VSS[1] (svgConfig)`: Mid-word ellipsis truncation "Smas…" in "Qufu & Signs Smas…"
- **`TRUNCATED_LABEL`** `L10.VSS[1] (svgConfig)`: Mid-word ellipsis truncation "reli…" in "Turning from reli…"
- **`TRUNCATED_LABEL`** `L10.VSS[1] (svgConfig)`: Mid-word ellipsis truncation "attacks…" in "Red Guard attacks…"
- **`TRUNCATED_LABEL`** `L10.VSS[3] (svgConfig)`: Mid-word ellipsis truncation "Black…" in "Red Guards & Black…"
- **`TRUNCATED_LABEL`** `L11.VSS[1] (svgConfig)`: Mid-word ellipsis truncation "Congre…" in "1969 Ninth Congre…"
- **`TRUNCATED_LABEL`** `L11.VSS[1] (svgConfig)`: Mid-word ellipsis truncation "effects…" in "Political effects…"
- **`TRUNCATED_LABEL`** `L11.VSS[3] (svgConfig)`: Mid-word ellipsis truncation "wage…" in "Railways clogged, wage…"
- **`TRUNCATED_LABEL`** `L12.VSS[1] (svgConfig)`: Mid-word ellipsis truncation "campaign…" in "Dec 1968 campaign…"
- **`TRUNCATED_LABEL`** `L12.VSS[1] (svgConfig)`: Mid-word ellipsis truncation "Youths…" in "17m Urban Youths…"
- **`TRUNCATED_LABEL`** `L12.VSS[3] (svgConfig)`: Mid-word ellipsis truncation "Zhou…" in "Gang of Four, Zhou…"
- **`TRUNCATED_LABEL`** `L13.VSS[1] (svgConfig)`: Mid-word ellipsis truncation "Book…" in "Jammed BBC • Book…"
- **`TRUNCATED_LABEL`** `L13.VSS[1] (svgConfig)`: Mid-word ellipsis truncation "cens…" in "Propaganda & cens…"
- **`TRUNCATED_LABEL`** `L14.VSS[1] (svgConfig)`: Mid-word ellipsis truncation "Backlas…" in "Rural Backlas…"
- **`TRUNCATED_LABEL`** `L14.VSS[1] (svgConfig)`: Mid-word ellipsis truncation "divorc…" in "400k+ 1951 divorc…"
- **`TRUNCATED_LABEL`** `L14.VSS[1] (svgConfig)`: Mid-word ellipsis truncation "Divorc…" in "400k+ 1951 Divorc…"
- **`TRUNCATED_LABEL`** `L14.VSS[3] (svgConfig)`: Mid-word ellipsis truncation "overa…" in "Weighing equality overa…"
- **`TRUNCATED_LABEL`** `L15.VSS[1] (svgConfig)`: Mid-word ellipsis truncation "literac…" in "Growth in literac…"
- **`TRUNCATED_LABEL`** `L15.VSS[3] (svgConfig)`: Mid-word ellipsis truncation "expec…" in "35-year 1949 life expec…"
- **`TRUNCATED_LABEL`** `L16.VSS[1] (svgConfig)`: Mid-word ellipsis truncation "orga…" in "Turning onto orga…"
- **`TRUNCATED_LABEL`** `L16.VSS[3] (svgConfig)`: Mid-word ellipsis truncation "borderla…" in "Across western borderla…"

### `ocr_alexander` (2)

- **`VSS_STAT_MISMATCH`** `L3.VSS "An Unmatched Military Instrument"`: Large figure "thirty-five thousand" (35,000) in Visual Story Sheet does not appear (within 15%) in lesson prose, stages, or sources
- **`VSS_STAT_MISMATCH`** `L6.VSS "Persepolis Gold & Parmenio’s Plea"`: Large figure "twenty thousand" (20,000) in Visual Story Sheet does not appear (within 15%) in lesson prose, stages, or sources

### `ocr_cleopatra` (2)

- **`CLUE_TERM_MISMATCH`** `L2.S1 ("Thea Philopator")`: Clue for "Thea Philopator" has 0 tokens from its own term, yet matches S5 "Ptolemy XIII": "Father-Loving Goddess title adopted by eighteen-year-old Cleopatra while dropping Ptolemy XIII from documents"
- **`CASUALTY_STAT_CONFLICT`** `L8.S3 (VSS "Parthian Snow Disaster")`: VSS describes "20,000" as a casualty figure ("Phraates IV destroyed 300 siege wagons before winter snow killed over 20,000 Romans"), whereas block [8.3] uses that number in non-casualty context

### `ocr_foundations_of_rome` (1)

- **`VSS_STAT_MISMATCH`** `L10.VSS "Valerius’ Broken Pledge"`: Large figure "Forty thousand" (40,000) in Visual Story Sheet does not appear (within 15%) in lesson prose, stages, or sources

### `russia_soviet_union` (18)

- **`VSS_STAT_MISMATCH`** `L2.VSS "Fatal Orders & the Garrison Mutiny"`: Large figure "40,000" (40,000) in Visual Story Sheet does not appear (within 15%) in lesson prose, stages, or sources
- **`CASUALTY_STAT_CONFLICT`** `L3.S4 (VSS "Kerensky & the Disastrous June")`: VSS describes "400,000" as a casualty figure ("400,000 Casualties in the June Offensive"), whereas block [3.4] uses that number in non-casualty context
- **`TRUNCATED_LABEL`** `L5.VSS[4] (svgConfig)`: Mid-word ellipsis truncation "Patrioti…" in "2 • Patrioti…"
- **`TRUNCATED_LABEL`** `L6.VSS[4] (svgConfig)`: Mid-word ellipsis truncation "Militari…" in "3 • Militari…"
- **`TRUNCATED_LABEL`** `L7.VSS[1] (svgConfig)`: Mid-word ellipsis truncation "Militari…" in "3 • Militari…"
- **`TRUNCATED_LABEL`** `L8.VSS[1] (svgConfig)`: Mid-word ellipsis truncation "Scis…" in "3 • The Scis…"
- **`TRUNCATED_LABEL`** `L8.VSS[3] (svgConfig)`: Mid-word ellipsis truncation "Progress…" in "2 • Progress…"
- **`CASUALTY_STAT_CONFLICT`** `L10.S5 (VSS "Labour Camps (the Gulag) & Lasting")`: VSS describes "700,000" as a casualty figure ("~700,000 Executed in 1937-38 Alone"), whereas block [10.5] uses that number in non-casualty context
- **`TRUNCATED_LABEL`** `L11.VSS[4] (svgConfig)`: Mid-word ellipsis truncation "Omnipres…" in "2 • Omnipres…"
- **`TRUNCATED_LABEL`** `L11.VSS[4] (svgConfig)`: Mid-word ellipsis truncation "Benevole…" in "3 • Benevole…"
- **`TRUNCATED_LABEL`** `L12.VSS[2] (svgConfig)`: Mid-word ellipsis truncation "Airbrush…" in "1 • Airbrush…"
- **`TRUNCATED_LABEL`** `L13.VSS[1] (svgConfig)`: Mid-word ellipsis truncation "Compulso…" in "2 • Compulso…"
- **`VSS_STAT_MISMATCH`** `L13.VSS "Peasant Resistance & Livestock"`: Large figure "70 Million" (70,000,000) in Visual Story Sheet does not appear (within 15%) in lesson prose, stages, or sources
- **`VSS_STAT_MISMATCH`** `L13.VSS "Peasant Resistance & Livestock"`: Large figure "38 Million" (38,000,000) in Visual Story Sheet does not appear (within 15%) in lesson prose, stages, or sources
- **`VSS_STAT_MISMATCH`** `L13.VSS "Peasant Resistance & Livestock"`: Large figure "34 Million" (34,000,000) in Visual Story Sheet does not appear (within 15%) in lesson prose, stages, or sources
- **`VSS_STAT_MISMATCH`** `L13.VSS "Peasant Resistance & Livestock"`: Large figure "147 Million" (147,000,000) in Visual Story Sheet does not appear (within 15%) in lesson prose, stages, or sources
- **`VSS_STAT_MISMATCH`** `L13.VSS "Peasant Resistance & Livestock"`: Large figure "50 Million" (50,000,000) in Visual Story Sheet does not appear (within 15%) in lesson prose, stages, or sources
- **`TRUNCATED_LABEL`** `L16.VSS[3] (svgConfig)`: Mid-word ellipsis truncation "Religiou…" in "2 • Religiou…"

### `second_british_empire` (1)

- **`VSS_STAT_MISMATCH`** `L1.VSS "The 1889 Two-Power Standard"`: Large figure "5 million" (5,000,000) in Visual Story Sheet does not appear (within 15%) in lesson prose, stages, or sources

### `the_shoah` (1)

- **`CASUALTY_STAT_CONFLICT`** `L2.S4 (VSS "Kristallnacht Pogrom Terror")`: VSS describes "7,500" as a casualty figure ("During Kristallnacht , Nazi squads burned 1,400 synagogues , smashed 7,500 shops, and murdered 91 Jews."), whereas block [2.4] uses that number in non-casualty context

### `usa` (4)

- **`CLUE_TERM_MISMATCH`** `L2.S4 ("Executive Order 10730")`: Clue for "Executive Order 10730" has 0 tokens from its own term, yet matches S3 "Arkansas National Guard": "Presidential directive federalizing the Arkansas National Guard and placing Little Rock under federal military"
- **`VSS_STAT_MISMATCH`** `L8.VSS "The Watts Riot in Los Angeles"`: Large figure "14,000" (14,000) in Visual Story Sheet does not appear (within 15%) in lesson prose, stages, or sources
- **`VSS_STAT_MISMATCH`** `L9.VSS "Strategic Hamlet Program"`: Large figure "four million" (4,000,000) in Visual Story Sheet does not appear (within 15%) in lesson prose, stages, or sources
- **`VSS_STAT_MISMATCH`** `L10.VSS "Saigon Coups & Vietcong Threat"`: Large figure "18m" (18,000,000) in Visual Story Sheet does not appear (within 15%) in lesson prose, stages, or sources

### `water_and_sanitation` (1)

- **`VSS_STAT_MISMATCH`** `L3.VSS "1665 Plague & Miasma Mistakes"`: Large figure "240,000" (240,000) in Visual Story Sheet does not appear (within 15%) in lesson prose, stages, or sources

### `weimar_nazi_germany` (1)

- **`VSS_STAT_MISMATCH`** `L13.VSS "Kinder, Küche, Kirche"`: Large figure "6m" (6,000,000) in Visual Story Sheet does not appear (within 15%) in lesson prose, stages, or sources
