# Five-year study product plan

**Updated:** 18 December 2026. **Planning window:** 2027–2031. The earlier November 2026 baseline is preserved in Git history.

The [audited development programme](PLATFORM_DEVELOPMENT_2027.md) and its coverage/quality matrices control the next batches. Current implementation is substantial but partial; no complete international curriculum or independent academic validation is claimed. Development proceeds through tested draft PRs, with separate owner approval for production release.

All public learning is free for everyone. Lessons, interactive models, practice and local progress are open without an account.

The December 2027 planning targets are 500–750 substantive lessons and up to 10,000 distinct, source-checked assessment questions, alongside topic-level matrices, illustrated resources, a reliable source-to-publication workflow and audience-measurement/custom-domain readiness. These are capacity-dependent targets, not numerical quotas or permission to publish thin lessons or repetitive questions. The [20 December audit](reports/2026-12-20-platform-audit.md) records the current baseline and dependencies.

Aim for 500,000 cumulative human page views by year five and a growing audience that returns to study. Track page views, learners and return visits separately. The earlier 5,000-subscriber figure can serve as a planning target for free, optional study updates once signup is operational.

## Five-year milestones

| Year | Product work and evidence | Decision gate |
| --- | --- | --- |
| 2027 | Reconcile held PRs and exact source editions; establish independent subject-review pilots; improve legacy metadata, substantive lessons, explained questions and useful visuals; validate the reusable archive/coverage cycle. Introduce supported foundations for the missing sciences in small batches. | Depth, rights, reviewer capacity and measured student use determine expansion. A taxonomy label or lesson total is not completeness. |
| 2028 | Expand reviewed foundational sequences across the sixteen-subject scope. Pilot optional free accounts, cross-device sync and free updates through existing account foundations after a privacy/security/migration decision. | Preserve anonymous free use and actual device-local data. Verify recovery and conflict handling before activation. |
| 2029 | Connect reviewed subjects through mechanistic cases and appropriately supervised clinical introductions. Use student-observed usability and delayed transfer evidence to improve weak sequences. | No claims of learning gains without comparable independent evidence; clinical scope requires current qualified oversight. |
| 2030 | Strengthen international navigation and optional university mappings; evaluate translations and educator partnerships where sources, rights and review capacity support them. Design optional premium conveniences only if demand is observed. | No domain purchase, payment activation or paywall without owner approval. Preserve substantial free searchable education. |
| 2031 | Audit scientific currency, accessibility, reach, repeat study, finances and editorial sustainability; decide the next five-year scope using measured outcomes. | Commercial viability, reach and technical delivery remain distinct. Optional low-cost premium must add evidenced value while public educational access stays substantial. |

Earlier cumulative page-view hypotheses were 20,000 / 65,000 / 155,000 / 300,000 / 500,000, and a 5,000-person free-update list. Retain them only as unvalidated planning hypotheses. No observed audience series was established in the December audit. Reforecast after an agreed measurement baseline; never report these figures as users, subscribers or actual views.

## Learning work in priority order

1. Reconcile current main and the held anatomy/navigation/content PR stacks before selecting work. Many anatomy and system routes are already live; verify exact implementation and production rather than repeating an old launch task. Resolve qualified review and exact-version rights for the affected content, and prepare one tested draft PR at a time.
2. Give every subject a short worked example, a checkpoint with feedback, a useful full lesson, and a related follow-up question after 24 hours. Keep local progress available without signing in. The first set covers Anatomy and Embryology, Histology, Molecular Cell Biology, Biochemistry, Physiology, Genetics, Biophysics and Biostatistics, with dedicated Immunology and Histology II entry points.
3. Expand visuals and original questions from observed gaps. Use the same caption, accessibility, attribution and feedback standards. Prioritise visual decisions that support learning over decorative imagery.

| Subject | Next teaching unit |
| --- | --- |
| Anatomy and Embryology | Add orientation and landmark tasks to regional anatomy, then connect structures to sectional imaging and developmental diagrams. |
| Histology and Histology II | Add licensed, calibrated micrograph comparisons, preparation and staining context, and unseen tissue identification. |
| Molecular Cell Biology | Model vesicle routes, membrane orientation and cell-cycle decisions using diagrams and linked transfer questions. |
| Biochemistry | Add labelled enzyme-rate graphs, calculation feedback and pathway decisions with clear input and output accounting. |
| Physiology | Connect interactive cause-and-effect traces to cardiovascular, respiratory and renal reasoning. |
| Genetics and Immunology | Add inheritance and probability exercises, and explain antigen presentation and immune recognition with diagrams. |
| Biophysics | Make units, variable controls and graph interpretation explicit in optics, diffusion and instrument activities. |
| Biostatistics | Use small, inspectable datasets to teach sampling, graphs, uncertainty and study design, with denominator checks. |

## Acquisition and measurement

- **Discovery.** Start with substantive, source-linked anatomy and histology pages that instructors can share directly. Track search clicks, educator referrals and direct visits as separate channels. Put comparable, accessible starting sessions within reach of each subject directory.
- **First use.** In each subject, track the share of starters who submit a checkpoint in their first session. During student pilots, record completion, whether the learner can explain the worked example, and where they get stuck.
- **Return.** Measure the share of consenting starters who return in a separate session and do a learning activity within 7 and 30 days. Track delayed question completion by subject. Publish the cohort size and measurement coverage alongside the rates.
- **Optional updates.** Once a free opt-in channel is operational, count confirmed subscriptions separately from learners. Track how often updates lead to a completed study session or a return visit, with clear consent.
- **Evidence.** The existing opt-in event system lacks a page-view series and a persistent learner identifier. Start with a consented pilot for activation and repeat study. Agree on privacy and reporting requirements before configuring site-wide measurement. Until then, record audience retention as unmeasured.

Use the same first-visit rubric after major releases. Score entry and orientation, lesson usefulness, visual clarity, question feedback and continuation for each subject. Pair the ratings with observed completion and returns when those data are available.

## Adding material from Dropbox

- Compare the latest source edition and its change record with the live lesson, GitHub main and open drafts. Reuse the existing lesson and question IDs.
- Select a specific teaching improvement such as a worked explanation, an interactive comparison or a new practice task. Use original prose and rights-cleared visuals. Record the exact source and release decision.
- Keep private Word/PDF pairs, course slides, examination banks and revision history in the source folders. Prepare an approved public-safe web adaptation as a small draft PR and verify its exact-head CI and preview. Production release requires a separate owner decision and recorded rollback target.

## Teaching references and comparable products

- [Kenhub anatomy quizzes](https://www.kenhub.com/en/get/anatomy-quizzes) combine visual identification with spaced review. Use that as a benchmark for the depth of landmark and specimen practice.
- [OpenStax Anatomy and Physiology 2e chapter reviews](https://openstax.org/books/anatomy-and-physiology-2e/pages/4-chapter-review) show how to connect concise summaries to chapter structure. Keep the studio’s worked examples and next actions aligned with the full lesson.
- [Dunlosky and colleagues on practice testing and distributed practice](https://pubmed.ncbi.nlm.nih.gov/26173288/) support the use of retrieval and spacing. The 24-hour interval is a product starting point to evaluate with students.

## Operational and commercial readiness

The existing daily monitor detects eligible archive changes and produces a once-per-month comparison; the existing weekly builder prepares one manageable PR batch. Use the same private state/continuity register, isolated worktrees and existing validators. No duplicate background scheduler or independent content writer is introduced. The Mac mini is an optional processor, not a hosting or data-migration requirement.

Keep five metrics separate: monthly unique visitors, cumulative page views, returning students, study engagement and eventual paid conversion. State period, denominator, method, consent/collection coverage and uncertainty. Unknown metrics remain unavailable rather than zero. Search clicks/indexation require direct evidence. Existing source references and AI-assisted editorial evidence are not qualified independent academic review.

Before optional premium: reconcile existing held membership designs, separate identity/progress from any future entitlement/payment adapter, preserve free access and export/delete capability, and review operational/security obligations. Do not collect payment details, activate a billing service or gate existing content now. Optional free sign-in, free updates, automatic sync, a custom domain and payment activation each need the applicable explicit owner decision and verified implementation.
