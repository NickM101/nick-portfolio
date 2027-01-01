import { connection } from "next/server";
import { sql } from "drizzle-orm";
import { getDb } from "@/db";

/** Lightweight readiness check used by the Docker healthcheck. */
export async function GET(): Promise<Response> {
  await connection();
  try {
    await getDb().get(sql`select 1`);
    return Response.json({ ok: true }, { headers: { "Cache-Control": "no-store" } });
  } catch {
    return Response.json({ ok: false }, { status: 503, headers: { "Cache-Control": "no-store" } });
  }
}
