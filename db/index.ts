import { env } from "cloudflare:workers";
import { drizzle } from "drizzle-orm/d1";
import * as schema from "./schema";
export const getDb = () => drizzle(env.DB, { schema });
export async function ensureSchema() {
  const d1 = env.DB;
  const statements = [
    `CREATE TABLE IF NOT EXISTS organizations (id TEXT PRIMARY KEY, name TEXT NOT NULL, plan TEXT NOT NULL DEFAULT 'standard', enabled INTEGER NOT NULL DEFAULT 1, expires_at INTEGER, created_at INTEGER NOT NULL)`,
    `CREATE TABLE IF NOT EXISTS users (id TEXT PRIMARY KEY, organization_id TEXT NOT NULL, username TEXT NOT NULL UNIQUE, password_hash TEXT NOT NULL, password_salt TEXT NOT NULL, role TEXT NOT NULL DEFAULT 'member', enabled INTEGER NOT NULL DEFAULT 1, created_at INTEGER NOT NULL)`,
    `CREATE TABLE IF NOT EXISTS sessions (id TEXT PRIMARY KEY, user_id TEXT NOT NULL, expires_at INTEGER NOT NULL, created_at INTEGER NOT NULL)`,
    `CREATE TABLE IF NOT EXISTS tasks (id INTEGER PRIMARY KEY AUTOINCREMENT, organization_id TEXT NOT NULL, user_id TEXT NOT NULL, name TEXT NOT NULL, keywords TEXT NOT NULL, expanded_keywords TEXT, region TEXT NOT NULL DEFAULT '全越南', target_count INTEGER NOT NULL DEFAULT 1000, status TEXT NOT NULL DEFAULT 'queued', found_count INTEGER NOT NULL DEFAULT 0, created_at INTEGER NOT NULL, updated_at INTEGER NOT NULL)`,
    `CREATE TABLE IF NOT EXISTS groups (id INTEGER PRIMARY KEY AUTOINCREMENT, organization_id TEXT NOT NULL, task_id INTEGER, facebook_url TEXT NOT NULL, original_name TEXT NOT NULL, chinese_name TEXT, region TEXT NOT NULL DEFAULT '全越南／未明確', category TEXT NOT NULL DEFAULT '其他', member_count INTEGER, visibility TEXT, activity TEXT, source_keyword TEXT, discovered_at INTEGER NOT NULL)`,
    `CREATE UNIQUE INDEX IF NOT EXISTS idx_groups_org_url ON groups(organization_id, facebook_url)`,
    `CREATE INDEX IF NOT EXISTS idx_groups_org_members ON groups(organization_id, member_count)`,
    `CREATE INDEX IF NOT EXISTS idx_tasks_org_created ON tasks(organization_id, created_at)`,
    `CREATE INDEX IF NOT EXISTS idx_sessions_user ON sessions(user_id)`
  ];
  await d1.batch(statements.map(sql => d1.prepare(sql)));
}
