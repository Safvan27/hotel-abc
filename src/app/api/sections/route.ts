import { getPool } from "@/lib/db";
import { requireAuth } from "@/lib/auth";
import type { NextRequest } from "next/server";

export async function GET(request: NextRequest) {
  const auth = requireAuth(request);
  if (auth instanceof Response) return auth;

  const pool = await getPool();
  const result = await pool.request().query("SELECT name FROM dbo.Sections ORDER BY sortOrder");
  return Response.json(result.recordset.map((r) => r.name as string));
}
