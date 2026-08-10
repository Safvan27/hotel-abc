import { getPool, sql } from "@/lib/db";
import { signAuthToken } from "@/lib/auth";
import bcrypt from "bcryptjs";
import type { NextRequest } from "next/server";
import type { Role } from "@/lib/types";

const DEMO_MODE = process.env.NEXT_PUBLIC_DEMO_MODE === "true";

export async function POST(request: NextRequest) {
  const body = await request.json();
  const { username, password, role } = body as { username?: string; password?: string; role?: string };

  if (!username || !password || (role !== "admin" && role !== "waiter")) {
    return Response.json({ error: "username, password and a valid role are required" }, { status: 400 });
  }

  if (DEMO_MODE) {
    const demoUser = role === "admin" ? process.env.DEMO_ADMIN_USER : process.env.DEMO_WAITER_USER;
    const demoPass = role === "admin" ? process.env.DEMO_ADMIN_PASS : process.env.DEMO_WAITER_PASS;
    const demoName = role === "admin" ? "Admin" : "Waiter Raj";
    if (demoUser && demoPass && username === demoUser && password === demoPass) {
      const id = "demo-" + role;
      const token = signAuthToken({ sub: id, username, role: role as Role, displayName: demoName });
      return Response.json({ id, role, displayName: demoName, token });
    }
    return Response.json({ error: "Invalid username or password" }, { status: 401 });
  }

  const pool = await getPool();
  const result = await pool
    .request()
    .input("username", sql.NVarChar, username)
    .input("role", sql.NVarChar, role)
    .query("SELECT id, passwordHash, displayName FROM dbo.Users WHERE username = @username AND role = @role");

  const user = result.recordset[0];
  if (!user || !bcrypt.compareSync(password, user.passwordHash)) {
    return Response.json({ error: "Invalid username or password" }, { status: 401 });
  }

  const token = signAuthToken({ sub: String(user.id), username, role: role as Role, displayName: user.displayName });
  return Response.json({ id: String(user.id), role, displayName: user.displayName, token });
}
