import { getSiteContent } from "@/content";
import { getSiteUrl } from "@/lib/site";
import { buildVCard, vcardFilename } from "@/lib/vcard";

export async function GET(): Promise<Response> {
  const { profile } = await getSiteContent();
  const filename = vcardFilename(profile);
  const vcard = buildVCard(profile, getSiteUrl());

  return new Response(vcard, {
    status: 200,
    headers: {
      "Content-Type": "text/vcard; charset=utf-8",
      "Content-Disposition": `attachment; filename="${filename}"`,
      "Cache-Control": "public, max-age=0, must-revalidate",
    },
  });
}
