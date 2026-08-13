import { integer, sqliteTable, text, uniqueIndex } from "drizzle-orm/sqlite-core";

export const tasks = sqliteTable("tasks", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  organizationId: text("organization_id").notNull(),
  name: text("name").notNull(),
  keywords: text("keywords").notNull(),
  region: text("region").notNull().default("全越南"),
  targetCount: integer("target_count").notNull().default(1000),
  status: text("status").notNull().default("queued"),
  createdAt: integer("created_at", { mode: "timestamp" }).notNull().$defaultFn(() => new Date()),
});

export const groups = sqliteTable("groups", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  organizationId: text("organization_id").notNull(),
  taskId: integer("task_id"),
  facebookUrl: text("facebook_url").notNull(),
  originalName: text("original_name").notNull(),
  chineseName: text("chinese_name"),
  region: text("region").notNull().default("全越南／未明確"),
  category: text("category").notNull().default("越南投資／房地產"),
  memberCount: integer("member_count"),
  visibility: text("visibility"),
  sourceKeyword: text("source_keyword"),
  discoveredAt: integer("discovered_at", { mode: "timestamp" }).notNull().$defaultFn(() => new Date()),
}, (table) => [uniqueIndex("idx_groups_org_url").on(table.organizationId, table.facebookUrl)]);
