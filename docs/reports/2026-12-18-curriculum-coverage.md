# Medical Curriculum Coverage Matrix — 18 December 2026

Baseline main: `dbb55b06455aa03e64370d0f47a597f1d4b46186`. Reproduced through existing quality/assessment adapters. This matrix describes mapped resources; no subject is certified complete or independently academically validated.

| Subject | Mapped lessons | Registered linked question IDs | Shared recall cards | Lessons with registered figure/visual | Assessment control types |
| --- | ---: | ---: | ---: | ---: | --- |
| Macroscopic Anatomy | 121 | 624 | 242 | 18 | multiple, self-review, single |
| Histology | 28 | 729 | 48 | 26 | self-review, short, single |
| Embryology | 15 | 136 | 30 | 5 | self-review, single |
| Medical Physiology | 37 | 89 | 96 | 19 | numeric, single |
| Medical Biochemistry | 13 | 37 | 26 | 8 | single |
| Molecular Cell Biology | 11 | 21 | 22 | 4 | boolean, single |
| Medical Genetics | 9 | 20 | 18 | 6 | single |
| Immunology | 5 | 13 | 10 | 4 | single |
| Biostatistics | 7 | 14 | 14 | 2 | single |
| Biophysics | 51 | 114 | 102 | 14 | single |
| Medical Chemistry | 0 | 0 | 0 | 0 | No mapped native lessons |
| Microbiology | 0 | 0 | 0 | 0 | No mapped native lessons |
| Pathology | 0 | 0 | 0 | 0 | No mapped native lessons |
| Pathophysiology | 0 | 0 | 0 | 0 | No mapped native lessons |
| Pharmacology | 0 | 0 | 0 | 0 | No mapped native lessons |
| Future Clinical Medicine | 0 | 0 | 0 | 0 | No mapped native lessons |

274 library lessons plus eight renal lessons are adapted by the existing quality system. The complete progress registry has 1,967 question IDs; the linked counts above cover only the reporting adapter. A control can be a section self-review rather than an independently scored original question. Shared cards are existing canonical cards, not newly generated resources.

Embryology is an explicit 15-lesson reporting subset of existing anatomy/histology lessons; its counts overlap. Immunology uses the current taxonomy, separating five lessons from the nine remaining genetics lessons without changing their canonical storage/IDs. Related examples elsewhere do not establish full coverage of an unmapped subject. Figures/visual counts exclude models embedded in bespoke components; inspect those before planning new illustrations.

Initial review domains are defined in `scripts/curriculum-scope.json`. Their detailed topic-to-objective mapping and depth review remain pending. The reproducible machine report has per-lesson objectives, teaching sections, question/card IDs, evidence scopes, source metadata, missing-resource signals and limitations. These quantities cannot establish comprehensive explanations, scientific accuracy, sufficient questions, clinical competence or curricular accreditation.

The five unmapped foundational disciplines and future clinical medicine are backlog scopes, not empty public pages. Existing university/course-specific mappings remain optional. All existing route, lesson, question and progress identities are preserved.

See [development programme](../PLATFORM_DEVELOPMENT_2027.md) for priorities, release boundaries and the private source crosswalk.
