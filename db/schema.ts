import { integer, sqliteTable, text, uniqueIndex, index } from "drizzle-orm/sqlite-core";

export const organizations = sqliteTable("organizations", {
  id: text("id").primaryKey(), name: text("name").notNull(),
  plan: text("plan").notNull().default("standard"), enabled: integer("enabled", { mode: "boolean" }).notNull().default(true),
  expiresAt: integer("expires_at", { mode: "timestamp" }), createdAt: integer("created_at", { mode: "timestamp" }).notNull().$defaultFn(() => new Date()),
});
export const users = sqliteTable("users", {
  id: text("id").primaryKey(), organizationId: text("organization_id").notNull(), username: text("username").notNull(),
  passwordHash: text("password_hash").notNull(), passwordSalt: text("password_salt").notNull(), role: text("role").notNull().default("member"),
  enabled: integer("enabled", { mode: "boolean" }).notNull().default(true), createdAt: integer("created_at", { mode: "timestamp" }).notNull().$defaultFn(() => new Date()),
}, t => [uniqueIndex("idx_users_username").on(t.username), index("idx_users_org").on(t.organizationId)]);
export const sessions = sqliteTable("sessions", {
  id: text("id").primaryKey(), userId: text("user_id").notNull(), expiresAt: integer("expires_at", { mode: "timestamp" }).notNull(),
  createdAt: integer("created_at", { mode: "timestamp" }).notNull().$defaultFn(() => new Date()),
}, t => [index("idx_sessions_user").on(t.userId)]);
export const tasks = sqliteTable("tasks", {
  id: integer("id").primaryKey({ autoIncrement: true }), organizationId: text("organization_id").notNull(), userId: text("user_id").notNull(),
  name: text("name").notNull(), keywords: text("keywords").notNull(), expandedKeywords: text("expanded_keywords"), region: text("region").notNull().default("全越南"),
  targetCount: integer("target_count").notNull().default(1000), status: text("status").notNull().default("queued"), foundCount: integer("found_count").notNull().default(0),
  createdAt: integer("created_at", { mode: "timestamp" }).notNull().$defaultFn(() => new Date()), updatedAt: integer("updated_at", { mode: "timestamp" }).notNull().$defaultFn(() => new Date()),
}, t => [index("idx_tasks_org_created").on(t.organizationId, t.createdAt)]);
export const groups = sqliteTable("groups", {
  id: integer("id").primaryKey({ autoIncrement: true }), organizationId: text("organization_id").notNull(), taskId: integer("task_id"),
  facebookUrl: text("facebook_url").notNull(), originalName: text("original_name").notNull(), chineseName: text("chinese_name"), region: text("region").notNull().default("全越南／未明確"),
  category: text("category").notNull().default("其他"), memberCount: integer("member_count"), visibility: text("visibility"), activity: text("activity"),
  sourceKeyword: text("source_keyword"), discoveredAt: integer("discovered_at", { mode: "timestamp" }).notNull().$defaultFn(() => new Date()),
}, t => [uniqueIndex("idx_groups_org_url").on(t.organizationId, t.facebookUrl), index("idx_groups_org_members").on(t.organizationId, t.memberCount)]);
