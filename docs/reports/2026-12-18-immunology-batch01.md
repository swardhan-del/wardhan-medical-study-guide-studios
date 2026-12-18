# Immunology development pilot — Batch 01

18 December 2026. One foundation upgrade and one infection-location lesson. Local review candidate only; no push, PR, merge or deployment is authorised by this report. Independent specialist review remains pending.

## Reconciled base and held work

Current remote main was `dbb55b06455aa03e64370d0f47a597f1d4b46186`. The isolated batch starts at PR #120 head `49baf66f136671835c251fe35b693f31696da306`, rather than copying its infrastructure. That draft supplies `PLATFORM_DEVELOPMENT_2027.md`, the curriculum reporting overlay and `content:coverage`/`content:pr`. Its final-head [GitHub validation](https://github.com/swardhan-del/wardhan-medical-study-guide-studios/actions/runs/50294880333) was verified successful; its earlier body still described that run as running. This batch has no remote CI or hosted preview because it has not been pushed.

Actual per-file patches were inspected for the following open drafts. Shared-file overlap requires reconciliation if their bases change; none was merged or cherry-picked.

| PR | Inspected head | Scope and batch decision |
| --- | --- | --- |
| [29](https://github.com/swardhan-del/wardhan-medical-study-guide-studios/pull/29) | `c94fc2be4fe64149bd5be5c2ce4631ce71811cb7` | Eight foundation adaptations and review packets, including genetics-genome-foundations; no implementation of these two objectives. Retain all holds. |
| [30](https://github.com/swardhan-del/wardhan-medical-study-guide-studios/pull/30) | `9bf0175ae1659595381d7ab592a3f5c21407d435` | Stacked on 29; curriculum order, navigation, original comparisons and private visual/privacy workflow. Do not copy its alternative pathway work. |
| [38](https://github.com/swardhan-del/wardhan-medical-study-guide-studios/pull/38) | `59142d591647b249b208751560f1093d601d004a` | Private question/video planning and rendering; no native lesson or bank expansion. No video work here. |
| [109](https://github.com/swardhan-del/wardhan-medical-study-guide-studios/pull/109) | `62d7b215f3b5cf102afbdd05154e95b96504736a` | Anatomy corrections, progress and disclosure; no target lesson expansion. Renderer and quality-file overlaps remain review work. |
| [110](https://github.com/swardhan-del/wardhan-medical-study-guide-studios/pull/110) | `46b1a0cd76b430f2cf43754d9c381844b76f1622` | Stacked navigation/catalog work. Preserve its separate proposal; add only one link to the current Immunology path. |
| [111](https://github.com/swardhan-del/wardhan-medical-study-guide-studios/pull/111) | `9b08356f8e66b2587f3a355f1477fd92167a0f37` | Complement, haemostasis and cardiac cycle. Complement expansion belongs there: complement lesson bytes are preserved here. |
| [112](https://github.com/swardhan-del/wardhan-medical-study-guide-studios/pull/112) | `1a1fb3877dbbfb1002ad49f9136c39e81af99ac2` | Stacked Anatomy Volume I diagrams/MCQs and registry changes; no immune lesson overlap. Regenerate shared registries after reconciliation. |
| [113](https://github.com/swardhan-del/wardhan-medical-study-guide-studios/pull/113) | `b992a70018cdb744ed0c9eabb50d7b2912608d83` | Histology first-session observations; current first-session source bytes remain unchanged. |
| [120](https://github.com/swardhan-del/wardhan-medical-study-guide-studios/pull/120) | `49baf66f136671835c251fe35b693f31696da306` | Explicit local dependency. Reuse its coverage/source/PR framework. Its reporting matrix is a resource census, not proof of curriculum completeness. |

The current `content:pr` helper only targets main and approves the entire `origin/main...HEAD` diff. It cannot safely open a two-lesson stacked PR against #120's branch. Leave this batch local until the owner resolves #120's disposition and approves a reconciled exact diff. Do not modify the helper, duplicate the workflow, include dependency changes silently or infer approval to merge #120.

## Curriculum evidence: current versus historical

All checks below occurred on 18 December 2026. University alignment is optional. No university affiliation, complete course or examination readiness is claimed.

| Evidence | Verified observation | Mapping decision |
| --- | --- | --- |
| [Registrar curriculum page](https://semmelweis.hu/registrar/medicine/curriculum-medicine/) and linked [2026/27 medicine PDF](https://semmelweis.hu/registrar/files/2024/08/AOK-Medicine_Curriculum_2026-2027.pdf), page 1, fourth-semester row | The PDF lists AOKGEN1102_2A, 4 credits, 2 lecture and 2 practice hours/week, comprehensive examination; prerequisites are Molecular Cell Biology I, Medical Biochemistry II and Medical Genetics and Immunology I. The HTML listing repeats the I-course code and differs in examination information. | Use the dated 2026/27 PDF for these administrative facts; neither document establishes detailed spring immunology learning objectives. |
| [Medical Genetics and Immunology II course page](https://semmelweis.hu/gsi/en/education/courses/em-medical-genetics-and-immunology-2/) | Faculty of Medicine, second year; AOKGEN1102_2A. It still says further information will appear in semester II 2026/27, with no detailed syllabus supplied. Targeted searches did not locate a current medicine semester-II topic schedule. | **Provisional:** precise spring 2027 immunology requirements were not publicly available in the checked material. Authenticated Moodle availability was not established. Recheck before mapping official weeks, assessment rules or exam objectives. |
| [Official 2025/26 yearbook](https://semmelweis.hu/registrar/files/2025/09/Yearbook_2025_netre.pdf), printed pages 106–107 | Historical Medical Genetics and Immunology II material includes infection responses, mucosal immunity, hypersensitivity, tolerance, deficiencies, tumour/transplantation/pregnancy topics. It names Basic Immunology, 7th edition (2023), and restricted lecture/practice materials. | Historical scope comparator only. Infection-location teaching is a partial conceptual match, not a verified 2027 lecture assignment. Naming a textbook does not verify access to that edition or reproduction rights. Genetics objectives in this mixed course are not immunology requirements. |
| [Older medicine Immunology requirements](https://semmelweis.hu/registrar/files/2022/07/Immunology_MEDICINE_20220603.pdf), pages 1–2 | This older, separate 3-credit course explicitly covered cells, recognition, PAMP/DAMP, cytokines/chemokines, phagocytosis and antimicrobial responses. | Historical foundation comparator; its credit, schedule and assessment rules are not current-course evidence. |
| [Andrews et al., AAI recommendations, ImmunoHorizons 10(8), vlag041 (2026)](https://doi.org/10.1093/immhor/vlag041), Table 1 | The medical-education framework includes immune-system organisation, innate inflammation and host–pathogen interactions, including matching mechanisms to intracellular/extracellular infection. Other domains extend far beyond this batch. | Supports international scope selection and objective alignment. US recommendations are not Semmelweis requirements, a universal mandated syllabus or proof of educational effectiveness. |

The current dentistry Basic Immunology schedule and pharmacy materials were excluded from medicine mapping. No detailed spring requirements, week numbers or university examination labels were inserted into the shared learning-module boundary fields; these remain null.

## Before and after: objective coverage

“Introduced” describes authored teaching, not specialist validation or mastery.

| Scope | Before | Batch 01 | Objective / assessment evidence |
| --- | --- | --- | --- |
| Barriers | Brief junction/mucus/products sentence | Physical exclusion, mechanical clearance and chemical action distinguished, with limits | IA1; barrier-functions question |
| Cells | Phagocytes, NK cells and dendritic cells briefly named | Principal innate/adaptive populations and effector roles distinguished | IA2; oral explanation and checklist; original priming question retained |
| Recognition | Microbial/damage sensing named | PAMP versus host DAMP, sterile inflammation, receptor compartments and context | IA3; sterile-damage question |
| Recruitment and killing | Ingestion/recruitment named together | Endothelial recruitment, uptake, phagolysosome and oxidative mechanisms separated | IA4; recruitment-versus-killing question; epithelial-breach example |
| Mediators | General inflammatory signalling | Cytokine family and chemokine subset, TNF/CXCL8 examples | IA5; oral explanation and mechanism comparison |
| Innate–adaptive link | Dendritic priming and clonal expansion introduced | Maturation, migration, contextual signals and separate priming/effector encounters | IA6; unchanged concept question, oral model and linked antigen-presentation/lymphoid lessons |
| Infection location | No native lesson devoted to this scope | Extracellular, macrophage-vesicular and cytosolic targets; recognition/access distinction | IR1–IR4; new concept and neutralisation-opsonisation questions; fictional two-location example |
| Host costs | Related lessons cover selected regulation/pathology | Pathogen burden and tissue injury separated | IR5; control-versus-injury question; comparison prediction task |

The original three innate-adaptive teaching steps, its concept question, option order, key, recall prompt/answer and related links are retained. The canonical `innate-adaptive` ID and URL are preserved. The only new lesson ID is `immune-response-to-infection`; its native subject remains `genetics` for compatibility, with exclusive Immunology taxonomy membership. No source-storage or learner-data migration occurs.

## Assessment, cards and integration

Exactly six new scored single-best-answer questions were authored. Each has a correct explanation and explanations for both distractors. These are original teaching questions, not examination-bank adaptations.

| New question ID | Objective / level | Answer index (zero based) |
| --- | --- | ---: |
| `immunology-b01-barrier-functions` | IA1; factual understanding | 0 |
| `immunology-b01-sterile-damage` | IA3; application to sterile injury | 2 |
| `immunology-b01-recruitment-versus-killing` | IA4–IA5; mechanistic experimental reasoning | 1 |
| `concept-immune-response-to-infection` | IR1, IR3; vesicular effector matching | 1 |
| `immunology-b01-neutralisation-opsonisation` | IR2; interpretation of two assays | 0 |
| `immunology-b01-control-versus-injury` | IR5; application to two measured outcomes | 2 |

Preserved assessment identities include `concept-innate-adaptive`, `oral-innate-adaptive`, `innate-adaptive:0` and `innate-adaptive:1`. The base fixture checks all 1,967 prior question identities and keys/options plus 832 prior card prompt/answer identities. No scientifically necessary legacy-key correction was identified; no version replacement is proposed.

New shared card IDs are `innate-adaptive:2`, `innate-adaptive:3`, `innate-adaptive:4` and `immune-response-to-infection:0` through `immune-response-to-infection:3`. New cards append after existing native concept/recall cards. The five added bank items are explicitly selected for the existing portable-question adapter because their stems are self-contained. Context-dependent existing questions retain their canonical UI restrictions. No engine, scheduling algorithm or storage key changes.

Each lesson has two additional oral prompts with concealed model responses, one worked example and a six-item summary checklist. Checklists use the existing saved-draft identities. New oral/checklist registry IDs are generated by the current adapters; no separate progress store is created.

The similarity reporter scans the complete practice registry, including system applications, typed/section checkpoints and transfer practice. It returned no prompt-similarity candidates. Manual semantic review distinguished the existing dendritic-priming question, urinary ligand/cytokine application and antigen-presentation input/readout questions from these new barrier, sterile-damage, recruitment, effector-location and tissue-cost tasks. Automated word overlap alone is not semantic validation.

The existing Immunology collection and printable part gain the new lesson; the study-map adds its location topic and links the existing barrier/mediator introduction. The legacy combined study-map/print route remains `/study/genetics/...`; the Immunology subject entry remains `/subjects/immunology`. Lesson subject labels and vocabulary reminders also follow the existing Immunology taxonomy, preventing a genetics-vocabulary panel from appearing in an immune lesson. Genetics-only library/adaptive/session filtering uses the existing taxonomy and excludes the new immune questions. Genuine genetics resources and the current first-study-session source are unchanged.

Catalog title, summary and tags make drafts findable within Immunology. Both affected lessons are excluded from generated full-text search, sitemap eligibility and indexing by `noindex-pending-review`. Direct lesson routes and study functions remain accessible for public-safe review. Noindex supplies no confidentiality: restricted source material stays outside these trees.

## Claim support and source-edition decisions

New prose, examples, questions and visual text are original AI-assisted compositions. Claim locators appear in lesson headings and bibliographic sidecars; assessment locators are below. No source prose, question, figure or bank item was copied.

| Claims / teaching location | Controlling public references and locators |
| --- | --- |
| Barriers, phagocytosis, oxidative killing; IA1/IA4; barrier question and breach example | Janeway et al., *Immunobiology*, **5th edition, 2001**, [front-line defence](https://www.ncbi.nlm.nih.gov/sites/books/NBK27105/), §§2-1–2-4, particularly 2-2/2-3. This is the accessible historical edition, not a claim to have checked a newer Janeway edition. |
| Cell roles; IA2; original dendritic question | Same edition, [components](https://www.ncbi.nlm.nih.gov/sites/books/NBK27092/), §§1-1–1-2; [Delves, Merck Manual](https://www.merckmanuals.com/home/immune-disorders/biology-of-the-immune-system/acquired-immunity), updated September 2026, T-cell roles and regulatory cells. |
| PRR/PAMP/DAMP, sterile injury; IA3; sterile-damage question | Same edition, [innate receptors](https://www.ncbi.nlm.nih.gov/sites/books/NBK27129/), §§2-15–2-18; Chen et al., **2025**, *Signal Transduction and Targeted Therapy* 10:216, [PRR review](https://doi.org/10.1038/s41392-025-02264-1), PRR families/localisation, DAMP recognition and regulation. Modern terminology is not inferred solely from the 2001 text. |
| Cytokines/chemokines, recruitment, interferons and NK signals; IA5/IR1/IR3; recruitment question | Same textbook edition, [induced innate responses](https://www.ncbi.nlm.nih.gov/sites/books/NBK27122/), §§2-19–2-22 and 2-25–2-28. |
| Dendritic-cell migration and priming; IA6 | Same edition, [adaptive response to infection](https://www.ncbi.nlm.nih.gov/sites/books/NBK27125/), §§10-3–10-6; existing antigen-presentation lesson retained for processing/context detail. |
| Neutralisation/opsonisation, location and extracellular/vesicular/cytosolic access; IR1–IR4 | Same edition, [adaptive infection response](https://www.ncbi.nlm.nih.gov/sites/books/NBK27125/) and [glossary](https://www.ncbi.nlm.nih.gov/sites/books/NBK10759/), neutralisation/opsonisation entries; [T Cell-Mediated Immunity](https://www.ncbi.nlm.nih.gov/books/NBK10762/), §§8-21–8-29. Supports the new concept, two-assay question and location example. |
| Cytotoxicity, activated macrophages and host costs; IR3/IR5; control-versus-injury question | Same edition, T-cell chapter §§8-21–8-29; Chen et al. 2025 review, immune regulation and tissue injury. Burden and tissue integrity are separate hypothetical readouts; no invented clinical dataset is claimed. |

The private conversion brief and source crosswalk were consulted outside Git. The current inventory snapshot matched the legacy curation ID and declared edition. A separate fresh SHA-256 read of the resident controlling file also matched that declared edition; source location and current curation status were checked independently. This bounded verification did not read or hydrate the wider archive. Private-use clearance is not public reproduction clearance. The retained legacy source relationship is preserved; all additions use public-reference synthesis. No bulk import, cloud-only hydration or source-original modification was performed. Raw paths, provider identifiers, source hashes and restricted correspondence are absent here.

## Artwork provenance and review status

| Resource | Provenance and educational purpose | Pending decision |
| --- | --- | --- |
| `innate-recognition-to-effector-comparison` | Original AI-assisted semantic comparison by Wardhan Medical Study Guide Studios, authored in JSON and rendered with existing StudyVisual. Separates sensing, migration, uptake/killing and priming; includes a recruitment-blockade prediction. | Exact-version scientific/editorial visual review. |
| `infection-location-effector-comparison` | Same original authorship and renderer; compares extracellular, vesicular and cytosolic access and host cost, with a viral-stage prediction. | Exact-version scientific/editorial visual review. |

No illustration was traced or adapted from a textbook, university slide or private source. The comparisons use visible text, table headers, mobile stacked equivalents and keyboard-operable text descriptions. No new binary asset or public-image licence claim is introduced. Scientific references support mechanisms; their authors/publishers are not credited as artwork creators. Existing shared artwork credit and simplified-schematic disclosure apply.

| Quality dimension | Recorded decision |
| --- | --- |
| Scientific source checking | AI-assisted edition/section and claim checks completed as documented; qualified independent review of the exact adapted version remains pending. |
| Editorial/readability | Author self-check for scope, terminology and original wording; accountable editorial review pending. `contentStatus: draft`, readability pending. |
| Assessment | Six valid keys with all-option explanations and objective mapping; `explanations-complete`. Independent assessment review pending. |
| Accessibility | Existing semantic components plus automated/rendered checks; human assistive-technology review pending. Quality status remains pending until appropriate exact-version evidence is recorded. |
| Rights | Original new prose/assessment/layouts; restricted originals excluded. Legacy private-use approval does not grant public rights. Owner approval of the exact public-safe diff remains outstanding. |
| Independent specialist review | No signed-off evidence was created, claimed or inferred. Review-evidence arrays are empty; legacy quality baseline unchanged. |
| Index/release | Both lessons `noindex-pending-review`; visual status planned pending review. Adding the new public-safe route to the existing release allowlist is a schema requirement for this local candidate, not deployment approval. |

## Verification and next decision

Use the accompanying owner-private final batch receipt for the exact proposed head, file hashes, full command/browser results and rendered evidence. Required checks are `npm ci`, `content:library`, `content:check`, `content:quality`, `content:coverage`, unit tests, lint, typecheck, production build with privacy/build-trace gates, and the complete existing Playwright suite including the new desktop/mobile regressions. All failures must be reconciled; no legacy quality exemption or validator bypass is permitted.

Generation uses existing anatomy/library, checkpoint-source, learning-registry and measurement-registry commands. Changes in numeric registry indexes are regenerated mappings, not learner string-ID migrations. The preservation fixture covers old assessment and card content independently of regenerated numeric indexes.

The existing weekly execution register records this batch and references its private evidence. The daily monitor retains source detection and monthly snapshot ownership. No scheduler, recurring writer or monitoring service was added or changed. The current monthly report remains a baseline; technical counts are not learner outcomes or commercial metrics.

Remaining gaps include the precise Semmelweis spring syllabus, independent specialist review, learner/assistive-technology observation, detailed mucosal immunity, vaccination, immune deficiencies, advanced immunopathology, broader innate regulation and resolution, and systematic adaptive differentiation/effector depth. Complement expansion is already held in #111 and is not new backlog to reimplement.

Recommended next bounded batch: after reviewing this pilot and reconciling #111, develop cytokine-guided T-cell effector differentiation and its limits, linking existing presentation and antibody lessons. Recheck the spring syllabus first; select a gap that is still absent on the then-current main and open branches. Stop Batch 01 here.
