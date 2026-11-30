"use client";
import { useState } from "react";
export function DownloadFoldablePdf({ href }: { href: string }) {
  const [busy, setBusy] = useState(false),
    [message, setMessage] = useState("");
  return (
    <>
      <button
        className="button button-primary"
        disabled={busy}
        onClick={async () => {
          setBusy(true);
          setMessage("Generating the selected foldable cards…");
          try {
            const response = await fetch(href, { cache: "no-store" });
            if (!response.ok) {
              const result = await response.json();
              throw Error(
                result.error ?? "This selection could not be generated.",
              );
            }
            if (
              !response.headers.get("content-type")?.includes("application/pdf")
            )
              throw Error("The server did not return a PDF.");
            const url = URL.createObjectURL(await response.blob());
            const anchor = document.createElement("a");
            anchor.href = url;
            anchor.download = "medical-foldable-flashcards.pdf";
            anchor.click();
            setTimeout(() => URL.revokeObjectURL(url), 1000);
            setMessage(
              "PDF download requested. Check your downloads before printing single-sided at actual size.",
            );
          } catch (error) {
            setMessage(
              error instanceof Error
                ? error.message
                : "Could not generate this PDF. Your study progress is unchanged.",
            );
          } finally {
            setBusy(false);
          }
        }}
      >
        {busy ? "Generating PDF…" : "Download foldable PDF"}
      </button>
      <p role="status">{message}</p>
    </>
  );
}
