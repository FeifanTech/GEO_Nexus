import { create } from "zustand";
import { SystemSettings, DEFAULT_SETTINGS } from "@/types/settings";
import { api } from "@/lib/api-client";

interface SettingsState {
  settings: SystemSettings;
  onboardingCompleted: boolean;
  loading: boolean;
  error: string | null;

  fetchSettings: () => Promise<void>;
  updateSettings: (updates: Partial<SystemSettings>) => Promise<void>;
  setOnboardingCompleted: (completed: boolean) => Promise<void>;
  resetSettings: () => Promise<void>;
  getSetting: <K extends keyof SystemSettings>(key: K) => SystemSettings[K];
}

export const useSettingsStore = create<SettingsState>((set, get) => ({
  settings: DEFAULT_SETTINGS,
  onboardingCompleted: false,
  loading: false,
  error: null,

  fetchSettings: async () => {
    set({ loading: true, error: null });
    try {
      const data = await api.get<{
        settings: SystemSettings;
        onboardingCompleted: boolean;
      }>("/api/settings");
      set({
        settings: data.settings,
        onboardingCompleted: data.onboardingCompleted,
        loading: false,
      });
    } catch (error) {
      set({
        error: error instanceof Error ? error.message : "未知错误",
        loading: false,
      });
    }
  },

  updateSettings: async (updates) => {
    const next = { ...get().settings, ...updates };
    set({ settings: next });
    try {
      const data = await api.put<{
        settings: SystemSettings;
        onboardingCompleted: boolean;
      }>("/api/settings", {
        settings: next,
        onboardingCompleted: get().onboardingCompleted,
      });
      set({
        settings: data.settings,
        onboardingCompleted: data.onboardingCompleted,
      });
    } catch (error) {
      set({ error: error instanceof Error ? error.message : "未知错误" });
      await get().fetchSettings();
    }
  },

  setOnboardingCompleted: async (completed) => {
    try {
      const data = await api.put<{
        settings: SystemSettings;
        onboardingCompleted: boolean;
      }>("/api/settings", {
        settings: get().settings,
        onboardingCompleted: completed,
      });
      set({
        settings: data.settings,
        onboardingCompleted: data.onboardingCompleted,
      });
    } catch (error) {
      set({ error: error instanceof Error ? error.message : "未知错误" });
    }
  },

  resetSettings: async () => {
    await get().updateSettings(DEFAULT_SETTINGS);
  },

  getSetting: (key) => get().settings[key],
}));
