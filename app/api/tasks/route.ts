import { desc, eq } from "drizzle-orm";
import { getDb } from "../../../db";
import { tasks } from "../../../db/schema";

const ORG = "default-org";

export async function GET() {
  const db = getDb();
  return Response.json({ tasks: await db.select().from(tasks).where(eq(tasks.organizationId, ORG)).orderBy(desc(tasks.createdAt)).limit(100) });
}

export async function POST(request: Request) {
  const body = await request.json() as { name?: string; keywords?: string; region?: string; targetCount?: number };
  if (!body.name?.trim() || !body.keywords?.trim()) return Response.json({ error: "name and keywords are required" }, { status: 400 });
  const db = getDb();
  const [task] = await db.insert(tasks).values({ organizationId: ORG, name: body.name.trim(), keywords: body.keywords.trim(), region: body.region || "全越南", targetCount: Math.min(Math.max(Number(body.targetCount) || 1000, 1), 10000) }).returning();
  return Response.json({ task }, { status: 201 });
}
