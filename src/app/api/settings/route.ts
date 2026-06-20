import { NextRequest, NextResponse } from "next/server";
import { Prisma } from "@/generated/prisma";
import { prisma } from "@/lib/prisma";
import { getUserIdOrNull, unauthorizedResponse } from "@/lib/api-auth";
import {
  dbToSystemSettings,
  getOnboardingCompleted,
  systemSettingsToDb,
} from "@/lib/settings-mapper";
import { DEFAULT_SETTINGS } from "@/types/settings";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const userId = await getUserIdOrNull();
    if (!userId) return unauthorizedResponse();

    let row = await prisma.userSettings.findUnique({ where: { userId } });
    if (!row) {
      row = await prisma.userSettings.create({
        data: {
          userId,
          language: DEFAULT_SETTINGS.language,
          theme: DEFAULT_SETTINGS.theme,
          notifications: {
            difyBaseUrl: DEFAULT_SETTINGS.difyBaseUrl,
            onboardingCompleted: false,
          },
        },
      });
    }

    return NextResponse.json({
      settings: dbToSystemSettings(row),
      onboardingCompleted: getOnboardingCompleted(row),
    });
  } catch (error) {
    console.error("获取设置失败:", error);
    return NextResponse.json({ error: "获取设置失败" }, { status: 500 });
  }
}

export async function PUT(request: NextRequest) {
  try {
    const userId = await getUserIdOrNull();
    if (!userId) return unauthorizedResponse();

    const body = await request.json();
    const { settings, onboardingCompleted } = body;

    const existing = await prisma.userSettings.findUnique({
      where: { userId },
    });
    const prevNotifications =
      (existing?.notifications as Record<string, unknown>) ?? {};

    const dbPayload = systemSettingsToDb(settings ?? {});
    const notifications = {
      ...prevNotifications,
      ...(dbPayload.notifications as Record<string, unknown>),
    };

    if (typeof onboardingCompleted === "boolean") {
      notifications.onboardingCompleted = onboardingCompleted;
    }

    const row = await prisma.userSettings.upsert({
      where: { userId },
      create: {
        userId,
        difyApiKey: dbPayload.difyApiKey,
        language: dbPayload.language ?? DEFAULT_SETTINGS.language,
        theme: dbPayload.theme ?? DEFAULT_SETTINGS.theme,
        notifications: notifications as Prisma.InputJsonValue,
      },
      update: {
        difyApiKey: dbPayload.difyApiKey,
        language: dbPayload.language,
        theme: dbPayload.theme,
        notifications: notifications as Prisma.InputJsonValue,
      },
    });

    return NextResponse.json({
      settings: dbToSystemSettings(row),
      onboardingCompleted: getOnboardingCompleted(row),
    });
  } catch (error) {
    console.error("更新设置失败:", error);
    return NextResponse.json({ error: "更新设置失败" }, { status: 500 });
  }
}
