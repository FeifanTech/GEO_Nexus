import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getUserIdOrNull, unauthorizedResponse } from "@/lib/api-auth";

/** DELETE /api/user/data — 清除当前用户全部业务数据 */
export async function DELETE() {
  try {
    const userId = await getUserIdOrNull();
    if (!userId) return unauthorizedResponse();

    await prisma.$transaction([
      prisma.product.deleteMany({ where: { userId } }),
      prisma.competitor.deleteMany({ where: { userId } }),
      prisma.task.deleteMany({ where: { userId } }),
      prisma.searchQuery.deleteMany({ where: { userId } }),
      prisma.monitorTask.deleteMany({ where: { userId } }),
      prisma.diagnosisRecord.deleteMany({ where: { userId } }),
      prisma.contentRecord.deleteMany({ where: { userId } }),
    ]);

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("清除用户数据失败:", error);
    return NextResponse.json({ error: "清除数据失败" }, { status: 500 });
  }
}
