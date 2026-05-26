import { create } from "zustand";
import { ContentRecord } from "@/types/content";
import { api } from "@/lib/api-client";

interface ContentState {
  records: ContentRecord[];
  loading: boolean;
  error: string | null;

  fetchRecords: () => Promise<void>;
  addRecord: (
    record: Omit<ContentRecord, "id" | "createdAt">
  ) => Promise<string | null>;
  deleteRecord: (id: string) => Promise<void>;
  getRecordById: (id: string) => ContentRecord | undefined;
  getRecordsByProduct: (productId: string) => ContentRecord[];
  getRecordsByType: (type: ContentRecord["type"]) => ContentRecord[];
  getRecentRecords: (limit?: number) => ContentRecord[];
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function contentFromDb(row: any): ContentRecord {
  return {
    id: row.id,
    productId: row.productId ?? "",
    productName: row.productName,
    type: row.type,
    platform: row.platform ?? undefined,
    content: row.content,
    createdAt: row.createdAt,
  };
}

export const useContentStore = create<ContentState>((set, get) => ({
  records: [],
  loading: false,
  error: null,

  fetchRecords: async () => {
    const shouldShowLoading = get().records.length === 0;
    if (shouldShowLoading) set({ loading: true, error: null });

    try {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const rows = await api.get<any[]>("/api/content-records");
      set({ records: rows.map(contentFromDb), loading: false });
    } catch (error) {
      set({
        error: error instanceof Error ? error.message : "未知错误",
        loading: false,
      });
    }
  },

  addRecord: async (recordData) => {
    try {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const row = await api.post<any>("/api/content-records", recordData);
      const record = contentFromDb(row);
      set((state) => ({ records: [record, ...state.records] }));
      return record.id;
    } catch (error) {
      set({ error: error instanceof Error ? error.message : "未知错误" });
      return null;
    }
  },

  deleteRecord: async (id) => {
    const previous = get().records;
    set((state) => ({
      records: state.records.filter((r) => r.id !== id),
    }));

    try {
      await api.delete(`/api/content-records/${id}`);
    } catch (error) {
      set({
        records: previous,
        error: error instanceof Error ? error.message : "未知错误",
      });
    }
  },

  getRecordById: (id) => get().records.find((r) => r.id === id),

  getRecordsByProduct: (productId) =>
    get()
      .records.filter((r) => r.productId === productId)
      .sort(
        (a, b) =>
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      ),

  getRecordsByType: (type) => get().records.filter((r) => r.type === type),

  getRecentRecords: (limit = 10) =>
    [...get().records]
      .sort(
        (a, b) =>
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      )
      .slice(0, limit),
}));
