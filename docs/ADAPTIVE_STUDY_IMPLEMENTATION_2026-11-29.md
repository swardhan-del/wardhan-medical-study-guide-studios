# Adaptive study: first implementation

This change adds one recommendation service for ten subject tracks and all eleven existing introductory body-system models. It reuses released questions, visual exercises, sources, routes and browser progress. It adds no source manuscript, question, illustration, scientific approval, storage key or clinical/mastery prediction.

The /study/adaptive route groups existing checkpoints by their canonical activity. It recommends explicitly available prerequisites of a missed activity, latest mistakes/self-review needs, due questions and introductory/unchecked activities. A new activity remains visible alongside a long review backlog. Objective correctness and written self-assessment remain separate. Activities already checked and not due are not manufactured into additional work. Unknown scopes fall back safely; no arbitrary path is used.

Opening the canonical activity preserves the diagram, data, original grading and existing 1/3/7/14/30-day scheduling. Returning reads the same browser store and updates recommendations. The service neither awards mastery nor treats an immediate retry as independent learning. Older progress requires no migration because no schema changes are introduced.

All STEM-style layouts in this increment already exist in the website. Some subjects use process/quantitative layouts rather than anatomical images. The additional Dropbox STEM Visualizer candidates require exact-version source, scientific, rights and public-release reconciliation before integration. An initial module in each subject/system is not full curriculum completion.

The scope mirrors existing taxonomy for Histology I/II and Genetics/Immunology, keeping shared lessons and progress identities. No other draft PR is merged or silently superseded.

Next educational increment: reconcile the existing held drafts and the proposed all-subject plan in the established curation register; obtain review of new teaching/assets; add independently reviewed transfer tasks and learner validation. Do not bulk-import Dropbox or create a second question/progress bank.

Launch preparation: select the final owned domain, verify DNS/TLS and the canonical site origin, redirect the alternate hostname, validate sitemap/robots/social previews and register the correct Search Console property. Do not activate unconfigured signup or measurement, purchase a domain, or claim traction from local usage counts. Track actual consenting visitor starts, completed study sessions and return visits against a baseline.

The separately mentioned ChatGPT app requires its exact name/link and implementation identity before quality or integration can be assessed.

## Learning-first and subject/system follow-up

The subsequent owner request identifies too much navigation before learning and asks for all body systems in every subject. This iteration stays in PR #114. Main and the earlier draft proposals were reconciled first; it reuses the two filtered-document link corrections from PR #110, with the rest of that proposal left separate.

| Weakness | Previous candidate / production journey | New candidate behavior |
| --- | --- | --- |
| Choices before teaching | Subject directories and hubs began with route menus and course alternatives. The five-minute session was a separate destination. | The same existing visual, task, worked explanation and checkpoint render directly on all ten subject-track directories and the aggregate study hubs, before route menus. Starting the displayed activity requires no further route navigation. |
| Mobile home choice burden | The search and subject picker preceded the hero and slide challenge. | The learning example appears first, with a visible same-page shortcut to choose another subject. Search and the subject picker remain available. |
| Subject and system disconnected | One list mixed ten subjects with eleven Anatomy systems. | Separate subject and system controls retain both selections. Each subject has eleven system links: 110 combinations, with legacy system URLs still usable. |
| Coverage could be mistaken for completeness | An introductory Anatomy system model did not establish equivalent teaching in other subjects. | Explicit system-to-existing-activity links are intersected with the established subject/course identities. Forty-one combinations have linked subject activities; sixty-nine use a clearly labelled shared foundation because a dedicated system activity is not available in that track. An Anatomy orientation model is labelled separately. These counts are navigation coverage, not curriculum completion. |
| Progress fragmented by entry point | The first-session route already had valid questions and follow-up behavior. | The shared renderer preserves the existing question IDs and context on subject pages, the session route and adaptive entry. A mistake changes the same recommendation/history; no duplicate question or progress bank is added. |

`src/lib/system-study.ts` is the explicit navigation crosswalk. It preserves existing activity order, canonical teaching links and prerequisite availability. It does not use keyword similarity to manufacture a system lesson. Molecular Cell Biology, Biochemistry and Biostatistics currently use shared foundations across these system choices; presenting those as complete organ-specific modules would overstate the available teaching. Histology I and II retain their distinct published subsets. Missing cells must advance through the existing source/coverage/review register, rather than producing copies of a general lesson under eleven names.

The Histology II directory now links the three already-public thyroid/parathyroid, adrenal and pituitary resources through one endocrine topic node. Its existing course description already includes endocrine organs, but these canonical IDs were absent from the course's resource set. The association reuses published teaching and source/figure/question identities; it does not import, copy, rewrite or confer new clinical approval on those lessons.

The immediate learning examples, scientific text, sources, public figures and answer keys are reused without a new content release. No raw Dropbox source is imported. The first-session renderer is extracted once and used at each entry point, rather than maintaining parallel versions of its teaching. Browser checks must cover an inline attempt followed by its original session and adaptive route, both subject/system controls, no-script access, narrow/enlarged text and the retained subject routes.

This improves access to retrieval practice and corrective feedback. It does not prove better learning outcomes. Keep the original audit ratings separate from this candidate until consenting students complete unassisted navigation, unseen application and delayed-retention tasks. No new mastery score, examination-readiness claim or analytics collection is introduced. Production release still requires the separate decision in PRELAUNCH_CHECKLIST.md.
