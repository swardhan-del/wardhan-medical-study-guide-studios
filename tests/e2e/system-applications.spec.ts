import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { adaptiveSubjects, systemStudySelection } from "../../src/lib/system-study";
import { anatomySystems } from "../../src/content/anatomy-systems";
import { systemApplications, applicationId, applicationHref, applicationCheckpoints } from "../../src/content/system-applications";
import { showAllPractice } from "./helpers/practice-view";

test("every subject/system route renders real teaching, a visible visual, sources and checkpoints", async ({ page }) => {
  test.setTimeout(240_000);
  const errors: string[] = [];
  page.on("pageerror", error => errors.push(error.message));
  for (const subject of adaptiveSubjects) for (const system of anatomySystems) {
    const selected = systemStudySelection(subject.id,system.id)!;
    await page.goto(`/study/adaptive?scope=${subject.id}&system=${system.id}#system-teaching`);
    const teaching = page.locator("[data-system-teaching]");
    await expect(teaching).toHaveAttribute("data-system-teaching",subject.id + ":" + system.id);
    await expect(teaching.locator("[data-system-coverage]")).toHaveAttribute("data-system-coverage",selected.coverage);
    await expect(page.locator("main h1")).toHaveCount(1);
    expect(await teaching.locator("figure:visible").count(),subject.id + "/" + system.id).toBeGreaterThan(0);
    await expect(teaching.locator(".practice-question:visible").first()).toBeVisible();
    if (selected.application) {
      const lessonModule = teaching.locator("[data-system-application]");
      await expect(lessonModule).toHaveAttribute("data-system-application",applicationId(selected.application));
      await expect(lessonModule).toContainText(selected.application.context);
      const experiment = lessonModule.locator("[data-experiment-condition]");
      await experiment.getByRole("button", {name:selected.application.visual.change,exact:true}).click();
      await expect(experiment).toHaveAttribute("data-experiment-condition","changed");
      await expect(lessonModule.locator(".practice-question")).toHaveCount(3);
      await expect(lessonModule.getByRole("heading",{name:"Sources and model scope",exact:true})).toBeVisible();
    } else await expect(teaching.locator("[data-native-system-teaching]")).toBeVisible();
    expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),subject.id+"/"+system.id).toBe(true);
  }
  expect(errors).toEqual([]);
});

test("each applied subject supports a checked answer, transfer and self-review through the existing sequence", async ({ page }) => {
  const subjects = [...new Set(systemApplications.map(seed=>seed.subject))];
  for (const subject of subjects) {
    const seed = systemApplications.find(seed=>seed.subject===subject)!;
    const id = applicationId(seed);
    const checkpoints = applicationCheckpoints(seed);
    await page.goto(applicationHref(seed)+"#"+id+"-practice");
    const lessonModule = page.locator("[data-system-application]");
    for (const question of checkpoints.slice(0,2)) {
      if (question.type!=="single" && question.type!=="boolean") throw new Error("Expected an objective case question");
      const panel=lessonModule.locator("#question-"+question.id);
      await expect(panel).toBeVisible();
      await panel.getByRole("radio",{name:question.options[question.answer].text,exact:true}).check();
      await panel.getByRole("button",{name:"Check Answer and Continue →",exact:true}).click();
      await expect(panel.locator('[data-feedback="correct"]')).toBeVisible();
    }
    const reflection=lessonModule.locator("#question-"+checkpoints[2].id);
    await reflection.getByRole("textbox",{name:"Your explanation",exact:true}).fill("I distinguish the measured mechanism, its controlled change and what the experiment cannot establish.");
    await reflection.getByRole("button",{name:"Check Answer and Continue →",exact:true}).click();
    await expect(reflection.locator('[data-feedback="self-review"]')).toBeVisible();
    const saved=await page.evaluate(ids=>{const p=JSON.parse(localStorage.getItem("wardhan-learning:v1")!);return {objective:ids.slice(0,2).map(id=>p.answers[id]),reflectionAnswer:p.answers[ids[2]],reflection:p.checkpoints[ids[2]]};},checkpoints.map(q=>q.id));
    expect(saved.objective.every(answer=>answer.firstCorrect===true)).toBe(true);
    expect(saved.reflectionAnswer).toBeUndefined();
    expect(saved.reflection.response).toBeNull();
    await expect(lessonModule).not.toContainText("100% mastery");
  }
});

test("a wrong system answer survives a correction, source review and the homepage resume route", async ({ page }) => {
  const seed=systemApplications.find(seed=>seed.subject==="biochemistry" && seed.system==="urinary")!;
  const id=applicationId(seed), question=applicationCheckpoints(seed)[0];
  if (question.type!=="single") throw new Error("Expected a single-choice application");
  await page.goto(applicationHref(seed)+"#"+id+"-practice");
  const panel=page.locator("#question-"+question.id);
  await panel.getByRole("radio",{name:question.options[1].text,exact:true}).check();
  await panel.getByRole("button",{name:"Check Answer and Continue →",exact:true}).click();
  await expect(panel.locator('[data-feedback="incorrect"]')).toBeVisible();
  await expect(page.locator('[data-adaptive-activity="'+seed.lesson+'"]')).toContainText("Revisit a prerequisite");
  await expect(page.locator('[data-adaptive-activity="'+id+'"]')).toContainText("Review a gap");
  await showAllPractice(page);
  await panel.getByRole("button",{name:"Try without feedback",exact:true}).click();
  await panel.getByRole("radio",{name:question.options[0].text,exact:true}).check();
  await panel.getByRole("button",{name:"Check Answer and Continue →",exact:true}).click();
  const history=await page.evaluate(id=>JSON.parse(localStorage.getItem("wardhan-learning:v1")!).answers[id],question.id);
  expect(history.firstCorrect).toBe(false);
  expect(history.lastCorrect).toBe(true);
  expect(history.assisted).toBe(true);
  expect(history.streak).toBe(0);
  await page.goto("/");
  await expect(page.getByRole("link",{name:"Resume lesson",exact:true})).toHaveAttribute("href",applicationHref(seed)+"#"+id+"-practice");
  await page.getByRole("link",{name:"Resume lesson",exact:true}).click();
  await expect(page.locator("[data-system-application]")).toHaveAttribute("data-system-application",id);
  expect(await page.evaluate(id=>JSON.parse(localStorage.getItem("wardhan-learning:v1")!).answers[id],question.id)).toEqual(history);
});

test("applied scientific models remain readable without scripts and at narrow enlarged text", async ({ browser, page }) => {
  await page.setViewportSize({width:320,height:900});
  for (const seed of [
    systemApplications.find(seed=>seed.subject==="biostatistics" && seed.system==="cardiovascular")!,
    systemApplications.find(seed=>seed.subject==="cell-biology" && seed.system==="urinary")!,
  ]) {
    await page.goto(applicationHref(seed));
    await page.addStyleTag({content:"html { font-size: 200% !important; }"});
    await expect(page.locator("[data-system-application]")).toBeVisible();
    expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBe(true);
    await page.getByText("Read both model conditions as a table",{exact:true}).click();
    const table = page.getByRole("region",{name:"Complete model comparison table",exact:true});
    await expect(table).toBeVisible();
    expect(await table.evaluate(element=>element.scrollWidth > element.clientWidth)).toBe(true);
    const axe=await new AxeBuilder({page}).include("main").analyze();
    expect(axe.violations).toEqual([]);
    await page.locator("[data-system-application] figure").first().evaluate(element=>element.scrollIntoView({block:"start"}));
    await page.screenshot({path:test.info().outputPath(seed.subject+"-enlarged.png")});
  }
  const context=await browser.newContext({javaScriptEnabled:false});
  try {
    const noScript=await context.newPage();
    const seed=systemApplications.find(seed=>seed.subject==="biophysics" && seed.system==="reproductive")!;
    await noScript.goto("http://127.0.0.1:3101"+applicationHref(seed));
    await expect(noScript.locator("[data-system-application]")).toContainText(seed.context);
    await noScript.getByText("Read both model conditions as a table",{exact:true}).click();
    await expect(noScript.getByRole("table")).toContainText("12");
    expect(await noScript.content()).toContain(seed.reflection[1]);
    await noScript.getByLabel("Subject",{exact:true}).selectOption("cell-biology");
    await noScript.getByLabel("Body system",{exact:true}).selectOption("skeletal");
    await noScript.getByRole("button",{name:"Choose study route",exact:true}).click();
    await expect(noScript.locator("[data-system-application]")).toHaveAttribute("data-system-application","applied-cell-biology-skeletal");
  } finally {await context.close();}
});
