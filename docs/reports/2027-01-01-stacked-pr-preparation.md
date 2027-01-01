# Stacked draft-PR preparation — 1 January 2027

The existing draft-PR helper assumed `main` for both the approved file set and the PR target. A narrow change based on a held dependency therefore required its dependency files in the manifest or manual preparation. The helper now accepts `--base <dependency-branch>`, checks the approval's matching `baseBranch` and exact fetched base commit, and limits the review manifest to the child diff. The selected base must be an ancestor of the approved head. Existing main approvals remain compatible.

Remote base identity is checked before validation and again immediately before pushing. Existing PR reuse requires a draft with the approved base; the helper refuses a different base, a non-draft or an ambiguous result. It never retargets a held PR. Unknown, repeated and missing-value options fail before network writes. Synthetic tests exercise real local Git histories and stub every network write and validation command, including remote-base movement during validation and literal multiline PR text.

This four-file engineering batch depends on draft #124 at `cb7671bc57ea768525d72ff7b825ddf16518f0cf`, itself stacked on #123 and #120. Those tools remain absent from main. All sixteen prior open draft heads, bases and changed paths were reconciled; #120 is the only existing draft introducing the helper. No other draft changes this helper. Main remains `dbb55b06455aa03e64370d0f47a597f1d4b46186`. The archive and other task checkouts were preserved. The most recent daily source checkpoint available was dated 24 December; it was reused without another scan and does not establish current source freshness. Monthly reporting remains with the daily monitor.

## Subject coverage and quality

Reproduced from the existing curriculum and conceptual adapters. These are structural counts, not curriculum completeness, original authorship, scientific validation or source-release authority. Mapped scopes can overlap. Objective counts below cover choice/numeric activities; written prompts are self-review. The single exact-term activity appears in Histology. Eleven additional context-dependent activities appear in the global registry; none is silently graded as an objective answer. Unknown categories remain unclassified.

| Subject scope | Mapped lessons | Choice/numeric | Exact term | Self-review | Supporting references | Explicit quality sources | Lessons with registered visual | Lessons without registered visual | Current independent review |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Macroscopic Anatomy | 121 | 144 | 0 | 480 | 20 | 18 | 18 | 103 | 0 |
| Histology | 28 | 465 | 1 | 276 | 314 | 347 | 26 | 2 | 0 |
| Embryology | 15 | 57 | 0 | 79 | 31 | 34 | 5 | 10 | 0 |
| Medical Physiology | 37 | 91 | 0 | 0 | 22 | 33 | 19 | 18 | 0 |
| Medical Biochemistry | 13 | 37 | 0 | 0 | 36 | 38 | 8 | 5 | 0 |
| Molecular Cell Biology | 11 | 21 | 0 | 0 | 4 | 7 | 4 | 7 | 0 |
| Medical Genetics | 9 | 20 | 0 | 0 | 10 | 8 | 6 | 3 | 0 |
| Immunology | 5 | 13 | 0 | 0 | 5 | 7 | 4 | 1 | 0 |
| Biostatistics | 7 | 14 | 0 | 0 | 3 | 10 | 2 | 5 | 0 |
| Biophysics | 51 | 114 | 0 | 0 | 20 | 27 | 14 | 37 | 0 |
| Medical Chemistry | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| Microbiology | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| Pathology | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| Pathophysiology | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| Pharmacology | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| Future Clinical Medicine | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |

The shared registry retains 1,967 activities: 1,112 scored choice/numeric, one exact-term, 843 written self-reviews and eleven contextual activities. Existing resource types include lesson walkthroughs, worked examples, oral prompts, shared flashcards, guided practice, interactive models, figures, specimen activities and printable study resources. This batch adds no teaching, questions, visual assets or resource types.

Supporting-reference and explicit-source counts describe registered lists; they do not establish claim-level support, exact-edition rights or independent key review. A missing registered figure/visual is a triage signal: inspect native models and specimen activities before proposing a new asset. The existing quality check reports zero structurally incomplete explanations, all 282 quality-adapter lessons pending independent medical review, 210 legacy metadata/date/visual-review gaps and two weakly linked lessons. Zero prompt-similarity candidates at the existing threshold does not prove originality or assessment diversity. Topic/objective denominators, substantive explanation depth, human accessibility, exact-version artwork rights and publication gates remain open.

## Programme progress and next milestone

| Programme capability | Current evidence | Remaining dependency |
| --- | --- | --- |
| Repository and ownership audit | Main, sixteen draft heads/bases and actual changed paths reconciled; isolated batch | Held draft dispositions and phase acceptance remain separate |
| Controlled source pipeline | Existing #120/#123 pipeline retained; dated daily checkpoint reused | Unmerged dependencies, current byte/provider evidence and 42 prior investigations |
| Universal curriculum mapping | Sixteen-subject overlay reproduced with unchanged native IDs | Topic/objective denominators and subject depth remain partial |
| Teaching and learning journeys | Existing 274 native lessons plus eight renal quality records retained | Teaching stacks #121/#122 and independent exact-version review |
| Visual learning and accessibility | Existing figures/models and browser validation retained | Scientific, artwork-rights and human accessibility decisions |
| Recall and assessment | #124 scoring categories preserved; 1,967 stable activities | Existing inaccessible #122 assessment patch and reviewed keys/mappings |
| Academic/content/engineering quality | Synthetic regression tests, existing quality checks and technical validation | Automated checks do not replace qualified academic/editorial review |
| Incremental automation and reporting | This batch makes approval-bound stacked PR preparation reusable | Dependency review; daily monitor owns monthly reports |
| Free platform and long-term readiness | Free public use and local progress/export/import retained | Audience evidence, held account migration design and owner commercial decisions |

These capability rows describe progress; the repository does not encode complete numbered nine-phase acceptance criteria, so no phase signoff is inferred. No analytics, consent, account, hosting, payment, domain or production configuration changes are included.

Review the exact four-file child diff after reconciling #124/#123/#120. Existing CI runs the full browser suite; exact-head CI and preview results are recorded in the PR and private outcome report. Production, preview, PR approval, academic review and publication remain separate states. The rollback reference is the unchanged parent `cb7671bc57ea768525d72ff7b825ddf16518f0cf`.
