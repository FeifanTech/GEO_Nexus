import { create } from "zustand";
import { Task, TaskFormData, TaskStatus, ChecklistItem } from "@/types/task";
import { api } from "@/lib/api-client";
import { taskFromDb, taskToDb } from "@/lib/task-mapper";

interface TaskState {
  tasks: Task[];
  loading: boolean;
  error: string | null;

  fetchTasks: () => Promise<void>;
  addTask: (data: TaskFormData) => Promise<string | null>;
  updateTask: (id: string, data: Partial<TaskFormData>) => Promise<void>;
  deleteTask: (id: string) => Promise<void>;
  moveTask: (id: string, status: TaskStatus) => Promise<void>;
  addChecklistItem: (taskId: string, text: string) => Promise<void>;
  toggleChecklistItem: (taskId: string, itemId: string) => Promise<void>;
  deleteChecklistItem: (taskId: string, itemId: string) => Promise<void>;
  getTaskById: (id: string) => Task | undefined;
  getTasksByStatus: (status: TaskStatus) => Task[];
  getTasksByProduct: (productId: string) => Task[];
}

export const useTaskStore = create<TaskState>((set, get) => ({
  tasks: [],
  loading: false,
  error: null,

  fetchTasks: async () => {
    const shouldShowLoading = get().tasks.length === 0;
    if (shouldShowLoading) set({ loading: true, error: null });

    try {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const rows = await api.get<any[]>("/api/tasks");
      set({ tasks: rows.map(taskFromDb), loading: false });
    } catch (error) {
      set({
        error: error instanceof Error ? error.message : "未知错误",
        loading: false,
      });
    }
  },

  addTask: async (data) => {
    try {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const row = await api.post<any>("/api/tasks", taskToDb(data));
      const task = taskFromDb(row);
      set((state) => ({ tasks: [...state.tasks, task] }));
      return task.id;
    } catch (error) {
      set({ error: error instanceof Error ? error.message : "未知错误" });
      return null;
    }
  },

  updateTask: async (id, data) => {
    const previous = get().tasks;
    const existing = get().tasks.find((t) => t.id === id);
    if (!existing) return;

    const merged = { ...existing, ...data };
    set((state) => ({
      tasks: state.tasks.map((t) =>
        t.id === id ? { ...t, ...data, updatedAt: new Date().toISOString() } : t
      ),
    }));

    try {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const row = await api.put<any>(`/api/tasks/${id}`, taskToDb(merged));
      const updated = taskFromDb(row);
      set((state) => ({
        tasks: state.tasks.map((t) => (t.id === id ? updated : t)),
      }));
    } catch (error) {
      set({
        tasks: previous,
        error: error instanceof Error ? error.message : "未知错误",
      });
    }
  },

  deleteTask: async (id) => {
    const previous = get().tasks;
    set((state) => ({ tasks: state.tasks.filter((t) => t.id !== id) }));

    try {
      await api.delete(`/api/tasks/${id}`);
    } catch (error) {
      set({
        tasks: previous,
        error: error instanceof Error ? error.message : "未知错误",
      });
    }
  },

  moveTask: async (id, status) => {
    await get().updateTask(id, { status });
  },

  addChecklistItem: async (taskId, text) => {
    const task = get().getTaskById(taskId);
    if (!task) return;
    const item: ChecklistItem = {
      id: `item-${Date.now()}`,
      text,
      completed: false,
    };
    await get().updateTask(taskId, {
      checklist: [...task.checklist, item],
    });
  },

  toggleChecklistItem: async (taskId, itemId) => {
    const task = get().getTaskById(taskId);
    if (!task) return;
    await get().updateTask(taskId, {
      checklist: task.checklist.map((item) =>
        item.id === itemId ? { ...item, completed: !item.completed } : item
      ),
    });
  },

  deleteChecklistItem: async (taskId, itemId) => {
    const task = get().getTaskById(taskId);
    if (!task) return;
    await get().updateTask(taskId, {
      checklist: task.checklist.filter((item) => item.id !== itemId),
    });
  },

  getTaskById: (id) => get().tasks.find((t) => t.id === id),

  getTasksByStatus: (status) => get().tasks.filter((t) => t.status === status),

  getTasksByProduct: (productId) =>
    get().tasks.filter((t) => t.productId === productId),
}));
