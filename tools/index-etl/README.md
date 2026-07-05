# tqi-index-etl

Descriptor Index Sheet → build artefacts. One source, three consumers. Python 3 + openpyxl.

```
python3 etl.py index_matrix.xlsx          # outputs to ./dist/
```

**Input:** the canonical Descriptor Index Sheet exported as `.xlsx`
(Google Sheets → File → Download → Microsoft Excel). The sheet is read-only
canonical — the ETL validates and transforms, never fixes; discrepancies go
back to the framework project.

**Outputs (all under `dist/`):**

| File | Consumer |
|---|---|
| `index.csv` | `tqi-lm-tools` (brief generator + validator) — 11-column contract |
| `standards.json` | public website, Epic A2 — nested standard → substandard → descriptor → 5 stage cells × {en,ru,kk} |
| `seed/*.csv` + `004_framework_reference.sql` | Supabase reference tables (`fw_*`) |
| `etl_report.txt` | validation record for the release |

**Validation gate (hard fail, no outputs written):** counts exactly
6/10/43/440/2,200 · code formats (no zero-padding, stages 1–5) · exactly 5
stage cells per descriptor · no orphans either direction · EN prose 100%
(EN is the published language). RU/KK fill is reported informationally.

**Derived columns** (the sheet doesn't carry them; rules at top of `etl.py`):

- `is_ai_descriptor` — substandard 10.3 + v2.0 new/replaced change flags +
  explicit list {10.2.3, 10.2.5, 10.2.6}. Currently derives 22 descriptors.
  Refocused substandards 2.5/4.5 are NOT auto-flagged — pending framework-
  project confirmation; add to `AI_EXPLICIT` if confirmed.
- `kz_anchor_codes` — from the Links tab (`KZ.*` targets); substandard-level
  links expand to all descriptors in the substandard. Grows as Links fills.

**Seeding Supabase:** run `004_framework_reference.sql` in the SQL Editor,
then import the seed CSVs via Table Editor in hierarchy order:
domains → standards → substandards → descriptors → stage_cells.
Re-seed on framework release: truncate cascade, re-import (see migration
footer; issued credentials are unaffected by design).

**Where this lives:** `tqi-website/tools/index-etl/` (it's the Epic A2 data
pipeline — website stream). `tqi-lm-tools` stays a sibling repo; it consumes
`dist/index.csv`, it doesn't produce it.

**CI hook (Epic A2's validation-gate task):** the exit code is the gate —
wire `python3 etl.py <export>.xlsx` into the site build; a failing index
blocks deployment, which is exactly the IP-protecting single-source behaviour
the grant deliverable D2 describes.
