# Learning-first adaptive study and body-system teaching

The November 29 owner request is to finish the subject/body-system teaching, reduce navigation before learning and retain scientific visuals, questions and feedback. The change stays in PR #114 and the existing checkout. The earlier 41-linked/69-shared-foundation candidate was navigation coverage only; the final implementation removes those 69 generic fallbacks.

## Implemented teaching coverage

Every one of the ten existing subject tracks now has an immediately rendered teaching entry for all eleven existing body systems: 110 combinations. Forty-one combinations reuse complete published native teaching; sixty-nine contain distinct applied modules. This is complete entry-module coverage of this matrix, not a claim that every topic in a medical degree has been authored or independently reviewed.

| Subject track | Reused native entries | New applied modules |
| --- | ---: | ---: |
| Anatomy and Embryology | 11 | 0 |
| Histology I | 10 | 1 |
| Histology II | 2 | 9 |
| Molecular Cell Biology | 0 | 11 |
| Biochemistry | 0 | 11 |
| Physiology | 9 | 2 |
| Genetics | 1 | 10 |
| Immunology | 2 | 9 |
| Biophysics | 6 | 5 |
| Biostatistics | 0 | 11 |
| Total | 41 | 69 |

The eleven systems are integumentary, skeletal, muscular, nervous, endocrine, cardiovascular, lymphatic, respiratory, digestive, urinary and reproductive. Subject and system selections remain separate and retained together. Selecting a route jumps to its teaching on the same page. The default subject session and legacy system URLs still work.

Each applied module supplies a specific objective, an original synthetic case with explicit assumptions, a scientific process/comparison or zero-based quantitative model with reference and changed conditions, a worked interpretation, source-linked mechanism teaching and three explained checkpoints. Two checkpoints are objectively marked; the written explanation is self-reviewed. This adds 138 objective variants and 69 written reflections, rather than copying an old question under a new title. Cases include receptor delivery versus polarity, assay readouts versus function, genetic phase, risk denominators, organ-specific barriers and quantitative physical models.

`src/content/system-applications/` contains subject data once. `system-applications.ts` exposes source and checkpoint metadata to the existing practice registry. `system-study.ts` provides the explicit subject/system crosswalk. Shared server renderers embed native Library, Anatomy and Renal teaching; the original routes use the same content. Common mechanisms intentionally point to their existing canonical explanations. Native entries can share a relevant model, such as biomechanics, without pretending that a duplicate lesson was created.

Four older native lessons gained original source-linked comparison visuals at their canonical identities: autonomic signalling, digestive control, blackbody radiation and biomechanics. These cover five previously nonvisual entries in the matrix. Existing image bytes, published specimen placements and learner exercises remain intact. Quantitative tables scroll within a labelled, keyboard-focusable region at narrow widths and enlarged text; both model conditions and worked reasoning remain readable without JavaScript.

## Learning before navigation

The same existing first-session visual, task, worked explanation and checkpoint now render directly on all ten subject directories and aggregate study hubs, before route menus. Homepage teaching precedes the subject picker. The shorter introduction and removal of redundant homepage actions expose the actual teaching image within the first viewport at both 320px and 390px widths. Visible same-page links reach subject choice and topic search without an intermediate route. Search retains lesson-text matching and spelling recovery. The Histology II endocrine association reuses the already-public thyroid/parathyroid, adrenal and pituitary resources within the established course structure.

## Adaptive behavior and preservation

There is one recommendation service and one browser progress store. It prioritises explicitly available prerequisites after mistakes, gaps, due questions and unchecked activities while retaining new material beside a backlog. Source prerequisites are available for applied modules when present in the selected course. Review intervals remain 1/3/7/14/30 days. Immediate corrected retries retain the first-attempt error and assisted status; written self-review cannot become objective correctness or a mastery claim.

Original 308 lesson identities, all 1,760 original question identities and their order, 1,149 draft identities and 1,676 existing question/source contexts are preserved. The compact registry now has 377 activity identities and 1,967 questions, with 207 appended application checkpoints. Contexts in the generated registry use indexes into the same unchanged identity arrays, removing repeated strings from every lesson-page bundle. The decoded mapping is checked against every actual practice item. Browser storage still uses the original string identities. Resume links retain both subject and system, practice stage and the same saved answers. No browser storage-key or schema migration, second question bank, AI service, remote answer collection or new analytics recipient is introduced.

## Curation and release boundaries

Current repository/main/PR identities and the established curation rules and selection register were reconciled before authoring. The current curation register was remotely downloaded and hash-verified. The new cases use already-published native explanations, open scientific references and original synthetic models. No raw private manuscript, restricted Biostatistics source, held draft, third-party diagram or unreviewed Dropbox asset is copied into the repository. This work is not a fresh review of every archive source. Originals and historical curation reports remain preserved.

Scientific references support the stated mechanisms; synthetic counts and assay conditions are not patient datasets. Two older NCBI reference pages presented access challenges during this check; their existing citations remain, with accessible OpenStax support added for the new visual comparisons. Independent subject-specialist sign-off and consenting student outcome studies remain outstanding and visibly disclosed. Rule-based recommendations and passing browser checks do not establish clinical accuracy, retention improvement or examination readiness.

The production release must follow exact-commit technical checks and protected preview validation. The owner's November 29 instruction to complete the website work supersedes the older instruction to leave this implementation as a draft-only handoff; it does not confer scientific approval, source rights, provider activation, domain purchase or unrelated task authority. Record actual merge, deployment and production-alias evidence in the completion report, without treating a READY preview as production.

## Verification and operational scope

Validation covers the complete 110-route matrix on desktop and mobile, question grading in every applied subject, wrong-answer/correction/prerequisite history, homepage resume, no-script route selection, 320px layout, enlarged text, model tables and automated accessibility checks. Existing first-visitor, navigation, figure, renal and source/privacy regressions remain required. Record executed results and exact commit in the completion report.

CI retains the full browser suite and all content, unit, lint, build, type and dependency checks. Pull requests run validation once instead of duplicating the same head on both push and pull_request events; main pushes still validate. New heads supersede only their own workflow group. Eight browser shards reuse one checked build with one browser worker per runner; the final validation gate requires the build and every shard to pass. This retains the original per-runner isolation after concurrent Chromium element captures stalled in legacy Histology tests. Long-panel captures reuse the existing viewport-slice helper with unchanged behavior assertions and timeouts. This removes redundant builds and duplicate workflow runs without skipping checks.

A custom domain still requires the chosen owned domain, correct DNS/TLS, canonical origin and redirects. Do not activate unconfigured waitlist or measurement providers or claim traction from browser-local counters. The separate ChatGPT app requires its exact name/link and implementation identity before it can be evaluated; its quality is not established by this website change.
