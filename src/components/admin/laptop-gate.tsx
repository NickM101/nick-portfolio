"use client";

import { useEffect, type ReactElement } from "react";

/**
 * Admin is laptop-only. Phone/tablet user agents are redirected server-side by
 * the proxy; this catches narrow viewports (under 1024px) that slip through.
 */
export function AdminLaptopGate(): ReactElement {
  useEffect(() => {
    const query = window.matchMedia("(max-width: 1023px)");
    const redirect = (): void => {
      if (query.matches) window.location.replace("/");
    };
    redirect();
    query.addEventListener("change", redirect);
    return () => query.removeEventListener("change", redirect);
  }, []);

  return (
    <div className="grid min-h-svh place-items-center px-6 text-center lg:hidden">
      <p className="text-sm text-muted">Admin is available on a laptop only. Redirecting…</p>
    </div>
  );
}
