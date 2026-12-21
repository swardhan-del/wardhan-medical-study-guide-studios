import { searchMetadata } from "@/lib/search-metadata";
import { ContinueLearning, SavedSummaries } from "@/components/continue-learning";
import { journeyIndex, journeyLessons } from "@/lib/lesson-journeys";
import Link from "next/link";
import { SavedLearning } from "@/components/saved-learning";
import { publicCatalog } from "@/lib/catalog";
import { StudyDashboard } from "@/components/study-dashboard";
import { CrossSubjectEvidence } from "@/components/cross-subject-evidence";
import { subjectEvidenceScopes } from "@/lib/subject-evidence-catalog";
import { firstStudySessions } from "@/content/first-study-sessions";
import { publicFigures } from "@/lib/figures";
const reviewFigures = publicFigures.filter(figure => firstStudySessions.some(session => session.weeklyFigure === figure.id));
export const metadata = searchMetadata("/study");
export default function StudyPage() {
  return (
    <div className="site-container study-page">
      <header className="study-hero">
        <p className="eyebrow">My Study</p>
        <h1>Continue your learning</h1>
        <p className="interior-lede">
          Return to saved resources, review your practice, and choose your next
          topic.
        </p>
      </header>
      <p><Link className="text-link" href="/start">First visit? Choose a starting lesson →</Link></p>
      <ContinueLearning lessons={journeyIndex} />
      <section className="study-panel" aria-labelledby="adaptive-study-title">
        <h2 id="adaptive-study-title">Choose your next useful activity</h2>
        <p>Use your saved answers to find explanations, visual exercises and due practice across the subjects and body systems.</p>
        <div className="action-row"><Link className="button button-primary" href="/study/session">Study flashcards and take an adaptive round</Link><Link className="button button-secondary" href="#subject-strengths">Performance dashboard</Link><Link className="text-link" href="/study/adaptive">Open the visual teaching</Link></div>
      </section>
      <CrossSubjectEvidence scopes={subjectEvidenceScopes} />
      <section className="study-panel" aria-labelledby="study-map-title">
        <p className="eyebrow">The wider course</p>
        <h2 id="study-map-title">Explore the study map</h2>
        <p>Follow the source-based sequence across subjects and see which topics have an introduction available and which are planned.</p>
        <Link className="button button-secondary" href="/study/map">Open study map</Link>
      </section>
      <SavedSummaries lessons={journeyLessons.map(({ id, title, summary }) => ({ id, title, summary }))} />
      <div id="subject-review"><StudyDashboard reviewFigures={reviewFigures} /></div>
      <SavedLearning records={publicCatalog} />
    </div>
  );
}
