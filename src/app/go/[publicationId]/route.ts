import { getCatalogue } from "@/lib/catalogue/server";
import { publicationTarget } from "@/lib/catalogue/publication-links";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ publicationId: string }> },
) {
  const { publicationId } = await params;
  const { publications } = await getCatalogue();
  const publication = publications.find((item) => item.id === publicationId);
  const target = publication && publicationTarget(publication);
  if (!target) return new Response("Публикация не найдена", { status: 404 });

  // Resolve only saved publications; never accept a destination URL from the request.
  return new Response(null, {
    status: 302,
    headers: { Location: target, "Cache-Control": "no-store" },
  });
}
