# Universal medical sciences platform: audited development programme

Baseline: 18 December 2026. This programme extends the existing platform. It does not certify curriculum completeness, grant source rights, record academic approval or authorise production release.

The controlling release policy is **tested draft PRs, no automatic merge or production deployment**. Existing public resources remain free. Preserve source originals, historical versions, routes, question/card IDs, answer identities and student progress. University-specific mappings remain optional navigation. Never turn a private source inventory into a public catalog.

## Deliverables and current state

| Deliverable | Location / result |
| --- | --- |
| Existing Automation Inventory | Table below; actual local schedules reconciled with cloud reporting and GitHub Actions |
| Medical Curriculum Coverage Matrix | [Dated matrix](reports/2026-12-18-curriculum-coverage.md); reproducible 16-subject reporting overlay in `scripts/curriculum-scope.json` |
| Dropbox-to-GitHub Content Crosswalk | Private dated `crosswalk.json`, alongside private `inventory.json`; exact record-ID links and hash verification are separate |
| Medical Content Quality Report | [Dated quality report](reports/2026-12-18-medical-content-quality.md); existing `content:quality` remains authoritative |
| Automated Development Pipeline | Extended existing census, quality checks, shared adapters and PR workflow below |
| Prioritised 2027 Development Backlog | Acceptance-based queue below |
| Monthly Progress Reporting Framework | Snapshot comparison command and metric definitions below |
| Updated Five-Year Product Roadmap | [Existing roadmap updated](FIVE_YEAR_STUDY_PRODUCT_PLAN.md) |

Sensitive paths, filenames, source/provider identifiers, detailed hashes, curation records and original academic materials are deliberately absent here. Owner-private operational evidence is stored outside Git, deployment roots and Dropbox. Private source access is not required by CI.

## 20 December reconciliation and next increment

The [current audit and ordered backlog](reports/2026-12-20-platform-audit.md) reconcile main, fourteen open drafts, the existing daily/weekly/monthly controllers and exact-head CI. PR #119 is live on main; #120 remains the unmerged pipeline dependency. #121 and #122 are its held teaching descendants. #122 has failed CI and must not be treated as release-ready because its preview is READY.

The private scanner now compares its Dropbox block hash with supplied provider metadata and extends the existing `crosswalk.json` with source-review triggers, exact affected lesson IDs and separate investigations. A provider mismatch holds the edition even if its local SHA-256 matches the curation record. Hash matches refer to supplied metadata only; they do not prove current remote completeness. Crosswalk schema 2 retains the earlier record fields and adds `sourceObservation`, `sourceChange`, `providerHashStatus`, `reviewDisposition`, `reviewReasons`, `reviewQueue` and aggregate `summary`. Inventory schema 2 gains an additive provider-hash status and aggregate counts across all scanned files, including uncurated sources; its prior cache remains usable. Malformed supplied content hashes are rejected before inventory snapshots are written.

Use the existing inventory command and optional `--provider-metadata <private-export.json>` argument. Supplied `content_hash` values must be lowercase 64-character hexadecimal Dropbox content hashes. No export means provider verification is explicitly `not-supplied`. The derived queue is saved inside the same protected, dated crosswalk; it is not another content database or review ledger. Consume triggers into the existing private continuity/editorial register. An empty later snapshot never clears earlier review or publication holds. Missing current bytes and unmapped records are investigations, not verified curriculum gaps. Existing source-rights, independent review and publication decisions remain separate.

## 25 December assessment-reporting increment

The [assessment coverage report](reports/2026-12-25-assessment-coverage.md) separates objective-scored choice/numeric controls, exact-term checks, written self-review and contextual activities by canonical ID, using one classifier in the curriculum and conceptual adapters. Native renal-prefixed lessons retain their existing topic mappings. This is a reporting correction, not question-bank growth or academic review. The branch depends on unmerged #123 and #120; these tools are not yet on main.

PR #122's exact head `444002b6d367ca1cc2569b663bdd56e727bc6359` now has successful [CI](https://github.com/swardhan-del/wardhan-medical-study-guide-studios/actions/runs/50931922080), superseding the earlier failed-CI checkpoint above. The named assessment patch is still inaccessible in the latest monitor record; its intended questions and outstanding mappings remain blocked. Held teaching, source-rights, independent review and publication decisions are unchanged.

## Phase 1 consolidated gap analysis

Audited main: `dbb55b06455aa03e64370d0f47a597f1d4b46186`. [Main validation](https://github.com/swardhan-del/wardhan-medical-study-guide-studios/actions/runs/50257634358) succeeded. The production alias resolved to READY deployment `dpl_cizSMAoSpAEo8gJAUYKYuA7vrNGJ`, matching that commit. Production was inspected, not changed by this programme.

| Requested capability | Disposition | Existing implementation / remaining gap |
| --- | --- | --- |
| Source archive and conversion | Partial | Controlled curation models, 44 private records, seven-step conversion process and brief template already exist. Metadata census lacked incremental hashes, unavailable-file states and reusable crosswalks. Extended here. |
| Universal curriculum | Partial | Eight native subject families, separate Immunology mapping, embedded Embryology and course subsets. Sixteen-subject reporting overlay added; five additional foundational disciplines and future clinical medicine have no mapped native lessons. Do not publish empty topic pages to simulate coverage. |
| Lessons, revision, recall, examinations, models, print | Implemented, depth varies | Reuse shared engines, 274 native library lessons, eight renal lessons and 1,967 registered question IDs. Counts include contextual and self-review controls. Per-topic completeness and assessment diversity remain unestablished. |
| Content/release QA | Implemented, evidence incomplete | Extend existing content/quality/figure/public-release/build checks. Add coverage aggregation and prompt-similarity triage to existing quality reports. Scientific truth and independent academic review cannot be inferred from a passing schema. |
| Daily / weekly / monthly cycle | Partial, extended here | Existing daily monitor and weekly builder reused; monthly audit is an idempotent responsibility of the daily monitor. No second writer or new scheduler. |
| Search, canonical, sitemap, mobile, accessibility | Existing infrastructure | Reuse route/search registries, metadata, CI browser/Axe tests and performance budgets. Actual indexing, all external links, physical-device and human accessibility testing need their own evidence. |
| Audience measurement | Framework exists; data unavailable in this audit | Project analytics enabled flag alone is insufficient. Vercel aggregate API returned not found; GSC Wizard subscription access unavailable. No traffic or retention figure claimed. |
| Free accounts / cross-device sync / updates | Partial or inactive | Existing membership pilots are held; current device-local progress/export/import works. No authenticated automatic progress sync activated. Verify provider, consent, data export and migration before account work. |
| Premium readiness | Held foundations | Existing membership architecture drafts must be reconciled, not duplicated. No payment processor, subscription or paywall activated. |

## Open work that must not be duplicated

Actual changed-file patches and current bases were inspected, not only titles.

| Draft PR | Scope | Dependency / disposition |
| --- | --- | --- |
| [15](https://github.com/swardhan-del/wardhan-medical-study-guide-studios/pull/15), [16](https://github.com/swardhan-del/wardhan-medical-study-guide-studios/pull/16), [17](https://github.com/swardhan-del/wardhan-medical-study-guide-studios/pull/17) | Membership foundations / synthetic pilot | Separate held approaches; reconcile before optional account/sync implementation. No activation. |
| [29](https://github.com/swardhan-del/wardhan-medical-study-guide-studios/pull/29) → [30](https://github.com/swardhan-del/wardhan-medical-study-guide-studios/pull/30) | Lesson adaptations, prerequisites and original diagrams | Stacked. Exact-version academic/editorial/accessibility/rights decisions remain separate; preserve stack. |
| [38](https://github.com/swardhan-del/wardhan-medical-study-guide-studios/pull/38) | Private lesson-linked question/video workflow | Existing media planner; do not build another. |
| [109](https://github.com/swardhan-del/wardhan-medical-study-guide-studios/pull/109) → [110](https://github.com/swardhan-del/wardhan-medical-study-guide-studios/pull/110) → [111](https://github.com/swardhan-del/wardhan-medical-study-guide-studios/pull/111) → [112](https://github.com/swardhan-del/wardhan-medical-study-guide-studios/pull/112) | Anatomy accuracy, navigation, scientific depth and diagram/question pilot | Stacked; review actual overlap with current main and 29/30. No automatic merge order inferred from old text. |
| [113](https://github.com/swardhan-del/wardhan-medical-study-guide-studios/pull/113) | Saved histology observations and review pilot | Preserve existing progress implementation and pending specialist/learner review. |

## Existing Automation Inventory

| Existing controller | Observed baseline | Updated responsibility |
| --- | --- | --- |
| Local Study Guide website redundancy review | Active daily 18:00 Europe/Budapest, weekends included | Daily eligible source detection, duplicate/ownership check, gap triage; previous-month platform audit once on the first successful daily run each month. Repository and source documents remain read-only. |
| Local Wardhan 12-week execution | Active Friday 08:00, previously ended January 2027 and allowed engineering release | Same controller and time, ongoing weekly batches. New directive supersedes prior merge/deployment authority: tested draft PRs only. Sole repository writer. |
| Local Wardhan 12-week catch-up | Old one-occurrence schedule still marked active | Paused; historical prompt/run evidence retained. |
| Cloud Wardhan 12-Week Build & Growth Review | Active Friday 08:00, 12 occurrences beginning 30 October | Existing evidence-only reviewer; no code/source mutation. Complementary to builder, not another writer. |
| Cloud Wardhan Visibility Report | Paused | Remains paused; no replacement schedule created. |
| Local Resume interactive Thorax lesson | Paused one-off | Remains paused; no competing lesson implementation was resumed. |
| GitHub Validate study library | Push to main and pull requests; no scheduled event | Existing technical/content/browser workflow retained; Python setup added for synthetic inventory regression tests. Existing concurrency groups retained. |
| Vercel Git integration | Main production and feature previews; Node 24 | Inspected only. A PR may trigger a preview; no production promotion/setting change is performed. |

The cloud automation lookup explicitly omitted older inactive tasks. Local matching definitions were also enumerated. The inventory is scoped to available evidence, not a claim that every external scheduler has been inspected. The Mac mini is optional; the local scanner requires Python 3 and POSIX file locking. Clean GitHub/Vercel builds never require the private archive. No launchd task, system cron or Vercel Cron was added.

## Automated development pipeline

1. Reconcile current main, actual relevant open PR diffs, source editions, active ownership and existing private register. Use a clean isolated worktree; preserve other worktrees and production commits.
2. Extend the existing census with `npm run content:inventory -- "$ARCHIVE_ROOT" "$PRIVATE_STATE" --max-hash-mb 64 --reports`. Both variables must point to owner-selected paths; private state must be outside the archive, Dropbox and all repositories. The original two positional arguments still work; a `.json` destination gets sibling dated state snapshots. Schema version 2 replaces the original metadata-only shape.
3. Inventory configured medical subject roots. Exclude hidden/code/admin/student-record roots and symlinks. Historical collections retain metadata but are not automatically re-read. Missing roots and cloud placeholders are explicit limitations. Filename revisions/topics are candidates, never verified scientific classification or a latest-edition decision.
4. Compute SHA-256 and Dropbox's distinct block content hash only for resident files within a bounded budget, prioritising controlling curated editions. Reuse hashes only when size/time/inode/provider metadata match; a cache match is not a fresh byte verification. `--rehash` forces eligible reads within the budget. A changed-but-deferred file retains its previous verified hash for later comparison. Optional `--provider-metadata` accepts a private connector export with archive-relative `path`, `id`, `rev`, `content_hash`, `server_modified`, `client_modified`; provider hashes remain distinct from locally computed hashes. No credentials are needed or recorded.
5. Preserve dated private inventories and exact-record-ID crosswalks. Recorded curation SHA, current bytes, private-use approval, public rights and educational review remain separate fields. Title similarity never becomes an approved match. Locally unobserved files do not establish remote deletion. One nonblocking POSIX lock protects the entire source-state run, including reports. Failures are recorded and return nonzero; do not bypass the lock.
6. Reuse unchanged coverage/quality outputs by their input fingerprint within the same UTC day; a new day invalidates time-dependent review deadlines. Otherwise run the existing quality validator, shared curriculum report and conceptual-coverage audit. `npm run content:coverage -- --output "$EXTERNAL_REPORT"` can write a standalone public-safe report outside the checkout; it refuses overwrites. Existing quality checks also save coverage to ignored `output/phase-eleven/`. Review prompt-similarity candidates manually; do not delete questions automatically.
7. Prepare a narrow original adaptation with the existing [conversion brief](LESSON_CONVERSION_BRIEF_TEMPLATE.md) and [quality pipeline](CONTENT_QUALITY_PIPELINE.md). Include measurable objectives, claim-level reference locators, explanation depth, worked examples, misconception feedback and justified resource types. A model or calculation is appropriate only where it teaches the concept. Record unsuitable formats as an explicit editorial decision; do not generate superficial quotas. Keep private review drafts outside public trees. A source change may require re-review of existing adaptations, not a new lesson ID.
8. For an approved public-safe committed diff, `npm run content:pr -- --approval "$PRIVATE_APPROVAL"` checks exact head/base/file hashes without network writes. The external JSON is `{version:1, approvedForDraftPr:true, head, base, title, body, files:[{path,sha256}]}`; deleted files use null. Approval grants a draft PR only. For a stacked change, add `--base <dependency-branch>` and the same `baseBranch` to the approval JSON; `base` must match that fetched origin branch's exact commit, which must be an ancestor of the approved head. Only the child diff belongs in `files`. Omitting both fields retains the existing main-based approval format. With `--open`, the helper reconciles the selected remote base before and after the existing content/unit/lint/build/type checks, pushes the branch and creates/reuses one draft PR. An existing PR must already be a draft targeting that base; the helper will not retarget it or change its review state. Existing CI then runs browser checks. Never put source paths or private review correspondence in the title/body. This command cannot merge or deploy. Approval must reflect actual owner authority; do not manufacture a reviewer or a release decision.
9. Review exact-head CI and commit-matched preview. Record academic/editorial/accessibility/rights/publication decisions honestly. Production remains a separate owner-approved operation with a recorded rollback target. Preserve all earlier versions and student data.

The scanner does not extract document prose or decide clinical correctness. Subject expansion, original scientific authoring, rights clearance and qualified academic review remain editorial work. The currently staged pipeline is engineering infrastructure, not 282 completed course upgrades.

## Prioritised 2027 Development Backlog

| Priority / proposed period | Work | Acceptance criteria / dependency |
| --- | --- | --- |
| P0, January | Reconcile held PRs and source editions; recruit independent subject review | Version-bound findings for a bounded pilot, exact scope/qualification/independence and consented public attribution; rights decisions recorded separately. No inferred approvals. |
| P0, January | Audit 210 legacy lessons without explicit quality metadata | Prioritise by scientific risk and actual study use; migrate small batches into existing records with traced claims and justified visual decisions. Frozen legacy baseline unchanged. |
| P0, January | Complete curated edition crosswalk | Review 44 records; verify accessible current bytes, resolve 34 presently unmapped private records and newer/older editions without auto-import; preserve Word/PDF pairs and history. |
| P1, Q1 | Complete one subject pilot to the resource standard | Choose after held-work reconciliation. Comprehensive explanation, high-yield summary, appropriate original/cleared visual, active recall, diverse explained assessment, print/adaptive mapping and accessible mobile journey. Every supported claim/answer has a reference locator. Document formats that are not useful for that topic. |
| P1, Q1–Q2 | Fill assessment and visual gaps | Derive gaps from actual topic/objective coverage, not question totals. Distinguish subjective oral/self-review from objectively scored single/multiple/numeric tasks and context-bound labelling. Validate answer explanations and near duplicates. |
| P1, Q1 | Measurement and discovery baseline | Reuse metadata/sitemap/internal-link architecture. Obtain existing direct Search Console export or authorised read access, verify collection/consent coverage, distinguish indexed URLs from sitemap URLs. No paid-tool purchase required by this plan. |
| P1, Q2 | Medical Chemistry pilot | Verify archive/source availability; author a small chemistry foundation with original worked quantities and public references. Register only supported content. |
| P2, Q2–Q3 | Microbiology, Pathology, Pathophysiology, Pharmacology | Separate subject scopes and prerequisites; curate authoritative source packages before first topic. Academic review and rights are release dependencies. Related disease examples in existing lessons are not whole subjects. |
| P2, Q2 | Free account/progress sync design | Reconcile 15–17; export and verify real device-local data before migration. Specify optional sign-in, privacy/security, account deletion, conflict resolution, offline behaviour and rollback; preserve anonymous free use. Activation needs an explicit owner decision. |
| P2, Q2–Q3 | Optional free educational updates | Reuse double-opt-in/waitlist foundation; verify provider, consent, unsubscribe and delivery. A signup or HTTP acceptance is not confirmed delivery. |
| P2, Q3–Q4 | Broaden reviewed cross-subject sequences | Prioritise independent reviews, student-observed usability and delayed transfer; retain universal IDs and optional university mappings. No fabricated learning gains. |
| P3, after evidence | Custom domain, optional premium and clinical expansion | Owner approval for domains/payments; validate operating capacity, audience demand and value first. Keep substantial free searchable content. Clinical topics need current qualified oversight. |

Periods are planning hypotheses, not promised releases. Each week selects one coherent reviewable batch after reconciliation. Report stalled dependencies rather than silently carrying out unapproved releases.

## Monthly Progress Reporting Framework

Run once for each completed calendar month through the existing daily controller. Save one period key in the existing private continuity register; retry a failed period without creating duplicate reports. The first snapshot is a baseline, never a fictional improvement calculation.

Use `node scripts/report-platform-progress.mjs --current "$CURRENT_COVERAGE" --previous "$PRIOR_COVERAGE" --output "$NEW_EXTERNAL_REPORT"`. Omit `--previous` when no comparable snapshot exists. Optional `--metrics "$AGGREGATES"` accepts only the five named aggregate metrics below; each observed value requires its denominator (or null), period bounds, source, method, coverage and limitation. Unknown values remain null. Never supply student-level identifiers, responses or event logs.

| Distinct metric | Definition / evidence limits |
| --- | --- |
| Monthly unique visitors | Provider-defined distinct visitors within one month; state deduplication and consent coverage. Do not sum daily unique counts. |
| Cumulative page views | Verified human/eligible page-view series from an explicit start date; separate from visitors, bot traffic and sessions. |
| Returning students | A defined consenting cohort returning for study in a later session; give numerator, eligible denominator, interval and exclusions. Browser-local progress alone is not cross-device identity. |
| Study engagement | Define the measured activity (for example completed learning sessions or first-attempt checkpoints). Report self-ratings, assisted attempts, scored attempts and retests separately. |
| Eventual paid conversion | Inactive now. Future numerator is paying eligible students divided by a stated eligible cohort/time window; do not divide by all historical page views or imply payments are active. |

Include subject/lesson additions, removals and changed fingerprints; resource-format coverage and reference gaps; independent review counts; source/rights holds; PR/CI/preview/production states; privacy incidents or broken links; available audience/search evidence; priorities, unresolved owner decisions and sustainable review capacity. Compare like-for-like snapshots and metrics only. Do not call technical completion educational or commercial success.

## Owner decisions and unresolved dependencies

Qualified independent academic reviewers and exact scope; disposition of held PR stacks; controlling source editions/public rights; optional account/sync provider and consent/migration design; free-update delivery provider; measurement scope and data access; custom domain; and eventual premium value/payment activation. Existing scope authorises private audit, engineering and reviewable PR preparation. None of those owner decisions was invented or bypassed here.
