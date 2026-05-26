import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getUserIdOrNull, unauthorizedResponse } from "@/lib/api-auth";

export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const userId = await getUserIdOrNull();
    if (!userId) return unauthorizedResponse();

    const body = await request.json();
    const existing = await prisma.diagnosisRecord.findFirst({
      where: { id: params.id, userId },
    });
    if (!existing) {
      return NextResponse.json({ error: "记录不存在" }, { status: 404 });
    }

    const record = await prisma.diagnosisRecord.update({
      where: { id: params.id },
      data: {
        response: body.response ?? body.result ?? existing.response,
      },
    });

    return NextResponse.json(record);
  } catch (error) {
    console.error("更新诊断记录失败:", error);
    return NextResponse.json({ error: "更新诊断记录失败" }, { status: 500 });
  }
}

export async function DELETE(
  _request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const userId = await getUserIdOrNull();
    if (!userId) return unauthorizedResponse();

    const existing = await prisma.diagnosisRecord.findFirst({
      where: { id: params.id, userId },
    });
    if (!existing) {
      return NextResponse.json({ error: "记录不存在" }, { status: 404 });
    }

    await prisma.diagnosisRecord.delete({ where: { id: params.id } });
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("删除诊断记录失败:", error);
    return NextResponse.json({ error: "删除诊断记录失败" }, { status: 500 });
  }
}
