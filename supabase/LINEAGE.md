# Migration lineage — TQI

Canonical database: **`vlaxxecrovvwitohmdab`** ("TQI Project", ap-southeast-1).
Canonical lineage: **this directory** (`zakir86k/tqi-website/supabase/`).

Schema changes are applied only via Supabase MCP `apply_migration`, never through
Lovable's auto-fixer or its one-click security fixes.

## Resolved 2026-07-10

Two directories defined the same app tables:

- `zakir86k/tqi-website/supabase/` — this lineage.
- `zakir86k/tqi-hub-v2/supabase/migrations/` — three Cloud-authored files.

The Web Hub files were verified against the live database and **never applied to
`vlaxxecrovvwitohmdab`**. They are the migration history of the retired Lovable
Cloud instance `djzmbazanrfunordltki`. Evidence: every policy in the live database
carries this lineage's naming (`cert owner read`, `dp own all`, `badges own read`);
`profiles` matches `schema.sql` column for column including `bio` and `avatar_url`;
no Lovable-generated policy exists anywhere in `public`.

The Web Hub `supabase/` directory is to be deleted from that repo in full
(`config.toml` and `migrations/`). No schema is lost. Its `config.toml` also
carries the stale Cloud `project_id`, which suppresses Lovable's Database option.

## Applied state

| File | DB record | Notes |
|---|---|---|
| `schema.sql` | untracked | Applied pre-`apply_migration`. Baseline. Do not replay. |
| `tqi-schema-002.sql` | untracked | Applied pre-`apply_migration`. Baseline. Origin of `badges`, `learning_progress`, `development_plans`. Do not replay. |
| `004_framework_reference.sql` | `20260705185654 framework_reference_tables` | fw_* seed. 6 domains / 10 standards / 43 substandards / 440 descriptors / 2,200 stage cells. |
| `20260706050341_onboarding_schools_policy_and_default_role_trigger.sql` | `20260706050341` | Backfilled file. Already applied. |

Pending, in order: `002a` (badges boundary) → `003_micro_credentials.sql` → `003b`
(`practitioner_recognitions`). `micro_credentials` and `descriptor_progress` are
confirmed absent from the database.

## Standing notes

- `badges` = `(id, user_id, badge_key, label, descriptor_code, stage, awarded_at)`.
  Decorative only. `002a` draws the boundary against this shape.
- The `schools` INSERT policy `authenticated add schools` is intentional. Never "fix" it.
- `handle_new_user()` and `ensure_default_role()` both insert the default `teacher`
  role. Redundant, idempotent, harmless. Left as-is.
- Framework tables `fw_*` are touched by `004` alone.
