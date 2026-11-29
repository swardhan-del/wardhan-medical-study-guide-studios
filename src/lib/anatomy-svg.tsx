import { isValidElement, type ReactNode } from "react";
import { AnatomySystemDiagram } from "../components/anatomy-system-diagram";
import classes from "../components/anatomy-systems.module.css";
const paints: Record<string, string> = {
  grid: "fill:none;stroke:#d1e1d8;stroke-width:1",
  inkLine: "fill:none;stroke:#21464b;stroke-width:3",
  redLine: "fill:none;stroke:#9b443c;stroke-width:3",
  feedbackLine: "fill:none;stroke:#825225;stroke-width:3;stroke-dasharray:5 4",
  arrow: "fill:none;stroke:#21464b;stroke-width:3",
  divider: "fill:none;stroke:#819994;stroke-width:1;stroke-dasharray:4 5",
  colonLine: "fill:none;stroke:#9d624b;stroke-width:12",
  intestineLine: "fill:none;stroke:#397c73;stroke-width:7",
  rose: "fill:#e8b9ae;stroke:#21464b;stroke-width:2",
  ochre: "fill:#e5c79b;stroke:#21464b;stroke-width:2",
  teal: "fill:#b7d7cf;stroke:#21464b;stroke-width:2",
  sand: "fill:#ede0bd;stroke:#21464b;stroke-width:2",
  diagramText: "fill:#21464b;font-size:12px",
};
const escape = (text: string) =>
  text.replace(
    /[&<>"']/g,
    (c) =>
      ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&apos;",
      })[c]!,
  );
function serialize(node: ReactNode): string {
  if (node == null || typeof node === "boolean") return "";
  if (typeof node === "string" || typeof node === "number")
    return escape(String(node));
  if (Array.isArray(node)) return node.map(serialize).join("");
  if (!isValidElement<Record<string, unknown>>(node)) return "";
  if (typeof node.type === "function")
    return serialize(
      (node.type as (p: Record<string, unknown>) => ReactNode)(node.props),
    );
  if (typeof node.type !== "string")
    return serialize(node.props.children as ReactNode);
  const attrs = Object.entries(node.props)
    .filter(
      ([key, value]) =>
        key !== "children" &&
        key !== "className" &&
        !key.startsWith("on") &&
        typeof value !== "object",
    )
    .map(
      ([key, value]) =>
        `${key.replace(/[A-Z]/g, (c) => "-" + c.toLowerCase())}="${escape(String(value))}"`,
    );
  const style = Object.entries(paints)
    .filter(([name]) =>
      String(node.props.className ?? "")
        .split(" ")
        .includes(classes[name]),
    )
    .map(([, paint]) => paint)
    .join(";");
  return `<${node.type} ${attrs.join(" ")}${style ? ' style="' + style + '"' : ""}>${serialize(node.props.children as ReactNode)}</${node.type}>`;
}
export function anatomySvg(system: string) {
  const element = AnatomySystemDiagram({ id: system });
  return `<svg xmlns="http://www.w3.org/2000/svg" width="672" height="500" viewBox="0 0 336 250">${serialize(element.props.children)}</svg>`;
}
