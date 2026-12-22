import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { subjectEvidenceScopes } from '../../src/lib/subject-evidence-catalog';
import type { ExamAttempt } from '../../src/lib/universal-learning-types';

test('cross-subject dashboard keeps empty subjects unclassified and supports enlarged mobile use',async({page},info)=>{
 await page.goto('/study#subject-strengths');
 const panel=page.locator('#subject-strengths');
 await expect(panel.locator('tbody tr')).toHaveCount(subjectEvidenceScopes.length);
 await expect(panel.getByRole('cell',{name:'Insufficient evidence',exact:true})).toHaveCount(subjectEvidenceScopes.length);
 await expect(panel.getByRole('cell',{name:'No evidence',exact:true})).toHaveCount(subjectEvidenceScopes.length);
 await expect(panel.getByText('No topic has sufficient independent evidence below 65% yet.',{exact:true})).toBeVisible();
 expect((await new AxeBuilder({page}).include('#subject-strengths').analyze()).violations).toEqual([]);
 await page.setViewportSize({width:320,height:900});await page.addStyleTag({content:'html {font-size:200% !important}'});
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBe(true);
 const table=panel.getByRole('region',{name:'Evidence across subjects',exact:true});
 await table.focus();await page.keyboard.press('ArrowRight');
 await expect.poll(()=>table.evaluate(element=>element.scrollLeft)).toBeGreaterThan(0);
 await page.keyboard.press('ArrowLeft');
 await expect.poll(()=>table.evaluate(element=>element.scrollLeft)).toBe(0);
 expect((await panel.locator('tbody th').first().boundingBox())!.width).toBeGreaterThan(100);
 await panel.screenshot({path:info.outputPath('cross-subject-empty-enlarged.png')});
});

test('cross-subject evidence distinguishes strengths, reinforcement and assisted answers without changing saved records',async({page},info)=>{
 const scopes=['immunology','genetics'].map(id=>subjectEvidenceScopes.find(s=>s.id===id)!);
 const topics=scopes.map(s=>s.topics.find(t=>t.questionIds.length>=2)!);
 const attempts:ExamAttempt[]=scopes.flatMap((s,si)=>Array.from({length:5},(_,i)=>{
  const q=s.questions.find(q=>q.id===topics[si].questionIds[i%2])!;
  return {id:s.id+'-'+i,at:Date.now()-(7-i)*86400000,subject:s.id,module:q.module,
   question:q.id,concept:q.concept,format:q.format,correct:si===0,assisted:false,response:0};
 }));
 attempts.push({...attempts[0],id:'assisted-response',at:Date.now(),assisted:true,correct:false});
 attempts.push({...attempts[0],id:'same-day-repeat',at:attempts[0].at+1000});
 await page.goto('/study');
 await page.evaluate(examAttempts=>{
  const progress=JSON.parse(localStorage.getItem('wardhan-learning:v1')!);
  progress.examAttempts=examAttempts;
  progress.drafts={'oral-innate-adaptive':'My original mechanism explanation'};
  progress.recall={'innate-adaptive:0':{rating:'good',at:1000,dueAt:86401000,interval:86400000,reviews:1}};
  progress.answers={'concept-genetic-testing':{attempts:2,correct:1,lastCorrect:true,streak:1,dueAt:86401000,firstCorrect:false,lastAt:1000,lastChoice:0,assisted:true}};
  localStorage.setItem('wardhan-learning:v1',JSON.stringify(progress));
 },attempts);
 const before=await page.evaluate(()=>JSON.parse(localStorage.getItem('wardhan-learning:v1')!));
 await page.reload();
 const panel=page.locator('#subject-strengths');
 const immune=panel.locator('[data-subject-evidence="immunology"]');
 const genetic=panel.locator('[data-subject-evidence="genetics"]');
 await expect(immune).toContainText('5 over 5 days');await expect(immune).toContainText('100%');
 await expect(genetic).toContainText('5 over 5 days');await expect(genetic.getByRole('cell',{name:'0%',exact:true})).toBeVisible();
 await expect(panel.getByRole('link',{name:topics[0].title,exact:true})).toHaveAttribute('href',topics[0].href);
 await expect(panel.getByRole('link',{name:topics[1].title,exact:true})).toHaveAttribute('href',topics[1].href);
 await panel.getByText('Evidence limits and authored assessment gaps',{exact:true}).click();
 await expect(panel).toContainText('Immunology: 1 assisted scored responses');
 expect((await new AxeBuilder({page}).include('#subject-strengths').analyze()).violations).toEqual([]);
 await panel.screenshot({path:info.outputPath('cross-subject-saved-evidence.png')});
 await panel.getByRole('link',{name:'Immunology',exact:true}).click();
 await expect(page.getByRole('heading',{name:'Your learning evidence',exact:true})).toBeVisible();
 await page.getByRole('link',{name:'Compare strengths and weaknesses across subjects',exact:true}).click();
 await expect(panel).toBeVisible();await page.reload();
 const after=await page.evaluate(()=>JSON.parse(localStorage.getItem('wardhan-learning:v1')!));
 for(const field of ['answers','recall','drafts','examAttempts'])expect(after[field]).toEqual(before[field]);
});
