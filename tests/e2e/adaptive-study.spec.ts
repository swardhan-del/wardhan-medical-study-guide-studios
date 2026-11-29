import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { anatomySystems } from "../../src/content/anatomy-systems";
import { adaptiveScopes } from "../../src/lib/adaptive-catalog";

test("all subject and body-system routes contain their existing visual teaching", async ({ page }) => {
  for (const scope of adaptiveScopes) {
    await page.goto("/study/adaptive?scope=" + scope.id);
    await expect(page.getByRole("heading", { level: 1, name: "Adaptive study", exact: true })).toBeVisible();
    await expect(page.getByLabel("Subject or body system")).toHaveValue(scope.id);
    await expect(page.getByRole("navigation", { name: "Primary navigation" }).getByRole("link", { name: "My Study", exact: true })).toHaveClass(/is-active/);
    await expect(page.locator("[data-adaptive-activity]").first()).toBeVisible();
    const visual = page.locator('section[aria-labelledby="adaptive-visual-heading"]');
    await expect(visual.getByRole("heading", { name: "Study the visual before returning to practice" })).toBeVisible();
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
  await page.getByRole("link", { name: "Open adaptive study", exact: true }).click();
  await page.getByLabel("Subject or body system").selectOption("system-cardiovascular");
  await page.getByRole("button", { name: "Choose study route" }).click();
  await expect(page).toHaveURL(/scope=system-cardiovascular/);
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
  await page.getByLabel("Subject or body system").focus();
  await expect(page.getByLabel("Subject or body system")).toBeFocused();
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
  } finally { await context.close(); }
});

test("unknown scopes cannot select private data or arbitrary paths", async ({ request }) => {
  const response = await request.get("/study/adaptive?scope=..%2Fprivate");
  expect(response.ok()).toBe(true);
  const html = await response.text();
  expect(html).not.toContain("/Users/");
  expect(html).toContain("Anatomy &amp; Embryology");
  for (const system of anatomySystems) expect(html).toContain("system-" + system.id);
});
