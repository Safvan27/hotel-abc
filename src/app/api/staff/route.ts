import { getPool, sql } from "@/lib/db";
import { requireAuth } from "@/lib/auth";
import bcrypt from "bcryptjs";
import type { NextRequest } from "next/server";

export async function GET(request: NextRequest) {
  const auth = requireAuth(request, ["admin"]);
  if (auth instanceof Response) return auth;

  const pool = await getPool();
  const result = await pool.request().query("SELECT id, username, role, displayName FROM dbo.Users ORDER BY role, displayName");
  return Response.json(result.recordset);
}

export async function POST(request: NextRequest) {
  const auth = requireAuth(request, ["admin"]);
  if (auth instanceof Response) return auth;

  const body = await request.json();
  const { username, password, displayName } = body as { username?: string; password?: string; displayName?: string };

  if (!username || !password || !displayName) {
    return Response.json({ error: "username, password and displayName are required" }, { status: 400 });
  }
  if (password.length < 4) {
    return Response.json({ error: "Password must be at least 4 characters" }, { status: 400 });
  }

  const pool = await getPool();

  const existing = await pool
    .request()
    .input("username", sql.NVarChar, username)
    .query("SELECT id FROM dbo.Users WHERE username = @username");
  if (existing.recordset[0]) {
    return Response.json({ error: "Username is already taken" }, { status: 409 });
  }

  // Staff added from this screen are always waiters — admin accounts are provisioned separately.
  const id = "u" + Date.now().toString(36);
  const passwordHash = bcrypt.hashSync(password, 10);

  await pool
    .request()
    .input("id", sql.NVarChar, id)
    .input("username", sql.NVarChar, username)
    .input("passwordHash", sql.NVarChar, passwordHash)
    .input("displayName", sql.NVarChar, displayName)
    .query(`
      INSERT INTO dbo.Users (id, username, passwordHash, role, displayName)
      VALUES (@id, @username, @passwordHash, 'waiter', @displayName)
    `);

  return Response.json({ id, username, role: "waiter", displayName });
}
