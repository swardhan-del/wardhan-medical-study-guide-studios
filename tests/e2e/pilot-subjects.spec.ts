import {showAllPractice} from "./helpers/practice-view";
import {test,expect} from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import {modulesForStudy} from '../../src/lib/universal-learning-catalog';
import {courseForSubject} from '../../src/lib/course-objectives';
import questions from '../../src/content/typed-checkpoints.json';
import portable from '../../src/content/pilot-portable-questions.json';
import lessons from '../../src/content/library-lessons.json';
import {PDFDocument} from 'pdf-lib';
import {readFile} from 'node:fs/promises';

for (const subject of ['immunology','genetics']) {
 test(`${subject}: every topic opens the existing deck directly and restores its scope`,async({page})=>{
  const course=courseForSubject(subject)!;
  await page.goto(`/study/session?scope=${subject}`);
  const picker=page.getByRole('combobox',{name:'Curriculum topic',exact:true});
  await expect(picker.locator('option')).toHaveCount(course.topics.length+1);
  for(const topic of course.topics){
   await picker.selectOption(topic.id);
   const first=modulesForStudy(subject).find(m=>m.id===topic.lessonIds[0])!;
   await expect(page.getByRole('heading',{name:first.title,exact:true})).toBeVisible();
   await expect(page.locator('#recap [id$="-answer"]')).toBeHidden();
   await expect(page).toHaveURL(new RegExp('topic='+topic.id));
  }
  await page.reload();await expect(picker).toHaveValue(course.topics.at(-1)!.id);
  expect((await new AxeBuilder({page}).include('main').analyze()).violations).toEqual([]);
 });
 test(`${subject}: public landing starts learning without a directory detour`,async({page})=>{
  await page.goto('/subjects/'+subject);
  await expect(page.getByRole('heading',{name:/topics and objective coverage/})).toBeVisible();
  await page.getByRole('link',{name:/^Start .* flashcards$/}).click();
  await expect(page).toHaveURL(new RegExp('/study/session\\?scope='+subject+'&topic='+subject+'-01'));
  await expect(page.locator('#recap').getByRole('button',{name:'Reveal answer',exact:true})).toBeVisible();
 });
}
for(const id of portable){
 const definition=questions.find(q=>q.id===id)!;
 const lesson=lessons.lessons.find(l=>l.id===definition.metadata.lesson)!;
 test(`${definition.metadata.lesson}: new illustrated lesson, keyed statements and persistent feedback`,async({page},info)=>{
  await page.goto('/library/'+lesson.id);
  await expect(page.getByRole('heading',{name:lesson.title,level:1,exact:true})).toBeVisible();
  await expect(page.locator(`[data-lesson-visuals="${lesson.id}"] figure`)).toBeVisible();
  await showAllPractice(page);
  const q=page.locator('#question-'+id);
  await expect(q).toHaveCount(1);
  for(const answer of ('answers' in definition ? definition.answers : []) ?? [])
   await q.getByRole('checkbox',{name:definition.options![answer].text,exact:true}).check();
  await q.getByRole('button',{name:'Check Answer and Continue →',exact:true}).click();
  await expect(q.locator('[data-feedback="correct"]')).toBeVisible();
  await page.reload();await showAllPractice(page);await expect(q.locator('[data-feedback="correct"]')).toBeVisible();
  await page.setViewportSize({width:320,height:900});
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBe(true);
  if(['flow-cytometry-gating-denominators','immunoassay-design-and-controls'].includes(lesson.id))
    await page.locator('figure').filter({has:page.locator('svg')}).first().screenshot({path:info.outputPath(lesson.id+'.png')});
 });
}
test('new illustrated flashcard reveals, schedules, conceals on reload and prints one page per card',async({page})=>{
 const m=modulesForStudy('immunology').find(m=>m.id==='flow-cytometry-gating-denominators')!;
 await page.goto('/study/session?scope=immunology&module='+m.id+'&topic=immunology-14');
 const reel=page.locator('#recap'),answer=reel.locator('[id$="-answer"]');
 await expect(answer).toBeHidden();await reel.getByRole('button',{name:'Reveal answer',exact:true}).click();
 await expect(answer).toContainText(m.cards[0].answer);
 await reel.getByRole('button',{name:'Again · 10 minutes',exact:true}).click();
 const state=await page.evaluate(()=>JSON.parse(localStorage.getItem('wardhan-learning:v1')!));expect(state.recall[m.cards[0].id].rating).toBe('again');
 await page.reload();await expect(answer).toBeHidden();
 const controls=reel.locator('[data-deck-controls]');await controls.locator('summary').click();
 // The existing generator exports the chosen deck; page geometry and count are checked.
 await reel.getByRole('link',{name:'Print this complete foldable deck / download PDF',exact:true}).click();
 const wait=page.waitForEvent('download');
 await page.getByRole('button',{name:'Download foldable PDF',exact:true}).click();
 const download=await wait;
 const pdf=await PDFDocument.load(await readFile((await download.path())!));
 expect(pdf.getPageCount()).toBe(m.cards.length);
 for(const sheet of pdf.getPages()) {
  expect(sheet.getWidth()).toBeCloseTo(841.8898,2);
  expect(sheet.getHeight()).toBeCloseTo(595.2756,2);
 }

});
test('objective-scoped examination saves an actual multiple-select response without double counting',async({page})=>{
 await page.goto('/study/session?scope=immunology&topic=immunology-14&mode=exam');
 await page.getByRole('combobox',{name:'Question format',exact:true}).selectOption('multiple');
 await page.getByRole('button',{name:'Start adaptive round',exact:true}).click();
 const q=questions.find(q=>q.id==='pilot-flow-cytometry-gating-denominators-statements')!;
 const group=page.getByRole('group',{name:q.prompt,exact:true});
 for(const a of ('answers' in q ? q.answers : [])??[])await group.getByRole('checkbox',{name:q.options![a].text,exact:true}).check();
 await page.getByRole('button',{name:'Check Answer and Continue →',exact:true}).click();
 const count=()=>page.evaluate(()=>JSON.parse(localStorage.getItem('wardhan-learning:v1')!).examAttempts.length);
 await expect.poll(count).toBe(1);await page.reload();await expect.poll(count).toBe(1);
 await page.getByRole('button',{name:'Performance dashboard',exact:true}).click();
 await expect(page.getByText('The official examination-objective denominator is unverified.',{exact:false})).toBeVisible();
});
