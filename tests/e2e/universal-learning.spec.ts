import { test, expect, type Page } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { PDFDocument } from "pdf-lib";
import { modulesForStudy } from "../../src/lib/universal-learning-catalog";
import { adaptiveSubjects } from "../../src/lib/system-study";
import { readFile } from "node:fs/promises";
const route = "/study/session?scope=biochemistry&system=urinary";
const seed = modulesForStudy("biochemistry", "urinary")[0];

async function openDeckControls(page: Page) {
  const panel = page.locator("#recap [data-deck-controls]");
  if ((await panel.getAttribute("open")) === null)
    await panel.locator("summary").click();
}

for (const timing of ["due", "future"]) {
  test(`scheduled dashboard ${timing} review opens its exact concealed card`, async ({ page }, testInfo) => {
    await page.goto(route + "&mode=dashboard");
    const before = await page.evaluate(({ ids, timing }) => {
      const at = Date.now() - 1000;
      const recall = Object.fromEntries(ids.map((id) => [id, { rating: "good", at, dueAt: at + (timing === "due" ? -1000 : 86400000), interval: 86400000, reviews: 1 }]));
      const data = { version: 2, recall, examAttempts: [] };
      localStorage.setItem("wardhan-learning:v1", JSON.stringify(data));
      return recall;
    }, { ids: seed.cards.map(c => c.id), timing });
    await page.reload();
    const scheduledLinks = page.locator('section[aria-labelledby="universal-performance-title"] a[href*="mode=flashcards"]');
    const link = scheduledLinks.nth(1);
    const href = new URL((await link.getAttribute("href"))!, "http://localhost");
    expect(href.searchParams.get("card")).toBe(seed.cards[1].id);
    expect(href.searchParams.get("system")).toBe("urinary");
    await link.focus();
    await page.keyboard.press("Enter");
    const reel = page.locator("#recap"), answer = reel.locator('[id$="-answer"]');
    await expect(reel.getByRole("heading", { name: seed.cards[1].prompt, exact: true })).toBeVisible();
    await expect(answer).toBeHidden();
    await openDeckControls(page);
    await expect(reel.getByRole("combobox", { name: "Review cards", exact: true })).toHaveValue("all");
    await expect(reel.getByRole("combobox", { name: "Jump to card", exact: true })).toHaveValue("1");
    await reel.getByRole("button", { name: "Reveal answer", exact: true }).click();
    await expect(answer).toContainText(seed.cards[1].answer);
    await expect(answer).toContainText(seed.cards[1].explanation);
    await expect(reel.locator("figure")).toContainText("0.168");
    await answer.locator("summary").filter({ hasText: "Sources and scope" }).click();
    await expect(answer.getByRole("link").first()).toHaveAttribute("href", seed.cards[1].source.find(source => source.url)!.url!);
    await reel.getByRole("button", { name: "Again · 10 minutes", exact: true }).click();
    const after = await page.evaluate(() => JSON.parse(localStorage.getItem("wardhan-learning:v1")!));
    expect(after.recall[seed.cards[0].id]).toEqual(before[seed.cards[0].id]);
    expect(after.recall[seed.cards[1].id].rating).toBe("again");
    expect(after.recall[seed.cards[1].id].reviews).toBe(2);
    expect(after.examAttempts).toEqual([]);
    await page.reload();
    await expect(reel.getByRole("heading", { name: seed.cards[1].prompt, exact: true })).toBeVisible();
    await expect(answer).toBeHidden();
    if (testInfo.project.name.includes("mobile")) await page.setViewportSize({ width: 320, height: 844 });
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBe(true);
    expect((await new AxeBuilder({ page }).include("#recap").analyze()).violations).toEqual([]);
    await page.screenshot({ path: testInfo.outputPath(`scheduled-${timing}.png`) });
    // Reopening the same saved card must also conceal a previously revealed answer.
    await reel.getByRole("button", { name: "Reveal answer", exact: true }).click();
    await page.getByRole("button", { name: "Performance dashboard", exact: true }).click();
    await page.locator('a[href*="card=' + encodeURIComponent(seed.cards[1].id) + '"]').click();
    await expect(reel.getByRole("heading", { name: seed.cards[1].prompt, exact: true })).toBeVisible();
    await expect(answer).toBeHidden();
    // Another scheduled card in the same topic must replace the current one.
    await page.getByRole("button", { name: "Performance dashboard", exact: true }).click();
    await page.locator('a[href*="card=' + encodeURIComponent(seed.cards[2].id) + '"]').click();
    await expect(reel.getByRole("heading", { name: seed.cards[2].prompt, exact: true })).toBeVisible();
    await expect(answer).toBeHidden();
  });
}

test("scheduled card routing respects every released subject and rejects mismatched IDs", async ({ page }) => {
  for (const subject of adaptiveSubjects) {
    const deck = modulesForStudy(subject.id).find(m => m.cards.length > 1)!;
    const params = new URLSearchParams({ scope: subject.id, module: deck.id, card: deck.cards[1].id });
    await page.goto("/study/session?" + params);
    await expect(page.locator("#recap").getByRole("heading", { name: deck.cards[1].prompt, exact: true })).toBeVisible();
    await expect(page.locator('#recap [id$="-answer"]')).toBeHidden();
  }
  await page.goto(route + "&module=" + encodeURIComponent(seed.id) + "&card=not-a-card");
  await expect(page.locator("#recap").getByRole("heading", { name: seed.cards[0].prompt, exact: true })).toBeVisible();
  await page.goto(route + "&module=" + encodeURIComponent(seed.id) + "&card=" + encodeURIComponent(modulesForStudy("anatomy")[0].cards[0].id));
  await expect(page.locator("#recap").getByRole("heading", { name: seed.cards[0].prompt, exact: true })).toBeVisible();
});

test("flashcards genuinely reveal, schedule, restore, filter and navigate", async ({
  page,
}) => {
  await page.goto("/flashcards");
  await expect(page.locator("#recap").getByRole("button", { name: "Reveal answer", exact: true })).toBeInViewport({ ratio: 1 });
  await page.goto(route);
  await expect(page.locator("#recap").getByRole("button", { name: "Reveal answer", exact: true })).toBeInViewport({ ratio: 1 });
  const reel = page.locator("#recap"),
    answer = reel.locator('[id$="-answer"]');
  await expect(answer).toBeHidden();
  await expect(reel.locator("figure")).not.toContainText("0.168");
  await reel
    .getByRole("button", { name: "Reveal answer", exact: true })
    .click();
  await expect(answer).toBeVisible();
  await expect(reel.locator("figure")).toContainText("0.168");
  await reel.getByRole("button", { name: "Hide answer", exact: true }).click();
  await expect(answer).toBeHidden();
  await reel
    .getByRole("button", { name: "Reveal answer", exact: true })
    .click();
  await reel
    .getByRole("button", { name: "Again · 10 minutes", exact: true })
    .click();
  const before = await page.evaluate(
    () => JSON.parse(localStorage.getItem("wardhan-learning:v1")!).recall,
  );
  expect(before[seed.cards[0].id].rating).toBe("again");
  await page.reload();
  expect(
    await page.evaluate(
      () => JSON.parse(localStorage.getItem("wardhan-learning:v1")!).recall,
    ),
  ).toEqual(before);
  await openDeckControls(page);
  await reel
    .getByRole("combobox", { name: "Review cards", exact: true })
    .selectOption("missed");
  await expect(
    reel.getByRole("heading", { name: seed.cards[0].prompt, exact: true }),
  ).toBeVisible();
  await reel.getByRole("combobox", { name: "Review cards", exact: true }).selectOption("all");
  await reel
    .getByRole("combobox", { name: "Jump to card", exact: true })
    .selectOption("2");
  await expect(
    reel.getByRole("heading", { name: seed.cards[2].prompt, exact: true }),
  ).toBeVisible();
  await reel
    .getByRole("button", { name: "Previous card", exact: true })
    .click();
  await expect(
    reel.getByRole("heading", { name: seed.cards[1].prompt, exact: true }),
  ).toBeVisible();
  await reel.getByRole("button", { name: "Shuffle deck", exact: true }).click();
  await expect(reel.getByText(/Prompt 1 of 3/)).toBeVisible();
  await reel.getByRole("button", { name: "Random card", exact: true }).click();
  await reel
    .getByRole("button", { name: "Reset current session", exact: true })
    .click();
  await reel.getByRole("button", { name: "Cancel", exact: true }).click();
  await expect(
    reel.getByRole("group", { name: "Confirm session reset" }),
  ).toHaveCount(0);
  await reel
    .getByLabel("Low-energy mode: show illustrated answers", { exact: true })
    .check();
  await expect(answer).toBeVisible();
});

test("review filters keep jump, shuffle and print selection within the current round", async ({ page }, testInfo) => {
  await page.addInitScript(({ ids }) => {
    const now = Date.now();
    const review = (rating: string, dueAt: number) => ({ rating, at: now - 1000, dueAt, interval: 86400000, reviews: 1 });
    localStorage.setItem("wardhan-learning:v1", JSON.stringify({ version: 2, recall: {
      [ids[0]]: review("good", now + 86400000),
      [ids[1]]: review("again", now - 1000),
      [ids[2]]: review("hard", now + 86400000),
    } }));
  }, { ids: seed.cards.map((card) => card.id) });
  await page.goto(route);
  const reel = page.locator("#recap");
  await openDeckControls(page);
  const filter = reel.getByRole("combobox", { name: "Review cards", exact: true });
  const jump = reel.getByRole("combobox", { name: "Jump to card", exact: true });
  await expect.poll(() => jump.locator("option").evaluateAll((options) => options.map((o) => (o as HTMLOptionElement).value))).toEqual(["1"]);
  await filter.selectOption("missed");
  await expect.poll(() => jump.locator("option").evaluateAll((options) => options.map((o) => (o as HTMLOptionElement).value))).toEqual(["1", "2"]);
  await jump.selectOption("2");
  await expect(reel.getByRole("heading", { name: seed.cards[2].prompt, exact: true })).toBeVisible();
  await expect(reel.getByText("Prompt 2 of 2", { exact: true })).toBeVisible();
  await filter.selectOption("missed");
  await reel.getByRole("button", { name: "Shuffle deck", exact: true }).focus();
  await page.keyboard.press("Enter");
  expect((await jump.locator("option").evaluateAll((options) => options.map((o) => (o as HTMLOptionElement).value))).sort()).toEqual(["1", "2"]);
  const print = reel.getByRole("link", { name: "Print this review selection", exact: true });
  const selected = new URL((await print.getAttribute("href"))!, "https://example.test").searchParams.get("cards")!.split(",").sort();
  expect(selected).toEqual(["1", "2"]);
  const preview = await page.context().newPage();
  await preview.goto((await print.getAttribute("href"))!);
  await expect(preview.getByText(/^2 selected cards\./)).toBeVisible();
  await expect(preview.getByRole("heading", { name: seed.cards[0].prompt, exact: true })).toHaveCount(0);
  await expect(preview.getByRole("heading", { name: seed.cards[1].prompt, exact: true })).toBeVisible();
  await preview.close();
  const saved = await page.evaluate(() => JSON.parse(localStorage.getItem("wardhan-learning:v1")!));
  expect(Object.values(saved.recall).map((review) => (review as { reviews: number }).reviews)).toEqual([1, 1, 1]);
  expect(saved.examAttempts ?? []).toEqual([]);
  await filter.selectOption("new");
  await expect(reel.getByText(/^No cards match this review selection\./)).toBeVisible();
  await expect(jump).toBeDisabled();
  await expect(jump).toHaveValue("");
  await expect(print).toHaveCount(0);
  await expect(reel.getByRole("button", { name: "Random card", exact: true })).toBeDisabled();
  await expect(reel.getByLabel("Include this card in my custom print selection", { exact: true })).toBeDisabled();
  await page.setViewportSize({ width: 320, height: 844 });
  await expect(page.locator("body")).toHaveJSProperty("scrollWidth", 320);
  expect((await new AxeBuilder({ page }).include("#recap").analyze()).violations).toEqual([]);
  await page.screenshot({ path: testInfo.outputPath("empty-filter-320.png") });
  await reel.getByRole("button", { name: "Try all cards again", exact: true }).click();
  await expect(filter).toHaveValue("all");
  await expect.poll(() => jump.locator("option").evaluateAll((options) => options.map((o) => (o as HTMLOptionElement).value))).toEqual(["0", "1", "2"]);
  await expect(reel.getByText("Prompt 1 of 3", { exact: true })).toBeVisible();
});

test("adaptive mistakes change the next question and reload never double-counts a submitted attempt", async ({
  page,
}) => {
  await page.goto(route + "&mode=exam");
  await page
    .getByRole("button", { name: "Start adaptive round", exact: true })
    .click();
  const first = seed.questions.find((q) => q.type === "single")!;
  if (first.type !== "single") throw Error("fixture");
  await page
    .getByRole("radio", { name: first.options[1].text, exact: true })
    .check();
  await page
    .getByRole("button", { name: "Check Answer and Continue →", exact: true })
    .click();
  await expect(
    page.getByRole("heading", {
      name: "Targeted recall before another question",
      exact: true,
    }),
  ).toBeVisible();
  await page.reload();
  await expect(
    page.getByText("Response already saved for this round.", { exact: true }),
  ).toBeVisible();
  expect(
    await page.evaluate(
      () =>
        JSON.parse(localStorage.getItem("wardhan-learning:v1")!).examAttempts
          .length,
    ),
  ).toBe(1);
  await expect(
    page.getByRole("button", {
      name: "Check Answer and Continue →",
      exact: true,
    }),
  ).toHaveCount(0);
  await page
    .getByRole("button", { name: "Continue to the next question", exact: true })
    .click();
  const next = seed.questions.find((q) => q.id === first.variants?.[0])!;
  await expect(
    page.getByRole("group", { name: next.prompt, exact: true }),
  ).toBeVisible();
  await page.reload();
  await expect(
    page.getByRole("group", { name: next.prompt, exact: true }),
  ).toBeVisible();
});

test("delayed feedback conceals correctness until the examination review", async ({
  page,
}) => {
  await page.goto(route + "&mode=exam");
  await page
    .getByRole("combobox", { name: "Feedback", exact: true })
    .selectOption("delayed");
  await page
    .getByRole("button", { name: "Start adaptive round", exact: true })
    .click();
  const first = seed.questions.find((q) => q.type === "single")!;
  if (first.type !== "single") throw Error("fixture");
  await page
    .getByRole("radio", { name: first.options[1].text, exact: true })
    .check();
  await page
    .getByRole("button", { name: "Check Answer and Continue →", exact: true })
    .click();
  await expect(page.locator("[data-feedback]")).toHaveCount(0);
  await expect(page.getByText(/Saved history:/)).toHaveCount(0);
  await expect(
    page.getByRole("heading", {
      name: "Targeted recall before another question",
    }),
  ).toHaveCount(0);
  await page
    .getByRole("button", { name: "Finish and review", exact: true })
    .click();
  await expect(page.locator('[data-feedback="incorrect"]')).toBeVisible();
});

test("end-of-exam revision reveals the lesson visual and schedules the exact missed card without changing scores", async ({ page }, testInfo) => {
  await page.goto(route + "&mode=exam");
  await page.getByRole("combobox", { name: "Feedback", exact: true }).selectOption("delayed");
  await page.getByRole("button", { name: "Start adaptive round", exact: true }).click();
  const first = seed.questions.find((q) => q.type === "single")!;
  if (first.type !== "single") throw Error("fixture");
  await page.getByRole("radio", { name: first.options[1].text, exact: true }).check();
  await page.getByRole("button", { name: "Check Answer and Continue →", exact: true }).click();
  await expect(page.locator("[data-remediation-question]")).toHaveCount(0);
  await page.getByRole("button", { name: "Finish and review", exact: true }).click();

  const panel = page.locator("[data-remediation-question]");
  const answer = panel.locator('[id$="-answer"]');
  await expect(panel).toHaveAttribute("data-remediation-question", first.id);
  await expect(panel).toHaveAttribute("data-remediation-card", seed.cards[0].id);
  await expect(panel.getByRole("heading", { name: "Revisit this missed concept", exact: true })).toBeVisible();
  await expect(answer).toBeHidden();
  await expect(panel.locator("figure")).toHaveCount(0);
  const attempts = await page.evaluate(() => JSON.parse(localStorage.getItem("wardhan-learning:v1")!).examAttempts);
  await panel.getByRole("button", { name: "Reveal recall answer", exact: true }).focus();
  await page.keyboard.press("Enter");
  await expect(answer).toBeVisible();
  await expect(answer).toContainText(first.options[first.answer].text);
  await expect(answer).toContainText(first.mechanism);
  await expect(answer.locator("figure")).toContainText("0.168");
  await panel.getByRole("button", { name: "Hide recall answer", exact: true }).click();
  await expect(answer).toBeHidden();
  await expect(panel.locator("figure")).toHaveCount(0);
  await panel.getByRole("button", { name: "Reveal recall answer", exact: true }).click();
  await panel.getByRole("button", { name: "Review this card in 10 minutes", exact: true }).click();
  await expect(panel.getByRole("button", { name: "Review this card in 10 minutes", exact: true })).toBeDisabled();
  const before = await page.evaluate(() => JSON.parse(localStorage.getItem("wardhan-learning:v1")!));
  expect(before.examAttempts).toEqual(attempts);
  expect(before.recall[seed.cards[0].id].dueAt - before.recall[seed.cards[0].id].at).toBe(600000);
  expect(before.recall[seed.cards[0].id].reviews).toBe(1);
  expect(Object.keys(before.recall)).toEqual([seed.cards[0].id]);
  expect((await new AxeBuilder({ page }).include("[data-remediation-question]").analyze()).violations).toEqual([]);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1)).toBe(true);
  await page.screenshot({ path: testInfo.outputPath("illustrated-exam-revision.png") });
  await page.reload();
  await expect(panel.getByRole("heading", { name: "Revisit this missed concept", exact: true })).toBeVisible();
  await expect(answer).toBeHidden();
  await expect(panel.getByRole("button", { name: "Review this card in 10 minutes", exact: true })).toBeDisabled();
  const after = await page.evaluate(() => JSON.parse(localStorage.getItem("wardhan-learning:v1")!));
  expect(after.examAttempts).toEqual(attempts);
  expect(after.recall).toEqual(before.recall);
});

test("correct examination answers do not create missed-concept revision panels", async ({ page }) => {
  await page.goto(route + "&mode=exam");
  await page.getByRole("button", { name: "Start adaptive round", exact: true }).click();
  const first = seed.questions.find((q) => q.type === "single")!;
  if (first.type !== "single") throw Error("fixture");
  await page.getByRole("radio", { name: first.options[first.answer].text, exact: true }).check();
  await page.getByRole("button", { name: "Check Answer and Continue →", exact: true }).click();
  await page.getByRole("button", { name: "Finish and review", exact: true }).click();
  await expect(page.locator('[data-feedback="correct"]')).toBeVisible();
  await expect(page.locator("[data-remediation-question]")).toHaveCount(0);
});

test("the shared missed-concept review works across all ten released subject tracks", async ({ page }) => {
  for (const subject of adaptiveSubjects) {
    await page.goto(`/study/session?scope=${subject.id}&mode=exam`);
    await page.getByRole("combobox", { name: "Question format", exact: true }).selectOption("single");
    await page.getByRole("button", { name: "Start adaptive round", exact: true }).click();
    const prompt = await page.locator("fieldset legend").innerText();
    const item = modulesForStudy(subject.id).flatMap(module => module.questions.map(question => ({ module, question }))).find(item => item.question.prompt === prompt);
    if (!item || item.question.type !== "single") throw Error(subject.id + ": missing source fixture");
    const wrong = item.question.options[(item.question.answer + 1) % item.question.options.length];
    await page.getByRole("radio", { name: wrong.text, exact: true }).check();
    await page.getByRole("button", { name: "Check Answer and Continue →", exact: true }).click();
    await page.getByRole("button", { name: "Finish and review", exact: true }).click();
    const panel = page.locator("[data-remediation-question]");
    await expect(panel).toHaveAttribute("data-remediation-question", item.question.id);
    await expect(panel.locator("figure")).toHaveCount(0);
    await panel.getByRole("button", { name: "Reveal recall answer", exact: true }).click();
    await expect(panel).toContainText(item.question.options[item.question.answer].text);
    if (item.module.illustration) await expect(panel.locator("figure")).toBeVisible();
    else await expect(panel.getByText(/no reusable illustration registered/)).toBeVisible();
    await expect(page.getByRole("link", { name: "Full teaching and sources", exact: true })).toHaveAttribute("href", item.module.href);
  }
});

test("transfer errors reveal the correct recall card and schedule it without changing exam scores", async ({ page }, testInfo) => {
  await page.goto(route + "&mode=exam");
  await page.getByRole("button", { name: "Start adaptive round", exact: true }).click();
  const first = seed.questions.find((q) => q.type === "single")!;
  const transfer = seed.questions.find((q) => q.id === first.variants?.[0])!;
  if (first.type !== "single" || transfer.type !== "single") throw Error("fixture");
  await page.getByRole("radio", { name: first.options[first.answer].text, exact: true }).check();
  await page.getByRole("button", { name: "Check Answer and Continue →", exact: true }).click();
  await page.getByRole("button", { name: "Continue to the next question", exact: true }).click();
  await page.getByRole("radio", { name: transfer.options[1].text, exact: true }).check();
  await page.getByRole("button", { name: "Check Answer and Continue →", exact: true }).click();

  const panel = page.locator("[data-remediation-question]");
  await expect(panel).toHaveAttribute("data-remediation-question", transfer.id);
  await expect(panel).toHaveAttribute("data-remediation-card", seed.cards[1].id);
  await expect(panel).toContainText(transfer.prompt);
  await expect(panel).not.toContainText(seed.cards[0].prompt);
  const answer = panel.locator('[id$="-answer"]');
  await expect(answer).toBeHidden();
  await expect(panel.locator("figure")).toHaveCount(0);
  await panel.getByRole("button", { name: "Reveal recall answer", exact: true }).focus();
  await page.keyboard.press("Enter");
  await expect(answer).toBeVisible();
  await expect(answer).toContainText(transfer.options[transfer.answer].text);
  await expect(answer.locator("figure")).toContainText("0.168");
  await panel.getByRole("button", { name: "Hide recall answer", exact: true }).click();
  await expect(answer).toBeHidden();
  await panel.getByRole("button", { name: "Reveal recall answer", exact: true }).click();
  const attempts = await page.evaluate(() => JSON.parse(localStorage.getItem("wardhan-learning:v1")!).examAttempts);
  await panel.getByRole("button", { name: "Review this card in 10 minutes", exact: true }).click();
  await expect(panel.getByText("Card scheduled in this browser.", { exact: true })).toBeVisible();
  await expect(panel.getByRole("button", { name: "Review this card in 10 minutes", exact: true })).toBeDisabled();
  const saved = await page.evaluate(() => JSON.parse(localStorage.getItem("wardhan-learning:v1")!));
  expect(saved.recall[seed.cards[1].id].dueAt - saved.recall[seed.cards[1].id].at).toBe(600000);
  expect(saved.recall[seed.cards[1].id].reviews).toBe(1);
  expect(saved.recall[seed.cards[0].id]).toBeUndefined();
  expect(saved.examAttempts).toEqual(attempts);
  expect((await new AxeBuilder({ page }).include("[data-remediation-question]").analyze()).violations).toEqual([]);
  await page.screenshot({ path: testInfo.outputPath("targeted-recall.png") });
  await page.reload();
  await expect(panel).toHaveAttribute("data-remediation-card", seed.cards[1].id);
  await expect(answer).toBeHidden();
  await expect(panel.getByRole("button", { name: "Review this card in 10 minutes", exact: true })).toBeDisabled();
  expect(await page.evaluate(() => JSON.parse(localStorage.getItem("wardhan-learning:v1")!).examAttempts)).toEqual(attempts);
});

test("multiple-select diagnostic counts are real, separate and stable across reload", async ({
  page,
}) => {
  await page.goto("/study/session?scope=anatomy&mode=exam");
  await page
    .getByRole("combobox", { name: "Question format", exact: true })
    .selectOption("multiple");
  await page
    .getByRole("button", { name: "Start adaptive round", exact: true })
    .click();
  await page
    .getByRole("checkbox", {
      name: "Their right is on your left.",
      exact: true,
    })
    .check();
  await page
    .getByRole("button", { name: "Check Answer and Continue →", exact: true })
    .click();
  const saved = await page.evaluate(
    () => JSON.parse(localStorage.getItem("wardhan-learning:v1")!).examAttempts,
  );
  expect(saved).toHaveLength(1);
  expect(saved[0].correct).toBe(false);
  expect(saved[0].statements).toEqual({
    selectedCorrect: 1,
    omittedCorrect: 1,
    selectedIncorrect: 0,
    rejectedIncorrect: 1,
  });
  await page
    .getByRole("button", { name: "Performance dashboard", exact: true })
    .click();
  await expect(
    page.getByRole("heading", { name: "Your learning evidence", exact: true }),
  ).toBeVisible();
  await page.reload();
  expect(
    await page.evaluate(
      () =>
        JSON.parse(localStorage.getItem("wardhan-learning:v1")!).examAttempts,
    ),
  ).toEqual(saved);
});

test("timed rounds expire after reload using the original deadline", async ({
  page,
}) => {
  await page.clock.install();
  await page.goto(route + "&mode=exam");
  await page
    .getByRole("combobox", { name: "Time limit", exact: true })
    .selectOption("5");
  await page
    .getByRole("button", { name: "Start adaptive round", exact: true })
    .click();
  await page.reload();
  await page.clock.fastForward(301000);
  await expect(
    page.getByRole("heading", { name: "Time limit reached", exact: true }),
  ).toBeVisible();
});

test("downloaded PDFs have exactly one A4 landscape page per selected card for all ten subjects", async ({
  request,
}) => {
  test.setTimeout(120000);
  for (const subject of adaptiveSubjects) {
    const entry = modulesForStudy(subject.id, "integumentary")[0];
    const response = await request.get(
      `/api/study/flashcards?scope=${subject.id}&module=${entry.id}&cards=0,1`,
    );
    expect(
      response.status(),
      subject.id + ": " + (response.ok() ? "" : await response.text()),
    ).toBe(200);
    expect(response.headers()["content-type"]).toBe("application/pdf");
    const pdf = await PDFDocument.load(await response.body());
    expect(pdf.getPageCount()).toBe(2);
    for (const page of pdf.getPages()) {
      expect(page.getWidth()).toBeCloseTo(841.8898, 2);
      expect(page.getHeight()).toBeCloseTo(595.2756, 2);
    }
  }
  const invalid = await request.get("/api/study/flashcards?scope=private");
  expect(invalid.status()).toBe(422);
});

test("keyboard controls, image loading, mobile layout and accessibility", async ({
  page,
}) => {
  await page.goto(route);
  await page
    .getByRole("button", { name: "Reveal answer", exact: true })
    .focus();
  await page.keyboard.press("Enter");
  await expect(page.locator('#recap [id$="-answer"]')).toBeVisible();
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= window.innerWidth + 1,
    ),
  ).toBe(true);
  const errors = await new AxeBuilder({ page }).include("main").analyze();
  expect(
    errors.violations.filter((v) =>
      ["serious", "critical"].includes(v.impact ?? ""),
    ),
  ).toEqual([]);
  await page.goto("/study/session?scope=physiology&system=cardiovascular");
  await page.locator("#recap img").scrollIntoViewIfNeeded();
  await expect
    .poll(() =>
      page
        .locator("#recap img")
        .evaluateAll(
          (imgs) =>
            imgs.length > 0 &&
            imgs.every((img) => (img as HTMLImageElement).naturalWidth > 0),
        ),
    )
    .toBe(true);
});

test("custom print selection, confirmed reset and fullscreen have real outcomes", async ({
  page,
}) => {
  await page.goto(route);
  const reel = page.locator("#recap");
  await openDeckControls(page);
  await reel
    .getByRole("checkbox", {
      name: "Include this card in my custom print selection",
      exact: true,
    })
    .check();
  await reel
    .getByRole("combobox", { name: "Jump to card", exact: true })
    .selectOption("2");
  await reel
    .getByRole("checkbox", {
      name: "Include this card in my custom print selection",
      exact: true,
    })
    .check();
  await reel
    .getByRole("button", { name: "Reset current session", exact: true })
    .click();
  await reel
    .getByRole("button", { name: "Confirm restart", exact: true })
    .click();
  await expect(
    reel.getByRole("status").filter({ hasText: /Prompt 1 of 3/ }),
  ).toBeVisible();
  await reel
    .getByRole("button", { name: "Full-screen study", exact: true })
    .click();
  await expect
    .poll(
      async () =>
        (await page.evaluate(() => !!document.fullscreenElement)) ||
        (await reel
          .getByText(/Fullscreen (is unavailable|was unavailable)/)
          .isVisible()),
    )
    .toBe(true);
  if (await page.evaluate(() => !!document.fullscreenElement)) {
    await reel
      .getByRole("button", { name: "Full-screen study", exact: true })
      .click();
    await expect
      .poll(() => page.evaluate(() => !!document.fullscreenElement))
      .toBe(false);
  } else
    await expect(
      reel.getByText(/Fullscreen (is unavailable|was unavailable)/),
    ).toBeVisible();
  await reel
    .getByRole("link", { name: "Print my 2 selected cards", exact: true })
    .click();
  const downloadPromise = page.waitForEvent("download");
  await page
    .getByRole("button", { name: "Download foldable PDF", exact: true })
    .click();
  const download = await downloadPromise;
  const file = await download.path();
  expect(file).toBeTruthy();
  const pdf = await PDFDocument.load(await readFile(file!));
  expect(pdf.getPageCount()).toBe(2);
});

test("local flashcard reviews and examination records survive browser export and repeat import", async ({
  page,
  browser,
}) => {
  await page.goto(route);
  await page
    .getByRole("button", { name: "Reveal answer", exact: true })
    .click();
  await page.getByRole("button", { name: "Good", exact: true }).click();
  await page
    .getByRole("button", { name: "Adaptive examination", exact: true })
    .click();
  await page
    .getByRole("button", { name: "Start adaptive round", exact: true })
    .click();
  const first = seed.questions.find((q) => q.type === "single")!;
  if (first.type !== "single") throw Error("fixture");
  await page
    .getByRole("radio", { name: first.options[first.answer].text, exact: true })
    .check();
  await page
    .getByRole("button", { name: "Check Answer and Continue →", exact: true })
    .click();
  await page.goto("/study#progress-transfer");
  const promise = page.waitForEvent("download");
  await page
    .getByRole("button", {
      name: "Export progress and saved resources",
      exact: true,
    })
    .click();
  const download = await promise,
    file = (await download.path())!;
  const exported = JSON.parse(await readFile(file, "utf8"));
  expect(exported.progress.examAttempts).toHaveLength(1);
  expect(Object.keys(exported.progress.recall)).toHaveLength(1);
  const other = await browser.newContext();
  try {
    const fresh = await other.newPage();
    await fresh.goto(
      "http://127.0.0.1:" +
        new URL(page.url()).port +
        "/study#progress-transfer",
    );
    for (let i = 0; i < 2; i++) {
      await fresh.locator('input[type="file"]').setInputFiles(file);
      await fresh
        .getByRole("button", { name: "Merge imported progress", exact: true })
        .click();
    }
    const result = await fresh.evaluate(() =>
      JSON.parse(localStorage.getItem("wardhan-learning:v1")!),
    );
    expect(result.examAttempts).toEqual(exported.progress.examAttempts);
    expect(result.recall).toEqual(exported.progress.recall);
  } finally {
    await other.close();
  }
});

test("blocked browser storage leaves flashcards usable without pretending they were persisted", async ({
  page,
}) => {
  await page.addInitScript(() => {
    Storage.prototype.setItem = function () {
      throw new DOMException("Storage blocked", "SecurityError");
    };
  });
  await page.goto(route);
  await page
    .getByRole("button", { name: "Reveal answer", exact: true })
    .click();
  await page
    .getByRole("button", { name: "Again · 10 minutes", exact: true })
    .click();
  await expect(
    page.getByText(
      "Storage is unavailable: reviews last only for this open session.",
      { exact: false },
    ),
  ).toBeVisible();
  await expect(page.locator('#recap [id$="-answer"]')).toBeVisible();
});
