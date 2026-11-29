import Image from "next/image";
import { AnatomySystemDiagram } from "./anatomy-system-diagram";
import { anatomySystems } from "@/content/anatomy-systems";
import type { LearningIllustration } from "@/lib/universal-learning-types";
import styles from "./universal-learning.module.css";

export function UniversalIllustration({
  illustration,
  labelled = true,
}: {
  illustration: LearningIllustration | null;
  labelled?: boolean;
}) {
  if (!illustration)
    return (
      <p className="muted-note">
        This published entry has no reusable illustration registered. Use the
        linked source lesson for its full visual context.
      </p>
    );
  if (illustration.kind === "image")
    return (
      <figure className={styles.figure}>
        <Image
          src={illustration.src}
          alt={illustration.alt}
          width={illustration.width}
          height={illustration.height}
          sizes="(max-width: 700px) 100vw, 700px"
          style={{ width: "100%", height: "auto" }}
        />
        <figcaption>
          Lesson reference: {illustration.alt} · {illustration.credit} · This
          source image retains its original labels. A recall prompt may address
          another structure from the same lesson; this is not a scored specimen
          identification task.
        </figcaption>
      </figure>
    );
  if (illustration.kind === "anatomy") {
    const system = anatomySystems.find((s) => s.id === illustration.system)!;
    return (
      <figure className={styles.figure}>
        <div className={styles.diagram} role="img" aria-label={system.view}>
          <AnatomySystemDiagram id={system.id} />
          {system.landmarks.map((landmark, i) => (
            <span
              key={landmark.name}
              style={{
                left: (landmark.x / 336) * 100 + "%",
                top: (landmark.y / 250) * 100 + "%",
              }}
            >
              {labelled ? landmark.name : i + 1}
            </span>
          ))}
        </div>
        <figcaption>{system.view}</figcaption>
      </figure>
    );
  }
  if (illustration.kind === "comparison")
    return (
      <figure className={styles.figure}>
        <div
          className={styles.table}
          tabIndex={0}
          role="region"
          aria-label={illustration.title}
        >
          <table className={styles.score}>
            <caption>{illustration.title}</caption>
            <thead>
              <tr>
                {illustration.headers.map((h) => (
                  <th scope="col" key={h}>
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {illustration.rows.map((row, i) => (
                <tr key={i}>
                  {row.map((cell, j) => (
                    <td key={j}>
                      {!labelled && j > 0
                        ? "Explain this relationship"
                        : cell}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <figcaption>{labelled ? illustration.caption : "Recall the missing relationships before revealing the model."}</figcaption>
      </figure>
    );
  if (
    illustration.kind === "experiment" &&
    illustration.visual.kind === "bars"
  ) {
    const visual = illustration.visual,
      values = [...visual.baseline, ...visual.changed].filter(
        (v): v is number => typeof v === "number",
      ),
      low = Math.min(0, ...values),
      high = Math.max(1, ...values),
      position = (value: number) => 25 + ((value - low) / (high - low)) * 285,
      zero = position(0);
    if (!labelled)
      return (
        <figure className={styles.figure}>
          <ol className={styles.nodes} aria-label="Scientific model relationships">
            {visual.labels.map((_, i) => (
              <li key={i}>
                <strong>Feature {i + 1}</strong>
                <p>Recall its reference value and the changed condition.</p>
              </li>
            ))}
          </ol>
          <figcaption>Values and labels appear when you reveal the answer.</figcaption>
        </figure>
      );
    return (
      <figure className={styles.figure}>
        <p>
          Reference (solid) and changed condition (outlined/dashed) ·{" "}
          {visual.units}
        </p>
        {visual.labels.map((label, i) => (
          <div key={label}>
            <strong>{labelled ? label : "Feature " + (i + 1)}</strong>
            <svg
              viewBox="0 0 420 70"
              role="img"
              aria-label={`Reference ${visual.baseline[i]}, changed ${visual.changed[i]} ${visual.units ?? ""}`}
              style={{
                width: "100%",
                maxWidth: "36rem",
                display: "block",
                background: "#fff",
                color: "#173c3a",
              }}
            >
              <line x1={zero} x2={zero} y1={0} y2={65} stroke="#333" />
              {[visual.baseline[i], visual.changed[i]].map((v, row) => {
                const end = position(Number(v));
                return (
                  <g key={row}>
                    <rect
                      x={Math.min(zero, end)}
                      y={5 + row * 32}
                      width={Math.max(1, Math.abs(end - zero))}
                      height={23}
                      fill={row ? "none" : "#547675"}
                      stroke="#173c3a"
                      strokeDasharray={row ? "4 2" : undefined}
                    />
                    <text
                      x={325}
                      y={22 + row * 32}
                      fill="#173c3a"
                      fontSize={14}
                    >
                      {String(v)}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>
        ))}
        <figcaption>
          Original synthetic teaching data; not patient observations.
        </figcaption>
      </figure>
    );
  }
  const nodes =
    illustration.kind === "pathway"
      ? illustration.nodes
      : illustration.visual.labels.map((title, i) => ({
          title,
          detail:
            String(illustration.visual.baseline[i]) +
            " → " +
            String(illustration.visual.changed[i]),
        }));
  return (
    <figure className={styles.figure}>
      <ol className={styles.nodes} aria-label="Scientific model relationships">
        {nodes.map((node, i) => (
          <li key={i}>
            <strong>{labelled ? node.title : "Relationship " + (i + 1)}</strong>
            <p>{labelled ? node.detail : "Recall this relationship."}</p>
          </li>
        ))}
      </ol>
      <figcaption>
        {illustration.kind === "experiment"
          ? "Original synthetic teaching model. Reference → changed condition. " +
            (illustration.visual.units ?? "")
          : (illustration.caption ??
            "Published physiological routes; follow the stated direction.")}
      </figcaption>
    </figure>
  );
}
