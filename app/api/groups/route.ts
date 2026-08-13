import { desc, eq } from "drizzle-orm";
import { getDb } from "../../../db";
import { groups } from "../../../db/schema";

const ORG = "default-org";
const normalize = (value: string) => {
  try { const url = new URL(value); return `https://www.facebook.com${url.pathname.replace(/\/+$/, "")}/`; } catch { return value.trim(); }
};

export async function GET() {
  const db = getDb();
  return Response.json({ groups: await db.select().from(groups).where(eq(groups.organizationId, ORG)).orderBy(desc(groups.memberCount)).limit(5000) });
}

export async function POST(request: Request) {
  const body = await request.json() as { items?: Array<Record<string, unknown>>; taskId?: number };
  if (!Array.isArray(body.items)) return Response.json({ error: "items array is required" }, { status: 400 });
  const db = getDb(); let accepted = 0;
  for (const item of body.items.slice(0, 500)) {
    const facebookUrl = normalize(String(item.facebookUrl || ""));
    const originalName = String(item.originalName || "").trim();
    if (!facebookUrl.includes("facebook.com/groups/") || !originalName) continue;
    await db.insert(groups).values({ organizationId: ORG, taskId: body.taskId || null, facebookUrl, originalName, chineseName: String(item.chineseName || "") || null, region: String(item.region || "全越南／未明確"), category: String(item.category || "越南投資／房地產"), memberCount: Number(item.memberCount) || null, visibility: String(item.visibility || "") || null, sourceKeyword: String(item.sourceKeyword || "") || null }).onConflictDoUpdate({ target: [groups.organizationId, groups.facebookUrl], set: { originalName, memberCount: Number(item.memberCount) || null, region: String(item.region || "全越南／未明確"), sourceKeyword: String(item.sourceKeyword || "") || null } });
    accepted++;
  }
  return Response.json({ accepted });
}
