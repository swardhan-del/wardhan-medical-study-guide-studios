import test from "node:test";
import assert from "node:assert/strict";
import { adaptiveSubjects, subjectScope, subjectSystemHref, systemStudySelection } from "../src/lib/system-study.ts";
import { activitiesForScope } from "../src/lib/adaptive-catalog.ts";
import { anatomySystems } from "../src/content/anatomy-systems.ts";
import { applicationId } from "../src/content/system-applications.ts";

test("all 110 subject/system selections preserve canonical subject content and source order", () => {
  assert.equal(adaptiveSubjects.length, 10);
  assert.equal(anatomySystems.length, 11);
  for (const subject of adaptiveSubjects) {
    const canonical = activitiesForScope(subject.id), before = JSON.stringify(canonical);
    for (const system of anatomySystems) {
      const selection = systemStudySelection(subject.id, system.id);
      assert(selection?.activities.length, `${subject.id}/${system.id}`);
      assert.equal(subjectSystemHref(subject.id, system.id), `/study/adaptive?scope=${subject.id}&system=${system.id}`);
      const positions = selection.activities.map(row => canonical.findIndex(original => original.id === row.id));
      assert(positions.every(index => index >= 0));
      if (selection.coverage === "linked") assert.deepEqual(positions, [...positions].sort((a, b) => a - b));
      for (const row of selection.activities) {
        const original = canonical.find(original => original.id === row.id);
        assert.equal(row.href, original.href);
        assert.deepEqual(row.questionIds, original.questionIds);
        assert(row.prerequisites.every(id => selection.activities.some(other => other.id === id)));
      }
      if (selection.coverage === "applied") {
        assert.equal(selection.activities[0].id, applicationId(selection.application));
        assert.equal(selection.activities[0].questionIds.length, 3);
      }
    }
    assert.equal(JSON.stringify(canonical), before);
  }
});

test("all former foundation gaps now have source-linked applied teaching", () => {
  const renal = systemStudySelection("physiology", "urinary");
  assert.equal(renal.coverage, "linked");
  assert(renal.activities.some(row => row.id === "filtration-and-clearance"));
  assert(!renal.activities.some(row => row.id === "cardiac-cycle"));
  assert.equal(systemStudySelection("histology-i", "urinary").coverage, "linked");
  assert.equal(systemStudySelection("histology-ii", "urinary").coverage, "applied");
  assert.deepEqual(new Set(systemStudySelection("histology-ii", "endocrine").activities.map(row => row.id)), new Set([
    "thyroid-parathyroid-pattern-reasoning", "adrenal-layers-signals-reasoning", "pituitary-glandular-neural-orientation",
  ]));
  assert.equal(systemStudySelection("biostatistics", "cardiovascular").coverage, "applied");
  assert.equal(systemStudySelection("biochemistry", "cardiovascular").coverage, "applied");
});

test("unknown selections cannot become paths and the aggregate Histology route keeps its established entry", () => {
  assert.equal(subjectScope("histology").id, "histology-i");
  for (const [subject, system] of [["../../private", "urinary"], ["physiology", "//untrusted.example"], ["system-nervous", "urinary"]]) {
    assert.equal(subjectSystemHref(subject, system), undefined);
    assert.equal(systemStudySelection(subject, system), undefined);
  }
});
