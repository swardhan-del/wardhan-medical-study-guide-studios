import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { anatomySystems } from "../../src/content/anatomy-systems";
import { adaptiveScopes } from "../../src/lib/adaptive-catalog";
import { adaptiveSubjects } from "../../src/lib/system-study";
import { firstSessionFor } from "../../src/content/first-study-sessions";
import { practiceItems } from "../../src/content/practice-registry";

test("all subject and body-system routes contain their existing visual teaching", async ({ page }) => {
  for (const scope of adaptiveScopes) {
    await page.goto("/study/adaptive?scope=" + scope.id);
    await expect(page.getByRole("heading", { level: 1, name: "Adaptive study", exact: true })).toBeVisible();
    const system = scope.id.startsWith("system-") ? scope.id.slice(7) : "";
    await expect(page.getByRole("combobox", { name: "Subject", exact: true })).toHaveValue(system ? "anatomy" : scope.id);
    await expect(page.getByLabel("Body system", { exact: true })).toHaveValue(system);
    await expect(page.getByRole("navigation", { name: "Primary navigation" }).getByRole("link", { name: "My Study", exact: true })).toHaveClass(/is-active/);
    await expect(page.locator("[data-adaptive-activity]").first()).toBeVisible();
    const visual = page.locator('section[aria-labelledby="adaptive-visual-heading"]');
    await expect(visual.locator("#adaptive-visual-heading")).toBeVisible();
    expect(await visual.locator("figure").count(), scope.id).toBeGreaterThan(0);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), scope.id).toBe(true);
    if (["physiology", "system-cardiovascular"].includes(scope.id)) {
      if (scope.id === "system-cardiovascular") {
        expect(await visual.locator("svg rect").first().evaluate(element => getComputedStyle(element).fill)).not.toBe("rgb(0, 0, 0)");
        expect(await visual.locator("svg line").first().evaluate(element => getComputedStyle(element).stroke)).not.toBe("none");
        await visual.getByRole("button", { name: "Select Lungs on the diagram", exact: true }).click();
        await expect(visual.getByRole("button", { name: "Lungs", exact: true })).toHaveAttribute("aria-pressed", "true");
      }
      await page.screenshot({ path: test.info().outputPath(scope.id + "-entry.png") });
      await visual.screenshot({ path: test.info().outputPath(scope.id + "-visual.png") });
    }
  }
});

test("a saved mistake changes recommendations without changing its original history", async ({ page }) => {
  await page.goto("/study/adaptive?scope=physiology");
  const activity = page.locator("[data-adaptive-activity]").filter({ hasText: "Physiology Foundations: Membrane Transport and Resting Potential" }).first();
  await expect(activity).toBeVisible();
  const before = await page.evaluate(() => localStorage.getItem("wardhan-learning:v1"));
  await page.evaluate(() => {
    const now = Date.now();
    localStorage.setItem("wardhan-learning:v1", JSON.stringify({ version: 2, answers: {
      "concept-cardiac-cycle": { attempts: 1, correct: 0, firstCorrect: false, lastCorrect: false, streak: 0, dueAt: now, lastAt: now, lastChoice: 1, assisted: false },
    } }));
  });
  await page.reload();
  const review = page.locator('[data-adaptive-activity="cardiac-cycle"]');
  await expect(review).toContainText("Review a gap");
  const saved = await page.evaluate(() => JSON.parse(localStorage.getItem("wardhan-learning:v1")!).answers);
  await review.getByRole("link", { name: "Open activity in context" }).click();
  await expect(page).toHaveURL(/\/library\/cardiac-cycle$/);
  await expect(page.locator("main")).toContainText("first attempt incorrect");
  await page.goto("/study/adaptive?scope=physiology");
  await expect(review).toContainText("Review a gap");
  expect(await page.evaluate(() => JSON.parse(localStorage.getItem("wardhan-learning:v1")!).answers)).toEqual(saved);
  expect(before).toBeNull();
});

test("system selection opens the original model with its canonical checkpoints", async ({ page }) => {
  await page.goto("/study");
  await page.getByRole("link", { name: "Study flashcards and take an adaptive round", exact: true }).click();
  await expect(page).toHaveURL(/\/study\/session$/);
  await expect(page.locator("#recap").getByRole("button", { name: "Reveal answer", exact: true })).toBeVisible();
  await page.goto("/study");
  await page.getByRole("link", { name: "Open the visual teaching", exact: true }).click();
  await page.getByLabel("Body system", { exact: true }).selectOption("cardiovascular");
  await page.getByRole("button", { name: "Choose study route" }).click();
  await expect(page).toHaveURL(/scope=anatomy&system=cardiovascular/);
  const card = page.locator('[data-adaptive-activity="anatomy-system-cardiovascular"]');
  await expect(card).toContainText("checkpoints attempted");
  expect(Number((await card.innerText()).match(/0 of (\d+) checkpoints/)?.[1])).toBeGreaterThanOrEqual(3);
  await card.getByRole("link", { name: "Open activity in context" }).click();
  await expect(page).toHaveURL(/\/learn\/anatomy-systems\/cardiovascular$/);
  await expect(page.getByRole("region", { name: "Identify the relationship", exact: true })).toBeVisible();
});

test("narrow enlarged text and keyboard selection remain accessible", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 900 });
  await page.goto("/study/adaptive?scope=system-reproductive");
  await page.addStyleTag({ content: "html { font-size: 200% !important; }" });
  await page.evaluate(() => document.fonts.ready);
  await expect(page.locator("[data-adaptive-activity]").first()).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(321);
  const result = await new AxeBuilder({ page }).include("main").analyze();
  expect(result.violations).toEqual([]);
  await page.getByLabel("Body system", { exact: true }).focus();
  await expect(page.getByLabel("Body system", { exact: true })).toBeFocused();
});

test("no-script visitors retain visual exercises and all original routes", async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  try {
    const page = await context.newPage();
    await page.goto("http://127.0.0.1:3101/study/adaptive?scope=biochemistry");
    await page.getByText(/All available activities in this selection/).click();
    await expect(page.locator('a[href="/library/biochemistry-enzyme-foundations"]').first()).toBeVisible();
    await expect(page.locator("[data-adaptive-activity]")).toHaveCount(0);
    expect((await page.content()).includes("Personal recommendations require JavaScript")).toBe(true);
    await expect(page.locator("main figure").first()).toBeVisible();
    await page.getByRole("combobox", { name: "Subject", exact: true }).selectOption("physiology");
    await page.getByLabel("Body system", { exact: true }).selectOption("urinary");
    await page.getByRole("button", { name: "Choose study route", exact: true }).click();
    await expect(page).toHaveURL(/scope=physiology&system=urinary/);
    await expect(page.locator("[data-system-coverage]")).toHaveAttribute("data-system-coverage", "linked");
    await expect(page.locator("main figure").first()).toBeVisible();
  } finally { await context.close(); }
});

test("unknown scopes cannot select private data or arbitrary paths", async ({ request }) => {
  const response = await request.get("/study/adaptive?scope=..%2Fprivate");
  expect(response.ok()).toBe(true);
  const html = await response.text();
  expect(html).not.toContain("/Users/");
  expect(html).toContain("Anatomy &amp; Embryology");
  for (const system of anatomySystems) expect(html).toContain('value="' + system.id + '"');
});

test("every subject starts teaching before its route menus, with all 11 system choices", async ({ page }) => {
  for (const scope of adaptiveSubjects) {
    const session = firstSessionFor(scope.id)!;
    await page.goto("/subjects/" + scope.id);
    const starter = page.locator("#learn-now");
    await expect(starter.getByRole("region", { name: "First-session checkpoint", exact: true })).toBeVisible();
    await expect(starter).toContainText(session.task);
    await expect(starter.getByRole("link", { name: "Sources for this activity", exact: true })).toHaveAttribute("href", `/library/${session.lesson}#lesson-source`);
    expect(await page.evaluate(() => !!(document.querySelector("#learn-now")!.compareDocumentPosition(document.querySelector("#study-entry")!) & Node.DOCUMENT_POSITION_FOLLOWING))).toBe(true);
    const systems = page.getByRole("navigation", { name: "Body systems in this subject", exact: true });
    await expect(systems.getByRole("link")).toHaveCount(11);
    for (const system of anatomySystems) await expect(systems.locator(`a[href="/study/adaptive?scope=${scope.id}&system=${system.id}"]`)).toHaveCount(1);
  }
  await page.goto("/");
  expect(await page.evaluate(() => !!(document.querySelector("#home-study-activity")!.compareDocumentPosition(document.querySelector("#choose-subject")!) & Node.DOCUMENT_POSITION_FOLLOWING))).toBe(true);
  await page.screenshot({ path: test.info().outputPath("learning-first-home.png") });
});

test("subject/system choices retain both dimensions and now open full applied teaching instead of a foundation gap", async ({ page }) => {
  await page.goto("/subjects/physiology");
  await page.getByRole("navigation", { name: "Body systems in this subject", exact: true }).getByRole("link", { name: /^Urinary/ }).click();
  await expect(page).toHaveURL(/scope=physiology&system=urinary/);
  await expect(page.locator("[data-system-coverage]")).toHaveAttribute("data-system-coverage", "linked");
  await expect(page.locator('[data-adaptive-activity="filtration-and-clearance"]')).toBeVisible();
  await expect(page.locator('[data-adaptive-activity="cardiac-cycle"]')).toHaveCount(0);
  await page.getByRole("combobox", { name: "Subject", exact: true }).selectOption("biochemistry");
  await page.getByRole("button", { name: "Choose study route", exact: true }).click();
  await expect(page).toHaveURL(/scope=biochemistry&system=urinary/);
  await expect(page.locator("[data-system-coverage]")).toHaveAttribute("data-system-coverage", "applied");
  await expect(page.locator("[data-system-application]")).toContainText("Urea reporting");
  await expect(page.getByRole("region", { name: "Applied subject checkpoints sequence", exact: true })).toBeVisible();
  await expect(page.getByRole("combobox", { name: "Body system", exact: true })).toHaveValue("urinary");
  await page.screenshot({ path: test.info().outputPath("applied-system-teaching.png") });
  await page.goto("/subjects/histology-ii");
  await page.getByRole("navigation", { name: "Body systems in this subject", exact: true }).getByRole("link", { name: /^Endocrine/ }).click();
  await expect(page.locator("[data-system-coverage]")).toHaveAttribute("data-system-coverage", "linked");
  for (const id of ["thyroid-parathyroid-pattern-reasoning", "adrenal-layers-signals-reasoning", "pituitary-glandular-neural-orientation"]) {
    await expect(page.locator(`[data-adaptive-activity="${id}"]`)).toBeVisible();
  }
});

test("an inline attempt keeps the original history and changes adaptive review without another bank", async ({ page }) => {
  const session = firstSessionFor("biochemistry")!;
  const item = practiceItems.find(item => item.id === session.question)!;
  await page.goto("/subjects/biochemistry");
  const checkpoint = page.locator("#question-" + item.id);
  const wrong = (item.answer! + 1) % item.options!.length;
  await checkpoint.getByRole("radio", { name: item.options![wrong].text, exact: true }).check();
  await checkpoint.getByRole("button", { name: "Check Answer and Continue →", exact: true }).click();
  await expect(checkpoint).toContainText(item.options![wrong].explanation);
  const original = await page.evaluate(id => JSON.parse(localStorage.getItem("wardhan-learning:v1")!).answers[id], item.id);
  expect(original.firstCorrect).toBe(false);
  await page.goto("/learn/first-session/biochemistry");
  await expect(checkpoint).toContainText("first attempt incorrect");
  await page.goto("/study/adaptive?scope=biochemistry");
  await expect(page.locator(`[data-adaptive-activity="${session.lesson}"]`)).toContainText("Review a gap");
  expect(await page.evaluate(id => JSON.parse(localStorage.getItem("wardhan-learning:v1")!).answers[id], item.id)).toEqual(original);
});
