import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { DEFAULT_SETTINGS } from "@/types/settings";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const email = String(body.email ?? "")
      .toLowerCase()
      .trim();
    const password = String(body.password ?? "");
    const name = String(body.name ?? "").trim() || email.split("@")[0];

    if (!email || !password) {
      return NextResponse.json(
        { error: "邮箱和密码不能为空" },
        { status: 400 }
      );
    }

    if (password.length < 8) {
      return NextResponse.json({ error: "密码至少 8 位" }, { status: 400 });
    }

    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) {
      return NextResponse.json({ error: "该邮箱已注册" }, { status: 409 });
    }

    const passwordHash = await bcrypt.hash(password, 12);

    const user = await prisma.user.create({
      data: {
        email,
        name,
        passwordHash,
        settings: {
          create: {
            language: DEFAULT_SETTINGS.language,
            theme: DEFAULT_SETTINGS.theme,
            notifications: {
              companyName: DEFAULT_SETTINGS.companyName,
              defaultBrand: DEFAULT_SETTINGS.defaultBrand,
              defaultModels: DEFAULT_SETTINGS.defaultModels,
              autoExecuteOnCreate: DEFAULT_SETTINGS.autoExecuteOnCreate,
              dataRetentionDays: DEFAULT_SETTINGS.dataRetentionDays,
              difyBaseUrl: DEFAULT_SETTINGS.difyBaseUrl,
              onboardingCompleted: false,
            },
          },
        },
      },
    });

    return NextResponse.json(
      { id: user.id, email: user.email, name: user.name },
      { status: 201 }
    );
  } catch (error) {
    console.error("注册失败:", error);
    return NextResponse.json({ error: "注册失败" }, { status: 500 });
  }
}
