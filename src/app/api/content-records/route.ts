import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getUserIdOrNull, unauthorizedResponse } from "@/lib/api-auth";

export async function GET() {
  try {
    const userId = await getUserIdOrNull();
    if (!userId) return unauthorizedResponse();

    const records = await prisma.contentRecord.findMany({
      where: { userId },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json(records);
  } catch (error) {
    console.error("获取内容记录失败:", error);
    return NextResponse.json({ error: "获取内容记录失败" }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const userId = await getUserIdOrNull();
    if (!userId) return unauthorizedResponse();

    const body = await request.json();

    const record = await prisma.contentRecord.create({
      data: {
        userId,
        productId: body.productId,
        productName: body.productName,
        type: body.type,
        platform: body.platform,
        content: body.content,
      },
    });

    return NextResponse.json(record, { status: 201 });
  } catch (error) {
    console.error("创建内容记录失败:", error);
    return NextResponse.json({ error: "创建内容记录失败" }, { status: 500 });
  }
}
