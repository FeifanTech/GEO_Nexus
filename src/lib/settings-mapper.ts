import type { UserSettings } from "@/generated/prisma";
import { DEFAULT_SETTINGS, type SystemSettings } from "@/types/settings";

type SettingsExtras = {
  companyName?: string;
  defaultBrand?: string;
  defaultModels?: string[];
  autoExecuteOnCreate?: boolean;
  dataRetentionDays?: number;
  difyBaseUrl?: string;
  onboardingCompleted?: boolean;
};

export function dbToSystemSettings(row: UserSettings): SystemSettings {
  const extra = (row.notifications as SettingsExtras) ?? {};
  return {
    difyApiKey: row.difyApiKey ?? "",
    difyBaseUrl: extra.difyBaseUrl ?? DEFAULT_SETTINGS.difyBaseUrl,
    companyName: extra.companyName ?? "",
    defaultBrand: extra.defaultBrand ?? "",
    defaultModels: extra.defaultModels ?? DEFAULT_SETTINGS.defaultModels,
    autoExecuteOnCreate:
      extra.autoExecuteOnCreate ?? DEFAULT_SETTINGS.autoExecuteOnCreate,
    language: (row.language as SystemSettings["language"]) ?? "zh-CN",
    theme: (row.theme as SystemSettings["theme"]) ?? "light",
    dataRetentionDays:
      extra.dataRetentionDays ?? DEFAULT_SETTINGS.dataRetentionDays,
  };
}

export function systemSettingsToDb(settings: Partial<SystemSettings>) {
  return {
    difyApiKey: settings.difyApiKey,
    language: settings.language,
    theme: settings.theme,
    notifications: {
      companyName: settings.companyName,
      defaultBrand: settings.defaultBrand,
      defaultModels: settings.defaultModels,
      autoExecuteOnCreate: settings.autoExecuteOnCreate,
      dataRetentionDays: settings.dataRetentionDays,
      difyBaseUrl: settings.difyBaseUrl,
    },
  };
}

export function getOnboardingCompleted(row: UserSettings): boolean {
  const extra = (row.notifications as SettingsExtras) ?? {};
  return !!extra.onboardingCompleted;
}
