import { getPool, sql } from "@/lib/db";
import { requireAuth } from "@/lib/auth";
import type { NextRequest } from "next/server";

export async function DELETE(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const auth = requireAuth(request, ["admin"]);
  if (auth instanceof Response) return auth;

  const { id } = await params;
  const pool = await getPool();

  const result = await pool.request().input("id", sql.NVarChar, id).query("SELECT role FROM dbo.Users WHERE id = @id");
  const row = result.recordset[0];
  if (!row) {
    return Response.json({ error: "Staff member not found" }, { status: 404 });
  }
  // Admin accounts are provisioned separately and can't be removed from this screen.
  if (row.role === "admin") {
    return Response.json({ error: "Admin accounts can't be removed here" }, { status: 403 });
  }

  await pool.request().input("id", sql.NVarChar, id).query("DELETE FROM dbo.Users WHERE id = @id");
  return Response.json({ ok: true });
}
