import Link from "next/link";
import { modulesForStudy } from "@/lib/universal-learning-catalog";
import { PrintStudy } from "@/components/print-study";
import { UniversalIllustration } from "@/components/universal-illustration";
import { searchMetadata } from "@/lib/search-metadata";
import styles from "@/components/universal-learning.module.css";
import { DownloadFoldablePdf } from "@/components/download-foldable-pdf";
export const metadata = searchMetadata("/study/print");
type Props = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};
export default async function PrintableCards({ searchParams }: Props) {
  const query = await searchParams,
    scope = typeof query.scope === "string" ? query.scope : "anatomy";
  const modules = modulesForStudy(
    scope,
    typeof query.system === "string" ? query.system : undefined,
  ).filter((m) => !query.module || m.id === query.module);
  const indices =
    typeof query.cards === "string"
      ? query.cards
          .split(",")
          .filter((s) => /^\d{1,2}$/.test(s))
          .map(Number)
      : null;
  const selected = modules.flatMap((module) =>
    module.cards
      .filter((_, i) => !indices || indices.includes(i))
      .map((card) => ({ module, card })),
  );
  const params = new URLSearchParams({ scope });
  for (const key of ["system", "module", "cards"])
    if (typeof query[key] === "string") params.set(key, query[key] as string);
  return (
    <div className="site-container study-page">
      <div className="print-control">
        <h1>Foldable flashcards</h1>
        <p>
          {selected.length} selected cards. The downloadable PDF has exactly one
          A4 landscape page per card: question left, answer right, both upright,
          with a dashed centre fold. Available registered illustrations are
          included. Print single-sided at 100% size.
        </p>
        <div className="action-row">
          <DownloadFoldablePdf href={"/api/study/flashcards?" + params} />
          <PrintStudy label="Print HTML preview" />
          <Link href={"/study/session?scope=" + scope}>
            Return to interactive learning
          </Link>
        </div>
        <p>
          The HTML preview may need browser print adjustments; use the generated
          PDF for the fixed one-card-per-page layout.
        </p>
      </div>
      {selected.map(({ module, card }) => (
        <article
          key={module.subject + card.id}
          className={`${styles.printPage} ${styles.printSheet}`}
        >
          <div>
            <h2>{module.title}</h2>
            <h3>{card.prompt}</h3>
            <UniversalIllustration
              illustration={module.illustration}
              labelled={false}
            />
            <p>{module.context}</p>
          </div>
          <div>
            <h2>Answer and explanation</h2>
            <UniversalIllustration illustration={module.illustration} />
            <p>{card.answer}</p>
            <p>{card.explanation}</p>
            {card.commonMistake && (
              <p>
                <strong>Common mistake:</strong> {card.commonMistake}
              </p>
            )}
            <ul>
              {card.source.map((source, i) => (
                <li key={i}>
                  {source.title}
                  {source.locator ? " — " + source.locator : ""}
                </li>
              ))}
            </ul>
          </div>
        </article>
      ))}
    </div>
  );
}
