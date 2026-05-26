"use client";

import { useEffect } from "react";
import { useSession } from "next-auth/react";
import { useSettingsStore } from "@/store/useSettingsStore";
import { useProductStore } from "@/store/useProductStore";
import { useCompetitorStore } from "@/store/useCompetitorStore";
import { useQueryStore } from "@/store/useQueryStore";
import { useTaskStore } from "@/store/useTaskStore";
import { useMonitorStore } from "@/store/useMonitorStore";
import { useDiagnosisStore } from "@/store/useDiagnosisStore";
import { useContentStore } from "@/store/useContentStore";

/** 登录后从数据库加载各模块数据（不使用 LocalStorage） */
export function DataBootstrap() {
  const { status } = useSession();

  useEffect(() => {
    if (status !== "authenticated") return;

    void useSettingsStore.getState().fetchSettings();
    void useProductStore.getState().fetchProducts();
    void useCompetitorStore.getState().fetchCompetitors();
    void useQueryStore.getState().fetchQueries();
    void useTaskStore.getState().fetchTasks();
    void useMonitorStore.getState().fetchTasks();
    void useDiagnosisStore.getState().fetchRecords();
    void useContentStore.getState().fetchRecords();
  }, [status]);

  return null;
}
