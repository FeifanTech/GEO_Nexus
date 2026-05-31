/**
 * First customer demo seed script.
 *
 * Usage:
 *   npm run db:seed
 *
 * Optional env:
 *   SEED_ADMIN_EMAIL=owner@example.com
 *   SEED_ADMIN_PASSWORD=YourStrongPassword
 *   SEED_ADMIN_NAME=Customer Admin
 */

import bcrypt from "bcryptjs";
import { prisma } from "../src/lib/prisma";

const SEED_ADMIN_EMAIL =
  process.env.SEED_ADMIN_EMAIL?.toLowerCase().trim() || "admin@geonexus.local";
const SEED_ADMIN_PASSWORD = process.env.SEED_ADMIN_PASSWORD || "GeoNexus#2026!";
const SEED_ADMIN_NAME = process.env.SEED_ADMIN_NAME || "Customer Admin";

async function ensureAdminUser() {
  const passwordHash = await bcrypt.hash(SEED_ADMIN_PASSWORD, 12);

  const user = await prisma.user.upsert({
    where: { email: SEED_ADMIN_EMAIL },
    create: {
      email: SEED_ADMIN_EMAIL,
      name: SEED_ADMIN_NAME,
      passwordHash,
    },
    update: {
      name: SEED_ADMIN_NAME,
      passwordHash,
    },
  });

  await prisma.userSettings.upsert({
    where: { userId: user.id },
    create: {
      userId: user.id,
      defaultModel: "qwen",
      language: "zh-CN",
      theme: "light",
      difyApiKey: process.env.DIFY_API_KEY || null,
      notifications: {
        difyBaseUrl: process.env.DIFY_API_BASE_URL || "https://api.dify.ai/v1",
        companyName: "First Customer",
        defaultBrand: "云汐护肤",
        defaultModels: ["qwen", "kimi", "gpt4"],
        autoExecuteOnCreate: true,
        dataRetentionDays: 90,
        onboardingCompleted: true,
      },
    },
    update: {
      difyApiKey: process.env.DIFY_API_KEY || undefined,
      notifications: {
        difyBaseUrl: process.env.DIFY_API_BASE_URL || "https://api.dify.ai/v1",
        companyName: "First Customer",
        defaultBrand: "云汐护肤",
        defaultModels: ["qwen", "kimi", "gpt4"],
        autoExecuteOnCreate: true,
        dataRetentionDays: 90,
        onboardingCompleted: true,
      },
    },
  });

  return user;
}

async function clearUserBusinessData(userId: string) {
  await prisma.$transaction([
    prisma.monitorTask.deleteMany({ where: { userId } }),
    prisma.task.deleteMany({ where: { userId } }),
    prisma.searchQuery.deleteMany({ where: { userId } }),
    prisma.competitor.deleteMany({ where: { userId } }),
    prisma.product.deleteMany({ where: { userId } }),
    prisma.diagnosisRecord.deleteMany({ where: { userId } }),
    prisma.contentRecord.deleteMany({ where: { userId } }),
  ]);
}

async function seedBusinessData(userId: string) {
  const productA = await prisma.product.create({
    data: {
      userId,
      name: "云汐修护精华液",
      category: "护肤",
      description: "主打屏障修护与舒缓泛红，适合敏感肌日常维稳。",
      sellingPoints: ["修护皮肤屏障", "舒缓泛红敏感", "轻薄好吸收"],
      targetUsers: "20-35岁敏感肌用户",
      priceRange: "199-259",
      competitorIds: [],
    },
  });

  const productB = await prisma.product.create({
    data: {
      userId,
      name: "云汐保湿面霜",
      category: "护肤",
      description: "长效保湿并减少干纹，适合秋冬季节使用。",
      sellingPoints: ["长效保湿", "改善干燥粗糙", "妆前不搓泥"],
      targetUsers: "干皮与混干肤质",
      priceRange: "159-219",
      competitorIds: [],
    },
  });

  const competitorA = await prisma.competitor.create({
    data: {
      userId,
      name: "A品牌修护精华",
      description: JSON.stringify({
        category: "护肤",
        priceRange: "229-299",
        targetAudience: "敏感肌用户",
        notes: "品牌认知度高，渠道强",
      }),
      advantages: ["品牌心智强", "线下渠道广"],
      disadvantages: ["价格偏高", "成分争议多"],
      channels: ["天猫", "抖音", "小红书"],
    },
  });

  const competitorB = await prisma.competitor.create({
    data: {
      userId,
      name: "B品牌保湿霜",
      description: JSON.stringify({
        category: "护肤",
        priceRange: "139-199",
        targetAudience: "学生党与入门用户",
        notes: "价格优势明显",
      }),
      advantages: ["价格低", "促销力度大"],
      disadvantages: ["复购稳定性一般", "高端感不足"],
      channels: ["京东", "拼多多", "抖音"],
    },
  });

  await prisma.product.update({
    where: { id: productA.id },
    data: { competitorIds: [competitorA.id, competitorB.id] },
  });
  await prisma.product.update({
    where: { id: productB.id },
    data: { competitorIds: [competitorA.id, competitorB.id] },
  });

  const queryA = await prisma.searchQuery.create({
    data: {
      userId,
      question: "敏感肌修护精华推荐",
      intent: "recommendation",
      category: "recommendation",
      isActive: true,
      tags: {
        priority: "high",
        status: "active",
        productIds: [productA.id],
        competitorIds: [competitorA.id],
        expectedBrands: ["云汐护肤"],
        keywords: ["敏感肌", "修护", "精华"],
        notes: "用于品牌推荐场景监测",
      },
    },
  });

  const queryB = await prisma.searchQuery.create({
    data: {
      userId,
      question: "秋冬保湿面霜哪个牌子好",
      intent: "category_search",
      category: "category_search",
      isActive: true,
      tags: {
        priority: "medium",
        status: "active",
        productIds: [productB.id],
        competitorIds: [competitorB.id],
        expectedBrands: ["云汐护肤"],
        keywords: ["保湿", "面霜", "秋冬"],
        notes: "用于品类问题监测",
      },
    },
  });

  await prisma.task.createMany({
    data: [
      {
        userId,
        title: "优化修护精华 PDP 摘要",
        description: "突出屏障修护与舒缓功效，提高 AI 推荐命中率。",
        productId: productA.id,
        type: "pdp_optimize",
        status: "todo",
        priority: "high",
        checklist: [
          { id: "c1", text: "补充临床数据", completed: false },
          { id: "c2", text: "加入真实场景文案", completed: false },
        ],
        assignee: SEED_ADMIN_NAME,
      },
      {
        userId,
        title: "执行首轮 AI 排名监测",
        description: "覆盖 qwen/kimi/gpt4 三模型并输出基线报告。",
        productId: productA.id,
        type: "geo_diagnosis",
        status: "in_progress",
        priority: "medium",
        checklist: [
          { id: "c3", text: "问题库抽样 10 条", completed: true },
          { id: "c4", text: "记录提及率", completed: false },
        ],
        assignee: SEED_ADMIN_NAME,
      },
    ],
  });

  await prisma.monitorTask.create({
    data: {
      userId,
      productId: productA.id,
      queryIds: [queryA.id, queryB.id],
      targetBrand: "云汐护肤",
      models: ["qwen", "kimi", "gpt4"],
      status: "pending",
      results: {
        query: queryA.question,
        queryId: queryA.id,
        rankings: [],
      },
    },
  });

  await prisma.diagnosisRecord.create({
    data: {
      userId,
      productId: productA.id,
      productName: productA.name,
      type: "rank",
      query: "请评估该产品在 AI 推荐场景中的曝光概率。",
      response:
        "当前产品在“敏感肌修护”场景具备较强匹配度，建议补充成分证据与用户真实反馈以提高推荐稳定性。",
    },
  });

  await prisma.contentRecord.create({
    data: {
      userId,
      productId: productA.id,
      productName: productA.name,
      type: "pdp",
      content:
        "云汐修护精华液，专为敏感肌打造。轻薄易吸收，帮助修护屏障、舒缓泛红，日常维稳更安心。",
    },
  });
}

async function logDatabaseTarget() {
  const dbs = await prisma.$queryRaw<
    Array<{ seq: bigint; name: string; file: string }>
  >`PRAGMA database_list`;
  const main = dbs.find((db) => db.name === "main");
  console.log(
    `   Database: ${main?.file ?? process.env.DATABASE_URL ?? "unknown"}`
  );
}

async function main() {
  console.log("🌱 Start seeding first-customer demo data...");

  const dbUrl = process.env.DATABASE_URL ?? "";
  if (dbUrl.startsWith("prisma+") || dbUrl.startsWith("postgresql://")) {
    console.error(
      "❌ 当前 DATABASE_URL 指向 PostgreSQL，本地请使用: npm run db:local:seed"
    );
    process.exit(1);
  }

  await logDatabaseTarget();

  const user = await ensureAdminUser();
  await clearUserBusinessData(user.id);
  await seedBusinessData(user.id);

  const [products, competitors, queries, tasks, monitors, diagnosis, content] =
    await Promise.all([
      prisma.product.count({ where: { userId: user.id } }),
      prisma.competitor.count({ where: { userId: user.id } }),
      prisma.searchQuery.count({ where: { userId: user.id } }),
      prisma.task.count({ where: { userId: user.id } }),
      prisma.monitorTask.count({ where: { userId: user.id } }),
      prisma.diagnosisRecord.count({ where: { userId: user.id } }),
      prisma.contentRecord.count({ where: { userId: user.id } }),
    ]);

  console.log("✅ Seed completed");
  console.log(`   Admin: ${SEED_ADMIN_EMAIL}`);
  console.log(`   Password: ${SEED_ADMIN_PASSWORD}`);
  console.log(
    `   Data -> products:${products}, competitors:${competitors}, queries:${queries}, tasks:${tasks}, monitor:${monitors}, diagnosis:${diagnosis}, content:${content}`
  );
}

main()
  .catch((error) => {
    console.error("❌ Seed failed:", error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
