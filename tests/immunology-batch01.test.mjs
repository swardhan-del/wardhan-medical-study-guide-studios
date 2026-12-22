import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { practiceItems, learningQuestionIds, learningLessonIds, learningDraftIds } from '../src/content/practice-registry.ts';
import { modulesForStudy, universalLearningModules } from '../src/lib/universal-learning-catalog.ts';
import { activitiesForScope } from '../src/lib/adaptive-catalog.ts';
import { emptyProgress, gradeAttempt } from '../src/lib/learning-core.ts';
import { readTransfer, mergeProgress } from '../src/lib/progress-transfer.ts';
import { scheduleRecall } from '../src/lib/recall-schedule.ts';
import { nearDuplicateQuestions } from '../scripts/question-similarity.mjs';
const read=p=>JSON.parse(readFileSync(p,'utf8'));
const baseline=read('tests/fixtures/immunology-batch01-preservation.json');
const lessons=read('src/content/library-lessons.json').lessons;
const hash=v=>createHash('sha256').update(JSON.stringify(v)).digest('hex');
const projection=q=>({prompt:q.prompt,answer:q.answer,options:q.options,checkpoint:q.checkpoint&&Object.fromEntries(Object.entries(q.checkpoint).filter(([k])=>k!=='metadata'))});
const ids=['innate-adaptive','immune-response-to-infection'];
const newIds=['concept-immune-response-to-infection','immunology-b01-barrier-functions','immunology-b01-sterile-damage','immunology-b01-recruitment-versus-killing','immunology-b01-neutralisation-opsonisation','immunology-b01-control-versus-injury'];

test('Batch 01 preserves every prior assessment key, option order, card prompt/key and protected lesson',()=>{
 assert.deepEqual(lessons.filter(l=>baseline.lessons.includes(l.id)).map(l=>l.id).sort(),[...baseline.lessons].sort());
 for(const [id,digest] of Object.entries(baseline.questions)) assert.equal(hash(projection(practiceItems.find(q=>q.id===id))),digest,id);
 const cards=new Map(universalLearningModules.flatMap(m=>m.cards.map(c=>[c.id,c])));
 for(const [id,digest] of Object.entries(baseline.cards)){const c=cards.get(id);assert(c,id);assert.equal(hash({prompt:c.prompt,answer:c.answer}),digest,id);}
 for(const [id,digest] of Object.entries(baseline.protectedLessons))assert.equal(hash(lessons.find(l=>l.id===id)),digest,id);
 assert.equal(hash(readFileSync('src/content/first-study-sessions.ts','utf8')),baseline.firstSessionSha256);
 assert.equal(hash(readFileSync('src/content/lesson-quality-legacy.json','utf8')),baseline.legacySha256);
 assert.deepEqual(practiceItems.filter(q=>!Object.hasOwn(baseline.questions,q.id) && !q.id.startsWith('pilot-') && !lessons.some(l=>l.updatedAt==='2026-12-19' && q.id==='concept-'+l.id)).map(q=>q.id).sort(),newIds.sort());
});
test('six new assessments use Immunology taxonomy and never enter Medical Genetics adaptive practice',()=>{
 const immune=activitiesForScope('immunology').flatMap(a=>a.questionIds),genetics=activitiesForScope('genetics').flatMap(a=>a.questionIds);
 for(const id of newIds){assert(immune.includes(id),id);assert(!genetics.includes(id),id);const q=practiceItems.find(q=>q.id===id);assert(q.options.every(o=>o.explanation.length>=20));assert(q.options[q.answer]);}
 const taxonomy=read('src/content/library-taxonomy.json');
 for(const id of ids){assert(taxonomy.nodes.some(n=>n.subject==='immunology'&&n.resources.includes(id)));assert(!taxonomy.nodes.some(n=>n.subject==='genetics'&&n.resources.includes(id)));}
 assert(!nearDuplicateQuestions(practiceItems).some(pair=>pair.ids.some(id=>newIds.includes(id))), 'Review new prompt-similarity candidates');
});
test('new native lesson joins shared recall, print and adaptive engines with pending review boundaries',()=>{
 const parts=read('src/content/printable-guides.json').parts,groups=read('src/content/study-collections.json').groups;
 for(const id of ids){
  assert(parts.find(p=>p.id==='study-immunology').lessonIds.includes(id));assert(groups.find(g=>g.id==='study-immunology').lessonIds.includes(id));
  const learningModule=modulesForStudy('immunology').find(m=>m.href==='/library/'+id);assert(learningModule);assert.equal(learningModule.cards.length,id==='innate-adaptive'?5:4);
  assert.deepEqual(learningModule.cards.map(c=>c.id),Array.from({length:id==='innate-adaptive'?5:4},(_,i)=>id+':'+i));
  for(const question of practiceItems.filter(q=>q.topic===id))assert(learningModule.questions.some(q=>q.id===question.id));
  assert(learningModule.questions.every(q=>newIds.includes(q.id)||Object.hasOwn(baseline.questions,q.id)));
  assert.equal(learningModule.boundary.academicYear,null);assert.equal(learningModule.boundary.semester,null);
  const q=read('src/content/lesson-quality.json').records.find(q=>q.lessonId===id);assert.equal(q.contentStatus,'draft');assert.equal(q.indexStatus,'noindex-pending-review');assert.deepEqual(q.reviewEvidenceIds,[]);
 }
 assert(!modulesForStudy('genetics').some(m=>ids.includes(m.id)));
});
test('a previous progress export survives import, repeat merge and a new Immunology answer',()=>{
 const previous=emptyProgress();previous.lessons=['innate-adaptive','genetic-testing'];previous.answers['concept-innate-adaptive']=gradeAttempt(undefined,false,1000,0);previous.answers['concept-genetic-testing']=gradeAttempt(undefined,true,2000,0);previous.drafts['oral-innate-adaptive']='My existing explanation';previous.recall={'innate-adaptive:0':scheduleRecall(undefined,'good',1000),'innate-adaptive:1':scheduleRecall(undefined,'again',1000)};
 const exported=JSON.stringify({format:'wardhan-study-export',version:1,progress:previous,saved:['innate-adaptive','genetic-testing']});
 const imported=readTransfer(exported,learningLessonIds,learningQuestionIds,learningDraftIds,read('src/content/public-catalog.json').records.map(r=>r.id));
 assert.deepEqual(imported.progress,previous);assert.deepEqual(imported.saved,['innate-adaptive','genetic-testing']);
 const current=structuredClone(imported.progress);current.answers[newIds[0]]=gradeAttempt(undefined,true,3000,1);
 const merged=mergeProgress(current,imported.progress);assert.deepEqual(merged.answers['concept-innate-adaptive'],previous.answers['concept-innate-adaptive']);assert.deepEqual(merged.recall,previous.recall);assert.equal(merged.answers[newIds[0]].lastChoice,1);assert.deepEqual(mergeProgress(merged,imported.progress),merged);
});
