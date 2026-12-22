import test from 'node:test';
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import {courseCoverage,courseForSubject,topicEvidence,courseTopicHref} from '../src/lib/course-objectives.ts';
import {modulesForStudy,universalLearningModules} from '../src/lib/universal-learning-catalog.ts';
import {practiceItems} from '../src/content/practice-registry.ts';
import {evaluateCheckpoint} from '../src/lib/conceptual-checkpoint.ts';
import {readFileSync} from 'node:fs';
const read = f=>JSON.parse(readFileSync(f,'utf8'));
const hash = v=>createHash('sha256').update(JSON.stringify(v)).digest('hex');

test('all 17 genetics topics and separate Immunology sequence expose honest objective coverage',()=>{
 assert.equal(courseForSubject('genetics').topics.length,17);
 assert.equal(courseForSubject('immunology').topics.length,15);
 for(const subject of ['genetics','immunology']){
  const modules=modulesForStudy(subject), coverage=courseCoverage(subject,modules);
  assert.equal(coverage.officialObjectiveDenominator,null);
  assert(coverage.assessedCount>0);assert(coverage.assessedCount<coverage.objectiveCount);
  const ids=new Set();
  for(const t of coverage.topics){assert(!ids.has(t.id));ids.add(t.id);assert.equal(t.coverage,'partial');assert(t.remaining.length);
   assert(modules.some(m=>t.lessonIds.includes(m.id)),t.id);
   for(const o of t.objectives)for(const id of o.questionIds)assert(practiceItems.some(q=>q.id===id),id);
  }
 }
 assert.equal(courseCoverage('unsupported',[]),null);
 assert.match(courseTopicHref('genetics','genetics-17','exam'),/topic=genetics-17&mode=exam/);
});
test('topic evidence deduplicates attempt IDs and requires delayed, distinct unassisted checks',()=>{
 const base={at:1000,question:'q1',correct:true,assisted:false};
 const a={...base,id:'a'};
 assert.equal(topicEvidence(['q1'],[a,a]).count,1);
 assert.equal(topicEvidence(['q1'],[{...a,assisted:true}]).label,'Insufficient evidence');
 const rows=[0,1,2,3,4].map((d,i)=>({...base,id:'d'+i,question:i%2?'q2':'q1',at:1000+d*86400000}));
 assert.equal(topicEvidence(['q1','q2'],rows).label,'Advanced mastery range');
 assert.equal(topicEvidence(['q1','q2'],rows).confirmedMastery,false);
 assert.equal(topicEvidence(['q1'],rows.map(a=>({...a,question:'q1',at:1000}))).count,1);
});
test('new pilot questions are portable, exactly keyed, and do not cross Genetics/Immunology scopes',()=>{
 const ids=read('src/content/pilot-portable-questions.json');assert.equal(ids.length,19);
 const immune=new Set(modulesForStudy('immunology').flatMap(m=>m.questions.map(q=>q.id)));
 const genetic=new Set(modulesForStudy('genetics').flatMap(m=>m.questions.map(q=>q.id)));
 for(const id of ids){const q=practiceItems.find(q=>q.id===id).checkpoint;assert(q);assert.equal(q.type,'multiple');
  assert.equal(evaluateCheckpoint(q,q.answers).outcome,'correct');
  assert.equal(evaluateCheckpoint(q,[q.answers[0]]).outcome,'incorrect');
  assert.equal(immune.has(id)!==genetic.has(id),true,id);
  assert(q.options.every(o=>o.explanation.length>15));
 }
});
test('the exact previous pilot retains teaching, question identities and flashcard answers',()=>{
 const baseline=read('tests/fixtures/pilot-20261219-preservation.json');
 const current=read('src/content/library-lessons.json');
 for(const [id,digest] of Object.entries(baseline.lessons))assert.equal(hash(current.lessons.find(l=>l.id===id)),digest,id);
 for(const [id,digest] of Object.entries(baseline.typed))assert.equal(hash(read('src/content/typed-checkpoints.json').find(q=>q.id===id)),digest,id);
 assert.equal(current.lessons.length-Object.keys(baseline.lessons).length,19);
 for(const m of universalLearningModules.filter(m=>current.lessons.some(l=>l.updatedAt==='2026-12-19' && l.id===m.id)))
  assert.equal(new Set(m.cards.map(c=>c.id)).size,m.cards.length);

});
test('private reconciler pairs only the documented format and never auto-imports canonical IDs',()=>{
 const code=`import importlib.util\ns=importlib.util.spec_from_file_location('r','scripts/reconcile-question-bank.py');m=importlib.util.module_from_spec(s);s.loader.exec_module(m)\na=m.extract(['10. Immune organisation','Question 1. Why recognise a pattern?','Explanation. It supports detection.','26. Genetic testing','Question 1. What is observed?','Explanation. A sequence.'])\nassert [q['subject'] for q in a]==['immunology','genetics']\ng=m.reconcile(a,[{'id':'existing','prompt':'Why recognise a pattern?'}],[])\nassert a[0]['exactCanonicalPromptCandidates']==['existing']\nassert a[0]['canonicalQuestionId'] is None\nassert not g\ntry: m.extract(['10. Immune organisation','Question 1. Missing answer'])\nexcept ValueError: pass\nelse: raise AssertionError('unpaired question accepted')\n`;
 execFileSync('python3',['-B','-c',code]);
});

test('three previously authored questions fill mapped objectives without new identities or content',()=>{
 const expected=[['immunology','immunology-03','studio-apply-complement'],['genetics','genetics-01','genetics-genome-foundations-knowledge-1'],['genetics','genetics-10','concept-genetic-drift-sampling-model']];
 for(const [subject,topic,id] of expected){
  const coverage=courseCoverage(subject,modulesForStudy(subject));
  assert.deepEqual(coverage.topics.find(t=>t.id===topic).objectives[1].availableQuestionIds,[id]);
  const entry=modulesForStudy(subject).find(m=>m.questions.some(q=>q.id===id));
  const q=entry.questions.find(q=>q.id===id);assert.equal(q.type,'single');
  assert.equal(evaluateCheckpoint(q,q.answer).outcome,'correct');
 }
 assert.equal(courseCoverage('immunology',modulesForStudy('immunology')).assessedCount,27);
 assert.equal(courseCoverage('genetics',modulesForStudy('genetics')).assessedCount,29);
});
