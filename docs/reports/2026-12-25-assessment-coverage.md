# Assessment coverage reporting — 25 December 2026

This batch corrects resource reports without adding teaching, questions, artwork or learner data. Canonical lesson/question/card identities and local progress remain unchanged.

## Reconciliation and review boundary

Main remains `dbb55b06455aa03e64370d0f47a597f1d4b46186`. The development programme and reporting commands are still held in infrastructure PR #120, not on main. This increment is stacked on PR #123 at `eed67995a2268c21fe106e3104735fc05dbbba86`; #123 itself depends on #120. Held teaching #121/#122 and the earlier content/account stacks are unchanged. The two-line objective-coverage adapter in #122 was inspected; this batch preserves that separate scope.

Exact-head checks for #120 (`50294880333`), #123 (`50633058040`) and #122 (`50931922080`) pass. This supersedes older statements that #122 still has failed CI. Its named assessment patch remains inaccessible according to the latest owner-private monitor checkpoint; neither those 24 questions nor the eight outstanding objective mappings are integrated by this reporting batch. Qualified review and publication decisions remain separate.

The weekly builder reuses the latest daily source snapshot, without a second archive scan or source writes. Source inventories and operational records stay outside Git and builds.

## Corrected counting contract

`assessmentEvidence` is additive in curriculum JSON at platform, subject and lesson levels. Each summary counts canonical IDs once. Choice, boolean, multiple-selection and numeric controls are `objectiveScored`; short exact-equivalent checks are `exactTerm`; model-comparison writing is `selfReview`; entries without a shared checkpoint are `contextual`. Future unknown types remain `unclassified`. Conflicting categories for a shared ID fail reporting.

The conceptual adapter uses the same classifier and global summary. Its `objectiveCheckpoints` field now excludes exact-term checks, which have a separate `exactTermCheckpoints` field. Other wording can remain unassessed in the exact-term engine. A scoring control does not establish independent retention, question originality, scientific accuracy or academic approval. Contextual activities require inspection in their native visual/data activity.

The curriculum adapter also incorrectly stripped `renal-` from native library IDs. It now resolves dedicated renal-course topics using their existing adapter slug, retaining native `renal-histology` and `renal-water-balance` IDs. Thirteen existing Histology and two Physiology controls reappear in mapped coverage. No new resource was authored.

Finally, supporting-reference records contain a nested list rather than being arrays themselves. The report now counts that list; previously its undefined length caused the field to disappear from serialized JSON. Missing lists produce an explicit zero, which is not evidence that a lesson has no sources.

## Subject resource coverage

Counts describe mapped native lessons. Embryology overlaps Anatomy/Histology; Immunology is separated from Genetics only for reporting. Global counts also include activities outside these native mappings, so subject counts must not be summed.

| Subject | Lessons | Linked IDs | Scored choice/numeric | Exact term | Self-review | Contextual |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Macroscopic Anatomy | 121 | 624 | 144 | 0 | 480 | 0 |
| Histology | 28 | 742 | 465 | 1 | 276 | 0 |
| Embryology | 15 | 136 | 57 | 0 | 79 | 0 |
| Medical Physiology | 37 | 91 | 91 | 0 | 0 | 0 |
| Medical Biochemistry | 13 | 37 | 37 | 0 | 0 | 0 |
| Molecular Cell Biology | 11 | 21 | 21 | 0 | 0 | 0 |
| Medical Genetics | 9 | 20 | 20 | 0 | 0 | 0 |
| Immunology | 5 | 13 | 13 | 0 | 0 | 0 |
| Biostatistics | 7 | 14 | 14 | 0 | 0 | 0 |
| Biophysics | 51 | 114 | 114 | 0 | 0 | 0 |
| Medical Chemistry | 0 | 0 | 0 | 0 | 0 | 0 |
| Microbiology | 0 | 0 | 0 | 0 | 0 | 0 |
| Pathology | 0 | 0 | 0 | 0 | 0 | 0 |
| Pathophysiology | 0 | 0 | 0 | 0 | 0 | 0 |
| Pharmacology | 0 | 0 | 0 | 0 | 0 | 0 |
| Future Clinical Medicine | 0 | 0 | 0 | 0 | 0 | 0 |

Platform canonical-ID partition: **1,967 total = 1,112 scored choice/numeric + 1 exact-term + 843 self-review + 11 contextual + 0 unclassified**. The unchanged native quality adapter contains 274 library lessons and eight renal-course lessons. No full subject or official objective denominator is established.

## Subject quality triage

Reference counts below mean a registered supporting-reference list exists, not verified support for every claim. Primary reference records and quality sources are separate fields. Visual counts exclude bespoke native models; inspect those before planning artwork. Missing explanations use the existing structural validator, not a medical review.

| Subject | Lessons with supporting-reference entries | Lessons with registered figure/visual | Explicit quality metadata missing | Incomplete explained practice | Independent current-version academic review |
| --- | ---: | ---: | ---: | ---: | ---: |
| Macroscopic Anatomy | 3 | 18 | 119 | 0 | 0 |
| Histology | 27 | 26 | 0 | 0 | 0 |
| Embryology | 3 | 5 | 12 | 0 | 0 |
| Medical Physiology | 12 | 19 | 25 | 0 | 0 |
| Medical Biochemistry | 7 | 8 | 6 | 0 | 0 |
| Molecular Cell Biology | 3 | 4 | 8 | 0 | 0 |
| Medical Genetics | 3 | 6 | 6 | 0 | 0 |
| Immunology | 2 | 4 | 3 | 0 | 0 |
| Biostatistics | 3 | 2 | 0 | 0 | 0 |
| Biophysics | 5 | 14 | 43 | 0 | 0 |
| Medical Chemistry | 0 | 0 | 0 | 0 | 0 |
| Microbiology | 0 | 0 | 0 | 0 | 0 |
| Pathology | 0 | 0 | 0 | 0 | 0 |
| Pathophysiology | 0 | 0 | 0 | 0 | 0 |
| Pharmacology | 0 | 0 | 0 | 0 | 0 |
| Future Clinical Medicine | 0 | 0 | 0 | 0 | 0 |

All 282 adapter lessons still lack recorded independent current-version academic review; 210 lack explicit quality metadata. The existing validator reports zero incomplete explained-practice records and zero structural errors. Prompt-similarity triage reports zero candidates at its current threshold; semantic duplication and question diversity still require editorial assessment. Public source identity, claim support, exact-edition rights and publication authority remain separate gates.

## Validation and next milestone

Local validation: 210 Node tests including the existing 18-scenario synthetic Python archive suite; lint, TypeScript, content/quality/rights/privacy validation, production build and deployment-trace checks passed. Five new reporting regressions cover grading limits, canonical-ID partitioning, cross-adapter agreement, native/dedicated renal mappings and serialized reference counts. Twenty-four existing Chromium desktop/mobile lesson transparency, accessibility, private-route and resource-access scenarios passed. The inherited moderate semver advisory remains; the high-severity production dependency gate passes. No validation bypass or new skip was introduced.

The source content tree, assets, dependencies, storage schemas and progress registries are unchanged from the dependency head. Existing CI runs the full browser suite. Hosted exact-head CI and preview evidence is recorded separately in the PR and private outcome report. Production remains on the existing main SHA; no merge or promotion is authorised. Rollback for this isolated increment is its parent `eed67995a2268c21fe106e3104735fc05dbbba86`.

Next milestone: review this bounded reporting diff after #120/#123 reconciliation. Resolve #122 patch access and independent review as separate existing dependencies before further assessment expansion.
