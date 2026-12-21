import test from 'node:test';
import assert from 'node:assert/strict';
import { emptyProgress } from '../src/lib/learning-core.ts';
import { summarizeSubjectEvidence } from '../src/lib/subject-evidence.ts';
import { subjectEvidenceScopes } from '../src/lib/subject-evidence-catalog.ts';
import { modulesForStudy } from '../src/lib/universal-learning-catalog.ts';

const scope = id => ({ id, title:id,
 questions: ['q1','q2'].map(id=>({id,module:'lesson',concept:'concept',format:'single'})),
 topics:[{id:'topic',title:'Topic',href:'/study/session?scope='+id,questionIds:['q1','q2']}],
 authoredCoverage:null,
});
const attempt = (id, day, extra={}) => ({id,at:1000+day*86400000,subject:'a',module:'lesson',
 question:day%2?'q2':'q1',concept:'concept',format:'single',correct:true,assisted:false,response:0,...extra});

test('cross-subject ranges require delayed, distinct objective checks and retain no-evidence subjects',()=>{
 const progress=emptyProgress();
 progress.examAttempts=[attempt('one',0)];
 let [a,b]=summarizeSubjectEvidence([scope('a'),scope('b')],progress);
 assert.equal(a.range.label,'Insufficient evidence');assert.equal(a.strengths.length,0);
 assert.equal(b.range.accuracy,null);assert.equal(b.weaknesses.length,0);
 progress.examAttempts=Array.from({length:5},(_,i)=>attempt('a'+i,i));
 [a,b]=summarizeSubjectEvidence([scope('a'),scope('b')],progress);
 assert.equal(a.range.count,5);assert.equal(a.strengths.length,1);
 assert.equal(a.range.confirmedMastery,false);assert.equal(b.range.count,0);
 progress.examAttempts.push(...Array.from({length:5},(_,i)=>attempt('b'+i,i,{subject:'b',correct:false})));
 [a,b]=summarizeSubjectEvidence([scope('a'),scope('b')],progress);
 assert.equal(a.range.accuracy,100);assert.equal(b.range.accuracy,0);assert.equal(b.weaknesses.length,1);
});

test('duplicate, assisted, same-day, unscored and mismatched rows cannot manufacture a strength',()=>{
 const progress=emptyProgress(), first=attempt('first',0);
 progress.examAttempts=[attempt('later',0,{at:2000}),first,first,
  attempt('help',2,{assisted:true}),attempt('written',3,{correct:null}),
  attempt('unknown',4,{question:'unknown'}),attempt('module',5,{module:'wrong'}),
  attempt('concept',6,{concept:'wrong'}),attempt('format',7,{format:'multiple'})];
 const [row]=summarizeSubjectEvidence([scope('a')],progress);
 assert.equal(row.range.count,1);assert.equal(row.range.accuracy,100);
 assert.equal(row.assisted,1);assert.equal(row.unscored,1);
 assert.equal(row.strengths.length,0);assert.equal(row.weaknesses.length,0);
 assert.equal(row.range.label,'Insufficient evidence');
});

test('one question across days is insufficient and legacy practice never becomes examination evidence',()=>{
 const progress=emptyProgress();
 progress.examAttempts=Array.from({length:6},(_,i)=>attempt('single'+i,i,{question:'q1'}));
 progress.answers.q2={attempts:20,correct:20};
 progress.answers['retired-question']={attempts:4,correct:1};
 progress.drafts['old-oral']='Keep my explanation';
 const before=structuredClone(progress);
 const [row]=summarizeSubjectEvidence([scope('a')],progress);
 assert.equal(row.attempted,2);assert.equal(row.range.count,6);
 assert.equal(row.range.label,'Insufficient evidence');assert.equal(row.strengths.length,0);
 assert.deepEqual(progress,before);
});

test('dashboard descriptors contain only canonical identity and navigation, with explicit mapped gaps',()=>{
 assert.equal(subjectEvidenceScopes.length,10);
 for(const scope of subjectEvidenceScopes){
  const modules=modulesForStudy(scope.id);
  assert.deepEqual(scope.questions,modules.flatMap(m=>m.questions.map(q=>({id:q.id,module:m.id,concept:q.metadata.concept,format:q.type}))));
  for(const q of scope.questions)assert.equal(Object.hasOwn(q,'answer'),false);
  for(const t of scope.topics){assert(t.href.startsWith('/study/session?scope='+scope.id));
   for(const id of t.questionIds)assert(scope.questions.some(q=>q.id===id),id);}
 }
 assert.deepEqual(subjectEvidenceScopes.find(s=>s.id==='immunology').authoredCoverage,{assessed:27,total:30});
 assert.deepEqual(subjectEvidenceScopes.find(s=>s.id==='genetics').authoredCoverage,{assessed:29,total:34});
});
