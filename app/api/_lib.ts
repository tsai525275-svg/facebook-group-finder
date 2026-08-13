import { env } from "cloudflare:workers";
import { and, eq, gt } from "drizzle-orm";
import { ensureSchema, getDb } from "../../db";
import { organizations, sessions, users } from "../../db/schema";

const enc = new TextEncoder();
const hex = (b: ArrayBuffer) => [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, "0")).join("");
export async function hashPassword(password: string, salt: string) {
  const key = await crypto.subtle.importKey("raw", enc.encode(password), "PBKDF2", false, ["deriveBits"]);
  return hex(await crypto.subtle.deriveBits({ name: "PBKDF2", hash: "SHA-256", salt: enc.encode(salt), iterations: 120000 }, key, 256));
}
export const cookie = (id: string, maxAge = 604800) => `vg_session=${id}; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=${maxAge}`;
export async function currentUser(request: Request) {
  await ensureSchema(); const sid = request.headers.get("cookie")?.match(/(?:^|; )vg_session=([^;]+)/)?.[1]; if (!sid) return null;
  const db = getDb(); const rows = await db.select({ id: users.id, username: users.username, role: users.role, organizationId: users.organizationId, userEnabled: users.enabled, orgEnabled: organizations.enabled, expiresAt: organizations.expiresAt }).from(sessions).innerJoin(users, eq(sessions.userId, users.id)).innerJoin(organizations, eq(users.organizationId, organizations.id)).where(and(eq(sessions.id, sid), gt(sessions.expiresAt, new Date()))).limit(1);
  const u = rows[0]; if (!u || !u.userEnabled || !u.orgEnabled || (u.expiresAt && u.expiresAt < new Date())) return null; return u;
}
export function jsonError(error: string, status = 400) { return Response.json({ error }, { status }); }
export function setupSecret() { return (env as unknown as Record<string,string>).SETUP_SECRET || ""; }
