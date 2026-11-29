import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createHash } from "node:crypto";
const read = (path) => JSON.parse(readFileSync(new URL(path, import.meta.url), "utf8"));
test("each concept introduction has a public topic reference", () => {
  const lessons = read("../src/content/library-lessons.json").lessons;
  const refs = read("../src/content/lesson-references.json");
  const auxiliary = Object.keys(refs).filter(id => !lessons.some(l => l.id === id));
  assert.deepEqual(auxiliary, ["vascular-network-model-reference", "ganglia-branch-relay-reference", "serine-reaction-role-reference", "lung-observation-unit-reference", "pentose-oxidative-endpoint-reference", "pentose-isomerase-reference", "pentose-transketolase-reference", "pentose-transaldolase-reference", "autonomic-output-reference", "pancreatic-output-reference"]);
  assert.equal(refs["lung-observation-unit-reference"].url, "https://pubmed.ncbi.nlm.nih.gov/41484334/");
  assert(read("../src/content/lesson-visuals.json").visuals.some(v => v.id === "lung-observation-units" && v.referenceIds.includes("lung-observation-unit-reference")));
  assert.equal(refs[auxiliary[0]].url, "https://cvphysiology.com/hemodynamics/h004");
  assert(read("../src/content/lesson-visuals.json").visuals.some(v => v.id === "vascular-network-constraints" && v.referenceIds.includes(auxiliary[0])));
  assert.equal(refs["ganglia-branch-relay-reference"].url, "https://vanat.ahc.umn.edu/neurLab1/ganglia.html");
  assert(read("../src/content/lesson-visuals.json").visuals.some(v => v.id === "ganglia-branch-and-relay" && v.referenceIds.includes("ganglia-branch-relay-reference")));
  assert.equal(refs["serine-reaction-role-reference"].url, "https://iubmb.qmul.ac.uk/enzyme/EC2/1/2/1.html");
  assert(read("../src/content/lesson-visuals.json").visuals.some(v => v.id === "serine-reaction-roles" && v.referenceIds.includes("serine-reaction-role-reference")));
  for (const lesson of lessons) { assert(refs[lesson.id]?.title.length > 10); assert.equal(new URL(refs[lesson.id].url).protocol, "https:"); }
  assert.match(refs["nitrogen-metabolism"].url, /nitrogenous-wastes/);
  assert.doesNotMatch(refs["nitrogen-metabolism"].url, /NBK92001/);
});
test("public micrographs match the recorded original files and license provenance", () => {
  const images = read("../src/content/visual-sources.json");
  assert.equal(images.length, 2);
  for (const image of images) {
    assert.equal(image.license, "CC0 1.0");
    assert.equal(new URL(image.sourceUrl).host, "commons.wikimedia.org");
    assert.equal(new URL(image.originalUrl).host, "upload.wikimedia.org");
    const bytes = readFileSync(new URL("../public" + image.path, import.meta.url));
    assert.equal(createHash("sha256").update(bytes).digest("hex"), image.sha256);
    assert.equal(bytes[0], 255); assert.equal(bytes[1], 216);
  }
});
test("new transfer questions have unique ids, valid answers and explained alternatives", () => {
  const qs = read("../src/content/transfer-practice.json").questions;
  assert.ok(qs.length >= 9);
  assert.ok(qs.some(q => q.id === "plexus-route-application"));
  assert.ok(qs.some(q => q.id === "plexus-landmark-application"));
  assert.equal(new Set(qs.map((q) => q.id)).size, qs.length);
  for (const q of qs) { assert(q.options[q.answer]); assert(q.options.every((o) => o.explanation.length > 30)); assert(q.href.startsWith("/")); }
});
