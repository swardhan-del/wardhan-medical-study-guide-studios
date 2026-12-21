import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import lessons from '../../src/content/library-lessons.json';
import studio from '../../src/content/study-questions.json';
import { showAllPractice } from './helpers/practice-view';
const ids=['innate-adaptive','immune-response-to-infection'];
for(const id of ids){
 test(`${id}: accessible comparison, oral prompts, keyboard answers and saved feedback`,async({page},info)=>{
  const lesson=lessons.lessons.find(l=>l.id===id)!;
  await page.goto('/library/'+id);
  await expect(page.getByRole('heading',{name:lesson.title,exact:true})).toBeVisible();
  await expect(page.locator('.lesson-preparation')).toContainText(lesson.objectives![0]);
  await expect(page.locator('.concept-heading > .eyebrow')).toContainText('Immunology ·');
  await expect(page.locator('.lesson-preparation')).not.toContainText('Subject vocabulary reminder');
  const visual=page.locator(`[data-lesson-visuals="${id}"] figure`).last();
  await expect(visual).toContainText('Observe and explain');
  const description=visual.getByText('Read a text description',{exact:true});await description.focus();await description.press('Enter');
  await expect(visual.locator('.visual-description p')).toBeVisible();
  await expect(page.locator('#oral-recall-title').locator('..')).toContainText(lesson.oralExamination![0].prompt);
  await showAllPractice(page);
  const items=studio.questions.filter(q=>q.topic===id);
  for(const item of items){
   const q=page.locator('#question-'+item.id);
   for(let index=0;index<item.options.length;index++){
    const radio=q.getByRole('radio',{name:item.options[index].text,exact:true});await radio.focus();await radio.press('Space');
    const submit=q.getByRole('button',{name:/^Check (?:answer|Answer and Continue →)$/});await submit.focus();await submit.press('Enter');
    await expect(q).toContainText(item.options[index].explanation);
    if(index<item.options.length-1)await q.getByRole('button',{name:'Try without feedback',exact:true}).click();
   }
  }
  await page.reload();await showAllPractice(page);
  for(const item of items)await expect(page.locator('#question-'+item.id).getByRole('radio',{name:item.options.at(-1)!.text,exact:true})).toBeChecked();
  expect((await new AxeBuilder({page}).include('main').analyze()).violations).toEqual([]);
  await page.screenshot({path:info.outputPath(id+'.png'),fullPage:true});
  await page.setViewportSize({width:320,height:900});await page.addStyleTag({content:'html {font-size:200% !important}'});
  expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(321);
  await expect(visual.locator('.visual-comparison-mobile')).toBeVisible();
 });
}
test('Immunology catalog, adaptive practice, recall and printable revision include the new lesson',async({page},info)=>{
 await page.goto('/subjects/immunology');const lessonCard=page.locator('.resource-card').filter({has:page.locator('a[href="/library/immune-response-to-infection"]')});
 await expect(lessonCard).toHaveCount(1);await lessonCard.getByRole('link',{name:'Read lesson',exact:true}).click();await expect(page).toHaveURL(/\/library\/immune-response-to-infection$/);
 await page.goto('/library?subject=immunology&q=matching%20immune%20mechanisms');await expect(page.locator('a[href="/library/immune-response-to-infection"]').first()).toBeVisible();
 await page.goto('/library?subject=genetics&q=matching%20immune%20mechanisms');await expect(page.locator('a[href="/library/immune-response-to-infection"]')).toHaveCount(0);
 await page.goto('/study/adaptive?scope=immunology');await page.getByText('All available activities in this selection',{exact:false}).click();await expect(page.locator('a[href="/library/immune-response-to-infection"]').first()).toBeVisible();
 await page.goto('/study/adaptive?scope=genetics');await expect(page.locator('a[href="/library/immune-response-to-infection"]')).toHaveCount(0);
 await page.goto('/study/session?scope=immunology&module=immune-response-to-infection&card=immune-response-to-infection%3A0');const recap=page.locator('#recap');await expect(recap.getByRole('heading',{name:lessons.lessons.find(l=>l.id===ids[1])!.question.prompt,exact:true})).toBeVisible();await recap.getByRole('button',{name:'Reveal answer',exact:true}).click();await expect(recap).toContainText('Th1-type CD4 help');
 await page.goto('/study/genetics/revision#study-immunology');const revision=page.locator('.revision-lesson').filter({has:page.getByRole('heading',{name:lessons.lessons.find(l=>l.id===ids[1])!.title,exact:true})});await expect(revision).toContainText('Worked comparison: two fictional pathogen locations');await expect(revision).toContainText('Summary Checklist');await expect(revision).toContainText(studio.questions.find(q=>q.id==='immunology-b01-control-versus-injury')!.prompt);
 await page.emulateMedia({media:'print'});await page.screenshot({path:info.outputPath('immunology-print.png'),fullPage:true});
});
test('previous saved answer, recall schedule and oral draft survive new practice and export/import',async({page})=>{
 await page.addInitScript(()=>{if(localStorage.getItem('wardhan-learning:v1'))return;localStorage.setItem('wardhan-learning:v1',JSON.stringify({version:2,lessons:['innate-adaptive'],answers:{'concept-innate-adaptive':{attempts:2,correct:1,lastCorrect:true,streak:1,dueAt:2000000000000,firstCorrect:false,lastAt:1000,lastChoice:1,assisted:true}},recall:{'innate-adaptive:0':{rating:'good',at:1000,dueAt:86401000,interval:86400000,streak:1,reviews:1}},drafts:{'oral-innate-adaptive':'My original mechanism explanation'},visits:[],quizzes:2,shares:0,oral:[],plan:null,resume:null,journey:{},checkpoints:{},practicals:{}}));});
 await page.goto('/library/innate-adaptive');await showAllPractice(page);const before=await page.evaluate(()=>JSON.parse(localStorage.getItem('wardhan-learning:v1')!));await expect(page.locator('#question-concept-innate-adaptive').getByRole('radio',{name:'Dendritic cell',exact:true})).toBeChecked();
 const item=studio.questions.find(q=>q.id==='immunology-b01-sterile-damage')!;const q=page.locator('#question-'+item.id);await q.getByRole('radio',{name:item.options[item.answer].text,exact:true}).check();await q.getByRole('button',{name:/^Check (?:answer|Answer and Continue →)$/}).click();await page.reload();
 const after=await page.evaluate(()=>JSON.parse(localStorage.getItem('wardhan-learning:v1')!));expect(after.answers['concept-innate-adaptive']).toEqual(before.answers['concept-innate-adaptive']);expect(after.recall).toEqual(before.recall);expect(after.drafts['oral-innate-adaptive']).toBe(before.drafts['oral-innate-adaptive']);
 await page.goto('/study');const download=page.waitForEvent('download');await page.getByRole('button',{name:/Export progress/i}).click();const file=await download;await page.getByLabel('Import a progress file').setInputFiles((await file.path())!);await expect(page.getByRole('heading',{name:'Review before importing',exact:true})).toBeVisible();await page.getByRole('button',{name:'Merge imported progress',exact:true}).click();await expect(page.getByRole('status').filter({hasText:'Import applied'})).toBeVisible();const merged=await page.evaluate(()=>JSON.parse(localStorage.getItem('wardhan-learning:v1')!));expect(merged.answers['concept-innate-adaptive']).toEqual(before.answers['concept-innate-adaptive']);expect(merged.recall).toEqual(before.recall);
});
