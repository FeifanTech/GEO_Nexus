/**
 * 数据库连接测试（支持 SQLite 本地 / PostgreSQL 生产）
 *
 * 运行: npm run db:local:test
 */

import { prisma } from "../src/lib/prisma";

function isSqlite(): boolean {
  const url = process.env.DATABASE_URL ?? "";
  return url.startsWith("file:");
}

async function testConnection() {
  const mode = isSqlite() ? "SQLite (本地)" : "PostgreSQL (生产)";
  console.log(`🔍 测试数据库连接 [${mode}]...\n`);

  try {
    if (isSqlite()) {
      console.log("📊 测试 1: SQLite 版本");
      const result = await prisma.$queryRaw<
        Array<{ version: string }>
      >`SELECT sqlite_version() AS version`;
      console.log(`✅ 连接成功! SQLite ${result[0].version}\n`);
    } else {
      console.log("📊 测试 1: PostgreSQL 版本");
      const result = await prisma.$queryRaw<
        Array<{ version: string }>
      >`SELECT version()`;
      console.log("✅ 连接成功!");
      console.log(
        `   版本: ${result[0].version.split(" ").slice(0, 2).join(" ")}\n`
      );
    }

    console.log("📊 测试 2: 统计数据量");
    const counts = await Promise.all([
      prisma.user.count(),
      prisma.product.count(),
      prisma.competitor.count(),
      prisma.task.count(),
      prisma.searchQuery.count(),
      prisma.monitorTask.count(),
    ]);

    const stats = [
      { name: "User", count: counts[0] },
      { name: "Product", count: counts[1] },
      { name: "Competitor", count: counts[2] },
      { name: "Task", count: counts[3] },
      { name: "SearchQuery", count: counts[4] },
      { name: "MonitorTask", count: counts[5] },
    ];

    console.log("✅ 数据统计:");
    stats.forEach(({ name, count }) => {
      console.log(`   ${name.padEnd(15)}: ${count} 条记录`);
    });
    console.log("");

    console.log("🎉 数据库连接正常!\n");
    console.log("下一步:");
    if (isSqlite()) {
      console.log("  npm run dev          # 启动开发服务器");
      console.log("  npm run db:local:studio  # 打开数据库管理界面");
    } else {
      console.log("  npm run db:prod:studio   # 打开数据库管理界面");
    }
    console.log("");
  } catch (error) {
    console.error("❌ 测试失败:", error);
    console.error("\n请检查:");
    console.error("  1. .env.local 是否配置 DATABASE_URL");
    if (isSqlite()) {
      console.error("  2. 本地是否已运行 npm run setup:local");
    } else {
      console.error("  2. DATABASE_URL / DIRECT_URL 是否正确");
      console.error("  3. 是否已运行 npm run db:prod:push");
    }
    process.exit(1);
  }
}

async function main() {
  try {
    await testConnection();
  } finally {
    await prisma.$disconnect();
  }
}

main();
