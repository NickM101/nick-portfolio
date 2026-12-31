import { getMediaByKey } from "@/lib/data/media";
import { getStorage } from "@/lib/storage";

export async function GET(_request: Request, context: { params: Promise<{ key: string }> }): Promise<Response> {
  const { key } = await context.params;
  const item = await getMediaByKey(key);
  if (!item) return new Response("Not found", { status: 404 });

  const data = await getStorage().get(item.key);
  if (!data) return new Response("Not found", { status: 404 });

  const filename = item.originalName.replace(/["\\\r\n]/g, "_");
  const isPdf = item.kind === "pdf";
  return new Response(new Uint8Array(data), {
    status: 200,
    headers: {
      "Content-Type": item.mime,
      "Content-Length": String(data.length),
      // PDFs always download; never let an uploaded document render inline on this origin.
      "Content-Disposition": `${isPdf ? "attachment" : "inline"}; filename="${filename}"`,
      "Cache-Control": "public, max-age=31536000, immutable",
      "X-Content-Type-Options": "nosniff",
      ...(isPdf ? { "Content-Security-Policy": "sandbox; default-src 'none'" } : {}),
    },
  });
}
