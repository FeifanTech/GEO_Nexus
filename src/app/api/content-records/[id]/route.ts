import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getUserIdOrNull, unauthorizedResponse } from "@/lib/api-auth";

export async function DELETE(
  _request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const userId = await getUserIdOrNull();
    if (!userId) return unauthorizedResponse();

    const existing = await prisma.contentRecord.findFirst({
      where: { id: params.id, userId },
    });
    if (!existing) {
      return NextResponse.json({ error: "记录不存在" }, { status: 404 });
    }

    await prisma.contentRecord.delete({ where: { id: params.id } });
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("删除内容记录失败:", error);
    return NextResponse.json({ error: "删除内容记录失败" }, { status: 500 });
  }
}
