import { modulesForStudy } from "@/lib/universal-learning-catalog";
import { foldablePdf } from "@/lib/foldable-pdf";
export const runtime = "nodejs";
export const maxDuration = 60;
export async function GET(request: Request) {
  const query = new URL(request.url).searchParams,
    modules = modulesForStudy(
      query.get("scope") ?? "anatomy",
      query.get("system") ?? undefined,
    ).filter((m) => !query.has("module") || m.id === query.get("module"));
  const indices = query.has("cards")
    ? query
        .get("cards")!
        .split(",")
        .filter((s) => /^\d{1,2}$/.test(s))
        .map(Number)
    : null;
  const selected = modules.flatMap((module) =>
    module.cards
      .filter((_, i) => !indices || indices.includes(i))
      .map((card) => ({ module, card })),
  );
  const headers = {
    "Cache-Control": "private, no-store",
    "X-Robots-Tag": "noindex, nofollow",
  };
  try {
    const bytes = await foldablePdf(selected, request.signal);
    let offset = 0;
    const stream = new ReadableStream<Uint8Array>({
      pull(controller) {
        if (offset >= bytes.length) {
          controller.close();
          return;
        }
        const end = Math.min(bytes.length, offset + 65536);
        controller.enqueue(bytes.subarray(offset, end));
        offset = end;
      },
    });
    return new Response(stream, {
      headers: {
        ...headers,
        "Content-Type": "application/pdf",
        "Content-Disposition":
          'attachment; filename="medical-foldable-flashcards.pdf"',
      },
    });
  } catch (error) {
    return Response.json(
      {
        error:
          error instanceof Error &&
          /^(This card exceeds|Select between|The PDF request)/.test(
            error.message,
          )
            ? error.message
            : "Could not generate this deck.",
      },
      { status: 422, headers },
    );
  }
}
