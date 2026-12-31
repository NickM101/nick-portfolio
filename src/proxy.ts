import { NextResponse, type NextRequest } from "next/server";
import { getPublishedArticleBySlug, resolveArticleRedirect } from "@/lib/data/articles";
import { getPublishedProjectBySlug, resolveProjectRedirect } from "@/lib/data/projects";

/**
 * Public detail routes are cached shells that stream `notFound()` for unknown
 * slugs, which keeps the HTTP status at 200. This lightweight check returns a
 * real 404 for drafts/missing slugs and a permanent redirect for retired slugs
 * before the response starts streaming.
 */
const MOBILE_USER_AGENT =
  /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini|Mobile|Tablet|Mobi/i;

export async function proxy(request: NextRequest): Promise<NextResponse> {
  const pathname = request.nextUrl.pathname;

  // Admin is laptop-only: send phones/tablets to the public home page and reject admin API calls.
  if (pathname === "/admin" || pathname.startsWith("/admin/") || pathname.startsWith("/api/admin/")) {
    if (MOBILE_USER_AGENT.test(request.headers.get("user-agent") ?? "")) {
      if (pathname.startsWith("/api/admin/")) {
        return NextResponse.json({ error: "Admin is available on a laptop only." }, { status: 403 });
      }
      const home = request.nextUrl.clone();
      home.pathname = "/";
      home.search = "";
      return NextResponse.redirect(home);
    }
    return NextResponse.next();
  }

  const match = /^\/(writing|work)\/([^/]+)\/?$/.exec(pathname);
  if (!match) return NextResponse.next();

  const kind = match[1] as "writing" | "work";
  let slug: string;
  try {
    slug = decodeURIComponent(match[2]!);
  } catch {
    return NextResponse.next();
  }

  const exists =
    kind === "writing" ? Boolean(await getPublishedArticleBySlug(slug)) : Boolean(await getPublishedProjectBySlug(slug));
  if (exists) return NextResponse.next();

  const target = kind === "writing" ? await resolveArticleRedirect(slug) : await resolveProjectRedirect(slug);
  // Never reveal a draft/scheduled target through a redirect: only redirect to live content.
  const targetIsLive =
    target &&
    (kind === "writing" ? Boolean(await getPublishedArticleBySlug(target)) : Boolean(await getPublishedProjectBySlug(target)));
  if (target && targetIsLive) {
    const url = request.nextUrl.clone();
    url.pathname = `/${kind}/${target}`;
    return NextResponse.redirect(url, 308);
  }

  // A rewrite keeps the original 200 status in Next 16, so fetch the styled
  // not-found view (not matched by this proxy) and return it with a real 404.
  try {
    const view = await fetch(new URL("/not-found-view", request.url), { headers: { accept: "text/html" } });
    if (view.ok) {
      return new NextResponse(await view.text(), {
        status: 404,
        headers: {
          "Content-Type": "text/html; charset=utf-8",
          "Cache-Control": "no-store",
          "X-Robots-Tag": "noindex",
        },
      });
    }
  } catch {
    // Fall through to the plain response below.
  }
  return new NextResponse("Not found", {
    status: 404,
    headers: { "Content-Type": "text/plain; charset=utf-8", "X-Robots-Tag": "noindex" },
  });
}

export const config = {
  matcher: ["/writing/:path*", "/work/:path*", "/admin/:path*", "/api/admin/:path*"],
};
