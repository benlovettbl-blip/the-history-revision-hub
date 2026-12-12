# Tier-1 Cross-Field Fidelity Audit Report

- **Units Scanned:** 52
- **Total Findings:** 6 across 4 unit(s)

## Summary by Finding Type

| Finding Type | Count | What It Checks |
| :--- | :---: | :--- |
| `MIRROR_DRIFT` | 0 | `narrative_blocks[i]` drift across `text`, `content`, `body`, and `paras` |
| `CASUALTY_STAT_CONFLICT` | 0 | Casualty figures in Visual Story Sheets / Spotlight conflicting with paired prose |
| `VSS_STAT_MISMATCH` | 5 | Large figures (`>= 10,000`) in Visual Story Sheets missing from lesson prose/sources |
| `DUPLICATE_CLUE` | 1 | Identical or near-identical `words[].clue` on different terms in a lesson |
| `CLUE_TERM_MISMATCH` | 0 | `words[].clue` matching a different term in the same lesson (copy-paste swap) |
| `SPELLING_DRIFT` | 0 | Rare capitalised variant within Levenshtein 1 of a common unit proper noun |
| `TRUNCATED_LABEL` | 0 | Mid-word ellipsis truncation (`…`) inside Visual Story Sheet headings, stats, or SVG labels |

## Findings by Unit

### `great_war` (1)

- **`DUPLICATE_CLUE`** `L2.S4/4`: Terms "Einkreisung" and "Great Powers at Algeciras" share near-identical clues (100% overlap): "He was now convinced that the Great Powers were conspiring to encircle Germany, a paranoid fear know..."

### `great_war_part2` (3)

- **`VSS_STAT_MISMATCH`** `L1.VSS "Innocence Meets Machine Guns"`: Large figure "two million" (2,000,000) in Visual Story Sheet does not appear (within 15%) in lesson prose, stages, or sources
- **`VSS_STAT_MISMATCH`** `L1.VSS "Innocence Meets Machine Guns"`: Large figure "2.4m" (2,400,000) in Visual Story Sheet does not appear (within 15%) in lesson prose, stages, or sources
- **`VSS_STAT_MISMATCH`** `L4.VSS "Stronger State & Women’s Vote"`: Large figure "8.4m" (8,400,000) in Visual Story Sheet does not appear (within 15%) in lesson prose, stages, or sources

### `second_british_empire` (1)

- **`VSS_STAT_MISMATCH`** `L1.VSS "The 1889 Two-Power Standard"`: Large figure "5 million" (5,000,000) in Visual Story Sheet does not appear (within 15%) in lesson prose, stages, or sources

### `water_and_sanitation` (1)

- **`VSS_STAT_MISMATCH`** `L3.VSS "1665 Plague & Miasma Mistakes"`: Large figure "240,000" (240,000) in Visual Story Sheet does not appear (within 15%) in lesson prose, stages, or sources
