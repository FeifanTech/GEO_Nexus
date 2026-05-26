import { prisma } from "@/lib/prisma";
import { dbToSystemSettings } from "@/lib/settings-mapper";
import { DEFAULT_SETTINGS } from "@/types/settings";

export interface DifyRuntimeConfig {
  apiKey: string;
  baseUrl: string;
}

/**
 * 从用户设置读取 Dify 配置，环境变量仅作兜底（便于本地开发）
 */
export async function getDifyConfigForUser(
  userId: string
): Promise<DifyRuntimeConfig> {
  const row = await prisma.userSettings.findUnique({ where: { userId } });
  const settings = row ? dbToSystemSettings(row) : DEFAULT_SETTINGS;

  const apiKey = settings.difyApiKey?.trim() || process.env.DIFY_API_KEY || "";
  const baseUrl = (
    settings.difyBaseUrl?.trim() ||
    process.env.DIFY_API_BASE_URL ||
    "https://api.dify.ai/v1"
  ).replace(/\/$/, "");

  return { apiKey, baseUrl };
}
