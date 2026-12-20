# Platform audit and incremental development — 20 December 2026

This engineering batch extends the existing private source pipeline. It introduces no teaching, assessment, source artwork, accounts or production configuration. Source originals, lesson/question/card identities and student-progress stores are unchanged.

## Current repository and release evidence

| Item | Observed state |
| --- | --- |
| Main | `dbb55b06455aa03e64370d0f47a597f1d4b46186`; [validation passed](https://github.com/swardhan-del/wardhan-medical-study-guide-studios/actions/runs/50257634358) |
| [PR #119](https://github.com/swardhan-del/wardhan-medical-study-guide-studios/pull/119) | Merged; exact-card scheduled-review behavior is already on main |
| Production alias | Vercel resolves the stable alias to READY production `dpl_cizSMAoSpAEo8gJAUYKYuA7vrNGJ`, matching main |
| [PR #120](https://github.com/swardhan-del/wardhan-medical-study-guide-studios/pull/120) | Open draft, head `49baf66f136671835c251fe35b693f31696da306`; [exact-head CI passed](https://github.com/swardhan-del/wardhan-medical-study-guide-studios/actions/runs/50294880333); READY preview; not on main |
| [PR #121](https://github.com/swardhan-del/wardhan-medical-study-guide-studios/pull/121) | Open draft based on #120, head `cf9322994f9036dc002564d171d237057fa7cb24`; [exact-head CI passed](https://github.com/swardhan-del/wardhan-medical-study-guide-studios/actions/runs/50485402851); READY preview |
| [PR #122](https://github.com/swardhan-del/wardhan-medical-study-guide-studios/pull/122) | Open draft based on #121, head `62f0dc09b69ab545d69ae43f6f5360bebef3dfdc`; [exact-head CI failed](https://github.com/swardhan-del/wardhan-medical-study-guide-studios/actions/runs/50487128188), despite READY preview |

Fourteen open drafts were reconciled by current base/head and changed paths. Only #120 owns the archive scanner and its tests; the new increment depends on #120 and does not reimplement #121/#122. Held #109→#110→#111→#112, #113, #29→#30, #38 and membership alternatives #15/#16/#17 remain separate review work. Complement depth remains owned by #111. No drafts were merged, rebased or closed.

The repository API reports main as unprotected, with required status enforcement off. Existing Actions run on main pushes and PRs; Git integration builds previews separately. A READY preview therefore does not prove CI passed. No branch protection, release configuration or deployment setting was changed. Exact owner-approved production release remains a separate operation.

## Automation reconciliation

| Existing workflow | Verified definition | Responsibility |
| --- | --- | --- |
| Daily source monitor | Active, daily 18:00 Budapest | Read-only source/change detection, health/CI review and private reports |
| Weekly development | Active, Friday 08:00 Budapest, ongoing | One manageable tested draft PR; sole scheduled repository writer |
| Monthly audit | Part of daily monitor | First successful run each month reports the previous month; existing continuity register prevents duplicates |
| Old catch-up | Paused | Historical checkpoint retained |
| Cloud build/growth review | Active, Friday 08:00 Budapest, finite twelve-run series | Evidence review and next-work brief; cannot mutate repository or publish |
| GitHub Actions | Push/PR validation; no scheduled event | Existing content, unit, lint, build, type, browser and dependency gates |

No schedules were added or changed. The cloud lookup explicitly omits older inactive tasks; this is a scoped inventory, not an assertion that every external scheduler was checked. The Mac mini remains optional. No second source writer, system cron or Vercel Cron was introduced.

## Source synchronization: completed increment and current limitations

Previously, imported Dropbox metadata invalidated a local hash cache but was never compared with the computed Dropbox block hash. A locally matching curated edition could consequently appear matched despite conflicting supplied provider bytes. The scanner now compares those distinct hash fields and holds a mismatching edition. The same private crosswalk emits source-change triggers with exact linked lesson IDs; cloud-only/missing/deferred bytes and unmapped records receive investigation status. Cached evidence remains distinguishable from a fresh read. Existing editorial holds are not resolved by this queue.

The read-only recursive local archive run observed **34,523 eligible files**: 30,157 cloud-only files were not read, 765 historical files were not re-read, 3,273 were deferred by the read budget, 239 reused signature-matching fingerprints and 89 received first byte verification. The run read 67,108,857 bytes, within the 64 MiB cap. It detected no new paths or confirmed changed bytes relative to the preceding snapshot; first verification is not a new source revision. Scan and curation loading reported zero errors.

Of 44 curated records, five match their recorded local edition hash; 39 current editions remain byte-unverified. The derived queue has zero new confirmed source-review triggers and 42 investigations, including unmapped records. These counts do not claim the lessons are reviewed, missing or complete. No provider metadata export was supplied to this live run, so remote byte agreement remains unverified. Provider comparison was tested with synthetic matching, mismatching and unavailable-byte cases.

The connected Dropbox top-level listing completed and confirmed the designated subject folders. The recursive census covers the locally synchronized namespace only; it is not an exhaustive remote listing. No cloud placeholders were hydrated, documents imported, filenames published or original revisions altered. Detailed inventory, provider identifiers, source hashes and affected-record crosswalks remain private outside Git, deployment roots and Dropbox.

## Curriculum and functionality disposition

The existing quality/reporting adapters were rerun: **274 native library lessons plus eight renal lessons**, **1,967 registered question IDs**, and a sixteen-subject planning overlay. The unchanged [resource matrix](2026-12-18-curriculum-coverage.md) remains the comparable baseline; held teaching drafts are excluded from these numbers.

| Owner priority | Current mapped lessons | Disposition and next evidence needed |
| --- | ---: | --- |
| Immunology | 5 | Partial; reconcile #121/#122 and independent review before another teaching batch |
| Medical Genetics | 9 | Partial; #122 contains held objective/assessment expansion |
| Biostatistics | 7 | Partial; verify current source rights and topic/objective denominator |
| Medical Physiology | 37 | Partial; extend supported mechanisms using existing assessments and models |
| Histology / Embryology | 28 / 15 | Partial, overlapping mappings; preserve specimen and observation history |
| Medical Biochemistry | 13 | Partial; audit reference locators and legacy quality metadata |
| Macroscopic Anatomy | 121 | Partial; reconcile held anatomy corrections/diagram pilots |
| Molecular Cell Biology | 11 | Partial; resolve source/public-review and explicit metadata gaps |
| Biophysics | 51 | Partial; verify topic-level depth and explanation coverage |
| Medical Chemistry | 0 | No mapped native lessons; designated local source root not observed; source investigation required |

Per-topic completeness and exact curriculum denominators remain pending review. Existing taxonomy supplies universal navigation; optional university pathways do not define the international curriculum. The matrix counts registered resources and preserves overlapping Embryology IDs. It does not certify scientific quality or convert contextual/self-review controls into distinct objectively scored questions.

| Capability | Disposition |
| --- | --- |
| Adaptive practice, flashcards, examination modes, local dashboard, schedules, print and interactive models | Implemented, depth varies; reuse canonical registries and progress storage |
| Content quality and publication rights | Existing validators extended; 210 unchanged legacy lessons lack explicit quality metadata; all 282 quality-adapter lessons lack recorded independent academic review |
| Professional visual learning | Existing figure/model/attribution infrastructure; per-objective scientific and human accessibility review remains incomplete |
| SEO and domain readiness | Existing substantive routes, metadata, canonical/sitemap/robots infrastructure and Search Console setup documentation; indexing and future-domain decisions remain unverified |
| Audience measurement | Project analytics enabled flag observed; no verified visitor, returning-learner or conversion series obtained; unknown metrics remain unknown |
| Optional accounts/cross-device sync/educational updates | Partial or inactive; reconcile existing membership pilots, consent and actual device-local data before migration |
| Premium readiness | Existing held foundations; payments and premium subscriptions remain inactive; core library stays free |

## Ordered development backlog

| Order | Work and acceptance | Status / dependency |
| --- | --- | --- |
| 1 | Compare supplied provider hashes; emit private exact-identity source-review triggers and separate investigations | Implemented in this increment, dependent on #120; engineering review/merge decision pending |
| 2 | Repair #122's failed browser assertions and hidden-link interactions; obtain a clean exact-head run | Open; retained failure evidence, no timeout bypass or partial success claim |
| 3 | Resolve the 42 source/mapping investigations; retain current editions, missing-byte states and exact curation identities | Open; private source availability and editorial mapping, not automatic imports |
| 4 | Complete topic→subtopic→objective mappings and complete/partial/missing/pending-review decisions for the first Immunology/Genetics scope | Partial; existing pilots plus a defensible denominator and specialist review |
| 5 | Source-check one coherent educational batch with original explained assessments and useful cleared visuals | Open; held-work reconciliation, exact-edition rights and review capacity |
| 6 | Migrate legacy quality metadata in small evidence-backed batches and commission scoped independent subject review | Open; no invented review credentials or rewritten frozen compatibility baseline |
| 7 | Review main protection and deployment-check enforcement for the established production workflow | Owner configuration decision; do not infer automated release protection from green CI |
| 8 | Establish verified privacy-conscious audience/search baselines | Open; authorized read access/export, collection scope and denominator required; no paid services |
| 9 | Resolve optional account/sync design, consent, data export/conflict recovery and provider choice against #15–#17 | Held design dependency; core learning remains unrestricted |
| 10 | Reforecast December 2027 lesson/question targets against review capacity and observed engagement | Planning only; no volume-driven content, domain purchase or payment activation |

The existing daily/weekly/monthly controllers consume this backlog and the same private continuity register. This increment is technical infrastructure; it is not an academic review, a complete curriculum or a production release.

## Verification

Local validation passed: 205 Node tests, including the wrapper for 18 synthetic Python archive scenarios; lint; TypeScript; production build with existing content, figure, publication/privacy and build checks; and 36 Chromium desktop/mobile checks for source disclosure, private-route exclusion, keyboard/Axe access, saved learning continuity and narrow layouts. A separate serial route/performance gate passed 717 HTTP routes and 695 layouts at 320px with enlarged text, with zero failures and the existing public JavaScript budgets enforced. No learner storage, teaching identifiers, application routes or public assets changed.

The production dependency check passes the configured high-severity threshold, with one inherited moderate `semver` advisory under `sharp`; dependencies were not changed. These are automated engineering checks, not independent academic validation, physical-device testing or human accessibility review. Commit-matched hosted CI and preview evidence belong to the draft PR; a preview is not production.
