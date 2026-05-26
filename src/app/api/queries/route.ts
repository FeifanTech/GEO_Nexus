import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getUserIdOrNull, unauthorizedResponse } from "@/lib/api-auth";

export async function GET() {
  try {
    const userId = await getUserIdOrNull();
    if (!userId) return unauthorizedResponse();

    const queries = await prisma.searchQuery.findMany({
      where: { userId },
      orderBy: { createdAt: "desc" },
    });
    return NextResponse.json(queries);
  } catch (error) {
    console.error("获取问题列表失败:", error);
    return NextResponse.json({ error: "获取问题列表失败" }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const userId = await getUserIdOrNull();
    const body = await request.json();
    if (!userId) return unauthorizedResponse();

    const query = await prisma.searchQuery.create({
      data: {
        userId,
        question: body.question,
        intent: body.intent,
        category: body.category,
        tags: body.tags || [],
        isActive: body.isActive !== undefined ? body.isActive : true,
      },
    });

    return NextResponse.json(query, { status: 201 });
  } catch (error) {
    console.error("创建问题失败:", error);
    return NextResponse.json({ error: "创建问题失败" }, { status: 500 });
  }
}
