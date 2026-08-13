import { desc, eq } from "drizzle-orm";
import { getDb } from "../../../db";
import { tasks } from "../../../db/schema";
import { currentUser, jsonError } from "../_lib";

const cities = [
  "Hồ Chí Minh",
  "Hà Nội",
  "Đà Nẵng",
  "Bình Dương",
  "Đồng Nai",
  "Hải Phòng",
  "Nha Trang",
  "Cần Thơ",
  "Long An",
  "Bắc Ninh",
  "Quảng Ninh",
  "Vũng Tàu",
  "Huế",
  "Nha Trang",
  "Phú Quốc",
  "Đà Lạt",
];

const concepts = [
  "bất động sản",
  "nhà đất",
  "đầu tư bất động sản",
  "mua bán nhà đất",
  "cho thuê nhà",
  "chung cư",
  "căn hộ",
  "đất nền",
];

function expand(input: string) {
  const roots = input
    .split(/\r?\n/)
    .map((x) => x.trim())
    .filter(Boolean);
  const phrases = new Set<string>();
  for (const root of roots) {
    phrases.add(root);
    const lower = root.toLowerCase();
    const chineseHints = [
      /房地產|地产|不動產/.test(root) && [
        "bất động sản Việt Nam",
        "nhà đất Việt Nam",
        "Vietnam real estate",
        "Vietnam property",
      ],
      /投資/.test(root) && [
        "đầu tư Việt Nam",
        "đầu tư bất động sản",
        "Vietnam investment",
        "foreign investment Vietnam",
      ],
      /台灣/.test(root) && [
        "người Đài Loan tại Việt Nam",
        "cộng đồng người Đài Loan Việt Nam",
        "Taiwanese in Vietnam",
      ],
      /越南/.test(root) && [
        "Việt Nam",
        "ở Việt Nam",
        "Vietnam",
      ],
    ].flatMap((x) => (Array.isArray(x) ? x : []));
    chineseHints.forEach((x) => phrases.add(x));

    if (/房地產|地产|不動產|real estate|property/i.test(lower)) {
      concepts.forEach((c) => phrases.add(c));
      phrases.add("bất động sản Việt Nam");
      phrases.add("Vietnam real estate");
    }
    if (/投資|investment/i.test(lower)) {
      phrases.add("đầu tư bất động sản");
      phrases.add("Vietnam investment");
      phrases.add("đầu tư Việt Nam");
    }
    if (/台灣|taiwan/i.test(lower)) {
      phrases.add("Taiwanese in Vietnam");
      phrases.add("người Đài Loan tại Việt Nam");
    }
  }

  for (const city of cities) {
    phrases.add(`${city} bất động sản`);
    phrases.add(`${city} nhà đất`);
    phrases.add(`${city} đầu tư bất động sản`);
    phrases.add(`${city} chung cư`);
    phrases.add(`${city} cho thuê`);
  }
  phrases.add("Vietnam real estate");
  phrases.add("Vietnam property");
  phrases.add("Vietnam housing");
  phrases.add("bất động sản Việt Nam");
  phrases.add("nhà đất Việt Nam");
  phrases.add("mua bán nhà đất");
  phrases.add("đầu tư bất động sản");
  phrases.add("cộng đồng bất động sản Việt Nam");
  phrases.add("cộng đồng nhà đất Việt Nam");
  phrases.add("nhà đất Sài Gòn");
  phrases.add("bất động sản Hà Nội");
  phrases.add("bất động sản Đà Nẵng");
  return [...phrases].slice(0, 180);
}

export async function GET(r:Request){const u=await currentUser(r);if(!u)return jsonError("未登入",401);return Response.json({tasks:await getDb().select().from(tasks).where(eq(tasks.organizationId,u.organizationId)).orderBy(desc(tasks.createdAt)).limit(100)})}
export async function POST(r:Request){const u=await currentUser(r);if(!u)return jsonError("未登入",401);const b=await r.json() as {name?:string;keywords?:string;region?:string;targetCount?:number};if(!b.name?.trim()||!b.keywords?.trim())return jsonError("請輸入任務名稱與關鍵字");const terms=expand(b.keywords);const [task]=await getDb().insert(tasks).values({organizationId:u.organizationId,userId:u.id,name:b.name.trim(),keywords:b.keywords.trim(),expandedKeywords:JSON.stringify(terms),region:b.region||"全越南",targetCount:Math.min(Math.max(Number(b.targetCount)||100,1),5000),createdAt:new Date(),updatedAt:new Date()}).returning();return Response.json({task,terms},{status:201})}
