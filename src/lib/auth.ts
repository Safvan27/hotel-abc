import jwt from "jsonwebtoken";
import type { NextRequest } from "next/server";
import type { Role } from "./types";

const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || "12h";

function getSecret(): string {
  const secret = process.env.JWT_SECRET;
  if (!secret) {
    throw new Error("JWT_SECRET environment variable is not set");
  }
  return secret;
}

export interface AuthUser {
  sub: string;
  username: string;
  role: Role;
  displayName: string;
}

export function signAuthToken(user: AuthUser): string {
  const options: jwt.SignOptions = { expiresIn: JWT_EXPIRES_IN as jwt.SignOptions["expiresIn"] };
  return jwt.sign(user, getSecret(), options);
}

function extractToken(request: NextRequest): string | null {
  const header = request.headers.get("authorization");
  if (!header || !header.startsWith("Bearer ")) return null;
  const token = header.slice(7).trim();
  return token || null;
}

/**
 * Verifies the request's `Authorization: Bearer <token>` header.
 *
 * Returns the decoded user on success, or a Response the caller should
 * `return` as-is (401 if the token is missing/invalid, 403 if the user's
 * role isn't in `allowedRoles`).
 */
export function requireAuth(request: NextRequest, allowedRoles?: Role[]): AuthUser | Response {
  const token = extractToken(request);
  if (!token) {
    return Response.json({ error: "Authentication required" }, { status: 401 });
  }

  let user: AuthUser;
  try {
    user = jwt.verify(token, getSecret()) as AuthUser;
  } catch {
    return Response.json({ error: "Invalid or expired token" }, { status: 401 });
  }

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return Response.json({ error: "Insufficient permissions" }, { status: 403 });
  }

  return user;
}
