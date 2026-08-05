import { getPool, sql } from "@/lib/db";
import { requireAuth } from "@/lib/auth";
import type { NextRequest } from "next/server";

export async function GET(request: NextRequest) {
  const auth = requireAuth(request);
  if (auth instanceof Response) return auth;

  const cat = request.nextUrl.searchParams.get("cat");
  const pool = await getPool();
  const req = pool.request();

  let query = "SELECT id, categoryId AS cat, name, price FROM dbo.MenuItems";
  if (cat) {
    req.input("cat", sql.NVarChar, cat);
    query += " WHERE categoryId = @cat";
  }

  const result = await req.query(query);
  return Response.json(result.recordset);
}
