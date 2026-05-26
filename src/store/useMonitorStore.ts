import { create } from "zustand";
import {
  MonitorTask,
  MonitorTaskFormData,
  RankingResult,
  AIModel,
} from "@/types/monitor";
import { api } from "@/lib/api-client";
import { monitorFromDb, monitorToDb } from "@/lib/monitor-mapper";

interface MonitorState {
  tasks: MonitorTask[];
  loading: boolean;
  error: string | null;

  fetchTasks: () => Promise<void>;
  createTask: (
    data: MonitorTaskFormData,
    queryContent: string
  ) => Promise<string | null>;
  updateTaskStatus: (
    id: string,
    status: MonitorTask["status"]
  ) => Promise<void>;
  addTaskResult: (taskId: string, result: RankingResult) => Promise<void>;
  completeTask: (taskId: string) => Promise<void>;
  deleteTask: (id: string) => Promise<void>;
  getTaskById: (id: string) => MonitorTask | undefined;
  getTasksByQuery: (queryId: string) => MonitorTask[];
  getRecentTasks: (limit?: number) => MonitorTask[];
  getTasksByStatus: (status: MonitorTask["status"]) => MonitorTask[];
  getAveragePosition: (queryId: string, model: AIModel) => number | null;
  getMentionRate: (queryId: string) => number;
}

export const useMonitorStore = create<MonitorState>((set, get) => ({
  tasks: [],
  loading: false,
  error: null,

  fetchTasks: async () => {
    const shouldShowLoading = get().tasks.length === 0;
    if (shouldShowLoading) set({ loading: true, error: null });

    try {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const rows = await api.get<any[]>("/api/monitor-tasks");
      set({ tasks: rows.map(monitorFromDb), loading: false });
    } catch (error) {
      set({
        error: error instanceof Error ? error.message : "未知错误",
        loading: false,
      });
    }
  },

  createTask: async (data, queryContent) => {
    try {
      const firstQueryId = data.queryIds[0];
      const payload = monitorToDb({
        queryIds: data.queryIds,
        queryId: firstQueryId,
        query: queryContent,
        targetBrand: data.targetBrand,
        models: data.models,
        status: "pending",
        results: [],
      });

      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const row = await api.post<any>("/api/monitor-tasks", payload);
      const task = monitorFromDb(row);
      set((state) => ({ tasks: [...state.tasks, task] }));
      return task.id;
    } catch (error) {
      set({ error: error instanceof Error ? error.message : "未知错误" });
      return null;
    }
  },

  updateTaskStatus: async (id, status) => {
    const task = get().getTaskById(id);
    if (!task) return;

    const payload = monitorToDb({ ...task, status });
    try {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const row = await api.put<any>(`/api/monitor-tasks/${id}`, payload);
      const updated = monitorFromDb(row);
      set((state) => ({
        tasks: state.tasks.map((t) => (t.id === id ? updated : t)),
      }));
    } catch (error) {
      set({ error: error instanceof Error ? error.message : "未知错误" });
    }
  },

  addTaskResult: async (taskId, result) => {
    const task = get().getTaskById(taskId);
    if (!task) return;

    const nextResults = [...task.results, result];
    const payload = monitorToDb({
      ...task,
      results: nextResults,
      status: "running",
    });

    try {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const row = await api.put<any>(`/api/monitor-tasks/${taskId}`, payload);
      const updated = monitorFromDb(row);
      set((state) => ({
        tasks: state.tasks.map((t) => (t.id === taskId ? updated : t)),
      }));
    } catch (error) {
      set({ error: error instanceof Error ? error.message : "未知错误" });
    }
  },

  completeTask: async (taskId) => {
    const task = get().getTaskById(taskId);
    if (!task) return;

    const payload = monitorToDb({
      ...task,
      status: "completed",
      completedAt: new Date().toISOString(),
    });

    try {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const row = await api.put<any>(`/api/monitor-tasks/${taskId}`, payload);
      const updated = monitorFromDb(row);
      set((state) => ({
        tasks: state.tasks.map((t) => (t.id === taskId ? updated : t)),
      }));
    } catch (error) {
      set({ error: error instanceof Error ? error.message : "未知错误" });
    }
  },

  deleteTask: async (id) => {
    const previous = get().tasks;
    set((state) => ({ tasks: state.tasks.filter((t) => t.id !== id) }));

    try {
      await api.delete(`/api/monitor-tasks/${id}`);
    } catch (error) {
      set({
        tasks: previous,
        error: error instanceof Error ? error.message : "未知错误",
      });
    }
  },

  getTaskById: (id) => get().tasks.find((t) => t.id === id),

  getTasksByQuery: (queryId) =>
    get().tasks.filter((t) => t.queryId === queryId),

  getRecentTasks: (limit = 10) =>
    [...get().tasks]
      .sort(
        (a, b) =>
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      )
      .slice(0, limit),

  getTasksByStatus: (status) => get().tasks.filter((t) => t.status === status),

  getAveragePosition: (queryId, model) => {
    const tasks = get().getTasksByQuery(queryId);
    const positions = tasks
      .flatMap((t) => t.results)
      .filter((r) => r.model === model && r.position !== null)
      .map((r) => r.position as number);
    if (positions.length === 0) return null;
    return positions.reduce((a, b) => a + b, 0) / positions.length;
  },

  getMentionRate: (queryId) => {
    const tasks = get().getTasksByQuery(queryId);
    if (tasks.length === 0) return 0;
    const mentioned = tasks.filter((t) =>
      t.results.some((r) => r.mentioned)
    ).length;
    return mentioned / tasks.length;
  },
}));
