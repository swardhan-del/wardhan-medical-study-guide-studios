"use client";
import { useId, useState } from "react";
import type { ApplicationVisual } from "@/content/system-applications/types";
import styles from "./system-application.module.css";
const format = (value: string | number) => typeof value === "number"
  ? new Intl.NumberFormat("en", { maximumSignificantDigits: 4 }).format(value) : value;

/** The supplied states are original teaching models, never patient measurements. */
export function ApplicationExperiment({ visual }: { visual: ApplicationVisual }) {
  const [changed, setChanged] = useState(false);
  const id = useId(), values = changed ? visual.changed : visual.baseline;
  const max = Math.max(1, ...visual.baseline.filter((value): value is number => typeof value === "number"), ...visual.changed.filter((value): value is number => typeof value === "number"));
  const description = visual.labels.map((label, index) => label + ": " + format(values[index])).join("; ");
  return <figure className={styles.experiment} aria-labelledby={id + "-title"} data-experiment-condition={changed ? "changed" : "reference"}>
    <figcaption id={id + "-title"}><strong>Change the model. Predict the result.</strong><br/>Original teaching schematic; numeric examples are synthetic, not clinical observations.</figcaption>
    <div className={styles.controls} role="group" aria-label="Teaching model condition">
      <button type="button" aria-pressed={!changed} onClick={() => setChanged(false)}>Reference condition</button>
      <button type="button" aria-pressed={changed} onClick={() => setChanged(true)}>{visual.change}</button>
    </div>
    <p role="status" className={styles.modelStatus}>{changed ? visual.change : "Reference condition"}{visual.units ? " · " + visual.units : ""}</p>
    {visual.kind === "bars" ? <div role="img" aria-label={description + ". " + (visual.units ?? "")} className={styles.barChart}>
      <p>Common zero-based scale: 0–{format(max)} {visual.units}</p>
      {visual.labels.map((label,index) => <div className={styles.barRow} key={label}>
        <span>{label}</span><svg viewBox="0 0 320 36" role="presentation" aria-hidden="true"><rect x="0" y="3" width="320" height="30" fill="#e2e7e2"/><rect x="0" y="3" width={Math.max(0, Number(values[index]) / max * 320)} height="30" fill={changed ? "#90542e" : "#206962"}/></svg><strong>{format(values[index])}</strong>
      </div>)}
    </div> : <ol className={styles.nodes + (visual.kind === "sequence" ? " " + styles.sequence : "")} aria-label="Labelled model relationships">
      {visual.labels.map((label,index) => <li key={label}><strong>{label}</strong><p>{format(values[index])}</p></li>)}
    </ol>}
    <p><strong>Worked interpretation:</strong> {visual.conclusion}</p>
    <details className="study-details"><summary>Read both model conditions as a table</summary>
      <p>On a narrow screen, scroll the table sideways. Keyboard: focus the table region and use the arrow keys.</p>
      <div className={styles.tableWrap} tabIndex={0} role="region" aria-label="Complete model comparison table"><table><caption>Equivalent text for the complete comparison{visual.units ? " (" + visual.units + ")" : ""}</caption><thead><tr><th scope="col">Feature</th><th scope="col">Reference</th><th scope="col">Changed condition</th></tr></thead>
        <tbody>{visual.labels.map((label,index) => <tr key={label}><th scope="row">{label}</th><td>{format(visual.baseline[index])}</td><td>{format(visual.changed[index])}</td></tr>)}</tbody>
      </table></div>
    </details>
    <noscript><p>Interactive switching requires JavaScript; both supplied conditions and the reasoning remain available in the table.</p></noscript>
  </figure>;
}
