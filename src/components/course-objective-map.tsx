import Link from 'next/link';
import { courseCoverage, courseTopicHref, topicEvidence } from '@/lib/course-objectives';
import type { ExamAttempt, UniversalLearningModule } from '@/lib/universal-learning-types';

export function CourseObjectiveMap({subject, modules, attempts}: {
  subject: string; modules: UniversalLearningModule[]; attempts?: ExamAttempt[];
}) {
  const coverage = courseCoverage(subject, modules);
  if (!coverage) return null;
  return <section className="study-panel" aria-labelledby="course-objective-title">
    <h2 id="course-objective-title">{coverage.course.title}: topics and objective coverage</h2>
    <p>Start a free study activity directly. These are introductory development resources;
      independent academic review is pending. {coverage.assessedCount} of {coverage.objectiveCount} authored
      objectives have an explicitly mapped question available in this learning workspace.</p>
    <p>The official examination-objective denominator is unverified. These counts do not measure
      complete syllabus coverage, personal readiness or a probability of passing.</p>
    <details><summary>Curriculum mapping and remaining work</summary><p>{coverage.course.topicBasis}.
      University mappings are provisional navigation. Read current departmental requirements separately.</p></details>
    <div className="action-row">
      <Link className="button button-primary" href={courseTopicHref(subject,coverage.topics[0].id)}>Start {coverage.course.title} flashcards</Link>
      <Link className="button button-secondary" href={courseTopicHref(subject,coverage.topics[0].id,"exam")}>Try a practice round</Link>
    </div>
    <details><summary>Browse {coverage.topics.length} topics and coverage gaps</summary>
    <ol>{coverage.topics.map(topic => {
      const ids = [...new Set(topic.objectives.flatMap(o => o.availableQuestionIds))];
      const evidence = attempts ? topicEvidence(ids, attempts) : null;
      return <li key={topic.id}>
        <h3>{topic.number}. {topic.title}</h3>
        <ul>{topic.objectives.map(objective => <li key={objective.id}>
          {objective.text} <strong>{objective.availableQuestionIds.length ? 'Mapped practice available' : 'Assessment gap'}</strong>
        </li>)}</ul>
        <p>{topic.cards} available flashcards; {topic.illustratedLessons} lessons with a reusable illustration.
          {evidence && <> Independent checks: {evidence.count}; provisional performance: {evidence.label}.
            {evidence.accuracy !== null && <> Measured accuracy: {Math.round(evidence.accuracy)}%.</>}</>}</p>
        <div className="action-row">
          <Link className="button button-secondary" href={courseTopicHref(subject,topic.id)}>Study flashcards: {topic.title}</Link>
          <Link className="button button-secondary" href={courseTopicHref(subject,topic.id,'exam')}>Practise questions: {topic.title}</Link>
        </div>
        <details><summary>Teaching and coverage limits: {topic.title}</summary>
          <ul>{topic.lessonIds.map(id => <li key={id}><Link href={'/library/'+id}>Read {id.replaceAll('-',' ')}</Link></li>)}</ul>
          <p>Partial coverage. {topic.remaining.join(' ')}</p>
        </details>
      </li>;
    })}</ol></details>
    {attempts && <p>Mastery ranges require at least five independent checks, two different questions and
      evidence spanning at least one day. Repeated same-question answers within a day and assisted answers
      do not establish independent retention. A successful answer is not confirmed mastery.</p>}
  </section>;
}
