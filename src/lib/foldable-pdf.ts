import { readFile } from "node:fs/promises";
import path from "node:path";
import { PDFDocument, rgb, type PDFFont, type PDFPage } from "pdf-lib";
import fontkit from "@pdf-lib/fontkit";
import sharp from "sharp";
import { anatomySystems } from "../content/anatomy-systems";
import { anatomySvg } from "./anatomy-svg";
import { getSiteUrl } from "./site-url";
import type {
  UniversalLearningModule,
  RecallCard,
} from "./universal-learning-types";
export type PrintableCard = {
  module: UniversalLearningModule;
  card: RecallCard;
};
type PrintFonts = {
  main: PDFFont;
  math: PDFFont;
  mainChars: Set<number>;
  mathChars: Set<number>;
};
const widthCaches = new WeakMap<PrintFonts, Map<string, number>>();
function textRuns(fonts: PrintFonts, text: string) {
  const runs: { font: PDFFont; text: string }[] = [];
  for (const character of text) {
    const point = character.codePointAt(0)!;
    const font = fonts.mainChars.has(point)
      ? fonts.main
      : fonts.mathChars.has(point)
        ? fonts.math
        : null;
    if (!font)
      throw new Error("The PDF request contains an unsupported character.");
    const last = runs[runs.length - 1];
    if (last?.font === font) last.text += character;
    else runs.push({ font, text: character });
  }
  return runs;
}
function drawText(
  page: PDFPage,
  fonts: PrintFonts,
  text: string,
  x: number,
  y: number,
  size: number,
) {
  for (const run of textRuns(fonts, text)) {
    page.drawText(run.text, {
      x, y, size, font: run.font, color: rgb(0.08, 0.15, 0.15),
    });
    x += run.font.widthOfTextAtSize(run.text, size);
  }
}
function textWidth(font: PrintFonts, text: string, size: number) {
  let cache = widthCaches.get(font);
  if (!cache) {
    cache = new Map();
    widthCaches.set(font, cache);
  }
  let units = cache.get(text);
  if (units === undefined) {
    units = textRuns(font, text).reduce(
      (sum, run) => sum + run.font.widthOfTextAtSize(run.text, 1), 0,
    );
    if (cache.size >= 50000) cache.clear();
    cache.set(text, units);
  }
  return units * size;
}
function lines(text: string, font: PrintFonts, size: number, width: number) {
  const result: string[] = [];
  for (const paragraph of text.split("\n")) {
    let line = "";
    for (const word of paragraph.split(/\s+/)) {
      if (!word) continue;
      for (const character of textWidth(font, word, size) > width
        ? Array.from(word)
        : [word]) {
        const candidate = line
          ? line + (character === word ? " " : "") + character
          : character;
        if (textWidth(font, candidate, size) > width && line) {
          result.push(line);
          line = character;
        } else line = candidate;
      }
    }
    result.push(line);
  }
  return result;
}
function textBlock(
  page: PDFPage,
  font: PrintFonts,
  text: string,
  x: number,
  y: number,
  width: number,
  height: number,
  preferred = 10,
) {
  let size = preferred,
    wrapped = lines(text, font, size, width);
  while (wrapped.length * size * 1.35 > height && size > 7.5) {
    size -= 0.25;
    wrapped = lines(text, font, size, width);
  }
  if (wrapped.length * size * 1.35 > height)
    throw new Error(
      "This card exceeds the readable one-page layout near “" +
        text.slice(0, 50) +
        "”. Shorten its reviewed print adaptation before export.",
    );
  for (const line of wrapped) {
    drawText(page, font, line, x, y, size);
    y -= size * 1.35;
  }
  return y;
}
export async function foldablePdf(
  selected: PrintableCard[],
  signal?: AbortSignal,
) {
  if (!selected.length || selected.length > 2000)
    throw new Error("Select between 1 and 2000 distinct cards.");
  const doc = await PDFDocument.create();
  doc.registerFontkit(fontkit);
  const main = await doc.embedFont(
    await readFile(
      path.join(process.cwd(), "public/fonts/noto-sans/noto-sans-regular.ttf"),
    ),
    { subset: false },
  );
  const math = await doc.embedFont(
    await readFile(path.join(
      process.cwd(), "public/fonts/noto-sans-math/noto-sans-math-regular.ttf",
    )),
    { subset: false },
  );
  const font: PrintFonts = {
    main, math,
    mainChars: new Set(main.getCharacterSet()),
    mathChars: new Set(math.getCharacterSet()),
  };
  doc.setTitle("Foldable medical flashcards");
  doc.setAuthor("Wardhan Medical Study Guide Studios");
  const images = new Map<string, Awaited<ReturnType<typeof doc.embedPng>>>();
  for (const { module, card } of selected) {
    if (signal?.aborted) throw new Error("The PDF request was cancelled.");
    const page = doc.addPage([841.8898, 595.2756]),
      middle = 420.9449;
    page.drawLine({
      start: { x: middle, y: 18 },
      end: { x: middle, y: 577 },
      thickness: 1,
      dashArray: [4, 4],
      color: rgb(0.35, 0.35, 0.35),
    });
    for (const side of [0, 1]) {
      const x = 24 + side * middle,
        width = middle - 48;
      textBlock(
        page,
        font,
        (side ? "ANSWER" : "RECALL") + " · " + module.title,
        x,
        565,
        width,
        55,
        12,
      );
      let y = 505;
      const illustration = module.illustration;
      if (illustration?.kind === "experiment") {
        y =
          textBlock(
            page,
            font,
            "Reference and changed condition" +
              (illustration.visual.units
                ? " · " + illustration.visual.units
                : ""),
            x,
            y,
            width,
            32,
            8,
          ) - 12;
      }
      if (illustration?.kind === "image" || illustration?.kind === "anatomy") {
        const key =
          illustration.kind === "image"
            ? illustration.src
            : illustration.system;
        let image = images.get(key);
        if (!image) {
          const png =
            illustration.kind === "anatomy"
              ? await sharp(Buffer.from(anatomySvg(illustration.system)))
                  .png()
                  .toBuffer()
              : await sharp(
                  await readFile(
                    path.join(
                      process.cwd(),
                      "public",
                      illustration.src.replace(/^\//, ""),
                    ),
                  ),
                )
                  .resize({ width: 900, withoutEnlargement: true })
                  .png()
                  .toBuffer();
          image = await doc.embedPng(png);
          images.set(key, image);
        }
        const scale = Math.min(width / image.width, 160 / image.height),
          drawWidth = image.width * scale,
          drawHeight = image.height * scale;
        page.drawImage(image, {
          x: x + (width - drawWidth) / 2,
          y: y - drawHeight,
          width: drawWidth,
          height: drawHeight,
        });
        if (illustration.kind === "anatomy") {
          const system = anatomySystems.find(
            (s) => s.id === illustration.system,
          )!;
          for (const [i, landmark] of system.landmarks.entries()) {
            const lx =
                x + (width - drawWidth) / 2 + (landmark.x / 336) * drawWidth,
              ly = y - (landmark.y / 250) * drawHeight;
            page.drawRectangle({
              x: lx - 3,
              y: ly - 2,
              width: side
                ? Math.min(95, textWidth(font, landmark.name, 7) + 5)
                : 13,
              height: 11,
              color: rgb(1, 1, 1),
              borderWidth: 0.5,
            });
            drawText(page, font, side ? landmark.name : String(i + 1), lx, ly, 7);
          }
        }
        y -= drawHeight + 14;
        if (illustration.kind === "image") {
          y =
            textBlock(
              page,
              font,
              "Lesson reference: " + illustration.alt + "\n" + illustration.credit,
              x,
              y,
              width,
              80,
              7.5,
            ) - 7;
        }
      } else if (illustration?.kind === "comparison") {
        const rows = [illustration.headers, ...illustration.rows],
          chunk = width / illustration.headers.length;
        for (const [r, row] of rows.entries()) {
          const values = row.map((cell, i) =>
            !side && r > 0 && i > 0
              ? "Explain this relationship"
              : cell,
          );
          const height =
            Math.max(
              ...values.map(
                (cell) => lines(cell, font, 7.5, chunk - 10).length,
              ),
            ) *
              10.25 +
            10;
          values.forEach((cell, i) => {
            page.drawRectangle({
              x: x + i * chunk,
              y: y - height,
              width: chunk,
              height,
              borderColor: rgb(0.5, 0.5, 0.5),
              borderWidth: 0.5,
            });
            textBlock(
              page,
              font,
              cell,
              x + i * chunk + 5,
              y - 11,
              chunk - 10,
              height - 10,
              7.5,
            );
          });
          y -= height;
        }
        y -= 10;
      } else if (illustration) {
        const nodes =
          illustration.kind === "pathway"
            ? illustration.nodes
            : illustration.visual.labels.map((title, i) => ({
                title,
                detail:
                  "Reference: " +
                  String(illustration.visual.baseline[i]) +
                  "\nChanged: " +
                  String(illustration.visual.changed[i]),
              }));
        const chunk = width / nodes.length;
        const nodeTexts = nodes.map(
          (node, i) =>
            (side ? node.title : "Relationship " + (i + 1)) +
            "\n" +
            (side ? node.detail : "Recall this relationship."),
        );
        const modelHeight =
          Math.max(
            ...nodeTexts.map((text) => lines(text, font, 8, chunk - 12).length),
          ) *
            10.8 +
          20;
        nodes.forEach((node, i) => {
          page.drawRectangle({
            x: x + i * chunk,
            y: y - modelHeight,
            width: chunk - 4,
            height: modelHeight,
            borderColor: rgb(0.25, 0.45, 0.43),
            borderWidth: 1,
          });
          textBlock(
            page,
            font,
            nodeTexts[i],
            x + i * chunk + 4,
            y - 12,
            chunk - 12,
            modelHeight - 20,
            8,
          );
        });
        y -= modelHeight + 14;
      }
      const body = side
        ? card.answer +
          "\n\n" +
          card.explanation +
          (card.commonMistake
            ? "\n\nCommon mistake: " + card.commonMistake
            : "") +
          (card.clinicalCorrelation
            ? "\n\nClinical connection: " + card.clinicalCorrelation
            : "")
        : card.prompt;
      const refs = card.source
        .slice(0, 2)
        .map((s) => s.title + (s.locator ? " — " + s.locator : ""))
        .join("; ");
      const referenceText =
        "Sources: " +
        refs +
        "\nFull references: " +
        new URL(module.href, getSiteUrl()).toString();
      const referenceHeight =
          lines(referenceText, font, 7.5, width).length * 10.125 + 8,
        referenceTop = referenceHeight + 32;
      textBlock(
        page,
        font,
        body,
        x,
        y,
        width,
        y - (side ? referenceTop + 18 : 50),
        10,
      );
      if (side) {
        textBlock(
          page,
          font,
          referenceText,
          x,
          referenceTop,
          width,
          referenceHeight,
          7.5,
        );
      }
      drawText(page, font,
        "A4 landscape · Single-sided · Fold on dashed line · " + doc.getPageCount(),
        x, 20, 7,
      );
    }
  }
  return doc.save();
}
