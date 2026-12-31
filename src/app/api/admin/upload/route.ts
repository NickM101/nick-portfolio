import { getCurrentUser } from "@/lib/auth";
import { ContentError } from "@/lib/data/shared";
import { saveUpload } from "@/lib/data/media";

export async function POST(request: Request): Promise<Response> {
  const user = await getCurrentUser();
  if (!user) return Response.json({ error: "Unauthorized" }, { status: 401 });

  // Reject oversized bodies before buffering them into memory (12 MB file + multipart overhead).
  const declaredLength = Number(request.headers.get("content-length") ?? 0);
  if (declaredLength > 13 * 1024 * 1024) {
    return Response.json({ error: "That file is too large." }, { status: 413 });
  }

  let formData: FormData;
  try {
    formData = await request.formData();
  } catch {
    return Response.json({ error: "Expected multipart form data." }, { status: 400 });
  }

  const file = formData.get("file");
  if (!(file instanceof File)) {
    return Response.json({ error: "Choose a file to upload." }, { status: 400 });
  }
  const alt = typeof formData.get("alt") === "string" ? String(formData.get("alt")) : "";

  try {
    const buffer = Buffer.from(await file.arrayBuffer());
    const item = await saveUpload({
      buffer,
      originalName: file.name || "upload",
      mime: file.type,
      alt,
    });
    return Response.json({ media: item }, { status: 201 });
  } catch (error) {
    if (error instanceof ContentError) {
      return Response.json({ error: error.message }, { status: 400 });
    }
    console.error("Upload failed", error);
    return Response.json({ error: "The upload could not be saved." }, { status: 500 });
  }
}
